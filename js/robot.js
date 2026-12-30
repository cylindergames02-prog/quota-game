/* The cleaning robot (the owner's choice, 2026-12-30): it looks for junk that lies about on the floor, fills its tank with it and pours that onto the belt. It means well. It runs into people's legs,
   gets stuck and has to be kicked, and now and then it leans over the belt too far: then it rides into the sluice, tank and all, and the staff pipe spits it out again.
   The computer in charge drives it (step); the others get to know ten times a second where it is ('rb'). What it takes goes with the ordinary 'x' (down 4 and 5), what it pours out are ordinary new
   pieces. What is in the tank counts as being in the hall (held, for js/books.js), so nothing gets lost with it. */
import {THREE,G,TAU,HP,val,clamp,rnd,lit,scene} from './core.js';
import {N} from './net.js';
import {cbox,cylG,muv,M,cv,tex,text,STEN,conts,obst,XW,XE,PX,PR,RR,SP} from './world.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/** what it is doing: driving, pouring, backing away, stuck, lying on the belt, in the sluice, falling, in the pipe, flying, coming to its senses */
export const GO=0,POUR=1,BACK=2,JAM=3,RIDE=4,PIT=5,FALL=6,PIPE=7,FLY=8,DIZZY=9;
/** the grid it finds its way on: edge of a cell, cells along the hall and across it */
const E=.5,NX=Math.ceil((XE-XW)/E),ZM=22,NZ=ZM*2/E,CELLS=NX*NZ,SPEED=1.3,LUGS=26,TR=.112,TL=.23,LOOP=4*TL+TAU*TR;
const V=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3(),Q=new THREE.Quaternion(),MX=new THREE.Matrix4(),S1=new THREE.Vector3(),UPV=new THREE.Vector3(0,1,0),EU=new THREE.Euler(0,0,0,'YXZ');
const turnTo=(a,b)=>((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI,near=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt*k));
/** C: me, items, boxes, K, belt, press, cart, props, crew(), id(), all: the types, units(it), auth(it), spawn(type, place, speed), kill(it), put(type, matrix), pit(): how full the sluice is (0 to 1), depth(),
    flush, tick, play, from, no(text), burst, nudge(x, z): it has run into me, said(what, robot, who) */
export function makeRobot(C){
 const list=[],kind=new Int8Array(CELLS),dist=new Uint16Array(CELLS),prev=new Int32Array(CELLS);let n=0,built=0,label=null;
 const crew=()=>[...C.crew().values()],people=()=>[C.me.sit||C.me.down?null:{id:C.id(),x:C.me.x,y:C.me.y,z:C.me.z},...crew().map(w=>({id:w.id,x:w.tx,y:w.ty,z:w.tz}))].filter(Boolean);
 const cx=i=>XW+((i/NZ|0)+.5)*E,cz=i=>(i%NZ+.5)*E-ZM,cell=(x,z)=>clamp((x-XW)/E|0,0,NX-1)*NZ+clamp((z+ZM)/E|0,0,NZ-1);
 // ---------- how it looks ----------
 const mesh=(L,m,to)=>{const P=L.map(g=>{const q=g.index?g.toNonIndexed():g;for(const k in q.attributes)if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);return q}),x=new THREE.Mesh(P.length>1?mergeGeometries(P):P[0],m);x.castShadow=x.receiveShadow=true;to.add(x);return x};
 const bx=(w,h,d,x,y,z,b=.008,rx=0)=>muv(cbox(w,h,d,b)).rotateX(rx).translate(x,y,z);
 const make=k=>{const g=new THREE.Group(),lid=new THREE.Group(),head=new THREE.Group(),yel=M.yellow;
  // two tracks: the band, the wheels in it, and the lugs that run round
  const band=r=>{const s=new THREE.Shape();s.absarc(TL,0,r,-HP,HP,false);s.absarc(-TL,0,r,HP,HP*3,false);return s},ring=band(TR);ring.holes.push(new THREE.Path(band(TR-.022).getPoints(12).reverse()));
  const rub=[],met=[];for(const s of[-1,1]){rub.push(new THREE.ExtrudeGeometry(ring,{depth:.10,bevelEnabled:false,curveSegments:12}).rotateY(HP).translate(s*.235-.05,TR+.014,0));for(const z of[-TL,0,TL]){const r=z?.088:.055,y=z?TR+.014:.082;met.push(cylG(r,r,.084,22).rotateZ(HP).translate(s*.235,y,z),cylG(.026,.026,.108,12).rotateZ(HP).translate(s*.235,y,z))}met.push(bx(.02,.07,.44,s*.19,TR+.03,0,.004))}
  mesh(rub,M.rubber,g);mesh(met,M.dirtySteel,g);
  const lugs=new THREE.InstancedMesh(cbox(.112,.016,.026,.004),M.rubber,LUGS*2);lugs.castShadow=true;lugs.frustumCulled=false;g.add(lugs);
  // the frame between them, the hood in front, mudguards, the chute from the brush to the tank
  mesh([bx(.36,.15,.56,0,.205,.02),bx(.30,.035,.30,0,.355,-.235,.005,-.62),bx(.05,.10,.05,-.16,.32,.30),bx(.05,.10,.05,.16,.32,.30),bx(.022,.17,.20,-.262,.125,-.40,.004),bx(.022,.17,.20,.262,.125,-.40,.004)],M.gun,g);
  mesh([bx(.50,.045,.22,0,.225,-.40,.012),bx(.47,.13,.17,0,.345,-.13,.02),bx(.13,.022,.62,-.235,.268,.02,.006),bx(.13,.022,.62,.235,.268,.02,.006),bx(.40,.10,.10,0,.31,.27,.012)],yel,g);
  mesh([bx(.54,.055,.032,0,.150,-.515,.008)],M.hazS,g);mesh([bx(.50,.035,.012,0,.028,-.495,.003)],M.rubber,g);
  // the brush
  const brush=new THREE.Group();brush.position.set(0,.088,-.40);g.add(brush);{const L=[cylG(.030,.030,.49,14).rotateZ(HP)];for(let i=0;i<84;i++){const a=i*2.39996,x=-.225+.45*(i/83);L.push(bx(.013,.055,.010,0,.052,0,.002).rotateX(a).translate(x,0,0))}mesh(L,M.rubber,brush)}
  // the tank: it tips over its back edge
  lid.position.set(0,.375,.315);g.add(lid);const wall=(w,h,x,y,z,ry,t)=>muv(cbox(w,h,.014,.003)).translate(0,h/2,0).rotateX(t).rotateY(ry).translate(x,y,z);
  mesh([bx(.40,.016,.36,0,.008,-.185,.004),wall(.42,.29,0,.004,-.365,0,-.10),wall(.42,.25,0,.004,-.006,0,.14),wall(.37,.27,-.205,.004,-.185,HP,-.10),wall(.37,.27,.205,.004,-.185,HP,.10)],M.dirtySteel,lid);
  mesh([bx(.50,.022,.022,0,.292,-.395,.005),bx(.50,.022,.022,0,.250,.030,.005),muv(cbox(.022,.022,.43,.005)).rotateX(.10).translate(-.236,.272,-.18),muv(cbox(.022,.022,.43,.005)).rotateX(.10).translate(.236,.272,-.18),cylG(.013,.013,.42,12).rotateZ(HP)],yel,lid);
  const rods=[-1,1].map(s=>{const r=mesh([cylG(.011,.011,1,12)],M.dirtySteel,g);r.userData.s=s;return r});mesh([-1,1].map(s=>cylG(.020,.020,.13,14).rotateX(-.5).translate(s*.262,.335,-.015)),M.gun,g);
  // the mast with the eye, and a little pennant so that nobody trips over it
  mesh([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.15,.39,-.16],[.155,.56,-.17],[.13,.72,-.175],[.06,.80,-.18],[0,.82,-.18]].map(p=>new THREE.Vector3(...p))),24,.014,10),cylG(.026,.030,.03,16).translate(.15,.415,-.16)],M.gun,g);mesh([cylG(.004,.005,.62,6).translate(-.19,.70,.03),cylG(.010,.010,.05,10).translate(-.19,.40,.03)],M.gun,g);
  {const s=new THREE.Shape([[0,0],[0,.085],[.15,.043]].map(p=>new THREE.Vector2(...p)));mesh([new THREE.ExtrudeGeometry(s,{depth:.003,bevelEnabled:false}).rotateY(-HP).translate(-.187,.915,.034)],M.orange,g)}
  head.position.set(0,.835,-.18);g.add(head);mesh([bx(.165,.105,.15,0,.045,-.01,.016),bx(.185,.012,.19,0,.104,-.030,.004)],yel,head);mesh([cylG(.043,.046,.05,24).rotateX(HP).translate(-.022,.046,-.100),cylG(.016,.016,.03,12).translate(0,-.012,0)],M.gun,head);
  mesh([cylG(.031,.031,.012,24).rotateX(HP).translate(-.022,.046,-.1225)],M.black,head);const glint=new THREE.Mesh(new THREE.CircleGeometry(.008,12).rotateY(Math.PI).translate(-.012,.056,-.1295),new THREE.MeshBasicMaterial({color:0x9fb4c0}));head.add(glint);
  const led=new THREE.Mesh(new THREE.SphereGeometry(.010,12,8).translate(.052,.062,-.087),new THREE.MeshBasicMaterial({color:0x44ff66}));head.add(led);
  // its name, on both sides of the hood and on the back of the tank
  const plate=(w,h,L)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),lit(new THREE.MeshStandardMaterial({map:tex(cv(512,Math.round(512*h/w),(q,W,H)=>{q.fillStyle='#d8d2c0';q.fillRect(0,0,W,H);q.strokeStyle='#1a1916';q.lineWidth=8;q.strokeRect(9,9,W-18,H-18);L.forEach(([t,y,s])=>text(q,t,W/2,H*y,H*s,'#1a1916',{font:STEN,wt:400,mw:W*.88}))})),roughness:.6}),{alb:[.45,.43,.38]}));
  for(const s of[-1,1]){const p=plate(.13,.06,[['JANITOR '+(k+1),.53,.44]]);p.rotation.y=s*HP;p.position.set(s*.2365,.348,-.13);g.add(p)}{const p=plate(.30,.11,[['JANITOR '+(k+1),.32,.36],['PLEASE DO NOT TIP',.72,.26]]);p.rotation.set(.14,0,0,'YXZ');p.position.set(0,.13,.0205);lid.add(p)}
  g.visible=false;scene.add(g);
  const s={k,g,lid,head,lugs,brush,rods,led,x:-6.2,y:0,z:k?-5.6:5.6,yaw:HP,pitch:0,roll:0,mode:GO,t:0,v:0,tilt:0,tank:[],units:0,path:null,at:0,goal:null,wait:rnd(.5,2),fuse:rnd(60,140),still:0,run:0,spin:0,bad:new Map(),flies:[],hx:0,hy:0,look:0,vx:0,vy:0,vz:0,wx:0,wz:0,hop:null,toil:0,drop:0,to:null,seat:[]};
  for(let i=0;i<26;i++)s.seat.push([rnd(-.13,.13),.05+i/26*.20,rnd(-.30,-.07),new THREE.Quaternion().random()]);s.ent={kind:'robot',s};list.push(s);return s};
 // ---------- where it can go ----------
 /** is there room for it here? r: half its width */
 const closed=(x,z,r=.36,who=true)=>{if(x<XW+.5||x>XE-.5||Math.abs(z)>21.4)return true;const d=Math.hypot(x-PX,z);if(d<RR+.45)return true;for(const o of obst)if(x>o[0]-r&&x<o[1]+r&&z>o[4]-r&&z<o[5]+r&&o[3]>.07&&o[2]<.95)return true;if(Math.abs(z)>15.4)for(const c of conts)if(Math.sign(c.z)===Math.sign(z)&&Math.abs(x-c.x)<1.35+r)return true;
  let h=false;C.K.around(x-r,x+r,z-r,z+r,c=>{if(!c.cont&&c.y0<.95&&c.y1>.05)h=true});if(h)return true;for(const b of C.boxes){if(b.cont||b.fix||!b.b)continue;const p=b.b.translation(),q=Math.max(b.T.s[0],b.T.s[2])/2;if(p.y-b.T.s[1]/2<.95&&Math.abs(p.x-x)<q+r&&Math.abs(p.z-z)<q+r)return true}
  for(const m of C.press.list)if(m.lv&&m.near(x,z,r+.1))return true;if(C.cart.w&&C.cart.inside(x,z,r))return true;for(const e of C.props.list){const a=C.props.over(e,x,z,r-.05);if(a&&a[0]<.9)return true}if(who)for(const p of people())if(p.y<.6&&Math.hypot(p.x-x,p.z-z)<.75)return true;return false};
 /** people are only in its way once it has run into them */
 let shy=false;const what=i=>{let k=kind[i];if(!k){const x=cx(i),z=cz(i);k=kind[i]=closed(x,z,.36,shy)?3:C.belt.inn(x,z,.05)?2:1}return k};
 /** the nearest cell that is good for something, and the way there; crossing a belt counts as a detour */
 const seek=(s,good)=>{shy=(s.bumped||0)>n-120;kind.fill(0);dist.fill(65535);const a=cell(s.x,s.z),Bk=[[a]];dist[a]=0;prev[a]=-1;kind[a]=1;for(let d=0;d<Bk.length&&d<1400;d++){const L=Bk[d];if(!L)continue;for(const i of L){if(dist[i]!==d)continue;if(kind[i]===1&&good(i)){const P=[];for(let j=i;j>=0;j=prev[j])P.push(j);return P.reverse()}
   const x=i/NZ|0,z=i%NZ;for(let q=0;q<8;q++){const dx=[1,-1,0,0,1,1,-1,-1][q],dz=[0,0,1,-1,1,-1,1,-1][q],X=x+dx,Z=z+dz;if(X<0||Z<0||X>=NX||Z>=NZ)continue;const j=X*NZ+Z;if(dist[j]<=d+2)continue;const k=what(j);if(k===3||q>3&&(what(x*NZ+Z)===3||what(X*NZ+z)===3))continue;const e=d+(q>3?3:2)*(k===2?6:1);if(e<dist[j]){dist[j]=e;prev[j]=i;(Bk[e]??=[]).push(j)}}}}return null};
 /** the nearest place where it can stand at all */
 const clear=(x,z)=>{for(let r=0;r<9;r+=.5)for(let a=0;a<TAU;a+=r?.5/r:9){const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(!closed(X,Z)&&!C.belt.inn(X,Z,.35))return[X,Z]}return[x,z]};
 const okItem=(it,p)=>!it.counted&&!it.held&&!it.belt&&!it.box&&!it.fix&&!it.t.cube&&!it.t.relic&&!it.t.hat&&C.auth(it)&&p.y<.6&&p.x>XW+.4&&!C.belt.inn(p.x,p.z,.02)&&Math.hypot(p.x-PX,p.z)>PR+.45;
 /** loose junk on the floor, spread a little, because it reaches further than its own cell */
 const litter=s=>{const m=new Set(),o=list.find(q=>q!==s&&q.goal);for(const it of C.items){if(it.box||it.counted||it.belt)continue;const p=it.b.translation();if(p.y>.45||!okItem(it,p)||o&&Math.hypot(o.goal[0]-p.x,o.goal[1]-p.z)<2.2)continue;const i=cell(p.x,p.z);if(m.has(i)&&m.has(i+1)&&m.has(i-1))continue;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)m.add(i+a*NZ+b)}for(const[i,t]of s.bad)if(t<n)s.bad.delete(i);else m.delete(i);return m};
 const cap=()=>val('robot'),full=s=>s.units>=cap()*.96;
 const think=s=>{s.goal=null;s.path=s.turn=null;s.nose=0;let way=null,to=GO;if(!full(s)){const m=litter(s);if(m.size)way=seek(s,i=>m.has(i))}
  if(!way&&s.units&&C.belt.lv){way=seek(s,i=>{const x=cx(i),z=cz(i);return x>-61&&x<3.2&&C.belt.inn(x,z,.64)&&!C.belt.inn(x,z,.10)&&!s.bad.has(i)&&!list.some(q=>q!==s&&Math.hypot(q.x-x,q.z-z)<1.3)});to=POUR}
  if(!way){s.wait=rnd(2,4);/* nothing to do: it looks about, and strolls a little */if(Math.random()<.35&&!s.units){const r=rnd(3,30)|0;let c=0;way=seek(s,()=>++c>r*9);to=GO}if(!way)return}s.path=way.map(i=>[cx(i),cz(i)]);s.at=0;s.end=to;s.goal=s.path.at(-1);s.goalCell=way.at(-1);s.still=0};
 // ---------- what happens to it ----------
 const F=s=>[-Math.sin(s.yaw),-Math.cos(s.yaw)],put=(s,m,t=0)=>{const was=s.mode;s.mode=m;s.t=t;s.path=s.turn=null;s.goal=null;if(m!==was)turned(s,was,m);tell()};
 const snd=(s,f)=>C.from(s.x,s.z,f),thump=s=>snd(s,()=>{C.play('metal',.35,{r:1.4});C.play('plastic',.4,{r:.8})});
 /** what everybody hears and sees of it */
 const turned=(s,was,m)=>{if(m===JAM)snd(s,()=>{C.play('groan',.4,{r:1.9});C.play('iron',.3,{r:1.3})});else if(m===RIDE)snd(s,()=>{C.play('iron',.6,{r:.8});C.play('plastic',.5,{r:.7,at:.08})});else if(m===PIT)C.from(PX,0,()=>{C.play('junkfall',.6,{r:.9});C.play('iron',.6,{r:.7,at:.1})});else if(m===FLY){C.burst(-1.5,SP[1],SP[2],50,'#2a2620',4,1);C.from(-1.5,SP[2],()=>{C.play('air',.7);C.play('thud',.8);C.play('splat',.5,{r:.8})})}else if(m===DIZZY&&was===FLY)snd(s,()=>{C.play('iron',.8,{r:.75});C.play('junkfall',.3)});
  if(m===JAM||m===RIDE||m===PIT||m===FLY)C.said(['','','','jam','ride','pit','','','spat'][m],s)};
 const hop=(s,x,z,h=.5)=>{s.hop={x:s.x,z:s.z,y:s.y,X:x,Z:z,h,t:0}};
 /** somebody's boot. Stuck: that was all it needed; on the belt: it is pulled out */
 const boot=(s,by,x,z)=>{s.wob=1;snd(s,()=>{C.play('punch',.5,{r:.9});C.play('iron',.5,{r:1.2})});const was=s.mode;C.said(was===JAM?'free':was===RIDE?'saved':'kick',s,by);if(!N.lead)return;const a=Math.atan2(s.x-x,s.z-z);
  if(was===JAM){const c=closed(s.x,s.z,.30,false)?clear(s.x,s.z):[s.x+Math.sin(a)*.3,s.z+Math.cos(a)*.3];if(!closed(c[0],c[1],.3,false))hop(s,...c,.22);s.fuse=rnd(90,200);put(s,DIZZY,1.2)}
  else if(was===RIDE){const c=clear(x+(s.x-x)*.2,z+(s.z-z)*.2);hop(s,...c,.55);put(s,DIZZY,.8)}
  else if(was===GO||was===POUR){/* it runs from whoever does that */s.path=s.turn=null;s.goal=null;s.tilt=was===POUR?s.tilt:0;s.mode=GO;const X=s.x+Math.sin(a)*4,Z=s.z+Math.cos(a)*4;const w=seek(s,i=>Math.hypot(cx(i)-X,cz(i)-Z)<1.6||dist[i]>26);if(w){s.path=w.map(i=>[cx(i),cz(i)]);s.at=0;s.end=GO;s.goal=s.path.at(-1);s.goalCell=-1;s.hurry=2.2;s.still=0}}};
 const bump=(s,id)=>{thump(s);s.wob=.6;if(id===C.id()){const[a,b]=F(s);C.nudge(a,b)}if(id)C.said('bump',s,id)};
 // ---------- the driving, on the computer in charge ----------
 const floor=(x,z)=>C.belt.floor(x,z);
 /** follow the floor with both ends: over the edge of the channel it tips, and climbs out again */
 const ground=(s,dt)=>{const[a,b]=F(s),f=floor(s.x+a*.26,s.z+b*.26),h=floor(s.x-a*.26,s.z-b*.26),mid=floor(s.x,s.z);s.y=near(s.y,Math.max((f+h)/2,mid),14,dt);s.pitch=near(s.pitch,Math.atan2(f-h,.62),10,dt);s.roll=near(s.roll,0,8,dt)};
 const carry=(s,dt)=>{const w=C.belt.inn(s.x,s.z)&&s.y<-.25?C.belt.flow(s.x,s.z):null;if(w){s.x+=w.ux*C.belt.pace*dt;s.z+=w.uz*C.belt.pace*dt}return w};
 const eat=s=>{const[a,b]=F(s),x=s.x+a*.40,z=s.z+b*.40;let u=0;for(const it of C.items){if(it.box||it.counted||it.belt)continue;const p=it.b.translation(),d=Math.hypot(p.x-x,p.z-z);if(d>.46+it.t.R*.6||!okItem(it,p))continue;const q=C.units(it);if(s.units+q>cap())continue;fly(s,it.t,p,it.b.rotation());s.tank.push(it.t);s.units+=q;N.send('x',it.id,4+s.k);C.kill(it);C.tick('pieces');if((u+=q)>=4)break}return u};
 const sniff=s=>{let b=null,bd=1.15;for(const it of C.items){if(it.box||it.counted||it.belt)continue;const p=it.b.translation(),d=Math.hypot(p.x-s.x,p.z-s.z);if(d<bd&&okItem(it,p)){bd=d;b=it}}return b};
 const fly=(s,t,p,q)=>{s.gulp=.25;if(s.flies.length<40)s.flies.push({t,x:p.x,y:p.y,z:p.z,q:new THREE.Quaternion(q.x,q.y,q.z,q.w),u:0})};
 const drive=(s,dt)=>{const P=s.path;if(!P){s.v=near(s.v,0,8,dt);ground(s,dt);if((s.wait-=dt)<=0&&n>(s.next||0)){s.next=n+24+s.k*3;think(s)}return}
  s.hurry=Math.max(0,(s.hurry||0)-dt);while(s.at<P.length-1&&Math.hypot(P[s.at][0]-s.x,P[s.at][1]-s.z)<.42)s.at++;const p=P[Math.min(P.length-1,s.at+(s.at<P.length-2&&!C.belt.inn(...P[s.at+1],.3)?1:0))],dx=p[0]-s.x,dz=p[1]-s.z,d=Math.hypot(dx,dz),to=s.turn,e=turnTo(s.yaw,to?Math.atan2(-(to[0]-s.x),-(to[1]-s.z)):Math.atan2(-dx,-dz)),[a,b]=F(s);
  s.yaw+=clamp(e*5,-2.8,2.8)*dt;s.v=near(s.v,SPEED*(s.hurry?1.9:1)*clamp(1.25-Math.abs(e)*1.5,0,1)*(s.y<-.1?.7:1),6,dt);const X=s.x,Z=s.z;s.x+=a*s.v*dt;s.z+=b*s.v*dt;carry(s,dt);ground(s,dt);s.toil=1;
  if(n%6===0&&!full(s)&&eat(s)&&s.goalCell>=0&&s.end===GO&&n%30===0&&full(s)){s.path=null;s.wait=0;return}
  // on the belt it has not much of a hold
  if(s.y<-.3&&n%30===0&&Math.random()<.05){topple(s);return}
  if(n%5===0){for(const q of people()){const x=q.x-s.x,z=q.z-s.z,l=Math.hypot(x,z);if(q.y>.5||q.y<-.6||l>.62||(x*a+z*b)/(l||1)<.35||(s.bumped||0)>n)continue;s.bumped=n+90;N.send('rg',s.k,q.id);bump(s,q.id);put(s,BACK,.7);return}
   if(s.y>-.05&&closed(s.x+a*.34,s.z+b*.34,.16,false)){if((s.bang||0)<n){thump(s);s.wob=.5;N.send('rg',s.k,0)}s.bang=n+50;s.bad.set(s.goalCell,n+1500);put(s,BACK,.6);return}}
  s.still=Math.hypot(s.x-X,s.z-Z)<.15*dt?s.still+dt:Math.max(0,s.still-dt*2);if(s.still>4){s.bad.set(s.goalCell,n+1800);s.path=null;s.wait=0;return}
  if((s.fuse-=dt)<0&&s.y>-.05){s.fuse=rnd(80,190);put(s,JAM,45);return}
  if(to&&(s.nosed=(s.nosed||0)+dt)>1.4||to&&Math.abs(e)<.25&&(eat(s)||d<.12)||!to&&s.at>=P.length-1&&d<(s.end===POUR?.22:.30)){s.turn=null;s.nosed=0;if(s.end===POUR)put(s,POUR);else{/* it noses about for what lies here; what it cannot get hold of it leaves alone for a while */const it=full(s)?null:sniff(s);if(it&&(s.nose=(s.nose||0)+1)<4){const p=it.b.translation(),x=p.x-s.x,z=p.z-s.z,l=Math.hypot(x,z)||1,m=Math.max(.05,l-.42);s.path=[[s.x+x/l*m,s.z+z/l*m]];s.at=0;s.turn=[p.x,p.z];return}if(it)s.bad.set(cell(it.b.translation().x,it.b.translation().z),n+900);if(s.goalCell>=0&&it)s.bad.set(s.goalCell,n+900);s.nose=0;s.path=null;s.goal=null;s.wait=0}}};
 /** over it goes, into the channel */
 const topple=s=>{const f=C.belt.flow(s.x,s.z,1.1);if(!f)return;const o=f.o;hop(s,s.x-f.nx*o*.8,s.z-f.nz*o*.8,.12);put(s,RIDE,0)};
 const pour=(s,dt)=>{s.t+=dt;const f=C.belt.flow(s.x,s.z,1.1);if(!f||!s.tank.length&&s.tilt<=0){const lean=f&&(s.pours=(s.pours||rnd(0,4)|0)+1)%9===0;put(s,GO);s.wait=0;if(lean)topple(s);return}
  // its back to the belt, close to the edge
  const sg=Math.sign(f.o)||1,ax=f.nx*sg,az=f.nz*sg,e=turnTo(s.yaw,Math.atan2(-ax,-az)),far=f.w+.50-Math.abs(f.o);s.yaw+=clamp(e*5,-2.6,2.6)*dt;const st=Math.abs(e)<.25?clamp(far*3,-.5,.5):0;s.x+=ax*st*dt;s.z+=az*st*dt;s.v=near(s.v,st*-Math.sign(1),6,dt);s.toil=Math.abs(e)>.1||Math.abs(far)>.05?1:.3;ground(s,dt);
  if(s.t>14&&!C.belt.run&&!full(s)){put(s,GO);return}const go=s.tank.length&&C.belt.run&&Math.abs(e)<.12&&Math.abs(far)<.09;s.tilt=clamp(s.tilt+(go||s.tank.length&&s.tilt>.3&&C.belt.run?1:-1)*dt*1.5,0,1);
  if(s.tilt>.62&&n%4===0&&s.tank.length){const i=s.tank.length-1,t=s.tank[i],[a,b]=F(s),r=rnd(-.13,.13);if(C.spawn(t,{x:s.x-a*(.56+t.R*.5)+b*r,y:.44+t.R*.5,z:s.z-b*(.56+t.R*.5)-a*r},{x:-a*rnd(.9,1.5),y:.1,z:-b*rnd(.9,1.5)})){s.tank.pop();s.units=s.tank.reduce((m,t)=>m+t.units,0);if(n%12===0){snd(s,()=>C.play('junkfall',.16,{r:rnd(1.1,1.4)}))}}}};
 const ride=(s,dt)=>{s.t+=dt;s.tilt=Math.max(0,s.tilt-dt);if(s.hop)return;const w=C.belt.flow(s.x,s.z,.6);s.toil=.8;s.pitch=near(s.pitch,.10*Math.sin(s.t*7),6,dt);s.roll=near(s.roll,.62,5,dt);
  if(s.x>PX-PR-.25){s.vx=Math.max(1.1,C.belt.pace);s.vy=.3;s.vz=0;put(s,PIT);return}if(!w){put(s,DIZZY,1);return}s.y=near(s.y,C.belt.top()+.02,12,dt);s.x+=w.ux*C.belt.pace*dt;s.z+=w.uz*C.belt.pace*dt;const c=clamp(w.o,-1,1)*dt*1.5;s.x-=w.nx*c;s.z-=w.nz*c;s.yaw+=turnTo(s.yaw,Math.atan2(-w.ux,-w.uz)+.5)*dt*.6;
  // a belt that stands still for long: it finds its own way out
  if(!C.belt.pace&&s.t>40){hop(s,...clear(s.x,s.z),.5);put(s,DIZZY,1)}else if(C.belt.pace)s.t=Math.min(s.t,30)};
 const pit=(s,dt)=>{const bed=-C.depth()*(1-.8*C.pit())+.10;s.vy-=9.8*dt;s.x+=s.vx*dt;s.z+=s.vz*dt;s.y+=s.vy*dt;const d=Math.hypot(s.x-PX,s.z);if(d>PR-.45&&s.x>PX){s.x=PX+(s.x-PX)*(PR-.45)/d;s.vx=0}if(s.y<bed){s.y=bed;s.vy*=-.2;s.vx*=.86;s.vz*=.86}s.roll=near(s.roll,2.5,2.2,dt);s.pitch=near(s.pitch,.35,2,dt);s.toil=(n>>6)%3?0:1;if(C.flush.t>0&&C.flush.drop)put(s,FALL)};
 const step1=(s,dt)=>{if(s.hop){const h=s.hop;h.t+=dt/.42;const u=Math.min(1,h.t);s.x=h.x+(h.X-h.x)*u;s.z=h.z+(h.Z-h.z)*u;s.y=h.y+(floor(h.X,h.Z)-h.y)*u+Math.sin(u*Math.PI)*h.h;if(u>=1){s.hop=null;thump(s)}if(s.mode!==RIDE){s.roll=near(s.roll,0,7,dt);s.pitch=near(s.pitch,0,7,dt);return}}
  s.toil=0;switch(s.mode){case GO:drive(s,dt);s.tilt=Math.max(0,s.tilt-dt*1.5);break;case POUR:pour(s,dt);break;
   case BACK:{const[a,b]=F(s);s.v=near(s.v,-.7,9,dt);if(!closed(s.x-a*.4,s.z-b*.4,.2,false)&&!C.belt.inn(s.x-a*.4,s.z-b*.4)){s.x+=a*s.v*dt;s.z+=b*s.v*dt}s.yaw+=dt*(s.k?1.1:-1.1);s.toil=1;ground(s,dt);if((s.t-=dt)<0){put(s,GO);s.wait=.1}break}
   case JAM:s.v=0;s.toil=(n%150)<100?1:0;ground(s,dt);s.yaw+=s.toil*Math.sin(n*.9)*.012;if((s.t-=dt)<0){s.fuse=rnd(80,190);put(s,GO);s.wait=.2}break;
   case RIDE:ride(s,dt);break;case PIT:pit(s,dt);break;
   case FALL:s.vy-=9.8*dt;s.y+=s.vy*dt;s.roll+=dt*2;if(s.y<-9)put(s,PIPE,2.2);break;
   case PIPE:s.y=-20;if((s.t-=dt)<0&&C.flush.t<=0){s.x=-1.75;s.y=SP[1]-.7;s.z=SP[2];s.vx=-rnd(6,8.5);s.vy=1.6;s.vz=rnd(-.4,2.2);s.wx=rnd(-7,7);s.wz=rnd(4,9);s.pitch=s.roll=0;s.yaw=HP;put(s,FLY)}break;
   case FLY:{s.vy-=9.8*dt;s.x=Math.max(XW+1,s.x+s.vx*dt);s.z+=s.vz*dt;s.y+=s.vy*dt;s.pitch+=s.wx*dt;s.roll+=s.wz*dt;const h=floor(s.x,s.z)+.12;if(s.y<h){s.y=h;s.pitch=turnTo(0,s.pitch);s.roll=turnTo(0,s.roll);if(s.vy<-4){s.vy*=-.32;s.vx*=.45;s.vz*=.45;s.wx*=.4;s.wz*=.4;thump(s)}else{const c=clear(s.x,s.z);if(Math.hypot(c[0]-s.x,c[1]-s.z)>.3)hop(s,...c,.4);put(s,DIZZY,4)}}break}
   case DIZZY:s.v=0;s.toil=0;ground(s,dt);if((s.t-=dt)<0){put(s,GO);s.wait=.3}break}
  if(!Number.isFinite(s.x+s.y+s.z+s.yaw)){Object.assign(s,{x:-6,y:0,z:5,yaw:0,pitch:0,roll:0,v:0});put(s,GO)}};
 // ---------- the others ----------
 const r3=v=>Math.round(v*1000);let told='';const live=()=>list.slice(0,built),tell=()=>{if(!N.on||!N.lead)return;const L=live().map(s=>[r3(s.x),r3(s.y),r3(s.z),r3(turnTo(0,s.yaw)),r3(turnTo(0,s.pitch)),r3(turnTo(0,s.roll)),s.mode,s.units,Math.round(s.tilt*100),s.toil?1:0]),j=JSON.stringify(L);if(j===told)return;told=j;N.send('rb',L)};
 const trim=s=>{while(s.tank.length&&s.tank.reduce((m,t)=>m+t.units,0)>s.units)s.tank.pop()},ok=k=>k<built?list[k]:null;
 Object.assign(N.handlers,{rb:(f,L)=>{if(f!==N.host||!Array.isArray(L))return;L.forEach((a,i)=>{const s=ok(i);if(!s||!Array.isArray(a)||!a.every(Number.isFinite))return;s.to=a;s.units=clamp(a[7],0,1e4);trim(s);const m=clamp(a[6]|0,0,9);if(m!==s.mode){const was=s.mode;s.mode=m;if(m===FLY||was===PIPE||Math.hypot(a[0]/1000-s.x,a[2]/1000-s.z)>4)place(s,a);turned(s,was,m)}})},
  rk:(f,k,x,z)=>{const s=ok(k);if(s&&Number.isFinite(x+z)&&kickable(s))boot(s,f,x/1000,z/1000)},rg:(f,k,id)=>{const s=ok(k);if(s&&f===N.host)bump(s,id)}});
 const place=(s,a)=>{s.x=a[0]/1000;s.y=a[1]/1000;s.z=a[2]/1000;s.yaw=a[3]/1000;s.pitch=a[4]/1000;s.roll=a[5]/1000},kickable=s=>s.mode===GO||s.mode===POUR||s.mode===JAM||s.mode===RIDE;
 const follow=(s,dt)=>{const a=s.to;if(!a)return;const k=1-Math.exp(-dt*11),x=s.x,z=s.z;s.x+=(a[0]/1000-s.x)*k;s.y+=(a[1]/1000-s.y)*k;s.z+=(a[2]/1000-s.z)*k;s.yaw+=turnTo(s.yaw,a[3]/1000)*k;s.pitch+=turnTo(s.pitch,a[4]/1000)*k;s.roll+=turnTo(s.roll,a[5]/1000)*k;s.tilt+=(a[8]/100-s.tilt)*k;s.toil=a[9];const[p,q]=F(s);s.v=near(s.v,((s.x-x)*p+(s.z-z)*q)/Math.max(dt,1e-3),8,dt)};
 const o={list,get live(){return live()},closed,seek,clear,topple:s=>topple(s),mode:(s,m,t)=>put(s,m,t),
  /** what is in the tanks: it is still in the hall */
  held:()=>live().reduce((m,s)=>m+s.units,0),
  /** for whoever joins, and for the saved hall */
  get state(){return live().map(s=>[r3(s.x),r3(s.y),r3(s.z),r3(turnTo(0,s.yaw)),r3(turnTo(0,s.pitch)),r3(turnTo(0,s.roll)),s.mode,s.tank.map(t=>t.id)])},
  set state(L){if(!Array.isArray(L))return;L.slice(0,2).forEach((a,i)=>{if(!Array.isArray(a)||!a.slice(0,7).every(Number.isFinite))return;while(list.length<=i)make(list.length);const s=list[i];place(s,a);s.to=null;s.path=s.goal=s.hop=null;s.mode=clamp(a[6]|0,0,9);if(s.mode>=FALL&&s.mode<=FLY){s.mode=PIPE}if(s.mode===BACK||s.mode===POUR)s.mode=GO;s.t=s.mode===JAM?30:s.mode===PIPE?2:0;s.vx=s.vy=s.vz=0;s.tank=(Array.isArray(a[7])?a[7]:[]).slice(0,600).map(id=>C.all[id]).filter(Boolean);s.units=s.tank.reduce((m,t)=>m+t.units,0)});built=Math.max(built,Math.min(2,L.length))},
  /** bought: how many of them there are */
  set(k){while(list.length<k)make(list.length);const was=built;built=k;for(const s of list)s.g.visible=s.k<k;if(N.lead)for(let i=was;i<k;i++){const s=list[i],[x,z]=clear(-6.2,i?-5.6:5.6);s.x=x;s.z=z;s.y=0}},
  /** all over again */
  clear0(){for(const s of list){s.tank=[];s.units=0;s.flies=[];s.path=s.goal=s.hop=s.to=null;s.mode=GO;s.tilt=s.pitch=s.roll=s.y=0;s.x=-6.2;s.z=s.k?-5.6:5.6}},
  look(eye,dir,far){let b=null,bd=far;for(const s of live()){if(!kickable(s))continue;const t=V.set(s.x-eye.x,s.y+.36-eye.y,s.z-eye.z).dot(dir);if(t<.1||t>bd)continue;if(V.addScaledVector(dir,-t).length()<.40){bd=t;b=s.ent}}return b},
  use(s){if(!kickable(s))return;N.send('rk',s.k,r3(C.me.x),r3(C.me.z));boot(s,C.id(),C.me.x,C.me.z)},
  hint:s=>s.mode===JAM?'Kick it loose':s.mode===RIDE?'Pull it off the belt':'Kick the robot',
  /** 60 times a second */
  step(dt){if(!built)return;n++;for(const s of live()){if(N.lead)step1(s,dt);else follow(s,dt);
    // nobody can stand in it
    const m=C.me,d=Math.hypot(m.x-s.x,m.z-s.z);if(d<.52&&Math.abs(m.y-s.y)<.5&&!m.sit&&!m.down&&s.mode<PIT){const k=(.52-d)*dt*90/(d||1);m.vx+=(m.x-s.x)*k;m.vz+=(m.z-s.z)*k}}
   if(N.lead&&n%6===0)tell()},
  /** somebody else's computer says that robot k has taken this one */
  gone(k,it){const s=list[k];if(!s)return;s.tank.push(it.t);s.units+=it.t.units;fly(s,it.t,it.b.translation(),it.b.rotation())},
  draw(dt,time){for(const s of live()){const g=s.g,inn=s.mode===PIPE;g.visible=!inn;if(inn)continue;s.wob=Math.max(0,(s.wob||0)-dt*2.2);s.gulp=Math.max(0,(s.gulp||0)-dt);const j=s.mode===JAM&&s.toil?.012:s.wob*.04,mv=s.mode===JAM&&s.toil?1.6:s.mode===RIDE||s.mode===PIT?s.toil*1.4:s.v;
    // it turns over its middle, not over its feet
    EU.set(s.pitch+Math.sin(time*31)*j,s.yaw,s.roll+Math.sin(time*37)*j,'YXZ');g.quaternion.setFromEuler(EU);V.set(0,-.22,0).applyQuaternion(g.quaternion);g.position.set(s.x+V.x,s.y+.22+V.y,s.z+V.z);
    s.run=(s.run+mv*dt)%LOOP;for(let i=0;i<LUGS*2;i++){const w=i<LUGS?-1:1;let u=((i%LUGS)/LUGS*LOOP+s.run)%LOOP;let y,z,a;const L=2*TL,R=Math.PI*TR;if(u<L){y=-TR;z=-TL+u;a=0}else if((u-=L)<R){a=-u/TR;y=-Math.cos(u/TR)*TR;z=TL+Math.sin(u/TR)*TR}else if((u-=R)<L){y=TR;z=TL-u;a=Math.PI}else{u-=L;a=Math.PI-u/TR;y=Math.cos(u/TR)*TR;z=-TL-Math.sin(u/TR)*TR}s.lugs.setMatrixAt(i,MX.makeRotationX(a).setPosition(w*.235,TR+.014+y,z))}s.lugs.instanceMatrix.needsUpdate=true;
    s.brush.rotation.x-=dt*((s.mode===GO||s.mode===JAM)&&s.toil||s.gulp?11:0);const e=s.tilt*s.tilt*(3-2*s.tilt);s.lid.rotation.x=e*1.95;
    for(const r of s.rods){A.set(r.userData.s*.262,.33,-.02);B.set(r.userData.s*.215,.16,-.24).applyAxisAngle(V.set(1,0,0),s.lid.rotation.x).add(s.lid.position);B.x=r.userData.s*.262;V.subVectors(B,A);const l=V.length();r.position.addVectors(A,B).multiplyScalar(.5);r.scale.set(1,l,1);r.quaternion.setFromUnitVectors(UPV,V.normalize())}
    // the eye: it looks where it wants to go, at whoever is near, or nowhere in particular
    {let ty=0,tx=0;const p=s.mode<PIT?people().filter(p=>Math.hypot(p.x-s.x,p.z-s.z)<2.6)[0]:null;if(s.mode===DIZZY){ty=Math.sin(time*7)*1.1;tx=Math.sin(time*5)*.4}else if(s.mode===JAM)tx=-.5+.12*Math.sin(time*9);else if(s.mode===RIDE||s.mode===PIT){ty=Math.sin(time*2.3)*1.5;tx=.3}else if(p&&(Math.sin(time*.7+s.k*2)>.1||s.wob)){ty=turnTo(s.yaw,Math.atan2(-(p.x-s.x),-(p.z-s.z)));tx=.75}else if(s.mode===POUR){ty=2.4*Math.sin(time*.9);tx=-.25}else{ty=Math.sin(time*1.3+s.k)*.5;tx=-.30}s.hy=near(s.hy,clamp(ty,-2.6,2.6),6,dt);s.hx=near(s.hx,tx,6,dt);s.head.rotation.set(s.hx,s.hy,s.mode===DIZZY?Math.sin(time*4)*.25:0,'YXZ')}
    s.led.material.color.setHex(s.mode===JAM||s.mode===RIDE||s.mode===PIT?(time*3|0)%2?0xff2a18:0x330704:s.mode===DIZZY?0xffa020:full(s)?0xffc428:0x44ff66);
    // what is in the tank
    g.updateMatrixWorld(true);const N1=Math.min(s.seat.length,s.tank.length,Math.ceil(s.seat.length*s.units/Math.max(1,cap()))),spill=e>.55?1-(e-.55)*1.2:1;for(let i=0;i<Math.ceil(N1*spill);i++){const t=s.tank[s.tank.length-1-i],[x,y,z,q]=s.seat[i];S1.setScalar(Math.min(1,.085/t.R));MX.compose(V.set(x,y+e*.02,z+e*.16*(y/.25)),q,S1).premultiply(s.lid.matrixWorld);C.put(t,MX)}
    for(let i=s.flies.length-1;i>=0;i--){const f=s.flies[i];f.u+=dt/.26;if(f.u>=1){s.flies.splice(i,1);continue}A.set(0,.10,-.40).applyMatrix4(g.matrixWorld);V.set(f.x,f.y,f.z).lerp(A,f.u);S1.setScalar(1+(Math.min(1,.07/f.t.R)-1)*f.u);C.put(f.t,MX.compose(V,f.q,S1))}}}};
 return o}
