/* The basket in your arms. The junk in it is a small physics world of its own, seen from the basket:
   turning, walking, running and landing pull the pieces about just as they would in real life. */
import {THREE,rnd,clamp,mix,HP} from './core.js';
import {R,quick,basketParts,basketTape} from './world.js';
const HS=.62,NEAR=HS,/* drawn small and close, so that it never pokes through walls */REAL=.867; // but as big as anybody's when it lies on the floor
const V=new THREE.Vector3(),P=new THREE.Vector3(),A=new THREE.Vector3(),Q=new THREE.Quaternion(),QI=new THREE.Quaternion(),EU=new THREE.Euler(0,0,0,'YXZ'),MX=new THREE.Matrix4(),SV=new THREE.Vector3();
export function makeBasket(scene,shape){
 const g=new THREE.Group(),dim=[.6,.3,.4];let tape;{const{parts,size,low}=basketParts(.60);dim.splice(0,3,...size);for(const{g:q,mat}of parts){q.translate(0,low-size[1]/2,0);const m=new THREE.Mesh(q,mat);m.receiveShadow=true;g.add(m)}{const{g:q,mat}=basketTape(size,low);q.translate(0,low-size[1]/2,0);tape=new THREE.Mesh(q,mat);tape.receiveShadow=true;tape.visible=false;g.add(tape)}scene.add(g)}
 const w=quick(new R.World({x:0,y:-9.81,z:0})),walls=[],list=[],p1=new THREE.Vector3(),v1=new THREE.Vector3(),acc=new THREE.Vector3(),pos=new THREE.Vector3(),rot=new THREE.Quaternion();let grow=1,show=0,fresh=2,dip=0,dipV=0,empt=0,wait=0,shk=0;const SIDE=new THREE.Vector3(Math.cos(.62),0,-Math.sin(.62)),ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},Q2=new THREE.Quaternion();
 const o={list,g,dim,/** how far it is tipped over: 0 not at all, 1 upside down as far as it goes */tip:0,/** the piece he has taken out to throw it is still his until it leaves the hand: {h, at, q} */hand:null,/** {p,q}: it has fallen out of his hands and lies there */lay:null,set taped(v){tape.visible=!!v},/** a place in it as it lies there: x, z from -1 to 1, y above its middle */spot:(x,y,z,v)=>v.set(x*o.in[0]*.8,y,z*o.in[2]*.8).multiplyScalar(REAL).applyQuaternion(o.lay.q).add(o.lay.p),get grow(){return grow},w,
  /** a bigger basket for every step of the upgrade */
  size(level){grow=1+.032*level;for(const c of walls.splice(0))w.removeCollider(c,true);const[a,b,d]=[dim[0]*grow/2-.022*grow,dim[1]*(1+.02*level),dim[2]*grow/2-.022*grow],add=(x,y,z,i,j,k)=>walls.push(w.createCollider(R.ColliderDesc.cuboid(i,j,k).setTranslation(x,y,z).setFriction(.7)));o.in=[a,b,d];add(0,-b/2-.19+.012,0,1,.2,1);for(const s of[-1,1]){add(s*(a+.2),.7,0,.2,1.3,1);add(0,.7,s*(d+.2),1,1.3,.2)}},
  /** how big a piece looks in there: small ones true to size, large ones less so; all of them smaller in a big basket, or 100 would not fit */
  scale:t=>Math.min(1.12,(.074+.10*t.R)/t.R)*mix(1.12,.78,clamp((grow-1)/.35,0,1)),
  /** late: seconds until it leaves where it was */
  add(t,from,q,k=1,late=0){list.push({t,f:-late*5.2,from:from.clone(),q:q.clone(),k0:k,k:o.scale(t),x:rnd(-.6,.6)*o.in[0],z:rnd(-.6,.6)*o.in[2],p:new THREE.Vector3(),cq:q.clone(),b:null});dipV-=.35},
  /** he tips it over, or takes it back. True while things can fall out of it */
  lean(dt,on){const N=list.length;if(!N&&o.tip>.5)empt+=dt;else empt=0;if(!N&&empt>.22)on=false;o.tip=clamp(o.tip+(on?dt/.46:-dt/.40),0,1);if(!on||o.tip<.62){wait=.34;return false}wait-=dt;return N>0},
  /** what falls out next: nothing yet if they are all still sliding towards the edge */
  lip(){let b=null,by=-9;for(const h of list){const y=h.b?h.b.translation().y:-1;if(y>by){by=y;b=h}}return b&&(by>o.in[1]*.72||wait<=0)?b:null},
  /** which way everything goes that falls out */
  mouth:v=>v.set(0,1,0).applyQuaternion(rot),
  /** this one is out */
  out(h){const i=list.indexOf(h);if(i<0)return;list.splice(i,1);if(h.b){w.removeRigidBody(h.b);h.b=null}for(const e of list)e.b?.wakeUp()},
  /** he has picked this one out of it and holds it */
  pick(){if(o.hand)return o.hand.h;let h=null,by=-9;for(const e of list){const y=e.b?e.b.translation().y:-1;if(y>by){by=y;h=e}}if(!h)return null;if(h.b){w.removeRigidBody(h.b);h.b=null}for(const e of list)e.b?.wakeUp();o.hand={h,at:null,u:0};dipV+=.3;return h},
  /** the piece on top, taken out */
  top(){o.hand=null;if(!list.length)return null;let bi=-1,by=-9;list.forEach((h,i)=>{const y=h.b?h.b.translation().y:9;if(y>by){by=y;bi=i}});const h=list.splice(bi,1)[0];if(h.b){w.removeRigidBody(h.b);for(const e of list)e.b?.wakeUp()}dipV+=.4;return h},
  clear(){o.hand=null;for(const h of list)h.b&&w.removeRigidBody(h.b);list.length=0},
  kick(v){dipV+=v},
  /** cam: where you look from; hide: hands are busy with something else */
  step(dt,cam,yaw,pitch,hide){const N=list.length;show+=(((N||o.tip>.04)&&!hide?1:0)-show)*(1-Math.exp(-dt*(N?11:7)));if(o.hand&&!list.includes(o.hand.h))o.hand=null;const e=ss(0,1,o.tip);const n=Math.max(1,Math.ceil(dt/.008));for(let i=0;i<n;i++){const h=dt/n;dipV+=(-dip*170-dipV*15)*h;dip+=dipV*h}dip=clamp(dip,-.10,.07);
   // hangs at the lower edge of the picture but stays upright, the way arms hold a basket
   // tipping it over: first he takes it a little closer, then up and away from him it goes, and the last pieces are shaken out
   shk+=dt;const back=Math.sin(Math.PI*clamp(o.tip/.42,0,1)),few=o.tip>.97?Math.sin(shk*23)*ss(.02,.12,shk%.62)*(1-ss(.26,.40,shk%.62)):0;if(o.tip<.9)shk=0;
   rot.setFromEuler(EU.set((.10+pitch*.22)*(1-e),yaw,0,'YXZ'));if(o.tip>0)rot.multiply(Q.setFromAxisAngle(SIDE,.16*back-1.74*e-.12*few));/* a little sideways, or he would see nothing but its bottom */pos.set(.15*e,-.315-(1-show)*.42+dip*.6+.215*e-.03*back+.012*few,-.455-.05*(grow-1)-.20*e+.05*back);Q2.copy(cam.quaternion);if(e>0)Q2.slerp(Q.setFromEuler(EU.set(clamp(pitch,-.62,-.12),yaw,0,'YXZ')),e);pos.applyQuaternion(Q2).add(cam.position);
   // what the junk feels: gravity, less the way the basket itself is being moved
   if(dt>0){V.copy(pos).sub(p1).divideScalar(dt);if(fresh>0||V.length()>25){fresh--;v1.copy(V);acc.set(0,0,0)}else{A.copy(V).sub(v1).divideScalar(dt*HS);if(A.length()>16)A.setLength(16);acc.lerp(A,1-Math.exp(-dt*22));v1.copy(V)}p1.copy(pos)}
   V.set(0,-9.81,0).sub(acc).applyQuaternion(QI.copy(rot).invert());if(o.tip<.05){if(V.y>-2.5)V.y=-2.5}else{V.multiplyScalar(.75);/* junk slides, and the edge is lower than it looks */V.y+=5*e;for(const h of list)h.b?.wakeUp()}w.gravity.x=V.x;w.gravity.y=V.y;w.gravity.z=V.z;if(acc.lengthSq()>3)for(const h of list)h.b?.wakeUp();
   let top=0;for(const h of list)if(h.b)top=Math.max(top,h.b.translation().y);top=Math.min(top,.42);
   for(const h of list)if(!h.b&&h!==o.hand?.h){h.f+=dt*5.2;if(h.f>=1){const b=h.b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(h.x,top+.10+h.t.R*h.k,h.z).setRotation(h.cq.clone().premultiply(QI)).setLinvel(rnd(-.2,.2),-1.3,rnd(-.2,.2)).setAngvel({x:rnd(-3,3),y:rnd(-2,2),z:rnd(-3,3)}).setAngularDamping(1.3).setLinearDamping(.15).setCcdEnabled(true));top=Math.min(.42,top+h.t.R*h.k*.7);w.createCollider(shape(h.t,h.k*.98).setDensity(300).setFriction(.75).setRestitution(.06),b)}}
   const m=Math.max(1,Math.ceil(dt/.0125));w.timestep=Math.max(.001,dt/m);if(dt>0)for(let i=0;i<m;i++)w.step();
   for(const h of list)if(h.b){const q=h.b.translation(),e=o.in;if(q.y<-e[1]||q.y>(o.tip>.05?1.9:1.3)||Math.abs(q.x)>e[0]+.05||Math.abs(q.z)>e[2]+.05){h.b.setTranslation({x:h.x*.5,y:top+.15,z:h.z*.5},true);h.b.setLinvel({x:0,y:0,z:0},true)}}},
  draw(put,cam){const HS=o.lay?REAL:NEAR,on=o.lay||show>.02;if(o.lay){pos.copy(o.lay.p);rot.copy(o.lay.q);fresh=2}/* nobody sees a basket from the inside of its plastic */g.visible=!!on&&!(o.lay&&cam&&(V.copy(cam.position).sub(pos).applyQuaternion(QI.copy(rot).invert()),Math.abs(V.x)<dim[0]*REAL*grow/2+.09&&Math.abs(V.y)<dim[1]*REAL/2+.09&&Math.abs(V.z)<dim[2]*REAL*grow/2+.09));g.position.copy(pos);g.quaternion.copy(rot);g.scale.set(HS*grow,HS*(o.in[1]/dim[1]),HS*grow);
   for(const h of list){let s=h.k*HS;if(h.b){const q=h.b.translation(),r=h.b.rotation();V.set(q.x,q.y,q.z).multiplyScalar(HS).applyQuaternion(rot).add(pos);Q.set(r.x,r.y,r.z,r.w).premultiply(rot)}
     else if(h===o.hand?.h){const a=o.hand;if(a.at)V.copy(a.at);else V.copy(h.p);Q.copy(h.cq);s=mix(h.k*HS,.62,clamp(a.u*3,0,1))*Math.min(1,.10/h.t.R+.25)}
     else{const e=1-(1-clamp(h.f,0,1))**2;P.set(h.x,.34,h.z).multiplyScalar(HS).applyQuaternion(rot).add(pos);V.copy(h.from).lerp(P,e);V.y+=Math.sin(e*Math.PI)*.14;Q.copy(h.cq);s=mix(h.k0,s,e)}
     if(h.b)h.cq.copy(Q);h.p.copy(V);if(on||!h.b){MX.compose(V,Q,SV.set(s,s,s));put(h.t,MX,false)}}}};
 return o}
