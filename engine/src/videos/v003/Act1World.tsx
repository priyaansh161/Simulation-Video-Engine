// Act 1 on ENGINE V4 (0:55-2:31, 96 s): neighbourhood -> lift-off -> flight over the suburb -> coast comes into view.
// Built from the approved shot list (STORYBOARD.md "SHOT LIST v2"). One shared WorldMap, camera path keyframes (AimedCamera inside),
// rubble/dust from the shared physics layer. No cut at the end: the last key hangs 45 m over the shore for Act 2 to continue.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { WorldMap } from "../../worldmap/WorldMap";
import { samplePath, type Key } from "../../worldmap/path";
import { coastZone, downtownZone, heroHouseCollapse, landZone, neighbourhoodZone, suburbZone } from "../../worldmap/zones";
import { PhysicsImpacts, } from "../../physics/Physics";
import { usePhysics } from "../../physics/Physics";
import type { BodyDef, ImpactDef, SceneDef } from "../../physics/sim";
import { PAL } from "../../three/Flat";
import { SoundBed, blipCue, impactCue, takeoffCue, type Cue } from "../../kit/SoundBed";
import { ACTS, kSmooth, kStepped, smoothstep } from "./physics";
import { V003Hud } from "./Hud";
import { SkyStreaks, ActFade } from "./PropsV3";
import { ActVoice, isVoiceActive } from "./voice";

const COLLAPSE_AT = 65.5; // act time (s): hero roof caves in during the 90-degree orbit

// ---- camera path (act-local seconds). Shot list rows: 0-8 look-up, 8-32 dolly, 32-48 pinned, 48-64 satellites, 64-76 orbit, 76-90 lift-off, 90-96 coast.
const K = (t: number, pos: [number, number, number], look: [number, number, number], fov = 62): Key => ({ t, pos, look, fov });
export const ACT1_KEYS: Key[] = [
  K(0, [0.4, 1.65, -2], [0.4, 1.7, -30]), K(4, [0.4, 1.65, -6], [3, 1.7, -34]), K(5.5, [0.4, 1.65, -7.5], [1, 19, -32]), K(7.5, [0.4, 1.65, -9], [2, 20, -34]),
  K(10, [0.4, 1.65, -13], [-8, 1.6, -40]), K(16, [0.4, 1.65, -26], [8, 0.6, -34]), K(20, [0.4, 1.6, -33], [-4, 1.4, -52]), K(24, [0.4, 1.55, -40], [8, 1.0, -52]),
  K(28, [0.4, 1.5, -46], [-2, 1.2, -70]), K(32, [0.4, 1.4, -52], [-9, 3, -70]), K(36, [0.4, 1.2, -54], [12, 3, -76]), K(40, [0.4, 1.0, -56], [3, 1.0, -80]),
  K(44, [0.4, 0.9, -57], [-4, 1.0, -70]), K(48, [0.4, 0.8, -58], [2, 16, -80]), K(52, [0.4, 0.75, -59], [1, 20, -84]), K(56, [0.4, 0.75, -60], [0, 5, -90]),
  K(60, [1, 0.9, -61], [-14, 2.5, -50]), K(64, [3, 3, -62], [-24, 4, -38]), K(67, [-6, 6, -70], [-24, 4, -38]), K(70, [-24, 8.5, -74], [-24, 4, -38], 58),
  K(73, [-48, 10, -62], [-24, 3, -38], 58), K(76, [-58, 12, -40], [-24, 3, -38], 60),
  K(78, [-52, 35, -42], [-24, 0, -50]), K(81, [-42, 100, -44], [-14, 0, -70]), K(84, [-30, 150, -46], [-8, 0, -120]),
  K(86, [-24, 148, -72], [0, 60, -250], 66), K(88, [-14, 146, -140], [3, 80, -400], 72), K(90, [-5, 140, -290], [0, 50, -600], 78),
  K(92, [0, 115, -520], [-10, 10, -900], 76), K(94, [-5, 80, -760], [-40, 5, -1030], 70), K(96, [-10, 45, -950], [-70, 2, -1100], 64),
];

function buildDef(): SceneDef {
  const bodies: BodyDef[] = [];
  for (let i = 0; i < 16; i++) { // tree limbs snapping at 3.0 g (t = 32..36)
    bodies.push({
      id: `branch${i}`, shape: { kind: "box", size: [0.35, 0.25, 1.6 + (i % 3) * 0.6] }, pos: [i % 2 === 0 ? -8 - (i % 3) : 13 + (i % 3), 5.5 + (i % 4), -58 - i * 3],
      vel: [0, -1, 0], angVel: [2, 1.5, -2], mass: 35, restitution: 0.15, friction: 0.85, spawnAt: 32 + (i % 5) * 0.7, life: 14, color: i % 3 === 0 ? PAL.green : PAL.brown,
    });
  }
  const hh = heroHouseCollapse([0, 0, 0], COLLAPSE_AT);
  const impacts: ImpactDef[] = [
    { id: "carSlam1", at: 24.3, pos: [7.6, 0.08, -47], mass: 1500, speed: 4.5, maxRadius: 1.6, color: PAL.grey },
    { id: "carSlam2", at: 24.6, pos: [-1.9, 0.08, -77], mass: 1600, speed: 4.8, maxRadius: 1.6, color: PAL.grey },
    { id: "treeHit1", at: 33.1, pos: [-7, 0.08, -70], mass: 350, speed: 12, maxRadius: 1.8, color: PAL.brown },
    { id: "treeHit2", at: 34.4, pos: [12, 0.08, -76], mass: 420, speed: 13, maxRadius: 2.0, color: PAL.brown },
    ...hh.impacts,
  ];
  return { key: "v4-act1-world-v1", duration: ACTS.act1.dur, gravity: 24, bodies: [...bodies, ...hh.bodies], impacts };
}
const DEF = buildDef();

const tag = (t: number) =>
  t >= 4 && t < 15 ? { text: "ISS & LEO SATELLITES FALLING", sub: "DE-ORBIT THRESHOLD: 1.025 g", at: 4, until: 15, tone: "danger" as const }
  : t >= 16 && t < 23.5 ? { text: "DOUBLE GRAVITY · BIRDS STRUGGLE", sub: "FLIGHT POWER ×2 · DENSER AIR HELPS", at: 16, until: 23.5, tone: "cyan" as const }
  : t >= 24 && t < 31.5 ? { text: "JUPITER GRAVITY (2.53 g)", sub: "SUSPENSIONS SLAM · GPS PLUNGING", at: 24, until: 31.5, tone: "pink" as const }
  : t >= 32 && t < 47 ? { text: "3.0 g · EVERYONE PINNED FLAT", sub: "75 kg FEELS LIKE 225 kg", at: 32, until: 47, tone: "danger" as const }
  : t >= 48 && t < 63.5 ? { text: "4.0 atm · = 30 m UNDERWATER", sub: "HUMAN BLACKOUT (G-LOC) ZONE", at: 48, until: 63.5, tone: "danger" as const }
  : t >= 64 && t < 76 ? { text: "5.0 g · ROOFS CAVE IN · 183°C AIR", sub: "ADIABATIC ATMOSPHERIC HEATING", at: 64, until: 76, tone: "danger" as const }
  : t >= 78 ? { text: "FLYING TO THE COAST", sub: "CHECKING EARTH'S OCEANS", at: 78, until: 96, tone: "cyan" as const } : undefined;

export const Act1World: React.FC = () => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig(), t0 = frame / fps;
  const sim = usePhysics(DEF);
  const kAt = useMemo(() => (t: number) => kStepped(ACTS.act1.from + t), []);
  const zones = useMemo(() => [landZone(), neighbourhoodZone({ k: kAt, collapseAt: COLLAPSE_AT }), suburbZone(), coastZone(kAt), downtownZone()], [kAt]);
  const cues: Cue[] = useMemo(() => {
    const out: Cue[] = [];
    for (let i = 1; i <= 24; i++) out.push({ src: "sfx/counter_tick.mp3", at: i * 4, vol: i % 4 === 0 ? 0.55 : 0.3, len: 0.6 });
    out.push(blipCue(4.0), { src: "sfx/v001_pigeon.mp3", at: 16.0, vol: 0.5, len: 2.0 }, impactCue(24.3, 1.5e4), impactCue(24.6, 1.8e4), impactCue(33.1, 3.0e4), impactCue(34.4, 3.6e4),
      impactCue(COLLAPSE_AT + 0.7, 1.0e6), takeoffCue(77, 200));
    return out;
  }, []);
  const voiceActive = useMemo(() => (t: number) => isVoiceActive(ACTS.act1.from + t), []);
  const tVideo = ACTS.act1.from + t0, k = kSmooth(tVideo), heat = smoothstep((k - 3.5) / 3.5) * 0.45;
  const cam = samplePath(ACT1_KEYS, t0);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <SoundBed sfxGain={0.3} music={[{ src: "music/v001_earth.mp3", from: 0, to: ACTS.act1.dur, vol: 0.95, fade: 1.5 }]}
        altitude={(t) => samplePath(ACT1_KEYS, t).pos[1]} speed={(t) => samplePath(ACT1_KEYS, t).speed} cues={cues} voiceActive={voiceActive} musicVol={0.2} />
      <ActVoice actStartS={ACTS.act1.from} actDurS={ACTS.act1.dur} />
      <WorldMap keys={ACT1_KEYS} zones={zones} heat={heat}>
        {(c, t) => (
          <>
            <SkyStreaks active={k >= 1.2} t={t} count={k >= 3.7 ? 20 : 12} zCenter={c.pos[2] - 120} />
            {sim && <PhysicsImpacts sim={sim} t={t} />}
          </>
        )}
      </WorldMap>
      {heat > 0.02 && <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse at center, rgba(255,155,70,0) 40%, rgba(255,115,40,${heat * 0.6}) 100%)` }} />}
      {cam.speed > 30 && <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse at center, rgba(255,255,255,0) 55%, rgba(255,255,255,${Math.min(0.22, (cam.speed - 30) / 400)}) 100%)` }} />}
      <ActFade dur={ACTS.act1.dur} fin />
      <V003Hud tVideo={tVideo} actT={t0} phase="street" tag={tag(t0)} />
    </AbsoluteFill>
  );
};
