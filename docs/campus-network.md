---
title: Campus network guide
description: Match each Blazium Games classroom activity to its outbound hosts and ports. Check downloads, browser play, lobbies and chat on a managed computer.
---

# Campus network guide

Ask the teacher for the project links and the activities planned for the lesson. Start with the site and add the connections for those activities.

These are **outbound connections from a lab computer**. HTTPS and secure WebSockets (WSS) use **TCP 443** unless a different port is listed. For WSS, check that the school proxy supports the WebSocket upgrade and keeps the connection open.

## Site and downloads

- **Website and classes.** Open `blazium.games`. Creator pages use `username.blazium.games`. Replace `username` with the name in each class link.
- **Accounts and library.** The API uses `api.blazium.online`. If the class uses an external sign-in provider, check that provider in the school browser too.
- **Files.** `cdn.blazium.online` serves the [desktop app](./storefront/desktop-app.md), its update catalog and game files. A game download can redirect to a temporary signed address. Some images and files use a storage host ending in `.digitaloceanspaces.com`. Record the exact hostname, including the bucket and region. Leave out the path and query.
- **Help.** `docs.blazium.games` hosts these instructions. `status.blazium.games` shows service incidents.

## Uploads and browser play

- **Upload a build.** The [chauffeur CLI](./cli/index.md) uses the API above and `uploader.blazium.online` over HTTPS. If small requests succeed and a large upload stalls, check the [proxy settings for uploads](./cli/troubleshooting.md).
- **Play in a browser.** The [browser player](./web-player.md) loads a separate frame from `GAME_UID.play.blazium.online` over HTTPS. Replace `GAME_UID` with the project's actual game UID. Check the frame and the game files, even when the store page opens.
- **Game services.** A game that uses the [Scripted API](./scripted-api.md) connects to `sapi.blazium.online` over HTTPS. Ask the developer which additional services the game uses.

## Multiplayer and chat

[Setting up a class](./schools.md) does not require a relay or chat. Check these connections only for games and clients that use them.

- **In-game sign-in.** `login.blazium.online` uses HTTPS or WSS, depending on the client. A [sign-in link or device code](./standalone-sign-in.md) also uses the website.
- **Lobby.** `lobby.blazium.online` uses WSS. Verify that two test players can join the same lobby.
- **Peer connections.** When the game enables STUN and TURN, it requests connection details from `stun.blazium.online` over HTTPS and signals through `turn.blazium.online` over WSS. Both use TCP 443 for these requests.
- **STUN and TURN traffic.** The defaults are `stun.blazium.online` on **UDP 3478** and `turn.blazium.online` on **UDP or TCP 3478**. Confirm the game's settings with the developer and start a [multiplayer session](./multiplayer.md) after joining the lobby.
- **Chat.** The [browser chat client](./chat/client-developers.md) uses WSS on `irc.blazium.online` at **TCP 8000**. The desktop app and [IRC clients](./chat/irc-clients.md) use TLS on the same host at **TCP 6697**. When the lab policy disables chat, the launcher skips this connection.

## Check one managed computer

1. Use a standard student profile on the classroom network with the usual filters and proxy. Sign in with a test account and open the teacher's project link.
2. Follow the lesson path. For a download, check that the file finishes and the game starts. For a browser game, wait for the first playable screen. Check any upload, lobby or chat activity the lesson needs.
3. If a step fails, compare the time with the [service status](https://status.blazium.games). Give IT the activity, time and time zone, hostname, protocol, port and error message. Omit student details, codes and signed links.
4. Sign out of the launcher, browser and computer. Repeat with a second test profile. Check the library belongs to the second account before using the room.
