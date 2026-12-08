// AWKWARD SCALE 09 · PART 4 (GTA V Zero-Cut Glide Thar Desert -> Mumbai Landmarks -> Unbroken Orbit!):
//   - Starts pixel-exact at 150 km Thar Desert satellite view (matching Act 3 last frame!) -> glides south across
//     Gujarat to Mumbai -> plunges smoothly down onto FRED (sky-blue polo, denim jeans, cap) floating beside Antilia!
//   - Enters Fred's POV -> then pulls smoothly UP & OUT across Antilia, Gateway of India, Taj Mahal Palace, and the
//     Bandra-Worli Sea Link all the way to 18,500 km whole Earth orbit (official world_ind.json coastline, escaping
//     atmosphere halo, 1,787 km orbital tangent vector & 360 GPa locked-core rings) — EXACT seam into Act 5 frame 0!
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AimedCamera } from "../../three/AimedCamera";
import { PostFX } from "../../three/PostFX";
import { FrameKick } from "../../three/SpaceKit";
import { altAt, EARTH_R, PlanetPullOut, pullOutCam } from "../../worlds/PlanetPullOut";
import type { V3 } from "../../physics/sim";
import {
  ACT4_SEQ,
  ACT4_START,
  PULLOUT_ORBIT_ALT,
  atmosphereSkyAt,
  linePlacement,
  mumbaiLiftM,
  satelliteSeamSnap,
  seaEqAltAt,
  seaPressureAt,
  shotOf,
  type GravityHudSnapshot,
} from "./data";
import { MumbaiZeroGWorld } from "./MumbaiZeroGWorld";
import { InteractivePovFred } from "./FredPov";
import { BlockyCharacter3D } from "./Characters";
import { GtaCloudVeil, GtaSatelliteGlide, GtaSwitchBanner, gtaArriveCam } from "./GtaSwitch";
import { V009Hud, type HudTagDef } from "./Hud";
import { V009MusicBed, V009Sfx, V009Voice, type V009Cue } from "./VoiceTrack";

export const ACT4_DURATION = ACT4_SEQ.duration;

const S_ANTILIA = shotOf(ACT4_SEQ.shots, "mumbai_antilia");
const S_PULLOUT = shotOf(ACT4_SEQ.shots, "mumbai_pullout");
const S_PRESS   = shotOf(ACT4_SEQ.shots, "orbit_pressure");
const S_TANGENT = shotOf(ACT4_SEQ.shots, "orbit_tangent");
const S_CORE    = shotOf(ACT4_SEQ.shots, "orbit_core_caveat");

const L35 = linePlacement(ACT4_SEQ.lines, "L035");
const PAUSE_START = L35.end + 0.15;

// 0..0.90 s: 150 km satellite glide Thar Desert -> Mumbai (exact Act 3 last frame handoff!)
// 0.90..1.85 s: GTA V plunge straight down from 550 m -> 32 m over Mumbai rooftops right into Fred's POV beside Antilia!
// 1.85..ACT4_DURATION: Continuous unbroken PlanetPullOut ascent 32 m -> 18,500 km whole Earth orbit!
const ARR_SAT_END = 0.88;
const ARR_PLUNGE_END = 1.95;

const ALT_KEYS: [number, number][] = [
  [ARR_PLUNGE_END, 32],
  [S_ANTILIA.start + 9, 68],
  [S_PULLOUT.start, 165],
  [PAUSE_START, 1_500],
  [S_PRESS.start, 420_000],
  [S_TANGENT.start, 6_800_000],
  [ACT4_DURATION, PULLOUT_ORBIT_ALT],
];

// Shared Act 4 end -> Act 5 start orbital camera heading & look so the seam is 100% PIXEL-IDENTICAL!
export const ACT4_END_HEADING = Math.PI - 0.14 + 0.55;
export const ACT4_LOOK: V3 = [10, 18, 86];

function simTAt(t: number): number {
  const u = Math.min(1, t / Math.max(0.1, ACT4_DURATION));
  return 40.0 + u * 16.0;
}

function snapAct4(t: number): GravityHudSnapshot {
  const st = simTAt(t);
  if (t < ARR_SAT_END) {
    return satelliteSeamSnap(st, "SWITCHING · KABIR → FRED", "THAR DESERT → MUMBAI", 21.5);
  }
  const press = seaPressureAt(st);
  const eqAlt = seaEqAltAt(st);
  const lift = mumbaiLiftM(st);
  const inCore = t >= S_CORE.start;
  const inOrbit = t >= S_TANGENT.start && !inCore;

  return {
    simT: st,
    gravity: 0.0,
    feedLabel: t < ARR_PLUNGE_END ? "SWITCHING · KABIR → FRED" : t < S_PRESS.start ? "FRED · MUMBAI LANDMARKS · 19.08°N" : "ORBITAL VIEW · INDIA / EARTH",
    pressureKpa: press,
    eqAltM: eqAlt,
    liftM: lift,
    extraLabel: inCore ? "CORE PRESSURE (LOCKED)" : inOrbit ? "EARTH ORBITAL DRIFT" : "MUMBAI ELEVATION",
    extraVal: inCore ? "360" : inOrbit ? "10.7" : `${Math.round(altAt(t, ALT_KEYS)).toLocaleString("en-US")}`,
    extraUnit: inCore ? "GPa" : inOrbit ? "m" : "m",
    extraSub: inCore ? "3.55M ATM · WOULD FRACTURE IN 15 S" : inOrbit ? "1,787 KM STRAIGHT TANGENT" : "ANTILIA · GATEWAY · SEA LINK",
    extraHot: inCore || press < 25,
  };
}

const HUD_TAGS: HudTagDef[] = [
  { id: "t_ant", text: "MUMBAI SKYLINE · ANTILIA", sub: "173 M TOWER ANCHORED · BUSES RISING PAST", at: S_ANTILIA.start + 3.0, until: S_PULLOUT.start + 1.0, tone: "cyan" },
  { id: "t_sea", text: "GATEWAY · TAJ · SEA LINK", sub: "UNBROKEN PULL-OUT OVER ARABIAN COAST", at: S_PULLOUT.start + 1.5, until: PAUSE_START - 0.2, tone: "cyan" },
  { id: "t_19", text: "18.9 kPa · ABOVE JET CRUISE", sub: "EQUIV. 14,150 M · ATMOSPHERE EXPANDING", at: S_PRESS.start + 1.0, until: S_TANGENT.start - 0.3, tone: "pink" },
  { id: "t_orb", text: "1,787 KM TANGENT · 10.7 M OUT", sub: "MOON DRIFTS UNDER 5 M OUTWARD", at: S_TANGENT.start + 2.5, until: S_CORE.start - 0.3, tone: "cyan" },
  { id: "t_core", text: "360 GPa CORE LOCKED", sub: "UNLOCKED = 17.7 KM CRUST BLOWOUT IN 60 S", at: S_CORE.start + 1.5, until: ACT4_DURATION - 0.2, tone: "danger" },
];

export const EscapingAtmosphereHalo: React.FC<{ t: number; alt: number; showTangent: boolean; showCorePulse: boolean }> = ({
  t,
  alt,
  showTangent,
  showCorePulse,
}) => {
  const N = 260;
  const ref = useRef<THREE.InstancedMesh>(null!);
  const seeds = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => {
        const theta = random(`eat${i}`) * Math.PI * 2;
        const phi = Math.acos(2 * random(`eap${i}`) - 1);
        return {
          dir: [Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)] as V3,
          r0: EARTH_R * 1.008,
          spd: EARTH_R * (0.04 + random(`eas${i}`) * 0.14),
          s: EARTH_R * (0.014 + random(`ear${i}`) * 0.028),
          ph: random(`eaph${i}`),
        };
      }),
    []
  );
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#9ee8ff", transparent: true, opacity: 0.34, depthWrite: false }), []);

  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const m = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scl = new THREE.Vector3();
    const vis = alt > 80_000 ? Math.min(1, (alt - 80_000) / 800_000) : 0;
    for (let i = 0; i < N; i++) {
      if (vis <= 0.01) {
        m.makeScale(0, 0, 0);
        im.setMatrixAt(i, m);
        continue;
      }
      const s = seeds[i];
      const cyc = (t * 0.08 + s.ph) % 1;
      const r = s.r0 + cyc * s.spd;
      pos.set(s.dir[0] * r, -EARTH_R + s.dir[1] * r, s.dir[2] * r);
      const sc = s.s * vis * Math.sin(cyc * Math.PI);
      scl.setScalar(Math.max(0.001, sc));
      m.compose(pos, quat, scl);
      im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  }, [t, alt, seeds]);

  const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);

  return (
    <group>
      <instancedMesh ref={ref} args={[geo, mat, N]} frustumCulled={false} />
      {showTangent && alt > 2_000_000 && (
        <group position={[0, -EARTH_R, 0]}>
          <mesh position={[EARTH_R * 1.15, EARTH_R * 0.72, 0]} rotation={[0, 0, -0.35]}>
            <cylinderGeometry args={[EARTH_R * 0.012, EARTH_R * 0.012, EARTH_R * 2.2, 8]} />
            <meshBasicMaterial color="#7fe9ff" transparent opacity={0.82} toneMapped={false} />
          </mesh>
          <mesh position={[EARTH_R * 1.52, EARTH_R * 1.72, 0]} rotation={[0, 0, -0.35]}>
            <coneGeometry args={[EARTH_R * 0.05, EARTH_R * 0.16, 8]} />
            <meshBasicMaterial color="#bff6ff" toneMapped={false} />
          </mesh>
        </group>
      )}
      {showCorePulse && alt > 4_000_000 && (
        <group position={[0, -EARTH_R, 0]}>
          {[1.03, 1.09 + pulse * 0.04].map((mul, i) => (
            <mesh key={i} rotation={[Math.PI * 0.15, t * 0.25 + i, 0]}>
              <torusGeometry args={[EARTH_R * mul, EARTH_R * 0.014, 8, 48]} />
              <meshBasicMaterial color={i === 0 ? "#ff5a6e" : "#ffaa44"} transparent opacity={0.78 - i * 0.28} toneMapped={false} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

export const V009Act4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const st = simTAt(t);

  const inArrSat = t < ARR_SAT_END;
  const inPlunge = !inArrSat && t < ARR_PLUNGE_END;
  const alt = altAt(Math.max(t, ARR_PLUNGE_END), ALT_KEYS);
  const headingAtPlunge = Math.PI - 0.14 + Math.min(0.55, (ARR_PLUNGE_END / ACT4_DURATION) * 0.55);
  const heading = Math.PI - 0.14 + Math.min(0.55, (t / ACT4_DURATION) * 0.55);
  const baseCam = pullOutCam(alt, { heading: inPlunge ? headingAtPlunge : heading, elevLow: 0.22, elevHigh: 1.38, look: ACT4_LOOK, fov: 56 });
  const fredFeet: V3 = [baseCam.pos[0], baseCam.pos[1] - 1.62, baseCam.pos[2]];

  const arrive = inPlunge
    ? gtaArriveCam(baseCam.pos, baseCam.look, fredFeet, (t - ARR_SAT_END) / (ARR_PLUNGE_END - ARR_SAT_END))
    : null;
  const camPos = arrive ? arrive.pos : baseCam.pos;
  const camLook = arrive ? arrive.look : baseCam.look;
  const camFov = arrive ? arrive.fov : baseCam.fov;
  const camNear = arrive ? 0.12 : baseCam.near;
  const camFar = baseCam.far;
  const sky = atmosphereSkyAt(st);

  // During the arrival plunge (0.88..1.95 s) show full 3D Fred hovering right at the exact POV target; then switch seamlessly into Fred's POV hands!
  const showFredBody3D = Boolean(arrive?.showBody3D);
  const showFredPov = !inArrSat && (!arrive || arrive.showPovHands) && alt < 75;
  const fredScale = Math.max(1, camNear * 1.35);

  let cloudVeil = arrive ? arrive.cloudVeil : 0;
  if (inArrSat && t > ARR_SAT_END - 0.18) cloudVeil = (t - (ARR_SAT_END - 0.18)) / 0.18;

  const cues: V009Cue[] = useMemo(
    () => [
      { at: 0.05, file: "sfx/earth_zoom.mp3", volume: 0.52, duration: 1.7 },
      { at: ARR_PLUNGE_END - 0.2, file: "sfx/v001_land_small.mp3", volume: 0.42, duration: 0.6 },
      { at: ARR_PLUNGE_END, file: "sfx/v001_wind_high.mp3", volume: 0.34, duration: 18.0 },
      // ★ Silent Spectacle Pause #3 (4.5 s after L035: unbroken Mumbai landmarks -> curved India!)
      { at: PAUSE_START - 0.2, file: "sfx/earth_zoom.mp3", volume: 0.62, duration: 4.6 },
      { at: PAUSE_START + 0.5, file: "sfx/space_ambience.mp3", volume: 0.48, duration: 28.0 },
      { at: S_CORE.start + 0.3, file: "sfx/v003_gravity_hum.mp3", volume: 0.44, duration: 10.0 },
    ],
    []
  );

  return (
    <AbsoluteFill style={{ background: "#040814" }}>
      <ThreeCanvas width={1920} height={1080} shadows dpr={1}>
        {inArrSat ? (
          // Starts at EXACT Act 3 last frame (u = 0, Thar Desert 150 km, global clock) -> glides south back to Mumbai!
          <GtaSatelliteGlide from="kabir" to="fred" u={t / ARR_SAT_END} t={ACT4_START + t} sky={atmosphereSkyAt(40.0)} />
        ) : (
          <>
            <AimedCamera makeDefault position={camPos} look={camLook} fov={camFov} near={camNear} far={camFar} />
            <FrameKick />
            <PlanetPullOut alt={Math.max(alt, camPos[1])} cam={camPos} far={camFar} vt={t} sky={sky} lights inner={310} sink={320} sprawl />
            {alt < 4_500 && (
              <MumbaiZeroGWorld
                t={t}
                camPos={camPos}
                sky={sky}
                zeroGLift={mumbaiLiftM(st)}
                mistStrength={alt < 350 ? 0.32 : 0}
                frost
                showSkyDome={false}
                showTrain={false}
              />
            )}
            <EscapingAtmosphereHalo
              t={t}
              alt={alt}
              showTangent={t >= S_TANGENT.start && t < S_CORE.start + 1}
              showCorePulse={t >= S_CORE.start}
            />
            {showFredBody3D && (
              <BlockyCharacter3D character="fred" position={fredFeet} yaw={-0.14} t={t} floating />
            )}
            {showFredPov && (
              <InteractivePovFred character="fred" camPos={camPos} camLook={camLook} pose="floatStreet" t={t} scale={fredScale} showFeet watchHot />
            )}
            <PostFX ao={alt < 600 ? 0.75 : 0} aoRadius={Math.max(0.8, alt * 0.015)} strength={0.28} jitter={alt < 600 ? 0.05 : 0} />
          </>
        )}
      </ThreeCanvas>

      <GtaCloudVeil strength={cloudVeil} t={t} />
      <GtaSwitchBanner active={t < ARR_PLUNGE_END} from="kabir" to="fred" />

      <V009Hud t={t} snap={snapAct4} tags={HUD_TAGS} />
      <V009Voice lines={ACT4_SEQ.lines} />
      <V009MusicBed src="music/v005_bed_atom_flat.mp3" volume={0.055} />
      <V009Sfx cues={cues} lines={ACT4_SEQ.lines} />
    </AbsoluteFill>
  );
};
