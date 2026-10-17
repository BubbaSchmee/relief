# RELIEF

Drop in a flat logo and get a transparent video of it as a 3D object, spinning or rocking, ready to lay over your own footage. RELIEF traces the logo, builds a closed 3D mesh that keeps the exact brand colours, plays the loop live, and exports a ProRes 4444, transparent WebM or PNG-sequence file, or an MP4 on a key colour for phone editors that drop transparency. Everything happens in your browser: nothing is uploaded. No machine learning, no account, free and open source.

**Try it: <https://bubbaschmee.github.io/relief/>**

## What you can do

- Load an SVG, PNG, JPEG or WebP. Flat colours work best. Multi-colour logos become stacked layers.
- Shape it: extrude, bevel, inflate, layer depth.
- Choose the motion (spin or rock), its speed (seconds per turn, up to 20), tilt, hover, size and frame rate. The loop is seamless: the last frame leads straight into the first.
- Export a transparent video, or a `.glb` of the 3D model.
- "Unlit front" gives the exact brand colour with no shading, for when the colour is contractual. The default look is glossy, with chrome sides.

## Run it locally

**As an app on your own machine:** on Windows, double-click `RELIEF.bat`; anywhere, run `pnpm app`. It builds RELIEF, serves it on `http://127.0.0.1:5180/` (reachable from your machine only) and opens it in your browser. Your logo never leaves your computer, and everything except ProRes export works offline (ProRes downloads its encoder the first time you use it). Close the window to stop it.

**For development:**

```
pnpm install
pnpm dev          # the app, on http://localhost:5173
pnpm test         # unit tests
pnpm typecheck
pnpm build:app    # static site in app/dist
```

Needs Node 22 or newer and [pnpm](https://pnpm.io). The design rationale is in [`docs/DESIGN.md`](docs/DESIGN.md).

## Desktop app (Windows)

RELIEF can also run as a Windows app with its own window: the same interface, with ProRes 4444 encoded by a native ffmpeg (no 32 MB download, no 1080p limit, so 4K ProRes works) and a normal Save dialog for every export. Run `desktop\build.ps1` (needs Python 3.12, pnpm and ffmpeg, for example `winget install Gyan.FFmpeg`). It builds the web app, self-tests the encoder, packages `dist-desktop\RELIEF\RELIEF.exe` and points a Desktop shortcut at it. The window serves the app on `127.0.0.1` only, with a random per-launch token on its local API, so nothing else on your machine can drive it.

The packaged app bundles the ffmpeg build installed on the machine that built it, which is usually GPL-licensed. This repository does not distribute the `.exe`; if you share your packaged folder, the bundled ffmpeg's licence terms (including offering its source) come with it. The website and `pnpm app` are unchanged.

## Which format for which editor

Pick your editor under "I'll use it in..." and RELIEF chooses. No single transparent format works in every editor, so there are four.

| You use | Format | Notes |
|---|---|---|
| DaVinci Resolve, Premiere Pro, After Effects, Final Cut Pro, iMovie | ProRes 4444 `.mov` | Up to 1080p. Needs a one-off 32 MB download (see below). Not CapCut. |
| CapCut on iPhone or Android | Key-colour MP4 `.mp4` | CapCut on a phone shows every transparent format on black, so the logo spins on a flat colour (magenta, or green or blue if the logo uses magenta) and CapCut removes it: overlay, Remove BG, Chroma Key, tap the background, raise Intensity, then Shadow. Copy it to the phone with iCloud Photos or Google Drive, not a messaging app. |
| CapCut on a computer, OBS, web pages | Transparent WebM `.webm` | Small and quick. Not Resolve, Premiere or Final Cut. |
| Anything else, not sure, or 4K | PNG sequence `.zip` | Opens everywhere, any size. Unzip, import as an image sequence, and set the frame rate written in the file names. |

**An honest note on compatibility.** None of these has yet been tested inside the editors themselves. DaVinci Resolve's row comes from Blackmagic's official codec list and OBS's from its source code; the rest come from documentation and user reports. What *is* verified is the files: transparent corners in every frame, exact colour, no dark edge fringe, a seamless loop. If a format misbehaves in your editor, please open an issue saying which editor and version.

## Third-party software

RELIEF is MIT licensed (see [`LICENSE`](LICENSE)). It uses:

| Package | Licence | Used for |
|---|---|---|
| earcut | ISC | Triangulation |
| clipper2-js | Boost Software License 1.0 | Polygon booleans and offsets |
| svgpath | MIT | SVG path normalisation |
| fflate | MIT | ZIP and PNG compression |
| mediabunny | MPL-2.0 | Transparent WebM (VP9 with alpha) |
| @ffmpeg/ffmpeg | MIT | JavaScript wrapper that drives ffmpeg.wasm |

**@ffmpeg/core (GPL-2.0-or-later) is not part of RELIEF.** Only when you choose ProRes, your browser downloads the ffmpeg.wasm core, version 0.12.10, from the jsDelivr or unpkg CDN. RELIEF checks its SHA-256 before running it. It is never bundled, never installed, and never distributed with RELIEF. Its source is at <https://github.com/ffmpegwasm/ffmpeg.wasm> and <https://ffmpeg.org>.

The PNG sequence, WebM and MP4 formats never contact a server.

## Licence

[MIT](LICENSE), copyright RELIEF contributors.
