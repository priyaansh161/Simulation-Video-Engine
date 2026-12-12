# Mostly Unpacked (was Awkward Scale): project rules

This project makes videos for the YouTube channel **Mostly Unpacked** (@mostlyunpacked; renamed from Awkward Scale on 2026-12-12): AI-produced animated explainers about what is happening in the world (news, geopolitics, AI, big ideas), with a "what if" simulation only now and then. Tagline: *"The world's biggest stories, opened up."* Brand kit: [brand/rebrand/](brand/rebrand/) (logo "open box, world rising": ink #141414, cream #F5F1E8, orange #FF5A1F). Folder, repo and asset names keep "awkward-scale" (renaming them would break paths); older videos keep their old outro.

**Goal (owner, 2026-12-09):** keep the viewer watching for the full 8-9 minutes and leave them feeling something. Every default serves that goal; when two pull apart, pick what holds attention better for that beat and note why in the storyboard.

## Read before working on a video
1. [RULES.md](RULES.md): hard rules (Part A, never bend) and defaults (Part B, tools). The only rulebook. CHANNEL_GITA and DIRECTION_GITA are retired (old text in `archive/`).
2. [.claude/skills/awkward-scale-director/SKILL.md](.claude/skills/awkward-scale-director/SKILL.md): how to write, shoot and review a video (premise, beats, shots with a reason, sound plan, director's review before the owner sees an act).
3. [WORKFLOW.md](WORKFLOW.md): token-cheap process and commands.
4. Only when needed: [LESSONS.md](LESSONS.md) (gotchas by topic), `engine/README.md`, `../Awkward Scale Explainer Engine/README.md`, [brand/STYLE_GUIDE.md](brand/STYLE_GUIDE.md), [STYLE_REFERENCE.md](STYLE_REFERENCE.md), [SETUP.md](SETUP.md). Companion skills in `.claude/skills/` (cinematography, long-form-youtube, storytelling-hooks, sound-design-film, voiceover-direction, r3f-postprocessing, retention-audit, yt-retention; packaging: youtube-packaging, thumbnail-design, youtube-seo, all checked against vidIQ score tools and the metadata rules in RULES.md).

## Essentials
- **Two engines:** 3D what-if in `engine/` (Engine v5.5); explainers in the separate repo `../Awkward Scale Explainer Engine/` (own git: `priyaansh161/awkward-scale-explainer-engine`; reusable upgrades go in its `src/math/`; `engine/src/math/` here is frozen). Audio is still generated here (`scripts/narrate.py` etc.); then run `python scripts/pull_audio.py vNNN` in the explainer repo.
- **Naming:** `videos/awkward-scale-NN-<slug>/`, NN = next free number in RULES.md (asset ids use it).
- **Two agents:** Claude Code and Antigravity share this repo through git only. `git pull` first; commit + push to `main` when done and before publishing. Never open Antigravity's folder unless the owner asks.
- **Hard rules in brief** (full list in RULES.md Part A): official India map boundaries; secrets never printed or committed; upload Private/Scheduled; narrator never claims to be human or an expert; real computed numbers in sync with HUD and voice; no casualty counters; no burned-in subtitles (`.srt`); outro with tagline + "Up Next"; never templated; quote paid-generation costs first; final file passes `check_motion.py`, `check_audio.py`, `check_direction.py`.
- After each video, add new reusable lessons to LESSONS.md (one line each).
