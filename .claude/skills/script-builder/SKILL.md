---
name: script-builder
description: Use when the owner gives messy, unordered points, concepts or issues for a Mostly Unpacked video (voice notes, bullet fragments, half-sentences) and wants a structured, engaging, personal script. Sorts the points into one spine, fills the gaps with verified real-life examples and facts, adds second-person interaction (questions, "pause and guess" moments, the viewer's own life), and outputs a PREMISE/BEATS/SCRIPT draft plus a source list. Runs BEFORE awkward-scale-director steps 1-3; the director skill then takes over for shots, sound and review.
---

# Script Builder

The owner supplies **ideas and issues**: raw, out of order, often without examples. Claude supplies **structure, real examples, facts and craft**. The owner never has to organise anything. A mess in is the normal input.

Goal (CLAUDE.md): keep the viewer for the full 8-9 minutes and leave them feeling something. When a choice pulls two ways, pick what holds attention and say why in one line.

Read first: RULES.md Part A (honesty, neutral and sourced geopolitics, real numbers), then this skill. Companions: `storytelling-hooks`, `long-form-youtube`, then `awkward-scale-director` for steps 4+.

**Master copy:** this file. A copy lives in `../Mostly-Unpacked-Explainer-Engine/.claude/skills/script-builder/`; after editing here, copy it over so they match. Output files always go in `videos/awkward-scale-NN-<slug>/` of the main repo, whichever repo the session runs in.

## Hard limits for "personal" (RULES.md #5, never bend)
The narrator is an AI and **never claims to be a human or an expert**. So "personal" is made like this, and only like this:
- **The viewer's life, in second person:** "You've opened this app 40 times today." "Think about the last time you..." Concrete, specific, recognisable.
- **Pause-and-guess prompts:** the narrator asks, leaves a written pause, then answers. Interactive without faking a body.
- **The owner's real points and opinions** are framed as the channel's view ("here is what we think", "here is what bothers us"). Never invent a personal story, an "I remember when", a visit, a job, or a family detail for the narrator or the owner.
- **Owner points are never silently dropped.** If a point can't be backed by tiers 1-2, reframe it (tier 3/4 wording); if it truly can't be said safely, tell the owner why and offer a framing.
- **Real people appear only as sourced cases** (what happened, to whom, when). **No invented characters** ("Maya" was cut by the owner, 2026-12-13): use real cases, real numbers, the viewer ("you") or the people who lived it.
- **Take a stand (owner, 2026-12-13).** Facts must be right; opinions need no apology. Say the channel's read plainly ("our read: ...", "here's what we think was going on") after the facts that support it. Do not hedge an opinion into nothing ("we can't know"). Do not state an opinion as a proven fact, and do not accuse a named person or business of a crime without a court or official finding. No advice.

## Source tiers (what each kind of source may support)
1. **Official data and documents** (StatCan, central banks, government releases, court records): stated as fact.
2. **Established reporting** (CBC, Globe, Reuters, major outlets, investigations): stated as fact with attribution when it matters ("a CBC investigation found...").
3. **The owner's firsthand knowledge** (things the owner lived, saw or heard while there): **never dropped**. Framed as lived experience or what insiders say ("among people waiting for PR, everyone has heard..."), paired with any tier 1-2 item that backs the pattern. The narrator never says "I"; the owner's own story is told as the channel's ("the person who made this video...") only with the owner's OK.
4. **Forums and social posts (Reddit etc.):** only as a pattern repeated across many independent posts, framed as "people say / you'll read online", never one post, never naming a person or business. The search tool cannot read reddit.com; ask the owner to paste threads when this tier matters.
Every claim in SOURCES.md gets its tier.

## The owner's blanks (owner, 2026-12-13)
The owner gives the **points**, the **visualisation** and the **music per scene**; Claude builds everything around those. Before step 4 (beats), ask the owner 3-5 short questions about how they see it (format, opening image, key visuals, feel), one message, plain words. Build the beats and script on their answers. After the storyboard, the director skill's sound step makes the music map for the owner to fill (`brand/MUSIC.md`).

## The process (each step ends in something short the owner can skim)

### 1. Catch the mess (`POINTS.md`)
Paste the owner's points as they came, untouched. Then, below them, in plain words:
- the **one claim** the owner seems to care about most (guess it, state it, ask only if two readings are equally likely);
- **clusters**: group fragments that are really the same idea;
- **orphans**: points that do not fit anywhere yet (keep them, do not drop them);
- **gaps**: where a point has a claim but no example, no number, or no "so what".

### 2. Find the spine (one question, one answer)
Every video is **one question the viewer wants answered** and a surprising answer. Write:
- the question (in the viewer's words, not ours);
- the answer in one sentence (the thing they will repeat to a friend);
- the **tension** (who or what pulls against it) and the **stakes for a real person**.
Then sort every cluster into *serves the spine / supports it / cut or save for another video*. Cutting is part of the job; tell the owner what was set aside and keep it in `SPARE_POINTS.md` for a later video.

### 3. Build on the points with real examples and facts (the part the owner lacks)
For every kept cluster that has a gap, find **two candidate examples** and pick the stronger:
- Prefer: a **named, dated, checkable case** (a company, a law, a market, an experiment, a person's documented decision), then a **hard number with a unit and a year**, then a **comparison to something the viewer already knows**.
- **Verify before use.** Use WebSearch (and `vidiq_video_transcript` / `vidiq_outliers` for how top videos on the topic frame it). Standard mode first; extended only for niche or very recent facts. Every fact gets a row in `SOURCES.md`: claim | number | source URL | date | confidence (checked / single source / uncertain).
- **Never invent** an example, quote, statistic or study. If a fact cannot be verified, either drop it, or say it plainly as uncertain ("estimates range from X to Y"), or mark it `[NEEDS CHECK]` and tell the owner. Numbers that appear on screen follow RULES.md #6 (computed or sourced, in sync with the picture).
- Prefer **recent, concrete and surprising** over famous and worn. If the example is the one every video on the topic uses, find a second angle.
- Present the owner a short **"what I added"** list: each added example in one line, so they can veto any that miss their point. Their original point stays visibly theirs.

### 4. Shape the beats (`BEATS.md`, feeds the director skill's step 2)
First pick the **visual format** from `../Mostly-Unpacked-Explainer-Engine/VISUAL_FORMATS.md` (Timeline Zoom for news/history), because it shapes the beats: in Timeline Zoom each beat is a point on the line, with its artefacts listed.
Use this order, then adapt to the topic:
1. **Hook (0-30 s):** a concrete moment or question that makes a promise with an unanswered question. Do not announce the topic; start inside the tension. Tease **three payoffs** to be paid at different depths.
2. **Why it touches you (30-60 s):** the viewer's own life in second person. The stakes.
3. **Escalating beats:** link every beat to the last with **"but" or "therefore", never "and then"**. Each beat changes something: information, stakes, scale, or emotion.
4. **Reversal at ~60-70%:** the strangest fact or the point where the first answer turns out wrong or incomplete.
5. **Landing:** the answer to the opening question, one human-scale image, and a thought the viewer takes with them. Never a recap. Then the outro and "Up Next".
Label each beat with the **feeling** it should cause. Alternate spike and breather.

### 5. Add the interaction layer (what makes it feel personal)
Place these deliberately, about one every 60-90 seconds, never all at once:
- **Pause-and-guess:** "Before I say it, pick one: A or B." Written pause 1.5-2 s, then reveal. Make the wrong guess the common, natural one so the reveal lands.
- **Mirror line:** a sentence that names something the viewer privately does or feels ("You've probably already done it today").
- **Choice or stakes:** "Which would you have chosen?" then show what real people chose.
- **Callback:** reuse an early image or phrase at the end with a changed meaning.
- **Comment hook (last 20 s, one only):** a specific question the viewer can answer in a sentence. No "like and subscribe" pleading.
Do not overuse it: a prompt that interrupts a tense beat is cut.

### 6. Write the script draft (`SCRIPT.md`, project format)
First call vidIQ `vidiq_before_scripts_outlines_and_edits` (free) and follow its guidance (RULES.md B1, owner 2026-12-17).
Follow `awkward-scale-director` step 3: write for the ear, one idea per line, concrete nouns, strongest word last, 70-90 wpm, mood tag and pause plan per line, show-don't-tell, cut test. Add a column or note per line for the **source id** it relies on. Do not narrate what the picture shows.

### 7. Self-review before the owner sees it (write the result in `SCRIPT_REVIEW.md`, short)
Check and fix, then report the **3 weakest lines** and what you did:
1. **One-question test:** can the whole video be said as the question plus its answer?
2. **But/therefore test:** read the beat list; any "and then" link is rewritten or cut.
3. **Loop test:** every question opened is closed or deliberately left for the next video.
4. **Boredom test:** the first stretch of 20-30 s with no new fact, image, question or turn gets a change or a cut.
5. **Source test:** every fact in the script has a row in `SOURCES.md`; nothing unverified is stated as certain.
6. **Honesty test:** nothing says or implies the narrator is human, an expert, or has lived experience; no invented person or story; every opinion is said as opinion and sits on checked facts; no named person or business accused without an official finding.
7. **Voice test:** read aloud; would a person say this sentence? Flatten jargon and stacked clauses.
8. **Owner test:** is each of the owner's kept points still recognisable and still theirs?

### 8. Optional outside critic (costs vidIQ credits: quote first, check `vidiq_balance`)
Call `vidiq_before_scripts_outlines_and_edits` and follow what it says before sending the draft to vidIQ for script or outline feedback. Fold the useful notes in; the owner's intent and RULES.md win any conflict.

## Handing it to the owner
One short message in plain words: the spine (question + answer), the beat list in one line each, what you **added** (examples and facts, with sources), what you **set aside**, and **one question** only. Do not paste the whole script unless asked. The owner approves or redirects, then `awkward-scale-director` steps 4-6 take over.

## Output files (in the video folder)
`POINTS.md` (owner's mess + clusters/gaps) -> `PREMISE.md` -> `BEATS.md` -> `SOURCES.md` -> `SCRIPT.md` -> `SCRIPT_REVIEW.md`, plus `SPARE_POINTS.md` for what was set aside. Keep each short and plain.

After the video, add reusable lessons to LESSONS.md (one line each). If a step here proved wrong or missing, edit this skill.
