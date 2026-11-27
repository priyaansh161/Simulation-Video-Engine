# Awkward Scale: project rules

This project produces videos for the YouTube channel **Awkward Scale** (@awkwardscale): AI-produced animated "what if" simulations and weird-world infographics.

**Start with [WORKFLOW.md](WORKFLOW.md)** (cost-efficient process: fresh session per video, Sonnet by default, reuse the engine).

**Before any work on a video, read these and follow them:**
1. [CHANNEL_GITA.md](CHANNEL_GITA.md): mission, content lanes, recipes, originality rules, monetization guardrails, quality checklist. **These are binding rules.**
2. [STYLE_REFERENCE.md](STYLE_REFERENCE.md): studies of the reference videos (inspiration only; never copy them).
3. [SETUP.md](SETUP.md): which APIs exist and how they're configured.
4. [brand/STYLE_GUIDE.md](brand/STYLE_GUIDE.md): palette, texture, typography and motion rules (textured 2D first, 3D only when needed).

Hard rules:
- Never make templated or mass-produced videos. Every video has its own concept (Gita, section 5).
- The AI narrator never claims to be a human expert. Geopolitics stays neutral and sourced.
- Keys live in `.env` and OAuth files in `secrets/`. Never print, log or commit them; `scripts/env.py` masks them.
- Upload as Private or Scheduled by default. Public only when the owner explicitly says so for that video.
- After each video, add what was learned to CHANNEL_GITA.md, section 9.
