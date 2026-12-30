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
const fb=pi-(3n<<W);                              // fraction, W bits
const ND=Math.floor(N*0.30102)-20;
const dec=((fb*(5n**BigInt(ND)))>>(W-BigInt(ND))).toString().padStart(ND,'0'); log('decimals',ND,dec.slice(0,12));
if(!dec.startsWith('141592653589')||dec.indexOf('999999')!==761) throw 'bad decimals';
// every real date as DDMMYY
const days=[31,29,31,30,31,30,31,31,30,31,30,31], first=new Int32Array(1e6).fill(-1); let v=0;
for(let i=0;i<ND;i++){ v=(v*10+dec.charCodeAt(i)-48)%1e6; if(i>=5&&first[v]<0) first[v]=i-4; }
let last=0,ld='',n=0,miss=0; for(let m=1;m<=12;m++)for(let d=1;d<=days[m-1];d++)for(let y=0;y<100;y++){const k=d*10000+m*100+y;n++; if(first[k]<0)miss++; else if(first[k]>last){last=first[k];ld=k;}}
log('DDMMYY dates',n,'missing',miss,'last to appear',ld,'at',last,'| 150847 at',first[150847],'| 15081947 at',dec.indexOf('15081947')+1);
// words, A=1..Z=26, five bits a letter
const hx=(pi>>BigInt(G)).toString(16).slice(1); const nb=hx.length*4;
const words=['MAA','MOM','LOVE','HOME','INDIA','HELLO','SMILE'], tg=words.map(s=>[s,s.length*5,[...s].reduce((a,c)=>a*32+c.charCodeAt(0)-64,0)]), hit={};
let w=0; for(let i=0;i<nb;i++){ w=((w<<1)|((parseInt(hx[i>>2],16)>>(3-(i&3)))&1))&0x1ffffff; for(const [s,l,t] of tg) if(!(s in hit)&&i>=l-1&&(w&((1<<l)-1))===t) hit[s]=i-l+2; }
log('words',JSON.stringify(hit));
