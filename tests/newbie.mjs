// The first quarter of an hour as a new player has it: a robot plays with keys and mouse only, in the real game, in fast time.
// node tests/newbie.mjs [minutes] [seed] [slow]   prints what happened when. slow: takes twice as long to think
import {open} from './lib.mjs';import {robot} from './bot.mjs';
const mins=+process.argv[2]||15,seed=+process.argv[3]||1,slow=process.argv[4]==='slow'?2:1,g=await open({w:480,h:270,blind:true,start:false}),{J,p}=g;
await J(robot,{seed,slow,mode:'hand'});
await J(()=>{kvota.blind=1});
let r;const w0=Date.now();for(let m=0;m<mins*2;m++){r=await J(()=>bot.frames(1500));if(process.env.V)console.log(JSON.stringify(r))}
const o=await J(()=>({log:bot.log,share:bot.share}));for(const[t,k,x]of o.log)if(process.env.V||!k.startsWith('  ')||process.env.SAY)console.log(`${String(Math.floor(t/60)).padStart(2)}:${String(Math.floor(t%60)).padStart(2,'0')}  ${k}  ${x}`);
console.log(JSON.stringify(r));const all=Object.values(o.share).reduce((a,b)=>a+b);console.log(Object.entries(o.share).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k} ${(v/all*100).toFixed(0)}%`).join(', '),'real s',(Date.now()-w0)/1000|0);
if(process.env.V){const H={};for(const[x,y,z]of await J(()=>miss())){const d=Math.hypot(x-(await J(()=>kvota.W.PX)),z),k='r'+Math.floor(d*2)/2;H[k]=(H[k]||0)+1}console.log('missed, by distance from the middle',JSON.stringify(H),'radius',await J(()=>[kvota.W.PR,kvota.W.PX]))}
await g.b.close();
