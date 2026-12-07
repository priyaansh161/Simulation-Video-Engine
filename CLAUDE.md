# Awkward Scale: project rules

This project produces videos for the YouTube channel **Awkward Scale** (@awkwardscale): AI-produced animated "what if" simulations and weird-world infographics.

**Start with [WORKFLOW.md](WORKFLOW.md)** (cost-efficient process: fresh session per video, Opus 5.5 by default, reuse the engine).

**Before any work on a video, read these and follow them:**
1. [CHANNEL_GITA.md](CHANNEL_GITA.md): mission, content lanes, recipes, originality rules, monetization guardrails, quality checklist. **These are binding rules.**
2. [STYLE_REFERENCE.md](STYLE_REFERENCE.md): studies of the reference videos (inspiration only; never copy them).
3. [SETUP.md](SETUP.md): which APIs exist and how they're configured.
4. [brand/STYLE_GUIDE.md](brand/STYLE_GUIDE.md): palette, texture, typography and motion rules (textured 2D first, 3D only when needed).

**Naming:** videos are `awkward-scale-01`, `awkward-scale-02`, ... The re-cut of the first is `awkward-scale-01-v2`. New work goes in `videos/awkward-scale-NN-<slug>/` (old folder `videos/001-twice-as-high/` = 01 and 01-v2).

**Look (binding, every video):** **Fred's first-person POV**, flat low-poly, built with Engine v4.5 (`destructible/`, `worlds/`, `three/NearMiss.tsx`, `three/BlockyFred.tsx`, `three/BlackHoleFX.tsx`, `three/VoxelFX.tsx`, `three/CrustAndSkyFX.tsx`, `three/CosmicDestructionFX.tsx`, `kit/FlatCity.tsx`) and `pov/PovScene` / `three/Flat.tsx` primitives. No photo textures, no photo-detail models, no Mixamo mannequin, no empty worlds (props everywhere), grass only on grass. **Low-poly is NOT low-effort** (owner, 2026-12-03): blocky shapes, but rich 2026-level detail everywhere (watches, labels, shop name boards, wood/brick pixel textures, vehicle windows/route boards, steam, particles, skies), and the world never ends (no visible ground edge or empty horizon). See `brand/STYLE_GUIDE.md`. When showing Fred in POV (or additional characters — Episode 04+ uses 2+ characters), render a **full connected Minecraft-style blocky body (chest/torso visibly connecting arms and legs/boots — never disembodied floating hands & feet!)** with natural character actions (e.g., defensive guard = vertical forearms pulled across face/chest, NOT hands pointed straight forward). HUD: metric columns top-left/top-right, tags under them (`y >= 560`), **NO burned-in subtitles** (export `.srt` for YouTube CC instead), zero `"Act N"` labels on screen, bottom `150 px` empty. Effects (impacts, shake, streaks, booms) come from the physics layer, never hand-keyed — **except** beats the shot list marks as over-the-top/anime action (fights, crossovers, hero set pieces), where stylized choreographed effects are allowed (Gita 3a). Cameras: use `three/AimedCamera.tsx`, never aim a camera from `onUpdate`. Details: `engine/README.md`.

**Two agents (Gita 8a):** Claude Code and Antigravity share this repo from separate folders. One agent per task; the other looks only after it's done. Handoff through git only: `git pull` first, commit + push to `main` when done, commit BEFORE publishing. Never read or edit the other agent's folder (Claude, as lead, only when the owner asks, and only via git). Take the next free video number from the Gita 8a table (next: 06) and use it for asset ids.

Hard rules:
- **Tagline & Outro:** Official channel tagline: *"Simulations where reality gets pushed until it gets awkward."* Always include an **"Up Next" teaser** on the Outro card.
- **Balanced pacing with intentional visual breathing room (anti-fatigue):** Trim awkward dead air between normal sentences (`scripts/tighten_voice.py`), **but intentionally leave 3–5 s narration pauses on major visual set pieces** so viewers can absorb the visual transformation + rich SFX without information fatigue. Keep viewers occupied via narration OR active visual+audio spectacle.
- **Rich, vivid SFX ducked cleanly under narration:** Always include punchy sound effects for near-misses, impacts, machine cues, and blasts — never strip SFX out; duck them cleanly beneath voice so narration is never overpowered (and let SFX shine during 3–5 s visual pauses).
- **NO burned-in subtitles:** Do not bake hardcoded captions into the video; keep the viewport clean and provide toggleable `.srt` captions for YouTube CC.
- **Visualization study first + continuous POV transitions (no hard cuts):** Study reference footage of the real phenomenon before animating. Match exact camera pos/look, sky, lighting, and object state across render seams (verify with a 4×2 seam grid). Never use a flat grey square floor (use curved planetary terrain) and never teleport surface phenomena off-planet.
- **Strict HUD-to-visual & narration sync:** Hold each milestone plateau while the narrator quotes it, and ALWAYS re-audit HUD sync against BOTH visuals and narration after any animation timing edits.
- **India flavor & official map boundaries:** The owner is from India — include natural Indian streets, cities, and benchmarks alongside global ones, and **always** use official Indian map boundaries (`engine/src/data/world_ind.json` / `procEarthTexture()` / `earthTexture()`), never international/disputed cuts.
- **Human narration (Gita 3b):** write the pauses into the script (commas, full stops, `...` for held beats), tag every line with a mood (`**VO (excited):**`, `(sad)`, `(awe)`, `(urgent)`...), speed 1.0, and listen to a 2–3 line sample before narrating the whole video. Energy rises when things get intense, drops low and slow when sad or huge. `tighten_voice.py` only caps over-long pauses.
- **Motion check before upload:** `python scripts/check_motion.py <final.mp4>` must pass on the final file (no frozen stretches, no dark blink frames).
- Never make templated or mass-produced videos. Every video has its own concept (Gita, section 5).
- The AI narrator never claims to be a human expert. Geopolitics stays neutral and sourced.
- Keys live in `.env` and OAuth files in `secrets/`. Never print, log or commit them; `scripts/env.py` masks them.
- Upload as Private or Scheduled by default. Public only when the owner explicitly says so for that video.
- After each video, add what was learned to CHANNEL_GITA.md, section 9.
