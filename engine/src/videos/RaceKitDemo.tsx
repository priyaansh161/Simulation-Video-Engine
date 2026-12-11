// ENGINE v5.5 RACE KIT DEMO + regression comp (24 s). Shows every new part in one continuous run down the endless avenue:
// rivals that pass and get caught, the leaderboard, a shrinking yardstick, the damage ladder piling up and STAYING,
// and the new moving-subject shots (witness, beside, chase, overShoulder) rotating every 2.5-4 s.
// Not a video: a kit sample. Real videos write their own shots, rivals and timing.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { AimedCamera } from "../three/AimedCamera";
import { PostFX } from "../three/PostFX";
import { WORLD_MOODS, WorldLightingRig } from "../three/WorldMood";
import { RaceAvenue, RaceRunner, RivalModel, KERB_X, WALK_X, FACADE_X, rivalZ, twoShotSubject } from "../three/RaceKit";
import { resolveDirectorShot, directorAudit, type DirectorShot } from "../kit/Director";
import { MetricHud, type Metric } from "../kit/Metrics";
import { Leaderboard, RivalCard, YardstickCard, StageTags, speedText } from "../kit/RaceHud";
import { RIVALS, dragPower, everydayPower, leaderboard, logRamp, mach, makeTrack, raceEvents } from "../lib/race";
import { WAKE_LADDER, stageOnsets } from "../lib/wake";
import type { V3 } from "../physics/sim";

export const RACE_DEMO_SECONDS = 24;

const TRACK = makeTrack(logRamp([[0, 1.4], [2.5, 9], [6, 32], [10, 115], [14, 140], [17, 330], [19.5, 800], [24, 4000]]), RACE_DEMO_SECONDS);
const EVENTS = raceEvents(TRACK, [RIVALS.bolt, RIVALS.ninjaH2R, RIVALS.chiron, RIVALS.thrustSSC, RIVALS.concorde]);
const LANE: Record<string, V3> = { bolt: [2.2, 0, 0], cheetah: [-2.2, 0, 0], ninjaH2R: [-3.4, 0, 0], chiron: [-3.6, 0, 0], thrustSSC: [-3.6, 0, 0], concorde: [0, 26, 0] };
const COLORS: Record<string, string> = { ninjaH2R: "#3f9a3a", chiron: "#3b7fd4", thrustSSC: "#1f2630", concorde: "#eef2f6" };

// Ladder captions at the distance where each thing lives.
const ONSETS = (() => {
  const a = stageOnsets(TRACK, WALK_X), b = stageOnsets(TRACK, KERB_X), c = stageOnsets(TRACK, FACADE_X);
  const pick: [string, number | undefined][] = [["litter", a.litter], ["spill", a.spill], ["rock", b.rock], ["windows", c.windows], ["shove", b.shove], ["flip", b.flip]];
  return pick.filter(([, v]) => v !== undefined).map(([id, at]) => ({ at: at as number, text: WAKE_LADDER.find((s) => s.id === id)!.say }));
})();

const hero = (t: number): V3 => [0, 1.1, -TRACK.screenX(t)];
const ev = (id: string) => EVENTS.find((e) => e.rival.id === id)!;
// A fixed street camera 120 m ahead of where the hero is at t = 8.5, so he runs past it at speed.
const WITNESS_Z = -TRACK.screenX(8.5) - 120;
const WITNESS2_Z = -TRACK.screenX(20.6); // the hero passes this camera at t = 20.6
const AFTER_Z = -TRACK.screenX(22.6);    // ...and this stretch at t = 22.6 (cars flip here)

const SHOTS: DirectorShot[] = [
  { id: "open_beside", kind: "beside", from: 0, to: 3, pos: [5.5, 1.4, -1.5], posEnd: [4.5, 1.3, -2.5], look: [0, 0.2, -1], follow: hero },
  { id: "bolt_twoshot", kind: "beside", from: 3, to: 5.5, pos: [8, 1.5, 2], look: [0, 0, 0], follow: twoShotSubject(TRACK, ev("bolt"), 2.2) },
  { id: "over_shoulder", kind: "overShoulder", from: 5.5, to: 8, pos: [0.6, 0.6, 2.4], look: [0, -0.2, -12], follow: hero, fov: 60 },
  { id: "witness_street", kind: "witness", from: 8, to: 11.5, pos: [3.2, 0.9, WITNESS_Z], look: [0, 0, 0], aim: hero },
  { id: "chase_high", kind: "chase", from: 11.5, to: 14, pos: [0, 9, 16], posEnd: [0, 12, 20], look: [0, 0, -10], follow: hero },
  { id: "chiron_twoshot", kind: "beside", from: 14, to: 16.5, pos: [-1.5, 3.4, 12], look: [0, 0, 0], follow: twoShotSubject(TRACK, ev("chiron"), -3.6) },
  { id: "top_down", kind: "topDown", from: 16.5, to: 19, pos: [0, 40, 10], look: [0, 0, -2], follow: hero, handheld: 0 },
  { id: "witness_boom", kind: "witness", from: 19, to: 22, pos: [-2.6, 1.0, WITNESS2_Z], look: [0, 0, 0], aim: hero },
  { id: "aftermath_crane", kind: "dolly", from: 22, to: 24, pos: [3, 3.5, AFTER_Z + 22], posEnd: [2, 9, AFTER_Z + 34], look: [0, 1, AFTER_Z - 6] },
];
export const RACE_DEMO_AUDIT = directorAudit(SHOTS);

export const RaceKitDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const shot = resolveDirectorShot(SHOTS, t);
  const heroZ = -TRACK.screenX(t);
  const mood = WORLD_MOODS.sunlitPop;

  const metrics: Metric[] = useMemo(() => [
    { id: "speed", label: "YOUR SPEED", unit: "mph", value: (tt) => speedText(TRACK.v(tt), "mph"), sub: (tt) => (mach(TRACK.v(tt)) >= 0.3 ? `MACH ${mach(TRACK.v(tt)).toFixed(2)}` : `${speedText(TRACK.v(tt), "kmh")} km/h`) },
    { id: "power", label: "ENERGY INTO THE AIR", value: (tt) => everydayPower(dragPower(TRACK.v(tt))).value, sub: (tt) => everydayPower(dragPower(TRACK.v(tt))).unit.toUpperCase() },
  ], []);

  return (
    <AbsoluteFill style={{ backgroundColor: mood.fog }}>
      <ThreeCanvas width={1920} height={1080} shadows="percentage" dpr={1} gl={{ antialias: true, powerPreference: "high-performance" }}>
        <AimedCamera makeDefault position={shot.pos} look={shot.look} fov={shot.fov} roll={shot.roll} near={0.12} far={1600} />
        <WorldLightingRig mood={mood} target={[0, 0, heroZ]} camPos={shot.pos} t={t} shadowExtent={60} />
        <RaceAvenue track={TRACK} t={t} views={[heroZ, shot.pos[2]]} />
        <RaceRunner track={TRACK} t={t} />
        {EVENTS.map((e) => {
          if (t < e.enter - 0.2 || t > e.caught + 3) return null;
          const lane = LANE[e.rival.id] ?? [-3.5, 0, 0];
          return (
            <group key={e.rival.id} position={[lane[0], lane[1], rivalZ(TRACK, e, t)]}>
              <RivalModel kind={e.rival.kind ?? "car"} color={COLORS[e.rival.id]} t={t} />
            </group>
          );
        })}
        <PostFX grade vibrance={0.2} />
      </ThreeCanvas>

      <MetricHud metrics={metrics} t={t} min={2} />
      <Leaderboard rows={leaderboard(TRACK, EVENTS, t, 6)} />
      {EVENTS.map((e) => <RivalCard key={e.rival.id} rival={e.rival} t={t} at={e.enter} dur={Math.min(4.5, Math.max(2.5, e.caught - e.enter + 1))} />)}
      <YardstickCard id="nycToLa" speedMs={TRACK.v(9)} t={t} at={9} />
      <YardstickCard id="nycToLa" speedMs={TRACK.v(17)} t={t} at={17} />
      <YardstickCard id="aroundEarth" speedMs={TRACK.v(22)} t={t} at={22} dur={2} />
      <StageTags tags={ONSETS} t={t} />
    </AbsoluteFill>
  );
};
