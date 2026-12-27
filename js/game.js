// Gameplay: junk, boxes, sound, player, sluice, input, frame loop.
import {THREE,$,U,T,G,KEY,QUOTA,TYPES,UP,node,missing,cost,shown as levelOf,DEPTHS,SET,saveSet,LAMPS,LAMP,fresh,save,val,rnd,pick,clamp,mix,ss,fmt,usd,HP,TAU,touch,ren,scene,cam,geo,meshGeo,lit,plain} from './core.js';
import * as W from './world.js';
import * as K from './stock.js';
import {makeBales,putBale,flushBale} from './bales.js';
import {makeBasket} from './basket.js';
import {makeBelt} from './belt.js';import {makeArm} from './arm.js';import {makeCart} from './cart.js';
import {makeBooks} from './books.js';
import {makeBroom} from './broom.js';import {cone} from './blower.js';import {makePole} from './pole.js';import {makePress,makeCubes,cubes,unitsOfItem as uOf,around4,roomOver,turnOf,leans,square,HX,RIM_Y,X1 as PX1} from './press.js';import {makeTeam} from './team.js';import {makeFirst} from './first.js';import {makeSlide} from './slide.js';import {makeShow} from './show.js';
import {throat} from './tree.js';import {makePhone} from './phone.js';import {makeCctv} from './cctv.js';import {makeMic} from './mic.js';import {within,SEAT,FACE,UP as RISE} from './office.js';import {makeTips} from './tips.js';
import {N,connect,newCode,way,stale,taken,nobody} from './net.js';
import {makeCoop} from './coop.js';import {makeFall,DIM,stand} from './fall.js';import {RISE as RISING} from './men.js';import {windUp,path} from './fling.js';
import {LINES,line,idOf,AT} from './lines.js';
import {horn,speak,hangUp,wake as audio,volume,hearing,from,play,hum,hush,strike,crash,creak,listen,state as soundState} from './sound.js';
import {WORTH,TIER,relicFrag} from './relics.js';import {goal,lot} from './lot.js';
import {makeWatch} from './watch.js';import {makeHunter} from './hunter.js';import {makeProps} from './props.js';import {NUMBERS} from './small.js';
import {FINDS,KEYS,AWARDS,tick as counted,check,drawAwards,photograph,reached,due,waiting,collect,meant,picture,wording,lookAward,awardEdge,markAward} from './awards.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {N8AOPass} from 'n8ao';
import {lvl} from './board.js'; // after world.js: the two need each other
const{R,world,ents,obst,M,PX,PR,RIM,RA,RR,XW,XE,GW,GH,BTN,SP,LY,cv,tex,text,STEN,cbox,muv,leds,fx,drawLed,drawShops,lookShop}=W,{boxes}=K;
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
let im_n=0,im_last=0;const im_g=new Int32Array(NI).fill(types[0].lo);const putItem=(t,m,far)=>{if(t.relic){putRelic(t,m,far);return}if(t.cube){cubeIm.put(t,m);return}if(t.near){putBale(t,m,cam.position,far);return}if(im_n>=NI)return;const i=im_n++,g=far?t.lo:t.hi;if(im_g[i]!==g){im.setGeometryIdAt(i,g);im_g[i]=g}if(i>=im_last)im.setVisibleAt(i,true);im.setMatrixAt(i,m)};
const cubeIm=makeCubes(scene),bales=makeBales(itemM,scene,types.length);
for(const t of types)t.units=1;
/* The special finds (relics.js): one more batch, coloured by its corners instead of by pictures. */
const scanM=itemM({map:T.finds_col,normalMap:T.finds_nor,roughnessMap:T.finds_arm,metalnessMap:T.finds_arm}),NQ=80,SC1=FINDS.filter(f=>f.scan),qm=new THREE.BatchedMesh(NQ,SC1.reduce((s,f)=>s+f.geo.attributes.position.count+f.lo.attributes.position.count,0),SC1.reduce((s,f)=>s+f.geo.index.count+f.lo.index.count,0),scanM);qm.castShadow=qm.receiveShadow=true;qm.frustumCulled=false;qm.sortObjects=false;scene.add(qm);
const NF=180,fm=new THREE.BatchedMesh(NF,FINDS.reduce((s,f)=>s+(f.scan?0:f.geo.attributes.position.count),0),FINDS.reduce((s,f)=>s+(f.scan?0:f.geo.index.count),0),lit(new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide}),{alb:[.3,.25,.2],frag:relicFrag('vn')}));fm.castShadow=fm.receiveShadow=true;fm.frustumCulled=false;fm.sortObjects=false;scene.add(fm);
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
const CAP=1500,room=()=>{if(items.size<CAP||!N.lead)return true;let far=null,bd=80;for(const it of items){if(it.counted||it.box||it.t.relic||it.t.cube)continue;const p=it.b.translation(),d=(p.x-me.x)**2+(p.z-me.z)**2;if(d>bd&&p.x<-.3&&K.unseen(p.x,p.z,.3)){bd=d;far=it}}if(far)killItem(far);return!!far};
/** o.box: it lies in this crate or container; o.sleep: it does not move until something disturbs it */
function spawnItem(t,p,v,q,w,o={}){if(!room())return;const far=o.own&&o.own!==N.id;q=q||new THREE.Quaternion().random();w=w||{x:rnd(-6,6),y:rnd(-6,6),z:rnd(-6,6)};const d=(o.hold?R.RigidBodyDesc.fixed():far?R.RigidBodyDesc.kinematicPositionBased():R.RigidBodyDesc.dynamic()).setTranslation(p.x,p.y,p.z).setRotation(q).setAngularDamping(ROUND.has(t.key)?2:t.snd==='soft'?2.2:.9).setLinearDamping(ROUND.has(t.key)?.25:.05).setCcdEnabled(!o.sleep&&!o.cheap);if(o.sleep)d.setSleeping(true);else d.setLinvel(v.x,v.y,v.z).setAngvel(w);
 const b=world.createRigidBody(d),c=world.createCollider(shape(t).setMass(clamp(t.half[0]*t.half[1]*t.half[2]*4.5*t.dens,.25,t.cube?60:6)).setRestitution(BOUNCE[t.snd]).setFriction(SLIDE[t.snd]),b),it={kind:'item',t,b,c,counted:false,py:p.y,vy:v?v.y:0,box:o.box||null,id:o.id||coop.newId(),own:o.own||0};if(t.cube){it.u=o.u||1;it.w=o.w||it.u}if(far)c.setSensor(true);ents.set(c.handle,it);items.add(it);coop.iid.set(it.id,it);if(N.on&&coop.arrived(it)){killItem(it,true);return}if(N.on&&!o.id&&!o.quiet){it.own=N.id;coop.spawned(it,t,p,v,w)}return it}
const killItem=(it,quiet)=>{if(!items.has(it))return;if(!quiet)N.send('x',it.id);coop.iid.delete(it.id);ents.delete(it.c.handle);world.removeRigidBody(it.b);items.delete(it);/* a colleague was quicker: nothing to point at any more */if(target===it)target=null};

/* ============ CRATES (built and stacked in stock.js) ============ */
/* What is inside was packed ahead of time with the real shapes (tools/cram.mjs), so every piece already lies where it would.
   While a crate is being prised open the pieces are put in place, asleep, a few per frame; when the lid goes they are ordinary loose junk. */
const OUT={front:[0,0,1],back:[0,0,-1],right:[1,0,0],left:[-1,0,0],top:[0,1,0]},all=[...types,...bales],isCr=id=>id>=300&&id<400,SEC=1.445,secX=i=>-2.89+SEC*(i+.5);
for(const t of[...relics,...cubes])all[t.id]=t;
/** Now and then something special lies among the junk: it takes the place of whatever is in its way. k: kind of crate, 4 is a quarter of a container */
const ROOM=[[.54,.372,.38],[.90,.712,.68],[1.38,1.129,1.08],[2.18,2.129,1.78],[1.445,2.24,2.17]];let luck=1;
const spread=(h,q)=>{const[x,y,z,w]=q;return[Math.abs(1-2*(y*y+z*z))*h[0]+Math.abs(2*(x*y-w*z))*h[1]+Math.abs(2*(x*z+w*y))*h[2],Math.abs(2*(x*y+w*z))*h[0]+Math.abs(1-2*(x*x+z*z))*h[1]+Math.abs(2*(y*z-w*x))*h[2],Math.abs(2*(x*z-w*y))*h[0]+Math.abs(2*(y*z+w*x))*h[1]+Math.abs(1-2*(x*x+y*y))*h[2]]};
const holds=ROOM.map(D=>relics.filter(t=>t.R*2<Math.max(D[0],D[2])*.97&&[...t.half].sort((a,b)=>a-b)[1]*2<Math.min(...D)*.95));
/** which one is in a crate of kind k (js/lot.js), going by what the finder knew: fks */
const choose=k=>{const[had,want]=fks.split('.');return lot(Math.random,k,holds[k],t=>had[t.id-400]==='1',(+want||0)/10,had.split('1').length/relics.length,luck,val('luck')/100)};
function hide(L,k){const D=ROOM[k],t=choose(k);if(!t)return L;
 const ax=[0,1,2].sort((a,b)=>t.half[b]-t.half[a]),cr=L.filter(e=>isCr(e[0])).map(e=>[e,spread(TYPES[e[0]-300].s.map(v=>v/2),e.slice(4))]);let best=null;
 for(let n=0;n<40;n++){const o=pick(L);if(o[2]<D[1]*.35&&n<30)continue;
  // longest side along the crate or across it, thinnest side up, and a little askew
  const a=Math.random()<.5?0:2,to=[a,2-a,1],X=[0,1,2].map(()=>new THREE.Vector3());ax.forEach((i,j)=>X[i].setComponent(to[j],1));if(X[0].dot(X[1].clone().cross(X[2]))<0)X[2].negate();
  Q.setFromRotationMatrix(MX.makeBasis(...X)).premultiply(Q2.setFromEuler(EU.set(rnd(-.12,.12),rnd(-.25,.25),rnd(-.12,.12))));const q=Q.toArray(),e=spread(t.half,q);if(e.some((v,i)=>v*2>D[i]))continue;
  const p=[clamp(o[1],e[0]-D[0]/2,D[0]/2-e[0]),clamp(o[2],e[1],D[1]-e[1]),clamp(o[3],e[2]-D[2]/2,D[2]/2-e[2])];if(cr.some(([c,h])=>[0,1,2].every(i=>Math.abs(p[i]-c[i+1])<e[i]+h[i])))continue;
  Q.invert();const out=L.filter(c=>{if(isCr(c[0]))return false;const h=all[c[0]].half,m=(h[0]+h[1]+h[2])/3*.95;V.set(c[1]-p[0],c[2]-p[1],c[3]-p[2]).applyQuaternion(Q);return Math.abs(V.x)<t.half[0]+m&&Math.abs(V.y)<t.half[1]+m&&Math.abs(V.z)<t.half[2]+m});if(!best||out.length<best.out.length)best={out:new Set(out),length:out.length,e:[t.id,...p,...q]}}
 return best?[...L.filter(c=>!best.out.has(c)),best.e]:L}
const layout=(kind,pk,x0,y0,dull)=>{const turn=Math.random()<.5;let k=0;return(dull?L=>L:hide)(geo.cram[kind][pk].map(e=>isCr(e[0])?[...e.slice(0,8),k++]:e),kind).map(([id,x,y,z,a,c,d,w,n])=>turn?[id,x0-x,y0+y,-z,d,w,-a,-c,n]:[id,x0+x,y0+y,z,a,c,d,w,n])};
/** decide what is inside. A container has four blocks behind each other. The same seed gives the same contents on every computer; fk: what the finder already had, and how many they are behind */
let fks='';const seeded=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},known=()=>{const o=new Set();for(const it of items)if(it.t.relic)o.add(it.t.key);let n=0;return relics.map(t=>G.S.found[t.key]||o.has(t.key)?(n++,1):0).join('')+'.'+Math.round((goal(G.S.count*val('luck')/100)*relics.length-n)*10)};
function fillBox(b,seed=Math.random()*2**31|0,fk=known()){if(b.todo)return;b.seed=seed;b.fk=fks=fk;const dice=Math.random;Math.random=seeded(seed);try{fillIt(b)}finally{Math.random=dice}}
/** a wrong order: the whole crate holds one and the same thing, packed in rows */
const ORDERS='duck gnome croissant bananas rat avocado cat boot football bun elephant horse megaphone cake pot onion teapot whale lifejacket'.split(' ');
let bulk=1/18;function sameAgain(b){const lim=[1,2,3].map(k=>b.todo.reduce(([a,z],e)=>[Math.min(a,e[k]),Math.max(z,e[k])],[9,-9])),L=ORDERS.map(k=>types.find(t=>t.key===k)).filter(Boolean),want=b.todo.length;
 for(let n=0;n<40;n++){const t=L[Math.random()*L.length|0],s=geo.items[t.id].size,turn=Math.random()<.5,h=turn?[s[2],s[1],s[0]]:s;let N,gap=1.03;for(;gap<4;gap*=1.06){N=h.map((v,k)=>Math.max(0,Math.floor((lim[k][1]-lim[k][0]+.05)/(2*v*gap))));if(N[0]*N[1]*N[2]<=want*1.45)break}
  if(gap>1.25||N[0]*N[1]*N[2]<want*.3)continue;const E=b.todo.filter(e=>e[0]>=400),o=[];for(let y=0;y<N[1];y++)for(let x=0;x<N[0];x++)for(let z=0;z<N[2];z++){const at=(k,i)=>{const w=lim[k][1]-lim[k][0]+.05;return lim[k][0]-.025+(k===1?h[k]*gap*(2*i+1):w*(i+.5)/N[k])},a=(turn?HP:0)+(Math.random()<.5?Math.PI:0);o.push([t.id,at(0,x),at(1,y),at(2,z),0,Math.sin(a/2),0,Math.cos(a/2)])}
  // something special may still be among them
  for(const e of E){const k=o.length-1-(Math.random()*N[0]*N[2]|0);if(o[k])o[k]=[e[0],...o[k].slice(1)]}b.todo=o.reverse();b.bulk=true;return}}
/** the four blocks in a container; only one of them may hide something special */
const blocks=b=>{const w=Math.random()*4|0;return[0,1,2,3].map(i=>layout(4,b.pk[i],secX(i),-1.132,i!==w))};
function fillIt(b){b.n=0;if(b.cont){b.sec=blocks(b);b.cur=0;b.todo=b.sec[0];K.contFront(b,secX(0)+SEC/2);behind(b,1)}else{K.hollow(b);b.todo=layout(b.ti,K.packOf(b.nid,b.ti),0,b.md.y0);if(b.ti<2&&Math.random()<bulk)sameAgain(b)}b.full=b.todo.length}
const at=(b,e)=>{const p=b.cont?b.g.position:b.b.translation(),q=b.cont?b.g.quaternion:b.b.rotation();Q2.set(q.x,q.y,q.z,q.w);Q.set(e[4],e[5],e[6],e[7]).premultiply(Q2);V.set(e[1],e[2],e[3]).applyQuaternion(Q2);V.x+=p.x;V.y+=p.y;V.z+=p.z};
/** put the next n pieces in place */
function stuff(b,n){while(n-->0&&b.todo.length){const e=b.todo.pop();at(b,e);if(isCr(e[0])){const c=K.born(e[0]-300,V.x,V.y,V.z,Q.clone(),b,`${b.nid}/${b.cur||0}t${b.todo.length}p${e[8]||0}`);c.own=b.own||0;if(b.fix){c.held=true;c.b.setBodyType(R.RigidBodyType.Fixed,false)}else if(coop.other(c))coop.puppet(c)}else{const it=spawnItem(all[e[0]],V,null,Q,null,{sleep:true,box:b,hold:b.fix,id:`${b.nid}/${b.cur||0}t${b.todo.length}`,own:b.own});if(!it)continue;it.held=b.fix}b.n++}}
/** the block behind the loose one: only drawn, and only as far as it can be seen */
function behind(b,i){for(const g of b.ghosts||[])K.unghost(g);b.ghosts=[];b.list=[];if(i>3)return;const L=b.sec[i].filter(e=>!isCr(e[0])).sort((p,q)=>q[1]-p[1]);for(const e of b.sec[i])if(isCr(e[0])){at(b,e);b.ghosts.push(K.ghost(e[0]-300,V.x,V.y,V.z,Q))}
 b.list=L.map(e=>all[e[0]]);b.P=new Float32Array(L.length*8);L.forEach((e,k)=>{b.P.set(e.slice(1),k*8);b.P[k*8+7]=1});b.ord=null;b.stale=true}
/** the loose block is nearly used up: the next one comes to life */
function advance(b){if(!b.moving){b.moving=true;if(coop.auth(b))N.send('ad',b.nid);b.cur++;K.contFront(b,secX(b.cur)+SEC/2);for(const g of b.ghosts)K.unghost(g);b.ghosts=[];b.todo=b.sec[b.cur].filter(e=>isCr(e[0]));stuff(b,99)}
 for(let k=0;k<40&&b.list.length;k++){const i=b.list.length-1;boxItem(b,i);const it=spawnItem(b.list.pop(),V,null,Q,null,{sleep:true,box:b,hold:true,id:`${b.nid}/${b.cur}i${i}`,own:b.own});if(it){it.held=true;b.n++}}
 if(!b.list.length){b.moving=false;b.full=b.n;behind(b,b.cur+1);wake(b);me.shake=Math.max(me.shake,.03);play('junkfall',.7);play('rumble',.5,{len:2.2});play('plank',.5,{r:.7,at:.2})}}
const thawBox=b=>{for(const it of items)if(it.held&&it.box===b){it.held=false;if(coop.other(it))coop.puppet(it);else it.b.setBodyType(R.RigidBodyType.Dynamic,false)}for(const o of boxes)if(o.held&&o.inside===b){o.held=false;if(coop.other(o))coop.puppet(o);else o.b.setBodyType(R.RigidBodyType.Dynamic,false)}};
const wake=b=>{thawBox(b);for(const it of items)if(it.box===b&&!coop.other(it)){rouse(it);it.b.enableCcd(true);it.b.wakeUp()}for(const o of boxes)if(o.inside===b&&!o.fix&&!coop.other(o)){rouse(o);o.b.wakeUp()}};
/** let something come to rest quickly. Never call sleep() on a body in a heap: Rapier then skips its contacts for a second or two but still lets it fall */
const soothe=e=>{if(e.b.isSleeping())return;e.d0??=[e.b.linearDamping(),e.b.angularDamping(),0];e.d0[2]=200;e.b.setLinearDamping(15);e.b.setAngularDamping(15)},rouse=e=>{if(!e.d0)return;e.b.setLinearDamping(e.d0[0]);e.b.setAngularDamping(e.d0[1]);e.d0=null};
/** how much is left in every open crate; what has left it no longer belongs to it */
function tally(){for(const b of boxes)if(b.todo){b.n=b.todo.length;b.loud=b.up=0}const isIn=(b,p)=>{if(!b.todo||!boxes.has(b))return false;const q=b.cont?b.g.position:b.b.translation(),r=b.cont?b.g.quaternion:b.b.rotation(),[w,h,d]=b.cont?[6.1,2.6,2.4]:b.T.s;V.set(p.x-q.x,p.y-q.y,p.z-q.z).applyQuaternion(Q2.set(-r.x,-r.y,-r.z,r.w));return Math.abs(V.x)<w/2+.02&&Math.abs(V.y)<h/2+.02&&Math.abs(V.z)<d/2+.02};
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
/** a crate thrown down from high up breaks: everybody sees the same pieces fly (seed and fk as when one is opened) */
function shatter(t,seed,fk){if(t.opened||!t.b||t.cont)return;t.auto=false;if(t===heldBox)heldBox=null;cart.leave(t);if(target===t)target=null;const own=coop.auth(t),v=own?{...t.b.linvel()}:t.tv||{x:0,y:0,z:0},p={...t.b.translation()};fillBox(t,seed,fk);if(own)N.send('br',t.nid,t.seed,t.fk,...[p.x,p.y,p.z].map(q=>Math.round(q*1000)));
 stuff(t,9999);wake(t);for(const it of items)if(it.box===t){it.box=null;if(it.c.collisionGroups()>>>0===W.HELDIN)it.c.setCollisionGroups(W.FREE);if(coop.other(it))continue;const q=it.b.translation(),dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1,u=rnd(.4,2.6);it.b.setLinvel({x:dx/l*u+v.x*.35,y:rnd(.6,3),z:dz/l*u+v.z*.35},true);it.b.setAngvel({x:rnd(-6,6),y:rnd(-6,6),z:rnd(-6,6)},true)}
 for(const o of boxes)if(o.inside===t){o.inside=null;if(!coop.other(o)&&o.b){const q=o.b.translation();o.b.setLinvel({x:(q.x-p.x)*2+v.x*.3,y:1.2,z:(q.z-p.z)*2+v.z*.3},true)}}
 if(own){tick('open');tick('open'+t.ti);tick('burst');if(burstSay<=0){burstSay=20;setTimeout(()=>aloud('burst'),700)}}
 K.smash(t,v);from(p.x,p.z,()=>{play('break',.95,{r:.95-t.ti*.1});play('crack',.7,{r:.8});play('plank',.7,{r:.9,at:.05});play('plank',.5,{r:1.1,at:.19});play('junkfall',.6,{at:.04})});burst(p.x,p.y,p.z,34+t.ti*12,'#b08d5a',2.6,1,5);burst(p.x,p.y,p.z,16,'#6a5d48',1.8,.8,2);me.shake=Math.max(me.shake,.10*clamp(7/Math.hypot(p.x-me.x,p.z-me.z),0,1))}
/** how fast it has to come down to break, and whether it may: what your crowbar can not open does not break either */
const BREAK=7,brittle=b=>!b.cont&&!b.opened&&b.tossed&&b.T.tool<=G.S.lv.tool;let burstSay=0;
/** hands up in time: it is yours. Too heavy, and you only take the speed out of it */
function caughtBox(b,s,d){const l=Math.hypot(d.x,d.z)||1;if(!strong(b))eyes.on('toomuch');tick('caught');b.tossed=0;play('thud',.55,{r:1.1});play('grab',.5);me.dip-=.05;me.shake=Math.max(me.shake,.05);if(strong(b)){grabBox(b);return}
 K.loosen(b);coop.claimBox(b);const v=b.b.linvel();b.b.setLinvel({x:v.x*.12,y:Math.max(-1.2,v.y*.12),z:v.z*.12},true);me.vx-=d.x/l*s*.55;me.vz-=d.z/l*s*.55;me.shake=.2;no('Too heavy to catch, but it is still in one piece')}

let jack=.045;const springs=[];
function springShow(b){const o=b.b.translation();from(o.x,o.z,()=>{play('spring',.8);play('break',.6);play('junkfall',.5,{at:.25})});burst(o.x,o.y+.2,o.z,26,'#d9a21b',3.2,1.1,5);burst(o.x,o.y+.2,o.z,26,'#c8412c',3.2,1.2,5);burst(o.x,o.y+.2,o.z,22,'#57b8ff',3.2,1.1,5);me.shake=Math.max(me.shake,.07)}
function unspring(b){tick('spring');N.send('sg',b.nid);springShow(b);V.set(...OUT[b.op]).applyQuaternion(Q2.copy(b.g.quaternion));for(const it of items)if(it.box===b){it.b.wakeUp();const u=rnd(3.4,7.2);it.b.setLinvel({x:V.x*u*.62+rnd(-1.5,1.5),y:V.y*u*.4+u*.75,z:V.z*u*.62+rnd(-1.5,1.5)},true);it.b.setAngvel({x:rnd(-9,9),y:rnd(-9,9),z:rnd(-9,9)},true)}b.b.setLinvel({x:-V.x*1.6,y:1.6,z:-V.z*1.6},true);
 if(gateSay<=0){gateSay=6;setTimeout(()=>say(line('spring')),1100)}}
function openBox(t){if(t.opened)return;t.auto=false;fillBox(t);stuff(t,9999);t.opened=true;t.popT=0;const cont=t.cont;if(coop.auth(t)){if(t.ti<2&&!t.ride&&Math.random()<jack&&(G.S.stat.open||0)>=5)springs.push([t,.34]);tick('open');tick('open'+t.ti);if(t.bulk&&!t.said){t.said=1;tick('bulk');setTimeout(()=>say(line('bulk')),900)}else if(t.ti>2){const g=t.ti>3?'container':'colossal';if(!G.S.said[g]||Math.random()<.2){G.S.said[g]=1;setTimeout(()=>say(line(g)),1700)}}}if(!cont)K.restamp(t);if(cont){K.openCont(t);play('hinge',.6,{r:.7});play('groan',.75,{r:.62,at:.12});play('slam',.55,{r:.75,at:.05});play('rumble',.35,{len:1.8,at:.2});play('slam',.6,{r:.6,at:1.5})}
 else{if(!t.op)K.prise(t);K.pop(t);wake(t);play('break',.75,{r:1.05-t.ti*.12});play('crack',.5,{r:1-t.ti*.1,at:.04});if(t.ti>1)play('boom',.35);play('plank',.6,{r:1.05-t.ti*.13,at:.34});play('plank',.32,{r:.95-t.ti*.1,at:.52});
  const o=t.g.position;burst(o.x,o.y+(t.op==='top'?t.T.s[1]/2:0),o.z,16+t.ti*8,'#b08d5a',1.2+t.ti*.25,.9,4)}}
/** nothing left in it: it burns away in sparks */
function vanish(b){if(coop.auth(b))N.send('va',b.nid);if(b===heldBox){heldBox=null;useDone=true;tick('pour')}cart.leave(b);if(target===b)target=null;K.vanish(b);const v=1+b.ti*.35;{const o=b.g.position;from(o.x,o.z,()=>{play('whoof',.4*v,{r:1.1-b.ti*.1});play('fire',.5*v,{len:1.5+b.ti*.35})})}if(!G.S.said.vanish){G.S.said.vanish=1;setTimeout(()=>say(line('vanish'),2),900)}}

/** it burns away without ever having been opened: written off (js/books.js) */
let quietGone=0;const books=makeBooks({items,boxes,held:()=>held,auth:e=>coop.auth(e),tell:(L,all)=>{for(let i=0;i<L.length;i+=400)N.send('wo',L.slice(i,i+400),all?1:0)},
 players:()=>[me,...[...coop.crew.values()].map(w=>({x:w.tx,z:w.tz}))],units:uOf,extra:()=>press?press.held():0,back:n=>giveBack(n),bags:()=>[...coop.crew.values()].reduce((n,w)=>n+(w.units||0),0),
 let(c){if(c===heldBox)heldBox=null;if(c.ride)cart.leave(c);if(c===target)target=null},
 burn(c){K.promote(c);if(!c.body){K.destroy(c);return}K.vanish(c);const n=performance.now();if(n-quietGone>140){quietGone=n;from(c.x,c.z,()=>{play('whoof',.45,{r:1.1-c.ti*.1});play('fire',.4,{len:1.4+c.ti*.3})})}},
 sweepOut(i){const p=i.b.translation();burst(p.x,p.y+.05,p.z,6,'#ffb04a',.8,.7,0);killItem(i)},
 over(){dirty=true;save();setTimeout(()=>announce(line('empty'),2),3000)}});

/* ============ SOUND ============ */
/** something happened: it is counted, and the announcer may have seen it (js/watch.js). far: on somebody else's computer */
const tick=(k,n=1,far)=>{counted(k,n);eyes.tick(k,n,far)};
let lastHit=0;const hit=(t,v,p)=>{const n=performance.now();if(n-lastHit<35)return;from(p.x,p.z,k=>{if(k*v<.02)return;lastHit=n;strike(t,clamp(v,.05,1))})};
/** The announcer rings in, speaks and hangs up. k: 0 small talk, which anything may cut short; 1 a remark, dropped while another one is on; 2 must be heard, so it waits its turn */
let sayT=0,sayEnd=0,sayK=0,quiet=0;const sayQ=[],say=(s,k=1,spot)=>{if(sayT>0&&k<=sayK){if(k===2&&sayQ.length<3)sayQ.push(s);return k===2}if(sayT>0)hangUp();sayK=k;quiet=0;$('say').firstChild.textContent=s;const id=idOf(s),ear=/^(tip|rage)/.test(id)&&Math.hypot(me.x-phone.g.position.x,me.z-phone.g.position.z)<3;sayT=speak(id,s,spot?'spot':ear,ear&&id[0]==='r');$('say').classList.toggle('long',s.length>150);sayEnd=performance.now()+sayT*1000;$('say').style.opacity=1;return true};
const log=s=>{const d=document.createElement('div');d.textContent=s;const l=$('log');l.append(d);while(l.children.length>5)l.firstChild.remove();setTimeout(()=>d.remove(),3000)};

/* ============ PLAYER ============ */
const START={x:-5.6,y:0,z:.9,vx:0,vy:0,vz:0,yaw:HP-.12,pitch:-.03,inPit:0,sta:1,spent:false,run:false};
const me={...START,ground:true,bob:0,shake:0,soot:0,eye:1.62,dip:0,dv:0};
const mBody=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(me.x,.9,me.z)),mCol=world.createCollider(R.ColliderDesc.capsule(.5,.32).setFriction(0).setCollisionGroups(0x0004ffff),mBody);
const keys={},inp={use:false,thr:false,mx:0,my:0};let playing=false,locked=false,useT=0,thrT=0,useDone=false,target=null;
const broom=makeBroom(scene),basket=makeBasket(scene,shape),held=basket.list,cart=makeCart(scene),
 belt=makeBelt(scene,{items,heap(){log('The belt takes one layer of loose junk');if(N.lead&&(!G.S.said.heap||Math.random()<.2)){G.S.said.heap=1;announce(line('heap'))}},claim:e=>coop.claim(e),auth:e=>coop.auth(e),lead:()=>N.lead,room:()=>val('depth')-pitN,busy:()=>flush.t>0||growing||!hatchCol,
  /** a crate or an abandoned cart on it stops it */
  blocked(){if(cart.w&&!cart.on&&!cart.by&&belt.hump(cart.x,cart.z,Math.min(cart.l,cart.w)/2-.2)>.05)return true;const Z=belt.zones(-.06);let hit=false;for(const[a,b,c,d]of Z)K.around(a,b,c,d,o=>{if(o.y0<belt.top(o.x)+.5&&!o.cont)hit=true});if(hit)return true;for(const b of boxes){if(b.cont||b.fix||b.ride||b===heldBox||!b.b||b.held)continue;const p=b.b.translation(),m=Math.min(b.T.s[0],b.T.s[2])/2-.08;if(p.y-b.T.s[1]/2<belt.top(p.x)+.35&&Z.some(([a,q,c,d])=>p.x>a&&p.x<q&&p.z>c-m&&p.z<d+m))return true}return false},
  tell:w=>N.send('be',w),rides(it){const p=it.b.translation(),q=it.b.rotation();N.send('bl',it.id,...[p.x,p.y,p.z,q.x,q.y,q.z,q.w].map(v=>Math.round(v*1000)))},
  switched(on,w){from(clamp(me.x,-20,PX-PR),0,()=>{play(on?'hydra':'air',.22,{r:on?1.3:.8,len:.6});play('iron',.16,{r:on?.9:.7})});if(w==='crate'){log('The belt has stopped: something large is standing on it');if(N.lead&&beltSay<=0){beltSay=90;announce(line('beltStop'))}}else if(w==='full'&&N.lead&&!G.S.said.beltFull){G.S.said.beltFull=1;announce(line('beltFull'),2)}}});
let beltSay=0;const pole=makePole(scene),show=makeShow(cam);const press=makePress(scene,{items,boxes,auth:e=>coop.auth(e),lead:()=>N.lead,rare:t=>rare(t),hand:()=>heldBox,clear:(e,k)=>belt.gap(e,k),
  swallow(it,p){if(it.t.relic){meet(it.t);if(it.t.tier===3)tick('sunk')}tick('pieces');{const m=press.at(p.z);show.pop(HX,RIM_Y+.3,m.z,uOf(it),false,'press'+m.row)}burst(p.x,RIM_Y,p.z,2,'#5a5245',.7,.5,3);from(HX,p.z,()=>{if(performance.now()-chewT>90){chewT=performance.now();strike(it.t,.5);play('crack',.12,{r:rnd(.8,1.3)})}});if(it.box)it.box.n--;killItem(it)},
  born(t,p,u,w){const it=spawnItem(t,p,{x:0,y:0,z:0},new THREE.Quaternion().setFromAxisAngle(UPV,HP*(Math.random()*4|0)),{x:0,y:0,z:0},{u,w});if(it&&belt.ride(it))belt.said(it);tick('cubes')},tell:(u,l,k)=>N.send('ps',u,l,k),
  eatBox(b){N.send('eb',b.nid);eatBox(b)},spit(b,k){coop.claim(b);const z=b.b.translation().z;b.b.setLinvel(k?{x:4.6,y:7.2,z:rnd(-.3,.3)}:{x:rnd(-.5,.5),y:6.6,z:(z<0?-1:1)*3.4},true);from(HX,z,()=>{play('spring',.5);play('iron',.4,{r:.6})});if(gateSay<=0){gateSay=7;no('Too big for the throat of the press');aloud('spit')}},
  sound(k,x,z){from(x,z,()=>{if(k==='stroke'){play('hydra',.5,{r:.7});play('crack',.45,{r:.6,at:.35});play('slam',.55,{r:.6,at:.62});play('junkfall',.4,{r:.7,at:.4});play('air',.35,{at:1.5});if(Math.hypot(me.x-HX,me.z-z)<9)me.shake=Math.max(me.shake,.03)}else if(k==='crunch'){play('break',.6,{r:.75});play('plank',.6,{r:.7,at:.12});play('crack',.5,{r:.8,at:.3});play('junkfall',.5,{r:.8,at:.35})}else if(k==='hoist')play('hydra',.35,{r:1.4});else if(k==='open'){play('iron',.45,{r:.9});play('air',.3,{at:.05})}else if(k==='grab'){play('iron',.5,{r:.7});play('creak',.4,{r:.7,at:.2});play('crate',.4,{at:.1})}})},
  dust:(x,y,z)=>puff(x,y,z,rnd(-.8,.8),rnd(.6,2),rnd(-.8,.8),rnd(.4,.9),pick(['#b08d5a','#8a7048','#5a5245']),3),
  lift(b){if(b===target)target=null;cart.forget(b)},fell(b){if(N.lead)coop.claimBox(b)},look:pickCrates,unitsAt:id=>{const c=K.ids.get(id);return c?K.unitsOf(c):0},pick:pickCrates,target:craneTarget,tellGo:(...a)=>N.send('kg',...a),tellGrab:(i,L)=>N.send('kt',i,L),tellRelease:i=>N.send('kr',i)});let chewT=0;broom.belt=belt;const arm=makeArm(scene);cart.hump=belt.hump;K.hook.deck=belt.deck;K.hook.gone=c=>{if(c===heldBox)heldBox=null;cart.forget(c);if(c===target)target=null;/* whatever was still in it is loose now */if(c.todo){for(const it of items)if(it.box===c){it.box=null;if(it.c.collisionGroups()>>>0===W.HELDIN)it.c.setCollisionGroups(W.FREE)}for(const o of boxes)if(o.inside===c){o.inside=null;if(o.b&&o.b.collider(0).collisionGroups()>>>0===W.HELDIN)groups(o.b,W.FREE)}}};belt.set(G.S.lv);arm.set(G.S.lv.arm||0);press.set(G.S.lv);basket.size(G.S.lv.carry);cart.build(G.S.lv.cart);broom.build(G.S.lv.broom);
/* ---- the monitoring desk: cameras, the chair at the desk, the microphone ---- */
const office={},eyeAt={x:0,y:0,z:0},people=[],cctv=makeCctv({me,get press(){return press},get belt(){return belt},hide:()=>[basket.g,crow,pole.g]});let micOn=false,talk=false,jump=false,flash=0,told=0,toldT=0;
const seenAt=()=>cctv.view>=0?cctv.view:me.sit&&cctv.sel>=0?cctv.show[cctv.sel]:-1;
const mic=makeMic({say:(s,i=-1)=>say(s,3,i>=0),cam:i=>{const c=cctv.list[i];return c?.live?{x:c.p.position.x,z:c.p.position.z,here:()=>seenAt()===i}:null},place:i=>cctv.list[i].name.toLowerCase(),no:s=>no(s),tell:s=>log(s),used:()=>eyes.on('mic')}),micHint=k=>mic.on&&!mic.mine?'Somebody is speaking':mic.mine?'You are on the loudspeakers':k('E')+'Hold it and speak to everybody';
const tune=d=>{if(cctv.sel<0)return;cctv.flip(cctv.sel,d);play('button',.22,{r:1.3});play('squelch',.10,{len:.12});mic.move(cctv.show[cctv.sel])};
/** through the camera itself: a click on a screen goes in, left and right click go to the one before and the next, the mouse turns it slowly, Q speaks there */
const peer=i=>{if(i===cctv.view)return;cctv.watch(i);jump=true;me.lean=told=0;inp.thr=false;document.body.classList.toggle('oncam',i>=0);cam.fov=i<0?SET.fov:62;cam.updateProjectionMatrix();play(i<0?'button':'squelch',i<0?.2:.14,{r:1.2,len:.14});if(i<0)return;flash=1;$('cam').firstChild.textContent=`CAM ${String(i+1).padStart(2,'0')}  ${cctv.list[i].name}`;mic.move(i)};
const click=b=>{if(!me.sit)return false;if(cctv.view>=0){if(b!==1)peer(cctv.step(cctv.view,b===2?1:-1));return true}if(b||cctv.sel<0)return false;peer(cctv.show[cctv.sel]);return true};
const quietQ=()=>{if(talk){talk=false;mic.release()}};
N.handlers.cv=(f,i,y,p)=>{if([i,y,p].every(Number.isFinite))cctv.turn(i,y/1000,p/1000)};
/** what the camera shows while somebody looks through it */
const onAir=dt=>{if(cctv.view>=0&&!me.sit)peer(-1);cctv.loud=mic.on?mic.at:-1;horn.place();const v=cctv.view;if(flash>0){flash-=dt*4.5;const c=$('snow'),x=c.getContext('2d'),d=x.createImageData(c.width,c.height),a=new Uint32Array(d.data.buffer);for(let i=0;i<a.length;i++)a[i]=0xff000000|(Math.random()*190|0)*0x10101;x.putImageData(d,0,0);c.style.opacity=clamp(flash,0,1)}
 const c=cctv.list[v],m=c?.hold>0&&c.man,r=c?.p.rotation,go=m?Math.min(1,(Math.abs(m.y-r.y)+Math.abs(m.p-r.x))*9):0;hum('servo',go*.035,2.2+go*.3,{of:'pump',soft:.06});
 if(m&&N.on&&(toldT-=dt)<=0){const k=m.y*7+m.p;if(k!==told||toldT<-2){told=k;toldT=.12;N.send('cv',v,Math.round(m.y*1000),Math.round(m.p*1000))}}};
const sit=()=>{if(me.sit)return;if(lifted()||cart.on){no('Put that down first');return}if([...coop.crew.values()].some(w=>w.fl&1024)){no('Somebody is already sitting there');return}broom.on=false;me.sit=.001;G.S.said.desk=1;me.lean=0;me.vx=me.vy=me.vz=0;me.run=false;me.ground=true;play('grab',.35,{r:.7});play('creak',.16,{r:1.3});eyes.on('sit')};
const rise=()=>{if(!me.sit)return;peer(-1);quietQ();me.sit=me.lean=0;me.x=RISE[0];me.z=RISE[1];play('creak',.12,{r:1.2});play('step',.3)};
const seated=dt=>{const k=1-Math.exp(-dt*9),a=me.sit;me.sit+=dt;me.x+=(SEAT[0]-me.x)*k;me.z+=(SEAT[1]-me.z)*k;me.y=0;if(a<.5){const d=((FACE-me.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;if(Math.abs(d)>.9)me.yaw+=d*k*.8}if(me.lean&&cctv.sel<0)me.lean=0;if(a>.3&&(keys.Space||keys.KeyW||keys.KeyS||keys.ArrowUp||keys.ArrowDown||Math.abs(inp.my)>.6)){keys.Space=false;rise()}};
const phone=makePhone(scene,{say:s=>announce(s,2),ring:()=>from(phone.g.position.x,phone.g.position.z,()=>{play('ring',.8)}),due:()=>tips.due(),over:(k,ok)=>tips.over(k,ok)});
/** the advice of the office, in short, for whoever has answered */
let memo='',memoT=0;const hear=(k,n,m)=>{memo=String(m).replace(/[<>&]/g,'');memoT=m?50:0;play('bell',.22,{i:1});say(LINES[k][n],2)},
/** somebody has picked up: only this one hears it */
advise=id=>{const k=phone.answer();if(!k)return false;const w=tips.words(k);tick('calls');N.send('ph',phone.state());const who=N.names.get(id);if(N.on&&who){N.send('pw',id);if(id!==N.id)log(`${who} is on the telephone`)}if(id===N.id)hear(...w);else N.tell(id,'tp',...w);return true};
/** bare concrete, or the grating around the sluice */
const footstep=(x,z,v)=>{const d=Math.hypot(x-PX,z);if(d>PR+.55&&d<PR+1.55)play('grate',.26*v,{r:rnd(.9,1.2),lp:5000});play('step',.32*v,{r:.92});play('grit',.10*v)};
hearing(me);
const inShaft=(x,z,m=0)=>Math.hypot(x-PX,z)<PR-m;
const flush={t:0,jam:0,};let clog=1/8,sinceJam=0;let depth=DEPTHS[G.S.lv.depth],leafA=0,hatchCol=null;
const setHatch=()=>{W.hatchBody.setTranslation({x:PX,y:-depth-.3,z:0},true);W.iris.position.y=-depth-.09;if(!hatchCol)hatchCol=world.createCollider(R.ColliderDesc.cylinder(.3,PR).setFriction(.9),W.hatchBody)};setHatch();
/** where he holds the basket, for whoever sees him from outside; what is in it falls out over the next moments, a few pieces at a time */
const myBasket=()=>({p:new THREE.Vector3(me.x-Math.sin(me.yaw)*.42,me.y+.88,me.z-Math.cos(me.yaw)*.42),v:{x:-Math.sin(me.yaw)*1.3,z:-Math.cos(me.yaw)*1.3},q:new THREE.Quaternion().setFromAxisAngle(UPV,me.yaw),h:basket.dim.map(v=>v*.433)}),
spill=d=>{const v=d.rag.basV,from=d.rag.at('che',SV),N0=d.n;for(let k=Math.ceil(N0/20);k>0&&held.length&&room();k--){basket.spot(rnd(-1,1),rnd(.05,.25),rnd(-1,1),V);/* never into a wall or a crate */V2.subVectors(V,from);const l=V2.length();V2.divideScalar(l||1);Object.assign(ray.origin,from);Object.assign(ray.dir,V2);const h=world.castRay(ray,l+.12,true,undefined,0x00010001,mCol,undefined,c=>ents.get(c.handle)?.kind!=='item');if(h)V.copy(from).addScaledVector(V2,Math.max(0,h.timeOfImpact-.12));
  const t=basket.top(),up=V2.set(0,1.1,0).applyQuaternion(basket.lay.q);spawnItem(t.t,V,{x:v.x*.8+up.x+rnd(-.7,.7),y:Math.max(-1,v.y*.5)+up.y+rnd(0,.6),z:v.z*.8+up.z+rnd(-.7,.7)},t.cq,undefined,{cheap:N0>30})}if(!held.length){play('grit',.3);dirty=true}};
/** Hit by something heavy: the body goes down as a body does (js/fall.js), and what one sees goes down with it. x, z: which way; true if he falls */
const TOUGH=4,LAY=new THREE.Quaternion(),knock=(x,z,p=1)=>{if(me.sit||me.down||me.tough>0||cctv.view>=0)return false;if(remote)doX();if(me.hang)offClaw();if(heldBox)dropBox();else if(props.held)props.drop();letGo();broom.on=false;team.up=0;me.climb=null;me.run=false;const l=Math.hypot(x,z)||1,D=stand(me.yaw),spin=rnd(-1,1);x/=l;z/=l;
 me.down={rag:makeFall(DIM,new THREE.Vector3(me.x,me.y+DIM.hip,me.z),D,{x:clamp(me.vx,-5,5),y:clamp(me.vy,-6,3),z:clamp(me.vz,-5,5)},{x,z,p,spin},held.length?myBasket():null),up:0,t:0,n:held.length,c:new THREE.Vector3(),q:new THREE.Quaternion().copy(cam.quaternion),w:0};me.shake=.12;play('punch',.8);play('thud',.8);N.send('ko',Math.round(x*1000),Math.round(z*1000),Math.round(p*1000));tick('floored');if(held.length){basket.lay=me.down.rag.bas;eyes.on(G.S.lv.tape?'taped':'spilled',held.length)}return true};
function tumble(dt){const d=me.down,g=d.rag;d.t+=dt;if(d.up){d.up=Math.min(1,d.up+dt/RISING);if(d.up>=.7)basket.lay=null;if(d.up>=1){me.down=null;me.tough=TOUGH}return false}
 g.step(dt);if(basket.lay&&!g.lost){basket.lay=g.bas;if(!G.S.lv.tape&&held.length&&d.t>.1)spill(d)}if(!g.lost){const p=g.at('pel',V),h=g.at('hea',V2);LAY.setFromUnitVectors(UPV,SV.subVectors(h,p).normalize());me.x=clamp(p.x,XW+.35,30);me.z=p.z;me.vx=me.vz=0;me.y=mix(Math.min(p.y-.12,g.sole),p.y-.12,ss(.15,.7,d.t));me.ground=true;mBody.setNextKinematicTranslation({x:p.x+SV.x*.3,y:p.y+.12+SV.y*.3,z:p.z+SV.z*.3});mBody.setNextKinematicRotation(LAY);g.rot('hea',d.h??=new THREE.Quaternion());d.c.set(0,.13,.07).applyQuaternion(d.h).add(h)}
 if(g.hit>.6){play('thud',Math.min(.9,g.hit*.25));if(g.hit>1.6){play('grit',.3);me.shake=Math.max(me.shake,.07)}}
 if(g.done||me.y<-4){g.gone();d.up=.001;me.vy=0;me.bob=0;mBody.setNextKinematicRotation({x:0,y:0,z:0,w:1});if(!g.lost&&me.y>-1)play('breath',.35,{wet:.04})}return true}
/** the eyes of whoever is on the floor */
const FLIP=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI),faint=dt=>{const d=me.down;if(!d?.h)return;if(!d.up){d.w=Math.min(1,d.w+dt/.12);d.q.slerp(Q.copy(d.h).multiply(FLIP),1-Math.exp(-dt*16))}else d.w=1-ss(0,1,d.up);cam.position.lerp(d.c,d.w);cam.quaternion.slerp(d.q,d.w)};
function movePlayer(dt){me.tough=Math.max(0,(me.tough||0)-dt);
 if(mic.stream&&!within(me.x,me.z,1))mic.away();
 if(me.down&&tumble(dt))return;
 if(me.sit){seated(dt);mBody.setNextKinematicTranslation({x:me.x,y:me.y+.85,z:me.z});return}
 if(me.hang&&hanging(dt)){mBody.setNextKinematicTranslation({x:me.x,y:me.y+.85,z:me.z});return}
 if(team.climbing(dt)){mBody.setNextKinematicTranslation({x:me.x,y:me.y+.85,z:me.z});return}
 let ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+inp.mx,iz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+inp.my;if(me.down)ix=iz=0;let l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}if(remote&&remote.by!==N.id&&!N.lead&&(asked+=dt)>3){remote=null;no('Somebody else has the remote control')}if(remote){const s=Math.sin(me.yaw),c=Math.cos(me.yaw);drive(ix*c+iz*s,-ix*s+iz*c,(keys.Space?1:0)-(keys.ShiftLeft||keys.ShiftRight||keys.KeyC?1:0));ix=iz=l=0}
 const want=(keys.ShiftLeft||keys.ShiftRight)&&l>.3&&!me.spent,load=heldBox?1-.45*Math.min(1,weigh(heldBox)/power(heldBox)):props.held?1-.45*Math.min(1,props.held.kg/val('strength')):cart.on?clamp(1-cart.weight()/(val('strength')*14),.45,.92):1;me.run=want&&me.sta>0;
 if(me.run){me.sta=Math.max(0,me.sta-dt/val('legs'));if(!me.sta){me.spent=true;play('breath',.4,{wet:.04});if(Math.random()<.2)say(line('tired'))}}else{me.sta=Math.min(1,me.sta+dt*(l>.1?.13:.24)*val('wind')/100);if(me.sta>.3)me.spent=false}
 const sp=(me.run?7.3:4.4)*(cart.on?Math.min(1.15,load*val('wheels')/100):load)*val('shoes')/100,s=Math.sin(me.yaw),c=Math.cos(me.yaw),k=1-Math.exp(-dt*(me.sl?.8:me.ground?12:2.5));
 const still=team.hand?0:1;me.vx+=((ix*c+iz*s)*sp*still-me.vx)*k;me.vz+=((-ix*s+iz*c)*sp*still-me.vz)*k;if(!me.ground&&l>.3&&me.y>-.1&&team.ledge((ix*c+iz*s)/Math.min(l,1),(-ix*s+iz*c)/Math.min(l,1)))return;
const hits=(o,x,z,m)=>x>o[0]-m&&x<o[1]+m&&z>o[4]-m&&z<o[5]+m&&o[3]>me.y+.28&&o[2]<me.y+1.75;
 const free=(x,z)=>{for(const o of obst)if(hits(o,x,z,.3)&&!hits(o,me.x,me.z,.295))return false;let bad=false;K.around(x-.3,x+.3,z-.3,z+.3,c=>{if(!c.cont&&c.y1>me.y+.28&&c.y0<me.y+1.75&&!(me.x>c.x0-.295&&me.x<c.x1+.295&&me.z>c.z0-.295&&me.z<c.z1+.295))bad=true});if(bad)return false;for(const b of boxes){if(b.cont||b.fix||b===heldBox||b.ride)continue;const p=b.b.translation(),[w,h,d]=b.T.s,r=.24+Math.min(w,d)/2,e=Math.max(w,d)/2-Math.min(w,d)/2;if(p.y+h/2>me.y+.28&&p.y-h/2<me.y+1.7&&Math.hypot(Math.max(0,Math.abs(p.x-x)-e),Math.max(0,Math.abs(p.z-z)-e))<r&&Math.hypot(x-p.x,z-p.z)<Math.hypot(me.x-p.x,me.z-p.z))return false}
 if(cart.on){if(!cart.free(x-Math.sin(cart.yaw)*cart.reach(),z-Math.cos(cart.yaw)*cart.reach(),cart.yaw,cartHit)&&cart.free(cart.x,cart.z,cart.yaw,cartHit))return false}else if(cart.w&&me.y<.2&&cart.inside(x,z,.27)&&!cart.inside(me.x,me.z,.265))return false;const dr=Math.hypot(x-PX,z);if(Math.abs(dr-RR)<.33&&me.y<.85&&Math.abs(Math.atan2(z,x-PX))<RA+.08)return false;{const e=props.blocks(x,z);if(e){lean=e;return false}}return !(me.y<-.05&&!inShaft(x,z,.28))};
 const cartHit=(x,z)=>{if(x>-.45||x<XW+.3||Math.abs(z)>21.7)return true;for(const o of obst)if(x>o[0]-.03&&x<o[1]+.03&&z>o[4]-.03&&z<o[5]+.03&&o[3]>.06&&o[2]<1.2)return true;let h=false;K.around(x-.03,x+.03,z-.03,z+.03,c=>{if(!c.cont&&c.y0<1.2)h=true});return h};
 let lean=null;const nx=me.x+me.vx*dt;if(free(nx,me.z))me.x=nx;else me.vx=0;const nz=me.z+me.vz*dt;if(free(me.x,nz))me.z=nz;else me.vz=0;if(lean&&l>.2&&me.y>-.5)props.push(lean,ix*c+iz*s,-ix*s+iz*c,dt);
 const dr0=Math.hypot(me.x-PX,me.z);let fl=dr0<PR-.1?-depth:dr0<PR+.44&&me.y>-.4?RIM:0;if(flush.t>0&&flush.drop&&fl<0)fl=-40;for(const o of obst)if(me.x>o[0]-.2&&me.x<o[1]+.2&&me.z>o[4]-.2&&me.z<o[5]+.2&&o[3]<=me.y+.3)fl=Math.max(fl,o[3]);K.around(me.x-.2,me.x+.2,me.z-.2,me.z+.2,c=>{if(!c.cont&&c.y1<=me.y+.3)fl=Math.max(fl,c.y1)});if(cart.w&&!cart.on&&me.y>.05&&cart.inside(me.x,me.z))fl=Math.max(fl,.24);const onB=belt.on(me.x,me.z,.12)&&belt.top(me.x)<=me.y+.3;if(onB)fl=Math.max(fl,belt.top(me.x));const sl=slide.at(me.x,me.z),onS=sl!=null&&sl<=me.y+.35;if(onS)fl=Math.max(fl,sl);fl=Math.max(fl,props.floor(me.x,me.z));me.sl=onS&&me.y<=fl+.12;if(me.sl){const k=1-Math.exp(-dt*4);me.vx+=(slide.ux*6.2-me.vx)*k;me.vz+=(slide.uz*6.2-me.vz)*k;if(!me.was){me.was=1;play('air',.25,{r:1.3});tick('slid')}}else me.was=0;
 const y0=me.y;me.vy-=15*dt;me.y+=me.vy*dt;me.ground=false;if(me.y<=fl){me.y=fl;if(me.vy<-3)me.dv+=me.vy*.16;if(me.vy<-6){me.shake=.12;play('thud',.6);play('step',.6)}else if(me.vy<-2.5){play('step',.45,{r:.85});play('grit',.2)}me.vy=0;me.ground=true}
 if(me.ground&&me.y-y0>.02)me.eye-=me.y-y0; // step up smoothly
 if(onB&&me.ground&&belt.pace&&!G.S.lv.soles){const w=belt.flow(me.x,me.z);if(w){const x=me.x+w.ux*belt.pace*dt,z=me.z+w.uz*belt.pace*dt;if(free(x,z)){me.x=x;me.z=z}}}
 if(me.ground&&keys.Space&&!me.down&&!remote&&!team.hand&&!(N.on&&team.helped())){me.vy=5.4;me.ground=false;eyes.on('jump')}if(me.climb)return;
 // whoever jumps into the press is not junk
 if(press.lv&&me.y<.6&&me.ground&&press.inside(me.x,me.z,.02)){{const m=press.at(me.z);me.out=m.row?2:me.z<0?-1:1}me.vy=7.6;me.y+=.05;me.ground=false;me.shake=.12;play('spring',.6);play('iron',.4,{r:.6});tick('chewed');if(gateSay<=0){gateSay=8;say(line('chewed'))}}
 if(me.out){if(me.y>.95){me.vz=me.out===2?0:me.out*2.1;me.vx=me.out===2?4.9:0}if(me.ground&&!press.inside(me.x,me.z))me.out=0}
 if(inShaft(me.x,me.z)&&me.y<-.3&&flush.t<=0){if(!me.inPit&&!eyes.fell())say(line('human'));me.inPit+=dt;if(me.inPit>2.4)doFlush(true)}
 if(me.y<-9){tick('flushed');me.inPit=0;me.x=-1.75;me.sit=0;me.y=SP[1]-1.2;me.z=SP[2];me.vx=-9.5;me.vz=rnd(-.5,2.5);me.vy=2.5;me.yaw=HP;me.soot=1;me.shake=.3;burst(-1.5,SP[1],SP[2],60,'#2a2620',4,1);play('thud',.9);play('air',.6);play('splat',.5,{r:.7});play('junkfall',.35,{at:.1});if(!eyes.flushed())setTimeout(()=>say(line('pipe')),900)}
 const mv=Math.hypot(me.vx,me.vz);if(me.run)tick('run',mv*dt);if(me.ground&&mv>.6){const b=me.bob;me.bob+=dt*mv*1.75;if(Math.floor(b/Math.PI)!==Math.floor(me.bob/Math.PI))footstep(me.x,me.z,me.run?1.3:1)}
 if(cart.on){if(!cart.push(dt,me,cartHit))letGo();}
 mBody.setNextKinematicTranslation({x:me.x,y:me.y+.85,z:me.z})}
const ray=new R.Ray({x:0,y:0,z:0},{x:0,y:0,z:1});
const notChair=c=>ents.get(c.handle)?.kind!=='seat';
function aim(){
 cam.getWorldDirection(fwd);Object.assign(ray.origin,{x:cam.position.x,y:cam.position.y,z:cam.position.z});Object.assign(ray.dir,{x:fwd.x,y:fwd.y,z:fwd.z});
 const hh=world.castRay(ray,2.9*val('reach')/100,true,undefined,0x00010001,mCol,heldBox?.b||props.held?.b,me.sit?notChair:undefined);cctv.look(cam.position,fwd,within(me.x,me.z)?3:0);target=hh&&ents.get(hh.collider.handle)||null;hitP.copy(fwd).multiplyScalar(hh?hh.timeOfImpact:2.2).add(cam.position);if(heldBox&&target?.box===heldBox)target=null;target?.kind==='shop'?lookShop(cam.position,fwd):lookShop();target?.kind==='award'?lookAward(cam.position,fwd):lookAward();markAward(target?.kind==='award'?target.i:-1);
 if(!target||(target.kind==='item'&&target.counted)){target=null;const d=hh?hh.timeOfImpact:2;V.copy(fwd).multiplyScalar(d).add(cam.position);let bd=.55;for(const it of items){if(it.counted||it.box&&(!it.box.opened||it.box===heldBox))continue;const p=it.b.translation(),e=Math.hypot(p.x-V.x,p.y-V.y,p.z-V.z);if(e<bd){bd=e;target=it}}}}
const weigh=b=>b.opened?b.T.kg*(.25+.75*Math.min(1,b.n/(b.full||1))):b.T.kg,/** crates can be too heavy for one: whoever stands next to it lends a hand */
power=b=>val('strength')*(1+coop.hands(b)),strong=b=>weigh(b)<=power(b),mate=b=>coop.other(b)&&[...coop.crew.values()].find(w=>w.hold===b.nid);
const onCart=t=>t&&(t.kind==='cart'||t.ride);
/** the bubble next to the upgrade somebody looks at */
const bub=$('bub');let bubT='',bubW=0,bubH=0;
const bubble=()=>{const shop=target?.kind==='shop',i=shop||target?.kind==='award'?target.i:-1,u=(shop?UP:AWARDS)[i];if(!u){/* it does not blink while the eye goes from one box to the next */if(bubT){if(performance.now()<bubOff)hangBub();else{bubT=bubAt.k='';bub.className=''}}return}
 if(!shop)return speech(prize(u),s=>awardEdge(i,s,V));
 const L=G.S.lv,l=L[u.key],c=cost(u),m=missing(u,L),can=!m.length&&c!=null&&G.S.cash>=c,h=`<small>LEVEL ${levelOf(u,l)} OF ${u.v.length-1+u.own}</small><h3>${u.name}</h3><p class="v">${c==null?`<b>${lvl(u,l)}</b>`:`${lvl(u,l)} <i>\u2192</i> <b>${lvl(u,l+1)}</b>`}</p><p>${u.unit}</p>`
  +(m.length?`<ul>${u.req.map(([q,n])=>{const ok=levelOf(node(q),L[q])>=n;return`<li class="${ok?'ok':'no'}">${ok?'\u2713':'\u2717'} ${ok?'':'Needs '}${node(q).name.toLowerCase()} level ${n}</li>`}).join('')}</ul>`:'')
  +(c==null?'<p class="ok">As good as it gets</p>':`<p class="c${can?' ok':''}"><b>${usd(c)}</b>${m.length?'':can?`<span>${touch?'Use to buy':'<kbd>E</kbd> Buy'}</span>`:`<span>${usd(Math.ceil(c-G.S.cash))} short</span>`}</p>`);
  speech(h,s=>W.shopEdge(i,s,V))};
/** an achievement: what for, how far, how much */
const prize=a=>{const n=reached(a),N=a.goals.length,m=due(a),end=n===N||m>0,q=end?n-1:n,now=Math.min(a.goals[q],a.now()),f=v=>v<100&&v%1?v.toFixed(1):fmt(v);return`<small>${N>1?`STEP ${q+1} OF ${N}`:'ONCE IN A LIFETIME'}</small><h3>${a.title}</h3><p>${wording(a,q)}</p><p class="v">${end?'<b>Done</b>':`<b>${f(now)}</b> <i>of</i> <b>${f(a.goals[q])}</b>`}</p>`
  +(m?`<p class="c ok"><b>${usd(m)}</b><span>${touch?'Use to collect':'<kbd>E</kbd> Collect'}</span></p>`:end?'<p class="ok">You have had your money</p>':`<p class="c"><b>${usd(a.pay[q])}</b><span>when it is done</span></p>`)};
/** write into the bubble and nail it to the board, next to the box at(side) finds. It is a sheet in the room, not on the screen: whoever looks round or
    walks sees it stay where it is. Its size and its side are chosen once, when it comes up, so that it can be read from there. */
const A=new THREE.Vector3(),B=new THREE.Vector3(),M4=new THREE.Matrix4(),bubAt={k:'',s:1};let bubOff=0;
const speech=(h,at)=>{bubOff=performance.now()+250;
 if(h!==bubT){bub.innerHTML=bubT=h;bubW=bub.offsetWidth;bubH=bub.offsetHeight}
 A.copy(at(-1));B.copy(at(1));const vh=innerHeight,k=[B.x,B.y,B.z].map(v=>v.toFixed(2)).join();
 // Metres for one pixel of the sheet: as large as it is written. To the right, or to the left if only there all of it can be seen, or else smaller
 // Nailed anew only for another box, or for somebody who has walked on and cannot read it from there.
 if(k!==bubAt.k||Math.hypot(cam.position.x-bubAt.x,cam.position.z-bubAt.z)>.8&&!allSeen()){const px=2*Math.tan(cam.fov*Math.PI/360)/vh*Math.min(1,(vh-40)/bubH),t=clamp(bubH*.42,20,bubH-20);
  Object.assign(bubAt,{k,x:cam.position.x,z:cam.position.z,A:A.clone(),B:B.clone(),X:B.clone().sub(A).setY(0).normalize()});
  for(const[left,q]of[[0,1],[1,1],[0,.85],[1,.85],[0,.7],[1,.7],[0,.5]]){const e=left?A:B,l=left?-.4:.4,d=Math.max(.5,Math.hypot(e.x+bubAt.X.x*l-cam.position.x,e.z+bubAt.X.z*l-cam.position.z));Object.assign(bubAt,{left,s:d*px*q,t});if(allSeen())break}}
 hangBub()};
/** where the corner of the sheet, one pixel to the right and one down are in the picture (times their distance) */
const sheet=()=>{const{A,B,X,s,t,left}=bubAt,o=left?A:B,q=left?-(20+bubW)*s:20*s,vw=innerWidth,vh=innerHeight,e=M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements;
 const at=(x,y,z,w)=>{const cx=e[0]*x+e[4]*y+e[8]*z+e[12]*w,cy=e[1]*x+e[5]*y+e[9]*z+e[13]*w,cw=e[3]*x+e[7]*y+e[11]*z+e[15]*w;return[(cx+cw)/2*vw,(cw-cy)/2*vh,cw]};
 return[at(o.x+X.x*q,o.y+t*s,o.z+X.z*q,1),at(X.x*s,0,X.z*s,0),at(0,-s,0,0)]};
/** can all of it be seen? */
const allSeen=()=>{const f=sheet();return[[0,0],[bubW,0],[0,bubH],[bubW,bubH]].every(([a,b])=>{const g=i=>f[0][i]+f[1][i]*a+f[2][i]*b,c=g(2),x=g(0)/c,y=g(1)/c;return c>.05&&x>=6&&x<=innerWidth-6&&y>=6&&y<=innerHeight-6})};
const hangBub=()=>{const[o,u,v]=sheet(),W=o[2],f=n=>(n/W).toFixed(7);
 // partly behind one's back it cannot be drawn
 if(![-16,bubW+16].every(a=>[0,bubH].every(b=>W+u[2]*a+v[2]*b>.05))){bub.className='';return}
 bub.style.transform=`matrix3d(${f(u[0])},${f(u[1])},0,${f(u[2])},${f(v[0])},${f(v[1])},0,${f(v[2])},0,0,1,0,${f(o[0])},${f(o[1])},0,1)`;bub.style.setProperty('--t',Math.round(bubAt.t)+'px');bub.className='on'+(bubAt.left?' left':'')};
/** how many pieces the next grab can take */
const many=()=>{const n=Math.min(val('grip'),val('carry')-held.length);return n>1?' '+n:''};
function hint(){if(cctv.view>=0)return mic.mine?'You are speaking through this camera':mic.on?'Somebody is speaking':touch?'Drag to turn the camera':'<b>Left</b><b>Right click</b>Switch camera &nbsp; <b>Mouse</b>Turn it &nbsp; <b>Q</b>Hold it and speak here &nbsp; <b>E</b>Back';if(remote)return remote.by!==N.id&&N.on?'Waiting for the crane':touch?'Remote control':`<b>WASD</b>${remote.no===2?'Drive the trainee':'Drive the crane'} &nbsp; <b>Space</b>Up &nbsp; <b>Shift</b>Down &nbsp; <b>E</b>${remote.load.length?'Let go':'Grab'} &nbsp; <b>X</b>Put it away`;if(me.hang)return'<b>E</b>Let go';if(!target&&!lifted()&&!cart.on){if(clawHere())return'<b>E</b>Hold on to the claw';if(slide.near(me.x,me.y,me.z)&&!me.sl)return(touch?'':'<b>R</b>')+'Fold the slide up';if(me.ground&&me.y>1.1&&!held.length&&!broom.on&&!slide.on&&!team.hand&&me.pitch<-.1&&!(N.on&&(team.helper()||team.asked()||team.coming())))return(touch?'':'<b>R</b>')+'Put up the slide'}const t=target,k=c=>touch?'':`<b>${c}</b>`,sp=' &nbsp; ',full=held.length>=val('carry');
 if(heldBox)return heldBox.opened?k('E')+'Pour out'+sp+k('F')+'Put down':onCart(t)?cart.spot(heldBox)?k('E')+'Put on the cart':'No room on the cart':k('F')+'Put down'+(touch?'':sp+'<b>Left button</b>'+(mouth()?'Into the press':'Throw'));
 if(props.held)return k('F')+'Put down'+(touch?'':sp+'<b>Left button</b>Throw');
 if(team.hand)return N.on?'Holding out a hand':'Nobody needs a leg up. You are alone';if(N.on){if(team.coming())return k('F')+(team.up>0?'Hands are up':'Catch');const h=team.helper();if(h)return k('Space')+(h[2]?`Let ${h[1].g.userData.nm} pull you up`:`Get a leg up from ${h[1].g.userData.nm}`)}
 if(me.sit)return t?.kind==='mic'?micHint(k):mic.mine&&talk?'You are speaking '+(mic.at<0?'on the loudspeakers':'through this camera'):cctv.sel>=0?touch?k('T')+'Look through it':'<b>Click</b>Look through it'+sp+'<b>Q</b>Speak there':(touch?k('J'):'<b>Space</b>')+'Get up';
 if(cart.on)return(tipAt()?k('F')+'Tip it in'+sp:val('fork')&&forked()?k('F')+'Lift the pile'+sp:'')+k('E')+'Let go of the cart';if(!broom.on&&N.on){const q=team.asked();if(q)return k('C')+`Give ${q.g.userData.nm} a hand`;const w=coop.facing();if(w)return held.length?coop.takes(w)?k('E')+`Hand it to ${w.g.userData.nm}`:`${w.g.userData.nm} has no room`:(touch?'':'<b>Left button</b>')+'Shove '+w.g.userData.nm}if(broom.on&&(!t||t.kind==='item'))return G.S.said.swept&&(broom.kind?G.S.said.blew:1)?'':(touch?'':'<b>Left button</b>')+(broom.kind?'Blow':'Sweep')+sp+k('Q')+(!broom.kind&&val('blower')?'Leaf blower':'Put away');if(!t)return hooked()?k('F')+'Pull down with the hook':'';
 if(t.kind==='box'){const T0=t.T,by=mate(t);if(by)return`${by.g.userData.nm} is carrying this`;const lift=t.cont?'':(strong(t)?sp+k('F')+'Lift':canHook(t)?sp+k('F')+'Pull down':'');if(t.opened)return t.n?(full?'Your basket is full':k('E')+'Take'+many())+lift:t.cont?'Empty. For now.':'';const w=`${T0.name}, ${fmt(T0.kg)} kg`;return(T0.tool>G.S.lv.tool?`${w}<br>Needs a bigger crowbar`:K.above(t).length?`${w}<br>Clear the crates on top first`:k('E')+'Open '+w.toLowerCase())+lift}
 if(t.kind==='prop')return props.hint(t)||k('F')+'Lift the '+t.word.toLowerCase();
 if(t.kind==='press')return`${fmt(t.m.load)} of ${fmt(val('press'))} pieces for the next cube${throat(G.S.lv)<4?'<br>It also eats '+['','small crates','crates','heavy crates'][throat(G.S.lv)]:''}`;
 if(t.t?.cube)return k('E')+`Push<br>${fmt(t.u)} pieces, pressed`;
 if(t.kind==='item')return(full?'Your basket is full':k('E')+'Take'+many())+(t.box||t.t.relic?'':sp+k('Q')+'Broom')+(t.t.relic?`<br><em>Worth ${usd(rare(t.t))}</em>`:'');
 if(t.kind==='cart')return cart.by?'Somebody is already pushing it':k('E')+'Push the cart';if(t.kind==='phone')return phone.ringing>0?k('E')+'Answer':'No dial tone';
 if(t.kind==='seat')return[...coop.crew.values()].some(w=>w.fl&1024)?'Somebody is sitting there':k('E')+'Sit down';if(t.kind==='mic')return micHint(k);if(t.kind==='screen')return cctv.sel>=0?k('E')+'Another camera':'';
 if(t.kind==='flush')return flush.t>0?'Flushing…':k('E')+(pitN?`Open sluice (+${usd(pitW)})`:'Open sluice');
 return''}
/** what a thing is worth: a dollar, unless it is a special find. That never changes */
const rare=t=>t.worth||1;
// --- picking up: the piece flies from where it was into the basket and drops in
const grab=(t,from,q,k=1,late=0)=>{basket.add(t,from,q,k,late)};
/** with bigger arms one grab takes more: this piece and what lies closest to it, in the same crate or loose on the floor */
const scoop=t=>{if(!items.has(t))return;const n=Math.min(val('grip'),val('carry')-held.length);if(n<2||t.t.cube)return take(t);const p=t.b.translation(),L=[];for(const it of items){if(it===t||it.counted||it.t.cube||it.box!==t.box)continue;const q=it.b.translation(),d=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z);if(d<1.25&&Math.hypot(q.x-me.x,q.y-me.y-1.2,q.z-me.z)<3.4)L.push([d,it])}
 L.sort((a,b)=>a[0]-b[0]);take(t);L.slice(0,n-1).forEach(([,it],i)=>take(it,i+1));if(L.length>5){play('junkfall',.25,{r:1.2});me.dip-=.015}};
const take=(it,i=0)=>{broom.on=false;if(it.counted||!items.has(it))return;eyes.on('take',it);const p=it.b.translation(),r=it.b.rotation();grab(it.t,V.set(p.x,p.y,p.z),Q.set(r.x,r.y,r.z,r.w),1,i*.018);if(i<4){strike(it.t,.3/(1+i));play('grab',.16/(1+i))}if(it.t.relic)meet(it.t);if(it.box)it.box.n--;killItem(it);if(target===it)target=null};
/** the first time you hold a special thing it gets a card, and a place on the board */
const cards=[],card=(a,b,c,q)=>cards.push({a,b,c,q}),have=()=>Object.keys(G.S.found).filter(k=>KEYS.has(k)).length;let cardT=0,dug=[],dugT=0,dugGap=0;
/** a new find: by hand it gets its card at once. What the press digs up is saved up for a few seconds and shown together; only the rarest do not wait */
const novel=(t,eaten)=>(eaten&&t.tier<3?dug:cards).push({t,eaten,n:have()});
/** the next card. Several finds that are waiting become one, so that the screen never fills up */
const nextCard=()=>{const c=cards.shift();if(!c?.t)return c;const top=c.t.tier===3,like=cards.filter(e=>e.t&&e.t.tier===3===top),L=[c];if(like.length>=(top?3:c.eaten?1:2)){L.push(...like);for(const e of like)cards.splice(cards.indexOf(e),1)}
 if(L.length<2)return{a:`${TIER[c.t.tier]} find, ${c.n} of ${relics.length}`,b:c.t.name,c:c.eaten?`Dug up by the press. Worth ${usd(c.t.worth)}`:`Worth ${usd(c.t.worth)}. Ordinary junk is worth $1`,q:c.t.tier,L:c.eaten?L:[]};
 return{a:`Not quite junk, ${have()} of ${relics.length}`,b:`${L.length} new finds`,c:`Worth ${usd(L.reduce((s,e)=>s+e.t.worth,0))} together`,q:Math.max(...L.map(e=>e.t.tier)),L,eaten:L.some(e=>e.eaten)}};
const showCards=dt=>{dugGap-=dt;if(dug.length&&(dugT+=dt)>6&&dugGap<=0){cards.push(...dug);dug=[];dugT=0;dugGap=25}if((cardT-=dt)>0)return;const e=$('card');if(e.className){e.className='';cardT=.35;return}const c=nextCard();if(!c)return;e.children[0].textContent=c.a;e.children[1].textContent=c.b;e.children[3].textContent=c.c;e.className='on q'+c.q+(c.L?.length&&picture(e.children[2],c.L.map(l=>l.t.id-400))?' pics':'');cardT=c.L?.length>1?5.5:3.8;if(c.L?.length>2&&(!c.eaten||N.lead))eyes.on('bunch',c.L.length,!!c.eaten);play('award',.4,{r:.86+c.q*.07})};let findSay=-1e9;
/** somebody has this one in their hands, or (eaten) the press has it between its teeth. The announcer talks about one at a time */
const meet=(t,eaten)=>{if(!eaten)play('gem',.22);if(G.S.found[t.key])return;G.S.found[t.key]=1;N.send('fd',t.key,eaten?1:0);novel(t,eaten);const now=performance.now(),quiet=now-findSay<25e3,told=eyes.on('meet',t,quiet,!!eaten),tell=eaten?announce:say;if(!G.S.said.find){G.S.said.find=1;setTimeout(()=>tell(line('find'),2),2600)}else if(t.tier===3&&!told&&!quiet)setTimeout(()=>tell(line('legend')),1600);if(t.tier===3&&!quiet)findSay=now;dirty=true};
const no=s=>{log(s);play('deny',.22)};
/* A lifted crate is moved by hand, not by forces: that way what is in an open one can really slosh and be poured out.
   A crate with its lid off is held upright, one that is open at the side leans back against you. */
const YQ=new THREE.Quaternion(),UPV=new THREE.Vector3(0,1,0),TQ=new THREE.Quaternion(),RX=new THREE.Vector3(1,0,0);
const grabBox=b=>{if(b.auto||b.hung||mate(b)||props.held)return;broom.on=false;if(!strong(b)){eyes.on('heavy');const n=Math.ceil(weigh(b)/val('strength'));no(`${fmt(weigh(b))} kg. You can lift ${fmt(val('strength'))}.${N.on&&n<=5?` It takes ${n} of you, close together.`:''}`);return}if(held.length){no('Empty your basket first');return}
 if(b.ride){cart.leave(b);N.send('cx',b.nid)}K.loosen(b);coop.claimBox(b);heldBox=b;b.falling=false;b.inside=null;const p=b.b.translation(),e=new THREE.Euler().setFromQuaternion(Q.copy(b.b.rotation()),'YXZ');b.b.setBodyType(R.RigidBodyType.KinematicPositionBased,true);b.b.setEnabledRotations(true,true,true,true);
 b.hy=Math.round((e.y-me.yaw)/HP)*HP;b.hr=new THREE.Quaternion();b.side=b.opened&&b.op!=='top';if(b.side)b.hy=-Math.atan2(OUT[b.op][0],OUT[b.op][2]);b.at=new THREE.Vector3(p.x,p.y,p.z);b.hq=Q.clone();b.hv=new THREE.Vector3();b.pour=0;if(b.ws)K.thick(b,true);if(b.opened&&b.op!=='top')K.cover(b,true);wake(b);play('crate',.4);play('grab',.3);eyes.on('lift',b)};
/** what lies in the crate in your hands must not catch on the crates next to it */
const groups=(b,g)=>{for(let i=0;i<b.numColliders();i++)b.collider(i).setCollisionGroups(g)};
const sealIn=(b,on)=>{b.sealed=on;groups(b.b,on?0xffffffff:W.FREE);const g=on?W.HELDIN:W.FREE,into=c=>{for(const it of items)if(it.box===c)groups(it.b,g);for(const o of boxes)if(o.inside===c&&o.b){groups(o.b,g);into(o)}};into(b)};
/** the press in front of me, if the crate in my hands fits in it: then it is thrown to land in the throat */
const mouth=()=>{const b=heldBox;if(!b||b.opened||b.ti>=throat(G.S.lv)||!press.lv)return null;const m=press.at(me.z),dx=HX-me.x,dz=m.z-me.z,d=Math.hypot(dx,dz);return m.lv&&d<4.6&&d>.5&&me.y<1.3&&(dx*-Math.sin(me.yaw)+dz*-Math.cos(me.yaw))/d>.75?m:null};
const dropBox=(v=0)=>{const b=heldBox;if(!b)return;const m=v>0&&mouth();if(b.sealed)sealIn(b,false);heldBox=null;b.idle=0;if(b.hand)K.cover(b,false);if(b.ws)K.thick(b,false);b.b.setBodyType(R.RigidBodyType.Dynamic,true);const tip=b.pour>.15;if(!tip&&!b.opened)b.b.setRotation(TQ.setFromAxisAngle(UPV,me.yaw+b.hy),true);b.b.setEnabledRotations(b.opened,true,b.opened,true);b.pour=0;b.tossed=1;b.vyp=0;b.hitw=0;eyes.on('drop1',b,v);
 // from the front the housing is in the way: over it in a high arc, like from the cart
 if(m&&me.x>HX+1.5){b.tossed=0;N.send('eb',b.nid,0);eatBox(b);play('throw',.5,{r:.7})}else if(m){const p=b.b.translation(),t=.68+.07*b.ti;b.tossed=0;b.b.setLinvel({x:(HX-p.x)/t,y:(RIM_Y+b.T.s[1]/2-p.y)/t+7*t,z:(m.z-p.z)/t},true);b.b.setAngvel({x:0,y:rnd(-1,1),z:0},true);play('throw',.5,{r:.7})}else if(v){v*=1-.5*Math.min(1,weigh(b)/val('strength'));cam.getWorldDirection(fwd);b.b.setLinvel({x:fwd.x*v+me.vx*.5,y:fwd.y*v+2.2,z:fwd.z*v+me.vz*.5},true);play('throw',.5,{r:.7})}else b.b.setLinvel({x:b.hv.x*.4,y:Math.min(0,b.hv.y*.4),z:b.hv.z*.4},true)};
/** thrown is what has been swung first: e leaves the hands at speed v when the swing is over, unless something comes in between */
function heave(e,v,kg){if(me.fling)return;const r=Math.min(1,kg/val('strength'));if(e.pour>.15){dropBox(v);thrT=.4;return}me.fling={e,v,t:0,T:windUp(r),r,o:new THREE.Vector3()};thrT=me.fling.T+.4;play('grab',.18,{r:.8});N.send('fg',Math.round(me.fling.T*1000))}
function hurl(dt){const f=me.fling;if(!f)return;if(f.e!==(heldBox||props.held)){me.fling=null;return}if(f.t<f.T)return;me.fling=null;me.dv-=.5+.7*f.r;if(heldBox)dropBox(f.v);else{eyes.on('propThrow',f.e);props.drop(f.v)}}
/** how the thing in the hands moves during the swing: where to, and how fast that place moves */
const SWP=new THREE.Vector3(),SWV=new THREE.Vector3();me.swung=(e,dt,k=1)=>{const f=me.fling;if(!f||f.e!==e)return null;f.t+=dt;const a=path(f.t/f.T,k),x=-Math.sin(me.yaw),z=-Math.cos(me.yaw);SWP.set(x*a.z-z*a.x,a.y,z*a.z+x*a.x);a.p=SWP;a.v=SWV.copy(SWP).sub(f.o).divideScalar(dt);f.o.copy(SWP);return a};
/** where the lifted crate should be now; called once per physics step */
function carry(dt){const b=heldBox,sz=b.T.s,flat=b.side,hw=Math.max(sz[0],sz[2],flat?sz[1]:0)*.5,hh=(flat?Math.max(sz[1],sz[2]):sz[1])/2;b.pour=clamp(b.pour+dt*(inp.use&&b.opened&&!useDone?1.05:-2.4),0,1);const e=b.pour*b.pour*(3-2*b.pour),lean=b.side?mix(-.42,1.95,e):-2.45*e;const sw=me.swung(b,dt,b.opened?.5:1);let d=.60+hw*1.15+e*.5-(sw?.back||0);
 cam.getWorldDirection(fwd);{const l=Math.hypot(fwd.x,fwd.z)||1;Object.assign(ray.origin,{x:me.x,y:me.y+1,z:me.z});Object.assign(ray.dir,{x:fwd.x/l,y:0,z:fwd.z/l});const h=world.castRay(ray,d+hw,true,undefined,0x00010001,mCol,b.b),k=h&&ents.get(h.collider.handle);if(h&&k?.kind!=='item'&&k?.kind!=='cart')d=Math.max(.3,Math.min(d,h.timeOfImpact-hw))}
 const fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw),c=Math.max(.25,Math.cos(me.pitch));V.set(me.x+fx*d*c,Math.max(hh+.05,me.y+.98+Math.sin(me.pitch)*.9*(1-e*.6)+e*.16),me.z+fz*d*c);if(sw){V.add(sw.p);V.y=Math.max(V.y,hh+.05)}
 // poured over something high: lift it far enough for the junk to get out
 if(e>0){const top=me.y+2.3;let g=-9;Object.assign(ray.dir,{x:0,y:-1,z:0});for(const[f,r]of[[0,0],[.5,0],[-.3,0],[.1,.5],[.1,-.5]]){Object.assign(ray.origin,{x:V.x+fx*f-fz*r,y:top,z:V.z+fz*f+fx*r});const h=world.castRay(ray,3,true,undefined,0x00010001,mCol,b.b,o=>{const k=ents.get(o.handle)?.kind;return k!=='item'&&k!=='panel'});if(h)g=Math.max(g,top-h.timeOfImpact)}
  V.y=Math.max(V.y,Math.min(me.y+1.8,g+hh+.12+.45*e));
  // a wall of crates right behind it: take a step back
  let near=9;for(const y of[1,1.5])for(const r of[-.3,.3]){Object.assign(ray.origin,{x:me.x-fz*r,y:me.y+y,z:me.z+fx*r});Object.assign(ray.dir,{x:fx,y:0,z:fz});const h=world.castRay(ray,3,true,undefined,0x00010001,mCol,b.b,o=>{const k=ents.get(o.handle)?.kind;return k!=='item'&&k!=='panel'});if(h)near=Math.min(near,h.timeOfImpact)}
  const lack=.60+hw*1.15+.5+hw+.35-near;if(lack>0){const k=Math.min(lack*4,2.2)*dt*14;me.vx-=fx*k;me.vz-=fz*k}}
 V.sub(b.at);
 // the hands follow the eyes, but not faster than arms can
 const m=b.opened?3.4:8;V2.copy(V).multiplyScalar(b.opened?7:11);if(V2.length()>m)V2.setLength(m);V2.x+=me.vx*.85;V2.z+=me.vz*.85;if(sw&&!b.opened)V2.add(sw.v);if(b.opened){V2.sub(b.hv);const a=11*dt;V2.y=clamp(V2.y,-a,a*1.6);const h=Math.hypot(V2.x,V2.z);if(h>a*2.2){V2.x*=a*2.2/h;V2.z*=a*2.2/h}b.hv.add(V2)}else b.hv.lerp(V2,1-Math.exp(-dt*26));b.at.addScaledVector(b.hv,dt);
 TQ.setFromAxisAngle(UPV,me.yaw+(sw?.turn||0)).multiply(YQ.setFromAxisAngle(RX,lean+(sw&&!b.opened?sw.tilt:0))).multiply(YQ.setFromAxisAngle(UPV,b.hy)).multiply(b.hr);b.hq.rotateTowards(TQ,dt*(b.pour?2.5:b.opened?3.6:7));b.b.setNextKinematicTranslation(b.at);b.b.setNextKinematicRotation(b.hq);
 if(b.side)K.cover(b,b.pour<.45);if(b.ws&&b.sealed!==(b.pour===0))sealIn(b,b.pour===0);
 // the last bits are shaken out
 if(b.pour===1&&tallyN%18===0&&b.n<16){V.set(...OUT[b.op]).applyQuaternion(b.hq);for(const it of items)if(it.box===b){const v=it.b.linvel();it.b.setLinvel({x:v.x+V.x*2.2+rnd(-.4,.4),y:v.y+V.y*2.2,z:v.z+V.z*2.2+rnd(-.4,.4)},true)}}}
const letGo=()=>{if(!cart.on)return;cart.on=false;N.send('cs',cart.x,cart.z,cart.yaw,0);play('iron',.2,{r:.8})};
let prying=null;
/** one press of E is enough: the crowbar goes in and the lid comes off by itself */
function opening(dt){prying=null;for(const b of boxes)if(b.auto){if(!coop.other(b))prying=b;b.shake=1;if(!b.ride)stuff(b,Math.ceil(b.full*dt*1.3/b.T.hold)+1);b.prog=Math.min(1,b.prog+dt/b.T.hold);const s=Math.floor(b.prog*3);if(s!==b.stage){b.stage=s;if(s&&s<3)from(b.g.position.x,b.g.position.z,()=>creak(b.ti))}if(b.prog>=1){b.auto=false;if(prying===b){prying=null;useT=.35}openBox(b)}}}
/** somebody puts the crowbar to it; seed, fk and op come along when it was somebody else */
function beginOpen(t,seed,fk,op,by){t.own=by||0;if(!t.cont){K.promote(t);if(!t.op)K.prise(t,op)}fillBox(t,seed,fk);t.auto=true;t.prog=0;t.stage=0;from(t.g.position.x,t.g.position.z,()=>creak(t.ti))}
const lifted=()=>heldBox||props.held;
/** a thing that belongs to the building: up it goes */
const grabProp=e=>{if(lifted()||cart.on||props.mate(e))return;if(!props.strong(e)){const n=Math.ceil(e.kg/val('strength'));no(`${e.kg} kg. You can lift ${fmt(val('strength'))}. Lean on it, it will move.${N.on&&n<=5?` Or lift it with ${n} of you, close together.`:''}`);return}if(held.length){no('Empty your basket first');return}broom.on=false;if(props.grab(e))eyes.on('propLift',e)};
function use(dt){if(me.down)return;
 if(!inp.use){if(!talk&&(mic.mine||micOn)){micOn=false;mic.release()}}else if(target?.kind==='mic'&&!talk&&!useDone&&!lifted()&&!cart.on&&!remote){useDone=micOn=true;play('button',.35);mic.press()}
 if(remote){if(inp.use&&!useDone){useDone=true;eyes.on('claw',remote);remote.by===N.id&&N.lead?remote.act():N.tell(N.host,'ka',remote.no);play('button',.3)}else if(!inp.use)useDone=false;return}
 if(inp.use&&!useDone&&!target&&!lifted()&&!cart.on){const c=me.hang?null:clawHere();if(c){useDone=true;holdOn(c);return}}if(inp.use&&!useDone&&me.hang){useDone=true;offClaw();return}
 const t=target,tier=G.S.lv.tool,full=held.length>=val('carry');
 if(inp.use&&heldBox){if(!useDone&&!heldBox.opened&&onCart(t)){useDone=true;const b=heldBox;if(cart.spot(b)){heldBox=null;b.b.setEnabledRotations(false,true,false,true);cart.load(b);b.own=0;{const r=cart.riders.at(-1);N.send('cl',b.nid,r.x,r.y,r.z,r.ry)}crash(0,.7);play('iron',.25,{r:.7})}else no('No room on the cart')}}
 else if(inp.use&&cart.on){if(!useDone){useDone=true;letGo()}}
 else if(inp.use&&props.held&&t?.kind!=='flush'&&t?.kind!=='shop'&&t?.kind!=='award'&&t?.kind!=='phone'){if(!useDone&&t){useDone=true;no('Put that down first')}}
 else if(inp.use&&t){
  if(t.kind==='box'){
   if(!t.opened){if(t.T.tool>tier){if(!useDone){useDone=true;creak(3);no('Your crowbar is too small for this one');eyes.on('locked')}}
    else if(!t.auto&&K.above(t).length){if(!useDone){useDone=true;creak(t.ti);const n=K.above(t).length;no(n>1?`${n} crates are standing on this one. Clear them first`:'A crate is standing on this one. Clear it first');eyes.on('covered')}}
    else if(!useDone&&!t.auto&&!t.hung){useDone=true;beginOpen(t,undefined,undefined,undefined,N.on?N.id:0);N.send('op',t.nid,t.seed,t.fk,t.op||0);me.dip-=.02}}
   else if((useT-=dt)<=0&&!full&&t.n){const it=nearIn(t);if(it){scoop(it);useT=1/val('hands')}}}
  else if(t.kind==='item'&&t.t.cube){if(!useDone){useDone=true;coop.claim(t);if(t.belt)belt.leave(t);if(t.fix){t.fix=false;t.b.setBodyType(R.RigidBodyType.Dynamic,true)}cam.getWorldDirection(fwd);t.b.setLinvel({x:fwd.x*2.6,y:1.7,z:fwd.z*2.6},true);play('grab',.3);play('thud',.4,{r:.8});me.dip-=.03;eyes.on('cube')}}
  else if(t.kind==='item'){if((useT-=dt)<=0&&!full){scoop(t);useT=1/val('hands')}}
  else if(!useDone){useDone=true;if(t.kind==='flush'){if(flush.t<=0){eyes.on('press',pitN);doFlush()}else eyes.on('open')}else if(t.kind==='shop')buy(t.i);else if(t.kind==='seat')sit();else if(t.kind==='screen')tune(1);else if(t.kind==='award')claim(meant(t.i));else if(t.kind==='phone'){if(N.lead?advise(N.id):phone.ringing>0&&(N.tell(N.host,'an'),true)){play('handset',.5,{i:0})}else{play('handset',.4,{i:1})}}else if(t.kind==='cart'){if(props.held)no('Put that down first');else if(cart.by)no('Somebody is already pushing it');else if(held.length)no('Empty your basket first');else{broom.on=false;cart.on=true;play('iron',.25,{r:.8});play('creak',.15)}}}
 }else if(inp.use&&N.on&&held.length&&!broom.on&&!useDone){if((useT-=dt)<=0){const w=coop.facing();if(w&&coop.takes(w)){const h=basket.top();coop.give(w,h.t);play('grab',.14);tick('given');eyes.on('given',w.id);useT=Math.max(.06,.7/val('hands'))}}}
 else if(!inp.use){useDone=false;useT=0}
 thrT-=dt;if(inp.thr&&thrT<=0&&N.on&&!broom.on&&!lifted()&&!held.length&&!cart.on){const w=coop.facing();if(w){/* faster than anybody walks, and straight at him */const hard=me.run&&-Math.sin(me.yaw)*me.vx-Math.cos(me.yaw)*me.vz>4.8*val('shoes')/100;coop.shove(w,hard);eyes.on('shove',w.id);thrT=.7;play('punch',hard?.8:.5);play('throw',.4);if(hard){me.vx*=.3;me.vz*=.3;me.shake=Math.max(me.shake,.06)}}}if(inp.thr&&thrT<=0&&!broom.on){if(heldBox)heave(heldBox,6.5,weigh(heldBox));else if(props.held)heave(props.held,7,props.held.kg);else if(held.length&&!cart.on){const h=basket.top();cam.getWorldDirection(fwd);V.copy(fwd).multiplyScalar(.62).add(cam.position);V.y-=.14;V2.set(1,0,0).applyQuaternion(cam.quaternion);const w=rnd(-7,-3),F=7.6*val('throw')/100;const it=spawnItem(h.t,V,{x:fwd.x*F+me.vx*.6+rnd(-.25,.25),y:fwd.y*F+1.5,z:fwd.z*F+me.vz*.6+rnd(-.25,.25)},h.cq,{x:V2.x*w+rnd(-1.5,1.5),y:rnd(-2,2),z:V2.z*w+rnd(-1.5,1.5)});if(it&&me.y>-.5){it.far=Math.hypot(me.x-PX,me.z)-PR;it.air=fr}eyes.on('thrown',it);play('throw',.2);thrT=clamp(.75/val('hands'),.045,.13)}}}
function buy(i,by){const u=UP[i];if(!u)return;const c=cost(u),shut=missing(u,G.S.lv).length>0;if(shut||c==null||G.S.cash<c){if(!by){play('deny',.25);const said=eyes.on('deny',c==null||shut?null:c-G.S.cash,shut);if(c!=null&&!shut&&!said&&Math.random()<.25)say(line('broke'))}return}if(!N.lead){N.tell(N.host,'by',i);return}G.S.cash-=c;if(++G.S.lv[u.key]===u.v.length-1)tick('maxed');N.send('bt',i,{cash:G.S.cash,lv:G.S.lv});bought(i)}
/** the money for an achievement: the host pays, everybody hears it */
function claim(i,by){if(!AWARDS[i]){if(!by){play('deny',.2);if(!broom.on)no('Nothing to collect yet')}return}if(!N.lead){N.tell(N.host,'aw',i);return}const m=collect(i);if(!m)return;N.send('ap',i,{cash:G.S.cash,clm:G.S.clm},m);claimed(i,m);if(!G.S.said.claim||Math.random()<.2){G.S.said.claim=1;announce(line('claim'))}}
function claimed(i,m){const a=AWARDS[i];if(!a)return;dirty=true;play('register',.6);play('button',.3);show.pop(W.BOARD.x+.15,W.BOARD.y+W.BOARD.h/2+.1,W.BOARD.z[0],m,true,'claim');log(`${a.title.toLowerCase().replace(/^./,c=>c.toUpperCase())}: +${usd(m)}`);hud();save()}
function bought(i){const u=UP[i];if(!u)return;dirty=true;play('button',.5);play('register',.55,{i:0,at:.08});log('Purchased: '+u.name.toLowerCase());for(const o of UP)if(o.req.some(([k,n])=>k===u.key&&levelOf(u,G.S.lv[k])===n)&&!missing(o,G.S.lv).length&&!G.S.lv[o.key])log(`New on the board: ${o.name.toLowerCase()}`);if(u.key==='depth')deepen();if(u.key==='broom')broom.build(G.S.lv.broom);if(belt.set(G.S.lv))beltIn();arm.set(G.S.lv.arm||0);pressIn(press.set(G.S.lv));cart.arm(val('fork'));if(N.lead){eyes.on('buy');if(!eyes.bought(u))thank(u)}if(u.key==='carry')basket.size(G.S.lv.carry);if(u.key==='cart'){if(G.S.lv.cart===1)cart.home();cart.build(G.S.lv.cart);if(!cart.riders.length&&!cart.on&&!cart.free(cart.x,cart.z,cart.yaw,(x,z)=>x>-.45))cart.home();log(G.S.lv.cart===1?'It waits in the cart bay':'')}hud();save()}
let growing=false;const deepen=()=>{growing=true;if(N.on)for(const it of items)if(it.counted)coop.hand(it);thaw()};
/** what the arm has to say: what is wrong first, then what could be bought, then whatever goes through its head */
const watch=()=>{const S=G.S,C=val('depth'),L=[];if(flush.jam>0)L.push('CLOGGED|SOMEBODY HAS TO JUMP IN.|I HAVE NO LEGS.');if(belt.lv&&belt.why==='crate')L.push('BELT STOPPED|A CRATE IS STANDING ON IT.|I SAW WHO IT WAS.');if(phone.ringing>0)L.push('TELEPHONE|NOT IN MY JOB DESCRIPTION.');if(L.length)return L;
 let n=0;for(const i of items)if(!i.counted&&!i.box&&!i.belt&&!i.held)n++;if(n>60)L.push(`${fmt(n)} ITEMS|ARE LYING ON THE FLOOR.|I CANNOT BEND THAT FAR.`);const b=UP.filter(u=>{const c=cost(u);return c!=null&&!missing(u,S.lv).length&&S.cash>=c}).sort((a,b)=>cost(b)-cost(a))[0];if(b)L.push(`TIP|YOU CAN PAY FOR|${b.name}.`);L.push(`SLUICE ${Math.floor(pitN/C*100)}%|I PRESS WHEN IT IS FULL.|NOBODY ELSE HAS TO.`);return L};
/** the belt has just been put down: what was in its way is lifted onto it */
const beltIn=()=>{if(belt.on(me.x,me.z,.3))me.y=Math.max(me.y,belt.top(me.x));if(!begun)return;for(const it of items){if(it.counted||it.box||!coop.auth(it))continue;const p=it.b.translation();if(belt.on(p.x,p.z,.05)&&p.y<belt.top(p.x)+.3){it.b.setTranslation({x:p.x,y:belt.top(p.x)+it.t.R+.06,z:p.z},true)}}const L=new Set();for(const z of belt.zones())K.around(...z,c=>{if(!c.cont)L.add(c)});for(const c of L){K.loosen(c);const p=c.b.translation();c.b.setTranslation({x:p.x,y:p.y+.22,z:p.z},true)}play('slam',.5,{r:.8});play('hydra',.5);me.shake=.08};
/** make everything here fit the upgrades the team has */
const levels=()=>{const L=G.S.lv;if(L.carry!==shown.carry)basket.size(shown.carry=L.carry);if(L.broom!==shown.broom)broom.build(shown.broom=L.broom);if(belt.set(L))beltIn();arm.set(L.arm||0);pressIn(press.set(L));if(L.cart!==cart.lv){if(!cart.lv)cart.home();cart.build(L.cart)}cart.arm(val('fork'));if(DEPTHS[L.depth]!==depth&&!growing){if(begun&&coop.ready&&pitN)deepen();else{depth=DEPTHS[L.depth];setHatch()}}dirty=true},shown={...G.S.lv};
/** Q: take the broom or put it away */
const doQ=()=>{if(me.down)return;if(me.sit){if(!mic.mine&&!micOn){talk=true;play('button',.35);mic.press(seenAt(),'Q')}return}if(lifted()){no(heldBox?'Put the crate down first':'Put that down first');return}if(cart.on)letGo();broom.toggle();play('grab',.3);play('wood',.25);if(broom.on&&!G.S.said.broom){G.S.said.broom=1;say(line('broom'),2)}};
let pushed=0,sweepT=0,sweptT=0,sweptAll=20;
function sweep(dt){const n=pushed=broom.step(dt,me,inp.thr,items,coop.claim);sweepT-=dt;if(!broom.busy)return;if(broom.kind){tick('blow',dt);if(!G.S.said.blew){G.S.said.blew=1;say(line('blew'))}if(n)stirA=stirB=9;const fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw),L=val('blower');me.vx-=fx*dt*1.4;me.vz-=fz*dt*1.4;if(N.on)coop.windy(L*.85,cone,dt);if(sweepT<=0&&n>4){sweepT=.16;play(pick(['plastic','tin','wood','soft']),.04+Math.min(.1,n*.004))}
  if(Math.random()<dt*46){const a=rnd(.9,L),b=rnd(-1,1)*cone(a)*.8,s=rnd(3,5)*(1-.5*a/L);puff(me.x+fx*(a+.5)-fz*b,me.y+.05,me.z+fz*(a+.5)+fx*b,fx*s,rnd(.1,.7),fz*s,rnd(.3,.6),pick(['#5a5245','#6a6150']),.3)}return}if(n)tick('sweep',dt);if((sweptAll+=dt)>45){sweptAll=0;say(line('swept'))}if(!G.S.said.swept&&(sweptT+=dt)>3)G.S.said.swept=1;if(sweepT<=0){sweepT=.22;play('sweep',.3+Math.min(.25,n*.02),{r:.9});if(n>3)play(pick(['plastic','tin','wood']),.05+Math.min(.12,n*.008));stirA=stirB=9}
 if(Math.random()<dt*14*broom.w){const h=broom.head.position,s=rnd(-.5,.5)*broom.w,x=h.x-Math.cos(me.yaw)*s,z=h.z+Math.sin(me.yaw)*s;puff(x,h.y+.03,z,-Math.sin(me.yaw)*.6+rnd(-.2,.2),rnd(.1,.4),-Math.cos(me.yaw)*.6+rnd(-.2,.2),rnd(.4,.8),'#5a5245',.4)}}

/* ---- the hook pole ---- */
let hookC=null,hookN=0;const HR=new R.Ray({x:0,y:0,z:0},{x:0,y:0,z:1}),canHook=b=>val('hook')>0&&!b.opened&&!b.auto&&!b.cont&&!b.ride&&!mate(b)&&b.T.kg<=val('strength')*9&&(b.y0??0)>.35&&(b.still||b.fix)&&!K.above(b).length,
/** the crate the pole would reach. now: look again */
hooked=now=>{const L=val('hook');if(!L||held.length&&0||broom.on||cart.on)return null;if(now||fr-hookN>7){hookN=fr;cam.getWorldDirection(fwd);Object.assign(HR.origin,cam.position);Object.assign(HR.dir,fwd);const h=world.castRay(HR,L,true,undefined,0x00010001,mCol,undefined,c=>ents.get(c.handle)?.kind!=='item'),c=h&&ents.get(h.collider.handle);hookC=c?.kind==='box'&&canHook(c)?c:null;if(now&&!hookC&&c?.kind==='box'&&!c.cont&&!c.opened)no(K.above(c).length?'Something is standing on that one':c.T.kg>val('strength')*9?'Too heavy to be pulled down':'That one is on the floor already')}return hookC};
function hookIt(c){if(pole.busy)return;const p=new THREE.Vector3(c.x,c.y+c.T.s[1]*.3,c.z),d=p.clone().sub(cam.position).setY(0).normalize();p.addScaledVector(d,-Math.min(c.T.s[0],c.T.s[2])/2);play('wood',.3);pole.pull(p,()=>{if(K.ids.get(c.nid)!==c||!canHook(c))return;
  // far enough out to clear the pile, and not straight onto whoever pulls (a little late is possible)
  const y=c.y0,D=Math.hypot(c.x-me.x,c.z-me.z),r=Math.min(c.T.s[0],c.T.s[2])/2;let top=y;for(let s=.2;s<D-.5;s+=.3){const x=c.x-d.x*s,z=c.z-d.z*s;K.around(x-r,x+r,z-r,z+r,o=>{if(o!==c&&!o.cont&&o.y1>top)top=o.y1})}
  // what stands in front of it is in the way: it has to come over that, and clear of its own pile
  const vy=clamp(Math.sqrt(28*(top-y+.12)),2.7,7.5),T=(vy+Math.sqrt(vy*vy+28*y))/14,v=clamp((D-1.35-c.T.s[0]/2)/T,(r*2+.2)*7/vy,7);K.loosen(c,{x:-d.x*v,y:vy,z:-d.z*v});c.falling=true;eyes.on('hooked',c);tick('hook');creak(c.ti);crash(c.ti,.35);if(!G.S.said.hook){G.S.said.hook=1;setTimeout(()=>say(line('hook')),1800)}},v=>{if(!c.b)return;const q=c.b.translation();v.set(q.x-d.x*c.T.s[0]/2,q.y+c.T.s[1]*.3,q.z-d.z*c.T.s[2]/2)})}
/* ============ SLUICE, GATE, BALER ============ */
let pitN=0,pitU=0,pitW=0,gateT=0,gateSay=0,fullSay=0,redT=0,tallyN=0;
const thaw=()=>{for(const it of items){if(coop.other(it)||it.belt)continue;if(it.fix){it.fix=false;it.q=0;it.b.setBodyType(R.RigidBodyType.Dynamic,true)}it.b.wakeUp()}};
function doFlush(){const jam=++sinceJam>5&&pitN>=20&&pitN>=val('depth')*.4&&Math.random()<clog;N.send('fl',jam?1:0);startFlush(jam)}
/** now and then it gets stuck half open, until somebody jumps in or half a minute has gone by */
const unjam=(who,quiet)=>{if(!flush.jam)return;flush.jam=0;if(!quiet)N.send('uj',who?1:0);if(who&&!quiet)tick('unclog');from(PX,0,()=>{play('slam',1,{r:.7});play('boom',.8);play('groan',.4,{r:.5})});me.shake=.2;if(N.lead)announce(line(who?'unclog':'clogLate'))};
function startFlush(jam){flush.jam=jam?32:0;if(jam)sinceJam=0;if(N.on)for(const it of items)if(it.counted)coop.hand(it);flush.brim=pitN>=val('depth');flush.t=4;flush.closed=false;flush.drop=false;from(BTN[0],BTN[1],()=>play('button',.8,{r:.8}));from(PX,0,()=>{play('alarm',.38,{at:.1});play('hydra',.55,{at:.3,r:.8});play('air',.4,{at:.4});play('slam',.7,{at:.55,r:.7});play('rumble',.8,{at:.7,len:3.2});const n=Math.min(9,2+pitN/9|0);if(!jam)for(let i=0;i<n;i++)play('junkfall',.35+pitN*.002,{at:1+i*.17+rnd(0,.1),r:.85,wet:.6});play('hydra',.5,{at:3,r:.7})});me.shake=.05}
// junk that lands in the sluice only fills it up; the money and the quota come when it is let out below
/** thrown straight in from afar: no more pay for it, but it is remembered. Whatever touched the floor first is no throw any more */
function longShot(it){if(!(it.far>=3)||it.lost)return;tick('long');if(it.far>=7)tick('long7');if(!G.S.said.long){G.S.said.long=1;setTimeout(()=>say(line('long'),2),900)}else if(Math.random()<.12)setTimeout(()=>say(line('streak')),700)}
/** the cranes: what they go for next. Always from the top of a pile, one after the other from the far end, but what stands near the presses is left
    to the people, and so are the colossal crates and the containers. Never next to somebody, and each crane in a part of the hall of its own */
const NEAR=-50,quietAt=(x,z)=>![me,...[...coop.crew.values()].map(w=>({x:w.tx,z:w.tz}))].some(w=>Math.hypot(w.x-x,w.z-z)<3.2),fits=c=>c&&!c.cont&&!c.opened&&!c.auto&&!leans(c)&&!c.hung&&(c.still||c.fix)&&c.ti<Math.min(3,throat(G.S.lv))&&(byHand||quietAt(c.x,c.z));let byHand=false;
/** the highest thing under the way from a pile to a press: along the pile's own row, then across behind the presses. Pillars cannot be passed at all */
const wayTop=(x,z,b,r,L)=>{let h=0;const f=c=>{if(!L.includes(c)&&c.y1>h)h=c.y1},go=(a,b,c,d)=>{K.around(a,b,c,d,f);for(const o of obst)if(o[3]>7&&o[1]>a&&o[0]<b&&o[5]>c&&o[4]<d)h=99};go(HX,x,z-r,z+r);go(HX-r,HX+r,Math.min(z,b)-r,Math.max(z,b)+r);return h};
/** does everything in here stand on the toes of the claw, or on something that does? */
const level=L=>{const lo=Math.min(...L.map(c=>c.y0));return L.every(c=>{if(c.y0<lo+.07)return true;let ok=true;K.around(c.x0,c.x1,c.z0,c.z1,o=>{if(o!==c&&Math.abs(o.y1-c.y0)<.09&&!L.includes(o)&&Math.min(o.x1,c.x1)-Math.max(o.x0,c.x0)>.06&&Math.min(o.z1,c.z1)-Math.max(o.z0,c.z0)>.06)ok=false});return ok})};
/** what one trip takes, beginning with crate c: it and what stands under or right next to it, as it stands. Never more than fits into the hopper, and never so high
    that it would hit something on its way */
function bundle(c,n,b){let good=1;const L=[c],yaw=square(turnOf(c)),over=byHand?3.7:wayTop(c.x,c.z,b,Math.max(c.T.s[0],c.T.s[2])/2+.06,[c]),lim=roomOver(over);if(c.T.s[1]>lim)return[];const near=[];K.around(c.x-1.5,c.x+1.5,c.z-1.5,c.z+1.5,o=>{if(o!==c&&fits(o))near.push(o)});near.sort((p,q)=>q.y1-p.y1);
 for(let go=true;go&&L.length<n;){go=false;for(const o of near){if(L.includes(o)||K.above(o).some(q=>!L.includes(q)))continue;const under=K.above(o).length>0,beside=L.some(l=>Math.abs(l.y0-o.y0)<.12&&Math.max(o.x0-l.x1,l.x0-o.x1)<.2&&Math.max(o.z0-l.z1,l.z0-o.z1)<.2);if(!under&&!beside)continue;const B=around4([...L,o],c.x,c.z,yaw);if(B.w>2.1||B.d>2.1||B.H>Math.min(3.4,lim))continue;L.push(o);go=true;break}if(go&&level(L))good=L.length}return L.slice(0,good)}
function craneTarget(no,all,b=0){const n=val('crane'),busy=all.filter(c=>c.no!==no&&c.trip&&!c.trip.got).map(c=>c.trip),mine=c=>n<2||(n<3?(c.z<0)===(no===0):no===0?Math.abs(c.z)<7:no===1?c.z<=-7:c.z>=7),L=[null,null,null],V=val('motor'),N1=val('claw');let tries=0;
 // of the first few that it could reach the one that is worth the trip most
 // and what people have taken out of a container or a colossal crate and put down for it
 const out=[];for(const c of K.crates)if(/p\d+$/.test(c.nid)&&c.y0<.12&&fits(c))out.push({id:c.nid});
 for(const e of[...out,...books.order()]){const c=K.ids.get(e.id);if(!fits(c)||K.above(c).length||busy.some(t=>Math.hypot(t.x-c.x,t.z-c.z)<4.5))continue;const k=c.x<NEAR&&c.y0<2.2?2:mine(c)?0:1;if(L[k]?.n>=(k?1:14)||tries>60)continue;tries++;const S=bundle(c,N1,b);if(!S.length)continue;const v=S.reduce((s,o)=>s+K.unitsOf(o),0)/(9+2*(c.x-HX+Math.abs(c.z-b)*.8)/V),l=L[k]||={n:0,v:0};l.n++;if(v>l.v){l.v=v;l.t=[c,S]}if(!k&&l.n>13)break}
 const t=(L[0]||L[1]||L[2])?.t;if(!t)return null;const B=around4(t[1],t[0].x,t[0].z,square(turnOf(t[0])));return{x:B.x,z:B.z,y:B.up,id:t[0].nid}}
/** what the claw finds when it gets there */
function pickCrates(n,T){byHand=!!T.man;try{return pickThem(n,T)}finally{byHand=false}}
function pickThem(n,T){let c=T.id&&K.ids.get(T.id);if(!c||!fits(c)||K.above(c).length){c=null;let d=T.man?1.05:.7;K.around(T.x-1,T.x+1,T.z-1,T.z+1,o=>{const q=Math.hypot(o.x-T.x,o.z-T.z)+Math.abs(o.y1-T.y);if(q<d&&fits(o)&&!K.above(o).length){d=q;c=o}})}return c?bundle(c,n,T.b||0).map(c=>c.nid):[]}
/* ---- the loading fork of the cart ---- */
/** how many crates' worth of room a crate takes on it: a colossal one is as much as four */
const slots=b=>b.ti>2?4:1,topOf=()=>cart.riders.reduce((t,r)=>Math.max(t,r.y+r.b.T.s[1]/2),0),LANE=[1.2,1.0,.8];let forkC=null,forkN=0;
/** the pile in front of the cart: what of it would come along, the lowest first */
function forked(now){const n=val('fork');if(!n||!cart.on)return null;if(!now&&fr-forkN<7)return forkC;forkN=fr;forkC=null;const have=cart.riders.reduce((s,r)=>s+slots(r.b),0);if(have>=n)return null;
 const fx=-Math.sin(cart.yaw),fz=-Math.cos(cart.yaw),x=cart.x+fx*(cart.l/2+.75),z=cart.z+fz*(cart.l/2+.75),ok=c=>!c.cont&&!c.opened&&!c.auto&&!c.ride&&(c.still||c.fix)&&!mate(c);let best=null,bd=9;K.around(x-1.3,x+1.3,z-1.3,z+1.3,c=>{if(!ok(c)||c.y0>.12)return;const dx=c.x-cart.x,dz=c.z-cart.z,a=dx*fx+dz*fz,b=Math.abs(dx*fz-dz*fx);if(a<0||b>1.2)return;const d=Math.max(0,a-cart.l/2-Math.min(c.T.s[0],c.T.s[2])/2)+b*.8;if(d<bd){bd=d;best=c}});
 // or right out of an open container: what is nearest to the door, from the top
 if(!best||bd>1.5){const I=[];for(const b of boxes){if(!b.inside?.cont||!b.inside.opened||!b.b||b.held||b.opened||b.auto||b.ride||mate(b))continue;const p=b.b.translation(),dx=p.x-cart.x,dz=p.z-cart.z,a=dx*fx+dz*fz;if(a>0&&a<cart.l/2+2.6&&Math.abs(dx*fz-dz*fx)<1.25)I.push([a-p.y*.4,b])}
  I.sort((p,q)=>p[0]-q[0]);const L=[];let left=n-have;for(const[,b]of I)if(slots(b)<=left){L.push(b);left-=slots(b)}return forkC=L.length?L:null}
 // from the top of the pile downwards, as many as the fork takes
 const L=[];let left=n-have;const pile=[best],seen=new Set(pile);for(let i=0;i<pile.length;i++)for(const o of K.above(pile[i]))if(!seen.has(o)&&Math.hypot(o.x-best.x,o.z-best.z)<1.5){seen.add(o);pile.push(o)}pile.sort((a,b)=>b.y1-a.y1);
 for(const c of pile){if(left<slots(c)||!ok(c)||K.above(c).some(o=>!L.includes(o)))continue;L.push(c);left-=slots(c)}return forkC=L.length?L:null}
function lift(){const L=forked(true);if(!L){no(cart.riders.reduce((s,r)=>s+slots(r.b),0)>=val('fork')?'The fork is full':'Push the fork up to a pile first');return}
 cart.slow=1/40;for(const[i,x,y,z,ry]of cart.stackUp(L.map(c=>c.ti))){const b=L[i];K.loosen(b);coop.claimBox(b);b.falling=false;b.inside=null;cart.ride(b,x,y,z,ry);b.own=0;N.send('cl',b.nid,x,y,z,ry)}cart.slow=0;forkC=null;play('hydra',.5,{r:1.3});play('iron',.4,{r:.7});creak(L[0].ti);tick('lifted',L.length)}
/** is a press within reach of the loaded cart, and which one? It has to point at it */
const tipAt=()=>{if(!cart.on||!cart.riders.length||!press.lv||!throat(G.S.lv))return null;const m=press.at(cart.z),dx=HX-cart.x,dz=m.z-cart.z,d=Math.hypot(dx,dz);return m.lv&&d<6&&(dx*-Math.sin(cart.yaw)+dz*-Math.cos(cart.yaw))/d>.72?m:null};
function tipIn(){const L=cart.riders.map(r=>r).sort((a,b)=>b.y-a.y).map(r=>r.b).filter(b=>!b.opened&&b.ti<throat(G.S.lv));if(!L.length){no('Too big for the throat of the press');return}
 L.forEach((b,i)=>{N.send('eb',b.nid,i);eatBox(b,i)});play('spring',.5);play('iron',.6,{r:.6});play('hydra',.5,{r:1.1});me.shake=.05;tick('tipped')}
/** whole crates in the press */
function eatBox(b,i=0){if(K.ids.get(b.nid)!==b)return;const u=K.unitsOf(b),h=b.T.s[1],p=b.b?b.b.translation():b,m0=press.at(p.z);if(N.lead){fks=known();const t=choose(b.ti);press.eat(u,u+(t?t.worth-1:0),m0);tick('eaten');if(b.ti===3)tick('gone3');if(t){meet(t,true);if(t.tier===3)tick('sunk')}}show.pop(HX,RIM_Y+.3,m0.z,u,false,'press'+m0.row);if(b===target)target=null;const m=K.single(K.models[b.ti][b.v].hi,K.matHi,b.tone);m.rotation.y=b.b?new THREE.Euler().setFromQuaternion(Q.copy(b.b.rotation()),'YXZ').y:0;m0.gulp(m,p.x,p.y,p.z,h,i*.14);if(b.ride)cart.riders.splice(cart.riders.findIndex(r=>r.b===b),1);b.ride=false;K.destroy(b)}
/** what got lost turns up again: in the press, or out of the pipe above the gate. How many could be given back */
function giveBack(n){if(press.lv){press.eat(n,n);return n}if(items.size>CAP-60)return 0;let g=0;for(let i=0;i<8&&n>0;i++){const t=n>=10?baleOf(10):randType(),it=spawnItem(t,{x:-1.7-(i%3)*.12,y:SP[1]-.12+(i%2)*.16,z:SP[2]+rnd(-.16,.16)},{x:rnd(-7,-4),y:rnd(0,1.5),z:rnd(-.8,1.6)});if(!it)break;n-=t.units;g+=t.units}if(g)from(-1.5,SP[2],()=>{play('air',.45);play('junkfall',.35,{at:.1})});if(g&&(!G.S.said.returns||Math.random()<.12)){G.S.said.returns=1;announce(line('returns'))}return g}
/** The very end must not hang on a piece that rolled where nobody gets to: when hardly anything is left and nothing has come down for
    two and a half minutes, what lies about loose comes out of the pipe above the gate, a few pieces a minute. Once a second, host only */
let lateT=0,lateN=-1;
function lastCall(){const left=QUOTA-G.S.count-pitU;if(left>300||left<=0||left!==lateN){lateN=left;lateT=0;return}if(++lateT<150)return;lateT=110;const P=[me,...[...coop.crew.values()].map(w=>({x:w.tx,z:w.tz}))];let i=0;
 for(const it of items){if(i>7)break;if(it.counted||it.box||it.belt||it.held||it.t.cube)continue;const p=it.b.translation();if(G.S.stat.time-(it.came??-999)<600||P.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<2.5))continue;it.came=G.S.stat.time;coop.claim(it);rouse(it);it.fix=false;it.far=null;it.b.setBodyType(R.RigidBodyType.Dynamic,true);it.b.setTranslation({x:-1.7-(i%3)*.12,y:SP[1]-.12+(i%2)*.16,z:SP[2]+rnd(-.16,.16)},true);it.b.setLinvel({x:rnd(-7,-4),y:rnd(0,1.5),z:rnd(-.8,1.6)},true);i++}
 if(i){from(-1.5,SP[2],()=>{play('air',.45);play('junkfall',.35,{at:.1})});announce(line('returns'))}}
/** the press has just been put up: whatever was in its place moves over */
function pressIn(news){for(const m of news)oneIn(m)}
function oneIn(m){cubeIm.get();const Z=m.z;if(m.inside(me.x,me.z,-.7)||m.near(me.x,me.z,.5)){me.x=-59.8;me.z=Z+1.2;me.y=0}if(!begun)return;const L=new Set();K.around(HX-1.6,-60.7,Z-1.6,Z+1.6,c=>{if(!c.cont)L.add(c)});for(const b of boxes)if(!b.cont&&!b.fix&&b.b&&b!==heldBox){const p=b.b.translation();if(m.near(p.x,p.z,.5))L.add(b)}let i=0;for(const c of L){if(c.fix||c.still)K.loosen(c);c.b.setTranslation({x:-58.6+(i%3)*1.4,y:.8+(i/3|0)*1.4,z:Z+(i%2?1:-1)*1.2},true);i++}if(cart.w&&m.near(cart.x,cart.z,1.2))cart.home();for(const it of items){const p=it.b.translation();if(!it.box&&!it.counted&&m.near(p.x,p.z,.1)&&!m.inside(p.x,p.z)&&coop.auth(it)&&!it.belt)it.b.setTranslation({x:-60.4,y:.4,z:p.z},true)}from(HX,Z,()=>{play('slam',.7,{r:.7});play('hydra',.5)});me.shake=.08}
function drop(it){longShot(it);N.send('dr',it.id);eyes.on('drop',it);eyes.on('in',N.id,uOf(it));guide.threw();if(it.t.relic)meet(it.t);dropped(it);const S=G.S;if(!S.said.pay){S.said.pay=1;setTimeout(()=>say(line('pay'),2),500)}}
const wOf=it=>it.w??it.t.units*rare(it.t);
function dropped(it){const was=pitN,p=it.b.translation();it.counted=true;pitN+=it.t.room||1;pitU+=uOf(it);pitW+=wOf(it);show.pop(p.x,RIM+.25,p.z,uOf(it));play('tally',.22,{r:.8+Math.min(pitN,60)*.006});
 if(was<val('depth')&&pitN>=val('depth')){redT=.4;if(fullSay<=0&&say(line('full'))){const n=G.S.said.full=(+G.S.said.full||0)+1;fullSay=Math.min(300,20*n*n)}}}
let paid=0,paidU=0,paidSum=0,payT=0;
/** every piece counts once: what falls in just as the sluice opens may belong to two computers for a moment, and both report it */
const paidIds=new Set(),payOnce=id=>{if(id==null)return true;if(paidIds.has(id)){paidIds.twice=(paidIds.twice||0)+1;return false}paidIds.add(id);if(paidIds.size>6000)paidIds.delete(paidIds.values().next().value);return true};
function pay(it){if(it.paid)return;it.paid=true;const w=wOf(it),u=uOf(it);if(!N.lead)N.tell(N.host,'pi',u,w,it.t.tier??-1,it.id);else if(!N.on||payOnce(it.id))credit(u,w,it.t.tier??-1)}
function credit(units,w,tier){const S=G.S,v=w,was=S.count;tick('pieces');if(tier===3)tick('sunk');S.count=Math.min(QUOTA,S.count+units);S.cash=Math.round((S.cash+v)*100)/100;eyes.on('count',was,S.count);paid++;paidU+=units;show.pop(PX,RIM+1.1,0,v,true,'pay');paidSum+=v;fx.ledFlash=.12;dirty=true;const n=performance.now();if(n-payT>45){payT=n;play('coin',.16,{r:.9+Math.min(paid,120)*.003,len:.4})}
 for(const[n,g]of AT)if(was<n&&S.count>=n&&!S.said[n]){S.said[n]=1;flush.line=line(g)}}
const recount=()=>{pitN=pitU=pitW=0;for(const it of items)if(it.counted){pitN+=it.t.room||1;pitU+=uOf(it);pitW+=wOf(it)}};
const paidOut=(u,s,b)=>{eyes.on('paid');log(`${fmt(u)} items delivered: +${usd(s)}${b?' (a full sluice)':''}`);play('register',.6);dirty=true};
/** a voice that everybody hears */
const announce=(s,k=1)=>{N.send('sy',s,k);return say(s,k)};
/** for everybody if this is the host's machine, else only here */
const aloud=g=>N.lead?announce(line(g)):say(line(g));
/** a word about a purchase: the first of each kind always, later ones now and then */
const thank=u=>{const S=G.S,l=S.lv[u.key],top=l===u.v.length-1,first=!S.said['b-'+u.key],own='buy'+u.key[0].toUpperCase()+u.key.slice(1),g=top?'maxed':first||Math.random()<.12?(LINES[own]?own:'buy'):Math.random()<.2?'buy':'';S.said['b-'+u.key]=1;if(g)setTimeout(()=>announce(line(g)),600)};let weak=0;
function gateKick(seen){gateT=1.3;if(!seen){tick('gate');tips.did('gate');N.send('gk')}from(-.5,0,()=>{play('gate',.55)});if(gateSay<=0){say(line('gate'));gateSay=9}}
let loadWas='';function step(dt){ // 60 Hz
 movePlayer(dt);if(playing){eyes.fast(dt);eyes.step(dt)}burstSay-=dt;team.step(dt,{lift:keys.KeyF||inp.lift,hand:!remote&&(keys.KeyC||inp.hand)});if(slide.on&&N.lead&&tallyN%30===0&&!slide.held()){slide.off();N.send('sl');play('iron',.6,{r:.6});log('The slide has lost its pile')}if(N.lead&&tallyN%4===0)for(const c of press.cranes)if(c.man){N.send('km',c.no,c.by,...[c.man.x,c.man.z,c.man.y].map(v=>+v.toFixed(3)));if((c.man.idle+=4/60)>25||c.by!==N.id&&!coop.crew.has(c.by))letCrane(c)}
 if(heldBox){carry(dt);if(N.on){weak=strong(heldBox)?0:weak+dt;if(weak>.6){weak=0;no('Too heavy for you alone');dropBox()}}}if(props.held){props.pre(dt);if(N.on&&props.held){weak=props.strong(props.held)?0:weak+dt;if(weak>.6){weak=0;no('Too heavy for you alone');props.drop()}}}hurl(dt);if(broom.on)sweep(dt);coop.pre();if(cart.w&&(cart.on||cart.by||cart.riders.length||tallyN%30===0))cart.put();belt.pre(dt);press.pre(dt);
 world.step();coop.post();{const[a,b]=props.post(dt);if(a)stirA=9;if(b)stirB=9}belt.post(dt);beltSay-=dt;press.step(dt);if(press.lv&&N.lead&&tallyN%30===0){const s=press.list.map(m=>m.load);if(s.join()!==loadWas){loadWas=s.join();N.send('pl',s)}}arm.step(dt,pitN>=val('depth')&&flush.t<=0&&!growing,flush.t>0,val('arm'),()=>{if(N.lead){doFlush();tick('arm')}});
 if(++tallyN%60===7&&N.lead)lastCall();if(tallyN%8===0){tally();for(const b of[...boxes]){if(!b.opened||b.todo.length||b.moving)continue;if(b.cont){if(b.cur<3){if(b.n<=b.full*.10&&b.popT>1.5&&coop.auth(b))advance(b)}else if(!b.n&&!b.empty){b.empty=true;if(coop.auth(b))tick('gone4')}}else if(!b.n&&b.popT>.5&&coop.auth(b)){if(b.ti===3)tick('gone3');vanish(b)}}}
 for(const b of[...boxes]){if(b.opened)b.popT+=dt;if(b.cont){if(b.moving)advance(b);if(b.opened&&!b.awake&&b.popT>.42){b.awake=true;wake(b)}continue}if(b.d0&&(--b.d0[2]<0||b.b.isSleeping()))rouse(b);if(b.fix||b.ride||b.held||!coop.auth(b))continue;const p=b.b.translation(),v=b.b.linvel(),hw=b.T.s[0]/2;
  if(b!==heldBox&&slide.on){const h=slide.at(p.x,p.z,.1),on=h!=null&&p.y>h&&p.y-b.T.s[1]/2<h+.3;if(on!==!!b.sl&&!b.opened){b.sl=on;b.b.setEnabledRotations(on,true,on,true);if(on){eyes.on('slidebox');b.b.setLinearDamping(.02);from(p.x,p.z,()=>play('iron',.3,{r:.8}))}else{b.b.setLinearDamping(.25);b.b.setRotation(TQ.setFromAxisAngle(UPV,new THREE.Euler().setFromQuaternion(Q.copy(b.b.rotation()),'YXZ').y),true);b.b.setAngvel({x:0,y:0,z:0},true)}}if(on)b.idle=0}
  if(b!==heldBox){const dv=v.y-(b.vyp||0);if(b.tossed&&dv>1.6){if(cart.w&&!b.opened&&cart.inside(p.x,p.z,.02)&&(b.vyp||0)<-2&&cart.adopt(b)){b.tossed=0;b.own=0;const r=cart.riders.at(-1);N.send('cl',b.nid,r.x,r.y,r.z,r.ry);eyes.on('cartcatch');tick('caught');from(p.x,p.z,()=>{crash(b.ti,.8);play('iron',.4,{r:.7})});continue}if((b.vyp||0)<-BREAK&&dv>BREAK*.75&&brittle(b)){shatter(b);continue}}
   if(dv>1.6){from(p.x,p.z,()=>{crash(b.ti,clamp(dv/6,.15,1.2))});if(b.ti>1){me.shake=Math.max(me.shake,clamp(dv*.02*b.ti,0,.14)*clamp(6/Math.hypot(p.x-me.x,p.z-me.z),0,1))}if(dv>3)burst(p.x,p.y-b.T.s[1]/2+.05,p.z,10+b.ti*8,'#6a5d48',1.4,.7,1)}b.vyp=v.y;
   if(b.falling&&v.y<-1.5&&Math.abs(p.x-me.x)<hw+.25&&Math.abs(p.z-me.z)<b.T.s[2]/2+.25&&p.y-b.T.s[1]/2<me.y+1.95&&p.y>me.y+.6){b.falling=false;const a=Math.atan2(me.x-p.x,me.z-p.z);if(!knock(Math.sin(a),Math.cos(a),clamp(.8+b.ti*.12,.8,1.4))){me.vx=Math.sin(a)*7;me.vz=Math.cos(a)*7;me.shake=.3;me.dv-=3;play('punch',.8);play('thud',.8)}{const s=eyes.on('crush',b);if(gateSay<=0){if(!s)say(line('crush'));gateSay=12}}}
   if(!b.inside&&v.x*v.x+v.y*v.y+v.z*v.z<.012){if(++b.idle>40){b.idle=20;if(!b.opened&&cart.w&&!cart.by&&cart.adopt(b)){b.own=0;const r=cart.riders.at(-1);N.send('cl',b.nid,r.x,r.y,r.z,r.ry);continue}if(K.stands(b)){if(N.on){const p=b.b.translation(),q=b.b.rotation();N.send('se',b.nid,...[p.x,p.y,p.z,q.x,q.y,q.z,q.w].map(v=>Math.round(v*1000)));b.own=0}b.tossed=0;K.settle(b);eyes.on('rest',b);continue}}}else b.idle=0}
  if(p.x+hw>-.12&&Math.abs(p.z)<2.6&&p.x<2){if(heldBox===b){dropBox();me.vx=-9;me.vy=3;me.shake=.15}b.b.setTranslation({x:-.25-hw,y:p.y,z:p.z},true);b.b.setLinvel({x:-8,y:3.4,z:rnd(-2,2)},true);gateKick()}
  else if(p.x>.4||p.y<-3||p.x<XW+.3||Math.abs(p.z)>21.7){if(heldBox===b)dropBox();b.b.setTranslation({x:clamp(p.x,XW+2,-4),y:2,z:clamp(p.z,-11,11)},true);b.b.setLinvel({x:0,y:0,z:0},true)}
  }
 for(const s of[...springs])if((s[1]-=dt)<=0){springs.splice(springs.indexOf(s),1);if(boxes.has(s[0])&&s[0].b)unspring(s[0])}
 tips.step(dt);guide.step(dt);if(N.lead){phone.step(dt);G.S.stat.time=(G.S.stat.time||0)+dt}else phone.clock(dt);
 K.stepPanels(dt,spark);if(N.lead&&begun&&flush.t<=0)books.step(dt);
 const cap=val('depth');
 for(const it of[...items]){if(it.belt){if(belt.pace){const x=it.b.translation().x;if(x<.3){if(Math.abs(x-me.x)<11)stirA=Math.max(stirA,2)}else stirB=Math.max(stirB,2)}continue}if(it.d0&&(--it.d0[2]<0||it.box&&it.box===heldBox||it.b.isSleeping()))rouse(it);const p=it.b.translation();if(!coop.auth(it)){it.py=p.y;if(p.x<.3)stirA=Math.max(stirA,it.tp?9:0);else stirB=Math.max(stirB,it.tp?9:0);continue}const v=it.b.linvel(),sp2=v.x*v.x+v.y*v.y+v.z*v.z;if(sp2>150){const k=11/Math.sqrt(sp2);it.b.setLinvel({x:v.x*k,y:v.y*k,z:v.z*k},true)}
  if(!it.b.isSleeping()){if(p.x<.3)stirA=9;if(p.x>-.3)stirB=9;const dv=v.y-it.vy;if(dv>2.2)hit(it.t,dv/9,p);if(dv>1.2&&it.far!=null&&!inShaft(p.x,p.z,-.35))it.lost=true;it.vy=v.y}
  if(inShaft(p.x,p.z)){if(!it.counted&&p.y<LY&&it.py>=LY-.6){if(pitN<cap&&flush.t<=0)drop(it);else if(flush.t<=0){it.b.setLinvel({x:rnd(-5,-3.4),y:rnd(5.5,7),z:rnd(-1.5,1.5)},true);redT=.5;play('spring',.2,{len:.4});play('deny',.12);if(fullSay<=0&&say(line('full')))fullSay=25}}
   if(flush.drop&&flush.t>.6&&p.y<.3){const m=it.b.mass()*dt;it.b.applyImpulse({x:-(p.x-PX)*3*m,y:-9*m,z:-p.z*3*m},true)}}
  if(it.counted&&!it.fix&&flush.t<=0&&!growing&&p.y<-.2){it.q=v.x*v.x+v.y*v.y+v.z*v.z<.12?(it.q||0)+1:0;if(it.q>35){it.fix=true;it.b.setBodyType(R.RigidBodyType.Fixed,false)}}
  if(flush.t>0&&p.y<-depth-.7&&inShaft(p.x,p.z,-.2))pay(it);
  // thin things sometimes slip through the closed hatch: back on top of it
  if(it.counted&&flush.t<=0&&!growing&&p.y<-depth-.3&&it.b.isDynamic()){it.b.setTranslation({x:PX+(p.x-PX)*.5,y:-depth+it.t.R+.1,z:p.z*.5},true);it.b.setLinvel({x:0,y:0,z:0},true)}
  // nothing sinks into the floor
  if(!it.counted&&p.y<-.15&&p.y>-2&&!inShaft(p.x,p.z,-.4)&&it.b.isDynamic()){it.b.setTranslation({x:p.x,y:it.t.R+.04,z:p.z},true);it.b.setLinvel({x:0,y:0,z:0},true)}
  it.py=p.y;if(p.y<-11||p.y>30||p.x>XE+.6||p.x<XW-.6||Math.abs(p.z)>22.6){if(!it.counted&&flush.t<=0&&p.y>-1)it.b.setTranslation({x:3.2,y:1,z:0},true);else killItem(it)}}
 if(flush.jam>0&&flush.t<=3.3){const was=flush.jam;flush.jam=Math.max(.001,was-dt);if(was===32){me.shake=.16;from(PX,0,()=>{play('slam',.9,{r:.75});play('boom',.6)});if(N.lead)announce(line('clog'),2)}leafA=.13+.02*Math.sin(flush.jam*23)*(Math.sin(flush.jam*2.1)>0?1:0);if(Math.floor(was/1.5)!==Math.floor(flush.jam/1.5))from(PX,0,()=>{play('groan',.4,{r:rnd(.5,.75),len:1.3});play('iron',.4,{r:.6})});
  if(inShaft(me.x,me.z)&&me.y<-.3){if((me.inPit+=dt)>.8)unjam(true)}else if(flush.jam<=.001&&N.lead)unjam(false)}
 else if(flush.t>0){const fk=val('flush')/100;flush.t-=dt*fk;const T=flush.t;if(T<3.55&&T>.75)leafA=Math.min(1,leafA+dt*1.5*fk);else if(T<=.75)leafA=Math.max(0,leafA-dt*1.5*fk);
  if(!flush.drop&&T<3.2){flush.drop=true;world.removeCollider(hatchCol,true);hatchCol=null;me.shake=.12;thaw();props.wake()}
  if(T>.8&&T<3.6)for(let i=0;i<2;i++){const a=rnd(0,TAU),r=PR*rnd(.7,.98);puff(PX+Math.cos(a)*r,-depth*rnd(.2,1),Math.sin(a)*r,-Math.cos(a)*1.2,rnd(.4,1.8),-Math.sin(a)*1.2,.9,pick(['#3a3b3b','#4a4742','#2e2c29']),1)}
  if(T<=0){for(const it of[...items]){const p=it.b.translation();if(coop.auth(it)&&p.y<-depth-.05&&inShaft(p.x,p.z,-.1)){pay(it);killItem(it)}}if(paid){if(flush.brim)tick('full');N.send('pd',paidU,paidSum,!!flush.brim);paidOut(paidU,paidSum,flush.brim);save()}recount();setHatch();flush.after=2.4;from(PX,0,()=>{play('slam',.9,{r:.65});play('boom',.7,{at:.02})});if(N.lead&&G.S.count>=QUOTA&&!G.S.said.done){G.S.said.done=1;endT=9;N.send('en');save()}const nr=N.lead&&eyes.tally();if(flush.line){announce(flush.line,2);flush.line=null}else if(nr)announce(nr,2);else if(N.lead&&flush.brim&&Math.random()<.6)announce(line('brim'));else if(N.lead&&Math.random()<.45)announce(line('flush'));paid=paidU=paidSum=0}}
 else leafA=Math.max(0,leafA-dt*1.5);
 if(growing&&flush.t<=0){const g=DEPTHS[G.S.lv.depth];depth=Math.min(g,depth+dt*1.3);setHatch();props.wake();me.shake=Math.max(me.shake,.02);if(depth>=g)growing=false}
 flush.after=Math.max(0,(flush.after||0)-dt);
}

/* ============ FRAME ============ */
const col=new THREE.Color();let dirty=true,begun=false,fr=0;
let dueT='';const hud=()=>{show.write($('cnt'),fmt(G.S.count),` <small>/ ${fmt(QUOTA)}</small>`);show.write($('cash'),usd(G.S.cash));{const m=waiting(),s=m?`<b>${usd(m)}</b> to collect at the achievements`:'';if(s!==dueT)$('due').innerHTML=dueT=s}drawLed();drawAwards()};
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
const lampF=LAMPS.map(()=>1);function lamps(dt,now){const P=U.lampP.value,k=U.lampK.value;const fl=Math.sin(time*2.1)+Math.sin(time*5.3)>1.35?(Math.random()<.5?.15:1):1;W.lampBad.color.copy(W.lampM.color).multiplyScalar(fl);W.reflBad.color.copy(W.reflM.color).multiplyScalar(fl);
 LAMPS.forEach((l,i)=>{lampF[i]=l.bad?fl:1;P[i].set(l.x,l.y,l.z,l.I*lampF[i]);if(l.bad)l.c.material.uniforms.o.value=.11*fl});k.fill(1);press.cranes.forEach((c,i)=>{const l=c.lamp;if(P[LAMPS.length+i])l?P[LAMPS.length+i].set(...l):P[LAMPS.length+i].set(0,-99,0,0)});
 const d=i=>Math.hypot(LAMPS[i].x-cam.position.x,LAMPS[i].z-cam.position.z)-(W.nearL.some(l=>l.id2===i)?1:0),want=LAMPS.map((_,i)=>i).sort((a,b)=>d(a)-d(b)).slice(0,2);
 for(const l of W.nearL){const keep=want.includes(l.id2)&&!W.nearL.some(o=>o!==l&&o.id2===l.id2);if(!keep){l.w=now?0:Math.max(0,l.w-dt*3);if(l.w<=0){const n=want.find(i=>!W.nearL.some(o=>o.id2===i));if(n!=null){l.id2=n;const a=LAMPS[n];l.position.set(a.x,a.y,a.z);l.target.position.set(a.x,0,a.z);l.target.updateMatrixWorld();l.shadow.needsUpdate=true;l.fresh=2}}}else if(l.fresh>0){l.fresh--;l.shadow.needsUpdate=true}else l.w=Math.min(1,l.w+dt*3);if(now)l.w=1;if(l.id2>=0){l.intensity=LAMPS[l.id2].I*lampF[l.id2]*l.w;k[l.id2]=1-l.w}}}
/* the building is never quite quiet: something far off creaks, drips, drops or walks about upstairs */
/** when nothing happens for long he complains, and now and then he just talks */
let idleT=0,talkT=rnd(150,240),idleN=0;const smallTalk=dt=>{if(!N.lead||G.S.count<20)return;if(pitN!==idleN){idleN=pitN;idleT=0}idleT+=dt;talkT-=dt;if(sayT>0||quiet<12||flush.t>0)return;if(idleT>170){idleT=0;talkT=Math.max(talkT,70);announce(line('idle'),0)}else if(talkT<=0){talkT=rnd(160,300);announce(eyes.chat()||line('chat'),0)}};
let ambT=9;const ODD=[()=>play('groan',.5,{r:rnd(.45,.7)}),()=>{const n=2+Math.random()*3|0;for(let i=0;i<n;i++)play('drip',.35,{at:i*rnd(.9,1.6)})},()=>{play('gong',.6,{r:rnd(.55,.8)});if(Math.random()<.4)play('junkfall',.3,{at:.5})},()=>{for(let i=0;i<7;i++)play('step',.5,{r:.6,lp:420,at:i*.56})},()=>{for(let i=0;i<3;i++)play('metal',.25,{r:.7,at:i*.36})},()=>play('rumble',.5,{len:rnd(3,5)}),()=>{play('crate',.5,{r:.7});play('plank',.4,{r:.8,at:.15})},()=>play('ring',.16,{lp:1500})];
const badLamp=LAMPS.find(l=>l.bad),cartWas={x:0,z:0,v:0};
/** the sounds that never stop: air in the ducts, wind on the roof, the pump of the sluice, a dying lamp, the cart */
const ambience=dt=>{const side=ss(-2.5,1.5,me.x);hum('hall',.075*(1-side*.6),1,{soft:.5});hum('wind',.03*(1-side*.8)*(.6+.4*Math.sin(time*.11)),1,{soft:.8});hum('room',.012+.055*side,1,{soft:.5});from(PX,0,()=>hum('pump',.10,flush.t>0?1.25:1,{wet:.2}));if(badLamp)from(badLamp.x,badLamp.z,k=>hum('lamp',k>.35?.5*(k-.35)*(lampF[LAMPS.indexOf(badLamp)]<1?2:1):0));
 const v=Math.min(6,Math.hypot(cart.x-cartWas.x,cart.z-cartWas.z)/Math.max(dt,1e-3));cartWas.x=cart.x;cartWas.z=cart.z;cartWas.v+=((v||0)-cartWas.v)*(1-Math.exp(-dt*9));const c=cartWas.v<.08?0:Math.min(1,cartWas.v/3.5);from(cart.x,cart.z,()=>{hum('roll',c*.9,.7+c*.6,{wet:.1});hum('rattle',c*(.10+.03*cart.riders.length),.75+c*.4)});
 from(PX,0,()=>hum('grind',flush.t>0&&(flush.t<3.55&&flush.t>2.9||flush.t<.75)||flush.jam>0||growing?.5:0,flush.jam>0?.55:.8,{wet:.3}));{let x=clamp(me.x,-62,5),z=0;if(belt.lines>1&&me.x<-3&&me.z*(belt.lines>2?Math.sign(me.z):-1)>5.5)z=Math.sign(me.z)*11.1;from(x,z,()=>{hum('belt',belt.pace?.10+.05*Math.min(2,belt.pace):0,.55+.25*belt.pace,{of:'roll',wet:.15});hum('beltm',belt.pace?.05:0,1.25,{of:'pump',wet:.15})})}smallTalk(dt);
 {const w=broom.kind&&broom.busy?me:[...coop.crew.values()].find(w=>w.fl&64&&w.fl&128);from(w?w.x:me.x,w?w.z:me.z,()=>{hum('blow',w?.20:0,2.1,{of:'wind',wet:.12});hum('blowm',w?.16:0,2.6,{of:'pump',wet:.12})})}
 if((ambT-=dt)>0)return;ambT=rnd(13,38);const a=rnd(0,TAU),r=rnd(9,16);from(me.x<0?Math.min(-1,me.x+Math.cos(a)*r):me.x+Math.cos(a)*r,me.z+Math.sin(a)*r,()=>pick(ODD)(),.24)};
let jobS='',endT=0,fullT=0,allT=0;
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
/** the lines under the counter: a clogged sluice, a ringing telephone, the advice from the office */
function notes(dt){memoT-=dt;fullT=pitN>=val('depth')&&flush.t<=0&&!flush.jam&&!G.S.lv.arm&&me.x>0?fullT+dt:0;allT=pitU>0&&G.S.count<QUOTA&&G.S.count+pitU>=QUOTA&&flush.t<=0&&!flush.jam?allT+dt:0;const q=(flush.jam>0&&flush.t<=3.3?`<b>The sluice is clogged</b><span>${coop.crew.size?'Jump in, or shove somebody in':'Jump in to set it free'}</span>`:'')+(phone.ringing>0?'<b>The office is calling</b><span>The telephone hangs next to the gate</span>':memoT>0?`<b>The office says</b><span>${memo}</span>`:allT>18?'<b>That is all of it</b><span>One million items are in the sluice. Press the red button</span>':fullT>.3?'<b>The sluice is full</b><span>Press the red button before you throw in more</span>':guide.text());if(q!==jobS)$('job').innerHTML=jobS=q}
/** the quota is met: the time card */
const wasOn=t=>{const h=Math.floor(t/3600),m=Math.round(t%3600/60);return h?`${h} h ${m} min`:`${m} min`};
function timeCard(){const s=G.S.stat,n=k=>fmt(s[k]||0),R=[['Time on shift',wasOn(s.time||0)],['Items delivered',fmt(G.S.count)],['Cubes pressed',n('cubes')],['Crates opened',n('open')],['Special finds',`${have()} of ${relics.length}`],['Achievements',`${AWARDS.reduce((n,a)=>n+reached(a),0)} of ${AWARDS.reduce((n,a)=>n+a.goals.length,0)}`],['Long shots',n('long')],['Calls from the office',n('calls')],['Times flushed',n('flushed')],['Pay still owed to you','Under review']];
 $('card2').innerHTML=R.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');pause();$('menu').hidden=true;$('end').hidden=false}
let stirA=9,stirB=9,staOn=false,awardT=1;
function draw(dt){
 time+=dt;U.time.value=time;const S=G.S;me.shake*=Math.exp(-dt*7);me.soot=Math.max(0,me.soot-dt*.45);$('soot').style.opacity=me.soot*.55;
 me.eye+=((me.sit?1.24:1.62)-me.eye)*(1-Math.exp(-dt*13));{const n=Math.ceil(dt/.008);for(let i=0;i<n;i++){const h=dt/n;me.dv+=(-me.dip*190-me.dv*17)*h;me.dip+=me.dv*h}me.dip=clamp(me.dip,-.22,.1)}
 const by=Math.sin(me.bob)*.032;cam.position.set(me.x+Math.cos(me.yaw)*Math.cos(me.bob)*.012+rnd(-1,1)*me.shake*.4,me.y+me.eye+me.dip-Math.abs(by)+rnd(-1,1)*me.shake*.4,me.z);if(!begun){cam.position.set(-7.4,2.5,.5);cam.rotation.set(-.05,HP-.02+Math.sin(time*.12)*.09,0)}else cam.rotation.set(me.pitch+rnd(-1,1)*me.shake*.1,me.yaw,Math.sin(me.bob)*.0035);if(me.down&&begun)faint(dt);if(cctv.view>=0)cctv.pose(cctv.view,cam);if(window.kvota?.free)window.kvota.free(cam);cam.updateMatrixWorld();
 im_n=fm_n=qm_n=0;for(const t of bales)t.nn=t.nf=0;for(const it of items){const p=it.b.translation(),q=it.b.rotation();MX.compose(V.set(p.x,p.y,p.z),Q.set(q.x,q.y,q.z,q.w),ONE);putItem(it.t,MX,V.distanceToSquared(cam.position)>(it.box?5:12))}
 drawBoxes(dt);props.draw();belt.draw(dt,time);arm.draw(dt,time,cam.position,watch);if(begun)coop.draw(dt,cam,putItem);if(begun&&cctv.view<0){basket.step(dt,cam,me.yaw,me.pitch,!!lifted()||cart.on||broom.on||!!me.down&&me.down.up<.7);basket.taped=G.S.lv.tape;basket.draw(putItem,cam);pole.draw(dt,cam);broom.draw(dt,cam,me,!!prying);drawCrow(dt)}else pole.g.visible=broom.head.visible=basket.g.visible=crow.visible=false;for(const t of bales)flushBale(t);cubeIm.flush();press.draw(dt,time);show.sum('pit',PX,RIM+1.75,0,pitU,'in the sluice');for(const m of press.list)if(m.lv)show.sum('press'+m.row,HX,RIM_Y+1.25,m.z,m.load,'in the press');show.draw(dt);for(let i=im_n;i<im_last;i++)im.setVisibleAt(i,false);im_last=im_n;for(let i=fm_n;i<fm_last;i++)fm.setVisibleAt(i,false);fm_last=fm_n;for(let i=qm_n;i<qm_last;i++)qm.setVisibleAt(i,false);qm_last=qm_n;
 W.liven(time,Math.min(dt,.05),{flush:flush.t>0,pit:Math.min(1,pitN/val('depth')),quota:G.S.count/QUOTA});
 {const e=leafA*leafA*(3-2*leafA);for(const b of W.blades)b.position.x=e*(PR+.25);W.iris.rotation.y=e*.6}
 for(const a of W.amber)a.material.emissiveIntensity=flush.t>0?7*(.5+.5*Math.sin(time*16)):.12;
 {const f=pitN/val('depth')*W.GN,fu=pitN>=val('depth');if(f!==W.gauge.f||fu){W.gauge.f=f;for(let i=0;i<W.GN;i++)W.gauge.setColorAt(i,i<f?(fu?(Math.sin(time*9)>0?col.setRGB(3,.25,.08):col.setRGB(.2,.02,.01)):f>W.GN*.75?col.setRGB(1.5,.62,.05):col.setRGB(.15,1.3,.35)):col.setRGB(.035,.045,.04));W.gauge.instanceColor.needsUpdate=true}}
 for(let i=0;i<PN;i++){const q=pt[i];if(q.t>0){q.t-=dt;q.vy-=q.g*dt;pP[i*3]+=q.vx*dt;pP[i*3+1]+=q.vy*dt;pP[i*3+2]+=q.vz*dt;if(q.t<=0)pP[i*3+1]=-99}}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
 {const c=cam.position,w=16;for(let i=0;i<DN;i++){const k=i*3;dustP[k]+=Math.sin(time*.3+i)*dt*.05;dustP[k+1]-=dt*.03;for(let a=0;a<3;a++){const o=c.getComponent(a)-w/2;dustP[k+a]=o+(((dustP[k+a]-o)%w)+w)%w}}dust.geometry.attributes.position.needsUpdate=true}
 // the cameras follow whoever is working
 people.length=0;if(begun){eyeAt.x=me.x;eyeAt.y=me.y;eyeAt.z=me.z;people.push(eyeAt)}for(const w of coop.crew.values())people.push(w);onAir(dt);cctv.draw(dt,time,people);{const s=me.sit?me.yaw:[...coop.crew.values()].find(w=>w.fl&1024)?.yaw,c=W.office.chair.rotation;if(s!=null){const d=((s+Math.PI-c.y+Math.PI)%TAU+TAU)%TAU-Math.PI;c.y+=d*(1-Math.exp(-dt*7))}}
 lamps(dt,jump);jump=false;K.redraw();if(playing&&!window.kvota?.blind)cctv.feed(cctv.view<0?cctv.near(me.x,me.z,fwd):cctv.list[cctv.view].name==='MONITORING'?.3:0,(touch?6:3)+ql*2);
 {let n=null,bd=100;for(const c of W.conts)if(c.e.opened){const d=(c.x-cam.position.x)**2+(c.z-cam.position.z)**2;if(d<bd){bd=d;n=c}}if(n&&W.contL.at!==n){W.contL.at=n;W.contL.intensity=0}if(n){const[a,b]=n.W3(n.e.empty?-1.6:clamp(-3.6+1.445*(n.e.cur||0),-3.9,1.2),0);W.contL.position.set(a,2.25,b)}if(within(cam.position.x,cam.position.z,2)){if(W.contL.at!==office){W.contL.at=office;W.contL.intensity=0;W.contL.position.set(13.25,1.55,7.10)}n=office}else if(W.contL.at===office)W.contL.at=null;W.contL.intensity+=((n?n===office?1.3:7:0)-W.contL.intensity)*(1-Math.exp(-dt*4))}
 gateT=Math.max(0,gateT-dt);gateSay-=dt;fullSay-=dt;bonkT-=dt;const al=gateT>0;W.siren.intensity=al?70*(.5+.5*Math.sin(time*22)):0;W.beacon.material.emissiveIntensity=al?6*(.5+.5*Math.sin(time*22)):.1;W.curtain.material.uniforms.c.value.set(al?0xff3010:0x57b8ff);W.curtain.material.uniforms.o.value=al?.45:.055;W.curtDots.color.setRGB(...(al?[4,.3,.1]:[.5,1.6,3.2]));
 redT=Math.max(0,redT-dt);const full=pitN>=val('depth')||redT>0;
 {const pr=flush.t>3.5?.034:0;W.btn.material.emissiveIntensity=full?1.4+Math.sin(time*9)*1.2:.30;W.btn.position.set(W.btnPos.x+Math.sin(W.btnTilt)*pr,W.btnPos.y-Math.cos(W.btnTilt)*pr,W.btnPos.z)}
 const g=flush.after>0?Math.min(1,flush.after)*(.7+.3*Math.sin(time*31)):flush.t>0?.25:0;W.glow.intensity+=(g*60-W.glow.intensity)*(1-Math.exp(-dt*6));W.glow.position.y=-Math.min(depth,1.2)+.2;if(flush.after>1.2)me.shake=Math.max(me.shake,.018);
 const wasF=fx.ledFlash>0;fx.ledFlash-=dt;hudT-=dt;if((dirty||wasF&&fx.ledFlash<=0)&&hudT<=0){hudT=.08;dirty=false;hud()}
 // the stamina bar only shows while you run (red when you are out of breath and still trying)
 {const on=playing&&(me.run||me.spent&&(keys.ShiftLeft||keys.ShiftRight));if(on!==staOn){staOn=on;$('sta').style.opacity=on?1:0}if(on){$('sta').firstElementChild.style.width=me.sta*100+'%';$('sta').className=me.spent?'out':''}const f=cctv.view>=0?62:me.lean?SET.fov*.46:SET.fov+(me.run&&Math.hypot(me.vx,me.vz)>5?6:0);if(Math.abs(cam.fov-f)>.05){cam.fov+=(f-cam.fov)*(1-Math.exp(-dt*7));cam.updateProjectionMatrix()}}
 if(sayT>0){if((sayT=(sayEnd-performance.now())/1000)<=0){$('say').style.opacity=0;if(sayQ.length)setTimeout(()=>{if(sayT<=0&&sayQ.length)say(sayQ.shift(),2)},700)}}else quiet+=dt;if((saveT-=dt)<0){saveT=4;if(begun)keep()}
 phone.draw(dt,time);guide.draw(dt,cam);
 if(playing){ambience(dt);notes(dt);if(endT>0&&(endT-=dt)<=0)timeCard();showCards(dt);if((awardT-=dt)<=0){awardT=.7;if(N.lead)for(const a of check()){const n=reached(a),c=['Achievement',a.title,`${wording(a,n-1)}. ${usd(due(a))} to collect`,2];card(...c);N.send('cd',...c);dirty=true;if(!G.S.said.award||Math.random()<.14){G.S.said.award=1;announce(line('award'))}}drawAwards()}
  // special things catch the light, so that they can be spotted in a heap
  for(const it of items)if(it.t.relic&&!it.counted&&(!it.box||it.box.opened)&&Math.random()<dt*2.2){const p=it.b.translation();if((p.x-cam.position.x)**2+(p.z-cam.position.z)**2<64)puff(p.x+rnd(-1,1)*it.t.half[0]*.8,p.y+it.t.R*rnd(.2,.8),p.z+rnd(-1,1)*it.t.half[2]*.8,0,.10,0,.55,['#ffffff','#9fd4ff','#dcb0ff','#ffd060'][it.t.tier],0)}
  slide.draw(dt);hunter.draw(dt);if(cctv.view<0)aim();else{target=null;lookShop();lookAward();markAward(-1)}drawShops(cam.position);const t=hint();if(t!==lastTip){$('tip').innerHTML=lastTip=t}bubble();const hd=`<p><b>${lifted()?'1':held.length}</b><i>/ ${heldBox?'1 crate':props.held?'1 '+props.held.word.toLowerCase():val('carry')+' in basket'+(held.some(h=>h.t.units>1)?` (${fmt(held.reduce((n,h)=>n+h.t.units,0))} items)`:'')}</i></p><p><b>${Math.min(pitN,val('depth'))}</b><i>/ ${val('depth')} in sluice${pitU>pitN?` (${fmt(pitU)} items)`:''}</i></p>`;if(hd!==lastHand)$('hands').innerHTML=lastHand=hd}
 // shadow maps are redrawn often only while something in their light moves
 fr++;if(heldBox||prying||K.going.length||cart.on&&Math.abs(me.vx)+Math.abs(me.vz)>.1||K.panels.some(p=>p.end||p.t<4))stirA=9;for(const b of boxes)if(b.cont?b.opened&&b.popT<4:!b.fix&&!b.ride&&!b.b.isSleeping())stirA=9;if(flush.t>0||flush.after>0)stirB=9;stirA--;stirB--;
 shad.forEach((l,i)=>{const hot=(i<2?stirA:stirB)>0,n=hot?3:held.length?9:45;if((fr+i*(hot?1:held.length?3:15))%n===0)l.shadow.needsUpdate=true});
 if(!window.kvota?.blind)comp?comp.render(dt):ren.render(scene,cam)}
if(!touch){const rt=new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType});comp=new EffectComposer(ren,rt);ao=new N8AOPass(scene,cam,innerWidth,innerHeight);ao.beautyRenderTarget.samples=4;Object.assign(ao.configuration,{aoRadius:.55,distanceFalloff:.6,intensity:1.9,gammaCorrection:false,halfRes:true,color:new THREE.Color(0,0,0)});ao.setQualityMode('Medium');comp.addPass(ao);const bl=new UnrealBloomPass(new THREE.Vector2(innerWidth/2,innerHeight/2),.30,.75,1),hp=bl.materialHighPassFilter;
 // one polished pot catching a lamp must not blind the whole screen, and one pixel that is no number must not grow into a black patch
 hp.fragmentShader=hp.fragmentShader.replace(/(vec4 texel = [^;]+;)/,'$1 if(!(texel.r+texel.g+texel.b<1e6))texel=vec4(0.,0.,0.,1.);texel.rgb*=min(1.,10./max(1e-4,max(texel.r,max(texel.g,texel.b))));');comp.addPass(bl);comp.addPass(new OutputPass());size()}
// if the machine struggles, step down to a simpler picture
let slow=0,ql=0;const adapt=ms=>{if(ms>200)return;slow=ms>24?slow+1:Math.max(0,slow-1);if(slow>70&&ql<5){slow=0;ql++;K.setLod(ql<3?8:6);if(ql===1&&ao){ao.setQualityMode('Performance')}else if(ql===2&&comp){comp.dispose();comp=ao=null}else ren.setPixelRatio(Math.max(.6,ren.getPixelRatio()*.8));size()}};
function frame(n){if(playing)adapt(n-prev);const dt=clamp((n-prev)/1000,0,.05)*(window.kvota?.speed??1);prev=n;if(playing||N.on){if(playing)use(dt);opening(dt);acc+=dt;while(acc>=1/60){step(1/60);acc-=1/60}}draw(dt);requestAnimationFrame(frame)}

/* ============ INPUT ============ */
/** what is in the basket and in the sluice is still there after a break */
const keep=()=>{if(N.guest)return;const S=G.S;S.at=Date.now();S.bag=held.map(h=>h.t.id);S.pit=flush.t>0&&!flush.jam?[]:[...items].filter(i=>i.counted).map(i=>i.t.cube?[i.t.id,i.u,i.w]:[i.t.id]);S.props=props.state();save()};
const restore=()=>{const S=G.S,C=val('depth');props.load(S.props);for(const id of(S.bag||[]).slice(0,val('carry')))if(all[id])basket.add(all[id],V.copy(cam.position),Q.random());(S.pit||[]).slice(0,C).forEach(([id,cu,cw],i)=>{if(pitN>=C)return;const t=all[id];if(!t||isCr(id))return;const a=i*2.4,r=Math.min(PR-.12-t.R,.25+(i*.618%1)*(PR-.65)),it=spawnItem(t,{x:PX+Math.cos(a)*r,y:-depth+Math.max(.25,t.R+.08)+(i/15|0)*Math.min(.16,(depth-.5)/Math.ceil(C/15)),z:Math.sin(a)*r},{x:0,y:0,z:0},undefined,undefined,{u:cu,w:cw});if(!it)return;it.counted=true;pitN+=t.room||1;pitU+=uOf(it);pitW+=wOf(it)});dirty=true};
let wasBack=false,settled=false,left=0;/** once, before the first step: what was in the basket and in the sluice, and an exact count */
const moveIn=()=>{if(settled)return;settled=true;restore();books.settle();eyes.begin();guide.begin()};
const start=()=>{if(playing)return;audio();if(!begun&&!N.guest)moveIn();const away=left?(performance.now()-left)/1000:0;left=0;$('end').hidden=true;playing=begun=true;$('menu').hidden=true;$('hud').hidden=false;prev=performance.now();if(!touch){try{const p=$('c').requestPointerLock();p?.catch?.(()=>{})}catch{}}if(!G.S.said.start){G.S.said.start=1;setTimeout(()=>say(line('start'),2),900)}else if(!wasBack&&!N.guest){wasBack=true;setTimeout(()=>{if(!eyes.back())say(line('back'))},900)}wasBack=true;if(away)eyes.on('resume',away)};
/* ============ PLAYING TOGETHER ============ */
let pointT=-9;/** G: this crate, or this spot; twice in a row: watch out */
const point=()=>{cam.getWorldDirection(fwd);Object.assign(ray.origin,cam.position);Object.assign(ray.dir,fwd);const now=performance.now(),h=world.castRay(ray,60,true,undefined,0x00010001,mCol,heldBox?.b),d=h?h.timeOfImpact:25,e=h&&ents.get(h.collider.handle),warn=now-pointT<650,box=!warn&&e?.kind==='box'&&!e.cont&&!e.opened?e:null;pointT=warn?-9:now;if(coop.point(V.copy(fwd).multiplyScalar(d).add(cam.position),warn?2:box?0:1,box)){eyes.on('point',warn?2:box?0:1,V,!h);play(warn?'alarm':'snap',warn?.18:.5,warn?{len:.5}:{})}else if(!N.on)no('There is nobody here to show it to')};
const slide=makeSlide(scene);/** what the foot of the slide stands on */
const footing=(x,z)=>press.near(x,z,-.1)&&press.inside(x,z,.1)?RIM_Y+.22:cart.w&&cart.inside(x,z,.05)?Math.max(.44,...cart.riders.map(()=>.44)):belt.on(x,z)?belt.top(x):0;
const doR=()=>{if(me.down||me.sit||remote||lifted()||cart.on||me.hang)return;if(slide.near(me.x,me.y,me.z)){slide.off();N.send('sl');play('iron',.4);play('wood',.3);return}const s=slide.plan(me.x,me.y,me.z,me.yaw,footing);if(s.why){no(s.why);return}slide.put(s.a,s.b);N.send('sl',...[...s.a,...s.b].map(v=>Math.round(v*1000)));play('iron',.6,{r:.8});play('slam',.35,{r:1.2,at:.25});eyes.on('slide')};
/* ---- the remote control of a crane, and holding on to a claw ---- */
let remote=null,driveN=0,asked=0;
const drive=(x,z,y)=>{if(N.lead){if(remote.by===N.id)remote.steer(x,z,y)}else if(++driveN%3===0)N.tell(N.host,'kd',remote.no,+x.toFixed(2),+z.toFixed(2),y)};
/** the host hands it over, or lets it work by itself again */
const giveCrane=(c,id)=>{if(c.no>=val('crane')||!press.lv||c.by&&c.by!==id)return false;c.take(id);N.send('kx',c.no,id);return true},letCrane=c=>{const to=press.least().row;c.leave(to);N.send('kx',c.no,0,to);if(remote===c)remote=null};
const doX=()=>{if(me.down||me.sit)return;if(remote){const c=remote;remote=null;eyes.on('remote',false);play('button',.3,{r:.8});if(N.lead)letCrane(c);else N.tell(N.host,'kw',c.no,0);return}if(lifted()||cart.on||me.hang)return;const n=press.lv?val('crane'):0,c=[...press.cranes].slice(0,n).reverse().find(c=>!c.by);if(!c){no(n?'Somebody else has the remote control':'There is no crane to control yet');return}broom.on=false;remote=c;asked=0;play('button',.4);if(N.lead)giveCrane(c,N.id);else N.tell(N.host,'kw',c.no,1);if(!G.S.said.remote){G.S.said.remote=1;setTimeout(()=>say(line('remote')),700)}};
const clawHere=()=>{for(const c of press.cranes){if(!c.g.visible)continue;const p=c.at,lo=p.y-c.arms.deep;if(Math.hypot(p.x-me.x,p.z-me.z)<1.75&&lo<me.y+2.25&&p.y>me.y+.9)return c}return null};
function holdOn(c){const p=c.at,dx=me.x-p.x,dz=me.z-p.z,l=Math.hypot(dx,dz)||1,r=Math.max(.75,...c.arms.ext)+.28;me.hang={c,x:dx/l*r,z:dz/l*r,t:0};broom.on=false;play('grab',.5);play('iron',.3,{r:.8});tick('hang')}
const offClaw=()=>{const h=me.hang;if(!h)return;me.hang=null;eyes.on('offclaw',me.y);const[vx,vz]=h.c.vel;me.vx=clamp(vx,-7,7);me.vz=clamp(vz,-7,7);me.vy=0;me.ground=false;play('throw',.3)};
function hanging(dt){const h=me.hang,p=h.c.at;if(!h.c.g.visible||keys.Space){offClaw();return false}h.t=Math.min(1,h.t+dt*4);const x=p.x+h.x,z=p.z+h.z,y=Math.max(0,p.y-h.c.arms.deep*.55-1.75);let hit=false;K.around(x-.22,x+.22,z-.22,z+.22,c=>{if(!c.cont&&!c.hung&&c.y1>y+.35&&c.y0<y+1.6)hit=true});if(hit&&h.t>=1){offClaw();me.shake=.12;play('thud',.5);no('You have been wiped off');return false}me.x+=(x-me.x)*h.t;me.y+=(y-me.y)*h.t;me.z+=(z-me.z)*h.t;me.ground=false;me.vy=0;me.vx=me.vz=0;return true}
const team=makeTeam({me,boxes,held,cart,broom,get heldBox(){return lifted()},get coop(){return coop},mate:b=>mate(b),play,caughtBox});
const joinFrom=()=>{const a=rnd(0,TAU);Object.assign(me,START,{x:START.x+Math.cos(a)*1.1,z:START.z+Math.sin(a)*1.1})};
const props=makeProps({me,play,from,val,belt,press,depth:()=>depth,body:()=>mCol,id:()=>N.id,on:()=>N.on,log:s=>log(s),eyes:(e,a)=>{if(e==='propPipe')tick('prop'+a.num);eyes.on(e,a)},get coop(){return coop}});
const coop=makeCoop({me,items,boxes,held,props,catchProp(e){if(lifted()||cart.on||held.length||!props.strong(e))return;broom.on=false;if(props.grab(e)){play('thud',.4);me.dip-=.06;tick('caught')}},cart,belt,broom,phone,advise:id=>advise(id),hear:(k,n,m)=>hear(k,n,m),get tips(){return tips},inp,flush,relics,novel,all,tick,log:s=>log(s),say:(s,k)=>say(s,k),aloud:g=>aloud(g),card,get heldBox(){return heldBox},get prying(){return prying},
 mate,slide,giveCrane,letCrane,remoteOff:c=>{if(remote===c)remote=null},spawnItem,killItem,fillBox,shatter,team:()=>team,vanish,
 seen:(...a)=>eyes.on(...a),asked:(g,i)=>eyes.asked(g,i),
 given(t,x,y,z,by){eyes.on('got',by);if(held.length<val('carry')&&!lifted()&&!cart.on){broom.on=false;grab(t,V.set(x,y+1.1,z),Q.random());play('grab',.14);if(t.relic)meet(t)}else spawnItem(t,{x:me.x,y:me.y+1.1,z:me.z},{x:0,y:0,z:0})},
 lifted(pull){me.dip-=.10;me.shake=Math.max(me.shake,.03);play('grab',.4);play('breath',.25)},
 crushed(x,z,by,id){const e=props.by.get(id);if(e&&e.kg<12||!knock(x,z,1)){me.vx+=x*7;me.vz+=z*7;me.shake=.3;me.dv-=3;play('punch',.8);play('thud',.8)}log(id===-1?'A crate fell on you':`${N.names.get(by)} dropped a ${e?.word.toLowerCase()||'crate'} on you`);eyes.on('crush');if(gateSay<=0){say(line('crush'));gateSay=12}},advance,beginOpen,dropped,recount,startFlush,unjam,credit,payOnce,paidOut,buy,bought,claim,claimed,levels,gateKick,springShow,letGo,announce,
 books,press,eatBox,wOf,blown(x,z,by){me.vx+=x*3.4;me.vz+=z*3.4;if(bonkT<=0){bonkT=8;log(`${N.names.get(by)} is blowing you away`);if(Math.random()<.4)aloud('blown')}},dirty:()=>{dirty=true},letFall:()=>{const b=heldBox;if(b){if(b.sealed)sealIn(b,false);if(b.hand)K.cover(b,false);if(b.ws)K.thick(b,false);heldBox=null;b.pour=0;b.b.setBodyType(R.RigidBodyType.Dynamic,true);b.b.setEnabledRotations(b.opened,true,b.opened,true)}},
 unfill(b){for(const it of[...items])if(it.box===b)killItem(it,true);for(const o of[...boxes])if(o.inside===b)K.destroy(o);b.todo=null},
 /** the blocks of a container that are already gone, or loose, are not drawn any more */
 skipTo(b,i){K.contFront(b,secX(i)+SEC/2);behind(b,i+1)},
 /** an empty hall, to be filled with what the host has */
 clear(){basket.clear();heldBox=null;props.load();target=null;prying=null;springs.length=0;for(const i of[...items])killItem(i,true);cart.home();K.reset();books.reset();flush.t=flush.jam=0;growing=false;belt.clear();press.drop();slide.off();remote=null;me.hang=null},
 joined(){dirty=true;G.S.heard={};eyes.begin();tips.begin();guide.begin();if(!shift.back)joinFrom();shift.back=0;if(!playing)start();$('reset').hidden=true;goText();whoIs();if(N.link.old)log('The host has another version of the game. If something looks wrong, reload the page')},
 lost(why){log(why||'The connection was lost');coop.end();pause();comeBack(why)},crewed(){whoIs()},
 theEnd(){endT=9},hitAt:(e,v,p)=>{if(e.t)hit(e.t,v/9,p)},foot:(w,h)=>from(w.x,w.z,()=>{if(h){play('thud',Math.min(.8,h*.2));if(h>1.6)play('grit',.3)}else footstep(w.x,w.z,1.2)}),
 cap:()=>val('carry'),caught(i){if(lifted()||cart.on||broom.on||held.length>=val('carry'))return;take(i);play('thud',.3,{r:1.4});me.dip-=.012},
 pointed(k){if(k===2){play('alarm',.3,{len:.6});play('punch',.2)}else play('snap',.5)},
 bonk(t,p,id){eyes.on('bonk',id);from(p.x,p.z,()=>{strike(t,.8);play('punch',.4)})},
 bonked(t,x,z,by){eyes.on('bonked',by);strike(t,.9);play('punch',.7);me.shake=Math.max(me.shake,.10);me.dv-=1.1;me.vx+=x*2.2;me.vz+=z*2.2;if(bonkT<=0){bonkT=6;log(`${N.names.get(by)} hit you with: ${t.name.toLowerCase()}`);if(Math.random()<.4)aloud('hit')}},
 shoved(x,z,by,hard){eyes.on('shoved',by);if(hard&&!me.down){me.vx+=x*2.5;me.vz+=z*2.5;if(knock(x,z,1.05)){eyes.on('tackled');log(`${N.names.get(by)} ran you over`);return}me.vx-=x*2.5;me.vz-=z*2.5}else if(me.down)return;me.vx+=x*8;me.vz+=z*8;me.vy=Math.max(me.vy,2.6);me.ground=false;me.shake=Math.max(me.shake,.08);play('punch',.6);play('grab',.4);if(Math.random()<.25)aloud('shove');log(`${N.names.get(by)} shoved you`)}});let bonkT=0;
/** what the announcer sees */
const sight={me,items,boxes,held,keys,inp,flush,coop,cart,belt,press,arm,broom,phone,slide,team,say,announce,playing:()=>playing,quiet:()=>quiet,level:()=>sayT>0?sayK:-1,get S(){return G.S},get heldBox(){return lifted()},get target(){return target},get remote(){return remote},get pitN(){return pitN},get pitU(){return pitU},get pushed(){return pushed},did:(e,n)=>{if(e==='press'){if(n>0&&n<val('depth')*.25)tips.did('early')}else tips.did(e)}},tips=makeTips(sight),guide=makeFirst(Object.assign(sight,{touch})),eyes=makeWatch(sight);
const hunter=makeHunter({cam,world,R,scene,mine:()=>mCol,open:()=>playing&&me.x<-4,seen:()=>eyes.on('hunter')});
const nameEl=$('nick');try{nameEl.value=localStorage.getItem(KEY+'-name')||''}catch{}
/** the shift I belong to: its code, whether I opened it, and what is going on when the line has dropped (1 trying, 2 given up) */
const shift={code:'',mine:false,back:0,invited:false},wait=s=>new Promise(r=>setTimeout(r,s*1000)),msg=(...t)=>$('coopmsg').replaceChildren(...t);
const old=()=>{try{const[c,t]=(localStorage.getItem(KEY+'-shift')||'').split(' ');if(/^[A-Z0-9]{1,8}$/.test(c)&&Date.now()-t<432e5)return c}catch{}return''},remember=()=>{try{localStorage.setItem(KEY+'-shift',shift.code+' '+Date.now())}catch{}};
const goText=()=>{if(!document.body.classList.contains('ready'))return;$('go').textContent=shift.back&&!N.on?'Get back in':begun?'Back to work':shift.invited?'Join the shift':G.S.count?'Continue shift':'Start shift';$('alone').hidden=!shift.invited||begun||N.guest;if(shift.invited||N.guest)$('reset').hidden=true};
const inviteLink=()=>`${location.origin}${location.pathname}?shift=${shift.code}`;
/** the line under the menu: the code, the link for the others, and who is here */
const whoIs=()=>{if(!N.on)return;$('coop').classList.add('on');const b=document.createElement('b');b.textContent=shift.code;const here=N.names.size>1?`. Here: ${[...N.names.values()].join(', ')}`:'';
 if(/^(localhost|127\.)/.test(location.hostname)&&!window.PEER_OPTS){msg('Shift code ',b,'. The others open the network address that the server window shows, and type this code',here);return}
 const c=document.createElement('button');c.className='q';c.textContent='Copy the link for the others';c.onclick=async()=>{try{await navigator.clipboard.writeText(inviteLink());c.textContent='Copied. Now send it to them'}catch{getSelection().selectAllChildren(u);c.textContent='Press Ctrl+C to copy the link'}setTimeout(()=>c.textContent='Copy the link for the others',5000)};const u=document.createElement('span');u.className='url';u.textContent=inviteLink();
 msg('Shift code ',b,here,document.createElement('br'),c,' ',u)};
async function together(hosting){const typed=$('code').value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8),was=hosting?old():'';if(shift.busy)return;if(!hosting&&!typed){msg('Type the code your host gave you');$('code').focus();return}try{localStorage.setItem(KEY+'-name',nameEl.value)}catch{}
 shift.busy=true;shift.code=hosting?was||newCode():typed;shift.mine=hosting;msg('Connecting…');if(!hosting)keep();
 try{for(let i=0;;i++)try{await connect(shift.code,nameEl.value,hosting);break}catch(e){if(!hosting||!taken(e)||i>9)throw e;
   // an earlier page of mine may hold the old code for a little while
   if(shift.code===was&&i<6){if(await way()==='relay'){$('code').value=was;throw new Error('Your shift is still going on without you: press Join to get back in')}msg('Getting your old shift code back…');await wait(3)}else shift.code=newCode()}
 }catch(e){msg(e.message);return}finally{shift.busy=false}
 if(hosting){remember();audio();setTimeout(()=>log(`Shift code: ${shift.code} (Esc: the link for the others)`),900);if(!begun)moveIn();coop.begin();whoIs();if(!playing)start()}else{coop.begin();whoIs();log('Walking to the warehouse…')}}
/** the line has dropped: knock on the same door until somebody opens, for four minutes */
async function comeBack(why){why=why||'The connection was lost';if(shift.back===1)return;const alone=N.guest?' Reload the page to go back to your own shift.':'';shift.back=1;$('coop').classList.add('on');goText();
 for(const end=Date.now()+240000;Date.now()<end&&!N.on;){msg(`${why}. Getting you back in…${alone}`);
  try{try{await connect(shift.code,nameEl.value,false)}catch(e){if(!shift.mine||!nobody(e))throw e;await connect(shift.code,nameEl.value,true)}shift.back=N.lead?0:3;coop.begin();whoIs();goText();return}catch(e){if(/full/.test(e.message)){why=e.message;break}await wait(window.PEER_OPTS?.7:4)}}
 if(N.on)return;shift.back=2;msg(`${why}. Nobody answers any more.${alone}`)}
$('host').onclick=()=>together(true);$('join').onclick=()=>together(false);$('code').onkeydown=e=>{if(e.key==='Enter')together(false)};
$('go').onclick=()=>{if(shift.back&&!N.on&&N.guest){if(shift.back===2)comeBack();return}if(!shift.invited||begun||N.on)return start();if(!nameEl.value.trim()&&!shift.asked){shift.asked=true;msg('What should the others call you?');nameEl.focus();return}together(false)};
nameEl.onkeydown=e=>{if(e.key==='Enter'&&shift.invited&&!begun)$('go').click()};
$('alone').onclick=()=>{shift.invited=false;$('coop').classList.remove('invited');msg('');goText();$('reset').hidden=false;start()};
way().then(w=>{if(!w){$('coop').classList.add('off');msg('Up to five can work together in the downloaded game (see README).');return}const q=(new URLSearchParams(location.search).get('shift')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);if(stale)msg('There is a newer version of the game. Reload the page to get it.');if(q){$('code').value=q;shift.invited=true;$('coop').classList.add('invited');msg(`You are invited to shift ${q}. Type your name and press Join the shift.`);goText()}});
// a hidden window gets no pictures, but the others still need this computer
{let bg=null;document.addEventListener('visibilitychange',()=>{if(document.hidden&&N.on&&!bg){bg=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'])));let p=performance.now();bg.onmessage=()=>{if(!N.on)return;const n=performance.now();let d=Math.min(.25,(n-p)/1000);p=n;opening(d);while(d>0){step(1/60);d-=1/60}}}else if(!document.hidden&&bg){bg.terminate();bg=null;prev=performance.now()}})}
/** the list of keys grows with what there is to do */
const keyList=()=>{const on={team:N.on,slide:G.S.lv.strength>2||(G.S.stat.slid||0)>0||(G.S.stat.open||0)>120,crane:G.S.lv.crane>0,desk:!!G.S.said.desk};for(const e of document.querySelectorAll('#keys [data-for]'))e.hidden=!on[e.dataset.for]};keyList();
const pause=()=>{if(!playing)return;keyList();playing=false;left=performance.now();hush();inp.use=inp.thr=talk=false;mic.release();for(const k in keys)keys[k]=false;$('menu').hidden=false;goText();whoIs();keep();if(document.pointerLockElement)document.exitPointerLock()};
let sure=0;$('reset').onclick=()=>{if(!sure){sure=1;$('reset').textContent='Sure? Click again';setTimeout(()=>{sure=0;$('reset').textContent='Start over'},3000);return}G.S=fresh();basket.clear();basket.size(0);broom.on=false;broom.build(0);for(const i of[...items])killItem(i);heldBox=null;props.load();cart.home();cart.build(0);K.reset();books.reset();flush.jam=0;coop.restart();pitN=pitU=pitW=0;cards.length=springs.length=0;phone.reset();memoT=0;endT=0;belt.set(G.S.lv);press.set({});press.drop();cart.arm(0);arm.set(0);me.soot=0;depth=DEPTHS[0];if(flush.t<=0)setHatch();Object.assign(me,START);eyes.begin();tips.begin();guide.begin(true);save();hud();sure=0;$('reset').textContent='Start over';start()};
document.addEventListener('pointerlockchange',()=>{const l=!!document.pointerLockElement;if(locked&&!l)pause();locked=l;lockAt=performance.now()});
addEventListener('pagehide',()=>{if(begun)keep()});
for(const k of['mouse','vol','fov']){const e=$('s_'+k),show=()=>{e.nextElementSibling.textContent=k==='fov'?SET.fov+'\u00b0':Math.round(SET[k]*100)+'%'};e.value=SET[k];show();e.oninput=()=>{SET[k]=+e.value;show();if(k==='vol')volume();if(k==='fov'){cam.fov=SET.fov;cam.updateProjectionMatrix()}saveSet()}}
$('more').onclick=()=>{G.S.said.done=1;start()};
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;inp.use=inp.thr=talk=false;mic.release()});
addEventListener('keydown',e=>{if(!playing)return;if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code))e.preventDefault();if(e.code==='Escape'){pause();return}if(e.repeat)return;if(cctv.view>=0){const c=e.code;if(/^(Key[AD]|Arrow(Left|Right))$/.test(c))click(/D|Right/.test(c)?2:0);else if(/^(Key[EFSW]|Space|Arrow(Up|Down)|Backspace)$/.test(c))peer(-1);else if(c==='KeyQ')doQ();return}keys[e.code]=true;if(me.sit&&/^(Key[AD]|Arrow(Left|Right))$/.test(e.code)&&cctv.sel>=0)tune(/D|Right/.test(e.code)?1:-1);eyes.on('key',e.code);if(e.code==='KeyE')inp.use=true;if(e.code==='KeyF')doF();if(e.code==='KeyQ')doQ();if(e.code==='KeyG')point();if(e.code==='KeyR')doR();if(e.code==='KeyX')doX()});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyE')inp.use=false;if(e.code==='KeyQ')quietQ()});
const doF=()=>{if(me.down)return;if(me.sit){me.lean=me.lean?0:cctv.sel>=0?1:0;return}if(heldBox)dropBox();else if(props.held)props.drop();else if(target?.kind==='prop'&&!cart.on)grabProp(target);else if(target?.kind==='box'&&target.b&&team.aloft(target))team.arms();else if(cart.on){if(tipAt())tipIn();else if(val('fork'))lift();else letGo()}else if(target?.kind==='box'&&!target.cont){if(!strong(target)&&canHook(target))hookIt(target);else grabBox(target)}else{if(N.on&&team.coming()&&team.arms())return;const c=hooked(true);if(c)hookIt(c);else team.arms()}};
const look=(dx,dy,k)=>{if(cctv.view>=0){cctv.steer(cctv.view,dx*k,dy*k);return}me.yaw-=dx*k;me.pitch=clamp(me.pitch-dy*k,-1.5,1.5)};
let lockAt=0;const cEl=$('c');
cEl.addEventListener('mousedown',e=>{if(!playing||touch)return;if(!locked){try{cEl.requestPointerLock()?.catch?.(()=>{})}catch{}}if(click(e.button))return;if(e.button===0)inp.thr=true});
addEventListener('contextmenu',e=>{if(playing)e.preventDefault()});
addEventListener('mouseup',()=>{inp.thr=false});
addEventListener('mousemove',e=>{if(playing&&!touch&&performance.now()-lockAt>120&&(locked||e.target===cEl))look(clamp(e.movementX,-150,150),clamp(e.movementY,-150,150),(locked?.0022:.0045)*SET.mouse*(me.lean?.45:1))});
const fing=new Map();
cEl.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||!playing)return;fing.set(e.pointerId,{x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,mv:e.clientX<innerWidth*.42})});
addEventListener('pointermove',e=>{const f=fing.get(e.pointerId);if(!f)return;if(f.mv){inp.mx=clamp((e.clientX-f.x)/50,-1,1);inp.my=clamp((e.clientY-f.y)/50,-1,1)}else look(e.clientX-f.lx,e.clientY-f.ly,.006);f.lx=e.clientX;f.ly=e.clientY});
const up=e=>{const f=fing.get(e.pointerId);if(f?.mv)inp.mx=inp.my=0;fing.delete(e.pointerId)};addEventListener('pointerup',up);addEventListener('pointercancel',up);
const bind=(id,on,off)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();on()});for(const k of['pointerup','pointercancel','pointerleave'])b.addEventListener(k,()=>off?.())};
bind('tE',()=>cctv.view>=0?peer(-1):inp.use=true,()=>inp.use=false);bind('tT',()=>click(cctv.view>=0?2:0)||(inp.thr=true),()=>inp.thr=false);bind('tF',()=>{inp.lift=true;doF()},()=>inp.lift=false);bind('tQ',doQ,quietQ);bind('tG',()=>point());bind('tC',()=>inp.hand=true,()=>inp.hand=false);bind('tJ',()=>cctv.view>=0?peer(-1):keys.Space=true,()=>keys.Space=false);
if(touch)$('intro').textContent+=' Drag on the left to walk, drag on the right to look.';

drawShops(cam.position);for(let i=0;i<2;i++)world.step();lamps(0,true);W.nearL.forEach(l=>l.shadow.needsUpdate=true);
window.claude?.hot?.snapshot?.(()=>G.S);
if(!window.NODRAW)photograph();hud();im_last=0;cam.position.set(-7.4,2.5,.5);cam.updateMatrixWorld();K.redraw();if(!window.NODRAW)W.captureEnv();$('go').disabled=false;document.body.classList.add('ready');goText();
window.kvota={cctv,peer,click,mic,sit,rise,draw,use,secs(b,seed){const d=Math.random;Math.random=seeded(seed);fks=known();try{b.sec=blocks(b)}finally{Math.random=d}},hunter,known,choose:(k,fk=known())=>{fks=fk;return choose(k)},meet,cards,nextCard,showCards,props,grabProp,paidIds,guide,eyes,LINES,NUMBERS,cubeType:i=>cubes[i],team,slide,doR,doX,holdOn,offClaw,get remote(){return remote},shatter,eatBox,books,pole,press,show,uOf,giveBack,craneTarget,pickCrates,forked,lift,tipAt,tipIn,doF,hooked,get pitW(){return pitW},look:()=>{cam.updateMatrixWorld();aim();bubble()},hands:use,levels,tree:{UP,missing,cost},N,say,coop,buy,claim,awards:{AWARDS,due,waiting,reached,check,awardEdge},UPi:k=>UP.findIndex(u=>u.key===k),beginOpen,grabBox,THREE,G:{geo},W,ren,cam,scene,get dbg(){return{gateT,redT}},get ql(){return ql},set begun(v){begun=v},relics,AWARDS,phone,tips,advise,get memo(){return memoT>0?memo:''},unspring,timeCard,keep,restore,flushInfo:()=>({pitW}),get jack(){return jack},set jack(v){jack=v},point,sound:{play,listen,strike,crash,creak,from,state:soundState},get bulk(){return bulk},set bulk(v){bulk=v},get clog(){return clog},set clog(v){clog=v;sinceJam=9},unjam,get luck(){return luck},set luck(v){luck=v},hide,cards,get S(){return G.S},me,items,boxes,held,keys,inp,flush,K,belt,LAMPS,U,openBox,arm,cull,dropBox,bales,get prying(){return prying},set prying(v){prying=v},get target(){return target},spawnItem,types,doFlush,start,step,grab,get pitN(){return pitN},get pitU(){return pitU},get heldBox(){return heldBox},hud,free:null,basket,cart,broom,doQ,fillBox,stuff,advance,tally,vanish,take,scoop,killItem,get depth(){return depth},set depth(v){depth=v;setHatch()}};
requestAnimationFrame(frame);
