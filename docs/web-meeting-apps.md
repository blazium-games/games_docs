---
title: Show a Web export in Zoom or Microsoft Teams
sidebar_position: 4.3
description: Host a Web export yourself and set the response headers that Zoom Apps and Microsoft Teams ask for.
---

# Show a Web export in Zoom or Microsoft Teams

Zoom and Microsoft Teams show your own web page inside their app. You upload the Web export to your own server with HTTPS and give them the address. Both check the response headers of the page.

We tested these headers in a browser with Blazium 0.9.141, and Teams also in a frame. We have not tested a game inside Zoom or Teams.

## 1. Export the game

- Leave **Thread Support** off.
- Use `JavaScriptBridge.get_interface` instead of `JavaScriptBridge.eval`. The headers below block `eval`, and it then returns `null`.
- If your game talks to other servers, add their addresses to `connect-src`.
- Put scripts of your own in separate files next to `index.html`. The headers block scripts written inside the page, such as those in **HTML > Head Include**.

## 2. Zoom

Zoom shows your page only if its response has [these four headers](https://developers.zoom.us/docs/zoom-apps/security/owasp/):

```text
Strict-Transport-Security: max-age=31536000
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://appssdk.zoom.us; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:
```

Do not send `X-Frame-Options: DENY` or `frame-ancestors 'none'`. Zoom's [web app](https://developers.zoom.us/docs/zoom-apps/guides/pwa/) cannot show the page with them.

Save this as `zoom-start.js` next to `index.html`:

```js
zoomSdk.config({ capabilities: ["getRunningContext"] })
  .then(() => console.log("Zoom is ready"))
  .catch((error) => console.error("Zoom did not start", error));
```

Then add both scripts in **HTML > Head Include**:

```html
<script src="https://appssdk.zoom.us/sdk.js"></script>
<script src="zoom-start.js"></script>
```

To finish, [create a Zoom App](https://developers.zoom.us/docs/zoom-apps/create/) and enter the address of your page and its domains.

## 3. Microsoft Teams

Teams shows your page in a frame. The page has to allow that and tell Teams that it started, see [Microsoft's requirements](https://learn.microsoft.com/en-us/microsoftteams/platform/tabs/how-to/tab-requirements).

```text
Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://res.cdn.office.net; connect-src 'self' https://res.cdn.office.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-ancestors https://*.cloud.microsoft https://teams.microsoft.com https://*.teams.microsoft.com
```

Save this as `teams-start.js` next to `index.html`:

```js
microsoftTeams.app.initialize()
  .then(() => microsoftTeams.app.notifySuccess())
  .catch((error) => console.error("Teams did not start", error));
```

Then add both scripts in **HTML > Head Include**:

```html
<script src="https://res.cdn.office.net/teams-js/2.31.0/js/MicrosoftTeams.min.js"></script>
<script src="teams-start.js"></script>
```

To finish, write an app manifest with your address and your domain under `validDomains`, and test it in Teams.

## If the game does not start

Open the page in a normal browser first and look at the console.

| Message | What to do |
| --- | --- |
| `Compiling or instantiating WebAssembly module violates...` | Add `'wasm-unsafe-eval'` to `script-src` |
| `Framing ... violates ... "frame-ancestors ..."` | Add the address of the outer page to `frame-ancestors` |
| `Evaluating a string as JavaScript violates...` | Replace `JavaScriptBridge.eval` with `get_interface` |
| `The Zoom Apps SDK is not supported by this browser` | Expected outside Zoom. The game still runs |
| `Initialization Failed. No Parent window found.` or `SDK initialization timed out.` | Expected outside Teams. The game still runs |
