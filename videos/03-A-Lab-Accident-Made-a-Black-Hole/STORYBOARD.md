# Awkward Scale 03: "What If a Coin-Sized Black Hole Appeared on Your Street? (1 Coin to the Solar System)"

**Slug:** `03-A-Lab-Accident-Made-a-Black-Hole` · **Lane:** A ("What if" 3D physics simulation)
**Target runtime:** **~8:40–8:55** (`~525 s`, ~1,220 spoken words at `1.05×` tightened narration via `scripts/narrate.py --final` + `engine/src/lib/pacing.ts`, zero dead air)
**Look:** **Fred's first-person POV** in flat low-poly on **Engine v4** (`SandboxCity` extended with Indian street props, upgraded windowed/roofed `FlatCity`, `attractorField` in `engine/src/physics/fields.ts`, `NearMissLayer`, zero textures). Reusable **Minecraft-style blocky flat low-poly Fred** (`engine/src/three/BlockyFred.tsx`) appears naturally in look-downs, hand reaches, bracing poses, and upward flight as gravity tugs on him.
**Staging:** **5 modular Acts** built, previewed (`0.35×` contact sheets per Act for owner approval before full 1080p `--concurrency=2` render), and stitched via `scripts/assemble.py` (`-14 LUFS` + `-45 dB` silence check) into one **continuous, seamless progression** with zero hard cuts.

---

## Title Options (Option A Scale-Jump Format)
1. **What If a Coin-Sized Black Hole Appeared on Your Street? (1 Coin to the Solar System)** *(Working / Primary — clean, exact scale-jump promise)*
2. **What If a Black Hole Started at 1 Coin and Never Stopped Growing? (1 Coin to the Solar System)** *(Ultra-clear escalation framing)*
3. **What If a Black Hole Appeared on Your Street? (1 Coin to the Solar System)** *(Punchiest short hook)*

---

## Live HUD & Infographic Design (Safe Area: bottom 150 px strictly empty)
Using `MetricHud` (`min={6}`, top-left & top-right columns) + top-center **Black Hole Scale Bar** + animated comparison tags (`y >= 560`) + contextual lower-right gauge (`y >= 560`) + word-highlighted captions strictly above `PLAYER_SAFE_BOTTOM` (`150 px`).

> **Binding Sync Rule:** Every milestone plateau is **held steady on the HUD** while the narrator quotes that figure, ramping smoothly to the next milestone only as the next narration line begins (`sampleKeys` / `sampleLogKeys` plateau pairs).

| Slot | Metric | Progression | Notes |
|---|---|---|---|
| Top-Left Big | **EVENT HORIZON** | `2.97 fm` → `22.0 mm (1 COIN)` → `5.91 km` → `60.0 AU` | Exact Schwarzschild diameter $d_s = 4GM/c^2$; flashes crimson once it reaches `17.7 mm` (`1.0 M⊕`) / `22.0 mm` (`1 ₹1 Coin`) |
| Top-Right Big | **GRAVITY PULL** | `1.7 G` → `1.29×10¹⁴ G` (`AT 2 m / 10 m`) → `0.0006 G → 454 G` (`AT 1–45 AU`) | Tracks `AT 2 m CURB` (`S01–S17`), `AT 10 m REF` (`S18`), and cleanly shifts to `ORBITAL PULL (AT 1–45 AU)` in Act 5 once horizon exceeds `10 m` |
| Left Col #2 | **PUBLIC PROPERTY DAMAGE** | `$0` → `$110T` | **Public property & built infrastructure only — zero lives lost / casualties** |
| Right Col #2 | **EARTHQUAKE EQUIV.** | `M 0.85` → `M 27.6` | Gutenberg–Richter energy equivalent of gravitational disruption (`log10 E = 4.8 + 1.5 M`) |
| Left Col #3 | **SINGULARITY MASS** | `1.0×10¹² kg` → `1.24 M⊕` → `1.0 M☉` → `1.52B M☉` | Shows exact kg + Earth/Moon/Jupiter/Solar mass comparisons (`EVEREST`, `MOON`, `1 EARTH`, `1 SUN`) |
| Right Col #3 | **ACCRETION TEMP** | `27 °C` → `1,644 °C` → `32.7M °C` → `1.54B °C` | Shakura–Sunyaev radiative disk friction temp; Act 1 sub-line highlights **Hawking `356 MW` → Absorption Crossover** |
| Lower Band (`y >= 560`) | **Milestone Tags & Gauges** | Pop in on exact spoken word | Left: benchmark pills (`HAWKING > ABSORPTION`, `ABSORPTION WINS`, `> TSAR BOMBA`, `> 1960 CHILE`, `1 ₹1 COIN = 1.24 EARTHS`, `> SAGITTARIUS A*`). Right: mini-gauges (`HAWKING VS ABSORPTION`, `FRED TIDAL GRADIENT Δg`, `EARTH ROCHE LIMIT`). |

---

## Reusable Engineering Plan (Engine v4)
- **Physics:** `attractorField` (`engine/src/physics/fields.ts`) driving `SandboxCity` destructible pieces (with custom gravitational swirl & break thresholds) + instanced `FlatCity` skyline + orbital debris particles.
- **Indian Avenue Layer:** Extend `SandboxCity` cleanly with flat low-poly Indian avenue props matching `three/Flat.tsx` (`PAL`, `flatMat`): yellow-green **autorickshaws**, striped white/black kerbs, **Sintex-style** rooftop water tanks, striped tea-stall awning, **neem/ashoka** street trees, red octagonal/Indian avenue road signs, twin green/blue municipal bins, and an intact **₹5 / ₹1 coin** resting beside Fred's boots.
- **Blocky Fred (`engine/src/three/BlockyFred.tsx`):** Reusable Minecraft-style flat low-poly Fred (zero textures, pure `PAL` boxes: navy/denim boots & legs, cyan shirt torso, warm peach forearms/hands) mounted in camera/POV space so look-downs show Fred's boots on the asphalt, arm reaches interact with lifting coins & near-misses, and dangling boots frame continuous Act 3 upward flight through the storm deck.
- **Official Map Boundaries:** Every Earth globe in Cold Open, Act 3 orbital ascent over the **Indian subcontinent**, Act 4 Roche breakup, and Act 5 uses `earthTexture()` / `procEarthTexture()` backed exclusively by `engine/src/data/world_ind.json`.
- **Audio Headroom:** Peak SFX / gravitational roar attenuated **15–20% softer** under narration (`SoundBed` + speaking ducking), assembled at `-14 LUFS` with strict `-45 dB` >1 s silence check.

---

## The 5-Act Continuous Structure (Zero Hard Cuts)

### COLD OPEN (`0:00–0:22`, ~22 s) · Climax Hook + Seamless Dive-Rewind
- **Visual:** Orbital POV above Earth (`world_ind.json` India visible beneath swirling plasma). A glowing `22.0 mm` **coin-sized event horizon** (`1.24 Earth masses`) rips tectonic plates and oceans into a blinding `32.7M °C` accretion spiral. HUD flashes crimson: `22.0 mm (1 COIN) · 1.26×10¹³ G · $110T`.
- **Transition:** Continuous rapid **dive-rewind** (zero cuts!) plunging straight back through the reassembling crust, swirling clouds, and Indian skyline rooftops until Fred lands softly at eye level (`y = 1.75 m`) on a sunny Indian city avenue beside an intact **₹5 coin**.

---

### ACT 1 · STREET LEVEL: THE COIN PARADOX & FIRST PULL (`0:22–2:02`, ~100 s) · `1.0×10¹² kg → 1.5×10¹⁵ kg`
**Camera:** Fred's first-person street-level POV (`y = 1.75 m → 4.8 m`), looking down at his blocky boots & the ₹5 coin, then backing smoothly down the Indian avenue (`MG Road`-style boulevard with autorickshaws, sedans, buses, tea stall, neem trees, rooftop water tanks).

| Stage | Mass / Horizon ($d_s$) | Gravity (`@ 2 m`) | Accretion Temp | Public Damage | Visual Phase & Set-Piece |
|---|---|---|---|---|---|
| **Paradox** | `5 g coin` vs `22 mm` | — | `25 °C` | `$0` | Fred looks down at his blocky boots & the `5 g` coin: explains why a `5 g` coin-mass BH explodes in `10⁻²³ s` (`107 kt` / `7.1 Hiroshimas`) while a `22 mm` coin horizon weighs `1.24 Earths`. |
| **S01** | `1.0×10¹² kg` (`2.97 fm`) | `1.70 G` | `27 °C` | `$0` | Hovering `1.6 m` above the road sits a `2 cm` glowing **Hawking-plasma spark (`356 MW`)**. Fred reaches a blocky hand toward it as **₹5 coins, brass keys, dry neem leaves, and street wrappers** lift into orbit (`tidal_Fred = 3.0 G`). |
| **S02** | `8.0×10¹² kg` (`23.8 fm`) | `13.6 G` | `41 °C` | `$4.5K` | Twin green/blue municipal trash bins wobble and spin inward; wooden yard fences and striped tea-stall awnings tear loose. |
| **S03** | `5.0×10¹³ kg` (`148.5 fm`) | `85.1 G` | `137 °C` | `$48K` | **POV NEAR-MISS #1:** A red octagonal **STOP road sign** shears off its post and slices inches across Fred's POV lens into the growing dust halo! |
| **S04** | `3.0×10¹⁴ kg` (`891 fm`) | `510 G` | `587 °C` | `$650K` | **HAWKING vs MASS ABSORPTION CROSSOVER (`1.03×10¹⁴ kg` in rock):** Hawking output drops to `4 kW` as matter capture wins permanently! **POV NEAR-MISS #2:** A sheared **steel streetlight** snaps at its curb bolts and cartwheels past Fred's raised blocky hand. |
| **S05** | `1.5×10¹⁵ kg` (`4.46 pm`) | `2,552 G` | `1,644 °C` | `$5.2M` | Yellow-green **autorickshaws**, red sedans, and orange hatchbacks lift off the asphalt and shatter into a **molten-steel (`1,644 °C`) glowing accretion ring** as Fred steps back & rises to `4.8 m`. |

---

### ACT 2 · NEIGHBORHOOD TO DOWNTOWN: THE ACCRETION FURNACE (`2:02–3:45`, ~103 s) · `8.0×10¹⁵ kg → 5.0×10¹⁸ kg`
**Camera:** Continuous unbroken upward/backward glide (`y = 4.8 m → 28 m → 115 m`) above hollow `SandboxCity` buildings and outer `FlatCity` skyline.

| Stage | Mass / Horizon ($d_s$) | Gravity (`@ 2 m`) | Richter Eq. | Accretion Temp | Public Damage | Visual Phase & Set-Piece |
|---|---|---|---|---|---|---|
| **S06** | `8.0×10¹⁵ kg` (`23.8 pm`) | `13.6K G` | `M 5.58` | `4,304 °C` | `$24M` | Foreground concrete houses lose roof slabs & **black rooftop water tanks** first, then hollow room walls peel slab-by-slab into the white-hot accretion ring; Fred glances down as his blocky boots resist `5.8 G` head-to-toe tidal pull. |
| **S07** | `4.0×10¹⁶ kg` (`119 pm`) | `68.1K G` | `M 6.50` | `10,407 °C` | `$110M` | `12-ton` red & blue city buses launch nose-first; 5–9 storey downtown towers peel top-down as accretion plasma burns nearly **twice as hot as the Sun's surface (`5,500 °C`)**. |
| **S08** | `2.5×10¹⁷ kg` (`743 pm`) | `425K G` | `M 7.40` | `27,585 °C` | `$680M` | **POV NEAR-MISS #3:** A full **blue windowed facade wall + rooftop water tank & antenna** tumbles straight across Fred's POV camera into the blinding torus! |
| **S09** | `2.0×10¹⁸ kg` (`5.9 nm`) | `3.40M G` | `M 8.33` | `85,431 °C` | `$4.2B` | Entire downtown avenue stripped to bare plinths; gravitational energy passes **Tsar Bomba (`50 Mt`)** (`M 8.33`). |
| **S10** | `5.0×10¹⁸ kg` (`14.9 nm`) | `8.51M G` | `M 8.92` | `150,762 °C` | `$18B` | Reaches **Mount Everest's mass (`5×10¹⁸ kg`)** inside a `15 nm` speck; the roadbed and **continental bedrock** crack open beneath the glowing plasma vortex! |

---

### ACT 3 · CRUST, OCEANS & CONTINUOUS ASCENT TO ORBIT (`3:45–5:28`, ~103 s) · `5.0×10¹⁹ kg → 8.0×10²³ kg`
**Camera:** **ZERO HARD CUTS.** Continuous upward flight from `y = 115 m → 1.5 km → 18 km (tropopause) → 75 km → 120 km (Kármán Line) → 900 km` orbit right through dust, storm cloud deck, lightning, and thinning sky!

| Stage | Mass / Horizon ($d_s$) | Gravity (`@ 2 m`) | Richter Eq. | Accretion Temp | Public Damage | Visual Phase & Set-Piece |
|---|---|---|---|---|---|---|
| **S11** | `5.0×10¹⁹ kg` (`148.5 nm`) | `85.1M G` | `M 9.87` | `357K °C` | `$140B` | **Exceeds 1960 Chile Earthquake (`M 9.5`)!** Tectonic crust slabs peel skyward. Fred lifts off the ruined street, **dangling blocky boots** visible as he rises into dense dust. **POV NEAR-MISS #4:** A glowing **crust basalt chunk + twisted steel girder** rockets upward past Fred! |
| **S12** | `8.0×10²⁰ kg` (`2.4 μm`) | `1.36B G` | `M 11.00` | `903K °C` | `$850B` | Fred climbs continuously through **turbulent storm clouds & jagged lightning** (`3 → 18 km`) illuminated from below by the `900,000 °C` magma plume tearing up the crust. |
| **S13** | `1.0×10²² kg` (`29.7 μm`) | `17.0B G` | `M 12.07` | `1.90M °C` | `$4.5T` | Breaking above the clouds into deep-navy stratosphere (`25 → 75 km`): the **Arabian Sea & Bay of Bengal** boil into towering spiral plumes feeding the blazing disk. |
| **S14** | `7.34×10²² kg` (`0.22 mm`) | `125B G` | `M 13.07` | `4.10M °C` | `$19T` | **Crosses Kármán Line (`100 km`) into star-filled space!** Hits **1 Moon Mass**, yet the event horizon is still only `0.22 mm` wide (a **grain of sand**). Below, **official India boundaries (`world_ind.json`)** glow with tectonic fault lines. |
| **S15** | `8.0×10²³ kg` (`2.38 mm`) | `1.36T G` | `M 14.65` | `8.71M °C` | `$48T` | Tectonic plates buckle worldwide into a luminous orbital belt wrapping the Indian Ocean & Eurasia. |

---

### ACT 4 · THE 1-COIN EVENT HORIZON, EARTH SWALLOWED & MOON SHREDDED (`5:28–7:06`, ~98 s) · `5.97×10²⁴ kg → 1.90×10²⁷ kg`
**Camera:** Continuous orbital pullback (`900 km → 35,000 km → 450,000 km`), with occasional peripheral glimpses of Fred's blocky shoulders/hands framing the cosmic collapse.

| Stage | Mass / Horizon ($d_s$) | Gravity Pull | Richter Eq. | Accretion Temp | Public Damage | Visual Phase & Set-Piece |
|---|---|---|---|---|---|---|
| **S16** | `5.97×10²⁴ kg` (`17.74 mm`) | `1.02×10¹³ G` (`@ 2 m`) | `M 18.37` | `25.0M °C` | `$110T` | **1.00 EARTH MASS:** Earth sits well inside the **`16,701 km` Roche limit**! Our planet stretches into a colossal spiral ribbon; accretion core (`25M °C`) outshines the Sun's core (`15M °C`). |
| **S17** | `7.41×10²⁴ kg` (`22.00 mm`) | `1.26×10¹³ G` (`@ 2 m`) | `M 18.46` | `32.7M °C` | `$110T` | **1.24 EARTH MASSES = EXACT 22 mm INDIAN ₹1 COIN HORIZON!** The true black shadow is finally 1 coin wide. **POV NEAR-MISS #5:** A superheated glowing mantle boulder whips past Fred's orbital lens! Earth + all `$110T` of built infrastructure vanish into the coin. |
| **S18** | `1.90×10²⁷ kg` (`5.64 m`) | `1.29×10¹⁴ G` (`@ 10 m`) | `M 20.19` | `135M °C` | `$110T` | **1 JUPITER MASS (`318 Earths`):** Horizon swells to `5.64 m` (city-bus width); tears the **Moon** cleanly out of its `384,400 km` orbit and shreds it into a glowing silver outer ring. |

---

### ACT 5 · SOLAR SYSTEM SWALLOWED & QUIET SUNNY CALLBACK (`7:06–8:50`, ~104 s + 6 s Outro) · `1.99×10³⁰ kg → 3.02×10³⁹ kg`
**Camera:** Continuous interplanetary pullback (`450,000 km → 3 AU → 70 AU`), then gentle cross-dissolve back to the sunny Indian street (`y = 1.75 m`) + `Outro.tsx` (`6 s`).

| Stage | Mass / Horizon ($d_s$) | Gravity Pull | Richter Eq. | Accretion Temp | Visual Phase & Set-Piece |
|---|---|---|---|---|---|
| **S19** | `1.99×10³⁰ kg` (`5.91 km`) | `0.0006 G` (`@ 1 AU`) | `M 24.37` | `406M °C` | **1 SOLAR MASS:** Gauge switches cleanly to **`AT 1 AU ORBIT`**. The `5.9 km` horizon locks into a violent binary dance with the **Sun**, siphoning solar plasma into twin relativistic jets! |
| **S20** | `4.69×10³⁵ kg` (`1.39M km`) | `143 G` (`@ 1 AU`) | `M 26.74` | `819M °C` | **236,000 SOLAR MASSES:** Event horizon equals the **Sun's own diameter**! Mercury and Venus plunge inward; `1 AU` surges to `143 G`. |
| **S21** | `3.02×10³⁹ kg` (`60.0 AU`) | `454 G` (`@ 45 AU`) | `M 27.58` | `1.54B °C` | **1.52 BILLION SOLAR MASSES:** Past **Sagittarius A\*** (`4.3M M☉`), the horizon swells to **`60 AU`** — swallowing Earth's orbit, Mars, Jupiter, Saturn, and reaching **Neptune's orbit**. *(Relativity twist highlighted: horizon surface tide is gentler than a coin black hole's!)* |
| **Callback** | `0.005 kg` (₹5 coin) | `1.0 G` (Earth) | `—` | `25 °C` (`$0`) | Quiet cross-dissolve back to the sunny Indian avenue: Fred's **blocky Minecraft boots** stand beside the untouched **₹5 coin**, intact autorickshaw, red sedan, and bolted steel streetlamp as a neem leaf drifts calmly past. |
| **Outro** | — | — | — | — | Standard `engine/src/kit/Outro.tsx` (`6 s`). |

---

## Verified Sources (for YouTube Description)
- **General Relativity & Schwarzschild Geometry:** $r_s = 2GM/c^2$, Roche fluid disruption limit $d \approx 2.44 R (\rho_{\text{BH}}/\rho_{\text{Earth}})^{1/3}$, photon-sphere capture $\sigma = \frac{27}{4}\pi r_s^2$.
- **Hawking Thermodynamics:** Hawking (1974/1975), $T_H = \hbar c^3 / (8\pi G M k_B)$, $P_H = \hbar c^6 / (15360\pi G^2 M^2)$, $t_{\text{evap}} = 5120\pi G^2 M^3 / (\hbar c^4)$.
- **Accretion Heating:** Shakura & Sunyaev (1973) viscous radiative disk equilibrium $T_{\text{acc}} \propto (3 G M \dot{M} / 8\pi \sigma R^3)^{1/4}$.
- **USGS:** Gutenberg–Richter energy-magnitude relation $\log_{10} E = 4.8 + 1.5 M$; 1960 Chile Earthquake (`M 9.5`).
- **NASA Planetary & Astrophysical Fact Sheets:** Earth mass (`5.9722×10²⁴ kg`), Moon (`7.342×10²² kg`), Jupiter (`1.898×10²⁷ kg`), Sun (`1.9885×10³⁰ kg`, diameter `1.393M km`), `1 AU = 149.6M km`, Sagittarius A* (`~4.3M M☉`).
- **Reserve Bank of India (RBI) & Global Infrastructure:** ₹1 coin (`21.93 mm`) / ₹5 coin (`23.0 mm`, `6 g`); World Bank / McKinsey Global Institute (`~$110T` built physical infrastructure); Natural Earth India-view official boundaries (`world_ind.json`).

## Production & Upload Guardrails
- Narrate via `python scripts/narrate.py videos/03-A-Lab-Accident-Made-a-Black-Hole/SCRIPT.md v003 --final` (tightened zero-dead-air pacing).
- Generate `0.35×` contact sheets per Act (`remotion render --scale=0.35 --every-nth-frame=45` -> ffmpeg `tile=4x3`) for owner approval before full 1080p render.
- Render 1080p Acts with `--concurrency=2` (`5` separate Acts) -> assemble with `scripts/assemble.py` (`-14 LUFS`, `-45 dB` silence check, music/SFX headroom 15–20% softer under speech).
- Build clean `1280×720` diagonal-split thumbnail -> upload **Private** via `scripts/youtube_upload.py` with `containsSyntheticMedia: true`.
