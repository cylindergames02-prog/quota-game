// Does the announcer notice the small things (js/watch.js)?  node tests/lines.mjs walk|look|junk|throw|crates|open|climb|sluice|money|special|talk|clock|belt|cranes|carts|team|crew|robot|end
// The colleagues in "team" and "crew" are made up; two real computers: the part "talk" of tests/net.mjs. Without real speech: eyes.test only notes what he would have said.
import {open} from './lib.mjs';
const part=process.argv[2]||'walk',g=await open({w:320,h:180,blind:true}),{J}=g;let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'  ok ':'FAIL',n,v?'':x)};
await J(()=>{kvota.speed=0;kvota.jack=0;kvota.phone.wait=1e9;kvota.eyes.test=true;const{me,K,S,eyes,W}=kvota;
 window.run=(s,f)=>{for(let i=0;i<s*60;i++){if(f&&f(i)===false)return;kvota.step(1/60)}};
 window.at=(x,z,y=0,yaw=0,pitch=0)=>{for(const k in kvota.keys)kvota.keys[k]=false;Object.assign(me,{x,z,y,yaw,pitch,vx:0,vy:0,vz:0,ground:true,climb:null,hang:null,inPit:0,out:0,run:false,sta:1,spent:false})};
 /** stand here and look there */
 window.see=(x,z,to,y=0)=>{const dx=to[0]-x,dy=to[1]-y-me.eye,dz=to[2]-z;at(x,z,y,Math.atan2(-dx,-dz),Math.atan2(dy,Math.hypot(dx,dz)))};
 window.free=(ti,f=()=>true)=>[...K.crates].filter(c=>c.ti===ti&&c.nid&&!K.above(c).length&&!c.opened&&!c.auto&&f(c)).sort((a,b)=>Math.abs(a.x+12)-Math.abs(b.x+12))[0];
 window.let_=(c,x,y,z,v=[0,0,0])=>{K.loosen(c);c.b.setTranslation({x,y,z},true);c.b.setLinvel({x:v[0],y:v[1],z:v[2]},true);c.tossed=1;c.vyp=0};
 window.K_=c=>{K.loosen(c)};
 window.fresh=()=>{for(const i of[...kvota.items])if(!i.box)kvota.take(i);kvota.basket.clear()};
 window.junk=(n,x,y,z,r=.8)=>{const L=[];for(let i=0;i<n;i++)L.push(kvota.spawnItem(kvota.types[(i*7+3)%kvota.types.length],{x:x+Math.sin(i*2.4)*r*Math.random(),y:y+i*.02,z:z+Math.cos(i*2.4)*r*Math.random()},{x:0,y:0,z:0}));return L};
 window.bag=n=>{for(let i=0;i<n;i++)kvota.grab(kvota.types[(i*7+3)%kvota.types.length],kvota.cam.position,kvota.cam.quaternion)};
 window.open_=c=>{K.promote(c);K.prise(c);kvota.fillBox(c);kvota.openBox(c)};
 /** time goes by for his eyes only */
 window.later=s=>{for(let i=0;i<s*4;i++)eyes.step(.25)};window.frames=async(n=3)=>{for(let i=0;i<n;i++)await new Promise(requestAnimationFrame)};
 window.keyed=(k,on=true)=>{kvota.keys[k]=on}});
/** what is done, and which groups he should have a line for. Ends with * where all lines of the group have to come */
const S=async(want,f,a)=>{const L=await J(async([f,a,w])=>{const l=kvota.eyes.log;l.length=0;for(const g of w){delete kvota.S.heard[g];delete kvota.eyes.last[g]}await(0,eval)('('+f+')')(a);(window.before||=[]).push(...l);return[...l]},[f.toString(),a,want.replace(/\*/g,'').split(' ')]);for(const w of want.split(' ')){const g=w.replace(/[*\d]/g,m=>m==='*'?'':m);ok(w.padEnd(14),w.endsWith('*')?new Set(L.filter(l=>l.startsWith(g.replace('*','')+'-'))).size===await J(g=>kvota.LINES[g].length,g.replace('*','')):L.some(l=>l.startsWith(w+'-')),L.join(' ')+'  before: '+await J(g=>before.filter(l=>l.startsWith(g+'-')).join(' '),w.replace('*','')))}};
if(part==='walk'){
 await S('frozen*',()=>{at(-6,1);run(125)});
 await S('firstStep firstRun firstJump',()=>{at(-10,3,0,1.57);keyed('KeyW');keyed('ShiftLeft');run(1.5);keyed('Space');run(.1);keyed('Space',false);run(1)});
 await S('jumps*',()=>{at(-10,3);kvota.S.heard['@jumps']=30;keyed('Space');run(100)});
 await S('spin',()=>{at(-10,3);run(8,()=>{kvota.me.yaw+=.06})});await S('backwards',()=>{at(-30,0,0,1.57);keyed('KeyS');run(6)});
 await S('wallWalk',()=>{at(-10,21.4,0,Math.PI);keyed('KeyW');run(5)});await S('lookUp',()=>{at(-20,7,0,0,1.3);run(6)});await S('skylight',()=>{at(-20,.5,0,0,1.3);run(6)});await S('lampOut',()=>{at(-35.4,11.1,0,1.57,1.3);run(6)});
 await S('lookDown',()=>{at(-20,7,0,0,-1.4);run(8)});await S('corner',()=>{at(14.4,8.4,0,.8);run(8)});
 }
if(part==='look'){
 await S('camera*',()=>{const c=kvota.W.camsM[1].position;for(let i=0;i<4;i++){see(c.x-4,c.z+3,[c.x,c.y+.1,c.z]);run(26)}});
 await S('door*',()=>{for(let i=0;i<7;i++){at(2,0);run(1);see(12.6,0,[15,1.7,0]);run(28)}});await S('farEnd nothingWall*',()=>{kvota.S.stat.time=0;see(-62.4,0,[-66,2.6,0]);run(110)});
 await S('gapDoor',()=>{see(4.15,0,[7.6,1.4,0]);run(9)});await S('poster ducks smile question postersAll',()=>{for(const[x,y,z,r]of kvota.W.POSTERS){see(x+Math.sin(r)*1.6,z+Math.cos(r)*1.6,[x,y,z]);run(5)}});
 await S('extinguisher',()=>{see(-1.5,2.78,[-.37,.7,2.78]);run(5)});await S('wetSign',()=>{see(-8.8,3.3,[-7.3,.35,3.3]);run(5)});await S('counterLook',()=>{see(-9,0,[-.2,7,0]);run(12)});await S('awardsLook',()=>{const z=kvota.W.BOARD.z[0];see(2.4,z,[.245,1.98,z]);run(10)});
 await S('sitDown*',()=>{for(let i=0;i<3;i++)later(90),kvota.eyes.on('sit'),later(30)});await S('micUse*',()=>{for(let i=0;i<4;i++)kvota.eyes.on('mic'),later(170)});await S('screens*',()=>{kvota.sit();later(700);kvota.rise()});
 await S('generator',()=>{see(12.2,7.4,[13.7,.5,7.9]);run(5)});await S('pipeLook',()=>{see(-6,-4.6,[-1.2,4.3,-4.6]);run(5)});await S('halfAlone',()=>{kvota.S.stat.time=300;at(-55,2,0,1);run(1);later(80)});
 }
if(part==='walk'){
 await S('smallFall',()=>{at(-8,0,2.4);kvota.me.ground=false;run(1.5)});await S('bigFall fallAgain',()=>{for(let i=0;i<5;i++){at(-8,0,4);kvota.me.ground=false;run(27)}});
 await S('wrongKey',()=>{for(let i=0;i<4;i++)kvota.eyes.on('key','KeyP')});await S('pauseBack',()=>kvota.eyes.on('resume',100));await S('pauseLong',()=>kvota.eyes.on('resume',2000));await S('help',()=>kvota.eyes.on('resume',20));
 await S('muted',()=>{const e=document.getElementById('s_vol'),v=e.value;e.value=0;e.oninput();run(10);e.value=v;e.oninput();run(1)});
 await S('quickBack',()=>{kvota.S.at=Date.now()-2e4;kvota.eyes.begin();kvota.eyes.back()});await S('longAway',()=>{kvota.S.at=Date.now()-9*864e5;kvota.eyes.begin();kvota.eyes.back()});await S('missing',()=>{kvota.S.stat.time=3700;delete kvota.S.heard['@board'];later(3)})}
if(part==='junk'){
 await S('firstPick',()=>{at(-10,3);kvota.take(junk(1,-10,1,2)[0])});await S('thing',()=>{kvota.basket.clear();later(80);kvota.S.heard.thing=[];const T=kvota.types.find(t=>t.key==='duck');kvota.take(kvota.spawnItem(T,{x:-10,y:1,z:2},{x:0,y:0,z:0}))});
 await S('sameAgain',()=>{kvota.basket.clear();for(let i=0;i<12;i++){kvota.take(kvota.spawnItem(kvota.types[5],{x:-10,y:1,z:2},{x:0,y:0,z:0}));kvota.basket.clear()}});
 await S('relic*',()=>{for(const t of kvota.relics)if(t.tier===3)kvota.eyes.on('meet',t)});await S('relicMany',()=>{for(const r of kvota.relics.slice(0,50))kvota.S.found[r.key]=1;kvota.eyes.on('meet',kvota.relics[49])});await S('relicAll',()=>{for(const r of kvota.relics)kvota.S.found[r.key]=1;kvota.eyes.on('meet',kvota.relics[0])});await S('relicLost',()=>kvota.eyes.tick('sunk',1));
 await S('relicTally*',()=>{for(const n of[25,75,100,137,165]){kvota.S.found={};for(const r of kvota.relics.slice(0,n))kvota.S.found[r.key]=1;kvota.eyes.on('meet',kvota.relics[0],true)}});
 await S('bunch',()=>kvota.eyes.on('bunch',4,false));await S('haul',()=>kvota.eyes.on('bunch',9,false));await S('dugUp',()=>{for(let i=0;i<4;i++)kvota.eyes.on('bunch',3,true)});await S('dugFirst',()=>{kvota.S.found={[kvota.relics[0].key]:1};kvota.eyes.on('meet',kvota.relics[0],false,true)});
 await S('basketFull basketWait',()=>{at(-10,3);bag(18);run(14)});await S('holdLong*',()=>{kvota.basket.clear();bag(1);kvota.S.count=20;at(-10,3);run(140)});
 await S('roundTrip',()=>{kvota.basket.clear();bag(6);at(-2,0);run(1);at(2,0);run(4);at(-2,0);run(1)});await S('gateDance*',()=>{kvota.basket.clear();run(27);for(let i=0;i<9;i++){at(2,0);run(.6);at(-2,0);run(.6)}});await S('gateClean',()=>{kvota.S.stat.gate=0;for(let i=0;i<60;i++){at(2,0);run(.25);at(-2,0);run(.25)}});
 await S('basketOne',()=>{bag(1);at(-10,3);run(8);at(4.6,-.4);run(2)});
 }
if(part==='throw'){
 const toss=(n,yaw,pitch,x,z)=>`()=>{kvota.basket.clear();bag(${n});at(${x},${z},0,${yaw},${pitch});kvota.cam.position.set(${x},1.62,${z});kvota.cam.rotation.set(${pitch},${yaw},0,'YXZ');kvota.cam.updateMatrixWorld();run(.3);kvota.inp.toss=true;for(let i=0;i<${n}*32;i++){kvota.hands(1/60);kvota.step(1/60)}kvota.inp.toss=false;run(2.5)}`;
 await S('throwUp',toss(3,0,1.5,-10,3));await S('headHit',()=>{at(-10,3,0,0,1.5);run(.3);for(let i=0;i<4;i++){const it=kvota.spawnItem(kvota.types[5],{x:-10,y:2.3,z:3},{x:0,y:5,z:0});kvota.eyes.on('thrown',it);run(1.5)}});
 await S('spill',toss(12,1.57,-.5,-6,-.5));await S('missed*',()=>{for(let k=0;k<5;k++){at(3.2,0,0,-Math.PI/2,0);const it=kvota.spawnItem(kvota.types[5],{x:4,y:.5,z:0},{x:0,y:0,z:0});kvota.eyes.on('thrown',it);run(17)}});
 await S('cameraHit',()=>{const c=kvota.W.camsM[1].position;at(10,-3);for(let i=0;i<4;i++){const it=kvota.spawnItem(kvota.types[5],{x:c.x-.05,y:c.y+.7,z:c.z},{x:0,y:-1,z:0});kvota.eyes.on('thrown',it);run(1)}});
 await S('backIn',()=>{const c=free(1);let_(c,-20,.6,3);at(-20,6);run(1);open_(c);run(1);for(let i=0;i<6;i++){const p=c.b.translation(),it=kvota.spawnItem(kvota.types[5],{x:p.x,y:p.y+.75,z:p.z},{x:0,y:0,z:0});kvota.eyes.on('thrown',it);run(2)}});
 await S('pipeIn',()=>{at(-1.6,-4.6,3);kvota.me.ground=false;run(.4)});
 await S('lucky',()=>{const it=junk(1,7.6,1,0,0)[0];it.far=12;run(2)});await S('pickAgain',()=>{for(let i=0;i<4;i++){at(-10,3);kvota.basket.clear();const it=kvota.spawnItem(kvota.types[9],{x:-10,y:1,z:2},{x:0,y:0,z:0});kvota.eyes.on('thrown',it);run(1);kvota.take(it)}});
 await S('littered',()=>{fresh();for(let k=0;k<5;k++){junk(100,-12-k*3,1,0,1.3);run(1.2)}});await S('tidy',()=>{run(2);const all=()=>{for(const i of[...kvota.items])if(!i.box&&!i.counted){kvota.take(i);kvota.basket.clear()}};run(5,i=>{if(i%10===0)all()})})}
if(part==='crates'){
 await S('firstOpen',()=>{const c=free(0);open_(c);run(.5)});await S('firstMid',()=>{open_(free(1));run(.3)});await S('firstHeavy',()=>{open_(free(2));run(.3)});
 await S('locked covered',()=>{kvota.eyes.on('locked');kvota.eyes.on('covered')});await S('tooHeavy',()=>{kvota.S.lv.strength=0;const c=free(2);kvota.K.loosen(c);kvota.grabBox(c)});
 await S('firstLift carryLong',()=>{fresh();kvota.S.lv.strength=9;const c=free(0);at(-40,0);let_(c,-40,.4,-1);run(1);kvota.grabBox(c);for(let i=0;i<13;i++){keyed('KeyD',i%2===0);keyed('KeyA',i%2===1);run(4)}at(-12,3);run(.5);kvota.dropBox()});
 await S('neat',()=>{const L=[];for(let i=0;i<3;i++){const c=free(0,c=>!L.includes(c)&&c.y0>.3);L.push(c)}at(-7,3);for(const[i,c]of L.entries()){let_(c,-7,.25+i*.45,.2);kvota.eyes.on('drop1',c,0);run(4)}});
 await S('quickTen',()=>{for(let i=0;i<11;i++)kvota.eyes.tick('open',1)});await S('openThousand',()=>{kvota.S.stat.open=1001;run(1.5)});await S('pourFirst',()=>kvota.eyes.tick('pour',1));
 }
if(part==='open'){
 await S('contents',async()=>{const c=free(1);let_(c,-7,.6,-3);run(1.5);open_(c);run(1);const p=c.b.translation();see(p.x,p.z+1.15,[p.x,p.y+.1,p.z]);await frames();later(13)});
 await S('inside',()=>{at(-20,2);const c=free(1);let_(c,-20,.6,0);run(1);open_(c);run(1);const p=c.b.translation();at(p.x,p.z,0);run(6)});
 await S('halfEmpty',async()=>{const c=free(1);let_(c,-24,.6,0);at(-24,2);run(1);open_(c);run(2);await frames();const L=[...kvota.items].filter(i=>i.box===c);for(const i of L.slice(0,L.length/2|0)){kvota.basket.clear();kvota.take(i)}kvota.basket.clear();run(2);await frames();at(-5,3);run(1);later(32)});
 await S('burnWatch',()=>{const c=free(0);open_(c);c.b.setTranslation({x:-9,y:.4,z:3},true);c.g.position.set(-9,.4,3);see(-9,5,[-9,.4,3]);for(let i=0;i<240;i++){kvota.step(1/60);kvota.K.stepGone(1/120,()=>{})}});
 await S('lidHead',()=>{const c=free(0);let_(c,-7,1.4,6);run(.1);open_(c);const p=kvota.K.panels.at(-1);at(-7,6.2);p.b.setTranslation({x:-7,y:2.4,z:6.2},true);p.b.setLinvel({x:0,y:-2,z:0},true);run(.6)});
 }
if(part==='climb'){
 await S('firstClimb',()=>{kvota.me.climb={x0:-10,y0:0,z0:3,x:-10,y:1,z:3,t:0,T:.4};run(.2)});
 await S('pourBad',()=>{kvota.S.heard.pourFirst=[0];kvota.S.lv.strength=9;kvota.S.lv.tool=2;fresh();at(-12,3.2,0,0,-.2);const c=free(0);let_(c,-12,.5,2);run(1);open_(c);run(1);kvota.grabBox(c);run(.5);kvota.inp.thr=true;for(let i=0;i<240;i++){kvota.step(1/60)}kvota.inp.thr=false;kvota.dropBox()});
 await S('slidePile',()=>{at(-10,8);const L=[];kvota.slide.put([-20,3,3],[-17,0,3]);for(let i=0;i<5;i++){const c=free(0,c=>!L.includes(c));L.push(c);kvota.eyes.on('drop1',c,0);K_(c);c.b.setTranslation({x:-17+(i%3-1)*.7,y:.3,z:3+(i>2?.8:0)},true)}kvota.slide.held=()=>true;run(1.5);for(const c of L)c.g?.position.copy(c.b?c.b.translation():c);run(1.5);kvota.slide.off()});
 await S('pileTop highest',()=>{const c=[...kvota.K.crates].filter(c=>!c.cont).sort((a,b)=>b.y1-a.y1)[0];at(c.x,c.z,c.y1+.02);run(2.5)});
 await S('ledge*',()=>{let q=null;for(const c of kvota.K.crates){if(c.cont||c.y1<2.4||kvota.K.above(c).length)continue;for(let k=0;k<4&&!q;k++){const a=k*Math.PI/2,x=c.x-Math.sin(a)*.8,z=c.z-Math.cos(a)*.8;let low=0;kvota.K.around(x-.2,x+.2,z-.2,z+.2,o=>{low=Math.max(low,o.cont?9:o.y1)});if(low<c.y1-1.6&&Math.max(c.T.s[0],c.T.s[2])<1.4)q=[c,a]}if(q)break}at(q[0].x,q[0].z,q[0].y1+.02,q[1],-.2);run(48)});
 await S('containerTop',()=>{const c=[...kvota.boxes].find(b=>b.cont);at(c.g.position.x,c.g.position.z,2.62);run(2)});
 await S('pileFall closeCall',()=>{at(-7,-4);const L=[];for(let i=0;i<5;i++){const c=free(0,c=>!L.includes(c));L.push(c)}for(const[i,c]of L.entries()){let_(c,-6-i*.9,4.5,-6+(i%2)*.1);c.falling=true;c.tossed=0}let_(L[0],-7.75,5,-4);L[0].falling=true;run(2.5)});
 await S('stuck fort',()=>{const L=[];for(let i=0;i<8;i++){const c=free(1,c=>!L.includes(c));L.push(c);kvota.eyes.on('drop1',c,0)}L.forEach((c,i)=>{const a=i*Math.PI/4,r=i%2?1.25:.95;let_(c,-7+Math.sin(a)*r,.5,2+Math.cos(a)*r);c.tossed=0;c.b.setEnabledRotations(false,false,false,true)});at(-7,2);run(4);at(-7,2);keyed('KeyW');run(6)})}
if(part==='sluice'){
 await S('emptyPress*',()=>{kvota.S.count=50;kvota.S.stat.flushes=0;at(4,2);for(let i=0;i<6;i++){kvota.eyes.on('press',0);run(6)}});await S('firstPay',()=>{at(4,2);junk(8,7.6,.6,0);run(4);kvota.eyes.on('press',kvota.pitN);kvota.doFlush();run(12)});await S('firstFlush pressOpen*',()=>{kvota.eyes.on('press',3);for(let i=0;i<11;i++){kvota.eyes.on('open');run(.4)}});
 await S('oneFlush',()=>{junk(1,7.6,.6,0);run(3);kvota.eyes.on('press',kvota.pitN);kvota.doFlush();run(7)});
 await S('halfFlush',()=>{run(1);for(let i=0;i<6;i++){kvota.eyes.on('press',3);run(1)}});await S('edge*',()=>{for(let i=0;i<5;i++){at(4,2);run(1);at(5.0,0,.2,-Math.PI/2,-.7);run(28)}});
 await S('hatch hatchJump',()=>{at(7.6,0,.2);kvota.me.ground=false;run(1.6);kvota.eyes.on('jump')});
 await S('selfFlush flushedMany',()=>{kvota.S.heard['@down']=3;at(4,2);run(3);kvota.eyes.on('press',5);at(7.6,0,.2);kvota.me.ground=false;run(9);at(7.6,0,.2);kvota.me.ground=false;run(9)});
 await S('escape',()=>{at(4,2);run(3);junk(5,7.6,.6,0);run(3);kvota.eyes.on('press',5);kvota.doFlush();run(.9);at(7.6,1,-.6);run(.25);at(7.6,2.8,.3);run(.5)});
 await S('flush10',()=>{kvota.S.stat.flushes=10;run(1.2)});await S('flush100',()=>{kvota.S.stat.flushes=100;run(1.2)});
 await S('clogStare',()=>{at(4,2);kvota.flush.t=3;kvota.flush.jam=31;run(13)});
 await S('numbers*',()=>{const N=kvota.NUMBERS;for(const n of N){kvota.S.count=n;kvota.eyes.on('count',n-1,n);kvota.eyes.tally()}})}
if(part==='money'){
 await S('firstBuy',()=>{kvota.S.cash=1e4;kvota.buy(0)});await S('spree',()=>{later(30);for(let i=0;i<4;i++)kvota.buy(0)});await S('spentAll',()=>{later(30);const u=kvota.tree.UP[1];kvota.S.cash=kvota.tree.cost(u);kvota.buy(1)});
 await S('almost',()=>kvota.eyes.on('deny',2,false));
 await S('browse*',async()=>{const z=kvota.W.PHONE&&5.87;see(-1.9,z,[-.24,1.7,z]);await frames();later(110)});
 await S('lockedUp',()=>kvota.eyes.on('deny',null,true));await S('beltFast',()=>{later(30);kvota.S.cash=1e9;const b=kvota.tree.UP.findIndex(u=>u.key==='belt');for(const u of kvota.tree.UP)if(u.key==='depth')kvota.S.lv.depth=u.v.length-1;while(kvota.tree.cost(kvota.tree.UP[b])!=null){kvota.buy(b);later(9)}});
 await S('rich',()=>{kvota.S.cash=1e8;at(-10,3);run(1);later(440)});
 await S('halfTree fullTree',()=>{const U=kvota.tree.UP;let n=0;for(let k=0;k<40;k++)for(const[i,u]of U.entries())if(kvota.tree.cost(u)!=null&&!kvota.tree.missing(u,kvota.S.lv).length){kvota.S.cash=1e9;kvota.buy(i);if(++n%2===0)later(13)}});
 await S('phoneIdle',()=>{const P=kvota.W.PHONE;see(P[0]-1.6,P[2],P);run(6)});await S('phoneRing',()=>{at(-20,3);kvota.phone.ringing=18;run(3)});await S('phonePass',()=>{const P=kvota.W.PHONE;kvota.phone.ringing=30;at(P[0]-1.5,P[2]);run(1);at(-10,3);run(1);kvota.phone.ringing=0});await S('callsTen',()=>{kvota.S.stat.calls=10;run(1.2)});
 }
if(part==='robot'){
 // the newest machines: the cleaning robot, the suction hose, the queue of the cranes
 await J(()=>{const k=kvota;Object.assign(k.S.lv,{tool:4,belt:4,broom:4,depth:9,robot:2,robots:1,press:3,feed:3,hose:2,crane:2,screens:1});k.levels();window.r=k.robot.live[0];for(const q of k.robot.live)q.fuse=1e9;run(.5)});
 await S('robotJam*',()=>{for(let i=0;i<4;i++){r.fuse=1e9;kvota.robot.mode(r,0);kvota.robot.mode(r,3,9);delete kvota.eyes.last.robotJam;later(1)}});await S('robotKick',()=>{kvota.robot.mode(r,0);at(r.x+1,r.z);kvota.robot.use(r)});
 await S('robotBump',()=>{kvota.robot.mode(r,0);r.x=-6;r.z=2;r.yaw=Math.PI/2;r.turn=r.hop=null;r.tilt=0;r.bumped=0;r.path=[[-9,2]];r.goal=[-9,2];r.goalCell=-1;r.at=0;r.end=0;at(-7.6,2);run(3)});
 await S('robotRide',()=>{at(-20,4);r.x=-12;r.z=kvota.belt.HW+.5;kvota.robot.mode(r,0);kvota.robot.topple(r);run(1.5)});await S('robotSaved',()=>{at(r.x,1.6);kvota.robot.use(r);run(2)});
 await S('robotPit robotSpat',()=>{at(-20,4);r.x=2;r.z=kvota.belt.HW+.5;kvota.robot.mode(r,0);kvota.robot.topple(r);run(12,()=>r.mode!==5);kvota.eyes.last.robotRide=0;run(1);kvota.doFlush();run(30,()=>r.mode!==9);later(2)});
 await S('hoseFirst hoseClog',()=>{kvota.eyes.on('hose','take',{by:1},undefined,true);later(1);kvota.eyes.on('hose','clog',{by:1},undefined,true)});await S('hoseHat hoseRob',()=>{kvota.eyes.on('hose','hat',{by:1},2,true);later(1);kvota.eyes.on('hose','suck',{by:1},2,true)});
 await S('queueFirst queueLong',()=>{kvota.eyes.on('queue',1);later(1);kvota.eyes.on('queue',15)});
 }
if(part==='special'){
 /* crates that are thrown down for real; what he says comes .7 s after the bang */
 await J(()=>{kvota.S.lv.tool=2;kvota.S.lv.strength=9;kvota.levels();window.nap=ms=>new Promise(r=>setTimeout(r,ms));window.used=new Set();/* standing about here for long is not what this is about */for(const g of['frozen','neat','alone','littered','tidy','gazing'])kvota.eyes.last[g]=1e9;
  /* one that lands softly on the last one's junk stays whole: then the next one */window.smash=async(ti,from=4.6,f)=>{for(let i=0;i<4;i++)if(await smash1(ti,from,f))return true;return false};
  window.smash1=async(ti,from,f)=>{for(const i of[...kvota.items])if(!i.box)kvota.take(i);kvota.basket.clear();const c=free(ti,c=>!used.has(c)&&!c.hat);used.add(c);at(-9,3.5);let_(c,-7,from,.3);kvota.eyes.on('drop1',c,1);f?.(c);run(2.4);await nap(800);later(1);return!kvota.K.ids.get(c.nid)||c.opened}});
 await S('burstFirst',()=>smash(0));await S('burstBig',()=>smash(2));await S('burstHigh',()=>smash(0,7.5));
 await S('burstRow*',async()=>{let n=0;for(let i=0;i<16&&n<3;i++){await smash(0);const m=kvota.eyes.log.filter(l=>l.startsWith('burstRow')).length;if(m>n){n=m;delete kvota.eyes.last.burstRow;later(3)}}});
 await S('burstFind ownCrate',async()=>{later(100);const c=free(0);kvota.eyes.on('drop1',c,1);kvota.eyes.on('smash',c,{x:-7,y:.3,z:0},true);later(20);kvota.eyes.on('drop1',c,1);kvota.eyes.on('crush',c)});
 await S('burstTally*',()=>{for(const n of[10,41,152,505]){kvota.S.stat.burst=n;later(3)}});
 await S('radioLoud',async()=>{kvota.S.lv.radio=1;kvota.levels();kvota.setVolume(10);later(3)});await S('radioMute',()=>{kvota.setVolume(3);kvota.setVolume(0);later(3);kvota.setVolume(7);later(3)});
 await S('sneak*',()=>{for(let k=0;k<2;k++){at(-20,0,0,Math.PI/2);keyed('KeyC');keyed('KeyW');run(9);later(1);keyed('KeyW',false);keyed('KeyC',false);run(1);later(320)}});
 await S('flushBig* cubeIn',()=>{kvota.S.heard.firstPay=[0];kvota.eyes.on('paid',1200);later(3);kvota.eyes.on('paid',6000);kvota.eyes.on('cubeIn')});
 await S('craneThief',()=>{at(-20,3);const c=free(0);at(c.x,c.z+1.2);kvota.eyes.on('craneTook',[c])});
 ok('two seconds on the way to the end of the knob say nothing',await J(()=>{const n=kvota.eyes.log.length;delete kvota.S.heard.radioMute;kvota.eyes.last.radioMute=-1e9;kvota.setVolume(0);later(.6);kvota.setVolume(4);later(4);return!kvota.eyes.log.slice(n).some(l=>l.startsWith('radio'))}));
 }
if(part==='talk'){
 await S('caughtTen caught',()=>{kvota.S.stat.caught=10;kvota.eyes.tick('caught',1);run(1.2)});await S('story* silence micOpen oops interrupted repeatSelf',()=>{kvota.S.stat.time=2e4;kvota.S.count=99e4;at(-10,3);run(1);for(let i=0;i<60;i++){later(100);for(let k=0;k<3;k++)kvota.eyes.chat()}kvota.eyes.still=200;for(let k=0;k<600;k++)kvota.eyes.chat()})}
if(part==='clock'){
 const day=(want,...d)=>S(want,([d])=>{kvota.eyes.now=()=>new Date(...d);kvota.S.heard={};kvota.S.stat.time=0;kvota.S.count=50;kvota.eyes.begin();at(-10,3);run(1);later(75)},[d]);
 await day('morning',2027,2,2,7,30);await day('monday',2027,2,1,14,0);await day('evening',2027,2,3,19,0);await day('friday',2027,2,5,14,0);await day('weekend',2027,2,6,14,0);await day('friday13',2026,10,13,14,0);await day('newYear',2027,0,1,14,0);await day('april1',2027,3,1,14,0);await day('halloween',2027,9,31,14,0);await day('christmas',2026,11,24,14,0);await day('midnight',2027,2,3,0,5);await day('late3',2027,2,3,3,5);await day('lunch',2027,2,3,12,5);
 await S('hours*',()=>{for(let h=1;h<6;h++){kvota.S.stat.time=h*3600+5;later(3)}});await S('alone',()=>{kvota.S.heard={};kvota.S.stat.time=100;later(60)})}
if(part==='belt'){
 await J(()=>{Object.assign(kvota.S.lv,{belt:4,depth:9});kvota.levels();kvota.phone.wait=1e9});
 await S('beltRide*',()=>{at(-40,0,.1);for(let i=0;i<3;i++)run(8);at(-1.4,0,.1);run(4)});await S('beltIn',()=>{at(3.4,0,.1);run(6)});await S('beltAgainst',()=>{at(-20,0,.1,Math.PI/2);keyed('KeyW');run(6)});
 await S('beltEmpty',()=>{fresh();at(-10,4);run(70)});await S('beltOne',()=>{const it=kvota.spawnItem(kvota.types[5],{x:-50,y:.4,z:0},{x:0,y:0,z:0});run(14)});
 await S('firstCube crateEaten',()=>{kvota.eyes.tick('cubes',1);kvota.eyes.tick('eaten',1)});
 await S('cubeWatch',()=>{kvota.S.lv.press=1;kvota.levels();kvota.press.list[0].load=20;see(-60,2.2,[-64,1.1,0]);run(1);kvota.press.list[0].load=20;later(14)});await S('cubeLift',()=>kvota.eyes.on('cube'));
 await S('cubeStack',()=>{const t=kvota.press.cubes?.[0]||null;const c=t||null;at(-10,8);const T=[...new Set([400])];const cube=kvota.cubeType(1);for(let i=0;i<2;i++){kvota.spawnItem(cube,{x:-10,y:cube.edge*(.5+i)+.02,z:4},{x:0,y:0,z:0},new kvota.THREE.Quaternion(),{x:0,y:0,z:0},{u:100,w:100});run(3)}run(4)});
 await S('armFirst',()=>kvota.eyes.tick('arm',1));await S('armBeaten armStare',()=>{kvota.S.lv.arm=1;kvota.levels();kvota.eyes.on('press',1);kvota.eyes.on('press',999);junk(6,7.6,.6,0);run(3);see(4.2,4.4,[4.9,1.5,2.9]);run(12)});
 await S('armHit',()=>{const B=kvota.W.BTN;for(let i=0;i<3;i++){const it=kvota.spawnItem(kvota.types[5],{x:B[0]+.6,y:2.2,z:B[1]},{x:0,y:0,z:0});kvota.eyes.on('thrown',it);run(.6)}})}
if(part==='cranes'){
 await J(()=>{Object.assign(kvota.S.lv,{belt:3,press:3,feed:3,crane:3,motor:2,claw:0,strength:4});kvota.levels();kvota.press.set(kvota.S.lv)});
 await S('craneWatch',()=>{at(-40,3);run(18);run(30,()=>{const q=[...kvota.press.cranes].find(c=>c.trip);if(q){const k=kvota.me;const dx=q.at.x+40,dy=q.at.y-1.6,dz=q.at.z-3;k.yaw=Math.atan2(-dx,-dz);k.pitch=Math.atan2(dy,Math.hypot(dx,dz))}})});
 await S('craneIdle',()=>{at(-20,3);kvota.doX();run(14)});await S('craneSwing',()=>{kvota.eyes.swing=1.4;kvota.remote.load.push(0);later(2);kvota.remote.load.length=0;delete kvota.eyes.swing});await S('craneMiss',()=>{kvota.eyes.on('claw',{load:[],at:{x:0,y:2,z:0},arms:{deep:1}});run(1.5)});
 await S('craneDrop',()=>{const c=kvota.remote;kvota.eyes.on('claw',{load:[1],at:{x:0,y:6,z:0},arms:{deep:1}});run(1.5)});
 await S('hang',()=>kvota.eyes.tick('hang',1));await S('hangDrop',()=>kvota.eyes.on('offclaw',4));await S('hangPress',()=>{kvota.eyes.last.farEnd=1e9;kvota.me.hang={c:{at:{x:-64.02,y:6.5,z:0},g:{visible:true},arms:{deep:.75}},x:0,z:0,t:1};run(.5);kvota.me.hang=null});
 await S('slideUp slideCrate slideMan slideMany',()=>{kvota.eyes.on('slide');for(let i=0;i<12;i++)kvota.eyes.on('slidebox');kvota.eyes.tick('slid',1);kvota.S.stat.slid=10;kvota.eyes.tick('slid',1)});
 await S('hookPull',()=>{kvota.S.stat.hook=3;kvota.eyes.tick('hook',1)});await S('hookHead',()=>{const b={};kvota.eyes.on('hooked',b);kvota.eyes.on('crush',b)});
 await S('armsUp*',()=>{for(let i=0;i<2;i++){at(-10,3);run(.2);kvota.team.arms();keyed('KeyF');run(20)}})}
if(part==='carts'){
 await J(()=>{Object.assign(kvota.S.lv,{cart:4,strength:6});kvota.levels()});
 await S('cartFirst cartEmpty',()=>{const c=kvota.cart;at(-6,0,0,Math.PI/2);c.x=-7.6;c.z=0;c.yaw=Math.PI/2;c.put(true);kvota.cart.on=true;keyed('KeyW');run(26,i=>{if(kvota.me.x<-50){kvota.me.x+=40;kvota.cart.x+=40}})});
 await S('cartCrash',()=>{const c=kvota.cart;at(-9,-11.1,0,-Math.PI/2);kvota.cart.on=true;c.x=-7.4;c.z=-11.1;c.yaw=-Math.PI/2;keyed('KeyW');run(5)});
 await S('cartTower',()=>{const c=kvota.cart;kvota.cart.on=true;c.riders.length=0;for(let i=0;i<4;i++){const b=free(1,b=>!b.ride);kvota.K.loosen(b);c.ride(b,0,.5+i*.6,0,0)}run(.6);c.riders.length=0;kvota.cart.on=false});
 await S('cartLost',()=>{const c=kvota.cart;c.x=-55;c.z=0;c.put(true);at(-10,3);run(1);later(156)});await S('cartTip',()=>kvota.eyes.tick('tipped',1));await S('caughtCart',()=>kvota.eyes.on('cartcatch'));await S('caughtHeavy',()=>kvota.eyes.on('toomuch'));
 await S('firstToss tossNobody',()=>{at(-10,3,3);const b=free(0);kvota.eyes.on('drop1',b,6);kvota.eyes.on('drop1',b,6)});
 await S('sweepNothing',()=>{fresh();at(-15,0,0,Math.PI/2);if(!kvota.broom.on)kvota.doQ();kvota.inp.thr=true;keyed('KeyW');run(7);kvota.inp.thr=false});
 await S('sweepHeap',()=>{fresh();junk(70,-32,.4,0,.35);run(1.5);at(-30,0,0,Math.PI/2);kvota.S.lv.broom=7;kvota.levels();kvota.inp.thr=true;keyed('KeyW');run(6);kvota.inp.thr=false});
 await S('blowMess',()=>{fresh();junk(60,-33,.4,3,.5);run(1.5);kvota.S.lv.blower=3;kvota.broom.kind=1;kvota.broom.on=true;at(-31,3,0,Math.PI/2);kvota.inp.thr=true;run(2);kvota.inp.thr=false;kvota.broom.on=false});
 await S('sweepIn blowIn',()=>{kvota.broom.on=true;kvota.broom.kind=0;at(3,0,0,-Math.PI/2);kvota.inp.thr=true;run(.2);for(let i=0;i<8;i++)kvota.eyes.on('in',kvota.N.id,1);run(.5);kvota.broom.kind=1;run(.2);for(let i=0;i<8;i++)kvota.eyes.on('in',kvota.N.id,1);kvota.inp.thr=false})}
if(part==='team'||part==='crew'){
 // colleagues made of cardboard: only what the others would see of them
 await J(()=>{const{N,coop,K,me}=kvota;Object.assign(N,{on:true,id:1,host:1,guest:false,link:{send(){},close(){}}});N.names.set(1,'Anna');
  window.mate=(id,x,z,o={})=>{N.names.set(id,'M'+id);const w={id,name:'M'+id,x,y:0,z,tx:x,ty:0,tz:z,tyaw:0,tpitch:0,fl:0,vx:0,vz:0,n:0,hold:0,bag:[],units:0,g:{userData:{nm:'M'+id}},mark:{show(){}},draw(){},gone(){},set(){},...o};coop.crew.set(id,w);return w};window.alone=()=>coop.crew.clear();window.move=(w,x,z,y=0)=>Object.assign(w,{tx:x,tz:z,ty:y,x,z,y})})}
if(part==='team'){
 await S('stare',()=>{mate(2,-10,-1,{tyaw:0});see(-10,-3,[-10,1.5,-1]);run(1);later(12)});
 await S('meeting',()=>{at(-10,3);mate(2,-11,3);mate(3,-10,4);run(1);later(18)});await S('apart',()=>{at(-60,3);mate(2,-30,3);mate(3,-2,3);run(1);later(20)});
 await S('allJump',()=>{alone();at(-12,0);const w=mate(2,-11,0);keyed('Space');run(.12);w.fl=2;w.ty=.4;keyed('Space',false);run(.45)});
 await S('allIn allGone',()=>{alone();const w=mate(2,7.2,0);move(w,7.2,0,-1);at(7.8,0,.2);kvota.me.ground=false;run(1.5);kvota.eyes.on('press',3);kvota.flush.t=2.5;kvota.flush.drop=true;move(w,7.2,0,-1.6);kvota.me.y=-1.6;later(1);kvota.flush.t=0;kvota.flush.drop=false;later(8)});
 await S('prank',()=>{alone();at(4,2);const w=mate(2,7.6,0);move(w,7.6,0,-1);kvota.eyes.on('press',3)});
 await S('shoveWar',()=>{alone();for(let i=0;i<4;i++){kvota.eyes.on('shove',2);later(1);kvota.eyes.on('shoved',2);later(1)}});await S('throwWar',()=>{kvota.eyes.on('bonk',2);later(1);kvota.eyes.on('bonked',2)});
 await S('pass chain',()=>{kvota.eyes.on('given',2);later(3);kvota.eyes.on('got',2);kvota.eyes.on('given',3)});await S('firstHand',()=>kvota.eyes.tick('boost',1));
 await S('pointAt pointMany* pointNothing',()=>{alone();mate(2,-20,3);const V=(x,y,z)=>({x,y,z});at(-10,3);kvota.eyes.on('point',1,V(-20,.9,3));kvota.eyes.on('point',1,V(-20,9,3),true);for(let i=0;i<13;i++){kvota.eyes.on('point',1,V(-15,0,3));later(1)}later(40);for(let i=0;i<13;i++){kvota.eyes.on('point',1,V(-15,0,3));later(1)}});
 await S('warnFalse',()=>{at(-10,3);kvota.eyes.on('point',2,{x:-12,y:0,z:3});later(8)});await S('warned',()=>{at(-10,6);kvota.eyes.on('point',2,{x:-12,y:0,z:0});run(.5);const c=free(0);let_(c,-12,4.5,0);run(.8)});
 await S('phoneRace',()=>{const P=kvota.W.PHONE;alone();mate(2,-6,P[2],{fl:1});at(-8,P[2]);kvota.phone.ringing=25;keyed('KeyD',true);keyed('ShiftLeft');run(.7);kvota.phone.ringing=0})}
if(part==='crew'){
 await S('handIgnored',()=>{at(-10,3);mate(2,-40,3);run(.3);keyed('KeyH');run(9.5)});await S('boost',()=>{alone();at(-12,0,1.7);mate(2,-12,0);kvota.me.ground=false;run(.25)});
 await S('sweepMan',()=>{alone();fresh();at(-12,0,0,Math.PI/2);mate(2,-13.3,0);if(!kvota.broom.on)kvota.doQ();kvota.inp.thr=true;run(1.5);kvota.inp.thr=false;kvota.doQ()});
 await S('cartHit',()=>{alone();Object.assign(kvota.S.lv,{cart:4,strength:6,crane:3,press:3,feed:3,belt:1});kvota.levels();const c=kvota.cart;at(-12,0,0,Math.PI/2);c.x=-13.6;c.z=0;c.yaw=Math.PI/2;c.put(true);kvota.cart.on=true;const w=mate(2,-16,0);keyed('KeyW');keyed('ShiftLeft');run(3)});
 await S('cartRide',()=>{alone();const c=kvota.cart;at(-12,0,0,Math.PI/2);c.x=-13.6;c.z=0;c.yaw=Math.PI/2;c.put(true);c.on=true;const w=mate(2,-14,0);keyed('KeyW');run(2,()=>move(w,c.x,c.z,.24));c.on=false});
 await S('craneNear',()=>{const c=kvota.press.cranes[0],o=c;const f={g:{visible:true},trip:null,load:[1],by:1,at:{x:-20,y:2.4,z:3},arms:{deep:.8},vel:[2,0],swing:0};const L=kvota.press.cranes;kvota.eyes.cranes=[f];mate(2,-20,4);at(-5,3);later(1);kvota.eyes.cranes=null});
 await S('bestWorker lazyWorker',()=>{alone();mate(2,-20,3);at(-10,3);later(5);for(let i=0;i<13;i++){kvota.S.count+=50;kvota.eyes.on('in',1,60);later(61)}});
 await S('silentTeam',()=>{kvota.eyes.still=200;later(3);kvota.eyes.still=0});
 await S('fullTeam rejoin lastOne',()=>{alone();for(const i of[2,3,4,5])mate(i,-20-i,3);kvota.eyes.on('joined','M5');later(30);alone();kvota.eyes.on('left','M5');kvota.eyes.on('joined','M5')})}
if(part==='end'){
 await S('teamHigh',()=>{kvota.S.count=1000;at(-10,3);run(1);for(let i=0;i<11;i++){kvota.S.count+=100;later(60.2)}kvota.S.count+=5e3;later(61)});
 await S('lastCrates lastCrate echo lastFlush hunt*',()=>{const{K}=kvota;kvota.S.count=999000;const L=[...K.crates];for(const c of L.slice(5))K.destroy(c);for(const b of kvota.boxes)if(b.cont){b.opened=true;b.empty=true;b.todo=[]}kvota.books.step=()=>{};run(1.5);for(const c of[...K.crates])K.destroy(c);for(const b of[...kvota.boxes])if(!b.cont)K.destroy(b);kvota.S.count=999700;at(-10,3);run(1);later(300);kvota.S.count=999995;junk(6,7.6,.6,0);run(4)})}
if(process.env.LEFT)console.log(await J(()=>JSON.stringify(Object.keys(kvota.S.heard).filter(k=>k[0]!=='@'))));
await g.b.close();console.log(bad?bad+' FAILED':'all fine');process.exit(bad?1:0);
