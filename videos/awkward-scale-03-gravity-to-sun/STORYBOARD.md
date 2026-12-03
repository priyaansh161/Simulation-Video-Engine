# awkward-scale-03: "What If Earth's Gravity Climbed Until It Matched the Sun?"
*(working title; alternatives at the bottom)*

**Lane:** Lane A ("What if" simulation) · **Target length:** **8:30 (510 s)** · **Look:** Engine v3 binding style — **first-person POV (Fred)**, flat low-poly code primitives (`PovScene` + `Flat.tsx` `PAL` / `flatMat`), zero textures, zero Mixamo/rigged characters, dense worlds, grass only on grass · **Voice:** George (`narrate.py --final`).

**Owner direction:**
- Earth's surface gravity increases in an **arithmetic progression** every **4 seconds** (`+0.25 g` per tick) from **1.00 g** (`9.8 m/s²`) all the way to the **Sun's surface gravity** (`27.94 g` = `274.0 m/s²`, finishing on `28.00 g`).
- Pure, unbroken real-time clock: **108 ticks × 4 s = 432 s (7:12)** inside an **8:30 (510 s)** total runtime.
- **POV observer:** Fred — invincible, unaffected by gravity, pressure, heat, or vacuum. Starts standing in a normal neighborhood, walks/flies to the coast/ocean, then rises into orbit and zooms out to the inner Solar System.
- **People & animals:** flat low-poly box primitives (same family as `FlatPigeon`, no rigged mannequins) hunching, kneeling, and crunching flat onto the pavement.
- **Water:** simple, toy-diorama / *Bob the Builder*-style stylized animated water — layered flat-shaded low-poly undulating strips & faceted foam blocks (`PAL.blue`, `PAL.glass`, `PAL.white`), zero water textures or heavy fluid sims.

---

## The Rules (stated in the first minute)
1. **Arithmetic progression:** Every **4 seconds**, Earth's gravity climbs by **+0.25 g** (`+2.45 m/s²`) — 108 ticks from `1.00 g` to `28.00 g` (crossing the Sun's `27.94 g` at tick 108).
2. **Fred is invincible:** Gravity, air pressure, heat, falling debris, and space can't touch him, and he can lift off to follow what's happening across Earth and into space.
3. **Everything else is real physics:** Increasing surface gravity by `k` means Earth's effective gravitational mass scales to `k × M_earth` (`numbers.py`). Real biomechanics, atmospheric compression, ocean phase changes, crustal limits, and orbital mechanics.

---

## Standard HUD Layout (Engine v3 binding)
- **Top-left & top-right (`MetricHud`):** Always **4–6 active metrics** (never fewer than 3).
  - Always-on big cards: `EARTH GRAVITY` (`1.00 g` → `28.00 g`, sub: `9.8 → 274.6 m/s²`) and `YOUR WEIGHT (75 kg)` (`75 kg` → `2,100 kg`, switches to `EARTH MASS` in space: `1.0 → 28.0 M⊕`).
  - Stacked under them (phase-switched): `AIR PRESSURE` (`1.0 → 28.0 atm`), `AIR TEMP (COMP.)` (`15°C → 473°C`), `MARIANA DEPTH` (`0.11 → 3.09 GPa`), `MAX MOUNTAIN` (`10,000 → 357 m`), `ESCAPE SPEED` (`11.2 → 59.2 km/s`), `MOON PERIGEE` (`384,400 → 6,989 km`).
- **Tags (`y >= HUD_FREE_TOP`, 560 px):** Benchmark comparison pills (`> JUPITER GRAVITY`, `= 40 m UNDERWATER`, `ICE VI FLOOR`, `> NEPTUNE MASS`, `= SUN SURFACE GRAVITY`).
- **Captions:** Centered bar above `PLAYER_SAFE_BOTTOM` (`bottom: 180 px`).
- **Bottom 150 px:** Strictly empty (YouTube player bar safe zone).
- **Audio:** `SoundBed` continuous music bed (never silent > 1 s), `povCues` physics impacts/booms/footsteps, rising wind/rumble, plus custom tick pulse every 4 s.

---

## Beat-by-Beat Storyboard (8:30 / 510 s)

### COLD OPEN (0:00–0:28) · Climax Hook
- **Visual (POV in high orbit):** Fred floats in space looking at a glowing, scorching Earth wrapped in a brand-new ring of shattered lunar rock. HUD flashes coral: `27.94 g · SUN SURFACE GRAVITY`, `AIR TEMP 473°C`, `MOON: SHATTERED`.
- **Smash cut (0:22):** Bright, sunny flat low-poly neighborhood street (`world="street"`). Pigeons bob on the sidewalk, low-poly neighbors stroll past parked cars and trees. Title card: **WHAT IF EARTH'S GRAVITY MATCHED THE SUN?**

### SETUP & THE RULES (0:28–0:55) · `1.00 g`
- **Visual (POV street, `opts.looks` pan left/right):** Fred stands on the sidewalk looking down at his flat shoes (`PovBody`), then across the busy neighborhood (houses, bus stop, parked cars, trees, pigeons, low-poly pedestrians).
- **HUD:** `1.00 g`, `75 kg`, `1.0 atm`, `15°C`. Countdown pulse: `+0.25 g EVERY 4 SECONDS`. Tick 0 locks in at **0:55**.

### ACT 1 · THE NEIGHBORHOOD BREAKS (0:55–2:31) · `1.00 g → 7.00 g` (Ticks 0–24)
| Video Time | Gravity | Visual Beat (POV on `street` world + custom flat props) | Key Physics & Tag |
|---|---|---|---|
| **0:59** | **1.25 g** | Tick 1 chime. Fred looks up: bright fiery streaks slash across the daytime sky. | **ISS & LEO satellites drop** (`1.025 g` threshold!) · `> LEO DE-ORBIT` |
| **1:03** | **1.50 g** | Pedestrians hunch forward like carrying heavy luggage; a pigeon flaps furiously, barely clearing the curb. | 75 kg feels like **112 kg**; bird flight power `1.84×` |
| **1:11** | **2.00 g** | **Double gravity.** Low-poly pedestrians drop to their knees. Pigeons thump onto the asphalt (physics bounce + small dust puff). | 75 kg = **150 kg**; bird power `2.83×`; `2.0 atm` air |
| **1:19** | **2.50 g** | **Jupiter's gravity (2.53 g).** Parked cars visibly slam down onto their tires/bumpers with physics thuds (`Impact` dust puffs + camera shake). | `= JUPITER GRAVITY` · GPS satellites begin plunging |
| **1:27** | **3.00 g** | Every pedestrian is pinned flat/crunched on the sidewalk; tree branches snap and drop straight down (`PhysBodies` tumbling chunks). | 75 kg = **225 kg**; `3.0 atm` (20 m underwater) |
| **1:43** | **4.00 g** | Air haze thickens and warms; GEO satellites streak down high overhead (`3.76 g`). Fred looks down at motionless crunched neighbors. | **Human blackout (G-LOC) zone** (`4–5 g`); `4.0 atm` = 30 m underwater |
| **1:59** | **5.00 g** | **Wooden roofs buckle and cave in!** FlatHouse roofs fracture into Rapier box debris crashing with camera shake & dust clouds. | 75 kg = **375 kg**; air heats toward **183°C** (adiabatic compression) |
| **2:15–2:31** | **6.00–7.00 g** | Fred launches upward off the collapsing neighborhood (`launch` command + `SpeedStreaks`) and glides fast toward the coastline! | `7.0 atm`; Moon perigee already inside Roche limit (`6.20 g`!) |

### ACT 2 · THE STYLIZED OCEAN & SKYLINE (2:31–3:51) · `7.00 g → 12.00 g` (Ticks 24–44)
- **Visual environment (POV Coastline + Downtown Bay):** Built from flat low-poly primitives — toy-diorama *Bob the Builder*-style layered undulating ocean strips (`PAL.blue` / `PAL.glass` / `PAL.white` foam blocks), a chunky flat-primitive cargo/fishing boat, sandy beach strip, and downtown `FlatBuilding` towers on the shore.
| Video Time | Gravity | Visual Beat (POV gliding low over water → rising past city towers) | Key Physics & Tag |
|---|---|---|---|
| **2:35** | **7.25 g** | Fred skims over the stylized rolling ocean. Waves are racing **nearly 3× faster** (`sqrt(g)`) yet getting slammed noticeably flatter. | `WAVE SPEED ×2.7` · Raindrops fall like gravel |
| **2:51** | **8.25 g** | **Boat mythbuster shot:** Fred circles a chunky flat boat bobbing cleanly at the exact same waterline—until the heavy hull creaks and cracks inward under `8×` water pressure! | **Archimedes check:** `g` cancels out for buoyancy, NOT hull stress |
| **3:07** | **9.25 g** | Stylized coastline visibly pulls back as ocean water compresses under its own weight (revealing bare flat seabed & stranded rocks). | Sea level drops **~225 m** by `10 g` (Tait compressibility) |
| **3:19** | **10.00 g** | **Dive cutaway / HUD coral flash:** Fred looks straight down into the glowing blue trench graphic — `1.10 GPa`! At the Mariana Trench floor, water freezes into solid **Ice VI** at room temperature while surface air blasts past **283°C** (paper ignites!). | `ICE VI OCEAN FLOOR` · `75 kg = 750 kg` · `H_atm = 850 m` |
| **3:35–3:51** | **11.00–12.00 g** | Fred banks toward the coastal skyscrapers: tall `FlatBuilding` towers buckle and pancake into Rapier debris + huge `DeformableSlab` dust clouds + camera shake. | Concrete structures fail; only tiny insects could even twitch |

### ACT 3 · EARTH CRUSHES ITSELF (3:51–5:27) · `12.00 g → 18.00 g` (Ticks 44–68)
- **Visual (POV high-altitude climb):** Fred shoots upward past a flat low-poly mountain range (Himalayan peaks) and punches out of the razor-thin atmosphere into black space (`atmosphere()` sky fade + stars + frost-to-heat edge).
| Video Time | Gravity | Visual Beat | Key Physics & Tag |
|---|---|---|---|
| **4:00** | **12.50 g** | Fred hovers facing a massive flat-primitive mountain peak (Everest-scale). Cracks race across its base and the whole peak slumps downward with seismic rumble and sliding rock blocks. | Max mountain height scales as `1/g` → **< 800 m** (Everest can't stand!) |
| **4:31** | **14.50 g** | Fred climbs just **1 kilometre** up—and the sky is ALREADY pitch black overhead! Earth's atmosphere is squeezed into a thin glowing ribbon hugging the surface (`scale height 586 m`). | `> URANUS MASS (14.5 M⊕)` · `ESCAPE 42.6 km/s` |
| **5:00–5:27** | **16.25–18.00 g** | Fred pulls back into low Earth orbit. Below: a glowing, orange-hazed, compressed Earth crisscrossed by tectonic fault lines and drained continental shelves. | `> NEPTUNE MASS (17.1 M⊕)` · `AIR TEMP 380°C` |

### ACT 4 · THE MOON FALLS (5:27–7:03) · `18.00 g → 24.00 g` (Ticks 68–92)
- **Visual (POV High Orbit):** Flat low-poly Earth (`FlatEarth` style with orange haze glow + red fault lines) fills half the frame; stars everywhere; glowing dashed orbital rings show Earth's expanding **Hill sphere** (`4+ million km`) and **Roche limit** (`50,000+ km`).
| Video Time | Gravity | Visual Beat | Key Physics & Tag |
|---|---|---|---|
| **5:35** | **18.50 g** | Tiny flat-primitive asteroids curve sharply inward from deep space and slam into Earth's atmosphere as bright flashes. | Hill sphere radius nearly **3× wider** (volume `~20×`!) |
| **6:00** | **20.00 g** | Fred pans right (`looks` keyframe) toward the Moon. A glowing cyan orbital arc bends violently from a circle into a razor-sharp plunge straight toward Earth (`perigee 9,856 km`). | `20.0 g` · `ESCAPE 50.0 km/s` · `MOON PERIGEE < 10,000 km` |
| **6:25–7:03** | **21.50–24.00 g** | **Fast-forward projection overlay (`+22 HOURS ORBITAL FALL`)** while gravity keeps ticking live: we watch the flat-faceted Moon dive across the coral Roche limit ring (`53,000 km`), stretch, fracture into hundreds of flat low-poly rock blocks (`PhysBodies` / instanced debris), and smear into a **glowing planetary ring** around Earth while lunar fragments rain fire onto the globe! | `ROCHE LIMIT BREACHED` · **Earth gets Saturn-like rings** |

### ACT 5 · SUN'S GRAVITY & THE INNER SOLAR SYSTEM (7:03–8:07) · `24.00 g → 28.00 g` (Ticks 92–108)
- **Visual (POV Zoom-Out to Inner Solar System):** Fred pulls far back until ringed super-Earth is a bright orb orbiting the glowing flat low-poly Sun alongside Mercury, Venus, and Mars with clean glowing orbital tracks.
| Video Time | Gravity | Visual Beat | Key Physics & Tag |
|---|---|---|---|
| **7:15** | **24.75 g** | Orbital tracks of **Venus** and **Mars** visibly wobble and shift hue as Earth passes by—25–28× stronger gravitational kicks on every close approach! | `PULL ON VENUS & MARS ×25–28` · inner Solar System destabilizing over centuries |
| **7:40** | **26.25 g** | Honest physics check: camera pans to the huge Sun. Even at `26+ M⊕`, Earth is still `0.008%` of the Sun's mass—the Sun barely flinches, holding Earth firmly in orbit. | `0.0084% OF SUN MASS` (Sun stays boss) |
| **8:06–8:07** | **27.94–28.00 g** | **TARGET REACHED (Tick 108):** HUD locks in coral + cyan glow: `27.94 g = SUN SURFACE GRAVITY (274 m/s²)`. Final scorecard sweeps in: `ESCAPE 59.2 km/s (≈ JUPITER)`, `SEAFLOOR 3.09 GPa (ICE VII)`, `AIR 473°C (> VENUS)`, `SEA LEVEL -500 m`, `CLOCKS -0.62 s/yr`. | `= SUN SURFACE GRAVITY` |

### ENDING & CALLBACK (8:07–8:30) · 23 s
- **8:07–8:18:** Quiet hold on the ringed, scorching super-Earth hanging in space. Narrator delivers the closing reflection: *"One hundred and eight ticks. Four seconds each. And a quiet street became a ringed furnace with the pull of a star."*
- **8:18–8:25:** Quiet smash callback to `1.00 g` morning street. A flat pigeon bobs past Fred's shoes. Gravity ticks: `1.00 g`. Still.
- **8:25–8:30:** Mandatory **5 s Awkward Scale Outro** (`engine/src/kit/Outro.tsx`).

---

## Engine Compliance Check (Zero Engine Changes)
- **All new video code** will live strictly inside `engine/src/videos/v003/` (reusing `PovScene`, `povCamera`, `Flat.tsx` `PAL`/`flatMat`, `Physics.tsx`, `Impact.tsx`, `MetricHud`, `SoundBed`, `SpaceKit`, `Text`, `Outro`).
- **No modifications** to any shared engine file (`engine/src/kit/`, `engine/src/three/`, `engine/src/pov/`, `engine/src/physics/`). Only registering the v003 compositions in `engine/src/Root.tsx` when we build.

## Verified Facts & Sources (for description)
- Earth surface gravity `9.80665 m/s²`, mass `5.9722 × 10²⁴ kg`, radius `6,371 km`, escape velocity `11.19 km/s`, Hill sphere `1.50 million km` — NASA Earth Fact Sheet.
- Sun surface gravity `274.0 m/s²` (`27.94 g`), mass `1.9885 × 10³⁰ kg` — NASA Sun Fact Sheet.
- Jupiter surface gravity `24.79 m/s²` (`2.53 g`), escape velocity `59.5 km/s`; Uranus `14.54 M⊕`; Neptune `17.15 M⊕` — NASA Planetary Fact Sheets.
- ISS altitude `~420 km`; GPS `20,200 km`; GEO `35,786 km`; Moon distance `384,400 km`, density `3,344 kg/m³` — NASA Moon Fact Sheet.
- Sustained human +Gz tolerance (greyout `3–4 g`, blackout/G-LOC `4–5 g`) — FAA / NASA Aerospace Medicine.
- Mariana Trench Challenger Deep `10,984 m`, mean ocean depth `3,688 m` — NOAA.
- High-pressure water phases: Ice VI (`~0.9–1.0 GPa` at ~20°C), Ice VII (`> 2.2 GPa`) — NIST / IAPWS water phase diagram.
- Venus surface temperature `~465°C` — NASA Venus Fact Sheet.

## Title Options
1. **What If Earth's Gravity Climbed Until It Matched the Sun?** *(recommended — exact promise, clean scale hook)*
2. **Earth's Gravity Increases Every 4 Seconds Until It Matches the Sun**
3. **What If Earth's Gravity Increased Until It Matched the Sun? (POV Simulation)**

---
# SHOT LIST v2 (world-map build, Acts 1-2) : for owner approval, nothing built yet
Map (metres, forward = -z): Neighbourhood at (0,0); suburb strip z -150..-800; Coast + harbour at z -1000 (beach, dock, 6 boats, buoys, lighthouse); endless ocean beyond z -1100; Downtown on the shore at (+500,-1000); Mountains zone (snow + pine forest) at (-1400,-700) for Act 3.
Camera is always moving: slow dolly, pans, orbits, rises, flights. No hard cuts between places.

## ACT 1 (0:55-2:31) neighbourhood -> flight to the coast
| Time | Fred / camera | World | Carries VO |
|---|---|---|---|
| 0:55-1:03 | Fred stands on the sidewalk. Slow look-around; at 0:59 the camera tilts up 35 deg and holds on satellite streaks, then settles back. Slow dolly forward 1 m/s | Street, pedestrians, pigeons, cars | tick one, 1.5 g |
| 1:03-1:27 | Dolly forward ~2 m/s along the street with small pans left/right at each event: pedestrians hunch, pigeon drops, cars slam (dust + shake from physics), branches fall | same | 2 g, Jupiter, 3 g |
| 1:27-1:43 | Camera eye height sinks as gravity grows (Fred feels it), slow pan across people pinned flat | same, air haze warms | 4 g, blood |
| 1:43-1:59 | Camera tilts up to the geostationary streaks, then pulls back and rotates left to the house row | haze thickens | satellites, 5 g |
| 1:59-2:11 | Orbit 90 deg around the left house while its roof caves in (rubble, dust, shake) | roof collapse (physics) | roofs, heating |
| 2:11-2:25 | LIFT-OFF: camera rises straight up to 150 m (whole neighbourhood visible, flat rubble), then accelerates forward over the suburb strip: speed streaks, fov kick, wind | suburb strip below | six, seven g, "Fred lifts off" |
| 2:25-2:31 | Suburb ends; the coast, harbour and lighthouse come into view ahead; the camera starts descending toward the water | coast appears | ocean |
No cut: the flight continues straight into Act 2.

## ACT 2 (2:31-3:51) coast, ocean, downtown
| Time | Fred / camera | World | Carries VO |
|---|---|---|---|
| 2:31-2:51 | Skims 12 m above the sea at 40 m/s weaving past boats, buoys, lighthouse; waves visibly flatter and faster | harbour + ocean | 7.5 g waves, rain |
| 2:51-3:11 | Slows and orbits the cargo boat (270 deg, rising 8 m); at 3:06 the hull creaks and cracks | boat close-up | Archimedes, hull |
| 3:11-3:19 | Rises and pulls back along the coast: the sea drops, harbour stranded on bare seabed shelf, rocks appear | water level -224 m visual | sea level |
| 3:19-3:35 | Tilts down and descends over the deep water to a glowing blue-white trench floor (Ice VI) while the HUD flashes | ocean + glow patch | Mariana, ice |
| 3:35-3:51 | Climbs and flies east along the shore to downtown (500 m); circles it as 14 towers fold and pancake (physics debris, dust, shake) | downtown | skyscrapers, ants |
Transition to Act 3: from downtown the camera turns west and flies inland over land toward snowy mountains (Act 3 opens already in motion).
