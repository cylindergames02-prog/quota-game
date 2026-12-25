// Fills crates and containers with real junk until nothing more goes in: node tools/cram.mjs <kind> <seed> <out.json>
// kind: 0 small, 1 crate, 2 heavy, 3 colossal, 4 one quarter of a container. Heavy ones and up hold smaller crates with junk stuffed around them.
// out: [[id, x,y,z, qx,qy,qz,qw], ...] y from the floor up; id 0-199 junk, 200+ packs of ten (assets/bales.json), 300+ crates by type
import fs from 'fs';import R from '@dimforge/rapier3d-compat';
await R.init();const kind=+process.argv[2],seed=+process.argv[3],file=process.argv[4],J=JSON.parse(fs.readFileSync('assets/geo.json')),bin=fs.readFileSync('assets/geo.bin'),buf=bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.length);
let sd=(seed+1)*7919+kind*104729+3;const rnd=(a=0,b=1)=>{sd=(sd*16807)%2147483647;return a+(b-a)*sd/2147483647},pick=a=>a[Math.floor(rnd(0,a.length))];for(let i=0;i<9;i++)rnd();
const IN=[[.54,.372,.38],[.90,.712,.68],[1.38,1.129,1.08],[2.18,2.129,1.78],[1.445,2.24,2.17]][kind],[HX,HY,HZ]=IN.map((v,i)=>v/(i===1?1:2)-.004);
const CR=[[.62,.46,.46],[.98,.80,.76],[1.5,1.3,1.2]];
const MIX=[[1,0,0,0],[.35,.35,0,.30],[.20,.15,.05,.60],[.10,.10,.10,.70],[.10,.15,.10,.65]][kind];
// the same shapes as in the game (js/game.js), so that everything lies still when a crate is opened
const DIRS=Array.from({length:24},(_,i)=>{const y=1-(i+.5)/12,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]});
const ext=(p)=>{const set=new Set();for(const d of DIRS){let b=-1e9,k=0;for(let i=0;i<p.length;i+=3){const q=p[i]*d[0]+p[i+1]*d[1]+p[i+2]*d[2];if(q>b){b=q;k=i}}set.add(k)}return Float32Array.from([...set].flatMap(k=>[p[k],p[k+1],p[k+2]]))};
const box8=h=>Float32Array.from([-1,1].flatMap(x=>[-1,1].flatMap(y=>[-1,1].flatMap(z=>[x*h[0],y*h[1],z*h[2]])))),ROUND=['ball','baseball','cannonball'];
const I=J.items.map((it,id)=>{const m=it.lo,P=new Uint16Array(buf,m.p,m.n*3),half=it.size.map(v=>Math.max(v,.007));return{id,cls:it.cls,half,ball:ROUND.includes(it.key)?Math.max(...it.size):0,pts:Math.min(...half)<.012?box8(half):ext(Float32Array.from(P,(v,i)=>m.min[i%3]+v/65535*(m.max[i%3]-m.min[i%3])))}});
const B=JSON.parse(fs.readFileSync('assets/bales.json')).filter(b=>b.units===10).map((b,i)=>({id:200+i,cls:3,half:b.box,pts:box8(b.box)}));
const C=[0,1,2].map(c=>I.filter(i=>i.cls===c));C.push(B);const pickT=(m=MIX)=>{let r=rnd(),c=0;while(c<3&&(r-=m[c])>=0)c++;return pick(C[c])};
const w=new R.World({x:0,y:-12,z:0});w.timestep=1/70;const wall=(x,y,z,a,b,c)=>w.createCollider(R.ColliderDesc.cuboid(a,b,c).setTranslation(x,y,z).setFriction(.1));wall(0,-.2,0,2,.2,2);for(const s of[-1,1]){wall(s*(HX+.2),3,0,.2,5,2);wall(0,3,s*(HZ+.2),2,5,.2)}
const L=[],q4=()=>{const a=[rnd(-1),rnd(-1),rnd(-1),rnd(-1)],l=Math.hypot(...a);return{x:a[0]/l,y:a[1]/l,z:a[2]/l,w:a[3]/l}},run=n=>{for(let i=0;i<n;i++)w.step()};
const shape=t=>t.ball?R.ColliderDesc.ball(t.ball):Math.min(...t.half)<.012?R.ColliderDesc.cuboid(...t.half):t.cls===3?R.ColliderDesc.cuboid(...t.half):R.ColliderDesc.convexHull(t.pts);
const drop=(t,y)=>{const mx=Math.min(HX*.8,Math.max(...t.half)),mz=Math.min(HZ*.8,Math.max(...t.half)),b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(rnd(-HX+mx,HX-mx),y,rnd(-HZ+mz,HZ-mz)).setRotation(t.cls===3?{x:0,y:0,z:0,w:1}:q4()).setLinvel(0,-3,0).setLinearDamping(.3).setAngularDamping(1.2));w.createCollider(shape(t).setDensity(200).setFriction(.25).setRestitution(0),b);L.push({t,b})};
/* ---- the smaller crates first: columns on a loose grid ---- */
const crate=(ti,x,y,z,turn)=>{const[a,h,d]=CR[ti],W=turn?d:a,D=turn?a:d;x=Math.max(-HX+W/2+.004,Math.min(HX-W/2-.004,x));z=Math.max(-HZ+D/2+.004,Math.min(HZ-D/2-.004,z));const r=turn?Math.PI/2:0,b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y+h/2+.003,z).setRotation({x:0,y:Math.sin(r/2),z:0,w:Math.cos(r/2)}).enabledRotations(false,false,false));w.createCollider(R.ColliderDesc.cuboid(a/2,h/2,d/2).setDensity(500).setFriction(.9),b);L.push({t:{id:300+ti,cls:9,half:[a/2,h/2,d/2],pts:box8([a/2,h/2,d/2])},b});return y+h+.004};
const stack=(l,x,z,turn)=>{let y=0;for(const ti of l){if(y+CR[ti][1]>HY-.01)break;y=crate(ti,x+rnd(-.02,.02),y,z+rnd(-.02,.02),turn)}};
if(kind===2)for(const a of[-1,1])for(const b of[-1,1]){const r=rnd();if(r<.86)stack(r<.5?[0,0]:[0],a*.345,b*.27,0)}
if(kind===3)for(const a of[-1,1])for(const b of[-1,1])stack(pick([[1,1,0],[1,1,0],[1,1,0],[1,0,0,0],[0,1,0]]),a*.545,b*.45,0);
if(kind===4){const s=rnd()<.5?1:-1;if(seed%2===0){stack([2,1],-.1,s*.33,1);stack([0,0,0,0],rnd(-.3,.3),-s*.75,0);}else{for(const a of[-1,1])for(const b of[-1,1])stack(a<0?pick([[1,1,0],[1,1],[1,0,0]]):pick([[0,0,0,0],[0,0,0],[1,0]]),a<0?-.33:.33,b*.53,1)}}
run(50);
/* ---- then junk into every gap ---- */
const topOf=o=>{const p=o.b.translation(),q=o.b.rotation();if(o.t.ball)return p.y+o.t.ball;let m=-9;for(let i=0;i<o.t.pts.length;i+=3){const x=o.t.pts[i],y=o.t.pts[i+1],z=o.t.pts[i+2];m=Math.max(m,p.y+2*(q.x*q.y+q.w*q.z)*x+(1-2*(q.x*q.x+q.z*q.z))*y+2*(q.y*q.z-q.w*q.x)*z)}return m};
const NX=Math.max(3,Math.round(HX*2/.24)),NZ=Math.max(3,Math.round(HZ*2/.24));
const level=()=>{const g=new Float32Array(NX*NZ);for(const o of L){const p=o.b.translation();if(p.y>HY+1.2)continue;const t=topOf(o),e=o.t.cls===9?.33:0,wx=o.t.cls===9?o.t.half[0]:0,wz=o.t.cls===9?o.t.half[2]:0;for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const x=-HX+(i+.5)*2*HX/NX,z=-HZ+(j+.5)*2*HZ/NZ;if(e?Math.abs(x-p.x)<wx&&Math.abs(z-p.z)<wz:Math.abs(x-p.x)<HX/NX&&Math.abs(z-p.z)<HZ/NZ)g[i*NZ+j]=Math.max(g[i*NZ+j],Math.min(t,HY))}}return g.reduce((a,b)=>a+b,0)/g.length};
const t0=Date.now(),per=Math.max(2,Math.round(HX*HZ*18));while(level()<HY-.03&&Date.now()-t0<45000){for(let i=0;i<per;i++)drop(pickT(),HY+.3+(i%4)*.3);run(24)}
run(110);const lid=w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0,HY+3,0));w.createCollider(R.ColliderDesc.cuboid(HX-.01,.05,HZ-.01),lid);const lidTo=y=>lid.setNextKinematicTranslation({x:0,y,z:0});
const clear=()=>{for(let i=L.length-1;i>=0;i--)if(L[i].t.cls!==9&&topOf(L[i])>HY+.02){w.removeRigidBody(L[i].b);L.splice(i,1)}};
const pressDown=()=>{for(let i=0;i<150;i++){lidTo(Math.max(HY+.055,HY+.8-i*.006));w.step()}run(20)};pressDown();clear();lidTo(HY+3);run(80);
for(let r=0;r<5&&level()<HY-.04;r++){for(let i=0;i<per*2;i++)drop(pick(r<2&&i%4===0&&kind?C[1]:C[0]),HY+.2+(i%4)*.2);run(75);pressDown();clear();lidTo(HY+3);run(60)}
// let go of the lid and wait until nothing moves any more
run(260);clear();run(120);
const keep=L.filter(o=>{const p=o.b.translation();return topOf(o)<HY+.012&&Math.abs(p.x)<HX&&Math.abs(p.z)<HZ&&p.y>0});
const out=keep.map(o=>{const p=o.b.translation(),q=o.b.rotation();return[o.t.id,p.x,p.y,p.z,q.x,q.y,q.z,q.w].map(v=>+v.toFixed(3))});fs.writeFileSync(file,JSON.stringify(out));
const n=c=>keep.filter(o=>o.t.cls===c).length;console.log('kind',kind,'seed',seed,'junk',n(0)+n(1)+n(2),'packs',n(3),'crates',keep.filter(o=>o.t.cls===9).map(o=>o.t.id-300).join(''),'level',(level()/HY).toFixed(2),'s',((Date.now()-t0)/1000).toFixed(0));
