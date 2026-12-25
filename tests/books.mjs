// Exactly one million things in the hall, and an empty hall at the end: node tests/books.mjs
import {open} from './lib.mjs';
const g=await open({w:320,h:180,blind:true}),{J,adv}=g;let bad=0;const ok=(n,v,x='')=>{console.log(v?'  ok ':'FAIL ',n,x);if(!v)bad++};
const st=()=>J(()=>({there:kvota.books.there(),owed:kvota.books.owed(),n:kvota.K.crates.size,far:Math.min(0,...[...kvota.K.crates].map(c=>c.x)),near:[...kvota.K.crates].filter(c=>c.x>-12).length}));
// from the sluice room, looking away: nothing has to be shown, so it goes quickly
const away=async()=>{await J(()=>Object.assign(kvota.me,{x:8,z:4.5,yaw:-Math.PI/2,pitch:0,vx:0,vz:0}));await J(()=>new Promise(r=>setTimeout(r,500)))};await away();
const a=await st();ok('exactly one million at the start',a.there===1e6&&a.owed===1e6,JSON.stringify(a));
// what the contents say is what comes out
const u=await J(()=>{const{K,boxes,fillBox}=kvota,o=[];for(const ti of[0,1,2,3]){const c=[...K.crates].filter(c=>c.ti===ti&&!K.above(c).length)[3],n=K.unitsOf(c),t0=kvota.books.there(),l=kvota.luck;K.promote(c);fillBox(c);kvota.stuff(c,1e4);c.opened=true;o.push([ti,n,kvota.books.there()-t0])}return o});ok('opening a crate changes nothing in the sum',u.every(q=>q[2]===0),JSON.stringify(u));
await J(()=>{for(const i of[...kvota.items])kvota.take(i);kvota.basket.clear();kvota.K.reset();kvota.books.reset()});await adv(20);ok('a new stock is whole again',(await st()).there===1e6);
await J(()=>{kvota.S.count=300000});await adv(700);const b=await st();ok('300,000 delivered: that much is gone, from the far end',b.there>=b.owed&&b.there-b.owed<3000&&b.far>a.far+5&&b.near>=a.near*.9,JSON.stringify(b));
const c0=await J(()=>{const t=[...kvota.boxes].filter(b=>b.cont);return[t.length,t.filter(b=>b.empty&&b.opened).length]});ok('containers at the far end stand open and empty',c0[1]>=2&&c0[1]<9,c0.join());
await J(()=>kvota.K.reset());await J(()=>{kvota.books.reset();const t=performance.now();kvota.books.settle();window.ms=performance.now()-t});const c=await st();ok('the same hall after a break, at once',c.there>=c.owed&&c.there-c.owed<3000,JSON.stringify(c)+' ms '+await J(()=>Math.round(ms)));
await J(()=>{kvota.S.count=1e6-500});await adv(1500);const d=await st();ok('nearly there: next to nothing left',d.there>=500&&d.there<30000,JSON.stringify(d));
await J(()=>{kvota.S.count=1e6});await adv(30);await J(()=>new Promise(r=>setTimeout(r,3600)));await adv(200);const e=await st();ok('one million: the hall is empty',e.there===0&&e.n===0,JSON.stringify(e));
await J(()=>document.getElementById('reset').onclick());await J(()=>document.getElementById('reset').onclick());await adv(20);const f=await st();ok('start over: everything is back',f.there===1e6&&f.owed===1e6,JSON.stringify(f));
// and somebody who watches sees them burn, a few at a time
await J(()=>{kvota.start?.();Object.assign(kvota.me,{x:-44,z:0,yaw:Math.PI/2,pitch:0});kvota.S.count=9000});const w=await J(async()=>{let m=0;for(let i=0;i<60;i++){for(let q=0;q<5;q++)kvota.step(1/60);await new Promise(r=>setTimeout(r,30));m=Math.max(m,kvota.K.going.length)}return m});ok('whoever looks sees them burn away',w>0&&w<=14,w);
console.log(bad?bad+' FAILED':'all fine');await g.b.close();process.exit(bad?1:0)
