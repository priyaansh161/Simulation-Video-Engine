// pi in binary via Chudnovsky, then look for tiny pictures in the raw bits
const N=Number(process.argv[2]), G=128, W=BigInt(N+G);
const t0=Date.now(), log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',...a);
const C=10939058860032000n;
function bs(a,b){ if(b-a===1){ if(a===0) return [1n,1n,13591409n];
  const k=BigInt(a); const P=(6n*k-5n)*(2n*k-1n)*(6n*k-1n), Q=k*k*k*C; let T=P*(13591409n+545140134n*k); if(a&1) T=-T; return [P,Q,T]; }
  const m=(a+b)>>1,[p1,q1,t1]=bs(a,m),[p2,q2,t2]=bs(m,b); return [p1*p2,q1*q2,q2*t1+p1*t2]; }
const len=x=>x.toString(16).length*4;
let [P,Q,T]=bs(0,Math.ceil(N/47.1)+5); P=0n; log('series done');
const cut=BigInt(Math.max(0,len(T)-N-2*G)); Q>>=cut; T>>=cut;
// 1/sqrt(10005) by Newton, precision doubling
let p=48n, r=BigInt(Math.floor(2**48/Math.sqrt(10005)));
while(p<W){ let np=p*2n-8n; if(np>W) np=W; r<<=(np-p); const e=(1n<<np)-((10005n*((r*r)>>np))); r+= (r*e)>>(np+1n); p=np; }
{ const e=(1n<<p)-((10005n*((r*r)>>p))); r+=(r*e)>>(p+1n); }
const S=10005n*r; log('sqrt done');
const pi=(Q*426880n*S)/T; log('division done');
const h=(pi>>BigInt(G)).toString(16); if(h[0]!=='3') throw 'bad'; const f=h.slice(1);
log('hex digits',f.length,'start',f.slice(0,16));
for(const k of [1e6,1e7]) if(f.length>k+20) log('hex at',k,f.slice(k-1,k+13).toUpperCase());
const nb=f.length*4, bit=i=>(parseInt(f[i>>2],16)>>(3-(i&3)))&1;
const pics={smile:['01010','01010','00000','10001','01110'],flat:['01010','01010','00000','00000','11111'],heart:['01010','11111','11111','01110','00100'],ring:['01110','10001','10001','10001','01110']};
const map=new Map(); for(const k in pics) map.set(parseInt(pics[k].join(''),2),k);
let w=0,hits={}; const M=(1<<25)-1;
for(let i=0;i<nb;i++){ w=((w<<1)|bit(i))&M; if(i>=24&&map.has(w)){const k=map.get(w);(hits[k]??=[]).push(i-23);} }
log('bits searched',nb,'first-bit positions after the point',JSON.stringify(hits));
