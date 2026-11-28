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

## Engine v2 additions (2026-11-28)
| Part | File | What it does |
|---|---|---|
| Model library | `src/three/models.ts`, `Model.tsx`, `public/models/lib/*.glb` | 6 trees, 4 cars, bus, 6 buildings, street furniture, rocks (CC-BY/CC0, see `public/models/lib/CREDITS.md`). `<Model name="bmw" height={..} />` normalises to a target height, base on the origin, so `topOf(base, name)` = the exact roof height. Multi-item packs use `pick`. Preview all: `remotion still ModelGallery`. |
| Add models | `scripts/sketchfab.py search/get`, `scripts/pack_glb.py` | Search CC0/CC-BY downloadables with the Sketchfab token, download glTF, pack to one GLB with textures shrunk to 1024 px. Sources go in `_src/` (git-ignored). |
| Real planets | `src/three/planetTextures.ts` (`moonTexture`, `marsTexture`, ...), `public/planets/` | Real maps: Moon, Mars, Jupiter, Saturn + rings, Europa, Titan, Earth day + clouds. Earth overlays India's OFFICIAL boundary from `world_ind.json`. Old procedural versions remain as `proc*`. Put `<FrameKick/>` inside any ThreeCanvas using them (late-loading textures need a redraw). Credits: `public/planets/CREDITS.md`. |
| Moon / Mars ground | `src/three/Terrain.tsx` | Displaced cratered terrain, flat landing pad, scattered library rocks. `terrainHeight()` + `makeCraters()` give the exact ground height for landing. |
| Foot contact | `Actor.tsx` | Lowest foot joint is planted on `position.y` whenever the hips are not locked (mid-air). Set `position.y = topOf(...)`. |
| HUD v2 | `src/kit/HudV2.tsx` | THIS JUMP card, ABOVE THE GROUND ticker, HOW HIGH checklist, bottom tiles (speed, impact energy, air time, gravity, jump #). |
| Sound bed | `src/kit/SoundBed.tsx` | Music tracks that crossfade (never stops), wind rising with altitude/speed, space/moon ambience, cue helpers `takeoffCue`, `impactCue(energyJ)`, `boomCue`, `blipCue`. |
| Silence check | `scripts/assemble.py` | Fails if any stretch is below -45 dB for more than 1 s. |
Proof composition: `src/videos/V2Proof.tsx` (city jumps -> Moon -> planet lineup, 32 s).

### Flat look + metrics (added after owner review)
| Part | File | What it does |
|---|---|---|
| Art style | `src/kit/Style.ts`, `Tufts.tsx` | `look="flat"` on `<Model>` / `<Actor>` (faceless mannequin). Samples: `Style-flat`, `Style-clay`, `Style-blueprint`. Chosen look: flat low-poly (see `brand/STYLE_GUIDE.md`). |
| Flat buildings | `src/three/FlatBuildings.tsx` | `FlatBuilding` (window grid, roof slab, antenna; roof top = y + h + 0.5), `FlatHouse`, `FlatSkyline`. Use these instead of photo-textured library buildings. |
| Metric HUD | `src/kit/Metrics.tsx` | Declare per-simulation `Metric[]` with time windows; `MetricHud` shows all active ones and pulls `filler` metrics so there are never fewer than 3; `coverageGaps()` warns at frame 0. No upper limit. |

### Re-cut kit additions (video 001 v2)
`kit/SunRig.tsx` (shadow sun that follows a target), `kit/FlatCity.tsx` (instanced flat city for high views), `Terrain` kinds `europa` / `titan`, landmark models `qutub` / `eiffel` / `burj` in `models.ts`, `speaking()` in `v001/seq.ts` for music ducking. Final parts render to `out/v2_*.mp4`; join with `scripts/assemble.py` (no `--music`, music is in the compositions).

## Engine v3 (2026-11-28): one flat style, impacts, steady actor
| Part | File | What it does |
|---|---|---|
| Flat primitive kit | `src/three/Flat.tsx` | **THE RULE:** every car, bus, bin, lamp, hydrant, bench, bus stop, tree, rock, stool, planter, pigeon and landmark (Qutub, Eiffel, Burj) is built in code from boxes, cylinders/cones (<= 8 sides) and icosahedra detail 0, one flat-shaded material (`flatMat`), colours from `PAL`. No GLB meshes, textures or smooth spheres. `<Model name=...>` now routes to these (`PRIMS`); the GLB loader is a legacy fallback only. New prop = add a `Prim` here, register in `PRIMS` and `models.ts` (natural height + base on y=0). Samples: `Style-flat`, `ModelGallery`. |
| Impacts | `src/three/Impact.tsx` | `<Impact origin k energyJ/>` (flash, double shockwave ring, dust, debris, persistent crater + cracks, scaled by `impactScale(J)`), `<MachCone origin dir k/>` for sonic booms. `k` = seconds since contact. Preview: `remotion still ImpactSample --frame=N`. |
| World shake | `Impact.tsx WorldShake` | Shake the environment, NEVER the camera, the frame (CSS) or the Actor: wrap ground/buildings/props in `<WorldShake k amp>` and keep `<Actor>` outside it. |
| Rig switch | `Actor.tsx RIG`, `timeline.ts CLIP_BY_RIG` | `RIG = "remy" \| "mannequin"`. Mannequin swap steps are in the comment above `REMY_CLIPS` (Mixamo Y Bot, 10 FBX files named `mannequin_<stem>.fbx` in `public/models/`, then measure `CLIP` with `ClipInfo`). |
