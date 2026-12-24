# Awkward Scale: lessons (read the section you need, not the whole file)

Short, reusable gotchas from videos 1-11. One line each. The full per-video history is in `archive/CHANNEL_GITA_2026-12-11.md` section 9. Add new lessons under the right topic, one line, with the video number.

## Story and pacing
- A jump-and-return loop felt slow; turning it into a climb fixed the dead air (v1). Keep escalating, don't loop back.
- A long stretch with nothing measurable became a labelled ×10 fast-forward with power-of-ten rings, so the clock stays true (v5).
- Flash-forward hook → story → 10 s rewind under the closing line → opening shot replays → end card worked well (v5).
- A scale shot beats numbers: the fist covering Mumbai from 70 km up sold the altitude better than any HUD value (v10).
- Narrator speed is about 2.4 words/s. Budget words per visual window; trim text, never shift visuals (gravity-to-sun).
- The tagline goes over the logo card, not before it (v10).

## Camera and continuity
- Matching camera coordinates at an act seam is not enough: ground, road colour, lighting and landmarks must already be identical in the last frame of the act before (v8).
- World changes need a visible setup (a dock, water at the end of the street), never a fog swap (v2).
- Key actions (a pour, a spill, a fall) get framed for the whole action with nothing big between lens and action; check a still at the midpoint (v5).
- POV inside steam or fire is a white screen; cut to a wide for those seconds (v10).
- Test a new camera with ~24 frames at concurrency 1 and 4; they must be identical (gravity-to-sun).
- Pre-impact drift: drive it from `shot.start`, not a clamp from `HIT`, or it freezes (v10).
- A thing that doubles every 6 s fills the screen in ~15 s; back the camera off as it grows (v5).
- Check impact VFX radius against camera distance before rendering, or the camera ends up inside the splash (v9).

## Characters
- Third-person Fred at city or planet scale and facial acting read wrong; POV with his real hands, fist and watch saves it (v10). Use `fredEye()` + `hideHead` on the ground, `PovSpaceArms` at altitude.
- Scale the camera-space POV rig by `Math.max(1, cam.near * 2.4)` during `PlanetPullOut` so the near plane never clips limbs (v7).
- No high-frequency hand tremor; keep hands clear of walls and windows (v9).
- Defensive brace = forearms vertical across face and chest (v3).

## Physics and VFX
- Model effects as smooth functions of the continuous value; nothing switches on at a threshold (v2).
- One `thrown()` model for every thrown object: flight, bounce, friction slide, settle at an angle. Endless slides and spins looked fake (v10).
- Slow motion = one warped clock for every object in the beat (v10). Too-fast real events (a 1/50 s splash) get labelled slow motion (v5).
- Liquids visibly flow (arc, leading edge, tail, drops, rising level, spreading spill) via `three/FluidFX.tsx` (v5).
- Raw chaotic motion (Brownian tumbling) looks like a broken render: steady camera, show cause and a path trace (v5).
- Overlays on destructible machines must read the Rapier `breakFrame` and vanish when their host breaks (v7).
- Rubble spin eases out over ~0.8 s and rests by its own size (v4). Big panels shatter into 12-16 chunks + glass (v4).
- Glow sprites at true size become whiteouts; fade the stand-in once its angular size passes ~0.3 (v5).
- Tubes near the lens become walls: cap radius at ~0.022 × distance to camera (v5).
- Real liquid density at molecule scale looks like a wall: thin it to ~1/3 and say "thinned" (v5).
- Gradual state changes as continuous blends (planet blue → fire → steam → magma), no colour jumps (v10).
- Science traps: check "obvious" scalings against every coupled variable (gravity-to-sun).

## Look
- Mixed styles (textured GLB next to flat buildings) look wrong; decide the construction rule before collecting assets (v1 re-cut).
- Dull colours came from double ACES tone-mapping, haze starting at 0 m, and unlit interiors; fixed in Engine v5.4 (v10).
- No tabletop worlds: wide land, dense blocks, curved ground, no slab edge (gravity-to-sun). Ground voids: `outerDisc={false}` and dense surrounds (v9).
- Huge textured planes shimmer at tiny scale; keep detail in real near tiles (v5).
- The story decides the light (owner, 2026-12-23; replaces "always dark"): shaped daylight (morning, sunset, haze, windows) is welcome, plain midday only far and wide; explainer repo `src/film/ENGINE.md`. The next line is for night and dim scenes.
- Dark stage, lit subject (owner, v17 trailer, 2026-12-19): evenly lit 3D looks amateur; low-key worlds lit by story sources look finished. Low-key means readable dim grey, not black: the Act A first cut (frame median 4/255) was "way too dark"; the reference sits near 21, muted colour, soft visible sources, bloom, grain, dust. AND whatever the voice names must get its own light (the chair, a person, map pins, ships), or the frame reads as empty. Rule + helper: explainer repo CRAFT.md D1 and `src/world/three/StageLight.tsx`.
- v017 light notes (owner, Acts B-D): too dark is the usual failure; a big hero object gets 2-3 soft keys plus a top light; small or far things the voice names get their own key; moons on water, bright snow/window textures and point lights in phones blow out into white blobs; drawn light cones read as grey blocks. Full list: explainer repo CRAFT.md Part F.
- Coloured lines don't glow from bloom alone (only near-white does): use `GlowThread` (explainer `src/world/three/GlowThread.tsx`) with a halo in the line's own colour (v017).

## Engine and code
- One art style: props, vehicles, trees, landmarks are code-built (`three/Flat.tsx` via `<Model>`), never photo-textured GLBs (Engine v3).
- Every landing gets `<Impact energyJ=...>` (visible effect + world shake); shake the world (`<WorldShake>`), not the character or the camera when he's in frame (Engine v3).
- Don't hand-code landings: declare mass + speed in a `SceneDef` (`engine/src/physics/`), use `usePhysics` + `<PhysicsImpacts>`; landing heights from `topOf()` (Engine v3).
- Always wrap a composition in `<SoundBed>`; `assemble.py` fails on silence over 1 s below -45 dB (Engine v2).
- New models: `python scripts/sketchfab.py search "..."`, `get <uid> <name>`, `pack_glb.py`, add to `models.ts`; credit them in the description.
- Never aim a camera from drei `onUpdate`; use `three/AimedCamera.tsx` (root cause of shuttering, gravity-to-sun).
- `useMemo` deps must be stable (`JSON.stringify` key) and buffers disposed, or Chrome OOMs on long renders (v2).
- Keep all hooks above early returns in multi-phase acts (React error #300) (v10).
- JS `%` is negative for negatives: use `((x % n) + n) % n` (v5).
- Float32 runs out at scale ~1e5-1e6: place micro objects relative to Fred on the CPU (v5). One unit system per layout (v5).
- Bloom spreads NaN at huge scales: `PostFX sanitize` (v5). `PlanetPullOut inner >= 200`, never 0 (v9).
- Streaming props that remount every frame kill render time at high speed; test frame time at the fastest speed first (v2).
- Explainer: use Remotion `random()`, never `Math.random`. Morphs twist unless both paths start at the same point and direction (v6). Black-screen holds need `Drift` / `DigitDust` to pass the motion check (v6). Clear the stage before the next graphic; scan previews every 1.5 s (v6).

- Text in a box (stamp, sticker, card, pill, circle, folder tab) is sized from the measured text: `measureText` / `<FitText>` / `CircledText` in the explainer kit, never `text.length * k` (owner, v13). Zoom on every boxed text in full-res stills before an act goes to the owner.
- `vt.cue()` words keep apostrophes ("graduates'" not "graduates"); a missing cue word stops the render (v13).
- `math_srt.py` now reads pauses given as named constants (`L005: DOT_GAP`); before, those lines' captions drifted (v13).
- Timeline Zoom (v13): fill each page's dead seconds with the next element on the line's first word; a page that sits blank 2 s while zoomed in reads as a stall.
- Paper/desk explainers fail check_motion on held pages (v13: 35 stills): put kit `<DriftLight mode="multiply" />` in every composition from Act 1, not after the full render.

## Render
- 3D story acts: one composition per act plus a `Full` composition with one continuous bed; render pictures per act muted and the soundtrack once, then join (`scripts/render_v017_final.sh` in the explainer repo). Draft 3D act ~50-60 min per 2 min; check stills at key beats before any video render (v017).
- Programmatic `renderMedia()` ignores `remotion.config.ts`: pass `chromiumOptions: { gl: "angle" }`, `imageFormat: "jpeg"`, `concurrency: 3` (4 h → 22 min) (v4).
- Re-encode the join if any part was re-encoded; never `-c:v copy` across mixed settings (frozen-video bug) (gravity-to-sun).
- Single dark blink frames: drop and duplicate at assembly with `setpts=N/(30*TB)` before `select` (v9), but look first: deliberate sakuga impact frames get flagged too (v10).
- Narration lines straddling an act boundary get cut: start lines after the boundary or resume with `startFrom` (gravity-to-sun).
- Windows sandbox: Remotion's bundled ffmpeg crashes; use `--sequence --muted` for previews, full renders outside the sandbox. `engine/node_modules` is a junction to `scratch/` (v7).
- Kill orphaned chrome/remotion processes after stopping a shell; preview at 720p (v2).
- Python: a `numbers.py` in the cwd shadows the stdlib; run helpers from `scripts/` or with `python -I` (v2).

## Audio
- Master: two-pass `loudnorm=I=-14:TP=-2.0:LRA=11` + `alimiter=level=disabled:limit=0.80:attack=5:release=50` at 48 kHz (`alimiter` auto-gains unless `level=disabled`) (v8, v10).
- Keep a -36 dB ambience bridge under dramatic music drops so the silence check passes (v10).
- SFX master gain ~0.44, ducked ~0.30 under the voice (v10). Lower the outro sting (0.4) in quiet videos (v6).
- Check generated loops for hiss (`volumedetect` full band vs `highpass=3000`) (v2).
- Line ends must wait for real silence; soft endings fade slowly (`tighten_voice.py` handles it) (v6).
- Music beds that fade on their own can't loop: `MusicBed` restarts every 160 s with an 8 s crossfade (v6).
- Reuse paid narration: leave silent timed slots for new lines while previewing, then splice them in (v10).
- Whooshes on camera travel/zoom read as too prominent (owner, v13): keep them ~0.1 (a third of other SFX), one per move, not two.
- **Pinned for v14 on (owner, 2026-12-13): change the outro sound.** The current sting in `src/brand/Outro.tsx` is out; pick or make a new one and play it to the owner before the first render.

## Upload
- Thumbnails from our own 3D world beat vidIQ's generator (owner, v017): a Remotion still of the film's own scene + bold text scored 99 and 92 in vidiq_score_thumbnail, against 74/67/63/42 for vidIQ-generated ones, and it looks like the video. Build the thumbnail as a `V0NN-Thumb` composition first; use vidIQ to SCORE it, not to draw it. vidIQ's "improve" redraws in its own glossy style and scored lower (owner tried, 35).
- Thumbnails: dark, 1-2 huge outlined words, one glowing focus; titles tease the best true moment, never summarise (v11, owner). Custom thumbnails need a phone-verified channel (v1). Confirm `containsSyntheticMedia` with `videos.update` after upload (v1).
- Stutter right after upload can be YouTube's HD processing; recheck later (gravity-to-sun).
- Metadata: unique title, chapters, sources, honest AI note. Description and tags follow vidIQ (2026-12-13). Hashtags: use them if and when they help (owner, 2026-12-24; the old no-hashtag rule is revoked).

- (v011) Low-res act previews can pass check_motion while the full-res render fails: run check_motion on the full-res final early, not only on previews.
- (v011) Held beats: a slow drifting light pool (screen blend) fixes "frozen" holds on dark scenes; on pale/cream scenes use a soft shade (multiply) instead — a light pool is invisible there.
- (v011) To patch a few seconds of a long render: render only those frames (`--frames=a-b`) and overlay them with ffmpeg `overlay=enable='between(t,a,b)'` instead of re-rendering 40 min.
- (v011) Render picture (`--muted`) and audio (`--codec=wav`) separately, then mux + loudnorm + alimiter (limit 0.82) — sound changes don't need a picture re-render, and true peak stays under -1 dBTP.
- (v011) ElevenLabs actual costs were far under the quote: 10 SFX + 120 s music ≈ 160 credits (quote said ~2,700). Music is cheap; keep quoting, but expect less.
- Packaging: the Pi and AI thumbnails repeated their titles ("Your number is in here", "IT LIED.") and scored 36-39 on vidIQ; thumbnail words must add to the title. Long-form gets almost no browse traffic yet, so packaging is the lever (2026-12-12).
- Channel data (2026-12-12, 30 videos): about 75% of views come from Shorts; long videos get almost no browse/suggested traffic, and search is the main way strangers find them (Pi: 9 of 17 views). Pi kept 41% average view, so its problem was reach, not the video.
- Impressions and CTR are NOT in the API (vidIQ can't read them): ask the owner to read Studio → video → Analytics → Reach. CTR under ~3% means the packaging is the problem.
- vidIQ costs: keyword research, titles, scores, chapters 5 credits each; generated or refined thumbnail 22. A full packaging pass is ~100-130 credits.
- vidIQ thumbnails (2026-12-12): seeding with a real frame + a clear concept beat our hand-made ones (Pi 39 -> 74 "FOUND IT.", AI 36 -> 90 doors "WHAT'S NEXT?"). Busy or 3D-heavy concepts scored low (42-51). YouTube rate-limits thumbnails.set after several changes in a day (429): space out swaps.
- Audience (to 2026-12-12): India ~79% of views (mostly Shorts, ~21 s avg), US ~11% but watches 2x longer. Exact hours are only in Studio → Analytics → Audience → "When your viewers are on YouTube" (not in the API).
- (v012) Owner: show icons and simplified logo marks wherever a scene names something with a known symbol (likes on posts, X/Grok/Tesla marks); text boxes are the fallback. Run the director's "icon test".
- (v012) Owner: music is one unbroken bed. No dips or mutes at designed silences; several cues only with ~4 s equal-power crossfades, levels matched by measured LUFS.
- (v012) An always-on DriftLight (two faint pools half a cycle apart, screen blend) passes check_motion for a whole graphic explainer; one pool leaves ~3 s gaps while it is off screen.
- (v012) Remotion's mix lands near -24 LUFS; finish with a two-pass loudnorm (I=-14, TP=-2, linear; TP=-1.5 can land at -0.9 after AAC) and `-c:v copy` on the single full render.
- (v012) math_srt.py: the `pauses` block spans lines, so its regex needs re.S (fixed in the explainer repo).
- (v012) common.tsx `Coin spin` is an x-scale (-1..1), not an angle: pass Math.cos(t * k).

## Later: the 30-video audience review
When the channel reaches 25-30 published videos, whoever publishes the 30th flags it to the owner. Then study retention drops, the funnel (impressions → CTR → first 30 s → average view duration → end-screen → subs) and compare lane, topic, length, hook, thumbnail, pacing and builder. Output: keep / stop / try lists applied to RULES.md. Until then, log each video's 48 h and 7 d numbers here. The `retention-audit` and `yt-retention` skills help.

- Audio (owner, 2026-12-21): background music was too loud in v017 (BED_VOL 0.12). Halve it: default BED_VOL 0.06 for every video from now on; the -14 LUFS master then lifts the voice, not the music.
