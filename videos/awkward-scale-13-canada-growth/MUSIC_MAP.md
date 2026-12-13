# Music map: awkward-scale-13 (blank 3, owner picks one bed per scene)

**Owner's pick (2026-12-13): `strings` for the whole video.** Heard over the opening narration (`music_samples/v013_map/s0_open_strings.mp3`); undertow and the others not liked. One unbroken strings bed from first frame to last (render to exact length with `procedural_music.py strings <bars> --loop`), at **-17.5 dB** under the voice (owner, 2026-12-13: strings 25% quieter than the house level of -15.0 dB; 20·log10(0.75) = -2.5 dB). Swells only where nobody speaks (after the door slam, the final pull-back). The table below is kept as the record of the candidates.

House beds are free and code-made (`scripts/procedural_music.py`). Audio Library tracks are the owner's starred ones; downloaded only after the owner assigns them. Beds change on a bar line with a ~4 s equal-power crossfade, never a gap. Each bed runs at least ~45 s.

Samples: `music_samples/v013_map/<scene>_<bed>.mp3`, 25 s of that scene's narration over the bed at its house level. (Made once the narration sample exists.)

| Scene | Time | Mood | Candidate A | Candidate B | Owner's pick |
|---|---|---|---|---|---|
| §0 The line + tents flash | 0:00-0:45 | suspense | undertow | strings | |
| §1 2008: the crash that missed Canada | 0:45-1:45 | neutral | newsroom | casefile (piano + plucks, fits the desk) | |
| §2 2009-19: the long climb | 1:45-2:45 | build | arpdrive | newsroom | |
| §3 2020-21: the growth plan (hope) | 2:45-3:50 | build | arpdrive | mallets | |
| §4 2022: the student economy (peak, anger) | 3:50-5:05 | shock | strings | arpdrive | |
| §5 2023: two doors, FORGED | 5:05-6:05 | suspense | undertow | casefile | |
| §6 2024: the market for shortcuts | 6:05-7:05 | suspense (investigation) | undertow | How To Train Your Dragnet (Audio Library) | |
| §7 2024: the door slams, the tents | 7:05-8:00 | shock → grief | strings | Standoff (Audio Library) | |
| §8 2025-26: who paid, the whole file | 8:00-9:05 | resolve | strings | arpdrive (slowly opening) | |

Why these: undertow's rolling bass suits the "something is off" scenes; strings carry weight at the turns (peak §4, slam §7, landing §8); arpdrive's opening filter suits the climb and the hope; newsroom and casefile keep the factual dots light. §5 and §6 could be one continuous bed (about 2 minutes of suspense) if the owner picks undertow for both.
