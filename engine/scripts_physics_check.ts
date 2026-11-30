// `npm run physics:check`: is the world's physics trustworthy? (1) inverse-square orbit stays circular, (2) bakes are deterministic,
// (3) thousands of bodies bake in reasonable time, (4) horizon swallows bodies, (5) tornado plan respects budgets.
import { simulate, type SceneDef, type BodyDef } from "./src/physics/sim";
import { tornadoPlan } from "./src/worldmap/solids";

const hash = (b: Awaited<ReturnType<typeof simulate>>) => { let h = 0; for (const x of b.bodies) for (let i = 0; i < x.data.length; i += 7) h = (h * 31 + Math.round(x.data[i] * 1000) + Math.round(x.data[i + 1] * 1000) * 7) | 0; return h; };
const ball = (id: string, pos: [number, number, number], vel: [number, number, number]): BodyDef => ({ id, shape: { kind: "ball", r: 0.5 }, pos, vel, mass: 10, restitution: 0.2, life: 30 });
const row = (name: string, ok: boolean, info: string) => console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${info}`);

(async () => {
  // 1. circular orbit: GM = 1e4, r = 100 m  ->  v = sqrt(GM/r) = 10 m/s, T = 2 pi sqrt(r^3/GM) = 62.8 s
  const GM = 1e4, r = 100, v = Math.sqrt(GM / r);
  const orbit: SceneDef = { key: "orbit", duration: 25, gravity: 0, bodies: [ball("o", [r, 300, 0], [0, 0, v])], fields: [{ kind: "attractor", x: 0, y: 300, z: 0, GM, soft: 0.1 }] };
  const ob = await simulate(orbit), d = ob.bodies[0].data; let rmin = 1e9, rmax = 0;
  for (let i = 0; i < d.length; i += 7) { const q = Math.hypot(d[i], d[i + 1] - 300, d[i + 2]); rmin = Math.min(rmin, q); rmax = Math.max(rmax, q); }
  row("inverse-square orbit stays circular", rmax / rmin < 1.03, `radius ${rmin.toFixed(1)}..${rmax.toFixed(1)} m over ${orbit.duration} s (T = 62.8 s)`);
  // 2. determinism
  const h1 = hash(ob), h2 = hash(await simulate(orbit));
  row("two bakes are identical", h1 === h2, `hash ${h1}`);
  // 3. scale: 3000 boxes falling and piling up
  const many: BodyDef[] = Array.from({ length: 3000 }, (_, i) => ({ id: `m${i}`, shape: { kind: "box", size: [1, 1, 1] }, pos: [(i % 30) * 1.4 - 20, 2 + Math.floor(i / 900) * 6 + (i % 7) * 0.2, (Math.floor(i / 30) % 30) * 1.4 - 20] as [number, number, number], mass: 100, life: 6, spawnAt: (i % 10) * 0.1 }));
  const t0 = Date.now(), mb = await simulate({ key: "many", duration: 6, bodies: many }), secs = (Date.now() - t0) / 1000;
  row("3000 bodies bake", secs < 90, `${secs.toFixed(1)} s for 6 s of physics (${(mb.bodies.length)} bodies)`);
  // 4. horizon swallows
  const hz: SceneDef = { key: "hz", duration: 12, gravity: 0, bodies: [ball("in", [40, 50, 0], [0, 0, 0]), ball("far", [400, 50, 0], [0, 0, 0])], fields: [{ kind: "attractor", x: 0, y: 50, z: 0, GM: 4e4, soft: 0.2, horizon: 3 }] };
  const hb = await simulate(hz), fin = hb.bodies.find((q) => q.def.id === "in")!, ffar = hb.bodies.find((q) => q.def.id === "far")!;
  row("horizon swallows bodies that fall in", fin.frames < ffar.frames, `fell-in lived ${(fin.frames / 30).toFixed(1)} s, far one ${(ffar.frames / 30).toFixed(1)} s`);
  // 5. EF tornadoes: damage follows wind speed (weak: trees/cars; strong: houses and buildings too)
  const path = [{ t: 0, x: 1100, z: -380 }, { t: 8, x: 700, z: -560 }];
  const ef1 = tornadoPlan(path, 44), ef3 = tornadoPlan(path, 67), ef5 = tornadoPlan(path, 100);
  const n = (p: ReturnType<typeof tornadoPlan>, k: string) => p.stats.converted[k] ?? 0;
  row("EF1 spares houses, EF3 and EF5 do not", n(ef1, "house") === 0 && n(ef3, "house") > 0 && n(ef5, "house") > n(ef3, "house"), `houses moved: EF1 ${n(ef1, "house")}, EF3 ${n(ef3, "house")}, EF5 ${n(ef5, "house")}`);
  row("only strong tornadoes break buildings", n(ef1, "building") === 0 && n(ef5, "building") > 0, `building chunks: EF1 ${n(ef1, "building")}, EF3 ${n(ef3, "building")}, EF5 ${n(ef5, "building")}`);
  row("swath widens with strength", ef5.stats.widthM > ef3.stats.widthM && ef3.stats.widthM > ef1.stats.widthM, `tree-damage width: EF1 ${ef1.stats.widthM} m, EF3 ${ef3.stats.widthM} m, EF5 ${ef5.stats.widthM} m`);
})();
