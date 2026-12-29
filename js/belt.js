/* The conveyor belts: the main one down the middle aisle, through the gate and into the sluice, and later one in each side aisle that turns
   at the front of the hall and runs into the main one from the side. They run below the floor, in a channel about as deep as a small crate is
   high: without a rim, so that junk can be poured and swept straight in; whoever walks across takes one step down and one up, and the cart rolls
   over it. The floor, its paint and the rim of the sluice are not drawn where the channel is (CUT in js/core.js), and their solid pieces are
   exchanged here (floors in js/world.js). What has come to rest on a belt rides along (it.belt) at the
   same pace on every computer; only the host decides when the belts run and when something has arrived. */
import {THREE,HP,val,clamp,rnd,sr,lit,aside,U,DITCH} from './core.js';
import {R,world,PX,PR,RIM,ZA,ZW,XW,M,muv,cv,tex,blots,scuff,floors,notch,floorWords} from './world.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/** where the belts begin and end, how high the rubber lies, the side aisles, where their belts turn (between the pillar and the workbench), half their width; and how wide that turn is on the inside */
const {x0:X0,x1:X1,y:LOW,zs:ZS,xc:XC,ws:WS}=DITCH,IN=DITCH.r-WS,PIT=.5;
/** the steel edge that lies flush in the floor; where the channel goes through the rim of the sluice its walls are as high as that rim (from x EDGE on) */
const LIP=.055,UP=.007,EDGE=PX-PR-.49,HEAD=RIM+.014,CHEEK=.05,UND=LOW-.1;
/** loose junk fills the channel and no more: at most so many pieces on half a metre of a belt this wide, and so high over the rubber. Pressed cubes do not count */
const CELL=.5,most=w=>Math.round(68*w/.47),pile=.42;
/** yellow, red and blue: the faster, the later in the alphabet */
const TONE=['#d9a21b','#c8391f','#2f86c9'];
/** how high the belt lies */
const top=()=>LOW;
export function makeBelt(scene,C){
 const g=new THREE.Group(),riders=new Set(),fell=[],Q=new THREE.Quaternion(),QY=new THREE.Quaternion(),UPV=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),KIN=R.RigidBodyType.KinematicPositionBased;g.visible=false;scene.add(g);
 let look='',HW=.47,off=0,pace=0,n=0,scan=0,mov=[],frame=null,lines=[],map,lamps={},mat,bins=[],shed=0;
 // a line: at(s) gives the middle of the belt there, its direction and the angle it has turned by; s is the way from its beginning
 const main={sg:0,get w(){return HW},len:X1-X0,at:s=>[X0+s,0,1,0,0]};
 const side=sg=>{const r=WS+IN,a=XC-r-X0,b=r*HP,z=sg*ZS;return{sg,r,a,b,w:WS,len:a+b+(ZS-r-HW*.5),at(s){if(s<a)return[X0+s,z,1,0,0];if(s<a+b){const t=(s-a)/r;return[XC-r+Math.sin(t)*r,z-sg*r*(1-Math.cos(t)),Math.cos(t),-sg*Math.sin(t),sg*t]}return[XC,z-sg*(r+s-a-b),0,-sg,sg*HP]}}};
 /** the place on a belt: which one, how far along it and how far from its middle (to the right of where it goes) */
 const at1=(i,x,z)=>{if(!i)return{l:0,s:x-X0,o:z};const{sg,r,a,b}=lines[i],t=z*sg;if(t<HW)return null;if(x<XC-r)return{l:i,s:x-X0,o:z-sg*ZS};if(t<ZS-r)return{l:i,s:a+b+(ZS-r-t),o:(x-XC)*sg};
  const cx=x-(XC-r),cz=t-(ZS-r);return{l:i,s:a+Math.atan2(cx,cz)*r,o:(Math.hypot(cx,cz)-r)*sg}};
 const find=(x,z,m=0)=>{if(x<X0-m)return null;for(let i=0;i<Math.max(1,lines.length);i++){if(!i&&x>X1+.02)continue;const f=at1(i,x,z);if(f&&Math.abs(f.o)<=(i?WS:HW)+m)return f}return null};
 const place=r=>{const L=lines[r.l]||main,[x,z,ux,uz,yaw]=L.at(r.s);return[x-uz*r.o,z+ux*r.o,yaw]};
 const turn=r=>QY.setFromAxisAngle(UPV,place(r)[2]);
 const o={riders,lv:0,run:false,why:'',g,get pace(){return pace},get HW(){return HW},get lines(){return lines.length},top,find,
  /** above it, or next to it by m */
  on:(x,z,m=0)=>o.lv>0&&!!find(x,z,m),
  /** the same: over the channel, or m outside it */
  inn:(x,z,m=0)=>o.lv>0&&!!find(x,z,m),
  /** height of the rubber under (x, z), 0 where there is none */
  deck:(x,z)=>o.inn(x,z)?LOW:0,
  /** what one stands on there: the rubber, or 0: the floor */
  floor:(x,z)=>o.inn(x,z)?LOW:0,
  /** which way it goes there: x and z, and how far from the middle; for the broom */
  flow(x,z,m=0){const f=o.lv>0&&find(x,z,m);if(!f)return null;const[,,ux,uz]=lines[f.l].at(f.s);return{ux,uz,o:f.o,w:lines[f.l].w,nx:-uz,nz:ux}},
  /** the floor they take up, as rectangles */
  zones(m=0){const w=WS+m,L=[[X0,X1,-HW-m,HW+m]];for(const{sg}of lines)if(sg)L.push([X0,XC+w,sg*ZS-w,sg*ZS+w],[XC-w,XC+w,Math.min(sg*w,sg*ZS),Math.max(sg*w,sg*ZS)]);return o.lv?L:[]},
  /** make it fit the upgrades; true: there is more of it than before */
  set(L){const lv=L.belt||0,k=lv?[L.wide||0,L.sides||0].join():'';o.lv=lv;g.visible=lv>0;let more=false;
   if(k!==look){const was=[HW,lines.length,look];look=k;HW=val('wide')/200;for(const b of[...mov.map(m=>m[0]),frame])if(b)world.removeRigidBody(b);mov=[];frame=null;for(const c of floors)c.setEnabled(!lv);U.cutU.value.set(lv?HW:0,(L.sides||0)>0?1:0,(L.sides||0)>1?1:0);notch(lv?HW+CHEEK:0);floorWords(!!lv);for(const m of[...g.children]){g.remove(m);m.geometry.dispose()}
    if(!lv){o.clear();o.run=false;lines=[];return false}lines=[main,...[-1,1].slice(0,L.sides||0).map(side)];for(const r of[...riders].map(i=>i.belt)){if(!lines[r.l])r.l=0;r.o=clamp(r.o,-lines[r.l].w,lines[r.l].w)}
    aside(909,make);solids();more=!was[2]||HW>was[0]||lines.length>was[1]}
   if(lv)paint(lv<3?0:lv<6?1:2);return more},
  /** it comes to rest on a belt: from now on it belongs to nobody and rides */
  ride(it){const p=it.b.translation(),q=it.b.rotation(),f=find(p.x,p.z,.14);if(!f||p.y>.9)return false;it.own=0;it.fix=true;it.tp=it.hp=it.w0=it.d0=null;it.pin=it.wk=0;it.c.setSensor(false);it.b.setBodyType(KIN,true);f.o=clamp(f.o,-lines[f.l].w,lines[f.l].w);f.h=Math.max(0,p.y-top(p.x));Q.set(q.x,q.y,q.z,q.w);f.q=Q.clone().premultiply(turn(f).clone().invert());f.k=1;it.belt=f;it.hop=0;riders.add(it);return true},
  said:it=>C.rides(it),
  leave(it){it.belt=null;riders.delete(it)},
  /** is there room at the beginning for a cube of this size? */
  gap(e,l=0){if(!lines[l])return false;for(const i of riders)if(i.belt&&i.belt.l===l&&i.t.cube&&i.belt.s-i.t.edge/2<e+.12)return false;return true},
  /** in the opening in the wall of the sluice, still as high as the belt: nothing may stay there */
  mouth:p=>o.lv>0&&p.x>EDGE-.15&&p.x<PX-PR+.62&&Math.abs(p.z)<HW+.12&&p.y>LOW-.3&&p.y<RIM+.6,
  /** it came over the end of the belt: the sluice takes it even if that is one too many */
  sent:it=>it.mt>0||fell.some(f=>f[0]===it),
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
    // the last stretch: whatever would graze the cheeks of the opening is led past them
    if(!r.l&&r.s>EDGE-1.6-X0){r.wd??=broad(it);const m=Math.max(0,HW-r.wd-.02);if(Math.abs(r.o)>m)r.o-=Math.sign(r.o)*Math.min(Math.abs(r.o)-m,d*.45)}
    const[x,z]=place(r),p=it.b.translation();
    // the turns are taken smoothly
    it.b.setNextKinematicTranslation({x,y:top(x)+r.h,z});if(r.l)it.b.setNextKinematicRotation(Q.copy(turn(r)).multiply(r.q))}},
  /** after it */
  post(dt){if(!o.lv)return;if(pace)for(const[b]of mov)b.setTranslation({x:0,y:0,z:0},false);for(let i=fell.length;i--;){const f=fell[i];if((f[1]-=dt)<0||f[0].counted||!C.items.has(f[0]))fell.splice(i,1)}
   if(++n%4===0){bins=lines.map(l=>new Uint8Array(Math.ceil(l.len/CELL)+1));for(const it of riders){const r=it.belt;if(r&&!it.t.cube&&bins[r.l]){const q=Math.max(0,r.s/CELL|0);if(bins[r.l][q]<250)bins[r.l][q]++}}shed=Math.max(0,shed-.35)}
   if(n%4===0)for(const it of C.items){if(it.belt||it.fix||it.held||it.box||!C.auth(it))continue;const p=it.b.translation();if(p.x>EDGE-.15&&onward(it,p)||it.counted)continue;if(p.x<X0||p.x>X1-.02||p.y>.6)continue;const f=find(p.x,p.z);if(!f)continue;const y=p.y-top(p.x);if(y<-.05||y>.75){it.bq=0;continue}
    const[,,ux,uz]=lines[f.l].at(f.s),v=it.b.linvel(),a=v.x-pace*ux,c=v.z-pace*uz,b=v.y;
    // no room in the channel here: it hops on along the belt, and when there is none anywhere near, out over the edge
    if(a*a+c*c<1.2&&b*b<.8&&!it.t.cube){const q=bins[f.l],k=Math.max(0,f.s/CELL|0),w=lines[f.l].w,M=most(w);if(q[k]>=M||y-low(it)>pile){it.bq=0;const h=it.hop=(it.hop||0)+1;if(h<=14){const e=((q[k+1]||0)+(q[k+2]||0)<=(q[k-1]||0)+(q[k-2]||0)||k<2?1:-1)*rnd(.7,1.3),i=-f.o*1.2;it.b.setLinvel({x:(pace+e)*ux-uz*i,y:.7,z:(pace+e)*uz+ux*i},true)}
      else{const e=Math.sign(f.o||it.t.id%2-.5)*2;it.hop=9;it.b.setLinvel({x:pace*ux-uz*e,y:2.5,z:pace*uz+ux*e},true);if((shed+=.12)>9){shed=-60;C.heap?.()}}continue}}
    if(it.b.isSleeping()||a*a+b*b+c*c<.07){if((it.bq=(it.bq||0)+1)>2){it.bq=0;if(o.ride(it)){if(!it.t.cube)bins[f.l][Math.max(0,f.s/CELL|0)]++;C.rides(it)}}}
    else{it.bq=0;
     // a heap spreads along the channel, not out of it
     if(y>=it.t.R+.12&&v.y<1){const l=-a*uz+c*ux;if(l*f.o>0){const k=-l*.65-Math.sign(f.o)*.12;it.b.setLinvel({x:v.x-uz*k,y:v.y,z:v.z+ux*k},true)}}
     // the rubber grips: whatever touches it soon stops rolling, and is drawn a little to the middle
     if(y<it.t.R+.12&&v.y<1){const k=.72,e=-f.o*.12;it.b.setLinvel({x:pace*ux+a*k-uz*e,y:v.y,z:pace*uz+c*k+ux*e},true);const w=it.b.angvel();it.b.setAngvel({x:w.x*k,y:w.y*k,z:w.z*k},true)}}}
   if(C.lead()&&--scan<0){scan=9;const w=C.blocked()?'crate':C.busy()?'busy':C.room()<=fell.reduce((n,f)=>n+(f[0].t.room||1),0)?'full':'';if((w==='')!==o.run||w!==o.why){o.state(w);C.tell(w)}}},
  state(w){const was=o.run;o.why=w;o.run=!w;if(o.lv&&was!==o.run)C.switched(o.run,w)},
  draw(dt,t){if(!o.lv)return;map.offset.y=(off/PIT)%1;
   lamps.run.emissiveIntensity=o.run?2.6:.05;lamps.stop.emissiveIntensity=o.run?.05:o.why==='crate'?(Math.sin(t*9)>0?6:.3):2.4}};
 /** how far its lowest point is below its middle */
 const low=it=>{const q=it.b.rotation(),t=it.t;Q.set(q.x,q.y,q.z,q.w);let m=0;if(t.pts)for(let i=0;i<t.pts.length;i+=3){const y=V.set(t.pts[i],t.pts[i+1],t.pts[i+2]).applyQuaternion(Q).y;if(y<m)m=y}else{V.set(...t.half);const e=new THREE.Matrix4().makeRotationFromQuaternion(Q).elements;m=-(Math.abs(e[1])*V.x+Math.abs(e[5])*V.y+Math.abs(e[9])*V.z)}return-m};
 /** half of its width across the belt */
 const broad=it=>{const q=it.b.rotation(),t=it.t;Q.set(q.x,q.y,q.z,q.w);let m=0;if(t.pts)for(let i=0;i<t.pts.length;i+=3)m=Math.max(m,Math.abs(V.set(t.pts[i],t.pts[i+1],t.pts[i+2]).applyQuaternion(Q).z));else{const e=new THREE.Matrix4().makeRotationFromQuaternion(Q).elements;m=Math.abs(e[2])*t.half[0]+Math.abs(e[6])*t.half[1]+Math.abs(e[10])*t.half[2]}return m};
 /** Many at once get stuck in the opening: against each other, the cheeks and the heap below. Whatever is slow there is pushed on, harder each time, and in the end it is over the heap; what has been squeezed out onto the rim beside it rolls in */
 const onward=(it,p)=>{const v=it.b.linvel(),go=it.counted||o.run||it.mt>0;
  if(!o.mouth(p)){if(!it.counted&&o.run&&p.x<PX-PR+.1&&p.y>RIM-.02&&p.y<RIM+.5&&Math.abs(p.z)<HW+.6&&v.x*v.x+v.z*v.z<.02){it.mt=1;it.b.setLinvel({x:1.2,y:1.2,z:-Math.sign(p.z)*.3},true);return true}if(it.mt&&p.x>PX-PR+.62)it.mt=0;return false}
  if(!go||v.x>.55)return go;const k=it.mt=(it.mt||0)+1,h=Math.min(k,12);if(k<3)return true;if(k>45){it.mt=1;it.b.setTranslation({x:PX+rnd(-.9,.9),y:RIM+.1,z:rnd(-.9,.9)},true);it.b.setLinvel({x:0,y:-1,z:0},true);return true}
  it.b.setLinvel({x:.9+h*.13,y:h*.17,z:-p.z*1.4},true);return true};
 const arrive=(it,v)=>{o.leave(it);C.claim(it);it.fix=false;it.b.setBodyType(R.RigidBodyType.Dynamic,true);it.b.setLinvel({x:Math.max(.9,v)+rnd(.2,1.6),y:rnd(0,.5),z:rnd(-.35,.35)},true);it.b.setAngvel({x:rnd(-1,1),y:rnd(-1,1),z:-3},true);it.far=null;it.py=0;it.mt=0;fell.push([it,2.5])};
 /** the points along a line where its walls are cut; long: close enough together for the light */
 const cuts=(a,b,step,more=[])=>{const S=[a];for(let s=a+step;s<b-step*.3;s+=step)S.push(s);for(const s of more)if(s>a+.01&&s<b-.01)S.push(s);S.push(b);return S.sort((p,q)=>p-q)};
 /** The walls, seen from inside: [points along the edge of the channel, which way is outside there, closed at the beginning]. The main one's wall is open where a side belt comes in, and there both are mitred */
 const walls=()=>{const L=[],r=WS+IN;
  for(const s of[-1,1]){const run=(x0,x1,m0,m1)=>L.push({p:cuts(x0,x1,4).map(x=>[x,s*HW]),n:()=>[0,s],m0,m1});if(lines.some(l=>l.sg===s)){run(X0,XC-WS,0,-1);run(XC+WS,EDGE,1,0)}else run(X0,EDGE,0,0)}
  for(const l of lines)if(l.sg)for(const k of[-1,1]){const S=[...cuts(0,l.a,4),...Array.from({length:14},(_,i)=>l.a+l.b*(i+1)/14),...cuts(l.a+l.b,l.a+l.b+ZS-r-HW,2).slice(1)],D=S.map(s=>{const[,,ux,uz]=l.at(s);return[-uz*k,ux*k]});L.push({p:S.map(s=>{const[x,z,ux,uz]=l.at(s);return[x-uz*WS*k,z+ux*WS*k]}),n:i=>D[i],m0:0,m1:0,side:l.sg})}
  return L};
 const solids=()=>{const D=R.ColliderDesc,kin=(x,z)=>{const b=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased());mov.push([b,x,z]);return b},ahead=kin(1,0);
  frame=world.createRigidBody(R.RigidBodyDesc.fixed());
  const box=(x0,x1,y0,y1,z0,z1,b=frame,fr=.8)=>world.createCollider(D.cuboid((x1-x0)/2,(y1-y0)/2,(z1-z0)/2).setTranslation((x0+x1)/2,(y0+y1)/2,(z0+z1)/2).setFriction(fr),b),slab=(x0,x1,z0,z1)=>x1-x0>.001&&z1-z0>.001&&box(x0,x1,-1,0,z0,z1),deck=(x0,x1,z0,z1,b)=>box(x0,x1,LOW-.12,LOW,z0,z1,b,1.3);
  /** a post of floor over these corners */
  const post=(P,y0=-1,y1=0)=>{const d=D.convexHull(new Float32Array(P.flatMap(([x,z])=>[x,y0,z,x,y1,z])));if(d)world.createCollider(d.setFriction(.8),frame)};
  const r=WS+IN,F=PX-PR-.05,xl=XC-WS,xr=XC+WS,zi=ZS-WS,zo=ZS+WS;
  // the floor of the hall and of the sluice room, with the channel left out
  slab(XW-.2,X0,-HW,HW);box(X0,X1,-1.2,LOW-.14,-HW,HW);deck(X0,X1,-HW,HW,ahead);
  for(const s of[-1,1]){const sl=(x0,x1,a,b)=>slab(x0,x1,Math.min(s*a,s*b),Math.max(s*a,s*b));sl(-.2,F,HW,ZW);
   if(!lines.some(l=>l.sg===s)){sl(XW-.2,-.2,HW,ZA);continue}
   sl(XW-.2,X0,HW,ZA);sl(X0,-.2,zo,ZA);sl(xr,-.2,HW,zo);sl(X0,xl-IN,HW,zi);sl(xl-IN,xl,HW,zi-IN);
   const cx=XC-r,cz=ZS-r,arc=(R0,t)=>[cx+Math.sin(t)*R0,s*(cz+Math.cos(t)*R0)],N=6,T=i=>i/N*HP;post([[cx,s*cz],...Array.from({length:N+1},(_,i)=>arc(IN,T(i)))]);for(let i=0;i<N;i++)post([arc(WS+r,T(i)),arc(WS+r,T(i+1)),[xr,s*zo]]);
   const zz=(a,b)=>[Math.min(s*a,s*b),Math.max(s*a,s*b)];deck(X0,cx,...zz(zi,zo),ahead);deck(xl,xr,...zz(HW,cz),kin(0,-s));box(cx,xr,LOW-.12,LOW,...zz(cz,zo),frame,.9);box(X0,xr,-1.2,LOW-.14,...zz(HW,zo))}
  // round the mouth in the wall of the sluice, and under it; the rim beside it, and the cheeks of the channel
  const at=(q,z)=>PX-Math.sqrt(q*q-z*z),Z=[0,1,2,3,4].map(i=>HW+(1.2-HW)*i/4);
  for(const s of[-1,1]){for(let i=0;i<4;i++){const[a,b]=[Z[i],Z[i+1]],q=(r,...e)=>post([[at(r,a),s*a],[at(r,b),s*b],[e[2]??at(e[0],a),s*a],[e[2]??at(e[0],b),s*b]],e[1],e[3]);post([[at(PR,a),s*a],[at(PR,b),s*b],[4.5,s*a],[4.5,s*b]],-15,0);post([[at(PR,a),s*a],[at(PR,b),s*b],[at(PR+.41,a),s*a],[at(PR+.41,b),s*b]],0,RIM)}
   box(EDGE,X1-.04,UND,HEAD,Math.min(s*HW,s*(HW+CHEEK)),Math.max(s*HW,s*(HW+CHEEK)))}
  for(let i=0;i<4;i++){const a=HW*(i/2-1),b=HW*((i+1)/2-1);post([[at(PR,a),a],[at(PR,b),b],[4.5,a],[4.5,b]],-15,LOW-.14)}};
 let c,arrow,wear,rub,tone='';const w=512,h=272;
 /** dark, dusty rubber with one arrow after the other pointing at the sluice */
 const paint=n=>{if(n===tone)return;tone=n;const a=arrow.getContext('2d'),q=c.getContext('2d');a.globalCompositeOperation='source-over';a.clearRect(0,0,w,h);a.fillStyle=TONE[n];a.setTransform(1,0,0,-1,0,h);a.beginPath();const T=h*.16,m=w*.17,k1=h*.42,t=h*.27;a.moveTo(w/2,T);a.lineTo(w-m,T+k1);a.lineTo(w-m,T+k1+t);a.lineTo(w/2,T+t);a.lineTo(m,T+k1+t);a.lineTo(m,T+k1);a.closePath();a.fill();a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='destination-out';a.drawImage(rub,0,0);q.drawImage(wear,0,0);q.globalAlpha=.88;q.drawImage(arrow,0,0);q.globalAlpha=1;map.needsUpdate=true};
 const canvases=()=>{c=cv(w,h,()=>{});arrow=cv(w,h,()=>{});map=tex(c,true);
  wear=cv(w,h,q=>{q.fillStyle='#3d3b39';q.fillRect(0,0,w,h);for(let i=0;i<2600;i++){q.fillStyle=`rgba(${i%3?'14,13,12':'150,142,128'},${sr(.03,.15)})`;q.fillRect(sr(0,w),sr(0,h),sr(1,3),sr(1,12))}blots(q,w,h,8,'rgba(12,10,8,.35)',20,80);blots(q,w,h,5,'rgba(160,140,108,.14)',30,90);scuff(q,w,h,34,'rgba(180,170,150,.3)');q.fillStyle='rgba(8,8,8,.5)';q.fillRect(0,0,w,3)});
  rub=cv(w,h,q=>{for(let i=0;i<900;i++){q.fillStyle=`rgba(0,0,0,${sr(.15,.8)})`;q.fillRect(sr(0,w),sr(0,h),sr(1,7),sr(1,5))}scuff(q,w,h,60,'#000')});
  mat=lit(new THREE.MeshStandardMaterial({map,roughness:.84}),{alb:[.07,.065,.06]});for(const[k,e]of[['run',0x35ff66],['stop',0xff2a14]])lamps[k]=new THREE.MeshStandardMaterial({color:0x201c18,emissive:e,emissiveIntensity:.1,roughness:.35})};
 function make(){if(!mat)canvases();
  // plate walls, a painted edge flush with the floor. face: seen from the side that n points to
  const P=[],Y=[],RP=[],RU=[],lp={run:[],stop:[]},face=(a,b,c,d,n,to=P)=>{const u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]),m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],L=m[0]*n[0]+m[1]*n[1]+m[2]*n[2]>0?[a,b,c,a,c,d]:[a,c,b,a,d,c];for(const p of L)to.push(...p)};
  const strip=(a,b,c,d,s,t)=>{const push=(p,u,v)=>{RP.push(...p);RU.push(u,-v/PIT)};push(a,0,s);push(b,1,s);push(d,1,t);push(a,0,s);push(d,1,t);push(c,0,t)};
  const FOOT=LOW-.03,edge=(p,q,i,j)=>{const o=LIP;face([p[0],UP,p[1]],[q[0],UP,q[1]],[q[0]+j[0]*o,UP,q[1]+j[1]*o],[p[0]+i[0]*o,UP,p[1]+i[1]*o],[0,1,0],Y);face([p[0]+i[0]*o,UP,p[1]+i[1]*o],[q[0]+j[0]*o,UP,q[1]+j[1]*o],[q[0]+j[0]*(o+.008),-.002,q[1]+j[1]*(o+.008)],[p[0]+i[0]*(o+.008),-.002,p[1]+i[1]*(o+.008)],[i[0],.6,i[1]],Y)};
  for(const{p,n,m0,m1}of walls())for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],u=n(i-1),v=n(i),U0=i===1&&m0?[m0,u[1]]:u,V0=i===p.length-1&&m1?[m1,v[1]]:v;face([a[0],FOOT,a[1]],[b[0],FOOT,b[1]],[b[0],UP,b[1]],[a[0],UP,a[1]],[-u[0]-v[0],0,-u[1]-v[1]]);edge(a,b,U0,V0)}
  // the threshold of the gate is a little higher than the floor
  for(const s of[-1,1]){const x=.84,h=.026,a=s*HW,b=s*(HW+.03);face([-x,0,a],[x,0,a],[x,h,a],[-x,h,a],[0,0,-s]);face([-x,h,a],[x,h,a],[x,h,b],[-x,h,b],[0,1,0],Y);for(const q of[-1,1])face([q*x,0,a],[q*x,h,a],[q*x,h,b],[q*x,0,b],[q,0,0],Y)}
  // where a belt begins
  for(const l of lines){const z=l.sg*ZS,w=l.w;face([X0,FOOT,z-w],[X0,FOOT,z+w],[X0,UP,z+w],[X0,UP,z-w],[1,0,0]);edge([X0,z-w-LIP],[X0,z+w+LIP],[-1,0],[-1,0])}
  // through the rim and the wall of the sluice: two cheeks and a floor, open at the end
  for(const s of[-1,1]){const a=s*HW,b=s*(HW+CHEEK),x=X1-.04;face([EDGE,FOOT,a],[x,FOOT,a],[x,HEAD,a],[EDGE,HEAD,a],[0,0,-s]);face([EDGE,UND,b],[x,UND,b],[x,HEAD,b],[EDGE,HEAD,b],[0,0,s]);face([EDGE,HEAD,a],[x,HEAD,a],[x,HEAD,b],[EDGE,HEAD,b],[0,1,0],Y);face([x,UND,a],[x,HEAD,a],[x,HEAD,b],[x,UND,b],[1,0,0]);face([EDGE,-.002,a],[EDGE,HEAD,a],[EDGE,HEAD,b],[EDGE,-.002,b],[-1,0,0])}
  {const w=HW+CHEEK,x=X1-.04;face([EDGE,UND,-w],[EDGE,UND,w],[x,UND,w],[x,UND,-w],[0,-1,0]);face([x,UND,-w],[x,UND,w],[x,LOW-.05,w],[x,LOW-.05,-w],[1,0,0])}
  {const S=[[X0,LOW],[X1-.03,LOW],[X1,LOW-.012],[X1+.012,LOW-.04],[X1,LOW-.068],[X1-.045,LOW-.075]];let d=0;for(let i=1;i<S.length;i++){const[a,p]=S[i-1],[b,q]=S[i],e=d+Math.hypot(b-a,q-p);strip([a,p,-HW],[a,p,HW],[b,q,-HW],[b,q,HW],d,e);d=e}}
  const at=(l,s,k,y)=>{const[x,z,ux,uz]=l.at(s);return[x-uz*k,y,z+ux*k]};
  for(const l of lines){const W=l.w,R=W+LIP/2;
   for(let s=2;s<(l.sg?l.len:EDGE-X0)-.6;s+=4.5)for(const k of[-1,1])for(const[c,e]of[['run',-.04],['stop',.04]]){const[x,,z]=at(l,s+e,k*R,0);if(!l.sg&&Math.abs(x-XC)<WS+.4)continue;lp[c].push(new THREE.SphereGeometry(.013,12,8).scale(1,.45,1).translate(x,UP,z))}
   if(!l.sg)continue;const e=l.a+l.b,S=[...cuts(0,l.a,4),...Array.from({length:14},(_,i)=>l.a+l.b*(i+1)/14),...cuts(e,e+ZS-l.r-HW,2).slice(1)];
   for(let i=1;i<S.length;i++){const[s,t]=[S[i-1],S[i]];strip(at(l,s,-W,LOW),at(l,s,W,LOW),at(l,t,-W,LOW),at(l,t,W,LOW),s,t)}}
  const add=(q,m)=>{const e=new THREE.Mesh(q,m);e.castShadow=m!==mat;e.receiveShadow=true;g.add(e);return e},geo=(p,u)=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(u)q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));q.computeVertexNormals();return q};
  add(muv(geo(P)),M.dirtySteel);add(muv(geo(Y)),M.yellow);add(geo(RP,RU),mat);for(const k in lp)add(mergeGeometries(lp[k]),lamps[k])}
 return o}
