# Awkward Scale 10 (v2 re-cut): What If Every Punch Got 10× Stronger?

Rewrite of the scene plan around the **50 narration lines already paid for** (`engine/public/voice/v010/L001–L050`, full text in `paid_lines.txt`).
For the owner to read first. No rendering has been done yet.

## How to read this

Each narration line has a tag:

- **KEEP**: the paid audio is used as it is.
- **TRIM**: the paid audio is used, with a few words cut at word boundaries (we have exact word timings, so the cut is clean). The removed words are ~~struck through~~.
- **NEW**: a new short line to be voiced by Brandon. There are only 3, about 30 words in total.

Below each line, **Screen** describes what we show in the new version, and **Fix** says what was wrong in the current cut.

## The 6 big changes (why the current cut is confusing)

1. **Fred's scale is wrong.** From the stratosphere onward, Fred is drawn as big as Mumbai, then as big as the Earth. The viewer can't tell where he is or how big anything is. **New rule: from the bus launch (L021) onward we switch to first person (POV).** This is the view where the engine already looks good, and the narration is already in "you", so no line has to change.

   **The POV is Fred's own eyes, not a floating camera (owner note).** The camera sits inside Fred's head on his real body, so:
   - Both hands are visible whenever they're in front of him: the punching right hand, and the left hand when it grabs the wrist or braces.
   - When he looks down, we see his chest, belt, legs and sneakers, attached and moving.
   - During recoil and tumbles, his arms and legs swing into the frame.
   - The punch is his real right arm driving forward from the shoulder, not a fist that pops in from the corner.
   - The camera moves with his head, with a slight bob and a jolt on each hit.
2. **The punches never visibly connect.** A glass dome, a smoke puff or a manga flash covers each hit. **New rule: every punch gets a short "contact insert"** (fist meets object, 3–4 frames, from a low angle), **then a wide shot** of what reacts: the object flying, glass, dust, people running. Domes are removed entirely. Manga impact frames are kept only for punches 16, 17, 23 and 32.
3. **People act with their faces, and the engine can't do that.** In v2 people only *move*: running, ducking, phones going up, heads turning up. We show them as groups in wide shots, never in close-ups waiting for an expression.
4. **Some shots are hard to read**, so they're replaced. These include the square hole in the gym wall, the top-down view with a grey smoke blob, the seawall shots blown out by sun glare with Fred as a dot, the ocean crater with a tower standing inside it, the long fly-over of an undamaged city, and the flat orange circles over India.
5. **Music and sound effects were too loud (owner note).** For v2, music and SFX are both turned down:
   - The music bed under narration drops from about 0.056 to about **0.035**. The "battle overdrive" track used in Acts 3–4 is busy, so it should be swapped for a calmer drone bed..
   - The SFX master gain drops from 0.44 to about **0.30**.
   - SFX ducking under the voice goes from 0.30 to **0.20**.
   - Big hits stay punchy, but no hit is louder than the narration.

   Before the full render, I'll send a short 30-second audio sample to check the levels.
6. **The HUD is crowded.** v2 uses one line top-left only: `PUNCH 7 · 100 MJ`. The right corner (`99.999999...% c (GAMMA 3.8E+06) · 2,855 KM`) is removed. Big numbers appear in the world instead, on billboards, phones and the watch.

---

## 1. Hook: the 3-punch rule demo (0:00–0:30)

**L001 KEEP** · *"One hundred joules. A normal gym jab."*
**L002 KEEP** · *"Ten times stronger — one kilojoule. A heavyweight cross."*
**L003 KEEP** · *"Ten times stronger again — ten kilojoules. Ten metric tons of force... straight through a brick wall."*

**Screen:** Three fast contact inserts on the heavy bag, each in a tighter shot than the last.
1. The fist taps the bag, which barely moves.
2. The bag swings, and the chain jerks tight.
3. The bag tears off the chain and bursts through the brick wall, and bricks tumble out onto the sunlit street.

Then a 6-second wide outside: dust drifts across traffic, cars brake, and the title fades in.

**Fix:** The current hook opens on a slow wide shot and puts the title over the gym from far away. The wall hole is a clean square cut. In v2 the hole is ragged, with loose bricks falling out (`destructible/`).

**L004 KEEP** · *"Two rules. You cannot be hurt. And every punch packs ten times more energy than the last."*
**L005 KEEP** · *"Once it starts, your right arm won't stop. And Newton's third law is wide awake."*

**Screen:** The whole bit plays in reverse (a rewind) back to the quiet gym, and the narration runs over the rewind. On "right arm won't stop", we cut to a tight insert of the red hand-wrap twitching.

---

## 2. The gym: punches 1–3 again, slower (0:30–1:30)

**L006 KEEP** · *"Inside the quiet gym, your training partner waves goodbye and heads for the door. Punch one lands at thirty kilometers an hour. The bag barely sways."*
**L007 KEEP** · *"Punch two hits ninety-five kilometers an hour. The steel chain screeches, nudging your sneakers back. Your friend pauses by the shutter and looks over."*
**L008 KEEP** · *"You stare at your red wraps... and test one more."*
**L009 KEEP** · *"Punch three cracks nearly three hundred kilometers an hour! The ceiling bolt snaps, leather bursts, and the bag blasts straight through the brick wall right past your friend!"*

**Screen:** The partner is only ever a figure in the background: walking to the door, stopping, turning his head. We never cut to his face. On "nudging your sneakers back", we use a low insert of the sneakers sliding on the blue mat. For punch 3, a slow-motion insert of the bolt snapping, then the same bag-through-wall shot as the hook from a new angle (from outside, looking in).

**Fix:** There are fewer close-ups of Fred's face, which the current cut uses a lot.

**L010 TRIM** · *"~~Your friend drops his bag and stumbles back.~~ Then your elbow cocks back on its own. You grab your wrist, lose, and sprint outside for empty space."*

**Screen:** An insert of the left hand grabbing the right wrist and the right arm pulling free. Then a third-person shot from behind as Fred runs out through the shutter.

**Fix:** The "stumbles back" acting doesn't read in the current cut, so the words are cut.

---

## 3. The street: punches 4–6 (1:30–3:00)

**L011 KEEP** · *"By the chai stall, a friend spots you running, smiles, and raises a hand to wave hello."*
**L012 KEEP** · *"Then your shoulder locks beside the roadside tree right next to him. Punch four — one hundred kilojoules!"*
**L013 KEEP** · *"Five times a fifty-caliber sniper round, at jetliner speed! The trunk snaps clean in half, showering leaves as your friend freezes mid-wave and bolts for cover!"*

**Screen:** The chai stall gets a distinct look (steel kettle, glass tumblers, a yellow awning) so this friend isn't confused with the gym partner. Contact insert of the fist hitting the trunk, then a wide: the top half of the tree topples across the road, leaves rain on the awning, and the friend runs behind the stall.

**Fix:** In the current cut the tree just disappears in a green burst and nothing falls. In v2 the top half physically falls.

**L014 KEEP** · *"Commuters freeze and pull out their phones. Ahead, a police cruiser blocks the lane with strobes flashing, and a sergeant steps out raising a hand to stop you."*
**L015 KEEP** · *"You wave him back — too late! Your elbow snaps into the steel streetlamp between you. Punch five — one megajoule!"*
**L016 KEEP** · *"Mach two point four! Nearly three thousand kilometers an hour. The blast shreds your red wraps, blows out shop glass, staggers the sergeant back, and skids you across the crosswalk!"*

**Screen:** A phone screen insert (`DiegeticScreen`) shows Fred on someone's camera, recording. Wide shot of the cruiser sliding to a stop with strobes on the asphalt. Contact insert as the lamppost bends in a V, then a wide where every shop window along the street blows out at once, as a wave. Fred slides backward along the zebra crossing, leaving scuff marks.

**L017 KEEP** · *"Officers wave everyone behind the cruiser as a drone drops overhead. You dodge into the open lane — and your arm winds back beside a parked sedan."*
**L018 KEEP** · *"Punch six — ten megajoules, Mach seven point seven! The blast flips the car forty meters down the avenue, sending bystanders diving as recoil slides you eight meters back!"*

**Screen:** The drone appears as a top-down shot from the drone's own camera, which gives a clean map of the street. Contact insert on the car door, then the car tumbles end over end down the avenue (real physics, it bounces twice). The "8 meters back" is shown as a slide with two long scuff lines.

---

## 4. The bus and the launch (3:00–3:40). The switch to POV happens here.

**L019 KEEP** · *"Behind the cordon, officers shout as your arm locks in front of an eleven-ton red BEST bus."*
**L020 KEEP** · *"Punch seven — one hundred megajoules! Mach twenty-four — orbital velocity!"*
**L021 KEEP** · *"A thirteen-meter shockwave heaves the bus airborne... and equal-and-opposite recoil launches you backward over the rooftops as the whole street stares straight up at the sky!"*

**Screen:** The last third-person shot. Fred stands small next to the huge red bus. Contact insert (the first manga-style frame, kept very light), then a wide as the bus lifts and rolls.

**The switch to POV has no cut (owner note).** It's one continuous camera move, like the character switch in GTA:
1. Fred is launched backward. The third-person camera follows him up over the rooftops from behind and slightly above.
2. The camera catches up, swings around behind his head, and pushes forward *into* it. As it passes through, it goes through the back of the cap and the head disappears from view; there's no flash and no fade.
3. The camera settles at Fred's eye height. Now we see his own arms, chest and legs from his eyes, and the street drops away below. The people on it are tiny and looking up.

The move takes about 2.5 s and eases out so it lands softly. From this point the camera never leaves Fred's head until the ending.

**Fix:** The current cut shows an empty sky shot and Fred as a dot between buildings, and the launch doesn't read.

**L022 KEEP** · *"From here, you aren't running. Newton's third law is driving."*

**Screen:** In POV you tumble once and the horizon spins, then it steadies over downtown.

---

## 5. Downtown and the sea: punches 8–12 (3:40–5:20)

**L023 KEEP** · *"Across the downtown plaza, crowds look up as every giant billboard flips to live skycam news. You skid onto the boulevard... beside a three-story corner building."*

**Screen:** POV landing as the ground rushes up, then a skid with sparks from your shoes. The billboards show you (the third-person view, as a "news feed"). This is a neat way to see Fred without the third-person camera.

**L024 KEEP** · *"Punch eight — one gigajoule! A Tomahawk missile warhead. A twenty-nine-meter blast shatters the columns, sends shoppers sprinting indoors under slamming shutters, and drops the drone out of the sky!"*

**Screen:** In POV the fist hits a column. Then a wide (reverse angle, not top-down): the corner building's ground floor gives way and it sags, shutters slam down along the whole street, and the drone spins down.

**Fix:** The top-down shot with a grey smoke blob is gone.

**L025 KEEP** · *"Recoil slides you to a twenty-eight-story skyscraper. Punch nine — ten gigajoules! Two point four tons of TNT at Mach two hundred and forty-two!"*
**L026 KEEP** · *"Fire and billowing smoke tear out the base... rocketing you across South Mumbai, past stunned promenade crowds, straight onto the Marine Drive seawall!"*

**Screen:** In POV you look *up* the skyscraper before the punch, which shows the scale. After the hit, a wide shows fire out the base and the tower leaning but standing. Then POV flight low over the city at rooftop height, with the curve of Marine Drive coming up ahead (the "Queen's Necklace" shape is recognisable).

**Fix:** The current cut shows a dark wall, then a washed-out seawall shot.

**L027 KEEP** · *"Open Arabian Sea behind you. Maybe water can swallow the next one."*

**Screen:** In POV you stand on the seawall and turn to look at the open sea. The sun is high and behind the camera, **not in the frame**, so no glare.

**L028 KEEP** · *"Punch ten hits the seawall at one hundred gigajoules — double the Mother of All Bombs! Ninety-meter spray erupts, skipping you out over the harbor!"*
**L029 KEEP** · *"Punches eleven and twelve fire downward — one terajoule, then ten. Nearly one percent light speed. Seawater flashes to steam in a glowing crown cavity... blasting you straight into the sky!"*

**Screen:** A wall of spray, then POV skipping across the water like a stone (2 bounces). For punches 11–12 the fist points straight down at the sea. A crater opens in the water with a white crown of spray, the steam goes up past the camera, and the sea drops away.

**Fix:** The current cut has a tower standing *inside* the water crater, which made no sense. In v2 it's only water.

---

## 6. Climbing: punches 13–17 (5:20–6:50)

**L030 KEEP** · *"Climbing smoothly on every downward recoil, your punches stop acting like impacts... and act like nuclear blasts."*
**NEW-1** · *"Mumbai is a grey smudge now. Smaller than your thumbnail."* (about 10 words, calm)

**Screen:** In POV, looking straight down past your own fist. The city shrinks to a grey patch on the coast, and your fist covers it. **This one shot fixes the scale problem:** the viewer *feels* how high you are.

**Fix:** The current cut has a long fly-over of a huge undamaged city, plus Fred as big as Mumbai.

**L031 KEEP** · *"Punch thirteen — one hundred terajoules, one point six times Hiroshima. A mushroom plume rises over Mumbai Bay."*
**L032 KEEP** · *"Punch fourteen, one petajoule. Fifteen, ten petajoules — two point four megatons, shaving the Western Ghats ridge flat into the purple stratosphere!"*

**Screen:** Each punch is aimed down: a white flash, a ring of shock spreading over the sea and land, and a mushroom cloud rising *toward* you. The sky goes from blue to purple at the top of the frame. The Ghats are the green ridge, and you see a strip of it go brown.

**Fix:** The orange-disc and line-burst "blasts" are replaced by shock rings and plumes.

**L033 KEEP** · *"Then, at punch sixteen, classical physics breaks."*

**Screen:** Two seconds of near silence. Your fist is in frame, still, and the watch glows. (This is a good place for the music drop.)

**L034 KEEP** · *"One hundred petajoules pushes your fist to sixty-nine percent light speed. Air can't escape. Nitrogen and oxygen nuclei slam head-on into your knuckles at three hundred and sixty mega-electronvolts... igniting atmospheric nuclear fusion!"*
**L035 KEEP** · *"Every swing ignites a miniature star! Punch seventeen hits one exajoule — ninety-seven point eight percent light speed, nearly five times the Tsar Bomba — kicking you into orbit!"*

**Screen:** The one stylized anime beat (shot list Gita 3a). A slow-motion insert: air glows around the knuckles, blue, then white. Then a manga impact frame (tier 4), and a star-bright flash that turns the whole screen white. The flash fades out to black space with the Earth's curve below.

---

## 7. In orbit: punches 18–23 (6:50–7:45)

**L036 KEEP** · *"Punch eighteen packs a magnitude nine point five quake. Glowing orange fissures tear across India."*
**L037 KEEP** · *"Punch nineteen blasts air into space. Punch twenty crosses one zettajoule — more than all humanity uses in a year."*
**L038 KEEP** · *"Punches twenty-one and twenty-two strip the clouds in a supersonic ring around Earth."*

**Screen:** POV from orbit, looking down at India (official map). The fissures are thin glowing orange lines that spread like cracks in glass. The cloud ring is a circle of clear sky that grows outward from the impact.

**L039 KEEP** · *"Punch twenty-three slams one yottajoule — over twice the Chicxulub dinosaur-killer! Molten rock erupts into orbit, pushing you twenty thousand kilometers into deep space!"*

**Screen:** Glowing rocks fly up *past the camera*, and the Earth shrinks until it's a whole globe in front of you.

---

## 8. Deep space: punches 24–32 (7:45–8:35)

**L040 KEEP** · *"Twenty thousand kilometers out, Einstein's relativity takes over. Your fist can never reach light speed... so your Lorentz factor climbs into the trillions instead."*

**Screen:** In POV the Earth is a whole globe in front of you, a bit smaller than your fist. The only big number shown is on the watch face: `γ = 3,800,000`, climbing.

**Fix:** The current cut has Fred standing in space as big as the planet. In v2 the Earth is far away and you are small.

**L041 KEEP** · *"Punch twenty-four sparks a global firestorm. Twenty-five boils the coastal shelves."*
**L042 KEEP** · *"Punch twenty-six hits one ronnajoule — turning a quarter of Earth's oceans to steam. Twenty-seven slams ten ronnajoules — nearly triple the energy to boil every drop of water on Earth!"*
**L043 KEEP** · *"In seconds, the blue marble turns dark and bare. The atmosphere strips into space."*

**Screen:** The globe changes **gradually**: an orange glow spreads, then white steam covers it, then the steam blows off into space and leaves a dark brown, bare planet.

**Fix:** The current cut jumps abruptly from a blue globe to a white ball to a red ball. That breaks the continuity rule and looks like a different planet.

**L044 KEEP** · *"Twenty-eight melts the crust to magma. Twenty-nine splits the mantle. Thirty lifts glowing continents off the globe."*
**L045 KEEP** · *"Punch thirty-one hits one hundred quettajoules — forty percent of Earth's gravitational binding energy. The planet cracks open... as your right elbow cocks back one last time."*

**Screen:** Cracks glow across the globe, and plates of crust lift off slowly like a peeling shell. On "cocks back", your arm pulls out of the frame (POV) and the shot holds.

**L046 KEEP** · *"Punch thirty-two. One thousand quettajoules — ten to the thirty-three joules. Four times the energy holding Earth together."*

**Screen:** Tier 5 impact frame. The planet breaks into a glowing cloud of chunks that slowly drift outward, and the Moon is visible beyond them. Then 6 seconds of silence with only the debris spreading.

**L047 KEEP** · *"Ten to the power of thirty-three... from one hundred joules, multiplied by ten just thirty-one times."*
**NEW-2** · *"Thirty-two punches. That's all it took."* (about 7 words, quiet)

**Screen:** A simple graphic over the debris: a row of 32 small dots, one lighting up per punch, very quick, ending on the gym bag icon. It shows the whole journey in 3 seconds.

---

## 9. Ending (8:35–8:50)

**L048 KEEP** · *"Let's put the planet back together."*

**Screen:** The rewind: debris flies back together into the Earth, you fall back through the clouds and the city, and you land in the gym. (It echoes the rewind from the hook.)

**L049 KEEP** · *"Back in the sunlit gym, the bag sways untouched, and your friend waves goodbye at the door. You unwrap your hands, set the cloth on the bench... and walk out behind him."*
**NEW-3** · *"Gently."* (1 word, said with a smile, after "walk out behind him", as a small joke)

**Screen:** Third person is fine here because it's calm and slow. Fred unwraps his hands, and the friend is a figure at the door.

**L050 KEEP** · *"Awkward Scale. Simulations where reality gets pushed... until it gets awkward."*

**Outro card:** Up Next teaser (keep the current one).

---

## Totals

| | Lines | Audio |
|---|---|---|
| KEEP | 49 | all paid |
| TRIM | 1 (L010, 2.7 s cut) | paid |
| NEW | 3 lines, ~18 words | about 50 credits of ElevenLabs |

The runtime stays at about **8:50**.

## What gets reused vs. rebuilt

- **Reused as is:** all audio, SFX and music; the gym, street, downtown and Marine Drive sets; the bus, car and police props; the ocean crown splash; the India globe.
- **Changed:** camera work in Acts 3–5 (POV instead of third person), the contact inserts, and removing the domes and discs.
- **New engine work:** a full-body POV camera (the camera sits in `ArticulatedFred`'s head, and his whole body stays rendered, so hands, legs and torso show), the third-person-to-POV camera push, a toppling tree, a sagging building, a gradual planet color change, and the 32-dot recap graphic.
