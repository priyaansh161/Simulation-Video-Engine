// Video 001 · Act 1: the rules + jumps 1–12 in the city (daytime plaza with real-height comparisons).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { ACT1, EXPLAINER, RULE_TIMES, beatAt, flightTime, heightOf, takeoffSpeed, G, type JumpBeat } from "./timeline";
import { Actor, type Pose } from "../../three/Actor";
import { City } from "../../three/City";
import { BurjKhalifa, Bus, Car, EiffelTower, FarCity, Ground, House, Pigeon, QutubMinar, SkyDome } from "../../three/Props";
import { PostFX } from "../../three/PostFX";
import { StatsPanel } from "../../kit/StatsPanel";
import { Tag } from "../../kit/Text";
import { C, FONT, glow } from "../../theme";

/** Sound for Act 1: ambience, wind with altitude, take-off/landing per jump, pigeon, the big landing. */
const Act1Sound: React.FC = () => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  const jumps = ACT1.beats.filter((b): b is JumpBeat => b.kind === "jump");
  const c = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
  const yAt = (sec: number) => remyState(sec).y;
  return (
    <>
      <Audio src={staticFile("sfx/v001_city_day.mp3")} loop volume={(fr) => interpolate(yAt(fr / fps), [0, 60, 400], [0.28, 0.12, 0.02], c)} />
      <Audio src={staticFile("sfx/v001_wind_high.mp3")} loop volume={(fr) => interpolate(yAt(fr / fps), [10, 120, 600], [0, 0.25, 0.45], c)} />
      {jumps.map((b) => {
        const big = b.n >= 7;
        return (
          <React.Fragment key={b.n}>
            <Sequence from={f(b.takeoff - 0.05)}><Audio src={staticFile(big ? "sfx/v001_jump_big.mp3" : "sfx/v001_jump_small.mp3")} volume={big ? 0.55 : 0.45} /></Sequence>
            <Sequence from={f(b.land - 0.03)}>
              <Audio src={staticFile(b.n === 12 ? "sfx/v001_land_huge.mp3" : b.n >= 6 ? "sfx/v001_land_medium.mp3" : "sfx/v001_land_small.mp3")} volume={b.n === 12 ? 0.75 : 0.5} />
            </Sequence>
          </React.Fragment>
        );
      })}
      <Sequence from={f(jumps[0].land + 0.9)}><Audio src={staticFile("sfx/v001_pigeon.mp3")} volume={0.5} /></Sequence>
    </>
  );
};

const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const fmtM = (m: number) => (m < 1000 ? `${m.toFixed(m < 10 ? 1 : 0)}` : `${(m / 1000).toFixed(2)}`);

/** Remy's state at time t: height above ground, pose, and which jump. */
function remyState(t: number) {
  const b = beatAt(t);
  if (b.kind === "intro") return { y: 0, poses: [{ clip: "idle", t } as Pose], lock: false, beat: null as JumpBeat | null, air: false, tAir: 0 };
  const v0 = takeoffSpeed(b.n);
  if (t < b.takeoff) { // crouch
    const k = 1 - (b.takeoff - t) / 0.8;
    return t < b.takeoff - 0.8
      ? { y: 0, poses: [{ clip: "idle", t } as Pose], lock: false, beat: b, air: false, tAir: 0 }
      : { y: 0, poses: [{ clip: "jumpA", t: 0.12 + Math.max(0, k) * 0.3, normalized: true } as Pose], lock: false, beat: b, air: false, tAir: 0 };
  }
  if (t < b.land) {
    const ta = (t - b.takeoff) * b.speed;
    const y = Math.max(0, v0 * ta - 0.5 * G * ta * ta);
    return { y, poses: [{ clip: "jumpA", t: 0.52, normalized: true } as Pose], lock: true, beat: b, air: true, tAir: ta };
  }
  const k = (t - b.land) / 1.1;
  if (k < 1) return { y: 0, poses: [{ clip: "jumpA", t: 0.72 + k * 0.28, normalized: true } as Pose], lock: false, beat: b, air: false, tAir: flightTime(b.n) };
  return { y: 0, poses: [{ clip: "idle", t } as Pose], lock: false, beat: b, air: false, tAir: flightTime(b.n) };
}

// Where each comparison object sits (x, z) and how tall it is: used to frame wide shots.
const COMPARE: Record<string, { pos: THREE.Vector3Tuple; h: number; label: string }> = {
  pigeon: { pos: [1.2, 0, 1.3], h: 0.3, label: "PIGEON · 0.3 m" },
  car: { pos: [4.5, 0, -4], h: 1.5, label: "PARKED CAR · 1.5 m" },
  bus: { pos: [-8, 0, -9], h: 4.4, label: "DOUBLE-DECKER BUS · 4.4 m" },
  house: { pos: [9, 0, -7], h: 8, label: "TWO-STOREY HOUSE · 8 m" },
  office: { pos: [16, 0, -16], h: 40, label: "10TH FLOOR · 32 m" },
  qutub: { pos: [-38, 0, -46], h: 72.5, label: "QUTUB MINAR · 72.5 m" },
  eiffel: { pos: [150, 0, -300], h: 330, label: "EIFFEL TOWER · 330 m" },
  burj: { pos: [-260, 0, -520], h: 828, label: "BURJ KHALIFA · 828 m" },
};

function camera(t: number, y: number, b: JumpBeat | null) {
  if (!b) { // intro: slow push-in around Remy
    const a = 0.35 + t * 0.012;
    return { pos: [Math.sin(a) * 7.5, 2.0, Math.cos(a) * 7.5] as THREE.Vector3Tuple, look: [0, 1.0, -1] as THREE.Vector3Tuple, fov: 40, wideK: 0, dist: 7.5 };
  }
  const h = heightOf(b.n);
  const cmp = b.compare ? COMPARE[b.compare] : null;
  // close follow-cam
  const dClose = 6 + Math.min(h, 40) * 0.55;
  const close = { pos: new THREE.Vector3(dClose * 0.45, y * 0.92 + 1.6, dClose), look: new THREE.Vector3(0, y + 0.9, 0) };
  // wide comparison shot for big jumps: frame Remy's peak and the landmark together
  let wideK = 0;
  if (cmp && cmp.h > 30) {
    const T = (b.land - b.takeoff);
    const k = (t - b.takeoff) / T;
    wideK = smooth((k - 0.12) / 0.25) * (1 - smooth((k - 0.82) / 0.16));
  }
  const span = cmp ? Math.max(h, cmp.h) : h;
  const mid = cmp ? new THREE.Vector3(cmp.pos[0] * 0.5, span * 0.5, cmp.pos[2] * 0.5) : new THREE.Vector3(0, span * 0.5, 0);
  const dWide = span * 1.75 + 50;
  const wide = { pos: new THREE.Vector3(mid.x + dWide * 0.5, span * 0.35, mid.z + dWide), look: mid.clone().setY(span * 0.55) };
  const pos = close.pos.clone().lerp(wide.pos, wideK);
  const look = close.look.clone().lerp(wide.look, wideK);
  return { pos: pos.toArray() as THREE.Vector3Tuple, look: look.toArray() as THREE.Vector3Tuple, fov: 45 - wideK * 5, wideK, dist: pos.distanceTo(new THREE.Vector3(0, y, 0)) };
}

/** Cracked road + expanding dust ring after the big landing. k = seconds since touchdown. */
const LandingCrack: React.FC<{ k: number }> = ({ k }) => {
  if (k < 0) return null;
  const grow = Math.min(1, k * 6);
  const dust = Math.min(1, k / 1.6);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} scale={grow}>
        <circleGeometry args={[2.6, 24]} /><meshStandardMaterial color="#2b2f38" roughness={1} />
      </mesh>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + random(`cr${i}`) * 0.3, len = (3 + random(`crl${i}`) * 6) * grow;
        return (
          <mesh key={i} rotation={[-Math.PI / 2, 0, -a]} position={[Math.cos(a) * len / 2, 0.035, -Math.sin(a) * len / 2]}>
            <planeGeometry args={[len, 0.14]} /><meshBasicMaterial color="#1a1d24" />
          </mesh>
        );
      })}
      {dust < 1 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.4, 0]}>
          <ringGeometry args={[1 + dust * 14, 2.5 + dust * 16, 48]} />
          <meshBasicMaterial color="#d9d2c4" transparent opacity={(1 - dust) * 0.55} side={2} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

/** A glowing marker + dotted trail so Remy reads in wide shots. */
const YouMarker: React.FC<{ y: number; scale: number }> = ({ y, scale }) => (
  <group>
    <mesh position={[0, y + 1.0, 0]}><sphereGeometry args={[0.6 * scale, 16, 12]} /><meshBasicMaterial color="#bff6ff" transparent opacity={0.85} toneMapped={false} /></mesh>
    <mesh position={[0, y / 2, 0]}><cylinderGeometry args={[0.05 * scale, 0.05 * scale, Math.max(0.01, y), 6]} /><meshBasicMaterial color="#7fe9ff" transparent opacity={0.35} toneMapped={false} /></mesh>
    <mesh position={[0, y + 1.0, 0]}><ringGeometry args={[1.1 * scale, 1.35 * scale, 32]} /><meshBasicMaterial color="#f7c6ec" side={2} toneMapped={false} /></mesh>
  </group>
);

export const Act1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const st = remyState(t);
  const b = st.beat;
  const cam = camera(t, st.y, b);
  const markerScale = cam.wideK > 0.05 ? cam.wideK * Math.max(1, cam.dist / 45) : 0; // constant on-screen size
  const peak = b ? heightOf(b.n) : 0;
  const v0 = b ? takeoffSpeed(b.n) : 0;
  const pigeonTilt = Math.sin(t * 1.7) * 0.25;

  return (
    <AbsoluteFill style={{ backgroundColor: "#cfe8f7" }}>
      <Act1Sound />
      {ACT1.lines.map((l) => (
        <Sequence key={l.id} from={Math.round(l.start * fps)}><Audio src={staticFile(`voice/v001/${l.id}.mp3`)} /></Sequence>
      ))}

      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <fog attach="fog" args={["#cfe8f7", 400, 9000]} />
        <PerspectiveCamera makeDefault fov={cam.fov} near={0.1} far={70000} position={cam.pos} onUpdate={(c) => c.lookAt(...cam.look)} />
        <SkyDome />
        <hemisphereLight args={["#e6f4ff", "#8f9aa8", 1.1]} />
        <directionalLight position={[300, 600, 200]} intensity={2.2} color="#fff4e0" />
        <ambientLight intensity={0.25} />
        <Ground />
        <City camZ={0} day clear={[-90, 70]} />
        <FarCity />
        <Pigeon position={COMPARE.pigeon.pos} headTilt={pigeonTilt} rotY={-2.2} />
        <Car position={COMPARE.car.pos} rotY={Math.PI / 2} />
        <Bus position={COMPARE.bus.pos} rotY={Math.PI / 2} />
        <House position={COMPARE.house.pos} />
        <mesh position={[COMPARE.office.pos[0], 20, COMPARE.office.pos[2]]}><boxGeometry args={[16, 40, 14]} /><meshStandardMaterial color="#9fb6cf" roughness={0.6} /></mesh>
        <mesh position={[COMPARE.office.pos[0] - 8.05, 32, COMPARE.office.pos[2] + 3]}><boxGeometry args={[0.1, 2.2, 3]} /><meshStandardMaterial color="#ffe9c8" emissive="#ffd9b0" emissiveIntensity={0.6} /></mesh>
        <QutubMinar position={COMPARE.qutub.pos} />
        <EiffelTower position={COMPARE.eiffel.pos} />
        <BurjKhalifa position={COMPARE.burj.pos} />
        <Actor poses={st.poses} position={[0, st.y, 0]} rotation={[0, 0.5, 0]} lockHipY={st.lock} />
        {markerScale > 0.05 && <YouMarker y={st.y} scale={markerScale} />}
        <LandingCrack k={t - (ACT1.beats.find((x) => x.kind === "jump" && x.n === 12) as JumpBeat).land} />
        <PostFX strength={0.35} threshold={0.9} radius={0.4} />
      </ThreeCanvas>

      {/* HUD */}
      {b && (
        <StatsPanel stats={[
          { label: "JUMP", value: `${b.n}`, unit: "" },
          { label: "HEIGHT", value: fmtM(st.y), unit: st.y < 1000 ? "m" : "km", sub: `peak ${fmtM(peak)} ${peak < 1000 ? "m" : "km"}` },
          { label: "TAKE-OFF SPEED", value: `${Math.round(v0 * 3.6)}`, unit: "km/h" },
          { label: "IN THE AIR", value: `${st.tAir.toFixed(1)}`, unit: "s", sub: b.speed > 1 ? `▶▶ shown ${b.speed}× faster` : undefined },
        ]} />
      )}
      {b?.compare && (
        <div style={{ position: "absolute", right: 90, top: 90 }}>
          <Tag text={COMPARE[b.compare].label} at={b.takeoff + 0.2} until={b.land} tone={b.compare === "qutub" ? "pink" : "cyan"} />
        </div>
      )}

      {/* the rules */}
      <div style={{ position: "absolute", left: 110, bottom: 120, display: "flex", flexDirection: "column", gap: 18 }}>
        <Tag text="RULE 1 · EVERY JUMP = 2× THE ENERGY" at={RULE_TIMES.one} until={ACT1.beats[0].end - 0.3} />
        <Tag text="RULE 2 · YOU CAN'T BE HURT" at={RULE_TIMES.two} until={ACT1.beats[0].end - 0.3} tone="pink" />
        <Tag text="RULE 3 · EVERYTHING ELSE IS REAL PHYSICS" at={RULE_TIMES.three} until={ACT1.beats[0].end - 0.3} />
      </div>

      <DoublingChart t={t} />
    </AbsoluteFill>
  );
};

/** The "doubling sneaks up on you" explainer during jump 12's hang. */
const DoublingChart: React.FC<{ t: number }> = ({ t }) => {
  const s = EXPLAINER.start;
  const end = s + 14.5;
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
          const hgt = Math.pow(2, i) / Math.pow(2, 11);
          const vis = i < shown;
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
