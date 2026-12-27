import numpy as np,wave
SR=48000;T=21.8;N=int(SR*T);rng=np.random.default_rng(7);dry=np.zeros((2,N));wet=np.zeros((2,N))
tt=lambda d:np.arange(int(SR*d))/SR
def filt(x,lo,hi):
    f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(np.fft.rfft(x)/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4),len(x))
nz=lambda d,lo,hi:(lambda x:x/np.max(abs(x)))(filt(rng.normal(size=int(SR*d)),lo,hi))
def put(y,t,g=1,p=0,s=.25):
    i=int(t*SR);y=y[:max(0,N-i)]*g
    for c,k in((0,1-max(0,p)),(1,1+min(0,p))):dry[c,i:i+len(y)]+=y*k;wet[c,i:i+len(y)]+=y*k*s
def boom(d=2,f0=95,f1=32):t=tt(d);return np.tanh(1.6*np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t/.08))/SR)*np.exp(-t/(d*.28)))+nz(d,40,700)*np.exp(-t/.16)*.5
def click(p=1):t=tt(.16);return (np.sin(2*np.pi*430*p*t)*np.exp(-t/.018)+.7*np.sin(2*np.pi*1130*p*t)*np.exp(-t/.008)+.6*np.sin(2*np.pi*150*p*t)*np.exp(-t/.03)+nz(.16,1500,7000)*np.exp(-t/.004)*.6)
def whoosh(d,lo=200,hi=4000,peak=.8):k=tt(d)/d;return nz(d,lo,hi)*np.where(k<peak,(k/peak)**2.5,((1-k)/(1-peak))**1.5)
def swell(d,p=3):k=tt(d)/d;return nz(d,500,8000)*k**p*np.minimum(1,(1-k)/.01)
def pad(ns,d):
    t=tt(d);y=sum(np.sin(2*np.pi*440*2**((m-69)/12)*h*q*t+rng.uniform(0,6))/h**1.6 for m in ns for h in(1,2,3,4) for q in(.997,1.003));e=np.minimum(1,t/.7)*np.minimum(1,(d-t)/.6);return y*e*.035
# foc + impact
put(whoosh(.75,60,2500,.75),0,.8);put(nz(.7,80,1500)*np.exp(-tt(.7)/.5),0,.35);put(boom(2.2),.42,.95,s=.5);put(nz(1.6,2500,9000)*np.exp(-tt(1.6)/.4),.45,.18)
# drone
for a,d,n in((.9,4.6,(33,45,52)),(5.1,2.9,(29,41,48,53)),(7.7,2.7,(36,43,52,55)),(10.1,2.1,(31,43,50,55)),(13.4,2.7,(33,45,52,57)),(15.8,2.5,(29,41,53,57,60)),(18.3,3.5,(36,43,55,60,64,67))):put(pad(n,d),a,.9 if a<18 else 1.5,s=.5)
put(whoosh(1.6,150,3000,.6),2.0,.4,-.2);put(boom(1.2),3.0,.5,s=.4)
for i in range(14):put(click(rng.uniform(.6,.9)),4.6+.018*i,.22,rng.uniform(-.8,.8),.5)
# constructie: clicuri care accelereaza, puls
t=5.45;st=.36
while t<11.95:
    put(click(rng.uniform(.75,1.25)),t,.5,rng.uniform(-.6,.6),.3)
    if rng.random()<.5:put(whoosh(.22,400,5000),max(0,t-.2),.16,rng.uniform(-.7,.7))
    t+=st;st=max(.085,st*.945)
for b in np.arange(5.2,12.0,.5):put(boom(.45,80,45),b,.38,s=.05)
put(whoosh(.35,300,6000),7.5,.45);put(boom(1,90,40),7.8,.45);put(whoosh(.35,300,6000),9.9,.45);put(swell(1.7,2.5),10.35,.3)
put(boom(1.6),12.05,.8,s=.5)
# usa
put(whoosh(.65,500,9000,.93),13.0,.5,.3);t=tt(1.8);put(sum(np.sin(2*np.pi*f*t)*np.exp(-t/k) for f,k in((1760,.5),(2637,.35),(3951,.2)))*.16,13.6,.7,s=.8)
for a in(14.2,14.9,15.6):put(whoosh(.6,120,1200,.5),a,.3,.5-(a-14.2))
for a in(16.0,16.8,17.5):put(boom(.3,70,45),a,.5,s=.1);put(boom(.3,60,40),a+.19,.33,s=.1)
put(swell(1.3,3),16.95,.55)
put(boom(2.8,120,30),18.3,1.25,s=.7);put(click(.5),18.3,1.1,s=.6);put(click(.8),18.33,.7,s=.6);t=tt(2.5);put(sum(np.sin(2*np.pi*f*t)*np.exp(-t/.9) for f in(523,784,1046,1568))*.09,18.32,.8,s=.8)
d=1.3;t=tt(d);fq=170+60*np.sin(2*np.pi*1.1*t);put(filt(np.sign(np.sin(2*np.pi*np.cumsum(fq)/SR))*(.5+.5*np.sin(2*np.pi*23*t)),200,1600)*np.sin(np.pi*t/d),19.1,.045,s=.8)
put(swell(1.6,2.4),20.2,.75)
n=int(SR*2.2);L=1<<int(np.ceil(np.log2(N+n)))
for c in(0,1):
    ir=filt(rng.normal(size=n),150,5000)*np.exp(-np.arange(n)/SR/.45);ir/=np.sqrt((ir**2).sum());dry[c]+=np.fft.irfft(np.fft.rfft(wet[c],L)*np.fft.rfft(ir,L),L)[:N]*.9
w=wave.open("vo.wav");v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;v=v/np.max(abs(v));vo=np.zeros(N)
for a,b,at in((.2,2.15,.75),(2.9,4.25,3.1),(4.82,7.05,7.9),(7.58,8.75,12.15),(9.48,11.15,19.5)):
    x=v[int(a*SR):int(b*SR)].copy();k=600;x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);i=int(at*SR);vo[i:i+len(x)]+=x*(.75/np.max(abs(x)))
e=np.convolve(abs(vo),np.ones(7200)/7200,"same");duck=1-.55*np.minimum(1,e/.05)
mix=np.tanh(dry*.62*duck)+vo;mix[:,-1200:]*=np.linspace(1,0,1200)
np.clip(mix.T,-1.3,1.3).astype(np.float32).tofile("mix.f32")
