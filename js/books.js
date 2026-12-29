/* The books. There are exactly a million pieces in the hall and nothing new ever comes; every piece counts once. So whatever gets lost on the way
   (a special find took its place in a crate, it fell where nobody can reach it) has to turn up again, or the quota could never be met: it goes
   straight into the press, without a word (without a press it waits until there is one). Only the computer in charge decides (N.lead). */
import {G,QUOTA,cam,rnd} from './core.js';
import * as K from './stock.js';
const LATE=9,HIGH=.9; // seconds something has to be missing; what lies higher than this in the empty hall is out of reach
export function makeBooks({items,boxes,held,bags,extra,auth,tell,burn,sweepOut,back,over,units,let:leave}){
 let plan=null,done=0,wait=0,win=[],high=0;
 const inside=e=>e[0]>=300&&e[0]<400?K.unitsPack(e[0]-300,e[8]):e[0]>=200&&e[0]<300?10:1,sum=L=>(L||[]).reduce((n,e)=>n+inside(e),0);
 const inBox=b=>{if(b.cont){if(!b.opened&&!b.auto||!b.todo)return b.empty?0:K.unitsOf(b);if(b.empty)return 0;let n=sum(b.todo);if(b.moving)for(const t of b.list)n+=t.units;for(let i=(b.cur||0)+1;i<4;i++)n+=sum(b.sec?.[i]);return n}return b.todo?sum(b.todo):K.unitsOf(b)};
 const o={
  /** everything that is really there */
  there(){let n=0;for(const c of K.crates)n+=K.unitsOf(c);for(const b of boxes)n+=inBox(b);for(const i of items)if(!i.paid)n+=units(i);for(const h of held())n+=h.t.units;return n+bags()+extra()},
  owed:()=>Math.max(0,QUOTA-G.S.count),
  reset(){plan=null;done=0;win=[]},
  /** the far end first, and in every pile from the top */
  order(){if(!plan){plan=[];for(const c of K.cols){const r=c.x+K.toss('w'+c.id)()*7+(Math.abs(c.z)>11?0:1.5);c.spec.forEach((s,k)=>plan.push({id:`s${c.id}.${k}.${c.gen}`,r,y:s.y}))}for(const b of boxes)if(b.cont)plan.push({id:b.nid,r:b.x+12,y:0});plan.sort((a,b)=>a.r-b.r||b.y-a.y)}return plan},
  /** at once and without a show: a hall that somebody comes back to */
  settle(){let D=o.there()-o.owed();const P=o.order(),gone=[];let best=null,bu=1e9;for(const e of P){const c=K.ids.get(e.id);if(!c||c.opened||!c.still&&!c.cont)continue;const u=K.unitsOf(c);if(u<=D){D-=u;gone.push(e.id);o.drop(c,true)}else if(u<bu){bu=u;best=c}}
   // a few too many are left: one more small crate goes, and what is missing then turns up later
   if(D>0&&best){gone.push(best.nid);o.drop(best,true)}return gone},
  /** this one goes. Out of sight it is simply not there any more */
  drop(c,quiet){leave(c);if(c.cont){K.hollowOut(c);return}if(quiet||K.unseen(c.x,c.z)||K.going.length>14||Math.hypot(c.x-cam.position.x,c.z-cam.position.z)>46){K.destroy(c);return}burn(c)},
  step(dt){if((wait-=dt)>0||done)return;wait=.5;if(o.owed()<=0){done=1;o.close();return}
   // only what has been missing (or too much) all the time for a while is really missing
   win.push(o.owed()-o.there());if(win.length<LATE*2)return;const lack=Math.min(...win),many=-Math.max(...win);win.shift();
   if(lack>0){if(back(lack))win=[]}
   else if(many>60){for(const e of o.order()){const c=K.ids.get(e.id);if(!c||c.opened||!c.still||!K.unseen(c.x,c.z)||K.above(c).length||K.unitsOf(c)>many)continue;tell([c.nid]);o.drop(c,true);win=[];break}}
   // at the very end nothing may lie where nobody gets at it
   if(!K.crates.size&&(high=(high+1)%8)===0)for(const i of items){if(i.counted||i.belt||i.box||i.held||!auth(i)||!i.b.isSleeping())continue;const p=i.b.translation();if(p.y-i.t.R<HIGH&&p.x>-65.3)continue;sweepOut(i);break}},
  /** the quota is full: nothing is left */
  close(){const L=[];for(const c of[...K.crates,...boxes])if(!c.opened||c.cont)L.push(c.nid);tell(L,1);o.wipe(L);over()},
  wipe(L){let k=0;for(const id of L){const c=K.ids.get(id);if(c&&!c.empty){const q=k++>150;setTimeout(()=>{if(K.ids.get(id)===c)o.drop(c,q)},rnd(0,2500))}}for(const i of items)if(!i.counted)setTimeout(()=>{if(items.has(i)&&auth(i))sweepOut(i)},rnd(0,3000))}};
 return o}
