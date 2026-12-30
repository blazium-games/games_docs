# Preview a text ad on your computer

These examples use the version 3 contract and a fictional app. The mock returns a **test** pass. Use only this local server. The browser simulates a guest token. Godot simulates a signed-in desktop account. Both send only fictional proof to the local pass route, never to the configuration or decision routes. Missing or invalid proof gets no pass. Do not use real credentials. The examples send no events, open no links and save no player information.

Start Python 3 in the folder containing the examples and run `python mock_ads.py --case fill`. Keep it running while you try each example.

- **Browser.** Open [the preview on your computer](http://127.0.0.1:8090/). The browser uses this same origin for all requests.
- **Godot 4.** Run the sample project. To use the [script](Main.gd) in a blank test project, attach it to an empty `VBoxContainer` and make that the main scene. The example sends the Windows platform value.
- **Unity and Unreal.** Use the same server on port 8090 and the Windows platform value.

Check that **Sponsored**, **Pocket Orchard** and **Grow a tiny garden.** appear together. Select **Close** and confirm the card disappears. The examples also hide the card at expiry.

## Check what happens when a step fails

Stop the server with Ctrl+C, change the value after `--case`, start it again and reload the example. Try one client at a time. Only `fill` and `refresh-ok` should display the card.

| Case | Expected behavior |
| --- | --- |
| `school`, `signed-out`, `stale`, `other-app` | The pass issuer refuses a school account, a missing sign-in, an expired token or a token for a different game. No decision follows. |
| `deny`, `live`, `expired-pass`, `error`, `timeout` | Stop at the pass check. The `live` fixture only returns a fictional answer with `test` set to false. |
| `disabled`, `wrong-placement` | Stop after the configuration check. |
| `no-fill`, `expired-ad`, `missing-label`, `wrong-format` | Leave the card hidden after requesting a decision. |
| `mismatched-test`, `missing-test` | Keep the card hidden. Both the pass and the filled reply must say `test: true`. |
| `refresh-ok` | On HTTP 403 from `/v1/decide`, request a fresh test pass. Retry the decision once with the same session and show the card. |
| `refresh-denied` | The second decision also returns HTTP 403. Stop and leave the card hidden. |

The mock answers `POST /api/v1/public/ads/pass`, `GET /v1/apps/demo/config` and `POST /v1/decide`. It accepts one text placement, `main_menu`, with `web` or `windows`, `en`, a fresh version 4 UUID for the session, the returned test pass and `no_ads` set to false. The timestamps use UTC with whole seconds. A new load starts a new sample session. The mock never accepts events or redirects clicks.
