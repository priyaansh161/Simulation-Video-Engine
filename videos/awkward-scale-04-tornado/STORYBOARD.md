# awkward-scale-04: working title "What If a Tiny Tornado Never Stopped Growing?"
Status: SHOT LIST FOR OWNER APPROVAL. Nothing is built or rendered beyond the low-res TornadoRise test. Lane A (what-if simulation).

**Rule (one escalation):** a tornado stands still and its wind keeps climbing, from a harmless whirl to a record 135 m/s. Fred watches, then walks away.
**Fred:** first person, invincible, wind does not move him (the sim player ignores the vortex field). No body, no mannequin.
**Look:** flat low-poly world map, city edge (downtown blocks + ring houses). Physics is real: EF scale from damage, Rankine wind, drag, failure winds per structure (`tornado.ts`). The funnel is cubes and flat rings only.
**Length:** about 60 s test cut (48 s of climb + 12 s walk away). Can be stretched later by slowing the strength keys.

## Where
- Tornado spot: `RISE_POS` = (690, -460). Downtown towers/blocks to the west, a few houses to the east (probe: 61 buildings, 3-5 towers, 11 houses within 120 m, plus cars).
- Fred starts in the street about 165 m south of it, looking north (-z). To confirm with `map:check` that the spot is on a road, not in a house.

## Shot list (every beat: Fred, camera, what moves, how we arrive, VO)
| # | Time | Fred / camera | What happens (all from the physics) | HUD | VO (draft) |
|---|---|---|---|---|---|
| 0 | 0-4 s | Fred stands in the street. Slow eased push-in, slight handheld sway. Fade up from black over 1.5 s. | Tiny whirl 8 m wide at the end of the street. A bit of dust, grass bends. Wind hiss only. | "< EF0", 0 m/s. HUD slides in. | "This is a tornado. Right now it is harmless." |
| 1 | 4-14 s | Same spot, push-in continues to 135 m. | EF0 then EF1 (33 -> 44 m/s). Trees shed branches, cars start sliding. Wind rises. | EF badge pops at each class change, numbers count up. | "Same tornado. Its wind just keeps climbing." |
| 2 | 14-26 s | Camera eases back and up as the funnel widens. | EF2-EF3 (55-67 m/s): roofs and houses fail first, then building chunks fly; first crashes in the sound. | EF2, EF3 pills ("ROOFS GONE"). | "At 60 m/s the first houses go." |
| 3 | 26-38 s | Fred starts walking away (south, camera turns slowly over the shoulder to keep the tornado in frame). | EF4-EF5 (82-100 m/s): downtown blocks break into chunks with windows, cars fly. Roar dominates. | EF4, EF5. Core radius counts up. | "EF5 starts above 90 m/s. Fred can leave. Buildings can't." |
| 4 | 38-48 s | Fred keeps walking, camera pulls back to 215 m, smooth. | Record class 135 m/s, core 60 m. Towers fail. Swath is hundreds of metres wide. | "135 m/s (486 km/h)" held 2 s. | "135 m/s is the strongest wind ever measured near a tornado (Bridge Creek 1999 was about 135 m/s, Doppler on Wheels)." (source check before use) |
| 5 | 48-52 s | Hold on the wreck, wind falls off (tornado fades via strength keys 0). Dip to black 0.8 s. | Debris settles by gravity (Rapier). | HUD fades. | Outro line. |

## Transitions
Single location, no cuts. Start and end with fades (1.5 s in, 0.8 s out). No place change, so no flight needed.

## Sound plan (tied to the strength curve, ducked under VO via SoundBed `sfxGain` in the full cut)
- Wind bed (`wind_rush`) volume 0.06 -> 0.56 with strength; high wind (`v001_wind_high`) fades in from EF1.
- Roar (`v2_rumble`) rises with strength^1.4 (silent when weak, dominant at EF4+).
- Crashes at the real moments structures turn into bodies (huge / medium / small by mass), at least 1.1 s apart.
- Music: low drone from `public/music` under the VO only if the owner wants one.

## Open items for the owner (one at a time)
1. Approve this shot list (or say what to change).
2. Later: narration script (needs your OK before VO is made), thumbnail idea, title.
Not in this video: right-side wind maximum, multiple vortices, hail (not modelled; the VO must not claim them).
