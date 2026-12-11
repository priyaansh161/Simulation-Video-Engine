# Awkward Scale: efficient workflow

Goal: great videos without burning the weekly Claude quota. Rules live in RULES.md; how to direct lives in the director skill. This file is only about cost and commands. (Older version with the Engine v2/v3 checklists: `archive/WORKFLOW_2026-12-11.md`.)

## What costs tokens (biggest first)
1. **Conversation length.** The whole session is re-processed on every step.
2. **Images:** screenshots, frames, contact sheets.
3. **Writing large files** from scratch.
4. **Long tool outputs** (render logs, big listings).
Rendering and waiting on a background render cost nothing.

## Cost rules
- **One fresh session per video**, Opus 5.5 by default (owner, 2026-12-07). Everything needed is in files.
- **Read only what the step needs:** RULES.md + the director skill at the start; LESSONS.md, READMEs and companion skills only for the topic at hand.
- **Plan in text first:** premise, beats, script, shot list approved before building, so nothing is rebuilt.
- **Reuse the engine:** copy and adapt an existing act rather than writing new systems.
- **Check visuals with contact sheets** at low scale (one per act, plus full-res stills of key moments for the director's review). No full-size frame reads unless something is broken.
- **Short output:** `--log=error`, `| tail -3`, grep only what's needed. Batch independent commands. Render in the background.

## Pipeline per video
1. Owner gives topic → `videos/awkward-scale-NN-slug/` with `numbers.py` or `FACTS.md`, then PREMISE → BEATS → SCRIPT (`**VO (mood):**` lines) → STORYBOARD. Owner approves.
2. Narration: `python scripts/narrate.py videos/<folder>/SCRIPT.md vNNN --final` (current voice Brandon; quote credits first). One line: `--only L012`. Sample 2-3 lines before the full run.
3. SFX: `python scripts/sfx.py name "prompt" --seconds N --final`. Music: `python scripts/music.py name "prompt" SECONDS --final`.
4. Build act by act (3D: `engine/src/videos/vNNN/`; explainer: `../Awkward Scale Explainer Engine/src/videos/vNNN/`, after `python scripts/pull_audio.py vNNN` there), low-res preview + contact sheet + director's review → owner approves each act.
5. Render each act, join and mix (`scripts/assemble.py`), run the three checks on the final file.
6. Thumbnail, `metadata.json` (title, chapters, sources, credits, AI note) → `python scripts/youtube_upload.py video.mp4 metadata.json --thumbnail thumb.png` (Private by default). Add the `.srt` by hand in Studio.
7. Add lessons to LESSONS.md, commit and push.

## Cheap contact sheet
`npx remotion render src/index.ts <Comp> out/t.mp4 --scale=0.3 --every-nth-frame=45`, then `ffmpeg -i out/t.mp4 -vf "scale=480:-1,tile=4x3" -frames:v 1 sheet.png` (one tile per 1.5 s at 30 fps).
