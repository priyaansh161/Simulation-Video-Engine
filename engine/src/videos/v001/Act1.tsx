// Video 001 · Act 1 (engine v2 re-cut): the rules + the CLIMB in the flat low-poly look. Jumps 1–12 hop from real objects up to the Burj Khalifa spire.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { ACT1, CLIP, EXPLAINER, PLATFORMS, RULE_TIMES, beatAt, heightOf, takeoffSpeed, G, type JumpBeat } from "./timeline";
import { speaking } from "./seq";
import { Actor, type Pose } from "../../three/Actor";
import { Model } from "../../three/Model";
import { FlatBuilding, FlatHouse, FlatSkyline } from "../../three/FlatBuildings";
import { Pigeon, SkyDome } from "../../three/Props";
import { FrameKick } from "../../three/SpaceKit";
import { PostFX } from "../../three/PostFX";
import { Tufts } from "../../kit/Tufts";
import { SunRig } from "../../kit/SunRig";
import { MetricHud, coverageGaps, type Metric } from "../../kit/Metrics";
import { fmtLen, fmtSpeed } from "../../kit/HudV2";
import { SoundBed, blipCue, impactCue, takeoffCue, type Cue } from "../../kit/SoundBed";
import { energyLabel } from "../../lib/units";
import { Tag } from "../../kit/Text";
import { C, FONT, glow } from "../../theme";

const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const V = (p: number[]) => new THREE.Vector3(p[0], p[1], p[2]);

/** Remy's world position, facing, pose and phase at time t. */
function remy(t: number) {
  const b = beatAt(t);
  if (b.kind === "intro") return { pos: V(PLATFORMS[0].pos), yaw: yawTo(1), poses: [{ clip: "idle", t } as Pose], lock: false, beat: null as JumpBeat | null, phase: "ground" as const, ta: 0 };
  const from = V(PLATFORMS[b.n - 1].pos), to = V(PLATFORMS[b.n].pos), yaw = yawTo(b.n);
  if (t < b.takeoff) {
    const crouchStart = b.takeoff - CLIP.takeoff;
    const poses: Pose[] = t < crouchStart ? [{ clip: "idle", t }] : [{ clip: "jumpA", t: t - crouchStart }];
    return { pos: from, yaw, poses, lock: false, beat: b, phase: "ground" as const, ta: 0 };
  }
  if (t < b.land) {
    const ta = (t - b.takeoff) * b.speed, T = b.airReal, u = ta / T;
    const y = from.y + takeoffSpeed(b.n) * ta - 0.5 * G * ta * ta;
    const pos = from.clone().lerp(to, u); pos.y = Math.max(Math.min(from.y, to.y), y);
    // legs: push-off → tuck at apex → extend for landing (measured clip times)
    let clipT: number;
    if (T < 0.8) clipT = CLIP.takeoff + u * (CLIP.touchdown - CLIP.takeoff);
    else if (ta < CLIP.apex - CLIP.takeoff) clipT = CLIP.takeoff + ta;
    else if (T - ta < CLIP.touchdown - CLIP.apex) clipT = CLIP.touchdown - (T - ta);
    else clipT = CLIP.apex;
    return { pos, yaw, poses: [{ clip: "jumpA", t: clipT } as Pose], lock: true, beat: b, phase: "air" as const, ta };
  }
  const k = t - b.land;
  const poses: Pose[] = k < CLIP.settled - CLIP.touchdown ? [{ clip: "jumpA", t: CLIP.touchdown + k }] : [{ clip: "idle", t }];
  return { pos: to, yaw: b.n < 12 ? yawTo(b.n + 1) : yaw, poses, lock: false, beat: b, phase: "ground" as const, ta: b.airReal };
}
function yawTo(n: number) { const a = PLATFORMS[n - 1].pos, b = PLATFORMS[Math.min(n, PLATFORMS.length - 1)].pos; return Math.atan2(b[0] - a[0], b[2] - a[2]); }

/** Camera: close on Remy when standing; during a jump, frames launch, apex and landing together. */
function camera(t: number, r: ReturnType<typeof remy>) {
  const b = r.beat;
  const groundCam = (p: THREE.Vector3, d = 7) => ({ pos: p.clone().add(new THREE.Vector3(d * 0.55, 1.7, d * 0.85)), look: p.clone().add(new THREE.Vector3(0, 1.0, -1)) });
  if (!b) { const a = 0.35 + t * 0.012; const p = V(PLATFORMS[0].pos); return { pos: p.clone().add(new THREE.Vector3(Math.sin(a) * 7.5, 2, Math.cos(a) * 7.5)), look: p.clone().add(new THREE.Vector3(0, 1, -1)), fov: 40, dist: 7.5 }; }
  const from = V(PLATFORMS[b.n - 1].pos), to = V(PLATFORMS[b.n].pos), h = heightOf(b.n);
  const apexY = from.y + h, low = Math.min(from.y, to.y);
  const center = from.clone().add(to).multiplyScalar(0.5); center.y = (low + apexY) / 2;
  const span = Math.max(apexY - low, from.distanceTo(new THREE.Vector3(to.x, from.y, to.z)), 5);
  const dir = new THREE.Vector3(0.62, 0.18, 1).normalize();
  const air = { pos: center.clone().add(dir.multiplyScalar(span * 1.55 + 8)), look: center };
  // blend: ground (from) → air → ground (to)
  const kIn = smooth((t - (b.takeoff - 0.25)) / 0.7), kOut = smooth((t - (b.land - 0.35)) / 0.9);
  const g0 = groundCam(from), g1 = groundCam(to);
  const ground = { pos: g0.pos.clone().lerp(g1.pos, kOut), look: g0.look.clone().lerp(g1.look, kOut) };
  const w = kIn * (1 - kOut);
  const pos = ground.pos.clone().lerp(air.pos, w), look = ground.look.clone().lerp(air.look, w);
  // keep Remy in frame: bias the look-at toward him during the air phase
  if (r.phase === "air") look.lerp(r.pos.clone().add(new THREE.Vector3(0, 1, 0)), 0.15);
  return { pos, look, fov: 44 - w * 4, dist: pos.distanceTo(r.pos) };
}

const YouMarker: React.FC<{ p: THREE.Vector3; scale: number }> = ({ p, scale }) => (
  <group position={[p.x, p.y + 1.0, p.z]}>
    <mesh><sphereGeometry args={[0.55 * scale, 16, 12]} /><meshBasicMaterial color="#bff6ff" transparent opacity={0.85} toneMapped={false} /></mesh>
    <mesh><ringGeometry args={[1.0 * scale, 1.25 * scale, 32]} /><meshBasicMaterial color="#f7c6ec" side={2} toneMapped={false} /></mesh>
  </group>
);

/** Landing puff on the platform; k = seconds since touchdown, size grows with the fall. */
const Puff: React.FC<{ p: THREE.Vector3; k: number; size: number }> = ({ p, k, size }) => {
  if (k < 0 || k > 1.2) return null;
  const u = k / 1.2;
  return (
    <mesh position={[p.x, p.y + 0.15, p.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.3 + u * size, 0.9 + u * size * 1.3, 40]} />
      <meshBasicMaterial color="#e8e1d4" transparent opacity={(1 - u) * 0.5} side={2} depthWrite={false} />
    </mesh>
  );
};
const P = (key: string) => PLATFORMS.find((p) => p.key === key)!.pos;
const JUMPS = ACT1.beats.filter((b): b is JumpBeat => b.kind === "jump");
const B12 = JUMPS.find((b) => b.n === 12)!;
const MASS = 75;
/** Real landing speed on platform n (m/s): take-off speed minus what the climb to the platform costs. */
const landSpeed = (n: number) => Math.sqrt(Math.max(0, takeoffSpeed(n) ** 2 - 2 * G * (PLATFORMS[n].pos[1] - PLATFORMS[n - 1].pos[1])));
const landJ = (n: number) => 0.5 * MASS * landSpeed(n) ** 2;
const COMPARE = ["AS HIGH AS YOUR KNEE", "AS HIGH AS A DOOR HANDLE", "TALLER THAN A DOORWAY", "AS TALL AS A CITY BUS", "AS TALL AS A 2-STOREY HOUSE", "AS TALL AS A 5-STOREY BLOCK", "AS TALL AS A 10-FLOOR OFFICE", "AS TALL AS A 20-STOREY TOWER", "TALLER THAN THE QUTUB MINAR", "OVER ¾ OF THE EIFFEL TOWER", "HIGHER THAN THE EIFFEL TOWER", "HIGHER THAN THE BURJ KHALIFA"];
const NEXT_NAME: Record<string, string> = { stool: "STOOL", planter: "PLANTER", car: "PARKED CAR", bus: "CITY BUS", house: "HOUSE ROOF", apartment: "APARTMENT BLOCK", office: "OFFICE TOWER", tower: "TOWER", qutub: "QUTUB MINAR", skyscraper: "SKYSCRAPER", eiffel: "EIFFEL TOWER", burj: "BURJ KHALIFA" };
const lastLanded = (t: number) => JUMPS.filter((j) => j.land <= t).pop();
const jn = (t: number) => { const b = beatAt(t); return b.kind === "jump" ? b.n : 0; };
const lenStr = (m: number) => { const l = fmtLen(m); return `${l.value} ${l.unit}`; };

function speedNow(t: number) {
  const r = remy(t), b = r.beat; if (!b || r.phase !== "air") return 0;
  const from = V(PLATFORMS[b.n - 1].pos), to = V(PLATFORMS[b.n].pos);
  const vx = Math.hypot(to.x - from.x, to.z - from.z) / b.airReal, vy = takeoffSpeed(b.n) - G * r.ta;
  return Math.hypot(vx, vy);
}
const METRICS: Metric[] = [
  { id: "peak", label: "THIS JUMP", value: (t) => lenStr(heightOf(Math.max(1, jn(t)))), sub: (t) => (jn(t) ? COMPARE[jn(t) - 1] : "EVERY JUMP IS TWICE AS HIGH") },
  { id: "alt", label: "ABOVE THE STREET", value: (t) => lenStr(remy(t).pos.y), sub: (t) => (jn(t) ? `JUMP ${jn(t)} OF 12` : undefined) },
  { id: "speed", label: "SPEED", unit: "km/h", value: (t) => fmtSpeed(speedNow(t)).value },
  { id: "impact", label: "LAST LANDING", value: (t) => { const l = lastLanded(t); if (!l) return "-"; const e = energyLabel(landJ(l.n)); return `${e.value} ${e.unit}`; }, hot: (t) => { const l = lastLanded(t); return !!l && t - l.land < 1.2; } },
  { id: "air", label: "TIME IN AIR", unit: "s", value: (t) => { const r = remy(t); const l = lastLanded(t); return (r.phase === "air" ? r.ta : l ? l.airReal : 0).toFixed(1); } },
  { id: "g", label: "LOCAL GRAVITY", unit: "m/s²", value: () => G.toFixed(2) },
  { id: "next", label: "NEXT PLATFORM", value: (t) => lenStr(PLATFORMS[Math.max(1, jn(t))].pos[1]), sub: (t) => NEXT_NAME[PLATFORMS[Math.max(1, jn(t))].key] },
];

const voiceActive = speaking(ACT1.lines);
const CUES: Cue[] = [
  ...JUMPS.map((b) => takeoffCue(b.takeoff - 0.05, heightOf(b.n))),
  ...JUMPS.map((b) => impactCue(b.land - 0.03, landJ(b.n))),
  ...JUMPS.flatMap((b) => [blipCue(b.takeoff + 0.2), blipCue(b.land + 0.15)]),
  { src: "sfx/v001_pigeon.mp3", at: JUMPS[0].land + 0.8, vol: 0.45 },
];

const Stool: React.FC<{ p: number[] }> = ({ p }) => (
  <group position={[p[0], 0, p[2]]}><mesh position={[0, 0.225, 0]} castShadow receiveShadow><cylinderGeometry args={[0.3, 0.26, 0.45, 8]} /><meshStandardMaterial color="#c98a5e" flatShading /></mesh></group>
);
const Planter: React.FC<{ p: number[] }> = ({ p }) => (
  <group position={[p[0], 0, p[2]]}>
    <mesh position={[0, 0.425, 0]} castShadow receiveShadow><boxGeometry args={[1.5, 0.85, 1.5]} /><meshStandardMaterial color="#b86b5a" flatShading /></mesh>
    <mesh position={[0, 0.875, 0]} castShadow receiveShadow><boxGeometry args={[1.4, 0.05, 1.4]} /><meshStandardMaterial color="#6b4a35" flatShading /></mesh>
    <mesh position={[0.5, 1.15, 0.4]} castShadow><coneGeometry args={[0.28, 0.55, 5]} /><meshStandardMaterial color="#3f9a3a" flatShading /></mesh>
  </group>
);
const TREES = ["pine2", "leaf", "coconut", "birch", "pine", "birch2"] as const;
const treeSpots: [number, number][] = [[12, 4], [-9, 2], [14, -12], [-12, -20], [15, -34], [-14, -44], [16, -60], [-17, -70], [13, -95], [-18, -105], [-12, -150], [20, -170], [24, -230], [-30, -260], [-10, -330], [30, -380]];

export const Act1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const r = remy(t);
  const b = r.beat;
  const cam = camera(t, r);
  const sk = t > B12.land && t < B12.land + 1.2 ? (1 - (t - B12.land) / 1.2) * 0.25 : 0;
  cam.pos.add(new THREE.Vector3(Math.sin(frame * 2.9) * sk, Math.cos(frame * 3.7) * sk, 0));
  const markerScale = cam.dist > 35 ? Math.min(1, (cam.dist - 35) / 30) * (cam.dist / 45) : 0;
  if (frame === 0) { const gaps = coverageGaps(METRICS, ACT1.duration); if (gaps.length) console.warn("HUD: fewer than 3 metrics at", gaps); }

  return (
    <AbsoluteFill style={{ backgroundColor: "#cfe8f7" }}>
      {ACT1.lines.map((l) => (
        <Sequence key={l.id} from={Math.round(l.start * fps)}><Audio src={staticFile(`voice/v001/${l.id}.mp3`)} /></Sequence>
      ))}
      <Audio src={staticFile("sfx/v001_city_day.mp3")} loop volume={(fr) => interpolate(remy(fr / fps).pos.y, [0, 60, 400], [0.22, 0.08, 0.02], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />

      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} shadows>
        <FrameKick />
        <fog attach="fog" args={["#cfe6f6", 1500, 20000]} />
        <PerspectiveCamera makeDefault fov={cam.fov} near={0.1} far={70000} position={cam.pos.toArray()} onUpdate={(c) => c.lookAt(cam.look)} />
        <SkyDome top="#3f8fe0" horizon="#d9efff" />
        <hemisphereLight args={["#bfe0ff", "#4a8a3a", 1.25]} />
        <SunRig target={[r.pos.x, Math.min(r.pos.y, 40) * 0.5, r.pos.z]} extent={Math.min(150, 50 + r.pos.y * 0.25)} />
        <mesh position={[-3000, 2600, -4000]}><sphereGeometry args={[180, 24, 16]} /><meshBasicMaterial color="#fffbe8" /></mesh>
        {/* ground, road, sidewalks */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30000, 30000]} /><meshStandardMaterial color="#3f9a3a" roughness={1} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3, 0.03, -380]} receiveShadow><planeGeometry args={[12, 1500]} /><meshStandardMaterial color="#5b6470" roughness={1} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4.4, 0.04, -380]} receiveShadow><planeGeometry args={[1.6, 1500]} /><meshStandardMaterial color="#b9b4a8" roughness={1} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10.4, 0.04, -380]} receiveShadow><planeGeometry args={[1.6, 1500]} /><meshStandardMaterial color="#b9b4a8" roughness={1} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3, 0.05, -380]}><planeGeometry args={[0.25, 1500]} /><meshStandardMaterial color="#f4e9a8" roughness={1} /></mesh>
        <Tufts count={900} area={80} avoid={9} />
        {/* skyline rows along the corridor (rotated so rows run along z) */}
        {[-1, 1].map((sd) => (
          <group key={sd} rotation={[0, Math.PI / 2, 0]}>
            <FlatSkyline z={sd * 70} x0={-60} x1={820} seed={`sk${sd}`} hMin={14} hMax={42} gap={5} />
            <FlatSkyline z={sd * 150} x0={-60} x1={820} seed={`sq${sd}`} hMin={30} hMax={120} gap={6} />
          </group>
        ))}
        <FlatHouse position={[-26, 0, 6]} seed="ha" yaw={0.3} /><FlatHouse position={[24, 0, 2]} seed="hb" yaw={-0.3} /><FlatHouse position={[-30, 0, -18]} seed="hc" yaw={0.1} /><FlatHouse position={[26, 0, -26]} seed="hd" yaw={-0.2} />
        {treeSpots.map(([x, z], i) => <Model key={i} look="flat" name={TREES[i % TREES.length]} position={[x, 0, z]} yaw={i} tint="#3f8f3a" />)}
        <Model look="flat" name="lamp" position={[-3.5, 0, 6]} /><Model look="flat" name="lamp2" position={[9, 0, -2]} yaw={Math.PI} /><Model look="flat" name="bench" position={[-6, 0, 3]} yaw={Math.PI / 2} /><Model look="flat" name="hydrant" position={[-3.8, 0, -3]} />
        <Model look="flat" name="busStop" position={[-8, 0, -12]} yaw={Math.PI / 2} /><Model look="flat" name="trashcan" position={[-4, 0, 1]} />
        <Model look="flat" name="saratoga" position={[0, 0, -26]} yaw={Math.PI / 2} /><Model look="flat" name="sports" position={[5.5, 0, -32]} yaw={-Math.PI / 2} /><Model look="flat" name="pickup" position={[1, 0, -44]} yaw={Math.PI / 2} />
        {/* platforms = real objects; tops come from the model height so feet land exactly on them */}
        <Pigeon position={[1.4, 0, 1.0]} headTilt={Math.sin(t * 1.7) * 0.25} rotY={-2.2} />
        <Stool p={P("stool")} />
        <Planter p={P("planter")} />
        <Model look="flat" name="bmw" position={[P("car")[0], 0, P("car")[2]]} yaw={Math.PI / 2} />
        <Model look="flat" name="bus" position={[P("bus")[0], 0, P("bus")[2]]} yaw={Math.PI / 2} />
        <FlatBuilding position={[P("house")[0], 0, P("house")[2]]} w={9} d={8} h={P("house")[1] - 0.5} seed="house" wall={0} />
        <FlatBuilding position={[P("apartment")[0], 0, P("apartment")[2]]} w={14} d={12} h={P("apartment")[1] - 0.5} seed="apt" wall={1} />
        <FlatBuilding position={[P("office")[0], 0, P("office")[2]]} w={16} d={14} h={P("office")[1] - 0.5} seed="off" wall={2} />
        <FlatBuilding position={[P("tower")[0], 0, P("tower")[2]]} w={20} d={20} h={P("tower")[1] - 0.5} seed="twr" wall={5} antenna={false} />
        <Model look="flat" name="qutub" position={[P("qutub")[0], 0, P("qutub")[2]]} tint="#c0603a" />
        <FlatBuilding position={[P("skyscraper")[0], 0, P("skyscraper")[2]]} w={34} d={34} h={P("skyscraper")[1] - 0.5} seed="sky" wall={7} antenna={false} />
        <Model look="flat" name="eiffel" position={[P("eiffel")[0], 0, P("eiffel")[2]]} />
        <Model look="flat" name="burj" height={850} position={[P("burj")[0], -22, P("burj")[2]]} />

        <Actor poses={r.poses} position={r.pos.toArray()} rotation={[0, r.yaw, 0]} lockHipY={r.lock} look="flat" />
        {markerScale > 0.05 && <YouMarker p={r.pos} scale={markerScale} />}
        {JUMPS.map((jb) => <Puff key={jb.n} p={V(PLATFORMS[jb.n].pos)} k={t - jb.land} size={jb.n >= 9 ? 6 : 1.2} />)}
        <PostFX strength={0.3} threshold={0.92} radius={0.4} />
      </ThreeCanvas>

      <MetricHud metrics={METRICS} t={t} />
      {b && PLATFORMS[b.n].label && (
        <div style={{ position: "absolute", left: 60, top: 250 }}>
          <Tag text={`LANDING ON: ${PLATFORMS[b.n].label}`} at={b.takeoff + 0.15} until={b.end - 0.1} tone={b.n === 9 ? "pink" : "cyan"} />
        </div>
      )}
      <div style={{ position: "absolute", left: 60, top: 250, display: "flex", flexDirection: "column", gap: 18 }}>
        <Tag text="RULE 1 · EVERY JUMP = 2× THE ENERGY" at={RULE_TIMES.one} until={ACT1.beats[0].end - 0.3} />
        <Tag text="RULE 2 · YOU CAN'T BE HURT" at={RULE_TIMES.two} until={ACT1.beats[0].end - 0.3} tone="pink" />
        <Tag text="RULE 3 · EVERYTHING ELSE IS REAL PHYSICS" at={RULE_TIMES.three} until={ACT1.beats[0].end - 0.3} />
      </div>
      <DoublingChart t={t} />
      <SoundBed
        music={[{ src: "music/v001_earth.mp3", from: 0, to: ACT1.duration, vol: 1, fade: 0.5 }]}
        altitude={(tt) => remy(tt).pos.y} speed={speedNow} space="none" cues={CUES} voiceActive={voiceActive} musicVol={0.3}
      />
    </AbsoluteFill>
  );
};


const DoublingChart: React.FC<{ t: number }> = ({ t }) => {
  const s = EXPLAINER.start, end = s + 14;
  if (t < s - 0.2 || t > end + 0.6) return null;
  const op = interpolate(t, [s - 0.2, s + 0.4, end, end + 0.6], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shown = Math.floor(interpolate(t, [s + 1, EXPLAINER.word("thousand")], [1, 12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const H = 520, base = 820;
  return (
    <div style={{ position: "absolute", left: 1040, top: base - H - 90, width: 760, height: H + 150, opacity: op,
      background: "rgba(7,26,58,0.62)", borderRadius: 24, border: `2px solid ${C.cyan}55`, padding: 28 }}>
      <div style={{ fontFamily: FONT.title, fontSize: 30, letterSpacing: 3, color: C.text }}>EACH JUMP = 2× THE LAST</div>
      <div style={{ position: "absolute", left: 40, right: 40, bottom: 60, height: H - 40, display: "flex", alignItems: "flex-end", gap: 10 }}>
        {Array.from({ length: 12 }, (_, i) => {
          const hgt = Math.pow(2, i) / Math.pow(2, 11), vis = i < shown;
          return (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
              <div style={{ width: "100%", height: `${Math.max(0.6, hgt * 100)}%`, background: i === 11 ? C.pinkLight : C.cyanCore,
                opacity: vis ? 1 : 0.08, borderRadius: 6, boxShadow: vis ? glow(i === 11 ? C.pink : C.cyan, 0.6) : "none" }} />
              <div style={{ fontFamily: FONT.mono, fontSize: 18, color: C.textDim, marginTop: 6 }}>{i + 1}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 40, bottom: 18, fontFamily: FONT.mono, fontSize: 22, color: C.textDim }}>
        jump 1 = 0.5 m · jump 12 = 1,024 m · <span style={{ color: C.pinkLight }}>2,048× higher</span>
      </div>
    </div>
  );
};
