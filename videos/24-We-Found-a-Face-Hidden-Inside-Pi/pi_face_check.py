# second, separate check: Machin formula, no shared code with the node search
import sys
from PIL import Image, ImageDraw, ImageFont
K=2_861_628+400; sh=K+64
def atan_inv(x):   # binary splitting of arctan(1/x)
    import math
    n=int(sh/(2*math.log2(x)))+5; x2=x*x
    def bs(a,b):
        if b-a==1: return (1,(2*a+1),x2) if a%2==0 else (-1,(2*a+1),x2)
        m=(a+b)//2; p1,q1,r1=bs(a,m); p2,q2,r2=bs(m,b)
        return p1*q2*r2+p2*q1, q1*q2, r1*r2
    p,q,r=bs(0,n)            # sum p/(q) scaled: term k = +-1/((2k+1) x2^(k+1))
    return p*x, q*r
def val(x):
    p,q=atan_inv(x); return (p<<sh)//q
pi=4*(4*val(5)-val(239)); f=(pi-(3<<sh))>>64
pos=2_861_628
bits=''.join(str((f>>(K-i))&1) for i in range(pos-100,pos+125))
face=bits[100:125]; print(face, [face[i:i+5] for i in range(0,25,5)])
assert face=='0101001010000001000101110'
W,H=1600,900; im=Image.new('RGB',(W,H),'#070a14'); d=ImageDraw.Draw(im)
F=lambda s:ImageFont.truetype('C:/Windows/Fonts/consolab.ttf',s)
c=34; x0=150; y0=30
for r in range(25):                       # strip of pi, folded five wide
    for k in range(5):
        b=bits[r*5+k]; hot=20<=r<25
        d.text((x0+k*c,y0+r*c-(0)),b,font=F(28),fill=('#ffd24a' if b=='1' else '#6b5a2a') if hot else ('#5c7096' if b=='1' else '#2c3a57'))
d.rectangle((x0-10,y0+20*c-3,x0+5*c-4,y0+25*c+1),outline='#ffd24a',width=3)
C=130; X,Y=720,90
for r in range(5):
    for k in range(5):
        on=face[r*5+k]=='1'; d.rounded_rectangle((X+k*C,Y+r*C,X+k*C+C-10,Y+r*C+C-10),14,fill='#ffd24a' if on else '#121a2e')
d.text((X,Y+5*C+30),'pi in binary, place 2,861,628',font=F(34),fill='#cfd8ea')
im.save(sys.argv[1])
