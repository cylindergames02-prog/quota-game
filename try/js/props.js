/* Everything that stands about and is not stock: barrels, the wet floor sign, the sofa. All of it can be lifted, thrown and pushed. It is no junk: what
   goes down the sluice stands in its old place again, the press spits it out. Where it stands at first is in world.js (LOOSE). For the others in the team it travels the same way
   as loose junk does (own, by, ver in coop.js). */
import {THREE,HP,clamp,rnd,scene} from './core.js';
import {radioParts} from './music.js';
import {R,M,world,ents,propParts,LOOSE,XW,XE,PX,PR,SP} from './world.js';
const V=new THREE.Vector3(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),UPV=new THREE.Vector3(0,1,0),E=new THREE.Euler(0,0,0,'YXZ'),ray=new R.Ray({x:0,y:0,z:0},{x:0,y:0,z:1});
const DIRS=Array.from({length:30},(_,i)=>{const y=1-(i+.5)/15,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]}).concat([[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[1,-1,1],[1,-1,-1],[-1,-1,1],[-1,-1,-1],[1,1,1],[1,1,-1],[-1,1,1],[-1,1,-1]]);
/** the outermost corners: the shape it has for the physics */
const hull=L=>{const s=new Set(),o=[];for(const d of DIRS){let b=-1e9,k=null;for(const g of L){const p=g.attributes.position.array;for(let i=0;i<p.length;i+=3){const q=p[i]*d[0]+p[i+1]*d[1]+p[i+2]*d[2];if(q>b){b=q;k=[p[i],p[i+1],p[i+2]]}}}const n=k.join();if(!s.has(n)){s.add(n);o.push(...k)}}return new Float32Array(o)};
const SOUND={barrel:['iron',.5,.7],metal:['iron',.35,1.1],wood:['wood',.6,.9],soft:['soft',.5,.8],plastic:['plastic',.5,1],stone:['thud',.7,.8]};
export function makeProps(C){
 const me=C.me,list=[];let held=null,scrape=0;
 for(const[id,name,x,y,z,ry,s,kg,word,snd,o={}]of LOOSE){
  const g=new THREE.Group(),G=[],parts=name==='~radio'?radioParts():propParts(name,'c');if(o.dim)for(const p of parts)p.mat.color.setScalar(o.dim);let size;
  // the plant came without a pot: it stands in a bucket, and the bucket is all that bumps into things
  if(o.pot){const h=.44,r=.25,y=-h/2;size=[r*2,h,r*2];const pot=new THREE.LatheGeometry([[0,0],[r*.76,0],[r*.98,h-.03],[r*1.05,h-.03],[r*1.05,h],[r*.94,h],[r*.92,h-.07],[0,h-.05]].map(p=>new THREE.Vector2(...p)),28).translate(0,y,0);const m=new THREE.Mesh(pot,M[o.pot]);m.castShadow=m.receiveShadow=true;g.add(m);for(const p of parts){p.g.scale(s,s,s).translate(o.dx*s,p.size[1]*s/2+h/2-.09,o.dz*s);const m=new THREE.Mesh(p.g,p.mat);m.castShadow=m.receiveShadow=true;g.add(m)}}else for(const p of parts){p.g.scale(s,s,s);size=p.size.map(v=>v*s);G.push(p.g);const m=new THREE.Mesh(p.g,p.mat);m.castShadow=m.receiveShadow=true;g.add(m)}scene.add(g);
  const q=new THREE.Quaternion().setFromEuler(E.set(o.rx||0,ry,o.rz||0)),[hx,hy,hz]=size.map(v=>v/2),rz=o.round==='z',pts=o.hull?hull(G):new Float32Array([-1,1].flatMap(a=>[-1,1].flatMap(b=>[-1,1].flatMap(c=>[a*hx*.97,b*hy,c*hz*.97])))),wide=k=>{let m=0;for(let i=k;i<pts.length;i+=3)m=Math.max(m,Math.abs(pts[i]));return m*2},low=()=>{let l=0;for(let i=0;i<pts.length;i+=3)l=Math.min(l,V.set(pts[i],pts[i+1],pts[i+2]).applyQuaternion(q).y);return l},Y=o.hang?y:y-low()+.004;
  const b=world.createRigidBody((o.hang?R.RigidBodyDesc.fixed():R.RigidBodyDesc.dynamic()).setTranslation(x,Y,z).setRotation(q).setAngularDamping(o.round?.5:1.1).setLinearDamping(.12).setCcdEnabled(true));
  const MS=clamp(kg*.6,1.5,50),c=world.createCollider((rz?R.ColliderDesc.cylinder(hz,hx*.98).setRotation({x:Math.SQRT1_2,y:0,z:0,w:Math.SQRT1_2}):o.round?R.ColliderDesc.cylinder(hy,hx*.96):o.hull&&R.ColliderDesc.convexHull(pts)||R.ColliderDesc.cuboid(hx*.97,hy,hz*.97)).setMassProperties(MS,{x:0,y:rz?0:-size[1]*.16,z:0},{x:MS*(size[1]**2+size[2]**2)/11,y:MS*(size[0]**2+size[2]**2)/11,z:MS*(size[0]**2+size[1]**2)/11},{x:0,y:0,z:0,w:1}).setFriction(.75).setRestitution(.12),b);
  const e={kind:'prop',num:id,id:'q'+id,name,word,kg,snd,b,c,g,size,wide:[wide(0),wide(2)],calm:0,roll:o.round?.5:1.1,T:{s:size,kg},home:[x,Y,z,q.x,q.y,q.z,q.w],hang:!!o.hang,fix:!!o.hang,own:0,ver:0,vy:0,back:0,rest:null};if(!o.hang)b.sleep();ents.set(c.handle,e);list.push(e)}
 /** half extents of the space it takes up right now */
 const ext=(e,q=e.b.rotation())=>{const{x,y,z,w}=q,[a,b,c]=e.size;return[(Math.abs(1-2*(y*y+z*z))*a+Math.abs(2*(x*y-w*z))*b+Math.abs(2*(x*z+w*y))*c)/2,(Math.abs(2*(x*y+w*z))*a+Math.abs(1-2*(x*x+z*z))*b+Math.abs(2*(y*z-w*x))*c)/2,(Math.abs(2*(x*z-w*y))*a+Math.abs(2*(y*z+w*x))*b+Math.abs(1-2*(x*x+y*y))*c)/2]};
 /** is this point of the floor under it, m around it? Upright things are taken as they are turned */
 const over=(e,x,z,m)=>{if(e.off)return null;const p=e.b.translation(),q=e.b.rotation(),dx=x-p.x,dz=z-p.z,h=ext(e,q);if(Math.abs(dx)>h[0]+m+.35||Math.abs(dz)>h[2]+m+.35)return null;const up=1-2*(q.x*q.x+q.z*q.z);
  if(up>.93){const a=2*Math.atan2(q.y,q.w),c=Math.cos(a),s=Math.sin(a);if(Math.abs(dx*c-dz*s)>e.wide[0]/2+m||Math.abs(dx*s+dz*c)>e.wide[1]/2+m)return null}else if(Math.abs(dx)>h[0]*.9+m||Math.abs(dz)>h[2]*.9+m)return null;return[p.y-h[1],p.y+h[1],Math.hypot(dx,dz)]};
 const noise=(e,k=1)=>{const[s,v,r]=SOUND[e.snd]||SOUND.metal,p=e.b.translation();C.from(p.x,p.z,()=>C.play(s,Math.min(1,v*k),{r:r*rnd(.92,1.08)}))};
 const loose=e=>{C.coop.claim(e);if(e.fix){e.fix=false;e.b.setBodyType(R.RigidBodyType.Dynamic,true)}e.b.wakeUp()};
 const place=(e,a,still)=>{e.b.setBodyType(e.hang&&still?R.RigidBodyType.Fixed:R.RigidBodyType.Dynamic,!still);e.fix=e.hang&&!!still;e.c.setSensor(false);e.b.setTranslation({x:a[0],y:a[1],z:a[2]},!still);e.b.setRotation(Q.set(a[3],a[4],a[5],a[6]).normalize(),!still);e.b.setLinvel({x:0,y:0,z:0},!still);e.b.setAngvel({x:0,y:0,z:0},!still);e.own=0;e.tp=e.tv=null;e.wk=0};
 const pose=e=>{const p=e.b.translation(),q=e.b.rotation();return[p.x,p.y,p.z,q.x,q.y,q.z,q.w].map(v=>Math.round(v*1000)/1000)};
 /** a little settling does not count as moved */
 const atHome=e=>{const a=pose(e),h=e.home;return!(e.hang&&!e.fix)&&Math.hypot(a[0]-h[0],a[1]-h[1],a[2]-h[2])<.09&&Math.abs(a[3]*h[3]+a[4]*h[4]+a[5]*h[5]+a[6]*h[6])>.997};
 const o={list,by:new Map(list.map(e=>[e.id,e])),get held(){return held},over,
  strong:e=>e.kg<=C.val('strength')*(1+C.coop.hands(e)),
  /** who else has it in their hands */
  mate:e=>C.coop.other(e)&&[...C.coop.crew.values()].find(w=>w.hold===e.id),
  hint:e=>o.mate(e)?`${o.mate(e).g.userData.nm} is carrying this`:o.strong(e)?null:`${e.word}, ${e.kg} kg<br>Too heavy to lift. Lean on it`,
  grab(e){if(held||o.mate(e))return false;loose(e);held=e;const p=e.b.translation(),q=e.b.rotation();e.b.setBodyType(R.RigidBodyType.KinematicPositionBased,true);e.at=new THREE.Vector3(p.x,p.y,p.z);e.hv=new THREE.Vector3();Q.set(q.x,q.y,q.z,q.w);const y=E.setFromQuaternion(Q).y;e.hy=Math.round((y-me.yaw)/HP)*HP/* square to him, as with a crate: then both hands find a place */;e.hq=Q.clone();noise(e,.6);C.play('grab',.3);return true},
  /** let go of it, or throw it */
  drop(v=0){const e=held;if(!e)return;held=null;if(e.own!==C.id()&&C.on())return;e.b.setBodyType(R.RigidBodyType.Dynamic,true);e.vy=0;if(v){v*=1-.5*Math.min(1,e.kg/C.val('strength'));V.set(-Math.sin(me.yaw)*Math.cos(me.pitch),Math.sin(me.pitch),-Math.cos(me.yaw)*Math.cos(me.pitch));e.b.setLinvel({x:V.x*v+me.vx*.5,y:V.y*v+2.2,z:V.z*v+me.vz*.5},true);e.b.setAngvel({x:rnd(-2,2),y:rnd(-2,2),z:rnd(-2,2)},true);e.tossed=1;e.hitw=0;C.play('throw',.5,{r:.75})}else e.b.setLinvel({x:e.hv.x*.4,y:Math.min(0,e.hv.y*.4),z:e.hv.z*.4},true)},
  /** the one in the way of somebody who stands here and wants to go there */
  blocks(x,z){for(const e of list){if(e===held)continue;const a=over(e,x,z,.24);if(!a||a[1]<=me.y+.28||a[0]>=me.y+1.7)continue;const b=over(e,me.x,me.z,.235);if(b&&b[2]<=a[2]+1e-4)continue;return e}return null},
  /** how high one stands on what is here */
  floor(x,z){let f=-1e9;for(const e of list){if(e===held)continue;const a=over(e,x,z,.12);if(a&&a[1]<=me.y+.3)f=Math.max(f,a[1])}return f},
  /** leaning on it: heavy things give way slowly. dx, dz: where somebody wants to go */
  push(e,dx,dz,dt){if(o.mate(e))return;const l=Math.hypot(dx,dz);if(l<.2)return;loose(e);const s=2.7*clamp(C.val('strength')*1.6/e.kg,.2,1),v=e.b.linvel(),k=1-Math.exp(-dt*14);e.b.setLinvel({x:v.x+(dx/l*s-v.x)*k,y:v.y,z:v.z+(dz/l*s-v.z)*k},true);C.eyes('shoved1',e);if((scrape-=dt)<=0){scrape=rnd(.4,.6);noise(e,.35)}},
  /** before the physics: what is in the hands follows them */
  pre(dt){const e=held;if(!e)return;if(C.on()&&e.own!==C.id()){held=null;C.log('Somebody was quicker');return}
   const h=ext(e,e.hq),hw=Math.min(.75,Math.max(h[0],h[2]));const sw=me.swung(e,dt,.8);let d=.55+hw-(sw?.back||0);const fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw);Object.assign(ray.origin,{x:me.x,y:me.y+1,z:me.z});Object.assign(ray.dir,{x:fx,y:0,z:fz});const hit=world.castRay(ray,d+hw,true,undefined,0x00010001,C.body(),e.b,c=>ents.get(c.handle)?.kind!=='item');if(hit)d=Math.max(.3,Math.min(d,hit.timeOfImpact-hw));
   d*=Math.max(.6,Math.cos(me.pitch));V.set(me.x+fx*d,Math.max(h[1]+.04,me.y+.95+Math.sin(me.pitch)*.9),me.z+fz*d);if(sw){V.add(sw.p);V.y=Math.max(V.y,h[1]+.04)}V.sub(e.at).multiplyScalar(11);if(V.length()>8)V.setLength(8);V.x+=me.vx*.85;V.z+=me.vz*.85;if(sw)V.add(sw.v);e.hv.lerp(V,1-Math.exp(-dt*(me.take?.e===e?me.soft():26)));e.at.addScaledVector(e.hv,dt);
   e.hq.rotateTowards(Q2.setFromAxisAngle(UPV,me.yaw+e.hy+(sw?.turn||0)),dt*6);e.b.setNextKinematicTranslation(e.at);e.b.setNextKinematicRotation(e.hq)},
  /** after the physics: the belt takes it along, the press gives it back */
  post(dt){let hall=false,room=false;for(const e of list){if(e.off)continue;if(e.back>0)e.back-=dt;if(e===held){if(e.b.translation().x<.3)hall=true;else room=true;continue}if(e.fix||C.coop.other(e)){if(e.tp){if(e.b.translation().x<.3)hall=true;else room=true}continue}
    const p=e.b.translation();if(e.b.isSleeping()){e.tossed=0;const f=C.belt.pace&&C.belt.inn(p.x,p.z)&&p.y<1.4;if(f)e.b.wakeUp();continue}if(p.x<.3)hall=true;else room=true;const v=e.b.linvel(),dv=v.y-e.vy,w0=e.b.angvel(),slow=v.x*v.x+v.y*v.y+v.z*v.z+(w0.x*w0.x+w0.y*w0.y+w0.z*w0.z)*.2<.012;
    // what only trembles any more is held a little until it falls asleep
    if(slow!==e.calm>0||e.calm===40){e.calm=slow?e.calm+1:0;const k=e.calm>40;e.b.setLinearDamping(k?9:.12);e.b.setAngularDamping(k?14:e.roll)}else if(slow)e.calm++;if(dv>1.5)noise(e,clamp(dv/6,.15,1));e.vy=v.y;if(!C.coop.auth(e))continue;
    const low=p.y-ext(e)[1],w=C.belt.pace?C.belt.flow(p.x,p.z):null;if(w&&Math.abs(w.o)<w.w+.05&&low<C.belt.top(p.x)+.32){const k=1-Math.exp(-dt*8);e.b.setLinvel({x:v.x+(w.ux*C.belt.pace-v.x)*k,y:v.y,z:v.z+(w.uz*C.belt.pace-v.z)*k},true)}
    if(C.press.lv&&e.back<=0&&C.press.inside(p.x,p.z,.1)&&low<.95){e.back=1;C.coop.claim(e);const m=C.press.at(p.z);e.b.setLinvel(m.row?{x:4.6,y:7.4,z:rnd(-.3,.3)}:{x:rnd(-.4,.4),y:7,z:(p.z<0?-1:1)*3.4},true);C.from(p.x,p.z,()=>{C.play('spring',.5);C.play('iron',.4,{r:.6})});C.eyes('propPress',e)}
    if(p.y<-C.depth()-1.3&&Math.hypot(p.x-PX,p.z)<PR+1){C.coop.claim(e);place(e,e.home);e.own=C.on()?C.id():0;e.b.wakeUp();C.eyes('propPipe',e)}
    else if(p.y<-9||p.y>14||p.x>XE+.4||p.x<XW-.4||Math.abs(p.z)>22.4){C.coop.claim(e);place(e,e.home);e.own=C.on()?C.id():0;e.b.wakeUp()}}
   return[hall,room]},
  wake(){for(const e of list)if(!e.fix&&!C.coop.other(e)&&Math.hypot(e.b.translation().x-PX,e.b.translation().z)<PR+1)e.b.wakeUp()},
  draw(){for(const e of list){const p=e.b.translation(),q=e.b.rotation();e.g.position.set(p.x,p.y,p.z);e.g.quaternion.set(q.x,q.y,q.z,q.w)}},
  /** some things have to be bought first: until then they are not there */
  show(num,on){const e=list.find(e=>e.num===num);if(e.off===!on)return;e.off=!on;if(!on){if(e===held)held=null;place(e,e.home,true)}e.g.visible=on;e.b.setEnabled(on)},
  /** what has been moved: number and place */
  state:()=>list.flatMap(e=>atHome(e)?[]:[[e.num,...pose(e)]]),
  load(L){held=null;const m=new Map((Array.isArray(L)?L:[]).filter(a=>Array.isArray(a)&&a.length>7&&a.every(Number.isFinite)).map(a=>[a[0],a.slice(1,8)]));list.forEach(e=>{let a=m.get(e.num);if(a&&e.num===49&&a[1]>.85&&Math.hypot(a[0]-4.92,a[2]-3.62)<.4)a=null/* its old stand, behind the red button */;place(e,a||e.home,true);if(a&&e.hang){e.fix=false;e.b.setBodyType(R.RigidBodyType.Dynamic,true)}if(!e.fix&&a)e.b.wakeUp()})}};
 return o}
