> **Rebrand 2026-12-12: the channel is now Mostly Unpacked.** The new look is flat and modern: ink black `#141414`, warm cream `#F5F1E8`, signal orange `#FF5A1F`, no outlines, no cartoon gradients. Logo, banner, watermark and description: [rebrand/](rebrand/) (`rebrand/final/`, source SVG `rebrand/src/logo_mark.svg`); outro: `MU` colours and `LogoMark` in `../Mostly-Unpacked-Explainer-Engine/src/brand/Outro.tsx`. Wordmark: "mostly" light + "unpacked" extra-bold, lowercase. The Awkward Scale guide below stays for older videos and for in-video scenes until a new in-video style is set.

# Awkward Scale: visual style guide

The look every video, thumbnail and graphic follows. It's derived from the logo (`final/profile_picture_800.png`, atom held between two hands).
The video engine reads this file. Our own look: never imitate another channel's characters or signature style.

## Mood
**Luminous, curious and a little mischievous.** Deep ocean-blue space, glowing energy lines and soft light. Science that feels like magic, then breaks in a funny way.

## Palette
| Role | Colour | Hex |
|---|---|---|
| Background (top / light) | Bright ocean blue | `#1683C3` |
| Background (mid) | Deep blue | `#0D4A8C` |
| Background (bottom / dark) | Night blue | `#0B2F68` |
| Deep space (3D scenes, night) | Ink | `#071A3A` |
| Primary glow | Cyan light | `#7FE9FF` / core `#BFF6FF` |
| Secondary glow | Orbit pink | `#F3A4D8` / light `#F7C6EC` |
| Tertiary glow | Lavender | `#E6A7FF` |
| Warm accent (people, highlights) | Skin-warm peach | `#FFD9B0` |
| Text | Ice white | `#F4FBFF`; secondary `#D6ECFF` |
| Danger / "it broke" | Hot coral | `#FF5A6E` (use rarely, for breaking points only) |

Backgrounds are always **gradients** (light top-left → dark bottom-right), never flat colour.

## Texture and light (what makes 2D feel rich)
- **Glow:** every energy line, orbit, counter and highlight gets a soft outer glow (blur 6–12 px plus a lighter core).
- **Bloom:** one or two big, very soft light pools per scene (opacity 0.05–0.2) to give depth.
- **Grain:** a subtle film-grain overlay on everything (about 6–8% opacity) so it never looks sterile. Since engine v4.7 it is added once at the end (`scripts/assemble.py --grain 4`), not drawn in every frame.
- **Depth:** 3–5 parallax layers (far stars/particles → mid shapes → foreground). Far layers are blurrier and bluer.
- **Rim light:** objects get a thin cyan or pink edge on the side facing the main glow.
- **Outlines:** illustrated objects get a dark navy outline (`#0B1F45`, 3–4 px), like the hands in the logo. UI and data elements get no outline.

## Typography
- **Titles:** Segoe UI Black (or a similar heavy grotesque), uppercase, wide letter spacing. The key word can tilt −5° to −8° ("SCALE" tilts).
- **Numbers and counters:** a monospace (Cascadia Mono / Consolas), with a glow, units in a smaller weight.
- **Labels and tags:** pill-shaped, ice-white or cyan fill with navy text, or outline-only on busy scenes.

## Motion
- Ease in and out (no linear motion except constant drifts). Orbits and particles drift slowly at all times, so the scene never freezes.
- Every spoken number appears **on the word** (voice timestamps), with a quick scale-up (0.9 → 1.05 → 1.0) and a glow flash.
- Escalation moments get a **camera punch-in**, a light flash and a short screen shake. Breaking points use the coral accent.
- Transitions are light-based: a bloom flash, a dissolve along an orbit line, or a zoom through a glowing object.

## Brand elements
- **Profile picture:** `final/profile_picture_800.png`
- **Banner:** `final/banner_2560x1440.jpg` (text inside the 1546×423 safe area)
- **Watermark:** `final/watermark_150.png` (transparent circle)
- **Wordmark:** "AWKWARD" straight plus "SCALE" tilted −7° with a cyan/pink glow
- **Motif:** orbit ellipses, plus ruler ticks whose spacing grows (the scale getting awkward)
- **Outro (mandatory in every video):** `engine/src/kit/Outro.tsx`, 5 s: logo with orbiting rings, "AWKWARD" + tilted "SCALE", the sound sting, and "New videos every week". The owner asked for it as the channel's running theme.

## Channel look (chosen 2026-11-28): FLAT LOW-POLY, "toy diorama"
Reference: the "What If the Sun Moved One Kilometer Closer" video. Simple shapes, but the colour and light carry it.
- Shapes can be crude (blocky mannequin, cone grass tufts, blob trees). Never spend polygons on detail.
- Colour: saturated hues, lightness quantised into 5 bands (`kit/Style.ts flatColor`), no photo textures, no greys snapped from palette.
- Light: one low warm sun with real shadows (`<ThreeCanvas shadows>`), strong sky/hemisphere fill so shadows stay readable, bright sky gradient with haze/fog, visible sun disc + light bloom.
- Ground: saturated green with spiky grass tufts (`kit/Tufts.tsx`); the world always has ground.
- Character: faceless mannequin (`<Actor look="flat">`). Every model: `<Model look="flat">`.
- HUD: minimal, big numbers, serif-style, always-on corners (see HudV2).
Known tuning: models whose source colour is odd (e.g. the red pine) need a `tint` override.

### Low-poly is NOT low-effort (owner rule, 2026-12-03, binding)
The blocky/low-poly/Lego style is the *shape language*, not an excuse for bare boxes. Audiences in 2026 are used to modern Minecraft-style worlds (rich particles, water, skies, lighting), so every scene must look built in 2026:
- **Detail everywhere, at every scale:** characters wear watches, rings, buttons, collars, chappals, bags; vehicles have windows, doors, route boards, mirrors, lights, wheel hubs, livery stripes; shops have a **name board**, **labels on jars and packets**, menu boards, posters, hanging snack strips, a nimbu-mirchi charm; walls have **wood planks / brick / plaster** made from coloured blocks (pixel-texture style canvas textures are fine: Minecraft-style, crisp, nearest-filtered).
- **The world never ends:** no visible ground edge or empty sky at street level. Surround every set with layered skylines, distant hills/towers, haze and a sky with clouds and a sun.
- **Living atmosphere:** steam, smoke, dust motes in sunlight, birds, moving people/vehicles, flickering flames, glints. Lighting with soft shadows, bloom, warm grading.
- **Effects are rich:** particle bursts, splashes, droplets and debris with many small pieces, like modern Minecraft explosions and water.
- Check every set at 1.75 m eye level AND looking around 360° before rendering: if any direction looks empty or bare, add detail.

### Object & Surface rule (Engine v5.4 — Vibrant Sunlit Cinematic Low-Poly, binding)
Keep crisp faceted low-poly architecture, vehicles, props, and humans (`three/Flat.tsx`, `worlds/CinematicCity.tsx`, `worlds/MumbaiStreet.tsx`) with **bright, poppy sunlit colors and vibrant blue skies** — NEVER dim or muddy daylight! Upgrade surface richness and natural physics contrast:
- **Material tiers (`surfaceMat(color, kind)`):** use `"paint"` (glossy vehicles, buses, hydrants), `"glass"` (reflective windshields & tower windows), `"asphalt"` (subtle road sheen), `"metal"` (poles, shutters, rims), `"litWindow"` (warm glowing storefronts/windows), `"foliage"` (vibrant greens), and `"matte"` (concrete/plaster) — replacing uniform chalky `roughness: 1`.
- **Sunlit atmospheric depth (`WorldMood` + `PostFX grade`):** warm directional sunlight + cool sky fill + sunlit haze that starts beyond the foreground so near colours stay sharp + local dynamic lights (`EmergencyStrobeLight`, fire/energy pools) + ACES-balanced vibrant grading.
- **Smooth luminous natural VFX over blocky worlds (`three/CinematicVFX.tsx`):** fire, billowing smoke plumes, blasts, shockwave domes, and cosmic plasma use smooth procedural shaders instead of chunky faceted icosahedra, creating crisp visual contrast against the blocky world.
- **Clean HUD & Diegetic Info:** default to minimal 1–2 line `MinimalHud` + in-world `DiegeticScreen` gauges/phones/billboards (`RULES.md` B5).
