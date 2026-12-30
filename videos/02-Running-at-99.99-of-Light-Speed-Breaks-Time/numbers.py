"""Awkward Scale 02 numbers. Fred (70 kg, frontal area 0.7 m^2) runs on a flat, endless test track at sea level.
Rule A: speed doubles every STEP seconds from 2 m/s while v < 0.5c.
Rule B (relativity): above 0.5c the next 'double' would pass light, so each step halves the gap to light: (1-v/c) -> (1-v/c)/2.
Simplifications (said in the video): flat world, no curvature, air = sea-level density throughout."""
import math
c=299_792_458; M=70; A=0.7; RHO=1.225; T0=288.15; CP=1005; SOUND=340.3; STEP=4.0
R_EARTH=6.371e6; V_ORBIT=7_905; V_ESC=11_186
def gamma(v): return 1/math.sqrt(1-(v/c)**2)
speeds=[]; v=2.0; n=0
while v<0.5*c: speeds.append(v); v*=2
b=speeds[-1]/c
while len(speeds)<60:
    speeds.append(c*(1-(1-speeds[-1]/c)/2)) if speeds[-1]>=0.5*c or False else None
    break
# explicit relativistic stage: start from the last doubled speed (may already exceed .5c once)
v=speeds[-1]*2 if speeds[-1]*2<c else c*(1-(1-speeds[-1]/c)/2)
g=1-speeds[-1]/c
while (1-v/c)>1e-4*1.0 and len(speeds)<80:
    speeds.append(v); v=c*(1-(1-v/c)/2)
speeds.append(v)
print("steps:",len(speeds),"-> total run time",len(speeds)*STEP,"s")
print(f"{'#':>2} {'t(s)':>5} {'speed m/s':>14} {'km/h':>14} {'Mach':>12} {'%c':>10} {'gamma':>8} {'KE J':>10} {'TNT t':>10} {'stag T K':>12} {'swept kW':>10}")
for i,v in enumerate(speeds):
    gm=gamma(v); ke=(gm-1)*M*c**2 if v>0.01*c else 0.5*M*v*v
    tnt=ke/4.184e9
    stag=T0+v*v/(2*CP) if v<0.02*c else float('nan')
    pw=0.5*RHO*A*v**3 if v<0.1*c else RHO*A*v*(gm-1)*c**2
    print(f"{i:2d} {i*STEP:5.0f} {v:14,.1f} {v*3.6:14,.0f} {v/SOUND:12,.2f} {v/c*100:10.5f} {gm:8.3f} {ke:10.2e} {tnt:10.2e} {stag:12,.0f} {pw/1e3:10.2e}")
print()
for name,vv in (("sound",SOUND),("orbital",V_ORBIT),("escape",V_ESC)): print(name,vv,"m/s first crossed at step",next(i for i,s in enumerate(speeds) if s>=vv))
v999=c*math.sqrt(1-1/70.7**2); print(f"99.99% c: v={v999:,.0f} m/s gamma={gamma(0.9999*c):.2f}")
v=0.9999*c; gm=gamma(v)
ke=(gm-1)*M*c**2
print(f"At 99.99% c: KE {ke:.2e} J = {ke/4.184e15:.1f} megatons TNT = {ke/4.184e18:.1f} Gt; Tsar Bomba 50 Mt x{ke/(50*4.184e15):.0f}; world annual energy ~6e20 J x{ke/6e20:.2f}")
print(f"  mass-energy of Fred at rest {M*c**2:.2e} J; relativistic mass {gm*M:.0f} kg")
print(f"  length contraction: 1 light-year ahead looks {1/gm:.4f} ly; 4.24 ly Proxima takes {4.24/0.9999:.2f} yr Earth, {4.24/0.9999/gm:.3f} yr = {4.24/0.9999/gm*365.25:.0f} days for Fred")
print(f"  Earth day passes in {86400/gm/60:.1f} min for Fred; 1 s for Fred = {gm:.1f} s outside")
print(f"  Doppler (head-on): blue-shift factor {math.sqrt((1+0.9999)/(1-0.9999)):.1f}x: 550nm green -> {550/math.sqrt((1+.9999)/(1-.9999)):.1f} nm (X-ray/UV edge); CMB 2.7K x{math.sqrt((1+.9999)/(1-.9999)):.0f} = {2.725*math.sqrt((1+.9999)/(1-.9999))*1:.0f} K head-on")
print(f"  air hit by Fred per metre run: {RHO*A:.2f} kg; energy in his frame per metre: {RHO*A*(gm-1)*c**2:.2e} J (x{RHO*A*(gm-1)*c**2/ke:.2f} of own KE)")
print(f"  Fred covers Earth's circumference (40,075 km) in {40.075e6/v*1000:.1f} ms; Moon (384,400 km) in {384.4e6/v:.2f} s; Sun (1.496e11 m) in {1.496e11/v/60:.1f} min")
# sonic boom / Mach cone half angle
for m in (1.5,3,10,30): print(f"Mach {m}: cone half-angle {math.degrees(math.asin(1/m)):.1f} deg")
# distance covered in first stages (for track length)
dist=0
for i,s in enumerate(speeds): dist+=s*STEP
print(f"total distance covered in the whole run (4 s steps): {dist/1000:,.0f} km = {dist/9.4607e15*1e0:.2e} ly")
print("steps to match: run 100 m (Bolt 9.58 s, 10.4 m/s peak 12.4 m/s) at step", next(i for i,s in enumerate(speeds) if s>12.4))
# Earth-frame totals when each 4 s step is measured on FRED's clock (proper time)
te=sum(gamma(s)*STEP for s in speeds); de=sum(gamma(s)*s*STEP for s in speeds)
print(f"Fred clock {len(speeds)*STEP:.0f} s -> Earth clock {te:.0f} s ({te/60:.1f} min); Earth-frame distance {de/1e3:,.0f} km = {de/1.496e11:.2f} AU; speed-of-sound crossing at {speeds[8]:.0f} m/s")
n2=speeds[:12]; print("Earth-frame km by step 12 (orbital):",sum(gamma(s)*s*STEP for s in n2)/1e3)
