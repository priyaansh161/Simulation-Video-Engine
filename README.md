# Awkward Scale

YouTube channel **@awkwardscale**: *"Where reality gets pushed until it gets awkward."* AI-produced animated "what if" simulations and weird-world explainers. The owner gives the topic and direction; Claude does the research, physics, animation, voice, edit and upload prep. The channel says openly that it is AI-made.

## The concept in one paragraph
Each video takes a simple, relatable starting point (a street, a backyard, Fred standing there) and applies **one escalation rule** (gravity climbs every 4 seconds, a tornado crosses town, a black hole appears in the garage, a sun in your hand). Everything after that is **real physics**, shown with live numbers on screen. The look is flat, cartoony, low-poly, first-person. It is deliberately not realistic.

## Why there is a "world" (read this before building anything)
One shared, reusable world (city with a neighbourhood ring, suburb, coast, desert, mountains, rainforest, farmland, countryside, roads) exists so that **every future simulation is cheap to make and the effort goes into the idea and the physics**. Videos pick the zones they need or use a tweaked copy; they never rebuild a world. For a video where Fred stands and watches (tornado, black hole, sun), the world is the stage. For a video where he covers distance, the world is big enough for a long reel; longer runs would use a "treadmill" (scenery moves, Fred stays), parked for later.

## The rules that matter most (owner's words, summarised)
1. **Physics first, graphics second.** The physics must be right and honest. A tornado of 1,000 cubes or a few spinning lines is perfect. Never fake physics to look nice.
2. **Cartoony flat style always.** Effects must fit it (cubes, lines, flat shapes). No realistic renders in this world. That keeps every video cheap to produce.
3. **Some ideas are unknowns** (e.g. a black hole in a backyard: nobody knows exactly what would happen). The video's value is the honest physics: research it, use real equations, state the assumptions. The AI narrator never claims to be a human expert.
4. **The world must be physically solid.** Big structures are real solids (camera never inside one; debris collides), destructible things can turn into real moving bodies, and force fields (tornado vortex, point mass / black hole, wind, blast wave) act on them. Deterministic: same result every render.
5. **No empty world.** No bare green, no hard zone borders, roads never end abruptly, biomes fade into each other.
6. **Videos are made act by act:** shot list, low-res preview, owner approves, then the next act. Full-resolution render only at the end. Upload Private or Scheduled; Public only when the owner says so.
7. **Keep it simple for the owner:** plain words, short messages, one question at a time, do not overload them.

The complete owner feedback log, planned videos and the physics-readiness checklist are in [engine/PHYSICS_FIRST.md](engine/PHYSICS_FIRST.md).

## Where things are
| What | File |
|---|---|
| Project rules for AI sessions | [CLAUDE.md](CLAUDE.md) |
| Mission, content lanes, recipes, quality checklist (binding) | [CHANNEL_GITA.md](CHANNEL_GITA.md) |
| Cost-efficient process, act-by-act flow, world zone map | [WORKFLOW.md](WORKFLOW.md) |
| Physics-first principle + all owner feedback | [engine/PHYSICS_FIRST.md](engine/PHYSICS_FIRST.md) |
| Engine v4 spec (world map, atmosphere, planets) | [engine/ENGINE_V4.md](engine/ENGINE_V4.md) |
| Engine usage (Remotion + Three.js + Rapier) | [engine/README.md](engine/README.md) |
| APIs and keys (never commit keys) | [SETUP.md](SETUP.md) |
| Reference-video studies | [STYLE_REFERENCE.md](STYLE_REFERENCE.md) |
| Brand: palette, texture, motion | [brand/STYLE_GUIDE.md](brand/STYLE_GUIDE.md) |
| Livestream plan | [LIVESTREAM.md](LIVESTREAM.md) |

## The world, in code
- `engine/src/worldmap/`: `WorldMap` (camera path, zones, endless ocean), `zones/` (neighbourhood, suburb, coast, city + residential ring, desert, mountains, rainforest, farmland, countryside filler, roads), `solids.ts` (solid structures, camera clearance, colliders, destruction, tornado plan), `coverage.ts`.
- `engine/src/physics/`: Rapier-based deterministic sim with force fields.
- Checks you can run in `engine/`: `npm run map:check` (camera path vs solids, empty stretches, speeds), `npm run physics:check` (orbit accuracy, determinism, 3,000 bodies, horizon, tornado budgets), `npx tsc --noEmit`.
- Test compositions live in `engine/src/videos/v004/` (zone views, overview, flythrough, solids and tornado demos).

## Videos
Naming: `awkward-scale-01`, `-02`, `-03`... in `videos/`. Planned next, in the owner's order: tornado (owner directs), gravity to the Sun's (rebuild of video 03 on this world), black hole in the backyard (needs real physics research first), sun in your hand.
