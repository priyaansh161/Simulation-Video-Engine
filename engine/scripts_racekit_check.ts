// Headless sanity check for the v5.5 race kit numbers: npx tsx scripts_racekit_check.ts
import { makeTrack, logRamp, raceEvents, RIVALS, dragPower, everydayPower, stagnationTempK, mphToMs } from "./src/lib/race";
import { stageOnsets, wakeLoad } from "./src/lib/wake";
const T = makeTrack(logRamp([[0, 1.4], [2.5, 9], [6, 32], [10, 115], [14, 140], [17, 330], [20, 620], [24, 1100]]), 24);
for (const e of raceEvents(T, [RIVALS.bolt, RIVALS.cheetah, RIVALS.ninjaH2R, RIVALS.chiron, RIVALS.thrustSSC, RIVALS.concorde]))
  console.log(e.rival.id, "enter", e.enter.toFixed(2), "caught", e.caught.toFixed(2), "max lead m", e.maxLead.toFixed(0));
console.log("kerb", stageOnsets(T, 5.4));
console.log("sidewalk", stageOnsets(T, 9.2));
console.log("facade", stageOnsets(T, 13));
for (const mph of [249, 293, 2193, 17500, 430000]) {
  const v = mphToMs(mph);
  console.log(mph, "mph:", everydayPower(dragPower(v)), Math.round(stagnationTempK(v) - 273) + " C", Math.round(wakeLoad(v, 5.4)) + " Pa at kerb");
}
console.log("screen m at 24 s", T.screenX(24).toFixed(0), "| story km", (T.storyX(24) / 1000).toFixed(1));
