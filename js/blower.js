/* The leaf blower: the second thing on Q, after the broom. A cone of air along the floor; light junk flies, heavy junk rolls.
   At the foot of the sluice or of a conveyor belt it lifts the junk over the edge. Colleagues get pushed too (js/game.js). */
import {THREE,val,clamp,rnd,lit} from './core.js';
import {cbox,cylG,muv,M,PX,PR,RIM} from './world.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const E=new THREE.Euler(),A=new THREE.Vector3();
/** how wide the wind is, a metres from the nozzle */
export const cone=a=>.38+a*.30;
export function makeBlower(scene){
 const g=new THREE.Group();g.visible=false;scene.add(g);let built=false,show=0,t=0;
 const orange=lit(new THREE.MeshStandardMaterial({color:0xc2410c,roughness:.42}),{alb:[.4,.12,.03]});
 const make=()=>{built=true;const add=(L,m)=>{const x=new THREE.Mesh(L.length>1?mergeGeometries(L):L[0],m);x.castShadow=x.receiveShadow=true;g.add(x);return x},tube=(r0,r1,l,x,y,z,seg=22,open=false)=>{const c=cylG(r0,r1,l,seg,open);return c.rotateX(-Math.PI/2).translate(x,y,z)};
  // the housing of the fan lies on its side, the engine sits behind it
  const fan=cylG(.105,.105,.10,30).rotateZ(Math.PI/2);add([fan,muv(cbox(.115,.15,.17,.03)).translate(0,.03,.12)],orange);
  const ribs=[];for(let i=0;i<5;i++)ribs.push(muv(cbox(.125,.012,.15,.003)).translate(0,-.005+i*.022,.125));add([cylG(.062,.062,.112,24).rotateZ(Math.PI/2),muv(cbox(.10,.05,.09,.012)).translate(0,-.075,.13),...ribs],M.black);
  add([cylG(.012,.012,.13,12).rotateZ(Math.PI/2)],M.chrome);
  // handle
  add([muv(cbox(.030,.030,.19,.010)).translate(0,.165,.06),muv(cbox(.028,.075,.030,.008)).translate(0,.13,-.03),muv(cbox(.028,.06,.030,.008)).translate(0,.13,.15)],M.rubber);
  // tube with a flat mouth
  add([tube(.044,.056,.34,0,-.045,-.25),tube(.052,.052,.03,0,-.045,-.36)],M.black);add([tube(.036,.043,.40,0,-.045,-.56).scale(1.25,.82,1).translate(0,-.008,0)],M.black);add([tube(.0445,.0445,.022,0,-.045,-.755).scale(1.25,.82,1).translate(0,-.008,0)],orange)};
 const o={parts:[g],g,busy:false,n:0,
  step(dt,me,go,items,claim,belt){o.busy=go&&val('blower')>0;o.n=0;if(!o.busy)return 0;t+=dt;const L=val('blower'),fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw),x0=me.x+fx*.55,z0=me.z+fz*.55;let n=0;
   for(const it of items){if(it.fix||it.counted||it.box||it.held||it.belt)continue;const p=it.b.translation(),dx=p.x-x0,dz=p.z-z0,a=dx*fx+dz*fz;if(a<-.25||a>L||p.y>me.y+1.3||p.y<me.y-.6)continue;const b=dx*-fz+dz*fx;if(Math.abs(b)>cone(a))continue;
    n++;claim?.(it);const u=it.b.linvel(),R=it.t.R,k=(1-.62*a/L)*clamp(1.25-R*.9,.55,1.15),cr=Math.hypot(p.x-PX,p.z),ix=(PX-p.x)/(cr||1),iz=-p.z/(cr||1);
    // up and over the rim of the sluice
    if(cr<PR+.75+R&&cr>PR-.05&&ix*fx+iz*fz>.3){if(p.y<RIM+R+.25){const s=2.5+.5*R;if(u.y<1.4)it.b.setLinvel({x:ix*s,y:3.0+R*1.3,z:iz*s},true)}continue}
    const w=p.x<3.2&&belt?.flow(p.x,p.z,R+.12);if(w&&Math.abs(w.o)>w.w-.02){const s=-Math.sign(w.o);if((fx*w.nx+fz*w.nz)*s>.3){const q=s*clamp((Math.abs(w.o)-w.w*.35)/.46,.8,2.6);if(u.y<1)it.b.setLinvel({x:w.nx*q+w.ux*.3,y:2.7+R*1.3,z:w.nz*q+w.uz*.3},true);continue}}
    const v=(4.6+.35*L)*k,al=u.x*fx+u.z*fz,la=(u.x*-fz+u.z*fx)*.9-b*.5*dt*8;if(al<v){const s=Math.min(v,al+dt*26*k);it.b.setLinvel({x:fx*s-fz*la,y:u.y<.4&&Math.random()<dt*7?rnd(.4,1.5)*k:u.y,z:fz*s+fx*la},true)}}
   o.n=n;return n},
  draw(dt,cam,me,on){show+=((on?1:0)-show)*(1-Math.exp(-dt*12));g.visible=show>.03;if(!g.visible)return;if(!built)make();const j=o.busy?.0035:0,pt=clamp((me.pitch||0)*.75-.16,-.75,.35);
   E.set(pt,me.yaw,0,'YXZ');g.quaternion.setFromEuler(E);A.set(.27+rnd(-j,j),-.40-(1-show)*.5+rnd(-j,j),-.36+(o.busy?.02:0)).applyQuaternion(g.quaternion);g.position.copy(cam.position).add(A)}};
 return o}
