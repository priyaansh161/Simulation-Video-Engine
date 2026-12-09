# Awkward Scale: Direction Gita (Engine v5.4)

Binding filmmaking, world-staging, camera, NPC, HUD, and pacing direction for **every** Awkward Scale episode. Read this alongside [CHANNEL_GITA.md](CHANNEL_GITA.md) before writing a storyboard, script, or scene.

---

## 1. World Look: Vibrant Sunlit Cinematic Low-Poly (NEVER Dim or Muddy!)
- **Keep poppy, bright, sunlit colors:** Rich azure blue skies, crisp warm sunlight, bold reds, blues, greens, and yellows on buses, taxis, autos, signs, awnings, clothes, and trees. **Never** tone down or gray out overall daylight brightness.
- **Make low-poly look rich with light & materials, not extra polygons:**
  - Use `three/WorldMood.tsx` (`WORLD_MOODS.sunlitPop` default, `goldenPop`, `overcastTension`, `crimsonClimax`, `twilightNeon` + `lerpWorldMood` for seamless progression).
  - Always pair warm directional sunlight (`SunRig`) with cool sky hemisphere fill and **close exponential sunlit haze (`fogExp2`)** so foreground poppy colors stay razor-sharp while distant skyscraper canyons layer into bright sunlit depth.
  - Use `surfaceMat(color, kind)` from `three/Flat.tsx` instead of uniform chalky `roughness: 1`: `"paint"` for glossy vehicles & hydrants, `"glass"` for reflective windows/windshields, `"asphalt"` for subtle road sheen, `"metal"` for poles/rails/shutters, `"litWindow"` for warm glowing storefronts, `"foliage"` for lush trees.
  - Use `three/PostFX.tsx` with `grade` enabled (`<PostFX grade exposure={mood.exposure} vibrance={mood.vibrance} ... />`) for clean sunlit vibrance and ACES highlight roll-off.
  - Use `applyAutoExposure(mood, intensity)` when an in-world light source grows blindingly bright so the sky naturally dims around incandescent phenomena.
- **Blocky World + Smooth Luminous Natural VFX:** Keep architecture, props, vehicles, and humans crisp blocky low-poly (`worlds/CinematicCity.tsx`, `worlds/MumbaiStreet.tsx`), while letting **fire, smoke plumes, blasts, shockwave domes, and cosmic plasma** use smooth procedural shaders (`three/CinematicVFX.tsx`, `three/VolumetricKit.ts`, `three/ShockwaveFX.tsx`) instead of chunky faceted icosahedra.
- **Real Local Lights:** Add local `<pointLight>` pools (`EmergencyStrobeLight`, fire glow, glowing anomalies) so strobes and energy sources paint real colored light across asphalt, walls, and shadows.

---

## 2. Camera Language & The Continuity Rule (Cuts vs. Progression)
- **THE GOLDEN CONTINUITY RULE:**
  - **Progression MUST be continuous.** Never hard-cut to the *same* scene with an unexplained world, lighting, color, or damage jump (e.g., an intact sunny street suddenly cutting to a red/destroyed version of the exact same spot). Every transformation, lighting shift, and escalation flows smoothly on one shared timeline.
  - **Angle & location cuts ARE encouraged!** Deliberate cinematic cuts between *different camera angles* of the live continuous world (or cleanly cutting to another location/micro-cutaway) make the film feel alive and theatrical.
- **Use `kit/Director.tsx` (`resolveDirectorShot`) and rotate shot types every 5–12 seconds** (never park on a static locked tripod for 20+ seconds!):
  1. **`pov`:** Weighted human head turns (glance at an officer, look down at hands/feet, look up at a helicopter) — organic breathing drift, never robotic sine swaying.
  2. **`insert`:** Tight macro close-up on a diegetic prop or micro-detail (belt pager alarming, analog survey meter pegging, phone camera filling with specks, chai spheres splitting, people descending basement stairs). Enable subtle `focusBlur`.
  3. **`reverse`:** 3rd-person observational angle framing Fred/the subject from behind a foreground depth anchor (bench, fire hydrant, hovering drone, police cruiser hood).
  4. **`dolly`:** Slow weighted lateral or reverse tracking shot past foreground objects (row of flashing abandoned cruisers, rushing traffic, glowing street canyon).
  5. **`topDown`:** God's-eye overhead diagram shot — pair with `<PerimeterRing />` to draw clean animated radius circles/sightlines right onto the street.
  6. **Continuous `PlanetPullOut` / `orbit`:** Reserve unbroken zero-cut camera climbs for true scale escalations (street → skyline → India → Earth → orbit).
- **3-Layer Composition in Every Frame:** Always place a foreground anchor (hydrant, bench, car roof, pole, doorway, railing), a midground hero action, and a deep sunlit background skyline/canyon.

---

## 3. Reactive NPCs & Civic Escalation Ladder (`three/NpcDirector.tsx`)
- **NEVER empty the street when an anomaly begins!** Remove old "clear out walkers on danger" behavior for grounded street acts.
- **Tell the first 3–4 minutes through ordinary people and real-world institutions reacting step-by-step** before going city-wide or cosmic:
  1. *Normal life:* bustling commuters, glossy traffic, working traffic signals, shopfronts, street sounds.
  2. *First subtle signal:* one nearby person or beat officer notices something off (a beeping pager, floating drop, strange reading) and turns their head (`lookAt`).
  3. *Local response:* a patrol cruiser pulls up with real red/blue strobes (`PoliceCruiser`), door swings open, sergeant steps out holding a meter (`AnalogSurveyMeter`) or phone (`SmartphoneScreen`).
  4. *Perimeter & media:* officers form a cordon (`cordon`), traffic stops, hazmat van arrives (`HazmatTruck`) and techs back away (`backAway`), plaza billboards switch to live aerial news coverage (`PlazaBillboard mode="aerial"`).
  5. *Evacuation & isolation:* billboards flash red emergency alerts (`mode="alert"`), crowds sprint into storefronts (`sprint`), metallic shutters slam shut (`ClosingShutter`), and responders pull back leaving you alone on an empty street where the walk signal still changes.
  6. *Remote inspection:* bomb-squad robot rolls up and fails (`BombSquadRobot`), surveillance drone wobbles and crashes (`SurveillanceDrone`).
- Even simple blocky keyframed movements (`moveBetween` + `NpcActor`) look extraordinary when every NPC has a clear intention and looks directly at the anomaly.

---

## 4. HUD & Diegetic Information (`kit/MinimalHud.tsx` + `three/DiegeticScreen.tsx`)
- **3–4+ dashboard cards are NOT mandatory.** Keep viewers visually engaged with clear information *without* cluttering 25% of the screen.
- **Default HUD (`MinimalHud`):** Clean 1–2 line plain-text corner readout (`TIME PASSED` + primary escalation metric, crisp drop-shadow, no heavy bordered boxes or floating tag clutter). Only reach for multi-card `MetricHud` when a pure telemetry concept genuinely demands side-by-side multi-variable readouts.
- **Put rich live info INSIDE the 3D world:** Belt pagers, sweeping analog needles, smartphones, live news/aerial plaza billboards, shop boards, and traffic signals tell the science story far more cinematically than floating UI boxes. Use the built-in **Downtown Times Square Plaza** (`worlds/TimesSquarePlaza.tsx`, mounted seamlessly at `z = -84` inside `CinematicCity` or standalone) whenever an episode involves live broadcasts, breaking news, crowds, countdowns, or city-wide emergency alerts (`liveMode="normal" | "breaking" | "aerial" | "alert" | "nosignal"`).

---

## 5. Multiple Hook Archetypes (Rotate — Never Repeat One Template!)
Choose the hook that best fits the episode's concept (do **not** default to the same 20 s climax montage every time):
1. **Eerie 6-Second Cold Open:** One unforgettable visual + the core 1-sentence question → live title over moving street traffic → drop straight into second zero.
2. **In-Media-Res Micro-Detail:** Tight insert close-up on one tiny ordinary object behaving impossibly (a belt pager ticking up, tea hovering off a glass, a wristwatch stopping) → pull back to reveal the street.
3. **Climax Flash-Forward + Rewind (10–15 s):** Peak scale chaos → crisp rewind back to calm daylight.
4. **3-Step Visual Rule Demo (8 s):** Visually show step 1 → step 2 → step 3 escalating rapidly before resetting to zero and letting physics run.

---

## 6. Narration, Fred, Pacing & Dynamic Music
- **Fred is the human vessel (POV or 3rd-person), not a cartoon mascot.** Experience the simulation through Fred's body/eyes while letting narration speak naturally in immersive 2nd-person (**"you"**) or grounded observational voice — avoid breaking tension with jokey mascot commentary.
- **Show, don't lecture (~70–90 words/min target):** Prefer crisp, concrete, visual 1-sentence observations over dense textbook paragraphs. Keep every number real and calculated in `numbers.py`, but only speak the numbers that land emotionally or visually.
- **Include a genuine mid-video twist or physics complication (around minute 5–7):** E.g., real physics hits a surprising limit, an unexpected secondary effect takes over, or one rule changes — resetting viewer curiosity right where retention normally dips.
- **Active Visual Pacing (Zero Dead Screens!):**
  - **NEVER** hold a static/idle screen where nothing moves and nobody talks.
  - **DO** allow **6–12 second narration-free visual stretches** whenever active camera motion, NPC choreography, visual transformation, and rich diegetic SFX (crosswalk chimes, rising Geiger clicks, sirens, echoing PA announcements, shutter slams, sizzling, wind, shattering glass) actively hold attention.
- **Dynamic Music Allowed:** Music should serve the story — subtle curious pulse at setup, creeping low drones as tension rises, swelling orchestral/synth momentum during city-wide/cosmic scale, and sudden drops to near-silence right before a major impact or eerie isolation beat.
- **Pre-Render Direction Check:** Run `python scripts/check_direction.py <SCRIPT.md> [final.mp4]` alongside `check_motion.py` and `check_audio.py` to catch textbook word-density (>105 wpm) or 15 s+ frozen/static camera stretches before full render.
