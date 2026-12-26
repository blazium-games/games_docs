---
title: Publish on the Snap Store
sidebar_position: 4.2
description: Pack a Linux export of your Blazium game as a snap with a ready snapcraft.yaml, try it on your computer, and upload it to the Snap Store.
---

# Publish on the Snap Store

The Snap Store is the app store of Ubuntu, and other Linux systems can use it too. Your Linux export becomes a snap, which is one file with the game and everything it needs. The snap runs shut off from the rest of the computer.

You need a computer with Ubuntu, and an Ubuntu One account for the upload.

## 1. Export the game

1. Export your game for Linux, `x86_64`, with **Embed PCK** on.
2. Make an empty folder with a folder named `build` in it, and put these files into `build`:
   - the export, named `my-game.x86_64`
   - `icon.png`, 256 by 256 pixels
   - `my-game.desktop` with this text:

```ini title="build/my-game.desktop"
[Desktop Entry]
Type=Application
Name=My Game
Exec=my-game
Icon=${SNAP}/icon.png
Categories=Game;
```

Use your own name instead of `my-game` everywhere, in lower case letters, numbers and hyphens. It must be the same in the file names and in both texts.

## 2. Describe the snap

Save this as `snap/snapcraft.yaml` next to `build`:

```yaml title="snap/snapcraft.yaml"
name: my-game
title: My Game
base: core24
version: "1.0.0"
summary: One line about your game
description: |
  A few sentences about your game.
license: Proprietary
contact: https://example.com/contact
icon: build/icon.png
grade: stable
confinement: strict
platforms:
  amd64:

apps:
  my-game:
    command: my-game.x86_64
    desktop: my-game.desktop
    extensions: [gpu]
    plugs: [x11, wayland, desktop, opengl, audio-playback, joystick, network]
    environment:
      LD_LIBRARY_PATH: $SNAP/usr/lib/$CRAFT_ARCH_TRIPLET_BUILD_FOR/pulseaudio:$LD_LIBRARY_PATH
      PULSE_SERVER: unix:$XDG_RUNTIME_DIR/../pulse/native
      XKB_CONFIG_ROOT: $SNAP/usr/share/X11/xkb

parts:
  game:
    plugin: dump
    source: build
    stage-packages:
      - libasound2t64
      - libdbus-1-3
      - libdecor-0-0
      - libfontconfig1
      - libpulse0
      - libudev1
      - libwayland-client0
      - libwayland-cursor0
      - libwayland-egl1
      - libx11-6
      - libxcursor1
      - libxext6
      - libxi6
      - libxinerama1
      - libxkbcommon0
      - libxrandr2
      - libxrender1
      - xkb-data
```

Change the name, title, version, summary, description, license and contact. Leave out `network` if your game never goes online.

## 3. Build and try it

```bash
sudo snap install snapcraft --classic
snapcraft pack
sudo snap install --dangerous ./my-game_1.0.0_amd64.snap
my-game
```

`--dangerous` is needed because the file does not come from the store yet. On the first build, snapcraft asks to install LXD, which it builds in. That build takes several minutes.

- **Saved games** in `user://` go to `~/snap/my-game/current`. The game cannot read other files of the player.
- **Gamepads** are off until the player runs `sudo snap connect my-game:joystick`. You can ask the store to turn this on for every player. See [the store's rules for such requests](https://snapcraft.io/docs/process-for-aliases-auto-connections-and-tracks).
- **Lint warnings about unused libraries** are expected. The engine loads these libraries only when it starts.

## 4. Upload

```bash
snapcraft login
snapcraft register my-game
snapcraft upload --release=edge my-game_1.0.0_amd64.snap
```

The name belongs to one snap in the whole store. `edge` is for testers. When the snap from the store works, release it to everybody with `--release=stable`. Raise `version` for each new upload.

The store checks each upload by itself and says what to correct. Read [Snapcraft's own guide](https://ubuntu.com/docs/snapcraft/stable/how-to/publishing/publish-a-snap/) before the first upload, because its rules can change.

## Upload from CI

Make a login that works only for this snap and the channel `edge`, and that ends on a date you choose:

```bash
snapcraft export-login snap-login.txt --snaps my-game --channels edge --expires 2027-06-30T00:00:00
```

Keep the text of `snap-login.txt` as a secret in your CI, and delete the file. When the variable `SNAPCRAFT_STORE_CREDENTIALS` holds that text, `snapcraft upload` needs no sign-in. `snapcraft whoami` shows the snap, the channel and the end date.
