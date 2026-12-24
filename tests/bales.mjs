// every kind of bundle side by side on the floor: node tests/bales.mjs <first> <count> [distance] [yaw]
import {open} from './lib.mjs';
const [a=0,n=4,dist=1.1,ry=.5]=process.argv.slice(2).map(Number),g=await open({w:760,h:400,dpr:+process.env.DPR||1}),{J}=g;
await J(([a,n,dist,ry])=>{for(const i of['say','vig'])document.getElementById(i).style.display='none';kvota.S.said={start:1,stock:1,pay:1};kvota.blind=1;const X=-6.6,Z=0;Object.assign(kvota.me,{x:X,z:Z+2.4,y:0,yaw:0,pitch:-.3});
 let w=0;const L=kvota.bales.slice(a,a+n);const tot=L.reduce((s,t)=>s+t.half[0]*2+.16,0);w=-tot/2;const T=kvota.THREE;window.L=L.map(t=>{const x=X+w+t.half[0]+.08;w+=t.half[0]*2+.16;return kvota.spawnItem(t,{x,y:t.half[1]+.01,z:Z},{x:0,y:0,z:0},new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),{x:0,y:0,z:0})});
 kvota.free=c=>{c.position.set(X,.75,Z+dist);c.lookAt(X,.14,Z);if(c.fov!==40){c.fov=40;c.updateProjectionMatrix()}}},[a,n,dist,ry]);
await g.adv(40);await g.shot(`b${a}`,1);console.log(await J(()=>JSON.stringify(L.map(i=>[i.t.name,+i.b.translation().y.toFixed(3),+i.t.half[1].toFixed(3)]))+' tris '+kvota.ren.info.render.triangles));await g.b.close();
