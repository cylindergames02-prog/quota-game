/* Things that should not be, and that nobody explains. The computer in charge decides, the others are told.
   1. Something knocks from inside a small crate. Close by it stops; walk away, and it knocks again. In it lies one hard hat and nothing else. What should have
      been in there turns up again by itself (js/books.js). That it holds a hat travels with the opening of the crate (fk ends with .h).
   2. All the cameras turn to one and the same empty spot. Whoever steps onto it has them on himself (stare in js/cctv.js).
   3. A while after the sluice has closed something knocks from below, once more than there are workers in the shift.
   4. The coffee machine makes a cup nobody has asked for. There is a name on it.
   The fifth, the man who is only in the pictures, is in js/stranger.js. None of them costs or brings anything. They are rare: twice in an hour is a lot. */
import {G,rnd} from './core.js';
import * as K from './stock.js';
/** seconds of the shift before each may come for the first time, and between two of a kind */
export const RARE={stare:[1500,1500,2600],below:[1100,1300,2400],order:[1900,2000,3400]};
const SPOTS=[[-3,0],[-15,0],[-30,0],[-46,0],[-13,11.1],[-30,11.1],[-13,-11.1],[-30,-11.1],[9.2,-3.6],[8.6,3.2]],CLOSED=3.2;
const FIRST=600,EVERY=[1100,1900],NEAR=2.4,AWAY=3.6;
export function makeHaunt(C){
 let id=null,wait=0,t=0,hush=false,told=false,below=0;const due={},far=(x,z)=>C.people().reduce((d,p)=>Math.min(d,Math.hypot(p.x-x,p.z-z)),1e9),
  /** is it time for this one? */ripe=(k,T)=>T>(due[k]??=RARE[k][0]+rnd(0,300)),done=(k,T)=>{due[k]=T+rnd(RARE[k][1],RARE[k][2])};
 const nearest=c=>C.people().reduce((d,p)=>Math.min(d,Math.hypot(p.x-c.x,p.z-c.z)),1e9),
  /** small enough to open, nothing on top, low enough to put an ear to it, not far and not under somebody's nose */
  find=()=>{const L=[...K.crates].filter(c=>c.ti<2&&c.T.tool<=G.S.lv.tool&&c.y0<1.1&&!K.above(c).length&&(d=>d>5&&d<13)(nearest(c)));return L.length?L[Math.random()*L.length|0]:null};
 const o={near:far,get id(){return id},is:c=>!!c&&c.nid===id,
  /** this one, on every computer */
  mark(k){id=k},
  start(c){id=c.nid;t=rnd(1,3);hush=false;told=false},
  reset(){id=null;wait=below=0;for(const k in due)delete due[k]},due,
  /** the sluice has just closed: perhaps somebody down there has something to say */
  closed(){const T=G.S.stat.time||0;if(C.lead()&&ripe('below',T)){done('below',T);below=rnd(CLOSED,CLOSED+2.5)}},
  /** the others look for it in the dark part; not where somebody stands, but not where nobody would notice either */
  spot(){const L=SPOTS.filter(([x,z])=>(d=>d>5&&d<26)(far(x,z)));return L.length?L[Math.random()*L.length|0]:null},
  /** how it sounds: two or three knocks, not always the same */
  knock(c,n,v=1){for(let i=0;i<n;i++)C.from(c.x,c.z,()=>{C.play('crate',.42*v,{r:.62+.03*i,at:i*.27,len:.4});C.play('thud',.30*v,{r:.8,at:i*.27,len:.3})});C.dust(c)},
  /** the crate is open */
  opened(){id=null;wait=rnd(...EVERY)},
  step(dt){if(!C.lead())return;const T=G.S.stat.time||0;
   if(below>0&&(below-=dt)<=0){if(C.shut()){const n=Math.min(6,C.people().length+1);C.below(n)}}
   if(ripe('stare',T)){const s=o.spot();if(s){done('stare',T);C.stare(s[0],s[1],15)}else due.stare=T+20}
   if(ripe('order',T)){if(C.order())done('order',T);else due.order=T+20}
   if(id==null){wait-=dt;if(T<FIRST||wait>0)return;wait=5;const c=find();if(c)o.start(c);return}
   const c=K.ids.get(id);if(!c||c.opened||c.cont){id=null;wait=rnd(...EVERY);return}if(c.auto)return;
   const p=c.b?.translation?.()||c,d=nearest(p);if(d<NEAR){hush=true;t=9;return}if(hush){if(d<AWAY)return;hush=false;t=rnd(.7,1.4)}
   if((t-=dt)>0)return;t=d>22?rnd(9,16):rnd(4,8);const n=2+(Math.random()<.4);o.knock(p,n);C.tell(id,n);if(!told&&d<9){told=true;C.said()}}};
 return o}
