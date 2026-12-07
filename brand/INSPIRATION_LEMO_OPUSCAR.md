# Inspiration study: Lemo-Opuscar (2026-12-07)

**What it is:** a Claude Code plugin with 99 film styles made in code (no AI video). Installed as `lemo-opuscar@lemolab`; library files at `~/.claude/plugins/marketplaces/lemolab/` (and `~/lemo-opuscar` after first use).

**How we use it (owner rule):** inspiration only. Every Awkward Scale video is still made in **our** engine. We learn techniques here and rebuild them our way in `engine/src/`. We never render their styles, never copy their demo films, voice tracks or the Clawd mascot, and never publish their STYLE.md text. (License: films we make are ours, commercial included; their docs are CC BY-NC with an extra permission to follow and adapt them for our own films.)

## Built so far (2026-12-07)
AO (engine v4.6), block colour variation, grain moved to assembly, rolling numbers, scale ribbon, unit stack, ring dive (engine v4.7). Details: `engine/README.md`. Not built yet: time-of-day colour sets, light beams, faceted water, edge tilt-shift, true-size moment, dark HUD plates, read-time / cue / narration checks, −14 LUFS true-peak master.

## Worth building into our engine

Ranked by how much it would lift our look for the least work.

### A. Look (fits flat low-poly POV)
1. **Ambient occlusion (GTAO) in our post pass.** Their low-poly style calls AO "mandatory": it draws dark seams between blocks, under roofs and where props touch the ground. Our `three/PostFX.tsx` has bloom only. AO is the single biggest "low-poly but rich" upgrade, and it costs no modelling. Reference: `core/three/post.js` (102 lines, MIT).
2. **Colour-jitter per block.** Vary each tile/brick lightness by a few percent so ground and walls don't look like a spreadsheet. Cheap, fits `Flat.tsx` / `PixelTex.ts`.
3. **Time of day as a keyframed colour set** (zenith, horizon, sun colour/height, fog) interpolated over a scene; at night only warm windows and lamps stay bright. Good for long POV sequences and dusk/night beats.
4. **Light beams** (torch, searchlight, re-entry glow): a camera-facing ribbon with a soft Gaussian profile plus a faint halo copy.
5. **Faceted water**: flat-shaded sine-displaced plane where each triangle glints on its own, with a foam rim. Fills our "water/fluids not supported" gap for open water (ocean / lift-off idea).
6. **Light tilt-shift at frame edges** for high aerial shots only (city from above): makes the world read as a miniature, which suits "awkward scale". Never at Fred's eye level.

### B. Scale storytelling (fits the channel name)
7. **Scale ribbon:** a small log-scale track in a HUD corner with stop icons and a live field-of-view number from the same camera. Fits every shrink/grow video (05 shrink-by-half was exactly this). Would sit in our metric columns.
8. **"Next-stop ring" dive:** a ring marks the next thing, grows to fill the frame and the next scale level grows inside it. A continuous, no-hard-cut scale change (matches our no-hard-cuts rule).
9. **"True size, at last":** show something drawn larger than life once at its true size next to an everyday object.
10. **One unit = one object** (data-physical): build big numbers as stacks of countable blocks ("1 block = 10 GW") with every 10th block a different material so the stack is its own ruler. Pure low-poly, very on-brand.

### C. HUD
11. **Rolling numbers:** values scramble through glyphs then settle on the real number; monospace so the roll never jitters. A good "on the word" pop for metrics.
12. **Dark plate behind HUD text** with a 1 px border and corner ticks, so text never sits on busy scenery.

### D. Math lane (video 06+)
13. **Oscilloscope rule:** every curve, readout and formula comes from one set of numbers (freeze any frame and it checks out). The camera moves *through* the maths and the grid refines as it zooms. Fits `src/math/` (`MathCamera`, `Tex`) without touching the world engine.
14. **Chalkboard rule:** write the common belief, wipe it in one pass, write the truth in the same place. A strong beat for "what people think pi is".

### E. Pipeline checks we lack
15. **Grain in ffmpeg, not in the page.** They found that grain drawn per frame makes renders slow and video incompressible. Our `kit/Background.tsx` draws animated grain in-page; moving it to the final mux would speed renders and shrink files.
16. **Read-time check:** every on-screen text must stay long enough to read (chars ÷ 15 + 1.5 s). Would automate part of our HUD-sync audit.
17. **Cue check:** compare each visual hit with its SFX time, aim for 0 ms.
18. **Narration check:** transcribe each voice line with Whisper and compare with the script before mixing (catches mispronounced numbers).
19. **Master to −14 LUFS** with a true-peak limit in the final mux (YouTube's target).

## Not for us
Paper/crayon/watercolour/ink/print looks, pixel-sprite diorama, brick-toy (trademark-adjacent), photoreal tilt-shift, image-generator styles. They conflict with flat low-poly POV.

### Detail pass (engine v4.8–4.9, 2026-12-07)
Not from Lemo-Opuscar, but the same lesson (dense, lived-in frames): every world got a detail layer. See `engine/README.md` "every world detailed".
