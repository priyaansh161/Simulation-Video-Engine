// `npm run map:check`: prints metres/speed per shot and empty-map gaps for the sample route (edit ROUTE or import a video's keys).
import { coverage, REACH } from "./src/worldmap/coverage";
import { FLY, ROUTE, ZONES } from "./src/videos/v004/route";

const r = coverage(process.env.ROUTE === "fly" ? FLY : ROUTE, ZONES(), { reach: Number(process.env.REACH ?? 250), altFactor: Number(process.env.ALTF ?? 2) });
console.log("Fred reach (m/s):", JSON.stringify(REACH));
for (const s of r.shots) console.log(`  ${s.t0.toFixed(0)}-${s.t1.toFixed(0)}s  ${String(s.metres).padStart(5)} m  avg ${s.avgSpeed} m/s  max ${s.maxSpeed} m/s`);
console.log(`total ${r.totalMetres} m`);
console.log(r.gaps.length ? "EMPTY STRETCHES:\n" + r.gaps.map((g) => `  ${g.from.toFixed(1)}-${g.to.toFixed(1)}s  (${g.metres} m with no zone nearby)`).join("\n") : "no empty stretches");
import { allSolids, cameraHits } from "./src/worldmap/solids";
const route = process.env.ROUTE === "fly" ? FLY : ROUTE, hits = cameraHits(route, Number(process.env.CLEAR ?? 3));
console.log(`solids registered: ${allSolids().length}`);
console.log(hits.length ? "CAMERA INSIDE SOLIDS:\n" + hits.map((h) => `  ${h.from.toFixed(1)}-${h.to.toFixed(1)}s  ${h.tag} at (${h.x}, ${h.y}, ${h.z})`).join("\n") : "camera clear of all solids");
// self-test: the registry really detects what it lists (a point inside a tree crown, a car, a building, a peak)
import { pointInSolid } from "./src/worldmap/solids";
const probe = (tag: string) => { const o = allSolids().find((q) => q.tag === tag); if (!o) return `${tag}: none`; const y = o.kind === "cone" ? o.y + o.sy * 0.25 : o.y; return `${tag}: ${pointInSolid(o.x, y, o.z, 0)?.tag ?? "MISS"}`; };
console.log("self-test:", ["tree", "car", "building", "house", "mountain", "mesa", "tower"].map(probe).join(", "));
