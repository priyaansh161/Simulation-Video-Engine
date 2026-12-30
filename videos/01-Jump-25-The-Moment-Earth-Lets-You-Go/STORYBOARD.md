# Video 001: "What If Every Jump Took You Twice as High?"
*(working title; alternatives at the bottom)*

**Lane:** "What if" simulation · **Target length:** 9–10 min · **Look:** 3D (Remy), textured 2D HUD, globe/space scenes · **Voice:** our designed narrator (Creator workspace)
**Owner direction:** don't stop at Earth. After the last Earth jump, land on the Moon and keep hopping (planets → beyond the Solar System → nebula) to build curiosity and length.

## The rules (said in the first 30 seconds)
1. **Every jump has twice the energy of the one before.** Jump 1 = a normal 0.5 m hop.
2. **You can't be hurt.** Not by landings, heat or vacuum.
3. **Everything else is real physics:** real gravity on every world, real distances, and Einstein's relativity near light speed.
(On Earth, double energy ≈ double height until gravity weakens with altitude. Numbers come from `physics.py`.)

## Pacing (per the owner's feedback: let it breathe)
Each milestone gets: **setup → the jump → the view or consequence → a beat of quiet** before the next. Calm stretches (hang time, the view from the top, space travel) alternate with spikes (landings, booms, departures). Roughly one milestone every 20–40 s, never back-to-back tags.

---

## COLD OPEN (0:00–0:30) · hook from the climax
- Black. A heartbeat. Remy floating in silence before a **glowing nebula**, Earth nowhere in sight. HUD: `JUMP 70 · 99.99999999% LIGHT SPEED`.
- VO: *"This is jump number seventy. A few minutes ago, by my clock, I was standing on a sidewalk."*
- Smash cut to a quiet morning street. Remy on the pavement. VO: *"Let's go back to jump one."*

## ACT 1 · THE CITY (0:30–3:10): jumps 1–12
| Jump | Height | Beat (visual) | Real-world comparison |
|---|---|---|---|
| 1 | 0.5 m | A normal hop. Nothing happens. Pigeon unimpressed. | average adult vertical jump |
| 2–3 | 1 → 2 m | Clears a parked car | car ≈ 1.5 m |
| 4 | 4 m | Over a bus; passengers look up | double-decker ≈ 4.4 m |
| 5 | 8 m | Rooftop of a 2-storey house; dog barks | |
| 7 | 32 m | Eye-level with a 10th-floor office worker mid-coffee | |
| 9 | 128 m | Over **Qutub Minar** (72.5 m) | Indian landmark |
| 11 | 512 m | Above the **Eiffel Tower** (330 m) | |
| 12 | 1.02 km | Above the **Burj Khalifa** (828 m) · **landing = small earthquake** | first "landing impact" stat |

- HUD: `JUMP #`, `HEIGHT`, `TAKE-OFF SPEED`, `HANG TIME`, `LANDING ENERGY (tons of TNT)`.
- Calm beat: at the top of jump 12, the city at sunrise below. Wind only.

## ACT 2 · THE SKY (3:10–5:00): jumps 13–24
| Jump | Height | Beat | Comparison |
|---|---|---|---|
| 15 | 8.2 km | Nearly Everest height · breath fogs, frost on eyebrows | Everest 8,849 m |
| 16 | 16.4 km | **Above airliners** (cruise 10–12 km); a plane passes *below* | |
| 18 | 66 km | Past Felix Baumgartner's 2012 record jump (39 km); sky turns black at noon | |
| 19 | 134 km | **Crosses the Kármán line (100 km): officially in space** | |
| 21 | 571 km | Higher than the **ISS** (~420 km); astronaut waves | |
| 24 | **12,241 km** | Earth becomes a ball below · hang time ≈ hours · landing = city-sized crater gag ("can't be hurt") | |
- Hook line before jump 25: *"Here's the problem. The next jump is too strong for Earth to pull you back."*

## ACT 3 · LEAVING HOME (5:00–6:30): jump 25 → the Moon
- Jump 25: **12.8 km/s**, faster than Earth's **escape velocity (11.2 km/s)**. The HUD shows `ESCAPE` in red.
- The globe pulls away (the India shot lives here: *"India, 1.46 billion people, all of them now behind you"*).
- Travel stat: time to the Moon (hours, from physics.py). **Landing on the Moon:** dust in slow motion, 1/6 gravity.
- Calm beat: Earthrise over the lunar horizon.

## ACT 4 · ISLAND-HOPPING THE SOLAR SYSTEM (6:30–8:10)
| Jump | From → to | Beat |
|---|---|---|
| 26 | Moon → **Mars** | 18 km/s · red dust landing · Olympus Mons |
| 27 | Mars → **Europa** | *"Jupiter has no ground, so you land on its icy moon."* Jupiter fills the sky |
| 28 | Europa → **Titan** | Saturn's rings · orange haze · methane lakes |
| 29 | Titan → beyond | **51 km/s: faster than the Sun's escape speed out there.** You leave the Solar System |
- Each hop: departure → long quiet cruise (time-skip HUD: days and months pass) → landing.

## ACT 5 · INTO THE GALAXY (8:10–9:20)
- Montage: hopping across comets in the far Oort cloud (jumps 30–45); speed climbs to 4% of light.
- **Proxima Centauri b** (4.24 light-years): a red sun.
- Jumps 50 → 55 → 70: 24% → 86% → 99.99999999% of light speed (time slows ×32,000). Stars bunch ahead and turn blue.
- Arrive at the **nebula** (the cold-open shot, now earned).

## ENDING (9:20–9:50)
- Remy turns around: the Milky Way. Earth is a dot you can't see. On Earth, thousands of years have passed.
- VO: *"Seventy jumps. It started with half a metre."*
- Quiet callback: the sidewalk on Earth, the pigeon still there.
- **Awkward Scale outro** (mandatory).

---

## New engine pieces needed
- Daytime city with landmarks (Qutub Minar, Eiffel, Burj as simple low-poly silhouettes), a bus, cars, a plane, a pigeon
- Sky gradient by altitude (blue → black), clouds layer, Earth curvature
- Space scenes: Earth (reuse globe, 3D), Moon surface, Mars, Europa+Jupiter, Titan+Saturn (NASA / Solar System Scope CC-BY textures)
- Starfield + relativistic Doppler and aberration effect, nebula volume (glowing particle cloud)
- Remy animations: **jump**, **landing**, **floating**/falling (new Mixamo downloads)
- HUD v2: jump number, height, speed, hang time, landing energy, travel time, time dilation

## Facts to verify before scripting (sources in description)
Qutub Minar 72.5 m · Eiffel 330 m · Burj Khalifa 828 m · Everest 8,849 m · airliner cruise 10–12 km · Baumgartner 38.97 km (2012) · Kármán line 100 km · ISS ~420 km · escape velocities (NASA fact sheets) · Proxima Centauri 4.24 ly · India population 2025 (World Bank)

## Title options
- What If Every Jump Took You Twice as High?
- I Doubled My Jump Until I Left the Galaxy
- What If You Could Jump Twice as High Every Time?
