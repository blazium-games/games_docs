---
title: Test a campus computer
description: Check browser play, uploads, network access and sign-out with two standard users before teaching in a shared lab.
---

# Test a campus computer

Use a representative lab machine and two approved test accounts. Run the checks on the student network with its usual proxy and restrictions. Keep the device name, OS, browser version, time and result for each test. Use fictional work with no personal information.

## Choose a route

- **Browser lab.** Have the owner upload and test a compatible web export from an approved workstation. Students can follow the project link in a browser. Check whether they will need to sign in. For an approved free project, the owner can [allow signed-out play](../anonymous-downloads.md).
- **Upload station.** Install [chauffeur](../cli/index.md#install) using your normal software process. Run `chauffeur --version` as a standard user. Keep deploy credentials with an authorized uploader. Use a teacher-operated station if student devices cannot run the tool.
- **Desktop game.** Review the [desktop app](../storefront/desktop-app.md) and the exact target build with IT before assigning it. Check installation, launch, updates and local storage under your normal permissions. Prepare an offline alternative while approval is pending.

## Check network access

This is a starting list for a supervised test. Check only the functions the class needs. An individual game can use additional hosts. Record redirects, asset hosts and negotiated relay destinations during the test before requesting a network change.

- **Website, project pages and docs**<br />
  HTTPS 443 to `blazium.games`, the actual creator hostname such as `studio.blazium.games`, and `docs.blazium.games`.
- **Account sign-in and requests**<br />
  HTTPS 443 to `login.blazium.online` and `api.blazium.online`.
- **Upload tools and files**<br />
  HTTPS 443 to `cdn.blazium.online` and `uploader.blazium.online`.
- **Optional lobby**<br />
  Secure WebSocket on 443 to `lobby.blazium.online`.
- **Optional chat**<br />
  Secure WebSocket on 8000 or IRC over TLS on 6697 to `irc.blazium.online`.

For [browser games](../web-player.md), inspect the working player frame and game asset requests on the approved project. Test the actual connection from two lab devices for multiplayer. A successful website load does not verify relay connectivity. Ask [support](mailto:support@blazium.games) for current relay requirements for your setup. Keep account codes, signed download URLs, cookies, authorization headers and raw network traces out of support messages.

## Run the second-user test

1. As the first student, open the assignment in a fresh standard-user profile. Check the account name, page visibility and first playable action. Confirm audio and keyboard input if needed.
2. Start with a small approved build. Record any upload or download failure, HTTP status and time. Check [service status](https://status.blazium.games/) and [upload limits](../cli/uploads.md#limits). Stop and stagger attempts if rate limited.
3. Sign out of every application used in the lesson. Close the browser, launcher and terminal. Follow campus policy for clearing downloads, saved accounts and local credentials. Check for copies in synced or roaming folders.
4. Sign into the computer as the second student. Visit the project and dashboard. Verify the first user’s identity, files, history and credentials are unavailable. Repeat after a reboot and on a second machine if profiles roam.
5. If any account or private file carries over, take that workstation out of the activity. Report the minimum details through the campus IT process.

## When something fails

If the site opens but play fails, compare the browser console’s first blocked host with the approved test. If the site works off campus but sign-in fails in the lab, check the proxy, cookie settings and clock with IT. If sharing the campus address triggers limits, stagger setup and ask support to plan a test. Keep an approved local exercise ready. Do not ask students to disable network protections.
