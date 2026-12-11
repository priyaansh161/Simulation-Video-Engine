# awkward-scale-11: Shot list (act by act)
Look approved by owner 2026-12-10 from `style_test_v1.mp4` (comp `V011-StyleTest`): **colourful flat 2D**, Pi-style self-drawing, cut-paper shadows, pop-in bounce, light grain, one colour palette per era, circle-wipe between eras, case-file cards with a TRUE/MYTH stamp, one-way doors that slam. No 3D, no Fred.
Build: `explainer-engine/src/videos/v011/`. Timing comes from the voice clock (`makeVoiceTimeline` + `vt.cue`), like Pi. Each act: build → low-res preview with voice → contact sheet every 1.5 s → owner approves → next act.

## Reusable pieces to move into the kit (`explainer-engine/src/math/`)
From the style test: `Scene` (era layer + circle wipe + CSS grade), `Pop`, `Draw` (pathLength draw), `Chapter` pill, `CaseCard` / case-file tab + `Stamp` (TRUE / MYTH), `Door` (swing-shut + dust + shake), `Bar`, `Grain`, paper shadow `Defs`. Video-only: icons, boats, chess board.

## Era palettes
| Era | Background | Accents |
|---|---|---|
| Hook / present | indigo #1A1446 | hot pink #FF4FA3, mint #2EE6A6, gold #FFD23F |
| 1950s | sepia paper #F4E6C6 | brown ink #4A2E1A, stamp red #B0261C, teal machine #2F6F73 |
| 1960s ELIZA | dark green-black | amber terminal #FFC857 |
| AI winter | frost blue #CFE6F5 → #5C8FB8 | white frost, one warm flame |
| 1997 chess | charcoal #15131A | gold #F2C14E, violet #9B8AFB |
| 2012 | near-black | neon green #39FF88 |
| Go 2016 | warm wood #E0B872 | black/white stones, red highlight |
| Case files | bright, per story (boat = lagoon teal) | cream card #FFF4D6, red stamp #E0263A |
| 2017-2022 language | magenta #7A1FA2 | full spectrum dots |
| Science 2020s | full spectrum, white bg #FFF8EE | protein rainbow |
| "When it gets clever" | deep plum #2A0E3A | warning orange #FF7A3D |
| Future | sunset #3B0F6E → #FF6A3D | door colours |

## ACT 1: Hook → winter (script §0-3, ~2:05)
| Shot | Visual | Transition | VO |
|---|---|---|---|
| 1.1 | Three case-file glimpses slam in (vision impairment / chess board rewrites itself / box door opens) | hard pops, thump each | §0 lines 1-2 |
| 1.2 | Indigo chart: line flat for decades, rockets off the top, icons pop on it | camera push-in on the steep part | §0 line 3 |
| 1.3 | Freeze, tape rewind, sepia drain, year rolls 2026 → 1950 | sepia grade | §0 line 4 |
| 1.4 | Sepia paper: Turing's question types itself; sketch of Turing (PD only) | — | §1 |
| 1.5 | Reel computer, "ARTIFICIAL INTELLIGENCE" stamp, 1956 calendar "one summer" with pages flipping to many years (deadpan beat) | pan right | §1 |
| 1.6 | 1958 newspaper (paraphrased headline), punch card "LEFT or RIGHT?" | slide | §1 |
| 1.7 | Amber terminal: ELIZA chat types itself, its tiny rule list pops out | circle wipe | §2 |
| 1.8 | Frost creeps, funding bars shrink, flame survives; backprop signals flow backwards | colour cools | §3, 3 s pause |

## ACT 2: Chess → seeing → Go → first case files (§4-7, ~2:20) — director pass 2026-12-11
Beats: `BEATS.md` B1-B16. Camera = `MathCamera` keys (motivated moves only); the Scene drift stays tiny, just enough to pass the motion check.
**What changed vs the first Act 2 table:** every shot now has a reason; static layouts became pushes / pull-backs / dollies tied to a reveal; scale is shown by contrast (one phone → a lit world; one stone vs 10^170); the palette moves with the feeling (cold steel on "we never did", lights dim for Move 37, warm gold for Lee Sedol, dusk for his retirement, ice-blue for AlphaZero); two designed silences (1 s before the door locks, 3 s before Move 37) with the music dipping out; spikes alternate with breathers.

| Shot | Size / angle | Camera move | Why this shot | FG / MG / BG | Dur | Transition + why | Sound |
|---|---|---|---|---|---|---|---|
| 2.1 | wide, top-down board | push-in to the black king tipping over | the loss lands on one piece: realisation | king / board / gold rim | 4 s | circle wipe from the warm flame (new era) | pen draw, pieces pop, king clack |
| 2.2 | medium, locked-off | none (deadpan) | the shrug must feel smug, so the frame refuses to move | search arrows / "calculator?" bubble / board | 4 s | cut on the line | dry tick-tick counter |
| 2.3 | wide, door alone | quick pull-back after the slam | isolation: the door stands alone; "2006" caption | door / dust / empty dark | 8 s | slam on "never" | music cuts out on the slam, thump + dust |
| 2.4 | extreme close phone → extreme wide world map | long pull-back | scale by contrast: one pocket phone becomes a lit planet | phone / map / night-blue | 9 s | match cut phone screen → map | pops grow into a shimmer of pings |
| 2.5 | medium → close on the door | slow push-in, light under the door goes out | the rule clicks; unease, not excitement | padlock / door / dark | 7 s | 1 s silence before "the door closes" | silence, then lock click |
| 2.6 | wide messy street | lateral dolly left→right, stops on the cat | discovery: the real world is clutter; find the cat | auto, cow, signs / cat / street | 6 s | circle wipe, palette jumps to bright | street pops, a "?" blip |
| 2.7 | medium jars | lateral dolly across three jars as each fills | a recipe assembling: anticipation | jar / label / neon lab | 12 s | — | fill trickles, one pop per jar |
| 2.8 | close beaker → medium bars | push in, flash, pull back | the mix detonates: triumph | beaker / two cards / error bars | 7 s | green flash on "seeing" | thump + sting-like swell |
| 2.9 | top-down wide Go board, warm | static, then very slow push | calm safety; the board is a universe (10^170 vs 10^80) | stones / board / wood | 5 s | circle wipe to warm wood | soft stone clacks |
| 2.10 | push to one empty point | lights dim to a pool; 3 s silence; stone lands | eerie wonder, the act's peak | stone / glow ring / darkness | 8 s | — | music out, silence, one clack + echo |
| 2.11 | close on Lee Sedol's white stone | slight push | human warmth | white stone glow / board / gold | 6 s | — | warm swell, one clack |
| 2.12 | wide board + GO door | pull-back, light goes dusk | melancholy, then the door rule pays off | door / board / orange dusk | 6 s | slam on "beaten" | thump, quiet |
| 2.13 | medium chess board, ice-blue | fast push through a spinning clock | chill speed: 4 hours | clock / board / crown | 9 s | circle wipe, ice palette | ticking accelerates, pop on crown |
| 2.14 | case file → top-down board | follow the amateur's circle, then static on the capture | delight; the trick, then the wink | card / circling stones / robot icon | 11 s | card slam | stamp thump, stone clacks, deadpan beat |
| 2.15 | wide lagoon | track the burning boat; locked-off on "finished races: 0" | absurd laughter, then unease | boat / score / finish flag | 16 s | card slam | splashes, crash thumps, score dings |
| 2.16 | crash-zoom tabloid headlines → calm paper | zoom-ins, MYTH stamp, pull back to quiet | suspicion → relief → self-awareness | headlines / bots / paper white | 20 s | card slam, palette red→white on the stamp | rapid pops, big stamp thump, then near-silence |

## ACT 3: Language → science → when it gets clever (§8-10, ~2:37) — director pass 2026-12-11
Beats: `BEATS.md` B17-B29. Palette per feeling: magenta (new era) → white/teal chat → saffron India → navy case-file desk (eerie) → full rainbow (science, acceleration) → deep teal night with crimson (stuck, dread) → warm lab light (relief) → sunny pastel shop (comedy).

| Shot | Size / angle | Camera move | Why this shot | FG / MG / BG | Dur | Transition + why | Sound |
|---|---|---|---|---|---|---|---|
| 3.1 | extreme close letters → wide word | pull-back as LANGUAGE stamps in | a new era needs a jolt; the word itself is the event | letters / magenta field | 3 s | magenta circle wipe on "Language" | thump per letter |
| 3.2 | medium sentence of word tiles | push into "it" → "cat" arc on "matter" | the attention trick is felt when one word reaches for another | arcs / tiles / dark violet | 9 s | — | soft pens as arcs draw |
| 3.3 | extreme close tiny bar → wide tower | three pull-backs, one per model size | vertigo of scale: each bar dwarfs the last | bar / label / grid | 6 s | — | rising pops, essay/code/poem cards fly |
| 3.4 | close chat window → wide planet | pull-back from the window to the lit map | "the whole world logged on" must feel like a planet switching on | window / map pings | 5 s | match: window shrinks into a ping | ping shimmer |
| 3.5 | push to India (official map) | slow push-in | warmth: one sentence cycling through scripts | script card / India | 6 s | — | soft pops per script |
| 3.6 | case file → medium amber ELIZA door + 2023 door | locked-off; both doors shut on "room" | the callback lands as a deadpan; nothing moves but the doors | doors / chat bubbles / navy desk | 15 s | slam | stamp, typing, two door thumps |
| 3.7 | close CAPTCHA → medium chat | push into the private thought bubble | the lie should feel private, then public | thought / reply / app | 13 s | slam; 0.6 s silence before "It said no" | music dips, one pop on the lie |
| 3.8 | wide rainbow montage | lateral dolly along a row of doors | acceleration: doors slam faster than before | protein / medals / doors | 22 s | rainbow burst out of the chat window | rising thumps, door slams |
| 3.9 | medium chess board + text file | push into the edited line, snap back wide | the cheat is one keystroke; the snap is the joke | file / board / engine | 14 s | slam; CHESS door callback | typing, snap, resign flag |
| 3.10 | medium sealed box | pan to a side door | the "door left open" is literal | box / side door / flag | 11 s | slam | error buzz (thump), creak |
| 3.11 | close script → inbox | slow push-in, crimson creeps in | dread, but labelled TEST SCENARIO | tape / file / inbox | 11 s | slam | music out after "blackmail" |
| 3.12 | pull back to a glass test lab | long pull-back, light warms | relief: it was all inside a trap we built | lab / researchers / warm | 9 s | 0.9 s silence then reveal | warm pops, ticks |
| 3.13 | wide sunny office shop | pop-in gags, locked-off for the blazer | absurd landing | fridge / cubes / AI in a blazer | 13 s | slam, palette to pastel | pops, comic thump |
| 3.14 | split card | slow push on "for now" | land the act, open Act 4 | ✓ maths / ✗ business | 5 s | — | quiet |

## ACT 4: Speed → future → awkward ending → outro (§11-13, ~1:30) — director pass 2026-12-11
Palette: violet dusk → sunset corridor (the future) → full rainbow ribbon (everything so far) → one warm door light → sunset end card.

| Shot | Lines | What we see | Camera | Why this shot |
|---|---|---|---|---|
| 4.1 | L060-L063 | Stopwatch + task card "timed by a human expert"; log chart 1 sec → 1 year; three real dots (few seconds 2019, ~1 h early 2025, ~5 h Jan 2026) joined; "doubled every ~7 months", then "lately ~3" on the steeper tail | slow push along the line to its tip | the viewer must SEE the line bend upward before we ask "what if it keeps going" |
| 4.2 | L064-L066 | Line runs on dotted (IF the trend holds) and the camera dives into it: sunset corridor; doors named as spoken (A DAY'S WORK · A WEEK · A MONTH); 4 s silence: they slam, faster each time, then A YEAR ?; padlocks click on "never gives back" | dive into the line, then a slow dolly down the corridor | the signature image of the video; the doors from every act now come one after another without waiting |
| 4.3 | L067-L068 | Path splits in three: slows (plug "≈ Japan's electricity by 2030", emptying bookshelf "running out of human text"), steady, speeds up (white-hot); survey card flips 2060 → 2047, "13 years closer in one year" | lift up to see all three paths | honest uncertainty: three roads, not one prophecy |
| 4.4 | L069-L071 | Huge pull-out: the whole rainbow ribbon 1950 → now, every door and case-file badge on it; a new dot at the end: the channel's orbit logo; "This video: written, voiced and animated with AI"; the pen drawing the ribbon's tip is held by a robot hand | pull-out from the tip to the whole timeline | the "awkward" turn: the narrator is part of the timeline. Payoff of the whole video |
| 4.5 | L072 (+3 s before) | Past "now", one door alone in the dark creaks half open, warm light spills; "Which door is next?" / "Tell me in the comments" | slow push into the gap | ends on an open question (open loop for comments), not a full stop |
| 4.6 | end card | Light fills the frame → sunset card: tagline + UP NEXT; then the channel outro (logo + sting) | still, then outro | rule: tagline + Up Next; the sting belongs only here |

## Sound
Pen scratch on draws, pop on icons, thump on case files and doors (pitch rises as doors speed up), paper rustle in sepia, terminal beeps in 1960s, ice creak in winter, stone clack on Go, splash/crash on the boat. All ducked under voice. Music: quiet bed under narration; swells only in the held beats. New SFX/music cost credits: quote first.
