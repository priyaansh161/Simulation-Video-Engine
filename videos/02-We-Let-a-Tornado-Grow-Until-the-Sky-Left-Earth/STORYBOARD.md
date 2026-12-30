# Awkward Scale 02: "What If a Tornado Never Stopped Growing?"

**Slug:** `02-We-Let-a-Tornado-Grow-Until-the-Sky-Left-Earth` · **Lane:** A ("What if" 3D physics simulation)
**Target runtime:** **8:15–8:30** (`~500 s`, ~1,300 spoken words at `1.05×` tightened narration, zero dead air)
**Look:** Flat low-poly first-person POV on **Engine v4** (`SandboxCity` hollow wall-by-wall buildings, upgraded `FlatCity` skyline with flat windows & roofs, dense low-poly `TornadoFX` dust clouds, Rapier `vortexField` physics, zero textures, no mannequin).
**Staging:** **5 modular Acts** built, previewed (contact sheet per Act), and rendered one Act at a time, then joined into one **continuous, seamless progression** with zero jarring biome cuts.

---

## Live HUD & Infographic Design (Safe Area: bottom 150 px empty)
Using `MetricHud` (top-left & top-right columns) + animated comparison tags below `y = 560` + synced captions above the bottom `150 px`:

| Slot | Metric | Progression | Notes |
|---|---|---|---|
| Top-Left Big | **TORNADO SCALE** | `EF 0.0` → `EF 10.0` | Decimal ticker (`EF 0.4`, `EF 1.2`, `EF 3.6`, ...) — turns crimson past `EF 5.0` ("OFF THE SCALE") |
| Top-Right Big | **WIND SPEED** | `105 km/h` → `Mach 1.0` → `11.2 km/s` | Automatically steps units (`km/h` → `MACH` → `km/s`) |
| Left Col #2 | **PROPERTY DAMAGE** | `$0` → `$110T` | **Public property & infrastructure only — zero lives-lost metrics** |
| Right Col #2 | **EARTHQUAKE EQUIV.** | `M 0.5` → `M 14.0` | Gutenberg–Richter energy equivalent of the swirling vortex column |
| Left Col #3 | **FUNNEL WIDTH** | `6 m` → `22,000 km` | Swaps dynamically with real landmarks (`> EL RENO 4.2 KM`, `> EARTH 12,742 KM`) |
| Right Col #3 | **CORE PRESSURE / TEMP** | `1,006 hPa` → `0 hPa` → `62,500 °C` | Switches from **CORE PRESSURE** (`hPa`) in Acts 1–3 to **CORE TEMP** (`°C`) at Mach 1+ friction heating in Acts 4–5 |
| Lower Band (`y=560`) | **Milestone Tags & Mini-Infographics** | Pop in on the exact spoken word | E.g. dynamic pressure bar (`2.3 TONS/m²`), pressure-drop gauge (`< EVEREST SUMMIT`), Richter bar, Earth-vs-Great-Red-Spot silhouette |

---

## The 5-Act Continuous Structure (No World Cuts)

### COLD OPEN (`0:00–0:22`, ~22 s) · Climax Hook + Seamless Rewind
- **Visual:** High-orbit POV hovering above Earth as a glowing, Mach-20 super-vortex wraps the horizon, ripping glowing atmospheric ribbons into space. HUD flashes `EF 9.8 · 32,000 km/h · $88T PROPERTY DAMAGE`.
- **Transition:** Smooth rapid **continuous dive-rewind** (no jump cut!) plunging straight down through the supercell clouds, past skyscrapers reassembling in reverse, right back to eye level on a quiet sunny avenue (`EF 0.0`).

---

### ACT 1 · STREET LEVEL: THE FIRST CRACKS (`0:22–2:00`, ~98 s) · `EF 0.0 → EF 2.0`
**Camera:** First-person street-level POV (`y = 1.75 m → 4.5 m`), backing slowly down Main Avenue as the funnel forms ahead of the intersection. No cuts — continuous handheld sway & wind rumble.
**Real physics:** `SandboxCity` hollow destructible street + Rapier `vortexField`.

| Stage | Wind | Width | Richter Eq. | Property Damage | Visual Phase & Set-Piece |
|---|---|---|---|---|---|
| `EF 0.0` | `105 km/h` | `6 m` | `M 0.54` | `$0` | Crisp sunny morning avenue; narrow swirling dust devil forms at the downtown intersection; leaves & trash rattle. |
| `EF 0.4` | `120 km/h` | `10 m` | `M 1.03` | `$8.5K` | Green/blue trash bins tip and spin up into the low-poly dust collar; yellow center road lines vanish under swirling inflow dust. |
| `EF 0.8` | `136 km/h` | `16 m` | `M 1.48` | `$45K` | Wooden yard fences splinter plank-by-plank; house porch awnings & front doors tear free. **POV NEAR-MISS #1:** A red **stop sign** slices diagonally across the POV camera inches from the lens and rockets into the funnel! |
| `EF 1.2` | `154 km/h` | `26 m` | `M 1.94` | `$260K` | Sky shifts toward overcast slate; pitched suburban roof panels peel off piece-by-piece exposing hollow attic ceilings; chimneys topple. |
| `EF 1.6` | `172 km/h` | `42 m` | `M 2.37` | `$1.2M` | Pine and leafy street trees strip their canopies into a green vortex halo before trunks snap. **POV NEAR-MISS #2:** A sheared **steel lamppost** cartwheels straight toward the POV lens, whips past inches to the right with a metallic whoosh, and vanishes upward! |
| `EF 2.0` | `195 km/h` | `68 m` | `M 2.81` | `$4.5M` | Red sedan, orange sports car, and blue pickup lift cleanly off the asphalt and enter visible orbit inside the churning dust skirt. |

---

### ACT 2 · NEIGHBORHOOD TO DOWNTOWN: HOLLOWING THE BLOCKS (`2:00–3:45`, ~105 s) · `EF 2.5 → EF 5.0`
**Camera:** Continuous, unbroken upward/backward glide (`y = 4.5 m → 24 m → 68 m → 125 m`) rising above the suburban roofs and framing the full downtown avenue + sprawling outer `FlatCity` skyline (with windows & roofs!).

| Stage | Wind | Width | Richter Eq. | Property Damage | Visual Phase & Set-Piece |
|---|---|---|---|---|---|
| `EF 2.5` | `220 km/h` | `115 m` | `M 3.26` | `$18M` | Foreground suburban houses come apart **wall-by-wall** — bare floor slabs & hollow rooms visible for a split second before walls spin away. |
| `EF 3.0` | `252 km/h` | `210 m` | `M 3.78` | `$68M` | Both 12-ton city buses launch nose-first into the boiling dust skirt; traffic lights shear off at the 4-way intersection. |
| `EF 3.6` | `288 km/h` | `420 m` | `M 4.35` | `$290M` | 5–9 story downtown towers begin peeling top-down: rooftop AC units, penthouses, and upper blue/terracotta facade walls strip away exposing hollow interior floor decks. **POV NEAR-MISS #3:** A full **windowed facade wall + red rooftop antenna** tumbles straight across the POV frame! |
| `EF 4.2` | `330 km/h` | `850 m` | `M 4.94` | `$1.1B` | Entire inner city blocks reduced to bare concrete plinths; dense billowing low-poly dust shroud engulfs the lower avenue; storm lightning flickers in the lowered wall cloud. |
| `EF 5.0` | `486 km/h` | `2.1 km` | `M 5.80` | `$3.4B` | Crosses the official **EF5 ceiling**, hits **1999 Bridge Creek–Moore peak wind (`486 km/h`)**, core pressure drops to **`813 hPa`** (beating **Typhoon Tip's `870 hPa` record**), and property damage passes **Joplin 2011 (`$2.8B`)**. Comparison tags stack cleanly on screen. |

---

### ACT 3 · OFF THE CHART: EF6 TO THE SOUND BARRIER (`3:45–5:25`, ~100 s) · `EF 5.5 → EF 7.0`
**Camera:** Seamless continuous climb (`y = 125 m → 650 m → 3.5 km`) looking across the endless outer `FlatCity` skyline as the funnel morphs from a cone into a monstrous multi-vortex city-swallowing wedge.

| Stage | Wind | Width | Richter Eq. | Property Damage | Visual Phase & Set-Piece |
|---|---|---|---|---|---|
| `EF 5.5` | `580 km/h` | `4.3 km` | `M 6.40` | `$12B` | Passes the **2013 El Reno width record (`4.2 km`)**; **3 orbiting satellite sub-vortices** spin around the main funnel wall, carving distinct debris tracks through outer districts. |
| `EF 6.0` | `740 km/h` | `8.5 km` | `M 7.01` | `$42B` | HUD border shifts crimson: **BEYOND OFFICIAL SCALE (EF 6.0)**. Core pressure plunges to **`608 hPa`** (40% vacuum) — infographic shows outward explosive window blowout across skyscrapers. **POV NEAR-MISS #4:** A twisting **steel I-beam & window sash** slices right across the high-altitude POV camera! |
| `EF 6.5` | `980 km/h` | `16 km` | `M 7.58` | `$95B` | **Nuclear Power Plant set-piece** on the metro outskirts: turbine hall strips away & twin steaming cooling towers crumble ring-by-ring, while the NRC-spec 1.2 m reinforced concrete containment dome **holds past EF5** until `4.5 tons/m²` dynamic wind load finally cracks its outer shell. |
| `EF 7.0` | `1,235 km/h` (`Mach 1.0`) | `28 km` | `M 8.06` | `$185B` | **SPEED OF SOUND BROKEN!** A luminous white **Mach condensation collar** snaps around the entire vortex; permanent supersonic shockwave rings radiate across the city; core pressure (`244 hPa`) drops **below the summit of Mount Everest (`337 hPa`)**; property damage surpasses **Hurricane Katrina (`$125B`)**. |

---

### ACT 4 · THE SUPERSONIC HYPER-VORTEX (`5:25–7:00`, ~95 s) · `EF 7.5 → EF 9.2`
**Camera:** Seamless continuous ascent (`3.5 km → 28 km → 120 km` Kármán Line). The sky steadily deepens from bruised storm grey to ink-black space with stars fading in, while the curved horizon of Earth emerges below.

| Stage | Wind | Width | Richter Eq. | Property Damage | Visual Phase & Set-Piece |
|---|---|---|---|---|---|
| `EF 7.5` | `2,150 km/h` (`Mach 1.74`) | `75 km` | `M 8.98` | `$620B` | Faster than **Neptune's supersonic winds (`2,100 km/h`)**; the supercell anvil punches straight through the **tropopause (`18 km`)** into the stratosphere; kinetic energy matches the **2011 Tohoku M 9.0 earthquake**. |
| `EF 8.0` | `3,400 km/h` (`Mach 2.75`) | `220 km` | `M 9.87` | `$2.4T` | **Friction Furnace:** Stagnation air temperature hits **`464 °C`** — matching the **surface of Venus (`465 °C`)**! The lower low-poly dust shroud shifts to glowing molten-amber; core hits near-vacuum (`~0 hPa`); energy exceeds the **largest earthquake ever recorded (1960 Chile, M 9.5)**. **POV NEAR-MISS #5:** In the blackening stratosphere, a **glowing superheated chunk of lofted concrete & rebar** streaks past the POV lens leaving an incandescent ember trail! |
| `EF 8.6` | `6,800 km/h` (`Mach 5.5`) | `850 km` | `M 11.06` | `$8.9T` | Hypersonic continental vortex visible from space; swirling cloud arms curl across an entire coastline as the Coriolis force locks the storm into planetary scale. |
| `EF 9.2` | `13,500 km/h` (`Mach 10.9`) | `2,800 km` | `M 12.15` | `$24T` | Crosses the **Kármán Line (`100 km`)**; shock stagnation temperature (`7,028 °C`) surpasses the **surface of the Sun (`5,500 °C`)**; vortex energy eclipses thousands of Tsar Bombas. |

---

### ACT 5 · PLANETARY UNRAVELING & QUIET CALLBACK (`7:00–8:25`, ~85 s) · `EF 9.6 → EF 10.0 + Ending`
**Camera:** Continuous orbital pullback (`120 km → 26,000 km`), revealing the entire Earth globe engulfed by one incandescent spiral vortex — then a serene dissolve back to the sunny city street.

| Stage | Wind | Width | Richter Eq. | Property Damage | Visual Phase & Set-Piece |
|---|---|---|---|---|---|
| `EF 9.6` | `24,000 km/h` (`Mach 19.4`) | `16,500 km` | `M 13.51` | `$65T` | Vortex diameter surpasses **Earth itself (`12,742 km`)** and **Jupiter's Great Red Spot (`16,350 km`)** — animated scale ring compares both right on screen. |
| `EF 10.0` | `40,320 km/h` (`11.2 km/s`) | `22,000 km` | `M 13.97` | `$110T` | Wind speed hits **Earth's Escape Velocity (`11.186 km/s`)**! Atmosphere, ocean vapor, and pulverized city dust spiral cleanly off the planet into a glowing Saturn-like debris ring around a silent, airless Earth (`$110T` — all human-built infrastructure). |
| Callback | `0 km/h` | `0 m` | `—` | `$0` | Quiet dissolve back to Main Avenue at sunrise: untouched red sedan, yellow cab, intact steel lamppost, a single green leaf rolling gently across the asphalt and stopping. |
| Outro | — | — | — | — | Standard `engine/src/kit/Outro.tsx` (`6 s`). |

---

## Verified Sources (for YouTube Description)
- NOAA / National Weather Service — Enhanced Fujita (EF) Scale wind & damage benchmarks
- NOAA NCEI / NWS — Bridge Creek–Moore (1999, `486 km/h`), El Reno (2013, `4.2 km`), Joplin (2011, `$2.8B`), Typhoon Tip (1979, `870 hPa`), Hurricane Katrina (2005, `$125B`)
- USGS — Gutenberg–Richter seismic energy-magnitude relation (`log10 E = 4.8 + 1.5 M`), 1960 Chile (`M 9.5`) & 2011 Tohoku (`M 9.0`)
- NASA Planetary Fact Sheets — Earth diameter (`12,742 km`), Earth escape velocity (`11.186 km/s`), Venus surface temp (`465 °C`), Neptune winds (`~2,100 km/h`), Jupiter Great Red Spot (`~16,350 km`), Sun photosphere (`~5,500 °C`)
- World Bank / McKinsey Global Institute — Global built infrastructure & real-asset stock estimate (`~$110T` built structures)

## Title Options
1. **What If a Tornado Never Stopped Growing?** *(Primary — clean, exact promise)*
2. **What If a Tornado Climbed Past EF5 to EF10?**
3. **Standing Inside a Tornado That Doubles Until It Tears Earth Apart**
