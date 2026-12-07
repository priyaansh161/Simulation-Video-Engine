# Video 06 (Pi): full review and recommendations (Opus 5.5, 2026-12-07)
Status at review time: math kit + test card built; storyboard, script v2 (light, 579 words), narration with Brandon / Eleven v4 generated (not yet fixed); no acts built.

## A. Narration (fix before anything else)
1. **Generate per section, not per line.** Every line is a separate request, so tone/pitch restart at every boundary (the 0:25 jump). Send each section's text as one request and split by the returned word timestamps. v4 handles long text well.
2. **Line-start clicks come from our pipeline.** `tighten_voice.py` fades every internal cut but never fades in the first segment or out the last one, so a line can start mid-waveform (the 0:11 click, L020). Add a 5-10 ms fade at both ends of every file.
3. **Check what v4 does with our mood settings.** `narrate.py` sends v2-style stability/style values per mood; confirm v4 uses them, otherwise moods do nothing and every line sounds the same.
4. **Add an automatic QA step:** transcribe each line locally (faster-whisper, already installed via the watch-video skill), diff against the script, plus the click/pitch measurements. Flag lines for the owner to listen to.
5. **Narration balance.** Light script = 3.8 min of voice in an 11 min video: ~7 min carried by text alone. That risks retention. The project's Creator key has ~88k credits (not 49k), and the full v1 script costs ~8k. Recommend restoring narration to ~1,000-1,100 words on the big beats (parts 1, 3, 7, 9), keeping numbers on screen.

## B. Math kit (engine/src/math)
1. **Real math typesetting.** The script needs fractions, square roots and series (223/71, pi^2/6, 1/(2 pi sqrt(LC)), 4(1 - 1/3 + ...)). Add MathJax SVG output (pure SVG paths) so formulas can "write themselves" stroke by stroke like the reference shorts. Georgia text can't do this.
2. **Key visuals to narration words, not hard-coded seconds.** Add a cue helper that reads `engine/public/voice/v006/*.words.json`, e.g. `cue("L021","nines")`, so every draw lands on the spoken word and re-timing narration never breaks sync (CLAUDE.md HUD/narration-sync rule).
3. **Continuous camera + morphs.** Add a `MathCamera` (eased pan/zoom of the whole stage) and shape morphs (`interpolatePath`: square -> circle in part 2, polygon 6 -> 96 sides in part 3). No hard cuts, matching the references.
4. **Pseudo-3D for part 8.** Small projection helper for the circle-to-wave helix orbit, still in SVG, no new 3D stack.
5. **Digit field component.** Part 6/7 stream thousands of digits: precompute 200k digits of pi + 1M binary digits into a data file, render only the visible window, with highlight/search boxes.
6. **Sound tied to drawing.** Each `DrawPath` / text write auto-places a chalk/pen SFX over its duration (event-driven, like the physics layer), ducked under voice. No hand-placed SFX.
7. Small: measure text width properly for `KeyPoint` underlines; add a dev overlay that shows the bottom-150 px no-go zone; reusable `Outro` + tagline check.

## C. Content
1. **Ramanujan (strong India beat, VERIFY).** His 1914 pi series are the ancestors of the Chudnovsky formula used for modern record computations. Fits part 3 "then came computers", and it's India-linked.
2. **Indian circle example.** Use the Ashoka Chakra (24 spokes) or a chapati/roti as one of the "any circle" examples in part 1.
3. **Make part 9 a real set piece** (channel signature): hexagon wheels thumping, a hexagonal Moon orbit, a hexagon roti. Give it the 3-5 s silent beats.
4. **Title/thumbnail test:** e.g. "Your Phone Number Is Hidden in Pi (Probably)". Score options before upload.
5. Still to verify before final: record digit count, Euler's pi^2/6 date, Ramanujan claim.

## D. Process
- Build act by act with low-res previews; owner approves each before the next (memory: act-by-act flow).
- Run the transcribe-and-compare QA before every full narration acceptance.
- Log the lessons above in CHANNEL_GITA §9 when the video ships.
