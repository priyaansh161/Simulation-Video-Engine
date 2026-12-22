# Explainer kit (generated copy, do not edit)

Exact copy of the explainer repo's kit (`../../../Mostly-Unpacked-Explainer-Engine/src/`), so videos built in
this engine have every explainer skill: voice timeline (`makeVoiceTimeline`, `vt.cue`), Counter, DrawPath,
Morph, Globe3D, Timeline, People, Artefact, CinemaKit, SourceChip, DriftLight, Outro and the rest
(the full list is in that repo's README).

Import from a video in `src/videos/vNNN/`:  `import { makeVoiceTimeline, Counter } from "../../explainer/math";`

To change anything, edit the master in the explainer repo, then run there:
`python scripts/sync_to_engine.py` (copy) or `python scripts/sync_to_engine.py --check` (drift report).
`src/math/` in this engine is an older frozen copy; do not use it for new videos.
