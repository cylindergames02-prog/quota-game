/* Somebody has been hit by something heavy: for a moment he is no longer a worker but eleven parts with joints, and falls as they fall.
   This happens in a small physics world of its own, which knows whatever stands and flies around him, but pushes nothing in the hall.
   A part's rotation is its turn away from a man who stands with his arms down; js/men.js puts the body on it, js/game.js the camera. */
import {THREE,clamp} from './core.js';
import {R,world,ents,quick} from './world.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),X=V(1),Y=V(0,1),Z=V(0,0,1),t0=V(),t1=V(),q0=Q();
/** the arms of the skeleton point sideways at rest; here they hang */
export const HANG={L:Q().setFromAxisAngle(Z,-1.35),R:Q().setFromAxisAngle(Z,1.35)};
/** an average man, for whoever has no body to see: his own */
export const DIM={sp:V(0,.20,0),nk:V(0,.33,-.02),sh:{L:V(.17,.26,-.02),R:V(-.17,.26,-.02)},th:{L:V(.09,-.04,0),R:V(-.09,-.04,0)},ua:.28,fa:.25,tl:.43,cl:.42,hip:.94};
const AX=3/* the first of the three angles */;
/** p: the hips; D: how the parts are turned {pel,che,hea,uaL,faL,...}; v: how he was moving; hit: {x,z,p} which way and how hard; bas: where his basket is */
export function makeFall(dim,p,D,v,hit,bas=null){
 const w=quick(new R.World({x:0,y:-11,z:0})),B={},J=[],raw=w.impulseJoints.raw;w.numSolverIterations=8;
 const body=(n,at,q,mass,L,av)=>{const b=B[n]=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(at.x,at.y,at.z).setRotation(q).setLinearDamping(.05).setAngularDamping(1.1).setCcdEnabled(true).setCanSleep(false));b.at0=at.clone();b.q0=q.clone();for(const[d,m]of L)w.createCollider(d.setMass(mass*m).setFriction(.8).setRestitution(.02).setCollisionGroups(0x00010003),b);return b};
 const cap=(a,b,r)=>{const m=a.clone().add(b).multiplyScalar(.5),d=b.clone().sub(a),l=d.length();return R.ColliderDesc.capsule(Math.max(.01,l/2-r),r).setTranslation(m.x,m.y,m.z).setRotation(Q().setFromUnitVectors(Y,d.divideScalar(l||1)))};
 const on=(n,o)=>o.clone().applyQuaternion(B[n].q0).add(B[n].at0);
 body('pel',p,D.pel,13,[[cap(V(-.15,.02,0),V(.15,.02,0),.105),1]]);
 body('che',on('pel',dim.sp),D.che,28,[[R.ColliderDesc.roundCuboid(.10,.115,.055,.05).setTranslation(0,.14,.01),.8],[cap(V(0,-.12,.01),V(0,.12,.01),.10),.2]]);
 // his hard hat stays on. It is why he gets up again
 body('hea',on('che',dim.nk),D.hea,6,[[R.ColliderDesc.ball(.105).setTranslation(0,.11,.02),.6],[R.ColliderDesc.ball(.135).setTranslation(0,.15,.02),.4]]);
 for(const s of'LR'){const a=X.clone().multiplyScalar(s==='L'?1:-1).applyQuaternion(HANG[s]);body('ua'+s,on('che',dim.sh[s]),D['ua'+s],2.6,[[cap(V(),a.clone().multiplyScalar(dim.ua),.045),1]]);body('fa'+s,on('ua'+s,a.clone().multiplyScalar(dim.ua)),D['fa'+s],2.2,[[cap(V(),a.clone().multiplyScalar(dim.fa+.13),.04),1]]);
  body('th'+s,on('pel',dim.th[s]),D['th'+s],8.5,[[cap(V(),V(0,-dim.tl),.068),1]]);body('ca'+s,on('th'+s,V(0,-dim.tl)),D['ca'+s],5,[[cap(V(),V(0,-dim.cl),.05),.75],[R.ColliderDesc.cuboid(.04,.035,.115).setTranslation(0,-dim.cl-.045,.055),.25]])}
 // three angles, each with its limits and a little muscle that pulls it towards where it is comfortable
 const ball=(a,b,o,L,to,k)=>{const j=w.createImpulseJoint(R.JointData.spherical(o,{x:0,y:0,z:0}),B[a],B[b],true);j.setContactsEnabled(false);L.forEach(([lo,hi],i)=>{raw.jointSetLimits(j.handle,AX+i,lo,hi);raw.jointConfigureMotorPosition(j.handle,AX+i,to[i],k,k*.22)});J.push([j,to,k])};
 const hinge=(a,b,o,ax,hi,to,k)=>{const j=w.createImpulseJoint(R.JointData.revolute(o,{x:0,y:0,z:0},ax),B[a],B[b],true);j.setContactsEnabled(false);j.setLimits(0,hi);j.configureMotorPosition(to,k,k*.22)};
 ball('pel','che',dim.sp,[[-.35,1],[-.5,.5],[-.45,.45]],[.25,0,0],22);ball('che','hea',dim.nk,[[-.55,.7],[-.9,.9],[-.5,.5]],[.25,0,0],26);
 for(const s of'LR'){const m=s==='L'?1:-1,sw=(a,b)=>m>0?[a,b]:[-b,-a],a=X.clone().multiplyScalar(m).applyQuaternion(HANG[s]),e=Y.clone().applyQuaternion(HANG[s]).multiplyScalar(-m);
  ball('che','ua'+s,dim.sh[s],[[-2.4,.8],[-.9,.9],sw(-.15,1.6)],[-.55,0,m*.35],9);hinge('ua'+s,'fa'+s,a.clone().multiplyScalar(dim.ua),e,2.3,.75,7);
  ball('pel','th'+s,dim.th[s],[[-1.9,.3],[-.5,.5],sw(-.15,.6)],[-.45-.2*m,0,m*.12],14);hinge('th'+s,'ca'+s,V(0,-dim.tl),X,2.3,.75+.25*m,12)}
 // the blow: the higher up, the more of it, so that he topples over instead of sliding away
 const P=clamp(hit.p??1,.5,1.6),UPY=p.y;for(const n in B){const b=B[n],c=b.worldCom(),h=clamp((c.y-UPY)/.6,-1.4,1),k=P*(1.7+1.5*h);b.setLinvel({x:v.x+hit.x*k,y:v.y+(h>.2?-.5:.35)*P,z:v.z+hit.z*k},true);b.setAngvel({x:hit.z*1.9*P,y:(hit.spin||0),z:-hit.x*1.9*P},true)}
 let bs=null;if(bas){bs=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(bas.p.x,bas.p.y,bas.p.z).setRotation(bas.q).setLinvel(v.x+hit.x*2.2+(bas.v?.x||0),.9,v.z+hit.z*2.2+(bas.v?.z||0)).setAngvel({x:hit.z*3,y:1,z:-hit.x*3}).setAngularDamping(1.5).setCcdEnabled(true));w.createCollider(R.ColliderDesc.cuboid(...bas.h).setTranslation(0,bas.y||0,0).setMass(4).setFriction(.7).setCollisionGroups(0x00020003),bs)}
 // ---- what is around him: a likeness of every crate, wall and floor nearby
 let thin=false,far=0;const seen=new Map(),look=()=>{const c=B.pel.translation(),now=new Set();world.collidersWithAabbIntersectingAabb(c,{x:1.7,y:1.9,z:1.7},k=>{const g=k.collisionGroups()>>>16;if(g===4||g===2)return true;const e=ents.get(k.handle);if(e?.kind==='item'||thin&&(e?.kind==='box'||e?.kind==='prop')||k.isSensor()&&e?.kind!=='box'&&e?.kind!=='prop')return true;now.add(k.handle);const p=k.translation(),q=k.rotation();let m=seen.get(k.handle);
   if(!m){const b=w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(p.x,p.y,p.z).setRotation(q)),d=new R.ColliderDesc(k.shape);d.setFriction(.8).setRestitution(0).setCollisionGroups(0x0002ffff);w.createCollider(d,b);m={b,p:V(p.x,p.y,p.z),q:Q().copy(q),a:V().copy(p),r:Q().copy(q),go:false};seen.set(k.handle,m)}
   else{m.a.copy(m.p);m.r.copy(m.q);m.p.copy(p);m.q.copy(q);m.go=m.a.distanceToSquared(m.p)>1e-8||Math.abs(m.r.dot(m.q))<.99999}return true});
  for(const[h,m]of seen)if(!now.has(h)){w.removeRigidBody(m.b);seen.delete(h)}};
 let calm=0,was=null,dead=false,side=0;
 const o={t:0,hit:0,/** he has come to rest */done:false,
  /** to: where he is on his own computer, for those who only watch */
  step(dt,to=null){if(dead||!(dt>0))return;o.t+=dt;o.hit=0;/* on his own computer he fell past that crate, here it holds him back: then it does not */if(to){const c=B.pel.translation(),l=Math.hypot(to.x-c.x,to.z-c.z);far=l>.5?far+dt:0;if(far>.15)thin=true;else if(l<.2)thin=false}look();const n=Math.max(1,Math.ceil(dt*120-.01)),h=w.timestep=dt/n;
   for(let i=0;i<n;i++){for(const m of seen.values())if(m.go){const u=(i+1)/n;m.b.setNextKinematicTranslation(t0.lerpVectors(m.a,m.p,u));m.b.setNextKinematicRotation(q0.copy(m.r).slerp(m.q,u))}
    if(to){const c=B.pel.translation(),e=t0.set(to.x-c.x,0,to.z-c.z),l=e.length(),k=l>.12?(1-Math.exp(-h*12))*clamp(o.t*2.5-.2,0,1):0,s=Math.min(4,3/(l||1));if(k)for(const n in B){const v=B[n].linvel();B[n].setLinvel({x:v.x+(e.x*s-v.x)*k,y:v.y,z:v.z+(e.z*s-v.z)*k},true)}}
    /* a limp body stays neither sitting nor squatting: whatever is still up tips over sideways */
    if(o.t>.35&&o.high){const y=t1.set(1,0,0).applyQuaternion(q0.copy(B.pel.rotation())),l=Math.hypot(y.x,y.z)||1,a=B.hea.translation(),c=B.pel.translation();side||=(a.x-c.x)*y.x+(a.z-c.z)*y.z<0?-1:1;for(const[n,f]of[['hea',9],['che',9],['pel',5]]){const v=B[n].linvel(),k=side*f*(1+o.t*1.5)*h/l;B[n].setLinvel({x:v.x+y.x*k,y:v.y,z:v.z+y.z*k},true)}}
    w.step();for(const n in B){const b=B[n],v=b.linvel(),s=Math.hypot(v.x,v.y,v.z),a=b.angvel(),r=Math.hypot(a.x,a.y,a.z);if(s>11)b.setLinvel({x:v.x*11/s,y:v.y*11/s,z:v.z*11/s},true);if(r>16)b.setAngvel({x:a.x*16/r,y:a.y*16/r,z:a.z*16/r},true)}}
   const c=B.che.linvel(),q=B.pel.linvel();if(was)o.hit=Math.max(0,Math.hypot(c.x-was.x,c.y-was.y,c.z-was.z)-1.1);was=c;calm=Math.hypot(c.x,c.y,c.z)+Math.hypot(q.x,q.y,q.z)<.5?calm+dt:0;if(o.t>1&&calm>.22&&(o.t>2.4||!o.high)||o.t>3.4)o.done=true;const y=B.pel.translation();if(!Number.isFinite(y.x+y.y+y.z)){o.done=o.lost=true}},
  at:(n,v=V())=>v.copy(B[n].translation()),rot:(n,q=Q())=>q.copy(B[n].rotation()),/** how low the lower one of his feet is */get sole(){return Math.min(...['caL','caR'].map(n=>t0.set(0,-dim.cl-.08,0).applyQuaternion(q0.copy(B[n].rotation())).y+B[n].translation().y))},/** some of him is still up: his head, or his backside */get high(){const y=o.sole;return B.hea.translation().y-y>.42||B.pel.translation().y-y>.34},/** how fast the basket goes */get basV(){return bs&&bs.linvel()},get bas(){return bs&&{p:V().copy(bs.translation()),q:Q().copy(bs.rotation())}},B,w,
  gone(){if(!dead){dead=true;w.free()}}};
 look();return o}
/** how a man stands who looks along yaw (as the camera has it) */
export const stand=yaw=>{const q=Q().setFromAxisAngle(Y,yaw+Math.PI),D={};for(const n of['pel','che','hea','uaL','faL','thL','caL','uaR','faR','thR','caR'])D[n]=q.clone();return D};
