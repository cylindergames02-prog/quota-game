/* The slide: a steel trough that is hooked onto the edge of a pile and reaches down to the floor, the cart, the belt or the mouth of a press.
   There is one of it in the hall. Crates and junk slide down it, and so do people. */
import {THREE,clamp} from './core.js';
import {R,world,ents,cbox,muv,cylG,M} from './world.js';
import * as K from './stock.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const LONG=6.2;const W=1.02,LIP=.13,UPV=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),Q=new THREE.Quaternion(),MX=new THREE.Matrix4(),X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3();
export function makeSlide(scene,C){
 const g=new THREE.Group(),ent={kind:'slide'};let body=null,cols=[],t=1;g.visible=false;scene.add(g);
 const s={on:false,a:[0,0,0],b:[0,0,0],ent,len:0,flat:1,ux:0,uz:0,
  /** how high it is here, or nothing next to it; m: how far beside it still counts */
  at(x,z,m=0){if(!s.on)return null;const dx=x-s.a[0],dz=z-s.a[2],k=dx*s.ux+dz*s.uz,o=Math.abs(dz*s.ux-dx*s.uz);return k>-.05&&k<s.flat&&o<W/2-.06+m?s.a[1]+(s.b[1]-s.a[1])*clamp(k/s.flat,0,1)+.03:null},
  /** from the edge where I stand, the way I look: the first length at which the slope is right and nothing is in the way */
  plan(x,y,z,yaw,floor){const fx=-Math.sin(yaw),fz=-Math.cos(yaw);let why='You have to stand higher up for the slide';
   // the edge of the pile in front of me
   let e=.2;for(;e<1.5;e+=.1){let on=false;const q=x+fx*e,r=z+fz*e;K.around(q-.05,q+.05,r-.05,r+.05,c=>{if(!c.cont&&Math.abs(c.y1-y)<.12)on=true});if(!on)break}if(e>=1.5)return{why:'Go closer to the edge'};const ax=x+fx*(e-.12),az=z+fz*(e-.12);
   for(let d=1.3;d<LONG;d+=.2){const bx=ax+fx*d,bz=az+fz*d,by=floor(bx,bz),h=y-by,l=Math.hypot(d,h);if(h<.75)continue;if(l>LONG){why='The slide is too short for this';continue}const k=h/d;if(k>1.15)continue;if(k<.30)break;if(bx>-.9||bx<-65||Math.abs(bz)>21.3)continue;
    let hit=false;K.around(Math.min(ax,bx)-.6,Math.max(ax,bx)+.6,Math.min(az,bz)-.6,Math.max(az,bz)+.6,c=>{if(hit||c.cont)return;for(let i=0;i<=16&&!hit;i++){const f=i/16,px=ax+(bx-ax)*f,pz=az+(bz-az)*f,py=y-h*f;for(const o of[-.45,0,.45]){const qx=px-fz*o,qz=pz+fx*o;if(qx>c.x0+.01&&qx<c.x1-.01&&qz>c.z0+.01&&qz<c.z1-.01&&c.y1>py+.04&&c.y0<py+.8){hit=true;break}}}});
    if(hit){why='Something is in the way of the slide';continue}return{a:[ax,y+.02,az],b:[bx,by+.03,bz]}}
   return{why}},
  put(a,b){s.off();s.on=true;s.a=a;s.b=b;const dx=b[0]-a[0],dz=b[2]-a[2];s.flat=Math.hypot(dx,dz);s.ux=dx/s.flat;s.uz=dz/s.flat;s.len=Math.hypot(s.flat,b[1]-a[1]);Z.set(dx,b[1]-a[1],dz).normalize();X.crossVectors(UPV,Z).normalize();Y.crossVectors(Z,X);Q.setFromRotationMatrix(MX.makeBasis(X,Y,Z));V.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
   body=world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(V.x,V.y,V.z).setRotation(Q));const add=(x,y,a,b)=>{const c=world.createCollider(R.ColliderDesc.cuboid(a/2,b/2,s.len/2).setTranslation(x,y,0).setFriction(.02).setFrictionCombineRule(R.CoefficientCombineRule.Min),body);ents.set(c.handle,ent);cols.push(c)};add(0,-.02,W,.04);for(const q of[-1,1])add(q*(W/2+.015),LIP/2-.03,.03,LIP+.04);
   make();g.position.copy(V);g.quaternion.copy(Q);g.visible=true;t=0},
  off(){if(!s.on)return;s.on=false;for(const c of cols){ents.delete(c.handle)}cols=[];if(body)world.removeRigidBody(body);body=null;g.visible=false;for(const m of[...g.children]){g.remove(m);m.geometry.dispose()}},
  /** the pile that it hangs on is still there */
  held(){let ok=false;const x=s.a[0]-s.ux*.15,z=s.a[2]-s.uz*.15;K.around(x-.15,x+.15,z-.15,z+.15,c=>{if(!c.cont&&Math.abs(c.y1-s.a[1]+.02)<.14)ok=true});return ok},
  near:(x,y,z)=>s.on&&Math.min(Math.hypot(x-s.a[0],z-s.a[2]),Math.hypot(x-s.b[0],z-s.b[2]))<1.5,
  draw(dt){if(!s.on||t>=1)return;t=Math.min(1,t+dt*3.2);const e=1-(1-t)**3;g.scale.set(1,1,Math.max(.05,e));g.position.set(s.a[0]+(V.set((s.a[0]+s.b[0])/2,0,(s.a[2]+s.b[2])/2).x-s.a[0])*e,s.a[1]+(s.b[1]-s.a[1])/2*e,s.a[2]+(V.z-s.a[2])*e)}};
 function make(){const L=s.len,by=new Map(),add=(q,m)=>{q=q.index?q.toNonIndexed():q;by.has(m)?by.get(m).push(q):by.set(m,[q])},bx=(x,y,z,a,b,c,m,r=.004)=>add(muv(cbox(a,b,c,r)).translate(x,y,z),m);
  // worn plate, folded edges with a yellow rim, ribs below, two hooks for the edge of the crate and a flat foot
  bx(0,-.012,0,W,.02,L,M.dirtySteel);for(const q of[-1,1]){bx(q*(W/2+.01),LIP/2-.02,0,.02,LIP,L,M.dirtySteel);bx(q*(W/2+.012),LIP-.02,0,.045,.03,L,M.yellow,.008)}const n=Math.max(2,Math.round(L/.8));for(let i=0;i<=n;i++)bx(0,-.045,-L/2+.06+(L-.12)*i/n,W+.03,.05,.05,M.gun);
  for(const q of[-.3,.3]){bx(q,-.02,-L/2-.05,.07,.02,.16,M.gun);bx(q,-.07,-L/2-.12,.07,.12,.02,M.gun)}for(let i=0;i<Math.floor(L/.9);i++)for(const q of[-1,1])add(muv(cylG(.012,.012,.012,8)).translate(q*.42,.002,-L/2+.4+i*.9),M.bolt);bx(0,.0,L/2-.03,W,.012,.10,M.hazS);
  for(const[m,q]of by){const e=new THREE.Mesh(mergeGeometries(q),m);e.castShadow=e.receiveShadow=true;g.add(e)}}
 return s}
