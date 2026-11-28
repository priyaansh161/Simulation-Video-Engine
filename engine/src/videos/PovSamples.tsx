// POV samples / regression scenes: a whole video scene is just a SceneDef (player commands) + a world.
import React from "react";
import { PovScene } from "../pov/PovScene";
import type { SceneDef } from "../physics/sim";

export const POV_STREET: SceneDef = {
  key: "pov-street-1", duration: 12,
  player: { start: [0, 0.45, 0], heading: 0, cmds: [
    { at: 0.3, kind: "run", speed: 7 }, { at: 3.0, kind: "jump", vy: 6.5, vfwd: 2 }, { at: 5.0, kind: "stop" }, { at: 6.5, kind: "launch", vel: [0, 330, -120] },
  ] },
};
export const POV_ROOF: SceneDef = {
  key: "pov-roof-1", duration: 8,
  player: { start: [0, 120.45, 24], heading: 0, craterMax: 3, cmds: [{ at: 0.3, kind: "run", speed: 8 }, { at: 2.4, kind: "jump", vy: 7, vfwd: 2 }, { at: 4.2, kind: "stop" }] },
};
export const POV_MOON: SceneDef = {
  key: "pov-moon-1", duration: 12,
  player: { start: [0, 0.45, 0], heading: 0, cmds: [{ at: 0.3, kind: "run", speed: 6 }, { at: 2.0, kind: "jump", vy: 5, vfwd: 3 }, { at: 9, kind: "stop" }] },
};
export const PovStreet: React.FC = () => <PovScene def={POV_STREET} world="street" />;
export const PovRoof: React.FC = () => <PovScene def={POV_ROOF} world="roof" opts={{ sweeps: [{ from: 5, to: 8, preset: "orbit", radius: 4, spin: 0.6 }] }} />;
export const PovMoon: React.FC = () => <PovScene def={POV_MOON} world="moon" />;

/** Regression: a 40 m/s launch and hard landing (crater, debris, shake, flash). `npm run pov:check` verifies the numbers headlessly. */
export const POV_HIT: SceneDef = {
  key: "pov-hit-1", duration: 12,
  player: { start: [0, 0.45, 0], heading: 0, cmds: [{ at: 0.3, kind: "run", speed: 7 }, { at: 1.0, kind: "launch", vel: [0, 40, -20] }, { at: 3, kind: "stop" }] },
};
export const PovHit: React.FC = () => <PovScene def={POV_HIT} world="street" />;
