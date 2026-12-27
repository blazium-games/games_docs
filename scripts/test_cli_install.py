"""Exercise fresh CLI installs on hosted runners. Only package managers use the network."""
import json
import os
import platform
import shutil
import subprocess
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path


def run(*args, expected=0, env=None):
    exe = shutil.which(args[0])
    if not exe:
        raise RuntimeError(f"Command missing: {args[0]}")
    result = subprocess.run([exe, *args[1:]], env=env, text=True, encoding="utf-8",
                            errors="replace", stdin=subprocess.DEVNULL,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=420)
    output = result.stdout.strip()
    print(*args, "->", result.returncode, output[:600], flush=True)
    if result.returncode != expected:
        raise RuntimeError(f"{args} expected {expected}, got {result.returncode}\n{output}")
    return output


def npm_install(package, command, previous):
    latest = run("npm", "view", package, "version")
    for action in (["install", "-g", package], ["install", "-g", f"{package}@{previous}"],
                   ["update", "-g", package]):
        run("npm", *action)
        version = previous if action[-1].endswith(previous) else latest
        if version not in run(command, "--version"):
            raise RuntimeError(f"Expected {command} {version}")
    return latest


def mac_install():
    repo = "https://github.com/blazium-games/blazium-cli.git"
    run("git", "clone", "--depth", "1", "--branch", "v0.1.57", repo, "engine")
    for tag in ("v0.1.57", "v0.1.58"):
        if tag == "v0.1.58":
            run("git", "-C", "engine", "fetch", "--depth", "1", "origin", "tag", tag)
            run("git", "-C", "engine", "checkout", tag)
        run("git", "-C", "engine", "describe", "--tags", "--exact-match")
        run("go", "-C", "engine", "build", "-o", str(bindir / "blazium-cli"), ".")
        run("blazium-cli", "--version")  # Source tags embed the development version.
    return f"source {tag}"


class Reject(BaseHTTPRequestHandler):
    def reject(self):
        self.server.requests.append((self.command, self.path))
        self.send_response(401)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(b'{"success":false,"error":{"code":4025,"message":"Rejected"}}')

    do_GET = do_POST = reject


def smoke():
    Path("export/windows").mkdir(parents=True)
    Path("export/windows/demo.txt").write_text("offline fixture")
    with HTTPServer(("127.0.0.1", 0), Reject) as server:
        server.requests = []
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        base = f"http://127.0.0.1:{server.server_port}"
        env = {k: v for k, v in os.environ.items() if not k.startswith("BLAZIUM_")}
        env.update(BLAZIUM_API_URL=base + "/api/v1", BLAZIUM_UPLOAD_URL=base + "/upload",
                   BLAZIUM_MCP_URL=base + "/mcp", NO_PROXY="127.0.0.1",
                   HTTP_PROXY="http://127.0.0.1:1", HTTPS_PROXY="http://127.0.0.1:1")
        run("chauffeur", "genbuild", "--version", "1.0.0", env=env)
        run("chauffeur", "setfiles", "--files", "./export/windows", "--os", "windows",
            "--arch", "x86_64", "--version", "1.0.0", env=env)
        for name in ("build.yml", "addfiles.yml"):
            if not Path(name).stat().st_size:
                raise RuntimeError(f"Empty {name}")
        for command in (["info"], ["addfiles", "--asset", "addfiles.yml"]):
            message = run("chauffeur", *command, env=env, expected=1)
            if "BLAZIUM_ACCESS_TOKEN" not in message:
                raise RuntimeError("Missing access token instructions")
        env["BLAZIUM_ACCESS_TOKEN"] = "invalid"
        if "BLAZIUM_SECRET_KEY" not in run("chauffeur", "info", env=env, expected=1):
            raise RuntimeError("Missing secret instructions")
        env.update(BLAZIUM_SECRET_KEY="invalid", BLAZIUM_MCP_TOKEN="invalid")
        run("chauffeur", "addfiles", "--asset", "absent.yml", env=env, expected=1)
        run("blazium-cli", "deploy", "check", "absent.apk", "--for", "meta", env=env, expected=2)
        if server.requests:
            raise RuntimeError(f"Unexpected network request: {server.requests}")
        run("chauffeur", "info", env=env, expected=2)
        run("blazium-cli", "api", "refresh", env=env, expected=4)
        server.shutdown()
        thread.join()
        if set(server.requests) != {("GET", "/api/v1/tool/info"), ("POST", "/mcp")}:
            raise RuntimeError(f"Unexpected requests: {server.requests}")
    run("chauffeur", "info", env=env, expected=3)
    run("blazium-cli", "api", "refresh", env=env, expected=3)


def main():
    for command in ("blazium-cli", "chauffeur"):
        if shutil.which(command):
            raise RuntimeError(f"{command} already installed")
    games = npm_install("@blazium-games/cli", "chauffeur", "0.1.76")
    mac = platform.system() == "Darwin"
    engine = mac_install() if mac else npm_install("@blazium-engine/cli", "blazium-cli", "0.1.57")
    smoke()
    run("npm", "uninstall", "-g", "@blazium-games/cli")
    if mac:
        (bindir / "blazium-cli").unlink()
    else:
        run("npm", "uninstall", "-g", "@blazium-engine/cli")
    for command in ("blazium-cli", "chauffeur"):
        if shutil.which(command):
            raise RuntimeError(f"{command} still on PATH")
    print("CLI_RESULT", json.dumps(dict(os=platform.system(), chauffeur=games, engine=engine,
          install_update_remove="passed", first_upload="stopped at key", wrong_key=[2, 4],
          offline=[3, 3], missing_file=[1, 2])))


if __name__ == "__main__":
    original = Path.cwd()
    with tempfile.TemporaryDirectory() as tmp:
        os.chdir(tmp)
        try:
            prefix = Path(tmp) / "prefix"
            bindir = prefix if os.name == "nt" else prefix / "bin"
            bindir.mkdir(parents=True)
            os.environ["npm_config_prefix"] = str(prefix)
            os.environ["PATH"] = str(bindir) + os.pathsep + os.environ["PATH"]
            main()
        finally:
            os.chdir(original)
