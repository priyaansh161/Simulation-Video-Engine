// Act 2 (2:31–3:51, 80 s): 7.00 g -> 12.00 g — Stylized Low-Poly Ocean (Bob-the-Builder wave strips) & Coastal Skyline Collapse.
// Beats:
//   0–17 s (7.0–8.0 g): Skim low over fast, flattened stylized waves + gravel-like rain streaks
//  17–35 s (8.0–9.2 g): Circle chunky FlatBoat — floats cleanly (Archimedes!) until 8x water pressure crushes the hull
//  35–48 s (9.2–10.0 g): Coastline recedes as seawater compresses (>200 m drop)
//  48–66 s (10.0–11.1 g): Look down into glowing Mariana Trench Ice VI floor (1.10 GPa) while crushed air hits 283°C
//  66–80 s (11.1–12.0 g): Bank toward coastal downtown skyline — FlatBuilding towers buckle & pancake with Rapier debris + shake!
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PhysicsImpacts, usePhysics } from "../../physics/Physics";
import type { BodyDef, ImpactDef, SceneDef } from "../../physics/sim";
import { PAL, flatMat } from "../../three/Flat";
import { FlatBuilding } from "../../three/FlatBuildings";
import { SkyDome } from "../../three/Props";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { SunRig } from "../../kit/SunRig";
import { SoundBed, blipCue, impactCue, type Cue } from "../../kit/SoundBed";
import { shakeOffset } from "../../three/Impact";
import { ACTS, clamp, kSmooth, kStepped, lerp, smoothstep } from "./physics";
import { V003Hud } from "./Hud";
import { FlatBoat, StylizedWater, ActFade } from "./PropsV3";
import { ActVoice, isVoiceActive } from "./voice";

function buildAct2Physics(): SceneDef {
  const bodies: BodyDef[] = [];
  // Downtown skyscraper concrete blocks crashing at t = 67..76 s (11.2..12.0 g)
  for (let i = 0; i < 36; i++) {
    bodies.push({
      id: `tower${i}`,
      shape: { kind: "box", size: [3 + (i % 4), 2.2 + (i % 3), 3 + ((i + 1) % 3)] },
      pos: [76 + (i % 6) * 11, 22 + (i % 5) * 10, -132 - (i % 4) * 14],
      vel: [(i % 3 - 1) * 4, -8, (i % 2 ? 3 : -3)],
      angVel: [2, -1.8, 2.4],
      mass: 6000,
      restitution: 0.1,
      friction: 0.85,
      spawnAt: 67 + (i % 7) * 0.7,
      life: 14,
      color: i % 3 === 0 ? PAL.concrete : i % 3 === 1 ? PAL.steel : PAL.glass,
    });
  }
  const impacts: ImpactDef[] = [
    { id: "boatCrack", at: 26.5, pos: [0, 0.2, -32], mass: 3000, speed: 9, maxRadius: 3.0, color: PAL.white },
    { id: "bldg1", at: 68.5, pos: [82, 1.5, -135], mass: 80000, speed: 24, maxRadius: 10, color: PAL.concrete },
    { id: "bldg2", at: 71.2, pos: [106, 1.5, -150], mass: 110000, speed: 28, maxRadius: 12, color: PAL.steel },
    { id: "bldg3", at: 74.0, pos: [126, 1.5, -138], mass: 95000, speed: 26, maxRadius: 11, color: PAL.concrete },
  ];
  return {
    key: "v003-act2-ocean-v2",
    duration: ACTS.act2.dur,
    gravity: 65,
    ground: { top: 0, radius: 1000 },
    bodies,
    impacts,
  };
}

const ACT2_DEF = buildAct2Physics();

/** Fast-falling gravel-like flat rain streaks over the ocean at 7–9 g. */
const HeavyRain: React.FC<{ t: number; opacity: number }> = ({ t, opacity }) => {
  if (opacity <= 0.02) return null;
  return (
    <group>
      {Array.from({ length: 42 }, (_, i) => {
        const y = 38 - (((t * 17 + i * 3.7) % 42));
        const x = ((i * 29) % 70) - 35;
        const z = -10 - ((i * 19) % 70);
        return (
          <mesh key={i} position={[x, y, z]}>
            <boxGeometry args={[0.09, 2.8, 0.09]} />
            <meshBasicMaterial color="#d8f0ff" transparent opacity={opacity * 0.7} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

export const Act2OceanCity: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps; // 0..80 s (master 151..231 s)
  const tVideo = ACTS.act2.from + t;
  const k = kSmooth(tVideo);
  const kStep = kStepped(tVideo);
  const sim = usePhysics(ACT2_DEF);

  const cues: Cue[] = useMemo(() => {
    const out: Cue[] = [];
    for (let i = 1; i <= 20; i++) {
      out.push({ src: "sfx/counter_tick.mp3", at: i * 4, vol: i % 4 === 0 ? 0.52 : 0.28, len: 0.6 });
    }
    out.push(
      blipCue(17),
      impactCue(26.5, 4e5),
      blipCue(48),
      impactCue(68.5, 8e6),
      impactCue(71.2, 2e7),
      impactCue(74.0, 1.5e7)
    );
    return out;
  }, []);
  const voiceActive = useMemo(() => (s: number) => isVoiceActive(ACTS.act2.from + s), []);

  // POV camera choreography across the 4 visual beats:
  let camPos: [number, number, number] = [0, 11, 22];
  let camLook: [number, number, number] = [0, 3, -50];
  if (t < 17) {
    // Low glide over stylized rolling ocean waves
    const u = t / 17;
    camPos = [lerp(-14, 16, u), lerp(10, 8.5, u), lerp(24, -10, u)];
    camLook = [0, 2.2, -32];
  } else if (t < 35) {
    // Orbit slowly around the chunky floating boat -> watch it float cleanly then crack at t=26.5
    const a = ((t - 17) / 18) * 1.45 - 0.55;
    camPos = [Math.sin(a) * 26, 9.5, -32 + Math.cos(a) * 26];
    camLook = [0, 2.2, -32];
  } else if (t < 48) {
    // Pull higher & pan right to watch receding coastline / bare seabed shelf
    const u = smoothstep((t - 35) / 13);
    camPos = [lerp(20, 48, u), lerp(9.5, 24, u), lerp(-18, -50, u)];
    camLook = [lerp(0, 75, u), lerp(1, 0, u), lerp(-32, -95, u)];
  } else if (t < 66) {
    // Tilt down over deep glowing blue trench (10 g Ice VI floor + 283°C air!)
    const u = smoothstep((t - 48) / 18);
    camPos = [lerp(48, 30, u), lerp(24, 34, u), lerp(-50, -75, u)];
    camLook = [lerp(75, 22, u), lerp(0, -14, u), lerp(-95, -92, u)];
  } else {
    // Bank cleanly in 3.5 s toward coastal downtown skyline so towers fill the frame as they buckle & pancake
    const u = smoothstep((t - 65.5) / 3.5);
    camPos = [lerp(30, 18, u), lerp(34, 44, u), lerp(-75, -62, u)];
    camLook = [lerp(22, 108, u), lerp(-14, 34, u), lerp(-92, -152, u)];
  }

  // Camera-only shake from boat crack & skyscraper collapses
  const shakes = [
    shakeOffset(t - 26.5, 0.35, 0.8),
    shakeOffset(t - 68.5, 0.9, 1.3),
    shakeOffset(t - 71.2, 1.1, 1.4),
    shakeOffset(t - 74.0, 0.95, 1.3),
  ];
  const sx = shakes.reduce((a, b) => a + b[0], 0);
  const sy = shakes.reduce((a, b) => a + b[1], 0);
  const sz = shakes.reduce((a, b) => a + b[2], 0);

  const boatCrush = smoothstep((t - 26.2) / 4.0);
  const seaDropVisual = smoothstep((t - 34) / 18) * 3.8;
  const bldgCollapse = smoothstep((t - 67.5) / 8.5);
  const iceGlow = smoothstep((t - 47.5) / 3.0) * (1 - smoothstep((t - 64) / 3.0));
  const hotHaze = smoothstep((k - 8.5) / 3.5);

  const tag =
    t >= 2 && t < 16.5
      ? { text: "WAVE SPEED ×2.8 · FLATTER CRESTS", sub: "RAIN SPEED UNCHANGED (DENSER AIR)", at: 2, until: 16.5, tone: "cyan" as const }
      : t >= 17.5 && t < 34.5
        ? { text: "ARCHIMEDES TWIST · g CANCELS OUT", sub: "FLOATS UNTIL 8× PRESSURE CRUSHES HULL", at: 17.5, until: 34.5, tone: "pink" as const }
        : t >= 35.5 && t < 47.5
          ? { text: "SEAWATER COMPRESSES · -224 m", sub: "COASTLINES DRAIN BARE", at: 35.5, until: 47.5, tone: "cyan" as const }
          : t >= 48.5 && t < 65.5
            ? { text: "10 g · MARIANA FLOOR = ICE VI", sub: "1.10 GPa SOLID ICE · 283°C AIR ABOVE", at: 48.5, until: 65.5, tone: "danger" as const }
            : t >= 66.5
              ? { text: "12 g · SKYSCRAPERS FOLD", sub: "ONLY ANTS CAN STILL MOVE", at: 66.5, until: 80, tone: "danger" as const }
              : undefined;

  if (!sim) return <AbsoluteFill style={{ background: "#000" }} />;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <SoundBed
        sfxGain={0.3}
        music={[{ src: "music/v001_earth.mp3", from: 0, to: ACTS.act2.dur, vol: 0.95, fade: 1.2 }]}
        altitude={() => 25}
        speed={() => 45}
        cues={cues}
        voiceActive={voiceActive}
        musicVol={0.2}
      />
      <ActVoice actStartS={ACTS.act2.from} actDurS={ACTS.act2.dur} />

      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <FrameKick />
        <fog attach="fog" args={[hotHaze > 0.4 ? "#f0c8a8" : "#c8e3f6", 90, 950]} />
        <AimedCamera
          makeDefault
          fov={62}
          near={0.2}
          far={25000}
          position={[camPos[0] + sx, camPos[1] + sy, camPos[2] + sz]}
          look={camLook}
        />
        <SkyDome top={hotHaze > 0.5 ? "#5a72a6" : "#3a88d8"} horizon={hotHaze > 0.5 ? "#f5c294" : "#d8eeff"} radius={14000} />
        <hemisphereLight args={["#cde4ff", "#4c6d8c", 1.35]} />
        <SunRig target={[60, 0, -90]} extent={180} offset={[-80, 95, 70]} />

        {/* Toy-diorama Bob-the-Builder stylized low-poly ocean */}
        <StylizedWater t={t} k={k} zOffset={-40} seaDropVisual={seaDropVisual} />
        <HeavyRain t={t} opacity={t < 24 ? 0.75 : 0.25} />

        {/* Chunky flat boat on the waterline */}
        <FlatBoat position={[0, 0.9 - seaDropVisual, -32]} t={t} k={k} crush={boatCrush} />

        {/* Busy harbour: extra boats, buoys, islets, lighthouse so the sea is never empty */}
        {[[-46, -58], [34, -84], [-78, -108], [58, -52], [-24, -130], [12, -150]].map(([x, z], i) => (
          <FlatBoat key={`xb${i}`} position={[x, 0.9 - seaDropVisual + Math.sin(t * 1.3 + i) * 0.12, z]} t={t} k={k} crush={0} />
        ))}
        {Array.from({ length: 16 }, (_, i) => {
          const x = -90 + ((i * 37) % 150), z = -20 - ((i * 53) % 150);
          return (
            <group key={`bu${i}`} position={[x, 0.7 - seaDropVisual + Math.sin(t * 1.7 + i * 2) * 0.18, z]}>
              <mesh material={flatMat(i % 2 ? PAL.red : PAL.white)}><cylinderGeometry args={[0.6, 0.8, 1.6, 6]} /></mesh>
              <mesh position={[0, 1.3, 0]} material={flatMat(PAL.yellow)}><coneGeometry args={[0.5, 0.9, 6]} /></mesh>
            </group>
          );
        })}
        {[[-95, -70, 14], [-60, -160, 20], [20, -190, 26]].map(([x, z, r], i) => (
          <group key={`is${i}`} position={[x, -seaDropVisual * 0.5, z]}>
            <mesh position={[0, 1.5, 0]} material={flatMat(PAL.sand)}><coneGeometry args={[r, 5, 7]} /></mesh>
            <mesh position={[0, 4.5, 0]} material={flatMat(PAL.green)}><coneGeometry args={[r * 0.55, 3.5, 7]} /></mesh>
          </group>
        ))}
        <group position={[62, 5, -60]}>
          <mesh position={[0, 6, 0]} material={flatMat(PAL.white)}><cylinderGeometry args={[1.6, 2.6, 14, 8]} /></mesh>
          <mesh position={[0, 11, 0]} material={flatMat(PAL.red)}><cylinderGeometry args={[2.2, 2.2, 2.4, 8]} /></mesh>
          <mesh position={[0, 13.4, 0]} material={flatMat(PAL.red)}><coneGeometry args={[2.4, 2.4, 8]} /></mesh>
        </group>

        {/* Glowing Ice VI crystalline seafloor patch visible during 10 g look-down */}
        {iceGlow > 0.02 && (
          <group position={[22, -4.8, -92]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[32, 8]} />
              <meshBasicMaterial color="#7fe9ff" transparent opacity={iceGlow * 0.65} toneMapped={false} />
            </mesh>
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return (
                <mesh key={i} position={[Math.cos(a) * 14, 1.5, Math.sin(a) * 14]} rotation={[0.2, a, 0.15]}>
                  <coneGeometry args={[3.8, 7.5, 5]} />
                  <meshBasicMaterial color="#bff6ff" transparent opacity={iceGlow * 0.85} toneMapped={false} />
                </mesh>
              );
            })}
          </group>
        )}

        {/* Exposed sandy coastline shelf & rocky shore on the right */}
        <mesh position={[145, -1.2, -135]} receiveShadow castShadow material={flatMat(PAL.sand)}>
          <boxGeometry args={[170, 5.5, 360]} />
        </mesh>
        <mesh position={[72, -3.2, -135]} receiveShadow material={flatMat("#a89a78")}>
          <boxGeometry args={[48, 3.0, 340]} />
        </mesh>

        {/* Coastal downtown skyline — buckles and collapses right in front of the camera from t=67.5 s */}
        {[
          { x: 82, z: -135, w: 16, d: 16, h: 68, s: "c1", delay: 0 },
          { x: 106, z: -150, w: 18, d: 18, h: 92, s: "c2", delay: 0.18 },
          { x: 126, z: -138, w: 15, d: 15, h: 74, s: "c3", delay: 0.35 },
          { x: 92, z: -172, w: 20, d: 16, h: 80, s: "c4", delay: 0.25 },
          { x: 122, z: -178, w: 16, d: 18, h: 62, s: "c5", delay: 0.12 },
          { x: 148, z: -162, w: 18, d: 18, h: 86, s: "c6", delay: 0.42 },
          { x: 70, z: -112, w: 14, d: 14, h: 44, s: "c7", delay: 0.05 },
          { x: 100, z: -112, w: 16, d: 14, h: 58, s: "c8", delay: 0.3 },
          { x: 132, z: -110, w: 14, d: 16, h: 48, s: "c9", delay: 0.2 },
          { x: 168, z: -124, w: 16, d: 16, h: 70, s: "c10", delay: 0.38 },
          { x: 176, z: -150, w: 14, d: 14, h: 52, s: "c11", delay: 0.1 },
          { x: 72, z: -205, w: 16, d: 16, h: 60, s: "c12", delay: 0.28 },
          { x: 104, z: -205, w: 18, d: 16, h: 76, s: "c13", delay: 0.15 },
          { x: 136, z: -210, w: 16, d: 18, h: 66, s: "c14", delay: 0.4 },
          { x: 170, z: -196, w: 16, d: 16, h: 54, s: "c15", delay: 0.22 },
          { x: 205, z: -176, w: 16, d: 16, h: 64, s: "c16", delay: 0.33 },
          { x: 206, z: -140, w: 14, d: 14, h: 46, s: "c17", delay: 0.45 },
          { x: 60, z: -150, w: 12, d: 12, h: 38, s: "c18", delay: 0.12 },
        ].map((b, i) => {
          const drop = smoothstep((bldgCollapse - b.delay) / 0.55);
          const scY = lerp(1, 0.22, drop);
          const tilt = drop * (i % 2 ? 0.18 : -0.15);
          return (
            <group key={b.s} position={[b.x, 1.5, b.z]} rotation={[tilt, 0, tilt * 0.7]} scale={[1 + drop * 0.16, scY, 1 + drop * 0.16]}>
              <FlatBuilding position={[0, 0, 0]} w={b.w} d={b.d} h={b.h} seed={b.s} antenna />
            </group>
          );
        })}

        {/* Rapier debris & energy-scaled impact dust/shockwaves */}
        <PhysicsImpacts sim={sim} t={t} />
        <PostFX strength={0.28} threshold={0.9} radius={0.4} />
      </ThreeCanvas>

      {/* Heat edge glow as compressed air climbs past 233–313°C */}
      {hotHaze > 0.02 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: `radial-gradient(ellipse at center, rgba(255,120,40,0) 45%, rgba(255,95,25,${hotHaze * 0.35}) 100%)`,
          }}
        />
      )}

      <ActFade dur={ACTS.act2.dur} fin fout />
      <V003Hud tVideo={tVideo} actT={t} phase="ocean" tag={tag} />
    </AbsoluteFill>
  );
};
void clamp;
