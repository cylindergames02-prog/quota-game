/* Things that should not be. For now one: every now and then something knocks from inside a small crate. Close by it stops; walk away, and it knocks again.
   In it lies one hard hat and nothing else. What should have been in there turns up again by itself (js/books.js).
   The computer in charge chooses the crate; the others only hear it. That it holds a hat travels with the opening of the crate (fk ends with .h). */
import {G,rnd} from './core.js';
import * as K from './stock.js';
const FIRST=600,EVERY=[1100,1900],NEAR=2.4,AWAY=3.6;
export function makeHaunt(C){
 let id=null,wait=0,t=0,hush=false,told=false;
 const nearest=c=>C.people().reduce((d,p)=>Math.min(d,Math.hypot(p.x-c.x,p.z-c.z)),1e9),
  /** small enough to open, nothing on top, low enough to put an ear to it, not far and not under somebody's nose */
  find=()=>{const L=[...K.crates].filter(c=>c.ti<2&&c.T.tool<=G.S.lv.tool&&c.y0<1.1&&!K.above(c).length&&(d=>d>5&&d<13)(nearest(c)));return L.length?L[Math.random()*L.length|0]:null};
 const o={get id(){return id},is:c=>!!c&&c.nid===id,
  /** this one, on every computer */
  mark(k){id=k},
  start(c){id=c.nid;t=rnd(1,3);hush=false;told=false},
  reset(){id=null;wait=0},
  /** how it sounds: two or three knocks, not always the same */
  knock(c,n,v=1){for(let i=0;i<n;i++)C.from(c.x,c.z,()=>{C.play('crate',.42*v,{r:.62+.03*i,at:i*.27,len:.4});C.play('thud',.30*v,{r:.8,at:i*.27,len:.3})});C.dust(c)},
  /** the crate is open */
  opened(){id=null;wait=rnd(...EVERY)},
  step(dt){if(!C.lead())return;const T=G.S.stat.time||0;if(id==null){wait-=dt;if(T<FIRST||wait>0)return;wait=5;const c=find();if(c)o.start(c);return}
   const c=K.ids.get(id);if(!c||c.opened||c.cont){id=null;wait=rnd(...EVERY);return}if(c.auto)return;
   const p=c.b?.translation?.()||c,d=nearest(p);if(d<NEAR){hush=true;t=9;return}if(hush){if(d<AWAY)return;hush=false;t=rnd(.7,1.4)}
   if((t-=dt)>0)return;t=d>22?rnd(9,16):rnd(4,8);const n=2+(Math.random()<.4);o.knock(p,n);C.tell(id,n);if(!told&&d<9){told=true;C.said()}}};
 return o}
