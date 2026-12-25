---
title: Lesson kit
description: A free lesson of 50 minutes in which students change a small browser game, with a plan, slides, a student sheet and a version without internet.
---

# Lesson kit

One lesson of 50 minutes. Students change a small browser game, see how a build gets onto Blazium Games, write the text for its page and test each other's games. You do not have to know how to program, and students need no account.

[Download the kit (zip, 29 KB)](pathname:///lesson-kit.zip)

![The starter game: a small maze with three lanterns and a door, on a project page.](/img/classroom/play-in-browser.png)

## What is in it

- [Lesson plan](pathname:///lesson-kit/lesson-plan.html) with minutes, a list for the day before and help for common problems
- [Slides](pathname:///lesson-kit/slides.html) for the projector
- [Student sheet](pathname:///lesson-kit/student-handout.html) to print, two pages
- [Paper version](pathname:///lesson-kit/paper-version.html) for a room without computers
- [Starter game](pathname:///lesson-kit/starter/index.html), made of three small files

Everything opens in a browser, and you can print it from there. Nothing in the kit loads anything from the internet or sends data. To change a text, open the file in a text editor.

## The lesson

| Minutes | What happens |
|---|---|
| 0–5 | The goal. Play the starter once together |
| 5–20 | Each team changes one line, then the map |
| 20–30 | You upload one game and wait for the scan |
| 30–40 | Teams write a tagline and a description |
| 40–50 | Teams play another game and leave a note |

## Upload the starter

Only you need an account. Create a project, leave it on **Draft**, and [get its deploy key](./deploy.md#1-get-deploy-keys). Then run this in the folder that contains `starter`:

```bash
chauffeur setfiles --files ./starter --os web --arch wasm32 --channel dev --version 0.1.0
chauffeur addfiles --asset addfiles.yml --web-engine web --web-version 1 --web-variant custom
```

To play it on the page, [select the build for the browser player](./schools.md#let-the-class-play-a-browser-build). Keep the page private until you have checked the text for names.

## No internet in the room

The starter, slides and sheets work from a USB stick or a shared folder. Copy the folder to each computer the day before and open `starter/index.html` once. For the upload part, the plan has a short role play. You can upload one game later and show it at the start of the next lesson.

## Use it and change it

The kit has the MIT license. You can change it, translate it and pass it on. Keep the file `LICENSE.txt` with it.

If a step does not work in your room, write to [support@blazium.games](mailto:support@blazium.games). Tell us the step, the browser and the message on the screen.

## After this lesson

[Set up a class](./schools.md#set-up-a-class-for-a-new-term) if students should have their own team projects. If you teach with Unreal Engine, read [Teach with Unreal Engine](./unreal-course.md).
