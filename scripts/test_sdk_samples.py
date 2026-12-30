"""Check inline calls as well as fenced examples. Run from the docs root.

python3 scripts/test_sdk_samples.py [directory containing pinned SDK checkouts]
Requires Git, a C++17 compiler, Node and Lua 5.3. No engine installation.
"""
import os
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory

RELEASES = {
    "games_unreal": ("v2.12.0", "386b5b5cb61b64e1a3ab7df5b068720ad7ae82ab"),
    "games_defold": ("v1.2.0", "fac1f7caa0328dd0b97dc6870299386249b4d162"),
    "games_sdk": ("sdk-v2.4.10", "66641709417951b61d107b1a66d4620fb15427ed"),
}
FIXTURES = Path("scripts/testdata")
FENCE = re.compile(r"^ *```([\w+#-]*)[^\n]*\n(.*?)^ *```", re.M | re.S)


def sdk_sources(directory):
    for repo, (tag, revision) in RELEASES.items():
        path = directory / repo
        if not path.exists():
            subprocess.run(["git", "clone", "-q", "--depth", "1", "--branch", tag,
                            f"https://github.com/blazium-games/{repo}.git", path],
                           env={**os.environ, "GIT_LFS_SKIP_SMUDGE": "1"}, check=True)
        head = subprocess.check_output(["git", "-C", path, "rev-parse", "HEAD"], text=True).strip()
        assert head == revision, f"{repo} {tag} expected {revision}, got {head}"
        print(repo, tag, head)


def samples():
    for path in sorted(Path("docs").rglob("*.md*")):
        if path.suffix not in {".md", ".mdx"}:
            continue
        text = path.read_text(encoding="utf8")
        for m in FENCE.finditer(text):
            lang, code = m.groups()
            line = text.count("\n", 0, m.start()) + 2
            if lang == "html":
                for js in re.findall(r"<script\b[^>]*>(.*?)</script>", code, re.S):
                    if js.strip():
                        yield path, line, "js", js
            else:
                yield path, line, lang.lower(), code
        prose = FENCE.sub(lambda m: "\n" * m[0].count("\n"), text)
        for m in re.finditer(r"`([^`\n]+)`", prose):
            yield path, prose.count("\n", 0, m.start()) + 1, "inline", m[1]


def unreal_api(headers):
    # The engine is unavailable on public runners. Preserve the public signatures,
    # defaults, static qualifiers and delegate types used by the samples.
    result = []
    for name in ["FBlaziumApi", "FBlaziumMetrics", "FBlaziumRemoteConfig",
                 "UBlaziumPlayerSession", "UBlaziumBugForm", "UBlaziumSapi"]:
        text = (headers / (name[1:] + ".h")).read_text(encoding="utf8")
        if name == "UBlaziumPlayerSession":
            assert "DECLARE_DYNAMIC_MULTICAST_DELEGATE(FBlaziumSignInChanged);" in text
        body = text.split("class BLAZIUMGAMES_API " + name, 1)[1].split("public:", 1)[1]
        body = re.split(r"^(?:private:|protected:|};)", body, flags=re.M)[0]
        result.append(f"struct {name} {{")
        for line in body.splitlines():
            match = re.match(
                r"\s*((?:static )?(?:FString|void|bool|double|FBlaziumApi&|UBlaziumSapi\*|UBlaziumBugForm\*) "
                r"\w+\(.*?\)(?: const)?)(?:;| \{)", line)
            if match and re.search(r"\b(?:Get|SetConsent|RecordEvent|RecordStandardEvents|ReportBug|Enable|"
                                   r"SetAttributes|Count|Gauge|Distribution|Flush|GetNumber|Fetch|Configure|"
                                   r"RestoreSaved|IsSignedIn|StartSignIn|OpenBugForm|CallLogic)\(", line):
                result.append(match[1] + ";")
            if re.fullmatch(r"(?:static FSimpleMulticastDelegate|FBlaziumSignInChanged) \w+;", line.strip()):
                result.append(line)
        result.append("};")
    return "\n".join(result)


def compile_samples(sources, snippets):
    headers = sources / "games_unreal/Source/BlaziumGames/Public"
    api = headers.joinpath("BlaziumApi.h").read_text(encoding="utf8")
    cpp = ['#include "blazium_api.h"', '#include "blazium_gameserver.h"', '#include "sample_engine.hpp"',
           "struct FBlaziumBugFormOptions {};", unreal_api(headers)]
    count = native = 0
    types = set(re.findall(r"class BLAZIUMGAMES_API (\w+)", "\n".join(
        h.read_text(encoding="utf8") for h in headers.glob("*.h"))))
    for path, line, lang, code in snippets:
        mark = f'#line {line} "{path.as_posix()}"'
        if lang in ("cpp", "c", "c++", "cxx", "cc"):
            # The HTTP example is a translation unit, other snippets are statements.
            code = re.sub(r'^#include "(?:HttpModule|Interfaces/IHttpRequest|Interfaces/IHttpResponse).h"', "", code, flags=re.M)
            if "static void SendEvent" not in code:
                code = "struct AMyActor : UObject { void HandleSignIn(); void run() {\n" + mark + "\n" + code + "\n} };"
            cpp.append(f"namespace Sample{count} {{\n{mark}\n{code}\n}}")
            count += 1
        elif lang == "inline":
            if re.fullmatch(r"[FU]Blazium\w+", code):
                assert code in types, (path, line, code)
            if re.match(r"Blazium(?:API|GameServer)_", code):
                cpp.extend([mark, "void native" + str(native) + "() {",
                            "uint16_t port{}; BlaziumErrMsg err{}; const char *version{}, *server_key{}, *user_uid{}, *name{}, *fields_json{};",
                            mark, "(void)" + code + "; }"])
                native += 1
            if re.match(r"[FU]Blazium\w+::", code):
                # "(...)" in prose names a method without giving its arguments.
                if code.endswith("(...)"):
                    method = code.removesuffix("(...)").split(".")[-1]
                    assert re.search(r"\b" + re.escape(method) + r"\(", api), (path, line, code)
                else:
                    cpp.extend([f"struct AMyActor{count} : UObject {{ void run() {{",
                                "FString Message, ClientVersion, OsName, Arch, LogText, BuildId, ScreenshotPath;",
                                "FString Logic, Method, BodyJson; bool bAnonymous{}; FBlaziumBugFormOptions Options;",
                                mark, code + "; } };"])
                    count += 1
    assert native >= 56 and count >= 9, (native, count)
    subprocess.run([os.environ.get("CXX", "g++"), "-std=c++17", "-fsyntax-only", "-x", "c++",
                    "-I", sources / "games_sdk/public/blazium", "-I", FIXTURES, "-"],
                   input="\n".join(cpp), text=True, check=True)
    print(f"Compiled {native} native references and {count} C++ examples")


def bindings(sources):
    cpp = (sources / "games_defold/blazium_games/src/core/blazium_api.cpp").read_text(encoding="utf8")
    methods = dict(re.findall(r'\{"games", "(\w+)", WebPolicy::\w+, "([^"]*)"\}', cpp))
    page = Path("docs/analytics/sdk-event-api.md").read_text(encoding="utf8")
    table = page.split("### Idiomatic names by language", 1)[1].split("###", 1)[0]
    rows = [re.findall(r"`([^`]+)`", line) for line in table.splitlines() if line.startswith("| `")]
    assert len(rows) == 20, "expected all 20 SDK bindings"
    api = (sources / "games_unreal/Source/BlaziumGames/Public/BlaziumApi.h").read_text(encoding="utf8")
    for event, _, _, native, unreal, lua, web in rows:
        assert lua == {"ad": "ad_event", "error": "error_event"}.get(event, event), event
        assert methods.get(lua) == "analytics." + web, (event, lua, web)
        assert unreal == native.removeprefix("BlaziumAPI_") and f"FString {unreal}(" in api, (event, unreal)
    print("Matched 20 event API rows against Unreal methods and Defold web actions")
    return methods


def run_lua(work, methods, snippets):
    count = 0
    for path, line, lang, code in snippets:
        if lang == "inline" and code.startswith("blazium.games."):
            kind = code.split(".")[2].split("(")[0]
        elif lang == "lua" and "blazium." in code:
            kind = "init" if "function init(" in code else "analytics"
        else:
            continue
        source = work / f"{path.stem}-{line}.lua"
        source.write_text(code, encoding="utf8")
        subprocess.run([os.environ.get("LUA", "lua5.3"), FIXTURES / "defold_samples.lua",
                        source, kind, *methods], check=True)
        count += 1
    assert count >= 4
    print(f"Ran {count} Lua examples against the Defold binding list and argument fixtures")


def javascript(snippets):
    count = 0
    for path, line, lang, code in snippets:
        if lang not in ("js", "javascript", "mjs"):
            continue
        check = subprocess.run(["node", "--check", "--input-type=module"], input=code, text=True)
        assert check.returncode == 0, f"{path}:{line}"
        count += 1
    assert count >= 21
    print(f"Parsed {count} JavaScript examples including inline HTML scripts")


if __name__ == "__main__":
    with TemporaryDirectory() as tmp:
        work = Path(tmp)
        sources = Path(sys.argv[1]) if len(sys.argv) > 1 else work
        sdk_sources(sources)
        snippets = list(samples())
        compile_samples(sources, snippets)
        run_lua(work, bindings(sources), snippets)
        javascript(snippets)
