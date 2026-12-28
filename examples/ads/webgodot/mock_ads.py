"""Local examples for contract v3. No event, click or account API."""
import argparse
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from time import sleep
from uuid import UUID

CASES = (
    "school", "stale", "other-app", "signed-out",
    "fill", "deny", "live", "expired-pass", "disabled", "wrong-placement",
    "no-fill", "expired-ad", "missing-label", "wrong-format", "error", "timeout",
    "refresh-ok", "refresh-denied", "mismatched-test", "missing-test",
)
REFRESH = ("refresh-ok", "refresh-denied")


def expiry(expired=False, lifetime=900):
    delta = timedelta(seconds=-60 if expired else lifetime)
    return (datetime.now(timezone.utc) + delta).strftime("%Y-%m-%dT%H:%M:%SZ")


def valid_decision(payload):
    # Accept only the documented, made-up request. Never log or keep the session.
    if not isinstance(payload, dict) or set(payload) != {
        "app", "placement", "formats", "platform", "language", "session", "pass", "no_ads"
    }:
        return False
    try:
        session = UUID(payload["session"])
    except (TypeError, ValueError, AttributeError):
        return False
    return (
        session.version == 4 and str(session) == payload["session"].lower()
        and payload["app"] == "demo" and payload["placement"] == "main_menu"
        and payload["formats"] == ["text"] and payload["platform"] in ("web", "windows")
        and payload["language"] == "en" and payload["pass"] in ("demo-pass", "demo-fresh")
        and payload["no_ads"] is False
    )


class Example(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def respond(self, data, status=200, html=False):
        body = data if html else json.dumps(data).encode()
        try:
            self.send_response(status)
            self.send_header("Content-Type", ("text/html" if html else "application/json") + "; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Referrer-Policy", "no-referrer")
            self.send_header("Content-Length", str(len(body)))
            if self.path == "/v1/apps/demo/config":
                self.send_header("ETag", '"demo-' + self.server.case + '"')
            if html:
                self.send_header("Content-Security-Policy", "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'")
            self.end_headers()
            self.wfile.write(body)
        except (ConnectionError, TimeoutError):
            pass  # Expected when a client has timed out.

    def do_GET(self):
        if "Authorization" in self.headers or "Cookie" in self.headers:
            return self.respond({}, 400)
        if self.path == "/":
            return self.respond(Path(__file__).with_name("index.html").read_bytes(), html=True)
        if self.path != "/v1/apps/demo/config":
            return self.respond({}, 404)
        case = self.server.case
        if case == "disabled":
            return self.respond({"enabled": False, "placements": []})
        key = "other" if case == "wrong-placement" else "main_menu"
        self.respond({"enabled": True, "placements": [{"key": key, "formats": ["text"]}]})

    def do_POST(self):
        if self.path not in ("/api/v1/public/ads/pass", "/v1/decide"):
            return self.respond({}, 404)
        if "Cookie" in self.headers or ("Authorization" in self.headers and self.path != "/api/v1/public/ads/pass"):
            return self.respond({}, 400)
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 2048 or self.headers.get_content_type() != "application/json":
                return self.respond({}, 400)
            data = json.loads(self.rfile.read(size))
        except (ValueError, UnicodeError):
            return self.respond({}, 400)
        case = self.server.case
        if self.path == "/api/v1/public/ads/pass":
            if data != {"app": "demo"}:
                return self.respond({}, 400)
            if case == "timeout":
                sleep(5)
                return self.respond({}, 504)
            if case == "error":
                return self.respond({}, 503)
            # Fictional local markers only. Never accept an actual login.
            if self.headers.get_all("Authorization") not in (["Bearer local-preview-guest"], ["Bearer local-preview-account"]):
                return self.respond({"allowed": False})
            if case in ("deny", "school", "stale", "other-app", "signed-out"):
                return self.respond({"allowed": False})
            # One local client at a time. Remember only that a refresh is due.
            fresh = case in REFRESH and getattr(self.server, "refresh", False)
            self.server.refresh = False
            return self.respond({"allowed": True, "test": case != "live",
                                 "pass": "demo-fresh" if fresh else "demo-pass",
                                 "expires_at": expiry(case == "expired-pass", 21600)})
        if not valid_decision(data):
            return self.respond({}, 400)
        self.decide(data)

    def decide(self, data):
        case = self.server.case
        fresh = data["pass"] == "demo-fresh"
        if case in REFRESH and (not fresh or case == "refresh-denied"):
            self.server.refresh = not fresh
            return self.respond({"fill": False, "error": "The pass is missing or too old"}, 403)
        if fresh and case not in REFRESH:
            return self.respond({}, 400)
        if case not in ("fill", "refresh-ok", "mismatched-test", "missing-test",
                        "expired-ad", "missing-label", "wrong-format"):
            return self.respond({"fill": False})
        ad = {"fill": True, "test": case != "mismatched-test",
              "delivery": "demo-delivery", "label": "Sponsored",
              "expires_at": expiry(case == "expired-ad"),
              "creative": {"format": "image" if case == "wrong-format" else "text",
                           "headline": "Pocket Orchard", "body": "Grow a tiny garden.",
                           "media": {}, "width": 0, "height": 0, "duration_ms": 0,
                           "click_url": "http://127.0.0.1:%d/v1/click/demo-delivery" % self.server.server_port}}
        if case == "missing-label":
            del ad["label"]
        if case == "missing-test":
            del ad["test"]
        self.respond(ad)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--case", choices=CASES, default="fill")
    parser.add_argument("--port", type=int, default=8090)
    args = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", args.port), Example) as server:
        server.case = args.case
        print("Local preview", server.case, "at http://127.0.0.1:%d/" % server.server_port, flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
