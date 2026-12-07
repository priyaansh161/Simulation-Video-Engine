// AWKWARD SCALE 05 · ACT 1 (video 0:20 -> 1:55): the Mumbai tapri, the first 11 halvings, the counter fall, the ant, walking on chai.
// One continuous POV take. Fred stays 1.75 render units tall; the WORLD is scaled by 2^(t/6) around his feet,
// so the shrink is exact and continuous (no cuts, no fog swaps).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AimedCamera } from "../../three/AimedCamera";
import { BlockyFred } from "../../three/BlockyFred";
import { MetricHud, type Metric } from "../../kit/Metrics";
import { Tag, Title } from "../../kit/Text";
import { C } from "../../theme";
import { PostFX } from "../../three/PostFX";
import { TapriWorld, Ripples } from "./Tapri";
import { FOG, SkyAndClouds } from "./TapriDetail";
import { MicroLayer } from "./Micro";
import { DeepLayer, deepEnv } from "./Deep";
import {
  FALL, fallAt, fmtClock, fmtLen, fmtMass, fred2, fredAt, halvings, kickJolt, LIFTOFF, massAt, scaleAt, SFX, shrinkT, sizeAt, speaking, STEP_OFF,
  T_INSIDE, tauOf, VO, voSrc, type V3,
} from "./data";

export const ACT1_START = 20, ACT1_END = 115;
export const ACT1_DURATION = ACT1_END - ACT1_START;
const EYE = 1.55, FRED_SCALE = 0.95;

const metrics: Metric[] = [
  { id: "h", label: "FRED'S HEIGHT", value: (t) => `${fmtLen(sizeAt(t)).v} ${fmtLen(sizeAt(t)).u}` },
  { id: "clock", label: "SHRINK CLOCK", value: (t) => fmtClock(shrinkT(t)), sub: (t) => (t < 45 ? "STARTS WITH THE CHAI" : "HALVES EVERY 6 s") },
  { id: "n", label: "HALVINGS", value: (t) => halvings(t).toFixed(1), unit: "/ 116.4" },
  { id: "m", label: "WEIGHT", value: (t) => `${fmtMass(massAt(t)).v} ${fmtMass(massAt(t)).u}` },
  { id: "str", label: "STRENGTH FOR HIS WEIGHT", value: (t) => `×${Math.max(1, 1.75 / sizeAt(t)).toFixed(0)}`, from: 46 },
  { id: "fall", label: "FALL SPEED", value: (t) => fallAt(t).v.toFixed(2), unit: "m/s", from: STEP_OFF - 0.3, to: 90, hot: (t) => t > STEP_OFF && t < FALL.land },
];

export const Act1Hud: React.FC<{ vt: number; ct: number; base?: number; noTags?: boolean }> = ({ vt, ct, base = ACT1_START, noTags }) => {
  const at = (v: number) => v - base;
  // the unit sits in the sub line so the big number never jumps width
  const tags: { at: number; until: number; text: string; sub?: string; tone?: "cyan" | "pink" | "danger" }[] = [
    { at: 31.45, until: 43, text: "EVERY 6 s: HEIGHT ÷ 2" },
    { at: 35.1, until: 43, text: "FRED CAN'T BE HURT" },
    { at: 39.05, until: 43, text: "EVERYTHING ELSE: REAL PHYSICS", tone: "pink" },
    { at: 39.3, until: 42.5, text: "SPILL RUNS TO THE FLOOR", sub: "a 6 cm puddle" },
    { at: 51.0, until: 55.6, text: "SMALL CHILD", sub: "87.5 cm" },
    { at: 57.0, until: 59.6, text: "COUNTER = A WALL", sub: "44 cm tall Fred" },
    { at: 70.4, until: 79.5, text: "CUTTING CHAI GLASS", sub: "9 cm · 10 g" },
    { at: FALL.land, until: 92, text: `LANDS AT ${FALL.landV.toFixed(1)} m/s`, sub: "≈ hopping off a chair" },
    { at: 95.6, until: 103, text: "RED ANT", sub: "5 mm" },
    { at: 100.98, until: 103, text: "×350 STRENGTH FOR HIS WEIGHT", tone: "pink" },
    { at: 104.0, until: 113, text: "SURFACE TENSION > WEIGHT", sub: "below 2.56 mm" },
  ];
  const live = noTags ? [] : tags.filter((g) => vt >= g.at && vt < g.until + 0.4);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <MetricHud metrics={metrics} t={vt} min={4} />
      <div style={{ position: "absolute", left: 56, top: 580, display: "flex", flexDirection: "column", gap: 14 }}>
        {live.map((g) => <Tag key={g.text} text={g.text} sub={g.sub} at={at(g.at)} until={at(g.until)} tone={g.tone} />)}
      </div>
      {!noTags && vt > 20.8 && vt < 27 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: Math.min(1, (27 - vt) / 0.6) }}>
          <Title at={at(20.8)} size={64}>What if you shrank by half</Title>
          <Title at={at(21.3)} size={64} color={C.cyanCore}>every 6 seconds?</Title>
        </div>
      )}
      {/* soft lens vignette */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 62%, rgba(5,15,35,0.32) 100%)" }} />
      {ct < 0 && null}
    </AbsoluteFill>
  );
};

const SUN_DIR = new THREE.Vector3(-0.45, 1, 0.55).normalize();

export type Act1Props = { lookYaw?: number; lookPitch?: number; noFX?: boolean; noSky?: boolean };

const CHAI_IN = new THREE.Color("#a26d3b"), AIR = new THREE.Color(FOG);

export const Scene: React.FC<{ vt: number; dbg: Act1Props }> = ({ vt, dbg }) => {
  const tau = tauOf(vt), S = scaleAt(vt);
  const f2 = vt >= 115 ? fred2(vt) : null;
  const f0 = f2 ?? fredAt(vt), p = f0.p, inside = f2?.inside ?? 0;
  // Brownian kicks: a short lurch + small rotation per kick (the raw rotational walk is ~2 rad/s at 1 µm: unwatchable, Gita 3d)
  const br = tau > T_INSIDE ? kickJolt(vt) : [0, 0, 0];
  const f = dbg.lookPitch !== undefined ? { ...f0, pitch: dbg.lookPitch } : { ...f0, pitch: f0.pitch + br[1] * 0.035 };
  const lookYaw = dbg.lookYaw !== undefined ? dbg.lookYaw : f.yaw + f.headYaw + br[0] * 0.035;
  const bob = f.walk ? Math.abs(Math.sin(vt * 7.5)) * 0.03 : 0;
  // camera sits just above the torso so a look-down shows Fred's own chest, arms and legs
  // when Fred looks down, the eye moves forward past his chest (like a head bending over) so chest, legs and boots show
  // (38.6-40.9: he stays upright, looking down past the counter front at the run-off making the puddle on the floor)
  const lean = vt > 38.6 && vt < 40.9 ? 0.15 : 0.15 + 0.28 * Math.min(1, Math.max(0, (-f.pitch - 0.5) / 0.8));
  const fwdBody: V3 = [-Math.sin(f.yaw) * lean, -0.12 * (lean - 0.15) / 0.28, -Math.cos(f.yaw) * lean];
  const eye: V3 = [fwdBody[0] + br[0] * 0.13, EYE + bob + fwdBody[1] + br[1] * 0.13, fwdBody[2] + br[2] * 0.13];
  const dir: V3 = [-Math.sin(lookYaw) * Math.cos(f.pitch), Math.sin(f.pitch), -Math.cos(lookYaw) * Math.cos(f.pitch)];
  const look: V3 = [eye[0] + dir[0], eye[1] + dir[1], eye[2] + dir[2]];
  const falling = vt > STEP_OFF && vt < FALL.land;
  const sun: V3 = [SUN_DIR.x * 30, SUN_DIR.y * 30, SUN_DIR.z * 30];
  const glog = (a: number, b: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * inside);
  const deep = vt > 181 ? deepEnv(vt) : null;
  const fogNear = deep ? deep.fogNear : glog(30 * S, 1.2), fogFar = deep ? deep.fogFar : glog(280 * S, 34);
  const fogCol = deep ? deep.bg : `#${AIR.clone().lerp(CHAI_IN, inside).getHexString()}`;
  return (
    <>
      <AimedCamera makeDefault position={eye} look={look} roll={(falling ? Math.sin(vt * 9) * 0.04 : 0) + br[2] * 0.035} fov={72} near={0.03} far={2e6} />
      <color attach="background" args={[fogCol]} />
      <fog attach="fog" args={[fogCol, fogNear, fogFar]} />
      {!dbg.noSky && inside < 0.98 && <SkyAndClouds vt={tau} at={eye} />}
      {!dbg.noFX && <PostFX ao={0} jitter={0} strength={0.32} radius={0.5} threshold={0.88} sanitize />}
      <hemisphereLight args={["#dff1ff", "#b89a74", 1.05]} />
      <ambientLight intensity={0.22} />
      <directionalLight position={sun} intensity={2.3} color="#fff0d2" castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9}
        shadow-camera-near={1} shadow-camera-far={80} shadow-bias={-0.0004} shadow-normalBias={0.02} />
      {/* the world, scaled around Fred's feet */}
      {inside < 0.999 && <group scale={S} position={[-p[0] * S, -p[1] * S, -p[2] * S]}>
        <TapriWorld vt={tau} />
        {tau < LIFTOFF && <Ripples vt={tau} at={p} scale={1} />}
      </group>}
      {vt >= 114 && vt < 232 && <MicroLayer vt={vt} tau={tau} p={p} S={S} inside={inside} />}
      {vt > 181 && <DeepLayer vt={vt} />}
      {/* Fred himself: always 1.75 render units */}
      <BlockyFred t={vt} pose={f.pose} scale={FRED_SCALE} rotation={[0, f.yaw, 0]} walkPhase={f.walk ? vt * 7.5 : undefined} />
      {f.hold === "sugar" && (
        <mesh position={[-Math.sin(f.yaw) * 0.6 + Math.cos(f.yaw) * 0.12, 1.95, -Math.cos(f.yaw) * 0.6 - Math.sin(f.yaw) * 0.12]} rotation={[0.4, 0.3 + Math.sin(vt) * 0.2, 0.2]}>
          <boxGeometry args={[0.0003 * S, 0.0003 * S, 0.0003 * S]} />
          <meshStandardMaterial color="#f8f6f0" flatShading roughness={0.6} />
        </mesh>
      )}
    </>
  );
};

export const AudioTrack: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const { fps } = useVideoConfig();
  const inAct = (a: number, d: number) => a + d > start && a < end;
  return (
    <>
      {VO.filter((v) => v.at >= start && v.at < end).map((v) => (
        <Sequence key={v.id} from={Math.round((v.at - start) * fps)}><Audio src={staticFile(voSrc(v.id))} volume={1} /></Sequence>
      ))}
      {SFX.filter((s) => inAct(s.at, s.dur)).map((s, i) => {
        const from = Math.round((s.at - start) * fps), skip = Math.max(0, -from);
        return (
          <Sequence key={i} from={Math.max(0, from)} durationInFrames={Math.max(1, Math.round(s.dur * fps) - skip)}>
            <Audio src={staticFile(s.src)} loop={s.loop} startFrom={s.loop ? 0 : skip}
              volume={(lf) => { const vt = start + (Math.max(0, from) + lf) / fps, age = (lf + skip) / fps;
                const env = Math.min(1, age / 0.15) * Math.min(1, Math.max(0, (s.dur - age) / 0.4));
                return s.vol * env * (speaking(vt) ? 0.5 : 1); }} />
          </Sequence>
        );
      })}
    </>
  );
};

export const V005Act1: React.FC<Act1Props> = (dbg) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ct = frame / fps, vt = ACT1_START + ct;
  return (
    <AbsoluteFill style={{ background: FOG }}>
      <ThreeCanvas linear={false} shadows gl={{ logarithmicDepthBuffer: true, antialias: true }} width={1920} height={1080}>
        <Scene vt={vt} dbg={dbg ?? {}} />
      </ThreeCanvas>
      {/* warm afternoon grade: soft amber lift in the highlights, cool shadows (CSS, under the HUD) */}
      <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(180deg, rgba(255,214,160,0.10) 0%, rgba(255,190,120,0.04) 55%, rgba(40,70,120,0.06) 100%)", mixBlendMode: "soft-light" }} />
      <Act1Hud vt={vt} ct={ct} />
      <AudioTrack start={ACT1_START} end={ACT1_END} />
    </AbsoluteFill>
  );
};
