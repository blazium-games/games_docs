"""Run the migration commands against synthetic Git repositories only."""
import hashlib
import os
from pathlib import Path
import platform
import shutil
import subprocess as sp
import tempfile
import time

proof = Path("proof").resolve()
proof.mkdir(exist_ok=True)
summary = (proof / "transfer.txt").open("w", encoding="utf8", buffering=1)
work = Path(tempfile.mkdtemp(prefix="Game migration "))
os.chdir(work)
os.environ.update(GIT_CONFIG_GLOBAL=str(work / "gitconfig"), GIT_TERMINAL_PROMPT="0",
                  GIT_AUTHOR_NAME="Sample Team", GIT_AUTHOR_EMAIL="sample@example.invalid",
                  GIT_COMMITTER_NAME="Sample Team", GIT_COMMITTER_EMAIL="sample@example.invalid")


def log(*args):
    print(*args, file=summary)
    print(*args, flush=True)


def git(*args):
    log("$ git", *args)
    return sp.check_output(["git", *args], text=True, timeout=45).strip()


def refs(remote):
    return sorted(git("ls-remote", "--heads", remote).splitlines())


log(platform.system(), git("--version"), git("lfs", "version"))
git("init", "--bare", "-b", "main", "source.git")
git("init", "--bare", "-b", "main", "target.git")
source = (work / "source.git").as_uri()
destination = (work / "target.git").as_uri()
git("init", "-b", "main", "demo")
os.chdir("demo")
git("lfs", "install", "--local")
git("lfs", "track", "*.bin")
payloads = {}


def version(label):
    blob = hashlib.sha256(label.encode()).digest() * 300
    payloads[hashlib.sha256(blob).hexdigest()] = blob
    Path("terrain.bin").write_bytes(blob)
    git("add", ".gitattributes", "terrain.bin")
    git("commit", "-m", label)


version("Initial scene")
git("tag", "demo-start")
git("switch", "-c", "levels/alternate")
version("Optional planet")
git("switch", "--detach")
version("Archived build")
git("tag", "-a", "archive", "-m", "Build known only by its release tag")
git("switch", "main")
version("Main menu")
git("remote", "add", "origin", source)
git("push", "origin", "--all")
git("push", "origin", "--tags")
os.chdir(work)
git("clone", "--bare", "-c", "credential.useHttpPath=true", source, "transfer.git")
os.chdir("transfer.git")
git("lfs", "install", "--local")
git("lfs", "fetch", "--all", "origin")
tags = git("show-ref", "--tags")
git("bundle", "create", "../release-tags.bundle", "--tags")
git("bundle", "verify", "../release-tags.bundle")
git("remote", "add", "blazium", destination)
git("lfs", "push", "--all", "blazium")
git("-c", "push.followTags=false", "push", "blazium", "refs/heads/main:refs/heads/main")
git("-c", "push.followTags=false", "push", "blazium", "--all")
assert refs("origin") == refs("blazium") and len(refs("origin")) == 2
assert not git("ls-remote", "--tags", "blazium")
log("Both remote branch tips match. Destination stores only branches.")
os.chdir(work)
git("clone", "-c", "credential.useHttpPath=true", destination, "check")
os.chdir("check")
git("fetch", "../release-tags.bundle", "refs/tags/*:refs/tags/*")
assert tags == git("show-ref", "--tags")
git("lfs", "fetch", "--all", "origin")
git("fsck", "--full")
for sha, original in payloads.items():
    assert (Path(".git/lfs/objects") / sha[:2] / sha[2:4] / sha).read_bytes() == original
log("Two original tag IDs restored, including the annotated tag on a detached commit.")
log("All four LFS objects restored byte for byte.")
if os.name == "nt":
    # Use the Git for Windows copy even if cmd only includes git.exe.
    viewer = Path(shutil.which("git")).parent.parent / "cmd" / "gitk.exe"
    p = sp.Popen([str(viewer) if viewer.exists() else "gitk", "--all"])
    time.sleep(6)
    sp.run(["powershell.exe", "-NoProfile", "-Command", r"""
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public static class Capture { [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr window, IntPtr dc, uint flags); }'
$ui=Get-Process | Where-Object { $_.MainWindowTitle -like '*gitk*check*' -or $_.MainWindowTitle -like '*check*gitk*' } | Select-Object -First 1
if (!$ui) { Get-Process | Where-Object { $_.ProcessName -match 'gitk|wish' } | Select-Object ProcessName,MainWindowTitle; exit 2 }
Write-Output $ui.MainWindowTitle
$image=New-Object System.Drawing.Bitmap 1380,940
$gfx=[System.Drawing.Graphics]::FromImage($image)
$dc=$gfx.GetHdc()
$ok=[Capture]::PrintWindow($ui.MainWindowHandle,$dc,2)
$gfx.ReleaseHdc($dc)
if (!$ok) { exit 3 }
$image.Save($env:CAPTURE,[System.Drawing.Imaging.ImageFormat]::Png)
$gfx.Dispose()
$image.Dispose()
$ui.CloseMainWindow()
"""], check=True, env=dict(os.environ, CAPTURE=str(proof / "history.png")))
else:
    p = sp.Popen(["gitk", "--all"])
    time.sleep(4)
    window = sp.check_output(["xdotool", "search", "--onlyvisible", "--name", "gitk"], text=True).splitlines()[0]
    log(sp.check_output(["xdotool", "getwindowname", window], text=True).strip())
    sp.run(["scrot", str(proof / "history.png")], check=True)
    sp.run(["xdotool", "key", "--window", window, "q"])
assert (proof / "history.png").stat().st_size > 12000
log("PASS", platform.system())
