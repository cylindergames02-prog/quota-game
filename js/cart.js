/* The crate cart: a low wooden box on wheels. Crates put on it are fixed to it and travel along. */
import {THREE,CARTS,TYPES,clamp,HP} from './core.js';
import {R,world,ents,obst,cbox,cylG,muv,M,BX,BZ} from './world.js';
import * as K from './stock.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const BED=.235,FORK=[[2,3],[1,1],[1,1],[1,1]],RIM=.17,WR=.085,V=new THREE.Vector3(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0),wrap=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
export function makeCart(scene){
 const g=new THREE.Group(),wheels=[],ent={kind:'cart'};let body=null,cols=[],roll=0;scene.add(g);g.visible=false;
 const c={lv:0,fork:0,slow:0,kinds:TYPES,x:BX,z:BZ,yaw:0,on:false,riders:[],w:0,l:0,h:0,g,ent,
  /** the fork: two tines and a mast by the handle, so that whole piles can be taken along */
  arm(k){if(k===c.fork&&c.mast?.parent===g)return;c.fork=k;if(c.mast){g.remove(c.mast);c.mast.traverse(o=>o.geometry?.dispose());c.mast=null}if(!k||!c.w)return;const m=c.mast=new THREE.Group(),W=c.w,L=c.l,H=1.1+k*.22,by=new Map(),add=(x,y,z,a,b,d,q)=>{const e=muv(cbox(a,b,d,.006)).translate(x,y,z);by.has(q)?by.get(q).push(e):by.set(q,[e])};
   for(const s of[-1,1]){add(s*W*.24,BED+.02,-.16,.13,.035,L+.34,M.dirtySteel);add(s*(W/2-.10),BED+H/2,L/2-.05,.07,H,.09,M.orange);for(let i=0;i<H/.09-1;i++)add(s*(W/2-.10),BED+.08+i*.09,L/2-.105,.028,.05,.02,M.gun)}add(0,BED+H,L/2-.05,W-.12,.09,.10,M.orange);add(0,BED+H*.55,L/2-.05,W-.2,.05,.05,M.gun);add(0,BED+.3,L/2-.05,W-.2,.22,.06,M.hazS);
   for(const[q,e]of by){const o=new THREE.Mesh(mergeGeometries(e.map(v=>v.index?v.toNonIndexed():v)),q);o.castShadow=o.receiveShadow=true;m.add(o)}g.add(m)},
  /** how these crates stand on the fork, on top of what is there already: [which one, x, y, z, turn] */
  stackUp(T){let y=c.riders.reduce((t,r)=>Math.max(t,r.y+r.b.T.s[1]/2),BED+.04);const o=[];for(let ti=3;ti>=0;ti--){const I=T.map((t,i)=>t===ti?i:-1).filter(i=>i>=0),[a,b]=FORK[ti];for(let q=0;q<I.length;q+=a*b){const S=I.slice(q,q+a*b),[w,h,d]=S.length&&c.kinds[ti].s;S.forEach((i,k)=>{const n=Math.min(a,S.length),m=Math.ceil(S.length/a);o.push([i,(k%a-(n-1)/2)*(w+.01),y+h/2,((k/a|0)-(m-1)/2)*(d+.01),Math.sin(i*5+q)*.05])});y+=h+.002}}return o},
  build(lv){c.lv=lv;c.mast=null;for(const o of[...g.children]){g.remove(o);o.traverse(q=>q.geometry?.dispose())}wheels.length=0;for(const o of cols){ents.delete(o.handle);world.removeCollider(o,false)}cols=[];g.visible=!!CARTS[lv];if(!CARTS[lv]){c.w=0;return}
   const[w,l,h]=CARTS[lv];c.w=w;c.l=l;c.h=h;const W=w+.07,L=l+.07,by=new Map(),add=(q,m)=>{if(q.index)q=q.toNonIndexed();for(const k in q.attributes)if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);if(!by.has(m))by.set(m,[]);by.get(m).push(q)},bx=(x,y,z,a,b,d,m,r=.006,rx=0)=>{const q=muv(cbox(a,b,d,r),x*3+z);if(rx)q.rotateX(rx);add(q.translate(x,y,z),m)};
   // frame, planks, boards round the edge with steel corners
   for(const s of[-1,1]){bx(s*(W/2-.05),.185,0,.05,.05,L-.02,M.yellow);bx(0,.185,s*(L/2-.05),W-.12,.05,.05,M.yellow)}bx(0,.185,0,W-.12,.05,.05,M.yellow);
   {const n=Math.round(L/.13);for(let i=0;i<n;i++)bx(0,.222,-L/2+(i+.5)*L/n,W-.012,.024,L/n-.006,M.wood,.003)}
   for(const s of[-1,1]){for(const k of[0,1]){const y=BED+.042+k*.083;bx(s*(W/2+.004),y,0,.02,.076,L,M.wood,.003);bx(0,y,s*(L/2+.004),W-.018,.076,.02,M.wood,.003)}
    for(const t of[-1,1]){bx(s*(W/2+.016),BED+.07,t*(L/2-.02),.006,.21,.07,M.gun,.002);bx(s*(W/2-.02),BED+.07,t*(L/2+.016),.07,.21,.006,M.gun,.002)}}
   // handle: two bent tubes and a grip
   for(const s of[-1,1]){const q=cylG(.017,.017,.86,14);q.rotateX(.24).translate(s*(W/2-.09),.60,L/2+.115);add(q,M.yellow);const e=cylG(.024,.024,.09,14);e.translate(s*(W/2-.09),.19,L/2+.012);add(e,M.gun)}
   {const q=cylG(.017,.017,W-.18,14);q.rotateZ(HP).translate(0,1.016,L/2+.217);add(q,M.yellow);const r=cylG(.023,.023,W-.32,18);r.rotateZ(HP).translate(0,1.016,L/2+.217);add(r,M.rubber);bx(0,.62,L/2+.12,W-.18,.03,.012,M.yellow,.003,.24)}
   // brackets; the wheels themselves turn
   for(const s of[-1,1])for(const t of[-1,1]){const x=s*(W/2-.10),z=t*(L/2-.16);bx(x,.155,z,.075,.012,.10,M.gun,.002);for(const e of[-1,1])bx(x+e*.03,.115,z,.006,.09,.04,M.gun,.002)}
   for(const[m,q]of by){const o=new THREE.Mesh(mergeGeometries(q),m);o.castShadow=o.receiveShadow=true;g.add(o)}
   const tyre=cylG(WR,WR,.042,26).rotateZ(HP),hub=cylG(.045,.045,.046,14).rotateZ(HP),bar=muv(cbox(.048,.10,.016,.002));for(const s of[-1,1])for(const t of[-1,1]){for(const[q,m]of[[tyre,M.rubber],[hub,M.chrome],[bar,M.gun]]){const o=new THREE.Mesh(q.clone(),m);o.position.set(s*(W/2-.10),WR,t*(L/2-.16));o.castShadow=m===M.rubber;o.receiveShadow=true;g.add(o);wheels.push(o)}}
   body??=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(c.x,0,c.z));const co=(x,y,z,a,b,d)=>{const q=world.createCollider(R.ColliderDesc.cuboid(a/2,b/2,d/2).setTranslation(x,y,z).setFriction(.9),body);ents.set(q.handle,ent);cols.push(q)};
   co(0,.13,0,W,.2,L);for(const s of[-1,1]){co(s*(W/2+.004),BED+RIM/2,0,.03,RIM,L);co(0,BED+RIM/2,s*(L/2+.004),W,RIM,.03)}co(0,.62,L/2+.14,W-.1,.85,.14);c.put(true);{const k=c.fork;c.fork=0;c.arm(k)}},
  /** the crates that ride along get their place in the hall from their place on the cart */
  put(now){Q.setFromAxisAngle(UP,c.yaw);const y=0;g.position.set(c.x,y,c.z);g.quaternion.copy(Q);if(!body)return;if(now){body.setTranslation({x:c.x,y,z:c.z},true);body.setRotation(Q,true)}else{body.setNextKinematicTranslation({x:c.x,y,z:c.z});body.setNextKinematicRotation(Q)}
   for(const r of c.riders){r.t=Math.min(1,r.t+(r.v||1/14));const e=r.t*r.t*(3-2*r.t);V.set(r.x,r.y,r.z).applyQuaternion(Q);V.x+=c.x;V.y+=y;V.z+=c.z;Q2.setFromAxisAngle(UP,c.yaw+r.ry);if(r.t<1){V.lerpVectors(r.p0,V,e);V.y+=Math.sin(e*Math.PI)*.12;Q2.slerpQuaternions(r.q0,Q2,e)}r.b.b.setNextKinematicTranslation(V);r.b.b.setNextKinematicRotation(Q2)}},
  local(x,z){const s=Math.sin(-c.yaw),k=Math.cos(-c.yaw),dx=x-c.x,dz=z-c.z;return[dx*k+dz*s,-dx*s+dz*k]},
  inside(x,z,m=0){if(!c.w)return false;const[a,b]=c.local(x,z);return Math.abs(a)<c.w/2+.05+m&&b>-c.l/2-.05-m&&b<c.l/2+.05+m+(m>0?.16:0)},
  /** could the cart stand here? */
  free(x,z,yaw,hits){const s=Math.sin(yaw),k=Math.cos(yaw),nx=Math.max(2,Math.ceil(c.w/.4)),nz=Math.max(2,Math.ceil(c.l/.4));for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){if(i%nx&&j%nz)continue;const a=(i/nx-.5)*(c.w+.09),b=(j/nz-.5)*(c.l+.09);if(hits(x+a*k+b*s,z-a*s+b*k))return false}return true},
  ride(b,x,y,z,ry,snap){const p=b.b.translation(),q=b.b.rotation();b.ride=true;b.falling=false;b.idle=0;b.b.setBodyType(R.RigidBodyType.KinematicPositionBased,true);c.riders.push({b,x,y,z,ry,t:snap?1:0,v:c.slow,p0:new THREE.Vector3(p.x,p.y,p.z),q0:new THREE.Quaternion(q.x,q.y,q.z,q.w)})},
  /** a crate that came to rest on the cart by itself */
  adopt(b){const p=b.b.translation();const l=K.lying(b.b.rotation());if(!l.up||l.a>.1)return c.inside(p.x,p.z)&&p.y-K.reach(b,b.b.rotation())[1]>=BED-.06&&c.load(b);if(!c.inside(p.x,p.z)||p.y-b.T.s[1]/2<BED-.03)return false;const[x,z]=c.local(p.x,p.z),q=b.b.rotation();c.ride(b,x,p.y,z,wrap(new THREE.Euler().setFromQuaternion(new THREE.Quaternion(q.x,q.y,q.z,q.w),'YXZ').y-c.yaw),true);return true},
  /** taken off again; whatever stood on top of it drops */
  /** it is no longer there (a crane had it first, or it is gone): the rest stays as it is */
  forget(b){const i=c.riders.findIndex(r=>r.b===b);if(i>=0){c.riders.splice(i,1);b.ride=false}},
  leave(b){const i=c.riders.findIndex(r=>r.b===b);if(i<0)return;const r=c.riders.splice(i,1)[0];b.ride=false;for(const o of[...c.riders]){const[w,h,d]=o.b.T.s,m=Math.min(w,d)/2;if(o.y-h/2>r.y+r.b.T.s[1]/2-.06&&Math.abs(o.x-r.x)<(r.b.T.s[0]+w)/2&&Math.abs(o.z-r.z)<(r.b.T.s[2]+d)/2){c.leave(o.b);if(o.b.b){o.b.b.setBodyType(R.RigidBodyType.Dynamic,true);o.b.idle=0}}}},
  /** the first place where it fits, low and far from the handle */
  spot(b){let best=null;for(const t of[0,1]){const[a,h,d]=b.T.s,W=t?d:a,D=t?a:d;if(W>c.w+.06||D>c.l+.06)continue;const nx=Math.max(0,Math.floor((c.w-W)/.02)),nz=Math.max(0,Math.floor((c.l-D)/.02));for(let j=0;j<=nz;j+=1)for(let i=0;i<=nx;i+=1){const x=-c.w/2+W/2+(nx?i/nx*Math.max(0,c.w-W):(c.w-W)/2),z=-c.l/2+D/2+(nz?j/nz*Math.max(0,c.l-D):(c.l-D)/2);let y=BED,area=0;const over=[];for(const r of c.riders){const s=Math.abs(Math.sin(r.ry))>.7,rw=s?r.b.T.s[2]:r.b.T.s[0],rd=s?r.b.T.s[0]:r.b.T.s[2],ox=(rw+W)/2-Math.abs(r.x-x),oz=(rd+D)/2-Math.abs(r.z-z);if(ox>.008&&oz>.008){const top=r.y+r.b.T.s[1]/2;over.push([top,ox*oz]);y=Math.max(y,top)}}for(const[q,s]of over)if(Math.abs(q-y)<.03)area+=s;if(over.length&&area<W*D*.55)continue;if(y+h>BED+c.h+.02&&y>BED)continue;const score=y*100+j*.02+i*.0005+t*.2;if(!best||score<best.score)best={score,x,z,y:y+h/2+.002,ry:t?HP:0}}}return best},
  load(b){const s=c.spot(b);if(!s)return false;c.ride(b,s.x,s.y,s.z,s.ry);return true},
  weight(){return c.riders.reduce((n,r)=>n+r.b.T.kg,0)},
  /** follows the one who pushes; returns false when they have turned too far away */
  push(dt,me,hits){const d=wrap(me.yaw-c.yaw);if(Math.abs(d)>1.75)return false;const x0=c.x,z0=c.z,st=clamp(d*Math.min(1,dt*7),-dt*2.1,dt*2.1),y=c.yaw+st,D=c.reach();if(c.free(me.x-Math.sin(y)*D,me.z-Math.cos(y)*D,y,hits))c.yaw=y;c.x=me.x-Math.sin(c.yaw)*D;c.z=me.z-Math.cos(c.yaw)*D;roll+=((c.x-x0)*-Math.sin(c.yaw)+(c.z-z0)*-Math.cos(c.yaw))/WR;for(const w of wheels)w.rotation.x=-roll;return true},
  reach:()=>c.l/2+.66,
  home(){for(const r of[...c.riders]){c.leave(r.b)}c.x=BX;c.z=BZ;c.yaw=0;c.on=false;c.put(true)}};
 return c}
