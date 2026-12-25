// Gameplay: junk, boxes, sound, player, sluice, input, frame loop.
import {THREE,$,U,T,G,KEY,QUOTA,TYPES,UP,shutOff,DEPTHS,LINES,BONUS,SET,saveSet,LAMPS,LAMP,fresh,save,val,rnd,pick,clamp,mix,ss,fmt,usd,HP,TAU,touch,ren,scene,cam,geo,meshGeo,lit,plain} from './core.js';
import * as W from './world.js';
import * as K from './stock.js';
import {makeBales,putBale,flushBale} from './bales.js';
import {makeBasket} from './basket.js';
import {makeCart} from './cart.js';
import {makeBroom} from './broom.js';
import {makePhone,JOBS} from './phone.js';
import {N,connect,leaveShift,newCode,way} from './net.js';
import {makeCoop} from './coop.js';
import {WORTH,TIER,relicFrag} from './relics.js';
import {FINDS,KEYS,AWARDS,tick,check,drawAwards,photograph} from './awards.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {N8AOPass} from 'n8ao';
const{R,world,ents,obst,M,PX,PR,RIM,RA,RR,XW,XE,GW,GH,BTN,SP,LY,cv,tex,text,STEN,cbox,muv,leds,fx,drawLed,drawShops}=W,{boxes}=K;
let comp=null,ao=null;const size=()=>{ren.setSize(innerWidth,innerHeight,false);comp?.setPixelRatio(ren.getPixelRatio());comp?.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',size);size();

/* ============ DUST AND PARTICLES ============ */
const puffMap=tex(cv(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}));
const DN=520,dustP=new Float32Array(DN*3).map((_,i)=>rnd(0,16)),dust=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(dustP,3)),new THREE.PointsMaterial({map:puffMap,size:.028,transparent:true,opacity:.3,depthWrite:false,color:0xfff0d0}));dust.frustumCulled=false;scene.add(dust);
const PN=420,pt=Array.from({length:PN},()=>({t:0})),pP=new Float32Array(PN*3).fill(-99),pC=new Float32Array(PN*3),pg=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(pP,3)).setAttribute('color',new THREE.BufferAttribute(pC,3)),parts=new THREE.Points(pg,new THREE.PointsMaterial({map:puffMap,size:.13,transparent:true,opacity:.6,depthWrite:false,vertexColors:true}));parts.frustumCulled=false;scene.add(parts);let pi=0;
const puff=(x,y,z,vx,vy,vz,t,c,g=9)=>{const i=pi=(pi+1)%PN;Object.assign(pt[i],{t,vx,vy,vz,g});pP.set([x,y,z],i*3);const k=new THREE.Color(c);pC.set([k.r,k.g,k.b],i*3)};
const burst=(x,y,z,n,c,v=2,t=.5,g)=>{for(let i=0;i<n;i++)puff(x,y,z,rnd(-v,v),rnd(0,v*1.4),rnd(-v,v),rnd(t*.5,t),c,g)};

/* sparks: thin glowing streaks that fall, bounce once and die */
const SN=900,sk=Array.from({length:SN},()=>({t:0})),sP=new Float32Array(SN*6).fill(-99),sC=new Float32Array(SN*6),sg=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(sP,3)).setAttribute('color',new THREE.BufferAttribute(sC,3)),sparks=new THREE.LineSegments(sg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));sparks.frustumCulled=false;scene.add(sparks);let si=0,sLive=0;
const spark=(x,y,z)=>{const q=sk[si=(si+1)%SN];q.t=q.T=rnd(.35,1.1);q.x=x;q.y=y;q.z=z;const a=rnd(0,TAU),v=rnd(.2,1.7);q.vx=Math.cos(a)*v;q.vz=Math.sin(a)*v;q.vy=rnd(.4,3.1);q.h=rnd(.5,1);sLive=1.2};
const drawSparks=dt=>{if((sLive-=dt)<=0){sparks.visible=false;return}sparks.visible=true;for(let i=0;i<SN;i++){const q=sk[i],e=i*6;if(q.t<=0){sP[e+1]=sP[e+4]=-99;continue}q.t-=dt;q.vy-=7.5*dt;q.vx*=1-1.2*dt;q.vz*=1-1.2*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.y<.01&&q.vy<0){q.y=.01;q.vy*=-.35}const k=q.t/q.T,l=.022,b=k*k*q.h*9;sP[e]=q.x;sP[e+1]=q.y;sP[e+2]=q.z;sP[e+3]=q.x-q.vx*l;sP[e+4]=q.y-q.vy*l;sP[e+5]=q.z-q.vz*l;sC[e]=b;sC[e+1]=b*(.12+.42*k);sC[e+2]=b*.16*k*k;sC[e+3]=sC[e+4]=sC[e+5]=0}sg.attributes.position.needsUpdate=sg.attributes.color.needsUpdate=true};

/* ============ JUNK ============
 200 scanned objects share one material and one draw call; far away ones switch to a lighter mesh. */
const NI=2300,itemM=o=>lit(new THREE.MeshStandardMaterial({map:T.items_col,normalMap:T.items_nor,roughnessMap:T.items_arm,metalnessMap:T.items_arm,roughness:1,metalness:1,side:THREE.DoubleSide,...o}),{alb:[.3,.25,.2],frag:{map:'#include <map_fragment>\n float pao=texture2D(roughnessMap,vRoughnessMapUv).r;diffuseColor.rgb*=.5+.5*pao;'}}),itemMat=itemM();
const im=new THREE.BatchedMesh(NI,geo.items.reduce((s,i)=>s+i.hi.n+i.lo.n,0),geo.items.reduce((s,i)=>s+i.hi.i+i.lo.i,0),itemMat);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.sortObjects=false;scene.add(im);
const DIRS=Array.from({length:24},(_,i)=>{const y=1-(i+.5)/12,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]});
const corners=P=>{const set=new Set();for(const d of DIRS){let b=-1e9,k=0;for(let i=0;i<P.length;i+=3){const q=P[i]*d[0]+P[i+1]*d[1]+P[i+2]*d[2];if(q>b){b=q;k=i}}set.add(k)}return new Float32Array([...set].flatMap(k=>[P[k],P[k+1],P[k+2]]))};
const types=geo.items.map((it,id)=>{const hi=meshGeo(it.hi),lo=meshGeo(it.lo),pts=corners(lo.attributes.position.array);
 return{id,name:it.name,key:it.key,cls:it.cls,snd:it.snd,dens:it.dens,hi:im.addGeometry(hi),lo:im.addGeometry(lo),pts,half:it.size.map(v=>Math.max(v,.007)),R:Math.max(...it.size)}});
for(let i=0;i<NI;i++){im.addInstance(types[0].lo);im.setVisibleAt(i,false)}
let im_n=0,im_last=0;const im_g=new Int32Array(NI).fill(types[0].lo);const putItem=(t,m,far)=>{if(t.relic){putRelic(t,m,far);return}if(t.near){putBale(t,m,cam.position,far);return}if(im_n>=NI)return;const i=im_n++,g=far?t.lo:t.hi;if(im_g[i]!==g){im.setGeometryIdAt(i,g);im_g[i]=g}if(i>=im_last)im.setVisibleAt(i,true);im.setMatrixAt(i,m)};
const bales=makeBales(itemM,scene,types.length);
for(const t of types)t.units=1;
/* The special finds (relics.js): one more batch, coloured by its corners instead of by pictures. */
const scanM=itemM({map:T.finds_col,normalMap:T.finds_nor,roughnessMap:T.finds_arm,metalnessMap:T.finds_arm}),NQ=80,SC1=FINDS.filter(f=>f.scan),qm=new THREE.BatchedMesh(NQ,SC1.reduce((s,f)=>s+f.geo.attributes.position.count+f.lo.attributes.position.count,0),SC1.reduce((s,f)=>s+f.geo.index.count+f.lo.index.count,0),scanM);qm.castShadow=qm.receiveShadow=true;qm.frustumCulled=false;qm.sortObjects=false;scene.add(qm);
const NF=140,fm=new THREE.BatchedMesh(NF,FINDS.reduce((s,f)=>s+(f.scan?0:f.geo.attributes.position.count),0),FINDS.reduce((s,f)=>s+(f.scan?0:f.geo.index.count),0),lit(new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide}),{alb:[.3,.25,.2],frag:relicFrag('vn')}));fm.castShadow=fm.receiveShadow=true;fm.frustumCulled=false;fm.sortObjects=false;scene.add(fm);
const relics=FINDS.map((f,i)=>({id:400+i,relic:true,units:1,cls:3,name:f.name,key:f.key,tier:f.tier,worth:WORTH[f.tier],snd:f.snd,dens:f.dens,scan:f.scan,geo:(f.scan?qm:fm).addGeometry(f.geo),lo:f.scan&&qm.addGeometry(f.lo),pts:corners((f.lo||f.geo).attributes.position.array),half:f.size.map(v=>Math.max(v,.007)),R:Math.max(...f.size)}));
for(let i=0;i<NF;i++){fm.addInstance(relics[0].geo);fm.setVisibleAt(i,false)}for(let i=0;i<NQ;i++){qm.addInstance(relics.find(r=>r.scan).geo);qm.setVisibleAt(i,false)}let qm_n=0,qm_last=0;let fm_n=0,fm_last=0;const putRelic=(t,m,far)=>{if(t.scan){if(qm_n>=NQ)return;const i=qm_n++;qm.setGeometryIdAt(i,far?t.lo:t.geo);if(i>=qm_last)qm.setVisibleAt(i,true);qm.setMatrixAt(i,m);return}if(fm_n>=NF)return;const i=fm_n++;fm.setGeometryIdAt(i,t.geo);if(i>=fm_last)fm.setVisibleAt(i,true);fm.setMatrixAt(i,m)};
const byCls=[0,1,2].map(c=>types.filter(t=>t.cls===c)),randType=(s=[1,1,1])=>{let r=Math.random()*(s[0]+s[1]+s[2]),c=0;while(c<2&&(r-=s[c])>=0)c++;return pick(byCls[c])},baleOf=u=>pick(bales.filter(b=>b.units===u));
const items=new Set();let heldBox=null;
const V=new THREE.Vector3(),V2=new THREE.Vector3(),SV=new THREE.Vector3(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),MX=new THREE.Matrix4(),ONE=new THREE.Vector3(1,1,1),fwd=new THREE.Vector3(),EU=new THREE.Euler();
const BOUNCE={squeak:.62,soft:.12,clink:.22,thud:.16,clatter:.2,jingle:.25},SLIDE={squeak:.9,soft:.95,clink:.45,thud:.6,clatter:.5,jingle:.5};
const ROUND=new Set(['ball','baseball','cannonball']);
/** the shape a piece has for the physics, at scale k */
const shape=(t,k=1)=>{if(ROUND.has(t.key))return R.ColliderDesc.ball(t.R*k);if(!t.pts||Math.min(...t.half)<.012)return R.ColliderDesc.cuboid(...t.half.map(v=>Math.max(v*k,.004)));return R.ColliderDesc.convexHull(k===1?t.pts:t.pts.map(v=>v*k))||R.ColliderDesc.cuboid(...t.half.map(v=>v*k))};
// there is a limit to how much can lie about; beyond it something far away that nobody is looking at disappears
const CAP=1500,room=()=>{if(items.size<CAP||!N.lead)return true;let far=null,bd=80;for(const it of items){if(it.counted||it.box||it.t.relic)continue;const p=it.b.translation(),d=(p.x-me.x)**2+(p.z-me.z)**2;if(d>bd&&p.x<-.3&&K.unseen(p.x,p.z,.3)){bd=d;far=it}}if(far)killItem(far);return!!far};
/** o.box: it lies in this crate or container; o.sleep: it does not move until something disturbs it */
function spawnItem(t,p,v,q,w,o={}){if(!room())return;const far=o.own&&o.own!==N.id;q=q||new THREE.Quaternion().random();w=w||{x:rnd(-6,6),y:rnd(-6,6),z:rnd(-6,6)};const d=(o.hold?R.RigidBodyDesc.fixed():far?R.RigidBodyDesc.kinematicPositionBased():R.RigidBodyDesc.dynamic()).setTranslation(p.x,p.y,p.z).setRotation(q).setAngularDamping(ROUND.has(t.key)?2:t.snd==='soft'?2.2:.9).setLinearDamping(ROUND.has(t.key)?.25:.05).setCcdEnabled(!o.sleep);if(o.sleep)d.setSleeping(true);else d.setLinvel(v.x,v.y,v.z).setAngvel(w);
 const b=world.createRigidBody(d),c=world.createCollider(shape(t).setMass(clamp(t.half[0]*t.half[1]*t.half[2]*4.5*t.dens,.25,6)).setRestitution(BOUNCE[t.snd]).setFriction(SLIDE[t.snd]),b),it={kind:'item',t,b,c,counted:false,py:p.y,vy:v?v.y:0,box:o.box||null,id:o.id||coop.newId(),own:o.own||0};if(far)c.setSensor(true);ents.set(c.handle,it);items.add(it);coop.iid.set(it.id,it);if(N.on&&coop.arrived(it)){killItem(it,true);return}if(N.on&&!o.id&&!o.quiet){it.own=N.id;coop.spawned(it,t,p,v,w)}return it}
const killItem=(it,quiet)=>{if(!items.has(it))return;if(!quiet)N.send('x',it.id);coop.iid.delete(it.id);ents.delete(it.c.handle);world.removeRigidBody(it.b);items.delete(it)};

/* ============ CRATES (built and stacked in stock.js) ============ */
/* What is inside was packed ahead of time with the real shapes (tools/cram.mjs), so every piece already lies where it would.
   While a crate is being prised open the pieces are put in place, asleep, a few per frame; when the lid goes they are ordinary loose junk. */
const OUT={front:[0,0,1],back:[0,0,-1],right:[1,0,0],left:[-1,0,0],top:[0,1,0]},all=[...types,...bales],isCr=id=>id>=300&&id<400,SEC=1.445,secX=i=>-2.89+SEC*(i+.5);
for(const t of relics)all[t.id]=t;
/** Now and then something special lies among the junk: it takes the place of whatever is in its way. k: kind of crate, 4 is a quarter of a container */
const ROOM=[[.54,.372,.38],[.90,.712,.68],[1.38,1.129,1.08],[2.18,2.129,1.78],[1.445,2.24,2.17]],LUCK=[.34,.5,.75,1,.7],ODDS=[10,5.5,2.4,1];let luck=1;
const spread=(h,q)=>{const[x,y,z,w]=q;return[Math.abs(1-2*(y*y+z*z))*h[0]+Math.abs(2*(x*y-w*z))*h[1]+Math.abs(2*(x*z+w*y))*h[2],Math.abs(2*(x*y+w*z))*h[0]+Math.abs(1-2*(x*x+z*z))*h[1]+Math.abs(2*(y*z-w*x))*h[2],Math.abs(2*(x*z-w*y))*h[0]+Math.abs(2*(y*z+w*x))*h[1]+Math.abs(1-2*(x*x+y*y))*h[2]]};
function hide(L,k){if(Math.random()>LUCK[k]*luck)return L;const D=ROOM[k],fit=relics.filter(t=>t.R*2<Math.max(D[0],D[2])*.97&&[...t.half].sort((a,b)=>a-b)[1]*2<Math.min(...D)*.95),w=t=>ODDS[t.tier]*(fks[t.id-400]==='1'?1:2.5);if(!fit.length)return L;let r=Math.random()*fit.reduce((s,t)=>s+w(t),0),t=fit[0];for(t of fit)if((r-=w(t))<=0)break;
 const ax=[0,1,2].sort((a,b)=>t.half[b]-t.half[a]),cr=L.filter(e=>isCr(e[0])).map(e=>[e,spread(TYPES[e[0]-300].s.map(v=>v/2),e.slice(4))]);let best=null;
 for(let n=0;n<40;n++){const o=pick(L);if(o[2]<D[1]*.35&&n<30)continue;
  // longest side along the crate or across it, thinnest side up, and a little askew
  const a=Math.random()<.5?0:2,to=[a,2-a,1],X=[0,1,2].map(()=>new THREE.Vector3());ax.forEach((i,j)=>X[i].setComponent(to[j],1));if(X[0].dot(X[1].clone().cross(X[2]))<0)X[2].negate();
  Q.setFromRotationMatrix(MX.makeBasis(...X)).premultiply(Q2.setFromEuler(EU.set(rnd(-.12,.12),rnd(-.25,.25),rnd(-.12,.12))));const q=Q.toArray(),e=spread(t.half,q);if(e.some((v,i)=>v*2>D[i]))continue;
  const p=[clamp(o[1],e[0]-D[0]/2,D[0]/2-e[0]),clamp(o[2],e[1],D[1]-e[1]),clamp(o[3],e[2]-D[2]/2,D[2]/2-e[2])];if(cr.some(([c,h])=>[0,1,2].every(i=>Math.abs(p[i]-c[i+1])<e[i]+h[i])))continue;
  Q.invert();const out=L.filter(c=>{if(isCr(c[0]))return false;const h=all[c[0]].half,m=(h[0]+h[1]+h[2])/3*.95;V.set(c[1]-p[0],c[2]-p[1],c[3]-p[2]).applyQuaternion(Q);return Math.abs(V.x)<t.half[0]+m&&Math.abs(V.y)<t.half[1]+m&&Math.abs(V.z)<t.half[2]+m});if(!best||out.length<best.out.length)best={out:new Set(out),length:out.length,e:[t.id,...p,...q]}}
 return best?[...L.filter(c=>!best.out.has(c)),best.e]:L}
const layout=(pack,x0,y0)=>{const turn=Math.random()<.5;return hide(pick(pack),geo.cram.indexOf(pack)).map(([id,x,y,z,a,c,d,w])=>turn?[id,x0-x,y0+y,-z,d,w,-a,-c]:[id,x0+x,y0+y,z,a,c,d,w])};
/** decide what is inside. A container has four blocks behind each other. The same seed gives the same contents on every computer; fk: what the finder already had */
let fks='';const seeded=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},known=()=>relics.map(t=>G.S.found[t.key]?1:0).join('');
function fillBox(b,seed=Math.random()*2**31|0,fk=known()){if(b.todo)return;b.seed=seed;b.fk=fks=fk;const dice=Math.random;Math.random=seeded(seed);try{fillIt(b)}finally{Math.random=dice}}
/** a wrong order: the whole crate holds one and the same thing, packed in rows */
const ORDERS='duck gnome croissant bananas rat avocado cat boot football bun elephant horse megaphone cake pot onion teapot whale lifejacket'.split(' ');
let bulk=1/18;function sameAgain(b){const lim=[1,2,3].map(k=>b.todo.reduce(([a,z],e)=>[Math.min(a,e[k]),Math.max(z,e[k])],[9,-9])),L=ORDERS.map(k=>types.find(t=>t.key===k)).filter(Boolean),want=b.todo.length;
 for(let n=0;n<40;n++){const t=L[Math.random()*L.length|0],s=geo.items[t.id].size,turn=Math.random()<.5,h=turn?[s[2],s[1],s[0]]:s;let N,gap=1.03;for(;gap<4;gap*=1.06){N=h.map((v,k)=>Math.max(0,Math.floor((lim[k][1]-lim[k][0]+.05)/(2*v*gap))));if(N[0]*N[1]*N[2]<=want*1.45)break}
  if(gap>1.25||N[0]*N[1]*N[2]<want*.3)continue;const E=b.todo.filter(e=>e[0]>=400),o=[];for(let y=0;y<N[1];y++)for(let x=0;x<N[0];x++)for(let z=0;z<N[2];z++){const at=(k,i)=>{const w=lim[k][1]-lim[k][0]+.05;return lim[k][0]-.025+(k===1?h[k]*gap*(2*i+1):w*(i+.5)/N[k])},a=(turn?HP:0)+(Math.random()<.5?Math.PI:0);o.push([t.id,at(0,x),at(1,y),at(2,z),0,Math.sin(a/2),0,Math.cos(a/2)])}
  // something special may still be among them
  for(const e of E){const k=o.length-1-(Math.random()*N[0]*N[2]|0);if(o[k])o[k]=[e[0],...o[k].slice(1)]}b.todo=o.reverse();b.bulk=true;return}}
function fillIt(b){b.n=0;if(b.cont){b.sec=[0,1,2,3].map(i=>layout(geo.cram[4],secX(i),-1.132));b.cur=0;b.todo=b.sec[0];K.contFront(b,secX(0)+SEC/2);behind(b,1)}else{K.hollow(b);b.todo=layout(geo.cram[b.ti],0,b.md.y0);if(b.ti<2&&Math.random()<bulk)sameAgain(b)}b.full=b.todo.length}
const at=(b,e)=>{const p=b.cont?b.g.position:b.b.translation(),q=b.cont?b.g.quaternion:b.b.rotation();Q2.set(q.x,q.y,q.z,q.w);Q.set(e[4],e[5],e[6],e[7]).premultiply(Q2);V.set(e[1],e[2],e[3]).applyQuaternion(Q2);V.x+=p.x;V.y+=p.y;V.z+=p.z};
/** put the next n pieces in place */
function stuff(b,n){while(n-->0&&b.todo.length){const e=b.todo.pop();at(b,e);if(isCr(e[0])){const c=K.born(e[0]-300,V.x,V.y,V.z,Q.clone(),b,`${b.nid}/${b.cur||0}t${b.todo.length}`);c.own=b.own||0;if(b.fix){c.held=true;c.b.setBodyType(R.RigidBodyType.Fixed,false)}else if(coop.other(c))coop.puppet(c)}else{const it=spawnItem(all[e[0]],V,null,Q,null,{sleep:true,box:b,hold:b.fix,id:`${b.nid}/${b.cur||0}t${b.todo.length}`,own:b.own});if(!it)continue;it.held=b.fix}b.n++}}
/** the block behind the loose one: only drawn, and only as far as it can be seen */
function behind(b,i){for(const g of b.ghosts||[])K.unghost(g);b.ghosts=[];b.list=[];if(i>3)return;const L=b.sec[i].filter(e=>!isCr(e[0])).sort((p,q)=>q[1]-p[1]);for(const e of b.sec[i])if(isCr(e[0])){at(b,e);b.ghosts.push(K.ghost(e[0]-300,V.x,V.y,V.z,Q))}
 b.list=L.map(e=>all[e[0]]);b.P=new Float32Array(L.length*8);L.forEach((e,k)=>{b.P.set(e.slice(1),k*8);b.P[k*8+7]=1});b.ord=null;b.stale=true}
/** the loose block is nearly used up: the next one comes to life */
function advance(b){if(!b.moving){b.moving=true;if(coop.auth(b))N.send('ad',b.nid);b.cur++;K.contFront(b,secX(b.cur)+SEC/2);for(const g of b.ghosts)K.unghost(g);b.ghosts=[];b.todo=b.sec[b.cur].filter(e=>isCr(e[0]));stuff(b,99)}
 for(let k=0;k<40&&b.list.length;k++){const i=b.list.length-1;boxItem(b,i);const it=spawnItem(b.list.pop(),V,null,Q,null,{sleep:true,box:b,hold:true,id:`${b.nid}/${b.cur}i${i}`,own:b.own});if(it){it.held=true;b.n++}}
 if(!b.list.length){b.moving=false;b.full=b.n;behind(b,b.cur+1);wake(b);me.shake=Math.max(me.shake,.03);SND.woodfall(2);hiss(300,80,.8,.5)}}
const thawBox=b=>{for(const it of items)if(it.held&&it.box===b){it.held=false;if(coop.other(it))coop.puppet(it);else it.b.setBodyType(R.RigidBodyType.Dynamic,false)}for(const o of boxes)if(o.held&&o.inside===b){o.held=false;if(coop.other(o))coop.puppet(o);else o.b.setBodyType(R.RigidBodyType.Dynamic,false)}};
const wake=b=>{thawBox(b);for(const it of items)if(it.box===b&&!coop.other(it)){rouse(it);it.b.enableCcd(true);it.b.wakeUp()}for(const o of boxes)if(o.inside===b&&!o.fix&&!coop.other(o)){rouse(o);o.b.wakeUp()}};
/** let something come to rest quickly. Never call sleep() on a body in a heap: Rapier then skips its contacts for a second or two but still lets it fall */
const soothe=e=>{if(e.b.isSleeping())return;e.d0??=[e.b.linearDamping(),e.b.angularDamping(),0];e.d0[2]=200;e.b.setLinearDamping(15);e.b.setAngularDamping(15)},rouse=e=>{if(!e.d0)return;e.b.setLinearDamping(e.d0[0]);e.b.setAngularDamping(e.d0[1]);e.d0=null};
/** how much is left in every open crate; what has left it no longer belongs to it */
function tally(){for(const b of boxes)if(b.todo){b.n=b.todo.length;b.loud=b.up=0}const isIn=(b,p)=>{if(!b.todo)return false;const q=b.cont?b.g.position:b.b.translation(),r=b.cont?b.g.quaternion:b.b.rotation(),[w,h,d]=b.cont?[6.1,2.6,2.4]:b.T.s;V.set(p.x-q.x,p.y-q.y,p.z-q.z).applyQuaternion(Q2.set(-r.x,-r.y,-r.z,r.w));return Math.abs(V.x)<w/2+.02&&Math.abs(V.y)<h/2+.02&&Math.abs(V.z)<d/2+.02};
 for(const it of items)if(it.box){if(isIn(it.box,it.b.translation())){it.box.n++;if(!it.b.isSleeping()){it.box.up++;const v=it.b.linvel(),w=it.b.angvel(),e=v.x*v.x+v.y*v.y+v.z*v.z;if(e>.36)it.box.loud+=99;else if(e>.004||w.x*w.x+w.y*w.y+w.z*w.z>.1)it.box.loud++}}else{it.box=null;if(it.c.collisionGroups()>>>0===W.HELDIN)it.c.setCollisionGroups(W.FREE)}}for(const o of boxes)if(o.inside){if(!o.still&&isIn(o.inside,o.b.translation()))o.inside.n++;else{if(o.b&&o.b.collider(0).collisionGroups()>>>0===W.HELDIN)groups(o.b,W.FREE);o.inside=null}}
 // a packed heap never comes quite to rest by itself: when next to nothing moves any more, it is put to sleep
 for(const b of boxes)if(b.up&&b!==heldBox&&!b.ride){b.calm=b.loud<=2+b.up*.015?(b.calm||0)+1:0;if(b.calm>9){b.calm=0;for(const it of items)if(it.box===b&&!coop.other(it))soothe(it);for(const o of boxes)if(o.inside===b&&!o.fix&&!coop.other(o))soothe(o)}}}
/** the piece in an open crate that is closest to where you point */
const nearIn=b=>{let n=null,bd=9;for(const it of items)if(it.box===b){const p=it.b.translation(),d=(p.x-hitP.x)**2+(p.y-hitP.y)**2+(p.z-hitP.z)**2;if(d<bd){bd=d;n=it}}return n&&n.b.translation()&&V.copy(n.b.translation()).distanceTo(cam.position)<3.4?n:null},hitP=new THREE.Vector3();
/** Which pieces can be seen at all? Looking in from the opening, whatever lies behind two layers of others, or deep inside a gap, is left out of drawing.
    The opening is split into 10 cm squares; the pieces are gone through from front to back and each fills up the squares it covers. */
const SG=26,SC=.1,seen=new Float32Array(SG*SG),first=new Float32Array(SG*SG),cl=q=>q<0?0:q>SG-1?SG-1:Math.floor(q);
function cull(b){const P=b.P,n=b.list.length,o=b.cont?OUT.left:OUT[b.op],ax=o[0]?0:o[1]?1:2,sg=o[ax],a1=(ax+1)%3,a2=(ax+2)%3,E=[0,0,0];b.stale=false;
 if(!b.ord)b.ord=Uint16Array.from(b.list.keys()).sort((i,j)=>(P[j*8+ax]-P[i*8+ax])*sg);else if(b.ord.length>n*1.1)b.ord=b.ord.filter(i=>i<n);
 seen.fill(0);first.fill(99);const see=[];for(const i of b.ord){if(i>=n)continue;const e=i*8,h=b.list[i].half,k=P[e+7],x=P[e+3],y=P[e+4],z=P[e+5],w=P[e+6];
  E[0]=(Math.abs(1-2*(y*y+z*z))*h[0]+Math.abs(2*(x*y-w*z))*h[1]+Math.abs(2*(x*z+w*y))*h[2])*k;E[1]=(Math.abs(2*(x*y+w*z))*h[0]+Math.abs(1-2*(x*x+z*z))*h[1]+Math.abs(2*(y*z-w*x))*h[2])*k;E[2]=(Math.abs(2*(x*z-w*y))*h[0]+Math.abs(2*(y*z+w*x))*h[1]+Math.abs(1-2*(x*x+y*y))*h[2])*k;
  const u=P[e+a1],v=P[e+a2],eu=E[a1],ev=E[a2],dp=-(P[e+ax]*sg+E[ax]),p1=cl((u+eu)/SC+SG/2),q0=cl((v-ev)/SC+SG/2),q1=cl((v+ev)/SC+SG/2);let vis=false;
  for(let p=cl((u-eu)/SC+SG/2);p<=p1&&!vis;p++)for(let q=q0;q<=q1;q++){const c=p*SG+q;if(seen[c]<1.7&&dp<first[c]+.55){vis=true;break}}if(vis)see.push(i);
  const fu=eu*.75,fv=ev*.75,r1=cl((u+fu)/SC+SG/2),s0=cl((v-fv)/SC+SG/2),s1=cl((v+fv)/SC+SG/2);for(let p=cl((u-fu)/SC+SG/2);p<=r1;p++)for(let q=s0;q<=s1;q++){const c0=(p-SG/2)*SC,c1=(q-SG/2)*SC,c=p*SG+q,m=Math.max(0,Math.min(c0+SC,u+fu)-Math.max(c0,u-fu))*Math.max(0,Math.min(c1+SC,v+fv)-Math.max(c1,v-fv))/(SC*SC);seen[c]+=m;if(m>.1&&dp<first[c])first[c]=dp}
  }
 b.see=Uint16Array.from(see)}
/** can the opening be seen from where the camera is? Crates and containers are closed on every other side */
const faces=b=>{const o=b.cont?OUT.left:OUT[b.op]||OUT.top,h=b.cont?-3.2:-.1;V.set(...o).applyQuaternion(b.g.quaternion);return V.dot(V2.copy(cam.position).sub(b.g.position))>(b.cont?h:b.T.s[o[0]?0:o[1]?1:2]/2+h)};
/** world position (V), rotation (Q) and scale of one piece in a box */
const boxItem=(b,i)=>{const P=b.P,e=i*8;Q.set(P[e+3],P[e+4],P[e+5],P[e+6]).premultiply(b.g.quaternion);V.set(P[e],P[e+1],P[e+2]).applyQuaternion(b.g.quaternion).add(b.g.position);return P[e+7]};
/** once in a while a crate has been packed by somebody with a spring and no supervision */
let jack=.045;const springs=[];
function springShow(b){const o=b.b.translation();from(o.x,o.z,()=>{for(let i=0;i<7;i++)tone(150+i*34,420+i*60,.13,.22/(1+i*.35),'triangle',i*.105);hiss(900,3800,.25,.35,'bandpass')});burst(o.x,o.y+.2,o.z,26,'#d9a21b',3.2,1.1,5);burst(o.x,o.y+.2,o.z,26,'#c8412c',3.2,1.2,5);burst(o.x,o.y+.2,o.z,22,'#57b8ff',3.2,1.1,5);me.shake=Math.max(me.shake,.07)}
function unspring(b){tick('spring');N.send('sg',b.nid);springShow(b);V.set(...OUT[b.op]).applyQuaternion(Q2.copy(b.g.quaternion));for(const it of items)if(it.box===b){it.b.wakeUp();const u=rnd(3.4,7.2);it.b.setLinvel({x:V.x*u*.62+rnd(-1.5,1.5),y:V.y*u*.4+u*.75,z:V.z*u*.62+rnd(-1.5,1.5)},true);it.b.setAngvel({x:rnd(-9,9),y:rnd(-9,9),z:rnd(-9,9)},true)}b.b.setLinvel({x:-V.x*1.6,y:1.6,z:-V.z*1.6},true);
 if(gateSay<=0){gateSay=6;setTimeout(()=>say(pick(LINES.spring)),1100)}}
function openBox(t){if(t.opened)return;t.auto=false;fillBox(t);stuff(t,9999);t.opened=true;t.popT=0;const cont=t.cont;if(coop.auth(t)){if(t.ti<2&&!t.ride&&Math.random()<jack&&(G.S.stat.open||0)>=5)springs.push([t,.34]);tick('open');tick('open'+t.ti);if(t.bulk&&!t.said){t.said=1;tick('bulk');setTimeout(()=>say(pick(LINES.bulk)),900)}}if(!cont)K.restamp(t);if(cont){K.openCont(t);tone(70,42,1.1,.5,'sawtooth');hiss(260,80,1.2,.7);for(let i=0;i<3;i++)hiss(rnd(500,900),160,.3,.35,'bandpass',.1+i*.22)}
 else{if(!t.op)K.prise(t);K.pop(t);wake(t);hiss(1400,300,.16,.6,'bandpass');hiss(300,70,.22,.9,'lowpass',.02);tone(120,60,.16,.4,'triangle');SND.woodfall(t.ti);
  const o=t.g.position;burst(o.x,o.y+(t.op==='top'?t.T.s[1]/2:0),o.z,16+t.ti*8,'#b08d5a',1.2+t.ti*.25,.9,4)}}
/** nothing left in it: it burns away in sparks */
function vanish(b){if(coop.auth(b))N.send('va',b.nid);if(b===heldBox){heldBox=null;useDone=true;tick('pour')}cart.leave(b);if(target===b)target=null;K.vanish(b);const v=1+b.ti*.35;hiss(5200,1500,.9+b.ti*.15,.20*v,'highpass');for(let i=0;i<14;i++)hiss(rnd(2500,7000),1800,.03,.22*v,'bandpass',.04+i*rnd(.03,.07));tone(150/v,900,.7,.05*v,'sawtooth',.02);if(!G.S.said.vanish){G.S.said.vanish=1;setTimeout(()=>say(LINES.vanish),900)}}

/* ============ SOUND (all synthesised) ============ */
let AC,out,noiseB,master,sK=1,sPan=0;
/** everything played inside f comes from (x,z): quieter with distance, more so through the wall, and from the right side */
const from=(x,z,f)=>{const dx=x-me.x,dz=z-me.z,d=Math.hypot(dx,dz),k=sK,p=sPan;sK=Math.min(1,3.2/(1.6+d))*(x<0===me.x<0||Math.abs(z)<GW&&Math.abs(me.z)<GW?1:.45);sPan=clamp((dx*Math.cos(me.yaw)-dz*Math.sin(me.yaw))/Math.max(1.5,d),-1,1)*.75;try{f(sK)}finally{sK=k;sPan=p}};
const away=g=>{if(!sPan||!AC.createStereoPanner)return g.connect(out);const p=AC.createStereoPanner();p.pan.value=sPan;return g.connect(p).connect(out)};
function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)()}catch{return}out=AC.createDynamicsCompressor();const m=master=AC.createGain();m.gain.value=.7*SET.vol;out.connect(m).connect(AC.destination);noiseB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const l=(f,q,g,t)=>{const s=AC.createBufferSource();s.buffer=noiseB;s.loop=true;const b=AC.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;const a=AC.createGain();a.gain.value=g;s.connect(b).connect(a).connect(out);s.start()};
 l(2600,.4,.018,'bandpass');l(110,1,.13,'lowpass');const o=AC.createOscillator(),a=AC.createGain();o.frequency.value=50;o.type='sawtooth';a.gain.value=.005;o.connect(a).connect(out);o.start()}
const tone=(f0,f1,t,v=.2,type='sine',at=0)=>{if(!AC||(v*=sK)<.0015)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+t);away(o.connect(g));o.start(n);o.stop(n+t+.02)};
const hiss=(f0,f1,t,v=.3,type='lowpass',at=0,q=1)=>{if(!AC||(v*=sK)<.0015)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),n=AC.currentTime+at;s.buffer=noiseB;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f0,n);b.frequency.exponentialRampToValueAtTime(f1,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+t);away(s.connect(b).connect(g));s.start(n,Math.random());s.stop(n+t+.02)};
const SND={squeak(v){tone(700,1500,.09,.16*v,'sawtooth');tone(1500,600,.16,.13*v,'sawtooth',.09)},clink(v){tone(rnd(1700,2600),1500,.14,.13*v,'triangle');hiss(3000,1500,.03,.12*v,'bandpass')},thud(v){hiss(420,90,.13,.6*v);tone(rnd(90,130),50,.1,.3*v)},soft(v){hiss(700,200,.1,.18*v)},jingle(v){for(let i=0;i<4;i++)tone(rnd(2200,4200),2000,.1,.06*v,'triangle',i*.03)},clatter(v){hiss(900,250,.07,.35*v,'bandpass');for(let i=0;i<3;i++)hiss(rnd(700,1800),300,.03,.2*v,'bandpass',.03+i*.04)}};
const cardSnd=v=>{hiss(340,80,.12,.5*v);tone(rnd(130,170),70,.09,.28*v,'triangle');hiss(1300,500,.04,.14*v,'bandpass')};
SND.woodfall=(k=0)=>{for(let i=0;i<4;i++){const a=.32+i*rnd(.07,.12);hiss(rnd(500,1100)/(1+k*.25),160,.07,.34/(1+i*.6),'bandpass',a);tone(rnd(150,260)/(1+k*.3),80,.07,.2/(1+i*.6),'triangle',a)}};
const creak=k=>{const f=rnd(260,420)/(1+k*.22);tone(f,f*rnd(1.25,1.7),rnd(.12,.24),.10,'sawtooth');hiss(rnd(1700,2600),rnd(2600,3600),.09,.14,'bandpass');if(Math.random()<.4)tone(rnd(1500,2300),rnd(2300,3000),.13,.045,'sawtooth',.03)};
let lastHit=0;const hit=(t,v,p)=>{const n=performance.now();if(n-lastHit<35)return;from(p.x,p.z,k=>{if(k*v<.02)return;lastHit=n;SND[t.snd](clamp(v,.05,1))})};
let sayT=0;const say=s=>{$('say').firstChild.textContent=s;$('say').style.opacity=1;sayT=2.2+s.length*.055;tone(620,620,.18,.09,'sine');tone(495,495,.3,.09,'sine',.18);const n=Math.min(26,s.length/3|0);for(let i=0;i<n;i++)tone(rnd(105,165),rnd(90,150),.085,.11,'sawtooth',.6+i*.1+(i%6===5?.05:0))};
const log=s=>{const d=document.createElement('div');d.textContent=s;const l=$('log');l.append(d);while(l.children.length>5)l.firstChild.remove();setTimeout(()=>d.remove(),3000)};

/* ============ PLAYER ============ */
const START={x:-5.6,y:0,z:.9,vx:0,vy:0,vz:0,yaw:HP-.12,pitch:-.03,inPit:0,sta:1,spent:false,run:false};
const me={...START,ground:true,bob:0,shake:0,soot:0,eye:1.62,dip:0,dv:0};
const mBody=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(me.x,.9,me.z)),mCol=world.createCollider(R.ColliderDesc.capsule(.5,.32).setFriction(0).setCollisionGroups(0x0004ffff),mBody);
const keys={},inp={use:false,thr:false,mx:0,my:0};let playing=false,locked=false,useT=0,thrT=0,useDone=false,target=null;
const broom=makeBroom(scene),basket=makeBasket(scene,shape),held=basket.list,cart=makeCart(scene);basket.size(G.S.lv.carry);cart.build(G.S.lv.cart);broom.build(G.S.lv.broom);
const phone=makePhone(scene,{say:s=>announce(s),ring:()=>from(phone.g.position.x,phone.g.position.z,()=>{for(let i=0;i<26;i++){const a=.02+i*.058;tone(i%2?1480:1240,i%2?1470:1230,.075,.17,'triangle',a);tone(i%2?2960:2480,2400,.05,.05,'sine',a)}}),ding:good=>{if(good)for(const[i,f]of[523,659,784,1047].entries())tone(f,f,.22,.13,'triangle',i*.09);else{tone(330,320,.25,.12,'triangle');tone(247,235,.45,.12,'triangle',.22)}dirty=true}});
const inShaft=(x,z,m=0)=>Math.hypot(x-PX,z)<PR-m;
const flush={t:0,jam:0,hero:false};let clog=1/8,sinceJam=0;let depth=DEPTHS[G.S.lv.depth],leafA=0,hatchCol=null;
const setHatch=()=>{W.hatchBody.setTranslation({x:PX,y:-depth-.3,z:0},true);W.iris.position.y=-depth-.09;if(!hatchCol)hatchCol=world.createCollider(R.ColliderDesc.cylinder(.3,PR).setFriction(.9),W.hatchBody)};setHatch();
function movePlayer(dt){
 let ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+inp.mx,iz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+inp.my;const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}
 const want=(keys.ShiftLeft||keys.ShiftRight)&&l>.3&&!me.spent,load=heldBox?1-.45*Math.min(1,weigh(heldBox)/power(heldBox)):cart.on?clamp(1-cart.weight()/(val('strength')*14),.45,.92):1;me.run=want&&me.sta>0;
 if(me.run){me.sta=Math.max(0,me.sta-dt/val('legs'));if(!me.sta){me.spent=true;for(let i=0;i<3;i++)hiss(700,350,.32,.12,'bandpass',i*.62)}}else{me.sta=Math.min(1,me.sta+dt*(l>.1?.13:.24));if(me.sta>.3)me.spent=false}
 const sp=(me.run?7.3:4.4)*load,s=Math.sin(me.yaw),c=Math.cos(me.yaw),k=1-Math.exp(-dt*(me.ground?12:2.5));
 me.vx+=((ix*c+iz*s)*sp-me.vx)*k;me.vz+=((-ix*s+iz*c)*sp-me.vz)*k;
const hits=(o,x,z,m)=>x>o[0]-m&&x<o[1]+m&&z>o[4]-m&&z<o[5]+m&&o[3]>me.y+.28&&o[2]<me.y+1.75;
 const free=(x,z)=>{for(const o of obst)if(hits(o,x,z,.3)&&!hits(o,me.x,me.z,.295))return false;let bad=false;K.around(x-.3,x+.3,z-.3,z+.3,c=>{if(!c.cont&&c.y1>me.y+.28&&c.y0<me.y+1.75&&!(me.x>c.x0-.295&&me.x<c.x1+.295&&me.z>c.z0-.295&&me.z<c.z1+.295))bad=true});if(bad)return false;for(const b of boxes){if(b.cont||b.fix||b===heldBox||b.ride)continue;const p=b.b.translation(),[w,h,d]=b.T.s,r=.24+Math.min(w,d)/2,e=Math.max(w,d)/2-Math.min(w,d)/2;if(p.y+h/2>me.y+.28&&p.y-h/2<me.y+1.7&&Math.hypot(Math.max(0,Math.abs(p.x-x)-e),Math.max(0,Math.abs(p.z-z)-e))<r&&Math.hypot(x-p.x,z-p.z)<Math.hypot(me.x-p.x,me.z-p.z))return false}
 if(cart.on){if(!cart.free(x-Math.sin(cart.yaw)*cart.reach(),z-Math.cos(cart.yaw)*cart.reach(),cart.yaw,cartHit)&&cart.free(cart.x,cart.z,cart.yaw,cartHit))return false}else if(cart.w&&me.y<.2&&cart.inside(x,z,.27)&&!cart.inside(me.x,me.z,.265))return false;const dr=Math.hypot(x-PX,z);if(Math.abs(dr-RR)<.33&&me.y<.85&&Math.abs(Math.atan2(z,x-PX))<RA+.08)return false;return !(me.y<-.05&&!inShaft(x,z,.28))};
 const cartHit=(x,z)=>{if(x>-.45||x<XW+.3||Math.abs(z)>21.7)return true;for(const o of obst)if(x>o[0]-.03&&x<o[1]+.03&&z>o[4]-.03&&z<o[5]+.03&&o[3]>.06&&o[2]<1.2)return true;let h=false;K.around(x-.03,x+.03,z-.03,z+.03,c=>{if(!c.cont&&c.y0<1.2)h=true});return h};
 const nx=me.x+me.vx*dt;if(free(nx,me.z))me.x=nx;else me.vx=0;const nz=me.z+me.vz*dt;if(free(me.x,nz))me.z=nz;else me.vz=0;
 const dr0=Math.hypot(me.x-PX,me.z);let fl=dr0<PR-.1?-depth:dr0<PR+.44&&me.y>-.4?RIM:0;if(flush.t>0&&flush.drop&&fl<0)fl=-40;for(const o of obst)if(me.x>o[0]-.2&&me.x<o[1]+.2&&me.z>o[4]-.2&&me.z<o[5]+.2&&o[3]<=me.y+.3)fl=Math.max(fl,o[3]);K.around(me.x-.2,me.x+.2,me.z-.2,me.z+.2,c=>{if(!c.cont&&c.y1<=me.y+.3)fl=Math.max(fl,c.y1)});if(cart.w&&!cart.on&&me.y>.05&&cart.inside(me.x,me.z))fl=Math.max(fl,.24);
 const y0=me.y;me.vy-=15*dt;me.y+=me.vy*dt;me.ground=false;if(me.y<=fl){me.y=fl;if(me.vy<-3)me.dv+=me.vy*.16;if(me.vy<-6){me.shake=.12;SND.thud(.8)}me.vy=0;me.ground=true}
 if(me.ground&&me.y-y0>.02)me.eye-=me.y-y0; // step up smoothly
 if(me.ground&&keys.Space){me.vy=5.4;me.ground=false}
 if(inShaft(me.x,me.z)&&me.y<-.3&&flush.t<=0){if(!me.inPit)say(pick(LINES.human));me.inPit+=dt;if(me.inPit>2.4)doFlush(true)}
 if(me.y<-9){tick('flushed');me.inPit=0;me.x=-1.75;me.y=SP[1]-1.2;me.z=SP[2];me.vx=-9.5;me.vz=rnd(-.5,2.5);me.vy=2.5;me.yaw=HP;me.soot=1;me.shake=.3;burst(-1.5,SP[1],SP[2],60,'#2a2620',4,1);SND.thud(1);hiss(200,1800,.35,.6);setTimeout(()=>say(LINES.pipe),900)}
 const mv=Math.hypot(me.vx,me.vz);if(me.run)tick('run',mv*dt);if(me.ground&&mv>.6){const b=me.bob;me.bob+=dt*mv*1.75;if(Math.floor(b/Math.PI)!==Math.floor(me.bob/Math.PI))hiss(500,120,.07,.12)}
 if(cart.on){if(!cart.push(dt,me,cartHit))letGo();else{const v=Math.hypot(me.vx,me.vz);if(v>.5&&Math.random()<dt*v*2.2)hiss(rnd(300,700),150,.05,.05+.02*cart.riders.length,'bandpass')}}
 mBody.setNextKinematicTranslation({x:me.x,y:me.y+.85,z:me.z})}
const ray=new R.Ray({x:0,y:0,z:0},{x:0,y:0,z:1});
function aim(){
 cam.getWorldDirection(fwd);Object.assign(ray.origin,{x:cam.position.x,y:cam.position.y,z:cam.position.z});Object.assign(ray.dir,{x:fwd.x,y:fwd.y,z:fwd.z});
 const hh=world.castRay(ray,2.9,true,undefined,0x00010001,mCol,heldBox?.b);target=hh&&ents.get(hh.collider.handle)||null;hitP.copy(fwd).multiplyScalar(hh?hh.timeOfImpact:2.2).add(cam.position);if(heldBox&&target?.box===heldBox)target=null;
 if(!target||(target.kind==='item'&&target.counted)){target=null;const d=hh?hh.timeOfImpact:2;V.copy(fwd).multiplyScalar(d).add(cam.position);let bd=.55;for(const it of items){if(it.counted||it.box&&(!it.box.opened||it.box===heldBox))continue;const p=it.b.translation(),e=Math.hypot(p.x-V.x,p.y-V.y,p.z-V.z);if(e<bd){bd=e;target=it}}}}
const weigh=b=>b.opened?b.T.kg*(.25+.75*Math.min(1,b.n/(b.full||1))):b.T.kg,/** crates can be too heavy for one: whoever stands next to it lends a hand */
power=b=>val('strength')*(1+coop.hands(b)),strong=b=>weigh(b)<=power(b),mate=b=>coop.other(b)&&[...coop.crew.values()].find(w=>w.hold===b.nid);
const onCart=t=>t&&(t.kind==='cart'||t.ride);
function hint(){const t=target,k=c=>touch?'':`<b>${c}</b>`,sp=' &nbsp; ',full=held.length>=val('carry');
 if(heldBox)return heldBox.opened?k('E')+'Pour out'+sp+k('F')+'Put down':onCart(t)?cart.spot(heldBox)?k('E')+'Put on the cart':'No room on the cart':k('F')+'Put down';
 if(cart.on)return k('E')+'Let go of the cart';if(!held.length&&!broom.on&&N.on){const w=coop.facing();if(w)return(touch?'':'<b>Left button</b>')+'Shove '+w.g.userData.nm}if(broom.on&&(!t||t.kind==='item'))return G.S.said.swept?'':(touch?'':'<b>Left button</b>')+'Sweep'+sp+k('Q')+'Put away';if(!t)return'';
 if(t.kind==='box'){const T0=t.T,by=mate(t);if(by)return`${by.g.userData.nm} is carrying this`;const lift=t.cont?'':strong(t)?sp+k('F')+'Lift':'';if(t.opened)return t.n?(full?'Your basket is full':k('E')+'Take')+lift:t.cont?'Empty. For now.':'';const w=`${T0.name}, ${fmt(T0.kg)} kg`;return(T0.tool>G.S.lv.tool?`${w}<br>Needs a bigger crowbar`:k('E')+'Open '+w.toLowerCase())+lift}
 if(t.kind==='item')return(full?'Your basket is full':k('E')+'Take')+(t.box||t.t.relic?'':sp+k('Q')+'Broom')+(t.t.relic?`<br><em>Worth ${usd(worth(t.t.worth))}</em>`:'');
 if(t.kind==='cart')return cart.by?'Somebody is already pushing it':k('E')+'Push the cart';if(t.kind==='phone')return phone.ringing>0?k('E')+'Answer':phone.job?'They have hung up':'No dial tone';
 if(t.kind==='flush')return flush.t>0?'Flushing…':k('E')+(pitN?`Open sluice (+${usd(worth(pitW)*(pitN>=val('depth')?1+BONUS.full:1))})`:'Open sluice');
 if(t.kind==='shop'){const u=UP[t.i],c=u.cost[G.S.lv[u.key]];return shutOff(u)?`Deliver ${fmt(u.need)} items first`:c==null?'Fully upgraded':G.S.cash<c?`${usd(c-G.S.cash)} short`:k('E')+`Buy for ${usd(c)}`}return''}
/** what junk of this weight brings in right now */
const worth=w=>w*val('value')*val('count')*(phone.double>0?2:1);
// --- picking up: the piece flies from where it was into the basket and drops in
const grab=(t,from,q,k=1)=>{basket.add(t,from,q,k)};
const take=it=>{broom.on=false;if(it.counted)return;const p=it.b.translation(),r=it.b.rotation();grab(it.t,V.set(p.x,p.y,p.z),Q.set(r.x,r.y,r.z,r.w));SND[it.t.snd](.42);if(it.t.relic)meet(it.t);if(it.box)it.box.n--;killItem(it);if(target===it)target=null};
/** the first time you hold a special thing it gets a card, and a place on the board */
const cards=[];let cardT=0;const card=(a,b,c,q)=>cards.push([a,b,c,q]);
const showCards=dt=>{if((cardT-=dt)>0)return;const e=$('card');if(e.className){e.className='';cardT=.35;return}const c=cards.shift();if(!c)return;e.children[0].textContent=c[0];e.children[1].textContent=c[1];e.children[2].textContent=c[2];e.className='on q'+c[3];cardT=3.8;const f=[523,587,659,784][c[3]]??659;for(const[i,k]of[1,1.25,1.5,2].entries())tone(f*k,f*k,.34,.10,'triangle',i*.085)};
const meet=t=>{tone(1320,1320,.12,.10,'sine');tone(1980,1980,.22,.08,'sine',.07);if(G.S.found[t.key])return;G.S.found[t.key]=1;N.send('fd',t.key);card(`${TIER[t.tier]} find, ${Object.keys(G.S.found).filter(k=>KEYS.has(k)).length} of ${relics.length}`,t.name,`Worth ${t.worth} times as much as ordinary junk`,t.tier);if(!G.S.said.find){G.S.said.find=1;setTimeout(()=>say(LINES.find),2600)}dirty=true};
const no=s=>{log(s);tone(170,130,.2,.2,'square')};
/* A lifted crate is moved by hand, not by forces: that way what is in an open one can really slosh and be poured out.
   A crate with its lid off is held upright, one that is open at the side leans back against you. */
const YQ=new THREE.Quaternion(),UPV=new THREE.Vector3(0,1,0),TQ=new THREE.Quaternion(),RX=new THREE.Vector3(1,0,0);
const grabBox=b=>{if(b.auto||mate(b))return;broom.on=false;if(!strong(b)){const n=Math.ceil(weigh(b)/val('strength'));no(`${fmt(weigh(b))} kg. You can lift ${fmt(val('strength'))}.${N.on&&n<=5?` It takes ${n} of you, close together.`:''}`);return}if(held.length){no('Empty your basket first');return}
 if(b.ride){cart.leave(b);N.send('cx',b.nid)}K.loosen(b);coop.claimBox(b);heldBox=b;b.falling=false;b.inside=null;const p=b.b.translation(),e=new THREE.Euler().setFromQuaternion(Q.copy(b.b.rotation()),'YXZ');b.b.setBodyType(R.RigidBodyType.KinematicPositionBased,true);b.b.setEnabledRotations(true,true,true,true);
 b.hy=Math.round((e.y-me.yaw)/HP)*HP;b.hr=new THREE.Quaternion();b.side=b.opened&&b.op!=='top';if(b.side)b.hy=-Math.atan2(OUT[b.op][0],OUT[b.op][2]);b.hp=new THREE.Vector3(p.x,p.y,p.z);b.hq=Q.clone();b.hv=new THREE.Vector3();b.pour=0;if(b.ws)K.thick(b,true);if(b.opened&&b.op!=='top')K.cover(b,true);wake(b);cardSnd(.7)};
/** what lies in the crate in your hands must not catch on the crates next to it */
const groups=(b,g)=>{for(let i=0;i<b.numColliders();i++)b.collider(i).setCollisionGroups(g)};
const sealIn=(b,on)=>{b.sealed=on;groups(b.b,on?0xffffffff:W.FREE);const g=on?W.HELDIN:W.FREE,into=c=>{for(const it of items)if(it.box===c)groups(it.b,g);for(const o of boxes)if(o.inside===c&&o.b){groups(o.b,g);into(o)}};into(b)};
const dropBox=(v=0)=>{const b=heldBox;if(!b)return;if(b.sealed)sealIn(b,false);heldBox=null;b.idle=0;if(b.hand)K.cover(b,false);if(b.ws)K.thick(b,false);b.b.setBodyType(R.RigidBodyType.Dynamic,true);const tip=b.pour>.15;if(!tip&&!b.opened)b.b.setRotation(TQ.setFromAxisAngle(UPV,me.yaw+b.hy),true);b.b.setEnabledRotations(b.opened,true,b.opened,true);b.pour=0;
 if(v){v*=1-.5*Math.min(1,weigh(b)/val('strength'));cam.getWorldDirection(fwd);b.b.setLinvel({x:fwd.x*v+me.vx*.5,y:fwd.y*v+2.2,z:fwd.z*v+me.vz*.5},true);hiss(300,900,.14,.2,'bandpass')}else b.b.setLinvel({x:b.hv.x*.4,y:Math.min(0,b.hv.y*.4),z:b.hv.z*.4},true)};
/** where the lifted crate should be now; called once per physics step */
function carry(dt){const b=heldBox,sz=b.T.s,flat=b.side,hw=Math.max(sz[0],sz[2],flat?sz[1]:0)*.5,hh=(flat?Math.max(sz[1],sz[2]):sz[1])/2;b.pour=clamp(b.pour+dt*(inp.use&&b.opened&&!useDone?1.05:-2.4),0,1);const e=b.pour*b.pour*(3-2*b.pour),lean=b.side?mix(-.42,1.95,e):-2.45*e;let d=.60+hw*1.15+e*.5;
 cam.getWorldDirection(fwd);{const l=Math.hypot(fwd.x,fwd.z)||1;Object.assign(ray.origin,{x:me.x,y:me.y+1,z:me.z});Object.assign(ray.dir,{x:fwd.x/l,y:0,z:fwd.z/l});const h=world.castRay(ray,d+hw,true,undefined,0x00010001,mCol,b.b),k=h&&ents.get(h.collider.handle);if(h&&k?.kind!=='item'&&k?.kind!=='cart')d=Math.max(.3,Math.min(d,h.timeOfImpact-hw))}
 const fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw),c=Math.max(.25,Math.cos(me.pitch));V.set(me.x+fx*d*c,Math.max(hh+.05,me.y+.98+Math.sin(me.pitch)*.9*(1-e*.6)+e*.16),me.z+fz*d*c);
 // poured over something high: lift it far enough for the junk to get out
 if(e>0){const top=me.y+2.3;let g=-9;Object.assign(ray.dir,{x:0,y:-1,z:0});for(const[f,r]of[[0,0],[.5,0],[-.3,0],[.1,.5],[.1,-.5]]){Object.assign(ray.origin,{x:V.x+fx*f-fz*r,y:top,z:V.z+fz*f+fx*r});const h=world.castRay(ray,3,true,undefined,0x00010001,mCol,b.b,o=>{const k=ents.get(o.handle)?.kind;return k!=='item'&&k!=='panel'});if(h)g=Math.max(g,top-h.timeOfImpact)}
  V.y=Math.max(V.y,Math.min(me.y+1.8,g+hh+.12+.45*e));
  // a wall of crates right behind it: take a step back
  let near=9;for(const y of[1,1.5])for(const r of[-.3,.3]){Object.assign(ray.origin,{x:me.x-fz*r,y:me.y+y,z:me.z+fx*r});Object.assign(ray.dir,{x:fx,y:0,z:fz});const h=world.castRay(ray,3,true,undefined,0x00010001,mCol,b.b,o=>{const k=ents.get(o.handle)?.kind;return k!=='item'&&k!=='panel'});if(h)near=Math.min(near,h.timeOfImpact)}
  const lack=.60+hw*1.15+.5+hw+.35-near;if(lack>0){const k=Math.min(lack*4,2.2)*dt*14;me.vx-=fx*k;me.vz-=fz*k}}
 V.sub(b.hp);
 // the hands follow the eyes, but not faster than arms can
 const m=b.opened?3.4:8;V2.copy(V).multiplyScalar(b.opened?7:11);if(V2.length()>m)V2.setLength(m);V2.x+=me.vx*.85;V2.z+=me.vz*.85;if(b.opened){V2.sub(b.hv);const a=11*dt;V2.y=clamp(V2.y,-a,a*1.6);const h=Math.hypot(V2.x,V2.z);if(h>a*2.2){V2.x*=a*2.2/h;V2.z*=a*2.2/h}b.hv.add(V2)}else b.hv.lerp(V2,1-Math.exp(-dt*26));b.hp.addScaledVector(b.hv,dt);
 TQ.setFromAxisAngle(UPV,me.yaw).multiply(YQ.setFromAxisAngle(RX,lean)).multiply(YQ.setFromAxisAngle(UPV,b.hy)).multiply(b.hr);b.hq.rotateTowards(TQ,dt*(b.pour?2.5:b.opened?3.6:7));b.b.setNextKinematicTranslation(b.hp);b.b.setNextKinematicRotation(b.hq);
 if(b.side)K.cover(b,b.pour<.45);if(b.ws&&b.sealed!==(b.pour===0))sealIn(b,b.pour===0);
 // the last bits are shaken out
 if(b.pour===1&&tallyN%18===0&&b.n<16){V.set(...OUT[b.op]).applyQuaternion(b.hq);for(const it of items)if(it.box===b){const v=it.b.linvel();it.b.setLinvel({x:v.x+V.x*2.2+rnd(-.4,.4),y:v.y+V.y*2.2,z:v.z+V.z*2.2+rnd(-.4,.4)},true)}}}
const letGo=()=>{if(!cart.on)return;cart.on=false;N.send('cs',cart.x,cart.z,cart.yaw,0);tone(180,120,.08,.12,'triangle')};
let prying=null;
/** one press of E is enough: the crowbar goes in and the lid comes off by itself */
function opening(dt){prying=null;for(const b of boxes)if(b.auto){if(!coop.other(b))prying=b;b.shake=1;if(!b.ride)stuff(b,Math.ceil(b.full*dt*1.3/b.T.hold)+1);b.prog=Math.min(1,b.prog+dt/b.T.hold);const s=Math.floor(b.prog*3);if(s!==b.stage){b.stage=s;if(s&&s<3)from(b.g.position.x,b.g.position.z,()=>creak(b.ti))}if(b.prog>=1){b.auto=false;if(prying===b){prying=null;useT=.35}openBox(b)}}}
/** somebody puts the crowbar to it; seed, fk and op come along when it was somebody else */
function beginOpen(t,seed,fk,op,by){t.own=by||0;if(!t.cont){K.promote(t);if(!t.op)K.prise(t,op)}fillBox(t,seed,fk);t.auto=true;t.prog=0;t.stage=0;from(t.g.position.x,t.g.position.z,()=>creak(t.ti))}
function use(dt){
 const t=target,tier=G.S.lv.tool,full=held.length>=val('carry');
 if(inp.use&&heldBox){if(!useDone&&!heldBox.opened&&onCart(t)){useDone=true;const b=heldBox;if(cart.spot(b)){heldBox=null;b.b.setEnabledRotations(false,true,false,true);cart.load(b);b.own=0;{const r=cart.riders.at(-1);N.send('cl',b.nid,r.x,r.y,r.z,r.ry)}cardSnd(.8);hiss(300,120,.1,.3)}else no('No room on the cart')}}
 else if(inp.use&&cart.on){if(!useDone){useDone=true;letGo()}}
 else if(inp.use&&t){
  if(t.kind==='box'){
   if(!t.opened){if(t.T.tool>tier){if(!useDone){useDone=true;creak(3);no('Your crowbar is too small for this one')}}
    else if(!useDone&&!t.auto){useDone=true;beginOpen(t,undefined,undefined,undefined,N.on?N.id:0);N.send('op',t.nid,t.seed,t.fk,t.op||0);me.dip-=.02}}
   else if((useT-=dt)<=0&&!full&&t.n){const it=nearIn(t);if(it){take(it);useT=1/val('hands')}}}
  else if(t.kind==='item'){if((useT-=dt)<=0&&!full){take(t);useT=1/val('hands')}}
  else if(!useDone){useDone=true;if(t.kind==='flush'){if(flush.t<=0)doFlush()}else if(t.kind==='shop')buy(t.i);else if(t.kind==='phone'){if(N.lead?phone.answer():phone.ringing>0&&(N.tell(N.host,'an'),true)){tone(300,300,.05,.2,'square');hiss(1800,900,.12,.14,'bandpass')}else tone(425,425,.25,.05)}else if(t.kind==='cart'){if(cart.by)no('Somebody is already pushing it');else if(held.length)no('Empty your basket first');else{broom.on=false;cart.on=true;tone(140,190,.08,.14,'triangle');creak(1)}}}
 }else if(!inp.use){useDone=false;useT=0}
 thrT-=dt;if(inp.thr&&thrT<=0&&N.on&&!broom.on&&!heldBox&&!held.length&&!cart.on){const w=coop.facing();if(w){coop.shove(w);thrT=.7;hiss(500,160,.12,.3);tone(120,70,.12,.2)}}if(inp.thr&&thrT<=0&&!broom.on){if(heldBox){dropBox(6.5);thrT=.4}else if(held.length&&!cart.on){const h=basket.top();cam.getWorldDirection(fwd);V.copy(fwd).multiplyScalar(.62).add(cam.position);V.y-=.14;V2.set(1,0,0).applyQuaternion(cam.quaternion);const w=rnd(-7,-3);const it=spawnItem(h.t,V,{x:fwd.x*7.6+me.vx*.6+rnd(-.25,.25),y:fwd.y*7.6+1.5,z:fwd.z*7.6+me.vz*.6+rnd(-.25,.25)},h.cq,{x:V2.x*w+rnd(-1.5,1.5),y:rnd(-2,2),z:V2.z*w+rnd(-1.5,1.5)});if(it&&me.y>-.5){it.far=Math.hypot(me.x-PX,me.z)-PR;it.air=fr}hiss(500,1500,.09,.13,'bandpass');thrT=clamp(.75/val('hands'),.045,.13)}}}
function buy(i,by){const u=UP[i];if(!u)return;const c=u.cost[G.S.lv[u.key]];if(shutOff(u)||c==null||G.S.cash<c){if(!by)tone(170,130,.2,.2,'square');return}if(!N.lead){N.tell(N.host,'by',i);return}G.S.cash-=c;if(++G.S.lv[u.key]===u.v.length-1)tick('maxed');N.send('bt',i,{cash:G.S.cash,lv:G.S.lv});bought(i)}
function bought(i){const u=UP[i];if(!u)return;dirty=true;tone(660,660,.09,.18,'triangle');tone(990,990,.2,.18,'triangle',.09);hiss(3000,6000,.12,.15,'highpass',.1);log('Purchased: '+u.name.toLowerCase());if(u.key==='depth')deepen();if(u.key==='broom')broom.build(G.S.lv.broom);if(u.key==='count'&&!G.S.said.count){G.S.said.count=1;setTimeout(()=>say(LINES.count),500)}if(u.key==='carry')basket.size(G.S.lv.carry);if(u.key==='cart'){if(G.S.lv.cart===1)cart.home();cart.build(G.S.lv.cart);if(!cart.riders.length&&!cart.on&&!cart.free(cart.x,cart.z,cart.yaw,(x,z)=>x>-.45))cart.home();log(G.S.lv.cart===1?'It waits in the cart bay':'')}hud();save()}
let growing=false;const deepen=()=>{growing=true;if(N.on)for(const it of items)if(it.counted)coop.hand(it);thaw()};
/** make everything here fit the upgrades the team has */
const levels=()=>{const L=G.S.lv;if(L.carry!==shown.carry)basket.size(shown.carry=L.carry);if(L.broom!==shown.broom)broom.build(shown.broom=L.broom);if(L.cart!==cart.lv){if(!cart.lv)cart.home();cart.build(L.cart)}if(DEPTHS[L.depth]!==depth&&!growing){if(begun&&coop.ready&&pitN)deepen();else{depth=DEPTHS[L.depth];setHatch()}}dirty=true},shown={...G.S.lv};
/** Q: take the broom or put it away */
const doQ=()=>{if(heldBox){no('Put the crate down first');return}if(cart.on)letGo();broom.toggle();hiss(900,300,.09,.16,'bandpass');tone(210,150,.06,.1,'triangle');if(broom.on&&!G.S.said.broom){G.S.said.broom=1;say(LINES.broom)}};
let sweepT=0,sweptT=0;
function sweep(dt){const n=broom.step(dt,me,inp.thr,items,coop.claim);sweepT-=dt;if(!broom.busy)return;tick('sweep',dt);if(!G.S.said.swept&&(sweptT+=dt)>3)G.S.said.swept=1;if(sweepT<=0){sweepT=.22;hiss(rnd(1500,2100),rnd(700,1000),.26,.10+Math.min(.08,n*.006),'bandpass');stirA=stirB=9}
 if(Math.random()<dt*14*broom.w){const h=broom.head.position,s=rnd(-.5,.5)*broom.w,x=h.x-Math.cos(me.yaw)*s,z=h.z+Math.sin(me.yaw)*s;puff(x,h.y+.03,z,-Math.sin(me.yaw)*.6+rnd(-.2,.2),rnd(.1,.4),-Math.cos(me.yaw)*.6+rnd(-.2,.2),rnd(.4,.8),'#5a5245',.4)}}

/* ============ SLUICE, GATE, BALER ============ */
let pitN=0,pitU=0,pitW=0,gateT=0,gateSay=0,fullSay=0,redT=0,tallyN=0;
const thaw=()=>{for(const it of items){if(coop.other(it))continue;if(it.fix){it.fix=false;it.q=0;it.b.setBodyType(R.RigidBodyType.Dynamic,true)}it.b.wakeUp()}};
function doFlush(){const jam=++sinceJam>5&&pitN>=20&&pitN>=val('depth')*.4&&Math.random()<clog;N.send('fl',jam?1:0);startFlush(jam)}
/** now and then it gets stuck half open, until somebody jumps in or half a minute has gone by */
const unjam=(who,quiet)=>{if(!flush.jam)return;flush.jam=0;flush.hero=who;if(!quiet)N.send('uj',who?1:0);if(who&&!quiet)tick('unclog');SND.thud(1);tone(90,34,.8,.5,'sawtooth');me.shake=.2;if(N.lead)announce(who?pick(LINES.unclog):LINES.clogLate)};
function startFlush(jam){flush.jam=jam?32:0;flush.hero=false;if(jam)sinceJam=0;if(N.on)for(const it of items)if(it.counted)coop.hand(it);flush.brim=pitN>=val('depth');flush.t=4;flush.closed=false;flush.drop=false;tone(140,90,.12,.4,'square');for(let i=0;i<4;i++){tone(620,620,.16,.1,'square',.1+i*.42);tone(470,470,.16,.1,'square',.31+i*.42)}hiss(3200,700,.7,.35,'bandpass',.35);tone(70,120,.9,.22,'sawtooth',.4);tone(58,38,2.4,.5,'sine',1.6);hiss(500,120,2.4,.8,'lowpass',1);for(let i=0;i<16;i++)hiss(rnd(300,1600),120,.12,.3,'bandpass',1.3+i*.07);me.shake=.05}
// junk that lands in the sluice only fills it up; the money and the quota come when it is let out below
let shotN=0,shotT=0,shotK=1;
/** thrown straight in from afar: it pays more. Whatever touched the floor first is no throw any more */
function longShot(it){let k=1;for(const[d,m]of BONUS.shots)if(it.far>=d)k=m;if(k===1||it.lost)return 1;shotN=shotT>0?shotN+1:1;shotT=2.6;shotK=k;tick('long');if(k===BONUS.shots.at(-1)[1])tick('long7');tone(780+Math.min(shotN,14)*60,1500+Math.min(shotN,14)*60,.13,.13,'triangle',.03);if(!G.S.said.long){G.S.said.long=1;setTimeout(()=>say(LINES.long),900)}return k}
function drop(it){const k=longShot(it);N.send('dr',it.id,k);if(it.t.relic)meet(it.t);dropped(it,k);const S=G.S;if(!S.said.pay){S.said.pay=1;setTimeout(()=>say(LINES.pay),500)}}
function dropped(it,k){it.counted=true;it.bonus=k;pitN++;pitU+=it.t.units;pitW+=it.t.units*(it.t.worth||1)*it.bonus;tone(210+Math.min(pitN,60)*4,120,.10,.10,'triangle');
 if(pitN===val('depth')){redT=.4;if(fullSay<=0){say(LINES.full);fullSay=25}}}
let paid=0,paidU=0,paidSum=0,payT=0;
function pay(it){if(it.paid)return;it.paid=true;const w=it.t.units*(it.t.worth||1)*(it.bonus||1);if(N.lead)credit(it.t.units,w,it.t.tier??-1);else N.tell(N.host,'pi',it.t.units,w,it.t.tier??-1)}
function credit(units,w,tier){const S=G.S,n0=units*val('count'),v=worth(w)*(1+(flush.brim?BONUS.full:0)+(flush.hero?BONUS.hero:0)),was=S.count;tick('pieces');if(tier===3)tick('sunk');S.count+=n0;S.cash=Math.round((S.cash+v)*100)/100;paid++;paidU+=n0;paidSum+=v;fx.ledFlash=.12;dirty=true;for(const u of UP)if(u.need&&was<u.need&&S.count>=u.need)log(`Now on sale: ${u.name.toLowerCase()}`);const n=performance.now();if(n-payT>45){payT=n;const f=700+Math.min(paid,120)*7;tone(f,f,.07,.12,'triangle');tone(f*1.5,f*1.5,.09,.05,'sine',.03)}
 for(const k in LINES.at)if(was<k&&S.count>=k&&!S.said[k]){S.said[k]=1;flush.line=LINES.at[k]}}
const recount=()=>{pitN=pitU=pitW=0;for(const it of items)if(it.counted){pitN++;pitU+=it.t.units;pitW+=it.t.units*(it.t.worth||1)*(it.bonus||1)}};
const paidOut=(u,s,b)=>{log(`${fmt(u)} items delivered: +${usd(s)}${b?' (full sluice, +25%)':''}${flush.hero?' (somebody went in, +20%)':''}`);tone(1320,1320,.12,.16,'triangle');tone(1760,1760,.3,.16,'triangle',.1);dirty=true};
/** a voice that everybody hears */
const announce=s=>{N.send('sy',s);say(s)};let weak=0;
function gateKick(seen){gateT=1.3;if(!seen){tick('gate');N.send('gk')}from(-.5,0,()=>{for(let i=0;i<3;i++){tone(520,900,.2,.17,'square',i*.4);tone(900,520,.2,.17,'square',.2+i*.4)}});if(gateSay<=0){say(pick(LINES.gate));gateSay=9}}
function step(dt){ // 60 Hz
 movePlayer(dt);
 if(heldBox){carry(dt);if(N.on){weak=strong(heldBox)?0:weak+dt;if(weak>.6){weak=0;no('Too heavy for you alone');dropBox()}}}if(broom.on)sweep(dt);coop.pre();if(cart.w&&(cart.on||cart.by||cart.riders.length||tallyN%30===0))cart.put();
 world.step();coop.post();
 if(++tallyN%8===0){tally();for(const b of[...boxes]){if(!b.opened||b.todo.length||b.moving)continue;if(b.cont){if(b.cur<3){if(b.n<=b.full*.10&&b.popT>1.5&&coop.auth(b))advance(b)}else if(!b.n)b.empty=true}else if(!b.n&&b.popT>.5&&coop.auth(b))vanish(b)}}
 for(const b of[...boxes]){if(b.opened)b.popT+=dt;if(b.cont){if(b.moving)advance(b);if(b.opened&&!b.awake&&b.popT>.42){b.awake=true;wake(b)}continue}if(b.d0&&(--b.d0[2]<0||b.b.isSleeping()))rouse(b);if(b.fix||b.ride||b.held||!coop.auth(b))continue;const p=b.b.translation(),v=b.b.linvel(),hw=b.T.s[0]/2;
  if(b!==heldBox){const dv=v.y-(b.vyp||0);if(dv>1.6){from(p.x,p.z,()=>{cardSnd(clamp(dv/5,.2,1.6)*(1+b.ti*.3));if(b.ti>1)tone(60,34,.35,clamp(dv/9,.1,.7))});if(b.ti>1){me.shake=Math.max(me.shake,clamp(dv*.02*b.ti,0,.14)*clamp(6/Math.hypot(p.x-me.x,p.z-me.z),0,1))}if(dv>3)burst(p.x,p.y-b.T.s[1]/2+.05,p.z,10+b.ti*8,'#6a5d48',1.4,.7,1)}b.vyp=v.y;
   if(b.falling&&v.y<-1.5&&Math.abs(p.x-me.x)<hw+.25&&Math.abs(p.z-me.z)<b.T.s[2]/2+.25&&p.y-b.T.s[1]/2<me.y+1.8&&p.y>me.y+.6){b.falling=false;const a=Math.atan2(me.x-p.x,me.z-p.z);me.vx=Math.sin(a)*7;me.vz=Math.cos(a)*7;me.shake=.3;me.dv-=3;SND.thud(1);if(gateSay<=0){say(pick(LINES.crush));gateSay=12}}
   if(!b.inside&&v.x*v.x+v.y*v.y+v.z*v.z<.012){if(++b.idle>40){b.idle=20;if(!b.opened&&cart.w&&!cart.by&&cart.adopt(b)){b.own=0;const r=cart.riders.at(-1);N.send('cl',b.nid,r.x,r.y,r.z,r.ry);continue}if(K.stands(b)){if(N.on){const p=b.b.translation(),q=b.b.rotation();N.send('se',b.nid,...[p.x,p.y,p.z,q.x,q.y,q.z,q.w].map(v=>Math.round(v*1000)));b.own=0}K.settle(b);continue}}}else b.idle=0}
  if(p.x+hw>-.12&&Math.abs(p.z)<2.6&&p.x<2){if(heldBox===b){dropBox();me.vx=-9;me.vy=3;me.shake=.15}b.b.setTranslation({x:-.25-hw,y:p.y,z:p.z},true);b.b.setLinvel({x:-8,y:3.4,z:rnd(-2,2)},true);gateKick()}
  else if(p.x>.4||p.y<-3||p.x<XW+.3||Math.abs(p.z)>21.7){if(heldBox===b)dropBox();b.b.setTranslation({x:clamp(p.x,XW+2,-4),y:2,z:clamp(p.z,-11,11)},true);b.b.setLinvel({x:0,y:0,z:0},true)}
  }
 for(const s of[...springs])if((s[1]-=dt)<=0){springs.splice(springs.indexOf(s),1);if(boxes.has(s[0])&&s[0].b)unspring(s[0])}
 if(N.lead){phone.step(dt,Math.hypot(me.vx,me.vz)>.25||!me.ground||[...coop.crew.values()].some(w=>Math.hypot(w.vx,w.vz)>.3));G.S.stat.time=(G.S.stat.time||0)+dt}else phone.follow(dt);
 K.stepPanels(dt,spark);if(N.lead&&K.restock(dt,items)&&!G.S.said.stock){G.S.said.stock=1;announce(LINES.stock)}
 const cap=val('depth');
 for(const it of[...items]){if(it.d0&&(--it.d0[2]<0||it.box&&it.box===heldBox||it.b.isSleeping()))rouse(it);const p=it.b.translation();if(!coop.auth(it)){it.py=p.y;if(p.x<.3)stirA=Math.max(stirA,it.tp?9:0);else stirB=Math.max(stirB,it.tp?9:0);continue}const v=it.b.linvel(),sp2=v.x*v.x+v.y*v.y+v.z*v.z;if(sp2>150){const k=11/Math.sqrt(sp2);it.b.setLinvel({x:v.x*k,y:v.y*k,z:v.z*k},true)}
  if(!it.b.isSleeping()){if(p.x<.3)stirA=9;if(p.x>-.3)stirB=9;const dv=v.y-it.vy;if(dv>2.2)hit(it.t,dv/9,p);if(dv>1.2&&it.far!=null&&!inShaft(p.x,p.z,-.35))it.lost=true;it.vy=v.y}
  if(inShaft(p.x,p.z)){if(!it.counted&&p.y<LY&&it.py>=LY-.6){if(pitN<cap&&flush.t<=0)drop(it);else if(flush.t<=0){it.b.setLinvel({x:rnd(-5,-3.4),y:rnd(5.5,7),z:rnd(-1.5,1.5)},true);redT=.5;tone(240,140,.14,.13,'square');if(fullSay<=0){say(LINES.full);fullSay=25}}}
   if(flush.drop&&flush.t>.6&&p.y<.3){const m=it.b.mass()*dt;it.b.applyImpulse({x:-(p.x-PX)*3*m,y:-9*m,z:-p.z*3*m},true)}}
  if(it.counted&&!it.fix&&flush.t<=0&&!growing&&p.y<-.2){it.q=v.x*v.x+v.y*v.y+v.z*v.z<.12?(it.q||0)+1:0;if(it.q>35){it.fix=true;it.b.setBodyType(R.RigidBodyType.Fixed,false)}}
  if(flush.t>0&&p.y<-depth-.7&&inShaft(p.x,p.z,-.2))pay(it);
  // thin things sometimes slip through the closed hatch: back on top of it
  if(it.counted&&flush.t<=0&&!growing&&p.y<-depth-.3&&it.b.isDynamic()){it.b.setTranslation({x:PX+(p.x-PX)*.5,y:-depth+it.t.R+.1,z:p.z*.5},true);it.b.setLinvel({x:0,y:0,z:0},true)}
  // nothing sinks into the floor
  if(!it.counted&&p.y<-.15&&p.y>-2&&!inShaft(p.x,p.z,-.4)&&it.b.isDynamic()){it.b.setTranslation({x:p.x,y:it.t.R+.04,z:p.z},true);it.b.setLinvel({x:0,y:0,z:0},true)}
  it.py=p.y;if(p.y<-11||p.y>30||p.x>XE+.6||p.x<XW-.6||Math.abs(p.z)>22.6){if(!it.counted&&flush.t<=0&&p.y>-1)it.b.setTranslation({x:3.2,y:1,z:0},true);else killItem(it)}}
 if(flush.jam>0&&flush.t<=3.3){const was=flush.jam;flush.jam=Math.max(.001,was-dt);if(was===32){me.shake=.16;SND.thud(.9);if(N.lead)announce(pick(LINES.clog))}leafA=.13+.02*Math.sin(flush.jam*23)*(Math.sin(flush.jam*2.1)>0?1:0);if(Math.floor(was/1.5)!==Math.floor(flush.jam/1.5))from(PX,0,()=>{tone(rnd(60,80),rnd(40,52),.5,.3,'sawtooth');hiss(rnd(200,420),90,.45,.4,'bandpass')});
  if(inShaft(me.x,me.z)&&me.y<-.3){if((me.inPit+=dt)>.8)unjam(true)}else if(flush.jam<=.001&&N.lead)unjam(false)}
 else if(flush.t>0){flush.t-=dt;const T=flush.t;if(T<3.55&&T>.75)leafA=Math.min(1,leafA+dt*1.5);else if(T<=.75)leafA=Math.max(0,leafA-dt*1.5);
  if(!flush.drop&&T<3.2){flush.drop=true;world.removeCollider(hatchCol,true);hatchCol=null;me.shake=.12;thaw()}
  if(T>.8&&T<3.6)for(let i=0;i<2;i++){const a=rnd(0,TAU),r=PR*rnd(.7,.98);puff(PX+Math.cos(a)*r,-depth*rnd(.2,1),Math.sin(a)*r,-Math.cos(a)*1.2,rnd(.4,1.8),-Math.sin(a)*1.2,.9,pick(['#3a3b3b','#4a4742','#2e2c29']),1)}
  if(T<=0){for(const it of[...items]){const p=it.b.translation();if(coop.auth(it)&&p.y<-depth-.05&&inShaft(p.x,p.z,-.1)){pay(it);killItem(it)}}if(paid){if(flush.brim)tick('full');N.send('pd',paidU,paidSum,!!flush.brim);paidOut(paidU,paidSum,flush.brim);save()}recount();setHatch();flush.after=2.4;SND.thud(1);if(N.lead&&G.S.count>=QUOTA&&!G.S.said.done){G.S.said.done=1;endT=9;N.send('en');save()}if(flush.line){announce(flush.line);flush.line=null}else if(me.y>-1&&Math.random()<.5)say(pick(LINES.flush));paid=paidU=paidSum=0}}
 else leafA=Math.max(0,leafA-dt*1.5);
 if(growing&&flush.t<=0){const g=DEPTHS[G.S.lv.depth];depth=Math.min(g,depth+dt*1.3);setHatch();if(Math.random()<.2)hiss(120,60,.2,.4);me.shake=Math.max(me.shake,.02);if(depth>=g)growing=false}
 flush.after=Math.max(0,(flush.after||0)-dt);
}

/* ============ FRAME ============ */
const col=new THREE.Color();let dirty=true,begun=false,fr=0;
const hud=()=>{$('cnt').innerHTML=`${fmt(G.S.count)} <small>/ ${fmt(QUOTA)}</small>`;$('cash').textContent=usd(G.S.cash);drawShops();drawLed();drawAwards()};
const shad=[...W.nearL,W.pitLamp.l.l];for(const l of shad){l.shadow.autoUpdate=false;l.shadow.needsUpdate=true}
let lastTip='',lastHand='',acc=0,prev=performance.now(),time=0,saveT=0,hudT=0;
function drawBoxes(dt){for(const b of boxes){
  if(b.cont){if(b.opened){b.popT+=dt;for(const d of b.cont.doors){const n=Math.ceil(dt/.008);d.a??=0;d.v??=0;for(let i=0;i<n;i++){const h=dt/n,w=b.popT>(d.q>0?.05:.3);if(w){d.v+=((1.83-d.a)*7-d.v*2.6)*h;d.a+=d.v*h}}d.o.rotation.y=d.q*d.a}}else for(const d of b.cont.doors){d.a=d.v=0;const s=b===prying?b.prog:0;d.o.rotation.y=d.q*(s*.05+(s?Math.abs(Math.sin(s*12.6))*.02:0))}}
  else if(!b.fix){const p=b.b.translation(),q=b.b.rotation();b.g.position.set(p.x,p.y,p.z);b.g.quaternion.set(q.x,q.y,q.z,q.w)}
  if(!b.cont&&b.op&&!b.opened)K.lever(b,b.prog);
  if(b.body){if(b.shake>0){b.shake=Math.max(0,b.shake-dt*8);const s=b.shake/(1+b.ti);b.body.position.x=Math.sin(time*61)*.004*s;b.body.rotation.z=Math.sin(time*47)*.006*s}}
  if(b.cont&&b.opened&&b.list?.length&&b.g.position.distanceToSquared(cam.position)<1600){if(b.stale)cull(b);const n=b.list.length;if(faces(b))for(const i of b.see){if(i>=n)continue;const k=boxItem(b,i);MX.compose(V,Q,SV.set(k,k,k));putItem(b.list[i],MX,V.distanceToSquared(cam.position)>6)}}
  }K.stepGone(dt,spark);drawSparks(dt)}
// crowbar: comes up from the lower right while something is being prised open. Every upgrade is a longer one.
const crow=new THREE.Group();{for(const{g,mat}of W.propParts('crowbar','c')){const m=new THREE.Mesh(g,mat);m.receiveShadow=true;crow.add(m)}scene.add(crow)}let crowK=0,crowF=0;
function drawCrow(dt){crowK+=((prying?1:0)-crowK)*(1-Math.exp(-dt*(prying?14:9)));crow.visible=crowK>.02;if(!crow.visible)return;const f=prying?prying.prog:0,l=prying?ss(.1,.8,f)*(1-ss(.86,1,f)):0;crowF+=(l-crowF)*(1-Math.exp(-dt*18));const k=[.55,.7,.88,1.1,1.5][G.S.lv.tool];crow.scale.setScalar(k);V.set(.20+.03*k,-.20-(1-crowK)*.5-crowF*.07,-.42-crowF*.03).applyQuaternion(cam.quaternion).add(cam.position);crow.position.copy(V);crow.quaternion.copy(cam.quaternion).multiply(Q.setFromEuler(EU.set(-1.05-crowF*.42,.45,.28+crowF*.12)))}
/* hall lamps: flicker, and the soft hand-over between shader lamps and the two with real shadow maps */
const lampF=LAMPS.map(()=>1);function lamps(dt,now){const P=U.lampP.value,k=U.lampK.value;const fl=Math.sin(time*2.1)+Math.sin(time*5.3)>1.35?(Math.random()<.5?.15:1):1;W.lampBad.color.copy(W.lampM.color).multiplyScalar(fl);
 LAMPS.forEach((l,i)=>{lampF[i]=l.bad?fl:1;P[i].set(l.x,l.y,l.z,l.I*lampF[i]);if(l.bad)l.c.material.uniforms.o.value=.11*fl});k.fill(1);
 const d=i=>Math.hypot(LAMPS[i].x-cam.position.x,LAMPS[i].z-cam.position.z)-(W.nearL.some(l=>l.id2===i)?1:0),want=LAMPS.map((_,i)=>i).sort((a,b)=>d(a)-d(b)).slice(0,2);
 for(const l of W.nearL){const keep=want.includes(l.id2)&&!W.nearL.some(o=>o!==l&&o.id2===l.id2);if(!keep){l.w=now?0:Math.max(0,l.w-dt*3);if(l.w<=0){const n=want.find(i=>!W.nearL.some(o=>o.id2===i));if(n!=null){l.id2=n;const a=LAMPS[n];l.position.set(a.x,a.y,a.z);l.target.position.set(a.x,0,a.z);l.target.updateMatrixWorld();l.shadow.needsUpdate=true;l.fresh=2}}}else if(l.fresh>0){l.fresh--;l.shadow.needsUpdate=true}else l.w=Math.min(1,l.w+dt*3);if(now)l.w=1;if(l.id2>=0){l.intensity=LAMPS[l.id2].I*lampF[l.id2]*l.w;k[l.id2]=1-l.w}}}
/* the building is never quite quiet: something far off creaks, drips, drops or walks about upstairs */
let ambT=9;const ODD=[()=>{for(let i=0;i<3;i++)tone(rnd(62,90),rnd(48,60),rnd(.9,1.6),.10,'sawtooth',i*rnd(.3,.7));hiss(260,120,1.8,.10,'bandpass')},()=>{const n=2+Math.random()*3|0;for(let i=0;i<n;i++){tone(rnd(900,1300),rnd(1500,2100),.05,.07,'sine',i*rnd(.8,1.2))}},()=>{tone(95,48,.5,.30,'triangle');hiss(500,90,.5,.30);hiss(900,200,.3,.12,'bandpass',.34)},()=>{for(let i=0;i<7;i++){hiss(180,70,.11,.24,'lowpass',i*.56);tone(58,44,.10,.12,'sine',i*.56)}},()=>{for(let i=0;i<3;i++)tone(rnd(1700,1900),1500,.5,.035,'triangle',i*.36)},()=>{for(let i=0;i<2;i++){tone(430,410,.35,.028,'square',i*.55);tone(520,500,.35,.022,'square',i*.55)}}];
const ambience=dt=>{if((ambT-=dt)>0)return;ambT=rnd(13,38);const a=rnd(0,TAU),r=rnd(9,16);from(me.x<0?Math.min(-1,me.x+Math.cos(a)*r):me.x+Math.cos(a)*r,me.z+Math.sin(a)*r,()=>{sK=Math.max(sK,.28);pick(ODD)()})};
let shotS='',jobS='',endT=0;
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
/** the lines under the counter: the job from the office, double pay, throws that landed */
function notes(dt){shotT-=dt;const s=shotT>0?`Long shot, pay x${shotK}${shotN>1?` <i>${shotN} in a row</i>`:''}`:'';if(s!==shotS)$('shot').innerHTML=shotS=s;
 const j=phone.job,q=(flush.jam>0&&flush.t<=3.3?`<b>The sluice is clogged</b><span>${coop.crew.size?'Jump in, or shove somebody in':'Jump in to set it free'}</span>`:'')+(j?`<b>${j.title}</b><span>${j.n>1?`${fmt(j.now)} of ${fmt(j.n)}, `:''}${mmss(Math.ceil(j.t))} left</span><u style="width:${j.t/j.t0*100|0}%"></u>`:phone.ringing>0?'<b>The office is calling</b><span>The telephone hangs next to the gate</span>':'')+(phone.double>0?`<b class="dbl">Double pay ${mmss(Math.ceil(phone.double))}</b>`:'');if(q!==jobS)$('job').innerHTML=jobS=q}
/** the quota is met: the time card */
const wasOn=t=>{const h=Math.floor(t/3600),m=Math.round(t%3600/60);return h?`${h} h ${m} min`:`${m} min`};
function timeCard(){const s=G.S.stat,n=k=>fmt(s[k]||0),R=[['Time on shift',wasOn(s.time||0)],['Pieces actually thrown',n('pieces')],['Items according to accounting',fmt(G.S.count)],['Crates opened',n('open')],['Special finds',`${Object.keys(G.S.found).filter(k=>KEYS.has(k)).length} of ${relics.length}`],['Achievements',`${Object.keys(G.S.got).length} of ${AWARDS.length}`],['Long shots',n('long')],['Jobs for the office',n('jobs')],['Times flushed',n('flushed')],['Pay still owed to you','Under review']];
 $('card2').innerHTML=R.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');pause();$('menu').hidden=true;$('end').hidden=false}
let stirA=9,stirB=9,staOn=false,awardT=1;
function draw(dt){
 time+=dt;U.time.value=time;const S=G.S;me.shake*=Math.exp(-dt*7);me.soot=Math.max(0,me.soot-dt*.16);$('soot').style.opacity=Math.min(.95,me.soot*1.3);
 me.eye+=(1.62-me.eye)*(1-Math.exp(-dt*13));{const n=Math.ceil(dt/.008);for(let i=0;i<n;i++){const h=dt/n;me.dv+=(-me.dip*190-me.dv*17)*h;me.dip+=me.dv*h}me.dip=clamp(me.dip,-.22,.1)}
 const by=Math.sin(me.bob)*.032;cam.position.set(me.x+Math.cos(me.yaw)*Math.cos(me.bob)*.012+rnd(-1,1)*me.shake*.4,me.y+me.eye+me.dip-Math.abs(by)+rnd(-1,1)*me.shake*.4,me.z);if(!begun){cam.position.set(-7.4,2.5,.5);cam.rotation.set(-.05,HP-.02+Math.sin(time*.12)*.09,0)}else cam.rotation.set(me.pitch+rnd(-1,1)*me.shake*.1,me.yaw,Math.sin(me.bob)*.0035);if(window.kvota?.free)window.kvota.free(cam);cam.updateMatrixWorld();
 im_n=fm_n=qm_n=0;for(const t of bales)t.nn=t.nf=0;for(const it of items){const p=it.b.translation(),q=it.b.rotation();MX.compose(V.set(p.x,p.y,p.z),Q.set(q.x,q.y,q.z,q.w),ONE);putItem(it.t,MX,V.distanceToSquared(cam.position)>(it.box?5:12))}
 drawBoxes(dt);if(begun){basket.step(dt,cam,me.yaw,me.pitch,!!heldBox||cart.on||broom.on);basket.draw(putItem);coop.draw(dt,cam,putItem);broom.draw(dt,cam,me,!!prying);drawCrow(dt)}else broom.head.visible=basket.g.visible=crow.visible=false;for(const t of bales)flushBale(t);for(let i=im_n;i<im_last;i++)im.setVisibleAt(i,false);im_last=im_n;for(let i=fm_n;i<fm_last;i++)fm.setVisibleAt(i,false);fm_last=fm_n;for(let i=qm_n;i<qm_last;i++)qm.setVisibleAt(i,false);qm_last=qm_n;
 {const e=leafA*leafA*(3-2*leafA);for(const b of W.blades)b.position.x=e*(PR+.25);W.iris.rotation.y=e*.6}
 for(const a of W.amber)a.material.emissiveIntensity=flush.t>0?7*(.5+.5*Math.sin(time*16)):.12;
 {const f=pitN/val('depth')*W.GN,fu=pitN>=val('depth');if(f!==W.gauge.f||fu){W.gauge.f=f;for(let i=0;i<W.GN;i++)W.gauge.setColorAt(i,i<f?(fu?(Math.sin(time*9)>0?col.setRGB(3,.25,.08):col.setRGB(.2,.02,.01)):f>W.GN*.75?col.setRGB(1.5,.62,.05):col.setRGB(.15,1.3,.35)):col.setRGB(.035,.045,.04));W.gauge.instanceColor.needsUpdate=true}}
 for(let i=0;i<PN;i++){const q=pt[i];if(q.t>0){q.t-=dt;q.vy-=q.g*dt;pP[i*3]+=q.vx*dt;pP[i*3+1]+=q.vy*dt;pP[i*3+2]+=q.vz*dt;if(q.t<=0)pP[i*3+1]=-99}}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
 {const c=cam.position,w=16;for(let i=0;i<DN;i++){const k=i*3;dustP[k]+=Math.sin(time*.3+i)*dt*.05;dustP[k+1]-=dt*.03;for(let a=0;a<3;a++){const o=c.getComponent(a)-w/2;dustP[k+a]=o+(((dustP[k+a]-o)%w)+w)%w}}dust.geometry.attributes.position.needsUpdate=true}
 // the cameras follow whoever is working
 for(const c of W.camsM){V.copy(cam.position).sub(c.position);const ty=Math.atan2(V.x,V.z),tp=clamp(Math.atan2(-V.y,Math.hypot(V.x,V.z)),-.2,1.1);let d=((ty-c.rotation.y+Math.PI)%TAU+TAU)%TAU-Math.PI;c.rotation.y+=clamp(d,-1,1)*Math.min(1,dt*1.1);c.rotation.x+=(tp-c.rotation.x)*Math.min(1,dt*1.1)}
 lamps(dt);K.redraw();
 {let n=null,bd=100;for(const c of W.conts)if(c.e.opened){const d=(c.x-cam.position.x)**2+(c.z-cam.position.z)**2;if(d<bd){bd=d;n=c}}if(n&&W.contL.at!==n){W.contL.at=n;W.contL.intensity=0}if(n){const[a,b]=n.W3(n.e.empty?-1.6:clamp(-3.6+1.445*(n.e.cur||0),-3.9,1.2),0);W.contL.position.set(a,2.25,b)}W.contL.intensity+=((n?7:0)-W.contL.intensity)*(1-Math.exp(-dt*4))}
 gateT=Math.max(0,gateT-dt);gateSay-=dt;fullSay-=dt;bonkT-=dt;const al=gateT>0;W.siren.intensity=al?70*(.5+.5*Math.sin(time*22)):0;W.beacon.material.emissiveIntensity=al?6*(.5+.5*Math.sin(time*22)):.1;W.curtain.material.uniforms.c.value.set(al?0xff3010:0x57b8ff);W.curtain.material.uniforms.o.value=al?.45:.055;W.curtDots.color.setRGB(...(al?[4,.3,.1]:[.5,1.6,3.2]));
 redT=Math.max(0,redT-dt);const full=pitN>=val('depth')||redT>0;
 {const pr=flush.t>3.5?.034:0;W.btn.material.emissiveIntensity=full?1.4+Math.sin(time*9)*1.2:.30;W.btn.position.set(W.btnPos.x+Math.sin(W.btnTilt)*pr,W.btnPos.y-Math.cos(W.btnTilt)*pr,W.btnPos.z)}
 const g=flush.after>0?Math.min(1,flush.after)*(.7+.3*Math.sin(time*31)):flush.t>0?.25:0;W.glow.intensity+=(g*60-W.glow.intensity)*(1-Math.exp(-dt*6));W.glow.position.y=-Math.min(depth,1.2)+.2;if(flush.after>1.2)me.shake=Math.max(me.shake,.018);
 const wasF=fx.ledFlash>0;fx.ledFlash-=dt;hudT-=dt;if((dirty||wasF&&fx.ledFlash<=0)&&hudT<=0){hudT=.08;dirty=false;hud()}
 // the stamina bar only shows while you run (red when you are out of breath and still trying)
 {const on=playing&&(me.run||me.spent&&(keys.ShiftLeft||keys.ShiftRight));if(on!==staOn){staOn=on;$('sta').style.opacity=on?1:0}if(on){$('sta').firstElementChild.style.width=me.sta*100+'%';$('sta').className=me.spent?'out':''}const f=SET.fov+(me.run&&Math.hypot(me.vx,me.vz)>5?6:0);if(Math.abs(cam.fov-f)>.05){cam.fov+=(f-cam.fov)*(1-Math.exp(-dt*7));cam.updateProjectionMatrix()}}
 if(sayT>0&&(sayT-=dt)<=0)$('say').style.opacity=0;if((saveT-=dt)<0){saveT=4;if(begun)keep()}
 phone.draw(dt,time);
 if(playing){ambience(dt);notes(dt);if(endT>0&&(endT-=dt)<=0)timeCard();showCards(dt);if((awardT-=dt)<=0){awardT=.7;if(N.lead)for(const a of check()){card('Achievement',a[1],a[2],2);N.send('cd','Achievement',a[1],a[2],2)}drawAwards()}
  // special things catch the light, so that they can be spotted in a heap
  for(const it of items)if(it.t.relic&&!it.counted&&(!it.box||it.box.opened)&&Math.random()<dt*2.2){const p=it.b.translation();if((p.x-cam.position.x)**2+(p.z-cam.position.z)**2<64)puff(p.x+rnd(-1,1)*it.t.half[0]*.8,p.y+it.t.R*rnd(.2,.8),p.z+rnd(-1,1)*it.t.half[2]*.8,0,.10,0,.55,['#ffffff','#9fd4ff','#dcb0ff','#ffd060'][it.t.tier],0)}
  aim();const t=hint();if(t!==lastTip)$('tip').innerHTML=lastTip=t;const hd=`<p><b>${heldBox?'1':held.length}</b><i>/ ${heldBox?'1 crate':val('carry')+' in basket'+(held.some(h=>h.t.units>1)?` (${fmt(held.reduce((n,h)=>n+h.t.units,0))} items)`:'')}</i></p><p><b>${Math.min(pitN,val('depth'))}</b><i>/ ${val('depth')} in sluice${pitU>pitN?` (${fmt(pitU)} items)`:''}</i></p>`;if(hd!==lastHand)$('hands').innerHTML=lastHand=hd}
 // shadow maps are redrawn often only while something in their light moves
 fr++;if(heldBox||prying||K.going.length||cart.on&&Math.abs(me.vx)+Math.abs(me.vz)>.1||K.panels.some(p=>p.end||p.t<4))stirA=9;for(const b of boxes)if(b.cont?b.opened&&b.popT<4:!b.fix&&!b.ride&&!b.b.isSleeping())stirA=9;if(flush.t>0||flush.after>0)stirB=9;stirA--;stirB--;
 shad.forEach((l,i)=>{const hot=(i<2?stirA:stirB)>0,n=hot?3:held.length?9:45;if((fr+i*(hot?1:held.length?3:15))%n===0)l.shadow.needsUpdate=true});
 if(!window.kvota?.blind)comp?comp.render(dt):ren.render(scene,cam)}
if(!touch){const rt=new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType});comp=new EffectComposer(ren,rt);ao=new N8AOPass(scene,cam,innerWidth,innerHeight);ao.beautyRenderTarget.samples=4;Object.assign(ao.configuration,{aoRadius:.55,distanceFalloff:.6,intensity:1.9,gammaCorrection:false,halfRes:true,color:new THREE.Color(0,0,0)});ao.setQualityMode('Medium');comp.addPass(ao);const bl=new UnrealBloomPass(new THREE.Vector2(innerWidth/2,innerHeight/2),.30,.75,1),hp=bl.materialHighPassFilter;
 // one polished pot catching a lamp must not blind the whole screen
 hp.fragmentShader=hp.fragmentShader.replace(/(vec4 texel = [^;]+;)/,'$1 texel.rgb*=min(1.,10./max(1e-4,max(texel.r,max(texel.g,texel.b))));');comp.addPass(bl);comp.addPass(new OutputPass());size()}
// if the machine struggles, step down to a simpler picture
let slow=0,ql=0;const adapt=ms=>{if(ms>200)return;slow=ms>24?slow+1:Math.max(0,slow-1);if(slow>70&&ql<5){slow=0;ql++;K.setLod(ql<3?8:6);if(ql===1&&ao){ao.setQualityMode('Performance')}else if(ql===2&&comp){comp.dispose();comp=ao=null}else ren.setPixelRatio(Math.max(.6,ren.getPixelRatio()*.8));size()}};
function frame(n){if(playing)adapt(n-prev);const dt=clamp((n-prev)/1000,0,.05)*(window.kvota?.speed??1);prev=n;if(playing||N.on){if(playing)use(dt);opening(dt);acc+=dt;while(acc>=1/60){step(1/60);acc-=1/60}}draw(dt);requestAnimationFrame(frame)}

/* ============ INPUT ============ */
/** what is in the basket and in the sluice is still there after a break */
const keep=()=>{if(N.guest)return;const S=G.S;S.bag=held.map(h=>h.t.id);S.pit=flush.t>0&&!flush.jam?[]:[...items].filter(i=>i.counted).map(i=>[i.t.id,i.bonus||1]);save()};
const restore=()=>{const S=G.S,C=val('depth');for(const id of(S.bag||[]).slice(0,val('carry')))if(all[id])basket.add(all[id],V.copy(cam.position),Q.random());(S.pit||[]).slice(0,C).forEach(([id,k],i)=>{const t=all[id];if(!t||isCr(id))return;const a=i*2.4,r=Math.min(PR-.12-t.R,.25+(i*.618%1)*(PR-.65)),it=spawnItem(t,{x:PX+Math.cos(a)*r,y:-depth+Math.max(.25,t.R+.08)+(i/15|0)*Math.min(.16,(depth-.5)/Math.ceil(C/15)),z:Math.sin(a)*r},{x:0,y:0,z:0});if(!it)return;it.counted=true;it.bonus=k;pitN++;pitU+=t.units;pitW+=t.units*(t.worth||1)*k});dirty=true};
const start=()=>{if(playing)return;audio();if(!begun)restore();$('end').hidden=true;playing=begun=true;$('menu').hidden=true;$('hud').hidden=false;prev=performance.now();if(!touch){try{const p=$('c').requestPointerLock();p?.catch?.(()=>{})}catch{}}if(!G.S.said.start){G.S.said.start=1;setTimeout(()=>say(LINES.start),700)}};
/* ============ PLAYING TOGETHER ============ */
const point=()=>{cam.getWorldDirection(fwd);Object.assign(ray.origin,cam.position);Object.assign(ray.dir,fwd);const h=world.castRay(ray,60,true,undefined,0x00010001,mCol,heldBox?.b),d=h?h.timeOfImpact:25;if(coop.point(V.copy(fwd).multiplyScalar(d).add(cam.position)))tone(880,1180,.09,.12,'sine')};
const joinFrom=()=>{const a=rnd(0,TAU);Object.assign(me,START,{x:START.x+Math.cos(a)*1.1,z:START.z+Math.sin(a)*1.1})};
const coop=makeCoop({me,items,boxes,held,cart,broom,phone,inp,flush,relics,all,tick,log:s=>log(s),say:s=>say(s),card,get heldBox(){return heldBox},get prying(){return prying},
 spawnItem,killItem,fillBox,vanish,advance,beginOpen,dropped,recount,startFlush,unjam,credit,paidOut,buy,bought,levels,gateKick,springShow,letGo,announce,
 dirty:()=>{dirty=true},letFall:()=>{const b=heldBox;if(b){if(b.sealed)sealIn(b,false);if(b.hand)K.cover(b,false);if(b.ws)K.thick(b,false);heldBox=null;b.pour=0}},
 unfill(b){for(const it of[...items])if(it.box===b)killItem(it,true);for(const o of[...boxes])if(o.inside===b)K.destroy(o);b.todo=null},
 /** the blocks of a container that are already gone, or loose, are not drawn any more */
 skipTo(b,i){K.contFront(b,secX(i)+SEC/2);behind(b,i+1)},
 /** an empty hall, to be filled with what the host has */
 clear(){basket.clear();heldBox=null;target=null;prying=null;springs.length=0;for(const i of[...items])killItem(i,true);cart.home();K.reset();flush.t=flush.jam=0;growing=false},
 joined(){dirty=true;joinFrom();if(!playing)start();$('go').textContent='Back to work';$('reset').hidden=true},
 lost(why){log(why||'The connection was lost');$('coopmsg').textContent=(why||'The connection was lost')+'. Reload the page to go back to your own shift.';pause()},
 theEnd(){endT=9},hitAt:(e,v,p)=>{if(e.t)hit(e.t,v/9,p)},foot:w=>from(w.x,w.z,()=>hiss(500,120,.07,.16)),
 cap:()=>val('carry'),caught(i){if(heldBox||cart.on||broom.on||held.length>=val('carry'))return;take(i);tone(520,880,.07,.12,'triangle');me.dip-=.012},
 pointed(){tone(880,1180,.09,.14,'sine');tone(1180,1180,.12,.10,'sine',.1)},
 bonk(t,p){from(p.x,p.z,()=>{SND[t.snd](.8);SND.thud(.5)})},
 bonked(t,x,z,by){SND[t.snd](.9);SND.thud(.8);me.shake=Math.max(me.shake,.10);me.dv-=1.1;me.vx+=x*2.2;me.vz+=z*2.2;if(bonkT<=0){bonkT=6;log(`${N.names.get(by)} hit you with: ${t.name.toLowerCase()}`)}},
 shoved(x,z,by){me.vx+=x*8;me.vz+=z*8;me.vy=Math.max(me.vy,2.6);me.ground=false;me.shake=Math.max(me.shake,.08);SND.thud(.7);log(`${N.names.get(by)} shoved you`)}});let bonkT=0;
const nameEl=$('nick');try{nameEl.value=localStorage.getItem(KEY+'-name')||''}catch{}
async function together(hosting){const m=$('coopmsg'),code=(hosting?newCode():$('code').value).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);if(!code){m.textContent='Type the code your host gave you';$('code').focus();return}try{localStorage.setItem(KEY+'-name',nameEl.value)}catch{}
 m.textContent='Connecting…';if(!hosting)keep();try{await connect(code,nameEl.value,hosting)}catch(e){m.textContent=e.message;return}
 const link=`${location.origin}${location.pathname}?shift=${code}`;$('coop').classList.add('on');m.innerHTML='';const b=document.createElement('b');b.textContent=code;m.append('Shift code ',b,/^(localhost|127\.)/.test(location.hostname)?'. The others open the network address that the server window shows, and type this code.':`. Others can join at ${link}`);if(hosting){audio();setTimeout(()=>log(`Shift code: ${code} (Esc shows it again)`),900);if(!begun)restore();coop.begin();if(!playing)start()}else{coop.begin();m.append('');log('Walking to the warehouse…')}}
$('host').onclick=()=>together(true);$('join').onclick=()=>together(false);$('code').onkeydown=e=>{if(e.key==='Enter')together(false)};
way().then(w=>{if(!w){$('coop').classList.add('off');$('coopmsg').textContent='Up to five can work together in the downloaded game (see README).';return}const q=new URLSearchParams(location.search).get('shift');if(q){$('code').value=q.slice(0,8);$('coopmsg').textContent='Type your name, then press Join.'}});
// a hidden window gets no pictures, but the others still need this computer
{let bg=null;document.addEventListener('visibilitychange',()=>{if(document.hidden&&N.on&&!bg){bg=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'])));let p=performance.now();bg.onmessage=()=>{if(!N.on)return;const n=performance.now();let d=Math.min(.25,(n-p)/1000);p=n;opening(d);while(d>0){step(1/60);d-=1/60}}}else if(!document.hidden&&bg){bg.terminate();bg=null;prev=performance.now()}})}
const pause=()=>{if(!playing)return;playing=false;inp.use=inp.thr=false;for(const k in keys)keys[k]=false;$('menu').hidden=false;$('go').textContent='Back to work';keep();if(document.pointerLockElement)document.exitPointerLock()};
$('go').onclick=start;
let sure=0;$('reset').onclick=()=>{if(!sure){sure=1;$('reset').textContent='Sure? Click again';setTimeout(()=>{sure=0;$('reset').textContent='Start over'},3000);return}G.S=fresh();basket.clear();basket.size(0);broom.on=false;broom.build(0);for(const i of[...items])killItem(i);heldBox=null;cart.home();cart.build(0);K.reset();flush.jam=0;coop.restart();pitN=pitU=pitW=0;cards.length=springs.length=0;phone.reset();endT=shotT=0;me.soot=0;depth=DEPTHS[0];if(flush.t<=0)setHatch();Object.assign(me,START);save();hud();sure=0;$('reset').textContent='Start over';start()};
document.addEventListener('pointerlockchange',()=>{const l=!!document.pointerLockElement;if(locked&&!l)pause();locked=l;lockAt=performance.now()});
addEventListener('pagehide',()=>{if(begun)keep()});
for(const k of['mouse','vol','fov']){const e=$('s_'+k),show=()=>{e.nextElementSibling.textContent=k==='fov'?SET.fov+'\u00b0':Math.round(SET[k]*100)+'%'};e.value=SET[k];show();e.oninput=()=>{SET[k]=+e.value;show();if(k==='vol'&&master)master.gain.value=.7*SET.vol;if(k==='fov'){cam.fov=SET.fov;cam.updateProjectionMatrix()}saveSet()}}
$('more').onclick=()=>{G.S.said.done=1;start()};
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;inp.use=inp.thr=false});
addEventListener('keydown',e=>{if(!playing)return;if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code))e.preventDefault();if(e.code==='Escape'){pause();return}if(e.repeat)return;keys[e.code]=true;if(e.code==='KeyE')inp.use=true;if(e.code==='KeyF')doF();if(e.code==='KeyQ')doQ();if(e.code==='KeyG')point()});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyE')inp.use=false});
const doF=()=>{if(heldBox)dropBox();else if(cart.on)letGo();else if(target?.kind==='box'&&!target.cont)grabBox(target)};
const look=(dx,dy,k)=>{me.yaw-=dx*k;me.pitch=clamp(me.pitch-dy*k,-1.5,1.5)};
let lockAt=0;const cEl=$('c');
cEl.addEventListener('mousedown',e=>{if(!playing||touch)return;if(!locked){try{cEl.requestPointerLock()?.catch?.(()=>{})}catch{}}if(e.button===0)inp.thr=true});
addEventListener('mouseup',()=>{inp.thr=false});
addEventListener('mousemove',e=>{if(playing&&!touch&&performance.now()-lockAt>120&&(locked||e.target===cEl))look(clamp(e.movementX,-150,150),clamp(e.movementY,-150,150),(locked?.0022:.0045)*SET.mouse)});
const fing=new Map();
cEl.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||!playing)return;fing.set(e.pointerId,{x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,mv:e.clientX<innerWidth*.42})});
addEventListener('pointermove',e=>{const f=fing.get(e.pointerId);if(!f)return;if(f.mv){inp.mx=clamp((e.clientX-f.x)/50,-1,1);inp.my=clamp((e.clientY-f.y)/50,-1,1)}else look(e.clientX-f.lx,e.clientY-f.ly,.006);f.lx=e.clientX;f.ly=e.clientY});
const up=e=>{const f=fing.get(e.pointerId);if(f?.mv)inp.mx=inp.my=0;fing.delete(e.pointerId)};addEventListener('pointerup',up);addEventListener('pointercancel',up);
const bind=(id,on,off)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();on()});for(const k of['pointerup','pointercancel','pointerleave'])b.addEventListener(k,()=>off?.())};
bind('tE',()=>inp.use=true,()=>inp.use=false);bind('tT',()=>inp.thr=true,()=>inp.thr=false);bind('tF',doF);bind('tQ',doQ);bind('tJ',()=>keys.Space=true,()=>keys.Space=false);
if(touch)$('intro').textContent+=' Drag on the left to walk, drag on the right to look.';

for(let i=0;i<2;i++)world.step();lamps(0,true);W.nearL.forEach(l=>l.shadow.needsUpdate=true);
window.claude?.hot?.snapshot?.(()=>G.S);
if(!window.NODRAW)photograph();hud();im_last=0;cam.position.set(-7.4,2.5,.5);cam.updateMatrixWorld();K.redraw();if(!window.NODRAW)W.captureEnv();$('go').disabled=false;$('go').textContent=G.S.count?'Continue shift':'Start shift';document.body.classList.add('ready');
window.kvota={N,coop,buy,UPi:k=>UP.findIndex(u=>u.key===k),beginOpen,grabBox,THREE,G:{geo},W,ren,cam,scene,get dbg(){return{gateT,redT}},get ql(){return ql},set begun(v){begun=v},relics,AWARDS,JOBS,phone,unspring,timeCard,keep,restore,worth,flushInfo:()=>({pitW,shotN,shotK,dbl:phone.double}),get jack(){return jack},set jack(v){jack=v},point,get bulk(){return bulk},set bulk(v){bulk=v},get clog(){return clog},set clog(v){clog=v;sinceJam=9},unjam,get luck(){return luck},set luck(v){luck=v},hide,cards,get S(){return G.S},me,items,boxes,held,keys,inp,flush,K,LAMPS,U,openBox,cull,dropBox,bales,get prying(){return prying},set prying(v){prying=v},get target(){return target},spawnItem,types,doFlush,start,step,grab,get pitN(){return pitN},get pitU(){return pitU},get heldBox(){return heldBox},hud,free:null,basket,cart,broom,doQ,fillBox,stuff,advance,tally,vanish,take,get depth(){return depth},set depth(v){depth=v;setHatch()}};
requestAnimationFrame(frame);
