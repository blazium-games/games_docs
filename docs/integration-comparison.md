---
title: Game integration comparison
sidebar_label: Compare integrations
description: Compare sign-in, licences, player progress, reporting, lobbies, chat and server calls across seven game integrations.
---

# Game integration comparison

Choose your engine to see the calls it provides and the checks behind them. For setup, start with [Engines](./engines.md).

[Blazium Engine](#blazium-engine) · [Godot addon](#godot-addon) · [Godot native extension](#godot-native-extension) · [Web](#web) · [Unity](#unity) · [Unreal](#unreal) · [Defold](#defold)

The version above each table identifies the source reviewed. Versions beside individual calls show when that API was available in the releases checked. A binding test checks how the game calls the library. It cannot tell you whether a player received an achievement. **Not tested** means there is no matching check in this review.

For a lobby, check both the lobby and chat rows. If you need cloud saves, check whether your game has to supply a Scripted API route. For crashes, distinguish native dumps, unclean exits and script errors. They capture different failures.

On a small screen, swipe across each table to see the tests and limitations.

## Blazium Engine

[Blazium Engine 0.9.182][mx-e]

| Feature | Call or support | Test coverage |
| --- | --- | --- |
| Sign-in | `start_login` | [test_connect_session_state_helpers_offline][mx-off] (restore only, browser login not tested) |
| Licence check | `ownership` | [test_connect_fallback_methods_return_not_logged_on][mx-out] (signed out only) |
| Achievements | `unlock_achievement` | [actions on the play page are sent each time][mx-action] (request only) |
| Stats | `set_stat` | [test_connect_fallback_methods_return_not_logged_on][mx-out] (signed out only) |
| Cloud data | No dedicated save call | not tested |
| Events | `record_event` | [library events keep their arguments][mx-events] |
| Crash reports | `CrashReporter` | [two-step upload sends the files to the offered addresses][mx-crash] |
| Bug reports | `report_bug` | [a report to the play page keeps its id and names the session only after a yes][mx-bug] |
| Lobby | `lobby_status` | [questions to the play page get its answer][mx-query] |
| Chat | `send_chat` | [test_connect_fallback_methods_return_not_logged_on][mx-out] (signed out only) |
| Scripted API | `request_token("sapi")` | [test_connect_fallback_methods_return_not_logged_on][mx-out] (signed out only), script call not tested |
| Server tokens | `request_token("server")` outside browsers | not tested |

## Godot addon

[Godot addon 1.15.0][mx-a]

| Feature | Call or support | Test coverage |
| --- | --- | --- |
| Sign-in | `start_login` | [_sign_in_restore][mx-account] (restore only, browser login not tested) |
| Licence check | `ownership` | [_control_same_session_ownership][mx-account] |
| Achievements | `unlock_achievement` | [_stale_signal][mx-account] (account change only) |
| Stats | `set_stat` | [_stale_signal][mx-account] (account change only) |
| Cloud data | A custom `BlaziumSapi.invoke` route | not tested |
| Events | `level_complete` | [_test_free_game_no_signin_level_complete][mx-analytics] |
| Crash reports | `start_error_reports` | [error_reports_test.gd][mx-errors] (unclean exit only) |
| Bug reports | `report_bug` | [_player_and_guest][mx-report] |
| Lobby | `create_lobby`, `join_lobby`, in browsers from 1.15.0 | [lobby_routing_test.gd][mx-lobby] (reply handling), [_web_lobby_node][mx-weblobby] (browser, simulated page) |
| Chat | `send_chat` | [lobby_routing_test.gd][mx-lobby] (receive only), `request_chat_token` · [_control_stale_chat][mx-account] |
| Scripted API | `BlaziumSapi.invoke` | [sapi_retry_test.gd][mx-sapi] checks which 504 responses can be retried in 1.15.0 |
| Server tokens | `request_scoped_token("server")` outside browsers | [scoped_token_test.gd][mx-scoped] |

## Godot native extension

[Godot native 0.1.1][mx-n]

| Feature | Call or support | Test coverage |
| --- | --- | --- |
| Sign-in | `start_login` | not tested |
| Licence check | `get_ownership` | not tested |
| Achievements | `unlock_achievement` | not tested |
| Stats | `set_stat` | not tested |
| Cloud data | Via addon | not tested |
| Events | `track_event` | not tested |
| Crash reports | `BlaziumCrash` | [test_main_thread][mx-dump] (minidump) |
| Bug reports | `report_bug` | not tested |
| Lobby | `create_lobby`, `join_lobby` | not tested |
| Chat | Via addon | [lobby_routing_test.gd][mx-lobby] (receive only), native send not tested |
| Scripted API | `request_token("sapi")` | [test_launcher][mx-launcher] (missing launcher), addon [sapi_retry_test.gd][mx-sapi] |
| Server tokens | `request_token("server")` issuance not tested, `BlaziumGameServer.verify_player` | [test_server][mx-server] |

## Web

[Web 1.6.3][mx-w]

| Feature | Call or support | Test coverage |
| --- | --- | --- |
| Sign-in | `auth.promptSignIn` | W1 |
| Licence check | `player.ownership` | W2 |
| Achievements | `player.achievement` | W2 |
| Stats | `player.stat` | W3 |
| Cloud data | `cloudSave.save` | W4 (profile request only) |
| Events | `analytics.track` | W5 |
| Crash reports | Player page only | W6 (browser failures), standalone library not tested |
| Bug reports | `bugs.report` | W7 |
| Lobby | `lobby.send`, `lobby.create` and `lobby.join` from 1.7.0 | W8, W10 (1.7.1) |
| Chat | `lobby.chat`, `chat.token` | Not tested |
| Scripted API | `sapi.call` | W9 |
| Server tokens | No dedicated-server token | not tested |

## Unity

[Unity 2.11.2][pc-u]

| Feature | Call or support | Test coverage |
| --- | --- | --- |
| Sign-in | `SignIn` 2.3.0 | [PlayerSessionTests][pc-sign] |
| Licence check | `Ownership` 2.0.0 | [WebHostTests][pc-owner] host call |
| Achievements | `UnlockAchievement` 2.0.0 | [WebHostTests][pc-award] host call |
| Stats | `SetStat` 2.0.0 | [contract_test.py][pc-stat] symbol only, write not tested |
| Cloud data | Custom [Scripted API](./scripted-api.md) route via `BlaziumSapi.Call` | Save and reload not tested |
| Events | `RecordEvent` 2.0.0 | [WebHostTests][pc-event] |
| Crash reports | No native crash uploader found | not tested. [ErrorReportTests][pc-error] covers C# exceptions from 2.7.0 |
| Bug reports | `ReportBug` 2.0.0 | [WebHostTests][pc-bug] with picture |
| Lobby | `CreateLobby` 2.0.0 | [WebHostTests][pc-lobby] token only, room creation not tested |
| Chat | `GetChatAccess` 2.3.0 | [PlayerSessionTests][pc-chat] IRC credentials only, sending not tested |
| Scripted API | `BlaziumSapi.Call` 2.3.0 | [SapiTests Program][pc-us] checks retries for a 503 reported as a 504 in 2.11.2 |
| Server tokens | `Get("server")` 2.3.0 | [PlayerSessionTests][pc-ut] fresh tokens and [Verify][pc-uv] |

## Unreal

[Unreal 2.10.1][pc-e]

| Feature | Call or support | Test coverage |
| --- | --- | --- |
| Sign-in | `StartLogin` 2.3.0 | [contract_test.py][pc-route] route only, completion not tested |
| Licence check | `Ownership` 2.0.0 | [contract_test.py][pc-route] route only |
| Achievements | `UnlockAchievement` 2.0.0 | [contract_test.py][pc-route] route only |
| Stats | `SetStat` 2.0.0 | [contract_test.py][pc-route] route only |
| Cloud data | Custom [Scripted API](./scripted-api.md) route via `CallLogic` | Save and reload not tested |
| Events | `RecordEvent` 2.0.0 | [Blazium.Web.Events][pc-ee] |
| Crash reports | No native crash uploader found | not tested |
| Bug reports | `ReportBug` 2.0.0 | [Blazium.BugForm][pc-eb] response handling from 2.8.0, upload not tested by this test |
| Lobby | `CreateLobby` 2.0.0 | [contract_test.py][pc-el] token route only, room creation not tested |
| Chat | `GetChatAccess` 2.3.0 for IRC, not tested. `SendChat` 2.3.0 sends an empty message on the web up to 2.10.2. Use 2.11.0 or newer | [contract_test.py][pc-el] checks the route. A local socket test with web SDK 1.6.3 reproduced the empty message |
| Scripted API | `CallLogic` 2.3.0 | [contract_test.py][pc-es] token request only, response not tested |
| Server tokens | `GetToken` 2.3.0 | [Blazium.ServerToken][pc-et] fresh tokens, server verification not tested |

## Defold

[Defold 1.2.0][pc-d]

Use the `blazium` namespace for all the Lua calls below.

| Feature | Call or support | Test coverage |
| --- | --- | --- |
| Sign-in | `games.start_login` 1.1.1 native | [test_library.cpp][pc-lib] binding only, completion not tested |
| Licence check | `games.ownership` 1.1.1 native | [test_library.cpp][pc-lib] binding only |
| Achievements | `games.unlock_achievement` 1.1.1 native | [test_library.cpp][pc-lib] binding only |
| Stats | `games.set_stat` 1.1.1 native | [test_library.cpp][pc-lib] 64-bit binding |
| Cloud data | Custom [Scripted API](./scripted-api.md) route via `sapi.invoke` | Save and reload not tested |
| Events | `games.record_event` 1.0.0 | [test_core.cpp][pc-de] |
| Crash reports | No native crash uploader found | not tested |
| Bug reports | `games.report_bug` 1.0.0 | [test_core.cpp][pc-db] |
| Lobby | `lobby.create_lobby` 1.1.1 native | [test_lobby.cpp][pc-dl] socket flow from 1.2.0 |
| Chat | `lobby.send_chat` 1.2.0 socket | [test_lobby.cpp][pc-dc] |
| Scripted API | `sapi.invoke` 1.2.0 native | [test_sapi.py][pc-ds] local server |
| Server tokens | `games.request_scoped_token` 1.1.1 native | [test_library.cpp][pc-lib] server audience only, verification not tested |

## Browser checks shared by five integrations

The browser adapters for Blazium Engine, Unity, Unreal and Defold were checked alongside the web library against the same simulated service. Seven checks passed for each adapter. The fixture starts at the JavaScript boundary. It does not launch a game, complete sign-in or test the Godot integrations.

| Check | Expected result |
| --- | --- |
| Sign-in prompt | The host acknowledges the request. |
| Licence refresh | The next lookup reflects a change in ownership. |
| Achievement and stat writes | Repeated unlocks and concurrent writes keep their own replies. |
| Progress event | The service receives the event once. |
| Bug report | Unicode text survives and an unapproved session ID is absent. |
| Chat | The host returns a chat endpoint. |
| Expired session | A rejected write leaves the score unchanged. |

## Versions and test scope

- **Engine.** [0.9.83][mx-early-e] already listed the game methods above, including `record_event`. [0.9.125][mx-analytics-e] added the typed analytics interface including `track_event`. Use **0.9.182** or later for answers to browser calls. Check `pending` before `ok` and listen for `web_call_finished`. A scoped token authorizes a request. The game still has to send the request to its Scripted API. Authoring a script in the editor is separate from invoking it in a game.
- **Godot addon.** [1.0.0][mx-early-a] already exposed sign-in, ownership, achievements, stats, events and bug reports, plus [lobbies][mx-early-l]. [1.3.0][mx-middle-a] includes chat, scoped tokens and Scripted API calls. [1.4.0][mx-errors-a] includes unclean exit reporting. A fresh server token is requested each time from 1.12.2. Use [1.12.4 or later][mx-fixed] to read the service's wrapped token response outside browsers. Godot 4.1 and 4.2 support starts at 1.13.0. Creating and joining a lobby in a browser starts at [1.15.0][mx-browser]. It needs the `BlaziumBridge` autoload there, and no setup from 1.16.0. It has not been tried in a real browser with a signed-in player yet.
- **Native Godot extension.** [0.1.0][mx-native-first] introduced the native launcher interface on Windows and Linux x86-64, crash reporting and a separate server helper. The 0.1.1 combined ZIP includes addon 1.13.0. “Via addon” means the GDScript addon implements that feature. Its tests do not establish native support. A crash dump, an unclean exit and an error caught by a web page provide different evidence.
- **Web.** [1.2.0][mx-early-w] already routed the listed web calls, including `player.event` and `cloudSave.save`. The latter calls the game's `profile` script. Your game must supply the logic for saving and reading data. These checks do not prove persistence. The play page supplies the sign-in prompt and browser failure reporting.

Unity and Unreal numbers in cells show the earliest published tag inspected with that API ([Unity 2.0][pc-u0], [2.3][pc-u3], [Unreal 2.0][pc-e0], [2.3][pc-e3]). They do not establish that today's tests passed on older releases. Defold exposed some Lua names in [1.0.0][pc-d0] before the [native library corrections][pc-d1] and [socket and Scripted API changes][pc-d2]. Its HTML5 host and native libraries differ. In 1.2.0, use the desktop library for sign-in and a signed-in session for room creation.

The linked CI runs passed for [Unity][pc-uci], [Unreal][pc-eci] and [Defold][pc-dci]. Unreal CI checked source contracts only. The linked Unreal editor tests are separate test definitions. A route or binding test checks the request a plugin makes. It cannot establish that a player was granted a licence, a score persisted or a message arrived.

## Web test names

The W numbers identify the browser checks below. The tests live in a private repository and use simulated service responses.

W1. `auth.promptSignIn asks the host and returns its answer`

W2. `player routes post to the play origin and ads stay refused`

W3. `custom progress writes send the requested kind and return the corresponding result`

W4. `namespace sugar goes through sapi.call`

W5. `analytics: typed events, global fields, player group, attempts and /public/events delivery without sign-in`

W6. `kinds: out of memory, abort, and a graphics context that stays away` (play page)

W7. `bugs.report: a game without bug reports is FEATURE_OFF, an ended session AUTH_REQUIRED` (refusals only, success not tested)

W8. `lobby.send admits with the lobby token and sends the addon envelope`

W9. `sapi.call: url, headers, body and the stable idempotency key across a 429 retry` and `sapi.call: Retry-After alone or a different original status never replays a 504` (1.6.3)

W10. `lobby.create waits for the answer of the lobby server, and later calls use the new lobby` and `lobby.join passes a refusal on, and says when to try again`

[mx-e]: https://github.com/blazium-games/blazium/blob/v0.9.182/modules/blazium_games/doc_classes/BlaziumGames.xml
[mx-a]: https://github.com/blazium-games/games_plugin/tree/v1.15.0/addons/blazium_games
[mx-n]: https://github.com/blazium-games/games_godot/blob/v0.1.1/doc_classes/BlaziumLauncher.xml
[mx-w]: https://github.com/blazium-games/games_sdk/tree/sdk-v2.4.14/web
[mx-off]: https://github.com/blazium-games/blazium_games_module_tests/blob/368615b7cff64426fb7d56a5d7565004dd6215e8/tests/test_blazium_games_singleton.gd#L97
[mx-out]: https://github.com/blazium-games/blazium_games_module_tests/blob/368615b7cff64426fb7d56a5d7565004dd6215e8/tests/test_blazium_games_singleton.gd#L140
[mx-action]: https://github.com/blazium-games/blazium/blob/v0.9.182/modules/blazium_games/tests/test_blazium_games.h#L615
[mx-events]: https://github.com/blazium-games/blazium/blob/v0.9.182/modules/blazium_games/tests/test_blazium_games.h#L448
[mx-query]: https://github.com/blazium-games/blazium/blob/v0.9.182/modules/blazium_games/tests/test_blazium_games.h#L569
[mx-bug]: https://github.com/blazium-games/blazium/blob/v0.9.182/modules/blazium_games/tests/test_blazium_games.h#L643
[mx-crash]: https://github.com/blazium-games/blazium/blob/v0.9.182/modules/crash_reporter/tests/test_crash_reporter.h#L119
[mx-account]: https://github.com/blazium-games/games_plugin/blob/v1.15.0/tests/account_reply_generation_test.gd
[mx-analytics]: https://github.com/blazium-games/games_plugin/blob/v1.15.0/tests/analytics_plugin_test.gd#L404
[mx-errors]: https://github.com/blazium-games/games_plugin/blob/v1.15.0/tests/error_reports_test.gd#L173
[mx-report]: https://github.com/blazium-games/games_plugin/blob/v1.15.0/tests/bug_report_test.gd#L86
[mx-lobby]: https://github.com/blazium-games/games_plugin/blob/v1.15.0/tests/lobby_routing_test.gd
[mx-weblobby]: https://github.com/blazium-games/games_plugin/blob/v1.15.0/tests/blazium_service_test.gd#L529
[mx-sapi]: https://github.com/blazium-games/games_plugin/blob/v1.15.0/tests/sapi_retry_test.gd
[mx-scoped]: https://github.com/blazium-games/games_plugin/blob/v1.15.0/tests/scoped_token_test.gd#L50
[mx-dump]: https://github.com/blazium-games/games_godot/blob/v0.1.1/tests/run_tests.py#L149
[mx-server]: https://github.com/blazium-games/games_godot/blob/v0.1.1/tests/run_tests.py#L224
[mx-launcher]: https://github.com/blazium-games/games_godot/blob/v0.1.1/tests/run_tests.py#L267
[mx-early-e]: https://github.com/blazium-games/blazium/blob/v0.9.83/modules/blazium_games/doc_classes/BlaziumGames.xml
[mx-analytics-e]: https://github.com/blazium-games/blazium/blob/v0.9.125/modules/blazium_games/doc_classes/BlaziumGames.xml
[mx-early-a]: https://github.com/blazium-games/games_plugin/blob/v1.0.0/addons/blazium_games/blazium_games.gd
[mx-early-l]: https://github.com/blazium-games/games_plugin/blob/v1.0.0/addons/blazium_games/blazium_lobby.gd
[mx-middle-a]: https://github.com/blazium-games/games_plugin/tree/v1.3.0/addons/blazium_games
[mx-errors-a]: https://github.com/blazium-games/games_plugin/blob/v1.4.0/addons/blazium_games/blazium_games.gd
[mx-fixed]: https://github.com/blazium-games/games_plugin/releases/tag/v1.12.4
[mx-browser]: https://github.com/blazium-games/games_plugin/releases/tag/v1.15.0
[mx-native-first]: https://github.com/blazium-games/games_godot/blob/v0.1.1/CHANGELOG.md
[mx-early-w]: https://github.com/blazium-games/games_sdk/blob/sdk-v2.3.9/web/blazium-sdk.js
[pc-u]: https://github.com/blazium-games/games_unity/tree/v2.11.2/Runtime
[pc-e]: https://github.com/blazium-games/games_unreal/tree/v2.10.1/Source/BlaziumGames/Public
[pc-d]: https://github.com/blazium-games/games_defold/blob/v1.2.0/README.md#what-works-where
[pc-u0]: https://github.com/blazium-games/games_unity/tree/v2.0.0/Runtime
[pc-u3]: https://github.com/blazium-games/games_unity/tree/v2.3.0/Runtime
[pc-e0]: https://github.com/blazium-games/games_unreal/tree/v2.0.0/Source/BlaziumGames/Public
[pc-e3]: https://github.com/blazium-games/games_unreal/tree/v2.3.0/Source/BlaziumGames/Public
[pc-d0]: https://github.com/blazium-games/games_defold/blob/v1.0.0/blazium_games/src/core/blazium_api.cpp
[pc-d1]: https://github.com/blazium-games/games_defold/pull/13
[pc-d2]: https://github.com/blazium-games/games_defold/pull/22
[pc-uci]: https://github.com/blazium-games/games_unity/actions/runs/52244568499
[pc-eci]: https://github.com/blazium-games/games_unreal/actions/runs/52186865194
[pc-dci]: https://github.com/blazium-games/games_defold/actions/runs/52237754648
[pc-sign]: https://github.com/blazium-games/games_unity/blob/v2.11.2/tests/SapiTests/PlayerSessionTests.cs#L322-L340
[pc-owner]: https://github.com/blazium-games/games_unity/blob/v2.11.2/tests/SapiTests/WebHostTests.cs#L291-L292
[pc-award]: https://github.com/blazium-games/games_unity/blob/v2.11.2/tests/SapiTests/WebHostTests.cs#L277-L278
[pc-stat]: https://github.com/blazium-games/games_unity/blob/v2.11.2/tests/contract_test.py#L48
[pc-event]: https://github.com/blazium-games/games_unity/blob/v2.11.2/tests/SapiTests/WebHostTests.cs#L456
[pc-error]: https://github.com/blazium-games/games_unity/blob/v2.11.2/tests/SapiTests/ErrorReportTests.cs
[pc-bug]: https://github.com/blazium-games/games_unity/blob/v2.11.2/tests/SapiTests/WebHostTests.cs#L279-L290
[pc-lobby]: https://github.com/blazium-games/games_unity/blob/v2.11.2/tests/SapiTests/WebHostTests.cs#L177-L185
[pc-chat]: https://github.com/blazium-games/games_unity/blob/v2.11.2/tests/SapiTests/PlayerSessionTests.cs#L369-L378
[pc-us]: https://github.com/blazium-games/games_unity/blob/v2.11.2/tests/SapiTests/Program.cs#L139-L197
[pc-ut]: https://github.com/blazium-games/games_unity/blob/v2.11.2/tests/SapiTests/PlayerSessionTests.cs#L346-L347
[pc-uv]: https://github.com/blazium-games/games_unity/blob/v2.11.2/tests/SapiTests/PlayerSessionTests.cs#L442-L452
[pc-route]: https://github.com/blazium-games/games_unreal/blob/v2.10.1/tests/contract_test.py#L287-L297
[pc-el]: https://github.com/blazium-games/games_unreal/blob/v2.10.1/tests/contract_test.py#L261-L271
[pc-es]: https://github.com/blazium-games/games_unreal/blob/v2.10.1/tests/contract_test.py#L164-L172
[pc-ee]: https://github.com/blazium-games/games_unreal/blob/v2.10.1/Source/BlaziumGames/Private/Tests/BlaziumWebEventsTest.cpp#L55-L67
[pc-eb]: https://github.com/blazium-games/games_unreal/blob/v2.10.1/Source/BlaziumGames/Private/Tests/BlaziumBugFormTest.cpp#L16-L28
[pc-et]: https://github.com/blazium-games/games_unreal/blob/v2.10.1/Source/BlaziumGames/Private/Tests/BlaziumServerTokenTest.cpp#L32-L46
[pc-lib]: https://github.com/blazium-games/games_defold/blob/v1.2.0/tests/test_library.cpp#L71-L109
[pc-de]: https://github.com/blazium-games/games_defold/blob/v1.2.0/tests/test_core.cpp#L430-L433
[pc-db]: https://github.com/blazium-games/games_defold/blob/v1.2.0/tests/test_core.cpp#L866-L889
[pc-dl]: https://github.com/blazium-games/games_defold/blob/v1.2.0/tests/test_lobby.cpp#L310-L330
[pc-dc]: https://github.com/blazium-games/games_defold/blob/v1.2.0/tests/test_lobby.cpp#L347
[pc-ds]: https://github.com/blazium-games/games_defold/blob/v1.2.0/tools/test_sapi.py
