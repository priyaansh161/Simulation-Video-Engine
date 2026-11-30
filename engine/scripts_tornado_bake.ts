// `npx esbuild ... && node`: how many bodies does the TornadoRise plan make and how long does the physics bake take?
import { simulate } from "./src/physics/sim";
import { RISE_DEF, RISE_PLAN } from "./src/videos/v004/tornadoRise";
(async () => {
  const t0 = Date.now(), b = await simulate(RISE_DEF);
  console.log(`bodies ${RISE_DEF.bodies!.length}, converted ${JSON.stringify(RISE_PLAN.stats.converted)}, bake ${((Date.now() - t0) / 1000).toFixed(1)} s for ${RISE_DEF.duration} s, memory ${(b.bodies.reduce((a, x) => a + x.data.length * 4, 0) / 1e6).toFixed(0)} MB`);
})();
