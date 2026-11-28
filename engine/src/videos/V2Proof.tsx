// Engine v2 proof: city jumps (real models + foot contact) -> Moon landing (real textures, relief, rocks) -> planet lineup.
// HUD v2 + always-on sound bed + SFX cues. ~32 s.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { Actor, type Pose } from "../three/Actor";
import { Model, topOf } from "../three/Model";
import { Terrain, terrainHeight, makeCraters } from "../three/Terrain";
import { Earth, FrameKick, Planet, SaturnRings, Stars } from "../three/SpaceKit";
import { Ground, SkyDome } from "../three/Props";
import { FlatBuilding, FlatHouse, FlatSkyline } from "../three/FlatBuildings";
import { Tufts } from "../kit/Tufts";
import { MetricHud, coverageGaps, type Metric } from "../kit/Metrics";
import { PostFX } from "../three/PostFX";
import { HudV2, fmtLen, fmtSpeed } from "../kit/HudV2";
import { SoundBed, blipCue, impactCue, takeoffCue, type Cue } from "../kit/SoundBed";
import { energyLabel } from "../lib/units";
import { faceLatLon } from "../three/SpaceKit";
import { CLIP } from "./v001/timeline";

export const V2_DURATION_S = 32;
const CITY_END = 15, MOON_END = 26;
const MASS = 75, G_EARTH = 9.81, G_MOON = 1.62;

const CRATERS = makeCraters(5, 500, 14);
const moonY = (x: number, z: number) => terrainHeight(x, z, 5, 14, CRATERS);
type Jump = { t0: number; t1: number; from: THREE.Vector3Tuple; to: THREE.Vector3Tuple; apex: number; g: number; world: "city" | "moon" };
// platform tops come straight from the model library: topOf(base, model) = the exact roof height Remy's feet land on
const BUS_TOP = topOf(0, "bus"), CAR_TOP = topOf(0, "bmw"), PICK_TOP = topOf(0, "pickup"), BLD_H = 24;
const JUMPS: Jump[] = [
  { t0: 2.2, t1: 3.9, from: [0, CAR_TOP, 0], to: [-5, BUS_TOP, -2], apex: 3.2, g: G_EARTH, world: "city" },
  { t0: 5.4, t1: 7.6, from: [-5, BUS_TOP, -2], to: [5, PICK_TOP, -6], apex: 5.5, g: G_EARTH, world: "city" },
  { t0: 9.3, t1: 12.6, from: [5, PICK_TOP, -6], to: [-4, BLD_H + 0.5, -16], apex: BLD_H + 7, g: G_EARTH, world: "city" },
  { t0: 17.0, t1: 21.2, from: [0, 0, 0], to: [26, moonY(26, -14), -14], apex: 4.5, g: G_MOON, world: "moon" },
];

const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
function state(t: number) {
  let last: Jump | null = null, n = 0;
  for (const j of JUMPS) { if (t >= j.t0 - CLIP.takeoff) { last = j; n++; } }
  const city = t < CITY_END;
  if (!last) return { pos: new THREE.Vector3(0, CAR_TOP, 0), poses: [{ clip: "idle", t }] as Pose[], lock: false, n: 0, air: false, ta: 0, j: JUMPS[0] };
  const j = last, T = j.t1 - j.t0 - CLIP.takeoff * 0 ;
  const from = new THREE.Vector3(...j.from), to = new THREE.Vector3(...j.to);
  if (t < j.t0) return { pos: from, poses: [{ clip: "jumpA", t: t - (j.t0 - CLIP.takeoff) }] as Pose[], lock: false, n, air: false, ta: 0, j };
  if (t < j.t1) {
    const u = (t - j.t0) / T, pos = from.clone().lerp(to, u);
    const lift = Math.max(from.y, to.y) + (j.apex - Math.max(from.y, to.y)); // apex above the higher platform
    const y = from.y + (to.y - from.y) * smooth(u) + 4 * (lift - (from.y + to.y) / 2) * u * (1 - u);
    pos.y = Math.max(Math.min(from.y, to.y), y);
    const clipT = CLIP.takeoff + u * (CLIP.touchdown - CLIP.takeoff);
    return { pos, poses: [{ clip: "jumpA", t: clipT }] as Pose[], lock: true, n, air: true, ta: t - j.t0, j };
  }
  const k = t - j.t1;
  const poses: Pose[] = k < CLIP.settled - CLIP.touchdown ? [{ clip: "jumpA", t: CLIP.touchdown + k }] : [{ clip: "idle", t }];
  void city;
  return { pos: to, poses, lock: false, n, air: false, ta: j.t1 - j.t0, j };
}

export const V2Proof: React.FC = () => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const t = frame / fps;
  const s = state(t);
  const city = t < CITY_END, moon = t >= CITY_END && t < MOON_END, lineup = t >= MOON_END;
  const g = s.j.world === "moon" ? G_MOON : G_EARTH;
  const alt = (tt: number) => { const q = state(tt); return Math.max(0, q.pos.y - (q.j.world === "moon" ? moonY(q.pos.x, q.pos.z) : 0)); };
  const speedAt = (tt: number) => { const a = state(tt - 0.04).pos, b = state(tt + 0.04).pos; return a.distanceTo(b) / 0.08; };
  const sp = speedAt(t);
  const lastLand = JUMPS.filter((j) => j.t1 <= t).pop();
  const impactV = lastLand ? Math.sqrt(2 * lastLand.g * Math.max(0.5, lastLand.apex - lastLand.to[1])) : 0;
  const energy = 0.5 * MASS * impactV * impactV;
  const e = energyLabel(energy);
  const al = fmtLen(alt(t)), sk = fmtSpeed(sp);
  const jumpPeak = s.j.apex;
  const cues: Cue[] = [
    ...JUMPS.map((j) => takeoffCue(j.t0 - 0.1, j.apex)),
    ...JUMPS.map((j) => { const v = Math.sqrt(2 * j.g * Math.max(0.5, j.apex)); return impactCue(j.t1, 0.5 * MASS * v * v * (j.world === "moon" ? 6 : 1)); }),
    ...JUMPS.map((j) => blipCue(j.t0 + 0.3)), ...JUMPS.map((j) => blipCue(j.t1 + 0.2)),
    { src: "sfx/whoosh_up.mp3", at: CITY_END - 0.6, vol: 0.6 }, { src: "sfx/earth_zoom.mp3", at: MOON_END - 0.3, vol: 0.6 },
  ];

  // cameras
  let camPos = new THREE.Vector3(), look = new THREE.Vector3(), fov = 42;
  if (city) { const p = s.pos; camPos.set(p.x + 12, p.y + 3.2 + (s.air ? 4 : 0), p.z + 15); look.set(p.x, p.y + 1.2 + (s.air ? 2 : 0), p.z - 2); if (s.n === 3 && t > 9.3) { camPos.set(p.x + 20, p.y + 6, p.z + 24); look.set(-2, p.y * 0.8, -10); } }
  else if (moon) { const p = s.pos; camPos.set(p.x + 6, p.y + 2.4, p.z + 9); look.set(p.x + 3, p.y + 1.5, p.z - 3); if (s.air) camPos.set(p.x + 12, p.y + 5, p.z + 16); }
  else { camPos.set(0, 0, 60); look.set(0, 0, 0); fov = 40; }

  const earthQ = faceLatLon(22, 78, [0, 0, 1], 0.2);
  const milestones = [{ label: "CAR ROOF", reached: s.n >= 1 }, { label: "BUS ROOF", reached: s.n >= 2 }, { label: "BUILDING", reached: s.n >= 3 }, { label: "MOON", reached: t >= CITY_END }];
  const gT = moon ? "1.62" : "9.81";

  const LINEUP_G = [["MOON", 1.62], ["MARS", 3.71], ["EUROPA", 1.31], ["TITAN", 1.35], ["JUPITER", 24.8], ["SATURN", 10.4], ["EARTH", 9.81]] as const;
  const lg = (tt: number) => LINEUP_G[Math.min(LINEUP_G.length - 1, Math.floor((tt - MOON_END) / 0.8))];
  const metrics: Metric[] = [
    { id: "peak", label: "THIS JUMP", unit: fmtLen(jumpPeak).unit, value: () => (s.n ? fmtLen(jumpPeak).value : "0"), to: MOON_END, sub: () => (s.n === 3 ? "HIGHER THAN A 7-STOREY BUILDING" : s.n === 2 ? "HIGHER THAN A LAMP POST" : moon ? "ON THE MOON: 6X AS FAR FOR THE SAME PUSH" : "HIGHER THAN A CAR") },
    { id: "alt", label: moon ? "ABOVE THE MOON" : "ABOVE THE GROUND", unit: al.unit, value: () => al.value, to: MOON_END, sub: () => `JUMP ${Math.max(1, s.n)}` },
    { id: "speed", label: "SPEED", unit: sk.unit, value: () => sk.value, to: MOON_END },
    { id: "impact", label: "IMPACT ENERGY", unit: lastLand ? e.unit : "", value: () => (lastLand ? e.value : "-"), to: MOON_END, hot: () => !!lastLand && t - lastLand.t1 < 1.2 },
    { id: "air", label: "TIME IN AIR", unit: "s", value: () => (s.air ? s.ta : lastLand ? lastLand.t1 - lastLand.t0 : 0).toFixed(1), to: MOON_END },
    { id: "g", label: "LOCAL GRAVITY", unit: "m/s²", value: () => gT, to: MOON_END },
    { id: "world", label: "WORLD", value: () => (lineup ? lg(t)[0] : moon ? "MOON" : "EARTH"), from: 0 },
    { id: "lg", label: "SURFACE GRAVITY", unit: "m/s²", value: () => lg(t)[1].toFixed(2), from: MOON_END },
    { id: "lj", label: "STANDING JUMP HERE", unit: "m", value: () => (0.5 * 9.81 / lg(t)[1]).toFixed(2), from: MOON_END },
    { id: "el", label: "TIME ELAPSED", unit: "s", value: () => t.toFixed(1), filler: true },
  ];
  if (frame === 0) { const gaps = coverageGaps(metrics, V2_DURATION_S); if (gaps.length) console.warn("HUD: fewer than 3 metrics at", gaps); }
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1920} height={1080} gl={{ antialias: true }} shadows>
        <FrameKick /><PerspectiveCamera makeDefault position={camPos.toArray()} fov={fov} near={0.1} far={1e7} onUpdate={(c) => c.lookAt(look)} />
        {city && (<>
          <SkyDome top="#3f8fe0" horizon="#d9efff" />
          <fog attach="fog" args={["#cfe6f6", 60, 260]} />
          <hemisphereLight args={["#bfe0ff", "#4a8a3a", 1.25]} />
          <directionalLight position={[-40, 38, 30]} intensity={2.2} color="#fff1d0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-45} shadow-camera-right={45} shadow-camera-top={45} shadow-camera-bottom={-45} shadow-camera-near={1} shadow-camera-far={220} shadow-bias={-0.0004} />
          <mesh position={[-300, 260, -400]}><sphereGeometry args={[18, 24, 16]} /><meshBasicMaterial color="#fffbe8" /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[800, 800]} /><meshStandardMaterial color="#3f9a3a" roughness={1} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -2]}><planeGeometry args={[800, 10]} /><meshStandardMaterial color="#5b6470" roughness={1} /></mesh>
          <Tufts />
          <Model look="flat" name="bmw" position={[0, 0, 0]} yaw={Math.PI / 2} />
          <Model look="flat" name="bus" position={[-5, 0, -2]} yaw={0.1} height={BUS_TOP} />
          <Model look="flat" name="pickup" position={[5, 0, -6]} yaw={-0.4} />
          <FlatBuilding position={[-4, 0, -16]} w={10} d={10} h={BLD_H} seed="roof" wall={2} />
          <Model look="flat" name="saratoga" position={[8, 0, 3]} yaw={1.2} /><Model look="flat" name="sports" position={[-11, 0, 2]} yaw={-0.3} />
          <FlatSkyline z={-46} x0={-90} x1={90} seed="sky1" hMin={25} hMax={80} />
          <FlatSkyline z={-90} x0={-140} x1={140} seed="sky2" hMin={30} hMax={110} />
          <FlatHouse position={[-24, 0, -10]} seed="ha" yaw={0.2} /><FlatHouse position={[22, 0, -14]} seed="hb" yaw={-0.3} /><FlatHouse position={[-34, 0, -9]} seed="hc" />
          <Model look="flat" name="pine2" position={[12, 0, -3]} tint="#3f8f3a" /><Model look="flat" name="leaf" position={[-9, 0, -9]} tint="#3f8f3a" /><Model look="flat" name="coconut" position={[-14, 0, -6]} /><Model look="flat" name="leaf" position={[14, 0, -14]} tint="#3f8f3a" /><Model look="flat" name="pine" position={[-18, 0, -12]} tint="#3f8f3a" />
          <Model look="flat" name="lamp" position={[3, 0, 6]} /><Model look="flat" name="lamp2" position={[-8, 0, 6]} /><Model look="flat" name="bench" position={[-2, 0, 7]} yaw={0.3} /><Model look="flat" name="hydrant" position={[6, 0, 5]} /><Model look="flat" name="busStop" position={[-14, 0, -1]} yaw={Math.PI / 2} />
        </>)}
        {moon && (<>
          <color attach="background" args={["#000"]} />
          <Stars count={2500} radius={4e6} size={2} seed="v2moon" />
          <ambientLight intensity={0.25} /><directionalLight position={[-40, 25, 30]} intensity={2.0} color="#fff4e0" />
          <Terrain kind="moon" size={500} seed={5} pad={14} rocks={36} />
          <Earth position={[-380, 230, -700]} radius={90} quat={earthQ} clouds atmo />
        </>)}
        {lineup && (<>
          <color attach="background" args={["#02030a"]} />
          <Stars count={2500} radius={4e6} size={2} seed="v2line" />
          <ambientLight intensity={0.55} /><directionalLight position={[-60, 30, 60]} intensity={3} />
          <Planet kind="moon" position={[-34, 14, 0]} radius={3.6} spin={t * 0.1} /><Planet kind="mars" position={[-24, 12, 0]} radius={4.4} spin={t * 0.1} atmosphere="#d98a5a" />
          <Planet kind="europa" position={[-24, -8, 0]} radius={3.8} spin={t * 0.1} /><Planet kind="titan" position={[-34, -8, 0]} radius={4.6} spin={t * 0.1} atmosphere="#e0a23a" />
          <Planet kind="jupiter" position={[-8, 3, 0]} radius={13} spin={t * 0.05} />
          <Planet kind="saturn" position={[20, 4, -4]} radius={9} spin={t * 0.05} tilt={0.35} /><SaturnRings position={[20, 4, -4]} radius={9} tilt={0.35} />
          <Earth position={[30, -15, 4]} radius={6} quat={earthQ} clouds atmo />
        </>)}
        {!lineup && <Actor poses={s.poses} position={[s.pos.x, s.pos.y + (moon && !s.air ? moonY(s.pos.x, s.pos.z) : 0), s.pos.z]} rotation={[0, city ? -2.4 : 2.7, 0]} lockHipY={s.lock} look="flat" />}
        <PostFX strength={0.5} />
      </ThreeCanvas>
      <MetricHud metrics={metrics} t={t} />
      {lineup && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", fontFamily: "Orbitron, sans-serif", color: "#BFF6FF", fontSize: 40, letterSpacing: 8, opacity: smooth((t - MOON_END) / 1) }}>
          REAL NASA IMAGERY · MOON · MARS · EUROPA · TITAN · JUPITER · SATURN · EARTH
        </div>
      )}
      <SoundBed
        music={[{ src: "music/v001_earth.mp3", from: 0, to: CITY_END + 2, vol: 1 }, { src: "music/v001_space.mp3", from: CITY_END, to: V2_DURATION_S, vol: 1 }]}
        altitude={(tt) => (tt < CITY_END ? alt(tt) : 150000)} speed={speedAt}
        space={moon ? "moon" : "space"} cues={cues} musicVol={0.3}
      />
      <Sequence from={0}><Audio src={staticFile("sfx/night_city.mp3")} volume={(f) => (f / fps < CITY_END ? 0.2 : 0)} loop /></Sequence>
    </AbsoluteFill>
  );
};
