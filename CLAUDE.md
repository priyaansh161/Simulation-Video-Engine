# Awkward Scale: project rules

This project produces videos for the YouTube channel **Awkward Scale** (@awkwardscale): AI-produced animated "what if" simulations and weird-world infographics.

**Start with [WORKFLOW.md](WORKFLOW.md)** (cost-efficient process: fresh session per video, Opus 5.5 by default, reuse the engine).

**Before any work on a video, read these and follow them:**
1. [DIRECTION_GITA.md](DIRECTION_GITA.md): **binding filmmaking, sunlit world look, camera cuts vs. progression continuity, NPC choreography, minimal HUD/diegetic info, multiple hooks, pacing & music rules (Engine v5.4).**
2. [CHANNEL_GITA.md](CHANNEL_GITA.md): mission, content lanes, originality rules, monetization guardrails, quality checklist. **These are binding rules.**
3. [STYLE_REFERENCE.md](STYLE_REFERENCE.md): studies of the reference videos (inspiration only; never copy them).
4. [SETUP.md](SETUP.md): which APIs exist and how they're configured.
5. [brand/STYLE_GUIDE.md](brand/STYLE_GUIDE.md): palette, sunlit material tiers, typography and motion rules.

**Two engines:** 3D "what if" simulations use `engine/`. Black-screen explainer videos (Pi style) use the separate project `explainer-engine/` (see its README). Move reusable explainer upgrades into `explainer-engine/src/math/`; `engine/src/math/` is frozen.

**Naming:** videos are `awkward-scale-01`, `awkward-scale-02`, ... The re-cut of the first is `awkward-scale-01-v2`. New work goes in `videos/awkward-scale-NN-<slug>/` (old folder `videos/001-twice-as-high/` = 01 and 01-v2).

**Look (binding, every video — Engine v5.4):** **Vibrant, poppy sunlit cinematic low-poly** experienced through Fred (human avatar in 1st-person POV or 3rd-person, not a cartoon mascot). Built with Engine v5.4 (`worlds/CinematicCity.tsx`, `three/WorldMood.tsx`, `three/CinematicVFX.tsx`, `three/NpcDirector.tsx`, `three/DiegeticScreen.tsx`, `kit/Director.tsx`, `kit/MinimalHud.tsx`, `three/Flat.tsx` `surfaceMat`, `three/ArticulatedFred.tsx`, `worlds/PlanetPullOut.tsx`, `destructible/`). **Keep poppy bright sunlit colors, blue skies, and bold reds/blues/greens — NEVER dim or dull daylight!** Upgrade low-poly richness via `surfaceMat` roughness/specular tiers (`paint`, `glass`, `asphalt`, `metal`, `litWindow`), close sunlit exponential haze (`fogExp2`), local dynamic lights (`EmergencyStrobeLight`, fire glow), `<PostFX grade ... />`, and smooth volumetric shader VFX (`CinematicVFX`) over crisp blocky architecture. **Low-poly is NOT low-effort** (owner, 2026-12-03): rich 2026-level detail everywhere, reactive NPCs & civic machinery that stay IN the scene during events, and a 360° horizon that never ends. When showing Fred (or other characters), render a **full connected Minecraft-style blocky body (never disembodied floating hands & feet)**. HUD: right-size it to the simulation — clean 1–2 line `MinimalHud` + in-world `DiegeticScreen` props (pagers, meters, phones, live billboards) by default, and a 3–4 metric `MetricHud` whenever the simulation has several climbing numbers worth watching (3–4 metrics are welcome, just not mandatory); **NO burned-in subtitles** (export `.srt` for YouTube CC), zero `"Act N"` labels on screen, bottom `150 px` empty. Effects come from physics, except stylized/anime set pieces marked in the shot list (Gita 3a). Cameras: use `three/AimedCamera.tsx` + `kit/Director.tsx`, never aim a camera from `onUpdate`. Details: `engine/README.md` and `DIRECTION_GITA.md`.

**Two agents (Gita 8a):** Claude Code and Antigravity share this repo from separate folders. One agent per task; the other looks only after it's done. Handoff through git only: `git pull` first, commit + push to `main` when done, commit BEFORE publishing. Never read or edit the other agent's folder (Claude, as lead, only when the owner asks, and only via git). Take the next free video number from the Gita 8a table (next: 10) and use it for asset ids.

**Prime directive (owner, 2026-12-09): keep the viewer engaged for the full 8–9 minutes.** Every rule in the Gitas is a default that serves that goal, not a hard law. Where two defaults conflict, choose the one that holds attention better for that beat and note why in the storyboard. Balanced defaults are in `DIRECTION_GITA.md` §0 (music, pauses, Fred view, HUD, hooks).

Hard rules:
- **Tagline & Outro:** Official channel tagline: *"Simulations where reality gets pushed until it gets awkward."* Always include an **"Up Next" teaser** on the Outro card (keep closing tone matched to the episode's mood).
- **Active visual pacing & music (DIRECTION_GITA §0, §6):** NEVER leave an idle/dead screen with no camera motion or action. Default narration pause on a big beat is **3–5 s**; stretch to **6–12 s** when active visuals, camera motion, NPCs, and rich diegetic SFX clearly hold the viewer. Music is a quiet steady bed under narration, and may turn dynamic (drones, swells, quiet drops) in narration-free stretches, whichever engages more; it never fights the voice. Target crisp ~70–90 wpm narration without textbook lecturing.
- **Rich, vivid SFX ducked cleanly under narration:** Always include punchy diegetic sound effects for footsteps, pagers, sirens, shutters, near-misses, impacts, and blasts — ducked cleanly under narration and shining during visual stretches.
- **NO burned-in subtitles:** Do not bake hardcoded captions into the video; keep the viewport clean and provide toggleable `.srt` captions for YouTube CC.
- **Continuity vs. Cinematic Cuts (DIRECTION_GITA §2):** Study real phenomenon reference first. **Never** hard-cut to the *same* scene with an abrupt lighting/environment/progression jump — progression must flow continuously (verify Act seams with a 4×2 seam grid). **YES** to deliberate cinematic cuts between *different camera angles or locations* (POV, tight inserts, 3rd-person reverse, lateral dollies, top-down diagrams, micro-cutaways) sharing the exact same continuous world state! Never use a flat grey square floor or teleport surface phenomena off-planet.
- **Multiple Hook Archetypes (DIRECTION_GITA §5):** Rotate between 6 s eerie cold open, in-media-res micro-detail, climax flash-forward + rewind, and 3-step visual rule demo — don't repeat one formula every episode.
- **Strict HUD-to-visual & narration sync:** Hold each milestone plateau while the narrator quotes it, and re-audit HUD & diegetic gauge sync against visuals and narration after timing edits.
- **India flavor & official map boundaries:** The owner is from India — include natural Indian streets, cities, and benchmarks alongside global ones, and **always** use official Indian map boundaries (`engine/src/data/world_ind.json` / `procEarthTexture()` / `earthTexture()`), never international/disputed cuts.
- **Human narration (Gita 3b):** write pauses into the script, tag every line with a mood, speed 1.0, listen to a 2–3 line sample before narrating the full video. Favor immersive 2nd-person `"you"` through Fred's perspective.
- **Motion, audio & direction checks before upload:** `python scripts/check_motion.py <final.mp4>`, `python scripts/check_audio.py <final.mp4>`, and `python scripts/check_direction.py <SCRIPT.md> <final.mp4>`.
- Never make templated or mass-produced videos. Every video has its own concept (Gita, section 5).
- The AI narrator never claims to be a human expert. Geopolitics stays neutral and sourced.
- Keys live in `.env` and OAuth files in `secrets/`. Never print, log or commit them; `scripts/env.py` masks them.
- Upload as Private or Scheduled by default. Public only when the owner explicitly says so for that video.
- After each video, add what was learned to CHANNEL_GITA.md, section 9.
