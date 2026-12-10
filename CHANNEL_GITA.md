# Awkward Scale: Channel Gita

The foundation for every video. Read this AND [DIRECTION_GITA.md](DIRECTION_GITA.md) before researching, scripting, animating or uploading anything.
Supporting files: [DIRECTION_GITA.md](DIRECTION_GITA.md) (binding filmmaking, world look, camera cuts, NPCs, HUD & pacing), [STYLE_REFERENCE.md](STYLE_REFERENCE.md) (studies of the reference videos) and [SETUP.md](SETUP.md) (APIs).

---

## 1. Mission
- **Channel:** Awkward Scale (@awkwardscale).
- **Official Tagline:** *"Simulations where reality gets pushed until it gets awkward."* (Use in channel About/banner, descriptions, and closing line!)
- **Goal:** a channel that earns money (YouTube Partner Program) and is produced end to end by AI.
- **Roles:** the owner gives the **topic and direction**. Claude does **all execution**: research, script, voice, animation, edit, thumbnail, metadata, upload, analytics.
- **Honesty:** the channel says openly that it's AI-made. Nothing pretends to be human.

## 2. The two content lanes
| | Lane A: "What if" simulations | Lane B: The weird world |
|---|---|---|
| Examples | What if you never stopped running? What if the Moon were half as far away? | Australia's war on emus, borders that make no sense, the forces behind global power |
| Look | 3D, game-like, clean and non-realistic, with a live stats panel | Dark 2D maps, schematics, documents, animated data |
| Story told by | Escalating counters and labels, plus optional deadpan narration | Narrator plus every number appearing on screen as it's spoken |
| Pace | Kinetic, accelerating | Calm and deliberate, a new visual beat every 4–8 s |
| Built with | Three.js inside Remotion, Sketchfab / Mixamo / Poly Haven assets | Remotion 2D, Natural Earth maps, World Bank / FRED data |

## 3. Lane A recipe (learned from refs 2 and 3 + owner direction)
1. A **simple, relatable starting action** (walking, punching, dropping a ball, a mild EF0 gust on a city street).
2. **One escalation rule** (keeps getting faster, doubles every time, climbs steadily up a scale). Everything else is real physics.
3. **Continuous progression + intentional cinematic angle cuts (DIRECTION_GITA §2):** For 8–10 minute episodes, never hard-cut to the *same* scene with an unexplained world, lighting, or damage jump — progression must flow continuously on one shared timeline. **Deliberate cuts between different camera angles or locations ARE encouraged** (POV → tight prop insert → 3rd-person reverse → lateral dolly → top-down diagram → cutaway) using `kit/Director.tsx`. Reserve unbroken zero-cut moves for scale pull-outs (`PlanetPullOut`).
4. **Reactive NPCs & grounded street escalation (DIRECTION_GITA §3):** Never clear pedestrians out when an anomaly starts; tell the opening 3–4 minutes through ordinary people, traffic, responders, phones, and billboards reacting (`three/NpcDirector.tsx`) before going global/cosmic. Pair with periodic POV near-misses where they fit naturally.
5. **Clean minimal HUD + diegetic in-world telemetry (DIRECTION_GITA §4):** Multi-card dashboards (`MetricHud`) are **optional, not mandatory**. Default to clean 1–2 line `MinimalHud` (`kit/MinimalHud.tsx`) and put rich live numbers inside the 3D world (`three/DiegeticScreen.tsx`: pagers, needle meters, phones, plaza billboards). **Damage metrics strictly track public property & infrastructure only — never lives lost or human casualties.**
6. **Comparison tags** against famous benchmarks ("> TSAR BOMBA", "> EL RENO 2013", "> SPEED OF SOUND").
7. **Chapters named after milestones**, which double as the YouTube chapters.
8. **Staged Act-by-Act production:** Break every full episode into **4–5 modular Acts** (approved storyboard + script first, then build, preview, and render Act by Act so fixes never force re-rendering the entire 8.5-minute video).
9. **Multiple Hook Archetypes (DIRECTION_GITA §5):** Rotate between 6 s eerie cold open, in-media-res micro-detail, climax flash-forward + rewind, and 3-step visual rule demo — don't repeat the same 20 s montage every video. Include a genuine mid-video physics complication/twist around minute 5–7.
10. **A cosmic finale, then a quiet callback** to the opening scene.
11. Humor from absurd contrast: an ordinary street, catastrophic consequences.

### 3a. Real physics vs over-the-top action (owner direction, 2026-12-03)
- **Default = honest physics.** Science "what ifs" (black holes, tornadoes, gravity, speed) run on the physics layer: real numbers drive the visuals and the HUD, effects come from the simulation, never hand-keyed. Viewers trust these videos because the science holds.
- **Spectacle videos may go over the top on purpose.** Fights, anime/character crossovers (Gojo vs Minato) and big set pieces inside a science video (a tornado flinging a bus across the city) may use **stylized, anime-style action**: exaggerated knockbacks, slow-mo hangs, speed lines, impact frames, camera whips, choreographed debris, energy that ignores conservation.
- Decide it **per video and per beat** in the shot list, and say which mode a beat uses. Mixing is fine: a real-physics tornado can get one hand-choreographed hero moment.
- Over-the-top never means sloppy: it still needs continuity, readable motion, impacts with sound, and no frozen frames. The HUD stays honest. If a beat is stylized, its numbers are labelled as in-world or "anime scale", never presented as real science.

### 3c. Low-poly is not low-effort (owner direction, 2026-12-03)
The art style is blocky/low-poly (Minecraft/Lego shapes), but it must look **built in 2026**, not bare. Viewers compare us with modern Minecraft-style animation (rich particles, water, sky, lighting). Every set needs small details at every scale (a watch on a wrist, labels on jars, a shop name board, wood-plank walls, route boards on buses, steam, dust, birds), a world that never ends (layered skylines and haze in every direction, no visible ground edge), and rich particle effects. Full checklist: `brand/STYLE_GUIDE.md` → "Low-poly is NOT low-effort".

### 3d. Show the action: liquids flow, the camera looks, every object explains itself (owner direction, 2026-12-03, ep05 review)
Engine rules, not just for one video:
- **Liquids must visibly flow and react.** Never a still tube for a pour or a disc that is just "there". Use `three/FluidFX.tsx`: a pour falls on a real arc (thins as it speeds up), wobbles, has a leading edge when it starts and a falling tail when it stops, and breaks into drops at the bottom. The target fills (level rises, ripple ring, foam), drops splash out, spills spread and run, drips fall and ring the puddle. If chai ends up on the floor, the viewer sees it get there.
- **Every key action gets framed.** If the narration or a sound points at an action (a pour, a spill, a fall), the POV camera looks at it for the whole action, and nothing big (a kettle, a hand) sits between the lens and it. Check with a still at the action's midpoint before rendering the act.
- **No sound without its picture.** Every SFX needs a visible source on screen (ep05 had a pour sound at 1:13 with no pour).
- **Every object that stands out gets explained.** A thin black line nobody can name is a distraction. Give it its real look (a hair is brown-black with a shine and scales, a cloth fibre is coloured) and a tag the moment it is first clearly seen. Remove dark specks that read as render bugs.
- **Chaotic physics needs a readable picture.** Real Brownian motion tumbles a 1 µm Fred about 2 radians per second; showing that raw on the camera looks like a broken render and tires the viewer. Keep the camera steady-ish, show the cause (labelled model-view water molecules hitting him), show the result (a path trace of his random walk), and keep clutter low.

### 3b. Human narration (owner direction, 2026-12-03)
The ElevenLabs voice sounded "AI": every pause was the same length, every line had the same energy. Real narrators pause where the meaning breaks, speed up when excited, drop low and slow when something is sad or huge.
- **Write the pauses into the script.** Commas for short breaths, full stops for real stops, `...` for a held beat before a reveal. Short sentences. Read every line out loud once while writing it.
- **Tag each line with a mood:** `**VO (excited):** It just broke the sound barrier!` Moods in `scripts/narrate.py`: neutral, calm, curious, excited, tense, urgent, awe, sad, deadpan. Each sets stability/style/speed (lower stability + higher style = wider pitch and energy swings). Vary them through the video like a person would: curious setup, tense build, urgent climax, quiet awe, deadpan joke.
- **Speed 1.0 by default** (1.05 sounded rushed). Mood tags nudge it per line.
- **`tighten_voice.py` only caps over-long pauses**, by punctuation: mid-phrase 0.24 s, comma 0.35 s, full stop 0.60 s, ellipsis 0.90 s. It never flattens them to one length any more.
- **This is NOT a return to empty gaps.** The owner asked for the 2026-12-01 squash because long empty stretches in the narration were boring, and that goal stands: the caps still cut every pause longer than 0.6 s (0.9 s for a deliberate `...`). The fix only stops commas and full stops sounding identical. **Attention rule:** at every moment either the narration or something happening on screen must be holding the viewer. Never both idle.
- **Test before you narrate everything:** generate 2–3 lines with `--only`, listen, adjust wording/moods, then run the rest. Optional experiment: `--model eleven_v3` with audio tags (`[whispers]`, `[excited]`) on one line, if the voice supports it.
- Big visual beats still get their 3–5 s of silence (section 7). Pauses inside a sentence are breathing; pauses on a set piece are spectacle.
- **Music & breathing room, balanced (owner clarification 2026-12-09 / DIRECTION_GITA §0, §6):** The goal of every pacing rule is engagement across the full 8–9 min. Keep the quiet steady music bed under narration; in narration-free stretches music may go dynamic (creeping drones, swells, quiet drops before impacts) when that engages more. Default big-beat pause is 3–5 s; **6–12 s narration-free stretches** are fine whenever active camera motion, NPCs, visual transformation, and rich diegetic SFX hold attention (strictly **zero dead/idle screens** where nothing moves). Target crisp ~70–90 wpm narration, using Fred as the human vessel (POV or 3rd-person, not a cartoon mascot).

## 4. Lane B recipe (learned from ref 1)
1. **Cold open on one concrete moment** (a person, a place, a time), then **one shocking number** shown visually (a gauge, a counter).
2. **A twist built on what didn't happen** ("No bombs. No jets.").
3. **Named chapters**, each with its own visual mode (map, schematic, document, data terminal, illustrated scene).
4. **Every spoken number appears on screen the moment it's said.** Keywords get stamped on as they're spoken.
5. Slow pans and zooms over maps. Sound effects like ticks, stamps and typewriters, with low drones underneath.
6. **Tell the story; don't advise.** Present facts and sources and never tell viewers what to think or do politically.

## 5. Originality rules (we never make templated content)
YouTube demonetizes content that is "mass-produced, generic, repetitive". So:
- **Every video has its own concept**, settings, gags, visual set pieces and ending. No two videos can be described as "the same situation with the same outcome".
- **Shared brand elements only:** the logo sting, stats-panel styling, fonts, palette, intro and outro. The **body of each video is new**.
- **Within a series** (for example "Couldn't Stop" style escalations), each episode needs its own rule, its own environments and different milestones.
- **No slideshows**, no scrolling text without narrative, no stitched random AI clips, no reused footage from other creators.
- **Real research behind every video:** physics and stats are calculated, and the **sources and formulas are listed in the description**.
- **The owner's direction** goes into every video. That's the human creative vision YouTube looks for.

## 6. Monetization and safety guardrails
- **AI narrator:** never claims to be a human or an expert. No "As a doctor / economist / analyst…". Especially on politics, finance, health or law.
- **Geopolitics:** neutral, sourced, story-driven. No advice, no calls to action, nothing inflammatory. Present every side's position fairly.
- **Disclosure:** set the AI or altered-content label when it applies (required for realistic-looking content). Say the channel is AI-produced in the About section and the descriptions.
- **Assets:** only licenses we're allowed to use (CC0, CC BY with credit, our own renders, Iconify MIT/Apache sets). Keep a **credits list for every video**.
- **Music and SFX:** generated (ElevenLabs) or properly licensed. Never copyrighted tracks.
- **Growth:** organic only. **Never buy views, subscribers or engagement**, and never use view farms or sub-for-sub. These cause termination.
- **Cadence:** weekly. Quality over quantity.
- **Publishing:** upload as **Private or Scheduled**. The owner gives the final OK before anything goes public.

## 7. Quality bar (checked before every upload)
- [ ] The concept is clearly different from every previous video
- [ ] The hook lands in the first 10 seconds
- [ ] Every number is verified, with its source in the description
- [ ] Every spoken number, visual milestone, and HUD counter is re-audited and strictly in sync AFTER any animation timing changes
- [ ] **NO burned-in subtitles** in the rendered MP4 (viewers must be able to toggle captions ON/OFF; export `.srt` from `.words.json` for YouTube CC instead)
- [ ] **Active visual pacing (zero dead screens) + dynamic soundscape:** Never hold a static/idle frame with no motion; default **3–5 s** big-beat pauses, up to **6–12 s narration-free visual+SFX stretches** when camera, NPCs, and diegetic sound carry the story (`python scripts/check_direction.py <SCRIPT.md> <final.mp4>`)
- [ ] **Rich, punchy diegetic SFX ducked cleanly under narration:** include vivid sound effects for every cue (pagers, sirens, shutters, footsteps, near-misses, impacts, blasts) — ducked cleanly under voice and shining during visual stretches
- [ ] **Continuous progression + intentional angle cuts (DIRECTION_GITA §2):** Zero unexplained environment/lighting pops on the same scene; crisp cinematic cuts between POV, inserts, reverse angles, dollies, and top-down diagrams; reactive NPCs stay in the scene; zero `"Act N"` labels on screen
- [ ] Mandatory **"Up Next" teaser** on the Outro card (`Next: What If ...?`) to drive binge-watching
- [ ] Damage metrics strictly public property / infrastructure only (zero lives lost / casualty counters)
- [ ] Pronunciation checked (names, places)
- [ ] Credits list complete; all licenses OK
- [ ] Title and thumbnail scored (vidIQ). The title promises exactly what the video delivers, with no clickbait lies.
- [ ] Description: summary, chapters, sources, credits, AI-production note
- [ ] AI-label decision made
- [ ] `python scripts/check_motion.py <final.mp4>` passes on the FINAL file (no frozen stretch > 2 s, no dark blink frames). Ep04 went public with a 7.6 s freeze because nobody checked the final file.
- [ ] Narration lines carry mood tags and written-in pauses (section 3b), and a sample was listened to before the full run
- [ ] Uploaded as Private or Scheduled for owner review

## 8. Production pipeline
Topic and direction (owner) → research and fact check → concept, beats and visual plan → script → voice (ElevenLabs, with word timestamps) → scenes in Remotion (2D or 3D) timed to the words → sound effects and music → render → thumbnail (Gemini plus code) → metadata → upload as Private → owner approves → analytics after 48 h and 7 d → lessons added to section 9.

**YouTube upload policy (learned ep05, 2026-12-03):** YouTube refuses `<` and `>` anywhere in the title or description (error `invalidDescription`, the whole upload fails). Write "under", "less than", "over", "more than" instead; arrows like `->` also contain `>`, so use `→`. `scripts/youtube_upload.py` now stops before uploading if it finds them. Captions don't upload through the API (403, token scope), so the `.srt` is added by hand in Studio → Subtitles.

### 8a. Two agents, one repo (owner rule, 2026-12-03)
The owner works with two AI agents on this channel: **Claude Code** (folder `OneDrive/Claude Projects/Awkward Scale`) and **Antigravity / Gemini** (folder `OneDrive/Gemini Projects/awkward-scale`). Both are clones of the same GitHub repo.
- **One agent per video/task at a time.** The other agent does not look at it until the work is done.
- **Git is the only handoff.** At the start of a session: `git pull`. When a piece of work is done: commit and push to `main` (with source, scripts, script/metadata files; mp4s stay gitignored). Never leave finished work uncommitted.
- **Never read or edit the other agent's working folder.** Claude is the lead and may touch the Gemini folder only when the owner asks, and then only through git (pull/commit there, never hand-copying files around).
- **Commit before publishing.** A video goes to YouTube only after its source is on `origin/main`.
- **Unique numbers and asset ids.** Before starting a video, pull, then take the next free number from the table below. Voice/asset folders use that number (`engine/public/voice/v005/...`) so the two agents never overwrite each other's files.

| Channel order | YouTube | Title | Repo folder | Built by |
|---|---|---|---|---|
| 1 | HDqBh6Qvc5E | Jump Doubled | `videos/001-twice-as-high` | Claude |
| 2 | Pc1fTA7UHKw | Ran Twice as Fast | `videos/awkward-scale-02-fred-doubling` | Claude |
| 3 | zIY8pb5Q8V8 | Tornado | `videos/awkward-scale-02-infinite-tornado` | Antigravity |
| 4 | EfHuNKSrvqA | Black Hole | `videos/awkward-scale-03-black-hole` | Antigravity |
| 5 | FLu7uJk6Tv4 | Gojo vs Minato | `videos/awkward-scale-04-gojo-vs-minato` | Antigravity |
| 6 | 18RWqjPdCtI | Shrank by Half | `videos/awkward-scale-05-shrink-by-half` | Claude |
| 7 (Private) | 4eyIuiAFwvQ | Phone Number Inside Pi | `videos/awkward-scale-06-pi` | Claude |
| 8 (Private) | 2pJ8MAZDw-8 | Black Hole Remake (v5.0) | `videos/awkward-scale-07-black-hole` | Antigravity |
| 9 (Private) | UL71OEShF20 | Tornado Remake (v5.0) | `videos/awkward-scale-08-tornado` | Antigravity |
| 10 (Private) | 6FsAL-AwUZ4 | Gravity Off for 60 Seconds | `videos/awkward-scale-09-gravity-off-60s` | Antigravity |
| 11 (Private) | CQgOVX_fjr8 | Every Punch 10× Stronger | `videos/awkward-scale-10-ten-x-punch` | Antigravity |
| – | (unpublished) | Gravity to the Sun | `videos/awkward-scale-03-gravity-to-sun` | Claude |

Folder numbers 02–04 clash with channel order (both agents started numbering at 02). **Next free folder number: 12.** (11 reserved by Claude for `videos/awkward-scale-11-ai-timeline`, in progress.) Add a row here every time a video is published.

### 8b. The 30-video audience review (owner plan, 2026-12-03)
Right now (6 videos in the first 6 days, 28 Nov to 3 Dec 2026) views are too few to learn from, so we don't redesign the format from one video's numbers. **Once the channel reaches 25–30 published videos**, whichever agent publishes the 30th video flags it to the owner, and we run a full funnel analysis across all of them:
- **Where viewers drop:** audience-retention curves per video. Mark the drops on each video's timeline (hook, rule explanation, slow stretches, act changes, fast-forwards, end card).
- **The funnel:** impressions → click-through (title + thumbnail) → first 30 s kept → average view duration / % viewed → end-screen clicks → subscribers per video.
- **What to compare:** lane (what-if vs infographic), topic, length, hook style (flash-forward vs cold open), thumbnail style, narration pacing, and which agent built it.
- **Output:** a written report and a short list of format changes ("keep doing", "stop doing", "try next"), added to this Gita (section 3/4 recipes and section 9), then applied to the next videos.
Until then, keep collecting: log each video's 48 h and 7 d numbers in section 9 as the pipeline says, so the review has data.

## 9. Lessons learned
*(Add after every video: what worked, retention drops, title/thumbnail results.)*

### Video 001: What If Every Jump Took You Twice as High? (published 2026-11-28, https://youtu.be/d9LUIG6sFhY)
- Owner feedback: jump-and-return felt slow, so turning it into a climb (platform to platform) fixed the dead air. Silent stretches over ~3 s get a labelled fast-forward.
- Owner extended the concept beyond Earth (Moon → planets → nebula) for length and curiosity. Keep escalating; don't loop back.
- Custom thumbnails need a phone-verified channel (youtube.com/verify). The API returns 403 until then.
- containsSyntheticMedia must be confirmed with videos.update after upload (insert didn't echo it).
- Cost: building the whole engine in one long Opus session was expensive. Follow WORKFLOW.md (fresh session, Sonnet, reuse the engine).

### Video 001 re-cut on engine v2 (2026-11-28, local only, not uploaded)
- Flat low-poly look + real ground/roads/skyline, CC-BY landmark models (Qutub, Eiffel, Burj) sunk/tinted flat, MetricHud (7-8 metrics always on), SoundBed with per-act music: silence check passed on the first assemble.
- Cheap flow that worked: low-res `--scale=0.3 --every-nth-frame=60` render, then ffmpeg `select` + `tile=4x3` for one contact sheet per act; full-res only for the final (about 574 s runtime).
- Weak spots to fix next time: Act 2 opens on the Burj top with no city in frame (tilt the camera down); ground detail above ~10 km looks garbled; set a landmark's base plate below ground (Burj: height 850, y -22).

### Engine v3 (after owner review of the video 001 v2 re-cut)
- Owner spotted mixed styles: restyled GLB cars/bins looked textured next to flat buildings. Fix = one construction rule (code-built primitives) instead of restyling someone else's meshes. Decide the style rule BEFORE collecting assets.
- Sound without a visual (boom, "crater") reads as a bug: every impact needs a visible, energy-scaled effect.
- Shake the world, never the camera or the actor: a shaking mannequin reads as jitter, not impact.
- Next video should use a fixed set + repeatable action (e.g. one runner on a track) so the engine does the work.

*(The two Claude-built entries below were written on the `engine-v4` branch and never reached `main`; ported 2026-12-03 so both agents see them. Where a later rule says otherwise, the later rule wins and is noted.)*

### Channel #2 (awkward-scale-02-fred-doubling): What If You Ran Twice as Fast Every 4 Seconds? (Claude, engine-v4, published as Pc1fTA7UHKw)
- **Speed is an exponential, not steps:** model every effect as a smooth function of the continuous value (v = 2·2^(t/4)); nothing should switch on at a threshold. Anchor the curve to the spoken words.
- **Numbers must come from the model that drives the visuals.** A separate step table disagreed with the continuous model (Earth clock 24 min vs 15 min). Compute narration numbers from the same code, re-record if they change.
- **Cost trap:** streaming street props remounted every frame above ~60 m/s (5–30 s per frame). Test frame time at the fastest speed BEFORE a full render; contact sheets can't catch it.
- **Stop and ask on creative blockers:** when performance forces a change of look/world/concept, bring options to the owner. A silent swap to blocky buildings was rejected.
- **World changes need a visible setup** (a dock, water at the end of the street), never a fog swap.
- **Audio:** check every generated loop for hiss with `ffmpeg volumedetect` (full band vs `highpass=3000`); a "plasma" loop was nearly pure >3 kHz noise.
- **Render ops:** chunk renders and retry; kill orphaned chrome/remotion processes after stopping a shell; preview at 720p, not the 750 MB master. A `numbers.py` in the cwd shadows Python's stdlib (`python -I` or run from `scripts/`).

### Unpublished: What If Earth's Gravity Climbed Until It Matched the Sun? (awkward-scale-03-gravity-to-sun, Claude, engine-v4)
- **Narration budget:** George speaks ~2.4 words/s. Budget words per visual window from that; over-long lines drifted 46 s behind the visuals. Trim text, don't shift visuals. *(The old "never more than 2 s silence" rule is superseded by the 3–5 s set-piece pauses in section 7; the point still holds: no unplanned dead air.)*
- **Science traps:** check "obvious" scalings against every coupled variable (denser air changes raindrop speed and bird power; heating changes scale height; the Moon's orbit fails before the scripted breakup).
- **FROZEN VIDEO bug:** a cut froze 0:56–2:13 after one act was re-encoded and the join used `-c:v copy` with mixed settings. Re-encode the join if any part was re-encoded, and verify motion on the FINAL file → now `scripts/check_motion.py` (section 7).
- **Black blinks:** ~70 single dark/half-drawn frames, deterministic per frame, cause not found. `check_motion.py` flags them; drop-and-duplicate them at assembly.
- **ROOT CAUSE of camera "shuttering" (affected the first three Claude builds):** drei `<PerspectiveCamera onUpdate={c => c.lookAt(...)} />` only re-aims when props change, so aim depended on each render tab's history and jumped every Nth frame under `--concurrency`. **Use `three/AimedCamera.tsx`** (re-aims every render; `pov/PovScene.tsx` uses it). Never aim a camera from `onUpdate`. Test a new camera by rendering ~24 frames at concurrency 1 and 4: they must be identical.
- **Narration cut at act boundaries:** a voice line starting in one act and ending in the next got truncated. Run a straddle check in planning and start lines after a boundary, or make the act player resume lines with `startFrom`.
- **Keep Fred moving:** every shot needs camera motion (drift, pan, flight between places). Static hovering reads as a slideshow.
- **No tabletop worlds:** a small square plot with four buildings looks fake. Wide land, dense blocks, curved ground, never a visible slab edge.
- **Stutter seen on YouTube right after upload** can be playback-side while HD processing finishes; the file itself had even 33 ms frames. Recheck after processing.
- **Co-op builds with another agent lost quality:** review at the final-video level, not per-act stills (now formalised in section 8a).

### Video 002 (awkward-scale-02-infinite-tornado): What If a Tornado Never Stopped Growing? (Engine v4, 2026-12-01, uploaded Private)
- **What worked:** 5 modular Acts stitched seamlessly (`9:25`, zero dead air, passed `-45 dB` silence check on first assemble); continuous single-world progression (Main Avenue → windowed `FlatCity` metropolis → Nuclear Power Plant NRC containment dome beat → Mach 1.0 → Venus-hot stratosphere → Earth escape velocity orbital ring → quiet sunny street callback); camera-space POV near-misses (`NearMissLayer`: stop sign, sheared steel lamppost, facade wall, steel girder, glowing stratospheric debris) synced to exact ElevenLabs word timestamps; `narrate.py --only L017` let us add the Nuclear Power Plant set-piece cleanly without re-narrating the other 24 lines.
- **Engine/render gotcha fixed permanently:** `FlatCity.tsx` previously put `avoid` (an inline array literal) directly into `useMemo` deps, leaking GPU `InstancedMesh` buffers every frame and causing Chrome OOM on 4,000+ frame renders. Fixed with stable `avoidKey = JSON.stringify(avoid)` + `.dispose()` cleanup, and `--concurrency=2` rendered all 5 Acts (`16,950` 1080p frames) smoothly with zero crashes.
- **Python gotcha:** Scripts placed inside a video folder alongside `numbers.py` shadow Python's stdlib `numbers` module (used by PIL/decimal); always pop the video folder from `sys.path` or keep helper scripts in `scripts/`.
- **Owner review feedback (binding for Episode 03 onward):**
  1. **Fred's POV (Minecraft-style blocky body):** The invincible protagonist is **Fred** (not anonymous "my POV"). Build a simple flat low-poly Minecraft-style Fred so POV shots can occasionally show his blocky feet, hands, or chest/torso when simulations affect the individual.
  2. **Audio ceiling:** Reduce peak SFX / tornado roar by ~15–20% so loud moments still grab attention without ever rising above the narrator's voice.
  3. **Continuous upward flight into space (no hard cuts):** When transitioning from city skyline to troposphere/space, fly Fred continuously upward through the clouds, lightning, and thinning sky instead of cutting between Act 3 and Act 4.
  4. **HUD-to-narration lockstep:** Hold each milestone metric plateau while the narrator quotes it so the HUD never runs ahead of the spoken number (e.g. showing EF 10 while narrator is still on EF 8.5).
  5. **Indian references & official Indian map:** Weave natural Indian streets/cities/landmarks into scripts (not just North American "Main Street"), and always use official Indian map boundaries (`world_ind.json`, never disputed/international versions).
  6. **Uniform YouTube titles (small-channel CTR):** Use `"What If [Escalation]? ([Start] to [End])"` scale-jump format (e.g. `(EF0 to EF10)`, `(10 km/h to Light Speed)`) rather than leading with the channel name.

### Video 003 (awkward-scale-03-black-hole): What If An Experiment Fails And We Create A Black Hole (Engine v4.5, 2026-12-02, APPROVED FOR PUBLIC)
- **What worked (v2 seamless rebuild):** Engine v4.5 reusable VFX suite (`BlockyFred.tsx`, `BlackHoleFX.tsx` custom GLSL Keplerian plasma disk + cool-cyan/warm-amber Einstein lensing contrast + Hawking pairs, `VoxelFX.tsx` semi-translucent `0.72` opacity explosions + `ThermalMeltCubes` melting-cube disintegration, `DestructibleWorld.tsx` thermal cherry-red→orange→white-hot glow + permanent black-hole swallowing/spaghettification, `CrustAndSkyFX.tsx` ~700-segment fractal bedrock fissures + `0.58` opacity storm cloud deck + forked lightning, `CosmicDestructionFX.tsx` `CurvedIndiaPlanet` + inside-out `EarthSurfaceDevour` + Sun directional tidal bulge, `IndianSandboxCity.tsx`, and `LabGarage.tsx` with 6-beat theatrical ignition sequence + crimson containment failure alarm). All 5 seamless parts rendered cleanly at 1080p (`--concurrency=2`, `--timeout=120000`, `9:07` runtime, `-14 LUFS`, zero `"Act N"` HUD labels).
- **Owner highlights to keep forever:**
  - **Official channel tagline:** *"Simulations where reality gets pushed until it gets awkward."*
  - **Outro "Up Next" teaser hook** (`Awkward Scale · Next: What If Gravity Turned Off for 60 Seconds?`) — loved by owner to keep viewers hooked into the next episode.
- **Art-style discipline confirmed by owner:** Flat low-poly faceted icosahedra at calibrated semi-translucency (`0.58` for storm clouds so lightning shows through, `0.72` for explosions) match the world art style far better than realistic boundaryless FBM smoke shaders (which clashed visually when A/B tested).
- **Owner post-release review feedback (BINDING FOR EPISODE 04 ONWARD):**
  1. **NO burned-in subtitles:** Completely remove hardcoded subtitles from rendered videos so viewers aren't stuck with un-toggleable text. Generate toggleable `.srt` captions from ElevenLabs `.words.json` for YouTube CC instead.
  2. **Intentional 3–5 s narration pauses for big visual beats (anti-fatigue pacing):** Do NOT talk wall-to-wall non-stop over major visual moments! Keep viewers occupied by EITHER narration OR visuals+SFX — e.g., after announcing a big threshold (*"and now we have achieved singularity"*), let the narrator stay quiet for **4–5 seconds** so the viewer can watch the visual spectacle unfold without information fatigue.
  3. **Keep rich, vivid SFX — duck under voice, NEVER strip out:** Turning down SFX in v2 went too far and removed the punchy near-miss approach sounds! Always keep crisp near-miss whooshes, impacts, clicks, and blasts in the mix — just duck them cleanly underneath the narrator's voice so narration is never overshadowed (and let SFX shine during the 3–5 s visual pauses).
  4. **Full-body POV Fred (chest/torso included) + realistic character actions (multi-character ready for Ep 04):** In POV look-downs and floating shots, Fred MUST show his connected **chest/torso** between his arms and legs (like full-body Minecraft POV — never floating hands & legs without a torso!). Fix defensive blocking: pull forearms **vertically across the face/chest** to shield against incoming projectiles (NOT pointing hands straight forward). Episode 04 will feature **2 characters** requiring expressive character movements.
  5. **Final HUD-to-visual & narration sync pass:** Whenever animations/timings are edited during review (e.g. adding the startup ignition sequence), always do a final sync pass so HUD numbers never drift out of sync with the visuals or narration.
  6. **Visualization analysis BEFORE animating + pixel-exact seam continuity:** Always study reference footage of how the phenomenon looks before designing shots, never display `"Act 1/2/3"` on video, verify zero-cut seams with a 4×2 seam grid, use mass-calibrated `breakForce = mass * target_g` + true swallowing (`consumeOriginAt`/`consumeRadiusAt`), never use a flat grey square floor (use curved planetary terrain), and keep surface-born phenomena physically continuous on the planet.
  7. **High-CTR thumbnails:** Owner approved deviating from flat low-poly for thumbnails — cinematic photorealistic-dramatic sci-fi visuals (`image-generator`) with clean Apple-style neo-grotesque (`Inter` ExtraBold) single-line capital top header (`FAILED EXPERIMENT OF A BLACK HOLE`), zero red boxes.


### Video 004 (awkward-scale-04-gojo-vs-minato): What If Gojo Satoru Fought Minato Namikaze in a Real City? (Engine v4.6, published 2026-12-03, https://youtu.be/FLu7uJk6Tv4)
- **Engine v4.6 breakthroughs (permanent upgrades for all future episodes):**
  1. **Procedural Panel Shattering & Window Glass Shards (`DestructibleWorld.tsx`):** Permanently solved giant stiff flying facade panels! Intact walls/slabs/roofs (`maxDim >= 2.35 m`) render crisp until `breakFrame`, then vanish and instantly shatter into 12–16 small tumbling masonry chunks (`0.35–1.35 m`) + glittering broken window glass shards (`rubbleMesh.castShadow = false` for 2× GPU speed, zero extra Rapier bodies).
  2. **100% Continuous Single-Take Dual-POV Glide Camera (`resolveSingleTakeCamera`):** Zero abrupt cuts across the entire 8:00 runtime — every switch between Gojo's eyes and Minato's eyes smoothly swoops along a 3D arc across the battlefield (showing BOTH 3D fighters mid-glide), paired with pixel-locked Act seams (`SEAMS` constants verified via 4×2 seam grid) and a seamlessly expanding/dissolving Domain Barrier sphere for Unlimited Void.
  3. **Programmatic Remotion GPU gotcha fixed:** Programmatic `renderMedia()` ignores `remotion.config.ts` and falls back to CPU SwiftShader + PNG (~10× slower!). Always pass `chromiumOptions: { gl: "angle" }`, `imageFormat: "jpeg"`, `concurrency: 3` — cut full 8-minute 1080p render from ~4 hours down to 21.7 minutes!
  4. **Anime VFX & Dual-Character Audio (`AnimePlasmaFX.tsx`, `AnimeFighters.tsx`, `polish_v004_voices.py`):** Generalized Engine v4.5's GLSL swirling plasma shader to Blue, Red, Hollow Purple, Rasengan, KCM gold, Tailed Beast Bomb, and Guiding Thunder; replaced narrator with sparse dual-character dialogue (Charlie = Gojo, Brian = Minato) enhanced with FFmpeg presence EQ + cosmic/technique reverb, NO burned-in subtitles (exported `captions.srt`).
- **Post-release review (Claude, 2026-12-03):**
  1. **Owner liked the panel shattering**, but the rubble kept spinning on the ground forever (spin was `age × spin`). Fixed: spin now eases out over ~0.8 s and chunks rest on the ground by their own size.
  2. **Frozen picture shipped:** a fully still 7.6 s at 7:29 (not even the HUD moved) plus ~3 s holds at 0:13 and 0:42. Fix on YouTube with the Studio trim editor; prevent with `check_motion.py` before upload.
  3. **Source was left uncommitted** while the video went public; it was committed afterwards (ed3a602). Section 8a now requires commit-before-publish.
  4. This video is the model for **over-the-top action** (section 3a): anime physics was the right call for a fight.

### Video 005 (awkward-scale-05-shrink-by-half): What If You Shrank by Half Every 6 Seconds? (Claude, published PUBLIC 2026-12-03 with owner approval, https://youtu.be/18RWqjPdCtI)
- **Huge textured planes turn into noise at tiny scale.** A floor plane with 2000× UV repeat shimmered when Fred stood on it at mm size. Keep giant planes below the near detailed tiles; detail near the camera comes from real tiles.
- **JS `%` is negative for negative numbers.** `((i*7 + j*3) % 3)` silently dropped tiles (including the one under the landing). Use `((x % n) + n) % n`.
- **Bloom spreads NaN/Inf** at very large world scales into a blank frame. `PostFX sanitize` (clamp + NaN filter right after the render pass) fixes it.
- **Float32 runs out at S ~ 1e5–1e6.** Micro objects are placed in render space relative to Fred (`(q − p)·S` on the CPU), not inside the scaled world group. Fields that must surround a random-walking Fred are wrapped in a box that travels with him.
- **Real events that are too fast get a labelled slow motion.** A splash lasts 1/50 s; the world, the splash and the shrink clock run on physical time τ(vt) slowed ×100, the narration and camera on video time.
- **Owner review of Act 1/2 → section 3d:** pours and spills were invisible (camera on a face, kettle in the way, still tube stream, a puddle that was just there), a hair and a fibre read as unexplained black lines, and raw Brownian tumbling looked like it "just gets worse".
- **Acts 3-4 (built without act previews, owner said "I trust you"):**
  - **A thing that doubles every 6 s fills the screen in ~15 s.** Anything Fred approaches (sugar crystal, proton) needs render-distance keys that back off as it grows, or the camera ends up inside it.
  - **Glow sprites at true size become whiteouts.** The proton "speck" sprite grew with S until the frame was white. Fade the stand-in sprite once the object's true angular size passes ~0.3 and let the real body take over.
  - **Tubes that pass near the lens become walls.** Cap each segment's radius at ~0.022 × its distance to the camera and space segments by cosine so the ends are short. Same for any long line from far away to near Fred.
  - **One unit per layout.** The gluon junction was written in metres while the quarks were in proton radii, so it sat 10^14 units away and the strings were invisible. Write layouts in Fred's frame (forward / up / right) and multiply by one scale once.
  - **Real liquid density looks like a wall at molecule size.** Thin it (~1/3), keep 1 unit clear around the eye, and say "thinned" on the tag.
  - **Structure that worked:** hook = flash-forward to the climax (falling into the proton) → full story → 10 s rewind under the closing line → the opening pour replays → end card with tagline + Up Next → outro. The boring stretch (55 halvings with nothing measurable) became a labelled ×10 fast-forward with power-of-ten rings, so the clock stays true.
  - **Upload gotchas:** YouTube rejects a description containing `<` or `>` ("invalidDescription"); write "under"/"over". The captions API returned 403 (token scope), so the `.srt` goes up by hand in Studio → Subtitles.
  - **Render:** 15,090 frames at 1080p in 24.5 min (angle GL, jpeg, concurrency 3); music mixed afterwards with ffmpeg; `check_motion.py` passed first time.
  - **Check stills from one bundle:** `engine/scripts_v005_stills.mjs <dir> <t...>` renders any composition seconds (~8 per minute); four contact-sheet rounds caught every bug above before the full render.

### Abstract math lane (new, owner direction 2026-12-07, video 06 Pi)
Exception to the Fred-POV look: black screen, lines that draw themselves, popping points, numbers, titles + changing subheadings, main point held while narrated. Kit: `engine/src/math/` (`MathStage`, `DrawPath/DrawLine/DrawCircle`, `Dot`, `Label/Title/SubHeadings/KeyPoint`, `DigitStream/NumberCounter`). Sparks stay subtle (owner: "too much spark, tone it down"). Test card: comp `V006-MathTest`. Script follows a curious beginner's questions (see `videos/awkward-scale-06-pi/FACTS.md`).

### Video 06 (awkward-scale-06-pi): Your Phone Number Is Probably Hiding Inside Pi (Claude, math lane, 2026-12-07)
- **Narration, show don't tell (owner):** the narrator never describes what is being drawn; viewers watch. ~925 words over 6:20, with held set pieces (3.5 s endless library, 3 s hexagon wheels, 3 s closing spiral) written in as `pauses` on the voice clock.
- **One voice clock drives everything.** `makeVoiceTimeline` + `vt.cue(line, word)`; pauses live in `timeline.ts`. Re-cutting the narration (no API cost, `narrate.py --resplit`) moved every visual with it. Captions come from the same clock: `python scripts/math_srt.py v006 out.srt`.
- **Line ends must wait for real silence.** Soft endings ("exactly", "-ly") fade slowly; whisper ends the word early and the old 0.25 s quietest-point snap cut inside it (owner heard it). `tighten_voice.py` now walks forward until ~30 dB under the loud parts for 40 ms.
- **Clear the stage before the next graphic (owner caught overlaps).** Scan every preview at 1.5 s with an ffmpeg `tile` contact sheet before sending; most fixes were windows ending 0.2-0.5 s earlier.
- **Compute every number from the real digits.** 200k decimals + 100k bits of pi in data files; PIN-grid fill, coverage milestones (32 / 606 / 8,555 / 99,849), 314159 at 176,451, "Hi" at bit 18,025, BBP hex digits (own implementation) all checked. Two numbers from AI notes were off by the start-vs-end convention.
- **Morphs twist unless both paths start at the same point and run the same way** (`circlePath` starts left and runs via the bottom).
- **Music beds that fade on their own can't loop.** `MusicBed` now starts a fresh copy every 160 s and crossfades 8 s.
- **Owner: the outro sting was too loud** in a quiet math video; `Outro stingVolume` (0.4 here, default 0.8 unchanged).
- **Metadata:** unique title (not "What If..."), short description, chapters, sources, honest AI note, no hashtags.
- **Black-screen holds fail the motion check (44 stretches on the first render).** Fix without hiding content: `Drift` (whole stage sways ~1% zoom + a few px) and `DigitDust` (120 faint pi digits floating up behind everything) in `v006/common.tsx`; near-empty screens also need their next drawing to start as the line starts. Test only the flagged spots at full res (`--frames=A-B`) before a full re-render.

### Video 07 (awkward-scale-07-black-hole): Black Hole Remake on Engine v4.9–5.0 (Antigravity, 2026-12-08, visuals-only remake reusing v003 narration)
- **What worked:** Replaced the old troposphere cut with one unbroken street-to-planet `PlanetPullOut` (`32 m → 22,000 km`, zero cuts) seam-locked to Part 2 (`pullOutCam(32)`), `r = 0.22 × alt` void shader, full GLSL `BlackHoleFX` centered inside the void (tightened to `0.075–0.082 × r` at orbital altitudes for crisp pitch-black void contrast), eerie sky preset, and a 4.0 s silent spectacle pause over the Indian subcontinent (`L016 → L017`). Full 1080p render (`16,521` frames, `9:11`) finished in 36.5 min on Angle GL + JPEG (`concurrency=3`); passed `assemble.py --grain 4` silence check, `check_motion.py`, and `check_audio.py` (`-14.4 LUFS`, `-1.2 dBTP`) on the first run.
- **In-frame detailing & piece-by-piece breaking (owner review of Part 1):** `LabDetail` props placed behind Fred's camera weren't visible in POV; built `LabV007.tsx` with PixelTex console readouts, emitter warning placards, in-frame equation whiteboard, Indian danger poster + MCB panel, labelled crates, 38+ loose micro-props near the machine, and mechanical startup animations (3-button hand taps, pivoting lever, spinning cooling fans, sweeping dial needles, rotating pedestal stabilizer, live telemetry bars). Subdivided shutter (24 panels), side walls (36 blocks), roof (20 slabs), piers/lintel (14 blocks), gantry (4 segments), and individual copper coils so closed-room destruction breaks piece-by-piece.
- **Physics-coupled overlays prevent floating parts:** Static/animated overlays on destructible machines (capacitor bars, nozzle orbs, beams, placards) MUST read the exact Rapier `breakFrame` from `sim.pieces` and cut off the instant their host piece breaks, or they float in mid-air after the machine tears loose.
- **Connected POV body & near-plane scaling:** Built `ConnectedPovFredRig` (`v007/FredPov.tsx`) with a visible connected torso/shoulders and vertical-forearm defensive brace; in `PlanetPullOut` low-altitude flight, scale the camera-space POV rig by `Math.max(1, cam.near * 2.4)` so `pullOutCam`'s dynamic near plane never clips Fred's limbs.
- **Windows sandbox note:** Remotion's bundled compositor `ffmpeg.exe`/`ffprobe.exe` crashes (`0xC0000005`) inside the Windows sandbox; use `--sequence --muted` for fast sandboxed 1.5 s preview scans and run full MP4 renders with audio outside the sandbox. Also remember `engine/node_modules` is a junction to `scratch/` (sync `package.json` there instead of running `npm install` inside OneDrive).

### Video 08 (awkward-scale-08-tornado): Tornado Remake on Engine v4.9–5.0 (Antigravity, 2026-12-08, visuals-only remake reusing v002 narration)
- **Zero-cut continuous architecture (owner feedback from Video 07):** Eliminated every abrupt Act-boundary cut and lighting/color pop. All 5 Parts share one global timeline (`ACT_START`), one continuous `stormSkyAt` progression (sunny noon → overcast → storm → Venus orange → space), one shared Rapier street-to-downtown simulation (`getStreetToDowntownScene`) spanning Part 1 → Part 2 with pixel-locked `SEAM_1_2_POS/LOOK/FOV`, and exact `pullOutCam` altitude seams (`125 m → 2,400 m → 22,000 km`) across Part 2 → Part 3 → Part 4 → Part 5, including a 4.2 s silent spectacle pull-out climb at the end of Part 4 (`L022`).
- **Circling tornado particle swarms (`TornadoSwarm.tsx`):** Added 1,180+ instanced orbiting particles (dust motes, ground inflow streaks, green leaves, twigs, wooden splinters, urban micro-debris, and glowing embers smoothly shifting with `heat`) around the vortex, plus subdivided 12-panel house roofs, in-frame lived-in street props (`StreetV008.tsx`), and physics-coupled overlays reading Rapier `breakFrame`.
- **Open-top aerial funnel & smooth ground crossfade:** Replaced opaque top cloud boulders above `820 m` with an open-top `AerialFunnelFX` so `pullOutCam` never hits a wall when climbing over the vortex, and replaced abrupt `hideGround` toggles with a smooth green-lawn crossfade (`150 m → 420 m`).
- **Audio true-peak gotcha:** Single-pass `loudnorm=I=-14:TP=-1.5` left a `-0.2 dBTP` overshoot on 96 kHz AAC; a lossless `-c:v copy` audio pass with `loudnorm=I=-14:TP=-2.0:LRA=11,alimiter=level=disabled:limit=0.80:attack=5:release=50` at `-ar 48000` locked the final 9:28 MP4 (`17,050` frames) to `-14.1 LUFS` and `-1.7 dBTP` (both `check_motion.py` and `check_audio.py` PASS). Remember `alimiter` enables auto-makeup gain (`level=true`) by default — always pass `level=disabled`!
- **Owner post-upload review feedback (BINDING FOR ALL FUTURE VIDEOS):**
  1. **Zero set/ground/landmark pops across Act seams (caught at 4:15, Part 2 → Part 3):** Matching camera coordinates alone is NOT enough — at 4:15 the ground popped from green lawn to tan, the road color changed, and the Nuclear Power Plant cooling towers popped in on the right because Part 2 and Part 3 mounted different world/landmark props. **Rule:** Every ground material, road, lighting state, and hero landmark visible at frame 0 of Part N+1 MUST already be present and identical in the last frame of Part N (use one shared world component across seams, and ALWAYS compare the exact last frame of Part N side-by-side with frame 0 of Part N+1 before full render).
  2. **Translucent/particle-driven atmospheric phenomena (no solid opaque dark core):** Real tornadoes/storms/wind phenomena shouldn't read as a solid opaque dark column of stacked rings; make the inner core translucent/faded (especially once zoomed out) and let denser, higher-opacity swirling particles, mist, and orbiting debris define the silhouette and motion.

### Video 09 (awkward-scale-09-gravity-off-60s): What If Gravity Turned Off for 60 Seconds? (Antigravity, Engine v5.1, 2026-12-08)
- **GTA V zero-cut multi-character switch engine (`v009/GtaSwitch.tsx` + `v009/Characters.tsx`):** Per owner direction, replaced blackout feed-switch cards and "Fred 1–4" clones with **5 uniquely named and dressed protagonists** (**Fred** sky-blue polo & cap, **Ruby** crimson field jacket/safari hat/olive backpack, **Prince** gold-navy hi-vis marine jacket & officer cap, **Maya** emerald sweater & mustard scarf, **Kabir** terracotta desert kurta & aviator sunglasses) connected by continuous zero-cut GTA V sky-swoops: pulling back to a 3/4 view revealing Character A's full 3D blocky body, punching through translucent cloud wisps onto the 150 km curved India satellite map (`PlanetPullOut`, official `world_ind.json` boundaries), gliding to Character B, and plunging straight into Character B's 3D body & POV (plus exterior `Flight AS-409` dive straight through glowing emerald Window 14A, and a pixel-identical 18,500 km orbital dive into Act 5).
- **Engine v5.1 reusable kits:** Built `MumbaiLandmarks.tsx` (`AntiliaTower`, `GatewayOfIndia`, `TajMahalPalace`, `BandraWorliSeaLink`), `ZeroGFluidFX.tsx` (`FloatingChaiCluster` interactive finger-poke splitting spheres, `ZeroGWaterfall` horizontal Plateau-Rayleigh stream, `ReboundingOceanFX`, `CondensationMistFX` with 6.5 m lens-clear bubble), `OceanShipWorld.tsx` (`MV SCALE` container ship), `AirlinerWorld.tsx` (Seat 14A flexing wing + `T+31.4 s` rarefaction turbofan flameout), and `MinecraftImpactFX.tsx` (flash + dust ring + tiered smoke + single-bounce settling debris).
- **Verified physics & Brandon voice:** 1D compressible Euler (Rusanov, N=800) atmosphere solver verified Mount Everest pressure (`33.7 kPa`) at `T+34.1 s`, `761 km/h` cruise upward air surge, `T+31.4 s` rarefaction flameout, `17.1–31.3 m` ocean elastic decompression rebound, and `58.6 tons TNT` container ship snap-back splash; narrated by ElevenLabs **Brandon** (`TN1kP6pZcw9FN1fZzGwC`, Creator workspace, 49 lines + 7 custom SFX, 4 intentional silent spectacle pauses, `9:39` runtime, toggleable `.srt` captions).
- **Engine/pipeline gotchas caught & fixed cleanly:**
  1. **`PlanetPullOut` `inner={0}` NaN bug:** Passing `inner={0}` makes `r1 / r0 = Infinity` and `0 * Infinity = NaN` in `patchGeometry()`; always pass `inner >= 200` on satellite glides.
  2. **Camera inside splash ring:** Check impact VFX radial expansion (`ringR`) against chase-camera distance before full render; pulling the ship-splash camera to `165 m` (`[-135, 68, 95]`) framed the entire skyscraper-tall faceted splash ring with zero lens clipping.
  3. **PTS-aligned FFmpeg de-blink:** When dropping single-frame WebGL dark blinks flagged by `check_motion.py`, prepend `setpts=N/(30*TB)` before `select='not(eq(n,...))',fps=30:start_time=0:round=down` (no backslash-escaped commas inside single quotes!) so Remotion edit-list PTS offsets cannot shift `select` by 1 frame. Combined with two-pass `loudnorm=I=-14.0:TP=-2.0` + `alimiter=level=disabled:limit=0.80` at 48 kHz, the final v2 `676.1 MB` 1080p MP4 passed `-45 dB` silence, `check_motion.py` (`17,384` frames, 0 freezes, 0 blinks), and `check_audio.py` (`-14.6 LUFS`, `-1.3 dBTP`).
- **Owner v1 screenshot review → Engine v5.2 permanent craft upgrades:**
  1. **Zero clipping / zero hand jitter:** Eliminated high-frequency POV `tremor` hand shaking across all characters; computed exact camera-space glass rim coordinates so cutting chai emerges straight out of the cup; seated Maya `0.80 m` clear of the cabin wall with tucked arms so hands never touch the window frame; added `MumbaiSafeWalkers` exclusion lanes around Fred; and added a hard ship-hull bounding-box exclusion inside `ReboundingOceanFX` so zero ocean droplets clip through the ship deck or containers.
  2. **Rethinking low-poly water & maritime craft:** Replaced chunky spheres and stalagmite splashes with a sculpted translucent braided horizontal waterfall ribbon breaking into 880 fine droplets, a horizon-wide `2,400 m` displaced 3D ocean with 1,500 lifted sea droplets, a curved volumetric crown-curtain splash + 1,300 ballistic droplets + whole-sea splashdown, corrugated steel shipping container textures (`corrugatedContainerTex`), deck cargo cranes, exterior deckhouse ladders, 6 hi-vis crewmates, and 8 surrounding Arabian Sea vessels (`ArabianSeaBoats`).
  3. **Zero blank ground voids or untextured sprawl blocks:** Found `MumbaiStreet.Ground`'s 6 km tan cylinder covering `PlanetPullOut` — added `outerDisc={false}`, built dense gridded windowed `MumbaiCitySurrounds` (`-310..+310 m`), upgraded `PlanetPullOut.Sprawl` with 6-face procedural window/rooftop textures + dark asphalt urban grid + 52 coastal `HarborBoats`, and mounted tone-mapped `DynamicSkyDome` inside Rainforest & Desert (replacing legacy dark-navy `SkyDome` and removing low flat `WorldDetail` cloud bars).
  4. **Audio mix balance:** Attenuated master SFX gain by 38% (`SFX_MASTER_GAIN = 0.62`, voice-ducked to `0.38`) so effects sit cleanly beneath Brandon's narration.

### Video 10 (awkward-scale-10-ten-x-punch): What If Every Punch Got 10× Stronger? (100 J to Planet Killer) (Antigravity, Engine v5.3–5.4, 2026-12-09)
- **Articulated 3rd-person "Minecraft+" Fred (`ArticulatedFred.tsx`) + escalating 5-tier sakuga impact frames (`ImpactFrame.tsx`):** Upgraded Fred from stiff Minecraft primitives to a 14-joint articulated low-poly rig (`surfaceMat` tiers, elbows, knees, waist twist, expressive blocky face, cyan watch, shredding red boxing hand-wraps) while keeping flat low-poly DNA. Impact frames start subtly on Punch #7 (11-ton BEST Bus, Tier 1 `0.38`, 1 frame) and ramp smoothly to Punch #32 (1,000 QJ = 4× Earth PREM binding energy, Tier 5 `1.00`, 4 frames).
- **Newton's 3rd Law Recoil Transport + active NPC & collateral environment reactions (`DIRECTION_GITA.md` v5.4):** Fred runs on foot locally (Gym → Tree → Lamppost → Car → Bus); from Punch #7 onward, equal-and-opposite recoil launches him backward across `CinematicCity` (Downtown Skyscrapers → Marine Drive Seawall → Arabian Sea → orbital ascent via `PlanetPullOut`). Built active NPC acting (waving gym & street friends reacting in shock, Police Cruiser + Sergeant cordon, fleeing shoppers, crashing drone, slamming shutters) and reactive collateral props (`ReactiveTrafficSignal`, `ReactiveStreetLamp`, `ReactiveGlassBurst`) so surrounding city infrastructure visibly whips, flickers, snaps, and topples.
- **Shockwave & architectural polish from owner feedback:** Fixed pre-existing floating parapet slab bug in `MumbaiStreet.tsx` (`b.d / 2` double-offset → `-0.08`), removed shockwave cones and hovering milky bubbles from `ShockwaveFX.tsx` in favor of a 0.36 s Fresnel pressure rim + crisp ground shock rings + directional FBM `VolumetricDustRing`, and lowered `SFX_MASTER_GAIN` further to `0.44` (ducked `0.30` under Brandon's narration).
- **QC catches that paid off before upload:**
  1. **React Rules of Hooks in multi-phase Acts (`Act5.tsx`):** Never place `useMemo` hooks after early `return` branches (Outro / Callback) — Remotion tab reuse across phase boundaries throws React Error #300; keep all hooks unconditionally at the top.
  2. **Pre-impact camera clamp freeze (`Act1.tsx`):** `clamp((t - HIT) / span, 0, 1)` stays frozen at `0` whenever a shot starts earlier than `HIT`; always drive pre-impact drift from `shot.start` and post-impact pull from `HIT`.
  3. **Music `dropWindow` vs `-45 dB` silence floor & true peak:** Keep a subtle `-36 dB` ambience bridge under dramatic pre-impact music drops and master with `loudnorm=I=-14:TP=-2.0:LRA=11,alimiter=level=disabled:limit=0.80:attack=5:release=50` at `48 kHz` (`-14.5 LUFS`, `-1.5 dBTP`). Note: `check_motion.py` can flag frame 3 of an intentional 4-frame dark-ink sakuga impact sequence (`[161, 58, 152]`) as a blink — always visually inspect flagged frames before dropping them so deliberate impact frames aren't deleted.
  4. **Engine v5.4 vibrant color & lighting fix (owner post-upload review):** Eliminated dull/cool-grey colors caused by (a) double ACES tone-mapping in `PostFX.tsx` (`CinematicGradeShader` ran `acesFilm` a second time on already-sRGB `OutputPass` output), (b) `fogExp2` washing out foreground colors from `0 m` in `WorldMood.tsx` (switched to linear `<fog>` starting past foreground `68–480 m` + warmer sunlit ground bounce & `ambientInt: 0.48`), and (c) unlit closed interiors (`GymV010.tsx` now has calibrated warm interior `<pointLight>`s + glowing overhead LED tube strips).

### Video 10 v2 re-cut (2026-12-10): salvaging a third-person human experiment
- **Third person breaks this engine; POV saves it.** Fred drawn at city/planet scale and facial acting read as wrong. The re-cut switches to Fred's own eyes at the bus launch with one continuous GTA-style camera push into his head (never a cut), and keeps his real body in frame (hands, fist, watch). Use `fredEye()` + `hideHead` in `ArticulatedFred` for ground POV and camera-space arms (`PovSpaceArms`) at altitude, where a scaled body clips into giant slabs.
- **One physics model for every thrown object** (`thrown()` in `PropsV010.tsx`): flight, bounces, friction slide, settle at a resting angle. Endless slides and unbounded spins were the most "fake" looking thing in v1.
- **Slow motion = one warped clock** for every object in the beat (bus, Fred, shockwave, NPCs), or the physics visibly disagrees.
- **POV inside steam/fire = white screen.** Cut to a wide for those seconds.
- **Scale shot beats numbers:** the fist covering the whole of Mumbai from 70 km up sells the altitude better than any HUD value.
- **Gradual state changes:** the planet goes blue → fire glow → steam → bare brown → magma as continuous blends, no colour jumps.
- **Brand at the end:** the owner wants the tagline spoken over the logo card, not before it.
- **Reuse paid narration:** 49 of 50 paid lines kept; 3 new lines cost ~103 credits. Leave silent timed slots for new lines while previewing, then splice them in.
