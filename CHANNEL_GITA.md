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
