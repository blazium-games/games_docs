"""Offline integration tests. Set TEST_LINUX_EXPORT=1 for a real Linux runner export."""
import base64
from contextlib import chdir
import email.parser
import email.policy
import hmac
import http.client
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import io
import json
import os
from pathlib import Path
import shutil
import sqlite3
import subprocess
import tempfile
import threading
import time
import unittest
from unittest.mock import patch
from urllib.parse import parse_qs
import zipfile

import pipeline
import receiver

GAME = "b6c744dc-79da-4534-a727-56272eef66c1"
ID = "1234abcd" * 4
SHA = "f1" * 20
KEY = bytes(range(32))
PUSH = {"id": ID, "game_id": GAME, "type": "git.push", "ref": "refs/heads/main",
        "before": "0" * 40, "after": SHA, "time": "2027-01-03T12:00:00Z"}
PRESET = Path(__file__).resolve().with_name("export_presets.cfg")


class Fixture(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()

    def serve(self, handler):
        server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        return server.server_port


class Webhook(Fixture):
    def setUp(self):
        super().setUp()
        self.queue = receiver.Queue(self.root / "pushes.sqlite3")
        self.port = self.serve(receiver.handler(KEY, GAME, self.queue))

    def post(self, *, skew=0, extra=b"", key=KEY, **changes):
        raw = json.dumps({**PUSH, **changes}).encode()
        stamp = str(int(time.time()) + skew)
        mac = hmac.digest(key, f"{ID}.{stamp}.".encode() + raw, "sha256")
        headers = {"webhook-id": ID, "webhook-timestamp": stamp,
                   "webhook-signature": "v1," + base64.b64encode(mac).decode()}
        client = http.client.HTTPConnection("127.0.0.1", self.port, timeout=3)
        try:
            client.request("POST", "/push", raw + extra, headers)
            return client.getresponse().status
        finally:
            client.close()

    def test_only_authenticated_main_pushes_can_trigger(self):
        self.assertEqual(self.post(type="git.ping", ref=None, after=None), 204)
        self.assertEqual(self.post(skew=-310), 401)
        self.assertEqual(self.post(skew=310), 401)
        self.assertEqual(self.post(extra=b" "), 401)
        self.assertEqual(self.post(key=b"other"), 401)
        self.assertEqual(self.post(id="b"*32), 403)
        self.assertEqual(self.post(game_id="other"), 403)
        self.assertEqual(self.post(ref="refs/heads/other"), 204)
        self.assertEqual(self.post(after="0"*40), 204)
        self.assertEqual(self.post(after="invalid"), 400)
        self.assertEqual(self.post(extra=b"x"*16384), 413)
        self.assertFalse(self.queue.step(self.fail))
        with patch.object(self.queue, "add", side_effect=sqlite3.OperationalError):
            self.assertEqual(self.post(), 503)

    def test_durable_replay_and_retries(self):
        self.assertEqual(self.post(), 202)
        queue = receiver.Queue(self.queue.path)
        sent = []

        def send(ident, sha):
            sent.append((ident, sha))
            return 429 if len(sent) == 1 else 201

        self.assertTrue(queue.step(send))
        self.assertEqual(self.post(skew=5), 202)
        self.assertFalse(queue.step(send))
        with patch("time.time", return_value=time.time() + 100):
            self.assertTrue(queue.step(send))
        self.assertEqual(self.post(), 202)
        self.assertFalse(queue.step(send))
        self.assertEqual(sent, [(ID, SHA), (ID, SHA)])

    @patch("http.client.HTTPSConnection")
    def test_both_provider_requests(self, https):
        connection = https.return_value
        connection.getresponse.return_value.status = 200
        expected = {"game": GAME, "commit": SHA, "delivery": ID}
        for target, host in [("github:org/ci", "api.github.com"), ("gitlab:42", "gitlab.com")]:
            self.assertEqual(receiver.provider(target, "dispatch-only", GAME)(ID, SHA), 200)
            https.assert_called_with(host, timeout=10)
            method, path, body, headers = connection.request.call_args.args
            self.assertEqual(method, "POST")
            if target.startswith("github"):
                self.assertEqual(path, "/repos/org/ci/actions/workflows/blazium.yml/dispatches")
                self.assertEqual(headers["Authorization"], "Bearer dispatch-only")
                self.assertEqual(json.loads(body), {"ref": "main", "inputs": expected})
            else:
                self.assertEqual(path, "/api/v4/projects/42/trigger/pipeline")
                self.assertEqual(parse_qs(body), {"token": ["dispatch-only"], "ref": ["main"],
                                                **{f"inputs[{k}]": [v] for k, v in expected.items()}})
        with self.assertRaises(ValueError):
            receiver.provider("github:other/ci?redirect=yes", "dispatch-only", GAME)


class Runner(Fixture):
    def test_wrong_game_and_stale_deploy(self):
        with patch.dict(os.environ, GAME_UID=GAME, PUSH_GAME="other", PUSH_COMMIT=SHA, DELIVERY=ID):
            with self.assertRaisesRegex(SystemExit, "game"):
                pipeline.inputs()
        with chdir(self.root), patch.dict(os.environ, BLAZIUM_ACCESS_TOKEN="demo", BLAZIUM_SECRET_KEY="demo"):
            Path("export").mkdir()
            for name in pipeline.FILES:
                Path("export", name).write_bytes(b"fixture")
            with patch.object(pipeline, "command", return_value='{"commit":"other"}') as cmd:
                with self.assertRaisesRegex(SystemExit, "newer"):
                    pipeline.deploy(GAME, SHA)
                cmd.assert_called_once()
            with patch.dict(os.environ, BLAZIUM_GIT_TOKEN="test"), patch.object(
                    pipeline, "command", side_effect=[json.dumps({"commit": SHA}),
                                                     '{"ok":true,"info":{"game_uid":"other"}}']) as cmd:
                with self.assertRaisesRegex(SystemExit, "deploy key"):
                    pipeline.deploy(GAME, SHA)
                self.assertEqual(cmd.call_count, 2)
            Path("export", "extra.cfg").touch()
            with self.assertRaisesRegex(SystemExit, "Expected"):
                pipeline.check_output(Path("export"))

    def test_git_and_lfs(self):
        client = self.root / "author"
        repo = self.root / "source.git"
        client.mkdir()
        env = dict(os.environ, GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL=os.devnull)

        def git(*args):
            return pipeline.command("git", *args, cwd=client, env=env)

        git("init", "--bare", "-b", "main", str(repo))
        git("init", "-b", "main")
        git("lfs", "install", "--local")
        git("lfs", "track", "*.bin")
        asset = b"game asset" * 8192
        (client / "data.bin").write_bytes(asset)
        (client / "project.godot").write_text(
            'config_version=5\n[application]\nconfig/name="Demo"\nrun/main_scene="res://main.tscn"\n'
            '[rendering]\nrenderer/rendering_method="gl_compatibility"\n')
        (client / "main.tscn").write_text('[gd_scene format=3]\n[node name="Game" type="Node2D"]\n')
        shutil.copyfile(PRESET, client / PRESET.name)
        git("add", ".")
        git("-c", "user.name=Demo", "-c", "user.email=test@example.org", "commit", "-m", "Sample")
        sha = git("rev-parse", "HEAD")
        self.assertIn("oid sha256:", git("show", "HEAD:data.bin"))
        git("remote", "add", "origin", repo.as_uri())
        git("push", "origin", "main")
        source = self.root / "game"
        source.mkdir()
        pipeline.checkout(GAME, sha, source, repo.as_uri())
        self.assertFalse((source / ".git").exists())
        self.assertEqual((source / "data.bin").read_bytes(), asset)
        with tempfile.TemporaryDirectory() as temp:
            stale = Path(temp) / "game"
            stale.mkdir()
            with self.assertRaisesRegex(SystemExit, "superseded"):
                pipeline.checkout(GAME, SHA, stale, repo.as_uri())
        if os.getenv("TEST_LINUX_EXPORT") == "1":
            with chdir(self.root):
                editor = pipeline.install_editor(self.root)
                pipeline.export(editor, source, self.root / "export")
                self.assertIn(asset, Path("export/Game.pck").read_bytes())
                self.upload_to_fixture(sha)

    @unittest.skipUnless(os.getenv("TEST_LINUX_EXPORT") == "1", "Linux package test")
    def test_scoped_credential_helper(self):
        token = "bgg_auto_" + GAME + "_" + "01" * 41
        for suffix in ("", "/info/lfs", "/info/lfs/objects/" + "a"*64, "/other"):
            fields = f"protocol=https\nhost=git.blazium.games\npath=games/{GAME}.git{suffix}\n\n"
            helper = subprocess.run(["chauffeur", "git-credential", "--game", GAME, "--automation", "get"],
                                    input=fields, env=dict(os.environ, BLAZIUM_GIT_TOKEN=token),
                                    text=True, capture_output=True, check=True)
            self.assertEqual(token in helper.stdout, suffix != "/other")
            self.assertNotIn(token, helper.stderr)

    def upload_to_fixture(self, sha):
        # Only the remote head lookup is replaced. Use the real CLI for the upload.
        uploads = []

        class Capture(BaseHTTPRequestHandler):
            def log_message(self, *args):
                pass

            def reply(self, data):
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"success": True, "data": data}).encode())

            def do_GET(self):
                self.reply({"game_uid": GAME} if self.path == "/tool/info" else {"builds": []})

            def do_POST(self):
                data = self.rfile.read(int(self.headers["Content-Length"]))
                if self.path == "/tool/upload/build":
                    uploads.append(json.loads(data))
                    self.reply({"build_id": "build-1", "app_id": GAME, "external_id": sha})
                elif self.path == "/tool/upload/files":
                    header = "Content-Type: " + self.headers["Content-Type"] + "\r\n\r\n"
                    message = email.parser.BytesParser(policy=email.policy.default).parsebytes(header.encode() + data)
                    uploads.extend(p.get_payload(decode=True) for p in message.iter_parts() if p.get_filename())
                    self.reply({"status": "clean", "file_uid": "file-1"})
                else:
                    self.send_error(404)

        url = f"http://127.0.0.1:{self.serve(Capture)}"
        real = pipeline.command

        def local(*args):
            if args[:3] == ("chauffeur", "repo", "head"):
                return json.dumps({"commit": sha})
            return real(*args)

        with patch.dict(os.environ, BLAZIUM_API_URL=url, BLAZIUM_UPLOAD_URL=url, BLAZIUM_GIT_TOKEN="test",
                        BLAZIUM_ACCESS_TOKEN="sample", BLAZIUM_SECRET_KEY="sample"), patch.object(
                            pipeline, "command", side_effect=local):
            pipeline.deploy(GAME, sha)
        build, archive = uploads
        self.assertEqual(build["external_id"], sha)
        self.assertEqual(build["channel"], "dev")
        self.assertEqual(build["version"], "git-" + sha[:20])
        with zipfile.ZipFile(io.BytesIO(archive)) as z:
            self.assertEqual(set(z.namelist()), set(pipeline.FILES))
            self.assertTrue((z.getinfo("Game.x86_64").external_attr >> 16) & 0o111)
            self.assertEqual(z.read("Game.pck"), Path("export/Game.pck").read_bytes())


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tools:
        if os.getenv("TEST_LINUX_EXPORT") == "1":
            pipeline.install_chauffeur(Path(tools))
        unittest.main()
