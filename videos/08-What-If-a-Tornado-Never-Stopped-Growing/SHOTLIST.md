# Awkward Scale 08: Tornado Remake (Engine v4.9–5.0)
**"What If a Tornado Never Stopped Growing? (EF0 to EF10)"**

- **Reuses:** Exact `v002` narration audio & word timings (`engine/public/voice/v002/L001..L025`, zero ElevenLabs credits).
- **Zero-Cut Continuous Architecture (Owner Direction):**
  - One shared continuous global timeline (`v008/data.ts`) drives all camera seams, `lerpSky` presets, lighting, storm darkening, thermal glow, and HUD curves linearly with **zero sudden color/sky/scene pops** between Acts.
  - Shared Rapier simulation (`getStreetToDowntownScene()`) spans both Part 1 and Part 2 so every flying car, roof tile, and debris chunk is 100% pixel-identical across the Part 1 → Part 2 boundary.
  - Continuous `PlanetPullOut` (`consume={{ r: 0.22 * alt, kind: "storm" }}`) mounted beneath `SandboxCityBackdrop sky={false}` from street level all the way to the 22,000 km whole Earth globe (`world_ind.json` official boundaries), with a **4.2 s silent spectacle pull-out** at the end of Part 4 (`3,800 km → 22,000 km`).
- **Visual & Audio Upgrades:**
  - Rich `TornadoSwarm` instanced particle system (1,150+ swirling dust motes, ground inflow streaks, green foliage/leaves, splinters, and urban micro-debris smoothly transitioning to molten amber embers at Venus/Sun temperatures).
  - Engine v4.9 lived-in in-frame street detailing (`StreetV008.tsx`: newsstand/cafe kiosk, PixelTex shop boards & `MAIN AVE / CROSS ST` signs, bikes, crates, flowerpots, porch/room furniture inside hollow houses, autorickshaws, rooftop Sintex tanks) + subdivided piece-by-piece roof/wall breaking + physics-coupled overlays (nothing ever floats in mid-air).
  - Upgraded Nuclear Power Plant (Part 3): subdivided turbine hall, 84-block crumbling hyperbolic cooling towers with physics-coupled steam cutoff, 24-plate containment dome armor.
  - Engine v4.6–4.7 Ambient Occlusion (`ao=0.8`), block jitter (`jitter=0.05`), `AimedCamera` everywhere, `ConnectedPovFredRig` (connected torso + vertical-forearm defensive brace), clean HUD (zero `"Act N"` labels, NO burned-in subtitles, `.srt` exported), restrained ducked SFX + steady quiet flattened music bed, and mandatory `Outro.tsx` with official tagline + `"Up Next"` teaser.
