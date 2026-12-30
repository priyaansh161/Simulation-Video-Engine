# Owner feedback on the v2 re-cut of video 001 (2026-11-28) -> engine v3 work list

v2 is live: https://youtu.be/HDqBh6Qvc5E (the old video was deleted). Screen recordings with the issues (owner's machine, extract frames with ffmpeg, do not read full-size):
- `C:\Users\priya\OneDrive\Videos\Screen Recordings\Screen Recording 2026-11-28 094617.mp4`
- `C:\Users\priya\OneDrive\Videos\Screen Recordings\Screen Recording 2026-11-28 094335.mp4`
Owner also showed a screenshot of the opening street: flat buildings are fine, but the car (BMW) and the bins look textured/lumpy with raised-looking shadow detail, and the pigeon is built from simple rounded primitives.

## 1. One art style everywhere (most important)
- Buildings and blocks use simple low-poly shapes: correct. Cars, bins, bus, lamps, hydrants, trees and the pigeon must follow the SAME rule: plain flat-shaded primitives or low-poly shapes, flat colours, NO photo textures, no baked detail, no normal/bump maps, no lumpy relief. The `look="flat"` restyle (`kit/Style.ts`) still leaves detail from the source GLB meshes (grille, wheels, bin lids, bevels), so cars and bins read as textured. Decide a rule (for example: build vehicles and props from boxes/cylinders in code, or decimate and flatten the library models) and apply it to every object so the whole video looks like one family. If the pigeon is made of spheres, cars should be made of boxes, and so on.
- Only the character may differ: the owner will download a plain featureless mannequin from Mixamo (replacing Remy) so it blends with the art style. Plan the swap: the new FBX needs the same clips (idle, jumpA, lookAround, laying) retargeted/downloaded from Mixamo, measured for `CLIP` timings in `videos/v001/timeline.ts` (takeoff 0.5, touchdown 1.07, settled 1.7 s for remy_jump_a.fbx) and foot contact in `three/Actor.tsx`. Ask the owner to drop the FBX files into `engine/public/` (or wherever Actor expects them).

## 2. Impact visuals missing (Act 2, the landing back on the Burj Khalifa)
Sonic boom and impact SOUND play and the narration says "boom... there must be a crater", but nothing visible happens on the building: no shockwave, no crater, no debris, no dust, no flash on the roof. Every impact (especially the big landings: the end of Act 2, the Moon/Mars landings, jump 12 on the Burj) needs a visible, energy-scaled effect at the contact point: shockwave ring, dust/debris burst, crater or crack decal, and for sonic booms a visible Mach cone/condensation ring. Keep it flat-style (simple shapes), not photoreal particles.

## 3. Camera shake must not shake the character
Impact is shown by shaking the camera, but Remy shakes with it, so the character looks like he is jittering. The impact should read as the WORLD/camera shaking while the character stays steady in frame (he is facing the impact, not part of it). Shake the camera or the environment, not the mannequin, and never apply the shake to the actor's own transform. Check `videos/v001/Act1.tsx`, `Act2.tsx` (`shake` variables, `inDrop`) and the frame-shake CSS offsets.

## 4. Previously noted weak spots (from my own review)
- Act 2 opens on the Burj top as a fat blue cylinder with Remy tiny on it; the Burj model top is wide at 850 m scale. Fix the framing or the model scale.
- Act 1 jump 12 (hang over the Burj) has a plain green ground at 443 m.
- Around 20 km altitude the Earth below looks like a smeared blue-white texture.
- The space acts (Moon/Mars/Europa/Titan, planets, cruise shots) are the weakest part; owner wants them to match the quality of the city.
- Thumbnail upload for the new video returned 403 (needs channel verification); set it in Studio.

## 5. Next video (owner steer)
Video 002 should live in an environment that needs little change between shots, or only repetitive change (for example one runner on a track). The engine should make that cheap: a fixed set, a character with a few clips, reusable effects. Do this engine work first, then plan video 002 with the owner.

## 6. HUD placement: nothing at the bottom (owner, added later)
The metric tiles sit in a row along the bottom edge (`kit/Metrics.tsx`, `MetricHud`), and the YouTube player controls (progress bar, play/volume, settings) cover and collide with them. Keep ALL metrics out of the bottom ~150 px. Put them in the top-left and top-right corners (mostly), or top-centre. Stack them in columns there so 6-8 metrics still fit without covering the action; no tile at the bottom. Check other bottom overlays too (captions, the Act 1 doubling chart, labels such as the pigeon-ending tag) against the player bar safe area.
