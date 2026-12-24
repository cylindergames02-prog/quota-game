import {open} from './lib.mjs';
const V=[[-5.2,1.2,1.45,-.03],[-9,-3.2,-Math.PI/2-.25,.05],[2.2,1.6,-Math.PI/2+.12,-.16],[3.9,-1.6,-Math.PI/2-.45,-.55],[-3.6,1.4,Math.PI*1.2+.35,.02],[2,-3.5,-Math.PI/2+.35,.05]];
V.push([-8,1.5,-Math.PI/2-.1,.1]);const part=+process.argv[2]||0,g=await open({start:false});if(part===0)await g.shot('menu');await g.J(()=>kvota.start());
if(part===0){await g.J(()=>{for(let i=0;i<30;i++)kvota.spawnItem(kvota.types[i*7%200],{x:7.6+Math.sin(i)*1.3,y:1+i*.1,z:Math.cos(i)*1.3},{x:0,y:0,z:0})})}await g.adv(300);
for(let i=0;i<V.length;i++)if(i%2===part){await g.place(...V[i]);await g.p.waitForTimeout(700);await g.shot('v'+i)}
if(part===0){await g.place(4.1,1.2,-Math.PI/2+.1,-.55);await g.J(()=>{for(const i of [...Array(6).keys()])kvota.held.push(kvota.types[i]);kvota.doFlush();for(let i=0;i<78;i++)kvota.step(1/60)});await g.p.waitForTimeout(60);await g.shot('v7')}
await g.b.close();
