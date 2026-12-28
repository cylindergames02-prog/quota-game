/* The broom: a push broom. While the button is held it is shoved forward over the floor again and again;
   walk with it and it stays down like a plough. It only gives the junk a push: everything else is ordinary physics. */
import {THREE,G,val,clamp,rnd,lit} from './core.js';
import {R,world,ents,cbox,cylG,muv,M,PX,PR,RIM} from './world.js';
import {makeBlower} from './blower.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/* nobody shoves evenly: it starts softly, is fastest in the middle and runs out. x: how much of the way is done; on average 1 */const ease=(()=>{const f=x=>.42+Math.sin(Math.PI*clamp(x,0,1));let s=0;for(let i=0;i<200;i++)s+=1/f((i+.5)/200)/200;return x=>f(x)*s})();
const NEAR=.52,FAR=1.85,PLOUGH=1.35,UP=new THREE.Vector3(0,1,0),A=new THREE.Vector3(),B=new THREE.Vector3(),D=new THREE.Vector3(),Q=new THREE.Quaternion();
const bristle=(c,alb)=>lit(new THREE.MeshStandardMaterial({color:c,roughness:.95,vertexColors:true}),{alb});
export function makeBroom(scene){
 const head=new THREE.Group(),stick=new THREE.Group(),BR=[bristle(0x9a7446,[.3,.2,.12]),bristle(0x8e1c14,[.3,.06,.05]),bristle(0xd8a21a,[.4,.3,.06])],ray=new R.Ray({x:0,y:0,z:0},{x:0,y:0,z:0});head.visible=stick.visible=false;scene.add(head,stick);
 const air=makeBlower(scene),o={air,kind:0,parts:[head,stick,...air.parts],on:false,w:.45,d:NEAR,lift:.05,v:0,back:false,busy:false,show:0,n:0,head,far:FAR,side:0,to:0,k:0,
  /** only the movement: also for the colleagues' brooms. d: how far ahead, u: where in the stroke (0 back at his feet, .5 far out, 1 back again), k: how many strokes */
  move(dt,go,walk){const q=val('sweep')/100,push=(2.0+.13*G.S.lv.broom)*q,x=clamp((o.d-NEAR)/(o.far-NEAR),0,1);
   if(!go){o.d+=(NEAR-o.d)*Math.min(1,dt*9);o.lift+=(.05-o.lift)*Math.min(1,dt*10);o.back=false;o.to=0}
   else if(walk>1.2){o.back=false;o.d+=clamp(PLOUGH-o.d,-dt*2.2,dt*2.2);o.lift=Math.max(0,o.lift-dt*.9);o.to=0}
   else if(o.back){o.d-=dt*4.6*q*ease(x);o.lift+=((x>.30?.13:.02)-o.lift)*Math.min(1,dt*(x>.30?16:20)*q);if(o.d<=NEAR+.005){o.d=NEAR;o.back=false;o.stroke=true;o.k++;/* no two strokes are alike */o.far=FAR-rnd(0,.16);o.to=rnd(-.07,.07)}}
   else{o.lift-=dt*1.1*q;if(o.lift<=0){o.lift=0;o.d+=dt*push*ease(x)}if(o.d>=o.far-.005)o.back=true}
   o.side+=(o.to-o.side)*Math.min(1,dt*7);const y=Math.acos(1-2*clamp((o.d-NEAR)/(o.far-NEAR),0,1))/(2*Math.PI);o.u=o.back?1-y:y},
  build(lv){const W=o.w=val('broom')/100,look=lv<2?0:lv<5?1:2;for(const g of[head,stick])for(const c of[...g.children]){g.remove(c);c.geometry.dispose()}
   const add=(g,qs,m)=>{const x=new THREE.Mesh(qs.length>1?mergeGeometries(qs):qs[0],m);x.castShadow=x.receiveShadow=true;g.add(x)},block=[M.wood,M.yellow,M.hazS][look],pole=[M.wood,M.wood,M.chrome][look];
   // tufts in rows, fanned out a little, dark at the root
   const T=[],nx=Math.round(W/.026),c0=new THREE.Color();for(let i=0;i<nx;i++)for(let j=0;j<4;j++){const g=new THREE.CylinderGeometry(.0065,.0125,.088,5,1),x=((i+.5)/nx-.5)*(W-.02),z=(j-1.5)*.0155,n=g.attributes.position.count,k=rnd(.7,1.1),C=new Float32Array(n*3);for(let q=0;q<n;q++){const s=g.attributes.position.getY(q)>0?.35:1;c0.setRGB(k*s,k*s,k*s).toArray(C,q*3)}g.setAttribute('color',new THREE.BufferAttribute(C,3));g.rotateX(-(j-1.5)*.10+rnd(-.05,.05)).rotateZ(x/W*.22+rnd(-.05,.05)).translate(x*1.012,.044,z*1.25);T.push(g)}
   add(head,T,BR[look]);add(head,[muv(cbox(W,.036,.072,.008)).translate(0,.104,0)],block);
   const sock=cylG(.021,.026,.085,16);sock.rotateX(-.62).translate(0,.15,.018);add(head,[sock],look?M.gun:M.wood);
   if(look){const s=[];for(const q of[-1,1]){{const a=new THREE.Vector3(q*.125,.125,0),b=new THREE.Vector3(q*.012,.205,.05),e=b.clone().sub(a),l=e.length(),c=cylG(.0055,.0055,l,8);c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,e.normalize())).translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);s.push(c)}s.push(muv(cbox(.05,.006,.05,.002)).translate(q*.125,.125,0))}add(head,s,M.gun)}
   if(look>1)add(head,[-1,1].map(q=>muv(cbox(.02,.06,.09,.006)).translate(q*W/2,.095,0)),M.rubber);
   const L=1.26;add(stick,[cylG(.0145,.0145,L,14).translate(0,L/2,0)],pole);add(stick,[cylG(.0185,.0185,.24,14).translate(0,L-.16,0)],look?M.rubber:M.black);if(!look)add(stick,[cylG(.0165,.0165,.10,12).translate(0,.62,0),cylG(.0168,.0168,.05,12).translate(0,.70,0)],M.grey);add(stick,[new THREE.SphereGeometry(.0165,12,8).translate(0,L,0)],look?M.red:M.wood)},
  /** broom, then the blower if there is one, then nothing */
  toggle(){if(!o.on){o.on=true;o.kind=0}else if(!o.kind&&val('blower'))o.kind=1;else o.on=false;o.d=NEAR;o.lift=.05;o.back=false;o.v=0},
  /** one physics step. go: the button is held. Returns how much junk was pushed */
  step(dt,me,go,items,claim){o.busy=false;air.busy=false;if(!o.on)return 0;if(o.kind){const n=air.step(dt,me,go,items,claim,o.belt);o.busy=air.busy;return n}const fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw),walk=me.vx*fx+me.vz*fz,W=o.w,d0=o.d;o.move(dt,go,walk);if(!go){o.v=0;return 0}
   // walls and crates stop the head
   Object.assign(ray.origin,{x:me.x,y:me.y+.1,z:me.z});Object.assign(ray.dir,{x:fx,y:0,z:fz});let free=9;for(const s of[-.42,0,.42]){ray.origin.x=me.x-fz*W*s;ray.origin.z=me.z+fx*W*s;const h=world.castRay(ray,FAR+.2,true,undefined,0x00010001,undefined,undefined,c=>{const e=ents.get(c.handle);return e?.kind!=='item'&&(c.collisionGroups()>>>16)!==4&&!c.isSensor()&&!o.belt?.skin.has(c.handle)});if(h)free=Math.min(free,h.timeOfImpact-.05)}
   const near=Math.hypot(me.x+fx*o.d-PX,me.z+fz*o.d),ring=near<PR+.62;if(!ring&&o.d>free){o.d=Math.max(.35,free);if(walk<=1.2&&!o.back)o.back=true}
   // over the sluice there is nothing to sweep: the stroke ends at the rim
   o.v=(o.d-d0)/dt+Math.max(0,walk);if(o.lift>.02||o.back)return 0;o.busy=true;const hx=me.x+fx*o.d-fz*o.side,hz=me.z+fz*o.d+fx*o.side,v=Math.max(0,o.v);let n=0;
   for(const it of items){if(it.fix||it.counted||it.box||it.held)continue;const p=it.b.translation();if(p.y>me.y+.75||p.y<me.y-.3)continue;const dx=p.x-hx,dz=p.z-hz,a=dx*fx+dz*fz,r=it.t.R,b=dx*-fz+dz*fx,cr=Math.hypot(p.x-PX,p.z),rim=cr<PR+.62+r&&cr>PR-.05;if(a<-.20||a>r*.85+(rim?.30:.08)||Math.abs(b)>W/2+r*.5)continue;
    n++;claim?.(it);const u=it.b.linvel(),ix=(PX-p.x)/(cr||1),iz=-p.z/(cr||1);
    // at the foot of the rim: a flick, and it is over
    if(rim&&ix*fx+iz*fz>.35){const s=2.3+.4*r;if(u.y<1.2)it.b.setLinvel({x:ix*s,y:Math.max(u.y,2.75+r*1.2),z:iz*s},true);continue}
    // at the foot of a conveyor belt: a flick up over its rim
    const w=p.x<3.2&&o.belt?.flow(p.x,p.z,r+.05);if(w&&Math.abs(w.o)>w.w-.02){const s=-Math.sign(w.o);if((fx*w.nx+fz*w.nz)*s>.35){const k=s*clamp((Math.abs(w.o)-w.w*.35)/.46,.8,2.6);if(u.y<1)it.b.setLinvel({x:w.nx*k+w.ux*.3,y:2.65+r*1.2,z:w.nz*k+w.uz*.3},true);continue}}
    const k=v*1.04+clamp(r*.85+.05-a,0,.3)*5,al=u.x*fx+u.z*fz,la=(u.x*-fz+u.z*fx)*.8-b*.35;if(al<k)it.b.setLinvel({x:fx*k-fz*la,y:Math.min(u.y,1.2),z:fz*k+fx*la},true)}
   o.n=n;return n},
  /** hand: where the upper hand is, seen from the eyes */
  draw(dt,cam,me,hide){air.draw(dt,cam,me,o.on&&!!o.kind&&!hide);const k=o.on&&!o.kind&&!hide?1:0;o.show+=(k-o.show)*(1-Math.exp(-dt*12));const vis=o.show>.03;head.visible=stick.visible=vis;if(!vis)return;const fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw),cr=Math.hypot(me.x+fx*o.d-PX,me.z+fz*o.d),fl=cr<PR+.5&&me.y>-.3?RIM:Math.max(me.y,o.belt?.floor(me.x+fx*o.d,me.z+fz*o.d)||0);
   head.position.set(me.x+fx*o.d-fz*o.side,Math.max(fl,me.y)+o.lift-(1-o.show)*.9,me.z+fz*o.d+fx*o.side);head.rotation.set(o.busy?-.05:o.lift*1.6,me.yaw+(o.busy?0:.06)-o.side*.8,0,'YXZ');
   A.set(0,.14,.012).applyQuaternion(head.quaternion).add(head.position);/* the upper hand comes down and goes forward with the shove, and rises when he draws the broom back */const x=clamp((o.d-NEAR)/(FAR-NEAR),0,1);B.set(.30-.06*x,-.44-.21*x-(1-o.show)*.5,-.27-.41*x).applyQuaternion(Q.setFromAxisAngle(UP,me.yaw)).add(cam.position);D.copy(B).sub(A);/* far out he needs a longer stick, or his arms would have to be as long as a monkey's */stick.scale.y=clamp((D.length()+.06)/1.26,1,1.22);D.normalize();stick.position.copy(A);stick.quaternion.setFromUnitVectors(UP,D)}};
 return o}
