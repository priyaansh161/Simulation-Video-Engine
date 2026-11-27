"""Video 001 physics: every jump has twice the ENERGY (per kg) of the last. Jump 1 = 0.5 m on Earth.
Height on a body with variable gravity: h = 1/(1/R - E/(GM)) - R  (until E >= GM/R = escape).
Relativistic speed from energy per kg: gamma = 1 + E/c^2, v = c*sqrt(1-1/gamma^2)."""
import math
G=6.674e-11; c=299_792_458
bodies={"Earth":(5.972e24,6.371e6),"Moon":(7.342e22,1.7374e6),"Mars":(6.417e23,3.3895e6),"Europa":(4.80e22,1.5608e6),"Titan":(1.345e23,2.5747e6)}
E1=9.81*0.5  # J/kg for a 0.5 m jump on Earth
def h_on(body,E):
    M,R=bodies[body]; esc=G*M/R
    if E>=esc: return math.inf
    return 1/(1/R-E/(G*M))-R
def v_of(E):
    gam=1+E/c**2; return c*math.sqrt(1-1/gam**2), gam
for n in range(1,72):
    E=E1*2**(n-1); v,gam=v_of(E)
    hE=h_on("Earth",E)
    row=f"{n:2d} E={E:9.3e} J/kg v={v/1000:10.3f} km/s ({v/c*100:8.4f}% c) gamma={gam:.6f} hEarth="+("ESCAPE" if hE==math.inf else f"{hE:,.1f} m")
    if n in (31,32,33,34,35,36) or hE!=math.inf or n%5==0: print(row)
print("escape speeds km/s:",{b:round(math.sqrt(2*G*M/R)/1000,2) for b,(M,R) in bodies.items()})
print("escape energies J/kg:",{b:f"{G*M/R:.3e}" for b,(M,R) in bodies.items()})
