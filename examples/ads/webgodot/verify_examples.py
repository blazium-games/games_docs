"""Local verification only. Run with python -B verify_examples.py --output PATH."""
import argparse
from http.client import HTTPConnection
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import threading
from urllib.parse import urlsplit

sys.dont_write_bytecode = True
from playwright.sync_api import expect, sync_playwright

import mock_ads

HERE = Path(__file__).resolve().parent
HOST = "http://127.0.0.1:8090"
PASS = "POST /api/v1/public/ads/pass"
CONFIG = "GET /v1/apps/demo/config"
DECIDE = "POST /v1/decide"
PASS_ONLY = {"school", "stale", "other-app", "signed-out", "deny", "live", "expired-pass", "error", "timeout"}
NO_DECISION = {"disabled", "wrong-placement"}
VISIBLE = {"fill", "refresh-ok"}
EDITOR = Path(shutil.which("godot") or "godot")

# In the disposable project only, inherit the sample and wait for its actual
# async _ready() to return. No test data is injected into the sample script.
PROBE = '''extends "res://Main.gd"

func finish(error: String) -> void:
    if error.is_empty():
        print("LOCAL_PREVIEW_OK")
        get_tree().quit(0)
    else:
        printerr("LOCAL_PREVIEW_FAIL ", error)
        get_tree().quit(1)

func _ready() -> void:
    var version := Engine.get_version_info()
    if version.major != 4 or version.minor != 3:
        finish("expected Godot 4.3")
        return
    await super._ready()
    await get_tree().process_frame
    var expected := OS.get_cmdline_user_args()[0] in ["fill", "refresh-ok"]
    if is_visible_in_tree() != expected:
        finish("unexpected initial visibility")
        return
    if expected:
        var labels := []
        var buttons := []
        for item in get_children():
            if item is Label and item.is_visible_in_tree():
                labels.append(item.text)
            if item is Button and item.is_visible_in_tree() and item.text == "Close":
                buttons.append(item)
        if labels != ["Sponsored", "Pocket Orchard", "Grow a tiny garden."] or buttons.size() != 1:
            finish("wrong label, text or button")
            return
        buttons[0].pressed.emit()
        if is_visible_in_tree():
            finish("close failed")
            return
    finish("")
'''


class Traced(mock_ads.Example):
    # Only route names and mock statuses appear in the report.
    def record(self):
        if self.path not in ("/", "/favicon.ico"):
            path = self.command + " " + self.path
            expected = self.server.proof if path == PASS else None
            if self.headers.get("Authorization") != expected or "Cookie" in self.headers:
                self.server.steps.append("wrong proof or destination")
            self.server.steps.append(path if path in (PASS, CONFIG, DECIDE) else "unexpected")

    def do_GET(self):
        self.record()
        super().do_GET()

    def respond(self, data, status=200, html=False):
        if self.path not in ("/", "/favicon.ico"):
            self.server.statuses.append(status)
        super().respond(data, status, html)

    def decide(self, data):
        # Compare synthetic session and settings in memory, never log either.
        server = self.server
        settings = hash((data["session"], data["platform"]))
        retry = server.initial_settings is not None
        if retry and settings != server.initial_settings:
            server.steps.append("changed session or platform")
        if data["pass"] != ("demo-fresh" if retry else "demo-pass"):
            server.steps.append("incorrect pass")
        server.initial_settings = settings if not retry else None
        super().decide(data)

    def do_POST(self):
        self.record()
        if self.server.case == "timeout":
            self.server.timeout_finished.clear()
            try:
                super().do_POST()
            finally:
                self.server.timeout_finished.set()
        else:
            super().do_POST()


def check(condition, reason):
    if not condition:
        raise AssertionError(reason)


def reset_steps(server):
    server.steps, server.statuses = [], []
    server.initial_settings = None
    server.refresh = False


def verify_steps(server, client):
    case = server.case
    expected = [PASS]
    if case not in PASS_ONLY:
        expected.append(CONFIG)
    if case not in PASS_ONLY | NO_DECISION:
        expected.append(DECIDE)
    if case in ("refresh-ok", "refresh-denied"):
        expected.extend((PASS, DECIDE))
    check(server.steps == expected, f"{client} {case}: got {server.steps}, expected {expected}")
    if case == "timeout":
        check(not server.timeout_finished.is_set(), f"{client} waited for the late response")
        check(server.timeout_finished.wait(6), "mock did not finish the timeout case")
    statuses = [200] * len(expected)
    if case in ("refresh-ok", "refresh-denied"):
        statuses[2] = 403
        if case == "refresh-denied":
            statuses[4] = 403
    if case in ("timeout", "error"):
        statuses[0] = 504 if case == "timeout" else 503
    check(server.statuses == statuses, f"{client} {case}: got {server.statuses}, expected {statuses}")
    server.initial_settings = None
    return {"case": case, "client": client, "steps": list(server.steps),
            "mock_statuses": list(server.statuses), "shown": case in VISIBLE, "closed": case in VISIBLE}


def browser_check(browser, server, width, output):
    server.proof = "Bearer local-preview-guest"
    reset_steps(server)
    case = server.case
    context = browser.new_context(viewport={"width": width, "height": 780}, service_workers="block")
    errors = []

    def local_only(route):
        url = urlsplit(route.request.url)
        if url.scheme != "http" or url.netloc != "127.0.0.1:8090":
            errors.append("non-loopback request")
            route.abort()
        else:
            route.continue_()

    try:
        context.route("**/*", local_only)
        page = context.new_page()
        page.on("pageerror", lambda _: errors.append("uncaught browser error"))
        page.set_default_timeout(9000)
        page.goto(HOST + "/", wait_until="domcontentloaded")
        menu = page.get_by_role("heading", name="Main menu", exact=True)
        expect(menu).to_be_visible()
        card = page.locator("aside")
        expect(card).to_have_count(1)
        expect(card).to_have_attribute("aria-busy", "false", timeout=9000)
        if case in VISIBLE:
            expect(card).to_be_visible()
            expect(card.locator("strong")).to_have_text("Sponsored")
            expect(card.locator("h2")).to_have_text("Pocket Orchard")
            expect(card.locator("p")).to_have_text("Grow a tiny garden.")
            close = card.get_by_role("button", name="Close", exact=True)
            expect(close).to_be_in_viewport()
            page.screenshot(path=output / f"web-{width}-{case}.png")
            check(page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "horizontal clipping")
            if width == 390:
                close.click()
            else:
                page.keyboard.press("Tab")
                expect(close).to_be_focused()
                page.keyboard.press("Enter" if width == 320 else "Space")
                expect(menu).to_be_focused()
            expect(card).to_be_hidden()
            expect(menu).to_be_visible()
            suffix = "close" if case == "fill" else "refresh-ok-close"
            page.screenshot(path=output / f"web-{width}-{suffix}.png")
        else:
            expect(card).to_be_hidden()
        check(not errors, f"web-{width} {case}: {errors}")
        return verify_steps(server, f"web-{width}")
    finally:
        context.close()


def prepare_godot(root):
    for file in ("project.godot", "Main.gd"):
        shutil.copyfile(HERE / file, root / file)
    original = (HERE / "Main.tscn").read_text(encoding="utf-8")
    check(original.count("res://Main.gd") == 1, "scene script changed")
    (root / "Main.tscn").write_text(original.replace("res://Main.gd", "res://probe.gd"), encoding="utf-8")
    (root / "probe.gd").write_text(PROBE, encoding="utf-8")


def godot_check(editor, root, server):
    server.proof = "Bearer local-preview-account"
    reset_steps(server)
    case = server.case
    try:
        result = subprocess.run(
            [str(editor), "--headless", "--path", str(root), "--", case],
            cwd=root, capture_output=True, timeout=22, encoding="utf-8", errors="replace",
            creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0)
    except subprocess.TimeoutExpired as failure:
        messages = ((failure.stdout or b"") + (failure.stderr or b"")).decode("utf-8", "replace")
        diagnostic = "\n".join(line for line in messages.splitlines()
                               if "ERROR" in line or "FAIL" in line or "res://" in line)
        raise AssertionError(f"Godot {case} timed out\n{diagnostic}") from None
    messages = result.stdout + result.stderr
    if result.returncode or "LOCAL_PREVIEW_OK" not in messages or "SCRIPT ERROR" in messages:
        diagnostic = "\n".join(line for line in messages.splitlines()
                               if "ERROR" in line or "FAIL" in line or "res://" in line)
        raise AssertionError(f"Godot {case} exit {result.returncode}\n{diagnostic}")
    return verify_steps(server, "godot-4.3")


def check_pass_boundary():
    # No account, browser cookies or external connection. Both invalid and
    # missing proof must fail. The two synthetic identities can preview.
    for proof, allowed in ((None, False), ("invalid", False), ("local-preview-account", True), ("local-preview-guest", True)):
        client = HTTPConnection("127.0.0.1", 8090, timeout=3)
        try:
            headers = {"Content-Type": "application/json"}
            if proof:
                headers["Authorization"] = "Bearer " + proof
            client.request("POST", "/api/v1/public/ads/pass", '{"app":"demo"}', headers)
            response = client.getresponse()
            reply = json.loads(response.read())
            check(response.status == 200 and reply.get("allowed") is allowed, "unexpected pass response")
            check(("pass" in reply) is allowed, "unexpected pass issuance")
        finally:
            client.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--editor", type=Path, default=EDITOR)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--only", choices=("web", "godot", "both"), default="both")
    parser.add_argument("--case", choices=mock_ads.CASES)
    args = parser.parse_args()
    if args.only != "web":
        check(args.editor.is_file(), f"Missing console editor {args.editor}")
    output = args.output.resolve()
    output.mkdir(parents=True, exist_ok=True)
    cases = (args.case,) if args.case else mock_ads.CASES
    rows = []
    with mock_ads.ThreadingHTTPServer(("127.0.0.1", 8090), Traced) as server:
        server.case, server.steps = cases[0], []
        server.timeout_finished = threading.Event()
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            server.case, server.proof, server.statuses = "fill", None, []
            check_pass_boundary()
            print("Passed 4 local pass boundary checks", flush=True)
            if args.only != "godot":
                with sync_playwright() as pw:
                    browser = pw.chromium.launch(headless=True, args=[
                        "--no-proxy-server", "--disable-background-networking", "--disable-sync",
                        "--disable-component-update", "--disable-default-apps",
                        "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"])
                    try:
                        for case in cases:
                            server.case = case
                            for width in (320, 390, 1366):
                                rows.append(browser_check(browser, server, width, output))
                                print("PASS", rows[-1]["client"], case, flush=True)
                    finally:
                        browser.close()
            if args.only != "web":
                with tempfile.TemporaryDirectory(prefix="ad-guide-") as temp:
                    root = Path(temp)
                    prepare_godot(root)
                    for case in cases:
                        server.case = case
                        rows.append(godot_check(args.editor.resolve(), root, server))
                        print("PASS", rows[-1]["client"], case, flush=True)
        finally:
            server.shutdown()
            thread.join()
    report = {"cases": len(cases), "passed": len(rows), "results": rows}
    (output / "verification.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print("Passed", len(rows), "checks. Results in", output)


if __name__ == "__main__":
    main()
