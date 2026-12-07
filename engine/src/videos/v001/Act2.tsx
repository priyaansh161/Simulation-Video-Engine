// Video 001 · Act 2: THE SKY. Jumps 13–24 launch from the Burj Khalifa spire; every one climbs higher.
// World is camera-relative: Remy at the origin, the ground/Earth placed below him at his altitude (logarithmic depth).
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { sequence, shotAt, speaking } from "./seq";
import { CLIP } from "./timeline";
import { Actor, type Pose } from "../../three/Actor";
import { SkyDome } from "../../three/Props";
import { Model } from "../../three/Model";
import { AerialCity } from "../../kit/AerialCity";
import { Airliner, CloudLayer, Earth, FrameKick, ISS, Paraglider, Stars, WeatherBalloon, faceLatLon } from "../../three/SpaceKit";
import { PostFX } from "../../three/PostFX";
import { MachCone, WorldShake, impactScale } from "../../three/Impact";
import { PhysicsImpacts, usePhysics } from "../../physics/Physics";
import type { SceneDef } from "../../physics/sim";
import { MetricHud, coverageGaps, type Metric } from "../../kit/Metrics";
import { fmtSpeed } from "../../kit/HudV2";
import { SoundBed, blipCue, boomCue, impactCue, takeoffCue, type Cue } from "../../kit/SoundBed";
import { energyLabel } from "../../lib/units";
import { Tag } from "../../kit/Text";
import { C, FONT } from "../../theme";

const R_EARTH = 6.371e6, BURJ = 828, DUBAI: [number, number] = [25.2, 55.27];
const G0 = 9.81, GM = 3.986e14;
const E = (n: number) => 4.905 * Math.pow(2, n - 1); // J/kg
const apexOf = (n: number) => 1 / (1 / R_EARTH - E(n) / GM) - R_EARTH; // real gravity
const takeoff = (n: number) => Math.sqrt(2 * E(n));
const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const fmtAlt = (m: number) => (m < 1000 ? `${m.toFixed(0)} m` : m < 1e6 ? `${(m / 1000).toFixed(m < 1e4 ? 2 : 1)} km` : `${Math.round(m / 1000).toLocaleString("en-US")} km`);

type K = "j13" | "j14" | "j15" | "j16" | "j17" | "j18" | "j19" | "j20" | "j21" | "j22" | "j23" | "j24" | "land" | "problem";
const JUMP: Record<string, number> = { j13: 13, j14: 14, j15: 15, j16: 16, j17: 17, j18: 18, j19: 19, j20: 20, j21: 21, j22: 22, j23: 23, j24: 24 };
export const ACT2 = sequence<K>([
  { key: "j13", lines: ["L016"], lead: 1.0, tail: 1.6 },
  { key: "j14", lines: ["L017"], lead: 1.0, tail: 1.6 },
  { key: "j15", lines: ["L018"], lead: 1.0, tail: 1.6 },
  { key: "j16", lines: ["L019"], lead: 1.0, tail: 1.8 },
  { key: "j17", lines: ["L020"], lead: 1.0, tail: 1.6 },
  { key: "j18", lines: ["L021"], lead: 1.0, tail: 1.8 },
  { key: "j19", lines: ["L022"], lead: 1.0, tail: 1.8 },
  { key: "j20", lines: ["L023"], lead: 1.0, tail: 1.8 },
  { key: "j21", lines: ["L024"], lead: 1.0, tail: 1.8 },
  { key: "j22", min: 2.6 },
  { key: "j23", min: 2.8 },
  { key: "j24", lines: ["L025"], lead: 1.2, tail: 2.6 },
  { key: "land", lines: ["L026"], lead: 0.8, tail: 1.0 },
  { key: "problem", lines: ["L027"], lead: 0.8, tail: 1.6 },
]);

const DROP = 0.75; // the quick fall back to the spire at the end of each jump shot

/** Altitude above ground (m) during a shot: crouch, compressed ballistic rise to the apex, quick drop. */
function altitude(key: K, lt: number, dur: number) {
  if (key === "land") return BURJ + Math.max(0, 1 - lt / 0.8) * 2000;
  if (key === "problem") return BURJ;
  const n = JUMP[key], h = apexOf(n);
  const rise = dur - DROP - 0.5;
  if (lt < 0.5) return BURJ;
  if (lt < 0.5 + rise) { const u = (lt - 0.5) / rise; return BURJ + h * (1 - Math.pow(1 - u, 2.4)); }
  const d = (lt - 0.5 - rise) / DROP; return BURJ + h * (1 - smooth(d));
}

const MASS = 75;
const stAt = (t: number) => { const shot = shotAt(ACT2.shots, t), lt = t - shot.start, key = shot.key, n = JUMP[key] ?? 24; return { shot, lt, key, n, alt: altitude(key, lt, shot.dur) }; };
const speedAt = (t: number) => { const q = stAt(t); if (q.key === "problem" || (JUMP[q.key] && q.lt < 0.5)) return 0; return Math.sqrt(Math.max(0, 2 * E(q.n) - 2 * GM * (1 / R_EARTH - 1 / (R_EARTH + q.alt)))); };
const MILES: [number, string][] = [[2400, "PARAGLIDERS"], [3000, "THE CLOUDS"], [8849, "MOUNT EVEREST"], [11000, "AIRLINERS"], [35000, "THE OZONE LAYER"], [39000, "BAUMGARTNER'S JUMP"], [100000, "SPACE · KÁRMÁN LINE"], [300000, "THE AURORAS"], [420000, "THE ISS"], [1e7, "THE FAR SIDE OF EARTH"]];
const lenS = (m: number) => fmtAlt(m);
const dur = (s: number) => (s < 90 ? `${s.toFixed(1)} s` : s < 5400 ? `${(s / 60).toFixed(1)} min` : `${(s / 3600).toFixed(1)} hours`);
const realAir = (n: number) => (2 * apexOf(n)) / takeoff(n) * 1.0;
const METRICS: Metric[] = [
  { id: "peak", label: "THIS JUMP PEAKS AT", value: (t) => lenS(BURJ + apexOf(stAt(t).n)), sub: (t) => { const pk = BURJ + apexOf(stAt(t).n); const m = [...MILES].reverse().find(([h]) => h <= pk); return m ? `HIGHER THAN ${m[1]}` : undefined; } },
  { id: "alt", label: "ALTITUDE", value: (t) => lenS(stAt(t).alt), sub: (t) => { const q = stAt(t); return JUMP[q.key] ? `JUMP ${q.n} · FROM THE BURJ SPIRE` : undefined; } },
  { id: "speed", label: "SPEED", unit: "km/h", value: (t) => fmtSpeed(speedAt(t)).value },
  { id: "g", label: "LOCAL GRAVITY", unit: "m/s²", value: (t) => (GM / Math.pow(R_EARTH + stAt(t).alt, 2)).toFixed(2) },
  { id: "air", label: "TIME IN THE AIR", value: (t) => dur(realAir(stAt(t).n)), sub: (t) => { const q = stAt(t); const ff = Math.max(1, Math.round(((2 * apexOf(q.n)) / takeoff(q.n)) / Math.max(0.5, q.shot.dur - DROP - 0.5))); return JUMP[q.key] && ff > 1 && q.lt > 0.5 && q.lt < q.shot.dur - DROP ? `▶▶ ${ff.toLocaleString("en-US")}× SPEED` : "REAL TIME"; } },
  { id: "impact", label: "LAST LANDING", value: (t) => { const q = stAt(t); const m = JUMP[q.key] && q.lt < q.shot.dur - DROP ? q.n - 1 : q.n; const e = energyLabel(0.5 * MASS * takeoff(m) ** 2); return `${e.value} ${e.unit}`; }, hot: (t) => { const q = stAt(t); return (!!JUMP[q.key] && q.lt > q.shot.dur - DROP) || q.key === "land"; } },
  { id: "next", label: "NEXT MILESTONE", value: (t) => { const a = stAt(t).alt; const m = MILES.find(([h]) => h > a + 1); return m ? m[1] : "DEEP SPACE"; }, sub: (t) => { const a = stAt(t).alt; const m = MILES.find(([h]) => h > a + 1); return m ? `${lenS(m[0] - a)} TO GO` : undefined; } },
];
const voiceActive = speaking(ACT2.lines);
const CUES: Cue[] = [
  ...ACT2.shots.filter((s) => JUMP[s.key]).flatMap((s) => {
    const n = JUMP[s.key];
    return [takeoffCue(s.start + 0.4, 200 + n * 40), ...(n >= 15 ? [boomCue(s.start + 0.55)] : []), { src: "sfx/whoosh_up.mp3", at: s.start + s.dur - DROP, vol: 0.5 }, impactCue(s.start + s.dur - 0.05, 0.5 * MASS * takeoff(n) ** 2), blipCue(s.start + 0.3), blipCue(s.start + s.dur + 0.1)];
  }),
  { src: "sfx/v001_land_huge.mp3", at: ACT2.shots.find((x) => x.key === "land")!.start, vol: 0.9 },
];
// Shared physics layer: each landing on the Burj deck is declared as mass + speed; the sim bakes debris, the deck gets a crater.
const MASS_KG = 75;
const PHYS: SceneDef = {
  key: `act2-v3-${ACT2.duration.toFixed(2)}`, duration: ACT2.duration, ground: { top: 0, radius: 5 },
  impacts: [
    ...ACT2.shots.filter((s) => JUMP[s.key] && JUMP[s.key] >= 14).map((s) => ({ id: `j${JUMP[s.key]}`, at: s.start + s.dur, pos: [0, 0, 0] as [number, number, number], mass: MASS_KG, speed: takeoff(JUMP[s.key]), maxRadius: 3.2, color: "#9aa7b4" })),
    { id: "land", at: ACT2.shots.find((x) => x.key === "land")!.start + 0.8, pos: [0, 0, 0] as [number, number, number], mass: MASS_KG, speed: takeoff(24) * 1.6, maxRadius: 3.2, color: "#9aa7b4" },
  ],
};
const J18 = ACT2.shots.find((x) => x.key === "j18")!.start;

export const Act2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  if (frame === 0) { const gaps = coverageGaps(METRICS, ACT2.duration); if (gaps.length) console.warn("HUD: fewer than 3 metrics at", gaps); }
  const shot = shotAt(ACT2.shots, t);
  const lt = t - shot.start, key = shot.key, n = JUMP[key] ?? 24;
  const alt = altitude(key, lt, shot.dur);
  const above = alt - BURJ; // height above the spire
  const realRise = (() => { // real time it would take to reach this point (for the fast-forward label)
    const v0 = takeoff(n); return Math.max(1, (2 * apexOf(n)) / v0);
  })();
  const shown = Math.max(0.5, shot.dur - DROP - 0.5);
  const ff = JUMP[key] ? Math.max(1, Math.round(realRise / shown)) : 1;
  const inDrop = JUMP[key] && lt > shot.dur - DROP;
  const atApex = JUMP[key] && lt > shot.dur - DROP - 1.4 && !inDrop;

  // sky colour by altitude
  const k = Math.min(1, Math.log10(Math.max(1, alt / 1000)) / 2); // 1 km → 0, 100 km → 1
  const top = new THREE.Color("#3f8fd8").lerp(new THREE.Color("#02040a"), smooth(k * 1.15));
  const hor = new THREE.Color("#cfe8f7").lerp(new THREE.Color("#0b1630"), smooth((k - 0.2) * 1.3));
  const space = smooth((k - 0.55) * 2.5);

  // camera: Remy large in the foreground; pitch just enough to keep the horizon / whole Earth in frame
  const dip = Math.acos(R_EARTH / (R_EARTH + alt)); // horizon angle below level
  const earthAng = Math.asin(R_EARTH / (R_EARTH + alt)); // Earth's angular radius
  const pitch = alt < 2e6 ? dip * 0.75 : Math.min(dip, (Math.PI / 2 - earthAng) * 0.9 + 0.12);
  const lowK = 1 - smooth((alt - 900) / 2500); // low over the city: pull back and look down so the Burj shaft and skyline are in frame
  const camD = 6.5 + Math.min(8, alt / 4e5) + 30 * lowK;
  const orbit = 0.5 + t * 0.025;
  const camPos: [number, number, number] = [Math.sin(orbit) * camD, 1.2 + Math.sin(pitch) * camD * 0.3, Math.cos(orbit) * camD];
  const fwd = new THREE.Vector3(-Math.sin(orbit), 0, -Math.cos(orbit)).multiplyScalar(Math.cos(pitch)).add(new THREE.Vector3(0, -Math.sin(pitch), 0));
  const lookV = new THREE.Vector3(...camPos).add(fwd.multiplyScalar(camD)).lerp(new THREE.Vector3(0, 0.9, 0), 0.35);
  let look: [number, number, number] = [lookV.x, lookV.y, lookV.z];
  const hi = smooth((alt - 1.2e6) / 1.5e6); // very high: camera above-behind Remy, looking down past him at the whole Earth
  if (hi > 0) {
    const hp: [number, number, number] = [Math.sin(orbit) * 3.2, 7.5, Math.cos(orbit) * 3.2];
    for (let i = 0; i < 3; i++) camPos[i] = camPos[i] * (1 - hi) + hp[i] * hi;
    const hl: [number, number, number] = [0, -3, 0];
    look = [look[0] * (1 - hi) + hl[0] * hi, look[1] * (1 - hi) + hl[1] * hi, look[2] * (1 - hi) + hl[2] * hi];
  }
  camPos[1] += 9 * lowK; look = [look[0], look[1] - 4 * lowK, look[2]];
  // Impact (visual + world shake): the big landing, or the previous jump's landing at the start of this shot (the drop ends where the shot ends).
  const sim = usePhysics(PHYS);
  const last = sim ? sim.impacts.filter((i) => i.def.at <= t).pop() : undefined;
  const hit = last ? { k: t - last.def.at, E: last.E } : { k: -1, E: 0 };
  const shakeAmp = Math.min(0.5, 0.05 * impactScale(hit.E) * (camD / 6.5)); // scaled by camera distance so it reads the same on screen
  const boomK = JUMP[key] && n >= 15 ? lt - 0.55 : -1;

  // Remy's pose
  const poses: Pose[] = key === "problem" ? [{ clip: "jumpA", t: 0.3 }]
    : key === "land" ? [{ clip: "jumpA", t: Math.min(CLIP.settled, CLIP.touchdown + lt) }]
    : lt < 0.5 ? [{ clip: "jumpA", t: lt }] : atApex ? [{ clip: "lookAround", t: lt }] : [{ clip: "jumpA", t: 0.6 }];
  const airborne = (key !== "problem" && key !== "land" && lt >= 0.5) || (key === "land" && lt < 0.8);

  const earthPos: [number, number, number] = [0, -(R_EARTH + alt), 0];
  const quat = faceLatLon(DUBAI[0], DUBAI[1]);
  const showGroundDetail = alt < 58000;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {ACT2.lines.map((l) => <Sequence key={l.id} from={Math.round(l.start * fps)}><Audio src={staticFile(`voice/v001/${l.id}.mp3`)} /></Sequence>)}
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true }}>
        <FrameKick />
        <PerspectiveCamera makeDefault fov={50 + 18 * smooth((alt - 1.2e6) / 1.5e6)} near={0.1} far={5e10}
          position={camPos} onUpdate={(c) => c.lookAt(...look)} />
        {alt < 58000 && <fog attach="fog" args={[`#${hor.getHexString()}`, 9000 + alt * 2, 110000 + alt * 6]} />}
        {space < 0.98 && <SkyDome top={`#${top.getHexString()}`} horizon={`#${hor.getHexString()}`} radius={4e7} />}
        <Stars count={3500} radius={4e9} size={1.4 + space * 0.6} />
        <hemisphereLight args={["#e6f4ff", "#8f9aa8", 1.0 - space * 0.6]} />
        <directionalLight position={[2e7, 1.2e7, 1e7]} intensity={2.6} color="#fff4e0" />
        <ambientLight intensity={0.12} />

        <WorldShake k={hit.k} amp={shakeAmp} life={key === "land" ? 1.4 : 0.9}>
        <Earth position={earthPos} radius={R_EARTH} quat={quat} atmo={alt > 420000} />
        {showGroundDetail && (
          <group position={[0, -alt, 0]}>
            <AerialCity opacity={1 - smooth((alt - 25000) / 30000)} />
            <Model look="flat" name="burjOpen" height={850} position={[0, -22, 0]} />
            <CloudLayer y={3000} radius={12000} size={1100} opacity={0.75} />
          </group>
        )}
        {/* comparison objects, placed in absolute altitude */}
        {key === "j13" && <Paraglider position={[38, -alt + 2400 - lt * 3, -55]} rotY={0.8} />}
        {key === "j13" && <Paraglider position={[-60, -alt + 2700 - lt * 2.5, -90]} rotY={-0.4} />}
        {key === "j15" && (
          <mesh position={[900, -alt + 8849 / 2, -2600]}><coneGeometry args={[4200, 8849, 5]} /><meshStandardMaterial color="#e9f1f7" transparent opacity={0.35} flatShading /></mesh>
        )}
        {key === "j16" && <Airliner position={[-1800 + lt * 230, -alt + 11000, -220]} scale={1.2} />}
        {key === "j17" && <WeatherBalloon position={[25, -alt + 33000, -40]} />}
        {key === "j19" && (
          <mesh position={[0, -alt + 100000, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[60000, 61500, 128]} /><meshBasicMaterial color="#7fe9ff" transparent opacity={0.55} side={2} toneMapped={false} /></mesh>
        )}
        {key === "j20" && Array.from({ length: 5 }, (_, i) => (
          <mesh key={i} position={[(i - 2) * 140000, -alt + 140000, -900000 - i * 60000]} rotation={[0, 0.2 * i, 0]}>
            <planeGeometry args={[260000, 160000, 1, 1]} /><meshBasicMaterial color={i % 2 ? "#58ffb0" : "#3dffd0"} transparent opacity={0.14} side={2} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
        ))}
        {key === "j21" && <ISS position={[-2400 + lt * 260, -alt + 420000, -900]} rotY={0.3} scale={4} />}
        {showGroundDetail && sim && <group position={[0, -above, 0]}><PhysicsImpacts sim={sim} t={t} slab={{ radius: 5, thickness: 2 }} /></group>}
        </WorldShake>
        <MachCone origin={[0, 0.9, 0]} dir={[0, 1, 0]} k={boomK} size={1 + (n - 15) * 0.08} />

        <Actor poses={poses} position={[0, 0, 0]} rotation={[0, 0.6, 0]} lockHipY={airborne} look="flat" />
        <PostFX ao={0} jitter={0} strength={0.4 + space * 0.3} threshold={0.85} radius={0.45} />
      </ThreeCanvas>

      <MetricHud metrics={METRICS} t={t} />
      <div style={{ position: "absolute", right: 50, top: 560, display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-end" }}>
        {key === "j13" && <Tag text="PARAGLIDERS · ~2.5 km" at={shot.start + 1.5} until={shot.start + shot.dur - 0.8} />}
        {key === "j14" && <Tag text="CLOUD LAYER · ~3 km" at={shot.start + 1.5} until={shot.start + shot.dur - 0.8} />}
        {key === "j15" && <Tag text="MOUNT EVEREST · 8,849 m" at={shot.start + 1.5} until={shot.start + shot.dur - 0.8} tone="pink" />}
        {key === "j15" && <Tag text="SONIC BOOM ON TAKE-OFF" at={shot.start + 0.5} until={shot.start + 3} tone="danger" />}
        {key === "j16" && <Tag text="AIRLINERS · 10–12 km" at={shot.start + 1.5} until={shot.start + shot.dur - 0.8} />}
        {key === "j17" && <Tag text="OZONE LAYER · 15–35 km" at={shot.start + 1.5} until={shot.start + shot.dur - 0.8} />}
        {key === "j18" && <Tag text="BAUMGARTNER'S JUMP · 39 km" at={shot.start + 3} until={shot.start + shot.dur - 0.8} tone="pink" />}
        {key === "j19" && <Tag text="KÁRMÁN LINE · 100 km · SPACE" at={shot.start + 3} until={shot.start + shot.dur - 0.8} />}
        {key === "j20" && <Tag text="AURORA · 100–300 km" at={shot.start + 3} until={shot.start + shot.dur - 0.8} />}
        {key === "j21" && <Tag text="ISS · ~420 km" at={shot.start + 3} until={shot.start + shot.dur - 0.8} tone="pink" />}
        {key === "j24" && <Tag text="IN THE AIR: 2.2 HOURS" at={shot.start + 3} until={shot.start + shot.dur - 0.8} />}
        {key === "land" && <Tag text="LANDING ≈ 20,000 CAR CRASHES" at={shot.start + 0.6} until={shot.start + shot.dur} tone="danger" />}
        {key === "problem" && <Tag text="NEXT JUMP: 12.8 km/s > ESCAPE 11.2 km/s" at={shot.start + 1.5} until={shot.start + shot.dur} tone="danger" />}
      </div>
      {inDrop && <AbsoluteFill style={{ background: "#dff6ff", opacity: interpolate(lt, [shot.dur - 0.25, shot.dur], [0, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />}
      {key === "land" && <AbsoluteFill style={{ background: "#fff", opacity: interpolate(lt, [0.75, 0.82, 1.3], [0, 0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />}
      <SoundBed
        music={[{ src: "music/v001_earth.mp3", from: 0, to: J18 + 3, vol: 1, fade: 1.2 }, { src: "music/v001_space.mp3", from: J18, to: ACT2.duration, vol: 1, fade: 1.2 }]}
        altitude={(tt) => stAt(tt).alt} speed={speedAt} space="space" cues={CUES} voiceActive={voiceActive} musicVol={0.3}
      />
    </AbsoluteFill>
  );
};
