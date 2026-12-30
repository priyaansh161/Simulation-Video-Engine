# awkward-scale-12: Storyboard + sound plan (v3, Opus director pass, 2026-12-11)
Build: `src/videos/v012/` (plus a Composition in `src/Root.tsx`) in the separate repo `../Mostly-Unpacked-Explainer-Engine/` (own git; commit + push code and kit upgrades there; read its CLAUDE.md + README first). SCRIPT/STORYBOARD/metadata stay in this folder. Audio: generate here with `scripts/narrate.py` / `sfx.py` / `music.py`, then in the explainer repo run `python scripts/pull_audio.py v012` and `python scripts/math_data.py v012`. Timing comes from the voice clock (`makeVoiceTimeline` + `vt.cue`), as in v011. Kit pieces reused from v011: `Pop`, `Draw`, `CaseCard`+`Stamp`, `Bar`, `Grain`, circle wipe. New pieces made for this video only (they can move into the kit later): `PipeNetwork` (glowing lines that draw along a path, with flowing particles), `SocketHUD` (4 sockets, fill + stamp), `PhoneChat`, `ScoreBoard`, `RackGrid`, `Stopwatch`, `Meter`, `OrbitSwarm`, `Island`+`Bridge`. No 3D, no Fred, no burned-in subtitles.
Camera: `MathCamera`. Every move has a reason: push-in means realisation, pull-back means scale or isolation, a dive follows the answer, a lateral move means discovery, locked-off means deadpan.
Per act: build → low-res preview with voice → contact sheet every 1.5 s → my director's review → owner approves → next act.

## ACT 1: Hook → supply lines → late start (§0-2, ~2:00)
| Shot | Size / angle | Camera move | Why this shot | FG / MG / BG | Dur | Transition + why | Sound |
|---|---|---|---|---|---|---|---|
| 1.1 | extreme close, black: one coin drops into frame and clangs down; meter races to "$1.25B / month"; arrow from a blank rival slot to "ELON" | locked-off, then a tiny shake on the clang | money first: the strangest fact is the first thing seen and heard; the blank slot hides who pays (loop 1) | coin / meter / black | 6 s | cold open, no title | heavy coin clang on frame 1, meter ticks, no music yet |
| 1.2 | pull back to wide: the coin sits on the Grok sliver at the bottom of the leaderboard; red LOSING stamp | fast pull-back, then locked-off | contrast in one move: the money lands on the loser; the stillness sets up the deadpan "Badly." | coin + sliver / bars / graphite | 5 s | continuous move | whoosh on pull-back; stamp thump lands after "Badly." |
| 1.3 | close: meter flips ×12 to "$15B / year", a "?" hangs over it | push-in on the "?" | raises the stakes on "fifteen billion"; the question stays on screen | meter / "?" / dark | 5 s | — | register roll; music drops out on "why would" |
| 1.4 | dark map: a pin drops on Memphis, an old factory outline draws itself | slow push-in on the factory | plants the image the twist and the landing pay off; a real place makes it concrete | factory / pin / dark map | 5 s | cut on "The answer" | pin tick; low electrical hum rises |
| 1.5 | factory outline hums, "?" still hanging | static | designed 2 s silence, so the tease lands | factory / "?" / dark | 3 s | ⏸ | silence, low hum |
| 1.6 | close on a phone, "Why is the sky blue?" typed, answer appears | DIVE: camera plunges into the answer bubble | signature move: from a familiar thing into the hidden machine | answer / screen / dark | 6 s | match cut: bubble → pipe mouth | typing taps, then whoosh |
| 1.7 | inside the pipe, travelling | forward track; the pipe splits into four | discovery: the answer has roots | flowing particles / pipe / graphite | 8 s | — | rushing air, four tones as lines split |
| 1.8 | wide utility map: four stations, labels draw on the word that names each | slow pull-back | the whole system at once: clarity | stations / lines / grid | 14 s | — | one pop per station, its own tone |
| 1.9 | HUD strip draws four empty sockets at the top | locked, sockets pulse | promise: we'll fill these | sockets / map / dark | 4 s | ⏸ 2 s | heartbeat-like pulse |
| 1.10 | calendar 2015: OpenAI door, silhouette in; 2018 out; 2023 xAI door | lateral track along a timeline | irony told in one move: in, out, start over | doors / silhouette / calendar | 14 s | circle wipe (new chapter) | door creak ×2, footsteps |
| 1.11 | wide race track, runners far ahead, xAI marker alone at the start | slow pull-back | isolation and an underdog feeling | marker / track / runners | 10 s | ⏸ 2 s | wind, silence |

## ACT 2: Line 1 words, line 2 real world (§3-4, ~1:55)
| Shot | Size / angle | Camera move | Why this shot | FG / MG / BG | Dur | Transition + why | Sound |
|---|---|---|---|---|---|---|---|
| 2.1 | travel down the cyan line into station 1: a vast library with a FINISHED sign | track in, then a slow push to the sign | the old internet is complete and dead | shelves / sign / dusk blue | 8 s | travel along the line (motivated) | page rustle, dry room tone |
| 2.2 | firehose of posts, timestamps ticking | tilt up as posts rain in | live vs finished: energy returns | posts / clocks / cyan | 8 s | cyan flare | pops accelerate, cyan hum |
| 2.3 | price tag "$44B, 2022", then the X logo slides into the xAI box "2025" | push-in then slide | the money and the merger as one gesture | tag / logos / grid | 12 s | — | cash tick, a heavy *thunk* as the logo seats |
| 2.4 | the "real time" badge stamps on the xAI box | locked | xAI's own pitch, shown as a badge | badge / box / cyan | 4 s | — | small stamp |
| 2.5 | split: "Twitter 2022 \| xAI 2023", the gap pulses | static, hold | the dates alone carry the twist | dates / gap / dark | 6 s | ⏸ | silence, one clock tick, then a low thud |
| 2.6 | socket 1 lights cyan; red INHERITED stamp | locks on the HUD | progress + verdict | socket / stamp / map | 3 s | — | glass clink + stamp |
| 2.7 | travel down the amber line to station 2: a text paragraph "catches" a ball, and the ball falls through it | locked-off | words fail at physics: light comedy | text / ball / floor | 7 s | travel | typewriter, then the ball's thud |
| 2.8 | world map fills with amber car dots and camera cones (official India boundary if India is visible) | long pull-back from one car | scale by contrast: one car becomes a planet of dots | dots / map / amber | 10 s | — | dots pop into a shimmer |
| 2.9 | close on one dot: swerve, kid chasing a ball | push-in, a quick freeze-frame | the rare moment is the value | car / kid / dashed path | 5 s | — | tyre squeal, cut to hush |
| 2.10 | counter "10 billion+ miles (Tesla says)", robot silhouette lifts a box | tilt up from counter to robot | the knowledge transfers: wonder | counter / robot / amber | 9 s | — | counter ticks, servo whirr |
| 2.11 | wide: the amber station floats off on its own island, "TESLA: separate public company" | pull-back, island drifts away from the map | THE CATCH: the piece isn't where we thought | island / label / sea of graphite | 7 s | the map literally cracks | ice-crack sound, music dips |
| 2.12 | thin bridge draws to xAI, "$2B, Jan 2026"; vote bars, close | lateral track along the bridge | connected, not owned: precise, fair | bridge / bars / dark | 9 s | — | rope creak, two tones for the vote |
| 2.13 | socket 2 lights amber with a dotted outline, INHERITED + "connected" | locks on HUD | verdict #2 rhymes with #1 | socket / stamp / map | 3 s | — | clink + stamp (same as 2.6) |

## ACT 3: Line 3 computers, line 4 power, the bill (§5-7, ~2:20)
| Shot | Size / angle | Camera move | Why this shot | FG / MG / BG | Dur | Transition + why | Sound |
|---|---|---|---|---|---|---|---|
| 3.1 | travel down the violet line to an empty old appliance factory, "Memphis" | push-in through the door | emptiness before the build | floor / sign / violet dusk | 6 s | travel | echoing room tone |
| 3.2 | cables link racks into one glowing grid | lateral dolly | "wired to think as one": the hard part made visible | cables / racks / violet | 6 s | — | click-clunk as links seat |
| 3.3 | top-down rack grid fills in fast-forward: counter 0→100,000 vs stopwatch 122 days; a "normal build: years" ruler barely starts | static top-down | contrast inside one frame: a full grid vs an empty ruler | racks / counters / ruler | 14 s | — | fans spin up, ticks accelerate, 4 s ⏸ of fan hum |
| 3.4 | bigger sibling "Colossus 2: 91 days (SpaceX filing)" | pull-back to reveal it beside the first | escalation | racks / stopwatch / dark | 6 s | — | deeper hum |
| 3.5 | three equal cards: turbines / NAACP / xAI exempt; gavel "case continues" | locked, cards slide in one by one | neutral: equal size = equal weight | cards / gavel / grey | 12 s | palette drops to grey | no music, three soft thuds |
| 3.6 | socket 3 lights violet, stamp BUILT FOR AI (green, not red) | locks on HUD | the pattern breaks: a new colour of stamp | socket / stamp / map | 3 s | — | brighter chime + stamp |
| 3.7 | yellow line: city skyline icon beside the factory, same glow; batteries stack; grid cable plugs in "≈1 GW, Nov 2026" | slow tilt up the battery stack | scale by contrast: a city next to one building | city / batteries / yellow | 12 s | travel | transformer hum, plug thunk |
| 3.8 | lift-off: camera rises past clouds to orbit; a satellite swarm unfurls | long pull-back | audacity, the widest shot in the film | swarm / Earth / star-black | 10 s | — | whoosh, rising shimmer, music opens up |
| 3.9 | counter flips to "1,000,000" | locked (deadpan) | "A million." lands on the image | number / swarm / black | 2 s | — | a single dry tick |
| 3.10 | tag "applied for, not approved" + skeptic quote card (attributed) | static | the dream gets an honest doubt | card / swarm / dark | 5 s | — | wind drops out |
| 3.11 | socket 4 lights yellow, BUILT FOR AI; orbit part stays dotted "proposed" | locks on HUD | verdict #4 | socket / stamp / map | 3 s | — | chime + stamp |
| 3.12 | red meter "burned in 2025: ~$6.4B", price tags on racks, the tiny Grok sliver beside it | push-in on the needle | dread from contrast: huge spending, tiny usage | meter / tags / sliver | 12 s | palette reddens | meter ticks, bass drone, then 3 s of silence |

## ACT 4: Twist, disclosure, plan or pattern, landing (§8-10, ~2:45)
| Shot | Size / angle | Camera move | Why this shot | FG / MG / BG | Dur | Transition + why | Sound |
|---|---|---|---|---|---|---|---|
| 4.1 | case file slams: "THE COMPETITOR IS A CUSTOMER" | locked | announces the peak | card / stamp / graphite | 4 s | 1 s silence before the slam | stamp thud |
| 4.2 | SpaceX + xAI logos merge "Feb 2026"; four lines feed one white pipe | push-in on the merge | everything under one roof | logos / pipes / white glow | 8 s | merge flash | four tones resolve into one chord |
| 4.3 | phone again: Claude app, a question; DIVE into the answer, down the pipe… to Memphis | repeat of 1.6 dive, same framing | THE PEAK, shown not told: the rival's answer runs down his pipe | answer / pipe / factory | 10 s | match cut, rhymes with Act 1 | typing taps, whoosh, then the factory hum |
| 4.4 | the hook's "?" meter fills in: "$1.25B / month" | push-in, then hold 4 s | pays loop 1 with the same object it opened with | meter / coins / dark | 7 s | — | register hit, then silence |
| 4.5 | ×12 = "~$15B / year" beside "$6.4B burned", the bar is more than twice as tall | locked | pays loop 3 with a comparison you can see | two bars / labels / dark | 6 s | — | two rising tones |
| 4.6 | Anthropic's other suppliers appear as two small pipes (Google, Amazon) beside Elon's | pull-back | fairness: renting is normal; this is one more supplier | pipes / logos / map | 7 s | — | soft pops |
| 4.7 | 90-day clock "a deal, not destiny" | slow push | cools the heat | clock / contract / grey | 6 s | grey drain | quiet tone |
| 4.8 | plain card "Made with AI tools, including Claude", nothing moves | locked-off, 1.5 s hold after the line | honesty as a deadpan beat; stillness = sincerity | card / dark | 9 s | hard cut | room tone only |
| 4.9 | four sockets with stamps; the lines redraw to meet at one silhouette, not one logo | push-in on the join point | the film's conclusion, made visual | sockets / lines / silhouette | 14 s | — | pen draw, low chord |
| 4.10 | Grok sliver ~2% (web visits) next to the full stack | locked | the honest counterweight | sliver / stack / grey | 6 s | — | one low note |
| 4.11 | balance scale tips, then rocks | locked-off | left unresolved on purpose | scale / labels / grey | 8 s | — | creak, settle |
| 4.12 | two paths from the 90-day clock: "more rivals rent" / "they walk away" | lateral split | gives the viewer a test to watch (comment bait) | paths / clock / grey | 8 s | — | two tones |
| 4.13 | LANDING: phone, "Why is the sky blue?", reverse dive: the camera pulls out of the answer, back down the pipe, to a quiet wide night shot of the Memphis factory, fans glowing | long continuous pull-back | human scale: your question, a real building, at night | phone → pipe → factory | 12 s | reverse of 1.6 | music resolves, a single warm chord, distant fan hum |
| 4.14 | scoreboard returns with a second tab: "Who owns the factory?"; tagline | pull-back | the new way to read the scoreboard | tabs / tagline / graphite | 8 s | — | soft sting |
| 4.15 | Up Next teaser card | static | required outro | card / graphite | 5 s | — | tail |

## Sound plan (whole film)
- **Bed:** a quiet steady bed under the narration (owner rule). It drops out completely at six designed silences: 1.5, 2.5, 3.12, 4.1, 4.4, 4.8. Music may build only where nobody is speaking: the 3.8 lift-off and the 4.13 landing.
- **Signature sounds:** each line has its own tone (cyan high, amber warm, violet low, yellow electric). The four tones play when the pipe splits in 1.7 and resolve into one chord at the merge (4.2). The sound tells the film's story without pictures.
- **Rhymes:** the stamps in 2.6 and 2.13 use the same sound, and the BUILT FOR AI stamps in 3.6 and 3.11 use a brighter one, so the verdict can be heard. The dive whoosh in 1.6 plays again in 4.3 and reversed in 4.13.
- **First 6 s:** one low note, then the bars pop and the stamp thumps on "Badly."; silence for 0.3 s, then the coin starts rolling.
- **Peak:** silence → stamp → whoosh down the pipe → register hit → 4 s of silence. No music under the $1.25B line.
**Music cue map (owner, 2026-12-12: a different cue per section, one shared palette).** All cues share a palette (dark electronic, soft analog bass pulse, low pads, server-room ticking, 88 BPM), so the changes feel like one score shifting mood, not a playlist. Each cue sits about 13 dB under the voice and crossfades over 1.5-2 s at section breaks.
| Cue | Sections | Feeling | Length | Status |
|---|---|---|---|---|
| C1 hook pulse | §0 (enters after the coin clang; out on "why would") | tense heartbeat | 30 s | to make |
| C2 discovery | §1-2 | curious, travelling, a little wonder | 80 s | to make |
| C3 library | §3 | warm but dusty, the "finished" internet; dull at the INHERITED stamp | 50 s | to make |
| C4 uneasy | §4 | curious with unease (`v012_cue_tesla`) | 60 s | ✅ made |
| C5 build | §5-6 | speed and ambition, pulse quickens; opens up wide at the orbit lift-off, then drops for "A million." | 110 s | to make |
| C6 dread | §7 | near-silent low drone, the bill | 30 s | to make |
| C7 twist | §8 | build, cut out for the $1.25B line, warm resolve (`v012_cue_twist`) | 60 s | ✅ made |
| C8 resolve | §9-10 | reflective, then one warm chord under the landing and tagline | 100 s | to make |
- **Generated SFX (~12, short):** typing, whoosh, coin roll, register, stamp ×2 (dull/bright), clock tick, glass clink, fan spin-up, cable clunk, plug thunk, ice crack. The music bed is generated too. All go in the credits list in `metadata.json`.

## Director's review before each act goes to the owner
Contact sheet every 1.5 s plus stills of each key moment. Score each shot 1-5 on focal point, scale, motivated motion, palette and overlaps; fix anything under 4. Run the thumbnail test, the sound-off and picture-off tests, and the boredom test (nothing new for 4 s). Then run `check_motion.py`, `check_audio.py` and `check_direction.py`.
