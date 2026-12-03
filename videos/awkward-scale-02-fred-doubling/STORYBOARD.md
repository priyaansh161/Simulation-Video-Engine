# Awkward Scale 02: "What If You Ran Twice as Fast Every 4 Seconds?"
Working title. Alternatives: "Fred Can't Stop Running" / "Fred vs the Speed of Light".
**Lane A** · **POV: Fred** (first person, flat feet only) · **Target ~6:30** · **Look:** flat low-poly, `PovScene`, `Flat.tsx` only · every figure from `numbers.py`.

**Length update (owner): 8:00-8.5 min.** Beat times below are from v1 and are re-laid from the real narration lengths of SCRIPT.md v2 (`seq.ts`); every beat gains breathing room, not more content.

## PROGRESSIVE RULE (owner, binding for every effect)
Nothing switches on at a threshold. Speed itself is a **continuous exponential** (`v(t) = 2 * 2^(t/4)`, and after 89.5% c the gap to light shrinks as `gap0 * 2^(-t/4)`); the "doubling every 4 s" is just its labelled ticks. Every effect is a smooth function of speed (or log speed), starting at ~0 and growing in small increments every frame:
- **Wind streaks, FOV widening, head bob:** from 0 up, no cut-in at "12 m/s".
- **Sonic boom:** the Mach cone forms continuously. Below Mach 1 there is only a faint compression ripple ahead of Fred; at Mach 1 the ripples pile into one front (the boom); above it the cone half-angle `asin(1/M)` tightens every frame and sweeps back behind him (1.5 -> 41.8 deg, Mach 10 -> 5.7 deg, Mach 30 -> 1.9 deg). The boom sound is a continuous rumble that rises and then trails him, with one big crack at Mach 1.
- **Burn / heat:** a screen-edge flare whose opacity, size and colour follow `log(nose temperature)`: invisible at 300 K, warm amber glow at ~500 K, orange at ~2,000 K, red-white at ~10,000 K, white-blue plasma beyond. Drawn as a vignette-style overlay on the screen edge (never a toggled sprite).
- **Craters:** footfall energy scales with speed squared; crater size/debris already scale with energy in the physics layer, so they grow step by step with no hand-keying.
- **Aberration (stars bunching ahead), Doppler tint, length contraction, clocks:** angle shift, colour tint and scale all use the relativistic formulas continuously from 0 (barely visible at 1% c, dominant at 99%).
- **Scenery:** props thin and smear by a blur-length proportional to speed; the world fades to the white void gradually as haze, not a cut.
- **Audio:** wind, rumble, plasma hiss and a rising music layer are volume/pitch curves of log speed. Only the labelled step ticks and the Mach-1 crack are discrete.
- Regression check: a `pov:check`-style test that renders frame N and N+1 and asserts overlay values differ by < a small epsilon (no jumps).

## Rules (said in the first 30 s, shown as tags)
1. **Every 4 seconds, Fred's speed doubles.** Start: 2 m/s (a brisk walk).
2. **Fred can't be hurt and can't stop.** The road, the air and the planet can be.
3. **Everything else is real physics.** Flat endless road (no Earth curvature), sea-level air all the way, Fred = 70 kg.
4. **Einstein clause (appears on screen at step 27, 89.5% light speed):** the next double would pass light speed, so from now on each step **halves the gap to light**: 94.8%, 97.4%, 98.7% ... 99.99%.

Run = 37 steps (final step 37.03 = 99.99%) = **148 s on Fred's clock = about 15 min on Earth's**, 1.6 AU covered (Earth's frame, just past Mars' orbit).

## HUD (always >= 4 live metrics, `MetricHud`)
Speed (m/s -> km/h -> Mach -> % light), step #, Fred's clock vs Earth's clock (from ~5% c), kinetic energy (J -> kg/tons/megatons TNT), nose air temperature (from Mach 2, label "ionised" above ~Mach 10), distance, Lorentz factor (from 90% c). Tags below: BOLT, CHEETAH, SOUND, ORBITAL SPEED, ESCAPE VELOCITY, HIROSHIMA, TSAR BOMBA.

## Beats
| # | Time | Step / speed | What we see (all POV) | Effect source |
|---|---|---|---|---|
| 0 | 0:00-0:20 | **Cold open: step 38, 99.99% c** | Black. Heartbeat. Fred's view: stars crushed into a bright ring dead ahead, blue-white glare, red flare on the screen edges, two clocks drifting apart. | aberration + Doppler overlay |
| 1 | 0:20-0:50 | 0 m/s | Quiet suburban road at dawn, props everywhere (bus stop, bench, lamps, parked cars, trees, pigeons). Fred looks around. Rule tags pop on. Title card. | `looks` keyframes |
| 2 | 0:50-1:20 | 2-16 m/s (steps 0-3) | Walk, jog, sprint. Tag "FASTER THAN BOLT" at 16 m/s. Counter doubles on each beat. | head bob, FOV |
| 3 | 1:20-1:50 | 32-256 m/s (steps 4-7) | Cheetah overtaken (32 m/s), a car, then wind streaks; footsteps start cracking the asphalt. | speed streaks, `PhysicsImpacts` per footfall |
| 4 | 1:50-2:25 | **512 m/s, Mach 1.5 (step 8)** | Sound barrier: condensation cone, flash, BOOM, parked cars shudder. Nose air 419 K. | `MachCone`, boom cue, camera shake |
| 5 | 2:25-3:00 | 1-8 km/s (steps 9-12) | Every footfall is a crater, a trail of craters behind him (brief rear sweep). Nose air 810 K, 2,375 K, 8,635 K: orange glow creeps in at the edges. Step 12 = **orbital speed**. | craters from physics layer, edge heat glow |
| 6 | 3:00-3:25 | **8 -> 16 km/s (steps 12-13)** | Quiet beat: "we flattened the Earth." Houses and trees stretch to lines. Step 13 = **escape velocity** (on a round Earth he'd have left). | streaks, haze fade |
| 7 | 3:25-4:00 | 16 km/s - 2,100 km/s (steps 13-20) | Scenery becomes a stripe, then a flicker. KE passes Hiroshima (step 19-20), nose air goes "plasma" (millions of K). Heavy red-white flare at edges. | overlay heat, streaks |
| 8 | 4:00-4:40 | 2,100 km/s - 44.8% c (steps 20-26) | World dissolves to a white void with only the road line. Two clocks appear (still close). KE passes Tsar Bomba at step 26 (178 Mt). | void world |
| 9 | 4:40-5:10 | **Step 27, 89.5% c, Einstein rule** | Beat of silence. "DOUBLING IS OVER" slams on. Stars bunch ahead, colours shift (blue ahead, red behind). Gamma 2.2. | aberration, Doppler |
| 10 | 5:10-5:50 | **94.8% -> 99.99% (steps 28-38)** | Gap-halving ladder. Gamma 3.1 -> 70.7. Road ahead crushed to a sliver. Light ahead goes UV/X-ray (green 550 nm -> 3.9 nm), CMB ahead ~385 K glow. Each metre of air hit = ~1,300 Mt in Fred's frame (order of magnitude). | overlays |
| 11 | 5:50-6:20 | 99.99% c | Payoff stamps: 105 Gt TNT = 2,100 Tsar Bombas. Earth circumference in 134 ms, Moon 1.3 s, Sun 8.3 min, Proxima 22 days (Fred) vs 4.2 years (Earth). Fred 2:32 vs Earth 24:00. | HUD + tags |
| 12 | 6:20-6:30 | Callback + Outro | Quiet: Fred still running, faint first footsteps. Next step would be 99.995%. Then `Outro.tsx` (5 s). | Outro |

## Honest-physics notes (go in the description)
- Doubling is the sim rule, not human capability; "can't be hurt" is a rule, not physics.
- Above ~Mach 10 the air ionises and above ~0.1c collisions become nuclear: nose temperature (`T0 + v^2/(2cp)`) is a visual guide only and labelled so; the "1,300 Mt per metre" figure is an order-of-magnitude estimate.
- Flat world: orbital and escape speeds are where a real round Earth would have let go.
- Sources: standard atmosphere, NIST constants, Tsar Bomba 50 Mt, Hiroshima ~15 kt, Bolt's peak 12.4 m/s, cheetah ~32 m/s. Formulas in `numbers.py`.

## Engine work after approval (small)
1. New POV `world: "highway"` (dense props, then a white "void" world). 2. Overlays in `pov/rig.ts overlayAt`: heat flare, aberration ring, Doppler tint, two-clock readout. 3. Footstep impacts keyed to speed through the existing `PhysicsImpacts` (no hand-keyed effects). Narration with `narrate.py --final`, SFX/music via existing scripts, `assemble.py` silence check, one 0.4-scale contact sheet per act, upload Private only.
