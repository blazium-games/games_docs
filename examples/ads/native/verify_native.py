"""Compile the Windows examples and verify their shared request code on loopback."""
import argparse
import importlib.util
import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import tempfile
import threading

HERE = Path(__file__).resolve().parent
SERVER = HERE.parent / "webgodot" / "mock_ads.py"
PASS = ("POST", "/api/v1/public/ads/pass")
CONFIG = ("GET", "/v1/apps/demo/config")
DECIDE = ("POST", "/v1/decide")


def compile_examples(work, unity):
    env = os.environ.copy()
    env.update(TEMP=str(work), TMP=str(work))
    csc = Path(os.environ["SystemRoot"]) / "Microsoft.NET/Framework64/v4.0.30319/csc.exe"
    if not csc.is_file():
        raise SystemExit("Use Windows x64 with the .NET Framework 4.8 compiler installed.")
    for source in ("LocalSponsor.cs", "LocalSponsor.cpp", "LocalSponsor.h"):
        shutil.copyfile(HERE / source, work / source)
    subprocess.run([str(csc), "/nologo", "/define:ADS_LOCAL_CHECK",
                    "/r:System.Net.Http.dll", "/r:System.Runtime.Serialization.dll",
                    "/out:UnityCheck.exe", "LocalSponsor.cs"],
                   cwd=work, env=env, check=True, timeout=60)
    if unity:
        # Reference only local managed assemblies. Never invoke the editor.
        data = unity.resolve(strict=True).parent / "Data"
        api = data / "UnityReferenceAssemblies" / "unity-4.8-api"
        engine = data / "Managed" / "UnityEngine"
        refs = [api / name for name in (
            "mscorlib.dll", "System.dll", "System.Core.dll", "System.Net.Http.dll",
            "System.Runtime.Serialization.dll", "System.Xml.dll", "Facades/netstandard.dll",
            "Facades/System.Runtime.dll",
        )]
        refs.extend(engine / f"UnityEngine.{module}Module.dll"
                    for module in ("Core", "IMGUI", "TextRendering"))
        subprocess.run([str(csc), "/nologo", "/noconfig", "/nostdlib+", "/target:library",
                        "/define:UNITY_EDITOR_WIN", "/out:UnityEditorCheck.dll",
                        *(f"/r:{ref}" for ref in refs), "LocalSponsor.cs"],
                       cwd=work, env=env, check=True, timeout=60)
        print("Unity editor branch compiled against installed managed assemblies.", flush=True)

    # Use an existing x64 developer prompt or select an installed toolchain.
    # No package manager or network restore is involved.
    init = ""
    if not (env.get("VSCMD_ARG_TGT_ARCH") == "x64" and shutil.which("cl.exe")):
        finder = Path(os.environ["ProgramFiles(x86)"]) / "Microsoft Visual Studio/Installer/vswhere.exe"
        if not finder.is_file():
            raise SystemExit("Run from an x64 Native Tools Command Prompt for Visual Studio.")
        vs = subprocess.check_output([str(finder), "-latest", "-products", "*", "-requires",
                                      "Microsoft.VisualStudio.Component.VC.Tools.x86.x64",
                                      "-property", "installationPath", "-utf8"],
                                     encoding="utf-8", timeout=15).strip()
        dev = Path(vs) / "Common7/Tools/VsDevCmd.bat"
        if not vs or not dev.is_file():
            raise SystemExit("No installed x64 MSVC toolchain found.")
        env["SPONSOR_VSDEV"] = str(dev)
        init = 'call "%SPONSOR_VSDEV%" -arch=x64 -host_arch=x64 -no_logo || exit /b 1\n'
    # Build the editor's static library too. Its Unreal UI is a separate file.
    commands = (
        "@echo off\n" + init +
        "cl /nologo /EHsc /std:c++20 /MD /c LocalSponsor.cpp || exit /b 1\n"
        "lib /nologo /out:LocalSponsor.lib LocalSponsor.obj || exit /b 1\n"
        "cl /nologo /EHsc /std:c++20 /MD /DADS_LOCAL_CHECK /FoCheck.obj LocalSponsor.cpp "
        "/Fe:UnrealCheck.exe /link winhttp.lib windowsapp.lib ole32.lib || exit /b 1\n"
    )
    (work / "compile.cmd").write_text(commands, encoding="ascii")
    subprocess.run([os.environ["ComSpec"], "/d", "/c", "compile.cmd"],
                   cwd=work, env=env, check=True, timeout=180)


def verify(work):
    sys.dont_write_bytecode = True
    spec = importlib.util.spec_from_file_location("mock_ads", SERVER)
    mock = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mock)

    class Server(mock.ThreadingHTTPServer):
        allow_reuse_address = False

        def server_bind(self):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
            super().server_bind()

    class Monitor(mock.Example):
        def parse_request(self):
            if not super().parse_request():
                return False
            route = (self.command, self.path)
            expected = "Bearer local-preview-account" if route == PASS else None
            if self.headers.get("Authorization") != expected or "Cookie" in self.headers:
                self.server.calls.append("credentials")
            self.server.calls.append(route if route in (PASS, CONFIG, DECIDE) else "unexpected")
            return True

        def decide(self, data):
            # The mock has already validated the fields and UUID. Check retry
            # continuity without storing the UUID or printing any payload.
            fingerprint = hash(data["session"])
            if self.server.decisions == 0:
                self.server.session_check = fingerprint
            token = "demo-fresh" if self.server.decisions else "demo-pass"
            if (data["platform"] != "windows" or data["pass"] != token or
                    fingerprint != self.server.session_check):
                self.server.calls.append("invalid decision")
            self.server.decisions += 1
            super().decide(data)

    if not {"refresh-ok", "refresh-denied", "mismatched-test", "missing-test"} <= set(mock.CASES):
        raise SystemExit("Please use the matching mock with the test flag and pass refresh cases.")

    with Server(("127.0.0.1", 8090), Monitor) as server:
        server.calls = []
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            for case in mock.CASES:
                server.case = case
                expected = [PASS]
                if case not in ("school", "stale", "other-app", "signed-out", "deny", "live", "expired-pass", "error", "timeout"):
                    expected.append(CONFIG)
                    if case not in ("disabled", "wrong-placement"):
                        expected.append(DECIDE)
                if case in ("refresh-ok", "refresh-denied"):
                    expected.extend([PASS, DECIDE])
                filled = case in ("fill", "refresh-ok")
                text = "Sponsored | Pocket Orchard | Grow a tiny garden." if filled else "NO_AD"
                for client in ("UnityCheck.exe", "UnrealCheck.exe"):
                    server.calls.clear()
                    server.decisions = 0
                    server.refresh = False
                    run = subprocess.run([str(work / client)], cwd=work, check=True,
                                         capture_output=True, text=True, timeout=4.8 if case == "timeout" else 15)
                    server.session_check = None
                    if (run.stdout.strip() != text or run.stderr or server.calls != expected or
                            server.decisions != expected.count(DECIDE)):
                        raise SystemExit(f"{client} {case} failed, calls {server.calls}, expected {expected}")
                    print(client, case, "OK", flush=True)
        finally:
            server.shutdown()
            thread.join()
    print(f"{2 * len(mock.CASES)} checks passed. No engine UI was run.")


if __name__ == "__main__":
    if sys.platform != "win32":
        raise SystemExit("This check needs Windows.")
    parser = argparse.ArgumentParser()
    parser.add_argument("--unity", type=Path, help="Path to Unity.exe, used only to find managed references")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="local-check-", dir=HERE) as tmp:
        compile_examples(Path(tmp), args.unity)
        verify(Path(tmp))
