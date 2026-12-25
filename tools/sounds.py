"""Cut, level and pack the recordings listed in sounds.json:  python3 -I tools/sounds.py <folder with the downloaded recordings> <assets>
"name@from-to" takes a part of a recording (seconds), "name#n" its n-th hit, "|hp=…" a high-pass filter. Names that start with ~ become seamless loops."""
import sys,os,json,re,subprocess,tempfile
import numpy as np
from concurrent.futures import ThreadPoolExecutor
SR=44100;src,out=sys.argv[1],sys.argv[2];here=os.path.dirname(os.path.abspath(__file__));T=json.load(open(here+'/sounds.json'))
files=[os.path.join(d,f) for d,_,F in os.walk(src) for f in F if f.lower().endswith(('.wav','.ogg','.mp3','.flac'))]
def find(n):
    L=[f for f in files if f.endswith('/'+n)] or [f for f in files if f.endswith(n)]
    if not L: raise ValueError('missing: '+n)
    return sorted(L,key=len)[0]
def read(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(np.float64)
def env(x,h=220): n=len(x)//h; return np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))+1e-9
def hits(x):
    e=env(x,441);d=np.diff(np.log(e));o=[];last=-99
    for i,v in enumerate(d):
        if v>.9 and e[i+1]>e.max()*.12 and i-last>5:o.append((i+1)*441);last=i
    return o
def hp(x,f):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/np.sqrt(1+(f/np.maximum(q,1e-3))**6),len(x))
def loud(x):
    "level of the loudest 50 ms, with the lows counting less, as the ear has it"
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);w=np.fft.irfft(X*(q/(q+220)),len(x));return env(w,2205).max() if len(x)>4410 else np.sqrt((w**2).mean())*np.sqrt(max(1,len(x)/2205))
def take(spec,loop):
    m=re.fullmatch(r'(.*?)(?:#(\d+))?(?:@([\d.]+)-([\d.]+))?(?:\|hp=(\d+))?',spec);n,k,a,b,h=m.groups();f=find(n);x=read(f);x-=x.mean()
    if h:x=hp(x,float(h))
    if a:x=x[int(float(a)*SR):int(float(b)*SR)]
    if k:
        o=hits(x)
        if len(o)<int(k):raise ValueError(f'{spec}: only {len(o)} hits')
        s=max(0,o[int(k)-1]-441);e=o[int(k)]-441 if int(k)<len(o) else len(x);x=x[s:min(e,s+int(1.2*SR))]
    if loop:
        c=int(min(1.5,len(x)/SR*.2)*SR);t=np.linspace(0,1,c);y=x[:-c].copy();y[:c]=x[:c]*np.sqrt(t)+x[-c:]*np.sqrt(1-t);y*=.1/np.sqrt((y**2).mean());y*=min(1,.95/np.abs(y).max());p=SR//10;return np.concatenate([y[-p:],y,y[:p]]),len(y)/SR,f
    e=env(x);on=np.argmax(e>e.max()*.06);x=x[max(0,on*220-110):];e=env(x);last=len(e)-np.argmax(e[::-1]>e.max()*.006);x=x[:last*220+660]
    x=x*(.2/loud(x));pk=np.abs(x).max()
    if pk>.9:x=np.tanh(x/pk*min(pk,1.6))/np.tanh(min(pk,1.6))*.93      # very sharp hits are rounded off a little
    n=len(x);r=min(n//3,1100);x[-r:]*=np.linspace(1,0,r)**2;x[:44]*=np.linspace(0,1,44);return x,0,f
def one(j):
    g,i,spec=j;loop=g[0]=='~';x,L,f=take(spec,loop)
    with tempfile.TemporaryDirectory() as t:
        p=t+'/a.mp3';subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-q:a','5' if loop else '4','-map_metadata','-1',p],input=x.astype(np.float32).tobytes(),check=True)
        return g,open(p,'rb').read(),L,len(x)/SR,f
bin_=b'';idx={};used=[]
def safe(j):
    try:return one(j)
    except ValueError as e:print('!!',e);return None
with ThreadPoolExecutor(4) as P:
    for g,d,L,s,f in filter(None,P.map(safe,[(g,i,s) for g,l in T.items() for i,s in enumerate(l)])):
        idx.setdefault(g,[]).append([len(bin_),len(d)]+([round(L,4)] if L else []));bin_+=d;used.append(f'{g:9s} {s:5.2f}s {os.path.relpath(f,src)}')
open(out+'/snd.bin','wb').write(bin_);json.dump(idx,open(out+'/snd.json','w'),separators=(',',':'))
print('\n'.join(used));print(len(used),'recordings',len(bin_)//1024,'KB')
