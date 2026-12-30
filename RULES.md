# Mostly Unpacked (was Awkward Scale): the rules (one file, 2026-12-11; rebrand 2026-12-12)

This replaces CHANNEL_GITA.md and DIRECTION_GITA.md (full old text kept in `archive/`). Owner asked for fewer, simpler rules that don't contradict each other.

**The only goal:** the viewer is still watching at minute 9, and leaves feeling something. Part A can't bend. Everything in Part B is a tool: use it when it helps the beat, skip it when it doesn't. How to make the film itself: `.claude/skills/awkward-scale-director/SKILL.md`.

---

## Part A. Hard rules (never bend)

1. **India maps:** official boundaries only (`engine/src/data/world_ind.json`, `../Mostly-Unpacked-Explainer-Engine/src/data/world_ind.json`, `procEarthTexture()` / `earthTexture()`).
2. **Secrets:** keys in `.env`, OAuth in `secrets/`. Never print, log or commit them.
3. **Publishing:** upload Private or Scheduled. Public only when the owner says so for that video.
4. **Git and the two agents:** `git pull` first. Commit and push to `main` when a piece of work is done, and always before publishing. One agent per task. Never read or edit Antigravity's folder (Claude only via git, only when the owner asks). Take the next free video number from the table at the end and use it for asset ids.
5. **Honesty:** the AI narrator never claims to be a human or an expert. The channel says it is AI-made in every video description and the AI label when it applies (the channel About stays general without it: owner, 2026-12-12). Facts stay sourced and correct, no advice. **Opinions are allowed and need no apology (owner, 2026-12-13):** the channel may take a stand, said plainly as our view ("our read", "we think"), never dressed up as a proven fact. The owner's firsthand knowledge and insider accounts are used, framed as what people on the inside say, never as proven fact about a named person, business or community.
6. **Real numbers:** every figure is computed (`numbers.py` / data files) from the same model that drives the visuals, with sources in the description. HUD, on-screen numbers and narration stay in sync after every timing edit. Stylised (anime) beats label their numbers as in-world.
7. **No casualty counters:** damage metrics count property and infrastructure only.
8. **Licences:** only assets, music and SFX we may use (CC0, CC BY with credit, our renders, generated audio). Keep a credits list per video. Never buy views or engagement.
9. **No burned-in subtitles:** export `.srt` for YouTube CC (added by hand in Studio; the API can't).
10. **Ending:** the Mostly Unpacked outro with tagline *"The world's biggest stories, opened up."* (rebrand 2026-12-12; `TAGLINE` in `../Mostly-Unpacked-Explainer-Engine/src/brand/Outro.tsx`; videos made under the old name use `LegacyOutro.tsx`) plus an "Up Next" teaser on the outro card.
11. **Never templated:** every video has its own concept, set pieces and ending. Shared brand elements only.
12. **Costs:** quote ElevenLabs (and any paid generation) cost plus balance before generating.
13. **Final file checks:** `python scripts/check_motion.py`, `check_audio.py` and `check_direction.py` pass on the FINAL mp4. No frozen picture, no sound without its picture on screen.
14. **YouTube text:** no `<` or `>` anywhere in title or description (upload fails). Unique title per video that promises exactly what the video delivers. **Description and tags follow vidIQ (owner, 2026-12-13).** **Hashtags (owner, 2026-12-24; every earlier no-hashtag rule is revoked):** use them if and when they help, on films and Shorts. No need to wait for vidIQ to suggest one. Usually 2 to 4 that name the real subject, on one line near the end of the description; never a hashtag for something the video doesn't show. Shorts also get #Shorts. Every video, Shorts too, gets a one-sentence description and 5 to 12 search keywords in `tags`, taken from vidIQ searches people really make; never leave either empty. Keep chapters and one sources line. The description always ends with the human-led AI note (template in `../Mostly-Unpacked-Explainer-Engine/README.md` → Publishing): it names the owner's part (idea, questions, story, creative decisions, review) first and the AI tools second. Keep it true to how that video was actually made.
15. **End screen on every long video (owner, 2026-12-11):** last 10 seconds = Subscribe element + Video "Best for viewer". The API cannot set end screens: do it in YouTube Studio (Editor, End screen) after upload, before going Public. The outro card must stay clean in that window (no text under the two element spots).

---

## Part B. Defaults (tools, not laws)

**Which rules apply to which video (owner, 2026-12-18).** The channel has two lanes:
- **Story videos** (the main lane from video 17: explainers built as stories, in `../Mostly-Unpacked-Explainer-Engine/`, which now has 3D too). Bound by Part A, **B1, B6, B6b, B7**, and the course `../Mostly-Unpacked-Explainer-Engine/CRAFT.md`, which replaces B2-B5 for them. Bullets marked *(simulation)* do not apply.
- **Simulation videos** (3D what-if with Fred, made now and then in `engine/` here). Bound by everything in this file, including B2-B5.
If a story video and a simulation rule disagree, CRAFT.md wins for the story video. Video 15 is left as built.

### B1. Story and script
- Start from a premise: one feeling, one surprise, one escalation ladder (director skill, step 1).
- **Hook:** pick the archetype that fits: 6 s eerie cold open, in-media-res micro-detail, climax flash-forward + rewind, or a 3-step rule demo. Don't repeat last video's.
- Open three loops in the hook and pay them off at different points. A real twist or complication around minute 5-7.
- Biggest moment at about 60-70%. End with a landing (consequence, quiet callback to the opening), not another climax.
- Second-person "you". Curious, concrete, short lines. Never narrate what the picture already shows. *(simulation)* "You" is Fred, about 70-90 words a minute. Story videos run at a normal pace (the course film: ~136 words a minute).
- *(simulation)* Humour from absurd contrast: an ordinary street, catastrophic consequences.
- Include Indian streets, cities and benchmarks naturally beside global ones.
- **vidIQ script check (owner, 2026-12-17, every video, every agent incl. Antigravity):** before writing or rewriting a script, hook or outline, call vidIQ `vidiq_before_scripts_outlines_and_edits` (free, 0 credits) with the owner's request and follow its guidance: open inside the subject on a concrete moment, promise only what the body pays off, cut stock habits ("it's not X, it's Y", generic recaps, intensifiers). If the owner set a length, check the spoken copy with `vidiq_before_stating_script_length` (free). Paid vidIQ tools still need a quote first.
- **Viral demos and clips (owner, 2026-12-17):** cool viral clips can go in without a full fact-check; the owner accepts the risk. Attribute them lightly ("people posted clips…") and keep the small `VIRAL CLIP` chip; official posts the owner confirms count as official.

### B2. Look (simulation lane; story videos follow CRAFT.md instead)
- **3D look:** vibrant, poppy, sunlit low-poly. Blue skies, bold reds/blues/greens. Never dim or grey the daylight (darker moods only when the story turns, and blended in continuously).
- Low-poly is not low-effort: small details at every scale, a world that never ends (no slab edge, layered skyline in every direction).
- Rich materials via `surfaceMat` tiers; haze that starts beyond the foreground so near colours stay sharp; local lights (strobes, fire glow); `PostFX grade`.
- Crisp blocky architecture; fire, smoke, plasma and storms are smooth shader effects whose shape comes from translucent particles, never a solid opaque core.
- **Explainer look before v17 (history):** colourful flat 2D or black-stage Pi style (`../Mostly-Unpacked-Explainer-Engine/`); one palette per era or mood.
- Thumbnails may go cinematic or photoreal; clean bold one-line header of at most 4 words that adds to the title, never repeats it. Packaging must pass `scripts/check_packaging.py` (WORKFLOW step 6).

### B3. Camera and editing (simulation lane; story videos follow CRAFT.md Part C)
- Every move has a reason (reveal, follow, realise, show scale). Rotate shot sizes and types (`kit/Director.tsx`: pov, insert, reverse, dolly, topDown) roughly every 5-12 s.
- Cut freely between angles and locations of the same continuous world. Never cut to the same scene with an unexplained jump in light, damage or set (check act seams: last frame of N against first frame of N+1).
- Scale climbs (street to orbit) are one unbroken move (`PlanetPullOut`).
- Three layers in a 3D frame: foreground anchor, mid action, deep background. Put a human-scale object next to anything huge.
- Cameras: `three/AimedCamera.tsx`, never aim from `onUpdate`.

### B4. Fred and the people around him (simulation lane)
- Fred is the viewer's body, not a mascot. **POV by default**, showing his own connected hands, arms and legs. Going from 3rd person into POV is one continuous camera push, never a cut.
- 3rd person only at human scale for body action; it breaks at city or planet scale.
- Every character has a full connected blocky body (no floating hands).
- Ordinary people and institutions react step by step and stay in the scene (`three/NpcDirector.tsx`): notice, respond, cordon, media, evacuate.
- Honest physics by default; anime over-the-top allowed for spectacle beats (mark the beat in the shot list). Still needs continuity, readable motion and sound.

### B5. Information on screen (simulation lane; story videos follow CRAFT.md Part D)
- Default: a clean 1-2 line `MinimalHud` plus in-world screens (pagers, meters, phones, billboards).
- Use a 3-4 metric `MetricHud` when several numbers climb together.
- Hold a milestone on screen while the narrator says it. Spoken numbers appear as they're said.
- Bottom 150 px empty. No "Act N" labels. Any object that stands out gets a tag when first seen.
- **Icons and logos everywhere they fit (owner, 2026-12-12).** When a scene names a thing with a recognisable symbol, show the symbol: social posts get like/reply/repost/share icons and floating hearts; companies and products get their logo mark next to (or instead of) the name, e.g. X, Grok, Tesla. Numbers get a small icon (coin, gauge, ballot, chip). Text-only boxes are the fallback, not the default. Logos are editorial references only: unaltered in spirit, never implying endorsement, never mocking. Draw them as simplified SVG marks or use a licensed set; no downloads without asking.

### B6. Sound, voice and pacing
- At every moment the voice, the picture or the sound is holding the viewer. Never all three idle.
- Pauses on big beats: about 3-5 s; up to 6-12 s if the picture moves and the sound carries it. A truly empty stretch becomes a labelled fast-forward or gets cut.
- Music: chosen for this video, as many or as few pieces as the story needs; it may swell, drop or stop (owner, 2026-12-28; the one-unbroken-bed rule and the house-track list are scrapped). Details: `../Mostly-Unpacked-Explainer-Engine/src/film/ENGINE.md` "Sound".
- SFX: real recordings first, each one earns its place, never covering the voice.
- Narration: ask the owner which voice, every video; suggest free Voicebox voices first, ElevenLabs only if the owner asks (owner, 2026-12-24). Every line mood-tagged with pauses written in, speed 1.0, listen to a 2-3 line sample before the full run.

### B6b. Channel mix and packaging (owner, 2026-12-12)
- **Mix (rebrand 2026-12-12):** the channel is **Mostly Unpacked** (@mostlyunpacked): world news, geopolitics, AI and big-idea explainers, made in the Explainer Engine (story videos, 2D and 3D, from v17). Simulations (3D engine) only now and then, for a crazy-good idea.
- **Every video unpacks:** open a story up (where it came from, what the numbers really say, where it could go next), never a plain headline recap. Facts stay sourced (#5); the **tone is the owner's call per video** (owner, 2026-12-20: "if any of the rules are a hindrance, remove them"). Neutral is the default, but a video may take a side openly, e.g. v017 on the Indian Army is unapologetically patriotic, said as our view, never by bending a fact.
- **No anime crossovers** (Gojo vs Minato was a test). **No second version of a topic already on the channel** (two black holes, two tornadoes split the views).
- **Titles never contain the channel name.** The main search phrase (from vidIQ keyword research) sits naturally in the title, near the front, without killing the curiosity.
- **Keyword weight:** title > first line of description > chapter names > words spoken in the first 30 s > tags (a few at most).
- **Packaging is run by vidIQ** (WORKFLOW step 6); our rule check is the gate. Real people only as clearly drawn doodle-style portraits, never photoreal.

### B7. Production
- Fresh session per video, Opus 5.5 by default (WORKFLOW.md has the cost rules).
- Owner approves premise, script and shot list in text; then act by act: build, low-res preview with voice, contact sheet every 1.5 s, director's review, owner approves the act, next act. Full render at the end.
- Build reusable parts into the right repo: story videos in `../Mostly-Unpacked-Explainer-Engine/` (2D kit `src/math/`, 3D kit `src/world/`, forked from `engine/` on 2026-12-17 and now its own); simulation videos in `engine/`. `engine/src/math/` is frozen; `engine/src/explainer/` is a synced copy of the explainer 2D kit, never edited here.
- After each video, add only the new, reusable lessons to `LESSONS.md` (one line each, under its topic).

---

## Where things live
| Need | File |
|---|---|
| How to direct and review a video | `.claude/skills/awkward-scale-director/SKILL.md` |
| Token-cheap workflow, commands | `WORKFLOW.md` |
| Engine and render gotchas (read when you hit that topic) | `LESSONS.md` |
| 3D engine parts | `engine/README.md` |
| Explainer engine | `../Mostly-Unpacked-Explainer-Engine/README.md` |
| Palette, fonts | `brand/STYLE_GUIDE.md` |
| Reference-video studies (inspiration only, never copy) | `STYLE_REFERENCE.md` |
| APIs and keys setup | `SETUP.md` |
| Old Gitas, full history | `archive/` |

## Video numbers
| # | YouTube | Title | Folder | By |
|---|---|---|---|---|
| 1 | HDqBh6Qvc5E | Jump Doubled | `videos/01-Jump-25-The-Moment-Earth-Lets-You-Go` | Claude |
| 2 | Pc1fTA7UHKw | Ran Twice as Fast | `videos/02-Running-at-99.99-of-Light-Speed-Breaks-Time` | Claude |
| 3 | zIY8pb5Q8V8 | Tornado | `videos/02-We-Let-a-Tornado-Grow-Until-the-Sky-Left-Earth` | Antigravity |
| 4 | EfHuNKSrvqA | Black Hole | `videos/03-A-Lab-Accident-Made-a-Black-Hole` | Antigravity |
| 5 | FLu7uJk6Tv4 | Gojo vs Minato | `videos/awkward-scale-04-gojo-vs-minato` | Antigravity |
| 6 | 18RWqjPdCtI | Shrank by Half | `videos/05-You-Shrank-Past-the-Atom` | Claude |
| 7 (Private) | 4eyIuiAFwvQ | Phone Number Inside Pi | `videos/06-Somewhere-in-Pi-Is-Your-Phone-Number` | Claude |
| 8 (Private) | 2pJ8MAZDw-8 | Black Hole Remake | `videos/07-It-Started-the-Size-of-a-Coin-Then-It-Ate-Earth` | Antigravity |
| 9 (Private) | UL71OEShF20 | Tornado Remake | `videos/08-What-If-a-Tornado-Never-Stopped-Growing` | Antigravity |
| 10 (Private) | 6FsAL-AwUZ4 | Gravity Off for 60 Seconds | `videos/09-Turn-Off-Gravity-for-60-Seconds` | Antigravity |
| 11 (Private) | CQgOVX_fjr8 | Every Punch 10× Stronger | `videos/10-Punch-32-Was-Four-Times-Stronger-Than-Earth` | Antigravity |
| 12 (Private) | dndIIIJqc-4 | AI Learned to Lie | `videos/11-AI-Learned-to-Lie` | Claude |
| 13 (Scheduled 2026-12-12 17:00 IST) | rpfW9Ll6PGo | Elon Musk Is Losing the AI Race. Or Is He? | `videos/12-Elon-Musk-Is-Losing-the-AI-Race` | Claude |
| – | unpublished | Gravity to the Sun | `videos/awkward-scale-03-gravity-to-sun` | Claude |

In progress: 12 (`12-Elon-Musk-Is-Losing-the-AI-Race`). **Next free folder number: 13.** Add a row when a video is published.
