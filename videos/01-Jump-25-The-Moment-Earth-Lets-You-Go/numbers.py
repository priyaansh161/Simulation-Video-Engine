"""Exact numbers quoted in the script (all derived from the rule: jump n has energy 4.905 J/kg x 2^(n-1))."""
import math
G=6.674e-11; c=299_792_458; g0=9.81; MASS=70; TNT_T=4.184e9
ME,RE=5.972e24,6.371e6
E=lambda n: 4.905*2**(n-1)
def h(n): e=E(n); return 1/(1/RE-e/(G*ME))-RE
def v0(n): return math.sqrt(2*E(n))
def flight_time(n, dt=0.5):
    # radial flight up and back in Earth's real gravity (no air)
    r, v, t = RE, v0(n), 0.0
    while True:
        a=-G*ME/r**2; v+=a*dt; r+=v*dt; t+=dt
        if r<=RE: return t
def travel_time(v_start, R_from, d, M):
    r, v, t = R_from, v_start, 0.0
    while r < R_from + d:
        dt = 10.0 if r < 1e8 else 60.0
        v += -G*M/r**2*dt; r += v*dt; t += dt
        if v <= 0: return None
    return t
fmt=lambda s: (f"{s:.1f} s" if s<120 else f"{s/60:.1f} min" if s<7200 else f"{s/3600:.1f} h" if s<172800 else f"{s/86400:.1f} days")
for n in (1,2,3,4,5,7,9,11,12,15,16,18,19,21,24):
    land=E(n)*MASS/TNT_T
    print(f"jump {n:2d}: height {h(n):>14,.0f} m | take-off {v0(n):8.1f} m/s ({v0(n)*3.6:9,.0f} km/h) | in the air {fmt(flight_time(n, 0.01 if n<10 else 0.5 if n<20 else 5))} | landing {E(n)*MASS:,.0f} J = {land*1000:,.3f} kg TNT")
v25=v0(25); vinf=math.sqrt(v25**2-2*G*ME/RE)
print(f"jump 25: {v25/1000:.2f} km/s, escape 11.19 km/s, leftover {vinf/1000:.2f} km/s, to the Moon (384,400 km): {fmt(travel_time(v25, RE, 384_400e3-RE, ME))}")
# later hops: speed from energy (non-relativistic fine here), straight-line cruise at that speed over typical distances
hops=[(26,"Moon -> Mars (225 million km avg)",225e9),(27,"Mars -> Jupiter/Europa (550 million km)",550e9),(28,"Europa -> Saturn/Titan (650 million km)",650e9),(29,"Titan -> Pluto distance (4.4 billion km)",4.4e12)]
for n,label,d in hops:
    v=v0(n); print(f"jump {n}: {v/1000:.1f} km/s | {label}: about {d/v/86400:.0f} days")
for n in (45,50,55,58,60):
    e=E(n); gam=1+e/c**2; v=c*math.sqrt(1-1/gam**2)
    print(f"jump {n}: {v/c*100:.4f}% of light | time slows x{gam:.2f}")
# Proxima at jump ~46-48 speeds, nebula: Orion 1,344 ly
for n in (46,48):
    e=E(n); gam=1+e/c**2; v=c*math.sqrt(1-1/gam**2); yrs=4.24/(v/c)
    print(f"jump {n}: Proxima (4.24 ly) in {yrs:.0f} Earth-years, {yrs/gam:.0f} years for you")
e=E(58); gam=1+e/c**2; v=c*math.sqrt(1-1/gam**2); print(f"jump 58 to Orion Nebula 1,344 ly: Earth {1344/(v/c):,.0f} years, you {1344/(v/c)/gam:,.0f} years")
