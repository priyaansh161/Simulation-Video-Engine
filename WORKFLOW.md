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
0. **The owner fills three blanks; Claude builds around them (owner, 2026-12-13).** Direction, visualisation and taste are human; execution is AI.
   - **Blank 1, the points:** the owner gives the points the script is built on (messy is fine → `script-builder`).
   - **Blank 2, the visualisation:** BEFORE writing the script, ask the owner a few short questions on how they picture it (format from `../Mostly-Unpacked-Explainer-Engine/VISUAL_FORMATS.md`, the key images, the opening shot, the feel). Build the script and storyboard on their answer.
   - **Blank 3, the music per scene:** after the storyboard, write the music map (`brand/MUSIC.md`): each scene's mood (suspense, shock, neutral, build, resolve) with two candidate beds (house beds or the owner's starred Audio Library tracks), each as a 20-30 s sample under that scene's narration. The owner picks per scene; we crossfade with no gaps.
   Ask one blank at a time, in plain words.
1. Owner gives topic → `videos/awkward-scale-NN-slug/` with `numbers.py` or `FACTS.md`, then PREMISE → BEATS → SCRIPT (`**VO (mood):**` lines) → STORYBOARD. Owner approves. **When the owner gives messy points or concepts instead of a finished idea, run the `script-builder` skill first** (it sorts them into one spine, adds verified examples with `SOURCES.md`, adds the personal/interactive layer, then hands PREMISE/BEATS/SCRIPT to the director skill).
2. Narration: **ask the owner which voice before recording, every video (owner, 2026-12-24).** Suggest a free Voicebox voice first: open the Voicebox app, then `python scripts/voicebox_voice.py videos/<folder>/SCRIPT.md vNNN --voice <voice>` (Python 3.12; `--list` shows the voices; no credits). Never time-stretch narration; use pauses. Only if the owner asks for ElevenLabs: `python scripts/narrate.py videos/<folder>/SCRIPT.md vNNN` (defaults: voice Brandon, model **eleven_v4, one take per section**; never the old one-request-per-line v2 mode, which sounds flat: owner, 2026-12-13; quote credits first). One section: `--sections 3`. Sample 2-3 lines before the full run.
3. Sound effects and music: **ElevenLabs (owner, 2026-12-24)**, quoted as one list with the balance, then wait for a yes: `python scripts/sfx.py name "prompt" --seconds N`, `python scripts/music.py name "prompt" SECONDS` (add `--yes` after the owner agrees). The four free house beds (`brand/MUSIC.md`) stay for rough versions and when credits run short; the owner still picks the music per scene. Leave out `--final`: its key (`ELEVENLABS_API_KEY_PROD`) was refused as invalid on 2026-12-24, and the normal key is on the paid Starter plan, which covers YouTube.
4. Build act by act (3D: `engine/src/videos/vNNN/`; explainer: `../Mostly-Unpacked-Explainer-Engine/src/videos/vNNN/`, after `python scripts/pull_audio.py vNNN` there), low-res preview + contact sheet + director's review → owner approves each act.
5. Render each act, join and mix (`scripts/assemble.py`), run the three checks on the final file.
6. Packaging (title + thumbnail + description): **vidIQ leads** (owner, 2026-12-12, on the Boost plan). Our job is the brief and the rule check, not the creative call. Quote the credits first (about 100-130 a video) and check `vidiq_balance`.
   - **At PREMISE time** (before the storyboard): `vidiq_keyword_research` on the topic (research + questions modes) → pick 1 main phrase with real volume and low competition, plus 2-3 supporting ones. `vidiq_outliers` / `vidiq_title_thumbnail_wins` for what is working in the niche now. `vidiq_generate_titles` (6-10, `previousTitles` = our recent titles) → shortlist 3 with the main phrase. The video must pay off the chosen title by minute 2.
   - **Thumbnail (owner, 2026-12-21):** first build it from our own film as a `V0NN-Thumb` Remotion still (the scene from the video + bold text; v017 `src/videos/v017/Thumb.tsx`), upload it with `vidiq_upload_image` and score it with `vidiq_score_thumbnail`. v017: our own art 99, vidIQ-generated best 74. vidIQ generation is the fallback:  **Thumbnail:** `vidiq_generate_thumbnail` with the title, a short transcript/summary, and a real frame from our render as `currentThumbnail` or `referenceImages` (keeps it true to the video and on-brand). Make 3 variants; `vidiq_refine_thumbnail` for fixes; `vidiq_score_thumbnail` on each, keep the best. Save the files into the video folder. **Real people (e.g. Musk):** never a photoreal or lifelike AI face. When the face or personality is needed, use a clearly drawn doodle-style portrait (hand-drawn look, obviously an illustration, recognisable but fair: no mockery, no fake quotes, no implied endorsement). Otherwise an object/number concept (owner, 2026-12-12).
   - **Description, tags, hashtags:** go with vidIQ's description and tags (`metadata.json` → `tags`; owner, 2026-12-13). Add hashtags if and when they help, usually 2 to 4 (owner, 2026-12-24; RULES #14). Never leave `tags` empty, Shorts included. For videos already on YouTube: `scripts/youtube_hashtags.py` (preview first, then `--apply`). We add chapters from 0:00, a `Sources:` line and the AI note last (RULES #14). After upload, `vidiq_generate_video_chapters` can refine chapter names once captions exist.
   - **Rule check (ours, not negotiable):** thumbnail words at most 4 and not repeating the title, title promises only what the video shows, numbers true. Put promise, `keywords`, `thumb_text`, `thumb_variants` and `scores` in `metadata.json` → `packaging`; `python scripts/check_packaging.py metadata.json --thumbnail thumb.png` and look at the `_feed.png`. `youtube_upload.py` refuses on FAIL.
   - `python scripts/youtube_upload.py video.mp4 metadata.json --thumbnail thumb.png` (Private by default). Add the `.srt` by hand in Studio, and the other 2 variants in Studio → Test & Compare. Later title/description edits go through `vidiq_update_video` only after the owner approves the exact text.
   - Without Boost (free 150 credits): keyword research + score only; draft titles with the `youtube-packaging` skill and thumbnails with `scripts/make_thumbs.py`.
7. Add lessons to LESSONS.md, commit and push.

## Cheap contact sheet
`npx remotion render src/index.ts <Comp> out/t.mp4 --scale=0.3 --every-nth-frame=45`, then `ffmpeg -i out/t.mp4 -vf "scale=480:-1,tile=4x3" -frames:v 1 sheet.png` (one tile per 1.5 s at 30 fps).
