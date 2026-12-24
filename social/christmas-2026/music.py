# «Deck the Halls» (tradițional, domeniu public), aranjament propriu: cutie muzicală + coarde calde + clopoței + lovituri de lemn
import numpy as np,wave
SR=48000;DUR=12.0;N=int(SR*DUR);out=np.zeros((N+SR*4,2));rng=np.random.default_rng(3)
f=lambda m:440*2**((m-69)/12)
def add(s,t,g=1,p=0):
    i=int(t*SR)
    if i<0 or i>=len(out): return
    s=s[:len(out)-i];out[i:i+len(s),0]+=s*g*np.cos((p+1)*np.pi/4)*1.2;out[i:i+len(s),1]+=s*g*np.sin((p+1)*np.pi/4)*1.2
def bell(m,d=1.8,b=1):
    t=np.arange(int(d*SR))/SR;w=2*np.pi*f(m)
    return (np.sin(w*t)*np.exp(-t*2.6)+.45*b*np.sin(2.0*w*t)*np.exp(-t*4)+.22*b*np.sin(3.01*w*t)*np.exp(-t*7)+.10*b*np.sin(5.4*w*t)*np.exp(-t*14))*np.minimum(1,t/.002)
def pad(ms,d):
    t=np.arange(int(d*SR))/SR;s=0
    for m in ms:
        for dt in (-.06,0,.07):
            w=2*np.pi*f(m+dt)*t;s=s+np.sin(w)+.35*np.sin(2*w)+.15*np.sin(3*w)
    e=np.minimum(1,t/.18)*np.minimum(1,(d-t)/.35);return s*e/(len(ms)*3)
def knock(fr):
    t=np.arange(int(.16*SR))/SR;n=rng.normal(size=len(t));n=np.convolve(n,np.ones(14)/14,'same')
    return (np.sin(2*np.pi*fr*t)*np.exp(-t*48)+.5*np.sin(2*np.pi*fr*2.7*t)*np.exp(-t*75)+1.2*n*np.exp(-t*120))
def jing():
    t=np.arange(int(.22*SR))/SR;s=sum(np.sin(2*np.pi*q*t+rng.random()*6) for q in rng.uniform(5200,9800,9));return s/9*np.exp(-t*20)*np.minimum(1,t/.003)
B=6.0/14;T0=.4   # ultima notă la 6.4 s = se aprinde steaua
mel=[(84,0,1.5),(82,1.5,.5),(81,2,1),(79,3,1),(77,4,1),(79,5,1),(81,6,1),(77,7,1),(79,8,.5),(81,8.5,.5),(82,9,.5),(79,9.5,.5),(81,10,1.5),(79,11.5,.5),(77,12,1),(76,13,1),(77,14,2)]
for m,b,d in mel:
    add(bell(m),T0+b*B,.34,-.1);add(bell(m-12,1.2,.4),T0+b*B,.16,.15)
for ms,b,d in [((53,60,65,69),0,4),((53,60,65,69),4,4),((48,58,64,67),8,2),((53,60,65,69),10,2),((48,58,64,67),12,2)]:
    add(pad(ms,d*B+.3),T0+b*B,.20);add(pad((ms[0]-12,),d*B),T0+b*B,.16)
for k in range(14):
    add(jing(),T0+k*B,.07 if k%2 else .11,.4)
    if k>=8: add(jing(),T0+(k+.5)*B,.05,-.4)
for i in range(26): add(knock(330*2**(i/20)),.12+i*.142,.23,(-1)**i*.35)
for i in range(26): add(bell(77+[0,4,7,12,16,19][i%6],.7),5.05+1.35*i/26,.035+.0012*i,(-1)**i*.6)
# final: acord mare + ecou lent
for m in (53,60,65,69,72,77,84): add(bell(m,4),6.4,.17,(m%3-1)*.4)
add(pad((41,53,60,65,69,72),5.9),6.4,.42)
for k,m in enumerate((84,81,77,84,89,86,84,81,82,79,81,77)): add(bell(m,2.2,.6),7.3+k*.33,.13*(1-k*.03),.5*(-1)**k)
for k in range(10): add(jing(),6.4+k*.43,.09*(1-k*.08),.3)
# reverb
L=int(2.4*SR);t=np.arange(L)/SR;wet=np.zeros((len(out)+L-1,2));n=1<<int(np.ceil(np.log2(len(wet))))
for c in range(2):
    ir=rng.normal(size=L)*np.exp(-t*2.9);ir=np.convolve(ir,np.ones(6)/6,'same');ir/=np.sqrt((ir**2).sum())
    wet[:,c]=np.fft.irfft(np.fft.rfft(out[:,c],n)*np.fft.rfft(ir,n),n)[:len(wet)]
x=(out+.30*wet[:len(out)])[:N];tt=np.arange(N)/SR;x*=np.minimum(1,(DUR-tt)/1.3)[:,None];x=np.tanh(x/abs(x).max()*1.3)*.8
w=wave.open('mus.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())
