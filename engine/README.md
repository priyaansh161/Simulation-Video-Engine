# Awkward Scale video engine

Remotion (React → video). **A toolkit, not a template:** each video gets its own file in `src/videos/` with its own scenes, structure and set pieces. Only the parts below are shared. Visual rules: `../brand/STYLE_GUIDE.md`. Rules: `../RULES.md`.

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
| Metric HUD | `src/kit/Metrics.tsx` | Declare per-simulation `Metric[]` with time windows; `MetricHud` shows all active ones and pulls `filler` metrics so there are never fewer than 3; `coverageGaps()` warns at frame 0. No upper limit. Use it when the simulation has 3–4+ climbing numbers; otherwise `MinimalHud` (owner: either is fine, pick what engages). |

### Re-cut kit additions (video 001 v2)
`kit/SunRig.tsx` (shadow sun that follows a target), `kit/FlatCity.tsx` (instanced flat city for high views), `Terrain` kinds `europa` / `titan`, landmark models `qutub` / `eiffel` / `burj` in `models.ts`, `speaking()` in `v001/seq.ts` for music ducking. Final parts render to `out/v2_*.mp4`; join with `scripts/assemble.py` (no `--music`, music is in the compositions).

## Engine v3 (2026-11-28): one flat style, impacts, steady actor
| Part | File | What it does |
|---|---|---|
| Flat primitive kit | `src/three/Flat.tsx` | **THE RULE:** every car, bus, bin, lamp, hydrant, bench, bus stop, tree, rock, stool, planter, pigeon and landmark (Qutub, Eiffel, Burj) is built in code from boxes, cylinders/cones (<= 8 sides) and icosahedra detail 0, one flat-shaded material (`flatMat`), colours from `PAL`. No GLB meshes, textures or smooth spheres. `<Model name=...>` now routes to these (`PRIMS`); the GLB loader is a legacy fallback only. New prop = add a `Prim` here, register in `PRIMS` and `models.ts` (natural height + base on y=0). Samples: `Style-flat`, `ModelGallery`. |
| Impacts | `src/three/Impact.tsx` | `<Impact origin k energyJ/>` (flash, double shockwave ring, dust, debris, persistent crater + cracks, scaled by `impactScale(J)`), `<MachCone origin dir k/>` for sonic booms. `k` = seconds since contact. Preview: `remotion still ImpactSample --frame=N`. |
| World shake | `Impact.tsx WorldShake` | Shake the environment, NEVER the camera, the frame (CSS) or the Actor: wrap ground/buildings/props in `<WorldShake k amp>` and keep `<Actor>` outside it. |
| Rig switch | `Actor.tsx RIG`, `timeline.ts CLIP_BY_RIG` | `RIG = "remy" \| "mannequin"`. Mannequin swap steps are in the comment above `REMY_CLIPS` (Mixamo Y Bot, 10 FBX files named `mannequin_<stem>.fbx` in `public/models/`, then measure `CLIP` with `ClipInfo`). |

## Shared physics layer (`src/physics/`, engine v3)
One layer for every video: **Rapier (WASM) rigid bodies + energy-driven impacts + a deformable landing surface**, flat low-poly look. Not per-video physics.
- **Deterministic:** `simulate()` bakes every body's transform per frame from frame 0 with a fixed 1/120 s step and seeded RNG, cached by `SceneDef.key`. Render tabs all get identical frames (checked: same frame rendered twice is byte-identical). Bump `key` when you change the definition.
- **How a video uses it** (see `videos/v001/Act2.tsx`, `PHYS`):
  1. Declare a `SceneDef`: `duration`, `ground: { top, radius }` (the surface bodies land on; debris beyond `radius` falls off), optional `bodies` (`id, shape box|ball, pos, vel, mass, spawnAt`) and `impacts` (`id, at, pos, mass, speed, maxRadius`).
  2. In the scene: `const sim = usePhysics(PHYS)` (holds the render until baked), then `<PhysicsImpacts sim={sim} t={t} slab={{ radius, thickness }} />` inside the group placed at the contact surface. For your own bodies: `<PhysBodies sim t />` or `bodyAt(sim, index, t)`.
  3. You get for free: flash + shockwave rings + dust (`Impact`), debris chunks tumbling and bouncing (Rapier), a crater + rim + cracks bowl cut into the deck (`DeformableSlab`, top displaced at the contact point, overlapping craters take the deepest). Wrap the environment (not the actor) in `<WorldShake k amp>` using the latest impact's `k`.
- **Energy scaling** (`craterOf(E)` in `sim.ts`, E = 1/2 m v²): crater radius ~ E^0.25 (soft-capped at `maxRadius`, so it always fits the surface), depth 15-40% of radius, debris count 4-48, debris speed and shockwave size by log E. About 1 kJ (5 ft hop) = dust puff, no crater; about 20 kJ (50 ft fall) = shallow dent + a few chunks; about 3 GJ (Burj landing) = full crater at the surface limit + 40+ chunks.
- To land on a deformable roof, use a model without its own deck and a `DeformableSlab` as the roof: `burjOpen` + slab radius 5 (the `burj` model has a plain deck for scenes without craters).
- Not built yet (optional later): ragdoll for hard falls, breakable objects, terrain-scale deformation beyond one slab.

## HUD safe area (player bar)
`MetricHud` stacks metrics in two columns at the top-left and top-right (2 big cards, extra metrics under them); nothing in the bottom 150 px (`PLAYER_SAFE_BOTTOM`). Tags, charts and labels go below `HUD_FREE_TOP` (560 px) and above the bottom 150 px.

## POV scenes (engine v3, replaces the character/mannequin plan)
Videos are first-person. No Remy, no Mixamo, no clips (the `Actor` code stays only for old video 001). A scene = a short description:
```tsx
const DEF: SceneDef = { key: "my-scene-1", duration: 20, player: { start: [0, 0.45, 0], cmds: [
  { at: 0.3, kind: "run", speed: 7 }, { at: 3, kind: "jump", vy: 6.5, vfwd: 2 }, { at: 5, kind: "stop" },
  { at: 6.5, kind: "launch", vel: [0, 330, -120] } ] } };           // cmds: run | stop | jump | launch
export const Scene = () => <PovScene def={DEF} world="street" opts={{ sweeps: [{ from: 8, to: 11, preset: "orbit" }] }} />;
```
`world`: `street` | `roof` | `moon` (`pov/Worlds.tsx`; add a world = lights + sky + scenery + ground layers). `surfaces` = fixed boxes to jump onto, `ground` = walkable area (leave the edge and you fall), `gravity` per world. Bump `key` after editing a def. Examples/regression: `videos/PovSamples.tsx` (`Pov-street`, `Pov-roof`, `Pov-moon`, `Pov-hit`).
**Automatic from the physics (energy = 1/2 m v², nothing to wire):**
- Camera: first-person at the baked position, head bob + sway while running, FOV widens with speed, look-down at take-off and landing, cinematic sweeps (`side`, `chase`, `orbit`, `horizon`) blended in/out, impact shake on the CAMERA only (the player, world and debris are never shaken).
- Landing: small = dust puff + thud; hard = crater cut into the ground (hole + `DeformableSlab`), debris bodies, shockwave rings, brief flash + vignette, camera shake. Bounce: `player.restitution`.
- Speed: wind streaks above ~12 m/s, FOV kick, screen-edge streak. Sonic boom at Mach 1: condensation cone + flash + boom sound. Skid: dust trail while braking.
- Altitude (`pov/rig.ts atmosphere/overlayAt`): sky colour and fog thin out, stars fade in, frost vignette in the cold, orange heat glow at re-entry speeds.
- Sound cues (`povCues`): footsteps while running, take-off, landing by energy, boom.
- Body: optional flat feet/legs (`body` prop, boxes only) so look-down shots have something to see.
Checks: `npm run pov:check` (headless: re-bake is identical, shake offset is 0 before an impact and decays to 0, crater numbers). Visual check: `remotion render Pov-hit out/t.mp4 --frames=262-308 --scale=0.3` then an ffmpeg tile sheet. Water/fluids: NOT supported (possible later feature; keep scenes cheap for a Ryzen 5).

### Worlds must be full (owner rule) + look-around + layout preview
- No empty spaces: every world keeps props in view (street: bus stops, benches, lamps on both sides every 30 m, parked cars, bins, hydrants, mailboxes, signs, trees, houses, pigeons; roof: tanks, vents, solar panels, helipad; moon: lander, rover, flag, rocks, craters). Grass only on grass (`GrassTufts` skips road/sidewalk).
- `opts.looks = [{ at, yaw, pitch }, ...]` = head-turn keyframes for "stand and look around". `PovScene overlay={(sim, t) => ...}` draws the HUD on top.
- Layout preview: `Pov-layout` (annotated zones) and `Pov-tour` (street, roof, moon with HUD, tags and caption zone), source `videos/PovTour.tsx`. This is the standard layout for every video: metric columns top-left/top-right, tags below them (y 560), caption line above the bottom 150 px, bottom 150 px empty.

## Engine v4.5 VFX & BlockyFred additions (2026-12-02)
- `src/three/VolumetricKit.ts`: procedural cached FBM cloud/smoke/fire & radial glow sprite textures + vertex-shader spherical billboard `ShaderMaterial` for `InstancedMesh`.
- `src/three/BlockyFred.tsx`: reusable Minecraft-style flat low-poly protagonist Fred (cap, wristwatch, `idle`/`lookDown`/`reach`/`brace`/`float` + tidal stretch) and camera-attached `PovFredRig`.
- `src/three/VoxelFX.tsx`: solid 3D sculpted mushroom `VoxelExplosion` (`fire` / `hawking` palettes + dynamic `<pointLight>` + 360 micro-sparks) and 1,100-particle spaghettified `InfallPlasmaSwarm`.
- `src/three/BlackHoleFX.tsx`: unlit `#000000` event horizon, bloom photon ring, 120 Hawking virtual-pair micro-sparks, custom GLSL Keplerian swirling plasma disk with Doppler beaming & rim redshift, Einstein lensing arches, and twin relativistic polar jets.
- `src/three/CrustAndSkyFX.tsx`: ~700-segment fractal `BedrockFissures`, 280 fine `LiftingCrustSlabs`, sculpted 3D `StormCloudDeck`, and 26-segment forked `BranchingLightning`.
- `src/three/CosmicDestructionFX.tsx`: 2,400-star Milky Way `CosmicStarfield`, 900-particle `TidalPlasmaStream`, `EarthRocheBreakup` (official `world_ind.json` India boundaries), and `SunBinarySiphon`.
- Preview: `VfxShowcase` (`src/videos/VfxShowcase.tsx`).

## Engine additions from episode 05 (2026-12-03)
- `src/three/FluidFX.tsx` (Gita 3d: liquids must visibly flow): `PourStream` (ballistic arc spout→target, leading edge on start / falling tail on stop, necks by continuity, wobble, breaks into drops), `pourArriving`, `ImpactSplash` (seeded ballistic drops), `Ripples`, `RunSheet` (liquid front running along a path), `Drips` (gather, fall, ring + splash), `GrowingPool` (puddle spreading with an irregular rim). Pure functions of time in native metres: safe inside a scaled world and under a slowed physical clock.
- `src/three/PixelTex.ts`: crisp nearest-filtered canvas textures (signs incl. Devanagari, menu boards, labels, planks, bricks, tiles, shutters, posters).
- `src/three/BlockyPerson.tsx`: detailed blocky characters (watch, kada, glasses, dupatta, chappals, face detail).
- `src/three/PostFX.tsx` `sanitize`: clamps NaN/Inf after the render pass so bloom can't blank the frame at huge world scales.
- Micro scales: place tiny objects in render space relative to the camera owner (`(q − p)·S` on the CPU), and wrap surrounding fields in a box that travels with him (`videos/v005/Micro.tsx`).

## Explainer kit in this engine (owner, 2026-12-17)
Videos built here have every explainer skill too. `src/explainer/` is an exact, generated copy of the explainer repo's kit (`math/`, `brand/`, `theme.ts`, `data/`), and `explainer_scripts/` holds its voice tools (`math_data.py`, `math_srt.py`, `temp_voice.ps1`), which work from this folder because it has the same `public/voice` + `src/videos` layout. Import from a video: `import { makeVoiceTimeline, Counter } from "../../explainer/math";`. 3D scenes and kit overlays mix freely: see `videos/ExplainerKitCheck.tsx` (composition `ExplainerKitCheck`). **Never edit `src/explainer/`:** change the master in `../../Mostly-Unpacked-Explainer-Engine/src/`, then run `python scripts/sync_to_engine.py` there (`--check` reports drift). The boundary below still holds for the frozen `src/math/`; `src/explainer/` may be used next to `three/` in a video.

## Math lane boundary (owner rule, 2026-12-07)
> **Moved (2026-12-10, own repo 2026-12-11):** the explainer lane is now its own repo in `../../Mostly-Unpacked-Explainer-Engine/`. The copy below in `src/math/` and `src/videos/v006/` is frozen; do all new explainer work there.

`src/math/` is a separate add-on for black-screen math videos (video 06+). It must never change how the world engine works:
- `src/math/` imports only `react`, `remotion`, `@remotion/*` and its own files. It never imports from `three/`, `pov/`, `kit/`, `worlds/`, `destructible/`, `physics/`.
- World-engine code never imports from `src/math/`.
- The only shared file is `Root.tsx` (one import + one `<Composition>` per math video).
- Before adding any new npm package for the math lane, run `npm run typecheck` and render one still of an existing world video (e.g. `V005-Full`) to prove nothing broke.
- Safe restore point for the world engine before the math lane: git tag `engine-v4.5-world-only`.

### Math kit parts (v006, 2026-12-07)
- `voice.ts`: `makeVoiceTimeline(voiceJson, {gap, sectionGap, pauses})` → `at(id)`, `end(id)`, `cue("L027","nines")`. Data: `python scripts/math_data.py v006` (re-run after any narration change).
- `MathCamera` (eased pan/zoom keys), `MorphPath` + `samplePath/morphPath/regularPolygon`, `project/path3d/helix` (pseudo-3D in SVG), `DigitField` (scrolling digit wall with boxed marks).
- `Tex`: MathJax (`mathjax-full` 3.2.2, approved by the owner) TeX → glyph paths that write themselves. Use `String.raw\`\frac{1}{2}\`` (a plain "\f" is a form feed).
- Sounds: `<MathStage sounds={{draw, pop}}>`; every `DrawPath`/`Tex` loops `draw` while writing, every `Dot` plays `pop`. Pass `silent` to opt out.
- Test comp: `V006-KitTest`.

## Ambient occlusion (engine v4.6, 2026-12-07)
Soft dark seams where blocks meet, under roofs/eaves/tree layers and where props touch the ground (idea from `brand/INSPIRATION_LEMO_OPUSCAR.md`). Makes flat low-poly look rich without extra modelling. Built on three's `GTAOPass` inside `three/PostFX.tsx`.
- **ON by default** (owner, 2026-12-07): every `<PostFX>` and `<PovScene>` gets `ao=0.8`, `aoRadius=0.8`. `aoRadius` is in world units (metres at human scale; multiply by the scene scale in shrink/grow worlds). Pass `ao={0}` to switch it off for a shot where it hurts.
- **Published videos v001–v005 pin `ao={0}`** in every `<PostFX>`, so re-renders match what is on YouTube (checked: V005 frame identical).
- Flat surfaces stay untouched (measured 1.00 ratio on road/grass/wall); only corners and contacts darken.
- **Deterministic:** the AO noise is seeded (three's own uses `Math.random`, which flickered between render tabs). Two renders of the same frame are byte-identical.
- **Skipped automatically:** points, lines, sprites, transparent / ShaderMaterial / back-side / no-depth-write meshes (smoke, glows, sky domes) never cast AO. Opt any mesh out with `userData.noAO = true`.
- **Not with `logarithmicDepthBuffer`** (ep05's huge-scale canvas): AO can't read that depth and is ignored with a console warning.
- **Debug:** `aoDebug` shows the AO map alone. Before/after comp: `Pov-ao` (`--props='{"ao":0}'` vs `'{"ao":0.8}'`).
- **Cost:** about +22% render time (90 street frames: 45 s → 55 s).

## Engine v4.7 kit (2026-12-07, ideas from `brand/INSPIRATION_LEMO_OPUSCAR.md`)
All six are on/available for new videos; published videos 01–05 pin the old look (`<PostFX ao={0} jitter={0}>`, `<Outro grain>`), checked pixel-identical. Showcase + regression comp: `V47-Showcase` (18 s).
| Part | File | What it does |
|---|---|---|
| Block colour variation | `three/Flat.tsx` `FLAT_LOOK`, `withJitter(mat, cell)` | Every `flatMat` surface varies ±5% in lightness per block-sized patch (object space, so moving props keep their pattern). Building walls use `cell` 3.2 (about a floor), houses 1.6. Set per scene: `<PostFX jitter={0.05}>` (default); `0` = off. |
| Grain at the end | `kit/Background.tsx` `grain`, `scripts/assemble.py --grain N` | In-page SVG grain is now off by default (outro test: 14% faster render, file 3× smaller). Add grain once in the final assembly: `--grain 4` (fixed seed; re-encodes the picture at CRF 18). |
| Rolling numbers | `kit/Roll.ts` `rolled(text, t, at, dur)`, `rolledAt(text, t, ats)` | Digits scramble, then lock left to right onto the real value. Use `at` = the spoken word (`at(voice, "word", n)`). Only digits change, so monospace widths never jitter. |
| Scale ribbon | `kit/ScaleRibbon.tsx` `<ScaleRibbon size from min max stops t />`, `sizeLabel(m)` | Log size track with familiar stops (light up when passed), travelled stretch filled, pink marker = current size, readout in km…pm. Default spot: x 50, y 780 (free zone, above the bottom 150 px). |
| Unit stack | `three/UnitStack.tsx` `<UnitStack shown total cols rows unit />`, `stackHeight()` | One block = one stated unit. Fills a footprint layer by layer, every 10th layer in `markerColor` (the stack is its own ruler); blocks drop in with a small hop as `shown` rises. Instanced, flat look, shadows. Say the rule ("1 block = 50 GW") on screen once. |
| Ring dive | `kit/RingDive.tsx` `<RingDive p ringIn target r0 label outer inner />` | Continuous scale change, no hard cut: ring draws on the target, outer world zooms in with it, the next level grows inside the ring until it fills the frame. Works with 2D cards or two `ThreeCanvas` scenes; keep both cameras steady during the dive. |

## Engine v4.8–4.9: every world detailed (2026-12-07, owner: "the whole world could use some detailing")
Low-poly is not low-effort: every world now has people, birds, signs, clutter and a horizon in all directions. Check any world with the `WorldAudit` comp (frames 0–3 = N/E/S/W at eye level, 4 = overview): `npx remotion render src/index.ts WorldAudit out/w/<world> --sequence --frames=0-4 --image-format=jpeg --props='{"world":"roof"}'` (worlds: city, indian, desert, rainforest, lab, street, roof, moon).
| World | Where | What changed |
|---|---|---|
| `street` (POV) | `worlds/MumbaiStreet.tsx` `MumbaiStreetStatic` + `MumbaiStreetLife` | Video 05's detailed Mumbai street is the default POV street (tiles every 540 m). Old one: `plainStreet`. |
| `roof` (POV) | `worlds/RooftopKit.tsx` `RoofTerrace`, `RoofLife`, `RoofSkyline` | A real 120 m tower under the roof, the Mumbai street at its foot, terrace clutter (black tanks, mumty with door + sign, AC units, dishes, clothes lines, charpai, plants, tulsi stand, solar heater, pigeons), neighbour terraces with kite-flyers, kites, a 360° tower skyline. Roof floor layers use per-tile jitter. |
| `moon` (POV) | `worlds/MoonKit.tsx` `MoonDetail`, `MoonHorizon`, `Orbiter` | Mountain ranges and crater rims all the way round (no black edge), pad craters, rocks + pebbles, rover tracks, boot prints, an original science station (SEIS-1), an orbiter crossing the sky. |
| city / indian / desert / rainforest | `worlds/WorldDetail.tsx` via the backdrops' `detail` prop (default on) | City: walkers, pigeons/crows, clouds, shop boards, kiosks, bike rack, leaves, road patches, manholes, street-name signs. Indian flavour adds chai cart, fruit cart, paan kiosk, Hindi shop boards, scooters, cows, bunting, overhead wires. Desert: telegraph poles + wires, road signs, shrubs, pebbles, tumbleweeds, vultures, bones. Rainforest: ferns, leaf litter, mushrooms, logs, river mist, butterflies, parrots. People and birds clear out as `storm` builds. |
| lab | `LabGarageFloor detail` → `LabDetail` | Almirah, labelled shelf rack, whiteboard, matka, tool chest, extinguisher, stool, floor cables. All free-standing (walls can still peel away). |
Ground layers (`Layer.cell`) can carry per-tile jitter. Published videos 02–04 pin `detail={false}` on their backdrops / `LabGarageFloor`, checked pixel-identical.

## Engine v5.0: street-to-planet pull-out (2026-12-07, owner: "a slow pan out ... they slowly stop seeing the borders")

`worlds/PlanetPullOut.tsx`: one continuous shot from a street (25 m) out to the whole Earth (22,000 km). No cuts. The calamity eats outward the whole way.
- **Layers on one true-curvature sphere** (R = 6,371 km, planet centre at (0,-R,0)). Street kit, then the city sprawl (150 m grid), then the region map: ±160 km around the city with sea, beach, city, farms, forest, the ghat ridge, plateau, arid north, a river, highways and towns, all from the official India-view coastline. Then the country map (±2,600 km, the Thar and the Himalaya), then the globe. Each layer feathers and fades out by altitude, so you lose the detail gradually, like a climber.
- `pullOutCam(alt, {heading})` + `altAt(t, keys)`: the camera tilts from oblique to straight down as it climbs, with log-smooth altitude keys. Dynamic near/far, so AO still works.
- `consume={{ r, kind: "void" | "storm" }}`: every pull-out material eats the ground inside radius `r` (shared `CONSUME` uniforms).
  - `void`: black with a hot rim.
  - `storm`: scoured ground, plus `StormVortex`, a hurricane-style spiral cloud system 7 km up that fades in once the storm outgrows the city. Keep the hole about `0.22 × altitude` so each ring of the world is seen going.
- Sky: `SKY_PRESETS` (noon, golden, sunrise, storm, night, eerie) and `lerpSky`. A camera-centred sky shell goes from blue to black with the horizon dip, and fog thins with altitude. The pull-out has its own soft-biome globe texture with the same official boundaries; `procEarthTexture` is unchanged.
- Demo: comp `PullOutDemo` (36 s), props `{kind: "void" | "storm"}`. Remakes copy its altitude keys and swap in their own hero effect.
- `SandboxCityBackdrop` / `IndianSandboxBackdrop` take `sky={false}` (no fog, dome or low clouds) so the planet sky can take over. Defaults are unchanged, and published acts render pixel-identical.
- Textures painted into a canvas from `THREE.Color` must use `col.getRGB(o, THREE.SRGBColorSpace)`. Writing `col.r * 255` writes linear values and darkens mid-greens to near black.
- Pre-upload: `python scripts/check_audio.py final.mp4` (−14 LUFS ±1, true peak ≤ −1 dBTP), `check_motion.py`, and `check_direction.py <SCRIPT.md> <final.mp4>`.

## Engine v5.4: Sunlit Cinematic World & Direction Suite (2026-12-09 — see `../RULES.md` Part B)
Upgrades low-poly worlds to vibrant, poppy sunlit cinema while keeping published videos `v001–v009` 100% pixel-identical (new grading & worlds are opt-in for new episodes). Showcase comp: `V54-WorldShowcase`.
| Part | File | What it does |
|---|---|---|
| Surface PBR tiers | `three/Flat.tsx` `surfaceMat(c, kind)` | Flat-shaded low-poly materials with realistic light response (`matte`, `asphalt`, `paint`, `glass`, `metal`, `foliage`, `litWindow`) instead of uniform chalky `roughness: 1`. |
| Sunlit mood & haze | `three/WorldMood.tsx` | Vibrant sunlit presets (`sunlitPop`, `goldenPop`, `overcastTension`, `crimsonClimax`, `twilightNeon`), `lerpWorldMood`, `applyAutoExposure`, `SunlitSkyDome`, `WorldLightingRig` (`fogExp2` aerial haze), `EmergencyStrobeLight`. |
| Filmic sunlit grading | `three/PostFX.tsx` `grade` | Opt-in `CinematicGradeShader` (`exposure`, `vibrance`, `contrast`, `warmth`, `vignette`, macro `focusBlur`) keeping bright skies & poppy reds/blues/greens rich and punchy. |
| Smooth natural VFX | `three/CinematicVFX.tsx` | Procedural GLSL `StylizedFlame` (with flickering local `<pointLight>`), billowing FBM `VolumetricSmokeColumn`, `EmberSwarm`, and smooth displaced `RadiantBlastDome` + Wilson condensation dome. |
| Flagship city world | `worlds/CinematicCity.tsx` | Multi-tier sunlit urban canyon intersection & corner plaza (`flavor: "mumbai" \| "metro"`), `ArchitecturalTower` (glowing podium lobbies, cornice ledges, stepped setbacks, reflective window facades), `GlossyCar`, `GlossyCityBus`, asphalt sheen, tire skids, working signals, integrated downtown Times Square plaza (`downtownPlaza`), and 360° horizon towers. |
| Times Square downtown | `worlds/TimesSquarePlaza.tsx` | Iconic downtown billboard bowtie plaza (mounted automatically at `z = -84` inside `CinematicCity` OR standalone at `[0,0,0]`): narrow centerpiece wedge tower with 4 stacked mega-screens + countdown orb, glowing red TKTS-style viewing steps, 12+ animated LED billboards, wrapping scrolling news tickers, double-decker bus, subway entrance, and unified `liveMode` (`normal`/`breaking`/`aerial`/`alert`/`nosignal`) that flips every screen at once. Preview: `V54-TimesSquare`. |
| Multi-angle director | `kit/Director.tsx` | Deterministic shot sequencer (`resolveDirectorShot`) rotating `pov`, `insert` (auto `focusBlur`), `reverse`, `dolly`, `topDown`, `orbit` over ONE continuous world timeline + animated `<PerimeterRing />`. |
| Reactive NPCs & civic | `three/NpcDirector.tsx` | `NpcActor` (`idle`/`walk`/`sprint`/`backAway`/`raiseDevice`/`point`/`cordon` + head `lookAt`), `moveBetween`, `PoliceCruiser` (opening door + live strobes), `HazmatTruck`, `BombSquadRobot`, `SurveillanceDrone` (with wobble-and-drop crash), `ClosingShutter`. |
| Clean HUD & diegetic | `kit/MinimalHud.tsx`, `three/DiegeticScreen.tsx` | Plain 2-line `MinimalHud` + `CinemaTitleOverlay`; in-world `BeltPager`, `AnalogSurveyMeter`, `SmartphoneScreen` (live camera specks / alert / static), `PlazaBillboard` (news / live aerial chopper / alert / no signal), `TrafficSignalPost`. |
| Direction audit | `scripts/check_direction.py` | Checks script word density (target 70–90 wpm) and rendered MP4 shot-cut cadence alongside `check_motion.py` and `check_audio.py`. |

## Engine v5.5: Race kit for escalation videos (2026-12-11)
From the benchmark study in `videos/02-Running-at-99.99-of-Light-Speed-Breaks-Time/BENCHMARK_INTENSITY.md`: a doubling number is not a story; a race is. Same flat low-poly look (FlatBuilding, GlossyCar, `surfaceMat`, ArticulatedFred, NpcActor), no new art style. Demo + regression comp: `V55-RaceKit` (24 s). Number check: `npx tsx scripts_racekit_check.ts`.
| Part | File | What it does |
|---|---|---|
| Race maths | `lib/race.ts` | `makeTrack(speed(t), dur)` bakes story speed into story distance, **compressed screen distance** (`defaultScreenMap`: the camera can keep up at any speed) and `passTime(s)`. `doubling()`, `logRamp()`. `raceEvents()`: each rival pulls up level, pulls ahead while faster, is caught when the gap closes (enter defaults to 60% of its speed). `rivalGap`/`screenGap`, `leaderboard()`. Air physics: `dragForce`, `dragPower`, `stagnationTempK` (softened above 2,000 K), `stepsPerSecond`, `everydayPower()` (watts → kW → kg TNT/s → t TNT/s → Hiroshima/s). `YARDSTICKS` + `tripSeconds` + `formatDuration`. `RIVALS`: 17 sourced records (Bolt to Parker Solar Probe). |
| Damage ladder | `lib/wake.ts` | `wakeLoad(v, d)` = Pa felt d metres from the path (gust below Mach 0.95, cylindrical blast-wave overpressure above it). `WAKE_LADDER`: litter 40 Pa → coffee spill → stagger → cars rock → windows 3 kPa → knockdown 7 kPa → cars shoved → flipped 35 kPa → facades 70 kPa. `wakeAt(track, s, d, t)` = stage + seconds since the pass; **stages never go back down** (damage persists). `roadState(v)` = crack / soften / glow. `stageOnsets(track, d)` = when each stage first happens (script timing, StageTags). |
| Endless damaged avenue | `three/RaceKit.tsx` `RaceAvenue` | Streams 32 m blocks around every z in `views` (hero, camera). Parked cars (`WakeReact` rock/shove/flip), bins, lamp posts, people who point, flinch, lose their coffee cup and get knocked over, litter, glass bursting off each facade. Plus `RoadTrail`: dust wake, cracks, melt line that cools. Cut back later and the wreckage is still there. |
| Hero + rivals | `three/RaceKit.tsx` | `RaceRunner` (ArticulatedFred calm sprint, no wraps, stride locked to screen distance, motion ghosts, standing Mach cone with the real half-angle asin(1/M), heat glow + light). `RivalModel kind=` walker / bicycle / motorbike / car / supercar / train / helicopter / airliner / jet / rocket / probe / bullet. `rivalZ()`, `twoShotSubject()` (midpoint subject so hero and rival share the frame). `WakeReact`, `wakeTransform` for any other prop. |
| Moving-subject shots | `kit/Director.tsx` | New kinds `witness` (fixed street camera that pans with `aim`), `beside`, `chase`, `overShoulder`; any shot can `follow` a subject (pos/look become offsets). Old kinds unchanged. `directorAudit(shots)` warns on holds over 40 s, three same kinds in a row, average shot over 9 s, and no witness shot. |
| Race HUD | `kit/RaceHud.tsx` | `Leaderboard` (right column under the big card; caught rivals struck through), `RivalCard` ("NOW RACING YOU": name, top speed, year, one line; tag zone), `YardstickCard` (shrinking trip time with a route sketch or a lap circle), `StageTags` (damage captions that stack instead of overlapping). Pair with `MetricHud` for YOUR SPEED + ENERGY INTO THE AIR (`everydayPower`). |
Notes: story speed drives the HUD, physics and damage; screen speed is only how fast the camera travels. Physics is honest: below Mach 1 a runner barely moves the air 5 m away, so the ladder is slow early and jumps at the boom. Write the script to that (it is the real story). Exaggerate only in a named spectacle beat.
