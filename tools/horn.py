"""How the two of them sound, as the owner chose it. announce: a horn loudspeaker on the wall of a big hall, driven too hard, with a bad cable: no hiss, no hum, no
radio crackle; he switches the microphone on and off with a thump, now and then it howls first. receiver: the narrow voice in a telephone. Both give (sound, seconds
until he has finished; what the hall makes of it goes on a little longer)."""
import numpy as np
from scipy.signal import fftconvolve,butter,sosfilt,lfilter
SR=24000
def bp(x,lo,hi,n=4):return sosfilt(butter(n,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,n=2):return sosfilt(butter(n,f,'low',fs=SR,output='sos'),x)
def pk(x,f,q,g):
    A=10**(g/40);w=2*np.pi*f/SR;al=np.sin(w)/2/q;return lfilter([1+al*A,-2*np.cos(w),1-al*A],[1+al/A,-2*np.cos(w),1-al/A],x)
def follow(v,ka,kr):
    e=0.;o=np.empty_like(v)
    for i in range(len(v)):
        k=ka if v[i]>e else kr;e=k*e+(1-k)*v[i];o[i]=e
    return o
try:
    import numba;follow=numba.njit(nogil=True)(follow)
except ImportError:pass
def comp(x,th=.05,ratio=5,a=.004,rel=.09):return x*(np.maximum(follow(np.abs(x),np.exp(-1/SR/a),np.exp(-1/SR/rel)),th)/th)**(1/ratio-1)
rms=lambda x:np.sqrt((x[abs(x)>.02]**2).mean())
def horn(x,r):
    n=len(x);x=x/rms(x)*.12;x=bp(x,240,7000,2);x=comp(x);x/=abs(x).max()
    # a bad cable: now and then it is gone for a moment
    g=np.ones(n)
    for _ in range(max(1,int(n/SR*.45))):i=r.integers(0,n);L=int(SR*r.uniform(.02,.05));g[i:i+L]*=r.uniform(.1,.4)
    x=x*np.convolve(g,np.ones(96)/96,'same')
    # the amplifier clips, then the horn gives its own colour: nothing below 400, honking at 900 and 2100, dull above 5000
    y=bp(np.tanh(x*3.4+.12)-np.tanh(.12),420,4600,3)
    for f,q,d in((560,4,4),(930,4.5,8),(1480,6,-4),(2150,4,7),(3300,6,5)):y=pk(y,f,q,d)
    # the tin rattles along, on the loud vowels only
    e=np.sqrt(np.convolve(y**2,np.ones(720)/720,'same'));e=np.clip(e/e.max()-.45,0,1);t=np.arange(n)/SR
    y=y/abs(y).max();y+=.55*e*bp(np.sign(y)*np.abs(np.sin(2*np.pi*61*t))**6,900,3800,2)
    return np.tanh(y*1.3)
def hall(y,r,wet=.16):
    "the same words from the next horns further down the hall, and what the walls make of it"
    y=np.concatenate([y,np.zeros(int(SR*1.1))]);o=y.copy()
    for ms,g,f in((47,.30,3200),(118,.17,2400),(203,.09,1700)):k=int(SR*ms/1000);o[k:]+=g*lp(y,f)[:-k]
    n=int(SR*1.25);t=np.arange(n)/SR;ir=r.normal(0,1,n)*np.exp(-t*5.2)*np.clip(t/.025,0,1);ir=bp(ir,260,2600,2);ir/=np.sqrt((ir**2).sum());y=o+wet*fftconvolve(y,ir)[:len(y)];y[-2400:]*=np.linspace(1,0,2400);return y
def thump(r):
    n=int(SR*.16);t=np.arange(n)/SR;return (np.sin(2*np.pi*(150-300*t)*t)*np.exp(-t*30)+.25*bp(r.normal(0,1,n),700,3000,2)*np.exp(-t*70))*.8
def howl(L,f):
    n=int(SR*L);t=np.arange(n)/SR;e=np.clip(t/L/.75,0,1)**2*np.clip((L-t)/.09,0,1);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*2*f*t)+.12*np.sin(2*np.pi*3*f*t))*e*.33
def announce(x,seed,howls=False):
    r=np.random.default_rng(seed);one=r.random();pre=howl(.8,1240) if howls else howl(.45,1680) if one<.07 else howl(.6,1240) if one<.12 else np.zeros(1800)
    v=horn(np.concatenate([np.zeros(1500),x,np.zeros(2400)]),r)*.8;v*=.3/rms(v);y=np.concatenate([thump(r),pre,v,thump(r)*.7]);return np.tanh(hall(y,r)*.62),len(y)/SR
def tight(a,most=.55):
    "the old woman does not wait long between two sentences"
    e=np.sqrt(np.convolve(a**2,np.ones(480)/480,'same'));q=(e<.008).astype(int);d=np.flatnonzero(np.diff(np.r_[0,q,0]));k=np.ones(len(a),bool);m=int(most*SR)
    for b,c in zip(d[::2],d[1::2]):
        if c-b>m:h=int((c-b-m)*.75);k[b+m//2:b+m//2+h]=False
    return a[k]
def receiver(x,seed,angry=False):
    r=np.random.default_rng(seed);x=tight(x);x=np.concatenate([x,np.zeros(1200)]);x=x/rms(x)*(.16 if angry else .12);y=pk(bp(x,240,3500,3),2100,2,4);y=np.tanh(y*1.6+.06)-np.tanh(.06);y=bp(y,230,3600,3);y=y*.85+bp(r.normal(0,1,len(y)),400,3000)*.0022
    return np.tanh(y*(1.75 if angry else 1.6)),len(y)/SR
