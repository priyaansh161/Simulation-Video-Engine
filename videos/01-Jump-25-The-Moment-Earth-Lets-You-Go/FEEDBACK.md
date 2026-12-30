# Owner feedback on video 001 (2026-11-28) → engine v2 work list

Published: https://youtu.be/d9LUIG6sFhY. Benchmark to study: https://www.youtube.com/watch?v=4pjb8dBlTM0 (same concept, done better). Watch it with `vidiq_video_watch` before designing anything.

## Problems the owner saw
1. **Pockets of total silence (2–4 s).** No continuous score under the whole video.
2. **Too few sounds:** nothing while rising to huge heights; booms and impacts were thin. Needs a full sound bed.
3. **Shapes look immature.** A car should look like a car. Buildings, trees and props were crude boxes.
4. **Feet sink into platforms:** Remy landed knee-deep in the car, bus and building roofs.
5. **Worlds look unfinished:** the Moon was a flat white canvas, and Jupiter and the other planets looked procedural and cheap. Space should be the most beautiful part.
6. **HUD too thin:** at times it showed only the jump number. It needs more live metrics: impact energy every landing, distance from Earth, speed, altitude, time in the air, etc. (see the benchmark).

## Fixes to build into the engine (reusable for every future video)
- **Music: always on.** A continuous score for the full runtime (ElevenLabs Music, `scripts/music.py --final`), with tracks per act that crossfade. Music ducks under narration and never stops. `assemble.py` should check that no stretch is under -45 dB for more than 1 s.
- **SFX layer, always on:** wind that rises with speed and altitude, whooshes on every take-off, booms at Mach 1, impact sounds scaled to energy, space ambience, UI ticks when HUD numbers change.
- **Asset library (made once, reused):** about 5 tree types, 2–3 car types, 5–6 building types, a bus and street furniture. Use real low-poly CC0/CC-BY models (Sketchfab API, Poly Haven, Kenney/Quaternius CC0 packs) as GLB, credited, stored in `engine/public/models/lib/`. Proper shapes, not boxes.
- **Planets from real imagery:** NASA / Solar System Scope CC-BY texture maps for the Moon, Mars, Jupiter, Saturn (plus rings), Europa, Titan and Earth (day plus clouds), wrapped on spheres. Moon and Mars surfaces get real height/normal detail and scattered rocks/craters.
- **Foot contact:** compute each platform's top from its mesh bounding box. Remy's feet sit exactly on it (check the clip's foot height at the landing frame).
- **HUD v2:** 5–6 live metrics always visible and changing (jump #, altitude/distance from Earth, speed, impact energy in TNT or car-crash equivalents, time in the air, g-force or gravity of the current world), styled like the benchmark.

## Process
Do this as **engine v2** in a fresh session (Sonnet), following WORKFLOW.md. Then decide whether to re-cut video 001 with v2 or apply it from video 002 on.
