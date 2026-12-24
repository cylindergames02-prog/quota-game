// opening sequence: node tests/open.mjs <type 0-3|c> <frames 0..1 or seconds after> ...  pictures o0, o1 ...
import {open} from './lib.mjs';
const [ty,...fr]=process.argv.slice(2),g=await open({w:800,h:450});const{J}=g;
await J(ty=>{const{K,me,S}=kvota;document.getElementById('vig').style.display='none';document.getElementById('say').style.display='none';S.lv.tool=4;S.said={start:1,pay:1,10:1,100:1};kvota.blind=1;let c;
 if(ty==='c'){c=[...K.boxes].find(b=>b.cont&&b.x>-17);Object.assign(me,{x:c.x+.5,z:c.z-3-1.9,yaw:Math.PI,pitch:-.05})}
 else{const l=[...K.crates].filter(b=>b.ti===+ty&&b.x>-37&&b.x<-9.4&&Math.abs(b.z)<(+ty>1?9:4.6)&&b.y<1.3).sort((a,b)=>Math.abs(a.z)-Math.abs(b.z));for(const q of l){const s=Math.sign(q.z);let free=true;K.around(q.x-.5,q.x+.5,Math.min(q.z-s*1.7,q.z-s*.6),Math.max(q.z-s*1.7,q.z-s*.6),o=>{if(o!==q&&o.y1>.5)free=false});if(free||ty>1){c=q;break}}if(window.OP)c.op0=1;const s=Math.sign(c.z),h=c.T.s;Object.assign(me,{x:c.x+.25,z:c.z-s*(h[2]/2+[.75,.95,1.3,1.9][ty]),yaw:s>0?Math.PI:0,pitch:-Math.atan2(1.62-c.y,h[2]/2+[.75,.95,1.3,1.9][ty])});}window.c0=c;kvota.free=k=>{};},ty);
let i=0;for(const f of fr){const v=+f;await J(v=>{const c=c0,K=kvota.K;if(v<1&&!c.opened){if(!c.cont){K.promote(c);if(!c.op)K.prise(c)}if(!c.todo){kvota.fillBox(c);kvota.stuff(c,999)}c.prog=v;window.__p=c;window.__v=v}else{if(!c.opened){kvota.openBox(c);window.__t=0;window.__p=null}}},v);
 if(v>=1){await J(async v=>{const n=Math.round((v-1-(window.__t||0))*60);window.__t=v-1;for(let i=0;i<n;i++)kvota.step(1/60);for(const d of c0.cont?.doors||[]){d.a=Math.min(1.83,(v-1)*1.4);d.v=0}},v)}
 await J(()=>{clearInterval(window.__iv);kvota.prying=window.__p});await J(async()=>{for(let i=0;i<4;i++){if(window.__p)window.__p.prog=window.__v;await new Promise(requestAnimationFrame)}});
 await g.shot('o'+ty+(i++),2)}
console.log(await J(()=>JSON.stringify({op:c0.op,n:c0.n,items:kvota.items.size,panels:kvota.K.panels.length,pos:[c0.x,c0.y,c0.z].map(v=>+v.toFixed(1))})));await g.b.close();
