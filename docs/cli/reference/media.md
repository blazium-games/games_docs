---
title: Store images
sidebar_position: 4
description: "Reference for chauffeur media: list, replace, add, delete, move, order and download the cover, thumbnail and gallery images of a store page."
---


# Store images

`media` manages the store page images of the game that owns the deploy key. Images must be PNG, JPEG, GIF or WebP; the type is checked from the file contents, not the extension.

| Image | Size | Ratio | Largest file |
|-------|------|-------|--------------|
| Thumbnail | 960x540 to 1920x1080 | 16:9 | 5 MB |
| Cover | 1024x576 to 2048x1152 | 16:9 | 8 MB |
| Screenshot (gallery) | 1280x720 to 2048x1152 | 16:9 | 10 MB |

The gallery holds up to 20 screenshots. A public listing needs at least 4, a cover and a thumbnail. The guide is [Store images](../media.md). The website uploads the same images on the game's edit page.

## `chauffeur media`

Manage store page images (cover, thumbnail, gallery).

Manage the store page images of the game that owns the deploy key.

Images must be PNG, JPEG, GIF or WebP. The type is checked from the file contents, not the extension.

```text
  Thumbnail:  960x540 to 1920x1080, 16:9, at most 5 MB.
  Cover:      1024x576 to 2048x1152, 16:9, at most 8 MB.
  Screenshot: 1280x720 to 2048x1152, 16:9, at most 10 MB.
```

The gallery holds up to 20 screenshots; a public listing needs at least 4, a cover and a thumbnail.

Authenticates with the game's deploy key: BLAZIUM_ACCESS_TOKEN and BLAZIUM_SECRET_KEY (or --secret-stdin).

```bash
chauffeur media list
chauffeur media cover art/cover.png
chauffeur media add shots/*.png --position 0
chauffeur media move 5f1c...-uid --to 2
```

All `media` commands act on the game that owns the deploy key. A public listing needs a cover, a thumbnail and at least 4 gallery screenshots.

### `chauffeur media list`

Show the cover, thumbnail and gallery with image uids.

```bash
chauffeur media list [flags]
```

```bash
chauffeur media list
chauffeur media list --json
```

**Output.** Prints the cover, thumbnail and gallery with each image's uid. With `--json`: `{"ok": true, "action": "list", "media": {...}}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur media cover`

Replace the cover image.

Upload one image as the cover, replacing the current one.

Authenticates with the game's deploy key: BLAZIUM_ACCESS_TOKEN and BLAZIUM_SECRET_KEY (or --secret-stdin).

```bash
chauffeur media cover <image> [flags]
```

```bash
chauffeur media cover art/cover.png
```

**Output.** Prints the new media state. With `--json`: `{"ok": true, "action": "cover", "media": {...}}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** The image is not PNG, JPEG, GIF or WebP, or is outside 1024x576 to 2048x1152, 16:9, 8 MB (exit 2, code 4151). Pass `--fit` to scale a larger image down to the limit first. Animated GIFs can't be scaled.

### `chauffeur media thumbnail`

Replace the thumbnail image. Pass `--fit` to scale a larger image down first.

Upload one image as the thumbnail, replacing the current one.

Authenticates with the game's deploy key: BLAZIUM_ACCESS_TOKEN and BLAZIUM_SECRET_KEY (or --secret-stdin).

```bash
chauffeur media thumbnail <image> [flags]
```

```bash
chauffeur media thumbnail art/thumbnail.png
```

**Output.** Prints the new media state. With `--json`: `{"ok": true, "action": "thumbnail", "media": {...}}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** The image is outside 960x540 to 1920x1080, 16:9, 5 MB (exit 2, code 4151). Pass `--fit` to scale a larger image down to the limit first. Animated GIFs can't be scaled.

### `chauffeur media add`

Add 1-10 gallery images.

Add gallery images. Without --position they are appended; with it they are inserted at that index (0 is first) and the rest shift down.

Authenticates with the game's deploy key: BLAZIUM_ACCESS_TOKEN and BLAZIUM_SECRET_KEY (or --secret-stdin).

```bash
chauffeur media add <image>... [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--position` | number | `-1` | Insert at this gallery index (0-19); default appends |
| `--fit` | flag | off | Scale any image over the limit down to fit before the upload. PNG, JPEG and single-frame GIF. Animated GIFs are refused |

```bash
chauffeur media add shot1.png shot2.png
chauffeur media add hero.png --position 0
```

**Output.** Prints the new media state, with the uid of each added image. With `--json`: `{"ok": true, "action": "add", "media": {...}}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** More than 10 images are passed, the gallery would pass 20 images (code 4152), or an image is outside 1280x720 to 2048x1152, 16:9, 10 MB (code 4151). Pass `--fit` to scale a larger image down to the limit first. Animated GIFs can't be scaled.

### `chauffeur media delete`

Delete a gallery image, or clear the cover or thumbnail.

Delete one gallery image by uid (see chauffeur media list), or clear the cover or thumbnail. A public listing keeps its cover and thumbnail: replace them instead.

Authenticates with the game's deploy key: BLAZIUM_ACCESS_TOKEN and BLAZIUM_SECRET_KEY (or --secret-stdin).

```bash
chauffeur media delete <image-uid|cover|thumbnail> [flags]
```

```bash
chauffeur media delete 5f1c2d3e-0000-4000-8000-000000000000
chauffeur media delete thumbnail
```

**Output.** Prints the new media state. With `--json`: `{"ok": true, "action": "delete", "media": {...}}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** A public listing would lose its cover or thumbnail (code 4153). Replace them instead of deleting.

### `chauffeur media move`

Move one gallery image to a new position.

Move one gallery image to index N (0 is first); the others keep their order.

Authenticates with the game's deploy key: BLAZIUM_ACCESS_TOKEN and BLAZIUM_SECRET_KEY (or --secret-stdin).

```bash
chauffeur media move <image-uid> --to N [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--to` | number | `-1` | Required. New gallery index (0 is first) |

```bash
chauffeur media move 5f1c2d3e-0000-4000-8000-000000000000 --to 0
```

**Output.** Prints the new gallery order. With `--json`: `{"ok": true, "action": "move", "media": {...}}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

### `chauffeur media order`

Set the full gallery order.

Set the gallery order. List every gallery image uid exactly once.

Authenticates with the game's deploy key: BLAZIUM_ACCESS_TOKEN and BLAZIUM_SECRET_KEY (or --secret-stdin).

```bash
chauffeur media order <image-uid>... [flags]
```

```bash
chauffeur media order uid-3 uid-1 uid-2
```

**Output.** Prints the new gallery order. With `--json`: `{"ok": true, "action": "order", "media": {...}}`.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** The uids are not every gallery image exactly once.

### `chauffeur media pull`

Save the cover, thumbnail and gallery images to a directory.

Save the store page images of the game into `--dir`: `cover.<ext>`, `thumbnail.<ext>` and `gallery-<position>-<uid>.<ext>`. The extension comes from the image itself. An image already there is kept (--force fetches it again). One failed image does not stop the others; the command exits 2 when any failed.

```bash
chauffeur media pull [flags]
```

| Flag | Value | Default | Meaning |
|------|-------|---------|---------|
| `--dir` | text | `.` | Directory to save into |
| `--force` | yes/no |  | Fetch images again even when they are already in --dir |

```bash
chauffeur media pull --dir ./store-art
```

**Output.** Prints one line per image (`saved`, `kept` or `failed`) and a summary. With `--json`: `{"ok": true, "dir": "...", "images": [{"id", "name", "status", "bytes", "error"}], "count": 6, "failed": 0}`. Store images are public files, so no key is sent to the image host.

**Needs.** The game's [deploy key](../authentication.md) (`BLAZIUM_ACCESS_TOKEN` and `BLAZIUM_SECRET_KEY`, or `--access` and `--secret-stdin`).

**Fails when.** An image is not a PNG, JPEG, GIF or WebP (checked from the bytes), or larger than 40 MB (exit 2 after the other images are saved).