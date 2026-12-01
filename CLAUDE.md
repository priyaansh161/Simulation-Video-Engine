# Awkward Scale: project rules

This project produces videos for the YouTube channel **Awkward Scale** (@awkwardscale): AI-produced animated "what if" simulations and weird-world infographics.

**Start with [WORKFLOW.md](WORKFLOW.md)** (cost-efficient process: fresh session per video, Sonnet by default, reuse the engine).

**Before any work on a video, read these and follow them:**
1. [CHANNEL_GITA.md](CHANNEL_GITA.md): mission, content lanes, recipes, originality rules, monetization guardrails, quality checklist. **These are binding rules.**
2. [STYLE_REFERENCE.md](STYLE_REFERENCE.md): studies of the reference videos (inspiration only; never copy them).
3. [SETUP.md](SETUP.md): which APIs exist and how they're configured.
4. [brand/STYLE_GUIDE.md](brand/STYLE_GUIDE.md): palette, texture, typography and motion rules (textured 2D first, 3D only when needed).

**Naming:** videos are `awkward-scale-01`, `awkward-scale-02`, ... The re-cut of the first is `awkward-scale-01-v2`. New work goes in `videos/awkward-scale-NN-<slug>/` (old folder `videos/001-twice-as-high/` = 01 and 01-v2).

**Look (binding, every video):** **Fred's first-person POV**, flat low-poly, built with Engine v4 (`destructible/`, `worlds/`, `three/NearMiss.tsx`, `three/TornadoFX.tsx`, `kit/FlatCity.tsx`) and `pov/PovScene` / `three/Flat.tsx` primitives. No textures, no photo-detail models, no Mixamo mannequin, no empty worlds (props everywhere), grass only on grass. When showing Fred in POV (look-downs, reactions, body-affecting simulations), use a **simple Minecraft-style blocky flat low-poly Fred** (feet, hands, chest/torso matching the flat art style). HUD: metric columns top-left/top-right, tags under them (`y >= 560`), caption above the bottom `150 px`, bottom `150 px` empty. Effects (impacts, shake, streaks, booms) come from the physics layer, never hand-keyed. Details: `engine/README.md`.

Hard rules:
- **Tight pacing (zero dead air):** Never leave 2–4 s silent pauses between sentences or shots. `scripts/narrate.py` and `scripts/voice.py` automatically trim leading/trailing silence and compress internal full-stop pauses > 0.28 s down to 0.22 s (keeping `.words.json` synced). Use `engine/src/lib/pacing.ts` (`lead 0.12 s`, `gap 0.18 s`, `tail 0.16 s`) and verify `deadAirGaps()` has no unintended gaps > 0.85 s. Keep visuals constantly transforming and dense with information.
- **Audio headroom under narration:** Keep peak SFX / wind / roar ~15–20% softer so dramatic effects grab attention without ever overpowering the narrator's voice.
- **Continuous POV transitions (no hard altitude cuts):** Never jump-cut from city skyline straight into troposphere/space. Fly Fred continuously upward through the cloud deck, lightning, and thinning atmosphere into orbit.
- **Strict HUD-to-narration metric sync:** Hold each milestone plateau on the HUD while the narrator quotes that figure; only ramp to the next milestone as the next line begins.
- **India flavor & official map boundaries:** The owner is from India — include natural Indian streets, cities, and benchmarks alongside global ones, and **always** use official Indian map boundaries (`engine/src/data/world_ind.json` / `procEarthTexture()` / `earthTexture()`), never international/disputed cuts.
- Never make templated or mass-produced videos. Every video has its own concept (Gita, section 5).
- The AI narrator never claims to be a human expert. Geopolitics stays neutral and sourced.
- Keys live in `.env` and OAuth files in `secrets/`. Never print, log or commit them; `scripts/env.py` masks them.
- Upload as Private or Scheduled by default. Public only when the owner explicitly says so for that video.
- After each video, add what was learned to CHANNEL_GITA.md, section 9.
