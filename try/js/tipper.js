/* A crane tips a whole container over: it takes hold of it a little behind its middle and lifts it, the doors sink forward, and what is in it slides out by itself.
   When its own heap stops it, the crane lifts it a little higher and shakes it. A skirt under the doors keeps the heap out of the place where it has to come down again.
   What does not fit in front of it stays inside until the heap has been taken away (by people, or by a belt in that aisle), or until the crane has had enough.
   One at a time. The computer in charge says how steep it is; the others turn it just as far and only watch the junk come.
   Everything here is in world coordinates: a container that lies flat has the identity as its turn. */
import {THREE,HP,clamp,rnd,paint} from './core.js';
import {R,world,conts,obst,cbox,muv,M} from './world.js';
import * as K from './stock.js';
const X=new THREE.Vector3(1,0,0),V=new THREE.Vector3(),B=.15,/** how steep at first, how steep at most, how fast up and down */A0=.60,A1=.74,UP=.15,DN=.26,/** how high its doors hang at first and at most, how fast it rises and sinks */L0=.95,L1=1.75,RISE=.38,/** seconds it waits for somebody to take the heap away */PATIENCE=45,/** so much may lie in front of it */HEAP=320,/** the claw: how far along the container it holds it, how high it is */HOLD=.55,TALL=2.55,HEAD=.36;
/** the part of a container's walls that belongs to it in the big still pictures of the hall (js/world.js, put) */
const cut=p=>{const g=p.mesh.geometry,o=new THREE.BufferGeometry();for(const k in g.attributes){const a=g.attributes[k];o.setAttribute(k,new THREE.BufferAttribute(a.array.slice(p.start*a.itemSize,(p.start+p.count)*a.itemSize),a.itemSize,a.normalized))}return o},
 away=(p,keep)=>{const a=p.mesh.geometry.attributes.position,s=p.start*3,n=p.count*3;if(keep)a.array.set(keep,s);else a.array.fill(0,s,s+n);a.addUpdateRange(s,n);a.needsUpdate=true};
export function makeTipper(C){
 let T=null,wait=20;
 const front=k=>k.z-k.q0*3,/** is somebody or something in the way? r: how far around */
  room=(k,r)=>{const z=front(k)-k.q0*1.2,A=[k.x-1.25-r,k.x+1.25+r,Math.min(z,k.z)-1.3-r,Math.max(z,k.z)+3];if(C.people().some(p=>p.x>A[0]&&p.x<A[1]&&p.z>A[2]&&p.z<A[3]))return false;
   let bad=false;const zz=front(k)-k.q0*.85;K.around(k.x-1.25,k.x+1.25,zz-.8,zz+.8,c=>{if(!c.cont)bad=true});if(bad)return false;for(const b of C.boxes)if(!b.cont&&b.b&&!b.inside){const p=b.b.translation();if(Math.abs(p.x-k.x)<1.5&&Math.abs(p.z-zz)<1.2)return false}return true},
  loose=k=>{let n=0;const z=front(k)-k.q0*2;for(const i of C.items)if(!i.box&&!i.counted){const p=i.b.translation();if(Math.abs(p.x-k.x)<4.5&&Math.abs(p.z-z)<3.4)n++}return n},
  can=k=>!T&&!k.e.empty&&!k.e.auto&&!k.e.moving;
 const pose=()=>{const k=T.k,a=-k.q0*T.a,q=T.q.setFromAxisAngle(X,a),P=T.pivot,N=T.now.copy(P).setY(T.lift);T.g.quaternion.copy(q);T.g.position.copy(N).sub(V.copy(P).applyQuaternion(q));T.g.updateMatrix();T.g.matrixWorldNeedsUpdate=true;
  const g=k.e.g;g.quaternion.copy(q).multiply(T.q0);g.position.copy(T.p0).sub(P).applyQuaternion(q).add(N);g.updateMatrixWorld();T.moved=true;const h=Math.max(.02,T.lift+.05);T.skirt.scale.y=h;T.skirt.visible=T.lift>.03;for(const c of T.guard){c.setHalfExtents({x:c.hx,y:h/2,z:c.hz});c.setTranslation({x:c.px,y:h/2,z:c.pz})}};
 const o={get on(){return T},get k(){return T?.k},
  /** a container that a crane may tip now, for the crane that works by itself */
  next(){if(T||wait>0||!C.may())return null;const L=conts.filter(k=>can(k)&&room(k,1.6)&&loose(k)<50).sort((a,b)=>a.x-b.x);return L.length&&C.items.size<600?o.spot(conts.indexOf(L[0])):null},
  /** the one under the claw of whoever drives a crane */
  under(p){if(!C.may())return null;const i=conts.findIndex(k=>Math.abs(p.x-k.x)<1.2&&Math.abs(p.z-k.z)<3.3&&p.y<4.6);if(i<0)return null;const k=conts[i];if(k.e.empty){C.say('It is empty. So is everything else, in the end');return null}if(!can(k))return null;if(!room(k,0)){C.say('Something is standing in front of its doors');return null}return o.spot(i)},
  spot:i=>{const k=conts[i];return{i,x:k.x,z:k.z+k.q0*HOLD,y:TALL}},
  /** it begins, on every computer */
  begin(i,no,by,seed,fk){const k=conts[i];if(!k||T)return false;const e=k.e;T={k,i,no,a:0,lift:0,high:0,now:new THREE.Vector3(),guard:[],want:0,tries:0,t:0,still:0,n:-1,phase:0,q:new THREE.Quaternion(),q0:e.g.quaternion.clone(),p0:e.g.position.clone(),pivot:new THREE.Vector3(k.x,0,front(k)),g:new THREE.Group(),keep:[]};
   e.tilted=T;e.own=by;T.g.matrixAutoUpdate=false;
   for(const p of k.tag.parts){const m=new THREE.Mesh(cut(p),p.mesh.material);m.castShadow=p.mesh.castShadow;m.receiveShadow=true;m.renderOrder=p.mesh.renderOrder;T.g.add(m);T.keep.push(p.mesh.geometry.attributes.position.array.slice(p.start*3,(p.start+p.count)*3));away(p)}
   for(const d of k.doors){const pv=d.o.parent;T.g.add(pv)}C.scene.add(T.g);
   // the skirt: striped, from the edge under the doors down to the floor. Along the sides nothing may roll under it either
   {const z=front(k)+k.q0*.05;T.skirt=new THREE.Mesh(muv(cbox(2.34,1,.03,.004)).translate(0,.5,0),paint(0xffffff,{wear:.3,stripe:.34}));T.skirt.position.set(k.x,0,z);T.skirt.castShadow=T.skirt.receiveShadow=true;C.scene.add(T.skirt);for(const[x,q,hx,hz]of[[k.x,z,1.2,.03],[k.x-1.18,k.z,.03,2.9],[k.x+1.18,k.z,.03,2.9]]){const c=world.createCollider(R.ColliderDesc.cuboid(hx,.01,hz).setTranslation(x,.01,q).setFriction(.3));T.guard.push(Object.assign(c,{hx,hz,px:x,pz:q}))}}
   // walls that can turn, instead of the ones that can not. The floor is thick, so that nothing falls through while it is rising
   const b=T.b=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(T.pivot.x,0,T.pivot.z)),z0=k.z-T.pivot.z,wall=(y,z,h)=>{const c=world.createCollider(R.ColliderDesc.cuboid(...h).setTranslation(0,y,z).setFriction(.02).setFrictionCombineRule(R.CoefficientCombineRule.Multiply),b);return c};
   for(const w of k.tag.walls)w.c.setEnabled(false);k.fill.c.setEnabled(false);wall(-.10,z0,[1.2,.236,3]);wall(2.65,z0,[1.2,.15,3]);wall(1.27,z0+k.q0*3.1,[1.2,1.4,.2]);for(const s of[-1,1]){const c=wall(1.27,z0,[B,1.4,3]);c.setTranslationWrtParent({x:s*(1.10+B),y:1.27,z:z0})}
   T.fill=wall(1.18,z0,[1.1,1.18,.1]);k.tipping=o.fill;T.obst=[k.x-1.25,k.x+1.25,0,2.6,k.z-3.05,k.z+3.05];obst.push(T.obst);o.fill(e.opened?k.lx??-2.9:-2.9);
   if(!e.opened)C.open(e,seed,fk,by);C.sound('take',k.x,k.z+k.q0*HOLD);pose();return true},
  /** the block of what is not loose yet, behind what is: it turns with the rest. lx: where it begins, along the container */
  fill(lx){if(!T)return;const b=2.88,k=T.k;T.fill.setEnabled(lx<b-.1);if(lx>=b-.1)return;const h=(b-lx)/2,m=(lx+b)/2;T.fill.setHalfExtents({x:1.1,y:1.18,z:h});T.fill.setTranslationWrtParent({x:0,y:1.18,z:k.z+k.q0*m-T.pivot.z})},
  /** where the claw is that holds it, and how it hangs */
  hook(no){if(!T||T.no!==no)return null;V.set(T.k.x,TALL+HEAD,T.k.z+T.k.q0*HOLD).sub(T.pivot).applyQuaternion(T.q).add(T.now);return{x:V.x,y:V.y,z:V.z,q:T.q,yaw:HP}},
  /** may the next block come? Not while so much lies in front of it already */
  more:e=>e!==T?.k.e||loose(T.k)<HEAP,
  /** how the others hear of it */
  put(i,a,lift,phase,no,by){/* whoever comes in while it hangs there */if(!T&&a>0&&conts[i]?.e.opened)o.begin(i,no,by);if(!T||T.i!==i)return;T.to=a;T.high=lift;T.phase=phase},
  end(i){if(T&&(i==null||T.i===i))o.stop()},
  stop(){if(!T)return;const k=T.k;T.a=T.lift=0;pose();C.scene.remove(T.skirt);T.skirt.geometry.dispose();for(const c of T.guard)world.removeCollider(c,false);k.tag.parts.forEach((p,i)=>away(p,T.keep[i]));for(const d of k.doors)C.scene.add(d.o.parent);C.scene.remove(T.g);for(const m of T.g.children)m.geometry?.dispose();
   k.e.g.quaternion.copy(T.q0);k.e.g.position.copy(T.p0);k.e.g.updateMatrixWorld();world.removeRigidBody(T.b);for(const w of k.tag.walls)w.c.setEnabled(true);obst.splice(obst.indexOf(T.obst),1);k.tipping=null;k.e.tilted=null;const lx=k.lx;T=null;K.contFront(k.e,lx);C.done(k);wait=rnd(70,120)},
  /** before the physics step */
  step(dt){wait-=dt;if(!T)return;const k=T.k,e=k.e;T.t+=dt;const live=e.opened&&e.awake&&!e.moving;let to=T.a;
   if(C.lead()){
    if(T.phase===0){if(live&&T.t>1.6){T.phase=1;T.want=A0;T.high=L0;C.sound('lift',k.x,k.z)}}
    else if(T.phase===1){
     // whoever was in charge has left: down with it
     if(!T.want)T.phase=2;
     // what is still in it does not come? A little steeper, and a shake
     if(T.n<0||e.n<T.n*.94||e.n>T.n){T.n=e.n;T.still=T.tries=0}else if(T.a>T.want-.02)T.still+=dt;T.shook=(T.shook||0)-dt;
     if(T.still>1&&T.shook<=0&&T.tries<8){T.tries++;T.shook=T.high<L1?1.2:4;T.high=Math.min(L1,T.high+.2);T.jolt=.45;T.want=Math.min(A1,T.want+.04);C.sound('jolt',k.x,k.z)}
     if(live&&e.cur>2&&(e.empty||e.n<=Math.max(2,e.full*.04))||T.still>PATIENCE){T.phase=2;C.sound('lift',k.x,k.z)}}
    T.jolt=Math.max(0,(T.jolt||0)-dt);const g=T.phase===1?T.want+(T.jolt>0?Math.sin(T.t*38)*.012:0):0,s=(T.phase===2?DN:UP)*dt;
    // while the next block comes to life it holds still
    if(live||T.phase===2){if(T.lift>.45||T.phase===2)to=T.a+clamp(g-T.a,-s,T.jolt>0?s*3:s);T.lift+=clamp((T.phase===2?to*1.4:T.high)-T.lift,-RISE*dt,RISE*dt)}
    if((T.sent=(T.sent||0)+1)%4===0)C.tell(T.i,T.a,T.lift,T.phase,T.no);if(T.phase===2&&to<=0&&T.lift<=0){C.tellEnd(T.i);o.stop();return}}
   else if(T.to!=null){const f=1-Math.exp(-dt*9);to=T.a+(T.to-T.a)*f;T.lift+=(T.high-T.lift)*f}
   if(to!==T.a||T.lift!==T.was){T.was=T.lift;T.a=Math.max(0,to);pose();const b=T.b,q=T.q;b.setNextKinematicTranslation(T.now);b.setNextKinematicRotation(q)}
   if(T.phase===1&&T.a>.33&&!T.flood){T.flood=true;C.flood(k)}},
  /** what is drawn of the next block has to turn with it */
  draw(){if(T?.moved){T.moved=false;C.ghosts(T.k.e)}return!!T}};
 return o}
