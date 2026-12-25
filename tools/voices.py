"""The announcer's recordings:  python3 -I tools/voices.py <folder with the recordings> <assets>
A file named after a group (gate.m4a) holds all lines of that group in order, with about two seconds of silence between them; one named after a line
(gate-03.m4a) holds that line alone and wins over the group. Silence is cut off, the levels are made equal; the loudspeaker effect is added in the game."""
import sys,os,re,json,base64,subprocess
import numpy as np
from concurrent.futures import ThreadPoolExecutor
SR=32000;src,out=sys.argv[1],sys.argv[2];here=os.path.dirname(os.path.abspath(__file__));js='\n'.join(open(here+'/../js/'+f,encoding='utf8').read() for f in('lines.js','small.js'))
want={m[1]:len(re.findall(r"'(?:[^'\\]|\\.)*'",m[2])) for m in re.finditer(r"^ (\w+):\[(.*?)\],?$",js,re.M|re.S)}
def read(f):return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-ac','1','-ar',str(SR),'-af','highpass=f=80','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def speech(x,gap):
    "stretches of speech, joined unless the silence between them is longer than gap seconds"
    h=SR//50;n=len(x)//h;e=20*np.log10(np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))+1e-7);lo,hi=np.percentile(e,8),np.percentile(e,96);on=np.flatnonzero(e>max(lo+.35*(hi-lo),hi-38));o=[]
    for i in on:
        if o and i-o[-1][1]<=gap*50:o[-1][1]=i
        else:o.append([i,i])
    return [(max(0,a*h-int(.07*SR)),min(len(x),(b+1)*h+int(.16*SR))) for a,b in o if b-a>=6]
def level(x):
    n=len(x)//640;e=np.sqrt((x[:n*640].reshape(n,640)**2).mean(1));x=x*(.13/max(1e-4,np.sqrt((e[e>e.max()*.15]**2).mean())));x=np.tanh(x*1.05);f=int(.02*SR);r=np.linspace(0,1,f);x[:f]*=r;x[-f:]*=r[::-1];return x
def mp3(x):return subprocess.run(['ffmpeg','-nostdin','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','56k','-map_metadata','-1','-write_xing','0','-f','mp3','-'],input=x.astype(np.float32).tobytes(),capture_output=True,check=True).stdout
got={};bad=0
files=sorted(f for f in os.listdir(src) if f.lower().endswith(('.m4a','.mp3','.wav','.ogg','.opus','.aac','.flac','.webm','.mp4')))
def load(f):
    try:return f,read(os.path.join(src,f))
    except Exception as e:return f,None
for f,x in ThreadPoolExecutor(4).map(load,files):
    n=os.path.splitext(f)[0];m=re.fullmatch(r'(\w+?)-(\d+)',n);low={k.lower():k for k in want};g=low.get((m[1] if m else n).lower())
    if x is None or not g or m and not 1<=int(m[2])<=want[g]:print(f'!! {f}: '+('can not be read' if x is None else 'no such line or group'));bad+=1;continue
    if m or want[g]==1:
        s=speech(x,99)
        if not s:print(f'!! {f}: nothing is heard');bad+=1;continue
        got[f'{g}-{int(m[2]) if m else 1:02d}']=(1,x[s[0][0]:s[0][1]]);continue
    best=next((s for s in(speech(x,gap) for gap in(1.4,1.2,1.0,1.7,.85)) if len(s)==want[g]),None)
    if not best:print(f'!! {f}: {len(speech(x,1.4))} lines are heard, but {g} has {want[g]}');bad+=1;continue
    for i,(a,b) in enumerate(best):got.setdefault(f'{g}-{i+1:02d}',(0,x[a:b]))
keys=sorted(got);parts=list(ThreadPoolExecutor(4).map(lambda k:mp3(level(got[k][1])),keys));idx={};at=0
for k,p in zip(keys,parts):idx[k]=[at,len(p),round(len(got[k][1])/SR,2)];at+=len(p)
json.dump(idx,open(out+'/voice.json','w'),separators=(',',':'))
if keys:json.dump([base64.b64encode(b''.join(parts)).decode()],open(out+'/voice.b64.json','w'))
miss=[f'{g}-{i+1:02d}' for g in want for i in range(want[g]) if f'{g}-{i+1:02d}' not in got]
print(f'{len(keys)} of {sum(want.values())} lines recorded, {at//1024} KB, {bad} files with a problem');print('missing:',', '.join(miss[:40])+(' …' if len(miss)>40 else ''))
