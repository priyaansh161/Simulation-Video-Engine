# Awkward Scale: efficient video workflow (read this first)

Goal: publish many videos without burning the weekly Claude quota. The owner asked for this after video 001 used about 55% of a 5-hour window.

## What costs tokens (biggest first)
1. **Conversation length.** The whole session is re-processed on every step. Long sessions are the #1 cost.
2. **Images:** screenshots, test frames, contact sheets.
3. **Writing large code files** from scratch.
4. **Long tool outputs** (render logs, big listings).

**Rendering itself costs nothing** (it's the laptop's CPU). Waiting on a background render costs nothing either.

## Rules
- **One fresh session per video.** Everything needed is in files: DIRECTION_GITA.md, CHANNEL_GITA.md, brand/STYLE_GUIDE.md, engine/README.md, this file, and `videos/001-twice-as-high/` as the worked example. Don't continue old sessions.
- **Default model: Opus 5.5** (`claude-opus-5-5`) for Awkward Scale work (owner decision 2026-12-07): sessions here are mostly engine changes or video creation, which need the best model. Sonnet is optional for small routine chores only. The other cost rules below still apply.
- **Explainer videos** (Pi style) are built in `explainer-engine/`, not `engine/`. See `explainer-engine/README.md`.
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
- HUD (Engine v5.4 / DIRECTION_GITA §4): size it to the simulation. Default to clean 1–2 line `MinimalHud` (`kit/MinimalHud.tsx`) + diegetic in-world screens (`three/DiegeticScreen.tsx`: pagers, analog gauges, phones, live plaza billboards). Use a 3–4 metric `MetricHud` whenever the simulation has several climbing numbers; it helps engagement and is welcome, just not mandatory.
- Look: flat low-poly (`look="flat"`, `FlatBuilding`, `Tufts`, shadows on, low sun, sky + haze).
- Planets/Moon/Mars: real textures + `Terrain`; add `<FrameKick/>` in the canvas. Put planet and model credits in the video description.
- New models: `python scripts/sketchfab.py search "..."`, `get <uid> <name>`, then `pack_glb.py`; add to `models.ts`.

## Rules that never change
- India maps: official boundaries only (`engine/src/data/world_ind.json`).
- Final audio must use the Creator workspace (`--final`); the free key is for tests only.
- Every video ends with `engine/src/kit/Outro.tsx`.
- Pacing (DIRECTION_GITA §0, §6): the goal is engagement for the whole 8–9 min. Never allow a dead/idle screen where nothing moves; default big-beat pause is 3–5 s, and 6–12 s narration-free stretches are fine when active visuals, camera motion, NPCs, and rich diegetic SFX hold attention. Quiet steady music bed under narration; dynamic builds/drops in narration-free stretches.

## Cheap contact sheet (proven on the 001 re-cut)
`npx remotion render src/index.ts <Comp> out/t.mp4 --scale=0.3 --every-nth-frame=60`, then `ffmpeg -i out/t.mp4 -vf "select='not(mod(n\,6))',scale=480:-1,tile=4x3" -frames:v 1 sheet.png`.

## Engine v3 checklist (supersedes v2 where they differ)
- **One art style:** props, vehicles, trees, rocks, landmarks come from `three/Flat.tsx` via `<Model>`. Never import a photo-textured or GLB-detailed model. Only the Actor differs (plain Mixamo mannequin).
- **Impacts:** every landing gets `<Impact energyJ=...>` (and `<MachCone>` for sonic booms). Impact = visible effect + world shake.
- **Shake the world, not the character:** `<WorldShake>` around the environment, `<Actor>` outside it. No camera-position or CSS shake on shots where the actor is in frame.
- Landmarks are coded, so there is no model-scale guessing: `topOf()`/natural height = landing surface.
- **Physics:** don't hand-code landings. Declare mass + speed in a `SceneDef` (`engine/src/physics/`), use `usePhysics` + `<PhysicsImpacts>`; README has the recipe.
- **HUD safe area:** nothing in the bottom 150 px (YouTube player bar). Extra tags/charts at or below y = 560, never over the two top columns.
