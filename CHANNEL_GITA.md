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

## 3. Lane A recipe (learned from refs 2 and 3 + owner direction)
1. A **simple, relatable starting action** (walking, punching, dropping a ball, a mild EF0 gust on a city street).
2. **One escalation rule** (keeps getting faster, doubles every time, climbs steadily up a scale). Everything else is real physics.
3. **Continuous, seamless stage-by-stage progression (no abrupt world cuts):** For 8–9 minute episodes, never just "make the thing bigger" in a loop. Every decimal/step on the scale must unlock a distinct physical phase, visual transformation, and real-world threshold, flowing seamlessly through one continuous POV world without jarring cuts.
4. **POV near-miss interactions (attention anchors):** Periodically send flying debris or props (e.g., a lamppost, road sign, car hood, facade panel, or girder) whipping dangerously close across the POV lens and vanishing away — especially during camera pull-backs or phase shifts — to snap viewer attention back into the frame.
5. **A live stats panel** whose units step up as it escalates (km/h → Mach → km/s; J → tons of TNT → megatons; EF scale + Richter energy equivalent; `$` public property damage). **Damage metrics strictly track public property & infrastructure only — never lives lost or human casualties.**
6. **Comparison tags** against famous benchmarks ("> TSAR BOMBA", "> EL RENO 2013", "> SPEED OF SOUND").
7. **Chapters named after milestones**, which double as the YouTube chapters.
8. **Staged Act-by-Act production:** Break every full episode into **4–5 modular Acts** (approved storyboard + script first, then build, preview, and render Act by Act so fixes never force re-rendering the entire 8.5-minute video).
9. **Hook:** open on the climax or a montage of it (first 10–25 s), then smoothly pull/cut back to zero.
10. **A cosmic finale, then a quiet callback** to the opening scene.
11. Humor from absurd contrast: an ordinary street, catastrophic consequences.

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
- [ ] A new visual beat at least every 4–8 seconds, with no dead air (**no 2–4 s pauses** between full stops or shots; voice tracks tightened via `scripts/tighten_voice.py` and shot gaps <= 0.45 s via `engine/src/lib/pacing.ts`)
- [ ] Continuous stage-by-stage progression (no abrupt biome cuts) with choreographed POV near-miss interactions (flying lampposts/props crossing the lens)
- [ ] Damage metrics strictly public property / infrastructure only (zero lives lost / casualty counters)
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

### Video 003 (awkward-scale-03-black-hole): What If An Experiment Fails And We Create A Black Hole (Engine v4.5, 2026-12-02, uploaded Private)
- **What worked (v2 seamless rebuild):** Engine v4.5 reusable VFX suite (`BlockyFred.tsx` true camera-space POV wrist/watch/reach/brace/float, `BlackHoleFX.tsx` custom GLSL Keplerian plasma disk + cool-cyan/warm-amber Einstein lensing contrast + Hawking pairs, `VoxelFX.tsx` semi-translucent `0.72` opacity explosions + `ThermalMeltCubes` melting-cube disintegration, `DestructibleWorld.tsx` thermal cherry-red→orange→white-hot glow + permanent black-hole swallowing/spaghettification, `CrustAndSkyFX.tsx` ~700-segment fractal bedrock fissures + `0.58` opacity storm cloud deck + forked lightning, `CosmicDestructionFX.tsx` `CurvedIndiaPlanet` + inside-out `EarthSurfaceDevour` + Sun directional tidal bulge, `IndianSandboxCity.tsx`, and `LabGarage.tsx` with 6-beat theatrical ignition sequence + crimson containment failure alarm). All 5 seamless parts rendered cleanly at 1080p (`--concurrency=2`, `--timeout=120000`, `9:07` runtime, zero dead air, `-14 LUFS`, 100% original Episode 03 audio with zero recycled `v002` tornado sounds).
- **Art-style discipline confirmed by owner:** Flat low-poly faceted icosahedra at calibrated semi-translucency (`0.58` for storm clouds so lightning shows through, `0.72` for explosions) match the world art style far better than realistic boundaryless FBM smoke shaders (which clashed visually when A/B tested).
- **Critical physics & continuity rules for Episode 04+:**
  1. **Visualization analysis BEFORE animating:** Always study real/reference footage of how the phenomenon looks in motion (not just the physics equations!) before designing shots.
  2. **Zero "Act 1/2/3" labels on screen + pixel-exact seam continuity:** Acts are strictly for owner preview; NEVER put "Act N" on the video HUD, and match exact camera pos/look, sky color, lighting, and object state across every render seam (verify with a 4×2 seam grid!).
  3. **Mass-calibrated `breakForce` + true swallowing:** In `attractorField`, `stress = accel * mass`, so every piece's `breakForce` MUST scale as `mass * target_g` (otherwise heavy roofs break before lightweight ceiling lights!). Always enable `consumeOriginAt`/`consumeRadiusAt` so swallowed objects vanish cleanly into black holes instead of piling up or bouncing out.
  4. **Physical geography continuity:** Never use a small flat grey ground square (use a curved planetary globe underneath!), and never teleport a surface-born singularity outside an intact planet — devour Earth continuously from the surface/inside out.
  5. **High-CTR thumbnails:** Owner approved deviating from flat low-poly for thumbnails — cinematic photorealistic-dramatic sci-fi visuals (`image-generator`) with clean Apple-style neo-grotesque (`Inter` ExtraBold) single-line capital top header (`FAILED EXPERIMENT OF A BLACK HOLE`), zero red boxes.
