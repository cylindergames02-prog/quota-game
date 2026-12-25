/* The books. There are exactly a million pieces in the hall and nothing new ever comes. When one piece in the sluice is written down as several,
   the others must be gone as well: crates burn away, from the far end towards the gate, so that the hall is empty when the quota is full.
   Only the computer in charge decides (N.lead); the others are told which crates went ('wo'). */
import {G,QUOTA,cam,rnd} from './core.js';
import * as K from './stock.js';
const CROWD=9,NEAR=6.5; // burning at the same time; how close to somebody a crate is left alone
export function makeBooks({items,boxes,players,held,bags,auth,tell,burn,sweepOut,first,over,let:leave}){
 let plan=null,from=0,wait=0,done=0;
 const inside=e=>e[0]>=300&&e[0]<400?K.unitsPack(e[0]-300,e[8]):e[0]>=200&&e[0]<300?10:1,sum=L=>(L||[]).reduce((n,e)=>n+inside(e),0);
 const inBox=b=>{if(b.cont){if(!b.opened&&!b.auto||!b.todo)return b.empty?0:K.unitsOf(b);if(b.empty)return 0;let n=sum(b.todo);if(b.moving)for(const t of b.list)n+=t.units;for(let i=(b.cur||0)+1;i<4;i++)n+=sum(b.sec?.[i]);return n}return b.todo?sum(b.todo):K.unitsOf(b)};
 const o={
  /** everything that is really there */
  there(){let n=0;for(const c of K.crates)n+=K.unitsOf(c);for(const b of boxes)n+=inBox(b);for(const i of items)if(!i.paid)n+=i.t.units;for(const h of held())n+=h.t.units;return n+bags()},
  owed:()=>Math.max(0,QUOTA-G.S.count),
  reset(){plan=null;from=0;done=0},
  /** the far end first, and in every pile from the top */
  order(){if(!plan){plan=[];for(const c of K.cols){const r=c.x+K.toss('w'+c.id)()*7+(Math.abs(c.z)>11?0:1.5);c.spec.forEach((s,k)=>plan.push({id:`s${c.id}.${k}.${c.gen}`,r,y:s.y}))}for(const b of boxes)if(b.cont)plan.push({id:b.nid,r:b.x+5,y:0});plan.sort((a,b)=>a.r-b.r||b.y-a.y)}return plan},
  /** at once and without a show: a hall that somebody comes back to */
  settle(){let D=o.there()-o.owed();const P=o.order(),gone=[];for(const e of P){if(D<=0)break;const c=K.ids.get(e.id);if(!c||c.opened||!c.still&&!c.cont)continue;const u=K.unitsOf(c);if(u>D)continue;D-=u;gone.push(e.id);o.drop(c,true)}from=0;return gone},
  /** this one goes. Out of sight it is simply not there any more */
  drop(c,quiet){leave(c);if(c.cont){K.hollowOut(c);return}if(quiet||K.unseen(c.x,c.z)||K.going.length>CROWD*1.6||Math.hypot(c.x-cam.position.x,c.z-cam.position.z)>46){K.destroy(c);return}burn(c)},
  step(dt){if((wait-=dt)>0)return;wait=.22;const owed=o.owed();if(done)return;let D=o.there()-owed;
   if(owed<=0||D<0&&-D>owed-120&&!K.crates.size&&![...boxes].some(b=>inBox(b)>0)&&o.there()<120){done=1;o.close();return}
   if(D<25)return;const P=o.order(),W=players();while(from<P.length&&!K.ids.has(P[from].id))from++;const gone=[];let tried=0,busy=false;
   const near=c=>W.some(w=>Math.hypot(w.x-c.x,w.z-c.z)<NEAR+c.T.s[0]/2);
   for(let i=from;i<P.length&&gone.length<40&&tried<160&&D>=25;i++){const c=K.ids.get(P[i].id);if(!c||c.opened||c.auto||c.empty||!c.still&&!c.cont)continue;tried++;if(near(c)||K.above(c).length)continue;const u=K.unitsOf(c);if(u>D)continue;
    if(K.going.length>=CROWD&&!K.unseen(c.x,c.z)){busy=true;break}D-=u;gone.push(P[i].id);o.drop(c)}
   // nothing left in its place: crates that were moved, and what lies about
   if(!gone.length&&!busy&&tried<8&&D>=25){for(const b of[...K.crates,...boxes]){if(gone.length>5)break;if(b.cont||b.opened||b.auto||b.ride||b.held||b.inside||!b.still&&(!b.fix||!auth(b))||K.above(b).length||W.some(w=>Math.hypot(w.x-b.x,w.z-b.z)<3))continue;const u=inBox(b);if(u>D)continue;D-=u;gone.push(b.nid);o.drop(b)}
    if(!gone.length){let n=0;for(const i of[...items]){if(n>3||D<i.t.units)break;if(i.counted||i.belt||i.box&&i.held||!auth(i))continue;const p=i.b.translation();if(W.some(w=>Math.hypot(w.x-p.x,w.z-p.z)<4))continue;D-=i.t.units;n++;sweepOut(i)}}}
   if(gone.length){tell(gone);first?.(gone.length)}},
  /** the quota is full: nothing is left */
  close(){if(G.S.count<QUOTA)G.S.count=QUOTA;const L=[];for(const c of[...K.crates,...boxes])if(!c.opened||c.cont)L.push(c.nid);tell(L,1);o.wipe(L);over()},
  wipe(L){let k=0;for(const id of L){const c=K.ids.get(id);if(c&&!c.empty){const q=k++>150;setTimeout(()=>{if(K.ids.get(id)===c)o.drop(c,q)},rnd(0,2500))}}for(const i of items)if(!i.counted)setTimeout(()=>{if(items.has(i)&&auth(i))sweepOut(i)},rnd(0,3000))}};
 return o}
