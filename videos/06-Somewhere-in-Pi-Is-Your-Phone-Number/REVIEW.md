# Video 06 (Pi): full review and recommendations (Opus 5.5, 2026-12-07)
Status at review time: math kit + test card built; storyboard, script v2 (light, 579 words), narration with Brandon / Eleven v4 generated (not yet fixed); no acts built.

## A. Narration (fix before anything else)
1. **Generate per section, not per line.** Every line is a separate request, so tone/pitch restart at every boundary (the 0:25 jump). Send each section's text as one request and split by the returned word timestamps. v4 handles long text well.
2. **Line-start clicks come from our pipeline.** `tighten_voice.py` fades every internal cut but never fades in the first segment or out the last one, so a line can start mid-waveform (the 0:11 click, L020). Add a 5-10 ms fade at both ends of every file.
3. **Check what v4 does with our mood settings.** `narrate.py` sends v2-style stability/style values per mood; confirm v4 uses them, otherwise moods do nothing and every line sounds the same.
4. **Add an automatic QA step:** transcribe each line locally (faster-whisper, already installed via the watch-video skill), diff against the script, plus the click/pitch measurements. Flag lines for the owner to listen to.
5. **Narration balance.** Light script = 3.8 min of voice in an 11 min video: ~7 min carried by text alone. That risks retention. The project's Creator key has ~88k credits (not 49k), and the full v1 script costs ~8k. Recommend restoring narration to ~1,000-1,100 words on the big beats (parts 1, 3, 7, 9), keeping numbers on screen.

### A. Status (2026-12-07, session 2)
- Done in code: `narrate.py --by-section` (one request per section, split at the real silence between lines, `--resplit` re-cuts saved takes for free); word timings now come from local faster-whisper (`scripts/align_words.py`) because v4's own timings ran ~0.5 s late at the end of a take; `tighten_voice.py` fades every file edge, snaps edges to the quietest moment and never cuts a "pause" that has sound in it; `scripts/voice_qa.py` (clicks, pitch, whisper word check per line and per section).
- v4 facts (from /v1/models + test): `style` and speaker boost are ignored; stability and `previous_text` are accepted. Moods are now sent as audio tags (`[curious]`, `[in awe]`...). `[urgent]` pushed Brandon ~8 semitones up; `[intense]` stays in range.
- QA on the old v006 files: 12/39 lines flagged (hard starts/ends L001-L003, L007, L009, L013, L020, L032, L033; pitch L018 +5 st, L019, L036 squeaky start).
- Sample for the owner: `voice_sample_fixed.mp3` (cold open + part 1, all checks pass). Awaiting owner OK before re-running the rest.

## B. Math kit (engine/src/math)
1. **Real math typesetting.** The script needs fractions, square roots and series (223/71, pi^2/6, 1/(2 pi sqrt(LC)), 4(1 - 1/3 + ...)). Add MathJax SVG output (pure SVG paths) so formulas can "write themselves" stroke by stroke like the reference shorts. Georgia text can't do this.
2. **Key visuals to narration words, not hard-coded seconds.** Add a cue helper that reads `engine/public/voice/v006/*.words.json`, e.g. `cue("L021","nines")`, so every draw lands on the spoken word and re-timing narration never breaks sync (CLAUDE.md HUD/narration-sync rule).
3. **Continuous camera + morphs.** Add a `MathCamera` (eased pan/zoom of the whole stage) and shape morphs (`interpolatePath`: square -> circle in part 2, polygon 6 -> 96 sides in part 3). No hard cuts, matching the references.
4. **Pseudo-3D for part 8.** Small projection helper for the circle-to-wave helix orbit, still in SVG, no new 3D stack.
5. **Digit field component.** Part 6/7 stream thousands of digits: precompute 200k digits of pi + 1M binary digits into a data file, render only the visible window, with highlight/search boxes.
6. **Sound tied to drawing.** Each `DrawPath` / text write auto-places a chalk/pen SFX over its duration (event-driven, like the physics layer), ducked under voice. No hand-placed SFX.
7. Small: measure text width properly for `KeyPoint` underlines; add a dev overlay that shows the bottom-150 px no-go zone; reusable `Outro` + tagline check.

## Portraits (owner approved 2026-12-07)
Real people appear as **self-drawing line sketches** traced from public-domain paintings (thin white/cyan strokes, same pen tip as the rest of the kit), never pasted photos. Honest label under each, e.g. "Archimedes, as imagined by Domenico Fetti, 1620" (no real likeness exists). **No invented faces:** Madhava gets Kerala lit on the official India map + a palm-leaf manuscript with his series writing itself; Zu Chongzhi gets name + counting rods (modern statues may be copyrighted); no Feynman photo (copyright). Real lifetime portraits (PD) OK for Euler (Handmann 1753), William Jones, Lambert, Lindemann. Check each file's PD status on Wikimedia Commons before use and credit it in the description.

### B. Status (2026-12-07)
Done: B1 MathJax `Tex` (writes itself), B2 voice cues, B3 camera + morphs, B4 pseudo-3D helix, B5 DigitField (+200k decimal / 100k binary digits), B6 auto draw/pop sounds (files not made yet). V005-Full still renders after adding the package. Left: B6 sound files, music bed (owner to pick), B7 small items.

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
