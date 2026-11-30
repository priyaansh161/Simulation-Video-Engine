// Awkward Scale v4 world-map test compositions (zone stills + perf). Standalone root; no edits to engine/src/Root.tsx.
import React from "react";
import { Audio, Composition, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { WorldMap } from "../../worldmap/WorldMap";
import { coastZone, downtownZone, cityZone, landZone, farmlandZone, desertZone, rainforestZone, mountainsZone, neighbourhoodZone, suburbZone } from "../../worldmap/zones";
import type { Key } from "../../worldmap/path";
import { FLY } from "./route";
import { PhysicsImpacts, usePhysics } from "../../physics/Physics";
import { solidBodies, solidSurfaces, tornadoPlan } from "../../worldmap/solids";
import { EF_SCALE, efOf, keyLerp } from "../../physics/tornado";
import { RISE_CORE, RISE_CRASHES, RISE_DEF, RISE_DURATION, RISE_KEYS, RISE_PLAN, RISE_POS, RISE_STRENGTH } from "./tornadoRise";
import { AbsoluteFill } from "remotion";
import { TornadoVisual } from "../../worldmap/TornadoVisual";
import type { SceneDef } from "../../physics/sim";

// One key per second; still at frame 30*i shows view i.
const VIEWS: Key[] = [
  { t: 0, pos: [3, 1.7, 80], look: [3, 3, 0] },
  { t: 1, pos: [3, 6, -10], look: [-24, 4, -38] },
  { t: 2, pos: [0, 25, -300], look: [0, 5, -600] },
  { t: 3, pos: [0, 12, -880], look: [0, 5, -1050] },
  { t: 4, pos: [30, 8, -1100], look: [0, 3, -1000] },
  { t: 5, pos: [380, 40, -900], look: [500, 30, -1000] },
  { t: 6, pos: [0, 150, -100], look: [0, 0, -400] },
  { t: 7, pos: [0, 12, -1600], look: [0, 2, -1000] },
  { t: 8, pos: [-1400, 14, 170], look: [-1400, 60, -550] },
  { t: 9, pos: [-1250, 90, 100], look: [-1450, 80, -450] },
  { t: 10, pos: [-1400, 400, 300], look: [-1400, 60, -550] },
  { t: 11, pos: [-640, 30, -250], look: [-640, 0, -450] },
  { t: 12, pos: [-640, 120, -250], look: [-640, 0, -450] },
  { t: 13, pos: [-640, 120, -250], look: [-640, 0, -450] },
  { t: 14, pos: [1500, 6, 20], look: [1500, 15, -250] },
  { t: 15, pos: [1380, 40, -80], look: [1560, 10, -300] },
  { t: 16, pos: [1500, 300, 250], look: [1500, 0, -250] },
  { t: 17, pos: [1500, 300, 250], look: [1500, 0, -250] },
  { t: 18, pos: [-700, 10, 880], look: [-700, 14, 600] },
  { t: 19, pos: [-560, 60, 760], look: [-760, 10, 560] },
  { t: 20, pos: [-700, 320, 950], look: [-700, 0, 600] },
  { t: 21, pos: [-700, 320, 950], look: [-700, 0, 600] },
];
const ZONES = () => [landZone(), neighbourhoodZone(), suburbZone(), coastZone(), downtownZone(), cityZone(), mountainsZone(), farmlandZone(), desertZone(), rainforestZone()];
const ZoneTest: React.FC = () => <WorldMap keys={VIEWS} zones={ZONES()} />;

const OVERVIEW: Key[] = [{ t: 0, pos: [200, 3900, -230], look: [200, 0, -232], fov: 58 }, { t: 1, pos: [200, 3900, -230], look: [200, 0, -232], fov: 58 }];
const CITY: Key[] = [{ t: 0, pos: [480, 30, -330], look: [480, 20, -600], fov: 62 }, { t: 1, pos: [300, 200, -300], look: [480, 0, -600], fov: 62 }, { t: 2, pos: [300, 200, -300], look: [480, 0, -600], fov: 62 }];
const CityView: React.FC = () => <WorldMap keys={CITY} zones={ZONES()} />;
const FRINGE: Key[] = [{ t: 0, pos: [1000, 14, 420], look: [1800, 8, 450], fov: 66 }, { t: 1, pos: [1500, 40, 430], look: [2300, 10, 450], fov: 66 }, { t: 2, pos: [2000, 14, 440], look: [2800, 12, 450], fov: 66 }, { t: 3, pos: [2000, 14, 440], look: [2800, 12, 450], fov: 66 }];
const FringeView: React.FC = () => <WorldMap keys={FRINGE} zones={ZONES()} />;
const HOUSES: Key[] = [{ t: 0, pos: [1000, 10, -420], look: [940, 5, -470], fov: 70 }, { t: 1, pos: [1000, 10, -420], look: [940, 5, -470], fov: 70 }];
const HousesView: React.FC = () => <WorldMap keys={HOUSES} zones={ZONES()} />;
const RING: Key[] = [{ t: 0, pos: [-120, 40, -420], look: [480, 10, -600], fov: 66 }, { t: 1, pos: [900, 25, -300], look: [480, 20, -600], fov: 66 }, { t: 2, pos: [900, 25, -300], look: [480, 20, -600], fov: 66 }];
const RingView: React.FC = () => <WorldMap keys={RING} zones={ZONES()} />;
const FlyThrough: React.FC = () => <WorldMap keys={FLY} zones={ZONES()} />;
const MapOverview: React.FC = () => <WorldMap keys={OVERVIEW} zones={ZONES()} />;

export const V004Root: React.FC = () => (
  <><TornadoRiseComp /><TornadoStillComp />
  <Composition id="HousesView" component={HousesView} durationInFrames={31} fps={30} width={1920} height={1080} />
  <SolidsDemoComp /><TornadoDemoComp />
  <Composition id="FlyThrough" component={FlyThrough} durationInFrames={2700} fps={30} width={1920} height={1080} />
  <Composition id="FringeView" component={FringeView} durationInFrames={91} fps={30} width={1920} height={1080} />
  <Composition id="RingView" component={RingView} durationInFrames={61} fps={30} width={1920} height={1080} />
  <Composition id="CityView" component={CityView} durationInFrames={61} fps={30} width={1920} height={1080} />
  <Composition id="MapOverview" component={MapOverview} durationInFrames={31} fps={30} width={1920} height={1080} />
  <Composition id="ZoneTest" component={ZoneTest} durationInFrames={661} fps={30} width={1920} height={1080} /></>
);

// SolidsDemo: a blast at the city edge removes the static scenery as the shockwave passes and turns the buildings into real Rapier bodies.
const BLAST = { x: 480, z: -430, r: 260, at: 1 };
const DEMO_DEF: SceneDef = { key: "solids-demo-v1", duration: 5, ground: { top: 0, radius: 20000 }, surfaces: solidSurfaces(BLAST.x, BLAST.z, 60, 60), bodies: solidBodies(BLAST.x, BLAST.z, BLAST.r, BLAST.at, { maxBodies: 300 }) };
const DEMO_KEYS: Key[] = [{ t: 0, pos: [480, 110, -130], look: [480, 20, -440] }, { t: 5, pos: [480, 90, -150], look: [480, 20, -440] }];
const SolidsDemo: React.FC = () => {
  const sim = usePhysics(DEMO_DEF);
  return <WorldMap keys={DEMO_KEYS} zones={ZONES()} destroy={[BLAST]}>{(_cam, t) => (sim ? <PhysicsImpacts sim={sim} t={t} /> : null)}</WorldMap>;
};
export const SolidsDemoComp: React.FC = () => <Composition id="SolidsDemo" component={SolidsDemo} durationInFrames={151} fps={30} width={1920} height={1080} />;

// TornadoDemo: a vortex crosses the residential ring; houses, trees and cars near its path lift off as real bodies in the swirl.
const TPATH = [{ t: 0.5, x: 1050, z: -400 }, { t: 10.5, x: 830, z: -500 }]; // about 24 m/s forward speed (real tornadoes: 10-30 m/s)
const TVMAX = 105, TCORE = 40; // EF5 (peak wind 105 m/s), radius of maximum wind 40 m
const TPLAN = tornadoPlan(TPATH, TVMAX, TCORE);
const tornadoCentre = (t: number): [number, number] => { const P = TPATH, u = Math.max(0, Math.min(1, (t - P[0].t) / (P[1].t - P[0].t))); return [P[0].x + (P[1].x - P[0].x) * u, P[0].z + (P[1].z - P[0].z) * u]; };
const TORNADO_DEF: SceneDef = { key: "tornado-demo-v3", duration: 12, ground: { top: 0, radius: 20000 }, bodies: TPLAN.bodies, fields: [TPLAN.field] };
const TKEYS: Key[] = [{ t: 0, pos: [960, 50, -250], look: [990, 25, -400] }, { t: 6, pos: [930, 55, -260], look: [940, 25, -450] }, { t: 12, pos: [900, 60, -280], look: [830, 20, -500] }];
const TornadoDemo: React.FC = () => {
  const sim = usePhysics(TORNADO_DEF);
  return <WorldMap keys={TKEYS} zones={ZONES()} destroy={TPLAN.destroy}>{(_c, t) => (<>{sim ? <PhysicsImpacts sim={sim} t={t} /> : null}{t > 0.2 && t < 12 ? <TornadoVisual x={tornadoCentre(t)[0]} z={tornadoCentre(t)[1]} t={t} core={TCORE} /> : null}</>)}</WorldMap>;
};
export const TornadoDemoComp: React.FC = () => <Composition id="TornadoDemo" component={TornadoDemo} durationInFrames={361} fps={30} width={1920} height={1080} />;

// TornadoStill: one EF5 tornado that stands still. It spins up over 4 s (strength 0 -> 105 m/s) and then holds. Camera 110 m away.
const SPOS = { x: 900, z: -430 }, SSTR = [{ t: 0, v: 0 }, { t: 4, v: 105 }, { t: 14, v: 105 }], SCORE = 40;
const SPLAN = tornadoPlan([{ t: 0, x: SPOS.x, z: SPOS.z }, { t: 14, x: SPOS.x, z: SPOS.z }], 105, SCORE, { strength: SSTR });
const STILL_DEF: SceneDef = { key: "tornado-still-v1", duration: 16, ground: { top: 0, radius: 20000 }, bodies: SPLAN.bodies, fields: [SPLAN.field] };
const SKEYS: Key[] = [{ t: 0, pos: [900, 30, -300], look: [900, 28, -430] }, { t: 8, pos: [900, 34, -320], look: [900, 30, -430] }, { t: 16, pos: [900, 40, -335], look: [900, 32, -430] }];
const TornadoStill: React.FC = () => {
  const sim = usePhysics(STILL_DEF);
  return (
    <WorldMap keys={SKEYS} zones={ZONES()} destroy={SPLAN.destroy}>
      {(_c, t) => { const s = keyLerp(SSTR, t) / 105; return (<>{sim ? <PhysicsImpacts sim={sim} t={t} /> : null}{s > 0.02 ? <group position={[SPOS.x, 0, SPOS.z]} scale={[0.25 + 0.75 * s, 0.25 + 0.75 * s, 0.25 + 0.75 * s]}><TornadoVisual x={0} z={0} t={t} core={SCORE} /></group> : null}</>); }}
    </WorldMap>
  );
};
export const TornadoStillComp: React.FC = () => <Composition id="TornadoStill" component={TornadoStill} durationInFrames={481} fps={30} width={1920} height={1080} />;

// TornadoRise: the tornado stays put while its power climbs from a harmless whirl to record strength. HUD top-left (EF class, wind speed, size).
// Polish: eased dolly + handheld sway (tornadoRise.ts), wind/roar/debris SFX tied to the real strength, HUD slide-in, count-up numbers, EF badge pop.
const EF_COL = ["#9bd36a", "#d6e04f", "#f2c230", "#f08a24", "#e8502a", "#d6264a"];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const TornadoRise: React.FC = () => {
  const sim = usePhysics(RISE_DEF);
  const frame = useCurrentFrame(), { fps } = useVideoConfig(), t = frame / fps, v = keyLerp(RISE_STRENGTH, t), c = keyLerp(RISE_CORE, t), ef = efOf(v);
  const s = clamp01(v / 135), total = RISE_DURATION;
  const intro = clamp01(t / 0.8);
  const pop = ef >= 0 ? spring({ frame: Math.max(0, frame - Math.round(efStartFrame(ef, fps))), fps, config: { damping: 9, stiffness: 160 }, durationInFrames: 18 }) : 1;
  const fadeOut = clamp01((total + 2 - t) / 2), fadeIn = clamp01(t / 1.5);
  const master = fadeIn * fadeOut;
  return (
    <AbsoluteFill>
      <WorldMap keys={RISE_KEYS} zones={ZONES()} destroy={RISE_PLAN.destroy}>
        {(_c, tt) => (<>{sim ? <PhysicsImpacts sim={sim} t={tt} /> : null}{keyLerp(RISE_STRENGTH, tt) > 2 ? <TornadoVisual x={RISE_POS.x} z={RISE_POS.z} t={tt} core={keyLerp(RISE_CORE, tt)} height={50 + 90 * (keyLerp(RISE_CORE, tt) / 60)} /> : null}</>)}
      </WorldMap>
      <div style={{ position: "absolute", left: 48 - 30 * (1 - intro), top: 40, opacity: intro, fontFamily: "system-ui, sans-serif", color: "#fff", textShadow: "0 2px 8px #000", fontVariantNumeric: "tabular-nums" }}>
        <div style={{ display: "inline-block", fontSize: 64, fontWeight: 800, color: ef >= 0 ? EF_COL[Math.min(5, ef)] : "#fff", transform: `scale(${0.85 + 0.15 * pop})`, transformOrigin: "left center" }}>{ef >= 0 ? `EF${ef}` : "< EF0"}</div>
        <div style={{ fontSize: 34 }}>{Math.round(v)} m/s ({Math.round(v * 3.6)} km/h)</div>
        <div style={{ fontSize: 26, opacity: 0.85 }}>core radius {Math.round(c)} m</div>
        <div style={{ marginTop: 10, width: 300, height: 8, background: "rgba(255,255,255,0.25)", borderRadius: 4 }}><div style={{ width: `${s * 100}%`, height: 8, borderRadius: 4, background: ef >= 0 ? EF_COL[Math.min(5, ef)] : "#fff" }} /></div>
      </div>
      <Audio src={staticFile("sfx/wind_rush.mp3")} loop volume={() => master * (0.06 + 0.5 * s)} />
      <Audio src={staticFile("sfx/v001_wind_high.mp3")} loop volume={() => master * 0.55 * clamp01((v - 40) / 60)} />
      <Audio src={staticFile("sfx/v2_rumble.mp3")} loop volume={() => master * 0.85 * Math.pow(s, 1.4)} />
      {RISE_CRASHES.map((k, i) => (
        <Sequence key={i} from={Math.round(k.at * fps)} durationInFrames={fps * 4}>
          <Audio src={staticFile(k.kind === "huge" ? "sfx/v001_land_huge.mp3" : k.kind === "medium" ? "sfx/v001_land_medium.mp3" : "sfx/v001_land_small.mp3")} volume={(0.35 + 0.5 * s) * 0.8} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
const efStartFrame = (ef: number, fps: number) => { const k = RISE_STRENGTH, lo = EF_SCALE.find((e) => e.ef === ef)!.lo; for (let i = 1; i < k.length; i++) if (k[i].v >= lo) return (k[i - 1].t + ((lo - k[i - 1].v) / (k[i].v - k[i - 1].v)) * (k[i].t - k[i - 1].t)) * fps; return 0; };
export const TornadoRiseComp: React.FC = () => <Composition id="TornadoRise" component={TornadoRise} durationInFrames={RISE_DURATION * 30 + 31} fps={30} width={1920} height={1080} />;
