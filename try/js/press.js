/* The junk press: it stands behind the beginning of the conveyor belt, at the far end of the hall. What falls into its hopper is pressed into
   cubes, and the cubes ride to the sluice. A wider throat also eats whole crates. Later a crane under the roof brings crates by itself, always
   from the far end, so that the hall empties towards the gate. The computer in charge decides; the others only see it happen.
   How it looks: the junk pours into an open mould, the ram comes down, fits it exactly and squeezes, the floor of the mould slides apart and the
   cube drops onto the belt (beat). TWO AT ONCE adds a second mould behind the first, and the machine gets longer.
   A cube knows how many pieces are in it (it.u) and what they are worth (it.w): every piece is counted once and none is made up. */
import {throat,HOPPER} from './tree.js';import {THREE,HP,TAU,T,G,val,clamp,ss,rnd,lit,paint,ren,meshGeo,geo,node,TYPES,CUBE,ROWS,fmt,DITCH} from './core.js';
import {R,world,ents,obst,M,cbox,cylG,muv,cv,tex,text,STEN,coneMat} from './world.js';
import * as K from './stock.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/** the hopper: middle, half width inside, how high its rim is; X1: where the housing ends and the cubes come out */
export const HX=-64.02,HALF=1.24,RIM_Y=1.16,X1=-61.10,HZ=1.06;
/** as high as the rolls lie: what falls in lands on them and is drawn down between them, slowly. PIT: below this nothing can be seen any more */
/** seconds the press needs for one cube */
const stroke=()=>val('pace'),twin=()=>val('twin');
/** the mould: its floor, over the belt; the head of the frame; a cube of size e: how high its mould is, where the ram rests, how far apart two of them are */
const FLOOR=.42,T0=3.02,FALL=9.81,DEEP=e=>e*1.25+.30,REST=e=>FLOOR+DEEP(e)+.22,GAP2=.10,midOf=(e,k)=>X0+.02+e/2+k*(e+GAP2);
/** one stroke: the ram is down at .34, squeezes until .42, then the floor opens, and at land the cube lies on the belt (in seconds) */
const beat=S=>({down:S*.34,open:S*.42,up:S*.80,land:S*.42+.05+Math.sqrt(2*(FLOOR-DITCH.y)/FALL)});
const BED=.72,PIT=.36,OPEN=1.45,MUSH=170,PILE=25,X0=-62,FLY=.75,CID=900,ROOF=8.42,UPV=new THREE.Vector3(0,1,0),A=new THREE.Vector3(),B=new THREE.Vector3(),Q=new THREE.Quaternion(),MX=new THREE.Matrix4(),ONE=new THREE.Vector3(1,1,1),ZV=new THREE.Vector3(0,0,1),B1=new THREE.Vector3(),B2=new THREE.Vector3(),E1=new THREE.Euler();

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
 const Z=ROWS[row],g=new THREE.Group(),teeth=[];g.visible=false;scene.add(g);let cols=[],walls=[],ram,sleeve,rod,doors=[],lampA,lampB,face,map,shown='',form='',body=null,phase=9,out=null,quiet=9,seen=[],fill=[],bang=3,edge=.34,moulds=1,sink=[],mush=[],boards=[],turns=0,shake=0;
 const inside=(x,z,m=0)=>Math.abs(x-HX)<HALF-m&&Math.abs(z-Z)<HALF-m;g.position.z=Z;
 let look=0,pace=0;
 const o={lv:0,row,z:Z,g,load:0,worth:0,inside,/** where it ends: with two moulds of big cubes it is longer */x1:X1,/** pieces for one stroke */get need(){return val('press')*moulds},/** does somebody or something big stand here? */near:(x,z,m=0)=>o.lv>0&&x<o.x1+m&&x>HX-HALF-m&&Math.abs(z-Z)<HALF+m,
  get busy(){return phase<stroke()},/** how hard it works: 0 to 1 */get toil(){return clamp((pace-1.3)/1.9,0,1)},
  set(lv){const was=o.lv,f=lv?lv+'.'+twin():'',x=o.x1;o.lv=lv;g.visible=lv>0;if(lv&&f!==form){form=f;moulds=twin();edge=CUBE[lv][0];o.x1=moulds>1?Math.max(X1,midOf(edge,1)+edge/2+.12):X1;fill=[];for(const m of[...g.children]){g.remove(m);m.traverse(q=>q.geometry?.dispose())}make();shown=''}
   if(lv&&(!was||o.x1!==x)){unsolid();solids()}else if(!lv&&was){unsolid();o.load=o.worth=0;out=null;seen=[];fill=[];form='';phase=9}return lv>0&&(!was||o.x1>x)},
  /** something falls in: how many pieces, and what they are worth */
  eat(u,w){o.load+=u;o.worth+=w;quiet=0},
  /** as much as fits; a crate that holds more than the whole press goes into an empty one */
  get cap(){return HOPPER[o.lv]||0},room:(u=1)=>o.lv>0&&(o.load+u<=o.cap||u>o.cap&&o.load<o.need),
  /** what is on its way but in no crate and in no cube yet */
  held:()=>o.load+(out||[]).reduce((n,c)=>n+c.u,0),
  /** the same with what it is worth, for the saved game */
  sum:()=>[o.held(),o.worth+(out||[]).reduce((n,c)=>n+c.w,0)],
  drop:()=>{o.load=o.worth=0;out=null;seen=[];fill=[]},
  /** a stroke begins, seen by everybody */
  stroke(u,load){phase=0;bang=0;if(load!=null&&!C.lead())o.load=load;/* everybody sees the same cubes, lying the same way */seen=[];for(let k=0,l=u;l>0&&k<2;k++){const n=k<moulds-1?Math.min(l,val('press')):l;seen.push({t:cubeFor(n),u:n,q:(load+k)%4});l-=n}C.sound('stroke',HX+1.4,Z)},
  /** 60 times a second. Only the host presses */
  /** where the ram and the floor of the mould are just now */get now(){return{ram:ramY(),phase,edge,moulds,seen:seen.length,fill:fill.length,gap:doors.length?doors[0][0].position.z:0,rod:rod?[ram,rod,sleeve].map(m=>{const b=new THREE.Box3().setFromObject(m);return[+b.min.y.toFixed(3),+b.max.y.toFixed(3)]}):0}},
  /** the room its cubes need at the beginning of the belt */get span(){return midOf(edge,moulds-1)-X0+edge/2-.12},
  step(dt){if(!o.lv)return;phase+=dt;quiet+=dt;
   if(bang<3){const b=beat(stroke());if(bang<1&&phase>=b.down){bang=1;C.sound('press',HX+1.6,Z);for(let i=0;i<10;i++)C.dust(midOf(edge,i%moulds)+rnd(-.5,.5)*edge,FLOOR+edge*rnd(.5,1.1),Z+(i&1?.5:-.5)*edge)}if(bang<2&&phase>=b.open){bang=2;C.sound('gape',HX+1.6,Z)}if(phase>=b.land){bang=3;C.sound('land',HX+1.8,Z);for(let i=0;i<8;i++)C.dust(midOf(edge,i%moulds)+rnd(-.5,.5)*edge,DITCH.y+.08,Z+(i&1?.55:-.55)*edge)}}
   if(C.lead()){
    // whatever falls in is on its way for a quarter of a second: every fourth step is enough
    if((++look&3)===(row&3))for(const it of C.items){if(it.counted||it.belt||it.held||it.box||it.t.cube)continue;const p=it.b.translation();if(!(p.y<RIM_Y-.12&&p.y>-.2&&inside(p.x,p.z,-.02)))continue;/* full: it lies on the rolls and is shaken */if(!o.room(unitsOfItem(it))){if(Math.random()<.05)it.b.setLinvel({x:rnd(-.3,.3),y:rnd(.3,.7),z:rnd(-.3,.3)},true);continue}
     // it has to lie on the rolls first; from there on it only looks as if it were there (mash)
     if(p.y>BED+it.t.R+.12||(it.mill=(it.mill||0)+dt*4)<.2)continue;{o.eat(unitsOfItem(it),unitsOfItem(it)*C.rare(it.t));C.swallow(it,p)}}
    const S=stroke();if(out&&phase>=beat(S).land&&C.clear(o.span,row)){const L=out;out=null;L.forEach((c,k)=>C.born(c.t,{x:midOf(edge,k),y:DITCH.y+c.t.edge/2+.004,z:Z},c.u,c.w,c.q));seen=[]}
    // the belt goes on while the ram comes down, so it may begin a little before there is room
    const n=val('press');if(!out&&phase>=S&&o.load>0&&(o.load>=o.need||o.load>=n&&phase>S+1.6||quiet>3.5)&&C.clear(o.span-C.pace()*(beat(S).open+.12),row)){const u=Math.min(o.load,o.load>=o.need?o.need:n),w=o.worth/o.load;o.load-=u;o.worth=o.load?o.worth-w*u:0;o.stroke(u,o.load);out=seen.map(c=>({...c,w:w*c.u}));C.tell(u,o.load,row)}
   }
   // whole crates: what is not too big for the throat goes in, wood and all. What is too big comes out again
   for(const b of[...C.boxes]){if(b.cont||!b.b||b.fix||b.ride||b===C.hand()||b.held||b.auto||!C.auth(b))continue;const p=b.b.translation(),low=p.y-b.T.s[1]/2;
    // caught on the rim: it tips in by itself
    if(!b.opened&&b.ti<throat(G.S.lv)&&low>RIM_Y-.35&&low<RIM_Y+.35&&inside(p.x,p.z,-b.T.s[0]/2-.15)&&!inside(p.x,p.z,.25)){const v=b.b.linvel();if(v.x*v.x+v.y*v.y+v.z*v.z<.5){const x=HX-p.x,z=Z-p.z,l=Math.hypot(x,z)||1;b.b.setLinvel({x:x/l*2,y:2.4,z:z/l*2},true)}continue}
    if(!inside(p.x,p.z,.25)||p.y-b.T.s[1]/2>RIM_Y+(b.ti>2?.12:-.10))continue;
    if(b.opened){if(!b.n)continue}
    if(b.ti<throat(G.S.lv)&&!b.opened){if(o.room(K.unitsOf(b)))C.eatBox(b);else b.idle=0/* full: it waits in there */}else if(!b.opened)C.spit(b,row)}},
  /** a crate goes down between the rolls and breaks on the way; dropped by a crane (o.hard) it bursts as soon as it lands. o: v how fast it falls, s its size, u how many pieces are in it, parts() its boards as [mesh, half size, place] */
  gulp(m,x,y,z,h,delay=0,o={}){if(sink.length>14)scene.remove(sink.shift().m);scene.add(m);m.position.set(x,y,z);const far=Math.abs(x-HX)>HALF||Math.abs(z-Z)>HALF;sink.push({...o,m,q:m.quaternion.clone(),x:clamp(x,HX-.5,HX+.5),y:far?RIM_Y+.9+h/2:y,z:clamp(z,Z-.5,Z+.5),h,v:far?0:o.v||0,t:-delay-(far?FLY:0),far:far?[x,y,z]:null})},
  /** a piece that has been counted already: it is only seen, lying on the rolls or falling onto them, until it has gone down */
  mash(t,p,q,v=0){if(mush.length>=MUSH)mush.shift();mush.push({t,p:new THREE.Vector3(p.x,p.y,p.z),q:new THREE.Quaternion(q.x,q.y,q.z,q.w),v,on:v===0,top:BED+Math.min(...t.half)+Math.random()*.10,s:0,r:Math.random()})},
  get mush(){return mush.length},get wood(){return boards.length+sink.length},get turns(){return turns},
  /** draw them; the rolls pull everything to the middle */
  sift(dt,put,eye){for(let i=mush.length;i--;){const g=mush[i],R=g.t.R;if(!g.on){g.v+=9.81*dt;g.p.y-=g.v*dt;if(g.p.y<g.top){g.p.y=g.top;g.on=true}}else{g.s+=((.13+.07*g.r)*(1+R*2.4)*(1+mush.length/170)-g.s)*Math.min(1,dt*1.6);g.p.y-=g.s*dt;const d=HX-g.p.x;g.p.x+=clamp(d*.5,-.13,.13)*dt+Math.sin(turns*17+i)*.05*dt;g.q.premultiply(Q.setFromAxisAngle(ZV,-Math.sign(-d||1)*(.35+g.r*.8)*dt));if(g.p.y<PIT-R){mush.splice(i,1);continue}}
    put(g.t,MX.compose(g.p,g.q,ONE),g.p.distanceToSquared(eye)>16)}},
  /** what lies in the mould, how it is squeezed, and the cube that drops out of it */
  mould(dt,put,eye){if(!o.lv)return;const S=stroke(),b=beat(S),press=phase<b.down,rest=phase>=S*.9||!seen.length,hf=DEEP(edge)*.9,far=(HX+2-eye.x)**2+(Z-eye.z)**2>200;
   if(seen.length&&!press){if(phase>=b.land+(C.lead()?9:.25))seen=[];const t=phase-b.open-.05,sq=1+.16*(1-ss(b.down,b.down+S*.03,phase));seen.forEach((c,k)=>{const e=c.t.edge,y=Math.max(DITCH.y+e/2+.004,FLOOR+e/2-(t>0?FALL*t*t/2:0));put(c.t,MX.compose(A.set(midOf(edge,k),y+e*(sq-1)/2,Z),Q.setFromAxisAngle(UPV,c.q*HP),B.set(1,sq,1)))})}
   if(!press&&!rest){fill.length=0;return}
   // it fills up while the ram is away: as full as there is junk for the next cube
   if(rest||press&&phase<S*.12){const n=PILE,want=press?seen.length:clamp(o.load/val('press'),0,moulds);for(let k=0;k<moulds;k++){const w=Math.ceil(clamp(want-k,0,1)*n);let have=0;for(const f of fill)if(f.k===k)have++;if(have<w)for(let i=Math.min(w-have,press?9:Math.max(1,Math.ceil(dt*70)));i--;have++){let t=C.junk();for(let q=0;q<12&&(t.R>edge*.46||t.R<edge*.2);q++)t=C.junk();const R=Math.min(t.R,edge*.42),m=edge/2-R*.8;fill.push({t,k,s:0,x:rnd(-m,m),z:rnd(-m,m),y:R*.7+(hf-R)*(have/n),q:new THREE.Quaternion().setFromEuler(E1.set(rnd(0,TAU),rnd(0,TAU),rnd(0,TAU)))})}}}
   const low=ramY(),k=clamp((low-FLOOR)/hf,.05,1),y0=FLOOR+DEEP(edge)+.12,xa=X0-.10;
   for(const f of fill){f.s=Math.min(1,f.s+dt*(press?9:4.2));const q=f.s,y=y0+(FLOOR+f.y-y0)*q*q;MX.compose(A.set(xa+(midOf(edge,f.k)+f.x-xa)*q,y,Z+f.z),f.q,ONE);if(k<1){const e=MX.elements;e[1]*=k;e[5]*=k;e[9]*=k;e[13]=FLOOR+(e[13]-FLOOR)*k}put(f.t,MX,far)}},
  draw(dt,t){if(!o.lv)return;const work=phase<stroke()||sink.length>0||o.load>0,sp=sink.length||boards.length?3.2:mush.length?2.4:1.3;shake=Math.max(0,shake-dt*3);/* they never stand still, and turn inwards */pace+=(sp-pace)*Math.min(1,dt*3);turns+=pace*dt;teeth.forEach((r,i)=>r.rotation.x=(i?-1:1)*turns);
   // the ram: down into the mould, up slowly; its rod comes out of a sleeve, and that out of the cylinder. The floor of the mould opens to both sides
   const S=stroke(),b=beat(S),d=REST(edge)-ramY(),hit=phase>b.down-.02&&phase<b.open;ram.position.y=rod.position.y=-d;sleeve.position.y=-d/2;g.position.y=hit||sink.length?Math.sin(t*70)*.0022:0;
   {const w=phase<S?ss(b.open,b.open+.07,phase)*(1-ss(Math.max(b.land-.02,S*.80),Math.max(b.land-.02,S*.80)+.12,phase)):0;for(const[m,s]of doors)m.position.z=s*w*(edge/2+.02)}
   lampA.emissiveIntensity=work?2.4+Math.sin(t*12)*.8:.06;lampB.emissiveIntensity=work?.05:2.2;
   for(let i=sink.length;i--;){const s=sink[i];s.t+=dt;if(s.t<0){if(s.far){const k=clamp(1+s.t/FLY,0,1),[a,b,c]=s.far;s.m.position.set(a+(s.x-a)*k,b+(s.y-b)*k+Math.sin(k*Math.PI)*1.3,c+(s.z-c)*k);s.m.rotation.x=Math.sin(k*Math.PI)*.35}continue}if(!s.hit){s.v+=9.81*dt;s.y-=s.v*dt;if(s.y-s.h/2<=BED){s.y=BED+s.h/2;s.hit=true;s.y1=s.y;C.sound(s.hard?'crunch':'gnaw',HX,Z)}}
    else{s.y-=(.20+.20*s.h)*dt;if(Math.random()<dt*22)C.dust(s.x+rnd(-.5,.5)*Math.min(1,s.h),RIM_Y+.05,s.z+rnd(-.5,.5)*Math.min(1,s.h))}
    const w=s.hit?Math.min(1,(s.y1-s.y)/.1):0;s.m.position.set(s.x+Math.sin(t*47)*.012*w,s.y+Math.sin(t*61)*.006*w,s.z+Math.sin(t*53)*.012*w);s.m.quaternion.copy(s.q);if(w)s.m.quaternion.premultiply(Q.setFromAxisAngle(ZV,(Math.sin(t*9)*.03+.10*(s.y1-s.y)/s.h)*w));
    if(s.hit&&(s.hard||s.y1-s.y>s.h*.38)){burst(s);sink.splice(i,1)}}
   // the boards turn on edge and go down between the rolls
   for(let i=boards.length;i--;){const b=boards[i],low=BED+Math.min(b.h[0],b.h[1],b.h[2]);b.t+=dt;if(!b.on){b.v+=9.81*dt;b.p.y-=b.v*dt;b.p.x+=b.vx*dt;b.p.z+=b.vz*dt;if(b.p.y<low+b.n){b.p.y=low+b.n;b.on=true}}else{const k=1-Math.exp(-dt*1.5);b.m.quaternion.slerp(b.to,k);b.p.x+=(HX+b.side*.03-b.p.x)*k;b.p.z+=(Z+b.off-b.p.z)*k;b.p.y-=(.16+.30*b.up)*Math.min(1,b.t)*dt}
    b.m.position.copy(b.p);if(b.on){b.m.position.x+=Math.sin(t*51+i)*.006;b.m.position.z+=Math.sin(t*43+i*2)*.006;if(Math.random()<dt*2.5)C.dust(HX+rnd(-.3,.3),RIM_Y-.1,b.p.z+rnd(-.4,.4))}if(b.p.y<PIT-b.up||b.t>9){scene.remove(b.m);boards.splice(i,1)}}
   {const s=`${Math.min(o.load,99999)}/${form}`;if(s!==shown){shown=s;paint()}}}};
/** how high the lower side of the ram is just now; it stops on top of the cube */
 const ramY=()=>{const S=stroke(),b=beat(S),p=phase;return REST(edge)-(REST(edge)-FLOOR-edge)*(p>=S?0:p<b.down?ss(0,b.down,p):p<b.open?1:1-ss(b.open,b.up,p))};
 /** the crate comes apart: its boards, and what was in it runs down between them */
 const burst=s=>{scene.remove(s.m);s.m.dispose?.();if(!s.hard)C.sound('crunch',HX,Z);const S=s.s||[.6,.5,.5],w=Math.min(1.05,S[0]/2),d=Math.min(1.05,S[2]/2),lo=Math.max(BED,s.y-s.h/2),hi=s.y+s.h/2;
  for(let i=0,n=clamp(Math.round((s.u||30)*.4),14,54);i<n;i++)o.mash(C.junk(),A.set(clamp(s.x+rnd(-w,w)*.9,HX-1.08,HX+1.08),lo+(hi-lo)*Math.random()+.05,clamp(s.z+rnd(-d,d)*.9,Z-1.08,Z+1.08)),Q1.setFromEuler(E1.set(rnd(0,TAU),rnd(0,TAU),0)),.01+Math.random()*(s.hard?1.2:.3));
  for(const[m,h,c]of s.parts?.()||[]){const k=Math.min(1,1.12/Math.max(...h)),e=h.map(v=>v*k),p=c.clone().applyQuaternion(s.m.quaternion).add(s.m.position),g=new THREE.Group();m.position.copy(c).negate();g.add(m);g.scale.setScalar(k);g.quaternion.copy(s.m.quaternion);p.x=clamp(p.x,HX-1.1,HX+1.1);p.z=clamp(p.z,Z-1.1,Z+1.1);scene.add(g);
   // thin side across, the long one along the rolls
   const thin=e.indexOf(Math.min(...e)),long=[0,1,2].filter(i=>i!==thin).sort((a,b)=>e[b]-e[a])[0],B=[A,B1,B2].map(v=>v.set(0,0,0)),up=3-thin-long;B[thin].set(1,0,0);B[long].set(0,0,1);B[up].crossVectors(B[(up+1)%3],B[(up+2)%3]);const to=new THREE.Quaternion().setFromRotationMatrix(MX.makeBasis(...B)),hard=s.hard?1.3:.4;
   if(boards.length>28)scene.remove(boards.shift().m);boards.push({m:g,p,h:e,up:e[up],to,v:s.hard?rnd(-2.2,-.6):0,vx:rnd(-1,1)*hard,vz:rnd(-1,1)*hard,n:Math.random()*.16,t:0,on:false,side:Math.sign(rnd(-1,1)),off:rnd(-1,1)*Math.max(0,1.14-e[long])})}
  for(let i=0;i<(s.hard?16:8);i++)C.dust(s.x+rnd(-w,w),RIM_Y+rnd(0,.5),s.z+rnd(-d,d))};
 const paint=()=>{const q=map.image.getContext('2d'),w=map.image.width,h=map.image.height;q.fillStyle='#120603';q.fillRect(0,0,w,h);const full=o.load>=o.cap*.98&&o.cap;text(q,fmt(o.load),w/2,h*.36,h*.56,full?'#ff3018':'#ff6a2a',{wt:700,mw:w-30});text(q,full?'FULL':`OF ${fmt(o.cap)}`,w/2,h*.70,h*.19,full?'#ff3018':'#c9511f',{wt:700,mw:w-24});text(q,moulds>1?`2 CUBES OF ${fmt(val('press'))}`:`${fmt(val('press'))} IN A CUBE`,w/2,h*.89,h*.16,'#c9511f',{wt:600,mw:w-24});map.needsUpdate=true};
 const obs=[];
 const solids=()=>{body=world.createRigidBody(R.RigidBodyDesc.fixed());const add=(x0,x1,y0,y1,z0,z1,show=true)=>{const c=world.createCollider(R.ColliderDesc.cuboid((x1-x0)/2,(y1-y0)/2,(z1-z0)/2).setTranslation((x0+x1)/2,(y0+y1)/2,(z0+z1)/2+Z).setFriction(.4),body);ents.set(c.handle,o.ent);cols.push(c.handle);if(show){const b=[x0,x1,y0,y1,z0+Z,z1+Z];obst.push(b);obs.push(b)}};
  const h=HALF,w=.16,a=HX;add(a-h-w,a-h,0,RIM_Y,-h-w,h+w);add(a+h,a+h+w,0,RIM_Y,-h-w,h+w);add(a-h,a+h,0,RIM_Y,-h-w,-h);add(a-h,a+h,0,RIM_Y,h,h+w);add(a-h,a+h,-.1,BED,-h,h);
  // the frame with the mould: open below, where the belt runs through it
  const x1=o.x1,y1=T0+.13;add(a+h+w,x1,0,y1,-HZ,-HZ+.09);add(a+h+w,x1,0,y1,HZ-.09,HZ);add(a+h+w,x1,.36,y1,-HZ,HZ);obst.push(obs[obs.push([a+h+w,x1,0,y1,Z-HZ,Z+HZ])-1])};
 const unsolid=()=>{for(const h of cols)ents.delete(h);cols=[];if(body)world.removeRigidBody(body);body=null;for(const b of obs.splice(0)){const i=obst.indexOf(b);if(i>=0)obst.splice(i,1)}};
 o.ent={kind:'press',m:o};
 function make(){teeth.length=0;doors=[];const bx=(x,y,z,a,b,c,r=.012)=>muv(cbox(a,b,c,r)).translate(x,y,z),by=new Map(),add=(q0,m)=>{const q=q0.index?q0.toNonIndexed():q0;for(const k in q.attributes)if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);if(!by.has(m))by.set(m,[]);by.get(m).push(q)},flush=p=>{for(const[m,q]of by){const e=new THREE.Mesh(mergeGeometries(q),m);e.castShadow=e.receiveShadow=true;p.add(e)}by.clear()};
  const a=HX,h=HALF,w=.16,H=RIM_Y,green=M.teal;
  // the hopper: four plates with ribs, a worn yellow rim, a dark throat
  for(const s of[-1,1]){add(bx(a+s*(h+.045),H/2+.02,0,.05,H-.04,h*2+.14),green);add(bx(a,H/2+.02,s*(h+.045),h*2+.04,H-.04,.05),green);
   for(let i=-2;i<=2;i++){add(bx(a+s*(h+.105),H/2-.02,i*.56,.075,H-.14,.06),green);add(bx(a+i*.56,H/2-.02,s*(h+.105),.06,H-.14,.075),green)}
   add(bx(a+s*(h+.07),H,0,.18,.08,h*2+.32,.018),M.hazS);add(bx(a,H,s*(h+.07),h*2-.04,.08,.18,.018),M.hazS);add(bx(a+s*(h+.07),.05,0,.20,.10,h*2+.34),M.gun);add(bx(a,.05,s*(h+.07),h*2,.10,.20),M.gun)}
  for(const i of[-1,1])for(const j of[-1,1])add(bx(a+i*(h+.07),H/2,j*(h+.07),.17,H-.06,.17),M.gun);
  add(bx(a,.30,0,h*2,.12,h*2,.002),M.black);for(const s of[-1,1]){const p=muv(cbox(.02,.52,h*2,.004));p.rotateZ(s*.62).translate(a+s*(h-.17),.62,0);add(p,M.dirtySteel)}
  // beside the hopper a shaft, out of which the junk pours into the mould
  const e=edge,x0=a+h+w,x1=o.x1,hx=(x0+x1)/2,hl=x1-x0,mids=Array.from({length:moulds},(_,k)=>midOf(e,k)),mL=mids[0]-e/2,mR=mids.at(-1)+e/2,mT=FLOOR+DEEP(e),xb=mL-.05,sw=Math.max(e/2+.06,.30),sT=mT+.34,mm=(mL+mR)/2;
  add(bx((x0+xb)/2,sT/2,0,xb-x0,sT,sw*2),green);add(bx((x0+xb)/2,sT+.02,0,xb-x0+.05,.05,sw*2+.06),M.gun);add(bx(xb+.002,mT+.17,0,.012,.22,e*.96,.002),M.black);for(const s of[-1,1])add(bx(xb+.012,mT+.17,s*(e/2+.01),.05,.27,.04),M.gun);{const p=muv(cbox(.16,.02,e*.96,.004));p.rotateZ(-.62).translate(xb+.03,mT+.035,0);add(p,M.dirtySteel)}
  // the bed: closed at the sides, a beam across the front, and boxes into which the floor of the mould slides
  for(const s of[-1,1]){add(bx(hx,.17,s*(HZ-.045),hl,.34,.09),green);add(bx(hx,.40,s*((e/2+.03+HZ)/2),hl,.12,HZ-e/2-.03),M.gun);add(bx(x1-.03,.20,s*(HZ-.05),.07,.40,.12),M.hazS)}
  add(bx(x1-.03,.40,0,.08,.13,HZ*2+.01),M.hazS);add(bx((x0+mL)/2-.01,.40,0,mL-x0-.02,.12,e+.08),M.gun);
  // the mould: a cage of bars, so that one sees what happens to the junk
  const mW=e/2+.03,mH=DEEP(e),xs=[mL-.03,...mids.slice(1).map(x=>x-e/2-GAP2/2),mR+.03];for(const x of xs)for(const s of[-1,1])add(bx(x,FLOOR+.02+mH/2,s*(mW+.004),.042,mH+.04,.046),M.gun);
  for(let i=0,n=Math.max(3,Math.round(mH/.23));i<=n;i++){const y=FLOOR+.03+(mH-.05)*i/n,m=i===n?M.yellow:M.dirtySteel,b=i===n?.05:.032;for(const s of[-1,1])add(bx((xs[0]+xs.at(-1))/2,y,s*mW,xs.at(-1)-xs[0],b,.03),m);for(const x of xs)add(bx(x,y,0,.03,b,mW*2),m)}
  // the frame: four posts, a head, and a cylinder for every mould
  const px=[mL+.02,x1-.12],pz=HZ-.20,cb=T0-.17;for(const x of px)for(const s of[-1,1]){add(cylG(.052,.052,T0-.46,20).translate(x,(T0+.46)/2,s*pz),M.chrome);add(cylG(.085,.085,.07,6).translate(x,.49,s*pz),M.gun);add(cylG(.085,.085,.09,6).translate(x,T0+.17,s*pz),M.gun)}
  const fx=(px[0]+px[1])/2,fl=px[1]-px[0]+.24;add(bx(fx,T0+.02,0,fl,.22,HZ*2,.02),M.orange);
  for(const c of mids){const R=moulds>1?Math.min(.235,(e+GAP2)/2-.035):.235;add(cylG(R,R,.86,30).translate(c,T0+.55,0),M.orange);for(const y of[.99,.16])add(cylG(R+.03,R+.03,.07,30).translate(c,T0+y,0),M.gun);add(cylG(.20,.20,.08,26).translate(c,cb+.04,0),M.gun);for(let i=0;i<8;i++)add(cylG(.018,.018,.03,6).translate(c+Math.cos(i*TAU/8)*(R-.02),T0+1.035,Math.sin(i*TAU/8)*(R-.02)),M.bolt)}
  // hoses from the pump at the side
  add(bx(hx,.36,HZ+.24,.66,.62,.36,.03),M.orange);for(const i of[-1,1])add(bx(hx+i*.24,.04,HZ+.24,.10,.08,.40),M.gun);add(cylG(.13,.13,.42,24).rotateZ(HP).translate(hx-.02,.80,HZ+.24),M.gun);for(let i=0;i<5;i++)add(cylG(.138,.138,.012,24).rotateZ(HP).translate(hx-.16+i*.07,.80,HZ+.24),M.gun);
  for(const d of[0,.09]){const q=mids[d?mids.length-1:0],c=new THREE.CatmullRomCurve3([[hx+.22-d,.68,HZ+.30],[hx+.24-d,1.3,HZ+.40],[hx+.20-d,2.5,HZ+.34],[q+.08-d,T0+.62+d*2,HZ*.62],[q+.05-d,T0+.76-d*3,.16]].map(v=>new THREE.Vector3(...v)));add(muv(new THREE.TubeGeometry(c,40,.026,10)),M.rubber)}
  flush(g);
  // the ram: a plate that glides on the four posts, and under it a block that just fits into every mould
  const D=REST(e)-FLOOR-e,ph=DEEP(e)-e+.08,yb=REST(e),yc=yb+ph,yt=yc+.10,sb=yt+(cb-yt)*.45;ram=new THREE.Group();
  for(const c of mids){add(bx(c,yb+.05,0,e-.012,.10,e-.012,.008),M.dirtySteel);add(bx(c,yb+.10+(ph-.10)/2,0,e*.80,ph-.10,e*.80,.012),M.gun);for(const s of[-1,1])for(const q of[-1,1])add(bx(c+q*e*.40,yb+.10+(ph-.10)/2,s*e*.40,.045,ph-.10,.045,.006),M.dirtySteel);add(cylG(.155,.155,.05,26).translate(c,yt+.02,0),M.gun);for(let i=0;i<6;i++)add(cylG(.014,.014,.03,6).translate(c+Math.cos(i*TAU/6)*.135,yt+.055,Math.sin(i*TAU/6)*.135),M.bolt)}
  add(bx(mm,yc+.05,0,mR-mL+.02,.10,Math.min(e,pz*2),.012),M.orange);for(const x of px)add(bx(x,yc+.05,0,.15,.10,pz*2+.20,.012),M.orange);for(const s of[-1,1])add(bx(fx,yc+.05,s*(e/2-.05),px[1]-px[0],.09,.09,.01),M.orange);for(const x of px)for(const s of[-1,1])add(cylG(.088,.088,.20,22).translate(x,yc+.05,s*pz),M.dirtySteel);
  flush(ram);rod=new THREE.Group();sleeve=new THREE.Group();const rl=sb-yt+D/2+.10,sl=cb+.10+D/2-sb;for(const c of mids){add(cylG(.095,.095,rl,28).translate(c,yt+rl/2,0),M.chrome)}flush(rod);for(const c of mids){add(cylG(.135,.135,sl,28).translate(c,sb+sl/2,0),M.chrome);add(cylG(.155,.155,.06,28).translate(c,sb+.03,0),M.gun)}flush(sleeve);g.add(ram,rod,sleeve);
  // the floor of the mould: two plates that slide apart
  for(const s of[-1,1]){const p=new THREE.Group();add(bx(mm,.40,s*e/4,mR-mL,.034,e/2-.002,.004),M.dirtySteel);add(bx(mm,.40,s*.018,mR-mL-.01,.037,.034,.004),M.hazS);flush(p);g.add(p);doors.push([p,s])}
  // two rolls with teeth
  for(const s of[-1,1]){const r=new THREE.Group();r.position.set(a+s*.36,.50,0);r.rotation.y=HP;add(cylG(.20,.20,h*2-.02,20).rotateZ(HP),M.gun);for(let i=0;i<13;i++)for(let k=0;k<5;k++){const f=muv(cbox(.075,.17,.11,.01)).translate(0,.235,0).rotateX(k*TAU/5+i*.42);f.translate((i-6)*.185+(s>0?.05:-.04),0,0);add(f,M.dirtySteel)}const e=new THREE.Group();flush(e);r.add(e);g.add(r);teeth.push(e)}
  lampA=new THREE.MeshStandardMaterial({color:0x2a1608,emissive:0xff8a1e,emissiveIntensity:.1,roughness:.3});lampB=new THREE.MeshStandardMaterial({color:0x0c2010,emissive:0x35ff66,emissiveIntensity:.1,roughness:.3});
  for(const[z,m]of[[-.50,lampA],[.50,lampB]]){const l=new THREE.Mesh(new THREE.SphereGeometry(.055,18,12).scale(.9,1,1).translate(x1-.015,2.73,z),m),r=new THREE.Mesh(cylG(.07,.075,.04,20).rotateZ(-HP).translate(x1-.04,2.73,z),M.gun);g.add(l,r)}
  // plates: how much is inside, and what it is not for
  map=tex(cv(512,224,()=>{}));face=new THREE.Mesh(new THREE.PlaneGeometry(.68,.2975).rotateY(HP).translate(x1-.007,2.73,0),new THREE.MeshStandardMaterial({color:0x080303,roughness:.3,emissive:0xffffff,emissiveMap:map,emissiveIntensity:1.7}));g.add(face,new THREE.Mesh(muv(cbox(.09,.36,1.22,.012)).translate(x1-.055,2.735,0),M.gun));paint();
  const sg=tex(cv(1024,256,q=>{q.fillStyle='#d8a11c';q.fillRect(0,0,1024,256);q.strokeStyle='#15130e';q.lineWidth=12;q.strokeRect(14,14,996,228);text(q,'JUNK ONLY',512,98,118,'#15130e',{font:STEN,wt:400,mw:940});text(q,'IT CAN NOT TELL THE DIFFERENCE',512,196,56,'#15130e',{wt:700,mw:940})}),true);
  for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.375),plate(sg));p.rotation.y=s>0?0:Math.PI;p.position.set(a,.70,s*(h+.147));p.receiveShadow=true;g.add(p,new THREE.Mesh(bx(a,.70,s*(h+.138),1.54,.415,.014,.004),M.gun))}}
 const plate=map=>lit(new THREE.MeshStandardMaterial({map,roughness:.6,metalness:.1}),{alb:[.4,.3,.1]});
 return o}
/** all of it: up to three presses, one behind each belt, and two cranes for each of them that bring crates (or to another one that has less to do) */
export function makePress(scene,C){
 const list=ROWS.map((_,i)=>machine(scene,C,i)),on=()=>list.filter(m=>m.lv),least=()=>on().reduce((a,b)=>b.load+b.due<a.load+a.due?b:a,list[0]);for(const m of list)m.due=0;
 /** the rails under the roof, as soon as there is a crane: dark beams along the hall, hung from the trusses */
 let rails=null;const lay=()=>{const bx=(x,y,z,a,b,c,r=.004)=>muv(cbox(a,b,c,r)).translate(x,y,z),L=[[],[],[]],len=63.6,mx=-33;rails=new THREE.Group();for(const z of RAILS){L[0].push(bx(mx,8.655,z,len,.05,.20),bx(mx,8.61,z,len,.10,.09),bx(mx,8.565,z,len,.03,.20));for(const q of[-1,1])L[1].push(bx(mx,8.655,z+q*.102,len,.022,.008,.002));
   if(z===RAILS[0])for(const x of CROSS){L[0].push(bx(x,8.655,0,.20,.05,42),bx(x,8.61,0,.09,.10,42),bx(x,8.565,0,.20,.03,42));for(const q of[-1,1])L[1].push(bx(x+q*.102,8.655,0,.008,.022,42,.002))}
   for(const x of[-4,-12,-20,-28,-36,-44,-52,-60]){L[0].push(bx(x,9.06,z,.05,.78,.05),bx(x,8.70,z,.20,.05,.16),bx(x,9.42,z,.24,.03,.14))}for(let x=-62;x<-2;x+=4)L[2].push(bx(x,8.61,z,.10,.075,.12))}
  [M.gun,M.yellow,M.dirtySteel].forEach((m,i)=>{const e=new THREE.Mesh(mergeGeometries(L[i].map(q=>q.index?q.toNonIndexed():q)),m);e.receiveShadow=true;e.matrixAutoUpdate=false;rails.add(e)});scene.add(rails)};
 const o={lv:0,list,cubes,get n(){return on().length},get load(){return list.reduce((n,m)=>n+m.load,0)},least,
  inside:(x,z,m=0)=>on().some(p=>p.inside(x,z,m)),near:(x,z,m=0)=>on().some(p=>p.near(x,z,m)),
  /** the one that is nearest to here */
  at:z=>on().reduce((a,b)=>Math.abs(b.z-z)<Math.abs(a.z-z)?b:a,list[0]),
  /** make it fit the upgrades; which ones have just been put up */
  set(L){const lv=L.press||0,n=lv?1+Math.min(L.presses||0,L.sides||0):0,news=list.filter((m,i)=>m.set(i<n?lv:0));o.lv=lv;return news},
  eat(u,w,m=least()){m.eat(u,w)},held:()=>list.reduce((n,m)=>n+m.held(),0),
  /** a piece has been swallowed: from now on it is only seen going down */
  mash(it){const p=it.b.translation();if(on().length)o.at(p.z).mash(it.t,p,it.b.rotation())},sift(dt,put,eye){for(const m of list)if(m.lv){m.sift(dt,put,eye);m.mould(dt,put,eye)}},
  drop(){for(const m of list)m.drop();for(const c of cranes)c.stop()},
  step(dt){if(!o.lv){for(const c of cranes)if(c.trip)c.stop();return}for(const m of list){m.due=0;m.step(dt)}for(const c of cranes)if(c.trip&&!c.trip.done)list[c.trip.to].due+=c.trip.u||300;cranes.forEach(c=>c.step(dt))},
  /** before the physics step */
  pre(dt){if(o.lv)cranes.forEach(c=>c.pre(dt))},
  draw(dt,t){for(const m of list)m.draw(dt,t);for(const c of cranes)c.draw(dt,t);const up=cranes.some(c=>c.g.visible);if(up&&!rails)lay();if(rails)rails.visible=up}};
 const cranes=o.cranes=[0,1,2,3,4,5].map(i=>makeCrane(scene,C,o,i));
 return o}

const NAME=['CRANE A','NOT CRANE A','CRANE B','OVERTIME','THE OTHER ONE','TRAINEE'];
/** which press a crane belongs to, and where it waits when there is nothing to do: the two of a press on both sides of it */
export const rowOf=no=>val('crane')===4&&no===3?2:no>>1;const rest=no=>ROWS[rowOf(no)]+(no&1?3.4:-3.4);
/* ---- the cranes: yellow robot arms that hang from dark rails under the roof, after the owner's pictures. A trolley runs along the rails (RAILS)
   and changes over on the cross rails (CROSS); it never leaves them, the arm reaches for what is beside them. The arm has a shoulder, an elbow and a wrist; both halves can be pushed out like a telescope, because it is a long way down to the floor.
   Up under the roof it lies folded flat, on the way down it straightens (bend). Under the wrist hangs the claw: a flat steel frame with two jaws of two hooks each.
   The arm gives: the claw swings a little when the carriage starts or stops. What it carries are the crates themselves, just as they stood on the pile (b.hung), so they push away
   what is in their way, and over the press they are let go and fall. The jaws close exactly around them. ---- */
export const RAILS=[1.6,5,8.6,11.6,14.9,18.2,21].flatMap(z=>[-z,z]).sort((a,b)=>a-b),CROSS=[-62.6,-58.4,-54.4,-50.4,-46.4,-42.6,-38.6,-34.4,-30.4,-26.4,-22.4,-18.6,-14.4,-10.4,-6.4,-2.4],OFF=1.12,SHY=8.10,LINK=1.42,GIVE=1.5,TOP=7.92,HEAD=.36,GAP=.30,V0=new THREE.Vector3(),V1=new THREE.Vector3(),Q0=new THREE.Quaternion(),Q1=new THREE.Quaternion(),E0=new THREE.Euler();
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
const near=(L,v)=>L.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);
function makeCrane(scene,C,P,no){
 const g=new THREE.Group(),claw=new THREE.Group(),plat=new THREE.Group(),jaws=[],rods=[],beams=[],upper=[],fore=[];let cone,arm1,arm2,tur;g.visible=false;scene.add(g);let built=false,man=null,by=0,trip=null,wait=2+no*1.7,grip=0,beacon,load=[];const dodge=new Map(),bow={x:0,z:0,u:0,v:0};let wrist=6.9;/* how high the wrist is, without the swinging */
 // where the claw should be, the claw (where it is, how it hangs) and how fast it swings
 const top={x:HX,z:ROWS[no>>1]+(no&1?3.4:-3.4),vx:0,vz:0},pos=new THREE.Vector3(HX,6.9,top.z),rot=new THREE.Quaternion(),sw={x:0,z:0,vx:0,vz:0},base={x:CROSS[0],z:near(RAILS,top.z),v:0,on:0,a:0,side:1};let yaw=0,splay=.5,ext=[.46,.46,.46,.46],foot=[.46,.46,.46,.46],deep=.75;
 /** a trip: across at the end of the hall, along the piles, and back to a press. Returns the times at which things happen */
 const plan=(x,z,y,a,b)=>{const v=val('motor'),k=Math.sqrt(4/v),h=Math.min(1,k),go=.7*h+(Math.abs(x-HX)+Math.abs(z-a)*.8)/v,dn=(.9+Math.max(0,6.6-y)*.28)*k,at=go+dn,up=at+dn+.35,D=Math.abs(x-HX)+Math.abs(z-b)*.8,back=up+.7*h+D/v;
  // two cranes share a hopper: q is where on its way back one of them waits until the other has gone (3.6 m before it)
  let a0=0,b0=1;for(let i=0;i<12;i++){const m=(a0+b0)/2;if((1-m*m*(3-2*m))*D>3.6)a0=m;else b0=m}return{go,at,up,back,q:up+(back-up)*a0,low:back+1.6*h,let:back+1.75*h,end:back+2.2*h}};
 /** is its colleague over the hopper it is bringing something to? */
 const taken=T=>P.cranes.some(k=>{if(k===c||!k.g.visible)return false;const o=k.trip;if(o&&o.to===T.to)return o.t>o.P.q+1e-6;return(T.hold||0)<4&&Math.hypot(k.at.x-HX,k.at.z-T.b)<2.5});
 /** the claw opens: whatever is in it falls */
 const drop=()=>{const L=load;load=[];for(const{b}of L){if(K.ids.get(b.nid)!==b||!b.hung)continue;b.ride=b.hung=false;b.b.setBodyType(R.RigidBodyType.Dynamic,true);b.b.setLinvel({x:sw.vx*.6,y:-.2,z:sw.vz*.6},true);b.idle=0;b.hi=true;C.fell(b)}return L.length};
 const c={lv:0,no,g,get trip(){return trip},get load(){return load.map(l=>l.b)},get at(){return pos},/** the lamp under its trolley: it lights whatever it is after */
  get lamp(){return g.visible?[base.x-Math.sin(base.a)*.92,ROOF-.16,base.z-Math.cos(base.a)*.92,trip||man?96:34]:null},get swing(){return Math.hypot(sw.x,sw.z)},get base(){return base},get arms(){return{ext,foot,deep,yaw,grip}},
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
  stop(){drop();man=null;by=0;trip=null;wait=2+no*1.7;g.visible=false;Object.assign(top,{x:HX,z:rest(no),vx:0,vz:0});Object.assign(sw,{x:0,z:0,vx:0,vz:0})},
  /** off it goes, and to which press it will bring what it finds; id: the crate it is after */
  start(x,z,y,to,id){if(!built){built=true;make()}trip={x,z,y,t:0,to,a:top.z,b:ROWS[to],P:plan(x,z,y,top.z,ROWS[to]),u:0,H:0,id};C.sound('hoist',x,z)},
  /** it has them. L: names of what it takes */
  grab(L){const T=trip||man;if(!T)return;const S=[];for(const id of L){const b=K.ids.get(id);if(b&&!b.cont&&!b.hung&&!b.opened)S.push(b)}T.got=S.length;if(!S.length)return;if(!man)C.took?.(S);
   const B=around4(S,pos.x,pos.z,yaw);shape(B,1);T.H=B.H;Q0.copy(rot).invert();
   for(const b of S){C.lift(b);K.loosen(b,null,true);b.own=0;b.ride=b.hung=true;b.falling=false;b.inside=null;b.b.setBodyType(R.RigidBodyType.KinematicPositionBased,true);const p=b.b.translation(),q=b.b.rotation();load.push({b,p:new THREE.Vector3(p.x,p.y,p.z).sub(pos).applyQuaternion(Q0),q:Q0.clone().multiply(Q1.set(q.x,q.y,q.z,q.w))})}{let a=9e9,b=-9e9,c=9e9,d=-9e9;for(const s of S){a=Math.min(a,s.x0);b=Math.max(b,s.x1);c=Math.min(c,s.z0);d=Math.max(d,s.z1)}if(b>a)T.off=[(a+b)/2-pos.x,(c+d)/2-pos.z]}C.sound('grab',top.x,top.z)},
  /** it lets go over the hopper */
  release(){if(man){const L=load.map(l=>l.b);if(drop()){C.sound('open',top.x,top.z);for(const b of L){b.tossed=1;b.vyp=0}}man.H=0;return}if(!trip)return;if(drop())C.sound('open',HX,trip.b);trip.done=true},
  /** before the physics step: everything is pulled along, the claw swings after it and the crates hang in the claw */
  /** who has the right of way: whoever is taking hold or letting go does not budge, then those with a load, then those on their way, then those who wait */
  get rank(){const T=trip;if(man)return 4;if(!T)return 0;const W=T.P;return T.t>W.go-.1&&T.t<W.up||T.t>W.back-.25&&T.t<W.let+.1?3:load.length?2:1},
  pre(dt){if(!trip&&!man&&!(no<val('crane')&&P.lv))return;let x=HX,z=rest(no),y=wrist+(6.9-wrist)*Math.min(1,dt*2.5),calm=1.4,turn=0,want=[.46,.46,.46,.46],wf=want,wd=.75,hold=false;
   if(man){const m=man,sp=val('motor')*.75;m.shut-=dt;
    if(C.lead()){const[lo,r]=c.low(),gap=pos.y-lo,ok=(X,Z)=>X>-64.6&&X<-1.6&&Math.abs(Z)<20.4&&c.under(X,Z,r)<=m.y-gap+.03,e=1-Math.exp(-dt*3.5);m.vx=(m.vx||0)+(m.ix*sp-(m.vx||0))*e;m.vz=(m.vz||0)+(m.iz*sp-(m.vz||0))*e;
     // left alone above a crate it settles right over its middle
     if(m.B&&!load.length&&!m.ix&&!m.iz){const q=1-Math.exp(-dt*2.5);m.vx+=(clamp((m.B.x-m.x)*2,-.8,.8)-m.vx)*q;m.vz+=(clamp((m.B.z-m.z)*2,-.8,.8)-m.vz)*q}
     // the arm is only so long: far from its trolley the claw waits until that has come round over the rails
     {const a=m.x+OFF-base.x,c=m.z-base.z,L=Math.hypot(a,c),w=(m.vx*a+m.vz*c)/(L||1),lim=Math.max(0,sp*(3.6-L)/1.5);if(L>1.8&&w>lim){m.vx-=a/L*(w-lim);m.vz-=c/L*(w-lim)}}
     const X=m.x+m.vx*dt,Z=m.z+m.vz*dt;if(ok(X,m.z))m.x=X;else m.vx=0;if(ok(m.x,Z))m.z=Z;else m.vz=0;m.y=clamp(m.y+m.iy*2.6*dt,Math.min(m.y,Math.max(.8,c.under(pos.x,pos.z,r*.9)+gap+.015)),TOP)}
    else if(m.to){const k=1-Math.exp(-dt*10);m.x+=(m.to[0]-m.x)*k;m.z+=(m.to[1]-m.z)*k;m.y+=(m.to[2]-m.y)*k}
    x=m.x;z=m.z;y=m.y;hold=load.length>0||m.shut>0;calm=load.length?1.1:2;
    // empty, it takes the measure of whatever stands below it
    if(load.length)want=null;else{if((m.seen-=dt)<=0){m.seen=.2;const L=pos.y-HEAD-c.under(pos.x,pos.z,.3)<1.6?C.look(c.lv||1,{x:pos.x,z:pos.z,y:pos.y-HEAD,man:1}).map(id=>K.ids.get(id)).filter(Boolean):[];m.L=L;m.B=L.length?around4(L,pos.x,pos.z,m.yaw=square(turnOf(L[0]))):null}if(m.B){want=m.B.e;wf=m.B.f;wd=clamp(y-m.B.lo+.02,.5,HEAD+m.B.H+.02);turn=m.yaw}}if(load.length)turn=yaw}
   if(trip){const T=trip,W=T.P,e=ss,D=Math.abs(T.x-HX),leg=(k,z0)=>{const dz=Math.abs(T.z-z0)*.8,s=k*(D+dz||1),a=s<dz?0:(s-dz)/(D||1);x=HX+(T.x-HX)*a;z=z0+(T.z-z0)*(s<dz?s/(dz||1):1)};// out: across first, then along; back the other way round
    if(T.t<W.up)leg(T.t<W.go?e(0,W.go,T.t):1,T.a);else{const q=e(W.up,W.back,T.t);leg(1-q,T.b);if(T.off){x-=T.off[0]*q;z-=T.off[1]*q}}/* the middle of the load goes over the hopper, not the middle of the claw */const low=T.y+HEAD;
    if(T.t<W.go)y=wrist+(TOP-.3-wrist)*Math.min(1,dt*4);else if(T.t<W.at)y=TOP-.3+(low-TOP+.3)*e(W.go,W.at-.3,T.t);else if(T.t<W.up)y=low+(TOP-low)*e(W.at+.3,W.up,T.t);else if(T.t<W.back)y=TOP;else if(!T.done)y=TOP+(/* it stops well above the hopper */Math.min(TOP,RIM_Y+OPEN+HEAD+(T.H||.8))-TOP)*e(W.back,W.low,T.t);
    // its arms take the measure of the crates before it comes down on them
    if(T.t>=W.go-.4&&T.t<W.at&&!T.B){const L=C.look(c.lv||1,T).map(id=>K.ids.get(id)).filter(Boolean);T.B=L.length?around4(L,T.x,T.z,T.yaw=square(turnOf(L[0]))):{none:1}}
    if(T.t<W.back)turn=T.yaw||0;if(T.B&&!T.B.none&&!T.got&&T.t<W.up){want=T.B.e;wf=T.B.f;wd=y-T.B.lo+.02;wd=Math.min(wd,HEAD+T.B.H+.02)}if(T.got&&!T.done){want=null}
    hold=load.length>0||T.t>W.at-.28&&T.t<W.at+.1;calm=T.t>W.go&&T.t<W.at+.35?9:T.t>W.back?7:(load.length?1.2:1.4)*Math.max(1,val('motor')/4)}
   grip+=((hold?1:0)-grip)*(1-Math.exp(-dt*14));yaw+=(turn-yaw)*(1-Math.exp(-dt*2.2));
   // with nothing to take the hooks stand open
   splay+=((want&&want===wf&&!load.length?.5:0)-splay)*(1-Math.exp(-dt*5));
   if(want){const k=1-Math.exp(-dt*6);for(let i=0;i<4;i++){ext[i]+=(want[i]-ext[i])*k;foot[i]+=(wf[i]-foot[i])*k}deep+=(wd-deep)*k}
   // the carriage is pulled along softly, so that it takes the corner in a curve
   // two of them never hang in the same place: the one that has to give way passes the other in a bow. On which side it does is settled when they meet
   {const me=c.rank;let X=0,Z=0;if(me<3)for(const k of P.cranes)if(k!==c&&k.g.visible){let a=x-k.at.x,b=z-k.at.z;const d=Math.hypot(a,b),R=3.5;if(d>R+.4||me>k.rank||me===k.rank&&no<k.no){dodge.delete(k);continue}
      let w=dodge.get(k);if(!w){const va=Math.abs(a-(top.x-k.at.x)),vb=Math.abs(b-(top.z-k.at.z));dodge.set(k,w=vb>va?[1,1]:[0,Math.abs(b)>.2?Math.sign(b):no&1?1:-1])}
      if(w[0]){const n=R*(1-Math.min(1,b*b/R/R));if(a<n)X=Math.max(X,n-a)}else{const n=R*(1-Math.min(1,a*a/R/R));if(b*w[1]<n)Z=clamp(k.at.z+n*w[1],-20.5,20.5)-z}}
    const f=me>2?9:6;bow.u+=((X-bow.x)*f*f-2*f*bow.u)*dt;bow.v+=((Z-bow.z)*f*f-2*f*bow.v)*dt;bow.x+=bow.u*dt;bow.z+=bow.v*dt;if(!man){x+=bow.x;z+=bow.z}}
   {const k=1-Math.exp(-dt*2.8*Math.sqrt(Math.max(1,val('motor')/4)));x=top.x+(x-top.x)*k;z=top.z+(z-top.z)*k}
   // the claw hangs from the wrist, and the arm gives
   wrist=y;/* the faster the motor, the more gently it pulls away for its speed */const soft=Math.min(1,5/val('motor')),l=GIVE,vx=(x-top.x)/dt,vz=(z-top.z)/dt,ax=clamp((vx-top.vx)/dt,-30,30),az=clamp((vz-top.vz)/dt,-30,30);Object.assign(top,{x,z,vx,vz});
   const m=l*.62,far=(sw.x*sw.x+sw.z*sw.z)/(m*m),pull=9.81/l*(1+far*far*5);sw.vx+=(-pull*sw.x-ax*soft-sw.vx*calm)*dt;sw.vz+=(-pull*sw.z-az*soft-sw.vz*calm)*dt;sw.x+=sw.vx*dt;sw.z+=sw.vz*dt;const r=Math.hypot(sw.x,sw.z);if(r>m){sw.x*=m/r;sw.z*=m/r;sw.vx*=.8;sw.vz*=.8}
   pos.set(x+sw.x,y+l-Math.sqrt(l*l-sw.x*sw.x-sw.z*sw.z),z+sw.z);rot.setFromEuler(E0.set(-Math.asin(clamp(sw.z/l,-1,1)),0,Math.asin(clamp(sw.x/l,-1,1)))).multiply(Q0.setFromAxisAngle(UPV,yaw));
   c.roll(dt);
   for(let i=load.length;i--;){const{b,p,q}=load[i];if(K.ids.get(b.nid)!==b||!b.b){load.splice(i,1);continue}b.b.setNextKinematicTranslation(V0.copy(p).applyQuaternion(rot).add(pos));b.b.setNextKinematicRotation(Q1.copy(rot).multiply(q))}},
  /** the shoulder never leaves the rails: it runs along one (on 0) or over a cross rail to another one (on 1), and the arm reaches for what is beside it.
      At the end of a trip it is on its way to the rail that it will need */
  roll(dt){const b=base,wx=clamp(pos.x-sw.x+OFF,-64.4,-1.6),z=clamp(top.z,-21,21),goal=trip?trip.t<trip.P.up?trip.z:trip.b:man?z:rest(no),c=near(CROSS,b.x),vm=val('motor')*3+3,fast=Math.max(1,(val('motor')/5)**1.4);
   if(Math.hypot(wx-b.x,z-b.z)>12){b.on=0;b.z=near(RAILS,z);b.x=wx;b.v=0;b.c=null;return}
   const there=Math.abs(b.x-c)<.02,far=Math.abs(b.z-z)>1.95;if(!b.on&&there&&(far||Math.abs(b.z-z)>.3&&Math.abs(wx-c)<1.5)){b.on=1;b.x=c;b.c=null}let to;
   if(b.on){if(Math.abs(wx-c)<1.4&&(man||Math.abs(goal-z)>2.4))to=z;// it goes along with the claw
     else{const g=Math.abs(goal-z)<2.4?goal:z;to=near(RAILS.filter(r=>Math.abs(r-g)<1.8),man?b.z:g);if(Math.abs(b.z-to)<.03){b.z=to;b.on=0;return}}}
   // the cross rail on the shortest way there; it stays with its choice
   else if(far)to=b.c??=!man?CROSS[0]:CROSS.reduce((p,q)=>Math.abs(q-b.x)+Math.abs(q-wx)*.6<Math.abs(p-b.x)+Math.abs(p-wx)*.6?q:p);else{b.c=null;to=wx}
   const k=b.on?'z':'x',e=to-b[k],want=Math.sign(e)*Math.min(vm,Math.sqrt(50*fast*Math.abs(e)),Math.abs(e)*14*Math.sqrt(fast));if(b.k!==k){b.k=k;b.v=0}b.v+=clamp(want-b.v,-45*fast*dt,45*fast*dt);const n=b.v*dt;if(Math.abs(e)<.03&&Math.abs(b.v)<2||e*n>0&&Math.abs(n)>Math.abs(e)&&Math.abs(b.v)<2){b[k]=to;b.v*=.8}else b[k]+=n},
  step(dt){const n=no<val('crane')?val('claw'):0;c.lv=n;if(man){if(!n){drop();man=null;by=0}return}if(trip){const T=trip;T.t+=dt;if(!T.done&&T.t>T.P.q&&T.t-dt<=T.P.q&&taken(T)){T.t=T.P.q;T.hold=(T.hold||0)+dt}if(C.lead()){if(!T.asked&&T.t>=T.P.at){T.asked=true;const L=C.pick(n,T);T.u=L.reduce((s,id)=>s+C.unitsAt(id),0);C.tellGrab(no,L);c.grab(L)}
     const late=T.P.let;if(!T.done&&T.t>=late){if(!load.length||P.list[T.to].room(T.u||0)){T.u=0;c.release();C.tellRelease(no)}else T.t=late}}
    else if(!T.done&&T.t>=T.P.let&&T.t<T.P.back+6)T.t=Math.min(T.t,T.P.let+.01);
    if(T.done&&T.t>=T.P.end)trip=null;else if(T.t>90){drop();trip=null}return}
   if(!n||!C.lead()||(wait-=dt)>0)return;const own=P.list[rowOf(no)],m=own.lv&&own.load+own.due<own.cap*.5?own:P.least();/* a crate of the kind it takes holds some ninety pieces at most */if(m.load+m.due+n*90>m.cap){wait=1;return}
   const t=C.target(no,P.cranes,m.z);if(!t){wait=t===0?.4:3;return}wait=.1;c.start(t.x,t.z,t.y,m.row,t.id);C.tellGo(no,t.x,t.z,t.y,m.row)},
  draw(dt,t){const vis=no<val('crane')&&P.lv>0||!!trip||!!man;if(vis&&!built){built=true;make()}g.visible=vis;if(!vis)return;
   turn2(dt);plat.position.set(base.x,ROOF,base.z);plat.rotation.y=0;tur.rotation.y=base.a;claw.position.copy(pos);claw.quaternion.copy(rot);cone.material.uniforms.o.value=trip||man?.10:.035;beacon.emissiveIntensity=trip||man?(t*1.6%1<.25?9:.2):.2;
   bend();const o=(1-grip)*.035,n=deep-.26,q=Math.min(1,n/.52);
   jaws.forEach((j,e)=>{const i=e*2,r=ext[i]+o,R=[e?ext[3]:ext[1],e?ext[1]:ext[3]],xs=[Math.max(.10,R[0]-.10),-Math.max(.10,R[1]-.10)];j.g.position.z=r;beams[e].scale.z=Math.max(.05,r-.10);j.bar.scale.x=xs[0]-xs[1]+.20;j.bar.position.x=(xs[0]+xs[1])/2;
    j.hooks.forEach((h,k)=>{h.g.position.set(xs[k],-.215+.215*Math.cos(splay)-.055*Math.sin(splay),.055-.055*Math.cos(splay)-.215*Math.sin(splay));h.g.rotation.x=-splay;h.leg.scale.y=Math.max(.05,n);h.tube.scale.y=Math.max(.05,Math.min(n-.02,.10+n*.45));h.foot.position.y=-deep;h.foot.scale.y=q;h.lip.rotation.x=(1-grip)*HP;h.lip.scale.z=Math.max(.12,Math.min(.6,r-foot[i]+.13))})})}};
 /** where the elbow points: across the direction of the arm, away from the walls. It turns softly */
 const turn2=dt=>{const dx=pos.x-base.x,dz=pos.z-base.z;if(base.z>16)base.side=-1;else if(base.z<11)base.side=1;if(dx*dx+dz*dz>.09)base.w=Math.atan2(dz*base.side,-dx*base.side);if(base.w==null)base.w=0;let d=base.w-base.a;d=Math.atan2(Math.sin(d),Math.cos(d));base.a+=d*(1-Math.exp(-Math.min(dt,.1)*5))};
 /** where the joints are: the elbow lies in the plane through the shoulder and the wrist, to the side that turn2 says */
 const S=new THREE.Vector3(),W=new THREE.Vector3(),E=new THREE.Vector3(),D=new THREE.Vector3(),N=new THREE.Vector3(),X=new THREE.Vector3(),F=new THREE.Vector3(),MB=new THREE.Matrix4();
 const aim=(g,at,to)=>{D.copy(to).sub(at).normalize();F.crossVectors(N,D);g.position.copy(at);g.quaternion.setFromRotationMatrix(MB.makeBasis(N,D,F))},on=(g,x,y,z,v)=>v.set(x,y,z).applyQuaternion(g.quaternion).add(g.position);
 const bend=()=>{S.set(base.x,SHY,base.z);const ex=Math.sin(base.a),ez=Math.cos(base.a);W.set(0,.08,0).applyQuaternion(rot).add(pos);D.copy(W).sub(S);const d=D.length(),l=Math.max(LINK,d*.525),h=Math.sqrt(Math.max(.01,l*l-d*d/4));D.divideScalar(d);X.set(ex,-.12,ez);X.addScaledVector(D,-X.dot(D)).normalize();E.copy(S).add(W).multiplyScalar(.5).addScaledVector(X,h);N.crossVectors(D,X).normalize();
  aim(arm1,S,E);aim(arm2,W,E);for(const L of[upper,fore]){const k=(l-LINK)/2;L[0].position.y=k;L[1].position.y=k*2}
  // the pistons: from the turret to the upper half, and across the elbow
  rods.forEach(([rod,barrel],i)=>{const s=i%2?-1:1;if(i<2){A.set(base.x+ex*.62+s*.23*ez,SHY+.13,base.z+ez*.62-s*.23*ex);on(arm1,s*.21,.84,0,B)}else{on(arm1,s*.21,.98,-.02,A);on(arm2,s*.19,.92,0,B)}line(rod,A,B);line(barrel,A,B);barrel.scale.y=Math.min(barrel.scale.y*.62,.62)});
  };
 const shape=(B,k)=>{for(let i=0;i<4;i++){ext[i]+=(B.e[i]-ext[i])*k;foot[i]+=(B.f[i]-foot[i])*k}deep+=(pos.y-B.lo+.02-deep)*k};
 const line=(m,a,b)=>{const d=b.clone().sub(a),l=d.length()||1e-3;m.position.copy(a);m.quaternion.setFromUnitVectors(UPV,d.divideScalar(l));m.scale.set(1,l,1)};
 function make(){const Y=M.yellow,bx=(x,y,z,a,b,c,r=.012)=>muv(cbox(a,b,c,r)).translate(x,y,z),mesh=(L,m,p)=>{const e=new THREE.Mesh(mergeGeometries(L.map(q=>q.index?q.toNonIndexed():q)),m);e.castShadow=e.receiveShadow=true;p.add(e);return e},pin=(r,l,x,y,z,n=28)=>cylG(r,r,l,n).rotateZ(HP).translate(x,y,z),ring=(r,y,x=0,z=0)=>[0,1,2,3,4,5,6,7].map(i=>cylG(.011,.011,.02,6).translate(x+Math.cos(i*TAU/8)*r,y,z+Math.sin(i*TAU/8)*r)),
   side=(r,x,y=0,z=0)=>[0,1,2,3,4,5,6,7].map(i=>cylG(.011,.011,.02,6).rotateZ(HP).translate(x,y+Math.cos(i*TAU/8)*r,z+Math.sin(i*TAU/8)*r)),plateG=(P,t,x,holes=[])=>{const h=new THREE.Shape(P.map(p=>new THREE.Vector2(...p)));for(const[u,v,r]of holes){const q=new THREE.Path();q.absarc(u,v,r,0,TAU,true);h.holes.push(q)}return muv(new THREE.ExtrudeGeometry(h,{depth:t,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:14}).translate(0,0,-t/2).rotateY(-HP).translate(x,0,0))},hose=(P,r,m,p)=>mesh([muv(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(v=>new THREE.Vector3(...v))),28,r,8))],m,p);
  // ---- the carriage: a small trolley with wheels at its corners, so that it fits on the rails both ways; under it a turret for the shoulder, with a lamp on its back
  tur=new THREE.Group();plat.add(tur);const four=f=>[-1,1].flatMap(p=>[-1,1].flatMap(q=>f(p,q)));
  mesh([bx(0,.055,0,.52,.05,.52,.012),...four((p,q)=>[bx(p*.205,.15,q*.205,.075,.17,.075,.008)])],Y,plat);mesh([cylG(.17,.17,.09,28).translate(0,.0,0),...four((p,q)=>[cylG(.035,.035,.05,14).rotateX(HP).translate(p*.19,.195,q*.095),cylG(.035,.035,.05,14).rotateZ(HP).translate(p*.095,.195,q*.19)])],M.gun,plat);
  mesh([cylG(.27,.30,.10,36).translate(0,-.10,0),bx(0,-.10,.34,.36,.12,.62,.02),bx(0,-.10,-.36,.34,.14,.30,.02)],Y,tur);mesh([cylG(.235,.235,.12,36).translate(0,-.19,0),...ring(.265,-.155),...[-1,1].map(q=>pin(.05,.07,q*.23,-.19,.62))],M.gun,tur);mesh([bx(-.02,-.12,-.60,.30,.20,.24,.02),...Array.from({length:6},(_,i)=>bx(-.02,-.12,-.50-i*.036,.32,.17,.012,.003))],M.black,tur);
  mesh([bx(0,-.055,-.78,.10,.05,.30,.006),cylG(.115,.115,.05,24).translate(0,-.075,-.92)],M.gun,tur);mesh([cylG(.125,.18,.09,28).translate(0,-.135,-.92)],Y,tur);
  {const big=tex(cv(1024,192,q=>{text(q,NAME[no],512,100,150,'#1a1812',{font:STEN,wt:400,mw:1000})}),true);for(const q of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.52,.0975),new THREE.MeshStandardMaterial({map:big,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));p.userData.q=q;beams.push(p)}}
  beacon=new THREE.MeshStandardMaterial({color:0x2a1608,emissive:0xff8a1e,emissiveIntensity:.1});const eye=new THREE.MeshStandardMaterial({color:0x202020,emissive:0xfff0d0,emissiveIntensity:5});mesh([new THREE.SphereGeometry(.045,16,10).translate(.24,-.06,-.42)],beacon,tur);mesh([cylG(.15,.15,.012,24).translate(0,-.182,-.92)],eye,tur);
  cone=new THREE.Mesh(new THREE.CylinderGeometry(.5,3.1,6,40,1,true).translate(0,-3.20,-.92),coneMat(0xffe2b8,.10));tur.add(cone);g.add(plat);
  // ---- the upper half: two cheeks with webs between them, black motors at the shoulder and the elbow
  arm1=new THREE.Group();arm2=new THREE.Group();g.add(arm1,arm2);const cheek=[[-.17,-.10],[-.10,-.18],[.10,-.18],[.17,-.10],[.175,.20],[.135,.50],[.135,.95],[.165,1.18],[.13,1.28],[-.13,1.28],[-.165,1.18],[-.135,.95],[-.135,.50],[-.175,.20]].map(p=>[p[0],p[1]]);
  mesh([plateG(cheek,.035,.145,[[0,.40,.062],[0,.66,.062],[0,.92,.05]]),plateG(cheek,.035,-.145,[[0,.40,.062],[0,.66,.062],[0,.92,.05]]),bx(0,.24,.12,.26,.16,.03),bx(0,.24,-.12,.26,.16,.03),bx(0,1.14,.125,.26,.18,.03),bx(0,1.14,-.125,.26,.18,.03),pin(.20,.25,0,0,0,32)],Y,arm1);
  mesh([pin(.135,.10,.20,0,0,32),pin(.135,.10,-.20,0,0,32),pin(.085,.03,.262,0,0),pin(.085,.03,-.262,0,0),...side(.112,.255),...side(.112,-.255),...[.84,.98].map(y=>pin(.030,.47,0,y,0,14))],M.black,arm1);mesh([bx(.0,-.06,-.27,.20,.20,.20,.03),bx(0,-.06,-.40,.16,.16,.08,.02)],M.black,arm1);
  hose([[.09,-.05,-.22],[.10,.18,-.24],[.09,.55,-.17],[.10,1.0,-.18],[.05,1.24,-.15]],.017,M.rubber,arm1);hose([[-.08,-.05,-.22],[-.09,.22,-.23],[-.07,.6,-.165],[-.08,1.05,-.175],[-.04,1.24,-.15]],.017,M.rubber,arm1);
  // what slides out of it, two stages, and the elbow at the very end
  const slide=(p,L,a,b,ends)=>{const s1=new THREE.Group(),s2=new THREE.Group();p.add(s1,s2);L.push(s1,s2);mesh(a.g,a.m,s1);mesh(a.c,a.cm,s1);mesh(b.g,b.m,s2);ends(s2)};
  slide(arm1,upper,{g:[bx(0,.68,0,.225,1.24,.19,.012)],m:M.dirtySteel,c:[bx(0,1.27,0,.25,.06,.215,.01)],cm:Y},{g:[bx(0,.70,0,.165,1.30,.135,.01)],m:M.chrome},p=>{mesh([pin(.165,.30,0,LINK,0,32),bx(0,LINK-.13,0,.20,.14,.20,.02)],Y,p);mesh([pin(.115,.09,.19,LINK,0,30),pin(.115,.09,-.19,LINK,0,30),...side(.094,.238,LINK),...side(.094,-.238,LINK),bx(0,LINK+.20,.02,.15,.20,.17,.025)],M.black,p)});
  // ---- the lower half: a round barrel with collars; it starts at the wrist
  mesh([cylG(.150,.125,.34,32).translate(0,.36,0),cylG(.150,.150,.70,32).translate(0,.88,0),pin(.125,.24,0,0,0,30),bx(0,.13,0,.17,.22,.19,.03)],Y,arm2);mesh([.20,.545,.60,1.235].map((y,i)=>cylG(.163,.163,i===3?.05:.028,32).translate(0,y,0)),M.dirtySteel,arm2);mesh([pin(.082,.07,.15,0,0),pin(.082,.07,-.15,0,0),...side(.066,.19),...side(.066,-.19),pin(.030,.42,0,.92,0,14),cylG(.156,.156,.09,32).translate(0,.70,0)],M.black,arm2);
  beams.splice(0).forEach(p=>{p.position.set(p.userData.q*.153,.98,0);p.rotation.set(0,p.userData.q*HP,0);p.rotateZ(HP);p.scale.set(.62,.62,1);arm2.add(p)});
  slide(arm2,fore,{g:[cylG(.118,.118,1.24,28).translate(0,.66,0)],m:M.dirtySteel,c:[cylG(.132,.132,.06,28).translate(0,1.25,0)],cm:Y},{g:[cylG(.086,.086,1.36,28).translate(0,.72,0)],m:M.chrome},()=>{});
  for(let i=0;i<4;i++){const c=new THREE.Mesh(cylG(.021,.021,1,12).translate(0,.5,0),M.chrome),b=new THREE.Mesh(cylG(.036,.036,1,14).translate(0,.5,0),i<2?M.black:M.gun);for(const m of[c,b]){m.castShadow=true;m.frustumCulled=false;g.add(m)}rods.push([c,b])}
  // ---- the claw: the wrist, a flat frame with racks, and at each end a jaw with two hooks
  mesh([cylG(.135,.155,.13,32).translate(0,-.055,0),bx(0,-.135,0,.44,.035,.40,.01)],Y,claw);mesh([cylG(.165,.165,.03,32).translate(0,-.125,0),...ring(.148,-.105),bx(0,.0,0,.17,.12,.17,.02)],M.black,claw);
  mesh([...[-1,1].map(q=>bx(q*.165,-.20,0,.085,.085,.74,.008)),...[-1,1].map(q=>bx(0,-.20,q*.33,.42,.07,.07,.008)),bx(0,-.175,0,.27,.02,.60,.004)],M.gun,claw);mesh([-1,1].flatMap(q=>Array.from({length:17},(_,i)=>bx(q*.165,-.152,(i-8)*.042,.05,.016,.018,.002))),M.dirtySteel,claw);
  for(const[i,m]of[M.red,M.black,M.blue,M.black,M.black].entries()){const a=(i-2)*.06;hose([[.13,-.02,a*.8],[.24,.06,a],[.29,-.06,a*1.3],[.23,-.165,a*1.6]],.0085,m,claw)}
  const hook=()=>{const P=[[.0,.50],[.052,.50],[.096,.40],[.122,.27],[.116,.13],[.072,.018],[.0,-.026],[-.060,-.030],[-.105,-.006],[-.048,.008],[-.004,.020],[.0,.05]],h=new THREE.Shape();h.moveTo(...P[0]);h.lineTo(...P[1]);h.splineThru(P.slice(2,7).map(p=>new THREE.Vector2(...p)));for(const p of P.slice(7))h.lineTo(...p);h.closePath();return muv(new THREE.ExtrudeGeometry(h,{depth:.115,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2}).translate(0,0,-.0575).rotateY(-HP).translate(0,0,.004))},steel=paint(0x767b7d,{wear:.55,metal:.5}),dark=paint(0x3c4043,{wear:.5,metal:.5});
  for(let e=0;e<2;e++){const a=new THREE.Group(),j=new THREE.Group();a.rotation.y=e*Math.PI;claw.add(a);a.add(j);const b=mesh([-1,1].map(q=>bx(q*.165,-.20,.5,.052,.052,1,.004)),M.dirtySteel,a);b.position.z=.08;beams.push(b);
   const bar=mesh([bx(0,-.215,.045,1,.10,.075,.0)],M.gun,j);mesh([-1,1].map(q=>bx(q*.165,-.20,.03,.13,.13,.10,.012)),M.dirtySteel,j);const hooks=[0,1].map(()=>{const h=new THREE.Group(),part=(L,m,y=0,p=h)=>{const x=mesh(L,m,p);x.position.y=y;return x},foot=new THREE.Group(),lip=new THREE.Group();j.add(h);
     part([bx(0,-.215,.055,.165,.155,.115,.014)],dark);part([pin(.030,.20,0,-.215,.085,16),pin(.045,.03,.10,-.215,.085,16),pin(.045,.03,-.10,-.215,.085,16)],M.chrome);
     const leg=part([bx(0,-.5,.028,.085,1,.036,.004)],steel,-.26),tube=part([bx(0,-.5,.034,.125,1,.052,.006)],dark,-.26);foot.add(lip);h.add(foot);part([hook()],steel,0,foot);part([bx(0,.42,.052,.130,.12,.11,.010)],dark,0,foot);lip.position.set(0,-.012,.02);mesh([bx(0,0,-.5,.095,.022,1,.003)],M.dirtySteel,lip);return{g:h,leg,tube,foot,lip}});
   jaws.push({g:j,bar,hooks})}
  g.add(claw)}
 return c}
