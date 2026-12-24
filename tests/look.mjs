// close-up pictures: node tests/look.mjs name:x,y,z,tx,ty,tz[,fov] ...   (free camera, HUD hidden)
import {open} from './lib.mjs';
const g=await open({w:+process.env.W||960,h:+process.env.H||540,start:false,q:process.env.Q||''});
await g.J(()=>{document.getElementById('menu').hidden=true;document.getElementById('vig').style.display='none'});
if(process.env.PRE)await g.J(s=>{(0,eval)(s)},process.env.PRE);
const t0=Date.now();for(const a of process.argv.slice(2)){const[n,v]=a.split(':'),c=v.split(',').map(Number);await g.J(c=>{kvota.free=k=>{k.position.set(c[0],c[1],c[2]);k.lookAt(c[3],c[4],c[5]);k.fov=c[6]||74;k.updateProjectionMatrix()};window.__f=0;const f=()=>{window.__f++;requestAnimationFrame(f)};if(!window.__on){window.__on=1;f()}},c);await g.p.waitForFunction(()=>window.__f>3,null,{timeout:120000});await g.shot(n,1);console.log(n,Date.now()-t0)}
if(process.env.EV)console.log(await g.J(s=>JSON.stringify((0,eval)(s)),process.env.EV));console.log(await g.J(()=>JSON.stringify(kvota.ren.info.render)));await g.b.close();
