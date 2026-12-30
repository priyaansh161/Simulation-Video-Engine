# v17 The Empty Chair: script + visual review against the local rules (2026-12-18)

The script was written in a cloud session that could not see the channel repo or the engine. This review checks it against what lives locally: CRAFT.md (the course), AGENTS.md, REFERENCE_FILM.md, DESIGN_LANGUAGE.md, RULES.md, the director skill, and the 2D/3D kits (`src/math/`, `src/world/`).

**Verdict:** the story is right. It passes every CRAFT Part A test, and the spine (the thread + the chair) is exactly the kind of "object that changes state" the course asks for. The problems are in the visual notes and in four hard-rule points the cloud session could not have known about. None of them needs a rewrite. Three need a word change before the voice is recorded (section 1).

---

## 1. Fix before the voice (wording, needs the owner's OK)

| Line | Now | Problem | Suggested |
|---|---|---|---|
| L043 | "designed and built in Kochi" | Vikrant was designed by the Navy's Warship Design Bureau (New Delhi), built by Cochin Shipyard. "Designed in Kochi" is wrong. | "designed in India and built in Kochi" |
| L045 | "hundreds of kilometres apart" | The sources (PIB, Mission Divyastra) say "multiple warheads, different targets". The distance is not in them. | "each able to strike a different target" (stop there) |
| L018 | "two days before Diwali, 2005" | Wikipedia's wording, but 29 Oct is 3 calendar days before Diwali (1 Nov 2005). | "days before Diwali, 2005" (optional; the current wording is sourced) |

The L035 S-400 line checked out: the 314 km figure is in the Defence Ministry's Annual Report 2025-26, so "According to the Defence Ministry" is the right attribution. Pakistan disputes it, which "according to" already covers.

## 2. Hard rules the cloud session could not see (RULES.md Part A, B6b)

1. **Official India map (A1) vs the Sindoor map. Most important.** I tested the nine sites against `src/data/world_ind.json`. **Five of the nine (Muzaffarabad x2, Kotli x2, Bhimber) are inside India's official boundary**, because they are in Pakistan-occupied Jammu and Kashmir. Only Sialkot x2, Muridke and Bahawalpur are in Pakistan. The screen note ("jets fly in from Indian bases… into Pakistan") would put PoJK on the wrong side. Do it the way the MoD briefing does: "9 sites in Pakistan and PoJK". Draw the official boundary, plus a **separate dashed Line of Control** labelled LoC (it is not in our map data, so it gets its own sourced line file). That LoC line also serves L027 ("cross the Line of Control"). The narration is already fine: L030 never says the PoJK sites are in Pakistan.
2. **Neutrality (B6b: "Geopolitics stays neutral and sourced").** The script is openly proud: "we/our" for the forces, "Hit India, and India comes for you", "Jai Hind". A5 lets the channel hold a view if it is said as ours, and the owner asked for this ending, so this is the owner's call, not a fix. Two things keep it on the right side of the rule. (a) Every military claim stays attributed: L035 and L038 already say "according to"; keep the cards marked `CLAIM · MoD`. (b) The video never states Pakistan's losses or denies India's. It doesn't now; keep it that way in the storyboard.
3. **No casualty counters (A7).** Death tolls appear only as static evidence cards (`26/11 · 166 KILLED`), never as a number counting up. The plate going grey (L006) is the right instinct: the loss is shown as an object, not a tally.
4. **Channel name and outro (A10).** The channel is now Mostly Unpacked. The end card in the script is right ("The two families are fictional…"); after it come the Mostly Unpacked outro and an "Up Next" line. The script doesn't mention them; the storyboard will.
5. **Numbers from a data file (A6).** Put the 686 → 23,622, 1.54 lakh crore, 83 + 97, 314 km and the nine site coordinates in `src/videos/v017/data/facts.ts`, so the voice, the cards and the counters all read one source.

## 3. The course tests (CRAFT.md)

| Test | Result |
|---|---|
| A1 situation, pitch with no topic words | Pass. "You're ten, it's dinner time, and Papa isn't home." |
| A2 one ordinary detail that is off | Pass. The plate going cold and the empty chair. |
| A3 facts arrive as proof | Pass, except **"Made at home" (L039-L048)**: about 75 s that reads as a hardware tour (Tejas, Vikrant, Arighaat, Agni, exports, BrahMos). The words are fine; the pictures must carry it as ONE changing object (section 4). |
| A4 ladder | Pass: mystery L001-13, false calm L014-20, turn L021-23, stakes L024-32, confrontation L033-38, twist L049-53, return L054-61. The twist lands at about 73% of the runtime and the Sindoor map at about 48%. |
| A5 fiction vs fact | Pass (end card). |
| B1 ideas are objects that change | Strong: the thread, the plate, the platform bags, the roof rings, the single Tejas multiplying. Weak: L040 and L046 (two counters), L055 (three wireframes in a row). |
| B4 best image on the twist | Pass if the L049 move is one unbroken flight down the thread, from the table to the ridge to the other house. That shot is the film's poster. |
| C1 one subject per frame | Watch L048 ("everything stands together in one frame"). That is a clutter shot by design. Keep it to one silhouette line against light, not five lit objects. |
| C4 first person each act | Only the cold open has one (small hands). Add: your hand picking up the 2026 phone (L010), your view through the window at the roof (L038), your hand on the chair back (L057). |
| D5 silences | One planned (8 s at L053). Add a second, shorter one: the busy tone alone after L005. |
| D6 payoffs | Strong: plate/chair (L002 → L051), busy tone (L005 → L060), "Reached" (L010 → L057), phone (L005 → L058). |

**Teacher-film surface check (the thing to watch most).** The course lists the film's props as off limits: its phone, its clock, its time chip, its amber-in-darkness look. This story legitimately needs a phone, and a dark evening room lit by a warm lamp is close to that film's frame. Keep it ours:
- **No top time chip.** "Mumbai, 11 July 2006, 7:15" goes into the world: a wall calendar page, the TV ticker's date, the clock on the TV channel bug.
- **Saffron, not amber:** use the flag's saffron (#FF9933 family, more orange-pink) on a room that is *lit*, not a lamp in black. The 2006 room has tungsten light, a blue-grey TV glow and a whitewashed wall. The 2026 room is bright, near daylight.
- **Three different phones,** each the real object of its year: a beige landline (2006), a keypad phone (the L016 message), a smartphone (2026), and the soldier's phone on a video call. Never a glowing slab in the dark.
- The press-into-white melt (L008) is a skill the course lists (C3); it is fine once. Use other melts elsewhere: steam off the dal, a train window, snow.
- Not every scene is night. The harbour (L046) is in sun, the factory has daylight through skylights, and the ridge is blue-hour snow, not black.

**Colour roles.** Saffron = home, green = the forces, red = threat, white = what comes next. Two fixes:
- **The thread changes colour (B1).** It is red while it carries the attack to your table (L024-L026). From L027 on, the part the forces now hold turns green, from the far end inward. At L049 you follow a green thread to the ridge, so the twist image is already in the right colour.
- **The tricolour (L059)** must be in flag order: saffron top, white middle, green bottom. A strong payoff (D6): the roof's rings from L034 close into a 24-spoke navy wheel in the white band. The S-400's IAF name is Sudarshan Chakra, so the chakra is earned, not decorative.

## 4. The key visuals: what exists and what has to be built

Kit check (2026-12-18): `src/world/` has PostFX (bloom/grade), WorldMood (light presets), AimedCamera, BlockyPerson (posable people), FlatBuildings/FlatHouse, Props (Ground, SkyDome, FarCity, Stool…), DiegeticScreen (SmartphoneScreen, PlazaBillboard), UnitStack (countable blocks), CinematicVFX (smoke, embers, RadiantBlastDome), Effects (shockwaves, speed lines), VolumetricKit (clouds, glow sprites), SpaceKit.Earth. `src/math/` has SourceChip, GlyphNumber, Globe3D (2D), LogZoom, ScanReveal, TextFit. **There are no 3D models of jets, ships, carriers, submarines or missiles** (the engine's models folder only has Remy animations), and **no 3D map slab**. These get built as low-poly primitives in the kit's flat style, which matches the course ("quality comes from light, fog, camera, not model detail").

| Visual | Lines | Exists | To build (reusable → `src/world/`, with a README line) |
|---|---|---|---|
| The room, 2006 and 2026 (table, plate, chair, TV, door, phone) | L001-L013, L057, L060 | BlockyPerson, Prim boxes, PostFX, WorldMood, SmartphoneScreen | `Room` set built once and re-dressed for 2026 (CRAFT: "a place built once and revisited"). The soldier's house is the same set, re-dressed and lit green. |
| Railway PA: bench + one bag, then a platform of bags | L015, L018 | Prim, FarCity | `Platform` set; the bag repeats down the platform, each one flares red on its city's name. Sound: the L015 take (chime + PA chain). The announcement text is not shown as subtitles; a PA horn on a pillar is the visible source (DESIGN 10). |
| **The thread** | L023-L032, L049 | none | `Thread` (tube along a curve, with a moving contact point and a red → green colour front). The film's spine, used in 4 sections. |
| **3D map, India + Pakistan, nine sites** | L025-L031 | world_ind.json, d3-geo installed, Globe3D (2D only) | `MapSlab`: extruded country shapes from world_ind.json (official borders), a separate dashed LoC line, site pins from facts.ts, jet trails as arcs from Indian bases, sites lighting one by one with Bahawalpur last, camera pull-back to show reach. Cards: `MoD BRIEFING · 7 MAY 2025`, "9 SITES · PAKISTAN AND PoJK". |
| **Air-defence rings over the city** | L033-L038 | FlatSkyline, RadiantBlastDome, glow sprites, PostFX bloom | `DefenceDome`: three nested translucent rings or shells in green, red streaks that end in a flash on the ring that stops them. Ends on one lit window (first person). |
| Factory / production | L039-L040 | UnitStack | Use **UnitStack instead of a wall counter**: 1 block = Rs 1,000 crore; the decade-ago stack (about 50 blocks, "roughly a third") beside today's (154). Physical and countable (DESIGN 2, B2). |
| One Tejas → a formation | L041-L042 | none | `Jet` (low-poly delta wing, about 30 prims); instance it for 180. |
| Vikrant assembling in dry dock | L043 | none | `Ship` hull from stacked blocks that float in and lock (a UnitStack variant). |
| Submarine under water | L044 | fog, VolumetricKit | `Sub` silhouette + an underwater WorldMood preset. |
| Agni-5 MIRV split | L045 | trails (Effects), bloom | One light that splits into several curved trails. No warhead counts on screen. |
| **Harbour: ships turning around** | L046-L047 | none | `Harbour` set + `Ship` reused; the 686 → 23,622 counter on the quay crane (GlyphNumber on a DiegeticScreen-style panel), source chip `PIB · MoD`. Ships arrive heavy with foreign crates, turn, and leave with ours. |
| **The second empty chair** | L050-L053 | Room set | Same camera framing as L002 (a locked match), green light, the 8 s hold. |
| Wireframes: AMCA, TARA, TAARA | L054-L056 | none | One wireframe material; **one at a time**, each morphing into the next (B1), not three in a row. TAARA card: PROTOTYPE · NOT INDUCTED. |
| **Saffron, white, green → tricolour** | L059 | PostFX, colour roles | The rings close into the chakra in the white band (section 3). |

## 5. Things to settle at storyboard time (not now)

- The music map (WORKFLOW blank 3): suggested moods are calm (room) → suspense (blasts, Pahalgam) → build (thread, Sindoor) → shock/awe (roof) → resolve warm (made at home) → quiet sad (twist) → resolve proud (return).
- Packaging: vidIQ keyword research + titles + thumbnail (WORKFLOW step 6). The script doesn't have a title yet.
- Runtime: 1,236 spoken words at ~136 wpm ≈ 9.1 min, + 8 s silence + the L015 take + outro ≈ 9.6 min. That is inside the channel's 8-9+ minute goal.

## Owner decisions (2026-12-18)
- **Tone:** unapologetically patriotic, by design (before vs after 2014, "Hit India, and India comes for you", "Jai Hind"). The B6b neutrality default does not apply to this video. Facts stay sourced and military claims stay attributed.
- **Applied:** L043 "designed in India and built in Kochi"; L045 ends at "a different target". L018 kept as sourced.
- **Visuals:** 3D with the updated `src/world/` kit, per section 4.
