/* The conveyor belts: the main one down the middle aisle, through the gate and over the edge of the sluice, and later one in each side aisle
   that turns at the front of the hall and runs into the main one from the side. Each lies in a shallow steel trough: what is poured in stays in,
   and a slope of plate runs up to its rim from the floor, so that everybody walks over it, the cart rolls over it and the broom sweeps things up and in. What has come to rest on a belt rides along (it.belt) at the
   same pace on every computer; only the host decides when the belts run and when something has arrived. */
import {THREE,HP,val,clamp,rnd,sr,lit,aside} from './core.js';
import {R,world,PX,PR,M,muv,cv,tex,blots,scuff} from './world.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const X0=-62,XR=3.1,X1=PX-PR+.24,XF=PX-PR-.32,LOW=.05,HIGH=.27,SL=(HIGH-LOW)/(XF-XR),ANG=Math.atan(SL),PIT=.5,EDGE=PX-PR-.42;
/** the trough: how high its walls are above the rubber, how far they lean out, how wide the rim is, and how far out the slope outside reaches the floor */
const WALL=.20,LEAN=.06,LIP=.04,SKIRT=.36,RAMP=.2,UND=.215;
/** the side aisles, where their belts turn (between the pillar and the workbench), half their width, and how wide that turn is on the inside */
const ZS=11.1,XC=-4.97,WS=.47,IN=.39;
/** loose junk fills the trough and no more: at most so many pieces on half a metre of a belt this wide, and so high over the rubber (glued: a heap above the rim). Pressed cubes do not count */
const CELL=.5,most=(w,glue)=>Math.round((glue?64:42)*w/.47),pile=glue=>WALL+(glue?.36:.16);
/** yellow, red and blue: the faster, the later in the alphabet */
const TONE=['#d9a21b','#c8391f','#2f86c9'];
/** how high the belt lies */
const top=x=>x<XR?LOW:x>XF?HIGH:LOW+(x-XR)*SL;
export function makeBelt(scene,C){
 const g=new THREE.Group(),riders=new Set(),fell=[],Q=new THREE.Quaternion(),QY=new THREE.Quaternion(),QI=new THREE.Quaternion(),UPV=new THREE.Vector3(0,1,0),ZV=new THREE.Vector3(0,0,1),V=new THREE.Vector3(),KIN=R.RigidBodyType.KinematicPositionBased;g.visible=false;scene.add(g);
 let look='',HW=.47,FW=.47+SKIRT,off=0,pace=0,n=0,scan=0,mov=[],frame=null,lines=[],skin=new Set(),sticky=false,map,lamps={},mat,bins=[],shed=0;
 // a line: at(s) gives the middle of the belt there, its direction and the angle it has turned by; s is the way from its beginning
 const main={sg:0,get w(){return HW},len:X1-X0,at:s=>[X0+s,0,1,0,0]};
 const side=sg=>{const r=WS+IN,a=XC-r-X0,b=r*HP,z=sg*ZS;return{sg,r,a,b,w:WS,len:a+b+(ZS-r-HW*.5),at(s){if(s<a)return[X0+s,z,1,0,0];if(s<a+b){const t=(s-a)/r;return[XC-r+Math.sin(t)*r,z-sg*r*(1-Math.cos(t)),Math.cos(t),-sg*Math.sin(t),sg*t]}return[XC,z-sg*(r+s-a-b),0,-sg,sg*HP]}}};
 /** the place on a belt: which one, how far along it and how far from its middle (to the right of where it goes) */
 const at1=(i,x,z)=>{if(!i)return{l:0,s:x-X0,o:z};const{sg,r,a,b}=lines[i],t=z*sg;if(t<HW)return null;if(x<XC-r)return{l:i,s:x-X0,o:z-sg*ZS};if(t<ZS-r)return{l:i,s:a+b+(ZS-r-t),o:(x-XC)*sg};
  const cx=x-(XC-r),cz=t-(ZS-r);return{l:i,s:a+Math.atan2(cx,cz)*r,o:(Math.hypot(cx,cz)-r)*sg}};
 const find=(x,z,m=0)=>{if(x<X0-m)return null;for(let i=0;i<Math.max(1,lines.length);i++){if(!i&&x>X1+.02)continue;const f=at1(i,x,z);if(f&&Math.abs(f.o)<=(i?WS:HW)+m)return f}return null};
 /** how far out the slope reaches at x; under the housing of the press there is less room */
 const foot=(l,x)=>l?SKIRT:x<=-61.1?Math.min(SKIRT,.96-HW):x<XF-.1?SKIRT+Math.max(0,x-XR)/(XF-.1-XR)*.10:SKIRT+.12;
 const place=r=>{const L=lines[r.l]||main,[x,z,ux,uz,yaw]=L.at(r.s);return[x-uz*r.o,z+ux*r.o,yaw]};
 const turn=(r,q)=>{QY.setFromAxisAngle(UPV,place(r)[2]);const x=r.l?0:X0+r.s;if(x>XR&&x<XF)QY.premultiply(QI.setFromAxisAngle(ZV,ANG));return QY};
 const o={riders,lv:0,run:false,why:'',g,get pace(){return pace},get FW(){return FW},get HW(){return HW},get lines(){return lines.length},top,find,
  /** on it, or next to it by m */
  on:(x,z,m=0)=>o.lv>0&&!!find(x,z,FW-HW+m),
  /** in the trough, or m outside it */
  inn:(x,z,m=0)=>o.lv>0&&!!find(x,z,LEAN+m),
  /** height of the rubber under (x, z), 0 where there is none */
  deck:(x,z)=>o.inn(x,z)?top(x):0,
  /** what one stands on there: the rubber, the rim, the slope outside it, or 0: the floor */
  floor(x,z){if(!o.lv||x<X0||x>X1)return 0;let a=9,l=0;for(let i=0;i<lines.length;i++){const f=at1(i,x,z),d=f?Math.abs(f.o)-lines[i].w:9;if(d<a){a=d;l=i}}
   const y=top(x);if(a<=0)return y;if(a<LEAN)return y+WALL*a/LEAN;if(a<=LEAN+LIP)return y+WALL;return x>EDGE?0:Math.max(0,(y+WALL)*(1-(a-LEAN-LIP)/(foot(l,x)-LEAN-LIP)))},
  /** the slope and the walls: no wall to stop a broom at */
  skin,
  /** which way it goes there: x and z, and how far from the middle; for the broom */
  flow(x,z,m=0){const f=o.lv>0&&find(x,z,FW-HW+m);if(!f)return null;const[,,ux,uz]=lines[f.l].at(f.s);return{ux,uz,o:f.o,w:lines[f.l].w,nx:-uz,nz:ux}},
  /** how far a cart of this half length is lifted where it crosses */
  hump(x,z,r){if(!o.lv||x<X0-r||x>X1)return 0;const f=(d,w)=>clamp((r+w+SKIRT+.06-d)/.4,0,1);let k=f(Math.abs(z),HW);for(const{sg}of lines)if(sg&&z*sg>0&&x<XC+WS+r)k=Math.max(k,x<XC?f(Math.abs(z*sg-ZS),WS):0,z*sg<ZS+WS?f(Math.abs(x-XC),WS):0);return(top(x)+WALL)*k},
  /** the floor they take up, as rectangles */
  zones(m=0){const w=WS+SKIRT+m,L=[[X0,X1,-FW-m,FW+m]];for(const{sg}of lines)if(sg)L.push([X0,XC+w,sg*ZS-w,sg*ZS+w],[XC-w,XC+w,Math.min(sg*w,sg*ZS),Math.max(sg*w,sg*ZS)]);return o.lv?L:[]},
  /** make it fit the upgrades; true: there is more of it than before */
  set(L){const lv=L.belt||0,k=lv?[L.wide||0,L.sides||0,L.sticky||0].join():'';o.lv=lv;g.visible=lv>0;let more=false;
   if(k!==look){const was=[HW,lines.length,look];look=k;HW=val('wide')/200;FW=HW+SKIRT;sticky=!!L.sticky;for(const b of[...mov.map(m=>m[0]),frame])if(b)world.removeRigidBody(b);mov=[];frame=null;skin.clear();for(const m of[...g.children]){g.remove(m);m.geometry.dispose()}
    if(!lv){o.clear();o.run=false;lines=[];return false}lines=[main,...[-1,1].slice(0,L.sides||0).map(side)];for(const r of[...riders].map(i=>i.belt)){if(!lines[r.l])r.l=0;r.o=clamp(r.o,-lines[r.l].w,lines[r.l].w)}
    aside(909,make);solids();more=!was[2]||HW>was[0]||lines.length>was[1]}
   if(lv)paint(lv<3?0:lv<6?1:2);return more},
  /** it comes to rest on a belt: from now on it belongs to nobody and rides */
  ride(it){const p=it.b.translation(),q=it.b.rotation(),f=find(p.x,p.z,.14);if(!f)return false;it.own=0;it.fix=true;it.tp=it.hp=it.w0=it.d0=null;it.pin=it.wk=0;it.c.setSensor(false);it.b.setBodyType(KIN,true);f.o=clamp(f.o,-lines[f.l].w,lines[f.l].w);f.h=Math.max(0,p.y-top(p.x));Q.set(q.x,q.y,q.z,q.w);f.q=Q.clone().premultiply(turn(f).clone().invert());f.k=1;it.belt=f;it.hop=0;riders.add(it);return true},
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
   if(n%4===0)for(const it of C.items){if(it.belt||it.fix||it.counted||it.held||it.box||!C.auth(it))continue;const p=it.b.translation();if(p.x<X0||p.x>X1-.02||p.y>HIGH+1)continue;const f=find(p.x,p.z,LEAN);if(!f)continue;const y=p.y-top(p.x);if(y<-.05||y>.75){it.bq=0;continue}
    const[,,ux,uz]=lines[f.l].at(f.s),v=it.b.linvel(),a=v.x-pace*ux,c=v.z-pace*uz,b=v.y-(!f.l&&p.x>XR&&p.x<XF?pace*SL:0);
    // no room in the trough here: it hops on along the belt, and when there is none anywhere near, over the rim
    if(a*a+c*c<1.2&&b*b<.8&&!it.t.cube){const q=bins[f.l],k=Math.max(0,f.s/CELL|0),w=lines[f.l].w,M=most(w,sticky);if(q[k]>=M||y-low(it)>pile(sticky)){it.bq=0;const h=it.hop=(it.hop||0)+1;if(h<=14){const e=((q[k+1]||0)+(q[k+2]||0)<=(q[k-1]||0)+(q[k-2]||0)||k<2?1:-1)*rnd(.7,1.3),i=-f.o*1.2;it.b.setLinvel({x:(pace+e)*ux-uz*i,y:.7,z:(pace+e)*uz+ux*i},true)}
      else{const e=Math.sign(f.o||it.t.id%2-.5)*2;it.hop=9;it.b.setLinvel({x:pace*ux-uz*e,y:2.1,z:pace*uz+ux*e},true);if((shed+=.12)>9){shed=-60;C.heap?.()}}continue}}
    // glue: what touches something stays where it is
    if(sticky&&v.y<1&&a*a+b*b+c*c<.6){if(o.ride(it)){bins[f.l][Math.max(0,f.s/CELL|0)]++;C.rides(it)}continue}
    if(it.b.isSleeping()||a*a+b*b+c*c<.07){if((it.bq=(it.bq||0)+1)>2){it.bq=0;if(o.ride(it)){if(!it.t.cube)bins[f.l][Math.max(0,f.s/CELL|0)]++;C.rides(it)}}}
    else{it.bq=0;
     // a heap spreads along the trough, not out of it
     if(y>=it.t.R+.12&&v.y<1){const l=-a*uz+c*ux;if(l*f.o>0){const k=-l*.65-Math.sign(f.o)*.12;it.b.setLinvel({x:v.x-uz*k,y:v.y,z:v.z+ux*k},true)}}
     // the rubber grips: whatever touches it soon stops rolling, and is drawn a little to the middle
     if(y<it.t.R+.12&&v.y<1){const k=.72,e=-f.o*.12;it.b.setLinvel({x:pace*ux+a*k-uz*e,y:v.y,z:pace*uz+c*k+ux*e},true);const w=it.b.angvel();it.b.setAngvel({x:w.x*k,y:w.y*k,z:w.z*k},true)}}}
   if(C.lead()&&--scan<0){scan=9;const w=C.blocked()?'crate':C.busy()?'busy':C.room()<=fell.reduce((n,f)=>n+(f[0].t.room||1),0)?'full':'';if((w==='')!==o.run||w!==o.why){o.state(w);C.tell(w)}}},
  state(w){const was=o.run;o.why=w;o.run=!w;if(o.lv&&was!==o.run)C.switched(o.run,w)},
  draw(dt,t){if(!o.lv)return;map.offset.y=(off/PIT)%1;
   lamps.run.emissiveIntensity=o.run?2.6:.05;lamps.stop.emissiveIntensity=o.run?.05:o.why==='crate'?(Math.sin(t*9)>0?6:.3):2.4}};
 /** how far its lowest point is below its middle */
 const low=it=>{const q=it.b.rotation(),t=it.t;Q.set(q.x,q.y,q.z,q.w);let m=0;if(t.pts)for(let i=0;i<t.pts.length;i+=3){const y=V.set(t.pts[i],t.pts[i+1],t.pts[i+2]).applyQuaternion(Q).y;if(y<m)m=y}else{V.set(...t.half);const e=new THREE.Matrix4().makeRotationFromQuaternion(Q).elements;m=-(Math.abs(e[1])*V.x+Math.abs(e[5])*V.y+Math.abs(e[9])*V.z)}return-m};
 const arrive=(it,v)=>{o.leave(it);C.claim(it);it.fix=false;it.b.setBodyType(R.RigidBodyType.Dynamic,true);it.b.setLinvel({x:Math.max(.9,v)+.35,y:0,z:rnd(-.25,.25)},true);it.b.setAngvel({x:rnd(-1,1),y:rnd(-1,1),z:-3},true);it.far=null;fell.push([it,2.5])};
 /** The walls, as strips; a strip is a row of cuts, a cut four points: foot of the wall at the rubber, inner edge of the rim, outer edge, and where the slope meets the floor.
     Where a side belt comes in the main one's wall stops and both are mitred. out: which way is outside. a, b: closed at the beginning, at the end */
 const strips=long=>{const L=[],D=x=>[0,LEAN,LEAN+LIP,x];
  for(const s of[-1,1]){const cut=(x,m=0)=>D(foot(0,x)).map((d,k)=>[x+m*d,k===3?0:top(x)+(k?WALL:0),s*(HW+d)]),run=(x0,x1,m0,m1)=>{const X=[x0];if(long)for(let x=x0+4;x<x1-1;x+=4)X.push(x);for(const x of[-61.1,-61,XR,XF-.1])if(x>x0+.01&&x<x1-.01)X.push(x);X.push(x1);X.sort((a,b)=>a-b);L.push({cuts:X.map((x,i)=>cut(x,i?i===X.length-1?m1:0:m0)),out:X.map(()=>[0,s]),a:!m0,b:!m1})};
   if(lines.some(l=>l.sg===s)){run(X0,XC-WS,0,-1);run(XC+WS,EDGE,1,0)}else run(X0,EDGE,0,0);
   // over the edge of the sluice there is no floor for a slope to stand on
   L.push({cuts:[EDGE,X1].map(x=>[[x,HIGH,s*HW],[x,HIGH+WALL,s*(HW+LEAN)],[x,HIGH+WALL,s*(HW+LEAN+LIP)],[x,UND,s*(HW+LEAN+LIP)]]),out:[[0,s],[0,s]],b:true,air:true})}
  for(const l of lines){if(!l.sg)continue;const e=l.a+l.b,end=e+ZS-l.r-HW;for(const k of[-1,1]){const S=[0];if(long)for(let s=4;s<l.a-1;s+=4)S.push(s);const N=long?14:6;for(let i=0;i<=N;i++)S.push(l.a+l.b*i/N);if(long)for(let s=e+2;s<end-1;s+=2)S.push(s);S.push(end);
    L.push({cuts:S.map((s,i)=>D(SKIRT).map((d,q)=>{const[x,z,ux,uz]=l.at(i===S.length-1?s-d:s),w=k*(WS+d);return[x-uz*w,q===3?0:LOW+(q?WALL:0),z+ux*w]})),out:S.map(s=>{const[,,ux,uz]=l.at(s);return[-uz*k,ux*k]}),a:true})}}
  return L};
 const solids=()=>{const D=R.ColliderDesc,kin=(x,z)=>{const b=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased());mov.push([b,x,z]);return b},co=(x,y,z,a,b,c,r,fr=1.3)=>{const d=D.cuboid(a/2,b/2,c/2).setTranslation(x,y,z).setFriction(fr);if(r)d.setRotation({x:0,y:0,z:Math.sin(r/2),w:Math.cos(r/2)});return d},ahead=kin(1,0),mk=(d,b=ahead)=>world.createCollider(d,b);
  frame=world.createRigidBody(R.RigidBodyDesc.fixed());const hull=(q,fr=.5)=>world.createCollider(D.convexHull(new Float32Array(q)).setFriction(fr),frame);
  mk(co((X0+XR)/2,LOW-.06,0,XR-X0,.12,HW*2));const L=(XF-XR)/Math.cos(ANG),mx=(XR+XF)/2,my=(LOW+HIGH)/2;mk(co(mx+Math.sin(ANG)*.06,my-Math.cos(ANG)*.06,0,L+.03,.12,HW*2,ANG));mk(co((XF+X1)/2,HIGH-.06,0,X1-XF+.06,.12,HW*2));
  for(const{cuts:C,air}of strips(false))for(let i=1;i<C.length;i++){const q=[];for(const c of[C[i-1],C[i]]){for(const p of c)q.push(...p);for(const p of[c[0],c[3]])q.push(p[0],air?UND:-.1,p[2])}const w=hull(q,.12);if(w)skin.add(w.handle)}
  for(const l of lines.length?lines:[main]){const[x,z]=l.at(0),w=l.w,c=hull([x,LOW,z-w,x,LOW,z+w,x,-.1,z-w,x,-.1,z+w,x-RAMP,0,z-w,x-RAMP,0,z+w],.6);if(c)skin.add(c.handle)}
  for(const l of lines){if(!l.sg)continue;const e=l.a+l.b,z=l.sg*ZS,s1=e+ZS-l.r-HW,zc=l.sg*(HW+ZS-l.r)/2,lz=ZS-l.r-HW;mk(co(X0+l.a/2,LOW-.06,z,l.a,.12,WS*2));mk(co(XC,LOW-.06,zc,WS*2,.12,lz),kin(0,-l.sg));
   const cut=(s,w,y)=>{const[x,z,ux,uz]=l.at(s);return[x-uz*w,y,z+ux*w]};const N=6;for(let i=0;i<N;i++){const s=l.a+l.b*i/N,t=l.a+l.b*(i+1)/N;hull([...cut(s,-WS,LOW),...cut(s,WS,LOW),...cut(t,-WS,LOW),...cut(t,WS,LOW),...cut(s,-WS,-.1),...cut(s,WS,-.1),...cut(t,-WS,-.1),...cut(t,WS,-.1)],.9)}}};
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
  // plate, bent into walls, a painted rim and a slope down to the floor. face: seen from the side that n points to
  const P=[],Y=[],RP=[],RU=[],lp={run:[],stop:[]},face=(a,b,c,d,n,to=P)=>{const u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]),m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],L=m[0]*n[0]+m[1]*n[1]+m[2]*n[2]>0?[a,b,c,a,c,d]:[a,c,b,a,d,c];for(const p of L)to.push(...p)};
  const strip=(a,b,c,d,s,t)=>{const push=(p,u,v)=>{RP.push(...p);RU.push(u,-v/PIT)};push(a,0,s);push(b,1,s);push(d,1,t);push(a,0,s);push(d,1,t);push(c,0,t)};
  const cap=(c,dx,dz)=>{const y=Math.min(c[0][1],c[3][1]),g=p=>[p[0],y,p[2]];face(c[0],c[1],c[2],[c[2][0],c[0][1],c[2][2]],[dx,0,dz]);face(c[0],[c[2][0],c[0][1],c[2][2]],g(c[2]),g(c[0]),[dx,0,dz]);face(c[2],c[2],c[3],g(c[2]),[dx,0,dz])};
  for(const{cuts:C,out,a,b,air}of strips(true)){for(let i=1;i<C.length;i++){const p=C[i-1],q=C[i],[ox,oz]=out[i],f=(k,n,to)=>face(p[k],q[k],q[k+1],p[k+1],n,to);f(0,[-ox,.3,-oz]);f(1,[0,1,0],Y);f(2,[ox,air?0:1,oz])}
   const d=(i,j)=>{const x=C[i][0][0]-C[j][0][0],z=C[i][0][2]-C[j][0][2];return[x,z]};if(a)cap(C[0],...d(0,1));if(b)cap(C.at(-1),...d(C.length-1,C.length-2))}
  {const w=HW+LEAN+LIP;face([EDGE,UND,-w],[EDGE,UND,w],[X1,UND,w],[X1,UND,-w],[0,-1,0]);face([X1,UND,-HW],[X1,UND,HW],[X1,HIGH,HW],[X1,HIGH,-HW],[1,0,0]);face([EDGE,0,-HW],[EDGE,0,HW],[EDGE,UND,HW],[EDGE,UND,-HW],[1,0,0])}
  {const S=[[X0,LOW],[XR,LOW],[XF,HIGH],[X1+.02,HIGH],[X1+.05,HIGH-.02],[X1+.05,HIGH-.05],[X1,HIGH-.055]];let d=0;for(let i=1;i<S.length;i++){const[a,p]=S[i-1],[b,q]=S[i],e=d+Math.hypot(b-a,q-p);strip([a,p,-HW],[a,p,HW],[b,q,-HW],[b,q,HW],d,e);d=e}}
  const at=(l,s,k,y)=>{const[x,z,ux,uz]=l.at(s);return[x-uz*k,y,z+ux*k]};
  for(const l of lines){const W=l.w,R=W+LEAN+LIP/2,p=at(l,0,-W,LOW),q=at(l,0,W,LOW),u=at(l,0,-W,0),v=at(l,0,W,0),u1=[u[0]-RAMP,0,u[2]],v1=[v[0]-RAMP,0,v[2]]; // a ramp at the beginning
   face(p,q,v1,u1,[-1,1,0]);face(p,p,u,u1,[0,0,-1]);face(q,q,v,v1,[0,0,1]);
   for(let s=2;s<(l.sg?l.len:XR-X0)-.6;s+=4.5)for(const k of[-1,1])for(const[c,e]of[['run',-.04],['stop',.04]]){const[x,,z]=at(l,s+e,k*R,0);if(!l.sg&&Math.abs(x-XC)<WS+.4)continue;lp[c].push(new THREE.SphereGeometry(.013,12,8).scale(1,.55,1).translate(x,LOW+WALL,z))}
   if(!l.sg)continue;const S=[],e=l.a+l.b,z=e+ZS-l.r-HW;for(let s=0;s<l.a-1;s+=4)S.push(s);for(let i=0;i<=14;i++)S.push(l.a+l.b*i/14);for(let s=e+2;s<z-1;s+=2)S.push(s);S.push(z);
   for(let i=1;i<S.length;i++){const[s,t]=[S[i-1],S[i]];strip(at(l,s,-W,LOW),at(l,s,W,LOW),at(l,t,-W,LOW),at(l,t,W,LOW),s,t)}}
  const add=(q,m)=>{const e=new THREE.Mesh(q,m);e.castShadow=m!==mat;e.receiveShadow=true;g.add(e);return e},geo=(p,u)=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(u)q.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));q.computeVertexNormals();return q};
  add(muv(geo(P)),M.dirtySteel);add(muv(geo(Y)),M.yellow);add(geo(RP,RU),mat);for(const k in lp)add(mergeGeometries(lp[k]),lamps[k])}
 return o}
