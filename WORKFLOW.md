# Awkward Scale: efficient video workflow (read this first)

Goal: publish many videos without burning the weekly Claude quota. The owner asked for this after video 001 used about 55% of a 5-hour window.

## What costs tokens (biggest first)
1. **Conversation length.** The whole session is re-processed on every step. Long sessions are the #1 cost.
2. **Images:** screenshots, test frames, contact sheets.
3. **Writing large code files** from scratch.
4. **Long tool outputs** (render logs, big listings).

**Rendering itself costs nothing** (it's the laptop's CPU). Waiting on a background render costs nothing either.

## Rules
- **One fresh session per video.** Everything needed is in files: CHANNEL_GITA.md, brand/STYLE_GUIDE.md, engine/README.md, this file, and `videos/001-twice-as-high/` as the worked example. Don't continue old sessions.
- **Default model: Sonnet.** Use Opus only for a genuinely hard design or debugging problem.
- **Reuse the engine.** Copy and adapt an existing act (`engine/src/videos/v001/*.tsx`) rather than writing new systems. New reusable parts go in `engine/src/kit/` or `engine/src/three/`.
- **Check visuals sparingly:** one contact sheet per act at 0.4 scale (`remotion still --scale=0.4`, stitched with PIL), and only for new kinds of shots. No full-size frame reads unless something's broken.
- **Keep command output short:** `--log=error`, `| tail -3`, grep only what's needed.
- **Plan in text first.** Storyboard + script approved by the owner before any building, so nothing is rebuilt.
- **Batch** independent commands and edits into one step.
- **Render in the background** (`run_in_background`) and do the next task meanwhile.

## Pipeline per video (proven on 001)
1. Topic/direction from the owner → `videos/NNN-slug/` with `numbers.py` (all figures computed), `STORYBOARD.md`, `SCRIPT.md` (`**VO:**` lines). Get approval.
2. Narration: `python scripts/narrate.py videos/NNN/SCRIPT.md vNNN --final` (Creator key, George voice, per-line files + word timings). Re-do a single line with `--only L012`.
3. Sound effects: `python scripts/sfx.py name "prompt" --seconds N --final`. Music: `python scripts/music.py name "prompt" SECONDS --final`.
4. Build acts with `engine/src/videos/v001/seq.ts` (shots laid out from narration lengths) and the kits. Mixamo clips via `Actor.tsx` (`REMY_CLIPS`).
5. Render each act to `engine/out/`, then join and mix music/levels with FFmpeg (see `scripts/assemble.py`).
6. Thumbnail (a 3D frame plus PIL text), `metadata.json` (title, chapters, sources, AI note) → `python scripts/youtube_upload.py video.mp4 metadata.json --thumbnail thumb.png` (**private by default**; `--public` only when the owner explicitly says so for that video).
7. Add lessons to CHANNEL_GITA.md §9. Commit and push.

## Engine v2 checklist (use on every video)
- Platforms Remy lands on: use `<Model>` + `topOf()`; never guess a roof height.
- Always wrap a composition in `<SoundBed>` with music for its full length; run `assemble.py` (it fails on silence > 1 s below -45 dB).
- HUD: use `MetricHud` (`kit/Metrics.tsx`): list every metric relevant to the simulation with time windows; at least 3-4 visible at every moment (the engine backfills and warns). Never a HUD that only shows the jump number.
- Look: flat low-poly (`look="flat"`, `FlatBuilding`, `Tufts`, shadows on, low sun, sky + haze).
- Planets/Moon/Mars: real textures + `Terrain`; add `<FrameKick/>` in the canvas. Put planet and model credits in the video description.
- New models: `python scripts/sketchfab.py search "..."`, `get <uid> <name>`, then `pack_glb.py`; add to `models.ts`.

## Rules that never change
- India maps: official boundaries only (`engine/src/data/world_ind.json`).
- Final audio must use the Creator workspace (`--final`); the free key is for tests only.
- Every video ends with `engine/src/kit/Outro.tsx`.
- Pacing: NO silence over 2 s between narration lines (owner rule); fill windows with more script, not pauses. Exception only when a visual is deliberately showcased.

## Cheap contact sheet (proven on the 001 re-cut)
`npx remotion render src/index.ts <Comp> out/t.mp4 --scale=0.3 --every-nth-frame=60`, then `ffmpeg -i out/t.mp4 -vf "select='not(mod(n\,6))',scale=480:-1,tile=4x3" -frames:v 1 sheet.png`.

## Engine v3 checklist (supersedes v2 where they differ)
- **One art style:** props, vehicles, trees, rocks, landmarks come from `three/Flat.tsx` via `<Model>`. Never import a photo-textured or GLB-detailed model. Only the Actor differs (plain Mixamo mannequin).
- **Impacts:** every landing gets `<Impact energyJ=...>` (and `<MachCone>` for sonic booms). Impact = visible effect + world shake.
- **Shake the world, not the character:** `<WorldShake>` around the environment, `<Actor>` outside it. No camera-position or CSS shake on shots where the actor is in frame.
- Landmarks are coded, so there is no model-scale guessing: `topOf()`/natural height = landing surface.
- **Physics:** don't hand-code landings. Declare mass + speed in a `SceneDef` (`engine/src/physics/`), use `usePhysics` + `<PhysicsImpacts>`; README has the recipe.
- **HUD safe area:** nothing in the bottom 150 px (YouTube player bar). Extra tags/charts at or below y = 560, never over the two top columns.

## ACT-BY-ACT APPROVAL FLOW (binding from video 03; owner decision 2026-11-29)
The old "render the whole video, owner watches it, fix, re-render" loop wasted days. New flow:
1. **Shot list per act, in text, BEFORE any building** (put it in STORYBOARD.md). Every beat states: where Fred is (which world zone), Fred's action (moves/looks/flies), the camera path (pan, drift, zoom, fly-through), what else moves, how we ARRIVE at the next place (a visible flight or a >=0.7 s dip-to-black, never a hard cut between unrelated places), and which VO line it carries. If the script says "Fred flies to the coast", the shot list must show the coast and the flight. Owner approves in text.
2. **Build one act**, then render a LOW-RES PREVIEW only (`--scale=0.4`, the same code path as the final; it costs minutes of CPU, almost no tokens) with that act's narration, captions and SFX mixed in. Run the automated checks (below) BEFORE showing it. Owner watches the preview and says yes/no. Do not start the next act until the owner approves.
3. After ALL acts are approved: full-resolution render, dark-frame fix, join (re-encode only if every part uses the same settings; verify motion on the FINAL file), loudness normalise, upload Private.
Automated checks every preview must pass: (a) frame-to-frame motion series is smooth: no repeating spikes, no runs of identical frames, (b) no dark/half-drawn frames (brightness < 0.72 x median of +-6 neighbours, ignoring planned fades), (c) camera render at `--concurrency=1` and `4` gives identical frames (use `three/AimedCamera`, never `onUpdate` lookAt), (d) no narration line crosses an act boundary unless `ActVoice` resumes it, no gap between VO lines > 2 s, (e) captions are the verbatim spoken words, (f) SFX under narration (`SoundBed sfxGain`), (g) HUD safe zones.
The model cannot play video: it analyses clips frame by frame (change between frames, brightness, tiled contact sheets). The owner's playback is the real test, so the preview approval step is mandatory.

## WORLD ZONE MAP (plan, owner idea 2026-11-29)
Instead of one world per video, keep ONE big shared map made of reusable ZONES built from `three/Flat.tsx` primitives: neighbourhood, downtown, coast + dock, open ocean, mountains (snow), desert, rainforest, farmland, orbit/space. Each video picks the zones it needs, places them on the map (positions chosen per video), and Fred flies/walks between them on a camera path (so "Fred flies from the neighbourhood to the coast" is a real flight over real ground). Rules: only mount zones near the camera (distance culling; the streaming-scenery cost trap from video 02), ground blends between zones (no tabletop edges, curved far ground), each zone has its own physics hooks (collapse, debris), zones stay reusable but every video's concept and scenes stay custom (no templates). Build zones incrementally: add only what the current video needs, then keep them in `engine/src/worlds/` (or `three/zones/`) for later videos.
