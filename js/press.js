/* The junk press: it stands behind the beginning of the conveyor belt, at the far end of the hall. What falls into its hopper is pressed into
   cubes, and the cubes ride to the sluice. A wider throat also eats whole crates. Later a crane under the roof brings crates by itself, always
   from the far end, so that the hall empties towards the gate. The computer in charge decides; the others only see it happen.
   A cube knows how many pieces are in it (it.u) and what they are worth (it.w): every piece is counted once and none is made up. */
import {throat} from './tree.js';import {THREE,HP,TAU,T,G,val,clamp,ss,rnd,lit,ren,meshGeo,geo,node,TYPES,CUBE,STROKE,ROWS,fmt} from './core.js';
import {R,world,ents,obst,M,cbox,cylG,muv,cv,tex,text,STEN,coneMat} from './world.js';
import * as K from './stock.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/** the hopper: middle, half width inside, how high its rim is; X1: where the housing ends and the cubes come out */
export const HX=-64.02,HALF=1.24,RIM_Y=1.16,X1=-61.10,HZ=1.06,HY=1.56;
const X0=-62,FLY=.75,CID=900,ROOF=8.42,UPV=new THREE.Vector3(0,1,0),A=new THREE.Vector3(),B=new THREE.Vector3(),Q=new THREE.Quaternion(),MX=new THREE.Matrix4(),ONE=new THREE.Vector3(1,1,1);

/* ---- the cubes ---- */
/** one kind of thing for every size; what is in it belongs to the single cube */
export const cubes=CUBE.map(([e,room],l)=>({id:CID+l,cube:l,edge:e,room,units:1,worth:1,name:'Cube',key:'cube'+l,cls:3,snd:'thud',dens:260,half:[e/2,e/2,e/2],R:e/2})).slice(1);
/** the smallest cube that holds u pieces */
const cubeFor=u=>{const v=node('press').v;let l=1;while(l<v.length-1&&v[l]<u)l++;return cubes[l-1]};
export const unitsOfItem=i=>i.u??i.t.units;
const NC=460,TILE=512;
/** four sides of a cube, made of the game's own junk pressed flat: photographed once at the start */
function faces(){const S=TILE*2,mk=(cs)=>{const t=new THREE.WebGLRenderTarget(S,S,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,anisotropy:8});t.texture.colorSpace=cs;return t};
 const out={col:mk(THREE.NoColorSpace),nor:mk(THREE.NoColorSpace),arm:mk(THREE.NoColorSpace)},sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(0,2,2,0,-3,3),sr=(()=>{let s=4711;return(a,b)=>{s=s*16807%2147483647;return a+s/2147483647*(b-a)}})(),L=[],pool=geo.items.filter(i=>!i.lo.own);
 for(let k=0;k<4;k++){const cx=k%2+.5,cy=(k>>1)+.5,n=6,cells=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)cells.push([i,j]);
  for(let r=0;r<2;r++)for(const[i,j]of cells){const it=pool[sr(0,pool.length)|0],g=meshGeo(it.lo),s=(r?.105:.15)/Math.max(...it.size)*sr(.8,1.25),m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(sr(0,TAU),sr(0,TAU),sr(0,TAU)));
   g.applyMatrix4(m).scale(s,s,s*.32).rotateZ(sr(0,TAU));g.computeVertexNormals();const p=g.attributes.position,x=cx-.5+(i+.5+sr(-.35,.35))/n,y=cy-.5+(j+.5+sr(-.35,.35))/n,z=(r?.05:0)+sr(-.06,.06);
   // nothing sticks out over the edge: it has been pressed back in
   for(let q=0;q<p.count;q++)p.setXYZ(q,clamp(p.getX(q)+x,cx-.4985,cx+.4985),clamp(p.getY(q)+y,cy-.4985,cy+.4985),p.getZ(q)+z);L.push(g)}}
 const cur=new THREE.Mesh(mergeGeometries(L)),back=new THREE.Mesh(new THREE.PlaneGeometry(4,4).translate(0,0,-.5));sc.add(cur,back);
 const strap=[];for(const k of[0,1])for(const y of[.27,.73])strap.push(new THREE.PlaneGeometry(1,.055).translate(k+.5,y,.6));const st=new THREE.Mesh(mergeGeometries(strap));sc.add(st);
 const ds=THREE.DoubleSide,was=ren.getRenderTarget(),auto=ren.autoClear;ren.autoClear=true;const col=T.items_col.colorSpace;
 const go=(t,a,b,c)=>{cur.material=a;back.material=b;st.material=c;ren.setRenderTarget(t);ren.render(sc,cam)},flat=(r,g,b)=>new THREE.MeshBasicMaterial({color:new THREE.Color(r,g,b)});
 go(out.col,new THREE.MeshBasicMaterial({map:T.items_col,side:ds}),flat(.02,.018,.015),flat(.16,.17,.18));go(out.nor,new THREE.MeshNormalMaterial({side:ds}),flat(.5,.5,1),flat(.5,.5,1));go(out.arm,new THREE.MeshBasicMaterial({map:T.items_arm,side:ds}),flat(.3,1,0),flat(1,.42,.85));
 ren.setRenderTarget(was);ren.autoClear=auto;for(const g of L)g.dispose();return out}
/** a cube with soft, dented edges; the straps go once around it */
function cubeGeo(){const g=new THREE.BoxGeometry(1,1,1,6,6,6),p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal,h=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=Math.round;const edge=[x,y,z].filter(v=>Math.abs(v)>.499).length,d=edge>2?.945:edge>1?.965:1-.028*h(k(x*6),k(y*6),k(z*6));p.setXYZ(i,x*d,y*d,z*d)}
 g.computeVertexNormals();
 // order of the sides: +x -x +y -y +z -z. Front, back, top and bottom have the straps, running the same way round
 const tile=[2,3,0,1,1,0];for(let f=0;f<6;f++)for(let i=0;i<49;i++){const q=f*49+i,k=tile[f];let a=u.getX(q),b=u.getY(q);if(f>1){const t=a;a=b;b=t}u.setXY(q,(k%2+.006+a*.988)/2,((k>>1)+.006+b*.988)/2)}
 return g}
export function makeCubes(scene){const g=cubeGeo(),mat=lit(new THREE.MeshStandardMaterial({roughness:1,metalness:1}),{alb:[.24,.2,.16]}),im=new THREE.InstancedMesh(g,mat,NC),c=new THREE.Color();im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.count=0;scene.add(im);let n=0,ready=false,sx;
 for(let i=0;i<NC;i++){const k=.86+.28*((i*.618)%1);im.setColorAt(i,c.setRGB(k,k*.985,k*.96))}
 const get=()=>{if(ready||window.kvota?.blind)return;ready=true;const f=faces();mat.map=f.col.texture;mat.normalMap=f.nor.texture;mat.roughnessMap=mat.metalnessMap=f.arm.texture;mat.needsUpdate=true};
 return{im,get,put(t,m){if(n>=NC)return;get();  (sx??=new THREE.Vector3()).setScalar(t.edge);im.setMatrixAt(n++,MX.copy(m).scale(sx))},
  flush(){if(n||im.count){im.count=n;im.instanceMatrix.needsUpdate=true}n=0}}}

/* ---- the machine ---- */
function machine(scene,C,row){
 const Z=ROWS[row],g=new THREE.Group(),teeth=[],strips=[];g.visible=false;scene.add(g);let built=false,cols=[],walls=[],ram,lampA,lampB,face,map,shown='',body=null,phase=9,out=null,quiet=9,sink=[],shake=0;
 const inside=(x,z,m=0)=>Math.abs(x-HX)<HALF-m&&Math.abs(z-Z)<HALF-m;g.position.z=Z;
 let look=0;
 const o={lv:0,row,z:Z,g,load:0,worth:0,inside,/** does somebody or something big stand here? */near:(x,z,m=0)=>o.lv>0&&x<X1+m&&x>HX-HALF-m&&Math.abs(z-Z)<HALF+m,
  get busy(){return phase<STROKE},
  set(lv){if(lv&&!built){built=true;make()}const was=o.lv;o.lv=lv;g.visible=lv>0;if(lv&&!was)solids();else if(!lv&&was){unsolid();o.load=o.worth=0;out=null;phase=9}return lv>0&&!was},
  /** something falls in: how many pieces, and what they are worth */
  eat(u,w){o.load+=u;o.worth+=w;quiet=0},
  /** what is on its way but in no crate and in no cube yet */
  held:()=>o.load+(out?out.u:0),
  drop:()=>{o.load=o.worth=0;out=null},
  /** a stroke begins, seen by everybody */
  stroke(u,load){phase=0;if(load!=null&&!C.lead())o.load=load;C.sound('stroke',HX+1.4,Z)},
  /** 60 times a second. Only the host presses */
  step(dt){if(!o.lv)return;phase+=dt;quiet+=dt;
   if(C.lead()){
    // whatever falls in is on its way for a quarter of a second: every fourth step is enough
    if((++look&3)===(row&3))for(const it of C.items){if(it.counted||it.belt||it.held||it.box||it.t.cube)continue;const p=it.b.translation();if(p.y<RIM_Y-.12&&p.y>-.2&&inside(p.x,p.z,-.02)){o.eat(unitsOfItem(it),unitsOfItem(it)*C.rare(it.t));C.swallow(it,p)}}
    if(out&&phase>STROKE*.62&&C.clear(out.t.edge,row)){const c=out;out=null;C.born(c.t,{x:X0+.02+c.t.edge/2,y:.05+c.t.edge/2+.004,z:Z},c.u,c.w)}
    if(!out&&phase>=STROKE&&o.load>0&&(o.load>=val('press')||quiet>3.5)&&C.clear(.8,row)){const u=Math.min(o.load,val('press')),w=o.worth*(u/o.load);o.load-=u;o.worth=o.load?o.worth-w:0;out={u,w,t:cubeFor(u)};o.stroke(u);C.tell(u,o.load,row)}
   }
   // whole crates: what is not too big for the throat goes in, wood and all. What is too big comes out again
   for(const b of[...C.boxes]){if(b.cont||!b.b||b.fix||b.ride||b===C.hand()||b.held||b.auto||!C.auth(b))continue;const p=b.b.translation(),low=p.y-b.T.s[1]/2;
    // caught on the rim: it tips in by itself
    if(!b.opened&&b.ti<throat(G.S.lv)&&low>RIM_Y-.35&&low<RIM_Y+.35&&inside(p.x,p.z,-b.T.s[0]/2-.15)&&!inside(p.x,p.z,.25)){const v=b.b.linvel();if(v.x*v.x+v.y*v.y+v.z*v.z<.5){const x=HX-p.x,z=Z-p.z,l=Math.hypot(x,z)||1;b.b.setLinvel({x:x/l*2,y:2.4,z:z/l*2},true)}continue}
    if(!inside(p.x,p.z,.25)||p.y-b.T.s[1]/2>RIM_Y+(b.ti>2?.12:-.10))continue;
    if(b.opened){if(!b.n)continue}
    if(b.ti<throat(G.S.lv)&&!b.opened)C.eatBox(b);else if(!b.opened)C.spit(b,row)}},
  /** a crate goes down between the rolls */
  gulp(m,x,y,z,h,delay=0){scene.add(m);m.position.set(x,y,z);const far=Math.abs(x-HX)>HALF||Math.abs(z-Z)>HALF;sink.push({m,x:clamp(x,HX-.5,HX+.5),y:far?RIM_Y+.9+h/2:y,z:clamp(z,Z-.5,Z+.5),h,t:-delay-(far?FLY:0),far:far?[x,y,z]:null})},
  draw(dt,t){if(!o.lv)return;const work=phase<STROKE||sink.length>0||o.load>0,sp=sink.length?2.6:phase<STROKE?1.2:0;shake=Math.max(0,shake-dt*3);teeth.forEach((r,i)=>r.rotation.x+=(i?1:-1)*sp*dt);
   // the ram: down hard, up slowly
   const p=clamp(phase/STROKE,0,1),d=phase>=STROKE?0:p<.22?ss(0,.22,p):p<.42?1:1-ss(.42,.95,p);ram.position.y=-d*.52;g.position.y=(phase<STROKE&&p>.2&&p<.42||sink.length?Math.sin(t*70)*.0022:0);
   lampA.emissiveIntensity=work?2.4+Math.sin(t*12)*.8:.06;lampB.emissiveIntensity=work?.05:2.2;
   for(const s of strips)s.rotation.z+=((phase<STROKE&&p>.6?.55:0)-s.rotation.z)*Math.min(1,dt*(3+s.userData.k));
   for(let i=sink.length;i--;){const s=sink[i];s.t+=dt;if(s.t<0){if(s.far){const k=clamp(1+s.t/FLY,0,1),[a,b,c]=s.far;s.m.position.set(a+(s.x-a)*k,b+(s.y-b)*k+Math.sin(k*Math.PI)*1.3,c+(s.z-c)*k);s.m.rotation.x=Math.sin(k*Math.PI)*.35}continue}const k=s.t;const y=Math.max(s.y-3.2*k*k,s.y-6);const top=y+s.h/2,sl=top<RIM_Y+.5?1:0;if(!s.hit&&y-s.h/2<.5){s.hit=true;s.y1=y;s.t1=k;C.sound('crunch',HX,Z)}
    const yy=s.hit?s.y1-(k-s.t1)*(s.h+.9)/.8:y;s.m.position.set(s.x+(s.hit?Math.sin(t*47)*.014:0),yy,s.z+(s.hit?Math.sin(t*53)*.014:0));if(s.hit&&Math.random()<dt*30)C.dust(s.x+rnd(-.6,.6),RIM_Y+.05,s.z+rnd(-.6,.6));if(s.hit&&k-s.t1>.8){scene.remove(s.m);s.m.dispose?.();sink.splice(i,1)}}
   {const s=`${Math.min(o.load,99999)}/${val('press')}`;if(s!==shown){shown=s;paint()}}}};
 const paint=()=>{const q=map.image.getContext('2d'),w=map.image.width,h=map.image.height;q.fillStyle='#120603';q.fillRect(0,0,w,h);text(q,fmt(o.load),w/2,h*.40,h*.62,'#ff6a2a',{wt:700,mw:w-30});text(q,`${fmt(val('press'))} IN A CUBE`,w/2,h*.83,h*.20,'#c9511f',{wt:600,mw:w-24});map.needsUpdate=true};
 const obs=[];
 const solids=()=>{body=world.createRigidBody(R.RigidBodyDesc.fixed());const add=(x0,x1,y0,y1,z0,z1,show=true)=>{const c=world.createCollider(R.ColliderDesc.cuboid((x1-x0)/2,(y1-y0)/2,(z1-z0)/2).setTranslation((x0+x1)/2,(y0+y1)/2,(z0+z1)/2+Z).setFriction(.4),body);ents.set(c.handle,o.ent);cols.push(c.handle);if(show){const b=[x0,x1,y0,y1,z0+Z,z1+Z];obst.push(b);obs.push(b)}};
  const h=HALF,w=.16,a=HX;add(a-h-w,a-h,0,RIM_Y,-h-w,h+w);add(a+h,a+h+w,0,RIM_Y,-h-w,h+w);add(a-h,a+h,0,RIM_Y,-h-w,-h);add(a-h,a+h,0,RIM_Y,h,h+w);add(a-h,a+h,-.1,.38,-h,h);
  // the housing: open where the belt runs through it
  add(a+h+w,X1,0,HY,-HZ,-HZ+.09);add(a+h+w,X1,0,HY,HZ-.09,HZ);add(a+h+w,X1,1.02,HY,-HZ,HZ);obst.push(obs[obs.push([a+h+w,X1,0,HY,Z-HZ,Z+HZ])-1])};
 const unsolid=()=>{for(const h of cols)ents.delete(h);cols=[];if(body)world.removeRigidBody(body);body=null;for(const b of obs.splice(0)){const i=obst.indexOf(b);if(i>=0)obst.splice(i,1)}};
 o.ent={kind:'press',m:o};
 function make(){const bx=(x,y,z,a,b,c,r=.012)=>muv(cbox(a,b,c,r)).translate(x,y,z),by=new Map(),add=(q0,m)=>{const q=q0.index?q0.toNonIndexed():q0;for(const k in q.attributes)if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);if(!by.has(m))by.set(m,[]);by.get(m).push(q)},flush=p=>{for(const[m,q]of by){const e=new THREE.Mesh(mergeGeometries(q),m);e.castShadow=e.receiveShadow=true;p.add(e)}by.clear()};
  const a=HX,h=HALF,w=.16,H=RIM_Y,green=M.teal;
  // the hopper: four plates with ribs, a worn yellow rim, a dark throat
  for(const s of[-1,1]){add(bx(a+s*(h+.045),H/2+.02,0,.05,H-.04,h*2+.14),green);add(bx(a,H/2+.02,s*(h+.045),h*2+.04,H-.04,.05),green);
   for(let i=-2;i<=2;i++){add(bx(a+s*(h+.105),H/2-.02,i*.56,.075,H-.14,.06),green);add(bx(a+i*.56,H/2-.02,s*(h+.105),.06,H-.14,.075),green)}
   add(bx(a+s*(h+.07),H,0,.18,.08,h*2+.32,.018),M.hazS);add(bx(a,H,s*(h+.07),h*2-.04,.08,.18,.018),M.hazS);add(bx(a+s*(h+.07),.05,0,.20,.10,h*2+.34),M.gun);add(bx(a,.05,s*(h+.07),h*2,.10,.20),M.gun)}
  for(const i of[-1,1])for(const j of[-1,1])add(bx(a+i*(h+.07),H/2,j*(h+.07),.17,H-.06,.17),M.gun);
  add(bx(a,.30,0,h*2,.12,h*2,.002),M.black);for(const s of[-1,1]){const p=muv(cbox(.02,.52,h*2,.004));p.rotateZ(s*.62).translate(a+s*(h-.17),.62,0);add(p,M.dirtySteel)}
  // the housing over the beginning of the belt, with rubber strips where the cubes come out
  const hx=(a+h+w+X1)/2,hl=X1-a-h-w;for(const s of[-1,1])add(bx(hx,HY/2,s*(HZ-.045),hl,HY,.09),green);add(bx(hx,HY-.27,0,hl,.54,HZ*2-.1),green);add(bx(hx,HY+.02,0,hl+.06,.05,HZ*2+.06),M.gun);add(bx(X1-.02,1.06,0,.06,.10,HZ*2-.1),M.hazS);for(const s of[-1,1])add(bx(X1-.02,.53,s*(HZ-.05),.06,1.06,.12),M.hazS);
  // the frame of the ram: four posts, a head, and the cylinder on top
  const T0=3.02;for(const i of[-1,1])for(const j of[-1,1]){add(cylG(.052,.052,T0-HY,20).translate(hx+i*hl*.36,(T0+HY)/2,j*HZ*.74),M.chrome);add(cylG(.085,.085,.07,6).translate(hx+i*hl*.36,HY+.075,j*HZ*.74),M.gun);add(cylG(.085,.085,.09,6).translate(hx+i*hl*.36,T0+.17,j*HZ*.74),M.gun)}
  add(bx(hx,T0+.02,0,hl+.02,.22,HZ*2,.02),M.orange);add(cylG(.235,.235,.86,30).translate(hx,T0+.55,0),M.orange);add(cylG(.265,.265,.07,30).translate(hx,T0+.99,0),M.gun);add(cylG(.265,.265,.07,30).translate(hx,T0+.16,0),M.gun);for(let i=0;i<8;i++)add(cylG(.018,.018,.03,6).translate(hx+Math.cos(i*TAU/8)*.215,T0+1.035,Math.sin(i*TAU/8)*.215),M.bolt);
  // hoses from the pump at the side
  add(bx(hx,.36,HZ+.24,.66,.62,.36,.03),M.orange);add(cylG(.13,.13,.42,24).rotateZ(HP).translate(hx-.02,.80,HZ+.24),M.gun);for(let i=0;i<5;i++)add(cylG(.138,.138,.012,24).rotateZ(HP).translate(hx-.16+i*.07,.80,HZ+.24),M.gun);
  for(const[d,m]of[[0,M.rubber],[.09,M.rubber]]){const c=new THREE.CatmullRomCurve3([[hx+.22-d,.68,HZ+.30],[hx+.24-d,1.3,HZ+.40],[hx+.20-d,2.5,HZ+.34],[hx+.14-d,T0+.62+d*2,HZ*.62],[hx+.05-d,T0+.76-d*3,.20]].map(v=>new THREE.Vector3(...v)));add(muv(new THREE.TubeGeometry(c,40,.026,10)),m)}
  flush(g);
  // the ram itself
  ram=new THREE.Group();add(cylG(.115,.115,1.15,28).translate(hx,T0-.45,0),M.chrome);add(bx(hx,T0-.97,0,hl*.62,.12,HZ*1.1,.02),M.gun);add(bx(hx,T0-1.19,0,hl*.44,.36,HZ*.86,.015),M.dirtySteel);flush(ram);g.add(ram);
  // two rolls with teeth
  for(const s of[-1,1]){const r=new THREE.Group();r.position.set(a+s*.36,.50,0);r.rotation.y=HP;add(cylG(.20,.20,h*2-.02,20).rotateZ(HP),M.gun);for(let i=0;i<13;i++)for(let k=0;k<5;k++){const f=muv(cbox(.075,.17,.11,.01)).translate(0,.235,0).rotateX(k*TAU/5+i*.42);f.translate((i-6)*.185+(s>0?.05:-.04),0,0);add(f,M.dirtySteel)}const e=new THREE.Group();flush(e);r.add(e);g.add(r);teeth.push(e)}
  for(let i=0;i<9;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(.012,.98,.158).translate(0,-.49,0),M.rubber);s.position.set(X1-.055,1.03,(i-4)*.156);s.castShadow=s.receiveShadow=true;s.userData.k=i%3;g.add(s);strips.push(s)}
  lampA=new THREE.MeshStandardMaterial({color:0x2a1608,emissive:0xff8a1e,emissiveIntensity:.1,roughness:.3});lampB=new THREE.MeshStandardMaterial({color:0x0c2010,emissive:0x35ff66,emissiveIntensity:.1,roughness:.3});
  for(const[z,m]of[[-.36,lampA],[.36,lampB]]){const l=new THREE.Mesh(new THREE.SphereGeometry(.055,18,12).scale(1,.9,1).translate(X1-.12,HY+.09,z),m),r=new THREE.Mesh(cylG(.07,.075,.04,20).translate(X1-.12,HY+.055,z),M.gun);g.add(l,r)}
  // plates: how much is inside, and what it is not for
  map=tex(cv(512,224,()=>{}));face=new THREE.Mesh(new THREE.PlaneGeometry(.60,.2625).rotateY(HP).translate(X1+.012,1.30,0),new THREE.MeshStandardMaterial({color:0x080303,roughness:.3,emissive:0xffffff,emissiveMap:map,emissiveIntensity:1.7}));g.add(face,new THREE.Mesh(muv(cbox(.02,.32,.66,.006)).translate(X1,1.30,0),M.black));paint();
  const sg=tex(cv(1024,256,q=>{q.fillStyle='#d8a11c';q.fillRect(0,0,1024,256);q.strokeStyle='#15130e';q.lineWidth=12;q.strokeRect(14,14,996,228);text(q,'JUNK ONLY',512,98,118,'#15130e',{font:STEN,wt:400,mw:940});text(q,'IT CAN NOT TELL THE DIFFERENCE',512,196,56,'#15130e',{wt:700,mw:940})}),true);
  for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.375),plate(sg));p.rotation.y=s>0?0:Math.PI;p.position.set(a,.70,s*(h+.147));p.receiveShadow=true;g.add(p,new THREE.Mesh(bx(a,.70,s*(h+.138),1.54,.415,.014,.004),M.gun))}}
 const plate=map=>lit(new THREE.MeshStandardMaterial({map,roughness:.6,metalness:.1}),{alb:[.4,.3,.1]});
 return o}
/** all of it: up to three presses, one behind each belt, and up to three cranes that bring crates to whichever press has the least to do */
export function makePress(scene,C){
 const list=ROWS.map((_,i)=>machine(scene,C,i)),on=()=>list.filter(m=>m.lv),least=()=>on().reduce((a,b)=>b.load+b.due<a.load+a.due?b:a,list[0]);for(const m of list)m.due=0;
 const o={lv:0,list,cubes,get n(){return on().length},get load(){return list.reduce((n,m)=>n+m.load,0)},least,
  inside:(x,z,m=0)=>on().some(p=>p.inside(x,z,m)),near:(x,z,m=0)=>on().some(p=>p.near(x,z,m)),
  /** the one that is nearest to here */
  at:z=>on().reduce((a,b)=>Math.abs(b.z-z)<Math.abs(a.z-z)?b:a,list[0]),
  /** make it fit the upgrades; which ones have just been put up */
  set(L){const lv=L.press||0,n=lv?1+Math.min(L.presses||0,L.sides||0):0,news=list.filter((m,i)=>m.set(i<n?lv:0));o.lv=lv;return news},
  eat(u,w,m=least()){m.eat(u,w)},held:()=>list.reduce((n,m)=>n+m.held(),0),
  drop(){for(const m of list)m.drop();for(const c of cranes)c.stop()},
  step(dt){if(!o.lv){for(const c of cranes)if(c.trip)c.stop();return}for(const m of list){m.due=0;m.step(dt)}for(const c of cranes)if(c.trip&&!c.trip.done)list[c.trip.to].due+=c.trip.u||300;cranes.forEach(c=>c.step(dt))},
  /** before the physics step */
  pre(dt){if(o.lv)cranes.forEach(c=>c.pre(dt))},
  draw(dt,t){for(const m of list)m.draw(dt,t);for(const c of cranes)c.draw(dt,t)}};
 const cranes=o.cranes=[0,1,2].map(i=>makeCrane(scene,C,o,i));
 return o}

const NAME=['CRANE A','NOT CRANE A','TRAINEE'],PAINT=[M.orange,M.blue,M.yellow];
/* ---- the cranes: a claw under a small platform that hangs on four long ropes, and is pulled about under the roof.
   The claw is a pendulum: it swings when the platform starts or stops, the more the longer its rope is. What it carries are the crates themselves, just as they
   stood on the pile (b.hung), so they push away what is in their way, and over the press they are let go and fall. Its four arms reach exactly around them. ---- */
const TOP=7.92,HEAD=.36,GAP=.30,V0=new THREE.Vector3(),V1=new THREE.Vector3(),Q0=new THREE.Quaternion(),Q1=new THREE.Quaternion(),E0=new THREE.Euler();
/** the box around some crates, seen from a claw at (x, z) that has turned by yaw: how far they reach to its four sides (+z, +x, -z, -x), those at the bottom, their middle, top and height */
export const around4=(L,x,z,yaw)=>{const lo=Math.min(...L.map(c=>c.y0)),up=Math.max(...L.map(c=>c.y1)),e=[-9,-9,-9,-9],f=[-9,-9,-9,-9],s=Math.sin(yaw),k=Math.cos(yaw);
 for(const c of L){const dx=c.x-x,dz=c.z-z,a=dx*k-dz*s,b=dx*s+dz*k,t=turnOf(c)-yaw,S=Math.abs(Math.sin(t)),C=Math.abs(Math.cos(t)),w=(c.T.s[0]*C+c.T.s[2]*S)/2,d=(c.T.s[0]*S+c.T.s[2]*C)/2;[b+d,a+w,d-b,w-a].forEach((v,i)=>{e[i]=Math.max(e[i],v);if(c.y0<lo+.1)f[i]=Math.max(f[i],v)})}
 const mx=(e[1]-e[3])/2,mz=(e[0]-e[2])/2;return{e,f,lo,up,H:up-lo,x:x+mx*k+mz*s,z:z-mx*s+mz*k,w:e[1]+e[3],d:e[0]+e[2]}};
/** how far a crate is turned; one that has fallen down may lean a little */
export const turnOf=c=>c.tip?2*Math.atan2(c.tip.y,c.tip.w):c.ry,leans=c=>!!c.tip&&c.tip.x**2+c.tip.z**2>.004;
/** how high a load may be when it has to pass over something this high */
export const roomOver=y=>TOP-HEAD-.10-y;
/** the turn that fits a crate, never more than an eighth */
export const square=r=>r-Math.round(r/HP)*HP;
function makeCrane(scene,C,P,no){
 const g=new THREE.Group(),claw=new THREE.Group(),plat=new THREE.Group(),ropes=[],hoist=[],arms=[];let cone;g.visible=false;scene.add(g);let built=false,man=null,by=0,trip=null,wait=2+no*1.7,grip=0,beacon,home=ROWS[no],load=[];
 const e0=no*.5,ANCH=[[-65.7,9.35,-21.4+e0],[-65.7,9.35,21.4-e0],[-1.2,9.35,-21.4+e0],[-1.2,9.35,21.4-e0]];
 // the platform, the claw (where it is, how it hangs) and how fast it swings
 const top={x:HX,z:home,vx:0,vz:0},pos=new THREE.Vector3(HX,6.9,home),rot=new THREE.Quaternion(),sw={x:0,z:0,vx:0,vz:0};let yaw=0,ext=[.46,.46,.46,.46],foot=[.46,.46,.46,.46],deep=.75;
 /** a trip: across at the end of the hall, along the piles, and back to a press. Returns the times at which things happen */
 const plan=(x,z,y,a,b)=>{const v=val('motor'),k=Math.sqrt(4/v),go=.7+(Math.abs(x-HX)+Math.abs(z-a)*.8)/v,dn=(.9+Math.max(0,6.6-y)*.28)*k,at=go+dn,up=at+dn+.35,back=up+.7+(Math.abs(x-HX)+Math.abs(z-b)*.8)/v;return{go,at,up,back,end:back+2.35}};
 /** the claw opens: whatever is in it falls */
 const drop=()=>{const L=load;load=[];for(const{b}of L){if(K.ids.get(b.nid)!==b||!b.hung)continue;b.ride=b.hung=false;b.b.setBodyType(R.RigidBodyType.Dynamic,true);b.b.setLinvel({x:sw.vx*.6,y:-.2,z:sw.vz*.6},true);b.idle=0;C.fell(b)}return L.length};
 const c={lv:0,no,g,get trip(){return trip},get load(){return load.map(l=>l.b)},get at(){return pos},/** the lamp under its platform: it lights whatever it is after */
  get lamp(){return g.visible?[top.x,ROOF-.14,top.z,trip||man?96:34]:null},get swing(){return Math.hypot(sw.x,sw.z)},get arms(){return{ext,foot,deep,yaw,grip}},
  /** somebody has the remote control: from now on it goes where they want */
  get by(){return by},get man(){return man},get vel(){return[top.vx+sw.vx,top.vz+sw.vz]},
  take(id){if(!built){built=true;make()}by=id;if(man)return;const y=pos.y;man={x:top.x,z:top.z,y,ix:0,iz:0,iy:0,n:0,shut:0,seen:0,idle:0};trip=null;C.sound('hoist',top.x,top.z)},
  steer(ix,iz,iy){if(man){man.ix=clamp(ix,-1,1);man.iz=clamp(iz,-1,1);man.iy=clamp(iy,-1,1);man.idle=0}},
  /** where the others see it */
  put(x,z,y){if(man)man.to=[x,z,y]},
  /** the lowest crate it carries, and how much room it takes */
  low(){let y=pos.y-HEAD,r=.36;for(const{b}of load){const q=b.b.translation();y=Math.min(y,q.y-b.T.s[1]/2);r=Math.max(r,Math.hypot(q.x-pos.x,q.z-pos.z)*.7+Math.min(b.T.s[0],b.T.s[2])/2)}return[y,r]},
  under(x,z,r){let h=0;K.around(x-r,x+r,z-r,z+r,o=>{if(!o.hung&&o.y1>h)h=o.y1});for(const o of obst)if(o[1]>x-r&&o[0]<x+r&&o[5]>z-r&&o[4]<z+r)h=Math.max(h,o[3]>7?99:o[3]);return h},
  /** close the claw, or open it */
  act(){if(!man||!C.lead())return;if(load.length){C.tellRelease(no);c.release();return}man.shut=.5;const[,r]=c.low(),L=C.pick(c.lv||1,{x:pos.x,z:pos.z,y:pos.y-HEAD,man:1});if(L.length){C.tellGrab(no,L);c.grab(L)}},
  /** back to work by itself: what hangs in the claw goes to a press first */
  leave(to){if(!man)return;const m=man;by=0;man=null;trip={x:top.x,z:top.z,y:pos.y-HEAD,t:0,to,a:top.z,b:ROWS[to],P:plan(top.x,top.z,pos.y-HEAD,top.z,ROWS[to]),u:0,H:m.H||0,asked:true,got:load.length,yaw,B:{none:1}};trip.t=trip.P.at+.3},
  stop(){drop();man=null;by=0;trip=null;wait=2+no*1.7;g.visible=false;home=ROWS[no];Object.assign(top,{x:HX,z:home,vx:0,vz:0});Object.assign(sw,{x:0,z:0,vx:0,vz:0})},
  /** off it goes, and to which press it will bring what it finds; id: the crate it is after */
  start(x,z,y,to,id){if(!built){built=true;make()}trip={x,z,y,t:0,to,a:home,b:ROWS[to],P:plan(x,z,y,home,ROWS[to]),u:0,H:0,id};C.sound('hoist',x,z)},
  /** it has them. L: names of what it takes */
  grab(L){const T=trip||man;if(!T)return;const S=[];for(const id of L){const b=K.ids.get(id);if(b&&!b.cont&&!b.hung&&!b.opened)S.push(b)}T.got=S.length;if(!S.length)return;
   const B=around4(S,pos.x,pos.z,yaw);shape(B,1);T.H=B.H;Q0.copy(rot).invert();
   for(const b of S){C.lift(b);K.loosen(b,null,true);b.own=0;b.ride=b.hung=true;b.falling=false;b.inside=null;b.b.setBodyType(R.RigidBodyType.KinematicPositionBased,true);const p=b.b.translation(),q=b.b.rotation();load.push({b,p:new THREE.Vector3(p.x,p.y,p.z).sub(pos).applyQuaternion(Q0),q:Q0.clone().multiply(Q1.set(q.x,q.y,q.z,q.w))})}C.sound('grab',top.x,top.z)},
  /** it lets go over the hopper */
  release(){if(man){const L=load.map(l=>l.b);if(drop()){C.sound('open',top.x,top.z);for(const b of L){b.tossed=1;b.vyp=0}}man.H=0;return}if(!trip)return;if(drop())C.sound('open',HX,trip.b);trip.done=true;home=trip.b},
  /** before the physics step: the platform is pulled along, the claw swings after it and the crates hang in the claw */
  pre(dt){if(!trip&&!man&&!(no<val('crane')&&P.lv))return;let x=HX,z=home,y=pos.y+(6.9-pos.y)*Math.min(1,dt*2.5),calm=.55,turn=0,want=[.46,.46,.46,.46],wf=want,wd=.75,hold=false;
   if(man){const m=man,sp=val('motor')*1.5;m.shut-=dt;
    if(C.lead()){const[lo,r]=c.low(),gap=pos.y-lo,ok=(X,Z)=>X>-64.6&&X<-1.6&&Math.abs(Z)<20.4&&c.under(X,Z,r)<=m.y-gap+.03,e=1-Math.exp(-dt*3.5);m.vx=(m.vx||0)+(m.ix*sp-(m.vx||0))*e;m.vz=(m.vz||0)+(m.iz*sp-(m.vz||0))*e;
     // left alone above a crate it settles right over its middle
     if(m.B&&!load.length&&!m.ix&&!m.iz){const q=1-Math.exp(-dt*2.5);m.vx+=(clamp((m.B.x-m.x)*2,-.8,.8)-m.vx)*q;m.vz+=(clamp((m.B.z-m.z)*2,-.8,.8)-m.vz)*q}
     const X=m.x+m.vx*dt,Z=m.z+m.vz*dt;if(ok(X,m.z))m.x=X;else m.vx=0;if(ok(m.x,Z))m.z=Z;else m.vz=0;m.y=clamp(m.y+m.iy*2.6*dt,Math.min(m.y,Math.max(.8,c.under(pos.x,pos.z,r*.9)+gap+.015)),TOP)}
    else if(m.to){const k=1-Math.exp(-dt*10);m.x+=(m.to[0]-m.x)*k;m.z+=(m.to[1]-m.z)*k;m.y+=(m.to[2]-m.y)*k}
    x=m.x;z=m.z;y=m.y;hold=load.length>0||m.shut>0;calm=load.length?.7:1.6;
    // empty, it takes the measure of whatever stands below it
    if(load.length)want=null;else{if((m.seen-=dt)<=0){m.seen=.2;const L=pos.y-HEAD-c.under(pos.x,pos.z,.3)<1.6?C.look(c.lv||1,{x:pos.x,z:pos.z,y:pos.y-HEAD,man:1}).map(id=>K.ids.get(id)).filter(Boolean):[];m.L=L;m.B=L.length?around4(L,pos.x,pos.z,m.yaw=square(turnOf(L[0]))):null}if(m.B){want=m.B.e;wf=m.B.f;wd=clamp(y-m.B.lo+.02,.5,HEAD+m.B.H+.02);turn=m.yaw}}if(load.length)turn=yaw}
   if(trip){const T=trip,W=T.P,e=ss,D=Math.abs(T.x-HX),leg=(k,z0)=>{const dz=Math.abs(T.z-z0)*.8,s=k*(D+dz||1),a=s<dz?0:(s-dz)/(D||1);x=HX+(T.x-HX)*a;z=z0+(T.z-z0)*(s<dz?s/(dz||1):1)};// out: across first, then along; back the other way round
    if(T.t<W.up)leg(T.t<W.go?e(0,W.go,T.t):1,T.a);else leg(1-e(W.up,W.back,T.t),T.b);const low=T.y+HEAD;
    if(T.t<W.go)y=pos.y+(TOP-.3-pos.y)*Math.min(1,dt*4);else if(T.t<W.at)y=TOP-.3+(low-TOP+.3)*e(W.go,W.at-.3,T.t);else if(T.t<W.up)y=low+(TOP-low)*e(W.at+.3,W.up,T.t);else if(T.t<W.back)y=TOP;else if(!T.done)y=TOP+(Math.min(TOP,RIM_Y+.32+HEAD+(T.H||.8))-TOP)*e(W.back,W.back+1.6,T.t);
    // its arms take the measure of the crates before it comes down on them
    if(T.t>=W.go-.4&&T.t<W.at&&!T.B){const L=C.look(c.lv||1,T).map(id=>K.ids.get(id)).filter(Boolean);T.B=L.length?around4(L,T.x,T.z,T.yaw=square(turnOf(L[0]))):{none:1}}
    if(T.t<W.back)turn=T.yaw||0;if(T.B&&!T.B.none&&!T.got&&T.t<W.up){want=T.B.e;wf=T.B.f;wd=y-T.B.lo+.02;wd=Math.min(wd,HEAD+T.B.H+.02)}if(T.got&&!T.done){want=null}
    hold=load.length>0||T.t>W.at-.28&&T.t<W.at+.1;calm=T.t>W.go&&T.t<W.at+.35?9:T.t>W.back?3.2:load.length?.32:.55}
   grip+=((hold?1:0)-grip)*(1-Math.exp(-dt*14));yaw+=(turn-yaw)*(1-Math.exp(-dt*2.2));
   if(want){const k=1-Math.exp(-dt*6);for(let i=0;i<4;i++){ext[i]+=(want[i]-ext[i])*k;foot[i]+=(wf[i]-foot[i])*k}deep+=(wd-deep)*k}
   // the ropes pull the platform along softly, so that it takes the corner in a curve
   {const k=1-Math.exp(-dt*2.8);(trip||man)&&(x=top.x+(x-top.x)*k,z=top.z+(z-top.z)*k)}
   // the pendulum
   const l=Math.max(.32,ROOF-.10-y),vx=(x-top.x)/dt,vz=(z-top.z)/dt,ax=clamp((vx-top.vx)/dt,-30,30),az=clamp((vz-top.vz)/dt,-30,30);Object.assign(top,{x,z,vx,vz});
   const m=l*.62,far=(sw.x*sw.x+sw.z*sw.z)/(m*m),pull=9.81/l*(1+far*far*5);sw.vx+=(-pull*sw.x-ax-sw.vx*calm)*dt;sw.vz+=(-pull*sw.z-az-sw.vz*calm)*dt;sw.x+=sw.vx*dt;sw.z+=sw.vz*dt;const r=Math.hypot(sw.x,sw.z);if(r>m){sw.x*=m/r;sw.z*=m/r;sw.vx*=.8;sw.vz*=.8}
   pos.set(x+sw.x,ROOF-.10-Math.sqrt(l*l-sw.x*sw.x-sw.z*sw.z),z+sw.z);rot.setFromEuler(E0.set(-Math.asin(clamp(sw.z/l,-1,1)),0,Math.asin(clamp(sw.x/l,-1,1)))).multiply(Q0.setFromAxisAngle(UPV,yaw));
   for(let i=load.length;i--;){const{b,p,q}=load[i];if(K.ids.get(b.nid)!==b||!b.b){load.splice(i,1);continue}b.b.setNextKinematicTranslation(V0.copy(p).applyQuaternion(rot).add(pos));b.b.setNextKinematicRotation(Q1.copy(rot).multiply(q))}},
  step(dt){const n=no<val('crane')?val('claw'):0;c.lv=n;if(man){if(!n){drop();man=null;by=0}return}if(trip){const T=trip;T.t+=dt;if(C.lead()){if(!T.asked&&T.t>=T.P.at){T.asked=true;const L=C.pick(n,T);T.u=L.reduce((s,id)=>s+C.unitsAt(id),0);C.tellGrab(no,L);c.grab(L)}
     const late=T.P.back+1.75;if(!T.done&&T.t>=late){if(!load.length||P.list[T.to].load<Math.max(val('press')*3,2500)){T.u=0;c.release();C.tellRelease(no)}else T.t=late}}
    else if(!T.done&&T.t>=T.P.back+1.75&&T.t<T.P.back+6)T.t=Math.min(T.t,T.P.back+1.76);
    if(T.done&&T.t>=T.P.end)trip=null;else if(T.t>90){drop();trip=null}return}
   if(!n||!C.lead()||(wait-=dt)>0)return;const lim=Math.max(val('press')*3,2500),own=P.list[no],m=own.lv&&own.load+own.due<lim*.5?own:P.least();if(m.load+m.due>lim){wait=1;return}
   const t=C.target(no,P.cranes,m.z);if(!t){wait=3;return}wait=.25;c.start(t.x,t.z,t.y,m.row,t.id);C.tellGo(no,t.x,t.z,t.y,m.row)},
  draw(dt,t){const on=no<val('crane')&&P.lv>0||!!trip||!!man;if(on&&!built){built=true;make()}g.visible=on;if(!on)return;const{x,z}=top;
   plat.position.set(x,ROOF,z);claw.position.copy(pos);claw.quaternion.copy(rot);cone.material.uniforms.o.value=trip||man?.10:.035;beacon.emissiveIntensity=trip||man?(t*1.6%1<.25?9:.2):.2;
   arms.forEach((a,i)=>{const r=ext[i],o=(1-grip)*.03;a.beam.scale.z=Math.max(.05,r+o-.10);a.sleeve.scale.z=Math.min(.34,Math.max(.12,r*.6));a.knee.position.z=r+o;a.leg.position.z=r+o;a.leg.scale.y=Math.max(.1,deep-.18);a.tube.position.z=r+o;a.tube.scale.y=Math.max(.1,(deep-.18)*.5);a.toe.position.set(0,-deep,r+o);a.lip.rotation.x=(1-grip)*HP;a.lip.scale.z=Math.max(.12,Math.min(.6,r-foot[i]+.13))});
   ropes.forEach((r,i)=>line(r,A.set(...ANCH[i]),B.set(x+(i>1?.42:-.42),ROOF+.12,z+(i%2?.36:-.36))));hoist.forEach((r,i)=>line(r,A.set(x+(i%2?.26:-.26),ROOF-.1,z+(i>1?.22:-.22)),B.set(i%2?.16:-.16,.12,i>1?.14:-.14).applyQuaternion(rot).add(pos)))}};
 const shape=(B,k)=>{for(let i=0;i<4;i++){ext[i]+=(B.e[i]-ext[i])*k;foot[i]+=(B.f[i]-foot[i])*k}deep+=(pos.y-B.lo+.02-deep)*k};
 const line=(m,a,b)=>{const d=b.clone().sub(a),l=d.length()||1e-3;m.position.copy(a);m.quaternion.setFromUnitVectors(UPV,d.divideScalar(l));m.scale.set(1,l,1)};
 function make(){const bx=(x,y,z,a,b,c,r=.012)=>muv(cbox(a,b,c,r)).translate(x,y,z),mesh=(L,m,p)=>{const e=new THREE.Mesh(mergeGeometries(L.map(q=>q.index?q.toNonIndexed():q)),m);e.castShadow=e.receiveShadow=true;p.add(e);return e},rope=(r,m)=>{const e=new THREE.Mesh(cylG(r,r,1,8).translate(0,.5,0),m);e.frustumCulled=false;g.add(e);return e};
  mesh([bx(0,0,0,1.02,.20,.86,.02)],PAINT[no],plat);mesh([cylG(.15,.15,.62,24).rotateX(HP).translate(0,.20,0),bx(.34,.19,0,.22,.24,.40,.02),bx(0,-.10,0,.7,.05,.6)],M.gun,plat);mesh([-1,1].map(s=>bx(0,0,s*.44,1.04,.10,.02,.004)),M.hazS,plat);for(const i of[-1,1])for(const j of[-1,1])mesh([cylG(.06,.06,.05,16).translate(i*.42,.11,j*.36)],M.chrome,plat);g.add(plat);
  {const nm=tex(cv(512,96,q=>{q.fillStyle='#14130f';q.fillRect(0,0,512,96);text(q,NAME[no],256,52,64,'#e8b02a',{font:STEN,wt:400,mw:480})}),true);for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.9,.169),new THREE.MeshStandardMaterial({map:nm,roughness:.6}));p.position.set(0,-.02,s*.462);if(s<0)p.rotation.y=Math.PI;plat.add(p)}}
  beacon=new THREE.MeshStandardMaterial({color:0x2a1608,emissive:0xff8a1e,emissiveIntensity:.1});const eye=new THREE.MeshStandardMaterial({color:0x202020,emissive:0xfff0d0,emissiveIntensity:5});mesh([new THREE.SphereGeometry(.07,16,10).translate(-.36,.16,0)],beacon,plat);mesh([-.28,.28].flatMap(z=>[cylG(.05,.05,.03,18).translate(.40,-.095,z),cylG(.05,.05,.03,18).translate(-.40,-.095,z)]),eye,plat);cone=new THREE.Mesh(new THREE.CylinderGeometry(.5,3.1,6,40,1,true).translate(0,-3.15,0),coneMat(0xffe2b8,.10));plat.add(cone);
  // the head, and the four arms: a sleeve with a beam that slides out of it, a leg that does the same, and a toe that folds in under the lowest crate
  mesh([cylG(.23,.27,.17,28),cylG(.10,.10,.14,20).translate(0,.13,0)],PAINT[no],claw);mesh([cylG(.28,.28,.05,28).translate(0,-.10,0),bx(0,-.16,0,.24,.10,.24,.02)],M.gun,claw);
  for(let i=0;i<4;i++){const a=new THREE.Group();a.rotation.y=i*HP;claw.add(a);const part=(L,m,at)=>{const e=mesh(L,m,a);if(at)e.position.set(...at);return e},grp=()=>{const q=new THREE.Group();a.add(q);return q};
   const knee=grp(),toe=grp(),lip=new THREE.Group();mesh([bx(0,-.16,.045,.20,.15,.09,.012)],PAINT[no],knee);mesh([cylG(.035,.035,.25,14).rotateZ(HP).translate(0,-.16,.05)],M.chrome,knee);
   mesh([bx(0,.02,.026,.20,.20,.048,.006)],M.gun,toe);mesh([cylG(.022,.022,.24,12).rotateZ(HP).translate(0,-.028,.03)],M.chrome,toe);mesh([bx(0,.10,.004,.18,.16,.010,.002)],M.rubber,toe);toe.add(lip);lip.position.set(0,-.028,.03);mesh([bx(0,0,-.5,.18,.028,1,.004)],M.dirtySteel,lip);
   arms.push({knee,toe,lip,sleeve:part([bx(0,-.16,.5,.15,.13,1,.01)],PAINT[no]),beam:part([bx(0,-.16,.5,.105,.085,1,.006)],M.dirtySteel,[0,0,.08]),leg:part([bx(0,-.5,.03,.13,1,.034,.004)],M.dirtySteel,[0,-.18,0]),tube:part([bx(0,-.5,.036,.17,1,.046,.004)],PAINT[no],[0,-.18,0])})}g.add(claw);
  for(let i=0;i<4;i++){ropes.push(rope(.014,M.gun));hoist.push(rope(.011,M.dirtySteel))}}
 return c}
