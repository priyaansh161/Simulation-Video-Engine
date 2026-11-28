// Headless regression check for the POV/physics layer: determinism, camera-only shake, event sanity. Run: npm run pov:check
import { simulate, type SceneDef } from "./src/physics/sim";
import { povCamera } from "./src/pov/rig";

const def = (key: string): SceneDef => ({ key, duration: 12, gravity: 9.81, ground: { top: 0, radius: 20000 }, player: { start: [0, 0.4, 0], cmds: [{ at: 0.3, kind: "run", speed: 7 }, { at: 1.0, kind: "launch", vel: [0, 40, -20] }, { at: 3, kind: "run", speed: 0 }] } });
(async () => {
  const a = await simulate(def("a")), b = await simulate(def("b")); // same definition, two separate bakes
  const same = a.player!.data.every((x, i) => x === b.player!.data[i]) && a.bodies.every((bd, i) => bd.data.every((x, j) => x === b.bodies[i].data[j]));
  console.log("deterministic re-bake (player + debris identical):", same);
  const land = a.player!.events.find((e) => e.kind === "land" && e.E > 2e4);
  console.log("events:", a.player!.events.map((e) => `${e.kind}@${e.at.toFixed(2)}s E=${Math.round(e.E)}J`).join(", "));
  if (!land) throw new Error("no hard landing");
  const on = (t: number) => povCamera(a, t, { shake: 1 }), off = (t: number) => povCamera(a, t, { shake: 0 });
  const d = (t: number) => Math.hypot(...on(t).pos.map((x, i) => x - off(t).pos[i]) as [number, number, number]);
  console.log(`camera offset 0.2 s before landing: ${d(land.at - 0.2).toFixed(4)} m (expect 0)`);
  console.log(`camera offset 0.05 s after landing: ${d(land.at + 0.05).toFixed(4)} m, 0.5 s: ${d(land.at + 0.5).toFixed(4)} m, 1.5 s: ${d(land.at + 1.5).toFixed(4)} m (expect decaying to 0)`);
  console.log("crater:", JSON.stringify(a.impacts.filter((i) => i.def.id.startsWith("land")).map((i) => ({ E: Math.round(i.E), R: +i.crater.R.toFixed(2), depth: +i.crater.depth.toFixed(2), debris: i.crater.debris }))));
  const ok = same && d(land.at - 0.2) === 0 && d(land.at + 1.5) < 0.002 && d(land.at + 0.05) > 0.005;
  console.log(ok ? "POV CHECK PASSED" : "POV CHECK FAILED"); process.exit(ok ? 0 : 1);
})();
