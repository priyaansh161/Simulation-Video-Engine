# Awkward Scale: why the world exists, and "physics first" (owner's words, 2026-11-30)

Binding context for every session. Read with `ENGINE_V4.md`, `CHANNEL_GITA.md`, `WORKFLOW.md`.

## The point of the whole world (owner)
Awkward Scale makes "what if" simulations: gravity climbing to the Sun's, a tornado, a black hole created by accident in Fred's backyard, a sun in your hand, and every idea after those. **Every one of these needs the physics on a solid world.** That is why the world is built first, and so carefully, thinking of every aspect that could matter to physics. The world is reusable: videos pick or tweak a copy of it (zones added or removed per video); nothing is rebuilt per video.

- **Physics is the most important part. Graphics are not.** A tornado made of 1,000 small cubes, or of lines going around, is fine. Realistic renders are NOT wanted.
- **The art style is cartoony, flat, low-poly.** Effects must complement it (cubes, lines, flat shapes). We never put a "real" tornado/black hole render in a cartoony world. This is the reason for the whole approach: it keeps every video cheap to make, so effort goes into the physics and the idea.
- For some ideas nobody (including the owner) knows what would really happen (e.g. a black hole in a garage). The video's value is the honest physics: research it, use real equations, state assumptions, never fake it. The AI narrator never claims to be a human expert (see CHANNEL_GITA).
- Owner can direct the tornado video. For the black-hole video the owner cannot direct the science: the physics research has to be done properly first.

## What "physics ready" means (acceptance for the world)
1. Every big structure is a real solid (camera never inside one; colliders for debris/player). Done: `worldmap/solids.ts`.
2. Destructible things (buildings, houses, towers, huts, trees, cars) can become real moving bodies, and their static copies vanish as the effect passes. Done: `solidBodies`, `vortexPlan`, WorldMap `destroy`.
3. Force fields in the sim: vortex (tornado) done; point attractor/black hole, wind, blast wave: see status below.
4. Deterministic: same frames at concurrency 1 and 4, identical bakes. Checked by `npm run physics:check`.
5. Scale: thousands of bodies without the bake or render blowing up. Checked by `npm run physics:check`.
6. Real units: masses, speeds, energies are real numbers that the HUD can show.

## Owner feedback log (all of it, so it is never lost)
World layout and look
- The world must look like a world: no big empty green. City in the middle with a neighbourhood ring around the downtown; desert fills the east and fades in (sand fringe grows slowly into desert); mountains top-left; rainforest bottom-middle-left, bigger, with its own fringe; farmland wherever is left. (Sketch of 2026-11-30.)
- Same fade-in for mountains, farmland, city: no hard zone borders, no square footprints.
- Roads must never end abruptly; connect all zones. Green patches get trees. Mountains: no green patches.
- World felt "smaller than expected": fine for reels (about 100 s at +1 m/s every second); for long runs use treadmill mode (scenery moves, Fred stays) LATER, or per-video world copies. Treadmill mode is parked ("do not add too much to my plate").
- Add textures after the layout is approved: windows on downtown buildings, a bit more on houses. Nothing fancy. Done (shader windows). Houses should not be so simple and blank: fences, hedges, trees, doors, garages, yards. Done for the city ring.
- Camera must not go through mountains or desert structures; structures must be real and physics must act on them (tornado moves houses, etc.).
Process
- Explain in plain words; the owner is not technical (sometimes "like I'm 5"). Keep messages short; one short question at a time.
- Commit and push to git; the owner streams world building (YouTube stream account active from 2026-12-01 noon).
- Act-by-act approval for videos stays (shot list, low-res preview, owner approves each act).
- Do not overload the owner: park extras, finish the core.

## Planned videos (order set by owner)
1. Tornado (owner directs). Needs: vortex force, destruction with priorities, cube/line funnel, wind sound.
2. Gravity to the Sun's (video 03, being rebuilt on this world).
3. Black hole in the backyard (needs real physics research: point-mass gravity, tides, horizon, accretion, Hawking evaporation if tiny mass; state assumptions).
4. Sun in your hand, etc.

## Status of physics capabilities (update when changed)
See the "Physics readiness" section at the bottom of this file (kept current by sessions).

## Physics readiness
(initial: vortex + destructible bodies exist; attractor, wind, blast, stress and determinism tests being added, see git log.)

### Status 2026-11-30 (physics:check, all PASS)
- Inverse-square point-mass field: circular orbit holds (radius 100.0-100.0 m over 25 s, period 62.8 s). Tides come out of the same law.
- Determinism: two bakes give identical hashes. Scale: 3,000 bodies bake in about 9 s for 6 s of physics.
- Fields available in `SceneDef.fields`: vortex (tornado), attractor (black hole / star, with event horizon that swallows bodies), wind, blast wave.
- Destruction plan (`vortexPlan`) budgets debris: structures first (700), then cars (150), then trees (250); anything over budget is simply blown away.
- NOT done yet: realistic house breakup (roof / walls / planks), visible funnel and debris cloud (cubes/lines are fine), wind sound, tornado tuning, shot list. Black-hole science research (tidal disruption, accretion, Hawking evaporation for tiny masses, what a backyard-sized mass would do) is a separate task before that video.

## Tornado physics notes (2026-11-30)
- Rating: the **Enhanced Fujita (EF) scale**, EF0-EF5, rated from the DAMAGE (not measured wind). 3-second gust ranges: EF0 65-85 mph (29-38 m/s), EF1 86-110 (38-49), EF2 111-135 (50-60), EF3 136-165 (61-74), EF4 166-200 (75-89), EF5 over 200 mph (90+ m/s). Source: NWS/NOAA. Data in `src/physics/tornado.ts`.
- Model: Rankine vortex wind (linear up to the core radius, then 1/r), inflow toward the core, updraft in the core, counter-clockwise (northern hemisphere). Objects feel aerodynamic drag F = 1/2 rho Cd A |u-v| (u-v): light things fly, heavy things slide or stay.
- Failure: a thing only becomes debris if the peak wind where it stands reaches its failure wind (tree 38, car 30, fence 36, hut 45, house 50, giant tree 58, building 62, tower 85 m/s). So weak tornadoes strip trees and move cars; strong ones level houses and break buildings, and the damage swath widens with strength.
- Things to keep in mind (real tornadoes): forward speed is usually 30-70 km/h; paths are narrow (tens to hundreds of metres, rarely over 3 km wide); damage is worst on the right side of the track (forward speed adds to the wind); roofs and garage doors fail first because of uplift, then walls; flying debris (the "missiles") does much of the damage and breaks windows; the pressure drop does NOT make houses explode; trees snap or uproot depending on soil and size; vehicles are lifted around EF2-EF3; the condensation funnel is only the visible part (the damaging wind field is wider than the funnel); dust and debris form a "debris ball" at the base; sound is a continuous roar.
- Not modelled yet: roofs/walls breaking off houses (houses move as one piece, as the owner asked), multiple vortices, rain/hail, lightning, translational wind asymmetry (right-side maximum).

## Hand-over (2026-11-30, evening)
- Owner enabled the Remotion, video-shotcraft and watch-video plugins. They load in a NEW session (they were not visible in the session that was running). First thing in the new session: load the Remotion skills (best practices, animations, audio, captions) and use watch-video on a reference video and on our previews (`engine/out/v4/progress/tornado_rise.mp4`), then list the small polish differences (easing, camera motion, sound design, text animation, pacing) before re-rendering.
- Re-rendering the same code gives an identical video (the render is deterministic); differences only come from changes. Expected polish list to try on TornadoRise: eased camera moves, slow push-in with slight handheld sway, wind/roar/debris SFX tied to strength, HUD count-up animation, smaller cap cloud, dust that does not hide the damage, tornado placed nearer downtown so buildings break.
- Video 4 = tornado escalation: first-person Fred in the street sees a tiny tornado grow (HUD EF class), then walks away. Needs: first-person Fred (invincible, unaffected by wind) via PovScene + player commands, tornado strength keyframes (already supported: `strength`, `coreKeys`), storyboard approval before any render.
