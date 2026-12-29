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
- **Upload tool.** `chauffeur` comes from `cdn.blazium.online` as a zip, or from `registry.npmjs.org` with npm. You need only one of them.
- **Help.** `docs.blazium.games` hosts these instructions. `status.blazium.games` shows service incidents.

## Uploads and browser play

- **Upload a build.** The [chauffeur CLI](./cli/index.md) uses the API above and `uploader.blazium.online` over HTTPS. If small requests succeed and a large upload stalls, check the [proxy settings for uploads](./cli/troubleshooting.md).
- **Play in a browser.** The [browser player](./web-player.md) loads a separate frame from `GAME_UID.play.blazium.online` over HTTPS. Replace `GAME_UID` with the project's actual game UID. Check the frame and the game files, even when the store page opens.
- **Game services.** A game that uses the [Scripted API](./scripted-api.md) connects to `sapi.blazium.online` over HTTPS. Ask the developer which additional services the game uses.

## Install without admin rights

**Browser only.** Classes, project pages and the browser player need no installation.

**Upload tool.** `chauffeur` runs from a folder of the student. We tested this on Windows without admin rights. Download the zip from the [install page](./cli/index.md#install), unpack it into a folder of the user and start `chauffeur.exe` there. With Node.js on the computer, npm can also install it into a folder of the user:

```powershell
npm install --prefix "$HOME\blazium" @blazium-games/cli
& "$HOME\blazium\node_modules\.bin\chauffeur.cmd" --version
```

If the school only allows approved programs, IT has to allow `chauffeur.exe`. The program in the zip has no Windows signature at the moment, so a rule by publisher does not match it. Use a rule by file hash or by path.

**Desktop app.** The Windows installer asks for admin rights, so IT installs it. Each user then has their own library and their own copy of each game. IT can set the rules for a room in one file. The [deployment guide for IT](https://github.com/blazium-games/games_launcher/blob/main/docs/campus/DEPLOYMENT.md) lists every option.

## Proxies

- **chauffeur** uses a proxy only if the environment names it. Set `HTTPS_PROXY`, and `NO_PROXY` for exceptions. It does not read the proxy settings or the setup script (PAC) of Windows. A user name and password in the address work with basic authentication. NTLM and Kerberos do not.

    ```powershell
    $env:HTTPS_PROXY = "http://proxy.example.edu:8080"
    chauffeur login --game YOUR_PROJECT_ID
    ```

- **The desktop app and Blazium games** ignore `HTTPS_PROXY`. They need a direct way out on TCP 443, or a proxy that works without a setting on the computer.
- **The website and the browser player** follow the settings of the browser.

If a proxy refuses chauffeur, the command ends with exit code 3 and names the reason, for example `Forbidden` or `Proxy Authentication Required`.

## Shared computers

Give each student their own account on the computer. `chauffeur login` saves its key in the folder of the signed-in Windows, macOS or Linux user. Everybody who shares that user shares the key.

- Choose the shortest access time when you approve the login.
- `chauffeur logout --game YOUR_PROJECT_ID` erases the key from the computer. A copy that somebody made before still works until the time ends.
- **Revoke access** in **Manage upload devices** ends the key everywhere. Use it if a student forgot to sign out.
- In the desktop app, select **This is a shared computer** before signing in. IT can require this setting for the room. Closing the app signs you out of the app and clears the offline library. Sign out of the browser separately.

## Plan for a shared network

A whole room can share one public IP address. If 30 students each request one signed-out download link, the room has used 30 of the 60 requests available that minute. One retry each would use the remaining 30.

- **Joining a class.** Give students the [class invitation](./class-enrollment.md#join-as-a-student) before they create an account. Ask them to stay in the same tab while they verify their email.
- **Downloads.** Signed-out download links and redirects share the same limit across files. Count requests to the API. A request for a link can count even if the file transfer never finishes.
- **Browser play.** The public player display allows 60 requests per minute. Starting signed-out play sessions has its own limit of 60 requests per minute. Spread starts across groups if students need to reload. If a download or player request returns [HTTP 429](./api-reference.md#rate-limits), wait a minute before trying again.
- **Feedback.** Outside a class playtest, the [signed-out browser form](./web-player.md#report-a-bug-from-the-player) accepts three reports per game from that address in 24 hours. To collect feedback from the whole class, [schedule a class playtest](./schools.md#run-a-class-playtest) and share its link.

## Without internet

- Signing in, classes, uploads, scans, browser play and installing a game need a connection.
- An installed game starts without one, if the game itself does not need a server. On a computer with the setting for shared computers, the desktop app shows no library while it is offline.
- For a lesson without internet, use the [offline version of the lesson kit](./lesson-kit.md#no-internet-in-the-room), or copy a game to the computers before the lesson.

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
