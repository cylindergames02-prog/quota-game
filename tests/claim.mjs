// Money for achievements: node tests/claim.mjs
import {open} from './lib.mjs';
const g=await open({w:900,h:506,blind:true}),{J,p,adv,place}=g;let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'  ok ':'FAIL ',n,x)};
await J(()=>{kvota.phone.wait=1e9;kvota.S.cash=0;kvota.S.count=0});const cash=()=>J(()=>kvota.S.cash),wait=()=>J(()=>kvota.awards.waiting()),tick=async()=>{for(let i=0;i<4;i++){await adv(20);await J(async()=>{for(let k=0;k<12;k++)await new Promise(requestAnimationFrame)})}};
await tick();ok('nothing to collect at first',await wait()===0&&await J(()=>document.getElementById('due').textContent)==='');
const see=i=>J(i=>{const V=kvota.THREE.Vector3,a=new V(),b=new V(),m=kvota.me;kvota.awards.awardEdge(i,1,a);kvota.awards.awardEdge(i,-1,b);a.add(b).multiplyScalar(.5);Object.assign(m,{x:a.x+1.3,z:a.z,y:0,vx:0,vz:0,yaw:Math.PI/2,pitch:Math.atan2(a.y-1.62,1.3)});kvota.cam.position.set(m.x,1.62,m.z);kvota.cam.rotation.set(m.pitch,m.yaw,0);kvota.look();return[kvota.target?.kind,kvota.target?.i,document.getElementById('bub').textContent].join('|')},i);
const N=await J(()=>kvota.awards.AWARDS.length),all=[];for(let i=0;i<N;i++){const s=await see(i);all.push(s.startsWith('award|'+i+'|')&&s.length>20)}ok('each one can be looked at and says what it wants',all.every(Boolean),all.map((v,i)=>v?'':i).filter(String).join()+' '+(await see(1)));
await see(1);await p.keyboard.press('e',{delay:300});ok('nothing for nothing',await cash()===0);
// 260 pieces: the first one, and two steps of the second
await J(()=>{kvota.S.count=260});await tick();ok('three steps are reached at once',await J(()=>[kvota.S.got.first,kvota.S.got.hundred].join())==='1,2',await J(()=>JSON.stringify(kvota.S.got)));
ok('nobody pays by himself',await cash()===0&&await wait()===90,await wait());ok('it says how much is waiting',/\$90 to collect/.test(await J(()=>document.getElementById('due').textContent)),await J(()=>document.getElementById('due').textContent));
const key=async()=>{const c=await cash();await p.keyboard.down('e');for(let i=0;i<60&&await cash()===c;i++)await p.waitForTimeout(60);await p.keyboard.up('e');await p.waitForTimeout(150)};
ok('collect it',/COLLECT|Collect/.test(await see(1)),await see(1));await key();ok('both steps of the one looked at',await cash()===80,await cash());await key();ok('and then what else is waiting',await cash()===90&&await wait()===0,await cash());await J(()=>kvota.claim(1));ok('never twice',await cash()===90);
// what was not multiplied stays that way
await J(()=>{kvota.S.count=500});await tick();ok('the next step pays the next sum',await wait()===120,await wait());
// the pipe gives furniture back: the same chair over and over is one chair
const sofa=await J(()=>{const a=kvota.awards.AWARDS.find(q=>q.key==='props'),was=JSON.stringify(kvota.S.stat);kvota.S.stat.prop20=9;const o=a.now();kvota.S.stat.prop30=1;const t=a.now();kvota.S.stat=JSON.parse(was);return[o,t].join()});ok('every piece of furniture counts once',sofa==='1,2',sofa);
// containers and colossal crates: emptied, not only opened
{const far=()=>J(()=>[kvota.S.stat.gone4||0,kvota.S.stat.gone3||0,[...kvota.boxes].filter(b=>b.cont&&b.empty).length]),a=await far();await J(()=>{const c=window.c0=[...kvota.boxes].find(b=>b.cont&&!b.empty&&!b.opened);kvota.openBox(c);const{K}=kvota;K.settle(K.born(3,-15,1.16,0,new kvota.THREE.Quaternion(),null));const c3=window.c3=[...K.crates].at(-1);K.promote(c3);K.prise(c3);kvota.openBox(c3)});await adv(200);const b=await far();
 await J(()=>{for(const c of[c0,c3]){c.todo.length=0;c.moving=false;if(c.cont)c.cur=3;for(const i of[...kvota.items])kvota.take(i);kvota.basket.clear();for(const k of[...kvota.boxes])if(k!==c0&&k!==c3&&!k.cont&&Math.abs(k.x-c.x)<3.3&&Math.abs(k.z-c.z)<3.3)kvota.K.vanish(k);c.n=0;c.popT=9}});await adv(120);const c=await far();await adv(120);const d=await far();
 ok('nothing is emptied at the start',a[0]===0&&a[1]===0,a.join());ok('opening one is not enough',b[0]===0&&b[1]===0,b.join());ok('emptied ones count once',c[0]===1&&c[1]===1&&d[0]===1&&d[1]===1,c.join()+' '+d.join())}
// the saved game, and an old one
await J(()=>kvota.keep());const s=await J(()=>{const S=JSON.parse(JSON.stringify(kvota.S));S.v=6;S.lv.value=9;S.lv.eye=2;S.lv.brim=3;S.cash=9e5;S.count=5200;S.got={first:1,hundred:1};delete S.clm;return JSON.stringify(S)});
await p.reload();await p.waitForFunction(()=>window.kvota,null,{timeout:60000});ok('it is saved',await J(()=>kvota.S.clm.hundred===2&&kvota.S.got.hundred===3&&kvota.S.cash===90),await J(()=>JSON.stringify([kvota.S.clm,kvota.S.got])));
await p.addInitScript(s=>localStorage.setItem('kvota-proto-1',s),s);await p.reload();await p.waitForFunction(()=>window.kvota,null,{timeout:60000});const o=await J(()=>[kvota.S.v,kvota.S.cash,'value'in kvota.S.lv,'eye'in kvota.S.lv,JSON.stringify(kvota.S.clm)].join());ok('an old game: no wages any more, no money from them, nothing collected yet',o==='8,5200,false,false,{}',o);
console.log(bad?bad+' failed':'all fine');await g.b.close();process.exit(bad?1:0);
