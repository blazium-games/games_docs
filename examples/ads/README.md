# Preview a text card

[Read the guide](../../docs/advertising.md) before trying the local examples. They accept only fictional test passes on your own machine. Do not ship the samples or point them at a real service.

- [Browser and Godot](webgodot/README.md) use Python 3 and a local browser or Godot 4.3.
- [Unity and Unreal](native/README.md) use Windows development tools.

## Run the checks

Leave port 8090 free. Run one check at a time. Each starts and stops its own local server.

The first command needs Python with Playwright and Chromium already installed and a Godot 4.3 executable. Pass the file path of the editor, using the console executable on Windows.

~~~sh
python webgodot/verify_examples.py --editor "path/to/godot" --output "results"
~~~

The second needs the [native build tools](native/README.md). The optional Unity path adds a check that compiles the editor component against the installed managed assemblies.

~~~sh
python native/verify_native.py
~~~

The 20 cases include refusals for a school account, a signed-out player, stale proof and proof for another game. The pass route also has separate checks for missing, invalid, guest and signed-in proof. The other cases cover a successful card, a refused or expired pass, a non-test pass, a disabled app, the wrong placement, an empty result, an expired card, a missing label, an unexpected format, an error and a timeout. Four more cases cover a refreshed pass, a second refusal and a missing or mismatched test flag. Only a successful first decision or a successful refresh may display a card. The standalone Windows checks cover the request logic. Follow the editor instructions to inspect the two native interfaces.
