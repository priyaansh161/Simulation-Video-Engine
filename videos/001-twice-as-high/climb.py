"""Act 1 climb: each jump rises h_n = 0.5*2^(n-1) m above its launch platform, lands on the next platform."""
import math
g=9.81; car_ke=0.5*1500*(50/3.6)**2
P=[("ground",0),("stool",0.45),("planter",0.9),("car roof",1.4),("bus roof",4.4),("house roof",8),("apartment roof",20),
   ("office roof (10 floors)",32),("tower roof",90),("Qutub Minar top",72.5),("skyscraper roof",300),("Eiffel top platform",276),("Burj Khalifa spire",828)]
for n in range(1,13):
    h=0.5*2**(n-1); y0=P[n-1][1]; y1=P[n][1]; v0=math.sqrt(2*g*h); apex=y0+h
    assert y1<=apex, (n,y1,apex)
    tf=(v0+math.sqrt(v0*v0-2*g*(y1-y0)))/g; drop=apex-y1; ke=70*g*drop
    print(f"jump {n:2d}: {P[n-1][0]:>22} {y0:6.1f} m -> {P[n][0]:<24} {y1:6.1f} m | apex {apex:7.1f} m | take-off {v0*3.6:4.0f} km/h | air {tf:5.2f} s | landing {ke/1000:7.1f} kJ = {ke/car_ke:4.1f} cars")
