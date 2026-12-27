---
title: Put a web game into a post
sidebar_position: 4.5
description: Show a Web export inside a Ghost or beehiiv post, send a link to e-mail readers, and share a game in Slack.
---

# Put a web game into a post

Readers can play a web game inside a post on your site. E-mail programs do not run games, so readers of the newsletter get a link.

## 1. Get the address of the game

- **On Blazium Games:** turn on the browser player and **Allow embeds**, and add your site to the list. Then copy the frame code. [Embed](./web-player.md#embed) has all the steps.
- **On your own server:** export for Web with **Thread Support** off, and upload the folder to a server with HTTPS. The server must not send `X-Frame-Options`, or a `frame-ancestors` rule that leaves out your site.

For your own server, use this snippet:

```html
<iframe src="https://example.com/game/" title="Play the game" style="width:100%;aspect-ratio:16/9;border:0" allow="fullscreen; autoplay; gamepad"></iframe>
```

Change `16/9` to the shape of your game. In the project settings, set **Display > Window > Stretch > Mode** to `canvas_items`, so the game also fits on a phone.

## 2. Ghost

Add an **HTML** card to the post and paste the snippet. Then open the card's visibility settings (the eye), and hide it from e-mail. Add a second HTML card with a link, and show that one only in e-mail:

```html
<p><a href="https://example.com/game/">Play in the browser</a></p>
```

A script can publish the same post through Ghost's [Admin API](https://docs.ghost.org/admin-api/posts/creating-a-post). Send the cards as Lexical JSON, because `source=html` cannot set [who sees a card](https://docs.ghost.org/admin-api/posts/card-visibility):

```json
{
  "type": "html",
  "version": 1,
  "html": "<iframe ...></iframe>",
  "visibility": {
    "web": { "nonMember": true, "memberSegment": "status:free,status:-free" },
    "email": { "memberSegment": "" }
  }
}
```

An empty `memberSegment` under `email` keeps the card out of the e-mail. Keep the Admin API key secret.

We tested this with Ghost 6.85 and Blazium 0.9.142. The game ran in the post, and the e-mail had only the link.

## 3. beehiiv

- **In a post:** add an **HTML Snippet** with the iframe. It shows in the web post and not in the e-mail. All [paid plans](https://www.beehiiv.com/support/article/4413248700439-using-html-in-beehiiv-posts) have it.
- **On a page of your site:** use an HTML block in the [Advanced Website Builder](https://www.beehiiv.com/support/article/40444576905111-using-html-in-the-website-builder), on the Pro and Enterprise plans.
- **For the e-mail:** add a picture or a button with a link, outside the snippet. beehiiv does not save a snippet that mixes parts for web and e-mail.

This is from beehiiv's help pages. We have not tested it.

## 4. Slack

Slack cannot run a game inside a channel. Post the link to your game's page, and it opens in the browser.
