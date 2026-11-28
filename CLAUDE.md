# Awkward Scale: project rules

This project produces videos for the YouTube channel **Awkward Scale** (@awkwardscale): AI-produced animated "what if" simulations and weird-world infographics.

**Start with [WORKFLOW.md](WORKFLOW.md)** (cost-efficient process: fresh session per video, Sonnet by default, reuse the engine).

**Before any work on a video, read these and follow them:**
1. [CHANNEL_GITA.md](CHANNEL_GITA.md): mission, content lanes, recipes, originality rules, monetization guardrails, quality checklist. **These are binding rules.**
2. [STYLE_REFERENCE.md](STYLE_REFERENCE.md): studies of the reference videos (inspiration only; never copy them).
3. [SETUP.md](SETUP.md): which APIs exist and how they're configured.
4. [brand/STYLE_GUIDE.md](brand/STYLE_GUIDE.md): palette, texture, typography and motion rules (textured 2D first, 3D only when needed).

**Naming:** videos are `awkward-scale-01`, `awkward-scale-02`, ... The re-cut of the first is `awkward-scale-01-v2`. New work goes in `videos/awkward-scale-NN-<slug>/` (old folder `videos/001-twice-as-high/` = 01 and 01-v2).

**Look (binding, every video):** first-person POV, flat low-poly, built with `engine/src/pov/PovScene` and `three/Flat.tsx` primitives. No textures, no photo-detail models, no character or mannequin, no empty worlds (props everywhere), grass only on grass. HUD: metric columns top-left/top-right, tags under them, caption above the bottom 150 px, bottom 150 px empty. Effects (impacts, shake, streaks, booms) come from the physics layer, never hand-keyed. Details: `engine/README.md` (v3 sections).

Hard rules:
- Never make templated or mass-produced videos. Every video has its own concept (Gita, section 5).
- The AI narrator never claims to be a human expert. Geopolitics stays neutral and sourced.
- Keys live in `.env` and OAuth files in `secrets/`. Never print, log or commit them; `scripts/env.py` masks them.
- Upload as Private or Scheduled by default. Public only when the owner explicitly says so for that video.
- After each video, add what was learned to CHANNEL_GITA.md, section 9.
