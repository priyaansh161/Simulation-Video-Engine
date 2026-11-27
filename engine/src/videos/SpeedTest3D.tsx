// 3D test: chase-cam runner in a night city, accelerating through Mach 1 (no narration).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { PostFX } from "../three/PostFX";
import { City } from "../three/City";
import { Remy } from "../three/Character";
import { Shatter, ShatterTrail, Shockwave, SpeedLines, VaporCone } from "../three/Effects";
import { StatsPanel } from "../kit/StatsPanel";
import { Tag, Title } from "../kit/Text";
import { shake } from "../kit/Motifs";
import { distanceLabel, speedLabel } from "../lib/units";
import { C } from "../theme";

export const SPEED3D_DURATION_S = 22;
export { T_BOOM, T_CRANE, T_ACCEL, when, v as speedAt };
const POST = true;
const JOG = 4; // m/s
const T_ACCEL = 3, T_BOOM = 12.5, T_CRANE = 16.5;
const K1 = Math.log(343 / JOG) / (T_BOOM - T_ACCEL); // reaches exactly 343 m/s (Mach 1) at T_BOOM
const K2 = 0.25;

/** Speed in m/s at time t (real exponential acceleration, then gentler after the boom). */
const v = (t: number) =>
  t < T_ACCEL ? JOG : t < T_BOOM ? JOG * Math.exp(K1 * (t - T_ACCEL)) : 343 * Math.exp(K2 * (t - T_BOOM));
/** Time when speed first reaches `ms` m/s (for on-time milestone tags). */
const when = (ms: number) => (ms <= JOG ? 0 : ms <= 343 ? T_ACCEL + Math.log(ms / JOG) / K1 : T_BOOM + Math.log(ms / 343) / K2);

/** Distance (m) at every frame, computed once; used to know when the runner passed a point. */
const DIST_TABLE: number[] = (() => { const out = [0]; for (let f = 1; f <= 30 * 40; f++) out.push(out[f - 1] + v((f - 1) / 30) / 30); return out; })();
const passTime = (dist: number) => { let lo = 0, hi = DIST_TABLE.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (DIST_TABLE[m] < dist) lo = m + 1; else hi = m; } return lo / 30; };

/** Integrate distance and stride phase up to `frame` (deterministic, no state between frames). */
function integrate(frame: number, fps: number) {
  let dist = 0, phase = 0;
  for (let f = 0; f < frame; f++) {
    const s = v(f / fps);
    dist += s / fps;
    phase += Math.min(2.2, 0.55 + s * 0.06) / fps; // clip-seconds advanced: faster legs with speed, capped
  }
  return { dist, phase };
}

const Stars: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) {
      const a = random(`st${i}a`) * Math.PI * 2, e = 0.15 + random(`st${i}e`) * 1.2, r = 900;
      p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r;
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  return <points geometry={geo}><pointsMaterial color="#cfe9ff" size={2.2} sizeAttenuation={false} transparent opacity={0.8} /></points>;
};


/** Sound mix driven by the same speed curve as the picture. */
const SoundMix: React.FC = () => {
  const { fps } = useVideoConfig();
  const c = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  const sp = (f: number) => v(f / fps);
  return (
    <>
      {/* city ambience: fades out as the wind takes over */}
      <Audio src={staticFile("sfx/night_city.mp3")} loop volume={(f) => interpolate(sp(f), [4, 60], [0.35, 0], c) * interpolate(f / fps, [T_CRANE, T_CRANE + 2], [1, 0.6], c)} />
      {/* footsteps: normal pace while jogging, then faster, gone once legs are a blur */}
      <Audio src={staticFile("sfx/footsteps_run.mp3")} loop volume={(f) => interpolate(f / fps, [0, 0.5, when(8), when(12)], [0, 0.8, 0.8, 0], c)} />
      <Sequence from={Math.round(when(8) * fps)}>
        <Audio src={staticFile("sfx/footsteps_run.mp3")} loop playbackRate={1.7}
          volume={(f) => interpolate(sp(f + Math.round(when(8) * fps)), [8, 12, 30, 45], [0, 0.85, 0.85, 0], c)} />
      </Sequence>
      {/* wind rush builds with speed up to the boom */}
      <Sequence from={Math.round((T_BOOM - 9.5) * fps)}>
        <Audio src={staticFile("sfx/wind_rush.mp3")}
          volume={(f) => { const g = f + Math.round((T_BOOM - 9.5) * fps); return interpolate(Math.log(Math.max(1, sp(g))), [Math.log(12), Math.log(343)], [0.05, 1], c) * interpolate(g / fps, [T_BOOM - 0.05, T_BOOM + 0.4], [1, 0.25], c); }} />
      </Sequence>
      {/* the boom */}
      <Sequence from={Math.round((T_BOOM - 0.05) * fps)}>
        <Audio src={staticFile("sfx/sonic_boom.mp3")} volume={0.85} />
      </Sequence>
      {/* crane-up whoosh */}
      <Sequence from={Math.round((T_CRANE - 0.3) * fps)}>
        <Audio src={staticFile("sfx/whoosh_up.mp3")} volume={0.7} />
      </Sequence>
    </>
  );
};

export const SpeedTest3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const { dist, phase } = integrate(frame, fps);
  const speed = v(t);
  const kmh = speed * 3.6;
  const runnerZ = -dist;
  const boomK = t - T_BOOM;

  // camera: low chase cam, pulls back and widens with speed, then cranes up for the reveal
  const sp = Math.min(1, Math.log(speed / JOG) / Math.log(200));
  const crane = interpolate(t, [T_CRANE, T_CRANE + 3.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => x * x * (3 - 2 * x) });
  const camPos: THREE.Vector3Tuple = [
    0.9 * (1 - crane),
    2.1 - sp * 0.6 + crane * 38,
    runnerZ + 5.2 + sp * 2.2 + crane * 40,
  ];
  const look: THREE.Vector3Tuple = [0, 1.2 - crane * 1.0, runnerZ - 10 - crane * 80];
  const fov = 52 + sp * 30 - crane * 12;
  const sh = boomK > 0 && boomK < 1.2 ? (1 - boomK / 1.2) * 0.35 : 0;
  const jitter: THREE.Vector3Tuple = [Math.sin(frame * 2.7) * sh + Math.sin(frame * 0.9) * sp * 0.04, Math.cos(frame * 3.1) * sh, 0];

  const flash = interpolate(boomK, [0, 0.06, 0.4], [0, 0.35, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s = speedLabel(kmh);
  const d = distanceLabel(dist);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, transform: shake(frame, T_BOOM * fps, 20, 16) }}>
      <SoundMix />
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <color attach="background" args={["#0b2a5e"]} />
        <fog attach="fog" args={["#0d3a74", 50, 320]} />
        <PerspectiveCamera makeDefault fov={fov} near={0.1} far={2000}
          position={[camPos[0] + jitter[0], camPos[1] + jitter[1], camPos[2]]}
          onUpdate={(cam) => cam.lookAt(...look)} />
        <hemisphereLight args={["#5aa3e6", "#0b1730", 0.9]} />
        <directionalLight position={[-30, 60, 20]} intensity={0.9} color="#cfe9ff" />
        <ambientLight intensity={0.25} />
        <group position={[0, 0, runnerZ]}><Stars /></group>
        <City camZ={runnerZ} />
        {/* character key + rim light that travel with the runner */}
        <pointLight position={[1.6, 2.6, runnerZ + 2.5]} intensity={18} distance={10} color="#ffe2c4" />
        <pointLight position={[-1.4, 2.2, runnerZ - 1.5]} intensity={22} distance={8} color="#7fe9ff" />
        <Remy position={[0, 0, runnerZ]} lean={sp * 0.35} glow={boomK > 0 && boomK < 1.5 ? 1 - boomK / 1.5 : 0}
          weights={{ idle: t < 1 ? 1 - t : 0, jog: t < 1 ? t : Math.max(0, 1 - (speed - 5) / 8), run: t < 1 ? 0 : Math.min(1, Math.max(0, (speed - 5) / 8)) }}
          times={{ idle: t, jog: phase * 1.0, run: phase * 1.2 }} />
        <SpeedLines camZ={runnerZ} speed={speed} />
        <VaporCone pos={[0, 0, runnerZ]} k={boomK / 1.1} />
        <Shockwave origin={[0, 0, -(integrate(Math.round(T_BOOM * fps), fps).dist)]} k={boomK} />
        <Shatter originZ={-(integrate(Math.round(T_BOOM * fps), fps).dist)} k={boomK} />
        <ShatterTrail z0={-DIST_TABLE[Math.round(T_BOOM * 30)]} z1={-DIST_TABLE[Math.round((SPEED3D_DURATION_S + 0.5) * 30)]} t={t} passTime={(z) => passTime(-z)} />
        {POST && <PostFX strength={0.7 + (boomK > 0 && boomK < 1 ? (1 - boomK) * 1.2 : 0)} />}
      </ThreeCanvas>

      <StatsPanel opacity={1 - crane * 0.3} stats={[
        { label: "YOUR SPEED", value: s.value, unit: s.unit, sub: s.sub, hot: boomK >= 0 },
        { label: "DISTANCE", value: d.value, unit: d.unit },
      ]} />
      <div style={{ position: "absolute", right: 90, top: 90, display: "flex", flexDirection: "column", gap: 22, alignItems: "flex-end" }}>
        <Tag text="FASTER THAN USAIN BOLT" sub="44.7 km/h peak" at={when(44.7 / 3.6)} until={when(110 / 3.6) - 0.3} />
        <Tag text="FASTER THAN A CHEETAH" sub="~110 km/h" at={when(110 / 3.6)} until={when(300 / 3.6) - 0.3} tone="pink" />
        <Tag text="FASTER THAN A BULLET TRAIN" sub="~300 km/h" at={when(300 / 3.6)} until={T_BOOM - 0.3} />
        <Tag text="MACH 1" sub="1,235 km/h · speed of sound" at={T_BOOM} until={T_CRANE} tone="danger" />
      </div>
      {boomK > 0 && boomK < 3 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.3, textAlign: "center", opacity: interpolate(boomK, [2.2, 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <Title at={T_BOOM} size={200} tilt={-5}>BOOM.</Title>
        </div>
      )}
      <AbsoluteFill style={{ background: "white", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
