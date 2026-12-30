"""One Blazium webhook -> one private automation repository. Run behind HTTPS."""
import base64
from contextlib import closing
import hashlib
import hmac
import http.client
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import sqlite3
import threading
import time
from urllib.parse import urlencode
from uuid import UUID


def verify(headers, raw, key, game, enqueue):
    ident = headers.get("Webhook-Id", "")
    stamp = headers.get("Webhook-Timestamp", "")
    signature = headers.get("Webhook-Signature", "")
    if not re.fullmatch("[a-f0-9]{32}", ident):
        return 400
    if not re.fullmatch("[0-9]{1,12}", stamp) or abs(time.time() - int(stamp)) > 300:
        return 401
    message = f"{ident}.{stamp}.".encode() + raw
    expected = b"v1," + base64.b64encode(hmac.digest(key, message, hashlib.sha256))
    if not any(hmac.compare_digest(s.encode(), expected) for s in signature.split()):
        return 401
    try:
        event = json.loads(raw)
    except (ValueError, RecursionError):
        return 400
    if not isinstance(event, dict) or event.get("id") != ident or event.get("game_id") != game:
        return 403
    # Includes the signed git.ping sent by Test and enable.
    if event.get("type") != "git.push" or event.get("ref") != "refs/heads/main":
        return 204
    commit = event.get("after")
    if not isinstance(commit, str) or not re.fullmatch("[a-f0-9]{40}", commit):
        return 400
    if commit == "0" * 40:
        return 204
    enqueue(ident, commit)
    return 202


def provider(target, token, game):
    # The request cannot select a provider, repository, workflow, or branch.
    if re.fullmatch(r"github:[A-Za-z0-9_-]+/[A-Za-z0-9_][A-Za-z0-9._-]*", target):
        host = "api.github.com"
        path = f"/repos/{target[7:]}/actions/workflows/blazium.yml/dispatches"
    elif re.fullmatch(r"gitlab:[1-9][0-9]*", target):
        host = "gitlab.com"
        path = f"/api/v4/projects/{target[7:]}/trigger/pipeline"
    else:
        raise ValueError("Set CI_TARGET to github:owner/repo or gitlab:123456")
    if not token.strip():
        raise ValueError("Missing CI_TRIGGER_TOKEN")

    def send(ident, commit):
        inputs = {"delivery": ident, "commit": commit, "game": game}
        headers = {"User-Agent": "blazium-push-example"}
        if host == "api.github.com":
            headers.update({"Authorization": "Bearer " + token, "Content-Type": "application/json",
                            "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2026-03-10"})
            body = json.dumps({"ref": "main", "inputs": inputs})
        else:
            headers["Content-Type"] = "application/x-www-form-urlencoded"
            fields = {f"inputs[{k}]": v for k, v in inputs.items()}
            body = urlencode({"token": token, "ref": "main", **fields})
        conn = http.client.HTTPSConnection(host, timeout=10)
        try:
            conn.request("POST", path, body, headers)
            return conn.getresponse().status  # No redirects or response bodies in logs.
        finally:
            conn.close()

    return send


class Queue:
    """Use a separate persistent database and a single sender for each webhook."""
    def __init__(self, path):
        self.path = path
        with closing(sqlite3.connect(path)) as db, db:
            db.execute("""CREATE TABLE IF NOT EXISTS pushes (
                id TEXT PRIMARY KEY, sha TEXT, created INTEGER, due INTEGER, tries INTEGER)""")

    def add(self, ident, commit):
        now = int(time.time())
        with closing(sqlite3.connect(self.path, timeout=1)) as db, db:
            db.execute("INSERT OR IGNORE INTO pushes VALUES (?, ?, ?, ?, 0)",
                       (ident, commit, now, now))

    def step(self, send):
        now = int(time.time())
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("DELETE FROM pushes WHERE created < ?", (now - 2 * 86400,))
            row = db.execute("""SELECT id, sha, tries FROM pushes
                                WHERE due <= ? ORDER BY due LIMIT 1""", (now,)).fetchone()
        if not row:
            return False
        ident, commit, tries = row
        try:
            status = send(ident, commit)
        except (OSError, http.client.HTTPException):
            status = 0
        due = None
        if 200 <= status < 300:
            result = "accepted"
        elif tries < 7 and (status in (0, 408, 429) or status >= 500):
            due = now + min(3600, 60 * 2**tries)
            result = "retrying"
        else:
            result = "failed - check provider settings and push again"
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("UPDATE pushes SET tries = tries+1, due = ? WHERE id = ?", (due, ident))
        print(ident, status, result, flush=True)
        return True


def handler(key, game, queue):
    class Receive(BaseHTTPRequestHandler):
        timeout = 5

        def log_message(self, *args):
            pass  # Do not log URLs, headers or content.

        def do_POST(self):
            self.send_response(self.receive())
            self.send_header("Content-Length", "0")
            self.end_headers()

        def receive(self):
            if self.path != "/push":
                return 404
            lengths = self.headers.get_all("Content-Length", [])
            if ("Transfer-Encoding" in self.headers or len(lengths) != 1
                    or not re.fullmatch("[0-9]{1,6}", lengths[0])):
                return 400
            size = int(lengths[0])
            if size > 16384:
                return 413
            raw = self.rfile.read(size)
            if len(raw) != size:
                return 400
            try:
                return verify(self.headers, raw, key, game, queue.add)
            except sqlite3.Error:
                return 503  # Let Blazium retry if the write did not commit.

    return Receive


if __name__ == "__main__":
    os.umask(0o077)
    game = str(UUID(os.environ["GAME_UID"]))
    secret = os.environ["WEBHOOK_SECRET"]
    key = base64.b64decode(secret.removeprefix("whsec_"), validate=True)
    if not secret.startswith("whsec_") or len(key) != 32:
        raise ValueError("Copy the complete webhook signing key")
    send = provider(os.environ["CI_TARGET"], os.environ["CI_TRIGGER_TOKEN"], game)
    queue = Queue(Path(os.environ["QUEUE_DIR"]) / "pushes.sqlite3")
    with ThreadingHTTPServer(("127.0.0.1", 8787), handler(key, game, queue)) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        while True:
            if not queue.step(send):
                time.sleep(1)
