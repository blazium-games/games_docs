"""Commands run from the root of the trusted automation repository."""
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
from urllib.request import urlopen
from uuid import UUID
import zipfile

FILES = ("Game.x86_64", "Game.pck")
ENGINE = "0.6.927"


def command(*args, cwd=None, env=None):
    return subprocess.run(args, check=True, cwd=cwd, env=env,
                          stdout=subprocess.PIPE, text=True).stdout.strip()


def inputs():
    game = str(UUID(os.environ["GAME_UID"]))
    sha = os.environ["PUSH_COMMIT"]
    if (os.environ["PUSH_GAME"] != game or not re.fullmatch("[0-9a-f]{40}", sha)
            or sha == "0" * 40 or not re.fullmatch("[0-9a-f]{32}", os.environ["DELIVERY"])):
        raise SystemExit("Check the game, commit and delivery ID")
    if not os.environ.get("BLAZIUM_GIT_TOKEN"):
        raise SystemExit("Set BLAZIUM_GIT_TOKEN for this environment")
    print("Delivery", os.environ["DELIVERY"], "commit", sha, flush=True)
    return game, sha


def checkout(game, sha, source, url):
    env = dict(os.environ, GIT_TERMINAL_PROMPT="0", GIT_LFS_SKIP_SMUDGE="1",
               GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL=os.devnull)

    def git(*args):
        return command("git", *args, cwd=source, env=env)

    git("init", "-q", "--separate-git-dir", str(source.parent / "metadata"))
    git("config", "http.followRedirects", "false")
    git("config", "credential.useHttpPath", "true")
    git("config", "credential.helper", f"!chauffeur git-credential --game {game} --automation")
    git("remote", "add", "origin", url)
    git("lfs", "install", "--local")
    git("fetch", "--depth=1", "--no-tags", "origin", "refs/heads/main")
    if git("rev-parse", "FETCH_HEAD") != sha:
        raise SystemExit("This push was superseded on main. Run the latest delivery.")
    if git("ls-tree", "--name-only", "FETCH_HEAD", "--", ".lfsconfig"):
        raise SystemExit("Use the built-in Blazium LFS endpoint without .lfsconfig")
    git("checkout", "-q", "--detach", sha)
    del env["GIT_LFS_SKIP_SMUDGE"]
    git("lfs", "pull", "origin")
    git("lfs", "fsck", "--objects", "--pointers")
    if any(" - " in line[:13] for line in git("lfs", "ls-files").splitlines()):
        raise SystemExit("An LFS pointer is still present")
    (source / ".git").unlink()


def install_chauffeur(root):
    # dist.integrity from @blazium-games/cli-linux-x64@0.1.88.
    url = "https://registry.npmjs.org/@blazium-games/cli-linux-x64/-/cli-linux-x64-0.1.88.tgz"
    digest = "lePZ8O2OkoNI1JR9MCxIRIBbm84nAsXmvU45ku+YZGb9XU7rDrqQGx8gIgkZCvI9SMP/EF+gCqEMcAwlOe8WBg=="
    archive = root / "chauffeur.tgz"
    with urlopen(url, timeout=90) as response, archive.open("wb") as out:
        shutil.copyfileobj(response, out)
    with archive.open("rb") as f:
        if hashlib.file_digest(f, "sha512").digest() != base64.b64decode(digest):
            raise SystemExit("Checksum mismatch for Chauffeur")
    exe = root / "chauffeur"
    with tarfile.open(archive, "r:gz") as package:
        with package.extractfile("package/bin/chauffeur") as binary, exe.open("wb") as out:
            shutil.copyfileobj(binary, out)
    exe.chmod(0o755)
    os.environ["PATH"] = str(root) + os.pathsep + os.environ["PATH"]
    print(command("chauffeur", "--version"), flush=True)


def install_editor(root):
    # Published SHA-256 values from editors.json and template_files.json for this release.
    def install(name, digest, target):
        archive = root / (name + ".zip")
        url = f"https://cdn.blazium.app/release/{ENGINE}/{name}.zip"
        with urlopen(url, timeout=90) as response, archive.open("wb") as out:
            shutil.copyfileobj(response, out)
        with archive.open("rb") as f:
            if hashlib.file_digest(f, "sha256").hexdigest() != digest:
                raise SystemExit(f"Checksum mismatch for {name}")
        target.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(archive) as z:
            files = [p for p in z.namelist() if not p.endswith("/")]
            member, = files if len(files) == 1 else [p for p in files if Path(p).name == name]
            with z.open(member) as binary, target.open("wb") as out:
                shutil.copyfileobj(binary, out)
        target.chmod(0o755)

    editor = root / "blazium"
    install(f"BlaziumEditor_v{ENGINE}_linux.x86_64",
            "895634ccd42b40eb82f0343de348a755551b3382b62e42bf9f5fbaff8d6342fe", editor)
    (root / "_sc_").touch()  # Self-contained editor data and templates for this run.
    templates = root / "editor_data" / "export_templates" / f"{ENGINE}.release"
    install("linux_release.x86_64",
            "4ef75fafc73d231b1f1e8dc319fe354d8694502e3ada7fc2b5c7ad05becb1ce3",
            templates / "linux_release.x86_64")
    return editor


def check_output(folder):
    if folder.is_symlink() or {p.name for p in folder.iterdir()} != set(FILES):
        raise SystemExit("Expected only Game.x86_64 and Game.pck. Disable Embed PCK.")
    for name in FILES:
        path = folder / name
        if path.is_symlink() or not path.is_file() or path.stat().st_size == 0:
            raise SystemExit(f"Missing or invalid export file {name}")


def export(editor, source, output):
    if not (source / "project.godot").is_file():
        raise SystemExit("Place project.godot in the repository root")
    # Do not pass CI credentials or interpret editor output as runner commands.
    env = {k: os.environ[k] for k in ("PATH", "HOME", "LANG", "TMPDIR", "SystemRoot", "APPDATA",
                                      "LOCALAPPDATA", "TEMP", "TMP") if k in os.environ}
    output.mkdir()
    for args in (["--import"], ["--export-release", "Linux", str(output.resolve() / FILES[0])]):
        print("Blazium", args[0], flush=True)
        result = subprocess.run([editor, "--headless", "--path", str(source), *args],
                                cwd=source, env=env, stdout=subprocess.DEVNULL,
                                stderr=subprocess.DEVNULL, timeout=1200)
        if result.returncode:
            raise SystemExit(f"Blazium {args[0]} failed. Check the Linux preset and templates locally.")
    check_output(output)


def build(game, sha):
    with tempfile.TemporaryDirectory() as tmp:
        source = Path(tmp) / "game"
        source.mkdir()
        checkout(game, sha, source, f"https://git.blazium.games/games/{game}.git")
        os.environ.pop("BLAZIUM_GIT_TOKEN")
        editor = install_editor(Path(tmp))
        export(editor, source, Path("export"))


def deploy(game, sha):
    if not all(os.environ.get(k) for k in ("BLAZIUM_ACCESS_TOKEN", "BLAZIUM_SECRET_KEY")):
        raise SystemExit("Set both deploy key values on the development environment")
    output = Path("export")
    check_output(output)
    # Artifact downloads may strip the executable bit. Never run a game in this job.
    (output / FILES[0]).chmod(0o755)
    head = json.loads(command("chauffeur", "repo", "head", "--game", game, "--branch", "main", "--json"))
    if head["commit"] != sha:
        raise SystemExit("A newer push reached main. Skipping this deployment.")
    os.environ.pop("BLAZIUM_GIT_TOKEN")
    info = json.loads(command("chauffeur", "info", "--json"))
    if not info["ok"] or info["info"]["game_uid"] != game:
        raise SystemExit("The deploy key belongs to another game")
    command("chauffeur", "setfiles", "--version", "git-" + sha[:20], "--os", "linux",
            "--arch", "x86_64", "--channel", "dev", "--files", str(output))
    result = json.loads(command("chauffeur", "addfiles", "--asset", "addfiles.yml",
                                "--external-id", sha, "--json"))
    if not result["ok"] or len(result["builds"]) != 1:
        raise SystemExit("No single build returned by Chauffeur")
    record = result["builds"][0]
    if not record["build_id"] or not record["file_uid"] or record["channel"] != "dev":
        raise SystemExit("Incomplete dev upload")
    print("Uploaded Linux dev build", record["build_id"], "file", record["file_uid"])


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        install_chauffeur(Path(tmp))
        {"build": build, "deploy": deploy}[sys.argv[1]](*inputs())
