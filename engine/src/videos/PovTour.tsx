// POV tour: stand in each world and look around, with the standard HUD layout (top-left / top-right columns, tags under them,
// caption zone above the player-bar safe area). `PovLayout` = one annotated frame showing the zones.
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { PovScene } from "../pov/PovScene";
import type { SceneDef } from "../physics/sim";
import { MetricHud, HUD_FREE_TOP, PLAYER_SAFE_BOTTOM, type Metric } from "../kit/Metrics";
import { Tag } from "../kit/Text";
import { WORLDS } from "../pov/Worlds";
import { C, FONT } from "../theme";

type W = keyof typeof WORLDS;
const STAND = (key: string, world: W, start: [number, number, number], heading: number): SceneDef => ({ key, duration: 8, player: { start, heading, cmds: [] } });
const LOOKS = [{ at: 0, yaw: 0, pitch: 0 }, { at: 1.5, yaw: 0, pitch: 0 }, { at: 2.8, yaw: -1.1, pitch: 0.02 }, { at: 4.2, yaw: -1.1, pitch: 0.02 }, { at: 5.6, yaw: 1.0, pitch: 0.05 }, { at: 6.6, yaw: 0.2, pitch: 0.45 }, { at: 7.8, yaw: 0, pitch: 0 }];

const metrics = (world: W, g: number): Metric[] => [
  { id: "place", label: "YOU ARE STANDING ON", value: () => ({ street: "A CITY STREET", plainStreet: "A CITY STREET", roof: "A ROOFTOP", moon: "THE MOON" })[world], sub: () => "POV · FIRST PERSON" },
  { id: "alt", label: "ALTITUDE", unit: "m", value: () => (world === "roof" ? "120" : "0") },
  { id: "g", label: "LOCAL GRAVITY", unit: "m/s²", value: () => g.toFixed(2) },
  { id: "jump", label: "THIS JUMP", unit: "m", value: () => (0.5 * 9.81 / g * 1).toFixed(1), sub: () => "A NORMAL HUMAN JUMP" },
  { id: "e", label: "TAKE-OFF ENERGY", unit: "J", value: () => "~190" },
  { id: "air", label: "TIME IN THE AIR", unit: "s", value: () => (0.64 * 9.81 / g).toFixed(1) },
];
const CAPTIONS: Record<W, string> = { street: "A normal street. Gravity 9.81. One normal jump.", plainStreet: "A normal street. Gravity 9.81. One normal jump.", roof: "120 metres up. The edge is real.", moon: "The Moon. Everything weighs a sixth." };

const Hud: React.FC<{ world: W; t: number; legend?: boolean }> = ({ world, t, legend }) => (
  <>
    <MetricHud metrics={metrics(world, WORLDS[world].gravity)} t={t} />
    <div style={{ position: "absolute", left: 50, top: HUD_FREE_TOP }}><Tag text={world === "moon" ? "MOON · LOW GRAVITY" : world === "roof" ? "ROOFTOP · 120 m" : "STREET LEVEL"} at={0.3} until={99} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: PLAYER_SAFE_BOTTOM + 30, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(6,18,40,0.62)", border: `2px solid ${C.cyan}44`, borderRadius: 18, padding: "14px 34px", fontFamily: FONT.body, fontWeight: 700, fontSize: 34, color: C.text }}>{CAPTIONS[world]}</div>
    </div>
    {legend && <Legend />}
  </>
);

/** Dashed zone labels for the layout preview. */
const Legend: React.FC = () => {
  const z = (s: React.CSSProperties, label: string) => <div style={{ position: "absolute", border: "3px dashed #ffe14a", color: "#ffe14a", fontFamily: FONT.mono, fontSize: 22, fontWeight: 700, padding: 6, ...s }}>{label}</div>;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {z({ left: 30, top: 28, width: 440, height: 520 }, "TOP-LEFT: metrics column")}
      {z({ right: 30, top: 28, width: 440, height: 520 }, "TOP-RIGHT: metrics column")}
      {z({ left: 30, top: HUD_FREE_TOP - 10, width: 560, height: 110 }, "TAGS / labels")}
      {z({ left: 360, right: 360, top: 40, height: 130, textAlign: "center" }, "TOP-CENTRE: title / counter (optional)")}
      {z({ left: 360, right: 360, bottom: PLAYER_SAFE_BOTTOM + 14, height: 110, textAlign: "center" }, "CAPTION / SCRIPT LINE")}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: PLAYER_SAFE_BOTTOM, background: "repeating-linear-gradient(45deg, rgba(255,60,60,0.35) 0 14px, rgba(255,60,60,0.12) 14px 28px)", color: "#fff", fontFamily: FONT.mono, fontSize: 24, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>YOUTUBE PLAYER BAR: KEEP EMPTY</div>
    </div>
  );
};

const SEG = 8 * 30;
const seg = (world: W, def: SceneDef, legend = false, ao?: number, jitter?: number) => <PovScene def={def} world={world} ao={ao} jitter={jitter} body={false} sound={false} opts={{ looks: LOOKS }} overlay={(_s, t) => <Hud world={world} t={t} legend={legend} />} />;
const DEFS = {
  street: STAND("tour-street", "street", [0.2, 0.45, 0], 0),
  roof: STAND("tour-roof", "roof", [0, 120.45, 8], 0),
  moon: STAND("tour-moon", "moon", [0, 0.47, 0], 0.2),
};
export const PovTour: React.FC = () => (
  <AbsoluteFill>
    <Sequence from={0} durationInFrames={SEG}>{seg("street", DEFS.street)}</Sequence>
    <Sequence from={SEG} durationInFrames={SEG}>{seg("roof", DEFS.roof)}</Sequence>
    <Sequence from={2 * SEG} durationInFrames={SEG}>{seg("moon", DEFS.moon)}</Sequence>
  </AbsoluteFill>
);
export const PovLayout: React.FC = () => seg("street", DEFS.street, true);
// Same street with ambient occlusion on, for before/after checks of the AO pass (PostFX ao).
export const PovAO: React.FC<{ ao?: number; jitter?: number }> = ({ ao = 0.8, jitter }) => seg("street", DEFS.street, false, ao, jitter);
