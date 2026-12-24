// Gameplay checks: node tests/play.mjs a|b|c|d|phone  (independent parts, can run in parallel)
import {open} from './lib.mjs';
const part=process.argv[2]||'a',g=await open({w:480,h:270,phone:part==='phone'}),{J,adv,p,place}=g;let bad=0;await J(()=>{kvota.blind=1});
const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'  ok ':'FAIL ',n,x)};
await J(()=>{const{K,me,S}=kvota;
 // a crate of a type that can be reached from an aisle; the player is put in front of it
 window.reach=(ti,cond=()=>true)=>{window.c0=null;const D=[.75,.95,1.3,1.6][ti];for(const c of K.crates){if(c.ti!==ti||c.y0>1.2||c.x>-5||!cond(c))continue;for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]]){const h=c.T.s,turn=Math.abs(Math.sin(c.ry||0))>.7,hx=turn?h[2]:h[0],hz=turn?h[0]:h[2],d=(a?hx:hz)/2+D,x=c.x-a*d,z=c.z-b*d;if(Math.abs(z)>21||x<-65||x>-1)continue;let f=true;K.around(c.x-.1,c.x+.1,c.z-.1,c.z+.1,o=>{if(o!==c&&o.y0>c.y0)f=false});K.around(x-.32,x+.32,z-.32,z+.32,()=>{f=false});const mx=c.x-a*(d-D/2),mz=c.z-b*(d-D/2);K.around(mx-.12,mx+.12,mz-.12,mz+.12,o=>{if(o!==c)f=false});if(f){Object.assign(me,{x,z,y:0,vx:0,vy:0,vz:0,yaw:Math.atan2(-a,-b),pitch:-Math.atan2(1.62-c.y,d)});return window.c0=c}}}};
 window.hold=async(n,k='use')=>{const w=t=>new Promise(r=>setTimeout(r,t));kvota.inp[k]=true;for(let i=0;i<n;i++)await new Promise(requestAnimationFrame);kvota.inp[k]=false}});
if(part==='phone'){await p.waitForTimeout(1000);await g.shot('phone',3);ok('phone runs',true)}
if(part==='a'){
 ok('crate found',await J(()=>!!reach(0)));await p.waitForFunction(()=>document.getElementById('tip').textContent.includes('Open'),null,{timeout:9000}).catch(()=>{});ok('hint',(await p.textContent('#tip')).includes('Open small crate'),await p.textContent('#tip'));
 await p.keyboard.down('e');await p.waitForFunction(()=>kvota.held.length>=3,null,{timeout:25000}).catch(()=>{});await p.keyboard.up('e');ok('prised open and junk taken with E',await J(()=>kvota.held.length>=3&&c0.opened),await J(()=>kvota.held.length+' '+c0.op));
 await place(3.4,0,-Math.PI/2,-Math.atan2(1.5,3.2));await p.waitForTimeout(300);const n=await J(()=>{const n=kvota.held.length;kvota.inp.thr=true;return n});await p.waitForFunction(()=>!kvota.held.length,null,{timeout:15000});await J(()=>kvota.inp.thr=false);await adv(120);
 ok('thrown junk is in the sluice, no pay yet',await J(n=>kvota.pitN===n&&kvota.S.count===0&&kvota.S.cash===0,n),await J(()=>kvota.pitN));
 await J(()=>{for(let i=0;i<55;i++)kvota.spawnItem(kvota.types[i%200],{x:7.6+Math.sin(i)*1.4,y:1.2+i*.12,z:Math.cos(i)*1.4},{x:0,y:0,z:0})});await adv(500);
 ok('full at 40, spits out the rest',await J(()=>kvota.pitN===40&&kvota.S.count===0),await J(()=>[kvota.pitN,kvota.items.size]+''));
 await place(3.15,2.7,-Math.PI/2,-.45);await p.waitForTimeout(500);ok('button hint',(await p.textContent('#tip')).includes('Open sluice'));
 await p.keyboard.press('e',{delay:700});ok('button starts',await J(()=>kvota.flush.t>0));await adv(300);ok('pays when released',await J(()=>kvota.pitN===0&&kvota.S.count>=40&&kvota.S.cash===kvota.S.count),await J(()=>[kvota.pitN,kvota.S.count,kvota.S.cash]+''));
 await J(()=>Object.assign(kvota.me,{x:7.6,y:.6,z:0,vx:0,vz:0,vy:0}));await adv(500);ok('falling in ends in the pipe',await J(()=>kvota.me.x<-1&&kvota.me.y===0),await J(()=>[kvota.me.x,kvota.me.z].map(v=>v.toFixed(1))+''))}
if(part==='b'){
 // lifting one from under others: they fall, nothing hangs in the air
 const r=await J(()=>{const{K}=kvota;let best=null,n=0;for(const c of K.crates){if(c.ti>1||c.y0>.1||c.x>-9)continue;let k=0;K.around(c.x0,c.x1,c.z0,c.z1,o=>{if(o!==c&&o.y0>c.y1-.05)k++});if(k>n){n=k;best=c}}window.c0=best;return n});ok('stack found',r>0,r);
 await J(()=>{kvota.K.promote(c0);kvota.grabBox(c0);kvota.dropBox();kvota.K.destroy(c0)});const f=await J(()=>[...kvota.boxes].filter(b=>!b.cont&&!b.fix).length);ok('those above come loose',f>0,f);await adv(420);
 const hang=await J(()=>{const{K}=kvota;let bad=0;for(const c of[...K.crates,...K.boxes]){if(c.cont||(!c.fix&&c.b?.linvel&&Math.abs(c.b.linvel().y)>.05)||c.y0<.06||c.x0==null)continue;let s=false;K.around(c.x0-.02,c.x1+.02,c.z0-.02,c.z1+.02,o=>{if(o!==c&&o.y1>c.y0-.12&&o.y0<c.y0)s=true});if(!s)bad++}return bad});ok('nothing hangs in the air',hang===0,hang);
 const m=await J(()=>[...kvota.boxes].filter(b=>!b.cont&&!b.fix&&b.b&&b!==c0).length);ok('fallen crates settle',m<f+1,m+' moving');
 // the gate
 await J(()=>{window.reach(1);kvota.K.promote(c0);kvota.K.loosen(c0);c0.b.setTranslation({x:-2,y:.6,z:0},true);c0.b.setLinvel({x:9,y:1,z:0},true)});await adv(90);ok('gate throws a crate back',await J(()=>c0.b.translation().x<-.3),await J(()=>c0.b.translation().x.toFixed(1)));
 await adv(120);await J(()=>{const q=c0.b?c0.b.translation():c0;Object.assign(kvota.me,{x:q.x-1.5,z:q.z,y:0,yaw:-Math.PI/2,pitch:-.7})});await p.waitForTimeout(300);await p.keyboard.press('f',{delay:300});await p.waitForTimeout(300);ok('F lifts it',await J(()=>/crate/.test(document.body.innerText)&&/1 crate/.test(document.body.innerText)));
 // press
 const pr=await J(()=>{const r=[],{K,S}=kvota;kvota.dropBox();for(const[t,e]of[[0,1],[1,1],[0,0]]){const c=S.cash;const b=reach(t);K.promote(b);if(e)K.prise(b);K.loosen(b);if(e){kvota.openBox(b);b.list=[]}b.b.setTranslation({x:-2.9,y:1.6,z:-5.3},true);b.b.setLinvel({x:0,y:3.5,z:-6},true);for(let i=0;i<170;i++)kvota.step(1/60);r.push(S.cash-c)}return r});ok('press pays for empty crates only',pr[0]>0&&pr[1]>pr[0]&&pr[2]===0,pr+'')}
if(part==='c'){
 ok('200 different pieces of junk',await J(()=>kvota.types.length===200&&new Set(kvota.types.map(t=>t.name)).size===200));
 ok('only small crates open at first',await J(()=>{const T=kvota.K.TYPES||[...kvota.K.crates].reduce((a,c)=>(a[c.ti]=c.T,a),[]);return T[0].tool===0&&T.slice(1).every(t=>t.tool>0)}));
 ok('small crates hold tiny junk only',await J(()=>{const l=[...kvota.K.crates].filter(c=>c.ti===0).slice(0,40);let n=0,b=0;for(const c of l){const q={T:c.T,md:kvota.K.models[0][c.v],op:'front'};kvota.fillBox(q);for(const t of q.list){n++;if(t.cls!==0)b++}}return n>100&&b===0}));
 ok('medium crate is locked',await J(()=>!!reach(1)));await p.waitForFunction(()=>document.getElementById('tip').textContent.includes('bigger crowbar'),null,{timeout:12000}).catch(()=>{});ok('  and says so',(await p.textContent('#tip')).includes('bigger crowbar'),await p.textContent('#tip'));
 // too heavy
 ok('heavy crate',await J(()=>!!reach(2)));await p.waitForFunction(()=>kvota.target===c0&&document.getElementById('tip').textContent.includes('Heavy'),null,{timeout:12000}).catch(()=>{});ok('  aimed at',await J(()=>kvota.target===c0));ok('needs a bigger crowbar',(await p.textContent('#tip')).includes('bigger crowbar'),await p.textContent('#tip'));await J(()=>hold(12));ok('stays shut',await J(()=>!c0.opened));
 await J(()=>{kvota.S.cash=9e6;kvota.S.count=400;kvota.hud()});
 for(let i=0;i<4;i++)for(let k=0;k<(i===3?4:1);k++){await place(-1.9,3.8+i*1.92,-Math.PI/2,-.06);await p.waitForTimeout(250);const n=await J(()=>Object.values(kvota.S.lv).reduce((a,b)=>a+b));await J(()=>kvota.inp.use=true);await p.waitForFunction(n=>Object.values(kvota.S.lv).reduce((a,b)=>a+b)>n,n,{timeout:6000}).catch(()=>{});await J(()=>kvota.inp.use=false);await p.waitForTimeout(250)}
 ok('all four upgrades can be bought',await J(()=>JSON.stringify(kvota.S.lv)==='{"carry":1,"depth":1,"value":1,"tool":4}'),await J(()=>JSON.stringify(kvota.S.lv)));
 for(const t of[1,2,3]){ok('type '+t+' can be reached',await J(t=>!!reach(t),t));await p.waitForTimeout(300);await J(()=>kvota.inp.use=true);await p.waitForFunction(()=>c0.opened,null,{timeout:25000}).catch(()=>{});await J(()=>kvota.inp.use=false);ok('type '+t+' opens',await J(()=>c0.opened),await J(()=>c0.list?.length+' pieces, '+c0.list?.reduce((a,b)=>a+b.units,0)+' items'));
  if(t===1){await J(()=>{kvota.held.length=0});continue}
  await J(()=>{kvota.held.length=0;c0.list=[];c0.slot=[]});await J(()=>kvota.inp.use=true);await p.waitForFunction(()=>!kvota.boxes.has(c0),null,{timeout:15000}).catch(()=>{});await J(()=>kvota.inp.use=false);ok('  empty one can be knocked apart',await J(()=>!kvota.boxes.has(c0)))}}
if(part==='d'){
 // container: thousands in one go
 const n=await J(()=>{kvota.S.lv.tool=4;kvota.S.lv.carry=2;window.c0=[...kvota.boxes].find(b=>b.cont&&b.x>-17);Object.assign(kvota.me,{x:c0.x,z:c0.z-3-1.5,y:0,yaw:Math.PI,pitch:-.05});kvota.openBox(c0);return c0.list.reduce((a,b)=>a+b.units,0)});ok('container is crammed with thousands of pieces',await J(()=>c0.list.length)>4500,await J(()=>c0.list.length)+' pieces, '+n+' items');
 await adv(200);ok('some of it falls out when the doors open',await J(()=>kvota.items.size>=15),await J(()=>kvota.items.size));
 ok('only what can be seen is drawn',await J(()=>{kvota.cull(c0);return c0.see.length>60&&c0.see.length<700}),await J(()=>c0.see.length));
 const w=await J(()=>{let n=c0.list.length,mx=0,ms=0;while(c0.list.length>40){c0.list.length-=40;const t=performance.now();kvota.cull(c0);ms=Math.max(ms,performance.now()-t);mx=Math.max(mx,c0.see.length)}return{mx,ms:+ms.toFixed(1),left:c0.list.length}});ok('stays light while it is emptied',w.mx<800,JSON.stringify(w));
 await J(()=>{for(const i of kvota.items)i.b.setTranslation({x:9,y:-3,z:9},true);kvota.fillBox(c0);kvota.cull(c0);Object.assign(kvota.me,{z:c0.z-3-.95,x:c0.x,vx:0,vz:0,pitch:-.2})});await p.waitForTimeout(400);await J(()=>kvota.inp.use=true);await p.waitForFunction(()=>kvota.held.length>=4,null,{timeout:15000}).catch(()=>{});await J(()=>kvota.inp.use=false);ok('junk can be taken from it',await J(()=>kvota.held.length)>=4,await J(()=>kvota.held.length));
 await J(()=>{kvota.held.length=0;kvota.doFlush()});await adv(330);await J(()=>{for(const t of[...kvota.bales,...kvota.bales])kvota.spawnItem(t,{x:7.6+Math.random(),y:1,z:Math.random()},{x:0,y:0,z:0})});await adv(150);const c=await J(()=>[kvota.pitU,kvota.S.count]);await J(()=>kvota.doFlush());await adv(330);ok('sluice pays for every item in the packs',await J(c=>kvota.S.count===c[1]+c[0]&&c[0]>=80,c),c+' -> '+await J(()=>kvota.S.count));
 // restocking out of sight
 const b4=await J(()=>{const{K}=kvota;let n=0;for(const c of[...K.crates]){if(c.x<-55&&c.ti<2&&n<30){K.promote(c);K.destroy(c);n++}}Object.assign(kvota.me,{x:-5,z:0,yaw:0});return K.stat().crates});await adv(200);await J(()=>{let l=0;for(let i=0;i<260;i++){kvota.K.restock(1,kvota.items);l++}});const af=await J(()=>kvota.K.stat().crates);ok('stock is refilled out of sight',af>b4,b4+' -> '+af)}
if(part==='f'){
 // a restless worker: runs, jumps, climbs, pulls crates out at random. Must never get stuck, sink or leave the building
 const r=await J(()=>{const{K,me,inp,keys}=kvota;let seed=7;const rn=()=>(seed=(seed*16807)%2147483647)/2147483647;let out=0,sunk=0,stuck=0,mv=0,pulled=0,top=0,ms=0,mx=0,lx=me.x,lz=me.z;const t0=performance.now();
  for(let i=0;i<9000&&performance.now()-t0<45000;i++){if(i%50===0){me.yaw=rn()*6.283;inp.mx=inp.my=0;keys.KeyW=true;keys.Space=rn()<.5;if(i%600===0&&i){Object.assign(me,{x:-8-rn()*50,z:(rn()<.5?1:-1)*(rn()<.5?1:11),y:0,vx:0,vy:0,vz:0})}}
   if(i%90===45){let b=null,bd=9;for(const c of K.crates){const d=(c.x-me.x)**2+(c.z-me.z)**2+(c.y-me.y-1)**2;if(d<bd&&c.T.lift){bd=d;b=c}}if(b){K.promote(b);kvota.grabBox(b);kvota.dropBox();b.b.setLinvel({x:(rn()-.5)*8,y:3,z:(rn()-.5)*8},true);pulled++}}
   const a=performance.now();kvota.step(1/60);const d=performance.now()-a;ms+=d;mx=Math.max(mx,d);top=Math.max(top,me.y);if(!Number.isFinite(me.x)||me.x<-66||Math.abs(me.z)>22||me.x>15.2)out++;if(me.x<0&&me.y<-.01)sunk++;
   if(i%600===599){if(Math.hypot(me.x-lx,me.z-lz)<.05)stuck++;lx=me.x;lz=me.z;mv++}}
  keys.KeyW=keys.Space=false;return{out,sunk,stuck,mv,pulled,top:+top.toFixed(1),ms:+(ms/9000).toFixed(2),max:+mx.toFixed(1),loose:[...K.boxes].filter(b=>!b.cont&&!b.fix).length,crates:K.crates.size}});ok('never leaves, sinks or gets stuck',!r.out&&!r.sunk&&!r.stuck&&r.mv>5,JSON.stringify(r))}
if(part==='e'){
 await J(()=>{kvota.S.lv.depth=4});const L=await J(()=>{const all=[...kvota.types,...kvota.bales];let i=0,mx=0;const t=performance.now();for(let k=0;k<1000;k++){if(i<470&&k%2===0){kvota.spawnItem(kvota.types[i%200],{x:7.6+Math.sin(i)*1.6,y:1.3,z:Math.cos(i*1.3)*1.6},{x:0,y:-3,z:0});i++}const a=performance.now();kvota.step(1/60);mx=Math.max(mx,performance.now()-a)}return{pit:kvota.pitN,avg:((performance.now()-t)/1000).toFixed(2),max:mx.toFixed(1)}});ok('470 pieces in the pit',L.pit>440,JSON.stringify(L));
 console.log('idle step ms',await J(()=>{const t=performance.now();for(let k=0;k<300;k++)kvota.step(1/60);return((performance.now()-t)/300).toFixed(2)}));
 await place(4.2,-1,-Math.PI/2-.35,-.6);await p.waitForTimeout(300);await g.shot('deep',2);await J(()=>kvota.doFlush());await adv(330);ok('all released and paid',await J(()=>kvota.pitN===0&&kvota.S.count>=440),await J(()=>[kvota.S.count,kvota.items.size]+''));
 console.log('draw',await J(()=>{const i=kvota.ren.info;i.autoReset=false;i.reset();kvota.ren.render(kvota.scene,kvota.cam);return JSON.stringify(i.render)}))}
console.log(bad?bad+' FAILED':'all fine');await g.b.close();
