// a crate with others on top stays shut until it is free: node tests/stack.mjs
import {open} from './lib.mjs';const g=await open({w:320,h:180,blind:true}),{J}=g;let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'  ok  ':'FAIL  ',n,x)};
const r=await J(async()=>{const{K,me,S,inp,keys,step}=kvota,o={},wait=async(f,n=60)=>{while(n--&&!f())await new Promise(r=>setTimeout(r,120));return!!f()},logs=()=>document.getElementById('log').textContent;S.lv.tool=2;S.lv.strength=0;
 const V=new kvota.THREE.Vector3(),face=c=>{const a=c.z>0?-1:1,z=a<0?c.z0-1.1:c.z1+1.1;Object.assign(me,{x:c.x,z,y:0,vx:0,vy:0,vz:0});V.set(0,c.y-1.62,Math.abs(c.z-z));me.yaw=a<0?Math.PI:0;me.pitch=Math.atan2(V.y,V.z)},press=async()=>{inp.use=true;await new Promise(r=>setTimeout(r,700));inp.use=false;await new Promise(r=>setTimeout(r,300))};
 // the front row beside the main aisle, exactly one crate on it
 const L=[...K.crates].filter(c=>c.ti<2&&c.y0<.1&&c.x<-9&&c.x>-60&&Math.abs(c.z)<6&&K.above(c).length===1&&!K.above(K.above(c)[0]).length&&K.above(c)[0].ti<2);o.found=L.length;let c;
 for(const q of L.slice(0,12)){face(q);if(await wait(()=>kvota.target===q,14)){c=q;break}}if(!c)return{...o,aim:kvota.target?.kind};o.aim=true;const top=K.above(c)[0];
 o.tip=await wait(()=>document.getElementById('tip').textContent.includes('Clear the crates on top'));await press();o.shut=!c.auto&&!c.opened;o.said=logs().includes('standing on this one');
 // the one on top may be opened; once it has burnt away the lower one opens too
 kvota.beginOpen(top);let n=0;kvota.openBox(top);while(K.above(c).includes(top)&&n++<4000){kvota.step(1/60);if(top.opened&&top.n)for(const i of[...kvota.items])if(i.box===top)kvota.take(i)}o.gone=n;o.top=[top.opened,top.auto,top.n,top.todo?.length,kvota.boxes.has(top),[...kvota.items].filter(i=>i.box===top).length,K.above(c).map(q=>q===top)].join();o.free=!K.above(c).length;
 face(c);await wait(()=>kvota.target===c,30);await press();o.open=!!(c.auto||c.opened);const k=[...K.crates].find(q=>q.cont&&[...K.crates].some(e=>e!==q&&Math.abs(e.y0-q.y1)<.09&&e.x>q.x0&&e.x<q.x1&&e.z>q.z0&&e.z<q.z1));o.cont=!k||K.above(k).length===0;return o});
console.log(JSON.stringify(r));ok('found and aimed at a covered crate',r.aim===true);ok('the hint says why',r.tip);ok('it stays shut',r.shut&&r.said);ok('free once the upper one is gone',r.free,r.gone);ok('then it opens',r.open);ok('containers do not mind',r.cont);
console.log(bad?bad+' FAILED':'all fine');await g.b.close();process.exit(bad?1:0);
