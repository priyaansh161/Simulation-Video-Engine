# Awkward Scale 07: Black Hole Remake (Engine v4.9–5.0)
**"What If a Coin-Sized Black Hole Appeared on Your Street? (1 Coin to the Solar System)"**

- **Reuses:** Exact `v003` narration audio & word timings (`engine/public/voice/v003/L001..L026`, zero ElevenLabs credits).
- **Upgrades:**
  - Engine v5.0 `PlanetPullOut` in Part 3: one continuous, zero-cut street-to-planet pull-out (`32 m → 22,000 km`) with `consume={{ r, kind: "void" }}` (`r ≈ 0.22 × alt`), full `BlackHoleFX` accretion disk + Einstein lensing at the core, `lerpSky(noon → eerie)`, and a **4.0 s silent spectacle pause** (`L016 → L017`) with rich ducked SFX.
  - Engine v4.6–v4.9: Ambient occlusion (`ao=0.8`), ±5% block jitter, full `LabDetail` & `CityDetail` (Indian flavour), `AimedCamera` everywhere, `ConnectedPovFredRig` (connected torso + vertical-forearm defensive brace).
  - HUD & Audio: zero `"Act N"` labels, **NO burned-in subtitles** (`.srt` exported), restrained/cleaner SFX ducked cleanly under voice + steady quiet flattened music bed (`v005_bed_atom_flat.mp3`, no pumping), mandatory `Outro.tsx` with official tagline + "Up Next" teaser.
