// Act 1 (0:55–2:31, 96 s): 1.00 g -> 7.00 g on Fred's neighborhood street (PovScene world="street").
// Real Rapier physics drives falling branches, collapsing wooden house roofs, car suspension slams, impacts, debris, and Fred's takeoff!
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { PovScene } from "../../pov/PovScene";
import type { BodyDef, ImpactDef, SceneDef } from "../../physics/sim";
import { FlatPigeon, PAL, flatMat } from "../../three/Flat";
import { SoundBed, blipCue, impactCue, takeoffCue, type Cue } from "../../kit/SoundBed";
import { ACTS, clamp, kSmooth, kStepped, lerp, smoothstep } from "./physics";
import { V003Hud } from "./Hud";
import { FlatNeighbor, SkyStreaks, ActFade } from "./PropsV3";
import { ActVoice, isVoiceActive } from "./voice";

// Build deterministic Rapier falling debris for:
// - t=16 s (2.0 g): grounded pigeons/items thump
// - t=24 s (2.5 g): Jupiter gravity car suspension slams
// - t=32 s (3.0 g): tree branches snap & drop straight down
// - t=64 s (5.0 g): wooden house roof collapses into tumbling chunks
function buildAct1Physics(): SceneDef {
  const bodies: BodyDef[] = [];
  // Tree limbs snapping at 3.0 g (t = 32..36 s)
  for (let i = 0; i < 16; i++) {
    bodies.push({
      id: `branch${i}`,
      shape: { kind: "box", size: [0.35, 0.25, 1.6 + (i % 3) * 0.6] },
      pos: [i % 2 === 0 ? -7.5 - (i % 3) : 11.5 + (i % 3), 5.5 + (i % 4), -12 - i * 4.5],
      vel: [0, -1, 0],
      angVel: [2, 1.5, -2],
      mass: 35,
      restitution: 0.15,
      friction: 0.85,
      spawnAt: 32 + (i % 5) * 0.7,
      life: 14,
      color: i % 3 === 0 ? PAL.green : PAL.brown,
    });
  }
  // Wooden roof planks & beams collapsing at 5.0 g (t = 64..70 s)
  for (let i = 0; i < 28; i++) {
    const left = i % 2 === 0;
    bodies.push({
      id: `roof${i}`,
      shape: { kind: "box", size: [1.4 + (i % 3) * 0.5, 0.45, 1.6 + (i % 2) * 0.7] },
      pos: [left ? -18 + (i % 4) * 1.8 : 20 + (i % 4) * 1.8, 7.5 + (i % 3) * 1.2, -32 - (i % 7) * 4.2],
      vel: [left ? 2.5 : -2.5, -4, (i % 3 - 1) * 1.2],
      angVel: [3.2, -2.5, 1.8],
      mass: 160,
      restitution: 0.12,
      friction: 0.85,
      spawnAt: 64 + (i % 6) * 0.55,
      life: 18,
      color: i % 3 === 0 ? "#8a3b32" : i % 3 === 1 ? PAL.tan : PAL.brown,
    });
  }

  const impacts: ImpactDef[] = [
    // 2.5 g (t = 24 s): car suspension slams onto asphalt
    { id: "carSlam1", at: 24.3, pos: [7.6, 0.08, -17], mass: 1500, speed: 4.5, maxRadius: 1.6, color: PAL.grey },
    { id: "carSlam2", at: 24.6, pos: [-1.9, 0.08, -36], mass: 1600, speed: 4.8, maxRadius: 1.6, color: PAL.grey },
    // 3.0 g (t = 33 s): heavy tree limbs hit street
    { id: "treeHit1", at: 33.1, pos: [-6.5, 0.08, -16], mass: 350, speed: 12, maxRadius: 1.8, color: PAL.brown },
    { id: "treeHit2", at: 34.4, pos: [11.2, 0.08, -26], mass: 420, speed: 13, maxRadius: 2.0, color: PAL.brown },
    // 5.0 g (t = 64.8 & 66.4 s): residential house roofs cave in!
    { id: "roofHit1", at: 64.9, pos: [-16, 0.08, -38], mass: 8000, speed: 16, maxRadius: 4.2, color: PAL.tan },
    { id: "roofHit2", at: 66.5, pos: [18, 0.08, -46], mass: 9500, speed: 18, maxRadius: 4.5, color: "#8a3b32" },
    { id: "roofHit3", at: 68.2, pos: [-15, 0.08, -56], mass: 8500, speed: 17, maxRadius: 4.2, color: PAL.concrete },
  ];

  return {
    key: "v003-act1-street-v1",
    duration: ACTS.act1.dur,
    gravity: 24, // snappy heavy gravity feel for falling debris
    player: {
      start: [0.4, 0.45, -2],
      heading: 0,
      cmds: [
        // Slow walk down the neighborhood observing neighbors, cars, trees, houses
        { at: 1.0, kind: "run", speed: 1.3 },
        { at: 15.0, kind: "stop" },
        { at: 20.0, kind: "run", speed: 1.6 },
        { at: 30.0, kind: "stop" },
        { at: 44.0, kind: "run", speed: 2.0 },
        { at: 58.0, kind: "stop" },
        // At 6.5 g (t = 86 s), Fred lifts off & accelerates toward the coast!
        { at: 86.0, kind: "launch", vel: [0, 38, -85] },
      ],
    },
    bodies,
    impacts,
  };
}

const ACT1_DEF = buildAct1Physics();

const ACT1_LOOKS = [
  { at: 0, yaw: 0, pitch: 0.0 },
  { at: 4.0, yaw: 0.12, pitch: 0.52 },  // 1.25 g: look UP at burning ISS/LEO satellites!
  { at: 11.5, yaw: -0.35, pitch: -0.05 }, // 1.5 g: look at hunching neighbors + pigeon
  { at: 18.0, yaw: 0.35, pitch: -0.12 },  // 2.0 g: neighbors dropping to knees
  { at: 24.05, yaw: 0.55, pitch: -0.08 },  // 2.5 g: Jupiter gravity -> cars slamming!
  { at: 32.0, yaw: -0.45, pitch: 0.05 },  // 3.0 g: tree limbs snapping & people pinned flat
  { at: 40.0, yaw: -0.2, pitch: -0.18 },
  { at: 48.0, yaw: 0.15, pitch: 0.42 },   // 4.0 g: GEO satellites falling + thick hazy sky
  { at: 56.0, yaw: 0.0, pitch: -0.1 },
  { at: 64.0, yaw: -0.52, pitch: 0.12 },  // 5.0 g: wooden houses caving in on left
  { at: 67.5, yaw: 0.52, pitch: 0.1 },    // 5.0 g: houses caving in on right
  { at: 76.0, yaw: 0.0, pitch: -0.08 },
  { at: 86.0, yaw: 0.0, pitch: -0.14 },   // 6.5–7.0 g: takeoff looking forward toward horizon
  { at: 96.0, yaw: 0.0, pitch: -0.18 },
];

export const Act1Street: React.FC = () => {
  const cues: Cue[] = useMemo(() => {
    const out: Cue[] = [];
    // 4-second arithmetic progression ticks (ticks 1..24)
    for (let i = 1; i <= 24; i++) {
      out.push({ src: "sfx/counter_tick.mp3", at: i * 4, vol: i % 4 === 0 ? 0.55 : 0.3, len: 0.6 });
    }
    // Physics event impacts + takeoff
    out.push(
      blipCue(4.0),
      { src: "sfx/v001_pigeon.mp3", at: 16.0, vol: 0.5, len: 2.0 },
      impactCue(24.3, 1.5e4),
      impactCue(24.6, 1.8e4),
      impactCue(33.1, 3.0e4),
      impactCue(34.4, 3.6e4),
      impactCue(64.9, 1.0e6),
      impactCue(66.5, 1.5e6),
      impactCue(68.2, 1.2e6),
      takeoffCue(86.0, 200)
    );
    return out;
  }, []);

  const voiceActive = useMemo(() => (t: number) => isVoiceActive(ACTS.act1.from + t), []);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <SoundBed
        sfxGain={0.3}
        music={[{ src: "music/v001_earth.mp3", from: 0, to: ACTS.act1.dur, vol: 0.95, fade: 1.5 }]}
        altitude={(t) => (t < 86 ? 0 : (t - 86) * 28)}
        speed={(t) => (t < 86 ? 2 : 90)}
        cues={cues}
        voiceActive={voiceActive}
        musicVol={0.2}
      />
      <ActVoice actStartS={ACTS.act1.from} actDurS={ACTS.act1.dur} />

      <PovScene
        def={ACT1_DEF}
        world="street"
        body
        sound
        opts={{ looks: ACT1_LOOKS, lookDown: false }}
        overlay={(_sim, t) => {
          const tVideo = ACTS.act1.from + t;
          const k = kStepped(tVideo);
          const heatGlow = smoothstep((k - 3.5) / 3.5);
          const tag =
            t >= 4 && t < 15
              ? { text: "ISS & LEO SATELLITES FALLING", sub: "DE-ORBIT THRESHOLD: 1.025 g", at: 4, until: 15, tone: "danger" as const }
              : t >= 16 && t < 23.5
                ? { text: "DOUBLE GRAVITY · BIRDS STRUGGLE", sub: "FLIGHT POWER ×2 · DENSER AIR HELPS", at: 16, until: 23.5, tone: "cyan" as const }
                : t >= 24 && t < 31.5
                  ? { text: "JUPITER GRAVITY (2.53 g)", sub: "SUSPENSIONS SLAM · GPS PLUNGING", at: 24, until: 31.5, tone: "pink" as const }
                  : t >= 32 && t < 47
                    ? { text: "3.0 g · EVERYONE PINNED FLAT", sub: "75 kg FEELS LIKE 225 kg", at: 32, until: 47, tone: "danger" as const }
                    : t >= 48 && t < 63.5
                      ? { text: "4.0 atm · = 30 m UNDERWATER", sub: "HUMAN BLACKOUT (G-LOC) ZONE", at: 48, until: 63.5, tone: "danger" as const }
                      : t >= 64 && t < 84
                        ? { text: "5.0 g · ROOFS CAVE IN · 183°C AIR", sub: "ADIABATIC ATMOSPHERIC HEATING", at: 64, until: 84, tone: "danger" as const }
                        : t >= 85
                          ? { text: "FLYING TO THE COAST", sub: "CHECKING EARTH'S OCEANS", at: 85, until: 96, tone: "cyan" as const }
                          : undefined;

          return (
            <>
              {/* Subtle warm atmospheric pressure haze as air compresses past 4–7 g */}
              {heatGlow > 0.02 && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    background: `radial-gradient(ellipse at center, rgba(255,155,70,0) 40%, rgba(255,115,40,${heatGlow * 0.28}) 100%)`,
                  }}
                />
              )}
              <ActFade dur={ACTS.act1.dur} fout />
      <V003Hud tVideo={tVideo} actT={t} phase="street" tag={tag} />
            </>
          );
        }}
      >
        {(sim, t) => {
          const tVideo = ACTS.act1.from + t;
          const k = kSmooth(tVideo);
          // Grounded pigeons struggling then flattened by 2 g
          const pigeonAlt = Math.max(0.05, k < 1.55 ? 0.5 + Math.abs(Math.sin(t * 9)) * 0.7 : lerp(0.5, 0.05, clamp((k - 1.55) / 0.45)));
          const collapse = smoothstep((k - 4.8) / 0.7);
          const pZ = sim.player ? sim.player.data[Math.min(sim.player.frames - 1, Math.round(t * 30)) * 10 + 2] : 0;

          return (
            <>
              {/* ISS / LEO / GPS / GEO satellites burning across the daytime sky */}
              <SkyStreaks active={k >= 1.2} t={t} count={k >= 3.7 ? 20 : 12} zCenter={pZ - 120} />

              {/* Flat-primitive neighbors hunching -> kneeling -> crunched flat onto the sidewalk */}
              <FlatNeighbor position={[-3.3, 0.03, -9]} yaw={0.25} shirt={PAL.red} pants={PAL.navy} k={k} t={t} seed="a1" />
              <FlatNeighbor position={[9.2, 0.03, -13]} yaw={-0.4} shirt={PAL.yellow} pants={PAL.dark} k={k} t={t} seed="a2" />
              <FlatNeighbor position={[-3.6, 0.03, -22]} yaw={0.15} shirt={PAL.teal} pants={PAL.brown} k={k} t={t} seed="a3" />
              <FlatNeighbor position={[9.4, 0.03, -29]} yaw={-0.3} shirt={PAL.purple} pants={PAL.navy} k={k} t={t} seed="a4" />
              <FlatNeighbor position={[-3.5, 0.03, -38]} yaw={0.4} shirt={PAL.orange} pants={PAL.dark} k={k} t={t} seed="a5" />
              <FlatNeighbor position={[9.1, 0.03, -46]} yaw={-0.2} shirt={PAL.blue} pants={PAL.dark} k={k} t={t} seed="a6" />
              <FlatNeighbor position={[-3.4, 0.03, -58]} yaw={0.1} shirt={PAL.green} pants={PAL.navy} k={k} t={t} seed="a7" />
              <FlatNeighbor position={[9.3, 0.03, -68]} yaw={-0.5} shirt={PAL.red} pants={PAL.brown} k={k} t={t} seed="a8" />

              {/* Struggling flat pigeons grounded at 2.0 g */}
              <FlatPigeon position={[1.2, pigeonAlt, -10]} headTilt={k > 1.8 ? 0.5 : 0.1} rotY={0.7} />
              <FlatPigeon position={[3.1, Math.max(0.05, pigeonAlt * 0.6), -19]} headTilt={0.3} rotY={-1.1} />

              {/* Collapsed rubble piles next to houses once 5 g hits */}
              {collapse > 0.05 && (
                <>
                  <mesh position={[-17, 1.0 * collapse, -38]} castShadow receiveShadow material={flatMat("#8a3b32")}>
                    <boxGeometry args={[9.5, 2.2 * collapse, 7.8]} />
                  </mesh>
                  <mesh position={[19, 1.1 * collapse, -46]} castShadow receiveShadow material={flatMat("#6b4a35")}>
                    <boxGeometry args={[9.5, 2.4 * collapse, 7.6]} />
                  </mesh>
                </>
              )}
            </>
          );
        }}
      </PovScene>
    </AbsoluteFill>
  );
};
