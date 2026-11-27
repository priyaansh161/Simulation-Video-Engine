// Video 001 · Act 1: the rules + the CLIMB. Jumps 1–12 hop from platform to platform up to the Burj Khalifa's spire.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { ACT1, CLIP, EXPLAINER, PLATFORMS, RULE_TIMES, beatAt, heightOf, takeoffSpeed, G, type JumpBeat } from "./timeline";
import { Actor, type Pose } from "../../three/Actor";
import { City } from "../../three/City";
import { Block, BurjKhalifa, Bus, Car, EiffelTower, FarCity, Ground, House, Pigeon, Planter, QutubMinar, SkyDome, Stool } from "../../three/Props";
import { PostFX } from "../../three/PostFX";
import { StatsPanel } from "../../kit/StatsPanel";
import { Tag } from "../../kit/Text";
import { C, FONT, glow } from "../../theme";

const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const V = (p: number[]) => new THREE.Vector3(p[0], p[1], p[2]);
const fmt = (m: number) => (m < 1000 ? `${m.toFixed(m < 10 ? 1 : 0)}` : `${(m / 1000).toFixed(2)}`);
const unit = (m: number) => (m < 1000 ? "m" : "km");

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

const Act1Sound: React.FC = () => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  const c = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  const alt = (fr: number) => remy(fr / fps).pos.y;
  return (
    <>
      <Audio src={staticFile("sfx/v001_city_day.mp3")} loop volume={(fr) => interpolate(alt(fr), [0, 60, 400], [0.26, 0.1, 0.02], c)} />
      <Audio src={staticFile("sfx/v001_wind_high.mp3")} loop volume={(fr) => interpolate(alt(fr), [15, 150, 800], [0, 0.22, 0.4], c)} />
      {JUMPS.map((b) => (
        <React.Fragment key={b.n}>
          <Sequence from={f(b.takeoff - 0.05)}><Audio src={staticFile(b.n >= 7 ? "sfx/v001_jump_big.mp3" : "sfx/v001_jump_small.mp3")} volume={b.n >= 7 ? 0.45 : 0.4} /></Sequence>
          <Sequence from={f(b.land - 0.03)}>
            <Audio src={staticFile(b.n === 12 ? "sfx/v001_land_huge.mp3" : b.n >= 9 ? "sfx/v001_land_medium.mp3" : "sfx/v001_land_small.mp3")} volume={b.n === 12 ? 0.5 : 0.42} />
          </Sequence>
        </React.Fragment>
      ))}
      <Sequence from={f(JUMPS[0].land + 0.8)}><Audio src={staticFile("sfx/v001_pigeon.mp3")} volume={0.45} /></Sequence>
    </>
  );
};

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

  return (
    <AbsoluteFill style={{ backgroundColor: "#cfe8f7" }}>
      <Act1Sound />
      {ACT1.lines.map((l) => (
        <Sequence key={l.id} from={Math.round(l.start * fps)}><Audio src={staticFile(`voice/v001/${l.id}.mp3`)} /></Sequence>
      ))}

      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <fog attach="fog" args={["#cfe8f7", 500, 9000]} />
        <PerspectiveCamera makeDefault fov={cam.fov} near={0.1} far={70000} position={cam.pos.toArray()} onUpdate={(c) => c.lookAt(cam.look)} />
        <SkyDome />
        <hemisphereLight args={["#e6f4ff", "#8f9aa8", 1.1]} />
        <directionalLight position={[300, 600, 200]} intensity={2.2} color="#fff4e0" />
        <ambientLight intensity={0.25} />
        <Ground />
        <City camZ={0} day clear={[-820, 60]} />
        <FarCity avoid={[[P("qutub")[0], P("qutub")[2], 40], [P("skyscraper")[0], P("skyscraper")[2], 50], [P("eiffel")[0], P("eiffel")[2], 110], [P("burj")[0], P("burj")[2], 110]]} />
        {/* platforms */}
        <Pigeon position={[1.4, 0, 1.0]} headTilt={Math.sin(t * 1.7) * 0.25} rotY={-2.2} />
        <Stool position={[P("stool")[0], 0, P("stool")[2]]} />
        <Planter position={[P("planter")[0], 0, P("planter")[2]]} />
        <Car position={[P("car")[0], 0, P("car")[2]]} rotY={Math.PI / 2} />
        <Bus position={[P("bus")[0], 0, P("bus")[2]]} rotY={Math.PI / 2} />
        <Block position={[P("house")[0], 0, P("house")[2]]} w={9} d={8} h={8} color="#efe3cf" />
        <Block position={[P("apartment")[0], 0, P("apartment")[2]]} w={14} d={12} h={20} color="#d8c7b0" />
        <Block position={[P("office")[0], 0, P("office")[2]]} w={16} d={14} h={32} color="#9fb6cf" />
        <Block position={[P("tower")[0], 0, P("tower")[2]]} w={20} d={20} h={90} color="#b4c4d8" />
        <QutubMinar position={[P("qutub")[0], 0, P("qutub")[2]]} />
        <Block position={[P("skyscraper")[0], 0, P("skyscraper")[2]]} w={34} d={34} h={300} color="#8fa9c6" />
        <EiffelTower position={[P("eiffel")[0], 0, P("eiffel")[2]]} />
        <BurjKhalifa position={[P("burj")[0], 0, P("burj")[2]]} />
        <House position={[18, 0, 10]} />

        <Actor poses={r.poses} position={r.pos.toArray()} rotation={[0, r.yaw, 0]} lockHipY={r.lock} />
        {markerScale > 0.05 && <YouMarker p={r.pos} scale={markerScale} />}
        {JUMPS.map((jb) => <Puff key={jb.n} p={V(PLATFORMS[jb.n].pos)} k={t - jb.land} size={jb.n >= 9 ? 6 : 1.2} />)}
        <PostFX strength={0.35} threshold={0.9} radius={0.4} />
      </ThreeCanvas>

      {b && (
        <StatsPanel stats={[
          { label: "JUMP", value: `${b.n}`, unit: "" },
          { label: "JUMP HEIGHT", value: fmt(heightOf(b.n)), unit: unit(heightOf(b.n)) },
          { label: "ALTITUDE", value: fmt(r.pos.y), unit: unit(r.pos.y) },
          { label: "TAKE-OFF SPEED", value: `${Math.round(takeoffSpeed(b.n) * 3.6)}`, unit: "km/h", sub: b.speed > 1.05 && r.phase === "air" ? `▶▶ ${b.speed.toFixed(1)}× speed` : undefined },
        ]} />
      )}
      {b && PLATFORMS[b.n].label && (
        <div style={{ position: "absolute", right: 90, top: 90 }}>
          <Tag text={`LANDING ON: ${PLATFORMS[b.n].label}`} at={b.takeoff + 0.15} until={b.end - 0.1} tone={b.n === 9 ? "pink" : "cyan"} />
        </div>
      )}
      <div style={{ position: "absolute", left: 110, bottom: 120, display: "flex", flexDirection: "column", gap: 18 }}>
        <Tag text="RULE 1 · EVERY JUMP = 2× THE ENERGY" at={RULE_TIMES.one} until={ACT1.beats[0].end - 0.3} />
        <Tag text="RULE 2 · YOU CAN'T BE HURT" at={RULE_TIMES.two} until={ACT1.beats[0].end - 0.3} tone="pink" />
        <Tag text="RULE 3 · EVERYTHING ELSE IS REAL PHYSICS" at={RULE_TIMES.three} until={ACT1.beats[0].end - 0.3} />
      </div>
      <DoublingChart t={t} />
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
