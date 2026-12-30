# v17 The Empty Chair: STORYBOARD (CRAFT Part E step 6, on the recorded voice, 2026-12-18)

Voice: `src/videos/v017/data/voice.json` (61 lines, 6.9 min of speech). Every event below keys off a spoken word with `vt.cue("Lnnn", "word")`. Scene times are approximate (planned clock with the pauses under "Clock"); the code takes exact times from `vt.cue`. Build: `src/videos/v017/` in the explainer repo, 3D in `src/world/` (React Three Fiber, PostFX, AimedCamera), 2D only for in-world screens and evidence cards (`src/math/`: SourceChip, GlyphNumber, FitText).
Read with: SCRIPT_REVIEW.md (rules, map, build list), SOURCES.md, CRAFT.md.

## The look of THIS video (CRAFT D1, D2)

**World:** one Mumbai flat, built once and revisited in 2006, 2026 and (re-dressed) as the soldier's village house. Everything else hangs off the **thread**, which leaves the flat's window and runs to wherever the story goes: a railway platform, a map, the sky over the city, a factory, a harbour, a ridge.
**Style:** low-poly, hand-made, matte surfaces with soft shadows, light fog and grain (the kit's Flat look + PostFX). No top time chip, no glowing UI panels.

**Light (owner, trailer reviews 2026-12-19; replaces the earlier "rooms are lit, daylight in four scenes"): dark stage, lit subject.** Every scene is near black and lit only by sources in the story (the lamp, the TV, platform lamps, floodlights, flashes, glowing pins). Whatever the voice names in a beat gets its own light: the chair on "chair", the girl, the phone, the bag, the map pins, the ships. No daylight anywhere: the platform is at night, the factory is a dark hangar under spotlights, the harbour is at night with deck and quay lights. Rule + helper: CRAFT.md D1, `src/world/three/StageLight.tsx`. The "light:" notes in the scene headings below are read through this rule.

| Colour | Role (fixed for the whole video) | Hex family |
|---|---|---|
| Saffron | home: your family, your table, things India makes | #FF9933 → #F47A20 |
| Green | the forces: the soldier, the defence roof, the part of the thread India holds | #138808 → #2EAD4B |
| Red | threat: blasts, the attack end of the thread, incoming streaks | #D62828 |
| White | what comes next: wireframes, the future | #F4F1EA |
| Navy (one use) | the chakra at the very end | #000080 |

Neutral world colours: whitewash, teak, grey concrete, blue-grey dusk. A coloured thing on screen always means its role.

**Type:** evidence cards = mono caps eyebrow + 2-3 short lines (SourceChip style), 24-42 px, never over the subject, bottom 150 px always empty. Text in the world (calendar, TV ticker, SMS, crane counter) is performed: it types, flips or counts on the word.

## Clock (pauses added on top of the voice)
Start 2.0 s. Gap 0.35 s inside a section, 1.0 s between sections. Extra holds: L005 +1.5 (busy tone alone), L007 +1.5, L013 +3.0 (title), L029 +1.0 (jets cross), L030 +2.5 (pull-back), L037 +1.0, L048 +1.5, L053 +8.0 (the silence), L059 +3.0 (tricolour), L061 +2.0, then end card 4 s and outro 10 s. **Runtime ≈ 8:05.**

## New kit pieces (built into `src/world/`, each with a README line)
`Room` (table, plate with dal/rice/rotis, chairs, door, TV, window, wall calendar; dressed by year), `Thread` (tube along a spline, moving contact point, red → green colour front), `MapSlab` (extruded India + neighbours from the official `world_ind.json` via d3-geo, dashed LoC from a sourced line file, site pins, flight arcs), `DefenceDome` (three nested translucent shells, streaks that end on them), `Jet` (low-poly delta wing), `Ship` (hull + superstructure from blocks, crates), `Sub` (silhouette), `Platform` (station bench, pillars, PA horn), `Wireframe` (edges-only material). New WorldMood presets: `lampEvening2006`, `brightEvening2026`, `nightCity`, `factoryDay`, `harbourSun`, `underwater`, `snowBlueHour`, `villageGreen`. Data: `src/videos/v017/data/facts.ts` (all figures + the nine site coordinates; RULES A6).

---

## Scene 1 · The room, 2006 (L001-L013, 0:00-1:18) · light: tungsten + blue TV glow · bed: suspense, quiet

| Shot | Line | On which word | The one subject | Camera move + why | What changes (every 2-3 s) | Colour | Real fact + card |
|---|---|---|---|---|---|---|---|
| 01 | L001 | "Mumbai" | a steel plate on the table | slow push from table height (realise: this is about one meal) | steam rises off the dal; wall calendar behind, soft, flips to **11 JULY 2006** on "eleventh"; wall clock hands at 7:15 on "Quarter past seven" | saffron lamp on the plate | none (date lives on the calendar) |
| 02 | L002 | "plate" → "chair" | the empty chair | rack focus plate → chair on "empty chair" (realise) | steam thins on "going cold"; one roti edge curls; the chair is the only thing sharp | chair in shadow, plate saffron | none |
| 03 | L003 | "You're" | your own small hands on the table edge (first person, C4) | POV, slight breathing sway | hands tap; on "Churchgate" a framed photo on the wall (Papa at a station) catches light; on "home by now" the POV turns to the closed door | warm | none |
| 04 | L004 | "TV" | the TV in the corner | POV turns to it, slow push (realise) | Mummy's back blurs past; the ticker crawls; on "one" a single word lights red: **BLASTS** | ticker red | none yet |
| 05 | L005 | "dials" | a beige landline receiver | locked close, tiny creep | rotary dial turns; on "Busy" the room light drops one step; again on the second "Busy". **+1.5 s: only the busy tone** | light drains | none |
| 06 | L006 | "Seven" | the plate again | slow pull-back (reveal how small the table is) | on "Seven" seven tiny red dots tick along a train line drawn in the TV's reflection on the plate's steel; on "never made it home" the food goes grey (colour drains from plate) | red dots, saffron → grey | card beside the TV: **MUMBAI · 11 JULY 2006 · 7 BOMBS IN 11 MIN** · `SOURCE: WIKIPEDIA / AL JAZEERA` (static, no counter, RULES A7) |
| 07 | L007 | "door" | the door | locked wide on the door (land) | handle turns; door opens, a silhouette, light from the stairwell spills across the floor to the chair. **+1.5 s hold** | stairwell light white-warm | none |
| 08 | L008 | "same room" | the TV glow | push into the TV until it whites out (melt, C3; used once) | screen brightens with the push | white | none |
| 09 | L009 | "Same table" | the 2026 table | out of white, pull back into the rebuilt room (reveal) | on each "Same" one thing snaps into its 2026 version: table, plate, chair; a tablet replaces the TV; on "daughter" a small girl at the table, pencil moving | bright saffron, near daylight | none |
| 10 | L010 | "phone buzzes" | your hand picking up a smartphone (first person, C4) | POV down at the phone | SMS types **Reached Bandra ✓✓**; on "look up" the girl's pencil keeps moving, she doesn't look | saffron | none |
| 11 | L011 | "door" | the 2026 door, closed and ordinary | slow drift past it (realise) | a school bag hangs on its handle, shoes kicked off: nobody waits here | saffron | none |
| 12 | L012 | "her age" | the girl | slow push on her (C2: realise) | on "2008" the calendar behind her flips its year strip; on "boring" she yawns | saffron | none |
| 13 | L013 | "evenings" | the table surface | camera drops to the tabletop | **title carved into the lamplight on the table: THE EMPTY CHAIR**; holds 3 s; the shadow of the chair falls across it | saffron light, ink title | none |

## Scene 2 · The sound that faded (L014-L020, 1:21-2:15) · light: flat station daylight · bed: suspense

| Shot | Line | On which word | The one subject | Camera move + why | What changes | Colour | Real fact + card |
|---|---|---|---|---|---|---|---|
| 14 | L014 | "soundtrack" | a PA horn on a station pillar | melt: the title's lamplight smears into a platform light; tilt down from the horn (follow the sound) | pigeons lift on "soundtrack" | grey-blue | none |
| 15 | L015 | chime | one bag on a bench | locked medium, slow creep (dread) | **station chime**, then the PA voice: Hindi, then English; the PA horn trembles with each word (DESIGN 10: sound has a visible source); a passer-by gives the bag a wide berth | bag's shadow only; no red yet | none |
| 16 | L016 | "late" | an old keypad phone in a hand (first person) | POV close | the message types letter by letter **Where are you? Are you okay?**, "Sent"; no reply; the cursor blinks | phone screen green-grey (old LCD), not a role colour | none |
| 17 | L017 | "Red alerts" | the bench bag | slow push | a poster on the pillar behind flips: **RED ALERT** (Diwali), **RED ALERT** (Independence Day); on "Metal detectors" a door-frame detector glides into frame; on "never just a bag" the bag's outline glows faint red | red | none |
| 18 | L018 | "Delhi" | the bag, repeated down a long platform | lateral dolly along the platform (follow) | one bag per city, each flares red on its name: Delhi 2005, Mumbai 2006, Jaipur, Ahmedabad, Delhi 2008, Mumbai 2011, Hyderabad 2013; city + year stencilled on the bench under it; on "festivals" a string of diya lights along the platform edge | red flares, each going dark | small card at the end: **2005-2013 · 7 CITIES** · `SOURCES: SEE DESCRIPTION` |
| 19 | L019 | "faded" | the platform, emptying | slow pull-back | bags vanish one by one from far to near; the PA horn goes quiet; melt through the station window into the 2026 flat: sparklers outside, the girl asking (her mouth moves, no subtitle) | red → saffron | none |
| 20 | L020 | "packed up" | the 2026 window | slow push to the glass | the sparkler light fades; the city outside calm | saffron | none |

## Scene 3 · It never left (L021-L023, 2:15-2:34) · light: cold dusk · bed: shock / tension

| Shot | Line | On which word | The one subject | Camera move + why | What changes | Colour | Real fact + card |
|---|---|---|---|---|---|---|---|
| 21 | L021 | "Pahalgam" | a meadow under snow peaks | slow drift (land); hard cut in, the video's one shock cut (C3) | grass moves, an empty tourist pony saddle on a fence post; on "Red Fort" melt via smoke to the Red Fort at dusk (low-poly, our build, no photo), a single red flash low in the street | red | **PAHALGAM · 22 APR 2025 · 26 KILLED** then **RED FORT, DELHI · 10 NOV 2025** · `AL JAZEERA / NPR` |
| 22 | L022 | "never retired" | India map, small, two red marks | pull back off the Red Fort into the map (reveal) | the two marks pulse once on "retired" | red | none |
| 23 | L023 | "the line" | a red thread rising from the 2026 table | melt back into the flat; push on the table | on "moved" the thread lifts from the plate's edge, on "The line" it pulls taut and runs out of the window | red thread, saffron room | none |

## Scene 4 · The line, pushed back (L024-L032, 2:34-3:48) · light: map under a moving sun · bed: build

The map: `MapSlab`, official boundary, matte paper-white land, slate sea, India lit warmer. A dashed LoC sits inside India's boundary (separate sourced line). The thread runs over the map from the attack's end to the flat in Mumbai.

| Shot | Line | On which word | The one subject | Camera move + why | What changes | Colour | Real fact + card |
|---|---|---|---|---|---|---|---|
| 24 | L024 | "thread" | the thread | follow it out of the window, rising over the city until the city becomes the map (one move, log zoom) | on "the attack begins" the far end glows red; on "dinner table" the near end touches a tiny saffron dot (your home) | red thread, saffron dot | none |
| 25 | L025 | "boat" | the thread's far end | push along the thread from the sea into Mumbai (follow) | a small boat wake draws in from the sea on "boat"; the contact point (where the fight happens) lands on a Mumbai street on "heart of Mumbai"; "Sixty hours": a sun/moon disc crosses the sky 2.5 times overhead | red | **26/11 · MUMBAI · 166 KILLED · 60 HOURS** · `OUTLOOK / BUSINESS STANDARD` |
| 26 | L026 | "old deal" | the contact point on our street | hold with slight creep (land) | the street under it darkens; the point sits right next to the saffron home dot | red on saffron | none |
| 27 | L027 | "Uri" | the contact point sliding north-west | pull up and track it (follow) | on "Uri" a red mark at Uri; on "cross the Line of Control" the point slides off our street, over the map and across the dashed LoC; on "launch pads" three small flashes just beyond it | the thread turns **green** from the LoC back toward India (the part India holds) | **URI · 18 SEP 2016 → STRIKES 29 SEP** · `IDSA / PIB` |
| 28 | L028 | "moves" | the green section of thread | slow push | the green front creeps along the thread toward the far end | green / red | none |
| 29 | L029 | "Pulwama" | the contact point | track it (follow) | red mark at Pulwama; on "jets" two `Jet`s rise from a north Indian base; on "cross into Pakistan itself" they cross the international border; flash at Balakot; **+1.0 s** as the jets bank home; on "moves again" the point jumps to Balakot and green follows | green advances | **PULWAMA · 14 FEB 2019 → BALAKOT · 26 FEB 2019** · `WIKIPEDIA / DECCAN HERALD` |
| 30 | L030 | "Sindoor" | the night map, nine dark sites | the camera tilts to a low 3D angle over the map (reveal depth) | night falls on the map on "Operation Sindoor"; flight and missile trails arc in from Indian bases; the nine sites light one by one: Muzaffarabad ×2, Kotli ×2, Bhimber (inside PoJK), Sialkot ×2, Muridke, and on "Bahawalpur" the last and deepest; on "1971" a faint 1971 depth ring for comparison | trails white-hot; each site flares white and goes dark; the green thread reaches the last one, Bahawalpur | **OPERATION SINDOOR · 7 MAY 2025 · 9 SITES IN PAKISTAN AND PoJK** · `MoD BRIEFING` |
| 31 | L030 +2.5 s | (after "1971") | the whole thread | long pull-back (reveal scale) | the thread now reads green from the far end almost to the border | green | none |
| 32 | L031 | "Look" | split depth: the table soft in front, the far end sharp | rack focus near → far on "their doorstep" (realise) | the near end (your table) holds only a saffron glow; no contact anywhere near it | saffron near, green far | none |
| 33 | L032 | "Hit India" | the far end of the thread | slow push on the far end | on "comes for you" the green front reaches the very tip; on "hiding" the camera stops dead (one-frame cut to the next scene's black sky) | green | none |

## Scene 5 · The roof over your city (L033-L038, 3:49-4:33) · light: night city · bed: shock → resolve

| Shot | Line | On which word | The one subject | Camera move + why | What changes | Colour | Real fact + card |
|---|---|---|---|---|---|---|---|
| 34 | L033 | "hit back" | the night sky over a city of lit windows | slow tilt up from rooftops (reveal) | on "drones and missiles" red streaks enter from the horizon, more on "cities" | red | none |
| 35 | L034 | "roof" | the first ring forming | push up toward it | on "Layer over layer" three green shells form one inside the other above the city (`DefenceDome`) | green | none |
| 36 | L035 | "outside" | the outer ring | track one far red streak to the outer shell (follow) | outer ring brightens on "S four hundred"; on "Sudarshan Chakra" its rim turns like a wheel (setup for the ending); on "three hundred and fourteen" a streak far out ends in a flash at the ring's edge | green ring, red streak, white flash | **S-400 · 314 KM · LONGEST SAM KILL** · `CLAIM · MoD ANNUAL REPORT 2025-26` |
| 37 | L036 | "Akash" | the middle ring | drop to the middle shell | several streaks end on it on "stellar"; a small launcher on a rooftop below fires | green | **AKASH · DRDO · MADE IN INDIA** · `DGMO, MAY 2025` |
| 38 | L037 | "guns" | the inner ring | low angle near the rooftops | tracers, small sparks against drones "low and slow"; **+1.0 s** of sky quiet after the last spark | green | none |
| 39 | L038 | "neutralised" | one lit window (first person) | pull down through the rings to one window; reverse to POV from inside: the family at the table | the sky behind the window goes still; the family finishes dinner on "finished their dinner" | saffron window under green sky | none |

## Scene 6 · Made at home (L039-L048, 4:33-6:00) · light: daylight through skylights, then sun on water · bed: build → resolve

One object carries the whole scene (B1): **the roof itself.** On L039 the three rings from Scene 5 lower into a factory and come apart into the pieces that made them. Each piece then becomes the next thing India makes, and at L048 they all lock back into the roof, now solid saffron-and-green.

| Shot | Line | On which word | The one subject | Camera move + why | What changes | Colour | Real fact + card |
|---|---|---|---|---|---|---|---|
| 40 | L039 | "buy" | the rings, sinking into a dark factory | follow the rings down (follow) | on "used to buy" each ring piece wears a shipping crate with a foreign stencil; on "builds it" one work lamp switches on | crates neutral grey | none |
| 41 | L040 | "one and a half lakh crore" | two `UnitStack`s on the factory floor | lateral dolly from the small stack to the big one (show scale) | the small stack (about 50 blocks, "a decade earlier") is there first; on "of its own" the big stack assembles block by block to 154; factory bays light up row by row in saffron behind it | saffron | **1 BLOCK = ₹1,000 CR · ₹1.54 LAKH CR · FY 2024-25** · `MoD` |
| 42 | L041 | "Tejas" | one small jet alone under one light | locked wide, slow creep (land: alone) | on "2001" a year tag on the hangar wall; on "fifteen years" the tag ticks to 2016; on "laughed" a faint ripple of chuckles in the sound only | one light on the jet | **TEJAS · FIRST FLIGHT 2001 · SQUADRON 2016** · `DEFENSE NEWS` |
| 43 | L042 | "Nobody's laughing" | the jet multiplying | pull back as they multiply (reveal scale) | rank after rank appear until the hangar walls fold away; on "Bengaluru" they roll out and lift into formation | saffron-lit jets | **83 + 97 = 180 TEJAS Mk1A · HAL** · `BUSINESS TODAY` |
| 44 | L043 | "sea" | a dry dock | the formation's shadow passes over water; tilt down (follow) | steel blocks float in and lock into a carrier hull, one per beat; on "Kochi" the dock gates open | saffron | **INS VIKRANT · ~45,000 T · COCHIN SHIPYARD · 2022** · `MoD` |
| 45 | L044 | "under the ocean" | a long shape in dark water | camera sinks below the waterline (follow) | light fades with depth; one green pulse along the hull on "nobody can find"; on "Arighaat" the pulse repeats | green pulse | **INS ARIGHAAT · SSBN · AUG 2024** · `NAVAL NEWS` |
| 46 | L045 | "missile" | one light climbing out of the dark | rise with it (follow) | on "several warheads" it splits into several, each curving away; no numbers on screen | white trails | **AGNI-5 · MIRV TEST · 11 MAR 2024** · `PIB` |
| 47 | L046 | "selling" | a harbour in sun, one quay crane | wide from the water (establish) | ships sail in heavy with foreign crates; on "six hundred and eighty-six" the crane panel shows **686**; on "twenty-three thousand…" it counts up to **23,622** (a sourced value, not a casualty number); ships turn one by one and sail out loaded | saffron crates out, grey crates in | **₹686 CR (2013-14) → ₹23,622 CR (2024-25) · 34×** · `PIB · MoD` |
| 48 | L047 | "ours" | one ship turning in the harbour | follow it out to sea | on "BrahMos" its deck crates open to launch tubes; on "Philippines" a coastline appears on the horizon | saffron | **BRAHMOS → PHILIPPINES · DEAL 2022, FIRST BATCH 2024** · `THEPRINT` |
| 49 | L048 | "now build" | the roof re-forming over the harbour | pull back and up (reveal) | the jets, carrier and launchers fly up and lock into the three rings again, now solid; on "And sell" the rings settle; **+1.5 s** | saffron + green | none |

## Scene 7 · The other table (L049-L053, 6:00-6:36) · light: snow blue hour → village green · bed: quiet, sad

| Shot | Line | On which word | The one subject | Camera move + why | What changes | Colour | Real fact + card |
|---|---|---|---|---|---|---|---|
| 50 | L049 | "thread" | the green thread | **one unbroken flight (the film's poster shot, B4):** from the roof down to your 2026 table, then out of the window along the thread, over the city, the plains, up into mountains | the light changes along the way from saffron to dusk to snow blue; no cut | green thread | none |
| 51 | L050 | "ridge" | a bunker on a snow ridge, one green light | the flight slows to a hold on the post (land) | snow drifts; on "twenty below zero" breath from the bunker slit; on "another house" the thread drops off the ridge and runs down into a valley to a village house | green | none |
| 52 | L051 | "plate" | the plate, framed **exactly like shot 02** | locked match of shot 02 (pay off, D6) | dal, rice, two rotis; steam; on "empty chair" the same rack focus to the chair | green light instead of saffron | none |
| 53 | L052 | "theirs" | the chair | slow push | a folded uniform jacket on the chair back; a child's schoolbag by the door | green | none |
| 54 | L053 | "a soldier's daughter" | a girl by the door, back to us | locked, then **8 s of music only**; a very slow drift in | she waits; the door stays shut; snow light moves across the floor | green | none |

## Scene 8 · What comes next (L054-L061, 6:36-8:05) · light: white dawn → both homes → the flag · bed: resolve, proud

| Shot | Line | On which word | The one subject | Camera move + why | What changes | Colour | Real fact + card |
|---|---|---|---|---|---|---|---|
| 55 | L054 | "drawing board" | a white horizon line | pull up from the village into dawn (reveal) | on "next roof" a fourth, unfinished ring sketches itself in white above the other three | white | none |
| 56 | L055 | "AMCA" | one white wireframe, morphing (B1: one at a time, no row) | orbit slowly around it (inspect) | the stealth jet draws itself on "AMCA"; on "TARA" it folds into a winged glide bomb; on "TAARA" that reshapes into a walking humanoid; on "prototype" it stops mid-step | white | **AMCA · CCS 2024 · FIRST FLIGHT ~2028-29**, then **TARA · DRDO · MAY 2026**, then **TAARA · PROTOTYPE · NOT INDUCTED** · sources in description |
| 57 | L056 | "Hardware" | the wireframe figure | slight push | on "Hardware tomorrow" its edges fill with solid matte surface for one beat | white → solid | none |
| 58 | L057 | "Mumbai" | your phone on the 2026 table (first person) | POV, your hand rests on the chair back (C4) | SMS **Reached** ✓✓; the girl doesn't look up; on "Good" your hand pats the chair once | saffron | none |
| 59 | L058 | "other house" | the soldier's phone on the village table | melt via the phone's light | a video call opens: a soldier on the ridge, small in the frame, waving; on "don't wait for me" the girl by the door turns toward the phone; the chair stays empty | green | none |
| 60 | L059 | "light from your home" | the two homes from above, and the dawn | rise above both houses (reveal) | on "your home" the saffron window; on "theirs" the green window; on "what comes next" the white rings; on "Saffron, white and green" the three lights settle into three bands, **saffron top, white middle, green bottom**; the four rings close into a **24-spoke navy chakra** in the white band (callback to Sudarshan Chakra, shot 36). **+3.0 s hold** | saffron / white / green / navy | none |
| 61 | L060 | "busy tone" | the 2026 table: notebook, pencil, empty chair, phone | descend from the flag back into the room (return, D6) | on "busy tone" a ghost of the 2006 landline flickers on the table and fades; on "who paid for it" a small green glow on the chair | saffron, one green touch | none |
| 62 | L061 | "Jai Hind" | the plate and the chair, framed like shot 01 | slow pull back out through the window | on "waited by the phone" the 2006 room ghosts in for a second; on "India answers" the 2026 phone lights; on "Jai Hind" the city below lights up window by window in saffron, white and green; **+2.0 s** | tricolour | none |
| 63 | end | — | end card | still with creep | **The two families are fictional. The events and figures are real. Sources in the description.** (4 s) | ink on whitewash | — |
| 64 | outro | — | Mostly Unpacked outro + Up Next | `src/brand/Outro.tsx` | tagline + "Up Next" | brand | — |

---

## Self-check against CRAFT (before building)

- **A1-A5:** situation, ladder and end card as reviewed in SCRIPT_REVIEW.md. ✓
- **B1 objects that change:** plate (warm → grey → green twin), thread (red → green), platform bags (flare → vanish), roof (rings → factory pieces → jets/ship/launchers → rings again), one Tejas → 180, wireframe (jet → bomb → robot → solid), rings → chakra. Two counters only, both in-world (crane panel) or physical (UnitStack). ✓
- **B2 data in the world:** UnitStacks on the factory floor, counter on a crane, dates on a wall calendar and bench stencils, map in the same light. ✓
- **B3 causes as a chain:** the thread with its moving contact point. ✓
- **B4 best image at the twist:** shot 50, the unbroken flight down the green thread to the other house. ✓
- **C1 one subject:** every row names one. Watch shot 49 (keep it a silhouette of three rings, not five objects) and shot 60 (the flag is the subject; the homes are small). ✓
- **C3 melts:** one shock cut (shot 21) and one hard stop (shot 33). Everything else melts: the TV into white, the title light into a platform light, the station window, smoke, the city into the map, rings sinking, the jet shadow over water, water depth, the window along the thread, phone light, the rise into the flag. ✓
- **C4 first person:** Scene 1 hands (03), phone (10); Scene 2 keypad phone (16); Scene 5 POV at the window (39); Scene 8 hand on the chair (58). Scenes 3, 4, 6 and 7 have none: the map and factory are "the thread's" view. Accepted.
- **D5 pace:** something changes in every row at word level, roughly every 2-3 s. Silences: busy tone (1.5 s), the 8 s hold, the flag hold.
- **D6 payoffs:** plate/chair (01/02 → 52, 62), busy tone (05 → 61), "Reached" (10 → 58), phone (05 → 59), Sudarshan Chakra ring (36 → 60).
- **Teacher-film surface:** no time chip, no dark-lab panels, no amber/cyan; lit rooms; daylight in Scenes 2, 6 and 8. Check again on the contact sheet.
- **RULES:** official map with PoJK inside India and the LoC drawn separately (shots 27, 30); death tolls only on static cards (06, 21, 25, 29); one counter (47) and it counts rupees; bottom 150 px empty; no Act labels; end card + outro.

## Sound plan (director step 5)

- **First 6 s:** dal simmering, a ceiling fan, a train horn far away, the lamp's hum.
- **Signature sounds:** the busy tone (05, ghosted in 61), the station chime + PA (15), sparklers (19), the low thrum of the rings (35-38), steel blocks locking (44), sonar ping (45), the crane ratchet as the counter climbs (47), snow wind (51), a video-call ring (59).
- **Silence:** after the second "Busy" (1.5 s of tone only); the 8 s hold at L053 (voice out, bed continues, no SFX but wind).
- The bed never drops out (RULES B6). Voice at -16 LUFS, bed per MUSIC.md levels, SFX 0.06-0.14.

## Music map (owner picks one bed per scene; samples rendered on request)

| Scene | Time | Mood | Candidate A | Candidate B |
|---|---|---|---|---|
| 1 The room, 2006 | 0:00-1:18 | suspense, quiet | `undertow` (softened) | `strings` (low cello only) |
| 2 The sound that faded | 1:18-2:15 | suspense | `undertow` | Standoff (Density & Time) |
| 3 It never left | 2:15-2:34 | shock | `strings` | Standoff |
| 4 The line, pushed back | 2:34-3:48 | build | `arpdrive` | Duty Calls (Rod Kim) |
| 5 The roof | 3:48-4:33 | shock → resolve | `strings` | Duty Calls |
| 6 Made at home | 4:33-6:00 | build, proud | `arpdrive` | `newsroom` |
| 7 The other table | 6:00-6:36 | quiet, sad | `strings` (cello only) | `undertow` (stripped) |
| 8 What comes next | 6:36-8:05 | resolve, proud | `strings` | Duty Calls |

Scenes 2-3 and 7 are under 45 s; each shares a bed with its neighbour so the music doesn't jump (MUSIC.md).

## Build order (act by act, owner approves each)
1. **Act A = Scenes 1-3** (the room, the platform, Pahalgam): builds `Room`, `Platform`, `Thread` start. Hardest thing to get right is the look; review this first.
2. **Act B = Scenes 4-5** (map + roof): `MapSlab`, `Jet`, `DefenceDome`.
3. **Act C = Scene 6** (made at home): `UnitStack` use, `Ship`, `Sub`, harbour.
4. **Act D = Scenes 7-8** (twist + ending): the long thread flight, the village room, wireframes, the flag.
Each act: low-res preview + contact sheet every 1.5 s + director's review (REVIEW_actN.md) before the owner sees it.
