import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01 } from "./mathTheme";

/** A camera key: at time t (s) look at (x, y) with zoom z. For a globe read x = lon, y = lat, z = radius. */
export type ZoomKey = { t: number; x: number; y: number; z: number; ease?: "smooth" | "cubic" | "linear" };

export type ZoomState = { x: number; y: number; z: number };

const EASE = {
  smooth: (p: number) => p * p * (3 - 2 * p),
  cubic: (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  linear: (p: number) => p,
};

/**
 * Log-space zoom with hold creep (DESIGN_LANGUAGE.md principle 5).
 * - Zoom interpolates in log space, so each doubling takes the same time (orbit to street feels even).
 * - Pan follows the zoom: while zooming in, the target is reached early; while zooming out, late. This keeps
 *   the focus point steady on screen instead of swinging past it at high zoom.
 * - A "hold" (two keys with the same x, y, z) never freezes: zoom creeps by `creepPerSec` (default 0.8%/s),
 *   capped at `maxCreep` (5%). Creep carries into the next move, so there is no jump.
 */
export const logZoomAt = (keys: ZoomKey[], t: number, opts: { creepPerSec?: number; maxCreep?: number } = {}): ZoomState => {
  const creepPerSec = opts.creepPerSec ?? 0.008;
  const maxCreep = opts.maxCreep ?? 0.05;
  if (!keys.length) return { x: 960, y: 540, z: 1 };

  // Effective keys: a hold's end key carries the creep that happened during it.
  const eff = keys.map((k) => ({ ...k }));
  for (let i = 1; i < eff.length; i++) {
    const a = keys[i - 1], b = keys[i];
    if (a.x === b.x && a.y === b.y && a.z === b.z) {
      eff[i].z = eff[i - 1].z * (1 + Math.min(maxCreep, creepPerSec * (b.t - a.t)));
    }
  }
  const last = eff[eff.length - 1];
  if (t <= eff[0].t) return { x: eff[0].x, y: eff[0].y, z: eff[0].z };
  if (t >= last.t) {
    // After the last key: keep creeping (bounded), so a closing hold never reads as a frozen player.
    const k = 1 + Math.min(maxCreep, creepPerSec * (t - last.t));
    return { x: last.x, y: last.y, z: last.z * k };
  }
  const i = eff.findIndex((k) => k.t > t);
  const a = eff[i - 1], b = eff[i];
  const raw = clamp01((t - a.t) / (b.t - a.t));
  const isHold = keys[i - 1].x === keys[i].x && keys[i - 1].y === keys[i].y && keys[i - 1].z === keys[i].z;
  const p = isHold ? raw : EASE[b.ease ?? "smooth"](raw);
  const la = Math.log(a.z), lb = Math.log(b.z);
  const z = Math.exp(la + (lb - la) * p);
  // Pan weight follows how far the zoom has travelled in screen terms (1/z), not time.
  let w = p;
  if (Math.abs(lb - la) > 1e-6) {
    const ia = 1 / a.z, ib = 1 / b.z, iz = 1 / z;
    w = clamp01((ia - iz) / (ia - ib));
  }
  return { x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w, z };
};

/** Hook form: current camera state for the composition's frame. */
export const useLogZoom = (keys: ZoomKey[], opts?: { creepPerSec?: number; maxCreep?: number }): ZoomState => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return logZoomAt(keys, t, opts);
};

/** SVG camera over a 1920x1080 stage: (x, y) is the point at frame centre, z = 1 shows the whole stage. */
export const LogZoomCamera: React.FC<{ keys: ZoomKey[]; creepPerSec?: number; maxCreep?: number; children: React.ReactNode }> = ({
  keys, creepPerSec, maxCreep, children,
}) => {
  const { x, y, z } = useLogZoom(keys, { creepPerSec, maxCreep });
  return <g transform={`translate(960 540) scale(${z}) translate(${-x} ${-y})`}>{children}</g>;
};
