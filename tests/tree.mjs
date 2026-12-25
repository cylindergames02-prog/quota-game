// the upgrades: node tests/tree.mjs (only the data, no browser), node tests/tree.mjs play (what the new ones do)
import {UP,node,missing,price,shown} from '../js/tree.js';import {LINES} from '../js/lines.js';import {sim} from '../tools/balance.mjs';
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'  ok  ':'FAIL  ',n,x)};
if(process.argv[2]==='play'){const{open}=await import('./lib.mjs');const g=await open({w:320,h:180}),{J}=g;
 const r=await J(()=>{const{S,me,keys,items,types,relics,step,phone,JOBS}=kvota,run=n=>{for(let i=0;i<n;i++)step(1/60)},o={},L=S.lv,small=types.find(t=>t.R<.06);kvota.speed=0;kvota.jack=0;
  const walk=()=>{Object.assign(me,{x:-9,z:0,y:0,yaw:Math.PI/2,vx:0,vz:0});keys.KeyW=true;run(40);const x=me.x;run(30);keys.KeyW=false;return(x-me.x)*2};o.walk=walk();L.shoes=5;o.shoes=walk();L.shoes=0;
  const thr=()=>{for(const i of[...items])kvota.take(i);kvota.basket.clear();Object.assign(me,{x:-9,z:0,y:0,yaw:Math.PI/2,pitch:0,vx:0,vz:0});kvota.cam.rotation.set(0,me.yaw,0);kvota.cam.updateMatrixWorld();kvota.grab(small,kvota.cam.position,new kvota.THREE.Quaternion());kvota.inp.thr=true;const n=items.size;for(let i=0;i<60&&items.size===n;i++)kvota.hands(1/60);kvota.inp.thr=false;const v=[...items].at(-1).b.linvel();return Math.hypot(v.x,v.z)};o.thr=thr();L.throw=4;o.thr2=thr();L.throw=0;for(const i of[...items])kvota.take(i);kvota.basket.clear();
  const put=(t,far)=>{const it=kvota.spawnItem(t,{x:7.6,y:1.2,z:0},{x:0,y:0,z:0});it.far=far;run(70);return it.bonus};o.trick=[put(small,8)];L.trick=5;o.trick.push(put(small,8));kvota.doFlush();run(300);L.trick=0;
  const rel=relics.find(t=>t.tier===0)||relics[0];let c=S.cash;put(rel);kvota.doFlush();run(300);o.rel=S.cash-c;L.eye=5;c=S.cash;put(rel);kvota.doFlush();run(300);o.rel2=S.cash-c;L.eye=0;
  L.brim=5;for(let i=0;i<40;i++)kvota.spawnItem(small,{x:7.6+Math.sin(i)*1.3,y:1.2+i*.1,z:Math.cos(i)*1.3},{x:0,y:0,z:0});run(400);o.n=kvota.pitN;c=S.cash;kvota.doFlush();run(300);o.brim=S.cash-c;L.brim=0;
  const call=()=>{phone.reset();phone.next=JOBS[0];phone.ringing=5;phone.answer();S.stat.pieces=(S.stat.pieces||0)+500;phone.step(1/60);const d=phone.double;phone.double=0;return d};o.call=call();L.phone=4;o.call2=call();L.phone=0;
  const wind=()=>{me.sta=0;me.spent=true;Object.assign(me,{x:-9,z:0,y:0,vx:0,vz:0});run(60);return me.sta};o.wind=wind();L.wind=4;o.wind2=wind();L.wind=0;
  // a full sluice at every speed: everything is paid
  const fl=()=>{const c0=S.count;for(let i=0;i<30;i++)kvota.spawnItem(small,{x:7.6+Math.sin(i)*1.3,y:1.2+i*.1,z:Math.cos(i)*1.3},{x:0,y:0,z:0});run(330);const n=kvota.pitN;kvota.doFlush();let k=0;while(kvota.flush.t>0&&k<400){run(1);k++}run(5);return[n,S.count-c0,k]};L.count=0;o.fl=fl();L.flush=4;L.depth=11;run(300);o.fl2=fl();L.flush=0;return o});
 ok('safety shoes',Math.abs(r.shoes/r.walk-1.28)<.04,[r.walk,r.shoes].map(v=>v.toFixed(2)).join());ok('throwing arm',Math.abs(r.thr2/r.thr-1.55)<.12,[r.thr,r.thr2].map(v=>v.toFixed(2)).join());ok('trick shots',r.trick.join()==='3,7',r.trick.join());ok('collector\'s eye',r.rel>1&&r.rel2===r.rel*6,[r.rel,r.rel2].join());ok('to the brim',r.n===40&&r.brim===80,[r.n,r.brim].join());ok('second wind',Math.abs(r.wind2/r.wind-2.6)<.1,[r.wind,r.wind2].map(v=>v.toFixed(2)).join());ok('faster plumbing, and everything is paid',r.fl[0]===r.fl[1]&&r.fl2[0]===r.fl2[1]&&r.fl2[2]<r.fl[2]*.68,r.fl+' / '+r.fl2);ok('company phone',r.call===60&&r.call2===180,[r.call,r.call2].join());
 // long arms: something hanging in the air four metres away
 const reach=async l=>{await J(l=>{const{me}=kvota;kvota.speed=1;kvota.S.lv.reach=l;for(const i of[...kvota.items])kvota.take(i);window.far=kvota.spawnItem(kvota.types.find(t=>t.R>.2)||kvota.types.at(-1),{x:-13,y:1.62,z:0},{x:0,y:0,z:0},undefined,undefined,{hold:true});Object.assign(me,{x:-9,z:0,y:0,yaw:Math.PI/2,pitch:0,vx:0,vz:0})},l);return g.p.waitForFunction(()=>kvota.target===far,null,{timeout:9000}).then(()=>true,()=>false)};
 r.reach=[await reach(0),await reach(4)];ok('long arms',r.reach.join()==='false,true',r.reach.join());
 // an old save keeps what was bought
 const old=await J(()=>{const S=JSON.parse(JSON.stringify(kvota.S));S.v=3;for(const k of['throw','trick','wheels','shoes','stock','eye','sweep','brim','phone','reach','wind','luck','flush'])delete S.lv[k];Object.assign(S.lv,{count:4,cart:2,value:11,strength:0});return JSON.stringify(S)});
 await g.p.addInitScript(s=>localStorage.setItem('kvota-proto-1',s),old);await g.p.reload();await g.p.waitForFunction(()=>window.kvota,null,{timeout:60000});
 const s=await J(()=>{const S=kvota.S;return[S.v,S.lv.count,kvota.tree.UP.find(u=>u.key==='count').v[S.lv.count],S.lv.cart,S.lv.value,S.lv.throw].join()});ok('an old game goes on',s==='4,5,7,2,11,0',s);
 console.log(bad?bad+' FAILED':'all fine');await g.b.close();process.exit(bad?1:0)}
const none=Object.fromEntries(UP.map(u=>[u.key,0]));
ok('every key once',new Set(UP.map(u=>u.key)).size===UP.length,UP.length);ok('nothing is drawn on top of another',new Set(UP.map(u=>u.at.join())).size===UP.length);
ok('a price for every step, each higher than the last',UP.every(u=>u.cost.length===u.v.length-1&&u.cost.every((c,i)=>c>0&&(!i||c>u.cost[i-1]))));
ok('conditions exist and can be met',UP.every(u=>u.req.every(([k,n])=>node(k)&&n<=shown(node(k),node(k).v.length-1)&&n>node(k).own)));
const lv={...none};let r=0,did=1;while(did){did=0;r++;for(const u of UP)if(price(u,lv)!=null&&!missing(u,lv).length){lv[u.key]++;did=1}}ok('everything can be reached',UP.every(u=>lv[u.key]===u.v.length-1),r+' rounds');
ok('six or more to choose from at the start',UP.filter(u=>!missing(u,none).length).length>=6);ok('the cart is not there at first',missing(node('cart'),none).length>0);ok('quick sweeping wants a level 3 broom',missing(node('sweep'),{...none,broom:1}).length===1&&!missing(node('sweep'),{...none,broom:2}).length);
ok('a team pays more',price(UP[0],none,3)===3*price(UP[0],none,1));ok('the office has words for a purchase',LINES.buy.length>0);
for(const[n,eff,a,b]of[[1,.72,85,118],[2,.62,75,118],[5,.5,75,118]]){const s=sim({n,eff}),w=Math.max(...s.gaps.map(g=>g[0]))/60;ok(`${n} at work: under two hours, never more than a quarter of an hour without a purchase`,s.t/60>a&&s.t/60<b&&w<15,`${(s.t/60).toFixed(0)} min, longest wait ${w.toFixed(1)}`)}
console.log(bad?bad+' FAILED':'all fine');process.exit(bad?1:0);
