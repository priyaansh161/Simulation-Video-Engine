# Benchmark study: https://www.youtube.com/watch?v=4pjb8dBlTM0 (via vidIQ video_watch, 2026-11-28)

Same concept ("every jump doubles"), ~10 min, 25 jumps from a high-school football field to deep space and back. Study only, never copy.

## Visual style
- **Camera:** mostly first-person looking down at the jumper's sneakers and shorts, plus occasional cinematic side/horizon sweeps showing Earth's curvature. (Our video 001 is third-person; a POV-down shot for the big climbs is the biggest upgrade to try.)
- **Lighting follows altitude:** bright day field, hazy dusk, dark-blue stratosphere, black space with crisp stars, fiery re-entry glow.
- **Models:** stylised low-poly, matte turf with painted lines, goalposts, scoreboard, repeating suburban houses with autumn-coloured trees, grey roads; downtown skyline as grey silhouettes on the horizon. Level of detail drops to textured blocks with altitude. Earth: atmospheric-scatter haze, glowing blue limb.

## HUD (clean, white + muted gold on dark translucent cards)
- **Top-left:** `THIS JUMP` peak height (ft/mi) + milestone comparison line ("HIGHER THAN THE EMPIRE STATE BUILDING") + `NEXT` milestone.
- **Top-right:** `ABOVE THE GRASS` live altitude ticker, with sub-line "JUMP 11, IN THE AIR 1.4 S".
- **Side:** `HOW HIGH` milestone checklist (crossbar, stadium lights, clouds, space station, Moon) ticking off as passed; intermittent cards `THE PUSH` (g-force), `THE LANDING`, `THE COLD` (temperature).
- Takeaway for us: HUD is always populated, always changing, and every number carries a comparison to something familiar.

## Sound
- Ambient electronic score with low synth pads that swell and rise in pitch with altitude (never absent).
- Wind rush grows with speed, deafening in jet-stream and re-entry.
- Heavy thuds and shockwaves on every landing; sonic boom at Mach 1 (about 1:28).
- Space: near-silent sub-bass hum only, not dead air. (We still keep our own rule: floor above -45 dB.)

## Pacing
Jumps 1-11 quick (launch, rise, thud, relaunch); 12-17 mid-tempo with boom, clouds, cold; 18-22 slower and contemplative as flights last minutes; 23-25 climax with continental views and re-entry; hard cut to black.

## What we build from it (engine v2)
Always-on score with per-act crossfades; altitude-driven wind; take-off whooshes, boom, energy-scaled impacts; HUD v2 with THIS JUMP / ALTITUDE / SPEED / IMPACT / AIR TIME / GRAVITY plus a milestone checklist; real model library; real planet imagery; POV-down camera option.
