// Act 4 (5:27–7:03, 96 s): 18.00 g -> 24.00 g — Expanding Hill Sphere, Incoming Asteroids, Moon Plunge & Roche Limit Shatter into Rings!
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../../three/AimedCamera";
import { PAL, flatMat } from "../../three/Flat";
import { PostFX } from "../../three/PostFX";
import { FrameKick, Stars } from "../../three/SpaceKit";
import { SoundBed, blipCue, boomCue, impactCue, type Cue } from "../../kit/SoundBed";
import { shakeOffset } from "../../three/Impact";
import { ACTS, clamp, kSmooth, lerp, smoothstep } from "./physics";
import { V003Hud } from "./Hud";
import { FlatSuperEarth, OrbitRing, ActFade } from "./PropsV3";
import { ActVoice, isVoiceActive } from "./voice";

/** Incoming flat-primitive asteroids curving into Earth's expanding Hill sphere (t = 4..32 s). */
const IncomingAsteroids: React.FC<{ t: number }> = ({ t }) => {
  const items = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        startAt: 3 + i * 2.1,
        dur: 3.6 + random(`ad${i}`) * 1.6,
        a0: random(`aa${i}`) * Math.PI * 2,
        y0: (random(`ay${i}`) - 0.5) * 90,
        r0: 155 + random(`ar${i}`) * 70,
        s: 1.4 + random(`as${i}`) * 2.0,
      })),
    []
  );
  return (
    <group>
      {items.map((a, i) => {
        const u = (t - a.startAt) / a.dur;
        if (u < 0 || u > 1.18) return null;
        if (u <= 1) {
          const r = lerp(a.r0, 31, u * u);
          const ang = a.a0 + u * 1.15;
          const x = Math.cos(ang) * r;
          const y = lerp(a.y0, a.y0 * 0.15, u);
          const z = Math.sin(ang) * r;
          return (
            <group key={i} position={[x, y, z]} rotation={[t * 2 + i, t * 1.5, i]}>
              <mesh material={flatMat(PAL.grey)}>
                <icosahedronGeometry args={[a.s, 0]} />
              </mesh>
              <mesh position={[0, 0, a.s * 1.4]}>
                <boxGeometry args={[a.s * 0.5, a.s * 0.5, a.s * 3.5]} />
                <meshBasicMaterial color="#ff9d42" transparent opacity={0.75} toneMapped={false} />
              </mesh>
            </group>
          );
        }
        // Bright impact flash on Earth's surface
        const fu = (u - 1) / 0.18;
        const ang = a.a0 + 1.15;
        return (
          <mesh key={i} position={[Math.cos(ang) * 32, a.y0 * 0.15, Math.sin(ang) * 32]} scale={1 + fu * 5}>
            <icosahedronGeometry args={[2.5, 0]} />
            <meshBasicMaterial color="#fff1c4" transparent opacity={1 - fu} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Flat-faceted Moon that dives across the Roche limit (t = 46..60 s), tidally stretches, and shatters into a sweeping ring! */
const ShatteringMoon: React.FC<{ t: number }> = ({ t }) => {
  // t < 26: distant Moon on normal orbit at right (+155, 10, -15)
  // t = 26..46: Moon orbit bends sharply inward
  // t = 46..60: +22 HOURS fast-forward — Moon dives to Roche limit (radius 74) and stretches
  // t >= 60: Moon fractures into 140 tumbling chunks that smear around Earth into the ring!
  const chunks = useMemo(
    () =>
      Array.from({ length: 140 }, (_, i) => ({
        angOff: (random(`ma${i}`) - 0.5) * 0.7,
        rOff: (random(`mr${i}`) - 0.5) * 24,
        yOff: (random(`my${i}`) - 0.5) * 10,
        spd: 0.7 + random(`ms${i}`) * 0.9,
        s: 0.9 + random(`mz${i}`) * 1.8,
        fall: i % 9 === 0, // ~15 chunks rain down onto Earth as glowing meteors!
      })),
    []
  );

  const diveU = smoothstep((t - 45) / 15); // 0 -> 1 from outer distance to Roche limit (r = 72)
  const shatterU = smoothstep((t - 60) / 22); // 0 -> 1 spreading into full planetary ring

  const moonAng = lerp(0.15, 1.35, diveU);
  const moonR = lerp(155, 72, diveU);
  const mx = Math.cos(moonAng) * moonR;
  const my = lerp(8, 2, diveU);
  const mz = Math.sin(moonAng) * moonR;

  // Tidal stretching right before Roche limit break
  const stretch = smoothstep((t - 53) / 7);

  return (
    <group>
      {/* Intact / stretching Moon before shatter completes */}
      {shatterU < 0.35 && (
        <group
          position={[mx, my, mz]}
          rotation={[0, -moonAng, 0]}
          scale={[1 + stretch * 1.15, 1 - stretch * 0.25, 1 - stretch * 0.25]}
        >
          <mesh material={flatMat("#b9bcc2")}>
            <icosahedronGeometry args={[12 * (1 - shatterU * 1.8), 1]} />
          </mesh>
          {/* Glowing tidal fracture seams right at the Roche limit */}
          {stretch > 0.15 && (
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[12.2 * (1 - shatterU * 1.8), 0.75 * stretch, 4, 16]} />
              <meshBasicMaterial color="#ff6a3d" transparent opacity={stretch} toneMapped={false} />
            </mesh>
          )}
        </group>
      )}

      {/* Shattered lunar debris streaming into a glowing ring + stray meteor rain */}
      {t >= 59 && (
        <group rotation={[0.35, 0, -0.15]}>
          {chunks.map((ch, i) => {
            const dt = Math.max(0, t - 59);
            const spread = smoothstep(dt / 26);
            if (ch.fall) {
              const fu = clamp(dt / 8);
              const r = lerp(72, 31, fu * fu);
              const a = moonAng + fu * 1.2 + ch.angOff;
              if (fu >= 1) return null;
              return (
                <mesh key={i} position={[Math.cos(a) * r, lerp(my, ch.yOff * 0.4, fu), Math.sin(a) * r]} rotation={[dt * 4, i, dt * 3]}>
                  <boxGeometry args={[ch.s * 1.4, ch.s * 0.9, ch.s * 0.9]} />
                  <meshBasicMaterial color="#ff9d42" toneMapped={false} />
                </mesh>
              );
            }
            const a = moonAng + (ch.angOff + dt * 0.16 * ch.spd) * (0.2 + spread * 1.9);
            const r = lerp(72 + ch.rOff * 0.25, 62 + ch.rOff * 1.1, spread);
            const y = lerp(my + ch.yOff * 0.3, ch.yOff * 0.25, spread);
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * r, y, Math.sin(a) * r]}
                rotation={[dt * 2 + i, a, i * 0.5]}
                material={flatMat(i % 4 === 0 ? "#d9c29a" : "#9aa7b4")}
              >
                <boxGeometry args={[ch.s, ch.s * 0.7, ch.s * 0.85]} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

export const Act4MoonFalls: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps; // 0..96 s (master 327..423 s)
  const tVideo = ACTS.act4.from + t;
  const k = kSmooth(tVideo);

  const cues: Cue[] = useMemo(() => {
    const out: Cue[] = [];
    for (let i = 1; i <= 24; i++) {
      out.push({ src: "sfx/counter_tick.mp3", at: i * 4, vol: i % 4 === 0 ? 0.5 : 0.28, len: 0.6 });
    }
    out.push(
      blipCue(5),
      impactCue(9.2, 5e8),
      impactCue(15.4, 8e8),
      blipCue(28),
      { src: "sfx/earth_zoom.mp3", at: 45, vol: 0.75, len: 2.5 },
      boomCue(59.5),
      impactCue(64.0, 9e9),
      impactCue(67.2, 6e9)
    );
    return out;
  }, []);
  const voiceActive = useMemo(() => (s: number) => isVoiceActive(ACTS.act4.from + s), []);

  // Camera pans from Earth + Hill sphere (0..26 s) -> right toward the Moon (26..48 s) -> wide hero framing of Earth + shattering Moon ring (48..96 s)
  const panRight = smoothstep((t - 25) / 10) * (1 - smoothstep((t - 48) / 10));
  const widePull = smoothstep((t - 48) / 14);
  const sh = shakeOffset(t - 59.5, 1.8, 1.8);
  const camPos: [number, number, number] = [
    lerp(-40, 22, panRight) + lerp(0, -15, widePull) + sh[0],
    lerp(38, 68, widePull) + sh[1],
    lerp(165, 225, widePull) + sh[2],
  ];
  const camLook: [number, number, number] = [lerp(0, 78, panRight) * (1 - widePull * 0.8), 0, 0];

  // Visual ring builds up on Earth after Moon shatters (t = 65..90 s)
  const ringBuild = smoothstep((t - 65) / 22);
  // Hill sphere visual ring expands
  const hillR = lerp(115, 150, clamp(t / 35));
  // Roche limit visual ring grows slightly as Earth's mass increases
  const rocheR = lerp(66, 76, clamp(t / 96));

  const tag =
    t >= 4 && t < 26
      ? { text: "HILL SPHERE VOLUME ×20", sub: "VACUUMING NEAR-EARTH ASTEROIDS", at: 4, until: 26, tone: "cyan" as const }
      : t >= 27 && t < 45
        ? { text: "20 g · MOON ORBIT COLLAPSES", sub: "PERIGEE DROPS UNDER 10,000 km", at: 27, until: 45, tone: "danger" as const }
        : t >= 46 && t < 62
          ? { text: "ROCHE LIMIT BREACHED (53,000 km)", sub: "TIDAL FORCES TEAR THE MOON APART", at: 46, until: 62, tone: "danger" as const }
          : t >= 63
            ? { text: "EARTH GAINS SATURN-LIKE RINGS", sub: "SHATTERED LUNAR DEBRIS + METEOR RAIN", at: 63, until: 96, tone: "pink" as const }
            : undefined;

  const topBanner =
    t >= 45 && t <= 84
      ? { text: "+22 HRS · MOON FALL PROJECTION", tone: "danger" as const }
      : undefined;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <SoundBed
        sfxGain={0.3}
        music={[{ src: "music/v001_space.mp3", from: 0, to: ACTS.act4.dur, vol: 1.0, fade: 1.5 }]}
        altitude={() => 250000}
        space="space"
        cues={cues}
        voiceActive={voiceActive}
        musicVol={0.22}
      />
      <ActVoice actStartS={ACTS.act4.from} actDurS={ACTS.act4.dur} />

      <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <FrameKick />
        <color attach="background" args={["#02050d"]} />
        <AimedCamera makeDefault fov={48} near={0.5} far={60000} position={camPos} look={camLook} />
        <ambientLight intensity={0.42} />
        <directionalLight position={[260, 120, 140]} intensity={2.6} color="#fff2d6" />
        <directionalLight position={[-150, -50, -90]} intensity={0.55} color="#4e9eff" />
        <Stars count={2800} radius={22000} size={2.2} seed="v3a4" />

        <FlatSuperEarth position={[0, 0, 0]} radius={32} spin={t * 0.14} heat={lerp(0.72, 0.92, t / 96)} ringAmount={ringBuild} />

        {/* Glowing Hill sphere boundary (cyan) & Roche limit danger circle (coral) */}
        <OrbitRing radius={hillR} color="#7fe9ff" opacity={t < 42 ? 0.35 : 0.14} thickness={0.006} />
        <OrbitRing radius={rocheR} color="#ff5a6e" opacity={t >= 26 ? 0.65 : 0.2} thickness={0.01} rot={[Math.PI / 2 - 0.35, 0, 0.15]} />

        {/* Moon's collapsing orbital path indicator (t = 26..56 s) */}
        {t >= 26 && t <= 58 && (
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[lerp(0, 62, smoothstep((t - 28) / 14)), 0, 0]} scale={[1, lerp(1, 0.36, smoothstep((t - 28) / 14)), 1]}>
            <torusGeometry args={[155 * lerp(1, 0.58, smoothstep((t - 28) / 14)), 0.75, 4, 64]} />
            <meshBasicMaterial color="#7fe9ff" transparent opacity={0.55 * (1 - smoothstep((t - 52) / 6))} toneMapped={false} />
          </mesh>
        )}

        <IncomingAsteroids t={t} />
        <ShatteringMoon t={t} />
        <PostFX strength={0.38} threshold={0.84} radius={0.45} />
      </ThreeCanvas>

      <ActFade dur={ACTS.act4.dur} fin fout />
      <V003Hud tVideo={tVideo} actT={t} phase="moon" tag={tag} topBanner={topBanner} />
    </AbsoluteFill>
  );
};
void THREE;
