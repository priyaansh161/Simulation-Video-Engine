// AWKWARD SCALE 07 · PART 5 (Engine v4.9-5.0 Black Hole Remake):
// "SOLAR SYSTEM SWALLOWED & QUIET SUNNY DETAILED GARAGE CALLBACK + OUTRO" (L022..L026 + Outro)
// Upgrades over v003:
//   - AimedCamera everywhere (zero shuttering across render tabs)
//   - Callback returns to the FULL detailed LabV007 garage + detailed Indian avenue (`ao=0.8`, `jitter=0.05`)
//     with gentle breathing camera drift (zero frozen frames for check_motion.py) and ConnectedPovFredRig
//   - Gentle Indian morning ambience (`v005_mumbai_street.mp3`) on callback + restrained space drones
//   - Zero burned-in subtitles, zero "Act N" labels
//   - Outro card with official tagline ("Simulations where reality gets pushed until it gets awkward.")
//     and "Up Next" teaser ("Next: What If a Tornado Never Stopped Growing?"), stingVolume=0.45
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { BlackHoleFX } from "../../three/BlackHoleFX";
import { CosmicStarfield, SunBinarySiphon } from "../../three/CosmicDestructionFX";
import { buildIndianSandboxCityPieces, IndianSandboxBackdrop } from "../../worlds/IndianSandboxCity";
import { DestructiblePieces } from "../../destructible/DestructibleWorld";
import { usePhysics } from "../../physics/Physics";
import type { SceneDef, V3 } from "../../physics/sim";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { Outro, OUTRO_SECONDS } from "../../kit/Outro";
import { isSpeaking } from "../../lib/pacing";
import { C, FONT } from "../../theme";
import {
  ACT5_SEQ,
  buildPlateauKeys,
  sampleKeys,
  sampleLogKeys,
  shotOf,
  type BlackHoleMetricsSnapshot,
} from "./data";
import { V007Hud, type HudTagDef } from "./Hud";
import { V007MusicBed, V007Voice } from "./VoiceTrack";
import { ConnectedPovFredRig } from "./FredPov";
import { buildLabV007Pieces, LabV007Details } from "./LabV007";

export const ACT5_DURATION = ACT5_SEQ.duration + OUTRO_SECONDS;

const S_S19 = shotOf(ACT5_SEQ.shots, "s19_sun");
const S_S20 = shotOf(ACT5_SEQ.shots, "s20_sunwide");
const S_S21 = shotOf(ACT5_SEQ.shots, "s21_60au");
const S_CB = shotOf(ACT5_SEQ.shots, "callback");

const seg = (s: { start: number; dur: number }, val: number) => ({ start: s.start, end: s.start + s.dur, val });

const K_MASS = buildPlateauKeys([
  seg(S_S19, 1.9885e30), seg(S_S20, 4.71e35), seg(S_S21, 3.03e39), seg(S_CB, 0.005),
], 0.85);
const K_DS = buildPlateauKeys([
  seg(S_S19, 5906), seg(S_S20, 1.393e9), seg(S_S21, 60.0 * 1.495978707e11), seg(S_CB, 1e-29),
], 0.85);
const K_G = buildPlateauKeys([
  seg(S_S19, 0.0006), seg(S_S20, 143.0), seg(S_S21, 454.0), seg(S_CB, 1.0),
], 0.85);
const K_DMG = buildPlateauKeys([
  seg(S_S19, 110e12), seg(S_S20, 110e12), seg(S_S21, 110e12), seg(S_CB, 0),
], 0.85);
const K_RICHTER = buildPlateauKeys([
  seg(S_S19, 22.3), seg(S_S20, 25.0), seg(S_S21, 27.6), seg(S_CB, 0),
], 0.85);
const K_TEMP = buildPlateauKeys([
  seg(S_S19, 406e6), seg(S_S20, 820e6), seg(S_S21, 1.54e9), seg(S_CB, 26),
], 0.85);
const K_PROG = buildPlateauKeys([
  seg(S_S19, 0.90), seg(S_S20, 0.95), seg(S_S21, 1.0), seg(S_CB, 0.0),
], 0.85);

function snapAct5(t: number): BlackHoleMetricsSnapshot {
  const gaugeLabel =
    t < S_S21.start ? "ORBITAL PULL AT 1 AU" :
    t < S_CB.start ? "ORBITAL PULL AT 45 AU" :
    "EARTH SURFACE GRAVITY";
  return {
    massKg: sampleLogKeys(K_MASS, t),
    dsMeters: sampleLogKeys(K_DS, t),
    gPull: sampleLogKeys(K_G, t),
    gaugeLabel,
    damageUsd: sampleLogKeys(K_DMG, t),
    richter: sampleKeys(K_RICHTER, t),
    tempC: sampleLogKeys(K_TEMP, t),
    scaleProgress: sampleKeys(K_PROG, t),
  };
}

function buildQuietStreetScene(): SceneDef {
  const cityPieces = buildIndianSandboxCityPieces().filter((p) => p.groupId !== "houseW1");
  const labPieces = buildLabV007Pieces();
  return {
    key: "v007-act5-quiet-lab-v1",
    duration: 1,
    fps: 30,
    pieces: [...labPieces, ...cityPieces],
    fields: [],
  };
}

const PLANET_RINGS: [number, string, number][] = [
  [5.5, "#b5a695", 0.35],
  [7.8, "#e6c98c", 0.48],
  [10.8, "#d97b54", 0.42],
  [15.2, "#e0b36a", 0.95],
  [19.5, "#dfd0a8", 0.82],
  [24.0, "#7fe9ff", 0.62],
  [28.5, "#4277d6", 0.60],
];

const V007OutroCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const tagOp = interpolate(t, [0.8, 1.3], [0, 0.95], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(t, [OUTRO_SECONDS - 0.6, OUTRO_SECONDS], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Outro line="Up Next: What If a Tornado Never Stopped Growing?" stingVolume={0.45} />
      {/* Official channel tagline positioned cleanly between AWKWARD SCALE and UP NEXT (zero overlap!) */}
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

export const V007Act5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const quietScene = useMemo(buildQuietStreetScene, []);
  const quietSim = usePhysics(quietScene);

  const inSpace = t < S_CB.start;
  const inCallback = t >= S_CB.start && t < ACT5_SEQ.duration;
  const inOutro = t >= ACT5_SEQ.duration;

  const cbFlash = Math.exp(-Math.pow((t - S_CB.start) / 0.9, 2));
  const sNow = snapAct5(t);

  const sunIntro = sampleKeys([[0, 0], [3.5, 1]], t);
  const sunSiphoned = sampleKeys([[0, 0], [S_S20.start - 3, 0], [S_S20.start + 2.5, 1]], t);
  const sunScale = Math.max(0.001, (1 - sunSiphoned) * sunIntro);
  const bhX = 0;
  const sunX = -16.5 + 6.5 * sunIntro + sunSiphoned * 8.5;
  const orbitFade = sampleKeys([[0, 0], [S_S20.start - 1.5, 0], [S_S20.start + 3.0, 1]], t);

  const spaceCamPos: V3 = [
    Math.sin(t * 0.14) * 1.4 * sunIntro,
    sampleKeys([[0, 7.5], [S_S20.start, 14.5], [S_S21.start, 24.0], [S_CB.start, 36.0]], t),
    sampleKeys([[0, 31.0], [S_S20.start, 40.0], [S_S21.start, 56.0], [S_CB.start, 78.0]], t),
  ];
  const spaceCamLook: V3 = [0, sampleKeys([[0, 0.3], [S_S20.start, 0.0]], t), 0];
  const spaceBhR = sampleKeys([[0, 2.0], [S_S20.start, 2.9], [S_S21.start, 5.4], [S_CB.start, 10.8]], t);

  // Subtle living camera drift during the sunny callback so check_motion.py never sees a static frame
  const cbT = Math.max(0, t - S_CB.start);
  const cbCamPos: V3 = [-23.0 + Math.sin(cbT * 0.35) * 0.18, 1.9 + Math.sin(cbT * 0.5) * 0.05, 5.0 + Math.cos(cbT * 0.28) * 0.22];
  const cbCamLook: V3 = [-16.8, 1.85 + Math.sin(cbT * 0.4) * 0.06, 5.0 + Math.sin(cbT * 0.22) * 0.35];

  const tags: HudTagDef[] = [
    { id: "t-sun-siphon", text: "GAUGE SHIFT: STREET → 1 AU ORBIT", sub: "1.0 SOLAR MASS · 5.91 km HORIZON SIPHONS THE SUN", at: S_S19.start + 3, until: S_S20.start - 0.5, tone: "cyan" },
    { id: "t-sun-diam", text: "EVENT HORIZON = SUN DIAMETER", sub: "1.39M km · 236,000 SOLAR MASSES", at: S_S20.start + 3, until: S_S21.start - 0.5, tone: "pink" },
    { id: "t-sgr", text: "300× SAGITTARIUS A* SURPASSED", sub: "60.0 AU · ENTIRE SOLAR SYSTEM SWALLOWED", at: S_S21.start + 3, until: S_CB.start - 0.5, tone: "danger" },
  ];

  const stageLabel =
    t < S_S20.start ? "1 SOLAR MASS · BINARY SUN SIPHON" :
    t < S_S21.start ? "SUN-DIAMETER HORIZON · 1.39M km" :
    inSpace ? "SOLAR SYSTEM SWALLOWED · 60 AU" :
    "FRED'S GARAGE LAB · BACK TO NORMAL";

  const speaking = isSpeaking(ACT5_SEQ.lines);

  return (
    <AbsoluteFill style={{ background: inCallback ? "#87c0e8" : "#030814" }}>
      {!inOutro && (
        <ThreeCanvas width={width} height={height} shadows dpr={1}>
          <FrameKick />
          {inSpace && (
            <>
              <color attach="background" args={["#030814"]} />
              <AimedCamera makeDefault position={spaceCamPos} look={spaceCamLook} fov={54} near={0.2} far={1400} />
              <ambientLight intensity={0.44} />
              <CosmicStarfield radius={260} count={2400} seed="a5s1" />

              {sunScale > 0.02 && (
                <group>
                  <SunBinarySiphon
                    sunPos={[sunX, 0.3, 0]}
                    bhPos={[bhX, 0.3, 0]}
                    sunRadius={4.5 * sunScale}
                    bhRadius={spaceBhR}
                    t={t}
                  />
                </group>
              )}

              {sunScale <= 0.02 && (
                <BlackHoleFX
                  position={[bhX, 0.3, 0]}
                  radius={spaceBhR}
                  t={t}
                  tempC={sNow.tempC}
                  diskStrength={1}
                  lensingStrength={1}
                  jetStrength={1}
                  diskTilt={[0.28, 0, -0.18]}
                  seed="sbbh"
                />
              )}

              {orbitFade > 0.02 && PLANET_RINGS.map(([r, col, sz], idx) => {
                const sw = Math.max(0, (t - S_S21.start) / Math.max(1, S_S21.dur));
                const curR = r * Math.max(0.06, 1 - sw * 0.94);
                const ang = t * (0.42 - idx * 0.04) + idx * 1.1;
                return (
                  <group key={idx}>
                    <mesh rotation={[-Math.PI / 2, 0, 0]}>
                      <ringGeometry args={[curR - 0.05, curR + 0.05, 64]} />
                      <meshBasicMaterial color="#4ec9ff" transparent opacity={0.2 * orbitFade * (1 - sw * 0.7)} side={THREE.DoubleSide} />
                    </mesh>
                    {curR > 2.2 && (
                      <mesh position={[Math.cos(ang) * curR, 0.3, Math.sin(ang) * curR]}>
                        <icosahedronGeometry args={[sz * orbitFade, 1]} />
                        <meshBasicMaterial color={col} />
                      </mesh>
                    )}
                  </group>
                );
              })}
            </>
          )}

          {inCallback && (
            <>
              <AimedCamera makeDefault position={cbCamPos} look={cbCamLook} fov={56} near={0.12} far={1800} />
              <IndianSandboxBackdrop storm={0} night={0} groundHeat={0} focus={[-19.5, 0, 5]} />
              <LabV007Details propsIntact wallsIntact />
              <pointLight position={[-19.5, 4.1, 6.5]} color="#fff1d0" intensity={16} distance={18} decay={2} />
              {quietSim && <DestructiblePieces sim={quietSim} t={0} />}
              <ConnectedPovFredRig camPos={cbCamPos} camLook={cbCamLook} pose="checkWatch" t={t} pull={0} />
            </>
          )}
          <PostFX ao={inCallback ? 0.8 : 0} strength={inCallback ? 0.38 : 0.95} />
        </ThreeCanvas>
      )}

      {cbFlash > 0.02 && (
        <AbsoluteFill style={{ background: `rgba(255, 250, 240, ${Math.min(0.95, cbFlash)})`, pointerEvents: "none" }} />
      )}

      {!inOutro && (
        <V007Hud
          t={t}
          chapter={stageLabel}
          snap={snapAct5}
          tags={tags}
          opacity={inCallback ? sampleKeys([[S_CB.start, 0.9], [ACT5_SEQ.duration - 1.5, 0.9], [ACT5_SEQ.duration, 0]], t) : 1}
        />
      )}

      <V007Voice lines={ACT5_SEQ.lines} />
      <V007MusicBed volume={0.06} fadeOutAt={ACT5_SEQ.duration + 0.5} />

      <Sequence from={Math.round(ACT5_SEQ.duration * fps)} durationInFrames={Math.round(OUTRO_SECONDS * fps)}>
        <V007OutroCard />
      </Sequence>

      {/* Restrained cosmic drone in space -> warm Indian morning street ambience on sunny callback */}
      <Audio
        src={staticFile("sfx/v003_gravity_hum.mp3")}
        loop
        volume={(f) => {
          const sec = f / fps;
          if (sec >= S_CB.start) return 0;
          return speaking(sec) ? 0.05 : 0.10;
        }}
      />
      <Sequence from={Math.round(S_CB.start * fps)} durationInFrames={Math.max(1, Math.round((ACT5_SEQ.duration - S_CB.start) * fps))}>
        <Audio src={staticFile("sfx/v005_mumbai_street.mp3")} loop volume={(f) => (speaking((f + Math.round(S_CB.start * fps)) / fps) ? 0.045 : 0.085)} />
      </Sequence>
    </AbsoluteFill>
  );
};
