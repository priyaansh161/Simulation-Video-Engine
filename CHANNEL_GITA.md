# Awkward Scale: Channel Gita

The foundation for every video. Read this before researching, scripting, animating or uploading anything.
Supporting files: [STYLE_REFERENCE.md](STYLE_REFERENCE.md) (studies of the reference videos) and [SETUP.md](SETUP.md) (APIs).

---

## 1. Mission
- **Channel:** Awkward Scale (@awkwardscale). *"Where reality gets pushed until it gets awkward."*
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

## 3. Lane A recipe (learned from refs 2 and 3)
1. A **simple, relatable starting action** (walking, punching, dropping a ball).
2. **One escalation rule** (keeps getting faster, doubles every time). Everything else is real physics.
3. **A live stats panel** whose units step up as it escalates (km/h → Mach → % of light speed; J → tons of TNT → megatons).
4. **Comparison tags** against famous benchmarks ("> TSAR BOMBA", "FASTER THAN USAIN BOLT").
5. **Chapters named after milestones**, which double as the YouTube chapters.
6. **Hook:** open on the climax or a montage of it (first 10–30 s), then cut back to zero.
7. **A cosmic finale, then a quiet callback** to the opening scene.
8. Humor from absurd contrast: an ordinary person, catastrophic consequences.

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
- [ ] Every spoken number and keyword appears on screen in sync
- [ ] A new visual beat at least every 4–8 seconds, with no dead air
- [ ] Pronunciation checked (names, places)
- [ ] Credits list complete; all licenses OK
- [ ] Title and thumbnail scored (vidIQ). The title promises exactly what the video delivers, with no clickbait lies.
- [ ] Description: summary, chapters, sources, credits, AI-production note
- [ ] AI-label decision made
- [ ] Uploaded as Private or Scheduled for owner review

## 8. Production pipeline
Topic and direction (owner) → research and fact check → concept, beats and visual plan → script → voice (ElevenLabs, with word timestamps) → scenes in Remotion (2D or 3D) timed to the words → sound effects and music → render → thumbnail (Gemini plus code) → metadata → upload as Private → owner approves → analytics after 48 h and 7 d → lessons added to section 9.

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

### Video 002: What If You Ran Twice as Fast Every 4 Seconds? (Fred, built 2026-11-28, not yet uploaded)
- **Speed is an exponential, not steps:** model every effect as a smooth function of continuous speed (v = 2*2^(t/4)); the owner wants nothing to switch on at a threshold. Anchor the speed curve to spoken words.
- **Cost trap:** the street world's prop rows remount every frame above ~60 m/s (5-30 s per frame). Never reuse a streaming scenery at speeds it was not built for. Test frame time at the fastest speed BEFORE queuing a full render (contact sheets cannot catch this). The preferred fix is a creative one the owner proposed: sparse far scenery (open water, far islands) plus a visible dock transition.
- **Stop and ask:** when a performance blocker forces a creative change (look, world, concept), bring options to the owner first. I swapped in blocky buildings on my own and the owner rejected them.
- **Audio:** a generated "plasma" loop was almost pure >3 kHz hiss and ruined the mix. Check each generated loop with `ffmpeg volumedetect` (full band vs `highpass=3000`) before using it, and duck effect loops under narration.
- **Transitions need a visible setup:** a world change needs a visible approach (the dock, water at the end of the street), not a fog swap.
- **Numbers must match the model:** the discrete step table disagreed with the continuous model (Earth clock 24 min vs 15 min, final speed 99.995% vs 99.99%). Compute narration numbers from the same model that drives the visuals, and re-record lines if they change.
- **Render ops:** chunk renders (1,512 frames, `--concurrency=4 --crf=24 --timeout=180000`, retry); an orphaned render keeps running after its shell is stopped, so kill chrome/remotion processes. Do not play a 750 MB master while rendering; make a 720p preview. A file named `numbers.py` in the cwd breaks Python (it shadows stdlib `numbers`): run scripts from elsewhere or with `python -I`.
- **Open creative ideas:** the last 90 s (99.99% hold) is visually static; Fred has no feet in view; the owner floated lifting Fred off the ground at orbital speed.

### Video 003: What If Earth's Gravity Climbed Until It Matched the Sun? (built 2026-11-28)
- **NO DEAD AIR (binding, owner rule):** never more than 2 s between narration lines (aim for 0.5-1 s), including full stops and paragraph breaks. Silence is allowed only when the script deliberately showcases a visual. The cause in 01/02 was scripts written for a visual clock but too short on words: speech filled only ~70% of the runtime. Fix at script stage: write enough VO for every window, then run the gap check (schedule cues from manifest durations; every gap <= 2 s, no line later than ~4 s after its visual).
- Narration pacing: ElevenLabs George speaks about 2.4 words/s. Budget words per window from that, not from the visual timing. Over-long lines drift behind a fixed clock (first take drifted 46 s); trim text rather than shifting visuals.
- Science traps found in review: raindrop speed and bird power ignore denser air; scale height ignores heating; Moon orbit is doomed long before the scripted breakup (say so); deep-ocean ice assumes cold water. Check "obvious" scalings against all coupled variables.
- A single black frame (Act 1, t=24.0 s, partial canvas) appeared in every GL mode; cause not found. Patch by duplicating the previous frame at assembly.

### Video 003 owner feedback after publishing (binding for all future videos)
- **FROZEN VIDEO bug:** the published cut froze from 0:56 to ~2:13 (HUD, captions, picture). Cause: I patched one act with a re-encode and then joined with `-c:v copy` (mixed encoder settings). My own check missed it because the contact sheet used `fps=12/510` and I dismissed three identical frames. ALWAYS verify motion on the FINAL file: hash a small frame every 5 s with a decode-then-hash (not `-ss` + copy) and fail if two consecutive samples match. Re-encode the join instead of stream-copying when any part was re-encoded.
- **SFX must stay under the narration:** impact/crumble/ambience loops were louder than the voice. Use `SoundBed sfxGain` (0.3) which also ducks SFX to 40% while narration speaks. Check by ear/levels before upload.
- **Captions must be the spoken words** (verbatim, in <= 9-word chunks timed from the word timings), not paraphrases. Generated by script into `captions.ts` from `voice/<id>/*.words.json`.
- **Keep Fred moving:** every shot needs camera motion (drift, pan, flight between places: city -> mountains -> ocean), look-around, zoom in/out. Static hovering shots read as a slideshow. Plan the camera path per beat in the storyboard.
- **Transitions:** never a hard cut between unrelated places. Fly there, or dip-to-black (`ActFade`) at least 0.7 s; explain space/orbit changes with a visible climb.
- **No tabletop worlds:** a small square plot of land with 4 buildings next to boats looks fake. Build a real coast: wide land, dense city blocks, streets, trees. Ground must be a wide/curved surface, never a visible flat slab edge against the sky.
- **Mountains:** snowy ridge lines with shoulders, forests, and avalanche/rockfall that visibly comes from the slopes; not six pyramids that shrink.
- Co-op builds with another AI (Antigravity) lost quality: review its output at final-video level, not just per-act stills.
- **Black blinks (video 03 feedback):** ~70 single frames in the street act (and a few elsewhere) rendered dark/half-drawn, deterministic per frame (e.g. Act1 frame 720, 669), cause not found. ALWAYS scan every act mp4 for frames whose brightness is < 0.72 x the median of +-6 neighbours (ignore act-edge fades) and drop+duplicate them (`select='not(eq(n,..)+..)',fps=30`), re-encoding all acts with the same settings before a stream-copy join. Script: scratchpad `fixdark.py` pattern (put it in scripts/ next time).
- **Stutter report:** the delivered file had perfectly even 33 ms frame timing and zero duplicate frames, while the owner's 30 fps screen recording of YouTube showed ~40% duplicates, so stutter seen while YouTube was still processing/premiering is playback-side; recheck after HD processing finishes.
- **ROOT CAUSE of the "shuttering" + frozen/less-motion feel (found 2026-11-29, affects videos 01, 02, 03):** drei `<PerspectiveCamera onUpdate={c=>c.lookAt(..)}/>` only re-aims when props change, so camera aim depended on each render tab's history; with `--concurrency=4` every 4th frame jumped (and at concurrency 1 the aim did not update at all). FIX: use `three/AimedCamera.tsx` (re-applies position/lookAt/roll every render); `pov/PovScene.tsx` already switched. NEVER use `onUpdate` for per-frame camera aim. Test every new camera: render ~24 frames at concurrency 1 and 4 and compare (must be identical), and check the frame-to-frame motion series is smooth (no repeating spikes).
- **How the owner's screen recordings are analysed:** the model cannot play video; it decodes every frame and measures frame-to-frame change (duplicates, spikes, dark frames) plus a tiled contact sheet. Ask for 2-5 s clips with the timestamp.
- **Narration cut at act boundaries (video 03 feedback "audio went quiet 0:56-1:03 while subtitles ran"):** acts render separately; a voice line that STARTS in one act and ENDS in the next was truncated at the act edge (6 such lines incl. one losing ~15 s). `ActVoice` now plays every line overlapping an act and resumes with `startFrom`. In the plan stage, also run a straddle check (any cue crossing an act boundary) and prefer starting lines after the boundary.
