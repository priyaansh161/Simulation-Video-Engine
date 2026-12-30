# Awkward Scale 10: What If Every Punch Got 10× Stronger? (100 J to Planet Killer)
## Storyboard & Direction Plan (Engine v5.4 · DIRECTION_GITA Compliant)

- **Repo folder:** `videos/10-Punch-32-Was-Four-Times-Stronger-Than-Earth/` | **Asset ID:** `v010`
- **Target runtime:** ~9:00 (`~16,200` frames at 30 fps) across **5 seamless Acts** (continuous world progression + intentional multi-angle `Director` cuts, pixel-locked Act seams, zero `"Act N"` overlays, NO burned-in subtitles — export `.srt` for YouTube CC).
- **Narrator:** ElevenLabs **Brandon** (`TN1kP6pZcw9FN1fZzGwC`, `--final` Creator workspace, speed `1.0`, mood tags active, immersive 2nd-person `"you"` through Fred's body, ~85 wpm per `DIRECTION_GITA §6`).
- **Physics source of truth:** `numbers.py` / `numbers.json` (`E(n) = 100 × 10^(n-1)` J for `n = 1..32`, `m_eff = 2.9 kg`, exact relativistic kinetic energy $E_k = (\gamma - 1) m c^2$, Hopkinson-Cranz 5 psi blast radii, ocean boil `3.64 RJ`, PREM Earth binding energy `2.49e32 J`).

---

## 1. Engine v5.4 World Look, Character & VFX Rules (`DIRECTION_GITA.md`)
- **Vibrant Sunlit World (NEVER dim or muddy):** Built on `worlds/CinematicCity.tsx` (`flavor="mumbai"`, integrated `TimesSquarePlaza` down `-Z`, ZERO floating parapet slabs!), `three/WorldMood.tsx` (`WORLD_MOODS.sunlitPop` → `goldenPop` → `applyAutoExposure` on nuclear/fusion flashes), `surfaceMat` PBR tiers (`paint`, `glass`, `asphalt`, `metal`, `foliage`, `litWindow`), and `<PostFX grade ... />`.
- **Articulated "Minecraft+" Fred (`three/ArticulatedFred.tsx`):** 14 blocky joints (overlapping elbows & knees, waist twist, expressive face + sweat drops, glowing cyan watch, shreddable red hand-wraps) upgraded with `surfaceMat` tiers.
- **Cone-Free, Bubble-Free Smooth Volumetric Shockwaves (`three/ShockwaveFX.tsx` + `three/CinematicVFX.tsx`):**
  - **ZERO cones and ZERO lingering milky bubbles!** Fast 0.36 s whisper-thin atmospheric pressure ripple + crisp dual ground shockwave rings.
  - Directional boundaryless domain-warped FBM billowing ground dust wave (`VolumetricDustRing`), additive glow-sprite sparks, and dynamic blast `<pointLight>`.
  - High-energy strikes (#8+) pair with Engine v5.4's displaced fiery `RadiantBlastDome`, `VolumetricSmokeColumn`, `StylizedFlame`, and `EmberSwarm`.
- **Gradual 5-Tier Anime Impact-Frame Ladder (`kit/ImpactFrame.tsx`):**
  - **#1–#6 (Gym Bag ×3, Tree, Mach 2.4 Lamppost, Sedan):** No impact frame (`0.00`) — pure sunlit 3D physics + cone-free shockwave debut!
  - **#7 (11-Ton BEST Red Bus):** **Tier 1 — LOW (`0.38`, 1 frame)** — very first subtle ink pop!
  - **#8–#9 (Corner Building & 28-Story Skyscraper):** **Tier 2 — MEDIUM (`0.55 → 0.68`, 2 frames)**.
  - **#10–#12 (Marine Drive Seawall & Arabian Sea):** **Tier 3 — HIGH (`0.78 → 0.82`, 2–3 frames)**.
  - **#16–#17 (Relativistic Fusion & 4.8× Tsar Bomba):** **Tier 4 — EXTREME (`0.92`, 3 frames)**.
  - **#23 (Chicxulub) & #32 (Planet Killer):** **Tier 5 — MAX CLIMAX (`0.96 → 1.00`, 4 frames)**.
- **Clean Borderless `MinimalHud` + In-World `DiegeticScreen`:**
  - Top-left: `PUNCH #N · ENERGY (J)` + TNT equivalent (`MinimalHud`, subtle translucent scrim — keeps 96% of the frame pure cinema!).
  - Top-right: `FIST SPEED · BLAST RADIUS` + `PUBLIC DAMAGE ($)` (public infrastructure only — zero casualties!).
  - Inside the 3D world: commuters' `SmartphoneScreen`, `TrafficSignalPost`, flush `PlazaBillboard`, and full `TimesSquarePlaza` (`normal` → `aerial` → `alert` → `nosignal`).

---

## 2. Hook & 5-Act Directed Breakdown (Multi-Angle Cuts + Continuous Progression + Recoil Transport)

### Act 1 — 3-Step Visual Rule Demo Hook & The Boxing Gym (`0:00 – 1:45`, Punches #1–#3)
- **Hook Archetype #4 (3-Step Visual Rule Demo, 0:00–0:16):** Fast, punchy 3-hit demo on the gym heavy bag (100 J tap → 1 kJ chain screech → 10 kJ brick wall breach!) → sunlit dust spills out onto live Mumbai traffic with `<CinemaTitleOverlay>` *"WHAT IF EVERY PUNCH GOT 10× STRONGER?"* as Fred's gym friend drops his bag and passing commuters freeze (`NpcActor lookAt`).
- **Gym Setup & Active NPC Partner (`GymV010.tsx` opening straight onto `CinematicCity`):** Fred's training partner waves goodbye and heads toward the open shutter; pauses & looks back when Punch #2 screeches the steel chain; freezes wide-eyed and stumbles back into the street when Punch #3 rockets the 45 kg bag clean through the brick wall right past his shoulder!
- **Involuntary Twist:** Tight macro `insert` on Fred's right elbow cocking back by itself → `poseFightArm` tug-of-war → Fred bolts out the open shutter onto the sunlit Mumbai avenue.

### Act 2 — Street Escalation, Friends, Police & First Recoil Launch (`1:45 – 3:45`, Punches #4–#7)
- **Living NPC Acting Beats (`NpcDirector` — every punch impacts real people in frame!):**
  - **Punch #4 (`100 kJ`, `945 km/h` — Boulevard Tree + Waving Street Friend):** Down by the chai kiosk, a friend spots Fred, smiles, and raises his hand to wave hello — right as Fred's arm locks and snaps the roadside tree clean in half! Bark and leaves rain down over the stall; the friend freezes mid-wave and bolts behind the awning while stunned commuters whip out live `SmartphoneScreen` phones to film!
  - **Punch #5 (`1 MJ`, `Mach 2.4` — Steel Lamppost + Police Sergeant Interaction):** A glossy `PoliceCruiser` cuts across the intersection with flashing red/blue `EmergencyStrobeLight` pools; a white-shirted Police Sergeant steps out holding up a hand (`cordon`) to stop Fred. Fred frantically waves him back with his left hand right as Punch #5 shears the steel lamppost between them — shredding Fred's red hand-wraps into embers, blowing out shop glass, staggering the sergeant backward toward his cruiser, and skidding Fred 2 m across the crosswalk!
  - **Punch #6 (`10 MJ`, `Mach 7.7` — Parked Glossy Sedan + Drone):** Officers wave pedestrians safely behind the cruiser as a `SurveillanceDrone` drops in overhead; `GlossyCar` launches flipping 40 m down the avenue as bystanders duck behind awnings and recoil slides Fred 8 m back!
  - **Punch #7 (`100 MJ`, `Mach 24.2` — 11-Ton BEST Red Bus · FIRST IMPACT FRAME [TIER 1 LOW `0.38`] + RECOIL LAUNCH!):** Glossy `GlossyCityBus` heaves airborne forward — **and Newton's Third Law rips Fred off the asphalt, launching him backward over sunlit rooftops while the sergeant, officers, and bystanders all tilt their heads straight up at the sky!** (Active 7.0 s aerial recoil spectacle stretch!)

### Act 3 — Downtown Times Square Plaza, Skyscrapers & Arabian Sea (`3:45 – 5:35`, Punches #8–#12)
- **Downtown Arrival (`CinematicCity` + `TimesSquarePlaza`):** All 12+ downtown LED billboards switch live to `"aerial"` (*"SHOCKWAVE IN DOWNTOWN MUMBAI"*) as Fred skids onto the boulevard!
- **Punch #8 (`1 GJ`, `Mach 76.6` — 3-Story Corner Building · Tier 2 Impact `0.55`):** Building shatters into slabs & glass (`DestructibleWorld`), hovering `SurveillanceDrone` wobbles and crashes, shop `ClosingShutter` slams down!
- **Top-Down Tactical Cutaway (`Director kind="topDown"` + `<PerimeterRing />`):** Quick God's-eye view drawing the `62 m` blast radius right across the intersection as Times Square flips crimson **`EMERGENCY ALERT`**!
- **Punch #9 (`10 GJ`, `Mach 242` — 28-Story Skyscraper · Tier 2+ Impact `0.68`):** `RadiantBlastDome` + towering `VolumetricSmokeColumn` + `EmberSwarm` erupt at the tower base — **and recoil rockets Fred backward across South Mumbai past `AntiliaTower` onto the Marine Drive Seawall!**
- **Punch #10 (`100 GJ`, `2× MOAB` — Marine Drive Seawall · Tier 3 Impact `0.78`):** 133 m shockwave throws a 90 m spray curtain skyward and skips Fred cleanly out over our upgraded Engine v5.2 **Arabian Sea**!
- **Punches #11–#12 (`1 TJ → 10 TJ`, `0.88% c` — Arabian Sea Crown Cavity & SKYWARD LAUNCH!):** Downward ocean punches carve a sculpted translucent **v5.2 crown-curtain splash + 1,300 ballistic droplets** — and downward recoil launches Fred smoothly straight up into the sky (entering unbroken `PlanetPullOut` ascent, 7.5 s spectacle stretch!).

### Act 4 — Relativistic Fusion & India From Orbit (`5:35 – 7:20`, Punches #13–#23)
- Continuous `PlanetPullOut` climb (`1.8 km → 18,500 km`, official `world_ind.json` India boundaries) driven by downward punch recoil, with `applyAutoExposure` naturally dimming the stratosphere around blinding blasts!
- **#13 (`100 TJ`, `1.6× Hiroshima`):** Mumbai Bay mushroom plume + `1.3 km` shockfront.
- **#14–#15 (`1 PJ → 10 PJ`):** Western Ghats ridge shaved flat; recoil lifts Fred into purple stratosphere.
- **Mid-Video Physics Twist — #16 (`100 PJ`, `69.1% c` Relativistic Atmospheric Fusion) & #17 (`1 EJ`, `97.8% c`, `4.8× Tsar Bomba` · Tier 4 Extreme Sakuga `0.92`):** 360 MeV/nucleon air fusion ignites like a miniature star, kicking Fred cleanly out of the atmosphere into low Earth orbit!
- **#18–#22 (`10 EJ → 100 ZJ`):** `CrustAndSkyFX` glowing orange magma fissures across India → stratosphere punched into space → globe-wrapping cloud shockwave ring.
- **#23 (`1 YJ`, `2.4× Chicxulub` · Tier 5 Sakuga `0.96`):** Molten ejecta plume shoots into orbit, recoil pushing Fred `20,000 km` into deep space (7.0 s orbital spectacle stretch!).

### Act 5 — Planet Killer & Quiet Sunlit Gym Callback (`7:20 – 9:05`, Punches #24–#32)
- Floating in space at `22,000–28,000 km` (`poseSpaceBrace`) in front of the whole Earth:
  - **#24–#27 (`10 YJ → 10 RJ`):** Global firestorm → `1 RJ` boils 27% of oceans → **`#27 (10 RJ)` boils EVERY drop of Earth's oceans (`2.7×` exact `3.64 RJ` threshold) & strips the atmosphere!**
  - **#28–#31 (`100 RJ → 100 QJ`):** Global magma ocean → mantle split → continents lift off → 40% Earth gravitational binding energy cracks the globe wide open.
  - **#32 (`1,000 QJ = 10³³ J`, `4.0× PREM Binding Energy` · Tier 5 MAX 4-Frame Sakuga `1.00`):** Blinding spherical shockwave rips through Earth's core and **shatters Earth completely (`EarthRocheBreakup`)** into a quiet glowing debris ring against the Milky Way (8.0 s spectacle stretch!).
- **Quiet Comedic Callback (~15 s):** Smooth bright fade back to the sunlit neighborhood gym — intact red heavy bag swaying softly. Fred stares at his fist, carefully unwraps the red cloth, sets it on the bench, and quietly walks out the door.
- **Outro (`5 s`):** `<Outro line="NEXT: WHAT IF THE SUN KEPT GETTING BIGGER?" stingVolume={0.48} />`.
