/* The conveyor belts: the main one down the middle aisle, through the gate and over the edge of the sluice, and later one in each side aisle
   that turns at the front of the hall and runs into the main one from the side. They lie flat on the floor, without a rim: everybody walks
   over them, the cart rolls over them and the broom sweeps things onto them. What has come to rest on a belt rides along (it.belt) at the
   same pace on every computer; only the host decides when the belts run and when something has arrived. */
import {THREE,HP,val,clamp,rnd,sr,lit,aside} from './core.js';
import {R,world,PX,PR,M,muv,cv,tex,blots,scuff} from './world.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const X0=-62,XR=3.1,X1=PX-PR+.24,XF=PX-PR-.32,LOW=.05,HIGH=.27,SKIRT=.09,SL=(HIGH-LOW)/(XF-XR),ANG=Math.atan(SL),PIT=.5,EDGE=PX-PR-.42;
/** the side aisles, where their belts turn (between the pillar and the workbench), half their width, and how wide that turn is on the inside */
const ZS=11.1,XC=-4.82,WS=.47,IN=.30;
/** loose junk lies in one layer: at most so many pieces on half a metre of a belt this wide. Pressed cubes do not count */
const CELL=.5,most=w=>Math.round(18*w/.47);
/** yellow, red and blue: the faster, the later in the alphabet */
const TONE=['#d9a21b','#c8391f','#2f86c9'];
/** how high the belt lies */
const top=x=>x<XR?LOW:x>XF?HIGH:LOW+(x-XR)*SL;
export function makeBelt(scene,C){
 const g=new THREE.Group(),riders=new Set(),fell=[],Q=new THREE.Quaternion(),QY=new THREE.Quaternion(),QI=new THREE.Quaternion(),UPV=new THREE.Vector3(0,1,0),ZV=new THREE.Vector3(0,0,1),V=new THREE.Vector3(),KIN=R.RigidBodyType.KinematicPositionBased;g.visible=false;scene.add(g);
 let look='',HW=.47,FW=.56,off=0,pace=0,n=0,scan=0,mov=[],frame=null,lines=[],sticky=false,map,lamps={},mat,bins=[],shed=0;
 // a line: at(s) gives the middle of the belt there, its direction and the angle it has turned by; s is the way from its beginning
 const main={sg:0,get w(){return HW},len:X1-X0,at:s=>[X0+s,0,1,0,0]};
 const side=sg=>{const r=WS+IN,a=XC-r-X0,b=r*HP,z=sg*ZS;return{sg,r,a,b,w:WS,len:a+b+(ZS-r-HW*.5),at(s){if(s<a)return[X0+s,z,1,0,0];if(s<a+b){const t=(s-a)/r;return[XC-r+Math.sin(t)*r,z-sg*r*(1-Math.cos(t)),Math.cos(t),-sg*Math.sin(t),sg*t]}return[XC,z-sg*(r+s-a-b),0,-sg,sg*HP]}}};
 /** the place on a belt: which one, how far along it and how far from its middle (to the right of where it goes) */
 const find=(x,z,m=0)=>{const w=WS+m;if(Math.abs(z)<=HW+m&&x>X0-m&&x<X1+.02)return{l:0,s:x-X0,o:z};
  for(let i=1;i<lines.length;i++){const L=lines[i],{sg,r,a,b}=L,t=z*sg;if(t<HW||x<X0-m||x>XC+w)continue;
   if(x<XC-r){if(Math.abs(t-ZS)<=w)return{l:i,s:x-X0,o:z-sg*ZS};continue}
   if(t<ZS-r){if(Math.abs(x-XC)<=w)return{l:i,s:a+b+(ZS-r-t),o:(x-XC)*sg};continue}
   const cx=x-(XC-r),cz=t-(ZS-r),d=Math.hypot(cx,cz);if(Math.abs(d-r)<=w)return{l:i,s:a+Math.atan2(cx,cz)*r,o:(d-r)*sg}}return null};
 const place=r=>{const L=lines[r.l]||main,[x,z,ux,uz,yaw]=L.at(r.s);return[x-uz*r.o,z+ux*r.o,yaw]};
 const turn=(r,q)=>{QY.setFromAxisAngle(UPV,place(r)[2]);const x=r.l?0:X0+r.s;if(x>XR&&x<XF)QY.premultiply(QI.setFromAxisAngle(ZV,ANG));return QY};
 const o={riders,lv:0,run:false,why:'',g,get pace(){return pace},get FW(){return FW},get HW(){return HW},get lines(){return lines.length},top,find,
  /** on it, or next to it by m */
  on:(x,z,m=0)=>o.lv>0&&!!find(x,z,FW-HW+m),
  /** height of the deck under (x, z), 0 where there is none */
  deck:(x,z)=>o.on(x,z)?top(x):0,
  /** which way it goes there: x and z, and how far from the middle; for the broom */
  flow(x,z,m=0){const f=o.lv>0&&find(x,z,FW-HW+m);if(!f)return null;const[,,ux,uz]=lines[f.l].at(f.s);return{ux,uz,o:f.o,w:lines[f.l].w,nx:-uz,nz:ux}},
  /** how far a cart of this half length is lifted where it crosses */
  hump(x,z,r){if(!o.lv||x<X0-r||x>X1)return 0;const f=(d,w)=>clamp((r+w+SKIRT+.12-d)/.3,0,1);let k=f(Math.abs(z),HW);for(const{sg}of lines)if(sg&&z*sg>0&&x<XC+WS+r)k=Math.max(k,x<XC?f(Math.abs(z*sg-ZS),WS):0,z*sg<ZS+WS?f(Math.abs(x-XC),WS):0);return top(x)*k},
  /** the floor they take up, as rectangles */
  zones(m=0){const w=WS+SKIRT+m,L=[[X0,X1,-FW-m,FW+m]];for(const{sg}of lines)if(sg)L.push([X0,XC+w,sg*ZS-w,sg*ZS+w],[XC-w,XC+w,Math.min(sg*w,sg*ZS),Math.max(sg*w,sg*ZS)]);return o.lv?L:[]},
  /** make it fit the upgrades; true: there is more of it than before */
  set(L){const lv=L.belt||0,k=lv?[L.wide||0,L.sides||0,L.sticky||0].join():'';o.lv=lv;g.visible=lv>0;let more=false;
   if(k!==look){const was=[HW,lines.length,look];look=k;HW=val('wide')/200;FW=HW+SKIRT;sticky=!!L.sticky;for(const b of[...mov.map(m=>m[0]),frame])if(b)world.removeRigidBody(b);mov=[];frame=null;for(const m of[...g.children]){g.remove(m);m.geometry.dispose()}
    if(!lv){o.clear();o.run=false;lines=[];return false}lines=[main,...[-1,1].slice(0,L.sides||0).map(side)];for(const r of[...riders].map(i=>i.belt)){if(!lines[r.l])r.l=0;r.o=clamp(r.o,-lines[r.l].w,lines[r.l].w)}
    aside(909,make);solids();more=!was[2]||HW>was[0]||lines.length>was[1]}
   if(lv)paint(lv<3?0:lv<6?1:2);return more},
  /** it comes to rest on a belt: from now on it belongs to nobody and rides */
  ride(it){const p=it.b.translation(),q=it.b.rotation(),f=find(p.x,p.z,.2);if(!f)return false;it.own=0;it.fix=true;it.tp=it.hp=it.w0=it.d0=null;it.pin=it.wk=0;it.c.setSensor(false);it.b.setBodyType(KIN,true);f.o=clamp(f.o,-lines[f.l].w,lines[f.l].w);f.h=Math.max(0,p.y-top(p.x));Q.set(q.x,q.y,q.z,q.w);f.q=Q.clone().premultiply(turn(f).clone().invert());f.k=1;it.belt=f;riders.add(it);return true},
  said:it=>C.rides(it),
  leave(it){it.belt=null;riders.delete(it)},
  /** is there room at the beginning for a cube of this size? */
  gap(e,l=0){if(!lines[l])return false;for(const i of riders)if(i.belt&&i.belt.l===l&&i.t.cube&&i.belt.s-i.t.edge/2<e+.12)return false;return true},
  clear(){for(const it of riders)it.belt=null;riders.clear();fell.length=0},
  /** before the physics step */
  pre(dt){if(!o.lv)return;const v=val('belt')/100;pace+=((o.run?v:0)-pace)*(1-Math.exp(-dt*(o.run?2.2:7)));if(pace<.004)pace=0;const d=pace*dt;off+=d;if(!d)return;
   // the deck drags along what lies on it: it moves on by one step and is put back again afterwards
   for(const[b,x,z]of mov)b.setNextKinematicTranslation({x:x*d,y:0,z:z*d});
   // a cube that comes from the side stops short of the main belt until there is a gap for it, and the rest of its belt waits behind it; one at a time
   const halt=new Set();if(lines.length>1){let busy=false;const all=[...riders].filter(i=>i.belt&&i.t.cube&&C.items.has(i));for(const i of all)if(i.belt.go)busy=true;
    for(const it of all){const r=it.belt;if(!r.l||r.go||halt.has(r.l))continue;const R=lines[r.l].len-r.s,e=it.t.edge/2;if(R+HW*.5>e+.43+d)continue;
     if(busy||all.some(o=>{const x=o.belt.s-XC+X0,w=e+o.t.edge/2+.06;return!o.belt.l&&x>-w-R&&x<w}))halt.add(r.l);else busy=r.go=true}}
   for(const it of riders){const r=it.belt;if(!r||!C.items.has(it)||it.counted){riders.delete(it);continue}
    const L=lines[r.l];if(halt.has(r.l)){const p=it.b.translation();it.b.setNextKinematicTranslation(p);continue}r.s+=d;if(r.s>=L.len){if(r.l){const[x,z]=place(r);Q.copy(turn(r)).multiply(r.q);r.l=0;r.s=x-X0;r.o=z;r.q.copy(Q);if(r.go){r.go=false;r.mid=true}}else{r.s=L.len;if(C.lead())arrive(it,v);continue}}
    if(r.mid&&!r.l)r.o-=clamp(r.o,-d*.5,d*.5);
    const[x,z]=place(r),p=it.b.translation();
    // the slope and the turns are taken smoothly, whatever else changes
    it.b.setNextKinematicTranslation({x,y:top(x)+r.h,z});if(r.l||x>XR-.1){Q.copy(turn(r)).multiply(r.q);if(!r.l){const c=it.b.rotation();QI.set(c.x,c.y,c.z,c.w);Q.copy(QI.slerp(Q,Math.min(1,dt*9)))}it.b.setNextKinematicRotation(Q)}}},
  /** after it */
  post(dt){if(!o.lv)return;if(pace)for(const[b]of mov)b.setTranslation({x:0,y:0,z:0},false);for(let i=fell.length;i--;){const f=fell[i];if((f[1]-=dt)<0||f[0].counted||!C.items.has(f[0]))fell.splice(i,1)}
   if(++n%4===0){bins=lines.map(l=>new Uint8Array(Math.ceil(l.len/CELL)+1));for(const it of riders){const r=it.belt;if(r&&!it.t.cube&&bins[r.l]){const q=Math.max(0,r.s/CELL|0);if(bins[r.l][q]<250)bins[r.l][q]++}}shed=Math.max(0,shed-.35)}
   if(n%4===0)for(const it of C.items){if(it.belt||it.fix||it.counted||it.held||it.box||!C.auth(it))continue;const p=it.b.translation();if(p.x<X0||p.x>X1-.02||p.y>HIGH+1)continue;const f=find(p.x,p.z,sticky?SKIRT:.03);if(!f)continue;const y=p.y-top(p.x);if(y<-.05||y>.75){it.bq=0;continue}
    const[,,ux,uz]=lines[f.l].at(f.s),v=it.b.linvel(),a=v.x-pace*ux,c=v.z-pace*uz,b=v.y-(!f.l&&p.x>XR&&p.x<XF?pace*SL:0);
    // full here, or lying on top of others: it slides off to the side
    if(a*a+c*c<1.2&&b*b<.8&&!it.t.cube&&y<.75){const q=bins[f.l],k=Math.max(0,f.s/CELL|0);if(q[k]>=most(lines[f.l].w)||y-low(it)>.12){it.bq=0;const s=f.o||it.t.id%2-.5,e=Math.sign(s)*1.7;it.b.setLinvel({x:pace*ux-uz*e,y:.75,z:pace*uz+ux*e},true);if((shed+=.12)>9){shed=-60;C.heap?.()}continue}}
    // glue: what touches it stays where it is
    if(sticky&&v.y<1&&y<it.t.R+.05&&y-low(it)<.035){if(o.ride(it)){bins[f.l][Math.max(0,f.s/CELL|0)]++;C.rides(it)}continue}
    if(it.b.isSleeping()||a*a+b*b+c*c<.07){if((it.bq=(it.bq||0)+1)>2){it.bq=0;if(o.ride(it)){if(!it.t.cube)bins[f.l][Math.max(0,f.s/CELL|0)]++;C.rides(it)}}}
    else{it.bq=0;
     // the rubber grips: whatever touches it soon stops rolling, and is drawn a little to the middle
     if(y<it.t.R+.12&&v.y<1){const k=.72,e=-f.o*.12;it.b.setLinvel({x:pace*ux+a*k-uz*e,y:v.y,z:pace*uz+c*k+ux*e},true);const w=it.b.angvel();it.b.setAngvel({x:w.x*k,y:w.y*k,z:w.z*k},true)}}}
   if(C.lead()&&--scan<0){scan=9;const w=C.blocked()?'crate':C.busy()?'busy':C.room()<=fell.reduce((n,f)=>n+(f[0].t.room||1),0)?'full':'';if((w==='')!==o.run||w!==o.why){o.state(w);C.tell(w)}}},
  state(w){const was=o.run;o.why=w;o.run=!w;if(o.lv&&was!==o.run)C.switched(o.run,w)},
  draw(dt,t){if(!o.lv)return;map.offset.y=(off/PIT)%1;
   lamps.run.emissiveIntensity=o.run?2.6:.05;lamps.stop.emissiveIntensity=o.run?.05:o.why==='crate'?(Math.sin(t*9)>0?6:.3):2.4}};
 /** how far its lowest point is below its middle */
 const low=it=>{const q=it.b.rotation(),t=it.t;Q.set(q.x,q.y,q.z,q.w);let m=0;if(t.pts)for(let i=0;i<t.pts.length;i+=3){const y=V.set(t.pts[i],t.pts[i+1],t.pts[i+2]).applyQuaternion(Q).y;if(y<m)m=y}else{V.set(...t.half);const e=new THREE.Matrix4().makeRotationFromQuaternion(Q).elements;m=-(Math.abs(e[1])*V.x+Math.abs(e[5])*V.y+Math.abs(e[9])*V.z)}return-m};
 const arrive=(it,v)=>{o.leave(it);C.claim(it);it.fix=false;it.b.setBodyType(R.RigidBodyType.Dynamic,true);it.b.setLinvel({x:Math.max(.9,v)+.35,y:0,z:rnd(-.25,.25)},true);it.b.setAngvel({x:rnd(-1,1),y:rnd(-1,1),z:-3},true);it.far=null;fell.push([it,2.5])};
 /** x, how far out and how high the foot of the main belt's sides is */
 const foot=()=>[[X0,FW,0],[XR,FW,0],[XF-.1,FW+.10,0],[EDGE,FW+.12,0]];
 const solids=()=>{const D=R.ColliderDesc,kin=(x,z)=>{const b=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased());mov.push([b,x,z]);return b},co=(x,y,z,a,b,c,r,fr=1.3)=>{const d=D.cuboid(a/2,b/2,c/2).setTranslation(x,y,z).setFriction(fr);if(r)d.setRotation({x:0,y:0,z:Math.sin(r/2),w:Math.cos(r/2)});return d},ahead=kin(1,0),mk=(d,b=ahead)=>world.createCollider(d,b);
  frame=world.createRigidBody(R.RigidBodyDesc.fixed());const hull=(q,fr=.5)=>world.createCollider(D.convexHull(new Float32Array(q)).setFriction(fr),frame);
  mk(co((X0+XR)/2,LOW-.06,0,XR-X0,.12,HW*2));const L=(XF-XR)/Math.cos(ANG),mx=(XR+XF)/2,my=(LOW+HIGH)/2;mk(co(mx+Math.sin(ANG)*.06,my-Math.cos(ANG)*.06,0,L+.03,.12,HW*2,ANG));mk(co((XF+X1)/2,HIGH-.06,0,X1-XF+.06,.12,HW*2));
  for(const s of[-1,1]){const w=([x,z,y])=>[x,top(x),s*(HW+.002),x,y,s*z,x,-.1,s*(HW+.002)],[a,b,c,d]=foot().map(w);hull([...a,...b]);hull([...b,...c]);hull([...c,...d]);world.createCollider(co((EDGE+X1)/2,HIGH-.06,s*(HW+FW)/2,X1-EDGE,.12,FW-HW,0,.5),frame)}
  for(const l of lines){const FS=WS+SKIRT;if(!l.sg)continue;const e=l.a+l.b,z=l.sg*ZS,s1=e+ZS-l.r-HW,zc=l.sg*(HW+ZS-l.r)/2,lz=ZS-l.r-HW;mk(co(X0+l.a/2,LOW-.06,z,l.a,.12,WS*2));mk(co(XC,LOW-.06,zc,WS*2,.12,lz),kin(0,-l.sg));
   const cut=(s,w,y)=>{const[x,z,ux,uz]=l.at(s);return[x-uz*w,y,z+ux*w]},piece=(s,t)=>{for(const k of[-1,1])hull([...cut(s,k*WS,LOW),...cut(s,k*FS,0),...cut(s,k*WS,-.1),...cut(t,k*WS,LOW),...cut(t,k*FS,0),...cut(t,k*WS,-.1)])};
   piece(0,l.a);piece(e,s1);const N=6;for(let i=0;i<N;i++){const s=l.a+l.b*i/N,t=l.a+l.b*(i+1)/N;piece(s,t);hull([...cut(s,-WS,LOW),...cut(s,WS,LOW),...cut(t,-WS,LOW),...cut(t,WS,LOW),...cut(s,-WS,-.1),...cut(s,WS,-.1),...cut(t,-WS,-.1),...cut(t,WS,-.1)],.9)}}};
 let c,arrow,wear,glue,rub,tone='';const w=512,h=272;
 /** dark, dusty rubber with one arrow after the other pointing at the sluice; glue makes it dark and shiny */
 const paint=n=>{const k=n+'/'+sticky;if(k===tone)return;tone=k;const a=arrow.getContext('2d'),q=c.getContext('2d');a.globalCompositeOperation='source-over';a.clearRect(0,0,w,h);a.fillStyle=TONE[n];a.setTransform(1,0,0,-1,0,h);a.beginPath();const T=h*.16,m=w*.17,k1=h*.42,t=h*.27;a.moveTo(w/2,T);a.lineTo(w-m,T+k1);a.lineTo(w-m,T+k1+t);a.lineTo(w/2,T+t);a.lineTo(m,T+k1+t);a.lineTo(m,T+k1);a.closePath();a.fill();a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='destination-out';a.drawImage(rub,0,0);q.drawImage(wear,0,0);q.globalAlpha=.88;q.drawImage(arrow,0,0);q.globalAlpha=1;if(sticky)q.drawImage(glue,0,0);map.needsUpdate=true;mat.roughness=sticky?.30:.84};
 const canvases=()=>{c=cv(w,h,()=>{});arrow=cv(w,h,()=>{});map=tex(c,true);
  wear=cv(w,h,q=>{q.fillStyle='#3d3b39';q.fillRect(0,0,w,h);for(let i=0;i<2600;i++){q.fillStyle=`rgba(${i%3?'14,13,12':'150,142,128'},${sr(.03,.15)})`;q.fillRect(sr(0,w),sr(0,h),sr(1,3),sr(1,12))}blots(q,w,h,8,'rgba(12,10,8,.35)',20,80);blots(q,w,h,5,'rgba(160,140,108,.14)',30,90);scuff(q,w,h,34,'rgba(180,170,150,.3)');q.fillStyle='rgba(8,8,8,.5)';q.fillRect(0,0,w,3)});
  rub=cv(w,h,q=>{for(let i=0;i<900;i++){q.fillStyle=`rgba(0,0,0,${sr(.15,.8)})`;q.fillRect(sr(0,w),sr(0,h),sr(1,7),sr(1,5))}scuff(q,w,h,60,'#000')});
  // strings and puddles of something yellow from a bucket
  glue=cv(w,h,q=>{q.fillStyle='rgba(60,42,8,.28)';q.fillRect(0,0,w,h);for(let i=0;i<34;i++){const x=sr(0,w),y=sr(20,h-20),r=sr(4,26);q.fillStyle=`rgba(${sr(170,215)|0},${sr(125,160)|0},40,${sr(.25,.5)})`;q.beginPath();q.ellipse(x,y,r*sr(.8,2),Math.min(r*.7,18),sr(-.5,.5),0,7);q.fill();q.fillStyle='rgba(255,236,170,.4)';q.beginPath();q.ellipse(x-r*.3,y-r*.2,r*.25,r*.12,0,0,7);q.fill()}});
  mat=lit(new THREE.MeshStandardMaterial({map,roughness:.84}),{alb:[.07,.065,.06]});for(const[k,e]of[['run',0x35ff66],['stop',0xff2a14]])lamps[k]=new THREE.MeshStandardMaterial({color:0x201c18,emissive:e,emissiveIntensity:.1,roughness:.35})};
 function make(){if(!mat)canvases();
  // steel skirts slope from the rubber down to the floor, so there is no edge to trip over
  const P=[],tri=(a,b,c)=>P.push(...a,...b,...c),quad=(a,b,c,d,f)=>f?(tri(a,b,c),tri(a,c,d)):(tri(a,c,b),tri(a,d,c)),B=.215,RP=[],RU=[],lp={run:[],stop:[]};
  const strip=(a,b,c,d,s,t)=>{const push=(p,u,v)=>{RP.push(...p);RU.push(u,-v/PIT)};push(a,0,s);push(b,1,s);push(d,1,t);push(a,0,s);push(d,1,t);push(c,0,t)};
  for(const s of[-1,1]){const f=s>0,F=foot().flatMap((p,i)=>{if(i)return[p];const L=[];for(let x=X0;x<XR-1;x+=4)L.push([x,FW,0]);return L}),t=x=>[x,top(x),s*HW],o=([x,z,y])=>[x,y,s*z];
   for(let i=1;i<F.length;i++)quad(t(F[i-1][0]),o(F[i-1]),o(F[i]),t(F[i][0]),f);
   const E=EDGE;quad([E,HIGH,s*HW],[E,HIGH,s*FW],[X1,HIGH,s*FW],[X1,HIGH,s*HW],f);quad([E,HIGH,s*FW],[E,B,s*FW],[X1,B,s*FW],[X1,HIGH,s*FW],f);
   quad([X1,HIGH,s*HW],[X1,HIGH,s*FW],[X1,B,s*FW],[X1,B,s*HW],f);quad([E,HIGH,s*FW],[E,0,s*(FW+.12)],[E,0,s*HW],[E,HIGH,s*HW],!f)}
  tri([EDGE,0,-HW],[EDGE,HIGH,-HW],[EDGE,HIGH,HW]);tri([EDGE,0,-HW],[EDGE,HIGH,HW],[EDGE,0,HW]);
  {const S=[[X0,LOW],[XR,LOW],[XF,HIGH],[X1+.02,HIGH],[X1+.05,HIGH-.02],[X1+.05,HIGH-.05],[X1,HIGH-.055]];let d=0;for(let i=1;i<S.length;i++){const[a,p]=S[i-1],[b,q]=S[i],e=d+Math.hypot(b-a,q-p);strip([a,p,-HW],[a,p,HW],[b,q,-HW],[b,q,HW],d,e);d=e}}
  const at=(l,s,k,y)=>{const[x,z,ux,uz]=l.at(s);return[x-uz*k,y,z+ux*k]};
  for(const l of lines){const W=l.w,F=W+SKIRT; // the beginning slopes down as well
   const p=at(l,0,-W,LOW),q=at(l,0,W,LOW),u=at(l,0,-F,0),v=at(l,0,F,0);u[0]-=SKIRT;v[0]-=SKIRT;tri(p,u,v);tri(p,v,q);tri(p,at(l,0,-F,0),u);tri(q,v,at(l,0,F,0));
   for(let s=2;s<(l.sg?l.len:XR-X0)-.6;s+=4.5)for(const k of[-1,1])for(const[c,e]of[['run',-.04],['stop',.04]]){const[x,,z]=at(l,s+e,k*(W+F)/2,0);lp[c].push(new THREE.SphereGeometry(.015,12,8).scale(1,.55,1).translate(x,LOW*.52,z))}
   if(!l.sg)continue;const S=[],e=l.a+l.b,z=e+ZS-l.r-HW;for(let s=0;s<l.a-1;s+=4)S.push(s);for(let i=0;i<=14;i++)S.push(l.a+l.b*i/14);for(let s=e+2;s<z-1;s+=2)S.push(s);S.push(z);
   for(let i=1;i<S.length;i++){const[s,t]=[S[i-1],S[i]];strip(at(l,s,-W,LOW),at(l,s,W,LOW),at(l,t,-W,LOW),at(l,t,W,LOW),s,t);quad(at(l,s,W,LOW),at(l,s,F,0),at(l,t,F,0),at(l,t,W,LOW),true);quad(at(l,s,-W,LOW),at(l,s,-F,0),at(l,t,-F,0),at(l,t,-W,LOW),false)}}
  const add=(q,m)=>{const e=new THREE.Mesh(q,m);e.castShadow=m===M.dirtySteel;e.receiveShadow=true;g.add(e);return e},geo=(p,u)=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(u)q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));q.computeVertexNormals();return q};
  add(muv(geo(P)),M.dirtySteel);add(geo(RP,RU),mat);for(const k in lp)add(mergeGeometries(lp[k]),lamps[k])}
 return o}
