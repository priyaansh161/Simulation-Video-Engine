# v018: 24 Hours in 2046 — STORYBOARD (Word-Cued, CRAFT Part E & Part F)

## Look & Colour Roles (Option A — Pre-Dawn / Golden-Dusk Low-Key)
- **Lighting:** `LowKey` (readable cool twilight fill, median ~14–22) + `LOWKEY_GRADE` + `FollowSpot` (tracks moving subjects & widens on count-ups) + `SpreadLight` (2–3 soft keys on big hero subjects: highway-park, wooden boat hull, 4-generation dinner table) + `RimLight` (separates figures & silhouettes). `scripts/check_light.py` gates every stills pass and final video.
- **Colour roles (fixed for the whole video):**
  - **Warm Gold (`#ffd599` / `#b68f4e`):** human time, chosen craft, warm lamps, family tables.
  - **Soft Sage-Teal (`#43b59b`):** quiet AI, civic/home `ROBOT`, dividend pulse, healed nature.
  - **Cool Slate-Grey (`#6b7a8f`):** 2026 hustle, alarm clocks, parked cars, smog, old work.
- **Audio:** Voice first (`public/voice/v018/`, 85 lines, 10.4 min speech, `--speed 0.92`). Serene warm felt-piano + lush ambient pad bed (`public/music/v018_dawn_bed.mp3`, 76 BPM) at **`BED_VOL = 0.06`** under voice, lifting gently during voice-free breathers (`L038`, `L073`, `L084`).
- **Pacing & Part F Rules:** Shot or subject state changes every 6–8 s max (micro-changes every 2–3 s); every named subject ≥8% frame height in upper two-thirds; labels ≥28 px at 1080p; `TEXT_SAFE` under bloom; ≤2 flat-colour flashes (melts/match-cuts everywhere else); real next video on end card with slow drift.

---

## Act A · Morning Without Panic (`L001`–`L023`, 0:00 → `ACT_A_END`)

| Shot | Line | On word | The one subject | Camera move + why | What changes (every 2–3 s) | Colour role | Real fact + card |
|---|---|---|---|---|---|---|---|
| 01 | L001–L002 | "twenty forty-six" / "own" | Dusty `06:30` brass alarm clock on oak nightstand | Slow push-in (realise) | Warm lamp breathes up, dust motes drift, soft dawn curtain glows | Warm Gold | — |
| 02 | L003–L005 | "drawer" / "six-thirty" | Open oak drawer → tight on `06:30` clock face | Orbit & tighten onto dial (detail first) | `FollowSpot` tightens on brass bells + `06:30` hands; hold 1.4 s on question | Warm Gold | — |
| 03 | L006–L007 | "window" / "trees" | Quiet 2046 street outside window + civic `ROBOT` | Glide past clock through window (reveal) | `ROBOT` (`Machines.tsx`) walks along sage-teal path, warm bakery windows light up | Sage-Teal + Gold | — |
| 04 | L008–L011 | "flying cars" / "revolution" | Cliché wireframe skyline → melts back to warm oak table + title | Pull back & melt (contrast) | Wireframe dissolves (`draw` 1→0) into warm lamplight; `24 HOURS IN 2046` etched `TEXT_SAFE` | Slate-Grey → Gold | — |
| 05 | L012–L014 | "eighty percent" / "jetlag" / "dreaming" | 100 alarm clocks wall (`growCount` 1→80) → two offset clock rings | Pull out with `FollowSpot` widening over ≥3 s (scale) | 80 clocks flare slate-grey; two rings grind out of sync, then lock into Warm Gold | Slate-Grey → Gold | `~80% OF ADULTS · ALARM-CLOCK DEPENDENT · ROENNEBERG` |
| 06 | L015–L019 | "Breakfast" / "robot" / "pleasure" | Kitchen counter, quiet `ROBOT` folding linen, tea pouring | Drift from robot to warm cutting board & 4 tea mugs (follow) | Grey laptop ghost fades; `ROBOT` steps back into shadow; `FollowSpot` warms tea mugs | Sage-Teal → Gold | — |
| 07 | L020–L023 | "medicine cabinet" / "Casgevy" / "fixed" | Nearly empty cabinet → sage-teal molecular lattice & DNA strand | Push in to glass shelf, then orbit helix (realise) | Cabinet opens bare; molecular lattice builds; red DNA flaw turns calm sage-teal and vanishes | Sage-Teal | `CASGEVY (FDA 2023) · ALPHAFOLD 3 (2024)` |

## Act B · The Park That Used to Be a Highway (`L024`–`L037`, `ACT_A_END` → `ACT_B_END`)

| Shot | Line | On word | The one subject | Camera move + why | What changes (every 2–3 s) | Colour role | Real fact + card |
|---|---|---|---|---|---|---|---|
| 08 | L024–L028 | "Step outside" / "burnout" | Slate-grey office chair morphing to treadmill → 5-day calendar bar | Slow push & reveal (contrast) | Chair dissolves to treadmill; 5th day drops off; `-71%` & `-65%` bars drop in-world | Slate-Grey → Gold | `UK 4-DAY TRIAL · -71% BURNOUT · -65% SICK DAYS` |
| 09 | L029–L030 | "six-lane highway" / "Earth" | 6-lane grey highway transforming into green river park | Crane up & sweep along corridor (reveal) | `SpreadLight` sweeps as grey lanes crack into grass, trees, lit courts & sage-teal path | Slate-Grey → Sage-Teal | — |
| 10 | L031–L033 | "ninety-five percent" / "peel back" / "degrees" | Concrete grid of 100 cars (`growCount` 95 frozen) → cool shaded canopy | Pull back with `FollowSpot` (≥3 s), then low glide under trees | 95 cars freeze grey, fold away into soil + trees; amber heat haze cools to teal shade | Slate-Grey → Sage-Teal | `DONALD SHOUP · 95% PARKED` / `URBAN PARKS · -1°C TO -5°C` |
| 11 | L034–L037 | "deep breath" / "ninety-nine" / "hills" | Smog-choked 2026 skyline clearing to reveal distant hills & rain | Slow tilt up to horizon (breathe; 3.5 s serene hold) | Brown haze lifts; crisp pre-dawn blue-gold reveals distant ridges; gentle rain ripples | Slate-Grey → Gold | `WHO · 99% ABOVE SAFE LIMITS · 4.2M DEATHS / YR` |

## Act C · The Wooden Boat & The Ocean That Healed (`L038`–`L056`, `ACT_B_END` → `ACT_C_END`)

| Shot | Line | On word | The one subject | Camera move + why | What changes (every 2–3 s) | Colour role | Real fact + card |
|---|---|---|---|---|---|---|---|
| 12 | L038–L045 | "answer honestly" / "OpenResearch" / "Keynes" | Phone dividend pulse → stacked wellbeing columns → Keynes quote | Gentle drift & pull-out (contemplate; 2.2 s pause) | `1ST OF MONTH` sage-teal pulse; columns rise smoothly; `15-HOUR WEEK — KEYNES, 1930` | Sage-Teal + Gold | `OPENRESEARCH 2024 (3,000) · FINLAND (KELA)` |
| 13 | L046–L048 | "harbour" / "wooden boat" / "robot" | Harbour timber shed: cedar boat hull + AI blueprint + `ROBOT` | Orbit workbench & `SpreadLight` along hull ribs (immerse) | Holographic sage-teal hull curves align; `ROBOT` steadies plank; gold wood shavings curl | Gold + Sage-Teal | — |
| 14 | L049–L051 | "islands" / "vacation" / "sea" | Open boathouse → dark water with lit islands + sailing arc | Pull out over water (freedom; 2.5 s breather) | Slate-grey `3 DAYS / 412 UNREAD` counter shatters to dust; warm gold arc reaches outer islands | Slate-Grey → Gold | — |
| 15 | L052–L056 | "pier" / "endangered" / "five times" | Twilight fishing pier → dive underwater to glowing fish `Fleet` | Dip smoothly under waterline; `FollowSpot` widens (≥3 s) | `growCount` multiplies fish school 1→5× in silver-teal; distant shark silhouettes glide past | Sage-Teal | `NATURE (87 RESERVES) · 5× FISH · 14× SHARKS` |

## Act D · Evening, Heartbreak & The 5:30 AM Invitation (`L057`–`L085`, `ACT_C_END` → End)

| Shot | Line | On word | The one subject | Camera move + why | What changes (every 2–3 s) | Colour role | Real fact + card |
|---|---|---|---|---|---|---|---|
| 16 | L057–L061 | "Evening" / "generations" / "making" | Long wooden dinner table with warm plates, cards & island map | `SpreadLight` slow glide down table (warmth) | `"WHAT DO YOU DO?"` dims out; warm gold lights the boat sketch & island map | Warm Gold | — |
| 17 | L062–L063 | "Young couples" / "loneliness" | Quiet 2046 terrace street + two sage-teal `GlowThread` paths | Slow aerial drift (connection) | Warm home windows light up; two separate sage-teal threads meet at one warm workshop door | Sage-Teal + Gold | — |
| 18 | L064–L068 | "No." / "park bench" / "broken" | Lone figure on park bench under one streetlamp (`RimLight`) | Slow push-in (empathy; 1.8 s silence after "No.") | Music strips to one note; cool phone glow on hands; soft rain/mist | Slate-Grey + Gold | — |
| 19 | L069–L073 | "one point one nine" / "Waymo" / "risk" | Dark highway red taillights → smooth non-intersecting sage-teal streams → back to bench | Pull back, transform, then hold on bench (2.8 s) | Red collision streaks resolve into safe teal streams; return to quiet bench | Slate-Grey → Sage-Teal | `WHO · 1.19M ROAD DEATHS/YR` / `WAYMO · -84% / -95%` |
| 20 | L074–L079 | "Sunday Scaries" / "brass" / "five-thirty" | Bedroom nightstand: red alarm hand clicks `6:30` → `5:30`, doorway silhouette | Match Shot 01, tighten on dial, rack to doorway (twist; 2.5 s) | Red hand turns to `5:30`; silhouette smiles in warm doorway holding coiled boat rope | Warm Gold | — |
| 21 | L080–L085 | "Five-thirty AM" / "invitation" / "comments" | Exact Shot 01 framing: `5:30` alarm rings softly → end card | Gentle pull-back + slow drift on end card (return; 3.5 s hold) | Brass hammer vibrates with soft golden pulse; end card names real next video + honesty note | Warm Gold + Sage-Teal | End card: *Up Next: India's Defence Revolution (v017)* |
