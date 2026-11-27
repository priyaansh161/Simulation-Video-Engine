# Awkward Scale video engine

Remotion (React → video). **A toolkit, not a template:** each video gets its own file in `src/videos/` with its own scenes, structure and set pieces. Only the parts below are shared. Visual rules: `../brand/STYLE_GUIDE.md`. Content rules: `../CHANNEL_GITA.md`.

## Toolkit
| Part | File | What it does |
|---|---|---|
| Brand tokens | `src/theme.ts` | Colours, fonts, glow helper. Never hard-code colours elsewhere. |
| Background | `src/kit/Background.tsx` | Gradient, light blooms, 3-layer parallax particles (turn into speed streaks as `drift` rises), animated film grain |
| Text | `src/kit/Text.tsx` | `Title` (pop-in with glow flash), `Tag` ("> USAIN BOLT" pills), `usePop(at)` |
| HUD | `src/kit/StatsPanel.tsx` | Live readouts panel |
| Motifs | `src/kit/Motifs.tsx` | `Orbits` (logo motif), `ScrollingRuler` (speed sense), `shake()` for impacts |
| Globe | `src/kit/Globe.tsx` | Natural Earth orthographic globe, camera fly-to (lon/lat/zoom), country highlight by ISO id, `project()` for pins |
| Units | `src/lib/units.ts` | Real physics: speed → km/h / Mach / % light, energy → J… megatons TNT, distance → m… light-years, Lorentz factor, `piecewise()` |
| Voice sync | `src/lib/voice.ts` | `at(track, "word", n)` = the second the n-th occurrence of a word is spoken. Words repeat ("five km/h" vs "Five, a cheetah"), so always check `n`. |

## 3D layer (`src/three/`)
| Part | File | What it does |
|---|---|---|
| City | `City.tsx` | Procedural night street that streams around the camera (buildings, lit windows, lamps, road) |
| Character | `Character.tsx` | Mixamo FBX (Remy) with deterministic, speed-blended clips (idle / jog / run / stumble). Root motion is removed so code moves him. Holds the frame until he's drawn. |
| Effects | `Effects.tsx` | Speed lines, vapour cone, shockwave ring, shattering glass (instanced, `frustumCulled={false}`) |
| Glow | `PostFX.tsx` | Our own UnrealBloom pass. **Don't use `@react-three/postprocessing`**: it renders blank frames here. |
| Stand-in | `Runner.tsx` | Procedural mannequin (fallback only) |

Gotchas learned: Mixamo FBX units vary, so the character is auto-scaled to 1.75 m. FBX files can list an empty "Take 001" clip first, so `pick()` skips it. Always use `random()` from Remotion, never `Math.random`, or frames flicker between render tabs.
Speed: 3D test rendered about 3.5× the video length (22 s → 76 s).

## Making narration
```
cd scripts
python voice.py ../engine/scripts_text/<name>.txt <name>
```
This writes `engine/public/voice/<name>.mp3` and `<name>.words.json` (per-word start and end times).

## Preview and render
```
cd engine
npx remotion studio                                # live preview in the browser
npx remotion still src/index.ts <Comp> out/f.png --frame=300
npx remotion render src/index.ts <Comp> out/<name>.mp4
```
Concurrency is 4 (in `remotion.config.ts`) to leave CPU headroom on the laptop.
For long videos, render in chunks with `--frames=0-1799` etc. and join with FFmpeg, so a crash only loses one chunk.

## Rules
- Every number on screen comes from `lib/units.ts` or a cited dataset, and its source goes in the video description.
- Every spoken number or keyword appears **on the word** (`at()`), never "roughly around then".
- New reusable parts go in `src/kit/`. Video-specific scenes stay in that video's file.
