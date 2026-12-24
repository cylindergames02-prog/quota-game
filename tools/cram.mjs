// fills one fifth of a container with real junk until nothing more goes in: node tools/cram.mjs <seed> <out.json>
// out: [[item, x,y,z, qx,qy,qz,qw], ...]; items from 200 up are the packs of ten in assets/bales.json
import fs from 'fs';import R from '@dimforge/rapier3d-compat';
await R.init();const[seed,file]=process.argv.slice(2),J=JSON.parse(fs.readFileSync('assets/geo.json')),bin=fs.readFileSync('assets/geo.bin'),buf=bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.length);
let sd=+seed*7919+3;const rnd=(a=0,b=1)=>{sd=(sd*16807)%2147483647;return a+(b-a)*sd/2147483647},pick=a=>a[Math.floor(rnd(0,a.length))];
const HX=.578,HY=1.12,HZ=1.085,DIRS=Array.from({length:22},(_,i)=>{const y=1-(i+.5)/11,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]});
const ext=(p)=>{const set=new Set();for(const d of DIRS){let b=-1e9,k=0;for(let i=0;i<p.length;i+=3){const q=p[i]*d[0]+p[i+1]*d[1]+p[i+2]*d[2];if(q>b){b=q;k=i}}set.add(k)}return Float32Array.from([...set].flatMap(k=>[p[k],p[k+1],p[k+2]]))};
const I=J.items.map((it,id)=>{const m=it.lo,P=new Uint16Array(buf,m.p,m.n*3);return{id,cls:it.cls,half:it.size,pts:ext(Float32Array.from(P,(v,i)=>m.min[i%3]+v/65535*(m.max[i%3]-m.min[i%3])))}});
const B=JSON.parse(fs.readFileSync('assets/bales.json')).filter(b=>b.units===10).map((b,i)=>({id:200+i,cls:3,half:b.box,pts:Float32Array.from([-1,1].flatMap(x=>[-1,1].flatMap(y=>[-1,1].flatMap(z=>[x*b.box[0],y*b.box[1],z*b.box[2]]))))}));
const C=[0,1,2].map(c=>I.filter(i=>i.cls===c));C.push(B);
const w=new R.World({x:0,y:-12,z:0});w.timestep=1/70;const wall=(x,y,z,a,b,c)=>w.createCollider(R.ColliderDesc.cuboid(a,b,c).setTranslation(x,y,z).setFriction(.1));wall(0,-HY-.2,0,2,.2,2);for(const s of[-1,1]){wall(s*(HX+.2),2,0,.2,5,2);wall(0,2,s*(HZ+.2),2,5,.2)}
const L=[],q4=()=>{const a=[rnd(-1),rnd(-1),rnd(-1),rnd(-1)],l=Math.hypot(...a);return{x:a[0]/l,y:a[1]/l,z:a[2]/l,w:a[3]/l}};
const drop=(t,y)=>{const m=Math.min(.45,Math.max(...t.half)),b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(rnd(-HX+m,HX-m),y,rnd(-HZ+m,HZ-m)).setRotation(t.cls===3?{x:0,y:0,z:0,w:1}:q4()).setLinvel(0,-3,0).setLinearDamping(.3).setAngularDamping(1.2));w.createCollider((Math.min(...t.half)<.008?R.ColliderDesc.cuboid(...t.half.map(v=>Math.max(v,.006))):R.ColliderDesc.convexHull(t.pts)).setDensity(200).setFriction(.25).setRestitution(0),b);L.push({t,b})};
const topOf=o=>{const a=o.b.collider(0),p=o.b.translation(),q=o.b.rotation();let m=-9;for(let i=0;i<o.t.pts.length;i+=3){const x=o.t.pts[i],y=o.t.pts[i+1],z=o.t.pts[i+2];m=Math.max(m,p.y+2*(q.x*q.y+q.w*q.z)*x+(1-2*(q.x*q.x+q.z*q.z))*y+2*(q.y*q.z-q.w*q.x)*z)}return m};
const run=n=>{for(let i=0;i<n;i++)w.step()},level=()=>{const g=new Map();for(const o of L){const p=o.b.translation();if(p.y>HY+1.5)continue;const k=Math.floor(p.x/.28)+','+Math.floor(p.z/.3);g.set(k,Math.max(g.get(k)??-9,topOf(o)))}return g.size<12?-9:[...g.values()].reduce((a,b)=>a+b,0)/g.size};
const t0=Date.now();let k=0;while(level()<HY+.12&&Date.now()-t0<60000){for(let i=0;i<16;i++){const r=rnd();drop(pick(C[r<.50?0:r<.83?1:r<.95?2:3]),HY+.45+(i%4)*.35)}run(26);k++}
run(110);const lid=w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0,HY+3,0));w.createCollider(R.ColliderDesc.cuboid(HX-.01,.05,HZ-.01),lid);const lidTo=y=>lid.setNextKinematicTranslation({x:0,y,z:0});
const pressDown=()=>{for(let i=0;i<150;i++){lidTo(Math.max(HY+.06,HY+.8-i*.006));w.step()}run(20)};pressDown();
// the gap under the roof is stuffed with small things
for(let r=0;r<5&&level()<HY-.05;r++){lidTo(HY+3);w.step();for(let i=0;i<48;i++)drop(pick(r<2&&i%4===0?C[1]:C[0]),HY+.25+(i%4)*.22);run(75);pressDown()}
const keep=L.filter(o=>{const p=o.b.translation();return topOf(o)<HY+.03&&Math.abs(p.x)<HX&&Math.abs(p.z)<HZ&&p.y>-HY});
const out=keep.map(o=>{const p=o.b.translation(),q=o.b.rotation();return[o.t.id,p.x,p.y,p.z,q.x,q.y,q.z,q.w].map(v=>+v.toFixed(3))});fs.writeFileSync(file,JSON.stringify(out));
console.log('seed',seed,'dropped',L.length,'kept',keep.length,'packs',keep.filter(o=>o.t.cls===3).length,'mean level',level().toFixed(2),'s',((Date.now()-t0)/1000).toFixed(0));
