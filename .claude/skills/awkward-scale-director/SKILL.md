---
name: awkward-scale-director
description: Use BEFORE writing a script, shot list or storyboard, and again BEFORE approving any rendered act, for any Awkward Scale video (3D what-if simulation in engine/ or explainer in the sibling repo Mostly-Unpacked-Explainer-Engine/). Runs the professional pipeline - premise, emotional arc, beat sheet, shot design with a reason for every shot, sound plan, then a director's review of rendered frames - so videos feel authored, not assembled from rules. Works with RULES.md (hard rules + defaults).
---

# Awkward Scale Director

RULES.md says WHAT the channel looks like. This skill is HOW a professional gets from an idea to a film that gives viewers a feeling. Owner feedback (2026-12-11): videos came out "okay, not wow". The usual cause is that every rule was followed and nobody decided what the viewer should FEEL at each moment. Fix that first.

Read order: CLAUDE.md -> RULES.md -> this skill. RULES.md Part A never bends; if a Part B default and this skill disagree, engagement wins; note why in the storyboard.

Companion skills (load the one you need, do not read them all):
- `script-builder`: use FIRST when the owner brings messy points or concepts rather than a finished idea. It builds the spine, adds verified real examples and the personal/interactive layer, and produces the PREMISE/BEATS/SCRIPT draft that steps 1-3 below then refine.
- `long-form-youtube` + `storytelling-hooks`: script structure, open loops, six levers.
- `cinematography` (+ `references/shot-language.md`, `lighting-lens-color.md`): shot sizes, angles, movement, lens, light. Ignore its genmedia commands; take the vocabulary.
- `sound-design-film` (Murch): layering and what sound should do. `voiceover-direction`: directing the narration take by take.
- `r3f-postprocessing`: bloom, DOF, grade for the 3D engine.
- `retention-audit` / `yt-retention`: after a video is published and has a retention export.

## The pipeline (do the steps in order; each ends in a short file the owner can read)

### 1. Premise (one page, `PREMISE.md`)
- **Logline, one sentence:** "[Subject] pushed until [awkward consequence], and the surprise is [X]."
- **The one feeling** the film should leave (awe, dread, vertigo, absurd delight, humility). Pick ONE dominant, one supporting.
- **The single surprise** a viewer will repeat to a friend. If you cannot name it, the concept is not ready.
- **Escalation axis:** what gets bigger/faster/stranger every beat, and the final rung. A simulation is an escalation ladder; list the rungs with the number or image on each.
- **Title + thumbnail promise** (what the viewer expects), chosen now from vidIQ keyword research + `vidiq_generate_titles` (WORKFLOW step 6). The film must pay it off by minute 2, then exceed it.

### 2. Emotional arc and beat sheet (`BEATS.md`)
One row per beat, ~12-25 beats for 8-9 minutes. Columns: time | what the viewer learns | what the viewer FEELS | the question open in their head | what closes/opens a loop.
Rules:
- Every beat changes something: information, stakes, scale, or emotion. A beat that changes nothing is cut.
- Alternate intensity: spike -> breather -> bigger spike. Never three spikes in a row, never two breathers.
- Open loops: tease three payoffs in the hook, pay them off at different depths of the film.
- Put the biggest visual or the strangest fact at about 60-70%, not at the end. The ending is a landing (consequence + one human-scale image + "Up Next"), not another climax.
- Second-person "you" through Fred; the narrator is curious, never lecturing, never claims expertise.

### 3. Script (`SCRIPT.md`, as the project already formats it)
- Write for the ear: one idea per line, short, concrete nouns, strongest word last. Read each line aloud mentally at 70-90 wpm.
- **Show, don't tell:** if the picture shows it, the line adds meaning (why, so what, a number as punchline), never description.
- Every line gets a mood tag and a pause plan (see `voiceover-direction`: pick what the line is DOING - warn, confess, deadpan, marvel).
- Comic timing: the deadpan line goes after the image lands, not before.
- Cut test: delete each line; if nothing is missed, it stays deleted.

### 4. Shot design (`STORYBOARD.md`) - the "why" column is mandatory
Every shot row has: shot # | size + angle + lens feel | camera move | **why this shot (what it makes the viewer feel or understand)** | foreground / mid / background | duration | transition + why | SFX/music.
Rules a cinematographer would apply:
- **Motivated camera:** it moves because something is revealed, followed, or felt (push-in = realisation, pull-back = scale/isolation, orbit = inspection, lateral dolly = discovery, locked-off = deadpan). No decorative drift.
- **Vary scale deliberately:** wide (where) -> medium (who/what) -> close (feel). Establish, then cut to detail, then pay the wide off again bigger. Never 5 shots of the same size in a row.
- **One visual idea per shot.** One subject, one thing to read, an obvious focal point; the eye knows where to go in 0.3 s.
- **Contrast makes the wow:** small beside huge, calm before chaos, silence before the hit. Stage the contrast inside the frame (human-scale anchor next to the giant thing) so scale is felt, not stated.
- **Light and colour carry emotion:** pick a palette per beat, shift it with the story (warm/curious -> hard/cold -> blown-out). For video 17 onward follow `../Mostly-Unpacked-Explainer-Engine/CRAFT.md` (light decides what matters; 2-4 colours with story roles chosen per video; never copy the teacher film's look); the story decides the light (owner, 2026-12-23: shaped daylight is welcome, plain midday only far and wide); for night and dim scenes use the dark stage (CRAFT D1 + Part F: low-key but readable, the named subject always lit); the older sunlit poppy look for 3D (CLAUDE.md) is one option among many; for explainers one palette per era.
- **Cut on action or on a sound;** hold the shot for the beat it needs (reveal 3-5 s, spectacle 6-12 s if it moves, never a dead frame). Shot lengths shorten as tension builds.
- **Continuity rules** (RULES.md B3) still apply (continuous progression; angle/location cuts yes).

### 5. Sound plan (before building, not after)
**Music map (owner picks, 2026-12-13):** for each scene write its mood (suspense, shock, neutral, build, resolve) and two candidate beds from `brand/MUSIC.md` (house beds or the owner's starred Audio Library tracks), render a 20-30 s sample of each under that scene's narration, and let the owner choose per scene. Music never stops: crossfade about 4 s on a bar line between beds, no gaps.
Per Murch: sound is half the film. For each beat write: the one sound the viewer must notice, the layers under it (room tone, mid details, low rumble), where music drops out, and where silence is the effect. Silence before the biggest hit. Duck everything under the voice. Plan the first 6 s of sound with the same care as the first 6 s of picture.

### 6. Build, then the DIRECTOR'S REVIEW (this is the step usually skipped)
Never ask the owner to approve an act until you have done this yourself on rendered frames:
1. Render a low-res act preview and a **contact sheet (a frame every 1.5 s)**, plus a full-res still of every key moment (hook frame, each reveal, last frame).
2. Look at the frames (Read the images). Score each shot 1-5 on: **focal point clear? scale felt? motion motivated? light/colour on-story? anything overlapping/idle/muddy?** Anything under 4 gets fixed or cut. Write the scores in `REVIEW_actN.md`.
3. Check the **thumbnail test**: pause on 5 random frames. Would each stand as a poster? If three look like diagrams or empty space, the visual design is too thin.
4. Check the **sound-off test** (does the picture alone tell the beat?) and the **picture-off test** (does the sound alone carry the mood?).
4b. Check the **icon test**: list every named company, product, platform or action in the act's script. Each one that has a well-known symbol (logo, heart, comment, camera, coin, car...) should show it on screen. A name written as plain text where an icon fits is a fix.
4c. Check the **text-fit test** (owner, 2026-12-13): every word that sits in a container (stamp, sticker, card, pill, circle, button, sign) is fully inside it with padding on all sides and even spacing. Zoom on each in the full-res stills. In code, never size a box, clip or circle from `text.length`: use `measureText` / `<FitText>` / `CircledText` from the explainer kit (`src/math/TextFit.tsx`). Any `[FitText] does not fit` line in the render log is a layout bug to fix.
5. Check the **boredom test**: list the first second where nothing new happens for 4+ s. Add a change (new element, camera move, sound event) or cut.
6. Run the repo's checks (`check_motion.py`, `check_audio.py`, `check_direction.py`) only after the above.
7. Hand the owner: contact sheet + the 3 best frames + the 3 weakest frames and what you did about them. Ask one question.

## Where videos usually go flat (diagnose these first)
1. Beats are informative but not felt: nothing in the beat sheet says what the viewer FEELS.
2. Shots are all the same size and angle (everything medium, centered, static-ish).
3. Camera moves for decoration, not because something is revealed.
4. No contrast: scale is stated by a number, never shown by a small anchor beside a huge thing.
5. Palette never changes with the emotion.
6. Sound is a bed plus effects on cue; no designed silence, no layered build to the big hit.
7. Narration describes the picture instead of adding meaning; every line has the same energy.
8. Every beat is a similar-sized spike, so nothing is the peak.
9. The hook states the premise instead of making a promise with an unanswered question.
10. The ending just stops (no landing, no human-scale image).

## High-intensity escalation sims (doubling, "every X gets bigger")
Studied 2026-12-11 against two benchmarks (see `videos/awkward-scale-02-fred-doubling/BENCHMARK_INTENSITY.md`): they cut every 6-8 s; our 02 cut once in 8.5 min. Defaults:
- **A rival at every rung.** Turn the ladder into a race against real named things (vehicles, animals, records). Each one passes, then gets caught, in one shared frame with a name/speed/year card. A ranking list in the HUD that moves the hero up.
- **Stay in the world the viewer can read.** Bend the setup (a rule like "his shoes grip anything") so the action stays in a known place instead of drifting into abstract space.
- **Damage ladder tied to the numbers:** small human effects first (coffee spilled, paper flying), then cars, windows, road, street. Say the force while the picture shows what it does.
- **One yardstick that shrinks** (for example New York to LA: 8 h, 67 min, 6 min, 21 s), repeated every few rungs with a small map card.
- **Cold open at the peak with a debt** ("a few minutes ago you were losing to a bicycle"), paid off when the story catches up.
- **A loop with a home base.** Each rung is one loop (wind-up, release, peak, return). Come back to the same locked-off place every rung so the viewer measures change themself.
- **Damage persists and piles up.** Dust, cracks, debris, thrown cars, broken glass stay in the world and get worse each rung. Never reset the set. Show, don't say.
- **A witness shot every rung:** a static outside camera that sees the event hit the world (car flips, dust wall rolls at the lens). POV is for speed; the witness shot is for power.
- **The body stays in frame:** feet/hands in POV, a full-body shot at each peak. The human is the scale anchor.
- **Cycle about 5 setups** (witness, POV, 3rd-person beside, top-down, landmark comparison). Fast cuts at the release, long hold at the peak. No single setup for more than about 40 s, even in abstract stretches.
- **Every number gets a picture:** a real landmark in frame plus an inset card with its size.
- **The HUD escalates its units** (force in tonnes, then Mach, then TNT, then km/s), so the label change itself says "new level".
- **End on a human image,** not a stat.
- **Engine support (v5.5 race kit, `engine/README.md`):** `lib/race.ts` (track, rivals, leaderboard, yardsticks, air physics), `lib/wake.ts` (damage ladder), `three/RaceKit.tsx` (endless avenue that keeps its damage, runner, rivals), `kit/RaceHud.tsx`, Director `witness`/`beside`/`chase`/`overShoulder` + `directorAudit()`. Sample: `V55-RaceKit`.

## Lane notes
**3D what-if (engine/):** compose in 3 layers; use `kit/Director.tsx` shot types and rotate every 5-12 s; use `AimedCamera`; shift `WorldMood`/`PostFX grade` with the escalation; make NPCs react to each rung so the world confirms the event is real; put one human-scale anchor in every wide shot.
**Explainer (../Mostly-Unpacked-Explainer-Engine/):** pick a visual format from `VISUAL_FORMATS.md` there (Timeline Zoom is the default for news/history; put artefacts on screen, not labels). The screen is a stage; one main idea per beat, drawn on the word that names it; camera (`MathCamera`) pushes in on the key thing and pulls back for context; use the era palette to carry emotion; case-file stamps/doors/slams are the "spikes", chapter changes (circle wipe) are the breathers; hold plateaus while the number is spoken.

## Output discipline
Keep PREMISE/BEATS/STORYBOARD/REVIEW files short and plain. Tell the owner in plain words, one question at a time. Quote credits and balances before any paid generation. After the video, add new reusable lessons to LESSONS.md (one line each) and, if a rule here proved wrong or missing, edit this skill.
