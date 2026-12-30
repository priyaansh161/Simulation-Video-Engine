# Brief for a fresh session: re-cut video 001 with engine v2

Paste this as the first message of a NEW chat (Sonnet) opened in this project folder, or just say: "Read videos/01-Jump-25-The-Moment-Earth-Lets-You-Go/RECUT_BRIEF.md and do it."

**Task:** Re-cut video 001 "What If Every Jump Took You Twice as High?" with engine v2. Do NOT upload anything. Stop at a reviewed, silence-checked final MP4 and a short report, then ask the owner before any upload (private only; new video or replace https://youtu.be/d9LUIG6sFhY).

**Read first, in order:** WORKFLOW.md, CLAUDE.md, engine/README.md (sections "Engine v2 additions" and "Flat look + metrics"), brand/STYLE_GUIDE.md ("Channel look"), videos/01-Jump-25-The-Moment-Earth-Lets-You-Go/FEEDBACK.md and BENCHMARK.md, engine/src/videos/V2Proof.tsx (worked example of every v2 part), and engine/src/videos/v001/ (Act1, Act2, ActSpace, timeline, seq).

**Keep:** the same script, narration (engine/public/voice/v001/*, already recorded with the Creator key; don't re-record unless a line changes) and story beats.

**Replace with v2:**
1. **Look: flat low-poly.** `look="flat"` on every Model and Actor (Remy becomes a faceless mannequin). Buildings via FlatBuilding / FlatHouse / FlatSkyline, plus Tufts, shadows on, low sun, sky and haze. No floating platforms over a void: every earthbound shot has ground, roads, trees, houses, skyline. Landing platforms are real objects (car, bus and building roofs via topOf(); FlatBuilding roof top = y + h + 0.5) so feet land exactly on them. Landmarks (Qutub Minar, Eiffel, Burj Khalifa): recognisable but flat; prefer real CC-BY models (`python scripts/sketchfab.py search/get`, then `scripts/pack_glb.py`, restyle flat, credit in CREDITS.md and the description) over hand-built boxes. India always with official boundaries (engine/src/data/world_ind.json).
2. **HUD:** `MetricHud` (engine/src/kit/Metrics.tsx) with every metric relevant to this simulation (jump #, jump height with a comparison line, altitude / distance from Earth, speed, impact energy, time in air, local gravity, next milestone...). At least 3-4 visible at every moment. Keep the boxed look and font from video 001. Never a HUD that only shows the jump number.
3. **Audio:** SoundBed (engine/src/kit/SoundBed.tsx): continuous music crossfading per act (reuse engine/public/music/v001_*.mp3), wind driven by altitude and speed, take-off whooshes, booms, energy-scaled impacts, space ambience. `scripts/assemble.py` must pass its silence check (nothing below -45 dB for more than 1 s).
4. **Space:** real textures (engine/public/planets, planetTextures.ts), Terrain for Moon/Mars, `<FrameKick/>` in every ThreeCanvas that uses them.

**Efficiency (owner hit quota limits):** follow WORKFLOW.md. One 0.4-scale contact sheet per act, no full-size frame reads. Render acts in the background at low resolution while testing; full resolution only for the final. Keep command output short. Use the Creator ElevenLabs key (`--final`) for anything in the video. Never print or commit .env or secrets/.

**Done =** final MP4 in engine/out/ (all acts joined, Outro included), silence check passed, contact sheets sent to the owner, engine/README.md / WORKFLOW.md / CHANNEL_GITA.md section 9 updated with lessons, committed and pushed.
