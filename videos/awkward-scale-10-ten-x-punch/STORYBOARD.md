# Awkward Scale 10: What If Every Punch Got 10× Stronger? (100 J to Planet Killer)
## Storyboard & Visual Plan (Engine v5.3 · 3rd-Person Articulated Minecraft+ Fred)

- **Repo folder:** `videos/awkward-scale-10-ten-x-punch/` | **Asset ID:** `v010`
- **Target runtime:** ~9:00 (`~16,200` frames at 30 fps) across **5 seamless Acts** (zero abrupt cuts, pixel-locked `SEAMS`, zero `"Act N"` overlays, NO burned-in subtitles — export `.srt` for YouTube CC).
- **Narrator:** ElevenLabs **Brandon** (`TN1kP6pZcw9FN1fZzGwC`, `--final` Creator workspace, human-paced mood tags per Gita §3b).
- **Physics source of truth:** `numbers.py` / `numbers.json` (`E(n) = 100 × 10^(n-1)` J for `n = 1..32`, effective punch mass `m_eff = 2.9 kg`, full relativistic kinetic energy $E_k = (\gamma - 1) m c^2$, Hopkinson-Cranz 5 psi blast radii, PREM Earth gravitational binding energy `2.49e32 J`).
- **Simulation rules (100% honest physics, stated on screen):**
  1. Fred cannot be hurt.
  2. Every punch delivers **10× the energy** of the one before it (`100 J → 1,000 QJ`).
  3. **Irregular, story-driven involuntary impulses:** After the first 3 voluntary gym punches destroy the heavy bag, Fred's right arm develops an uncontrollable punch reflex that winds up and fires at **irregular narrative intervals** — right as objects line up in front of him.
  4. **Newton's Third Law Recoil Transport:** Fred runs on foot through his neighborhood (Gym → Tree → Lamppost → Car → Bus). Once his punches exceed his sneaker grip (**Punch #7 on the BEST Bus**), equal-and-opposite **recoil blasts Fred backward through the air** — seamlessly transporting him from residential neighborhood → Downtown Mumbai Skyscrapers → Marine Drive Seawall → out over the Arabian Sea → and finally skyward into orbit for the planetary climax! Zero awkward running across 15 km and zero abrupt cuts.
  5. **Public infrastructure damage only** (`$` counter tracks public property only — zero casualty metrics).

---

## 1. Permanent Engine v5.3 Upgrade: "Minecraft+" Articulated Fred (`engine/src/three/ArticulatedFred.tsx`)

Upgrades Awkward Scale's flat low-poly Minecraft-style protagonist from rigid single-piece limbs to modern 2026 Minecraft-animation articulation while keeping 100% pure flat-shaded boxy geometry (`flatMat`, `PAL`):
- **14 articulated joints:**
  - **Root / Pelvis** (vertical sprint bob, boxing drop-step, lunge lean, aerial tumble/recoil skid)
  - **Waist / Torso twist** (rotates hips & shoulders into jabs, crosses, hooks, and haymakers)
  - **Neck + Cube Head + Blue Cap** with **expressive blocky face** (`calm` → `confused` → `panicked` wide eyes + angled brows + open mouth → `grimace` brace + floating cyan sweat cubes!)
  - **Left & Right Shoulders → Upper Arms → Overlapping Blocky Elbows → Forearms → Clenched Fists** (distinct thumb blocks, glowing cyan wristwatch on left wrist, and **red cloth boxing hand-wraps** that burn/shred off into glowing strips right at **Punch #5 — Mach 2.4 Sonic Boom**!)
  - **Left & Right Hips → Thighs → Blocky Knees → Shins → Sneakers** (high knee bend & heel kick for panic sprinting; planted wide boxing stance for heavy strikes; windmilling legs during recoil launches!)
- **Procedural kinematics (`punchKinematics.ts`):**
  - `jab`, `cross`, `hook`, `haymaker` (anticipation coil → hip/torso twist → explosive elbow snap → impact hitstop → recoil kickback)
  - `fightArm` (Fred grabs his own right wrist with his left hand, digging his heels in as his right arm involuntarily cocks back anyway!)
  - `panicSprint` (forward-leaning sprint with pumping bent elbows, high knees, and terrified glances back over his shoulder)
  - `recoilFlight` & `skidLand` (equal-and-opposite Newton's 3rd law backward launch through the air, sneaker dust skid landing!)
- **Prototype gate:** Render a 4-second 3rd-person showcase clip (`V010-FredTest`: boxing punch with impact frame & shockwave → panic sprint → fighting own arm → recoil launch) for owner approval BEFORE animating Acts 1–5.

---

## 2. Live HUD Layout (Safe Area: Top-Left & Top-Right, Bottom 150 px Empty)

- **Top-Left Column:**
  - `PUNCH #` (big rolling counter: `#1` → `#32`, flashes coral on impact)
  - `PUNCH ENERGY` (strictly in Joules with stepping SI prefixes: `100 J → 1 kJ → ... → 1,000 QJ`, plus TNT equivalent sub-label)
- **Top-Right Column:**
  - `FIST SPEED` (`30 km/h → 945 km/h → Mach 2.4 → Mach 766 → 69.1% c → 99.9999...% c`)
  - `SHOCKWAVE RADIUS` (`0.3 m → 2.9 m → 133 m → 28.5 km → GLOBAL`)
  - `PUBLIC DAMAGE` (`$0 → $1,200 → $480,000 → $410M → $140T → ALL OF IT`)
- **Comparison Tag Pill (`y >= 560`):** Pops on exact spoken word (`> ELITE HEAVYWEIGHT`, `> MACH 2.4 SONIC BOOM`, `> 2× MOAB`, `> 1.6× HIROSHIMA`, `> 4.8× TSAR BOMBA`, `> 2.4× CHICXULUB`, `> 4× EARTH BINDING ENERGY`).

---

## 3. Escalating Impact Frames & Visible Shockwave Kit (`kit/ImpactFrame.tsx` + `three/ShockwaveFX.tsx`)

### Gradual Anime Impact-Frame Ladder (`kit/ImpactFrame.tsx` — Gita §3a)
Uses a live high-contrast graphic silhouette pass over the actual 3D canvas (so Fred's real punching silhouette and the target turn into stark manga ink art on contact) layered with radial speed spikes, jagged shock cracks, and brand cyan (`#7FE9FF`) / coral (`#FF5A6E`) shatter wedges — luminance-balanced so every frame cleanly passes `check_motion.py`:
- **Punches #1–#4 (Heavy Bag ×3, Street Tree):** **None (`intensity = 0`)** — pure crisp 3D physical impact.
- **Punches #5–#6 (Mach 2.4 Lamppost, Parked Sedan):** **Sonic Boom & Shockwave Dome debut (`intensity = 0` impact frame)** — glowing **Mach vapor cone** wraps Fred's fist, red hand-wraps shred into embers, translucent shockwave dome blows out storefront glass; keeping impact frames in reserve until the bus makes them hit way harder!
- **Punch #7 (100 MJ — 11-Ton BEST Red Bus): TIER 1 — LOW INTENSITY (`intensity = 0.35`, 1 frame)** — The **very first anime impact frame!** Brief semi-translucent high-contrast ink flash + subtle radial speed spikes right as the bus launches forward and recoil blasts Fred backward out of the neighborhood!
- **Punches #8–#9 (Corner Building & 28-Story Skyscraper): TIER 2 — MEDIUM INTENSITY (`intensity = 0.55 → 0.68`, 2 frames)** — Sharper black-on-white manga silhouette + electric cyan burst spikes + 1-frame hitstop!
- **Punches #10–#12 (Marine Drive Seawall & Arabian Sea): TIER 3 — HIGH INTENSITY (`intensity = 0.80`, 2–3 frames)** — High-contrast ink silhouette + cyan/coral geometric shatter rays over our upgraded Engine v5.2 sculpted ocean crown!
- **Punches #16–#17 (Relativistic Fusion & 4.8× Tsar Bomba): TIER 4 — EXTREME SAKUGA (`intensity = 0.92`, 3 frames + 2-frame hitstop)** — Full manga silhouette → blazing cyan/coral plasma cross-shatter → white-hot release bloom!
- **Punches #23 (Chicxulub) & #32 (Planet Killer): TIER 5 — MAXIMUM CLIMAX (`intensity = 1.00`, 4 frames + 2-frame hitstop)** — Full multi-beat sakuga sequence ripping across the entire frame as Earth shatters!

### Visible Shockwaves (`three/ShockwaveFX.tsx`)
1. **Air Ring & Debris** (#1–#4): Crisp faceted ring, leather stuffing burst, flying wood splinters & leaves.
2. **Mach Vapor Cone & Translucent Shockwave Dome** (#5–#12): Expanding cyan-white refractive shock dome with glowing rim + radial ground dust wave + Mach cone around Fred's forearm above `343 m/s`.
3. **Engine v5.2 Upgraded Fluid & Ocean Crown** (#10–#13): Sculpted translucent seawater crown-curtain splash + 1,300 ballistic droplets (`ReboundingOceanFX` / `CrownSplashFX`) across our horizon-wide 3D Arabian Sea & `ArabianSeaBoats`.
4. **Relativistic Fusion & Planetary Shatter** (#16–#32): Blue-white nuclear-fusion plasma cone, `CrustAndSkyFX` orange magma fissures across India (`world_ind.json`), globe-wrapping cloud shockwave ring, ocean vaporization steam shell, and full `EarthRocheBreakup` shatter sphere.

---

## 4. Act-by-Act Shot Breakdown (Zero-Cut Continuous World + Recoil Transport)

### Act 1 — Cold Open & The Boxing Gym (`0:00 – 1:48`, Punches #1–#3)
- **0:00 – 0:18 (Flash-Forward Cold Open):** Orbital 3rd-person shot — Fred floats braced against a cracking Earth as Punch #32 (`1,000 QJ`) fires with a 4-frame sakuga climax! Blinding shockwave shatters Earth → crisp cyan rewind back to Earth.
- **0:18 – 0:48 (Indian Neighborhood Boxing Gym, `GymV010.tsx`):** Sunlit brick gym with open roller shutter looking straight onto the live `MumbaiStreet` (trees, lampposts, chai stall, cars already visible outside — zero seam pop!). 45 kg red-black leather heavy bag on a ceiling steel chain. Fred in 3rd-person boxing stance wearing sky-blue polo, cyan cap, wristwatch, and red cloth hand-wraps.
- **0:48 – 1:34 (Punches #1, #2, #3 — `100 J → 1 kJ → 10 kJ`):**
  - **#1 (`100 J`, `30 km/h`):** Normal warm-up jab; bag barely sways.
  - **#2 (`1 kJ`, `95 km/h`):** Elite heavyweight cross; bag snaps sideways, steel chain screeches; Fred steps back slightly from the recoil.
  - **#3 (`10 kJ`, `299 km/h`):** `95 kN` (~9.7 metric tons force) shears the ceiling bolt, bursts the leather bag, and rockets it straight through the brick gym wall into daylight!
- **1:34 – 1:48 (The Realization):** Fred stares wide-eyed at the hole in the wall — then feels his right elbow cock back all by itself! He grabs his wrist with his left hand, loses the tug-of-war, and sprints out the open shutter onto the sunlit Mumbai street.

### Act 2 — Neighborhood Panic Sprint & First Recoil Launch (`1:48 – 3:55`, Punches #4–#7)
- **1:48 – 2:16 (Punch #4 — `100 kJ`, `945 km/h` — Street Tree):** Fred sprints down the neighborhood sidewalk (`MumbaiStreet`); shoulder locks mid-stride right beside a thick banyan/neem tree → shears the 40 cm trunk clean in half in a cloud of bark splinters and green leaves!
- **2:16 – 2:50 (Punch #5 — `1 MJ`, `Mach 2.4` — Steel Lamppost + FIRST SONIC BOOM!):** Fred clutches his right arm while running; it rips free beside a steel streetlamp. Fist breaks **Mach 2.4** (`2,990 km/h`): glowing **Mach vapor cone** flashes around his arm, **red boxing wraps shred into embers**, a 2.9 m shockwave blows out shop windows, lamppost snaps like a javelin, and recoil skids Fred back 2 meters across the asphalt!
- **2:50 – 3:20 (Punch #6 — `10 MJ`, `Mach 7.7` — Parked Sedan):** Hypersonic! Fred dashes into the road; arm fires into an empty parked sedan. A 6.2 m translucent shockwave dome flips the 1.5-ton car 40 m down the road while Newton's third law skids Fred backward 8 meters in smoking sneakers!
- **3:20 – 3:55 (Punch #7 — `100 MJ`, `Mach 24.2` — 11-Ton BEST Red Bus · FIRST IMPACT FRAME [LOW] + RECOIL LAUNCH!):** Orbital fist velocity (`8.3 km/s`)! Right beside an 11-ton red BEST bus, Fred's arm swings — **FIRST SUBTLE IMPACT FRAME (`intensity 0.35`, 1 frame)!** Air flashes incandescent white, a 13 m blast front sends the bus cartwheeling forward, **AND equal-and-opposite recoil finally breaks Fred's footing, launching him hurtling backward through the air over the neighborhood rooftops straight toward Mumbai's downtown skyscraper district!**
- **[SILENT SPECTACLE PAUSE #1 — 3.8 s]:** Smooth continuous aerial follow-cam tracks Fred sailing backward in disbelief over the windowed `MumbaiCitySurrounds` toward the gleaming glass towers ahead while the bus shockwave dust drifts below!

### Act 3 — Recoil Across Downtown Skyscrapers to the Arabian Sea (`3:55 – 5:40`, Punches #8–#12)
- **3:55 – 4:25 (Punch #8 — `1 GJ`, `Mach 76.6` — 3-Story Corner Building · IMPACT FRAME TIER 2 [MED]):** Fred skids down onto a wide downtown avenue (`MumbaiLandmarks` skyline towering around him!), scrambles upright — and his elbow snaps straight into the corner column of a 3-story concrete building! **Medium 2-frame impact flash (`0.55`)**, 29 m shockwave shatters the building into masonry chunks & glittering glass (`DestructibleWorld`), and **recoil slides Fred backward across the boulevard straight toward the lobby of a 28-story skyscraper!**
- **4:25 – 4:55 (Punch #9 — `10 GJ`, `Mach 242` — 28-Story Skyscraper · IMPACT FRAME TIER 2+ + COASTAL RECOIL FLIGHT!):** `2.4 tons TNT`! Involuntary haymaker clips the skyscraper's base column — **2-frame impact burst (`0.68`)**, 62 m shockwave clears the street as the tower tilts into dust, **AND the colossal recoil rockets Fred high backward across South Mumbai past `AntiliaTower` and `GatewayOfIndia`, dropping him straight onto the Marine Drive Seawall overlooking the Arabian Sea!**
- **4:55 – 5:15 (Punch #10 — `100 GJ`, `Mach 766` — Marine Drive Seawall · IMPACT FRAME TIER 3 [HIGH]):** Fred hits the concrete tetrapod seawall (**2× MOAB**!). **High-intensity 2-frame sakuga burst (`0.78`)**, 133 m shockwave throws a 90 m curtain of spray skyward — **and recoil skips him straight out over the gleaming Engine v5.2 Arabian Sea!**
- **5:15 – 5:40 (Punches #11 & #12 — `1 TJ → 10 TJ`, `0.88% c` — Arabian Sea Crown Crater & SKYWARD LAUNCH!):** Skimming/bracing over the harbor water (past `ArabianSeaBoats`), Fred's arm punches **downward** into the Arabian Sea — **3-frame sakuga impact (`0.82`)**, flash-vaporizing hundreds of tons of seawater into our sculpted translucent **v5.2 crown-curtain splash + 1,300 ballistic droplets** — and the massive downward shock recoil **blasts Fred continuously skyward above Mumbai Harbor**, launching seamlessly into our zero-cut `PlanetPullOut` ascent!
- **[SILENT SPECTACLE PAUSE #2 — 4.0 s]:** Deep hydro-shockwave roar as Fred and the camera rise smoothly together above the towering Arabian Sea water crown and Mumbai coastline!

### Act 4 — Skyward Recoil, Relativistic Fusion & India From Orbit (`5:40 – 7:25`, Punches #13–#23)
*(Unbroken `PlanetPullOut` altitude climb `1.8 km → 18,500 km` over official `world_ind.json` India coastlines — each downward punch's recoil pushes Fred higher into the thinning stratosphere and low Earth orbit!)*
- **5:40 – 6:05 (Punches #13–#15 — `100 TJ → 10 PJ`, `2.8% c → 26.9% c`):**
  - **#13 (`100 TJ`, `1.6× Hiroshima`):** Towering mushroom plume & 1.3 km shockfront over Mumbai Bay.
  - **#14 (`1 PJ`) → #15 (`10 PJ`, `2.4 Mt TNT`):** Coastal blast ring → Western Ghats mountain ridge shaved flat as recoil rockets Fred past 40 km into the purple stratosphere!
- **6:05 – 6:40 (Punches #16 & #17 — `100 PJ → 1 EJ`, `69.1% c → 97.8% c` — RELATIVISTIC FUSION & 4.8× TSAR BOMBA · IMPACT FRAME TIER 4 [EXTREME]!):**
  - **#16 (`100 PJ`, `69.1% c`):** Air molecules slam into Fred's knuckles at 360 MeV per nucleon — **atmospheric nuclear fusion** erupts in a blue-white plasma cone!
  - **#17 (`1 EJ`, `97.8% c`, `4.8× Tsar Bomba`):** **3-frame extreme sakuga impact (`0.92`) + 2-frame hitstop!** 28.5 km plasma shockfront lights up western India from 200 km altitude as recoil carries Fred clean out of the atmosphere into low Earth orbit!
- **6:40 – 7:25 (Punches #18–#23 — `10 EJ → 1 YJ`, `99.97% c → γ = 3.8×10^6`):**
  - **#18–#19 (`10 EJ → 100 EJ`):** Magnitude 9.5+ energy cracks the Indian tectonic plate (`CrustAndSkyFX` orange magma fissures radiating across the peninsula!) and blasts a glowing column of air into space.
  - **#20–#22 (`1 ZJ → 100 ZJ`):** Surpasses all annual global human energy (`0.6 ZJ`), stripping cloud decks in a globe-wrapping shock ring.
  - **#23 (`1 YJ`, `2.4× Chicxulub Dinosaur-Killer` — IMPACT FRAME TIER 5 [MAX]):** **4-frame sakuga burst (`0.96`)!** Colossal molten ejecta plume shoots into orbit as recoil floats Fred out to `18,500 km` full-globe view!
- **[SILENT SPECTACLE PAUSE #3 — 4.0 s]:** Deep orbital hum as the glowing cloud shock ring wraps smoothly around the entire curved hemisphere of Earth!

### Act 5 — Planet Killer & Quiet Gym Callback (`7:25 – 9:05`, Punches #24–#32)
- **7:25 – 8:05 (Punches #24–#31 — `10 YJ → 100 QJ`):** Floating helplessly in space at `22,000–28,000 km` right in front of the fracturing planet, Fred's right arm fires its unstoppable final crescendo:
  - **#24–#26 (`10 YJ → 1 RJ`):** Global firestorm → `1 RJ` turns 27% of Earth's oceans into a blinding steam veil.
  - **#27 (`10 RJ`, `2.7× ocean vaporization energy`):** Every drop of ocean boils away and the atmosphere strips cleanly into space!
  - **#28–#30 (`100 RJ → 10 QJ`):** Global magma ocean → mantle fractures → glowing tectonic continents lift off into space!
  - **#31 (`100 QJ`, `40% Earth binding energy`):** The planet splits wide open along glowing equatorial rifts... as Fred's right elbow cocks back one final time.
- **8:05 – 8:35 (Punch #32 — `1,000 QJ = 10^33 J`, `4.0× Earth PREM Binding Energy` — PLANET KILLER · IMPACT FRAME TIER 5 [1.00]!):**
  - Slow-motion wind-up (`ArticulatedFred` hero silhouette against the fractured planet, `γ = 3.84 × 10^15`).
  - **IMPACT!** Full **4-frame maximum-intensity sakuga climax (`1.00`)** → blinding white-cyan shockwave sphere blasts straight through Earth's iron core and **shatters the entire planet** (`EarthRocheBreakup`) into a luminous expanding ring of molten shards against the Milky Way starfield!
- **[SILENT SPECTACLE PAUSE #4 — 4.5 s]:** Quiet cosmic hum as the shattered remnants of Earth drift softly across the stars.
- **8:40 – 8:58 (Quiet Comedic Callback — Back in the Gym):**
  - Soft cyan light-flash rewinds us back to the peaceful sunlit neighborhood boxing gym.
  - The heavy bag sways gently, completely intact. No hole in the brick wall.
  - Fred stares cautiously at his right fist... slowly unwraps the red cloth... sets it neatly on the wooden bench... takes three careful backward steps away from the bag... and quietly slips out the door.
- **8:58 – 9:05 (Outro Card):**
  - `<Outro line="NEXT: WHAT IF THE SUN KEPT GETTING BIGGER?" stingVolume={0.48} />`
  - Closing tagline: *"Awkward Scale. Simulations where reality gets pushed... until it gets awkward."*
