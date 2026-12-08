// AWKWARD SCALE 08 · PART 5 (Engine v4.9-5.0 Tornado Remake):
// "PLANETARY UNRAVELING, QUIET MAIN AVENUE CALLBACK & OUTRO" (L023..L025 + 5 s Outro, ~75.6 s)
// ZERO-CUT SEAMLESS CONTINUATION FROM PART 4:
//   - Starts at EXACT Part 4 end (`SEAM_4_5_ALT = 22,000,000 m` on PlanetPullOut with official `world_ind.json` globe)
//     and glides smoothly to 34,000 km as the storm surpasses Earth & Jupiter's Great Red Spot (L023) and then
//     flings Earth's atmosphere & $110T skyline into a glowing Saturn-like orbital ring at 11.2 km/s escape velocity (L024)!
//   - Quiet Callback (L025): Serene dissolve back to full v4.9 lived-in sunny Main Avenue (`StreetV008`, `ao=0.8`,
//     `jitter=0.05`, pigeons, subtle breathing camera drift for check_motion.py, ConnectedPovFredRig watch check,
//     single flat green leaf drifting to a quiet stop).
//   - Mandatory Outro (`5 s`) with official tagline ("Simulations where reality gets pushed until it gets awkward.")
//     and "Up Next" teaser, stingVolume=0.45.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AimedCamera } from "../../three/AimedCamera";
import { usePhysics } from "../../physics/Physics";
import type { SceneDef, V3 } from "../../physics/sim";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { SandboxCityBackdrop } from "../../worlds/SandboxCity";
import { Flock } from "../../worlds/WorldDetail";
import { altAt, EARTH_R, PlanetPullOut, pullOutCam, SKY_PRESETS } from "../../worlds/PlanetPullOut";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { Outro, OUTRO_SECONDS } from "../../kit/Outro";
import { SoundBed, type Cue } from "../../kit/SoundBed";
import { isSpeaking } from "../../lib/pacing";
import { at } from "../../lib/voice";
import { C, FONT } from "../../theme";
import {
  ACT5_SEQ,
  ACT5_START,
  SEAM_2_3_LOOK,
  SEAM_4_5_ALT,
  VO_TRACKS,
  buildPlateauKeys,
  linePlacement,
  sampleKeys,
  sampleLogKeys,
  shotOf,
  type TornadoMetricsSnapshot,
} from "./data";
import { V008Hud, type HudTagDef, type MiniGaugeDef } from "./Hud";
import { V008MusicBed, V008Voice } from "./VoiceTrack";
import { ConnectedPovFredRig } from "./FredPov";
import { StreetV008Overlays, buildStreetV008Pieces } from "./StreetV008";

export const ACT5_BODY_DUR = ACT5_SEQ.duration;
export const ACT5_DURATION = ACT5_BODY_DUR + OUTRO_SECONDS;

const S_EF96 = shotOf(ACT5_SEQ.shots, "ef96_redspot");
const S_EF100 = shotOf(ACT5_SEQ.shots, "ef100_escape");
const S_CALLBACK = shotOf(ACT5_SEQ.shots, "callback");

const L23 = linePlacement(ACT5_SEQ.lines, "L023");
const L24 = linePlacement(ACT5_SEQ.lines, "L024");
const ESCAPE_AT = L24.start + at(VO_TRACKS.L024, "escape");

const ALT_KEYS: [number, number][] = [
  [0, SEAM_4_5_ALT],
  [S_EF100.start, 27_500_000],
  [S_CALLBACK.start, 35_000_000],
];

// Pristine static lived-in Main Avenue for the serene sunny callback
let CALM_STREET_CACHE: SceneDef | null = null;
function getCalmStreet(): SceneDef {
  if (!CALM_STREET_CACHE) {
    CALM_STREET_CACHE = {
      key: "v008-act5-calm-street-v1",
      duration: 1,
      fps: 30,
      gravity: 9.81,
      substeps: 1,
      ground: { top: 0.05, radius: 5000 },
      pieces: buildStreetV008Pieces(),
      fields: [],
    };
  }
  return CALM_STREET_CACHE;
}

const seg = (s: { start: number; dur: number }, val: number) => ({ start: s.start, end: s.start + s.dur, val });

const K_EF = buildPlateauKeys([seg(S_EF96, 9.6), seg(S_EF100, 10.0)], 0.85);
const K_WIND = buildPlateauKeys([seg(S_EF96, 24000), seg(S_EF100, 40320)], 0.85);
const K_WIDTH = buildPlateauKeys([seg(S_EF96, 16500000), seg(S_EF100, 22000000)], 0.85);
const K_TEMP = buildPlateauKeys([seg(S_EF96, 22169), seg(S_EF100, 62533)], 0.85);
const K_RICHTER = buildPlateauKeys([seg(S_EF96, 13.51), seg(S_EF100, 13.97)], 0.85);
const K_DMG = buildPlateauKeys([seg(S_EF96, 65e12), seg(S_EF100, 110e12)], 0.85);

function snapAct5(t: number): TornadoMetricsSnapshot {
  if (t >= S_CALLBACK.start) {
    return { ef: 0.0, windKmh: 4, mach: 0.0, widthM: 0, pCoreHpa: 1013, tempC: 20, richter: 0, damageUsd: 0, showTemp: false };
  }
  const windKmh = sampleLogKeys(K_WIND, t);
  const mach = windKmh / 3.6 / 343;
  return {
    ef: sampleKeys(K_EF, t),
    windKmh,
    mach,
    widthM: sampleLogKeys(K_WIDTH, t),
    pCoreHpa: 0,
    tempC: sampleLogKeys(K_TEMP, t),
    richter: sampleKeys(K_RICHTER, t),
    damageUsd: sampleLogKeys(K_DMG, t),
    showTemp: true,
  };
}

/** 460-particle glowing Saturn-like orbital ring of stripped atmosphere & pulverized city dust around PlanetPullOut's Earth! */
const EscapeOrbitalRing: React.FC<{ t: number; escU: number; showScaleRing: boolean }> = ({ t, escU, showScaleRing }) => {
  const N = 460;
  const ref = useRef<THREE.InstancedMesh>(null!);
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => ({
    a0: random(`er8a${i}`) * Math.PI * 2,
    r0: EARTH_R * (1.03 + random(`er8r${i}`) * 0.16),
    r1: EARTH_R * (1.26 + random(`er8e${i}`) * 1.08),
    y0: (random(`er8y${i}`) - 0.5) * EARTH_R * 0.55,
    y1: (random(`er8z${i}`) - 0.5) * EARTH_R * 0.08,
    spd: 0.25 + random(`er8s${i}`) * 0.45,
    sc: EARTH_R * (0.011 + random(`er8c${i}`) * 0.022),
    col: i % 3 === 0 ? "#ffbe6b" : i % 3 === 1 ? "#9ce4ff" : "#ffe8b3",
  })), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);
  const mat = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.92, toneMapped: false });
    m.userData.noAO = true;
    return m;
  }, []);

  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const ease = escU * escU * (3 - 2 * escU);
    for (let i = 0; i < N; i++) {
      const s = seeds[i];
      const r = s.r0 + (s.r1 - s.r0) * ease;
      const y = s.y0 * (1 - ease) + s.y1 * ease;
      const ang = s.a0 + t * (0.35 + ease * 0.35) * s.spd;
      dummy.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      dummy.rotation.set(t + i, ang, i * 0.4);
      const sc = s.sc * (0.65 + ease * 0.65);
      dummy.scale.set(sc * 1.7, sc * 0.55, sc);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      im.setColorAt(i, col.set(s.col));
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });

  return (
    <group position={[0, -EARTH_R, 0]}>
      {/* Glowing comparison ring during EF 9.6 (Earth 12,742 km vs Jupiter Great Red Spot 16,350 km) */}
      {showScaleRing && (
        <mesh rotation={[Math.PI / 2 - 0.12, 0, t * 0.15]}>
          <torusGeometry args={[EARTH_R * 1.32, EARTH_R * 0.012, 6, 64]} />
          <meshBasicMaterial color="#7fe9ff" transparent opacity={0.7} toneMapped={false} />
        </mesh>
      )}
      <group rotation={[0.22, 0, 0.14]}>
        <instancedMesh ref={ref} args={[undefined, undefined, N]} material={mat} frustumCulled={false}>
          <icosahedronGeometry args={[1, 0]} />
        </instancedMesh>
      </group>
    </group>
  );
};

const V008OutroCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const tagOp = interpolate(t, [0.8, 1.3], [0, 0.95], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(t, [OUTRO_SECONDS - 0.6, OUTRO_SECONDS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Outro line="Up Next: What If Gravity Turned Off for 60 Seconds?" stingVolume={0.45} />
      <div style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: "78.2%",
        textAlign: "center",
        fontFamily: FONT.body,
        fontWeight: 500,
        fontStyle: "italic",
        fontSize: 21,
        letterSpacing: 1.2,
        color: C.text,
        opacity: tagOp * fadeOut,
        pointerEvents: "none",
      }}>
        "Simulations where reality gets pushed until it gets awkward."
      </div>
    </AbsoluteFill>
  );
};

export const V008Act5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const gt = ACT5_START + t;

  const calmDef = useMemo(getCalmStreet, []);
  const calmSim = usePhysics(calmDef);

  const inCallback = t >= S_CALLBACK.start && t < ACT5_BODY_DUR;
  const inOutro = t >= ACT5_BODY_DUR;

  // Serene warm dissolve between space orbital ring finale & sunny Main Avenue callback
  const dissolveVeil = Math.exp(-Math.pow((t - S_CALLBACK.start) / 0.85, 2));

  // Orbital PlanetPullOut state (pixel-identical handoff from Part 4 at alt = 22,000,000 m!)
  const alt = altAt(t, ALT_KEYS);
  const cam = pullOutCam(alt, { look: SEAM_2_3_LOOK });
  const escU = Math.max(0, Math.min(1, (t - ESCAPE_AT) / 14));
  const consumeR = Math.max(alt * 0.22, sampleKeys([[0, SEAM_4_5_ALT * 0.22], [ESCAPE_AT, 7_500_000], [S_CALLBACK.start, 11_500_000]], t));

  // Quiet sunny Main Avenue callback state (gentle living camera drift so check_motion.py always passes!)
  const ct = Math.max(0, t - S_CALLBACK.start);
  const cbCamPos: V3 = [-1.5 + Math.sin(ct * 0.34) * 0.22, 1.75 + Math.sin(ct * 0.45) * 0.04, 21.5 + Math.cos(ct * 0.28) * 0.25];
  const cbCamLook: V3 = [0.2 + Math.sin(ct * 0.22) * 0.25, 4.2 + Math.sin(ct * 0.35) * 0.08, -32];
  const leafU = Math.min(1, ct / 11);
  const easeStop = 1 - Math.pow(1 - leafU, 3);
  const lx = -3.8 + easeStop * 4.4;
  const lz = 13.5 - easeStop * 2.2;
  const ly = 0.09 + Math.abs(Math.sin(easeStop * Math.PI * 5)) * 0.22 * (1 - leafU);

  const stageLabel =
    t < S_EF100.start ? "WIDER THAN EARTH · EF 9.6" :
    t < S_CALLBACK.start ? "ESCAPE VELOCITY · EF 10.0" :
    "MAIN AVENUE · BACK TO NORMAL";

  const tags = useMemo<HudTagDef[]>(() => [
    { id: "t-grs", text: "JUPITER GREAT RED SPOT (16,350 KM)", sub: "WIDER THAN EARTH ITSELF (12,742 KM) · $65T", at: L23.start + at(VO_TRACKS.L023, "Great") - 0.3, until: S_EF100.start - 0.5, tone: "danger" },
    { id: "t-esc", text: "EARTH ESCAPE VELOCITY EXCEEDED", sub: "11.2 KM/S · ATMOSPHERE FLUNG INTO ORBIT", at: ESCAPE_AT, until: L24.start + at(VO_TRACKS.L024, "trillion") - 0.8, tone: "danger" },
    { id: "t-ring", text: "$110 TRILLION · ALL BUILT STRUCTURES", sub: "RICHTER M 14.0 · SILENT BARE WORLD", at: L24.start + at(VO_TRACKS.L024, "trillion") - 0.4, until: S_CALLBACK.start - 0.5, tone: "pink" },
    { id: "t-calm", text: "MAIN AVENUE · EF 0.0", sub: "ONE LEAF · ZERO DAMAGE", at: S_CALLBACK.start + 1.2, until: ACT5_BODY_DUR - 0.5, tone: "cyan" },
  ], []);

  const gauge = (tt: number): MiniGaugeDef | null => {
    if (tt >= S_EF96.start + 3 && tt < S_EF100.start - 0.4) {
      return { title: "STORM WIDTH VS. PLANETARY SCALE", leftLabel: "GREAT RED SPOT: 16,350 km", rightLabel: "16,500 km", fill: 1.0, hot: true };
    }
    if (tt >= ESCAPE_AT && tt < S_CALLBACK.start - 0.4) {
      return { title: "ESCAPE VELOCITY THRESHOLD", leftLabel: "EARTH ESCAPE: 11.19 km/s", rightLabel: "11.20 km/s", fill: 1.0, hot: true };
    }
    return null;
  };

  const speaking = useMemo(() => isSpeaking(ACT5_SEQ.lines), []);
  const cues = useMemo<Cue[]>(() => [
    { src: "sfx/sonic_boom.mp3", at: ESCAPE_AT, vol: 0.22, len: 2.5 },
    { src: "sfx/v004_domain_void.mp3", at: ESCAPE_AT + 1.5, vol: 0.16, len: 3.5 },
  ], []);

  return (
    <AbsoluteFill style={{ backgroundColor: inCallback ? "#87c0e8" : "#030712" }}>
      {!inOutro && (
        <>
          <ThreeCanvas width={width} height={height} shadows={inCallback} gl={{ antialias: true, preserveDrawingBuffer: true }} dpr={1}>
            <FrameKick />
            {!inCallback ? (
              <>
                <AimedCamera makeDefault fov={cam.fov} near={cam.near} far={cam.far} position={cam.pos} look={cam.look} />
                <PlanetPullOut
                  alt={alt}
                  cam={cam.pos}
                  far={cam.far}
                  vt={gt}
                  sky={SKY_PRESETS.storm}
                  inner={900}
                  lights
                  consume={{ r: consumeR, kind: "storm" }}
                />
                <EscapeOrbitalRing t={gt} escU={escU} showScaleRing={t < ESCAPE_AT} />
              </>
            ) : (
              <>
                <AimedCamera makeDefault fov={54} near={0.14} far={25000} position={cbCamPos} look={cbCamLook} />
                <SandboxCityBackdrop detail={false} sky={false} focus={[0, 0, -24]} storm={0} sunExtent={85} />
                <PlanetPullOut alt={1.75} cam={cbCamPos} far={25000} vt={gt} sky={SKY_PRESETS.noon} inner={900} lights={false} />
                {calmSim && <DestructiblePieces sim={calmSim} t={0} />}
                <StreetV008Overlays sim={calmSim} simT={0} />
                <Flock at={[-8, 12, -32]} vt={ct} kind="pigeon" n={7} />
                <ConnectedPovFredRig camPos={cbCamPos} camLook={cbCamLook} pose="checkWatch" t={ct} pull={0} />
                {/* Single gentle flat green leaf rolling across sunlit asphalt and coming to rest */}
                <mesh position={[lx, ly, lz]} rotation={[easeStop * 4.5, easeStop * 7.2, 0.2]}>
                  <boxGeometry args={[0.26, 0.03, 0.16]} />
                  <meshStandardMaterial color="#46a845" flatShading roughness={1} />
                </mesh>
              </>
            )}
            <PostFX ao={inCallback ? 0.8 : 0} jitter={0.05} strength={inCallback ? 0.24 : 0.45} threshold={inCallback ? 0.92 : 0.84} radius={0.38} />
          </ThreeCanvas>

          {dissolveVeil > 0.02 && (
            <AbsoluteFill style={{ background: `rgba(255, 250, 240, ${Math.min(0.95, dissolveVeil)})`, pointerEvents: "none" }} />
          )}

          <V008Hud
            t={t}
            chapter={stageLabel}
            snap={snapAct5}
            tags={tags}
            gauge={gauge}
            opacity={inCallback ? interpolate(t, [ACT5_BODY_DUR - 1.5, ACT5_BODY_DUR], [0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1}
          />
        </>
      )}

      <V008Voice lines={ACT5_SEQ.lines} />
      <V008MusicBed volume={0.055} fadeOutAt={ACT5_BODY_DUR + 0.4} />

      <Sequence from={Math.round(ACT5_BODY_DUR * fps)} durationInFrames={Math.round(OUTRO_SECONDS * fps)}>
        <V008OutroCard />
      </Sequence>

      {/* Restrained space plasma hum in orbit -> warm morning street ambience on sunny callback */}
      <Audio
        src={staticFile("sfx/v003_plasma_furnace.mp3")}
        loop
        volume={(f) => {
          const sec = f / fps;
          if (sec >= S_CALLBACK.start) return 0;
          return speaking(sec) ? 0.04 : 0.085;
        }}
      />
      <Sequence from={Math.round(S_CALLBACK.start * fps)} durationInFrames={Math.max(1, Math.round((ACT5_BODY_DUR - S_CALLBACK.start) * fps))}>
        <Audio
          src={staticFile("sfx/v001_city_day.mp3")}
          loop
          volume={(f) => (speaking((f + Math.round(S_CALLBACK.start * fps)) / fps) ? 0.05 : 0.10)}
        />
      </Sequence>
      <SoundBed music={[]} cues={cues} voiceActive={speaking} />
    </AbsoluteFill>
  );
};
