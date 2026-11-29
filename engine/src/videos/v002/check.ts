import * as M from "./model";
const f=(t:number)=>{const s=M.stateAt(t);return `${t.toFixed(0)}s s=${s.s.toFixed(2)} v=${M.fmtSpeed(s.v)} ${M.fmtVs(s)} ke=${M.fmtEnergy(s.ke)} T=${M.fmtTemp(s.T)} fred=${M.fmtClock(s.fred)} earth=${M.fmtClock(s.earth)} dist=${M.fmtDist(s.dist)} g=${s.gamma.toFixed(1)}`;};
for (const t of [10,70,90,110,129,134,185,205,230,250,290,300,325,350,420,440,480,500]) console.log(f(t));
console.log("boom",M.T_BOOM.toFixed(1),"orbit",M.T_ORBIT.toFixed(1),"escape",M.T_ESCAPE.toFixed(1),"foots",M.FOOTS.length,"ticks",M.TICKS.length,"earth@end",(M.EARTH_AT_END/60).toFixed(2),"min");
