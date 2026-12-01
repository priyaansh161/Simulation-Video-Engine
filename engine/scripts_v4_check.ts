// Headless physics verification for Engine v4 destructible city + VortexField:
// checks determinism, bake time, and progressive piece-by-piece breakup counts across the 30s tornado timeline.
import { simulate } from "./src/physics/sim";
import { vortexField } from "./src/physics/fields";
import { buildSandboxCityPieces } from "./src/worlds/SandboxCity";

function sampleCurve(keys: [number, number][], t: number): number {
  if (t <= keys[0][0]) return keys[0][1];
  const last = keys[keys.length - 1];
  if (t >= last[0]) return last[1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t >= t0 && t <= t1) {
      const u = (t - t0) / Math.max(1e-5, t1 - t0);
      const s = u * u * (3 - 2 * u);
      return v0 + (v1 - v0) * s;
    }
  }
  return last[1];
}

const CENTER_X: [number, number][] = [[0, 1.8], [7, -1.2], [15, 2.2], [23, -2.5], [30, 1.0]];
const CENTER_Z: [number, number][] = [[0, -64], [7, -46], [15, -24], [23, -16], [30, -34]];
const CORE_R: [number, number][] = [[0, 2.8], [6, 5.4], [12, 10.2], [20, 19.5], [30, 31.0]];
const WIND_SPD: [number, number][] = [[0, 35], [6, 56], [12, 86], [20, 132], [30, 190]];
const FUNNEL_H: [number, number][] = [[0, 58], [6, 74], [12, 98], [20, 138], [30, 178]];

async function main() {
  const pieces = buildSandboxCityPieces();
  const t0 = Date.now();
  const sim = await simulate({
    key: "v4-check",
    duration: 30,
    fps: 30,
    gravity: 9.81,
    substeps: 2,
    ground: { top: 0.05, radius: 5000 },
    pieces,
    fields: [
      vortexField({
        center: (t) => [sampleCurve(CENTER_X, t), sampleCurve(CENTER_Z, t)],
        coreRadius: (t) => sampleCurve(CORE_R, t),
        windSpeed: (t) => sampleCurve(WIND_SPD, t),
        height: (t) => sampleCurve(FUNNEL_H, t),
        spin: 1,
        updraftRatio: 0.44,
        suctionRatio: 0.38,
      }),
    ],
  });
  const ms = Date.now() - t0;
  const bp = sim.pieces ?? [];
  console.log(`Total destructible pieces: ${bp.length}, bake time: ${ms} ms`);

  for (const sec of [0, 3, 6, 10, 15, 20, 25, 29.5]) {
    const f = Math.round(sec * 30);
    const broken = bp.filter((p) => p.breakFrame >= 0 && p.breakFrame <= f);
    const cats = {
      trees: broken.filter((p) => p.def.groupId.startsWith("tree")).length,
      clutter: broken.filter((p) => /^(bin|sign|mb|bush|fence|bench|hyd|stop|lamp|tl)/.test(p.def.groupId)).length,
      vehicles: broken.filter((p) => /^(car|bus)/.test(p.def.groupId)).length,
      houseRoofs: broken.filter((p) => p.def.groupId.startsWith("house") && /:(roof|ridge|chimney|awning|door)/.test(p.def.id)).length,
      houseWalls: broken.filter((p) => p.def.groupId.startsWith("house") && /:(wf|wb|wl|wr|gab|ceil)/.test(p.def.id)).length,
      bld: broken.filter((p) => /^(bld|out)/.test(p.def.groupId)).length,
    };
    const airborne = broken.filter((p) => {
      const k = Math.min(p.frames - 1, f - p.breakFrame);
      return p.data && p.data[k * 7 + 1] > 3.5;
    }).length;
    console.log(`t=${sec.toFixed(1)}s | broken=${broken.length}/${bp.length} (airborne>3.5m=${airborne}) |`, JSON.stringify(cats));
  }
}

main();
