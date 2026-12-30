// the cleaning robot: node tests/robot.mjs work (it finds junk, fills its tank, pours it onto the belt), node tests/robot.mjs fate (stuck, kicked, on the belt, in the sluice, out of the pipe, saved and loaded)
import {open} from './lib.mjs';
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'  ok  ':'FAIL  ',n,x)},part=process.argv[2]||'work';
const g=await open({w:320,h:180,blind:'late'}),{J}=g;
await J(()=>{const k=kvota;Object.assign(k.S.lv,{tool:4,depth:9,belt:4,wide:1,broom:4,flush:4,robot:2,robots:0});k.levels();k.speed=0;k.begun=true;k.phone.wait=1e9;window.r=k.robot.live[0];r.fuse=1e9;
 window.run=(s,f)=>{for(let i=0;i<s*60;i++){k.step(1/60);if(i%6===0)k.draw(.1);if(f?.(i))return i/60}return s};window.away=()=>Object.assign(k.me,{x:9,z:-7,y:0,vx:0,vz:0});away();
 window.strew=(n,x,z,w=3)=>{const T=k.types.filter(t=>!t.cube&&!t.relic&&t.units===1&&t.R<.2);for(let i=0;i<n;i++)k.spawnItem(T[(i*7)%T.length],{x:x+Math.sin(i*2.4)*w*Math.sqrt(i/n),y:.3,z:z+Math.cos(i*2.4)*w*Math.sqrt(i/n)},{x:0,y:0,z:0})};
 /** everything there is: on the floor, on the belt, in the sluice, in the tank, and what has gone down */
 window.sum=()=>[...k.items].filter(i=>!i.box&&!i.paid).reduce((n,i)=>n+k.uOf(i),0)+k.robot.held()+k.S.count});
if(part==='work'){const q=await J(()=>{const k=kvota,o={};o.at=[r.x,r.z];o.free=!k.robot.closed(r.x,r.z);strew(90,-9,4.6);run(1.5);o.n0=sum();const t0=performance.now();o.first=run(25,()=>r.units>0);o.full=run(80,()=>r.units>=140||r.mode===1);o.tank=r.units;o.seen=r.tank.length;o.pour=run(60,()=>r.mode===1);const u=k.robot.held(),d=k.belt.riders.size;o.rest=run(30,()=>!r.units);o.onBelt=k.S.count>0||k.belt.riders.size>d;run(40);o.left=[...k.items].filter(i=>!i.box&&!i.belt&&!i.counted&&i.b.translation().x<0&&i.b.translation().y<.5&&!i.t.relic&&!k.robot.closed(i.b.translation().x,i.b.translation().z)).length;o.n1=sum();o.ms=(performance.now()-t0);
  // somebody stands in its way
  r.x=-19;r.z=1.8;r.path=null;r.wait=9;strew(12,-14,2.2,.5);run(1);Object.assign(k.me,{x:-17.4,z:3.4,y:0});k.hits=0;const f=k.eyes.on;k.eyes.on=(e,w,...a)=>{if(e==='robot'&&w==='bump')k.hits++;return f(e,w,...a)};r.wait=0;away();run(.2);o.way=!!r.path;Object.assign(k.me,{x:-17.6,z:2.2,y:0});o.bump=run(9,()=>k.hits>0);o.hits=k.hits;away();o.after=run(40,()=>r.units>=10);k.eyes.on=f;
  // a second one
  k.S.lv.robots=1;k.levels();o.two=k.robot.live.length;run(3);o.apart=Math.hypot(k.robot.live[0].x-k.robot.live[1].x,k.robot.live[0].z-k.robot.live[1].z);o.drew=k.robot.live.every(s=>s.g.visible);return o});
 ok('it stands where there is room',q.free,q.at);ok('it finds the junk',q.first<20,q.first);ok('its tank fills',q.tank>40&&q.seen===q.tank,`${q.tank} in ${q.full.toFixed(0)} s`);ok('it drives to the belt and empties it there',q.pour<55&&q.rest<28&&q.onBelt,`${q.pour} ${q.rest}`);ok('nearly all of it is gone from the floor',q.left<12,q.left);ok('nothing is lost and nothing is made up',q.n0===q.n1,q.n0+' '+q.n1);
 ok('it runs into whoever is in its way',q.hits>0,q.bump);ok('and goes on',q.after<38,q.after);ok('a second one',q.two===2&&q.apart>.8&&q.drew,q.apart)}
if(part==='fate'){const q=await J(()=>{const k=kvota,o={};strew(30,-7,5,1.2);run(1);o.n0=sum();run(30,()=>r.units>=20);o.u=r.units;
  // stuck: nothing moves until somebody kicks it
  k.robot.mode(r,3,45);const x=r.x,z=r.z;run(3);o.stay=Math.hypot(r.x-x,r.z-z)<.1&&r.mode===3;Object.assign(k.me,{x:r.x+1.2,z:r.z,y:0,yaw:Math.PI/2,pitch:-.85,vx:0,vz:0});k.draw(1/60);k.look();o.see=k.target?.kind;o.tip=k.robot.hint(r);k.inp.use=true;k.hands(1/60);k.inp.use=false;k.hands(1/60);o.free=r.mode!==3;away();run(3);o.goes=r.mode===0||r.mode===1;
  // on the belt, rescued
  const belt=()=>{r.x=-12;r.z=k.belt.HW+.5;r.path=null;k.robot.mode(r,0);k.robot.topple(r);run(1)};belt();o.lies=r.mode===4&&r.y<-.3;const x0=r.x;run(2);o.rides=r.x-x0;k.me.x=r.x;k.me.z=1.6;k.me.y=0;k.robot.use(r);run(1.5);o.out=r.mode!==4&&r.y>-.1&&!k.belt.inn(r.x,r.z);away();
  // and all the way down
  belt();r.x=2;o.down=run(20,()=>r.mode===5);run(3);o.inPit=Math.hypot(r.x-k.W.PX,r.z)<2.3&&r.y<-.3;const u=r.units;k.doFlush();o.gone=run(12,()=>r.mode===7);o.fly=run(15,()=>r.mode===8);const fx=r.x,fy=r.y;o.land=run(8,()=>r.mode===9);run(6);o.up=(r.mode===0||r.mode===1)&&Math.abs(r.roll)<.1&&r.y>-.5;o.pipe=[fx,fy];o.keeps=r.units===u||r.units<u&&r.mode===1;o.n1=sum();
  // what is in the tank is there after a break
  run(8);r.path=null;const s=JSON.parse(JSON.stringify(k.robot.state)),h=k.robot.held();k.robot.clear0();const e=k.robot.held();k.robot.state=s;o.back=h===k.robot.held()&&(!h||!e);o.hall=JSON.stringify(k.coop.world().dk).length>10;return o});
 ok('stuck it stays where it is',q.stay);ok('one sees that it needs a kick',q.see==='robot'&&/Kick it loose/.test(q.tip),q.see);ok('one kick is enough',q.free&&q.goes);ok('it falls onto the belt and rides along',q.lies&&q.rides>.4,q.rides);ok('somebody pulls it out',q.out);ok('nobody does: it lies in the sluice',q.down<19&&q.inPit,q.down);ok('it goes down with the junk',q.gone<11,q.gone);ok('the pipe spits it out again',q.fly<14&&q.land<7,q.pipe);ok('it gets up and goes on',q.up);ok('with its tank',q.keeps);ok('nothing is lost',q.n0===q.n1,q.n0+' '+q.n1);ok('the tank is in the saved hall',q.back&&q.hall)}
console.log(bad?bad+' FAILED':'all fine');await g.b.close();process.exit(bad?1:0);
