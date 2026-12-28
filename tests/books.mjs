// Exactly one million things in the hall, and an empty hall at the end: node tests/books.mjs
import {open} from './lib.mjs';
const g=await open({w:320,h:180,blind:true}),{J,adv}=g;let bad=0;const ok=(n,v,x='')=>{console.log(v?'  ok ':'FAIL ',n,x);if(!v)bad++};
const st=()=>J(()=>({there:kvota.books.there(),owed:kvota.books.owed(),n:kvota.K.crates.size,far:Math.min(0,...[...kvota.K.crates].map(c=>c.x)),near:[...kvota.K.crates].filter(c=>c.x>-12).length}));
// from the sluice room, looking away: nothing has to be shown, so it goes quickly
const away=async()=>{await J(()=>Object.assign(kvota.me,{x:8,z:4.5,yaw:-Math.PI/2,pitch:0,vx:0,vz:0}));await J(()=>new Promise(r=>setTimeout(r,500)))};await away();
const a=await st();ok('exactly one million at the start',a.there===1e6&&a.owed===1e6,JSON.stringify(a));
// what the contents say is what comes out
const u=await J(()=>{const{K,boxes,fillBox}=kvota,o=[];for(const ti of[0,1,2,3]){const c=[...K.crates].filter(c=>c.ti===ti&&!K.above(c).length)[3],n=K.unitsOf(c),t0=kvota.books.there(),l=kvota.luck;K.promote(c);fillBox(c);kvota.stuff(c,1e4);c.opened=true;o.push([ti,n,kvota.books.there()-t0])}return o});ok('opening a crate changes nothing in the sum',u.every(q=>q[2]===0),JSON.stringify(u));
const gone=await J(()=>{const{K,items}=kvota,c=[...K.crates].filter(c=>c.ti===2&&!K.above(c).length)[5];K.promote(c);kvota.fillBox(c);kvota.stuff(c,1e4);c.opened=true;const n=[...items].filter(i=>i.box===c).length;K.destroy(c);let e='';try{for(let i=0;i<30;i++)kvota.step(1/60)}catch(x){e=x.message}return[n,[...items].filter(i=>i.box===c).length,e]});ok('a crate that is gone leaves its junk behind, loose',gone[0]>9&&!gone[1]&&!gone[2],gone.join());
const w=await J(()=>{const{K,boxes,fillBox}=kvota,o=[],t0=kvota.books.there();for(const c of boxes)if(c.cont){fillBox(c);o.push(kvota.books.there()-t0)}return o});ok('nor does opening a container',w.length===10&&w.every(q=>q===0),w.join());
await J(()=>{for(const i of[...kvota.items])kvota.take(i);kvota.basket.clear();kvota.K.reset();kvota.books.reset()});await adv(20);ok('a new stock is whole again',(await st()).there===1e6);
const back=n=>J(n=>{kvota.S.count=n;kvota.K.reset();kvota.books.reset();const t=performance.now();kvota.books.settle();return Math.round(performance.now()-t)},n);
const ms=await back(300000),b=await st();ok('300,000 delivered: that much is gone, from the far end',b.there<=b.owed&&b.owed-b.there<60&&b.far>a.far+5&&b.near>=a.near*.9,JSON.stringify(b)+' ms '+ms);
const c0=await J(()=>{const t=[...kvota.boxes].filter(b=>b.cont);return[t.length,t.filter(b=>b.empty&&b.opened).length]});ok('containers at the far end stand open and empty',c0[1]>=2&&c0[1]<9,c0.join());
await adv(60*20);const c=await st();ok('nothing is thrown back for what is missing: it waits',await J(()=>kvota.items.size)===0&&c.owed-c.there===b.owed-b.there,JSON.stringify(c));
await J(()=>{kvota.S.lv.depth=9;kvota.S.lv.belt=1;kvota.S.lv.press=1;kvota.levels()});await adv(60*20);const cc=await st();ok('and is in the press once there is one',cc.there===cc.owed,JSON.stringify(cc));await J(()=>{kvota.S.lv.press=kvota.S.lv.belt=0;kvota.press.list.forEach(m=>m.load=m.worth=0);kvota.levels()});
await J(()=>{for(const i of[...kvota.items])kvota.take(i);kvota.basket.clear()});await back(1e6-500);const d=await st();ok('nearly there: next to nothing left',d.there>400&&d.there<=500&&d.n<12,JSON.stringify(d));
// what rolled where nobody gets to comes back by itself when it is the last there is
const lost=await J(()=>{kvota.speed=0;const{S,K,me,items}=kvota,run=n=>{for(let i=0;i<n;i++)kvota.step(1/60)},n0=S.count;for(const i of[...items])kvota.take(i);kvota.basket.clear();for(const k of[...K.crates])K.destroy(k);for(let i=0;i<12;i++)kvota.spawnItem(kvota.types[i],{x:-40+i*.2,y:.3,z:-20.5},{x:0,y:0,z:0});S.count=1e6-12;Object.assign(me,{x:-20,z:2,y:0});
 const near=()=>[...items].filter(i=>i.counted).length;run(60*140);const a=near();run(60*240);const b=near();kvota.speed=1;return[a,b,items.size]});ok('the last pieces, out of reach, lie in the sluice after a while',lost[0]===0&&lost[1]===12&&lost[2]===12,lost.join());await away();
await J(()=>{for(const i of[...kvota.items])kvota.take(i);kvota.basket.clear();kvota.S.count=1e6});await adv(30);await J(()=>new Promise(r=>setTimeout(r,3600)));await adv(200);const e=await st();ok('one million: the hall is empty',e.there===0&&e.n===0,JSON.stringify(e));
await J(()=>document.getElementById('reset').onclick());await J(()=>document.getElementById('reset').onclick());await adv(20);const f=await st();ok('start over: everything is back',f.there===1e6&&f.owed===1e6,JSON.stringify(f));
console.log(bad?bad+' FAILED':'all fine');await g.b.close();process.exit(bad?1:0)
