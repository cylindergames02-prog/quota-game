"""The announcer's recordings:  python3 -I tools/voices.py <folder with the recordings> <assets> [who speaks]
A file named after a group (gate.m4a) holds all lines of that group in order, with about two seconds of silence between them; one named after a line
(gate-03.m4a) holds that line alone and wins over the group. Silence is cut off, the levels are made equal, and the sound the owner chose is put on right here
(tools/horn.py): the facility manager out of the old horns of the hall, the supervisor (tip…, rage…, callFirst) out of the receiver. Record without any effect.
Lines that are not in the folder keep the recording they have: a generated voice can be packed first, own recordings later replace it one by one.
assets/voice.json {n: files, i: {line: [file, from, bytes, seconds]}}; what is said at the very beginning lies in the first file. tools/voiced.json remembers
who has spoken each line and which words, so that a changed line is noticed (node tests/voice.mjs files)."""
import sys,os,re,json,base64,subprocess,hashlib
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from horn import announce,receiver
from concurrent.futures import ThreadPoolExecutor
SR=24000;src,out=sys.argv[1],sys.argv[2];who=sys.argv[3] if len(sys.argv)>3 else 'own';here=os.path.dirname(os.path.abspath(__file__))
def lines(root):
    js="const {LINES}=await import(process.argv[1]+'/js/lines.js'),{PAGES}=await import(process.argv[1]+'/js/pages.js');const o={};for(const g in LINES)LINES[g].forEach((s,i)=>o[g+'-'+String(i+1).padStart(2,'0')]=s);PAGES.forEach((s,i)=>o['page-'+String(i+1).padStart(2,'0')]=s);console.log(JSON.stringify(o))"
    return json.loads(subprocess.run(['node','--no-warnings','--input-type=module','-e',js,root],capture_output=True,check=True,text=True).stdout)
TEXT=lines(here+'/..');want={}
for i in TEXT:g=i.rsplit('-',1)[0];want[g]=want.get(g,0)+1
mark=lambda t:hashlib.sha1(t.encode()).hexdigest()[:8]
def read(f):return np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-ac','1','-ar',str(SR),'-af','highpass=f=80','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def speech(x,gap):
    "stretches of speech, joined unless the silence between them is longer than gap seconds"
    h=SR//50;n=len(x)//h;e=20*np.log10(np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))+1e-7);lo,hi=np.percentile(e,8),np.percentile(e,96);on=np.flatnonzero(e>max(lo+.35*(hi-lo),hi-38));o=[]
    for i in on:
        if o and i-o[-1][1]<=gap*50:o[-1][1]=i
        else:o.append([i,i])
    return [(max(0,a*h-int(.07*SR)),min(len(x),(b+1)*h+int(.16*SR))) for a,b in o if b-a>=6]
PHONE=re.compile(r'(tip|rage|callFirst)')
def level(x,much=1):
    n=len(x)//640;e=np.sqrt((x[:n*640].reshape(n,640)**2).mean(1));x=x*(.13/max(1e-4,np.sqrt((e[e>e.max()*.15]**2).mean())));x=np.tanh(x*1.05*much);f=int(.02*SR);r=np.linspace(0,1,f);x[:f]*=r;x[-f:]*=r[::-1];return x
def mp3(x):return subprocess.run(['ffmpeg','-nostdin','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','24k','-map_metadata','-1','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=x.astype(np.float32).tobytes(),capture_output=True,check=True).stdout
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
# what lies there already stays, unless there is something new or its words have changed
def load_json(f,e):
    try:return json.load(open(f))
    except Exception:return e
old,voiced=load_json(out+'/voice.json',{}),load_json(here+'/voiced.json',{});files={};piece={}
for k,(f,at,n,sec) in old.get('i',{}).items():
    if k in TEXT and k not in got and voiced.get(k,[''])[0]==mark(TEXT[k]):
        if f not in files:files[f]=base64.b64decode(json.load(open(f'{out}/voice{f}.b64.json'))[0])
        piece[k]=(files[f][at:at+n],sec)
new=sorted(got)
def make(k):
    x=level(got[k][1]);seed=int(mark(TEXT[k]),16)
    y,sec=receiver(x,seed,k.startswith('rage')) if PHONE.match(k) else announce(x,seed,k=='start-01')
    return mp3(y),round(sec,2)
for k,p in zip(new,ThreadPoolExecutor(4).map(make,new)):piece[k]=p;voiced[k]=[mark(TEXT[k]),who]
early=re.compile(r'(start|back|frozen|first\w+|pay|gate|vanish|broom|full|flush|numbers|locked|covered|tooHeavy|buy\w*|jumps|spin|wallWalk|smallFall|tired)-')
very=re.compile(r'(start|first\w+|gate|callFirst|tipStart)-')
order=sorted(piece,key=lambda k:(not k.startswith('start'),not very.match(k),not early.match(k),k.startswith('page'),list(TEXT).index(k)))
box=[[]];idx={};size=0
# a few new lines go to the end, so that the other files stay as they are (nobody has to fetch or keep them again); SORT=1 puts everything in its best order
lay=old.get('i',{});stay={k for k in piece if k not in got}
if len(stay)>.8*len(piece) and not os.environ.get('SORT'):
    box=[[] for _ in range(old['n'])]
    for k in sorted(stay,key=lambda k:lay[k][:2]):p,sec=piece[k];f=lay[k][0];idx[k]=[f,sum(map(len,box[f])),len(p),sec];box[f].append(p)
    size=sum(map(len,box[-1]));order=[k for k in order if k not in stay]
for k in order:
    p,sec=piece[k]
    if size+len(p)>(400e3 if len(box)==1 else 1200e3):box.append([]);size=0
    idx[k]=[len(box)-1,size,len(p),sec];box[-1].append(p);size+=len(p)
for f in os.listdir(out):
    if re.fullmatch(r'voice\d*\.b64\.json',f):os.remove(out+'/'+f)
if piece:
    for i,b in enumerate(box):json.dump([base64.b64encode(b''.join(b)).decode()],open(f'{out}/voice{i}.b64.json','w'))
json.dump({'n':len(box) if piece else 0,'i':idx},open(out+'/voice.json','w'),separators=(',',':'));json.dump({k:voiced[k] for k in sorted(idx)},open(here+'/voiced.json','w'),indent=0)
miss=[k for k in TEXT if k not in idx]
print(f'{len(new)} new, {len(idx)} of {len(TEXT)} lines recorded, {sum(len(p) for p,_ in piece.values())//1024} KB in {len(box)} files, {sum(s for _,s in piece.values())/60:.0f} minutes, {bad} files with a problem');print('missing:',', '.join(miss[:40])+(' …' if len(miss)>40 else ''))
