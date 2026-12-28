# Preview a sponsored text card on Windows

Use a temporary editor scene and the local mock. Each manual preview simulates one new play session. The mock serves the pass route from games_service and the configuration and decision routes from games_ads on a single loopback port. It returns a made-up owner test pass. The examples use only the `demo` app on `127.0.0.1:8090`. Leave `ADS_LIVE` off and keep these files out of player builds.

Never use ads in school or class projects, educational games or games for children. In adult games the server must also confirm the advertiser opted in. This example assumes an eligible, non-adult project. A fixed local marker simulates a desktop sign-in only on the pass route. Never put real credentials in these clients. A signed-out desktop player gets no pass. No payment, media, tracking, click handling or event reporting is involved.

1. Request the pass. Stop unless it is present, allowed, unexpired and marked `test: true`.
2. Check that ads are enabled and `main_menu` offers text.
3. Request text with a fresh session UUID. If the first decision returns HTTP 403, ask for one new pass, check it again and retry the decision with the same session. Stop after a second refusal. Other errors, rate limits and timeouts leave the menu alone.
4. Require a filled decision with `test: true`, an unexpired delivery and a complete text creative. Show the supplied **Sponsored** label with the headline and body. Allow immediate dismissal. Remove the card when the pass or delivery expires, whichever comes first.

## Check the requests without starting either editor

On Windows x64, use Python 3, the .NET Framework 4.8 C# compiler, MSVC with C++20, and a Windows SDK that includes C++/WinRT. From this directory, with port 8090 free, run the following in an x64 Native Tools Command Prompt.

```bat
python -B verify_native.py
```

The script compiles copies in a temporary folder, imports the adjacent `../webgodot/mock_ads.py` and starts its own server on `127.0.0.1:8090`. It checks the request sequence and output of both clients across 20 scenarios. Only `fill` and `refresh-ok` may print `Sponsored | Pocket Orchard | Grow a tiny garden.` The other cases must print `NO_AD`, including `refresh-denied`, `mismatched-test` and `missing-test`. Both refresh cases must request a new pass exactly once, reuse the session and skip a second configuration request.

The standalone entry points use the same C# and C++ request and validation code as the editor examples. The script also compiles the C++ static library. Pass `--unity "C:\path\to\Editor\Unity.exe"` to compile the Unity UI branch against the installed Unity 6 managed assemblies. This uses the .NET Framework reference profile in the editor's data directory. Neither check launches an engine, builds the Unreal UI module, renders the card or tests the Close button.

## Try the editor interfaces

After the standalone checks stop, start the mock in a separate terminal from this directory. Keep it running during either editor preview.

```bat
python -B ..\webgodot\mock_ads.py --case fill
```

### Unity Editor on Windows

Use a desktop project with the .NET Framework API compatibility level. Copy `LocalSponsor.cs` into `Assets` and add **Local Sponsor** to an empty GameObject in a disposable scene. Enter Play mode with a Game view at least 360 × 210. Choose **Preview local sponsor**. Check the label and both text lines, then choose **Close**. The component is compiled only in the Windows editor. Leave `ADS_LOCAL_CHECK` undefined in Unity.

### Unreal Editor on Windows

Use a temporary Unreal 5 C++ project with a Win64 Development Editor target. Build just the transport outside the project from the x64 Native Tools Command Prompt. The Windows headers and exceptions stay inside the library.

```bat
cl /nologo /EHsc /std:c++20 /MD /c LocalSponsor.cpp
lib /nologo /out:LocalSponsor.lib LocalSponsor.obj
```

Place `LocalSponsor.lib` next to your module's `.Build.cs`. Copy `LocalSponsor.h` and `UnrealSponsor.cpp` into its `Private` folder. Keep `LocalSponsor.cpp` outside the module. Add this block inside the module rules constructor.

```csharp
if (Target.Type == TargetType.Editor && Target.Platform == UnrealTargetPlatform.Win64)
{
    PrivateDependencyModuleNames.AddRange(new[] { "Slate", "SlateCore" });
    PublicAdditionalLibraries.Add(System.IO.Path.Combine(ModuleDirectory, "LocalSponsor.lib"));
    PublicSystemLibraries.AddRange(new[] { "winhttp.lib", "windowsapp.lib", "ole32.lib" });
}
```

After compiling your project's editor module, open the editor's Output Log and run `LocalSponsor.Preview`. Check the label and text in the window, then choose **Close**. The command is available only in the editor.

For a refusal check, stop the mock with Ctrl+C and restart it with `--case live`. A fresh preview should show no card. Stop the mock when finished.
