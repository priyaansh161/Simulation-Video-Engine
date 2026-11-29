# Awkward Scale Engine v4: world map, zones, natural transitions, solar system, act-by-act flow

Owner decisions (2026-11-29). This file is the spec. Binding rules still come from `CLAUDE.md`, `CHANNEL_GITA.md`, `WORKFLOW.md`. Read `WORKFLOW.md` "ACT-BY-ACT APPROVAL FLOW" and "WORLD ZONE MAP" first.

## 1. Why v4
Video 03 (`videos/awkward-scale-03-gravity-to-sun/`) shipped with: frozen section, black blinks, camera hitching, narration cut at act edges, a "fly to the coast" scene that was only a jump in the same street, a tabletop city, abrupt blue-to-space cut. Lessons are in `CHANNEL_GITA.md` section 9. v4 fixes the root causes: no shared world to fly through, no shot lists, no per-act review.

## 2. Already done (do not redo)
- `engine/src/three/AimedCamera.tsx`: camera that re-aims every render (the old `onUpdate` lookAt caused hitching with parallel render tabs). `pov/PovScene.tsx` uses it. ALWAYS use it; never `PerspectiveCamera onUpdate`.
- `engine/src/worldmap/path.ts` (keyframed camera/Fred path: pos, look, fov, roll, Catmull-Rom; speed output) and `engine/src/worldmap/WorldMap.tsx` (`WorldMap`, `ZoneDef`, `EndlessOcean`, `useCam`): one flat world, endless ocean following the camera, zones mounted only near the camera (distance culling), `children(cam,t)` for physics/effects. Type-checks, not yet used by any video.
- `SoundBed` has `sfxGain` (SFX ducked under narration). `ActVoice` (video 03) plays lines that straddle act boundaries. Captions come from word timings (`videos/v003/captions.ts` generator pattern).
- Video 03 code lives in `engine/src/videos/v003/` (acts 0-5). Pieces worth reusing: `FlatMountains` (snow caps, crags, pines, rockfall) and `FlatSuperEarth` in `PropsV3.tsx`, `ActFade`, the harbour props in `Act2OceanCity.tsx` (boats, buoys, islets, lighthouse, FlatBoat, StylizedWater), `FlatNeighbor`, `FlatBuilding`.

## 3. The world: ONE flat map of zones (open-world style)
Flat on purpose: physics stays simple (flat ground, normal gravity, Rapier through `engine/src/physics/`). The ocean is endless (a plane that follows the camera), so the world has no edge. Zones are reusable, parameterised, built ONLY from `three/Flat.tsx` primitives (no textures, no photo models, dense props everywhere, grass only on grass) and live in `engine/src/worldmap/zones/`. A video picks the zones it needs, places them by coordinates, and flies/walks Fred between them with a camera path. Never a template: each video has its own concept, script and shots.
Zone kit, in build order (build only what the current video needs): neighbourhood (street, houses, cars, trees, bus stop, pigeons, pedestrians as flat box figures per video 03 precedent unless the owner objects), suburb strip, coast + harbour (beach, dock, boats, buoys, lighthouse), downtown (dense blocks, streets, collapsible towers), mountains (snow caps, shoulders, pine forest, rockfall), desert, rainforest, farmland. Each zone exports a component, a footprint radius, and optional physics hooks (collapse, debris via the physics layer, never hand-keyed).
Ground rules: ground blends between zones (no slab edges), far ground fades into haze/ocean, zone borders are hidden by terrain or props, only near zones mount (cost trap: test seconds per frame at the busiest camera position at `--scale=0.5 --concurrency=1` BEFORE any full render).

## 4. Natural ground-to-orbit transition (binding: NO sudden blue-to-black cut)
The camera climbs continuously and everything is driven by ALTITUDE, like a balloon ascent:
- 0-3 km troposphere: blue sky, haze, clouds below; horizon still flat.
- ~10-20 km: sky deepens from light blue to dark blue; haze thins; horizon starts to curve (bend the ground away with altitude, or swap to the planet sphere under blended haze so the swap is never visible).
- ~20-80 km: a thin bright blue-white band (the atmosphere limb, the "ozone line") hugs the horizon, black sky above it; stars fade in gradually as the sky darkens (opacity ramps with altitude, never on/off).
- 80-100+ km: full black with stars, round Earth below, limb glow remains. Sun glare flare optional.
All of these ramps (sky top/horizon colour, star opacity, fog distance, curvature, limb glow) are smooth functions of altitude, shared in one `atmosphere(alt)` helper in the world-map kit, reused by every video. The planet below must use the same ocean/land/snow colours the viewer just left. On a heated planet (video 03) add the orange heat glow to the limb.
Reverse (descent from orbit) uses the same helper.

## 5. Solar system kit: planets as painted balls (`engine/src/three/Planets.tsx`)
Simple low-poly sphere meshes, NO image textures: paint with vertex colours/bands so each planet is recognisable. Mercury grey with a few crater dents; Venus pale yellow-white swirl bands; Earth blue ocean + green/tan continents + white caps; Moon light grey with darker maria patches; Mars rust-orange with white polar caps and dark patches; Jupiter cream/orange/brown bands + red storm spot; Saturn pale gold bands + flat ring (low-poly annulus); Uranus pale cyan; Neptune deep blue with a lighter band; Sun emissive yellow-white with a glow (bloom). API: `<PlanetBall kind="jupiter" radius spin position/>` plus `<OrbitRing/>`. Scale/orbit data from a small `solarSystem.ts` (real numbers, computed, with compressed-distance option for readability).

## 6. Process (binding): act by act, nothing rendered full-res until approved
1. Shot list per act in `STORYBOARD.md` (location/zone, Fred action, camera path, transition, VO line); owner approves in text. `videos/awkward-scale-03-gravity-to-sun/STORYBOARD.md` already has the v2 shot list for Acts 1-2 (end of file).
2. Build one act, render a LOW-RES PREVIEW (`--scale=0.4`) with narration, captions, SFX; run the automated checks (smooth motion series, no repeated/identical frames, no dark/half-drawn frames, concurrency 1 vs 4 identical, no VO gap > 2 s, no VO line cut at act edges, verbatim captions, SFX under voice, HUD safe zones); give the owner the preview file path; wait for approval before the next act.
3. After all acts are approved: full render in chunks, dark-frame fix, join with same encoder settings, verify motion on the final file, loudness normalise, upload PRIVATE only. Never shut the PC down or publish unless the owner says so.
Keep token use low: Sonnet, short outputs, no full-size frame reads, one contact sheet per act, background renders.

## 7. Video 03 plan on v4 (after the kit exists)
Rebuild Acts 1-5 act by act with the world map: neighbourhood -> flight over suburb -> coast/harbour -> endless ocean -> downtown -> mountains -> natural ascent -> orbit/Moon -> solar system -> street callback + outro. Narration, timings and `captions.ts` already exist (`engine/public/voice/v003/`, `engine/out/v3/cues.json`, `engine/src/videos/v003/voice.tsx`); re-time only if the owner changes the script. Existing uploads: one public (broken) and two private versions on YouTube; do not upload again until all acts are approved.

## 8. First tasks for the v4 session (in order)
1. Read the files above; confirm the world map code compiles; add an `atmosphere(alt)` helper and `three/Planets.tsx` + `solarSystem.ts`.
2. Build zones needed for Acts 1-2 only: neighbourhood, suburb strip, coast + harbour, downtown; physics hooks for house roof collapse and tower collapse through the existing physics layer.
3. Compose Act 1 with `WorldMap` + the approved shot list; render a low-res preview; run the checks; report to the owner with the file path and wait.
