# Three tunes for the radio, written out as notes: python3 tools/songs.py hold|blues|bach [folder]
# needs: pip install mido. Then: fluidsynth -ni -F hold.wav FluidR3_GM.sf2 hold.mid, and an mp3 of it into assets/song_hold.mp3
import mido,random,subprocess,sys,os
T=480
class S:
    def __init__(s,bpm):s.ev=[];s.bpm=bpm;s.rng=random.Random(7)
    def prog(s,ch,p,vol=90,pan=64,rev=40):s.ev+=[(0,0,mido.Message('program_change',channel=ch,program=p)),(0,0,mido.Message('control_change',channel=ch,control=7,value=vol)),(0,0,mido.Message('control_change',channel=ch,control=10,value=pan)),(0,0,mido.Message('control_change',channel=ch,control=91,value=rev))]
    def n(s,ch,t,d,p,v=80,hum=.012):
        t=max(0,t+s.rng.uniform(-hum,hum));v=max(1,min(127,int(v+s.rng.uniform(-6,6))));s.ev+=[(t,1,mido.Message('note_on',channel=ch,note=p,velocity=v)),(t+d,0,mido.Message('note_off',channel=ch,note=p))]
    def save(s,f):
        m=mido.MidiFile(ticks_per_beat=T);k=mido.MidiTrack();m.tracks.append(k);k.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(s.bpm)));last=0
        for t,_,e in sorted(s.ev,key=lambda e:(e[0],e[1])):
            q=round(t*T);k.append(e.copy(time=q-last));last=q
        m.save(f)
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def p(x):
    a=N[x[0]];i=1
    while x[i] in '#b':a+=1 if x[i]=='#' else -1;i+=1
    return 12*(int(x[i:])+1)+a
def mel(s,ch,t,txt,v=84,oct=0,leg=.94):
    q=sum(float(w.split(':')[1]) for w in txt.split());assert abs(q-round(q/4)*4)<.05 and q<33,(q,txt)
    for w in txt.split():
        a,d=w.split(':');d=float(d)
        if a!='r':
            for q in a.split('+'):s.n(ch,t,d*leg,p(q)+12*oct,v)
        t+=d
    return t
CH={'maj7':(0,4,7,11),'7':(0,4,7,10),'m7':(0,3,7,10),'m':(0,3,7),'':(0,4,7),'6':(0,4,7,9),'m7b5':(0,3,6,10),'9':(0,4,10,14),'dim':(0,3,6,9),'maj9':(0,4,11,14),'m9':(0,3,10,14)}
def chord(c):
    r=c[0]+(c[1] if len(c)>1 and c[1] in '#b' else '');return p(r+'3'),CH[c[len(r):]]

# 1. PLEASE HOLD: the bossa nova of a telephone queue
def hold():
    s=S(126);s.prog(0,24,78,40);s.prog(1,32,92,64,20);s.prog(2,11,86,84,55);s.prog(3,73,70,54,60);s.prog(4,89,34,64,70);s.prog(9,0,66,64,30)
    A=['Fmaj7','Fmaj7','G7','G7','Gm7','C7','Am7','D7'];A2=['Fmaj7','Fmaj7','G7','G7','Gm7','C7','Fmaj7','C7'];B=['Bbmaj7','Bbmaj7','Am7','D7','Gm7','Gm7','C7','C7']
    form=[('i',A2[:4]+A2[4:]),('a',A),('a2',A2),('b',B),('a2',A2),('v',A),('v2',A2),('b',B),('a2',A2)]
    M={'a':"r:1 C5:.5 A4:1 G4:.5 A4:1 r:1 C5:.5 A4:1 G4:.5 A4:.5 B4:.5 D5:1.5 B4:.5 A4:1 B4:1 r:1 G4:.5 A4:.5 B4:2 r:.5 Bb4:1 A4:.5 G4:1 F4:1 E4:1.5 G4:.5 Bb4:1 D5:1 C5:3 A4:1 F#4:2 r:2",
       'a2':"r:1 C5:.5 A4:1 G4:.5 A4:1 r:1 C5:.5 A4:1 G4:.5 A4:.5 B4:.5 D5:1.5 E5:.5 D5:1 B4:1 r:1 G4:.5 A4:.5 B4:2 r:.5 Bb4:1 A4:.5 G4:1 F4:1 E4:1.5 G4:.5 Bb4:1 A4:.5 G4:.5 F4:4 r:4",
       'b':"D5:1.5 F5:.5 A5:2 G5:1.5 F5:.5 D5:2 C5:1.5 E5:.5 G5:2 F#5:1.5 E5:.5 D5:2 Bb4:1.5 D5:.5 F5:2 E5:1.5 D5:.5 Bb4:2 G4:1 Bb4:1 D5:1 E5:1 G5:2 r:2"}
    M['v']="r:.5 F5:.5 E5:.5 C5:.5 A4:1 C5:1 r:.5 A4:.5 C5:.5 E5:.5 D5:1 C5:1 r:.5 B4:.5 D5:.5 F5:.5 A5:1 G5:1 F5:.5 D5:.5 B4:1 r:2 r:.5 Bb4:.5 D5:.5 F5:.5 A5:1 F5:1 E5:.5 G5:.5 E5:.5 C5:.5 Bb4:1 G4:1 E5:.5 C5:.5 A4:1 G4:.5 A4:.5 C5:1 F#5:1 D5:1 A4:2"
    M['v2']="r:.5 A4:.5 C5:.5 F5:.5 E5:1 C5:1 A5:1.5 G5:.5 E5:1 C5:1 r:.5 D5:.5 F5:.5 D5:.5 B4:1 G4:1 A4:.5 B4:.5 D5:.5 F5:.5 E5:1 D5:1 Bb4:1 D5:1 F5:1 A5:1 G5:1 E5:.5 D5:.5 C5:1 Bb4:1 A4:3 r:1 r:4"
    t=0
    for k,bars in form:
        for c in bars:
            r,q=chord(c);lo=r-12 if r-12>=28 else r
            if lo>43:lo-=12
            fi=lo+7
            for b,d,x in[(0,1.4,lo),(1.5,.5,fi),(2,1.4,fi),(3.5,.5,lo)]:s.n(1,t+b,d,x,86)
            v=[r+i+(12 if r+i<52 else 0) for i in q];v=[x-12 if x>69 else x for x in v]
            for b,d in[(0,.9),(1.5,.7),(3,.8)] if int(t/4)%2==0 else[(.5,.7),(2,.8),(3.5,.4)]:
                for i,x in enumerate(v):s.n(0,t+b+i*.012,d,x,66)
            for i in range(8):s.n(9,t+i*.5,.2,70 if i%2 else 82,38 if i%2 else 50)
            for b in[0,1.5,3] if int(t/4)%2==0 else[1,2.5]:s.n(9,t+b,.2,37,62)
            for b in(0,1.5,2,3.5):s.n(9,t+b,.2,36,46)
            if k!='i':
                for x in v[1:]:s.n(4,t,3.9,x+12,38,0)
            t+=4
        if k!='i':mel(s,3 if k in('b',) else 2,t-32,M[k],82 if k!='b' else 76)
    r,q=chord('Fmaj9')
    for i,x in enumerate(q):s.n(0,t+i*.06,5,r+x,70);s.n(2,t+.4+i*.1,5,r+x+12,60)
    s.n(1,t,5,29,84);return s
# 2. J. S. Bach, Prelude in C, BWV 846 (1722, public domain), for a vibraphone, a harp and strings in an empty hall
def bach():
    s=S(66);s.prog(0,46,96,50,70);s.prog(1,11,78,78,80);s.prog(2,48,42,64,80);s.prog(3,32,80,64,40)
    B="""C4 E4 G4 C5 E5|C4 D4 A4 D5 F5|B3 D4 G4 D5 F5|C4 E4 G4 C5 E5|C4 E4 A4 E5 A5|C4 D4 F#4 A4 D5|B3 D4 G4 D5 G5|B3 C4 E4 G4 C5|A3 C4 E4 G4 C5|D3 A3 D4 F#4 C5|G3 B3 D4 G4 B4|G3 Bb3 E4 G4 C#5|F3 A3 D4 A4 D5|F3 Ab3 D4 F4 B4|E3 G3 C4 G4 C5|E3 F3 A3 C4 F4|D3 F3 A3 C4 F4|G2 D3 G3 B3 F4|C3 E3 G3 C4 E4|C3 G3 Bb3 C4 E4|F2 F3 A3 C4 E4|F#2 C3 A3 C4 Eb4|Ab2 F3 B3 C4 D4|G2 F3 G3 B3 D4|G2 E3 G3 C4 E4|G2 D3 G3 C4 F4|G2 D3 G3 B3 F4|G2 Eb3 A3 C4 F#4|G2 E3 G3 C4 G4|G2 D3 G3 C4 F4|G2 D3 G3 B3 F4|C2 C3 G3 Bb3 E4""".split('|')
    t=0
    for i,c in enumerate(B):
        v=[p(x) for x in c.split()];lift=6*(i%8)/8
        for h in(0,2):
            s.n(0,t+h,1.9,v[0],66+lift,.01);s.n(0,t+h+.25,1.7,v[1],56+lift,.01)
            for k in range(6):s.n(1 if i>=8 else 0,t+h+.5+k*.25,.6,v[2+k%3],52+lift+(8 if k%3==2 else 0),.01)
        if i>=4:
            for x in v[1:]:s.n(2,t,3.95,x,40,0)
        s.n(3,t,3.8,v[0]-(12 if v[0]>=52 else 0),52);t+=4
    for c in("C2 C3 F3 A3 C4 F4 C4 A3 C4 A3 F3 A3 F3 D3 F3 D3","C2 B2 G4 B4 D5 F5 D5 B4 D5 B4 G4 B4 D4 F4 E4 D4"):
        for k,x in enumerate(c.split()):s.n(1 if k>1 else 0,t+k*.25,4-k*.25 if k<2 else .7,p(x),56,.01)
        t+=4
    for k,x in enumerate('C2 C3 E4 G4 C5'.split()):s.n(0,t+k*.05,6,p(x),60);s.n(1,t+k*.05,6,p(x),44)
    return s
# 3. OVERTIME: a slow blues in A for people who are still here
def blues():
    s=S(74);s.prog(0,16,64,38,50);s.prog(1,33,96,64,20);s.prog(2,27,88,82,60);s.prog(3,66,84,50,60);s.prog(9,8,82,64,40)
    F=['A9','D9','A9','A9','D9','D9','A9','F#7','Bm7','E9','A9','E9'];tr=1/3
    L1=["r:2 E4:.67 G4:.33 A4:1","C5:.67 A4:.33 G4:.67 A4:2.33","r:1 E5:.67 D5:.33 C5:.67 A4:.33 G4:.67 E4:.33","A4:3 r:1","r:1.67 A4:.33 C5:.67 D5:.33 Eb5:.33 D5:.67","C5:.67 A4:.33 C5:.67 D5:2.33","r:1 E5:.67 G5:.33 E5:.67 D5:.33 C5:.67 A4:.33","C#5:1 E5:1 A#4:2","r:.67 D5:.33 F#5:.67 E5:.33 D5:.67 B4:.33 A4:1","G#4:.67 B4:.33 D5:.67 E5:.33 D5:.67 C5:.33 B4:1","A4:.67 C5:.33 C#5:.67 E5:.33 A4:2","r:1 G#4:.67 B4:.33 E5:2"]
    L2=["A5:1.67 G5:.33 E5:.67 G5:.33 A5:1","r:1 C6:.67 A5:.33 G5:.67 F#5:.33 D5:1","E5:.67 G5:.33 A5:.67 C6:.33 A5:2","r:1 G5:.33 E5:.33 D5:.33 C5:.67 A4:.33 G4:1","A4:.67 C5:.33 D5:.67 F5:.33 D5:2","r:.67 D5:.33 F5:.67 D5:.33 C5:.67 A4:.33 C5:1","C#5:.67 E5:.33 G5:.67 E5:.33 C#5:1 A4:1","A#4:1 C#5:1 E5:1 F#5:1","D5:1.67 B4:.33 F#4:.67 A4:.33 B4:1","D5:.67 E5:.33 D5:.67 B4:.33 G#4:1 E4:1","A4:.67 C5:.33 C#5:.67 E5:.33 G5:.67 E5:.33 A4:1","r:1 E4:.67 G#4:.33 B4:2"]
    t=0;form=[None,(2,L1),(3,L1),(2,L2),(3,L2)]
    for c,lead in enumerate(form):
        for b,x in enumerate(F if lead else F[8:]):
            r,q=chord(x);lo=r-12 if r-12>=28 else r
            if lo>40:lo-=12
            third=lo+(3 if 'm' in x else 4)
            for i,y in enumerate([lo,third,lo+7,lo+9 if 'm' not in x else lo+10]):s.n(1,t+i,.85,y,88);
            s.n(1,t+3+2*tr,.3,lo+(5 if b%2 else 7),62)
            v=[r+i+(12 if r+i<50 else 0) for i in q];v=[y-12 if y>71 else y for y in v]
            for bb,d in([(0,1.6),(2+2*tr,1.2)] if b%2==0 else[(tr*2,.3),(1,2.6)]):
                for y in v:s.n(0,t+bb,d,y,58)
            for i in range(4):
                s.n(9,t+i,.2,51,64);s.n(9,t+i+2*tr,.2,51,46)
                if i%2:s.n(9,t+i,.2,38,70);s.n(9,t+i,.2,44,50)
                else:s.n(9,t+i,.2,36,74)
            if b==11 and lead:
                for i in range(3):s.n(9,t+3+i*tr,.2,[38,45,41][i],60+i*8)
            if lead:mel(s,lead[0],t,lead[1][b],92 if lead[0]==2 else 86,0,.98)
            t+=4
    r,q=chord('A9')
    for y in q:s.n(0,t,6,r+y,56);s.n(2,t+y*.02,6,r+y+12,60)
    s.n(1,t,6,33,90);s.n(9,t,1,49,70);s.n(9,t,1,36,80);return s
if __name__=='__main__':
    d=sys.argv[2] if len(sys.argv)>2 else '.'
    {'hold':hold,'bach':bach,'blues':blues}[sys.argv[1]]().save(f'{d}/{sys.argv[1]}.mid')
