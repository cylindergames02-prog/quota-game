/* Several people in one warehouse. Everybody simulates what they have touched last, the others see it follow.
   own: 0 it lies still and belongs to nobody, otherwise the number of the player whose computer moves it. ver: how often it changed hands. */
import {LINES} from './lines.js';import {N} from './net.js';
import {THREE,G,UP,clamp,rnd,fmt,usd,HP} from './core.js';
import {R,PX,PR} from './world.js';
import * as K from './stock.js';
import {makeWorker,makeMark,expect} from './crew.js';
import {todo} from './awards.js';
const r3=v=>Math.round(v*1000),ok=(...L)=>L.every(Number.isFinite),V=new THREE.Vector3(),Q=new THREE.Quaternion(),TQ=new THREE.Quaternion(),DYN=R.RigidBodyType.Dynamic,KIN=R.RigidBodyType.KinematicPositionBased,FIX=R.RigidBodyType.Fixed;
export function makeCoop(C){
 const iid=new Map(),crew=new Map(),me=C.me;let seq=0,n=0,quiet=0,ready=true,rot=0,mine=null,lastS='',lastBag='',lastPh='',wait=[],gripped=false;
 const isBox=e=>e.kind==='box',cols=e=>isBox(e)?[...(e.cs||[e.c]),...(e.hand?[e.hand]:[])]:[e.c],sensor=(e,on)=>{for(const c of cols(e))c.setSensor(on)};
 const pose=e=>{const p=e.b.translation(),q=e.b.rotation();return[r3(p.x),r3(p.y),r3(p.z),r3(q.x),r3(q.y),r3(q.z),r3(q.w)]};
 /** somebody else moves it: no weight, no contact, it only follows */
 const puppet=e=>{e.hp=e.w0=null;e.pin=0;if(isBox(e)&&(e.fix||!e.b)||e.held)return;if(e.belt)C.belt.leave(e);if(e.fix){e.fix=false}e.b.setBodyType(KIN,true);sensor(e,true);e.tp=null;e.tv=null};
 const real=(e,awake)=>{if(isBox(e)&&(e.fix||!e.b)||e.held)return;sensor(e,false);e.b.setBodyType(DYN,awake);if(awake&&e.tv)e.b.setLinvel(e.tv,true);e.tp=e.tv=null};
 const setPose=(e,a)=>{Q.set(a[3],a[4],a[5],a[6]).normalize();e.b.setTranslation({x:a[0]/1000,y:a[1]/1000,z:a[2]/1000},true);e.b.setRotation(Q,true)};
 const calm=(e,a,fix)=>{e.own=0;e.wk=0;sensor(e,false);if(a)setPose(e,a);if(fix&&!isBox(e)){e.fix=true;e.b.setBodyType(FIX,false);e.tp=null;return}e.b.setBodyType(DYN,false);e.b.setLinvel({x:0,y:0,z:0},false);e.b.setAngvel({x:0,y:0,z:0},false);e.tp=null;
  // Rapier lets a body that is put to sleep by force drop through the floor: hold it still until it falls asleep by itself
  e.pin=45;e.hp=e.b.translation()};
 const find=id=>iid.get(id)||K.ids.get(id)||C.props.by.get(id),LISTS=()=>[C.items,C.boxes,C.props.list];
 /** what comes over the wire is only taken as numbers and plain words */
 const num=v=>Number.isFinite(v)?v:0,tidy=s=>{const o={};if(s?.lv)o.lv=Object.fromEntries(UP.map(u=>[u.key,clamp(num(s.lv[u.key])|0,0,u.v.length-1)]));for(const k of['count','cash'])if(s&&k in s)o[k]=num(s[k]);for(const k of['found','got','clm','stat'])if(s?.[k]&&typeof s[k]==='object'){o[k]={};for(const q in s[k])if(/^\w{1,24}$/.test(q))o[k][q]=num(s[k][q])}return o},call=a=>clamp(num(a),0,60);
 const pack=(v,m=2000)=>clamp(num(v)|0,0,m),early=new Map(),claims=[],past=[],ZERO={x:0,y:0,z:0},spots=[],hush=(p,r,t=20)=>{spots.push([p.x,p.y,p.z,r*r,n+t]);if(spots.length>400)spots.shift()},hushed=p=>{for(const s of spots){const x=p.x-s[0],y=p.y-s[1],z=p.z-s[2];if(x*x+y*y+z*z<s[3])return true}return false},round=b=>hush(b.b?b.b.translation():b,1+Math.hypot(...b.T.s)/2,30);
 const SEES={find,/** two sit at the computer */pair:()=>crew.size>0,/** what comes flying towards somebody who holds his arms up */coming(w){let r=null,bd=4.5;for(const L of[C.boxes,C.props.list])for(const b of L){if(!b.b||!b.g||b.fix||b.ride||b.cont||b.inside||b===C.heldBox||b===C.props.held)continue;const v=o.other(b)?b.tv:b.b.linvel();if(!v||v.x*v.x+v.y*v.y+v.z*v.z<2.9)continue;const p=b.g.position,d=Math.hypot(p.x-w.x,p.y-w.y-1.4,p.z-w.z);if(d<bd){bd=d;r=b}}return r},get cart(){return C.cart},get taped(){return G.S.lv.tape}};
 const o={crew,iid,coming:SEES.coming,
  get ready(){return ready},newId:()=>`${N.id}:${++seq}`,
  other:e=>N.on&&!!e.own&&e.own!==N.id,
  /** may I decide what becomes of it? */
  auth:e=>!N.on||e.own===N.id||!e.own&&N.lead,
  claim(e){if(!N.on||e.own===N.id)return;const was=e.own;e.ver=(e.ver||0)+1;e.own=e.by=N.id;e.hp=e.w0=null;e.pin=0;if(was)real(e,true);if(e.belt)C.belt.leave(e);if(!isBox(e)&&e.fix){e.fix=false;e.q=0;e.b.setBodyType(DYN,true)}claims.push(isBox(e)?e.nid:e.id,e.ver)},
  claimBox(b){o.claim(b);for(const it of C.items)if(it.box===b)o.claim(it);for(const c of C.boxes)if(c.inside===b)o.claim(c)},
  puppet,real,
  /** what lies in the sluice when it opens is the host's business */
  hand(e){if(e.own===N.host)return;e.ver=(e.ver||0)+1;e.own=e.by=N.host;if(N.lead)real(e,true);else puppet(e)},
  /** something has just come into being here; the others may already have done something with it */
  arrived(it){const q=early.get(it.id);if(!q)return false;early.delete(it.id);if(q.x)return true;it.ver=q.v;it.by=q.f;if(q.r){it.own=0;it.late=q.r}else{it.own=q.f;puppet(it)}return false},
  spawned(it,t,p,v,w){N.send('sp',it.id,t.id,...pose(it),r3(v?.x||0),r3(v?.y||0),r3(v?.z||0),it.u||0,it.w||0)},
  /** before the physics step: what others move is led after them */
  pre(){if(!N.on)return;for(const L of LISTS())for(const e of L){if(!e.tp||!e.b||e.ride||e.held)continue;const p=e.b.translation(),q=e.b.rotation(),k=.30;e.b.setNextKinematicTranslation({x:p.x+(e.tp.x-p.x)*k,y:p.y+(e.tp.y-p.y)*k,z:p.z+(e.tp.z-p.z)*k});e.b.setNextKinematicRotation(TQ.set(q.x,q.y,q.z,q.w).slerp(e.tq,k))}
   if(C.cart.by&&C.cart.to){const c=C.cart,[x,z,y]=c.to;c.x+=(x-c.x)*.25;c.z+=(z-c.z)*.25;let d=((y-c.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;c.yaw+=d*.25}},
  /** after the physics step: take what I have set in motion, let go of what lies still, tell the others */
  post(){if(!N.on)return;n++;if(!ready){N.out.length=claims.length=0;N.flush();return}while(past.length&&past[0].n<n-300)past.shift();if(n%60===0)o.ask();if(C.heldBox&&C.heldBox.own!==N.id)C.letFall();if(N.lead)K.hook.eyes=[...crew.values()].map(w=>({x:w.tx,z:w.tz}));if(quiet>0)quiet--;const turn=n%4===0,mv=[],rel=[],awake=[];
   for(const L of LISTS())for(const e of L){if(!e.b||e.held||e.ride||isBox(e)&&(e.fix||e.cont))continue;const id=isBox(e)?e.nid:e.id;if(e.late){const a=e.late;e.late=null;if(!e.own)calm(e,a.slice(0,7),a[7])}
    if(e.own===N.id){if(!turn||e===C.heldBox||e===C.props.held)continue;if(e.fix||e.b.isSleeping()){rel.push(id,...pose(e),e.fix?1:0);e.own=0;e.wk=0}else awake.push(e)}
    else if(!e.own&&!e.fix){if(e.b.isSleeping()){e.wk=e.pin=0;if(!quiet&&e.hp&&!hushed(e.hp))e.hp=null;continue}const p=e.b.translation();if(quiet>0||e.pin>0||hushed(p)){if(e.pin>0)e.pin--;e.hp??=p;e.b.setTranslation(e.hp,false);e.b.setLinvel(ZERO,false);e.b.setAngvel(ZERO,false);e.wk=0;continue}e.hp=null;if(!e.wk){e.wk=1;e.w0??=p;continue}e.wk++;const d=Math.hypot(p.x-e.w0.x,p.y-e.w0.y,p.z-e.w0.z);if(d>.02)o.claim(e)}}
   while(spots.length&&spots[0][4]<n)spots.shift();
   if(claims.length)N.send('c',claims.splice(0));
   if(turn){if(C.heldBox)awake.unshift(C.heldBox);if(C.props.held)awake.unshift(C.props.held);const M=170;if(awake.length>M){rot=(rot+M)%awake.length;awake.push(...awake.splice(0,rot));awake.length=M}for(const e of awake)mv.push(isBox(e)?e.nid:e.id,...pose(e));if(mv.length)N.send('m',mv);if(rel.length)N.send('r',rel)}
   if(n%3===0){const b=C.heldBox||C.props.held;N.send('p',+me.x.toFixed(3),+me.y.toFixed(3),+me.z.toFixed(3),+me.yaw.toFixed(3),+me.pitch.toFixed(3),(me.run?1:0)|(me.ground?0:2)|(C.broom.on?4:0)|(b||me.duo?8:0)|(C.cart.on?16:0)|(C.prying?32:0)|(C.broom.on&&C.inp.thr?64:0)|(C.broom.on&&C.broom.kind?128:0)|(C.team().up>0||me.hang?256:0)|(C.team().hand?512:0)|(me.sit?1024:0)|(me.pc?me.pc>1?49152:16384:0)|(me.down&&!me.down.up?2048:0)|(C.basket.tip>.02&&C.inp.thr?4096:0)|(me.low?8192:0),C.held.length,b?b.nid||b.id:0);{const d=me.duo;if(d)N.send('gp',d.id,d.k,d.lead?1:0,r3(d.ix),r3(d.iz),C.inp.use?1:0,d.up?1:0);else if(gripped)N.send('gp',0);gripped=!!d}if(C.cart.on)N.send('cs',+C.cart.x.toFixed(3),+C.cart.z.toFixed(3),+C.cart.yaw.toFixed(3),1)}
   if(n%30===0){const b=C.held.slice(-14).map(h=>h.t.id),u=C.held.reduce((n,h)=>n+h.t.units,0),s=b.join()+'/'+u;if(s!==lastBag){lastBag=s;N.send('bg',b,u)}
    if(!N.lead){const k=Object.keys(todo);if(k.length){N.tell(N.host,'tk',{...todo});for(const q of k)delete todo[q]}}}
   if(N.lead){if(n%12===0)o.share();if(n%20===0)o.phone();if(wait.length&&n%10===0&&C.flush.t<=0&&![...C.boxes].some(b=>b.auto||b.moving)){N.flush();const w=o.world();for(const id of wait.splice(0))if(N.names.has(id))N.tell(id,'w',w)}}
   o.bonks();N.flush()},
  /** whoever moves something says so all the time. Silence about it: ask whether it is still theirs */
 ask(){const q=new Map();for(const L of LISTS())for(const e of L){if(!e.own||e.own===N.id||!e.b||e.held||e.ride||isBox(e)&&(e.fix||e.cont)){e.hush=0;continue}if((e.hush=(e.hush||0)+1)<5)continue;e.hush=2;const k=N.names.has(e.own)?e.own:N.host;if(k===N.id){o.claim(e);continue}if(!q.has(k))q.set(k,[]);if(q.get(k).length<60)q.get(k).push(isBox(e)?e.nid:e.id)}for(const[k,L]of q)N.tell(k,'wh',L)},
  share(now){const S=G.S,s={count:S.count,cash:S.cash,lv:S.lv,found:S.found,got:S.got,clm:S.clm,stat:{...S.stat,time:Math.round(S.stat.time||0)}},j=JSON.stringify(s);if(j!==lastS||now){lastS=j;N.send('S',s)}},
  phone(){const s=C.phone.state(),k=`${s>0}`;if(k!==lastPh||n%60===0){lastPh=k;N.send('ph',s)}},
  /** room in the basket of somebody who has their hands free */
  takes:w=>!(w.fl&(8|16|4|256|512|2048))&&!w.hold&&w.n<C.cap()-1,
  give(w,t){N.tell(w.id,'gv',t.id);w.n++},
  lifted(w,pull){N.tell(w.id,'lf',pull);C.tick('boost')},
  /** what I throw can hit people */
  bonks(){if(!crew.size)return;for(const L of[C.boxes,C.props.list])for(const b of L){if(!b.tossed&&!b.falling||b.hitw||b.own!==N.id||!b.b||b.fix||b.ride||b===C.heldBox||b===C.props.held)continue;const p=b.b.translation(),v=b.b.linvel(),s=Math.hypot(v.x,v.y,v.z);if(s<4)continue;for(const w of crew.values()){if(w.fl&2048)continue;let dx=w.tx-p.x,dz=w.tz-p.z;
    // arms up: by the time they see it fall it would be broken here, so it is caught from here
    if(w.fl&256){if(!w.hold&&Math.hypot(dx,p.y-w.ty-1.25,dz)<.9+Math.min(b.T.s[0],1.4)/2){b.tossed=0;N.tell(w.id,'cb',b.nid||b.id);break}continue}if(Math.hypot(dx,dz)<.05){dx=Math.sin(n)*.1;dz=Math.cos(n)*.1}const d=Math.hypot(dx,dz);if(d>b.T.s[0]/2+.22||p.y-b.T.s[1]/2>w.ty+1.75||p.y<w.ty+.5)continue;b.hitw=1;w.hit=.7;N.tell(w.id,'cu',r3(dx/(d||1)),r3(dz/(d||1)),b.word?b.id:b.tossed?0:-1);C.tick('bonk');b.b.setLinvel({x:v.x*-.2,y:1.2,z:v.z*-.2},true);b.vyp=1.2;break}}
   for(const it of C.items){if(it.own!==N.id||it.bonk||it.far==null)continue;const p=it.b.translation(),v=it.b.linvel(),s=Math.hypot(v.x,v.y,v.z);if(s<2.5)continue;for(const w of crew.values()){const d=Math.hypot(p.x-w.tx,p.z-w.tz);if(p.y<w.ty+.2||p.y>w.ty+2.1||d>.8)continue;
    // somebody who looks at you with room in the basket catches it
    if(!(w.fl&2108)&&!w.hold&&w.n<C.cap()&&-(v.x*-Math.sin(w.tyaw)+v.z*-Math.cos(w.tyaw))/s>.45){it.bonk=true;N.tell(w.id,'ca',it.id);C.tick('catch');break}
    if(p.y<w.ty+1.85&&d<.34+it.t.R*.5){it.bonk=true;it.lost=true;it.b.setLinvel({x:v.x*-.25,y:Math.abs(v.y)*.3+.6,z:v.z*-.25},true);w.hit=.5;C.bonk(it.t,p,w.id);N.tell(w.id,'bk',it.t.id,r3(v.x/s),r3(v.z/s));C.tick('bonk');break}}}},
  /** how many colleagues have taken hold of it (js/haul.js) */
  hands(b){if(!N.on||!b)return 0;const id=b.nid||b.id;let k=0;for(const w of crew.values())if(w.duo?.id===id&&!(w.fl&2048))k++;return k},
  /** the leaf blower pushes colleagues along */
  windy(L,cone,dt){for(const w of crew.values()){const fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw),dx=w.tx-me.x,dz=w.tz-me.z,a=dx*fx+dz*fz;w.wind=(w.wind||0)-dt;if(a<.2||a>L||Math.abs(w.ty-me.y)>1.3||Math.abs(dx*-fz+dz*fx)>cone(a)+.25||w.wind>0)continue;w.wind=.15;N.tell(w.id,'bw',r3(fx*(1-.5*a/L)),r3(fz*(1-.5*a/L)))}},
  /** the colleague right in front of me */
  facing(){const fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw);let best=null,bd=1.75;for(const w of crew.values()){if(w.fl&2048)continue;const dx=w.tx-me.x,dz=w.tz-me.z,d=Math.hypot(dx,dz);if(d<bd&&Math.abs(w.ty-me.y)<1.2&&(dx*fx+dz*fz)/(d||1)>.82){bd=d;best=w}}return best},
  /** hard: he came running, and that knocks the other one off his feet */
  shove(w,hard){N.tell(w.id,'sh',r3(-Math.sin(me.yaw)),r3(-Math.cos(me.yaw)),hard?1:0);N.send('ge');w.hit=.35;C.tick('shove')},
  /** show the others something */
  point(p,k=1,e=null){if(!N.on)return false;mine??=makeMark(N.id,N.names.get(N.id));mine.show(p,k,e);N.send('pt',r3(p.x),r3(p.y),r3(p.z),k,e?.nid||0);C.tick('point');return true},get mark(){return mine},
  draw(dt,cam,put){mine?.draw(dt,cam);if(!crew.size)return;for(const w of crew.values())w.draw(dt,cam,put,C.foot,SEES);},
  /** everything that is not the way it was on the first day */
  world(){const S=G.S,gone=[],cr=[],it=[];K.cols.forEach((c,i)=>c.spec.forEach((s,k)=>{const id=`s${i}.${k}.${c.gen}`,e=K.ids.get(id);if(!e){gone.push(id);return}if(e.still&&e.col||!e.still&&e.fix&&e.col&&!e.opened)return;cr.push(desc(e))}));
   const done=new Set(cr.map(c=>c[0]));for(const e of[...K.crates,...C.boxes])if(!e.cont&&!done.has(e.nid)&&!(e.col&&(e.still||e.fix&&!e.opened)))cr.push(desc(e));
   for(const i of C.items)it.push([i.id,i.t.id,...pose(i),i.own||0,i.ver||0,i.counted?1:0,1,i.fix?1:0,i.box?i.box.nid:0,i.belt?1:0,i.u||0,i.w||0,i.by||0]);
   const ct=[];for(const e of C.boxes)if(e.cont)ct.push([K.cols.length?+e.nid.slice(1).split('.')[0]:0,e.gen,e.opened?1:0,e.seed||0,e.fk||'',e.cur||0,e.empty?1:0,e.full||0,e.own||0]);
   const c=C.cart;return{S:{count:S.count,cash:S.cash,lv:S.lv,found:S.found,got:S.got,clm:S.clm,stat:S.stat},gen:K.cols.map(c=>c.gen),gone,cr,it,ct,belt:C.belt.why,slide:C.slide.on?[...C.slide.a,...C.slide.b]:0,load:C.press.list.map(m=>m.load),cart:[c.x,c.z,c.yaw,c.riders.map(r=>[r.b.nid,r.x,r.y,r.z,r.ry])],ph:C.phone.state(),pr:C.props.state(),dk:C.air(),pv:C.props.list.map(e=>[e.own||0,e.ver||0,e.by||0]),cut:[[N.id,N.sent],...N.seen]}},
  apply(w){C.clear();Object.assign(G.S,tidy(w.S));C.air(w.dk);K.regen(w.gen);for(const id of w.gone){const e=K.ids.get(id);if(e)K.destroy(e)}
   for(const d of w.cr){const[id,ti,v,tone,a,fl,op,ins,full,own,ver,by]=d;let e=K.ids.get(id);const P=a.map(v=>v/1000);Q.set(P[3],P[4],P[5],P[6]).normalize();if(e){const col=e.col;K.loosen(e,null,true);if(fl&8&&col)e.col=col}else{e=K.born(ti,P[0],P[1],P[2],Q.clone(),null,id,v)}e.ins=ins;if(fl&4){K.openQuiet(e,op);e.full=full;e.b.setEnabledRotations(true,true,true,true)}setPose(e,a);e.own=0;e.ver=ver;e.by=num(by);e.want=[fl,own]}
   for(const d of w.cr){const e=K.ids.get(d[0]);if(e.ins)e.inside=K.ids.get(e.ins)||null}
   for(const[i,gen,op,seed,fk,cur,empty,full,own]of w.ct){const e=[...C.boxes].find(b=>b.cont&&b.nid.startsWith(`k${i}.`));if(!e)continue;K.shut(e,gen);if(!op)continue;C.fillBox(e,seed,fk);e.todo=[];e.cur=cur;e.full=full;e.own=own;K.openCont(e);e.popT=9;e.awake=true;C.skipTo(e,cur);e.empty=!!empty}
   C.belt.set(G.S.lv);C.press.set(G.S.lv);C.press.list.forEach((m,i)=>m.load=m.worth=pack(w.load?.[i],1e6));for(const[id,t,...a]of w.it){const ty=C.all[t];if(!ty)continue;const i=C.spawnItem(ty,{x:a[0]/1000,y:a[1]/1000,z:a[2]/1000},null,Q.set(a[3],a[4],a[5],a[6]).normalize().clone(),null,{id,sleep:true,quiet:true,box:a[12]?K.ids.get(a[12])||null:null,u:pack(a[14]),w:num(a[15])});if(!i)continue;i.ver=a[8];i.by=num(a[16]);i.counted=!!a[9];if(a[11]){i.fix=true;i.b.setBodyType(FIX,false)}if(a[13]&&C.belt.ride(i))continue;if(a[7]){i.own=a[7];if(i.own!==N.id)puppet(i)}}
   for(const d of w.cr){const e=K.ids.get(d[0]),[fl,own]=e.want;if(fl&2)K.settle(e);else calm(e);if(own&&own!==N.id){e.own=own;puppet(e)}}
   const[x,z,yaw,rid]=w.cart,c=C.cart;C.levels();c.x=x;C.belt.state(String(w.belt||''));if(Array.isArray(w.slide)&&w.slide.length===6&&ok(...w.slide))C.slide.put(w.slide.slice(0,3),w.slide.slice(3));c.z=z;c.yaw=yaw;for(const[id,a,b,d,ry]of rid){const e=K.ids.get(id);if(!e)continue;if(e.fix)K.loosen(e,null,true);real(e,false);c.ride(e,a,b,d,ry,true)}if(c.w)c.put(true);C.props.load(w.pr);C.props.list.forEach((e,i)=>{const v=w.pv?.[i];if(!Array.isArray(v))return;e.ver=num(v[1]);e.by=num(v[2]);if(v[0]&&v[0]!==N.id){e.own=num(v[0]);puppet(e)}});C.recount();C.phone.put(call(w.ph));quiet=60;ready=true},
  begin(){expect();document.body.classList.add('team');ready=N.lead;n=0;lastS=lastBag=lastPh='';claims.length=past.length=0;early.clear();crew.clear();for(const[id,nm]of N.names)if(id!==N.id)crew.set(id,makeWorker(id,nm));if(N.lead)for(const L of LISTS())for(const e of L)e.own=0},
  /** the host started all over again */
  restart(){if(N.on&&N.lead){for(const id of N.names.keys())if(id!==N.id)N.tell(id,'w',o.world())}},
  end(){document.body.classList.remove('team');for(const w of crew.values())w.gone();crew.clear();K.hook.eyes=[]}};
 const desc=e=>[e.nid,e.ti,e.v,e.tone,e.b?pose(e):(()=>{Q.setFromAxisAngle(V.set(0,1,0),e.ry);return[r3(e.x),r3(e.y),r3(e.z),r3(Q.x),r3(Q.y),r3(Q.z),r3(Q.w)]})(),(e.still?1:0)|(e.fix?2:0)|(e.opened?4:0)|(e.col?8:0),e.op||'',e.inside?.nid||0,e.full||0,e.fix||e.ride?0:e.own||0,e.ver||0,e.by||0];
 const H=N.handlers,on=(k,f,twice)=>H[k]=(from,...a)=>{if(N.now&&past.length<9000)past.push({n,f,from,a,k:N.now,twice});if(ready)f(from,...a)},lead=f=>(from,...a)=>{if(from===N.host)f(from,...a)};
 H.in=id=>{crew.set(id,makeWorker(id,N.names.get(id)));lastS=lastBag='';if(N.lead){wait.push(id);setTimeout(()=>{if(!C.seen('joined',N.names.get(id)))C.aloud('join')},4000)}C.log(`${N.names.get(id)} has clocked in`);C.crewed();C.dirty()};
 H.out=(id,name,moved)=>{setTimeout(()=>{C.dirty();C.crewed()},50);const w=crew.get(id);w?.gone();crew.delete(id);if(w&&N.lead)setTimeout(()=>{if(!C.seen('left',name))C.aloud('leave')},2500);if(w&&N.lead)w.bag.forEach((t,i)=>C.spawnItem(t,{x:w.tx+Math.sin(i*2.4)*.2,y:w.ty+.8+i*.12,z:w.tz+Math.cos(i*2.4)*.2},{x:0,y:0,z:0}));if(!crew.size)K.hook.eyes=[];for(const L of LISTS())for(const e of L)if(e.own===id){if(N.lead){if(isBox(e)&&e.b&&!e.fix&&!e.cont)e.b.setEnabledRotations(e.opened,true,e.opened,true);e.own=id;o.claim(e)}else{e.own=N.host}}if(C.cart.by===id)C.cart.by=0;C.log(`${name} has gone home`);if(moved&&N.lead)C.log('You are in charge of the shift now')};
 H.lost=why=>C.lost(why);
 /** two people took hold of the same crate before either could see it: on every computer the same one of them gets it. On the cart, in a crane or half open it stays what it is */
 const yields=(b,f,v)=>{const w=b.ver||0;b.ver=Math.max(w,v);if(b.auto&&b.fix&&b.own===N.id)N.send('ho',b.nid,...pose(b));if(b.ride||b.auto||v<w||v===w&&b.by&&b.by<f)return false;if(b===C.heldBox){C.letFall();C.log(`${N.names.get(f)} was quicker`)}return true};
 H.p=(from,...s)=>{if(ok(...s.slice(0,7)))crew.get(from)?.set(s)};
 /** the picture of the warehouse was taken a moment ago: what the others have sent since comes on top of it. Whoever was already in has had the rest of it (messages, sounds) */
 H.w=lead((_,w)=>{const was=ready,cut=new Map(Array.isArray(w.cut)?w.cut:[]),L=past.filter(m=>m.k>(cut.get(m.from)??0)&&(m.twice||!was));ready=true;o.apply(w);for(const m of L)try{m.f(m.from,...m.a)}catch(e){console.warn('net',e)}C.joined()});
 on('bg',(f,b,u)=>{const w=crew.get(f);if(w){w.bag=b.map(i=>C.all[i]).filter(Boolean).slice(0,14);w.units=clamp(num(u),0,2000)}});
 on('sp',(f,id,t,...a)=>{const ty=C.all[t];if(!ty||iid.has(id)||!ok(...a))return;const i=C.spawnItem(ty,{x:a[0]/1000,y:a[1]/1000,z:a[2]/1000},null,Q.set(a[3],a[4],a[5],a[6]).normalize().clone(),null,{id,sleep:true,quiet:true,u:pack(a[10]),w:num(a[11])});if(!i)return;i.own=f;puppet(i);i.tp=new THREE.Vector3(a[0]/1000+a[7]/1e4,a[1]/1000+a[8]/1e4,a[2]/1000+a[9]/1e4);i.tq=Q.clone()},1);
 on('c',(f,L)=>{for(let i=0;i<L.length;i+=2){const e=find(L[i]),v=L[i+1];if(!e){const q=early.get(L[i]);/* the same rule as for what is there already: the later one gets it, of two at once the lower number */if(q?q.x||v<q.v||v===q.v&&q.f<f:early.size>=3000)continue;early.set(L[i],{f,v});continue}if(isBox(e)?!yields(e,f,v):v<(e.ver||0)||v===e.ver&&e.by&&e.by<f)continue;if(isBox(e)&&e.fix)K.loosen(e,null,true);e.ver=Math.max(e.ver||0,v);e.own=e.by=f;puppet(e)}},1);
 on('m',(f,L)=>{for(let i=0;i<L.length;i+=8){const e=find(L[i]);if(!e||e.own!==f||e.ride||e.held||isBox(e)&&(e.fix||!e.b))continue;e.hush=0;const a=L.slice(i+1,i+8);if(!ok(...a))continue;const p=new THREE.Vector3(a[0]/1000,a[1]/1000,a[2]/1000);if(e.tp){const v=p.clone().sub(e.tp).multiplyScalar(15);if(e.tv&&v.y-e.tv.y>2.2)C.hitAt(e,v.y-e.tv.y,p);e.tv=v;const c=e.b.translation();if(Math.hypot(c.x-p.x,c.y-p.y,c.z-p.z)>3)e.b.setTranslation(p,true)}e.tp=p;(e.tq??=new THREE.Quaternion()).set(a[3],a[4],a[5],a[6]).normalize()}},1);
 on('r',(f,L)=>{for(let i=0;i<L.length;i+=9){const e=find(L[i]);if(!e){const q=early.get(L[i]);if(q&&q.f===f)q.r=L.slice(i+1,i+9);continue}if(e.own&&e.own!==f||e.ride||e.held||isBox(e)&&(e.fix||!e.b))continue;calm(e,L.slice(i+1,i+8),L[i+8]);hush(e.b.translation(),isBox(e)?1.6:.4)}},1);
 /** somebody has heard nothing about it for a while: this is how it stands here */
 on('wh',(f,L)=>{if(!Array.isArray(L))return;const A=[];for(const id of L.slice(0,60)){const e=find(id);if(e?.b&&!e.held&&!e.ride&&!(isBox(e)&&(e.fix||e.cont))&&e.own!==N.id)A.push(id,e.own||0,e.ver||0,e.by||0,e.fix?1:0,...pose(e))}if(A.length)N.tell(f,'is',A)});
 on('is',(f,L)=>{if(!Array.isArray(L))return;for(let i=0;i<L.length;i+=12){const e=find(L[i]),[own,ver,by,fix,...a]=L.slice(i+1,i+12);if(!e?.b||e.own!==f||e.held||e.ride||isBox(e)&&(e.fix||e.cont)||!ok(own,ver,by,...a)||ver<(e.ver||0))continue;e.ver=ver;e.by=by;if(!own)calm(e,a,fix);else if(own!==N.id)e.own=own;else{o.claim(e)}}});
 on('x',(f,id,down)=>{const i=iid.get(id);if(!i){if(early.size<3000)early.set(id,{x:true});return}hush(i.b.translation(),.5);if(i.box)i.box.n--;/* the press took it */if(down&&!i.t.cube)C.press.mash(i);C.killItem(i,true);if(i.counted)C.recount()},1);
 on('dr',(f,id)=>{const i=iid.get(id);if(i&&!i.counted){C.dropped(i);C.seen('in',f,i.u??i.t.units)}},1);on('du',(f,id)=>{const i=iid.get(id);if(i?.counted){i.counted=false;C.recount()}},1);
 on('op',(f,id,seed,fk,op)=>{const b=K.ids.get(id);if(!b||b.opened)return;if(b.auto){if(b.own<=f)return;C.unfill(b)}const h=b===C.heldBox;if(h)C.letFall();C.beginOpen(b,seed,fk,op,f);{const w=crew.get(f);if(w)w.job=b}if(h)puppet(b)},1);
 on('ad',(f,id)=>{const b=K.ids.get(id);if(b&&b.opened&&!b.moving&&b.cur<3)C.advance(b)},1);
 on('va',(f,id)=>{const b=K.ids.get(id);if(b){round(b);C.vanish(b)}},1);
 on('lo',(f,id,v)=>{const b=K.ids.get(id);if(!b||b.cont||!yields(b,f,Number.isInteger(v)?v:(b.ver||0)+1))return;K.loosen(b,null,true);b.own=b.by=f;puppet(b);round(b)},1);
 /** it was being opened there while I lifted it: back it goes */
 on('ho',(f,id,...a)=>{const b=K.ids.get(id);if(!b||b.cont||b.fix||b.ride||!b.b||b.own!==f||!ok(...a))return;real(b,false);setPose(b,a);K.plant(b)},1);
 on('se',(f,id,...a)=>{const b=K.ids.get(id);if(!b||b.cont||b.fix||!b.b||b.own===N.id||!ok(...a))return;real(b,false);setPose(b,a);b.own=0;K.settle(b)},1);
 on('cl',(f,id,x,y,z,ry)=>{const b=K.ids.get(id);if(!b||b.ride||!ok(x,y,z,ry))return;if(b===C.heldBox)C.letFall();if(b.fix)K.loosen(b,null,true);real(b,false);b.own=0;C.cart.ride(b,x,y,z,ry)},1);
 on('cx',(f,id)=>{const b=K.ids.get(id);if(b)C.cart.leave(b)},1);
 on('cs',(f,x,z,yaw,by)=>{const c=C.cart;if(!ok(x,z,yaw))return;if(by&&c.on&&N.id>f)C.letGo();c.by=by?f:0;c.to=[x,z,yaw];if(!by){c.x=x;c.z=z;c.yaw=yaw;if(c.w)c.put()}},1);
 on('fl',(f,jam)=>{const w=crew.get(f);if(w)w.press=1;if(C.flush.t<=0)C.startFlush(!!jam)});on('uj',(f,who)=>C.unjam(!!who,true));
 on('bl',(f,id,...a)=>{const i=iid.get(id);if(!i||i.counted||i.belt||!ok(...a)||!C.belt.lv)return;setPose(i,a);C.belt.ride(i)},1);on('be',lead((_,w)=>C.belt.state(String(w))),1);
 on('pi',(f,u,w,t,id)=>{if(!N.lead||!ok(u,w,t)||!C.payOnce(id))return;const i=iid.get(id);if(i)i.paid=true;C.credit(clamp(u|0,0,2000),clamp(w,0,2000*150*7),t)});
 on('pd',lead((_,u,s,b)=>C.paidOut(u,s,b)));
 on('S',lead((_,s)=>{const lv=JSON.stringify(G.S.lv);Object.assign(G.S,tidy(s));if(JSON.stringify(G.S.lv)!==lv)C.levels();C.dirty()}),1);
 on('tk',(f,o)=>{if(N.lead)for(const k in o)if(/^\w{1,12}$/.test(k)&&Number.isFinite(o[k])&&o[k]>0)C.tick(k,Math.min(o[k],500),true)});
 on('fd',(f,k,eaten)=>{const t=C.relics.find(r=>r.key===k);if(!t)return;const was=G.S.found[k];G.S.found[k]=1;if(!was){if(eaten)C.novel(t,true);else C.log(`${N.names.get(f)} found: ${t.name}`)}C.dirty()});
 on('by',(f,i)=>{if(N.lead)C.buy(i|0,f)});on('bt',lead((_,i,s)=>{Object.assign(G.S,tidy(s));C.bought(i)}));on('aw',(f,i)=>{if(N.lead)C.claim(i|0,f)});on('ap',lead((_,i,s,m)=>{Object.assign(G.S,tidy(s));C.claimed(i|0,pack(m,1e7))}));
 on('ph',lead((_,s)=>C.phone.put(call(s))));on('an',f=>{const w=crew.get(f);if(w)w.phone=5;if(N.lead)C.advise(f)});on('td',(f,k)=>{if(N.lead)C.tips.did(String(k),f)});on('pw',lead((_,id)=>{if(typeof id==='number'&&crew.get(id))crew.get(id).phone=5;if(id!==N.id&&N.names.has(id))C.log(`${N.names.get(id)} is on the telephone`)}));
 on('tp',lead((_,k,n,m)=>{if(C.tips.has(k)&&Number.isInteger(n)&&LINES[k][n])C.hear(k,n,String(m??'').replace(/[<>&]/g,'').slice(0,140))}));
 on('sy',lead((_,s,k)=>C.say(String(s).slice(0,300),k|0)));on('cd',lead((_,b,m,q)=>C.card(String(b).slice(0,60),+m||0,q|0)));
 on('ey',(f,g,i)=>{if(N.lead)C.asked(String(g),i)});on('gk',()=>C.gateKick(true));on('sg',(f,id)=>{const b=K.ids.get(id);if(b?.b)C.springShow(b)});on('en',lead(()=>C.theEnd()));
 const row=k=>clamp(num(k)|0,0,2),loads=L=>C.press.list.forEach((m,i)=>m.load=m.worth=pack(L?.[i],1e6));on('ps',lead((_,u,l,k)=>C.press.list[row(k)].stroke(pack(u),pack(l,1e6))));on('pl',lead((_,L)=>loads(L)));on('eb',(f,id,i)=>{const b=K.ids.get(id);if(b&&!b.cont){round(b);C.eatBox(b,clamp(num(i)|0,0,20))}},1);
 on('kg',lead((_,k,x,z,y,to,tip)=>{if(!ok(x,z,y))return;const c=C.press.cranes[row(k)];if(Number.isInteger(tip))c.tip({i:tip,x,z,y},row(to));else c.start(x,z,y,row(to))}));on('tb',lead((f,i,no,seed,fk)=>{if(ok(i,seed))C.tipper.begin(i|0,row(no),f,seed|0,String(fk).slice(0,400))}));on('ta',lead((f,i,a,l,p,no)=>{if(ok(i,a,l))C.tipper.put(i|0,clamp(a,0,1000)/1000,clamp(l,0,2500)/1000,p|0,row(no),f)}));on('te',lead((_,i)=>C.tipper.end(i|0)));on('kt',lead((_,k,L)=>{if(!Array.isArray(L))return;for(const id of L){const b=K.ids.get(id);if(!b)continue;round(b);if(b===C.heldBox)C.letFall();if(b.auto||b.opened)C.unfill(b)}C.press.cranes[row(k)].grab(L.slice(0,20))}));on('kr',lead((_,k)=>C.press.cranes[row(k)].release()));
 on('bw',(f,x,z)=>{if(ok(x,z))C.blown(clamp(x/1000,-1,1),clamp(z/1000,-1,1),f)});on('wo',lead((_,L,all)=>{if(!Array.isArray(L))return;for(const id of L){const b=K.ids.get(id);if(b)round(b)}if(all)C.books.wipe(L);else for(const id of L){const b=K.ids.get(id);if(b)C.books.drop(b)}}));
 on('cb',(f,id)=>{const b=K.ids.get(id),e=C.props.by.get(id);if(b)C.team().land(b);else if(e)C.catchProp(e)});on('ca',(f,id)=>{const i=iid.get(id);if(i&&!i.counted)C.caught(i)});on('pt',(f,x,y,z,k,id)=>{const w=crew.get(f);if(!w||!ok(x,y,z))return;k=clamp(num(k)|0,0,2);w.mark.show(V.set(x/1000,y/1000,z/1000),k,id?K.ids.get(id)||null:null);w.point=2;C.pointed(k,x/1000,z/1000)});on('tg',(f,T)=>{const w=crew.get(f);if(w&&ok(T)&&!w.lob)w.lob={t:0,T:clamp(T,120,500)/1000}});on('fg',(f,T)=>{const w=crew.get(f);if(w&&ok(T)){w.fling={t:0,T:clamp(T,200,900)/1000};if(w.duo)for(const q of crew.values())if(q!==w&&q.duo?.id===w.duo.id)q.fling={...w.fling}}});on('gp',(f,id,k,l,x,z,u,up)=>{const w=crew.get(f);if(!w)return;const e=id?find(id):null;if(!e||e.cont||!ok(k,x,z)){w.duo=null;if(w.mark.kind===3)w.mark.hide();return}if(isBox(e))K.promote(e);const was=w.duo?.id===id;w.duo={id,k:clamp(k|0,0,11),lead:!!l,ix:clamp(x/1000,-12,12),iz:clamp(z/1000,-12,12),use:!!u,up:!!up,e};if(l&&!up){w.mark.show(V.set(0,0,0),3,e);if(!was)C.needed(w,e)}else if(w.mark.kind===3)w.mark.hide()});on('gc',(f,T,r)=>{const w=crew.get(f);if(w&&ok(T,r))w.take={t:0,T:clamp(T,200,1200)/1000,r:clamp(r,0,1000)/1000}});on('ge',f=>{const w=crew.get(f);if(w)w.shove=1.4});on('sh',(f,x,z,hard)=>{if(ok(x,z))C.shoved(clamp(x/1000,-1,1),clamp(z/1000,-1,1),f,hard===1)});on('bk',(f,t,x,z)=>{if(C.all[t]&&ok(x,z))C.bonked(C.all[t],x/1000,z/1000,f)});
 on('br',(f,id,seed,fk,x,y,z)=>{const b=K.ids.get(id);if(!b||b.cont||b.opened||!ok(seed,x,y,z))return;if(b.auto)C.unfill(b);if(b.fix)K.loosen(b,null,true);b.own=b.by=f;b.b.setTranslation({x:x/1000,y:y/1000,z:z/1000},true);b.g.position.set(x/1000,y/1000,z/1000);C.shatter(b,seed|0,String(fk).slice(0,400))},1);
 on('sl',(f,...a)=>{if(a.length===6&&ok(...a)){a=a.map(v=>v/1000);if(Math.hypot(a[3]-a[0],a[4]-a[1],a[5]-a[2])<7)C.slide.put(a.slice(0,3),a.slice(3))}else C.slide.off()},1);
 const crane=k=>C.press.cranes[clamp(num(k)|0,0,2)],mineTo=(f,k)=>N.lead&&crane(k).by===f;
 on('kw',(f,k,want)=>{if(!N.lead)return;const c=crane(k);if(want)C.giveCrane(c,f);else if(c.by===f)C.letCrane(c)});on('kd',(f,k,x,z,y)=>{if(mineTo(f,k)&&ok(x,z,y))crane(k).steer(x,z,y)});on('ka',(f,k)=>{if(mineTo(f,k))crane(k).act()});
 on('kx',lead((_,k,id,to)=>{const c=crane(k);if(id)c.take(id);else{c.leave(clamp(num(to)|0,0,2));C.remoteOff(c)}}),1);on('km',lead((_,k,id,x,z,y)=>{if(!ok(x,z,y))return;const c=crane(k);if(!c.man)c.take(id);c.put(x,z,y)}));
 on('ko',(f,x,z,p)=>{if(ok(x,z,p))crew.get(f)?.fall(clamp(x/1000,-1,1),clamp(z/1000,-1,1),clamp(p/1000,.4,1.6))});on('gv',(f,t)=>{const ty=C.all[t],w=crew.get(f);if(ty&&!ty.cube&&w)C.given(ty,w.tx,w.ty,w.tz,f)});on('lf',(f,p)=>C.lifted(p));on('cu',(f,x,z,id)=>{if(ok(x,z))C.crushed(clamp(x/1000,-1,1),clamp(z/1000,-1,1),f,id)});
 K.hook.loose=c=>{if(!N.on)return;c.ver=(c.ver||0)+1;c.by=N.id;if(c.own!==N.id){c.own=N.id;sensor(c,false)}N.send('lo',c.nid,c.ver)};
 return o}
