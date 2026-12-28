# House music (retired as a rule, owner, 2026-12-28)

**Nothing below is a rule any more.** These four beds are only four tracks we happen to own. Choose each video's music for its own story: `../Mostly-Unpacked-Explainer-Engine/src/film/ENGINE.md` "Sound". The rest of this page is kept as a record of how the beds were made.

Music runs **from the first frame to the last with no empty gaps**. It should be felt when it stops and unnoticed while it plays, and it carries the pace. We switch beds by scene; the owner chooses which bed goes on which scene (see "Music map" below).

## The four house beds (code-made, free, no copyright claims)
Made by `scripts/procedural_music.py` (we own every sound). Previews (2-minute loops): `engine/public/music/house_<name>.mp3`.

| Bed | Style | BPM | Level under voice | Good for |
|---|---|---|---|---|
| `arpdrive` | fast synth arpeggio over a drone, slowly opening | 118 | **-14.6 dB** | momentum, discovery, building |
| `newsroom` | warm bass, soft keys, busy swung hats | 106 | **-15.4 dB** | neutral explaining, lighter beats |
| `undertow` | rolling offbeat bass, soft shaker | 124 | -15.0 dB | suspense, investigation |
| `strings` | pulsing string ostinato over a low cello | 120 | -15.0 dB | weight, shock, turning points, endings |

Levels: voice at -16 LUFS, the bed file at -16 LUFS, then the bed gain above (owner tuned arpdrive +10% then -5%, newsroom -5%).

**Final renders:** don't loop the preview MP3s (MP3 adds tiny silences at each end). Render each scene's bed to its exact length with `python scripts/procedural_music.py <bed> <bars> out.wav --loop` (bars = whole bars covering the scene), so every bed is gapless.

## YouTube Audio Library (owner's starred, no attribution required)
Duty Calls (Rod Kim), How To Train Your Dragnet (Ezra Lipp), The Road To Mordor (Ezra Lipp), Standoff (Density & Time). Download only the ones the owner assigns to a scene (ask first). Log each used track in the video's `metadata.json` → `music`.

## Switching beds (no gaps, ever)
- Change beds at a scene change, on a bar line of the outgoing bed.
- **Equal-power crossfade of about 4 s**: the next bed starts before the old one ends. Match levels by measurement, not by ear.
- Never mute, dip or leave silence between beds. Designed silences are for the voice and SFX, not the music.
- Keep a bed at least ~45 s, so the music doesn't jump around.

## Music map (owner fills the blanks)
After the storyboard, each scene gets a row: scene | time | mood (suspense, shock, neutral, build, resolve) | two candidate beds with 20-30 s samples under the scene's narration. The owner picks one per scene. See WORKFLOW step 1.
