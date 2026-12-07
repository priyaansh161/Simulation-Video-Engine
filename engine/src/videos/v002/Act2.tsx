// AWKWARD SCALE 02 · ACT 2: "DOWNTOWN HOLLOWED — EF 2.5 TO EF 5.0" (L010..L014, ~116 s)
// Seamless continuation from Act 1's exact camera [-8.5, 10.5, 39.5] and vortex state:
//   - EF 2.5: Suburban houses peel wall-by-wall exposing hollow interiors & concrete slabs
//   - EF 3.0: 12-ton city buses lofted into the dense low-poly dust collar; Richter M 3.8
//   - EF 3.6: Downtown 5-9 story hollow towers peel top-down + NEAR-MISS #3: Blue Windowed Facade Wall + Red Antenna
//   - EF 4.2: Inner blocks stripped to bare concrete plinths; $1.1B damage; storm lightning flickers
//   - EF 5.0: Matches Bridge Creek-Moore (486 km/h), drops below Typhoon Tip (813 hPa), passes Joplin ($3.4B)
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { PerspectiveCamera } from "@react-three/drei";
import { usePhysics } from "../../physics/Physics";
import { vortexField } from "../../physics/fields";
import type { SceneDef, V3 } from "../../physics/sim";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { buildSandboxCityPieces, SandboxCityBackdrop } from "../../worlds/SandboxCity";
import { TornadoFX } from "../../three/TornadoFX";
import { NearMissLayer, nearMissBuffet, type NearMissEvent } from "../../three/NearMiss";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { SoundBed, blipCue, type Cue } from "../../kit/SoundBed";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import {
  ACT2_SEQ,
  VO_TRACKS,
  linePlacement,
  sampleKeys,
  sampleLogKeys,
  shotOf,
  type TornadoMetricsSnapshot,
} from "./data";
import { V002Hud, type HudTagDef, type MiniGaugeDef } from "./Hud";
import { V002Voice } from "./VoiceTrack";

export const ACT2_DURATION = ACT2_SEQ.duration;

const S_EF25 = shotOf(ACT2_SEQ.shots, "ef25_walls");
const S_EF30 = shotOf(ACT2_SEQ.shots, "ef30_buses");
const S_EF36 = shotOf(ACT2_SEQ.shots, "ef36_towers");
const S_EF42 = shotOf(ACT2_SEQ.shots, "ef42_plinths");
const S_EF50 = shotOf(ACT2_SEQ.shots, "ef50_record");

const L12 = linePlacement(ACT2_SEQ.lines, "L012");
const L14 = linePlacement(ACT2_SEQ.lines, "L014");

const FACADE_NM_AT = L12.start + at(VO_TRACKS.L012, "tumbling") + 0.45;
const ACT2_NEAR_MISSES: NearMissEvent[] = [
  { id: "nm-facade", kind: "facadeWall", at: FACADE_NM_AT, dur: 1.65, side: 1 },
];

// Pre-roll 6 s inside Rapier bake so Act 2 opens with street clutter/roofs already in motion seamlessly from Act 1!
const PRE_ROLL = 6;
const SIM_DUR = Math.ceil(ACT2_DURATION + PRE_ROLL + 2);

const VORTEX_X: [number, number][] = [
  [0, -0.5], [PRE_ROLL + S_EF30.start, 1.8], [PRE_ROLL + S_EF36.start, -2.2],
  [PRE_ROLL + S_EF42.start, 2.5], [PRE_ROLL + S_EF50.start, -1.5], [SIM_DUR, 0.8],
];
const VORTEX_Z: [number, number][] = [
  [0, -16], [PRE_ROLL + S_EF30.start, -22], [PRE_ROLL + S_EF36.start, -48],
  [PRE_ROLL + S_EF42.start, -62], [PRE_ROLL + S_EF50.start, -46], [SIM_DUR, -40],
];
const VORTEX_R: [number, number][] = [
  [0, 11.8], [PRE_ROLL + S_EF30.start, 15.0], [PRE_ROLL + S_EF36.start, 19.5],
  [PRE_ROLL + S_EF42.start, 25.5], [PRE_ROLL + S_EF50.start, 32.0], [SIM_DUR, 38.0],
];
const VORTEX_W: [number, number][] = [
  [0, 96], [PRE_ROLL + S_EF30.start, 118], [PRE_ROLL + S_EF36.start, 146],
  [PRE_ROLL + S_EF42.start, 178], [PRE_ROLL + S_EF50.start, 215], [SIM_DUR, 240],
];
const VORTEX_H: [number, number][] = [
  [0, 118], [PRE_ROLL + S_EF36.start, 156], [PRE_ROLL + S_EF50.start, 205], [SIM_DUR, 230],
];

const vortexCenter = (st: number): [number, number] => [sampleKeys(VORTEX_X, st), sampleKeys(VORTEX_Z, st)];
const vortexRadius = (st: number) => sampleKeys(VORTEX_R, st);
const vortexWind = (st: number) => sampleKeys(VORTEX_W, st);
const vortexHeight = (st: number) => sampleKeys(VORTEX_H, st);

let ACT2_SCENE_CACHE: SceneDef | null = null;
function getAct2Scene(): SceneDef {
  if (!ACT2_SCENE_CACHE) {
    ACT2_SCENE_CACHE = {
      key: "v002-act2-downtown-v1",
      duration: SIM_DUR,
      fps: 30,
      gravity: 9.81,
      substeps: 1,
      ground: { top: 0.05, radius: 5000 },
      pieces: buildSandboxCityPieces(),
      fields: [
        vortexField({
          id: "act2-tornado",
          center: vortexCenter,
          coreRadius: vortexRadius,
          windSpeed: vortexWind,
          height: vortexHeight,
          spin: 1,
          updraftRatio: 0.45,
          suctionRatio: 0.39,
        }),
      ],
    };
  }
  return ACT2_SCENE_CACHE;
}

// Verified metrics keyframes matching numbers.json (seamless handoff from Act 1 end: EF 2.3 -> EF 5.2)
const METRIC_EF: [number, number][] = [
  [0, 2.3], [S_EF25.start + 1, 2.5], [S_EF30.start + 1, 3.0],
  [S_EF36.start + 1, 3.6], [S_EF42.start + 1, 4.2], [S_EF50.start + 1.5, 5.0], [ACT2_DURATION, 5.25],
];
const METRIC_WIND: [number, number][] = [
  [0, 212], [S_EF25.start + 1, 220], [S_EF30.start + 1, 252],
  [S_EF36.start + 1, 288], [S_EF42.start + 1, 330], [S_EF50.start + 1.5, 486], [ACT2_DURATION, 535],
];
const METRIC_WIDTH: [number, number][] = [
  [0, 95], [S_EF25.start + 1, 115], [S_EF30.start + 1, 210],
  [S_EF36.start + 1, 420], [S_EF42.start + 1, 850], [S_EF50.start + 1.5, 2100], [ACT2_DURATION, 3100],
];
const METRIC_PCORE: [number, number][] = [
  [0, 983.0], [S_EF25.start + 1, 980.3], [S_EF30.start + 1, 970.0],
  [S_EF36.start + 1, 956.8], [S_EF42.start + 1, 939.1], [S_EF50.start + 1.5, 812.9], [ACT2_DURATION, 775.0],
];
const METRIC_RICHTER: [number, number][] = [
  [0, 3.12], [S_EF25.start + 1, 3.26], [S_EF30.start + 1, 3.78],
  [S_EF36.start + 1, 4.35], [S_EF42.start + 1, 4.94], [S_EF50.start + 1.5, 5.80], [ACT2_DURATION, 6.10],
];
const METRIC_DMG: [number, number][] = [
  [0, 11e6], [S_EF25.start + 1, 18e6], [S_EF30.start + 1, 68e6],
  [S_EF36.start + 1, 290e6], [S_EF42.start + 1, 1.1e9], [S_EF50.start + 1.5, 3.4e9], [ACT2_DURATION, 6.8e9],
];

function snapAct2(t: number): TornadoMetricsSnapshot {
  const windKmh = sampleLogKeys(METRIC_WIND, t);
  const mach = windKmh / 3.6 / 343;
  return {
    ef: sampleKeys(METRIC_EF, t),
    windKmh,
    mach,
    widthM: sampleLogKeys(METRIC_WIDTH, t),
    pCoreHpa: sampleKeys(METRIC_PCORE, t),
    tempC: 22 + mach * mach * 58,
    richter: sampleKeys(METRIC_RICHTER, t),
    damageUsd: sampleLogKeys(METRIC_DMG, t),
    showTemp: false,
  };
}

export const V002Act2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const simT = t + PRE_ROLL;

  const def = useMemo(() => getAct2Scene(), []);
  const sim = usePhysics(def);

  const cx = useMemo(() => vortexCenter(simT), [simT]);
  const rCore = vortexRadius(simT);
  const wSpd = vortexWind(simT);
  const fH = vortexHeight(simT);
  const storm = sampleKeys([[0, 0.78], [S_EF36.start, 0.90], [ACT2_DURATION, 1.0]], t);

  // Seamless climb starting at Act 1's exact end position [-8.5, 10.5, 39.5] -> high bird's-eye [-24, 132, 148]
  const camPos = useMemo<V3>(() => {
    const basePos: V3 = [
      sampleKeys([[0, -8.5], [S_EF30.start, -15.5], [S_EF36.start, -27.0], [S_EF42.start, -33.0], [S_EF50.start, -26.0], [ACT2_DURATION, -24.0]], t),
      sampleKeys([[0, 10.5], [S_EF30.start, 24.0], [S_EF36.start, 54.0], [S_EF42.start, 88.0], [S_EF50.start, 118.0], [ACT2_DURATION, 136.0]], t),
      sampleKeys([[0, 39.5], [S_EF30.start, 52.0], [S_EF36.start, 82.0], [S_EF42.start, 112.0], [S_EF50.start, 136.0], [ACT2_DURATION, 152.0]], t),
    ];
    const dist = Math.hypot(basePos[0] - cx[0], basePos[2] - cx[1]);
    const vib = Math.min(0.32, (wSpd / 200) * (24 / Math.max(24, dist)) * 0.42);
    const nm = nearMissBuffet(ACT2_NEAR_MISSES, t);
    const amp = vib + nm;
    return [
      basePos[0] + Math.sin(t * 22.1) * amp * 0.7,
      basePos[1] + Math.cos(t * 19.3) * amp * 0.5,
      basePos[2] + Math.sin(t * 16.7) * amp * 0.4,
    ];
  }, [t, cx, wSpd]);

  const camLook = useMemo<V3>(() => [
    cx[0] * 0.25,
    sampleKeys([[0, 10.5], [S_EF30.start, 14.0], [S_EF36.start, 22.0], [S_EF42.start, 30.0], [ACT2_DURATION, 38.0]], t),
    sampleKeys([[0, -12], [S_EF30.start, -26], [S_EF36.start, -42], [ACT2_DURATION, -46]], t),
  ], [t, cx]);

  const tags = useMemo<HudTagDef[]>(() => [
    { id: "t-ef25", text: "EF 2.5 · HOLLOW WALL COLLAPSE", sub: "EXTERIOR SLABS PEEL OUTWARD", at: S_EF25.start + 1.0, until: S_EF30.start - 0.3, tone: "cyan" },
    { id: "t-ef30", text: "EF 3.0 · 12-TON BUSES LOFTED", sub: "RICHTER M 3.8 ENERGY EQUIV.", at: S_EF30.start + 1.5, until: S_EF36.start - 0.3, tone: "pink" },
    { id: "t-facade", text: "NEAR-MISS · FACADE WALL & ANTENNA", sub: "TOWERS PEEL TOP-DOWN", at: FACADE_NM_AT - 0.2, until: S_EF42.start - 0.3, tone: "danger" },
    { id: "t-ef42", text: "$1 BILLION PUBLIC DAMAGE", sub: "ENTIRE BLOCKS STRIPPED TO PLINTHS", at: S_EF42.start + 8.5, until: S_EF50.start - 0.3, tone: "danger" },
    { id: "t-moore", text: "BRIDGE CREEK–MOORE (486 KM/H)", sub: "FASTEST WIND EVER MEASURED ON EARTH", at: L14.start + at(VO_TRACKS.L014, "Bridge"), until: L14.start + at(VO_TRACKS.L014, "Joplin") - 0.3, tone: "danger" },
    { id: "t-joplin", text: "JOPLIN 2011 ($2.8B RECORD)", sub: "NOW $3.4B · BELOW TYPHOON TIP (813 hPa)", at: L14.start + at(VO_TRACKS.L014, "Joplin"), until: ACT2_DURATION, tone: "pink" },
  ], []);

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt >= S_EF50.start + 4) {
      const sn = snapAct2(tt);
      return {
        title: "CORE PRESSURE VS. TYPHOON TIP",
        leftLabel: `CORE: ${Math.round(sn.pCoreHpa)} hPa`,
        rightLabel: "RECORD: 870 hPa",
        fill: Math.min(1, (1013 - sn.pCoreHpa) / 240),
        hot: sn.pCoreHpa < 870,
      };
    }
    return null;
  };

  const cues = useMemo<Cue[]>(() => [
    blipCue(S_EF25.start + 1.0),
    { src: "sfx/v002_wood_rip.mp3", at: S_EF25.start + 4.5, vol: 0.72, len: 4 },
    blipCue(S_EF30.start + 1.5),
    { src: "sfx/v002_near_miss_metal.mp3", at: Math.max(0, FACADE_NM_AT - 0.35), vol: 1.0, rate: 0.85, len: 2.5 },
    blipCue(S_EF42.start + 8.5),
    { src: "sfx/v001_land_huge.mp3", at: S_EF50.start + 1.5, vol: 0.65, len: 4 },
    blipCue(L14.start + at(VO_TRACKS.L014, "Bridge")),
    blipCue(L14.start + at(VO_TRACKS.L014, "Joplin")),
  ], []);

  const voiceActive = useMemo(() => isSpeaking(ACT2_SEQ.lines), []);
  const sunExtent = 95 + (t / ACT2_DURATION) * 95;

  if (!sim) return <AbsoluteFill style={{ background: "#1d2a3d" }} />;

  return (
    <AbsoluteFill style={{ backgroundColor: "#1d2a3d" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <FrameKick />
        <PerspectiveCamera
          makeDefault
          fov={52}
          near={0.15}
          far={25000}
          position={camPos}
          onUpdate={(c) => c.lookAt(camLook[0], camLook[1], camLook[2])}
        />
        <SandboxCityBackdrop detail={false} focus={[cx[0], 0, cx[1]]} storm={storm} sunExtent={sunExtent} />
        <DestructiblePieces sim={sim} t={simT} />
        <TornadoFX center={cx} coreRadius={rCore} windSpeed={wSpd} height={fH} t={simT} theme="storm" />
        <NearMissLayer events={ACT2_NEAR_MISSES} camPos={camPos} camLook={camLook} t={t} />
        <PostFX ao={0} jitter={0} strength={0.17} threshold={0.93} radius={0.34} />
      </ThreeCanvas>

      <V002Hud
        t={t}
        chapter="ACT 2 · DOWNTOWN HOLLOWED"
        snap={snapAct2}
        lines={ACT2_SEQ.lines}
        tags={tags}
        gauge={gauge}
      />

      <V002Voice lines={ACT2_SEQ.lines} />
      <SoundBed
        music={[{ src: "music/v002_storm_bed.mp3", from: 0, to: ACT2_DURATION, vol: 1.0, fade: 1.0 }]}
        altitude={(tt) => 12 + (tt / ACT2_DURATION) * 125}
        speed={(tt) => vortexWind(tt + PRE_ROLL) * 2.1}
        space="none"
        cues={cues}
        voiceActive={voiceActive}
        musicVol={0.22}
      />
      <Audio
        src={staticFile("sfx/v002_tornado_roar.mp3")}
        loop
        volume={(f) => {
          const tt = f / fps;
          const base = 0.34 + (tt / ACT2_DURATION) * 0.22;
          return voiceActive(tt) ? base * 0.62 : base;
        }}
      />
    </AbsoluteFill>
  );
};
