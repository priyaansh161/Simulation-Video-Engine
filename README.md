# Simulation Video Engine

An open-source toolkit for making **data-accurate science and "what if" simulation videos in code**, built on [Remotion](https://www.remotion.dev/) (React → video) and [Three.js](https://threejs.org/) via React Three Fiber.

It was built to produce the videos for the YouTube channel **Awkward Scale**, and every piece is reusable for your own videos: real physics units, voice-synced on-screen numbers, a 3D globe, procedural cities, characters, destruction and VFX.

> Status: early. It works and renders real videos, but it grew out of one channel's pipeline, so some folders are channel-specific (see "Repository layout"). Issues and pull requests are welcome.

## What's in the engine

All engine code lives in [`engine/`](engine/). Its own [README](engine/README.md) documents each part in detail.

| Area | Folder | Highlights |
|---|---|---|
| Physics and units | `engine/src/lib`, `engine/src/physics` | Speed → km/h, Mach, % of light speed; energy → joules up to megatons of TNT; distance up to light-years; Lorentz factor; simple simulations and force fields |
| Voice sync | `engine/src/lib/voice.ts` | `at(track, "word", n)` returns the second a word is spoken, so numbers appear exactly on the word |
| 2D kit | `engine/src/kit` | Backgrounds, titles, HUDs and stat panels, globe with camera fly-to and country highlight, impact frames |
| Math scenes | `engine/src/math` | LaTeX, path drawing and morphing, counters, a simple 3D projection camera |
| 3D layer | `engine/src/three`, `engine/src/worlds`, `engine/src/pov` | Procedural city, animated characters, POV camera rigs, ready-made worlds (city, desert, moon, airliner) |
| Destruction and VFX | `engine/src/destructible`, `engine/src/three` | Shockwaves, shattering glass, speed lines, black hole and plasma effects, bloom |
| Examples | `engine/src/videos` | Each video is its own file; the demo and showcase compositions are good starting points |

## Quick start

Requires [Node.js](https://nodejs.org/) 18 or newer. FFmpeg is only needed for joining chunked renders.

```bash
git clone https://github.com/priyaansh161/Simulation-Video-Engine.git
cd Simulation-Video-Engine/engine
npm install
npx remotion studio          # live preview in the browser; pick a composition on the left
npx remotion render src/index.ts <CompositionId> out/video.mp4
```

Rendering needs no API keys. The optional Python scripts in [`scripts/`](scripts/) (narration, stock footage, data fetching) use the keys listed in [`.env.example`](.env.example): copy it to `.env` and fill in only the ones you need. Never commit `.env`.

## Repository layout

| Path | What it is |
|---|---|
| `engine/` | **The engine.** Start here. |
| `scripts/` | Python helpers: narration with word timings, audio checks, asset fetching |
| `brand/`, `videos/`, `reels/`, `thumbs/` | Awkward Scale channel material (style guide, finished videos, artwork) |
| `RULES.md`, `WORKFLOW.md`, `STYLE_REFERENCE.md` | The channel's production rules; useful as an example of how the engine is used |

## Licensing

- **Code:** MIT, see [LICENSE](LICENSE).
- **Third-party 3D models and textures** keep their own licenses (mostly CC BY 4.0, which requires credit). See [`engine/public/models/lib/CREDITS.md`](engine/public/models/lib/CREDITS.md) and [`engine/public/planets/CREDITS.md`](engine/public/planets/CREDITS.md).
- **Mixamo character files** (`engine/public/models/remy_*.fbx` and similar) are not covered by the MIT license and may not be redistributed on their own. To use characters, download your own from [Mixamo](https://www.mixamo.com/) with your Adobe account.
- **Music, sound effects and voice recordings** in `engine/public/` keep their original terms and are not MIT licensed.
- **Awkward Scale brand assets** (name, logo, channel art) are not licensed for reuse.
- **Remotion** is free for individuals and small teams; larger companies need a [Remotion company license](https://www.remotion.dev/license).
