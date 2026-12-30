/* The suction hose for the containers (the owner's choice, 2026-12-30): one on either side of the hall. A pipe along the wall ends over the hopper of a press; at its other end, on the roof
   of the middle container, hangs a thick hose that has to be held by hand. Whoever has it (broom.kind 2: both hands are busy) sucks with the left button whatever lies in front of the nozzle.
   Now and then something gets stuck: a bulge that has to be knocked out, by a colleague with two blows, by oneself with four. A colleague who stands in the way loses the helmet and the basket.
   Who holds it says so ('ha'), the pieces go with the ordinary 'x', and how many they were with 'hj'; the computer in charge puts those into the press at once, what one sees in the pipe is
   only for the eyes. So nothing can get lost on the way, and every piece is counted once. */
import {THREE,G,TAU,val,clamp,rnd,lit,scene} from './core.js';
import {N} from './net.js';
import {cbox,cylG,muv,M,cv,tex,text,STEN,conts} from './world.js';
import {HX} from './press.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/** how long the hose is; the front of the containers and their roof; where the pipe runs along the walls */
export const LONG=9.8;const FRONT=15.7,ROOF=2.56,PY=3.02,TY=6.05,WZ=21.38,EX=-65.55,SEG=44,FINE=4,SIDES=14,RAD=.072,/** it does not bend tighter than this */BEND=.30,WIDE=[8,4,2,1];
const V=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3(),T=new THREE.Vector3(),U=new THREE.Vector3(),W=new THREE.Vector3(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),MX=new THREE.Matrix4(),S1=new THREE.Vector3(),DOWN=new THREE.Vector3(0,-1,0),FWD=new THREE.Vector3(0,0,-1);
/** C: me, broom, items, press, K, crew(): the colleagues, id(): who I am, units(it), rare(t), kill(it), met(t), tick, play, from, no(text), put(t, matrix): draws a piece, junk(): any piece, hat: a helmet,
    landed(m, u): so many have come out over this press, robbed(k): the hose has just taken my basket, free(): both hands are free, said(what, ...) */
export function makeHose(C){
 let built=false,acc=[0,0,0],beat=0,budget=0,freshT=0;const bald=new Map(),list=[];
 const mesh=(L,m,to)=>{const x=new THREE.Mesh(L.length>1?mergeGeometries(L.map(q=>q.index?q.toNonIndexed():q)):L[0],m);x.castShadow=x.receiveShadow=true;to.add(x);return x};
 const nozzle=()=>{const g=new THREE.Group(),tube=(a,b,l,z,open=false)=>cylG(a,b,l,26,open).rotateX(-Math.PI/2).translate(0,0,z),bar=z=>[muv(cbox(.032,.032,.15,.010)).translate(0,.170,z),muv(cbox(.028,.085,.028,.008)).translate(0,.125,z-.062),muv(cbox(.028,.085,.028,.008)).translate(0,.125,z+.062)];
  mesh([tube(.086,.086,.46,.02),tube(.140,.088,.13,-.275,true),tube(.088,.140,.13,-.275,true).applyMatrix4(MX.makeScale(-.97,.97,1)),tube(.104,.104,.05,.23),tube(.100,.100,.03,-.19)],M.yellow,g);mesh([...bar(.10),...bar(-.12)],M.rubber,g);mesh([new THREE.TorusGeometry(.140,.011,10,30).translate(0,0,-.34),tube(.112,.112,.022,.275)],M.gun,g);mesh([new THREE.CircleGeometry(.085,24).rotateY(Math.PI).translate(0,0,-.19)],M.black,g);
  // two hazard rings
  mesh([tube(.0885,.0885,.07,-.02,true)],M.hazS,g);return g};
 /** the pipe: straight pieces, round elbows, flanges where they meet, clamps on the wall */
 const run=(P,r,to)=>{const k=r*2.6,L=[],F=[];let a=P[0].clone();const flange=(p,d)=>{Q.setFromUnitVectors(U.set(0,1,0),d);for(const s of[-.016,.016])F.push(cylG(r*1.36,r*1.36,.024,24).translate(0,s,0).applyQuaternion(Q).translate(p.x,p.y,p.z));for(let i=0;i<8;i++){const b=(i+.5)/8*TAU;F.push(cylG(.011,.011,.078,6).translate(Math.cos(b)*r*1.2,0,Math.sin(b)*r*1.2).applyQuaternion(Q).translate(p.x,p.y,p.z))}};
  const line=(p,q)=>{const d=q.clone().sub(p),l=d.length();d.normalize();Q.setFromUnitVectors(U.set(0,1,0),d);L.push(muv(cylG(r,r,l,22,true)).translate(0,l/2,0).applyQuaternion(Q).translate(p.x,p.y,p.z));const n=Math.max(1,Math.round(l/5));for(let i=1;i<n;i++)flange(p.clone().addScaledVector(d,l*i/n),d.clone())};
  for(let i=1;i<P.length;i++){const p=P[i];if(i===P.length-1){line(a,p);break}const i1=p.clone().add(V.subVectors(P[i-1],p).setLength(k)),o1=p.clone().add(V.subVectors(P[i+1],p).setLength(k));line(a,i1);flange(i1,V.subVectors(p,P[i-1]).normalize().clone());L.push(muv(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(i1,p.clone(),o1),10,r,22)));flange(o1,V.subVectors(P[i+1],p).normalize().clone());a=o1}
  for(const g of[...L,...F])for(const n in g.attributes)if(!['position','normal','uv'].includes(n))g.deleteAttribute(n);mesh(L,M.grey,to);mesh(F,M.gun,to)};
 const make=()=>{built=true;const sign=tex(cv(1024,384,q=>{q.fillStyle='#d8a11c';q.fillRect(0,0,1024,384);q.strokeStyle='#15130e';q.lineWidth=14;q.strokeRect(16,16,992,352);text(q,'SUCTION HOSE',512,132,150,'#15130e',{font:STEN,wt:400,mw:920});text(q,'FOR JUNK. DO NOT PUT PEOPLE IN IT AGAIN.',512,276,72,'#15130e',{wt:700,mw:920})}));
  const ribs=tex(cv(4,64,(q,w,h)=>{const l=q.createLinearGradient(0,0,0,h);for(const[a,c]of[[0,'#17191b'],[.16,'#15171a'],[.34,'#4e5559'],[.5,'#5d656a'],[.66,'#474d51'],[.84,'#1b1e20'],[1,'#17191b']])l.addColorStop(a,c);q.fillStyle=l;q.fillRect(0,0,w,h)}),true),mat=lit(new THREE.MeshStandardMaterial({map:ribs,color:0x74777a,roughness:.88}),{alb:[.13,.14,.15]});
  for(const side of[1,-1]){const own=conts.filter(k=>Math.sign(k.z)===side),x0=own.reduce((n,k)=>n+k.x,0)/own.length,g=new THREE.Group(),pipes=new THREE.Group(),nz=nozzle();g.add(pipes,nz);scene.add(g);const at=(x,y,z)=>new THREE.Vector3(x,y,z*side);
   // the pump on the roof of the container, on two skids, with its motor beside it
   const z0=18.3;mesh([cylG(.40,.40,.86,34).rotateX(Math.PI/2),cylG(.24,.40,.18,34).rotateX(-Math.PI/2).translate(0,0,-.52),cylG(.40,.24,.18,34).rotateX(-Math.PI/2).translate(0,0,.52)].map(q=>muv(q).translate(x0,PY,z0*side)),M.orange,g);
   mesh([-.28,0,.28].map(z=>cylG(.415,.415,.035,34).rotateX(Math.PI/2).translate(x0,PY,(z0+z)*side)).concat([-.30,.30].flatMap(z=>[muv(cbox(1.02,.07,.10,.006)).translate(x0,ROOF+.035,(z0+z)*side),muv(cbox(.07,.20,.08,.005)).translate(x0-.28,ROOF+.15,(z0+z)*side),muv(cbox(.07,.20,.08,.005)).translate(x0+.28,ROOF+.15,(z0+z)*side)])),M.gun,g);
   mesh([cylG(.15,.15,.46,24).rotateX(Math.PI/2).translate(x0+.62,ROOF+.24,z0*side),...Array.from({length:9},(_,i)=>cylG(.168,.168,.012,24).rotateX(Math.PI/2).translate(x0+.62,ROOF+.24,(z0-.16+i*.04)*side)),muv(cbox(.24,.10,.30,.006)).translate(x0+.62,ROOF+.09,z0*side),muv(cbox(.16,.12,.05,.006)).translate(x0+.47,ROOF+.24,(z0-.26)*side)],M.gun,g);
   // the sign, on the edge of the roof
   {const s=new THREE.Mesh(new THREE.PlaneGeometry(1.12,.42),lit(new THREE.MeshStandardMaterial({map:sign,roughness:.6}),{alb:[.4,.32,.1]}));if(side>0)s.rotateY(Math.PI);s.position.set(x0+side*.86,ROOF+.27,(FRONT+.10)*side-side*.014);g.add(s);mesh([muv(cbox(1.14,.44,.02,.003)).translate(x0+side*.86,ROOF+.27,(FRONT+.115)*side),muv(cbox(.04,.10,.16,.003)).translate(x0+side*.86-.4,ROOF+.02,(FRONT+.18)*side),muv(cbox(.04,.10,.16,.003)).translate(x0+side*.86+.4,ROOF+.02,(FRONT+.18)*side)],M.gun,g)}
   // the hose itself: rings along a rope, redrawn every frame
   const R=SEG*FINE+1,geo=new THREE.BufferGeometry(),pos=new Float32Array(R*(SIDES+1)*3),nor=new Float32Array(pos.length),uv=new Float32Array(R*(SIDES+1)*2),ix=[];for(let i=0;i<R;i++)for(let j=0;j<=SIDES;j++){const k=i*(SIDES+1)+j;uv[k*2]=j/SIDES*.45;uv[k*2+1]=i*2;if(i<R-1&&j<SIDES)ix.push(k,k+1,k+SIDES+1,k+1,k+SIDES+2,k+SIDES+1)}
   geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(ix);const h=new THREE.Mesh(geo,mat);h.frustumCulled=false;h.castShadow=h.receiveShadow=true;g.add(h);
   const s={k:list.length,side,x0,g,pipes,nz,geo,by:0,on:false,clog:0,cu:.5,left:200,row:-1,own,root:at(x0,PY-.16,FRONT-.20),out:at(0,-.72,-.69).normalize(),P:[],O:[],flies:[],lumps:[],due:[],wob:0,len:1.6,back:0};s.ent={kind:'hose',s};s.tail=at(x0,1.7,FRONT-.55);nz.position.copy(rest(s,new THREE.Vector3()));for(let i=0;i<=SEG;i++){const p=s.root.clone().lerp(nz.position,i/SEG);s.P.push(p);s.O.push(p.clone())}list.push(s)}};
 const mach=s=>{const m=C.press.list[s.side<0?1:2];return m?.lv?m:C.press.list[0]};
 const pipe=s=>{const m=mach(s);if(s.row===m.row)return;s.row=m.row;for(const c of[...s.pipes.children]){c.geometry.dispose();s.pipes.remove(c)}const p=(x,y,z)=>new THREE.Vector3(x,y,z),z=q=>q*s.side,e=m.z+s.side*.72;
  run([p(s.x0,PY-.13,z(FRONT-.17)),p(s.x0,PY,z(FRONT+.25)),p(s.x0,PY,z(17.75))],.115,s.pipes);run([p(s.x0,PY,z(18.85)),p(s.x0,PY,z(WZ)),p(s.x0,TY,z(WZ)),p(EX,TY,z(WZ)),p(EX,TY,e),p(EX,1.86,e),p(EX+.42,1.52,e)],.15,s.pipes);
  const L=[];for(let x=s.x0-2.4;x>EX+1;x-=4.6)L.push(muv(cbox(.07,.07,.62,.004)).translate(x,TY-.20,z(WZ+.20)),cylG(.178,.178,.05,22,true).rotateZ(Math.PI/2).translate(x,TY,z(WZ)));for(let q=Math.abs(WZ)-2.4;q>Math.abs(e)*(e*s.side<0?-1:1)+1;q-=4.6)L.push(muv(cbox(.56,.07,.07,.004)).translate(EX-.18,TY-.20,z(q)),cylG(.178,.178,.05,22,true).rotateX(Math.PI/2).translate(EX,TY,z(q)));mesh(L,M.gun,s.pipes)};
 /** where the nozzle hangs when nobody has it: as low as a hand is, or above the crates that still stand there */
 const rest=(s,v)=>{let y=1.22;const x=s.x0,z=(FRONT-.55)*s.side;C.K.around(x-.16,x+.16,z-.16,z+.16,c=>{if(!c.cont&&c.y1<2.3)y=Math.max(y,c.y1+.42)});return v.set(x,Math.min(y,2.30),z)};
 const my=()=>C.id(),mine=()=>list.find(s=>s.by===my());
 /** the end of the hose in somebody's hands: eye, and where that person looks */
 const pose=(s,eye,yaw,pitch,out=1)=>{const j=s.on?.0035:0;E.set(clamp((pitch||0)*.85-.10,-1.0,.6),yaw,0);s.nz.quaternion.setFromEuler(E);V.set(.15+rnd(-j,j),-.37+rnd(-j,j),-.53*out).applyQuaternion(Q.setFromEuler(E.set(clamp((pitch||0)*.55-.05,-.7,.45),yaw,0)));s.nz.position.copy(eye).add(V);s.nz.updateMatrixWorld();return s.nz};
 const mouth=(s,v)=>v.set(0,0,-.36).applyQuaternion(s.nz.quaternion).add(s.nz.position),aim=(s,v)=>v.copy(FWD).applyQuaternion(s.nz.quaternion);
 const snd=(s,f)=>{const p=s.nz.position;C.from(p.x,p.z,f)};
 const release=(s,why)=>{if(s.by!==my())return;s.by=0;s.on=false;s.back=0;if(C.broom.kind===2)C.broom.on=false;flushOut(s);N.send('ha',s.k,0);C.play('iron',.25,{r:.8});if(why)C.no(why)};
 const flushOut=s=>{if(!acc[2])return;const[u,w,n]=acc;acc=[0,0,0];N.send('hj',s.k,u,w,n);arrive(s,u,w,n)},arrive=(s,u,w,n)=>{if(N.lead)C.press.eat(u,w,mach(s));s.due.push([2.3,u,n])};
 const fly=(s,t,p,q,d=0)=>{if(s.flies.length<90)s.flies.push({t,p:new THREE.Vector3(p.x,p.y,p.z),q:new THREE.Quaternion(q.x,q.y,q.z,q.w),u:-d,l:rnd(.16,.24)})};
 const stick=(s,cu)=>{s.clog=4;s.cu=cu;s.wob=1;s.on=false;snd(s,()=>{C.play('groan',.45,{r:1.5});C.play('thud',.6,{r:.7});C.play('squelch',.4,{r:.6})});C.said('clog',s)},clogUp=(s,cu=rnd(.3,.7))=>{flushOut(s);N.send('hc',s.k,Math.round(cu*1000));stick(s,cu)};
 const more=()=>rnd(120,240)*(1+.9*(G.S.lv.hose||1));
 const blow=(s,by)=>{if(!s.clog)return;const own=by===s.by;s.clog=Math.max(0,s.clog-(own?1:2));s.wob=1;at(s,s.cu,B);C.from(B.x,B.z,()=>{C.play('punch',.6,{r:.8});C.play('soft',.5,{r:.6});if(!s.clog){C.play('air',.7,{r:.8});C.play('splat',.5,{r:.7});C.play('junkfall',.4,{r:1.2,at:.1})}});if(!s.clog){s.lumps.push({u:s.cu,k:2.6});if(s.by===my()){s.left=more();freshT=.9}C.said('loose',s,by)}};
 /** a place on the hose: 0 at the pipe, 1 at the nozzle */
 const at=(s,u,v)=>{const x=clamp(u,0,1)*SEG,i=Math.min(SEG-1,x|0);return v.lerpVectors(s.P[i],s.P[i+1],x-i)};
 /** the hose drags the hat off somebody's head, and what is in the basket with it */
 const strip=(s,id)=>{bald.set(id,26);const w=C.crew().get(id),me=id===my(),p=w?A.set(w.tx,w.ty+1.72,w.tz):me?A.set(C.me.x,C.me.y+1.72,C.me.z):null;if(p&&C.hat)fly(s,C.hat,p,Q.identity());snd(s,()=>{C.play('whoof',.5,{r:1.3});C.play('plastic',.6,{r:.7,at:.12})});if(me){const r=C.robbed(s);if(r){const[u,w,n,L]=r;N.send('hj',s.k,u,w,n);arrive(s,u,w,n);L.slice(0,40).forEach((t,i)=>fly(s,t,{x:p.x+rnd(-.2,.2),y:p.y-.7,z:p.z+rnd(-.2,.2)},Q.random(),i*.02))}}C.said('hat',s,id)};
 const ok=k=>built&&list[k]&&(G.S.lv.hose||0)>0?list[k]:null;
 Object.assign(N.handlers,{ha:(f,k,on)=>{const s=ok(k);if(!s)return;if(!on){if(s.by===f){s.by=0;s.on=false;s.back=0}return}if(s.by===my()){if(my()<f)return;/* both at the same moment: the one with the lower number has it */flushOut(s);C.broom.on=false}s.by=f},
  hj:(f,k,u,w,n)=>{const s=ok(k);if(s&&u>0&&u<2e4&&w>=u&&w<u*3e3&&n>0)arrive(s,u,w,Math.min(n,400))},hc:(f,k,c)=>{const s=ok(k);if(s&&Number.isFinite(c))stick(s,clamp(c/1000,.05,.95))},hk:(f,k)=>{const s=ok(k);if(s)blow(s,f)},hh:(f,k,id)=>{const s=ok(k);if(s)strip(s,id)}});
 const o={list,bald,get mine(){return built&&(G.S.lv.hose||0)>0?mine():undefined},of:id=>built&&(G.S.lv.hose||0)>0?list.find(s=>s.by===id):undefined,pose,mouth,mach,
  /** for whoever joins, and for the saved hall */
  get state(){return list.map(s=>[s.by,s.clog,Math.round(s.cu*1000)])},set state(L){if(!Array.isArray(L)||!L.length)return;if(!built)make();L.forEach((q,i)=>{const s=list[i];if(!s||!Array.isArray(q))return;s.by=q[0]===my()?0:+q[0]||0;s.clog=clamp(q[1]|0,0,4);s.cu=clamp(q[2]/1000||.5,.05,.95)})},
  /** bought: 0 nothing */
  set(l){if(l&&!built)make();for(const s of list){s.g.visible=l>0;if(l)pipe(s);else s.by=0}},
  /** what somebody looks at: a clogged hose, or the nozzle nobody has. far: how far away it may be */
  look(eye,dir,far){if(!built||!G.S.lv.hose||mine())return null;let b=null,bd=far;for(const s of list){const p=s.clog?at(s,s.cu,A):s.by?null:A.copy(s.nz.position);if(!p)continue;const t=V.subVectors(p,eye).dot(dir);if(t<.1||t>bd)continue;if(V.addScaledVector(dir,-t).length()<(s.clog?.30:.34)){bd=t;b=s.ent}}return b},
  /** E at it */
  use(s){if(s.clog){N.send('hk',s.k);blow(s,my());return}if(s.by||!C.free())return;s.by=my();C.broom.on=true;C.broom.kind=2;s.left=Math.max(40,s.left);budget=0;N.send('ha',s.k,1);C.play('iron',.3,{r:1.1});C.play('grab',.3);C.said('take',s)},
  /** E while one holds it: knock, or put it back */
  press(){const s=mine();if(!s)return;if(s.clog)o.use(s);else if(freshT<=0)release(s)},drop(){const s=mine();if(s)release(s)},
  hint(k,sp,touch){const s=mine();return s.clog?k('E')+'Knock it loose':!mach(s).room(1)?'The press is full'+sp+k('E')+'Let go':(touch?'':'<b>Left button</b>')+'Suck'+sp+k('E')+'Let go'},
  /** 60 times a second */
  step(dt,go){if(!built||!G.S.lv.hose)return;freshT-=dt;for(const[i,t]of bald)t-dt>0?bald.set(i,t-dt):bald.delete(i);const crew=C.crew();for(const s of list){if(s.by&&s.by!==my()&&!crew.has(s.by)){s.by=0;s.back=0}if(s.by&&s.by!==my()){const w=crew.get(s.by);s.on=!!(w.fl&64)&&!s.clog}else if(!s.by)s.on=false}
   const s=mine();if(!s)return;pose(s,V.set(C.me.x,C.me.y+(C.me.eye||1.7),C.me.z).clone(),C.me.yaw,C.me.pitch);if(!C.broom.on||C.broom.kind!==2){release(s);return}if(s.nz.position.distanceTo(s.root)>LONG&&V.set(C.me.x,C.me.y+1.1,C.me.z).distanceTo(s.root)>LONG){release(s,'That is all the hose there is');return}
   const m=mach(s);s.on=go&&!s.clog&&m.room(1);if(++beat%8===0)flushOut(s);if(!s.on){budget=0;return}const rate=val('hose');budget=Math.min(budget+rate*dt,rate*.10+2);if(beat%2||budget<=0)return;mouth(s,A);aim(s,B);
   const L=[];for(const it of C.items){if(it.counted||it.held||it.belt||it.t.cube||it.fix&&!it.box)continue;const p=it.b.translation();V.set(p.x-A.x,p.y-A.y,p.z-A.z);const d=V.length();if(d<2.3&&(d<.42||V.dot(B)>d*.42))L.push([d*(1.35-.35*V.dot(B)/(d||1)),it])}L.sort((a,b)=>a[0]-b[0]);
   let i=0;for(const[d,it]of L){if(budget<=0)break;const u=C.units(it);if(!m.room(acc[0]+u))break;budget-=u;const p=it.b.translation(),r=it.b.rotation();fly(s,it.t,p,r,i++*.02);acc[0]+=u;acc[1]+=u*C.rare(it.t);acc[2]++;if(it.t.relic)C.met(it.t);C.tick('pieces');if(it.box)it.box.n--;N.send('x',it.id,2+s.k);C.kill(it);if(--s.left<=0){clogUp(s);return}}
   if(i)C.said('suck',s,i);
   // whoever stands in front of it
   for(const w of crew.values()){if(bald.has(w.id))continue;V.set(w.tx-A.x,w.ty+1.62-A.y,w.tz-A.z);const d=V.length();if(d<1.15&&V.dot(B)>d*.45){N.send('hh',s.k,w.id);strip(s,w.id);clogUp(s,.82);break}}},
  /** somebody else's hose has taken this one */
  gone(k,it){const s=ok(k);if(s)fly(s,it.t,it.b.translation(),it.b.rotation())},
  /** once a frame. eye: mine, when I hold it */
  draw(dt,cam,me){if(!built||!G.S.lv.hose)return;for(const s of list){pipe(s);if(s.by===my()){const e=A.set(me.x,me.y+(me.eye||1.7),me.z);pose(s,e.distanceTo(cam.position)<.8?cam.position:e.clone(),me.yaw,me.pitch)}else if(!s.by){rest(s,V);s.back+=dt;const e=1-Math.exp(-dt*(1.2+s.back*2.4));s.nz.position.lerp(V,e);Q.setFromUnitVectors(FWD,DOWN);s.nz.quaternion.slerp(Q,e)}
    rope(s,dt);skin(s,dt);
    for(let i=s.due.length-1;i>=0;i--){const d=s.due[i];if((d[0]-=dt)>0)continue;s.due.splice(i,1);C.landed(mach(s),d[1],d[2])}
    mouth(s,A);for(let i=s.flies.length-1;i>=0;i--){const f=s.flies[i];f.u+=dt;if(f.u<0){MX.compose(f.p,f.q,S1.setScalar(1));C.put(f.t,MX);continue}const k=f.u/f.l;if(k>=1){s.flies.splice(i,1);if(s.lumps.length<7&&Math.random()<.5)s.lumps.push({u:1,k:clamp(f.t.R*5,.35,1)});snd(s,()=>C.gulp(f.t));continue}const z=Math.min(1,.10/f.t.R);V.lerpVectors(f.p,A,k*k);V.y+=Math.sin(k*Math.PI)*.05;f.q.multiply(Q.setFromAxisAngle(U.set(.6,.8,0),dt*9));MX.compose(V,f.q,S1.setScalar(1+(z-1)*k*k));C.put(f.t,MX)}}}};
 /** what is in its way, looked up once a frame: the crates near it */
 const around=s=>{const L=s.near??=[];L.length=0;let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of s.P){a=Math.min(a,p.x);b=Math.max(b,p.x);c=Math.min(c,p.z);d=Math.max(d,p.z)}C.K.around(a-.2,b+.2,c-.2,d+.2,e=>{if(!e.cont&&L.length<60&&!L.includes(e))L.push(e)});s.hole=s.own.filter(k=>k.e.opened)};
 /** out of whatever it touches, the shortest way; true: it lies against something */
 const free=(p,s)=>{let hit=false;if(p.y<RAD+.012){p.y=RAD+.012;hit=true}
  for(const c of s.near){const x=clamp(p.x,c.x0,c.x1),y=clamp(p.y,c.y0,c.y1),z=clamp(p.z,c.z0,c.z1),dx=p.x-x,dy=p.y-y,dz=p.z-z,d2=dx*dx+dy*dy+dz*dz;if(d2>=RAD*RAD)continue;hit=true;if(d2>1e-9){const d=Math.sqrt(d2),k=(RAD-d)/d;p.x+=dx*k;p.y+=dy*k;p.z+=dz*k}else{const u=c.y1-p.y,a=p.x-c.x0,b=c.x1-p.x,e=p.z-c.z0,f=c.z1-p.z,m=Math.min(u,a,b,e,f);if(m===u)p.y=c.y1+RAD;else if(m===a)p.x=c.x0-RAD;else if(m===b)p.x=c.x1+RAD;else if(m===e)p.z=c.z0-RAD;else p.z=c.z1+RAD}}
  // the row of containers: over the roof, before the doors, or inside an open one, whichever is nearest
  const z=p.z*s.side,over=ROOF+RAD-p.y,front=z-(FRONT-RAD);if(over>0&&front>0){let m=Math.min(over,front),to=over<front?1:0,h=null;for(const k of s.hole){const a=Math.max(0,Math.abs(p.x-k.x)-1.08),b=Math.max(0,p.y-(ROOF-.20)),e=Math.max(0,z-21.5),d=Math.hypot(a,b,e);if(d<m){m=d;h=k}}hit=hit||m>0;if(h){p.x=clamp(p.x,h.x-1.08,h.x+1.08);p.y=Math.min(p.y,ROOF-.20);p.z=Math.min(z,21.5)*s.side}else if(to)p.y=ROOF+RAD;else p.z=(FRONT-RAD)*s.side}return hit};
 /** my own hose does not hang before my eyes: it comes over the right shoulder */
 const aside=p=>{const m=C.me,fx=-Math.sin(m.yaw),fz=-Math.cos(m.yaw),x=p.x-m.x,z=p.z-m.z,f=x*fx+z*fz,r=-x*fz+z*fx,h=p.y-m.y,w=.34+.42*clamp(f,0,1.6);if(f<-.3||f>1.7||h<1.05||r>w)return;const q=(w-r)*.05;p.x-=fz*q;p.z+=fx*q};
 /** how long a hose has to be that goes from one end to the other in an easy bow, without a kink */
 const easy=(s,tail)=>{const k=clamp(tail.distanceTo(s.root)*.42,.42,1.6),T=aim(s,V).multiplyScalar(-1);let L=0,x=s.root.x,y=s.root.y,z=s.root.z;for(let i=1;i<=12;i++){const u=i/12,v=1-u,a=v*v*v+3*v*v*u,b=3*v*u*u+u*u*u,c=3*v*v*u*k,d=3*v*u*u*k,X=s.root.x*a+tail.x*b+s.out.x*c+T.x*d,Y=s.root.y*a+tail.y*b+s.out.y*c+T.y*d,Z=s.root.z*a+tail.z*b+s.out.z*c+T.z*d;L+=Math.hypot(X-x,Y-y,Z-z);x=X;y=Y;z=Z}return L};
 /** A thick hose: it hardly stretches, it wants to be straight, and it cannot be bent tighter than BEND. Many small steps instead of many corrections in one, so that it swings and settles by itself.
     Both ends are held in the direction in which they come out of the pipe and out of the nozzle */
 const rope=(s,dt)=>{const own=s.by===my(),P=s.P,O=s.O,tail=s.tail.set(0,0,.28).applyQuaternion(s.nz.quaternion).add(s.nz.position),d=tail.distanceTo(s.root),want=clamp(easy(s,tail)*(s.by?1.12+.24*clamp((d-2.5)/3.5,0,1):1.05)+.05,1,LONG*1.4);s.len+=(want-s.len)*(1-Math.exp(-dt*5));const l=s.len/SEG;
  if(!s.end||s.end.distanceTo(tail)>2.5||P.some(p=>!Number.isFinite(p.x+p.y+p.z))){s.end=tail.clone();aim(s,T).multiplyScalar(-1);const k=s.len*.45;for(let i=0;i<=SEG;i++){const u=i/SEG,v=1-u;P[i].copy(s.root).multiplyScalar(v*v*v).addScaledVector(A.copy(s.root).addScaledVector(s.out,k),3*v*v*u).addScaledVector(B.copy(tail).addScaledVector(T,k),3*v*u*u).addScaledVector(tail,u*u*u);O[i].copy(P[i])}}
  // nobody touches it and it has settled: it is left alone, with a look now and then whether something under it is gone
  s.calm=s.by||s.wob>0||s.end.distanceTo(tail)>.002?0:(s.calm||0)+1;if(s.calm>150&&s.calm%90>8)return;
  around(s);const N0=clamp(Math.ceil(dt*60),1,2)*10,h=Math.min(dt,1/30)/N0,g=9.81*h*h,drag=Math.exp(-h*1.7),lim=l*l/BEND,from=s.from??=new THREE.Vector3();from.copy(s.end);aim(s,W).multiplyScalar(-1);/* the cuff at the nozzle gives a little */W.addScaledVector(V.subVectors(P[SEG-6],P[SEG]).normalize(),.75).normalize();(s.dir??=W.clone());const d0=B.copy(s.dir).clone();
  for(let q=1;q<=N0;q++){const e=q/N0;s.end.lerpVectors(from,tail,e);s.dir.lerpVectors(d0,W,e).normalize();
   for(let i=2;i<SEG-1;i++){const p=P[i],o1=O[i];V.subVectors(p,o1).multiplyScalar(drag);o1.copy(p);p.add(V);p.y-=g;if(s.on||s.wob>0){const j=s.on?.00035:s.wob*.0016;p.x+=rnd(-j,j);p.y+=rnd(-j,j);p.z+=rnd(-j,j)}}
   // neighbours drag each other along: that takes the trembling out of it, not the swinging
   for(let i=2;i<SEG-1;i++){const a=P[i],b=P[i+1];V.subVectors(b,O[i+1]).sub(U.subVectors(a,O[i])).multiplyScalar(.12);if(i+1<SEG-1)O[i+1].add(V);O[i].sub(V)}
   for(let k=0;k<4;k++){P[0].copy(s.root);P[1].copy(s.root).addScaledVector(s.out,l);P[SEG].copy(s.end);P[SEG-1].copy(s.end).addScaledVector(s.dir,l);const back=k&1;
    for(let c=0;c<SEG;c++){const i=back?SEG-1-c:c,a=P[i],b=P[i+1];V.subVectors(b,a);const e=V.length();if(e<1e-6)continue;const wa=i<2?0:1,wb=i+1>SEG-2?0:1;if(!(wa+wb))continue;V.multiplyScalar((e-l)/e/(wa+wb));if(wa)a.add(V);if(wb)b.sub(V)}
    // stiff over short pieces and over long ones; tighter than it can bend: all the way back
    for(const n of WIDE){/* over long spans its stiffness can do little against its weight (with the fourth power, like any beam): drawn far out it sags and lies on the floor */const top=lim*n*n,stiff=.05*Math.min(1,Math.pow(.36/(n*l),4));for(let c=n;c<=SEG-n;c++){const i=back?SEG-c:c,a=P[i-n],m=P[i],b=P[i+n];V.addVectors(a,b).multiplyScalar(.5).sub(m);const e=V.length()*2,f=e>top?stiff+(1-stiff)*(1-top/e):stiff;const wm=i>1&&i<SEG-1?1:0,wa=i-n>1?.5:0,wb=i+n<SEG-1?.5:0,w=wm+(wa+wb)*.5;if(!w)continue;V.multiplyScalar(f/w);if(wm)m.add(V);if(wa)a.addScaledVector(V,-.5);if(wb)b.addScaledVector(V,-.5)}}}
   for(let i=2;i<SEG-1;i++){const p=P[i];if(own&&i<SEG-4)aside(p);if(free(p,s))/* it rubs */O[i].lerp(p,.12)}}
  s.wob=Math.max(0,s.wob-dt*2.4)};
 const cat=(a,b,c,d,t,v)=>{for(const k of['x','y','z']){const p=a[k],q=b[k],r=c[k],s=d[k];v[k]=q+.5*t*(r-p+t*(2*p-5*q+4*r-s+t*(3*(q-r)+s-p)))}return v};
 const skin=(s,dt)=>{for(let i=s.lumps.length-1;i>=0;i--)if((s.lumps[i].u-=dt*1.9)<-.05)s.lumps.splice(i,1);const P=s.P,p=s.geo.attributes.position.array,n=s.geo.attributes.normal.array,R=SEG*FINE;U.set(1,0,0);let k=0;const beatR=s.clog?.10+.006*Math.sin(performance.now()/70)+s.wob*.02:0;
  for(let r=0;r<=R;r++){const i=Math.min(SEG-1,(r/FINE)|0),t=r/FINE-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(SEG,i+2)];cat(a,b,c,d,t,A);cat(a,b,c,d,Math.min(1,t+.05),B);if(t+.05>1)cat(a,b,c,d,t-.05,T).sub(A).negate();else T.subVectors(B,A);T.normalize();U.addScaledVector(T,-U.dot(T)).normalize();W.crossVectors(T,U);
   const u=r/R;let q=RAD;if(s.clog){const e=(u-s.cu)*s.len/.17;q+=beatR*Math.exp(-e*e)}for(const m of s.lumps){const e=(u-m.u)*s.len/.12;if(e*e<6)q+=.034*m.k*Math.exp(-e*e)}
   for(let j=0;j<=SIDES;j++,k+=3){const f=j/SIDES*TAU,x=Math.cos(f),y=Math.sin(f),X=U.x*x+W.x*y,Y=U.y*x+W.y*y,Z=U.z*x+W.z*y;n[k]=X;n[k+1]=Y;n[k+2]=Z;p[k]=A.x+X*q;p[k+1]=A.y+Y*q;p[k+2]=A.z+Z*q}}
  s.geo.attributes.position.needsUpdate=s.geo.attributes.normal.needsUpdate=true};
 return o}
