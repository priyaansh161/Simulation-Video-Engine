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

## ACT 2: Chess → Go → first case files (§4-7, ~3:50)
| Shot | Visual | Transition | VO |
|---|---|---|---|
| 2.1 | Chess board builds, 1997 score, CHESS door slams ("last big match: 2006") | circle wipe | §4 |
| 2.2 | Rating bars, phone with ×1 billion, phones pop across the official India-bounded world map | pan | §4 |
| 2.3 | Three jars fill (Data / Chips / Learning) → beaker → 2012 error bars, neon-green flood | wipe | §5 |
| 2.4 | Go board on wood, Move 37 (1 in 10,000), 3 s hold; Move 78; Lee Sedol quote card; GO door slams | wipe | §6 |
| 2.5 | AlphaZero: empty board → "4 hours" clock → crown | — | §6 |
| 2.6 | Case file: amateur circles a group, AI blind to it, "14 of 15", twist "found by another AI" | case card slam | §6 |
| 2.7 | Case file: the boat (as in style test), 3 s hold | slam | §7 |
| 2.8 | Case file: Bob & Alice shorthand, fake headlines, **MYTH** stamp | slam | §7 |

## ACT 3: Language → science → when it gets clever (§8-10, ~3:50)
| Shot | Visual | Transition | VO |
|---|---|---|---|
| 3.1 | Magenta: words thread to every other word (attention), model bars outgrow frame | wipe | §8 |
| 3.2 | Chat window opens, users counter, world map lights (official India), Bhashini script swap | — | §8 |
| 3.3 | Case file: "it's a person" quote card → Sydney chat with hearts; callback to ELIZA secretary | slam | §8 |
| 3.4 | Case file: CAPTCHA, gig chat, private thought bubble, "I have a vision impairment" | slam | §8 |
| 3.5 | Protein folds in rainbow, two Nobel medals, olympiad gold; PROTEIN and OLYMPIAD doors slam | wipe | §9 |
| 3.6 | Case file: chess door reopens, AI edits the board file, engine resigns | slam | §10 |
| 3.7 | Case file: broken test box, side door, "show me the flag" | slam | §10 |
| 3.8 | Case file: TEST SCENARIO labels everywhere, shutdown script edited, fictional inbox | slam | §10 |
| 3.9 | Case file: office shop, metal cubes, blazer + red tie (comic relief) | slam | §10 |

## ACT 4: Speed → future → awkward ending → outro (§11-13, ~1:45)
| Shot | Visual | Transition | VO |
|---|---|---|---|
| 4.1 | Log chart: seconds → 1 h → 5 h, two doubling labels, grey chip line | wipe | §11 |
| 4.2 | Sunset corridor of doors slamming (as style test), "IF the trend holds", 4 s hold | wipe | §12 |
| 4.3 | Three futures split; power plug + Japan, emptying library, survey 2060 → 2047 | — | §12 |
| 4.4 | Pull out: whole colourful ribbon 1950 → now with every door and case file; channel logo dot; "This video: written, voiced and animated with AI" | camera pull-out | §13 |
| 4.5 | Next door creaks half open (3 s) | — | §13 |
| 4.6 | Outro card + tagline + Up Next | — | — |

## Sound
Pen scratch on draws, pop on icons, thump on case files and doors (pitch rises as doors speed up), paper rustle in sepia, terminal beeps in 1960s, ice creak in winter, stone clack on Go, splash/crash on the boat. All ducked under voice. Music: quiet bed under narration; swells only in the held beats. New SFX/music cost credits: quote first.
