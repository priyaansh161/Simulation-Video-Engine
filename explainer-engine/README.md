# Awkward Scale: Explainer Engine

Remotion project for the **explainer lane**: black-screen Pi-style videos and colourful flat-2D explainers (video 11) (handwritten equations, shapes that morph, digit walls, maps, timelines). Same channel (@awkwardscale), different video style.

The 3D "what if" world engine lives in `../engine/`. The two projects are fully separate: separate `package.json`, `node_modules`, `public/` and `Root.tsx`. Neither imports from the other.

Split out from `engine/src/math/` on 2026-12-10 (owner request). The copy that is still inside `engine/src/math/` is **frozen**: all new explainer work and kit upgrades go here.

## Run it

```powershell
cd explainer-engine
npm install
npm run studio
npx remotion still src/index.ts V006-Pi out/test.jpg --frame=3000
npm run typecheck
```

## Layout

| Path | What |
|---|---|
| `src/math/` | The reusable explainer kit (see parts below). Put new reusable pieces here. |
| `src/brand/` | Channel outro card (`Outro.tsx`) and what it needs (`Background`, `Motifs`, `Text`). Same look as the world engine's outro. |
| `src/theme.ts` | Channel colours, fonts, `FPS` (30). |
| `src/data/world_ind.json` | Official India boundary. Use it for any India map (never a disputed cut). |
| `src/videos/vNNN/` | One folder per video: its parts, timeline, props and `data/`. Video-only code stays here. |
| `src/Root.tsx` | One import + one `<Composition>` per video. |
| `public/voice/vNNN/` | Narration lines (`L001.mp3` + `L001.words.json` + `manifest.json`). |
| `public/sfx/`, `public/music/`, `public/brand/` | Sounds, music beds, logo. Prefix video-specific files with `vNNN_`. |
| `scripts/math_data.py` | `python explainer-engine/scripts/math_data.py v006` → writes `src/videos/<vid>/data/voice.json` (line lengths + word timings). Re-run after any narration change. |
| `scripts/math_srt.py` | `python explainer-engine/scripts/math_srt.py v006 out.srt` → YouTube captions, timed from the same clock as the video. |

## Kit parts (`src/math/`)

- `voice.ts`: `makeVoiceTimeline(voiceJson, {gap, sectionGap, pauses})` → `at(id)`, `end(id)`, `cue("L027","nines")`.
- `MathStage`: black stage + sound context. `<MathStage sounds={{draw, pop}}>`: every `DrawPath`/`Tex` loops `draw` while writing, every `Dot` plays `pop`. Pass `silent` to opt out.
- `MathCamera` (eased pan/zoom keys), `MorphPath` + `samplePath/morphPath/regularPolygon`, `project/path3d/helix` (pseudo-3D in SVG), `DigitField`/`DigitStream` (scrolling digit walls with boxed marks), `Counter`, `Dot`, `DrawLine`/`DrawCircle`/`DrawPath`, `LineSketch`, `Title`/`SubHeadings`/`Label`/`KeyPoint`.
- `Tex`: MathJax (`mathjax-full` 3.2.2, owner-approved) TeX → glyph paths that write themselves. Use ``String.raw`\frac{1}{2}` `` (a plain `"\f"` is a form feed).
- `Flat` (colourful flat-2D layer, from video 11, 2026-12-10): `Scene` (one era/colour layer: circle-wipe in, optional CSS grade like `sepia(1)`), `Svg`, `Defs id` (paper-cut drop shadow `sh-<id>` + glow), `Grain`, `Pop` (bounce-in), `Txt`, `Draw` (self-drawing stroke, optional dashed), `Chapter` (question pill, top-left), `CaseCard` (case file + `stamp="TRUE"|"MYTH"`), `Door` (swings shut with dust + shake), `Bar`, `Sfx` (place at top level so it always schedules), `useT`, `backOut`, `fade`, `lerp`, fonts `FLAT_TITLE/BODY/SERIF/TYPE`. Use it when an explainer needs colour instead of the black stage.
- Test comps: `V006-KitTest`, `V006-MathTest`, `V011-StyleTest` (flat-2D look test, approved). Worked example: `V006-Pi` (published Pi video).

## Rules

- All channel rules still apply: `../CLAUDE.md`, `../RULES.md`, the director skill (`../.claude/skills/awkward-scale-director/`), `../brand/STYLE_GUIDE.md`. Prime directive: hold the viewer for the full video.
- Every video ends with `src/brand/Outro.tsx` plus an "Up next" line.
- No burned-in subtitles: export `.srt` with `scripts/math_srt.py`.
- Use `random()` from Remotion, never `Math.random` (frames flicker between render tabs).
- **Moving enhancements here:** when a video session improves the kit, move the reusable part into `src/math/` (or `src/brand/`), keep video-only code in `src/videos/vNNN/`, run `npm run typecheck`, render one still of `V006-Pi` to prove old videos still render, and note the new part in the kit list above.
- New npm packages: keep them light (no three.js here). Note each one in this README.

## Publishing (YouTube text)
- Description stays short and plain: a two-line summary, chapters, one sources line, the AI note. **No hashtags**, no long keyword blocks (owner, on advice from a YouTuber, 2026-12-11; RULES.md Part A #14).
- **Last line of every description (owner, 2026-12-11):** a human-led AI note. The owner comes up with the ideas, questions and story and directs and reviews every video, so say that first, then the AI tools. Template:
  > Created by the Awkward Scale creator: the idea, the questions, the story and every creative decision are mine. AI tools helped draft the script and made the voice, animation and sound under my direction, and I review every cut before it goes out.
  Adjust the tool list to what that video really used, and never claim something the owner didn't do. Why: so viewers and YouTube see a human-made channel that uses AI tools, not a fully automated one (monetisation risk).
- Worked example: `videos/awkward-scale-11-ai-timeline/metadata.json` (title, ~850-char description, 4 hidden tags).
- Thumbnail as a still comp (e.g. `V011-Thumb`, 1280x720): one bold header line. `npx remotion still src/index.ts V011-Thumb thumbnail.png`.
