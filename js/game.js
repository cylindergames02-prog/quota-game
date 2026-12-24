// Gameplay: junk, boxes, sound, player, sluice, input, frame loop.
import {THREE,$,U,T,G,KEY,QUOTA,TYPES,UP,DEPTHS,LINES,LAMPS,LAMP,fresh,save,val,rnd,pick,clamp,mix,ss,fmt,usd,HP,TAU,touch,ren,scene,cam,geo,meshGeo,lit,plain} from './core.js';
import * as W from './world.js';
import * as K from './stock.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {N8AOPass} from 'n8ao';
const{R,world,ents,obst,M,PX,PR,RIM,RA,RR,XW,XE,GW,GH,BTN,SP,BX,BZ,LY,cv,tex,text,STEN,cbox,muv,leds,fx,drawLed,drawShops}=W,{boxes}=K;
let comp=null,ao=null;const size=()=>{ren.setSize(innerWidth,innerHeight,false);comp?.setPixelRatio(ren.getPixelRatio());comp?.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',size);size();

/* ============ DUST AND PARTICLES ============ */
const puffMap=tex(cv(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}));
const DN=520,dustP=new Float32Array(DN*3).map((_,i)=>rnd(0,16)),dust=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(dustP,3)),new THREE.PointsMaterial({map:puffMap,size:.028,transparent:true,opacity:.3,depthWrite:false,color:0xfff0d0}));dust.frustumCulled=false;scene.add(dust);
const PN=420,pt=Array.from({length:PN},()=>({t:0})),pP=new Float32Array(PN*3).fill(-99),pC=new Float32Array(PN*3),pg=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(pP,3)).setAttribute('color',new THREE.BufferAttribute(pC,3)),parts=new THREE.Points(pg,new THREE.PointsMaterial({map:puffMap,size:.13,transparent:true,opacity:.6,depthWrite:false,vertexColors:true}));parts.frustumCulled=false;scene.add(parts);let pi=0;
const puff=(x,y,z,vx,vy,vz,t,c,g=9)=>{const i=pi=(pi+1)%PN;Object.assign(pt[i],{t,vx,vy,vz,g});pP.set([x,y,z],i*3);const k=new THREE.Color(c);pC.set([k.r,k.g,k.b],i*3)};
const burst=(x,y,z,n,c,v=2,t=.5,g)=>{for(let i=0;i<n;i++)puff(x,y,z,rnd(-v,v),rnd(0,v*1.4),rnd(-v,v),rnd(t*.5,t),c,g)};

/* ============ JUNK ============
 200 scanned objects share one material and one draw call; far away ones switch to a lighter mesh. */
const NI=900,itemMat=lit(new THREE.MeshStandardMaterial({map:T.items_col,normalMap:T.items_nor,roughnessMap:T.items_arm,metalnessMap:T.items_arm,roughness:1,metalness:1,side:THREE.DoubleSide}),{alb:[.3,.25,.2],frag:{map:'#include <map_fragment>\n float pao=texture2D(roughnessMap,vRoughnessMapUv).r;diffuseColor.rgb*=.5+.5*pao;'}});
const im=new THREE.BatchedMesh(NI,geo.items.reduce((s,i)=>s+i.hi.n+i.lo.n,0),geo.items.reduce((s,i)=>s+i.hi.i+i.lo.i,0),itemMat);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.sortObjects=false;scene.add(im);
const DIRS=Array.from({length:46},(_,i)=>{const y=1-(i+.5)/23,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]});
const types=geo.items.map((it,id)=>{const hi=meshGeo(it.hi),lo=meshGeo(it.lo),P=lo.attributes.position.array,set=new Set();for(const d of DIRS){let b=-1e9,k=0;for(let i=0;i<P.length;i+=3){const q=P[i]*d[0]+P[i+1]*d[1]+P[i+2]*d[2];if(q>b){b=q;k=i}}set.add(k)}const pts=new Float32Array([...set].flatMap(k=>[P[k],P[k+1],P[k+2]]));
 return{id,name:it.name,key:it.key,cls:it.cls,snd:it.snd,dens:it.dens,hi:im.addGeometry(hi),lo:im.addGeometry(lo),pts,half:it.size.map(v=>Math.max(v,.007)),R:Math.max(...it.size)}});
for(let i=0;i<NI;i++){im.addInstance(types[0].lo);im.setVisibleAt(i,false)}
let im_n=0,im_last=0;const im_g=new Int32Array(NI).fill(types[0].lo);const putItem=(t,m,far)=>{if(t.bale){if(t.bn<420){for(const b of t.bale)b.setMatrixAt(t.bn,m);t.bn++}return}if(im_n>=NI)return;const i=im_n++,g=far?t.lo:t.hi;if(im_g[i]!==g){im.setGeometryIdAt(i,g);im_g[i]=g}if(i>=im_last)im.setVisibleAt(i,true);im.setMatrixAt(i,m)};
/* Bales: junk pressed into cubes worth 10, 100 or 1000 items. Their surface is a photograph of a real heap of the game's own junk. */
const junkTex=(()=>{const S=1.5,put=[];for(let i=0;i<300;i++){const t=types[(i*7+3)%types.length],x=rnd(0,S),z=rnd(0,S),y=rnd(0,.16)+(i/300)*.12,q=new THREE.Quaternion().random(),k=rnd(.8,1.15)*Math.min(1,.17/t.R);for(const a of[-S,0,S])for(const b of[-S,0,S])if(x+a>-.3&&x+a<S+.3&&z+b>-.3&&z+b<S+.3)put.push([t,new THREE.Matrix4().compose(new THREE.Vector3(x+a,y,z+b),q,new THREE.Vector3(k,k,k))])}
 const sc=new THREE.Scene(),o=new THREE.OrthographicCamera(0,S,0,-S,.1,4),rt=()=>{const t=new THREE.WebGLRenderTarget(1024,1024,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,samples:4});t.texture.wrapS=t.texture.wrapT=THREE.RepeatWrapping;t.texture.anisotropy=8;return t},A=rt(),N=rt();o.position.set(0,2,0);o.up.set(0,0,-1);o.lookAt(0,0,0);put.length=Math.min(put.length,NI);put.forEach(([t,m])=>putItem(t,m,false));
 sc.background=new THREE.Color(.012,.01,.008);sc.fog=new THREE.Fog(0x050403,1.72,2.08);sc.add(im);const mt=im.material;im.material=new THREE.MeshBasicMaterial({map:T.items_col,side:THREE.DoubleSide});ren.setRenderTarget(A);ren.render(sc,o);sc.fog=null;sc.background=new THREE.Color().setRGB(.5,.5,1,THREE.LinearSRGBColorSpace);im.material=new THREE.MeshNormalMaterial({side:THREE.DoubleSide});ren.setRenderTarget(N);ren.render(sc,o);ren.setRenderTarget(null);im.material=mt;scene.add(im);for(let i=0;i<im_n;i++)im.setVisibleAt(i,false);im_n=0;return[A.texture,N.texture]})();
const baleM=lit(new THREE.MeshStandardMaterial({roughness:.6,metalness:0}),{alb:[.2,.17,.13],uniforms:{tA:{value:junkTex[0]},nA:{value:junkTex[1]}},frag:{pars:'\nuniform sampler2D tA,nA;',map:'diffuseColor.rgb=texture2D(tA,vUv).rgb*1.25;',normal:'normal=normalize(tbnUV(-vViewPosition,normal,vUv)*((texture2D(nA,vUv).rgb*2.-1.)*vec3(.9,.9,1.)));'}});
const strapM={10:plain(0x8a7446,.9),100:lit(new THREE.MeshStandardMaterial({color:0x8d9296,roughness:.34,metalness:.9}),{alb:[.4,.4,.4]}),1000:plain(0x9a1c10,.45)};
const bales=[[10,.25,2],[100,.36,3],[1000,.52,4]].map(([u,S,ns],bi)=>{const h=S/2,g=new THREE.BoxGeometry(S,S,S,8,8,8),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,jit=(x,y,z)=>Math.sin(x*91+y*57)*Math.sin(y*83+z*47)*Math.sin(z*71+x*39);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=Math.max(Math.hypot(x,y),Math.hypot(y,z),Math.hypot(x,z)),r=l>h*1.25?h*1.25/l+.0:1,k=(1+(r-1)*.35)*(1+jit(x,y,z)*.07),nx=n.getX(i),ny=n.getY(i);const a=Math.abs(nx)>.5?z:x,b=Math.abs(ny)>.5?z:y;uv.setXY(i,a/1.5+bi*.31+nx*.2,b/1.5+ny*.27);p.setXYZ(i,x*k,y*k,z*k);const v=new THREE.Vector3(x,y,z).normalize().multiplyScalar(.45).add(new THREE.Vector3(nx,ny,n.getZ(i))).normalize();n.setXYZ(i,v.x,v.y,v.z)}
 const st=[],T0=S*.012,wd=u===10?.008:S*.05,o=h*1.015;const band=(c,ax)=>{for(const[a,b,c2,d]of[[0,o,S*1.03,T0],[0,-o,S*1.03,T0],[o,0,T0,S*1.03],[-o,0,T0,S*1.03]]){const q=cbox(ax?wd:c2,d,ax?c2:wd,.001);q.translate(ax?c:a,b,ax?a:c);st.push(muv(q))}};for(let i=0;i<ns;i++)band((i-(ns-1)/2)*S*(ns>2?.27:.42),0);if(u>10)for(const c of ns>3?[-.22*S,.22*S]:[0])band(c,1);
 const lt=tex(cv(256,160,(g,w,h)=>{g.fillStyle=u===1000?'#a3190f':u===100?'#d39b12':'#cfc8b2';g.fillRect(0,0,w,h);const f=u===1000?'#efe9dc':'#16140f';g.strokeStyle=f;g.lineWidth=7;g.strokeRect(9,9,w-18,h-18);text(g,'x'+u,w/2,h*.55,h*.66,f,{font:STEN,wt:400,mw:w*.8})})),lb=[0,1,2,3].map(i=>new THREE.PlaneGeometry(S*.46,S*.29).translate(0,S*.02,h*1.04+T0).rotateY(i*HP)),mats=[baleM,strapM[u],lit(new THREE.MeshStandardMaterial({map:lt,roughness:.6}),{alb:[.4,.3,.1]})];
 const G0=[g.toNonIndexed(),mergeGeometries(st.map(q=>q.index?q.toNonIndexed():q)),mergeGeometries(lb.map(q=>q.toNonIndexed()))].map(q=>{for(const k in q.attributes)if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);return q}),me=G0.map((q,i)=>{const m=new THREE.InstancedMesh(q,mats[i],420);m.count=0;m.castShadow=i===0;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m});
 const pts=[];for(const x of[-h,h])for(const y of[-h,h])for(const z of[-h,h])pts.push(x*.97,y*.97,z*.97);return{id:types.length+bi,name:`Bale of ${fmt(u)}`,key:'bale',units:u,snd:'thud',dens:[90,70,45][bi],pts:new Float32Array(pts),half:[h,h,h],R:h,bale:me,bn:0}});
for(const t of types)t.units=1;
const byCls=[0,1,2].map(c=>types.filter(t=>t.cls===c)),randType=(s=[1,1,1])=>{let r=Math.random()*(s[0]+s[1]+s[2]),c=0;while(c<2&&(r-=s[c])>=0)c++;return pick(byCls[c])},baleOf=u=>bales.find(b=>b.units===u);
const items=new Set(),held=[];let heldBox=null;
const V=new THREE.Vector3(),V2=new THREE.Vector3(),SV=new THREE.Vector3(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),MX=new THREE.Matrix4(),ONE=new THREE.Vector3(1,1,1),fwd=new THREE.Vector3(),EU=new THREE.Euler();
const BOUNCE={squeak:.62,soft:.12,clink:.22,thud:.16,clatter:.2,jingle:.25},SLIDE={squeak:.9,soft:.95,clink:.45,thud:.6,clatter:.5,jingle:.5};
function spawnItem(t,p,v,q,w){if(items.size>620)return;q=q||new THREE.Quaternion().random();w=w||{x:rnd(-6,6),y:rnd(-6,6),z:rnd(-6,6)};const b=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setRotation(q).setLinvel(v.x,v.y,v.z).setAngvel(w).setAngularDamping(t.snd==='soft'?2.2:.7).setLinearDamping(.05).setCcdEnabled(true));
 const cd=(ROUND.has(t.key)?R.ColliderDesc.ball(t.R):Math.min(...t.half)<.012?R.ColliderDesc.cuboid(...t.half):R.ColliderDesc.convexHull(t.pts))||R.ColliderDesc.cuboid(...t.half),c=world.createCollider(cd.setDensity(t.dens).setRestitution(BOUNCE[t.snd]).setFriction(SLIDE[t.snd]),b),it={kind:'item',t,b,c,counted:false,py:p.y,vy:v.y};ents.set(c.handle,it);items.add(it);return it}
const ROUND=new Set(['ball','baseball','cannonball']);
const killItem=it=>{ents.delete(it.c.handle);world.removeRigidBody(it.b);items.delete(it)};

/* ============ CRATES (built and stacked in stock.js) ============ */
const paperGeo=(()=>{const g=new THREE.PlaneGeometry(1,1,13,13).rotateX(-HP),p=g.attributes.position;for(let i=0;i<p.count;i++){const e=Math.max(Math.abs(p.getX(i)),Math.abs(p.getZ(i)))>.49;p.setY(i,e?-.05:Math.random()*.07);if(!e){p.setX(i,p.getX(i)+rnd(-.03,.03));p.setZ(i,p.getZ(i)+rnd(-.03,.03))}}const n=g.toNonIndexed();n.computeVertexNormals();return n})(),paperMat=plain(0x9a7c48,.95);
/** decide what is inside and where every piece lies: a heap that slopes down towards the opening */
function fillBox(b){const T0=b.T,n=Math.round(rnd(...T0.n)),L=Array.from({length:n},()=>{let r=Math.random();for(const[u,p]of T0.mix)if((r-=p)<=0)return u===1?randType(T0.size):baleOf(u);return randType(T0.size)}),[w,h0,d]=b.cont?[5.55,2.15,2.05]:b.md.in,lift=b.ti===0?h0*(b.op==='top'?.42:.08):0,h=h0-lift,big=Math.max(...L.map(t=>t.bale?t.R*2.12:0)),c=Math.min(Math.cbrt(w*h*d/(n*1.25)),big||9),N=[w,h,d].map(v=>Math.max(1,Math.floor(v/c))),o=b.cont?[-1,0,0]:{front:[0,0,1],back:[0,0,-1],right:[1,0,0],left:[-1,0,0],top:[0,0,0]}[b.op],y0=b.cont?-1.27+.14:b.md.y0+.012+lift,S=[];
 for(let j=0;j<N[1];j++)for(let i=0;i<N[0];i++)for(let k=0;k<N[2];k++){const x=(i+.5)/N[0]-.5,z=(k+.5)/N[2]-.5;S.push([x*w,y0+(j+.5)*Math.min(c,h/N[1]),z*d,j/N[1]+(x*o[0]+z*o[2]+.5)*(o[1]||o[0]||o[2]?1.15:0)+rnd(-.08,.08)])}
 S.sort((a,b)=>a[3]-b[3]);S.length=Math.min(S.length,n);b.cell=c;b.list=L;b.slot=L.map((t,i)=>{const s=S[Math.min(i,S.length-1)],q=new THREE.Quaternion();if(t.bale)q.setFromEuler(new THREE.Euler(rnd(-.03,.03),rnd(-.07,.07)+(Math.random()*4|0)*HP,rnd(-.03,.03)));else q.random();const k=boxScale(b,t);return{p:new THREE.Vector3(s[0]+rnd(-.05,.05)*c,s[1]-c/2+(t.bale?t.R*k:Math.min(c/2,t.R*k*.7)),s[2]+rnd(-.05,.05)*c),q}});b.full=n}
const boxScale=(b,t)=>Math.min(1,b.cell*(t.bale?.5:.56)/t.R);
const boxItem=(b,i)=>V.copy(b.slot[i].p).applyQuaternion(b.g.quaternion).add(b.g.position);
function openBox(t){t.opened=true;t.popT=0;const cont=t.cont;fillBox(t);if(!cont)K.restamp(t);if(cont){K.openCont(t);tone(70,42,1.1,.5,'sawtooth');hiss(260,80,1.2,.7);for(let i=0;i<3;i++)hiss(rnd(500,900),160,.3,.35,'bandpass',.1+i*.22)}
 else{K.pop(t);hiss(1400,300,.16,.6,'bandpass');hiss(300,70,.22,.9,'lowpass',.02);tone(120,60,.16,.4,'triangle');SND.woodfall(t.ti);if(t.ti<3){t.paper=new THREE.Mesh(paperGeo,paperMat);const[w,h,d]=t.md.in;t.paper.scale.set(w*.985,h*.5,d*.985);t.paper.position.y=t.md.y0+.02+h*(t.op==='top'?.30:.05);t.paper.receiveShadow=true;t.g.add(t.paper)}
  const o=t.g.position;burst(o.x,o.y+(t.op==='top'?t.T.s[1]/2:0),o.z,16+t.ti*8,'#b08d5a',1.2+t.ti*.25,.9,4)}
 // a few pieces come tumbling out
 if(t.op!=='top'){const k=cont?3:Math.min(4,t.list.length/5|0);V2.set(...(cont?[-1,0,0]:{front:[0,0,1],back:[0,0,-1],right:[1,0,0],left:[-1,0,0]}[t.op])).applyQuaternion(t.g.quaternion);const hd=cont?3:(t.op==='front'||t.op==='back'?t.T.s[2]:t.T.s[0])/2;for(let i=0;i<k;i++){const it=t.list.pop();t.slot.length=t.list.length;const u=rnd(-.3,.3)*(cont?2.2:t.T.s[0]);spawnItem(it,{x:t.g.position.x+V2.x*(hd+it.R+.1)+V2.z*u,y:Math.max(it.R+.05,t.g.position.y+rnd(-.1,.3)*t.T.s[1]),z:t.g.position.z+V2.z*(hd+it.R+.1)+V2.x*u},{x:V2.x*rnd(.6,1.5),y:.4,z:V2.z*rnd(.6,1.5)},undefined,{x:rnd(-2,2),y:rnd(-2,2),z:rnd(-2,2)})}}}
const crush=[];

/* ============ SOUND (all synthesised) ============ */
let AC,out,noiseB;
function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)()}catch{return}out=AC.createDynamicsCompressor();const m=AC.createGain();m.gain.value=.55;out.connect(m).connect(AC.destination);noiseB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const l=(f,q,g,t)=>{const s=AC.createBufferSource();s.buffer=noiseB;s.loop=true;const b=AC.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;const a=AC.createGain();a.gain.value=g;s.connect(b).connect(a).connect(out);s.start()};
 l(2600,.4,.018,'bandpass');l(110,1,.13,'lowpass');const o=AC.createOscillator(),a=AC.createGain();o.frequency.value=50;o.type='sawtooth';a.gain.value=.005;o.connect(a).connect(out);o.start()}
const tone=(f0,f1,t,v=.2,type='sine',at=0)=>{if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+t);o.connect(g).connect(out);o.start(n);o.stop(n+t+.02)};
const hiss=(f0,f1,t,v=.3,type='lowpass',at=0,q=1)=>{if(!AC)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),n=AC.currentTime+at;s.buffer=noiseB;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f0,n);b.frequency.exponentialRampToValueAtTime(f1,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+t);s.connect(b).connect(g).connect(out);s.start(n,Math.random());s.stop(n+t+.02)};
const SND={squeak(v){tone(700,1500,.09,.16*v,'sawtooth');tone(1500,600,.16,.13*v,'sawtooth',.09)},clink(v){tone(rnd(1700,2600),1500,.14,.13*v,'triangle');hiss(3000,1500,.03,.12*v,'bandpass')},thud(v){hiss(420,90,.13,.6*v);tone(rnd(90,130),50,.1,.3*v)},soft(v){hiss(700,200,.1,.18*v)},jingle(v){for(let i=0;i<4;i++)tone(rnd(2200,4200),2000,.1,.06*v,'triangle',i*.03)},clatter(v){hiss(900,250,.07,.35*v,'bandpass');for(let i=0;i<3;i++)hiss(rnd(700,1800),300,.03,.2*v,'bandpass',.03+i*.04)}};
const cardSnd=v=>{hiss(340,80,.12,.5*v);tone(rnd(130,170),70,.09,.28*v,'triangle');hiss(1300,500,.04,.14*v,'bandpass')};
SND.woodfall=(k=0)=>{for(let i=0;i<4;i++){const a=.32+i*rnd(.07,.12);hiss(rnd(500,1100)/(1+k*.25),160,.07,.34/(1+i*.6),'bandpass',a);tone(rnd(150,260)/(1+k*.3),80,.07,.2/(1+i*.6),'triangle',a)}};
const creak=k=>{const f=rnd(260,420)/(1+k*.22);tone(f,f*rnd(1.25,1.7),rnd(.12,.24),.10,'sawtooth');hiss(rnd(1700,2600),rnd(2600,3600),.09,.14,'bandpass');if(Math.random()<.4)tone(rnd(1500,2300),rnd(2300,3000),.13,.045,'sawtooth',.03)};
let lastHit=0;const hit=(t,v)=>{const n=performance.now();if(n-lastHit<35)return;lastHit=n;SND[t.snd](clamp(v,.05,1))};
let sayT=0;const say=s=>{$('say').firstChild.textContent=s;$('say').style.opacity=1;sayT=2.2+s.length*.055;tone(620,620,.18,.09,'sine');tone(495,495,.3,.09,'sine',.18);const n=Math.min(26,s.length/3|0);for(let i=0;i<n;i++)tone(rnd(105,165),rnd(90,150),.085,.11,'sawtooth',.6+i*.1+(i%6===5?.05:0))};
const log=s=>{const d=document.createElement('div');d.textContent=s;const l=$('log');l.append(d);while(l.children.length>5)l.firstChild.remove();setTimeout(()=>d.remove(),3000)};

/* ============ PLAYER ============ */
const START={x:-5.6,y:0,z:.9,vx:0,vy:0,vz:0,yaw:HP-.12,pitch:-.03,inPit:0};
const me={...START,ground:true,bob:0,shake:0,soot:0,eye:1.62,dip:0,dv:0};
const mBody=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(me.x,.9,me.z)),mCol=world.createCollider(R.ColliderDesc.capsule(.5,.32).setFriction(0),mBody);
const keys={},inp={use:false,thr:false,mx:0,my:0};let playing=false,locked=false,useT=0,thrT=0,useDone=false,target=null;
const inShaft=(x,z,m=0)=>Math.hypot(x-PX,z)<PR-m;
const flush={t:0};let depth=DEPTHS[G.S.lv.depth],leafA=0,hatchCol=null;
const setHatch=()=>{W.hatchBody.setTranslation({x:PX,y:-depth-.3,z:0},true);W.iris.position.y=-depth-.09;if(!hatchCol)hatchCol=world.createCollider(R.ColliderDesc.cylinder(.3,PR).setFriction(.9),W.hatchBody)};setHatch();
function movePlayer(dt){
 let ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+inp.mx,iz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+inp.my;const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}
 const sp=(keys.ShiftLeft||keys.ShiftRight?7:4.5)*(heldBox?heldBox.T.lift:1),s=Math.sin(me.yaw),c=Math.cos(me.yaw),k=1-Math.exp(-dt*(me.ground?12:2.5));
 me.vx+=((ix*c+iz*s)*sp-me.vx)*k;me.vz+=((-ix*s+iz*c)*sp-me.vz)*k;
const hits=(o,x,z,m)=>x>o[0]-m&&x<o[1]+m&&z>o[4]-m&&z<o[5]+m&&o[3]>me.y+.28&&o[2]<me.y+1.75;
 const free=(x,z)=>{for(const o of obst)if(hits(o,x,z,.3)&&!hits(o,me.x,me.z,.295))return false;let bad=false;K.around(x-.3,x+.3,z-.3,z+.3,c=>{if(!c.cont&&c.y1>me.y+.28&&c.y0<me.y+1.75&&!(me.x>c.x0-.295&&me.x<c.x1+.295&&me.z>c.z0-.295&&me.z<c.z1+.295))bad=true});if(bad)return false;const dr=Math.hypot(x-PX,z);if(Math.abs(dr-RR)<.33&&me.y<.85&&Math.abs(Math.atan2(z,x-PX))<RA+.08)return false;return !(me.y<-.05&&!inShaft(x,z,.28))};
 const nx=me.x+me.vx*dt;if(free(nx,me.z))me.x=nx;else me.vx=0;const nz=me.z+me.vz*dt;if(free(me.x,nz))me.z=nz;else me.vz=0;
 const dr0=Math.hypot(me.x-PX,me.z);let fl=dr0<PR-.1?-depth:dr0<PR+.44&&me.y>-.4?RIM:0;if(flush.t>0&&flush.drop&&fl<0)fl=-40;for(const o of obst)if(me.x>o[0]-.2&&me.x<o[1]+.2&&me.z>o[4]-.2&&me.z<o[5]+.2&&o[3]<=me.y+.3)fl=Math.max(fl,o[3]);K.around(me.x-.2,me.x+.2,me.z-.2,me.z+.2,c=>{if(!c.cont&&c.y1<=me.y+.3)fl=Math.max(fl,c.y1)});
 const y0=me.y;me.vy-=15*dt;me.y+=me.vy*dt;me.ground=false;if(me.y<=fl){me.y=fl;if(me.vy<-3)me.dv+=me.vy*.16;if(me.vy<-6){me.shake=.12;SND.thud(.8)}me.vy=0;me.ground=true}
 if(me.ground&&me.y-y0>.02)me.eye-=me.y-y0; // step up smoothly
 if(me.ground&&keys.Space){me.vy=5.4;me.ground=false}
 if(inShaft(me.x,me.z)&&me.y<-.3&&flush.t<=0){if(!me.inPit)say(pick(LINES.human));me.inPit+=dt;if(me.inPit>2.4)doFlush(true)}
 if(me.y<-9){me.inPit=0;me.x=-1.75;me.y=SP[1]-1.2;me.z=SP[2];me.vx=-9.5;me.vz=rnd(-.5,2.5);me.vy=2.5;me.yaw=HP;me.soot=1;me.shake=.3;burst(-1.5,SP[1],SP[2],60,'#2a2620',4,1);SND.thud(1);hiss(200,1800,.35,.6);setTimeout(()=>say(LINES.pipe),900)}
 const mv=Math.hypot(me.vx,me.vz);if(me.ground&&mv>.6){const b=me.bob;me.bob+=dt*mv*1.75;if(Math.floor(b/Math.PI)!==Math.floor(me.bob/Math.PI))hiss(500,120,.07,.12)}
 mBody.setNextKinematicTranslation({x:me.x,y:me.y+.85,z:me.z})}
const ray=new R.Ray({x:0,y:0,z:0},{x:0,y:0,z:1});
function aim(){
 cam.getWorldDirection(fwd);Object.assign(ray.origin,{x:cam.position.x,y:cam.position.y,z:cam.position.z});Object.assign(ray.dir,{x:fwd.x,y:fwd.y,z:fwd.z});
 const hh=world.castRay(ray,2.9,true,undefined,0x00010001,mCol,heldBox?.b);target=hh&&ents.get(hh.collider.handle)||null;
 if(!target||(target.kind==='item'&&target.counted)){target=null;const d=hh?hh.timeOfImpact:2;V.copy(fwd).multiplyScalar(d).add(cam.position);let bd=.55;for(const it of items){if(it.counted)continue;const p=it.b.translation(),e=Math.hypot(p.x-V.x,p.y-V.y,p.z-V.z);if(e<bd){bd=e;target=it}}}}
function hint(){const t=target,K0=touch?'':'<b>E</b>';if(heldBox)return(touch?'':'<b>F</b>')+'Put down';if(!t)return'';
if(t.kind==='box'){const T0=t.T,w=`${T0.name}, ${fmt(T0.kg)} kg`,need=T0.tool>G.S.lv.tool;if(!t.opened)return(need?`${w}<br>Needs a bigger crowbar`:K0+'Open '+w.toLowerCase())+(T0.lift&&!touch?' &nbsp; <b>F</b>Lift':'');return t.list.length?(held.length>=val('carry')?'Your hands are full':K0+`Take junk (${t.list.length} left)`):t.cont?'Empty. For now.':T0.lift?K0+'Pick up empty crate':K0+'Knock it apart'}
 if(t.kind==='item')return held.length>=val('carry')?'Your hands are full':K0+t.t.name;
 if(t.kind==='flush')return flush.t>0?'Flushing…':K0+(pitN?`Open sluice (+${usd(pitU*val('value'))})`:'Open sluice');
 if(t.kind==='shop'){const u=UP[t.i],c=u.cost[G.S.lv[u.key]];return c==null?'Fully upgraded':G.S.cash<c?`${usd(c-G.S.cash)} short`:K0+`Buy for ${usd(c)}`}
 if(t.kind==='baler')return'Throw empty crates in here';return''}
// --- picking up: the item flies from where it was into the pile in your arms
const grab=(t,from,q,k=1)=>{held.push({t,f:0,from:from.clone(),q:q.clone(),k,seed:rnd(0,9),dy:0,dvy:0});pile.v-=.5;log(t.name)};
const pile={y:0,v:0,rx:0,rz:0,vx:0,vz:0,ly:me.yaw,lp:me.pitch};
const hold=(b,on)=>{b.c.setCollisionGroups(on?0x00040000:0xffffffff)};
const grabBox=b=>{if(!b.T.lift){log(`${fmt(b.T.kg)} kg. Not alone.`);tone(170,130,.2,.2,'square');return}if(held.length&&!b.opened){log('Drop your junk first');return}K.loosen(b);heldBox=b;b.falling=false;hold(b,true);b.b.setGravityScale(0,true);b.b.setLinearDamping(6);b.b.setEnabledRotations(false,true,false,true);{const e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().copy(b.b.rotation()),'YXZ');b.b.setRotation(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,e.y,0)),true)}cardSnd(.7)};
const dropBox=(v=0)=>{const b=heldBox;if(!b)return;heldBox=null;hold(b,false);b.idle=0;b.b.setGravityScale(1,true);b.b.setLinearDamping(.25);if(v){v*=b.T.lift;cam.getWorldDirection(fwd);b.b.setLinvel({x:fwd.x*v+me.vx*.5,y:fwd.y*v+2.2,z:fwd.z*v+me.vz*.5},true);if(b.opened&&!b.list.length){b.b.setEnabledRotations(true,true,true,true);b.b.setAngvel({x:rnd(-3,3),y:rnd(-2,2),z:rnd(-3,3)},true)}hiss(300,900,.14,.2,'bandpass')}};
let prying=null;
function use(dt){
 const bar=$('bar');let p=0;prying=null;const t=target;
 if(inp.use&&t&&!heldBox){
  if(t.kind==='box'){
   if(!t.opened){if(t.T.tool>G.S.lv.tool){if(!useDone){useDone=true;creak(3);tone(170,130,.2,.2,'square');log(`Your crowbar is too small for this one`)}}
    else{if(!t.cont){K.promote(t);if(!t.op)K.prise(t)}t.prog=Math.min(1,t.prog+dt/(t.T.hold*(1-.08*(G.S.lv.tool-t.T.tool))));p=t.prog;t.shake=1;prying=t;const s=Math.floor(p*4);if(s!==t.stage){t.stage=s;creak(t.ti);me.dip-=.012}if(t.prog>=1){openBox(t);useT=.45;useDone=false;prying=null}}}
   else if((useT-=dt)<=0){if(t.list.length){if(held.length<val('carry')){const i=t.list.length-1,from=boxItem(t,i).clone(),it=t.list[i];Q2.copy(t.g.quaternion).multiply(t.slot[i].q);grab(it,from,Q2,boxScale(t,it));t.list.pop();t.slot.pop();t.hop=1;SND[it.snd](.45);useT=held.length<3?.2:.1;if(!t.list.length){useDone=true;if(t.cont)K.contFill(t)}}}else if(!useDone&&!t.cont){if(t.T.lift){grabBox(t);useDone=true}else{t.prog2=(t.prog2||0)+dt/.7;p=t.prog2;t.shake=1;prying=t;if(p>=1){useDone=true;prying=null;K.smash(t);target=null;SND.woodfall(3);SND.woodfall(2);cardSnd(1.5);me.shake=.06;const o=t.g.position;burst(o.x,o.y,o.z,40,'#b08d5a',2.2,1.1,4)}}}}}
  else if(t.kind==='item'){if((useT-=dt)<=0&&held.length<val('carry')){const q=t.b.translation(),r=t.b.rotation();grab(t.t,V.set(q.x,q.y,q.z),Q.set(r.x,r.y,r.z,r.w));SND[t.t.snd](.4);killItem(t);target=null;useT=.14}}
  else if(!useDone){useDone=true;if(t.kind==='flush'){if(flush.t<=0)doFlush()}else if(t.kind==='shop')buy(t.i)}
 }else{if(t?.kind==='box'&&!t.opened&&t.prog>0)t.prog=Math.max(0,t.prog-dt*.6);if(t?.prog2)t.prog2=0;if(!inp.use){useDone=false;useT=0}}
 bar.style.opacity=p?1:0;bar.firstChild.style.width=Math.min(1,p)*100+'%';
 thrT-=dt;if(inp.thr&&thrT<=0){if(heldBox){dropBox(6.5);thrT=.4}else if(held.length){const h=held.pop();cam.getWorldDirection(fwd);V.copy(fwd).multiplyScalar(.62).add(cam.position);V.y-=.14;V2.set(1,0,0).applyQuaternion(cam.quaternion);const w=rnd(-7,-3);spawnItem(h.t,V,{x:fwd.x*7.6+me.vx*.6+rnd(-.25,.25),y:fwd.y*7.6+1.5,z:fwd.z*7.6+me.vz*.6+rnd(-.25,.25)},h.cq,{x:V2.x*w+rnd(-1.5,1.5),y:rnd(-2,2),z:V2.z*w+rnd(-1.5,1.5)});pile.v+=.9;pile.vx-=1.6;hiss(500,1500,.09,.13,'bandpass');thrT=held.length>10?.055:.11}}}
function buy(i){const u=UP[i],c=u.cost[G.S.lv[u.key]];if(c==null||G.S.cash<c){tone(170,130,.2,.2,'square');return}G.S.cash-=c;G.S.lv[u.key]++;tone(660,660,.09,.18,'triangle');tone(990,990,.2,.18,'triangle',.09);hiss(3000,6000,.12,.15,'highpass',.1);log('Purchased: '+u.name.toLowerCase());if(u.key==='depth'){growing=true;thaw()}if(u.key==='tool')log(`Opens: ${u.v[G.S.lv.tool].toLowerCase()}`);hud();save()}
let growing=false;

/* ============ SLUICE, GATE, BALER ============ */
let pitN=0,pitU=0,gateT=0,gateSay=0,fullSay=0,ramT=0,redT=0;
const thaw=()=>{for(const it of items){if(it.fix){it.fix=false;it.q=0;it.b.setBodyType(R.RigidBodyType.Dynamic,true)}it.b.wakeUp()}};
function doFlush(){flush.t=4;flush.closed=false;flush.drop=false;tone(140,90,.12,.4,'square');for(let i=0;i<4;i++){tone(620,620,.16,.1,'square',.1+i*.42);tone(470,470,.16,.1,'square',.31+i*.42)}hiss(3200,700,.7,.35,'bandpass',.35);tone(70,120,.9,.22,'sawtooth',.4);tone(58,38,2.4,.5,'sine',1.6);hiss(500,120,2.4,.8,'lowpass',1);for(let i=0;i<16;i++)hiss(rnd(300,1600),120,.12,.3,'bandpass',1.3+i*.07);me.shake=.05}
// junk that lands in the sluice only fills it up; the money and the quota come when it is let out below
function drop(it){it.counted=true;pitN++;pitU+=it.t.units;tone(210+Math.min(pitN,60)*4,120,.10,.10,'triangle');const S=G.S;if(!S.said.pay){S.said.pay=1;setTimeout(()=>say(LINES.pay),500)}
 if(pitN===val('depth')){redT=.4;if(fullSay<=0){say(LINES.full);fullSay=25}}}
let paid=0,paidU=0,paidSum=0,payT=0;
function pay(it){if(it.paid)return;it.paid=true;const S=G.S,v=val('value')*it.t.units,was=S.count;S.count+=it.t.units;S.cash+=v;paid++;paidU+=it.t.units;paidSum+=v;fx.ledFlash=.12;dirty=true;const n=performance.now();if(n-payT>45){payT=n;const f=700+Math.min(paid,120)*7;tone(f,f,.07,.12,'triangle');tone(f*1.5,f*1.5,.09,.05,'sine',.03)}
 for(const k in LINES.at)if(was<k&&S.count>=k&&!S.said[k]){S.said[k]=1;flush.line=LINES.at[k]}}
function gateKick(){gateT=1.3;for(let i=0;i<3;i++){tone(520,900,.2,.17,'square',i*.4);tone(900,520,.2,.17,'square',.2+i*.4)}if(gateSay<=0){say(pick(LINES.gate));gateSay=9}}
function step(dt){ // 60 Hz
 movePlayer(dt);
 if(heldBox){const b=heldBox,p=b.b.translation(),sz=b.T.s,hw=Math.max(sz[0],sz[2])*.5;let d=.62+hw*1.2;cam.getWorldDirection(fwd);{const l=Math.hypot(fwd.x,fwd.z)||1;Object.assign(ray.origin,{x:me.x,y:me.y+1,z:me.z});Object.assign(ray.dir,{x:fwd.x/l,y:0,z:fwd.z/l});const h=world.castRay(ray,d+hw,true,undefined,0x00010001,mCol,b.b);if(h&&ents.get(h.collider.handle)?.kind!=='item')d=Math.max(.3,Math.min(d,h.timeOfImpact-hw))}const tx=me.x+fwd.x*d,ty=Math.max(sz[1]/2+.05,me.y+.98+fwd.y*.9),tz=me.z+fwd.z*d;b.b.setLinvel({x:clamp((tx-p.x)*12,-11,11),y:clamp((ty-p.y)*12,-11,11),z:clamp((tz-p.z)*12,-11,11)},true)}
 world.step();
 for(const b of[...boxes]){if(b.cont||b.fix)continue;const p=b.b.translation(),v=b.b.linvel(),hw=b.T.s[0]/2,emp=b.opened&&!b.list.length;
  if(b!==heldBox){const dv=v.y-(b.vyp||0);if(dv>1.6){cardSnd(clamp(dv/5,.2,1.6)*(1+b.ti*.3));if(b.ti>1){tone(60,34,.35,clamp(dv/9,.1,.7));me.shake=Math.max(me.shake,clamp(dv*.02*b.ti,0,.14)*clamp(6/Math.hypot(p.x-me.x,p.z-me.z),0,1))}if(dv>3)burst(p.x,p.y-b.T.s[1]/2+.05,p.z,10+b.ti*8,'#6a5d48',1.4,.7,1)}b.vyp=v.y;
   if(b.falling&&v.y<-1.5&&Math.abs(p.x-me.x)<hw+.25&&Math.abs(p.z-me.z)<b.T.s[2]/2+.25&&p.y-b.T.s[1]/2<me.y+1.8&&p.y>me.y+.6){b.falling=false;const a=Math.atan2(me.x-p.x,me.z-p.z);me.vx=Math.sin(a)*7;me.vz=Math.cos(a)*7;me.shake=.3;me.dv-=3;SND.thud(1);if(gateSay<=0){say(pick(LINES.crush));gateSay=12}}
   if(v.x*v.x+v.y*v.y+v.z*v.z<.012){if(++b.idle>40&&(!b.opened||b.ti>1)){K.settle(b);continue}}else b.idle=0}
  if(p.x+hw>-.12&&Math.abs(p.z)<2.6&&p.x<2){if(heldBox===b){dropBox();me.vx=-9;me.vy=3;me.shake=.15}b.b.setTranslation({x:-.25-hw,y:p.y,z:p.z},true);b.b.setLinvel({x:-8,y:3.4,z:rnd(-2,2)},true);gateKick()}
  else if(p.x>.4||p.y<-3||p.x<XW+.3||Math.abs(p.z)>21.7){if(heldBox===b)dropBox();b.b.setTranslation({x:clamp(p.x,XW+2,-4),y:2,z:clamp(p.z,-11,11)},true);b.b.setLinvel({x:0,y:0,z:0},true)}
  if(Math.abs(p.x-BX)<1.4&&Math.abs(p.z-BZ)<(emp?1.05+b.T.s[2]/2:1.1)&&p.y-b.T.s[1]/2<2.3&&(emp||p.y>.9)&&(heldBox!==b||emp)){
   if(emp){if(heldBox===b)heldBox=null;K.destroy(b,true);crush.push({b,t:0,p0:b.g.position.clone(),q0:b.g.quaternion.clone()});const c=b.T.pay||0;G.S.cash+=c;ramT=1;dirty=true;log(`Firewood: +${usd(c)}`);hiss(700,120,.5,.35,'lowpass',.15);tone(90,40,.4,.3,'square',.2);setTimeout(()=>{for(let i=0;i<9;i++)hiss(rnd(700,2600),200,.05,.4,'bandpass',i*rnd(.02,.05));cardSnd(1.6);burst(BX,1.1,BZ,34,'#b08d5a',2.2,.9,4)},330);continue}
   else if(heldBox!==b){b.b.setLinvel({x:rnd(-1,1),y:5,z:5},true);b.idle=0;log('That one is not empty');tone(170,130,.2,.2,'square')}}}
 K.stepPanels(dt);if(K.restock(dt,items)&&!G.S.said.stock){G.S.said.stock=1;say(LINES.stock)}
 {let n=0;for(const b of boxes)if(!b.cont&&!b.fix&&b.opened&&!b.list.length&&b!==heldBox)n++;if(n>24)for(const b of boxes)if(!b.cont&&!b.fix&&b.opened&&!b.list.length&&b!==heldBox){const p=b.b.translation();if(K.unseen(p.x,p.z)){K.destroy(b);break}}}
 const cap=val('depth');
 for(const it of[...items]){const p=it.b.translation(),v=it.b.linvel();
  if(!it.b.isSleeping()){if(p.x<.3)stirA=9;if(p.x>-.3)stirB=9;const dv=v.y-it.vy;if(dv>2.2)hit(it.t,dv/9);it.vy=v.y}
  if(inShaft(p.x,p.z)){if(!it.counted&&p.y<LY&&it.py>=LY-.6){if(pitN<cap&&flush.t<=0)drop(it);else if(flush.t<=0){it.b.setLinvel({x:rnd(-5,-3.4),y:rnd(5.5,7),z:rnd(-1.5,1.5)},true);redT=.5;tone(240,140,.14,.13,'square');if(fullSay<=0){say(LINES.full);fullSay=25}}}
   if(flush.drop&&flush.t>.6&&p.y<.3){const m=it.b.mass()*dt;it.b.applyImpulse({x:-(p.x-PX)*3*m,y:-9*m,z:-p.z*3*m},true)}}
  if(it.counted&&!it.fix&&flush.t<=0&&!growing&&p.y<-.2){it.q=v.x*v.x+v.y*v.y+v.z*v.z<.12?(it.q||0)+1:0;if(it.q>35){it.fix=true;it.b.setBodyType(R.RigidBodyType.Fixed,false)}}
  if(flush.t>0&&p.y<-depth-.7&&inShaft(p.x,p.z,-.2))pay(it);
  it.py=p.y;if(p.y<-11||p.y>30||p.x>XE+.6||p.x<XW-.6||Math.abs(p.z)>22.6){if(!it.counted&&flush.t<=0&&p.y>-1)it.b.setTranslation({x:3.2,y:1,z:0},true);else killItem(it)}}
 if(flush.t>0){flush.t-=dt;const T=flush.t;if(T<3.55&&T>.75)leafA=Math.min(1,leafA+dt*1.5);else if(T<=.75)leafA=Math.max(0,leafA-dt*1.5);
  if(!flush.drop&&T<3.2){flush.drop=true;world.removeCollider(hatchCol,true);hatchCol=null;me.shake=.12;thaw()}
  if(T>.8&&T<3.6)for(let i=0;i<2;i++){const a=rnd(0,TAU),r=PR*rnd(.7,.98);puff(PX+Math.cos(a)*r,-depth*rnd(.2,1),Math.sin(a)*r,-Math.cos(a)*1.2,rnd(.4,1.8),-Math.sin(a)*1.2,.9,pick(['#3a3b3b','#4a4742','#2e2c29']),1)}
  if(T<=0){for(const it of[...items]){const p=it.b.translation();if(p.y<-depth-.05&&inShaft(p.x,p.z,-.1)){pay(it);killItem(it)}}pitN=0;if(paid){log(`${fmt(paidU)} items delivered: +${usd(paidSum)}`);tone(1320,1320,.12,.16,'triangle');tone(1760,1760,.3,.16,'triangle',.1);dirty=true;save()}pitU=0;for(const it of items)if(it.counted){pitN++;pitU+=it.t.units}setHatch();flush.after=2.4;SND.thud(1);if(flush.line){say(flush.line);flush.line=null}else if(me.y>-1&&Math.random()<.5)say(pick(LINES.flush));paid=paidU=paidSum=0}}
 else leafA=Math.max(0,leafA-dt*1.5);
 if(growing&&flush.t<=0){const g=DEPTHS[G.S.lv.depth];depth=Math.min(g,depth+dt*1.3);setHatch();if(Math.random()<.2)hiss(120,60,.2,.4);me.shake=Math.max(me.shake,.02);if(depth>=g)growing=false}
 flush.after=Math.max(0,(flush.after||0)-dt);
}

/* ============ FRAME ============ */
const col=new THREE.Color();let dirty=true,begun=false,fr=0;
const hud=()=>{$('cnt').innerHTML=`${fmt(G.S.count)} <small>/ ${fmt(QUOTA)}</small>`;$('cash').textContent=usd(G.S.cash);drawShops();drawLed()};
const shad=[...W.nearL,W.pitLamp.l.l];for(const l of shad){l.shadow.autoUpdate=false;l.shadow.needsUpdate=true}
let lastTip='',lastHand='',acc=0,prev=performance.now(),time=0,saveT=0,hudT=0;
function drawBoxes(dt){for(const b of boxes){
  if(b.cont){if(b.opened){b.popT+=dt;for(const d of b.cont.doors){const n=Math.ceil(dt/.008);d.a??=0;d.v??=0;for(let i=0;i<n;i++){const h=dt/n,w=b.popT>(d.q>0?.05:.3);if(w){d.v+=((1.83-d.a)*7-d.v*2.6)*h;d.a+=d.v*h}}d.o.rotation.y=d.q*d.a}}else for(const d of b.cont.doors){d.a=d.v=0;const s=b===prying?b.prog:0;d.o.rotation.y=d.q*(s*.05+(s?Math.abs(Math.sin(s*12.6))*.02:0))}}
  else if(!b.fix){const p=b.b.translation(),q=b.b.rotation();b.g.position.set(p.x,p.y,p.z);b.g.quaternion.set(q.x,q.y,q.z,q.w)}
  if(!b.cont&&b.op&&!b.opened)K.lever(b,b.prog);
  if(b.body){if(b.shake>0){b.shake=Math.max(0,b.shake-dt*8);const s=b.shake/(1+b.ti);b.body.position.x=Math.sin(time*61)*.004*s;b.body.rotation.z=Math.sin(time*47)*.006*s}}
  if(b.opened&&b.list){b.popT+=b.cont?0:dt;b.hop=Math.max(0,b.hop-dt*5);const n=b.list.length,d2=b.cont?0:b.g.position.distanceToSquared(cam.position),far=d2>36;if(d2>1600)continue;for(let i=0;i<n;i++){const t=b.list[i],s=b.slot[i],k=boxScale(b,t);boxItem(b,i);if(i>n-6)V.y+=Math.sin(b.hop*Math.PI)*.015*(i%2?1:-.6);Q.copy(b.g.quaternion).multiply(s.q);MX.compose(V,Q,SV.set(k,k,k));putItem(t,MX,far)}}
  // an opened crate nobody finished does not stay for ever
  }
 for(const c of[...crush]){c.t+=dt;const k=ss(0,.22,c.t),[w,h,d]=c.b.T.s,fit=Math.min(1,1.95/w,1.5/d);c.b.g.quaternion.slerpQuaternions(c.q0,Q.identity(),k);const ramY=W.ram.position.y-.05,top=clamp(ramY-.9,.05,h*fit),sy=top/h;c.b.g.scale.set(fit*(1+(1-sy/fit)*.10),Math.min(c.b.g.scale.y,sy),fit*(1+(1-sy/fit)*.10));V.set(BX,.9+h*c.b.g.scale.y/2,BZ);c.b.g.position.lerpVectors(c.p0,V,k);if(c.t>1.5){K.free(c.b);crush.splice(crush.indexOf(c),1)}}}
const crate=new THREE.Group();{const P=W.propParts('pcrate','c'),z=P[0].size,k=.60/Math.max(z[0],z[2]),t=z[2]>z[0];for(const{g,mat}of P){g.scale(k,k,k);if(t)g.rotateY(HP);const m=new THREE.Mesh(g,mat);m.receiveShadow=true;crate.add(m)}crate.scale.y=1;scene.add(crate)}let crateK=0;
// crowbar: comes up from the lower right while something is being prised open. Every upgrade is a longer one.
const crow=new THREE.Group();{for(const{g,mat}of W.propParts('crowbar','c')){const m=new THREE.Mesh(g,mat);m.receiveShadow=true;crow.add(m)}scene.add(crow)}let crowK=0,crowF=0;
function drawCrow(dt){crowK+=((prying?1:0)-crowK)*(1-Math.exp(-dt*(prying?14:9)));crow.visible=crowK>.02;if(!crow.visible)return;const p=prying?(prying.opened?prying.prog2:prying.prog)*4:0,f=p%1,l=prying?ss(.1,.8,f)*(1-ss(.86,1,f)):0;crowF+=(l-crowF)*(1-Math.exp(-dt*18));const k=[.55,.7,.88,1.1,1.5][G.S.lv.tool];crow.scale.setScalar(k);V.set(.20+.03*k,-.20-(1-crowK)*.5-crowF*.07,-.42-crowF*.03).applyQuaternion(cam.quaternion).add(cam.position);crow.position.copy(V);crow.quaternion.copy(cam.quaternion).multiply(Q.setFromEuler(EU.set(-1.05-crowF*.42,.45,.28+crowF*.12)))}
const HS=.62; // the pile in your arms is drawn small and close so that it never pokes through walls
function drawHeld(dt){const by=Math.sin(me.bob);
 // springy pile: lags behind when you turn, drops when you land, dips when something lands on it
 const dy=clamp((me.yaw-pile.ly)/Math.max(dt,.004),-9,9),dp=clamp((me.pitch-pile.lp)/Math.max(dt,.004),-9,9);pile.ly=me.yaw;pile.lp=me.pitch;const n=Math.ceil(dt/.008);for(let i=0;i<n;i++){const h=dt/n;pile.v+=(-pile.y*170-pile.v*15+me.dv*2)*h;pile.y+=pile.v*h;pile.vz+=((dy*.020-pile.rz)*140-pile.vz*13)*h;pile.rz+=pile.vz*h;pile.vx+=((dp*.018-pile.rx)*140-pile.vx*13)*h;pile.rx+=pile.vx*h}pile.y=clamp(pile.y,-.12,.09);
 const N=held.length,many=N>10;crateK+=((N?1:0)-crateK)*(1-Math.exp(-dt*(N?11:7)));crate.visible=crateK>.02&&!heldBox;crate.scale.set(HS,HS*.72,HS);crate.position.set(pile.rz*.55*HS,(-.535-(1-crateK)*.42+Math.abs(by)*.012+pile.y)*HS,(-.72+pile.rx*.2)*HS).applyQuaternion(cam.quaternion).add(cam.position);crate.quaternion.copy(cam.quaternion).multiply(Q.setFromEuler(EU.set(.10+pile.rx,0,pile.rz*.8)));held.forEach((o,i)=>{const t=o.t,nc=many?10:4,row=i/nc|0,ii=i%nc,cx=many?ii%5-2+(ii>4?.35:-.15):ii-1.5,k=(many?.50:.60)*Math.min(1.25,.155/t.R)*HS;o.f=Math.min(1,o.f+dt*4.6);
  if(o.f<1)o.settle=0;else if(o.settle<1)o.settle=Math.min(1,o.settle+dt*3);
  EU.set(.35+o.seed*1.7+pile.rx*2,o.seed*2.3+pile.rz*3,o.seed*.9);Q.setFromEuler(EU).premultiply(cam.quaternion);
  V.set((cx*(many?.105:.13)*(1-row*.07)+(row%2)*.04+pile.rz*(1+row*.5)*.55)*HS,((many?-.42:-.41)+row*(many?.075:.085)+Math.abs(by)*.012-Math.abs(cx)*.012+pile.y*(1+row*.35)+(o.f>=1?Math.sin(o.settle*9)*(1-o.settle)*.02:0))*HS,(-.72+(many?(ii>4?-.10:.07):(i%2?-.08:.05))-row*.01+pile.rx*.2)*HS).applyQuaternion(cam.quaternion).add(cam.position);
  let s=k;if(o.f<1){const e=1-(1-o.f)**3;V2.copy(o.from).lerp(V,e);V2.y+=Math.sin(e*Math.PI)*.16;V.copy(V2);Q2.copy(o.q).slerp(Q,e);Q.copy(Q2);s=mix(o.k,k,e)}
  (o.cq??=new THREE.Quaternion()).copy(Q);MX.compose(V,Q,SV.set(s,s,s));putItem(t,MX,false)})}
/* hall lamps: flicker, and the soft hand-over between shader lamps and the two with real shadow maps */
const lampF=LAMPS.map(()=>1);function lamps(dt,now){const P=U.lampP.value,k=U.lampK.value;const fl=Math.sin(time*2.1)+Math.sin(time*5.3)>1.35?(Math.random()<.5?.15:1):1;W.lampBad.color.copy(W.lampM.color).multiplyScalar(fl);
 LAMPS.forEach((l,i)=>{lampF[i]=l.bad?fl:1;P[i].set(l.x,l.y,l.z,l.I*lampF[i]);if(l.bad)l.c.material.uniforms.o.value=.11*fl});k.fill(1);
 const d=i=>Math.hypot(LAMPS[i].x-cam.position.x,LAMPS[i].z-cam.position.z)-(W.nearL.some(l=>l.id2===i)?1:0),want=LAMPS.map((_,i)=>i).sort((a,b)=>d(a)-d(b)).slice(0,2);
 for(const l of W.nearL){const keep=want.includes(l.id2)&&!W.nearL.some(o=>o!==l&&o.id2===l.id2);if(!keep){l.w=now?0:Math.max(0,l.w-dt*3);if(l.w<=0){const n=want.find(i=>!W.nearL.some(o=>o.id2===i));if(n!=null){l.id2=n;const a=LAMPS[n];l.position.set(a.x,a.y,a.z);l.target.position.set(a.x,0,a.z);l.target.updateMatrixWorld();l.shadow.needsUpdate=true;l.fresh=2}}}else if(l.fresh>0){l.fresh--;l.shadow.needsUpdate=true}else l.w=Math.min(1,l.w+dt*3);if(now)l.w=1;if(l.id2>=0){l.intensity=LAMPS[l.id2].I*lampF[l.id2]*l.w;k[l.id2]=1-l.w}}}
let stirA=9,stirB=9;
function draw(dt){
 time+=dt;U.time.value=time;const S=G.S;me.shake*=Math.exp(-dt*7);me.soot=Math.max(0,me.soot-dt*.16);$('soot').style.opacity=Math.min(.95,me.soot*1.3);
 me.eye+=(1.62-me.eye)*(1-Math.exp(-dt*13));{const n=Math.ceil(dt/.008);for(let i=0;i<n;i++){const h=dt/n;me.dv+=(-me.dip*190-me.dv*17)*h;me.dip+=me.dv*h}me.dip=clamp(me.dip,-.22,.1)}
 const by=Math.sin(me.bob)*.032;cam.position.set(me.x+Math.cos(me.yaw)*Math.cos(me.bob)*.012+rnd(-1,1)*me.shake*.4,me.y+me.eye+me.dip-Math.abs(by)+rnd(-1,1)*me.shake*.4,me.z);if(!begun){cam.position.set(-7.4,2.5,.5);cam.rotation.set(-.05,HP-.02+Math.sin(time*.12)*.09,0)}else cam.rotation.set(me.pitch+rnd(-1,1)*me.shake*.1,me.yaw,Math.sin(me.bob)*.0035);if(window.kvota?.free)window.kvota.free(cam);cam.updateMatrixWorld();
 // baler ram
 const rw=ramT;ramT=Math.max(0,ramT-dt*.8);{const t=1-ramT,d=ramT>0?(t<.3?ss(0,.3,t):t<.5?1:1-ss(.5,1,t)):0;W.ram.position.y=2.55-d*1.5;if(rw>.62&&ramT<=.62)me.shake=Math.max(me.shake,.03*clamp(4/Math.hypot(me.x-BX,me.z-BZ),0,1))}
 im_n=0;for(const t of bales)t.bn=0;for(const it of items){const p=it.b.translation(),q=it.b.rotation();MX.compose(V.set(p.x,p.y,p.z),Q.set(q.x,q.y,q.z,q.w),ONE);putItem(it.t,MX,V.distanceToSquared(cam.position)>16)}
 drawBoxes(dt);if(begun){drawHeld(dt);drawCrow(dt)}else crate.visible=crow.visible=false;for(const t of bales)for(const b of t.bale){b.count=t.bn;b.visible=t.bn>0;b.instanceMatrix.needsUpdate=true}for(let i=im_n;i<im_last;i++)im.setVisibleAt(i,false);im_last=im_n;
 {const e=leafA*leafA*(3-2*leafA);for(const b of W.blades)b.position.x=e*(PR+.25);W.iris.rotation.y=e*.6}
 for(const a of W.amber)a.material.emissiveIntensity=flush.t>0?7*(.5+.5*Math.sin(time*16)):.12;
 {const f=pitN/val('depth')*W.GN,fu=pitN>=val('depth');if(f!==W.gauge.f||fu){W.gauge.f=f;for(let i=0;i<W.GN;i++)W.gauge.setColorAt(i,i<f?(fu?(Math.sin(time*9)>0?col.setRGB(3,.25,.08):col.setRGB(.2,.02,.01)):f>W.GN*.75?col.setRGB(1.5,.62,.05):col.setRGB(.15,1.3,.35)):col.setRGB(.035,.045,.04));W.gauge.instanceColor.needsUpdate=true}}
 for(let i=0;i<PN;i++){const q=pt[i];if(q.t>0){q.t-=dt;q.vy-=q.g*dt;pP[i*3]+=q.vx*dt;pP[i*3+1]+=q.vy*dt;pP[i*3+2]+=q.vz*dt;if(q.t<=0)pP[i*3+1]=-99}}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
 {const c=cam.position,w=16;for(let i=0;i<DN;i++){const k=i*3;dustP[k]+=Math.sin(time*.3+i)*dt*.05;dustP[k+1]-=dt*.03;for(let a=0;a<3;a++){const o=c.getComponent(a)-w/2;dustP[k+a]=o+(((dustP[k+a]-o)%w)+w)%w}}dust.geometry.attributes.position.needsUpdate=true}
 // the cameras follow whoever is working
 for(const c of W.camsM){V.copy(cam.position).sub(c.position);const ty=Math.atan2(V.x,V.z),tp=clamp(Math.atan2(-V.y,Math.hypot(V.x,V.z)),-.2,1.1);let d=((ty-c.rotation.y+Math.PI)%TAU+TAU)%TAU-Math.PI;c.rotation.y+=clamp(d,-1,1)*Math.min(1,dt*1.1);c.rotation.x+=(tp-c.rotation.x)*Math.min(1,dt*1.1)}
 lamps(dt);K.redraw();
 {let n=null,bd=100;for(const c of W.conts)if(c.e.opened){const d=(c.x-cam.position.x)**2+(c.z-cam.position.z)**2;if(d<bd){bd=d;n=c}}if(n&&W.contL.at!==n){W.contL.at=n;const[a,b]=n.W3(-1.6,0);W.contL.position.set(a,2.2,b);W.contL.intensity=0}W.contL.intensity+=((n?6:0)-W.contL.intensity)*(1-Math.exp(-dt*4))}
 gateT=Math.max(0,gateT-dt);gateSay-=dt;fullSay-=dt;const al=gateT>0;W.siren.intensity=al?70*(.5+.5*Math.sin(time*22)):0;W.beacon.material.emissiveIntensity=al?6*(.5+.5*Math.sin(time*22)):.1;W.curtain.material.uniforms.c.value.set(al?0xff3010:0x57b8ff);W.curtain.material.uniforms.o.value=al?.45:.055;W.curtDots.color.setRGB(...(al?[4,.3,.1]:[.5,1.6,3.2]));
 redT=Math.max(0,redT-dt);const full=pitN>=val('depth')||redT>0;
 {const pr=flush.t>3.5?.034:0;W.btn.material.emissiveIntensity=full?1.4+Math.sin(time*9)*1.2:.30;W.btn.position.set(W.btnPos.x+Math.sin(W.btnTilt)*pr,W.btnPos.y-Math.cos(W.btnTilt)*pr,W.btnPos.z)}
 const g=flush.after>0?Math.min(1,flush.after)*(.7+.3*Math.sin(time*31)):flush.t>0?.25:0;W.glow.intensity+=(g*60-W.glow.intensity)*(1-Math.exp(-dt*6));W.glow.position.y=-Math.min(depth,1.2)+.2;if(flush.after>1.2)me.shake=Math.max(me.shake,.018);
 const wasF=fx.ledFlash>0;fx.ledFlash-=dt;hudT-=dt;if((dirty||wasF&&fx.ledFlash<=0)&&hudT<=0){hudT=.08;dirty=false;hud()}
 if(sayT>0&&(sayT-=dt)<=0)$('say').style.opacity=0;if((saveT-=dt)<0){saveT=4;save()}
 if(playing){aim();const t=hint();if(t!==lastTip)$('tip').innerHTML=lastTip=t;const hd=`<p><b>${heldBox?'1':held.length}</b><i>/ ${heldBox?'1 crate':val('carry')+' in hand'+(held.some(h=>h.t.units>1)?` (${fmt(held.reduce((n,h)=>n+h.t.units,0))} items)`:'')}</i></p><p><b>${Math.min(pitN,val('depth'))}</b><i>/ ${val('depth')} in sluice${pitU>pitN?` (${fmt(pitU)} items)`:''}</i></p>`;if(hd!==lastHand)$('hands').innerHTML=lastHand=hd}
 // shadow maps are redrawn often only while something in their light moves
 fr++;if(heldBox||prying||K.panels.length)stirA=9;for(const b of boxes)if(b.cont?b.opened&&b.popT<4:!b.fix)stirA=9;if(flush.t>0||flush.after>0)stirB=9;stirA--;stirB--;
 shad.forEach((l,i)=>{const hot=(i<2?stirA:stirB)>0,n=hot?3:held.length?9:45;if((fr+i*(hot?1:held.length?3:15))%n===0)l.shadow.needsUpdate=true});
 if(!window.kvota?.blind)comp?comp.render(dt):ren.render(scene,cam)}
if(!touch){const rt=new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType});comp=new EffectComposer(ren,rt);ao=new N8AOPass(scene,cam,innerWidth,innerHeight);ao.beautyRenderTarget.samples=4;Object.assign(ao.configuration,{aoRadius:.55,distanceFalloff:.6,intensity:1.9,gammaCorrection:false,halfRes:true,color:new THREE.Color(0,0,0)});ao.setQualityMode('Medium');comp.addPass(ao);comp.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth/2,innerHeight/2),.30,.75,1));comp.addPass(new OutputPass());size()}
// if the machine struggles, step down to a simpler picture
let slow=0,ql=0;const adapt=ms=>{if(ms>200)return;slow=ms>24?slow+1:Math.max(0,slow-1);if(slow>70&&ql<5){slow=0;ql++;K.setLod(ql<3?8:6);if(ql===1&&ao){ao.setQualityMode('Performance')}else if(ql===2&&comp){comp.dispose();comp=ao=null}else ren.setPixelRatio(Math.max(.6,ren.getPixelRatio()*.8));size()}};
function frame(n){if(playing)adapt(n-prev);const dt=clamp((n-prev)/1000,0,.05)*(window.kvota?.speed??1);prev=n;if(playing){use(dt);acc+=dt;while(acc>=1/60){step(1/60);acc-=1/60}}draw(dt);requestAnimationFrame(frame)}

/* ============ INPUT ============ */
const start=()=>{if(playing)return;audio();playing=begun=true;$('menu').hidden=true;$('hud').hidden=false;prev=performance.now();if(!touch){try{const p=$('c').requestPointerLock();p?.catch?.(()=>{})}catch{}}if(!G.S.said.start){G.S.said.start=1;setTimeout(()=>say(LINES.start),700)}};
const pause=()=>{if(!playing)return;playing=false;inp.use=inp.thr=false;for(const k in keys)keys[k]=false;$('menu').hidden=false;$('go').textContent='Back to work';save();if(document.pointerLockElement)document.exitPointerLock()};
$('go').onclick=start;
let sure=0;$('reset').onclick=()=>{if(!sure){sure=1;$('reset').textContent='Sure? Click again';setTimeout(()=>{sure=0;$('reset').textContent='Start over'},3000);return}G.S=fresh();held.length=0;for(const i of[...items])killItem(i);heldBox=null;K.reset();pitN=pitU=0;depth=DEPTHS[0];if(flush.t<=0)setHatch();Object.assign(me,START);save();hud();sure=0;$('reset').textContent='Start over';start()};
document.addEventListener('pointerlockchange',()=>{const l=!!document.pointerLockElement;if(locked&&!l)pause();locked=l;lockAt=performance.now()});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;inp.use=inp.thr=false});
addEventListener('keydown',e=>{if(!playing)return;if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code))e.preventDefault();if(e.code==='Escape'){pause();return}if(e.repeat)return;keys[e.code]=true;if(e.code==='KeyE')inp.use=true;if(e.code==='KeyF')doF()});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyE')inp.use=false});
const doF=()=>{if(heldBox)dropBox();else if(target?.kind==='box')grabBox(target)};
const look=(dx,dy,k)=>{me.yaw-=dx*k;me.pitch=clamp(me.pitch-dy*k,-1.5,1.5)};
let lockAt=0;const cEl=$('c');
cEl.addEventListener('mousedown',e=>{if(!playing||touch)return;if(!locked){try{cEl.requestPointerLock()?.catch?.(()=>{})}catch{}}if(e.button===0)inp.thr=true});
addEventListener('mouseup',()=>{inp.thr=false});
addEventListener('mousemove',e=>{if(playing&&!touch&&performance.now()-lockAt>120&&(locked||e.target===cEl))look(clamp(e.movementX,-150,150),clamp(e.movementY,-150,150),locked?.0022:.0045)});
const fing=new Map();
cEl.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||!playing)return;fing.set(e.pointerId,{x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,mv:e.clientX<innerWidth*.42})});
addEventListener('pointermove',e=>{const f=fing.get(e.pointerId);if(!f)return;if(f.mv){inp.mx=clamp((e.clientX-f.x)/50,-1,1);inp.my=clamp((e.clientY-f.y)/50,-1,1)}else look(e.clientX-f.lx,e.clientY-f.ly,.006);f.lx=e.clientX;f.ly=e.clientY});
const up=e=>{const f=fing.get(e.pointerId);if(f?.mv)inp.mx=inp.my=0;fing.delete(e.pointerId)};addEventListener('pointerup',up);addEventListener('pointercancel',up);
const bind=(id,on,off)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();on()});for(const k of['pointerup','pointercancel','pointerleave'])b.addEventListener(k,()=>off?.())};
bind('tE',()=>inp.use=true,()=>inp.use=false);bind('tT',()=>inp.thr=true,()=>inp.thr=false);bind('tF',doF);bind('tJ',()=>keys.Space=true,()=>keys.Space=false);
if(touch)$('intro').textContent+=' Drag on the left to walk, drag on the right to look.';

for(let i=0;i<2;i++)world.step();lamps(0,true);W.nearL.forEach(l=>l.shadow.needsUpdate=true);
window.claude?.hot?.snapshot?.(()=>G.S);
hud();im_last=0;cam.position.set(-7.4,2.5,.5);cam.updateMatrixWorld();K.redraw();W.captureEnv();$('go').disabled=false;$('go').textContent=G.S.count?'Continue shift':'Start shift';document.body.classList.add('ready');
window.kvota={THREE,W,ren,cam,scene,get dbg(){return{gateT,redT}},get ql(){return ql},set begun(v){begun=v},get S(){return G.S},me,items,boxes,held,keys,inp,flush,K,LAMPS,U,openBox,fillBox,grabBox,dropBox,bales,get prying(){return prying},set prying(v){prying=v},get target(){return target},spawnItem,types,doFlush,start,step,grab,get pitN(){return pitN},get pitU(){return pitU},get heldBox(){return heldBox},hud,free:null,crush,get depth(){return depth},set depth(v){depth=v;setHatch()}};
requestAnimationFrame(frame);
