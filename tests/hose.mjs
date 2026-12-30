// the suction hose at the containers: node tests/hose.mjs use (take it, suck a container dry, the clog), node tests/hose.mjs team (two of them: helmet, basket, knocking, who holds it)
import {open} from './lib.mjs';
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'  ok  ':'FAIL  ',n,x)},part=process.argv[2]||'use';
const buy=()=>{Object.assign(kvota.S.lv,{tool:4,depth:9,belt:4,press:4,hose:2});kvota.levels();kvota.speed=0;kvota.begun=true};
if(part==='use'){const g=await open({w:320,h:180,blind:'late'}),{J}=g;await J(buy);
 const r=await J(()=>{const k=kvota,o={},run=(n,d=6)=>{for(let i=0;i<n;i++){k.step(1/60);if(i%d===0)k.draw(d/60)}},b=aContainer(2),h=k.hose;run(30);const s=h.list.find(s=>s.own.includes(b.cont)),sd=s.side;o.two=h.list.length;o.hang=s.nz.position.y;
  // the way to it is clear: he looks at the nozzle and takes it
  const go=(x,z,yaw,pitch=0)=>Object.assign(k.me,{x,z,y:0,vx:0,vz:0,yaw,pitch});const face=sd>0?Math.PI:0;go(s.x0,sd*13.5,face,-.2);run(6);k.look();o.see=k.target?.kind;k.inp.use=true;k.hands(1/60);k.inp.use=false;k.hands(1/60);run(3);o.mine=h.mine===s;o.both=k.broom.on&&k.broom.kind===2;
  // a container as it is opened by hand, then sucked empty
  k.openBox(b);run(90);const all=()=>[...k.items].reduce((n,i)=>n+k.uOf(i),0),press=()=>k.press.held(),w0=k.press.list[0].worth;const u0=k.K.unitsOf(b);s.left=1e9;const c0=[...k.items].filter(i=>i.box===b).length;
  go(b.cont.x,sd*14.4,face,-.25);const t0=all(),p0=press();k.inp.thr=true;run(120);k.inp.thr=false;run(10);const a1=all(),p1=press();o.took=t0-a1;o.got=p1-p0;o.rate=(t0-a1)/2;o.worth=k.press.list[0].worth-w0>=o.got-1;
  o.len=s.P.every(p=>Number.isFinite(p.x+p.y+p.z));o.under=Math.min(...s.P.map(p=>p.y));
  // stuck: nothing comes until it has been knocked four times by himself
  s.left=1;k.inp.thr=true;run(20);o.clog=s.clog;const a2=all();run(40);o.shut=all()===a2;o.hits=0;while(s.clog&&o.hits<9){k.inp.use=true;k.hands(1/60);k.inp.use=false;k.hands(1/60);o.hits++}s.left=1e9;run(20);o.again=all()<a2;
  // too far, and it slips out of his hands
  k.inp.thr=false;go(s.x0+12,sd*10,face);run(4);o.slip=!h.mine&&!k.broom.on;run(240);o.back=Math.abs(s.nz.position.x-s.x0)<.1;
  // Q puts it away, too
  go(s.x0,sd*13.5,face,-.2);run(6);h.use(s);run(3);const m=h.mine===s;k.doQ();run(3);o.q=m&&!h.mine&&!k.broom.on;return o});
 ok('one on either side',r.two===2);ok('the nozzle hangs within reach',r.hang>1&&r.hang<2.4,r.hang.toFixed(2));ok('looking at it is enough',r.see==='hose',r.see);ok('E takes it, with both hands',r.mine&&r.both);
 ok('it sucks about as fast as the board says',r.rate>50&&r.rate<100,r.rate);ok('every piece ends in the press, none is lost and none is made up',r.took===r.got&&r.took>0,r.took+' '+r.got);ok('with what it is worth',r.worth);ok('the hose lies on the floor, not under it',r.len&&r.under>.05,r.under);
 ok('something gets stuck',r.clog===4,r.clog);ok('then nothing comes',r.shut);ok('four knocks by oneself',r.hits===4,r.hits);ok('and it goes on',r.again);ok('it is only so long',r.slip);ok('the spring takes it back',r.back);ok('Q puts it away',r.q);
 console.log(bad?bad+' FAILED':'all fine');await g.b.close();process.exit(bad?1:0)}
