/* The announcer has eyes. This file notices all the small things people do and decides whether he says something about it, and what (js/small.js).
   Whoever does it hears it on their own computer; what concerns the whole team is said by the host to everybody (team: true).
   Every line is heard once in a shift; the groups in AGAIN start over after a while. G.S.heard remembers it. */
import {G,QUOTA,UP,SET,cost,missing,val,HP,clamp,rnd,THREE} from './core.js';
import {LINES} from './lines.js';
import {INORDER,THING,NUMBERS,RELIC,TALLY} from './small.js';
import * as W from './world.js';
import * as K from './stock.js';
import {N} from './net.js';
import {HX} from './press.js';
import {KEYS} from './awards.js';
const{PX,PR,XW,XE,ZA,ZW,SP,BTN,PHONE,BOARD,RIM,camsM,POSTERS}=W,SHOP=[-.24,1.66,5.87],DOOR=[XE,1.7,0],DARK=[-36,6.3,11.1];
/** seconds after which a group that has been used up may start again */
const AGAIN={hoseClog:400,hoseHat:300,hoseRob:400,robotJam:420,robotRide:300,robotPit:400,robotSpat:400,robotBump:500,robotKick:300,robotSaved:400,burstRow:500,burstBig:700,burstNear:700,burstHigh:900,burstFind:900,ownCrate:900,radioLoud:900,radioMute:900,coffee:500,knock:700,hatBox:0,gazing:4000,below:4000,order:5000,tackle:400,together:900,waitHold:900,letDown:500,spilled:600,locked:260,covered:260,tooHeavy:260,smallFall:500,bigFall:260,caught:300,pileFall:500,closeCall:320,prank:200,slideMan:420,hang:500,craneDrop:420,craneMiss:500,cartCrash:420,phoneRing:420,pass:900,shoveWar:600,cameraHit:600,headHit:300,hatch:300,spill:900,allIn:900,meeting:1200,pointAt:900,sameAgain:1200,relicLost:900,littered:1800,tidy:1800,basketWait:900,flushedMany:900,beltIn:400,cartHit:400,craneSwing:900,quickBack:60,pauseBack:1200,back:0};
/** keys that do something; anything else is a wrong one */
const USED=new Set('KeyW KeyA KeyS KeyD ArrowUp ArrowDown ArrowLeft ArrowRight Space ShiftLeft ShiftRight KeyE KeyF KeyQ KeyG KeyR KeyX KeyC KeyH Escape Tab Enter AltLeft AltRight ControlLeft ControlRight MetaLeft MetaRight F5 F11 F12 PrintScreen CapsLock'.split(' '));
export function makeWatch(C){
 const me=C.me,last={},dw={},late=[],spoken=[],thrown=[],opens=[],buys=[],points=[],warns=[],placed=new Set(),mine=new Map(),work=new Map(),types=new Map(),gone=new Set(),rates=[],falls=[],jumps={run:0,t:-9};
 let flips=0,T=0,leanT=-9,acc=0,sec=0,peak=0,air=false,noFall=false,f=[0,0,-1],px=0,pz=0,pv=0,yaw0=0,turn=0,walked=0,idle=0,still=0,moved=0,side=null,cross=[],bag=0,bagT=0,backT=0,hold0=null,holdT=0,spill=[],press=-9,visits=0,wasDoor=false,dayT=rnd(35,60),num=null,ownFlush=0,lowN=0,carryT=0,carry0=0,mess=0,near=null,onBelt=-9,pitT=0,wasPit=false,crushT=-9,keysT=[],hush=0,back=null,story=-300,call=9,cart0=0,cartUse=0,shove={},hits={},lastGive=null,pour=null,hook=null,lastToss=null,claw=null,minute=60,count0=null,took=-9,wrong=0,jobs=null,vol=null;const smashes=[];
 const S=()=>G.S,H=()=>G.S.heard??={},stat=k=>G.S.stat[k]||0,said=g=>H()[g]||[],done=g=>said(g).length>=LINES[g].length,next=g=>{const h=said(g);for(let i=0;i<LINES[g].length;i++)if(!h.includes(i))return i;return -1};
 const mark=(g,i)=>{const h=H();h[g]=[...(h[g]||[]),i]};
 /** which line of the group comes now? */
 const choose=(g,i)=>{const h=said(g);if(i!=null)return h.includes(i)?-1:i;if(INORDER.has(g))return next(g);const L=LINES[g].map((_,k)=>k).filter(k=>!h.includes(k));if(L.length)return L[Math.random()*L.length|0];if(AGAIN[g]!=null&&T-(last[g]??-1e9)>AGAIN[g]&&LINES[g].length>0){const w=h.at(-1);H()[g]=LINES[g].length>1?[w]:[];return choose(g)}return -1};
 const quiet=()=>o.test?o.still:C.quiet();
 const o={log:[],last,test:false,still:0,now:()=>new Date(),
  /** i: this very line; k: how important (say in game.js); q: seconds of silence it needs first; cool: seconds until the group speaks again; p: how likely;
      wait: it may come this many seconds late; team: for everybody; day: at most once a day. True if it was said */
  tell(g,{i=null,k=1,q=k?3:14,cool=45,p=1,wait=0,team=false,day=false}={}){
   if(T-(last[g]??-1e9)<cool)return false;if(team&&!N.lead){last[g]=T;N.tell(N.host,'ey',g,i??-1);return false}
   if(day&&Date.now()-(H()['@'+g]||0)<72e6)return false;if(day&&done(g))H()[g]=[];
   if(p<1&&Math.random()>p&&!o.test){last[g]=T-cool+Math.min(cool,12);return false}
   const n=choose(g,i);if(n<0)return false;const s=LINES[g][n],lv=C.level();
   if(!o.test){while(spoken.length&&T-spoken[0]>300)spoken.shift();const ok=k>=2||(lv<0?C.quiet()>=q:lv<k&&q<3)&&spoken.length<(k?14:9);
    if(!ok||!(team?C.announce(s,k):C.say(s,k))){if(wait>0&&!late.some(l=>l[0]===g))late.push([g,{i,k,q,cool:0,p:1,team,day},T+wait]);return false}}
   mark(g,n);last[g]=T;if(day)H()['@'+g]=Date.now();spoken.push(T);o.log.push(`${g}-${String(n+1).padStart(2,'0')}`);if(o.log.length>400)o.log.shift();return true},
  /** a guest asks the host to say something to all */
  asked(g,i){if(Object.hasOwn(TEAM,g))o.tell(g,{i:Number.isInteger(i)&&i>=0&&i<LINES[g].length?i:null,q:TEAM[g],team:true,cool:20})},
  on(e,...a){if(C.playing()){C.did(e,...a);return ON[e]?.(...a)}},
  tick(k,n,far){if(!C.playing())return;if(!far)TICK[k]?.(n)},
  /** instead of the usual words when somebody lands in the sluice */
  fell(){pitT=T;if(T-onBelt<1.5&&o.tell('beltIn',{q:0,cool:10}))return true;return C.pitN<9&&C.flush.t<=0&&o.tell('hatch',{q:0,cool:20,p:.5})},
  /** and when the pipe has let go of them */
  flushed(){const h=H();h['@down']=(h['@down']||0)+1;noFall=true;if(T-press<7&&o.tell('selfFlush',{q:0}))return true;return h['@down']%5===0&&o.tell('flushedMany',{q:0})},
  /** the first words after coming back to a shift */
  back(){const a=back;back=null;if(a==null||a<0)return false;return a<60?o.tell('quickBack',{q:0,cool:0}):a>7*86400?o.tell('longAway',{q:0,cool:0}):false},
  bought(u){const s=S(),l=s.lv[u.key],lv=UP.reduce((n,x)=>n+s.lv[x.key],0),all=UP.reduce((n,x)=>n+x.v.length-1,0),t={team:true,k:1,q:0,wait:12,cool:0};if(buys.length>2&&T-buys.at(-3)<25&&o.tell('spree',t))return true;
   return lv>=all&&o.tell('fullTree',t)||lv>=all/2&&lv<all*.6&&o.tell('halfTree',t)||lv<=3&&o.tell('firstBuy',t)||u.key==='belt'&&l===u.v.length-1&&o.tell('beltFast',t)||s.cash<1&&o.tell('spentAll',t)},
  /** what he says when the counter has stopped: some numbers deserve a word */
  tally(){const c=S().count;if(c<=3&&c>0&&!said('numbers').includes(c-1))num=c-1;const n=num;num=null;if(n==null||said('numbers').includes(n))return null;mark('numbers',n);last.numbers=T;o.log.push('numbers-'+String(n+1).padStart(2,'0'));return LINES.numbers[n]},
  /** instead of the usual small talk */
  chat(){const n=next('story'),t=stat('time'),c=S().count,take=(g,i)=>{mark(g,i);last[g]=T;o.log.push(`${g}-${String(i+1).padStart(2,'0')}`);return LINES[g][i]};
   if(n>=0&&T-story>260&&(n<16?t>=(n+1)*480:c>=[85e4,93e4,985e3][n-16])){story=T;return take('story',n)}
   const g=quiet()>140&&Math.random()<.5?'silence':Math.random()<.2?['micOpen','micOpen','oops','interrupted','repeatSelf'][Math.random()*5|0]:null;if(!g||g==='repeatSelf'&&t<3600||done(g))return null;return take(g,choose(g))},
  /** another shift is loaded, or it starts over */
  begin(){dayT=rnd(35,60);const s=S(),h=s.heard??={};if(s.at&&back==null)back=(Date.now()-s.at)/1000;
   // a shift that began before he had eyes: what was the first time is long past
   if(stat('time')>300&&!h['@v']){for(const g of'firstStep frozen firstRun firstJump firstPick basketFull firstOpen firstLift firstClimb firstFlush firstPay firstBuy alone'.split(' '))h[g]=LINES[g].map((_,i)=>i);for(const[g,k]of[['firstMid','open1'],['firstHeavy','open2'],['pourFirst','pour'],['firstCube','cubes'],['armFirst','arm'],['crateEaten','eaten']])if(stat(k))h[g]=[0];if(s.lv.cart)h.cartFirst=[0];h.numbers=NUMBERS.map((n,i)=>n<=s.count?i:-1).filter(i=>i>=0)}h['@v']=1},
  fast(dt){fast(dt)},
  step(dt){T+=dt;acc+=dt;if(acc<.2)return;const d=acc;acc=0;for(let i=late.length;i--;){const[g,a,t]=late[i];if(T>t){late.splice(i,1);continue}late.splice(i,1);if(!o.tell(g,{...a,wait:0}))late.push([g,a,t])}see(d);sec+=d;if(sec>=1){slow(sec);sec=0}}};
 /** what the whole team hears: how much silence it needs */
 const TEAM={robotSaved:.5,burstFirst:.2,burstFind:.2,burstNear:.2,burstBig:.2,burstHigh:.2,burstRow:.2,radioLoud:1,radioMute:1,pcBoth:2,tackle:.5,together:1,letDown:.5,stare:2,shoveWar:0,throwWar:1,chain:1,firstHand:1,boost:1,caught:.5,caughtHeavy:.5,caughtCart:.5,prank:0,pass:1,warned:0,warnFalse:1,craneNear:.5,cartHit:0,cartRide:1,pileFall:.5,firstToss:.5,slideCrate:1,slideMan:.5,bigFall:.5,hang:.5,pointAt:1,fort:1,crateEaten:1,propPipe:.5,radioPipe:.5,propPress:.5};
 const steps=(g,t,L,a)=>{const n=next(g);return n>=0&&t>=L[Math.min(n,L.length-1)]&&o.tell(g,{cool:6,...a})},
  /** seconds for which something has been so without a break */
  dwell=(n,is,dt)=>dw[n]=is?(dw[n]||0)+dt:0,
  /** does somebody look at this spot? */
  sees=(x,y,z,far,cos=.95)=>{const ax=x-me.x,ay=y-me.y-me.eye,az=z-me.z,l=Math.hypot(ax,ay,az);return l<far&&(ax*f[0]+ay*f[1]+az*f[2])/(l||1)>cos},
  dist=(x,z)=>Math.hypot(me.x-x,me.z-z),pit=()=>dist(PX,0),crew=()=>[...C.coop.crew.values()],mates=r=>crew().filter(w=>dist(w.tx,w.tz)<r),inPit=(x,y,z)=>y<-.3&&Math.hypot(x-PX,z)<PR,
  going=()=>{const k=C.keys,i=C.inp;return!!(k.KeyW||k.KeyA||k.KeyS||k.KeyD||k.ArrowUp||k.ArrowDown||k.ArrowLeft||k.ArrowRight)||Math.hypot(i.mx,i.my)>.3},
  /** is there a crate in the way in this direction, at the height of the body? */
  block=(a,r)=>{const x=me.x+Math.sin(a)*r,z=me.z+Math.cos(a)*r;let hit=null;K.around(x-.12,x+.12,z-.12,z+.12,c=>{if(!c.cont&&c.y0<me.y+1&&c.y1>me.y+.6)hit=c});return hit},
  first=(g,a)=>o.tell(g,{q:.6,wait:9,cool:0,...a});
 const TICK={open(){opens.push(T);while(opens.length&&T-opens[0]>60)opens.shift();if(opens.length>=10&&o.tell('quickTen',{q:1,cool:300}))opens.length=0},
  open0(){if(stat('open')<=2)first('firstOpen')},open1(){if(stat('open1')<=1)first('firstMid')},open2(){if(stat('open2')<=1)first('firstHeavy')},
  pour(){first('pourFirst',{q:2})},caught(){o.tell('caught',{q:.5,cool:70,team:true})},slid(){if(stat('slid')>=10&&stat('slid')<14&&first('slideMany',{q:0}))return;o.tell('slideMan',{q:.5,cool:90,team:N.on})},hang(){o.tell('hang',{q:.5,cool:100,team:N.on})},
  cubes(){if(stat('cubes')<=2)first('firstCube')},eaten(){first('crateEaten',{q:1})},tipped(){first('cartTip',{q:1})},arm(){first('armFirst',{q:.3})},sunk(){o.tell('relicLost',{q:.5,cool:200,wait:5})},boost(){o.tell('firstHand',{q:.6,cool:240,team:true})},
  hook(){if(stat('hook')>1)o.tell('hookPull',{q:1.5,cool:200,wait:4})},unclog(){},blow(){}};
 const ON={
  jump(){jumps.run=T-jumps.t<2.3?jumps.run+1:1;jumps.t=T;const h=H(),n=h['@jumps']=(h['@jumps']||0)+1;if(n===1)first('firstJump',{q:1});if(inPit(me.x,me.y,me.z)){o.tell('hatchJump',{q:0});return}
   if(n===100)o.tell('jumps',{i:3,q:0,cool:0});else{const k=next('jumps');if(k<3&&k>=0&&jumps.run>=[6,14,24][k]||k===4&&n>112&&jumps.run>4)o.tell('jumps',{q:.5,cool:8})}},
  take(it){const t=it.t,h=H();if(!S().count&&!C.pitN)first('firstPick',{q:1});const w=types.get(t.id)||{n:0,thr:-99,back:0};w.n++;if(T-w.thr<12){if(++w.back>=3&&o.tell('pickAgain',{q:1,cool:120}))w.back=0}else w.back=0;types.set(t.id,w);if(t.relic||t.cube)return;
   if(w.n===10&&t.units<2&&o.tell('sameAgain',{q:1,cool:200}))return;const i=THING.findIndex(L=>L.includes(t.key));if(i>=0)o.tell('thing',{i,q:4,cool:75,p:.4})},
  hunter(){o.tell('hunter',{q:1,cool:600,wait:12})},
  /** so many finds on one card; eaten: the press dug them up */
  bunch(n,eaten){const big=n>5?['haul','bunch']:['bunch'],L=eaten?(Math.random()<.6?['dugUp',...big]:[...big,'dugUp']):big;for(const g of L)if(o.tell(g,{k:2,cool:120,team:eaten}))return},
  meet(t,quiet,team){const n=Object.keys(S().found).filter(k=>KEYS.has(k)).length;if(n>=KEYS.size&&o.tell('relicAll',{q:0,wait:20}))return true;if(n===50&&first('relicMany',{q:0,wait:20}))return true;const m=TALLY.indexOf(n);if(m>=0&&o.tell('relicTally',{i:m,k:2,cool:0,team}))return true;if(team&&first('dugFirst',{q:0,wait:20,team}))return true;const i=RELIC.indexOf(t.key);return i>=0&&!quiet&&o.tell('relic',{i,k:2,cool:0,team})},
  thrown(it){if(!it)return;const t=types.get(it.t.id)||{n:0,back:0};t.thr=T;types.set(it.t.id,t);if(thrown.length>50)thrown.shift();const inB=me.x>.3,ax=PX-me.x,az=-me.z,l=Math.hypot(ax,az)||1;thrown.push({it,t:0,up:f[1]>.9,aim:inB&&l<9.5&&(ax*f[0]+az*f[2])/l>.5&&C.pitN<val('depth')&&C.flush.t<=0,hall:me.x<-.5});if(f[1]>.93)o.tell('throwUp',{q:2,cool:0})},
  drop(it){if(it.far==null)return;for(const e of thrown)if(e.it===it)e.in=true;if(it.lost&&it.far>=2.5||it.far>=10)o.tell('lucky',{q:.5,cool:240});},
  in(id,u){const w=work.get(id)||{u:0,t:T};w.u+=u;w.t=T;work.set(id,w);if(id!==N.id&&N.on)return;if(C.broom.busy){mess++;if(mess>=6&&o.tell(C.broom.kind?'blowIn':'sweepIn',{q:1}))mess=0}},
  locked(){o.tell('locked',{q:1,cool:50,p:.75})},covered(){o.tell('covered',{q:1,cool:50,p:.75})},heavy(){o.tell('tooHeavy',{q:1,cool:50,p:.75})},
  /** at the computer (js/pc.js): k 0 a song, 1 a film */
  pcSit(){dw.pc=0;first('pcSit',{q:1.5,wait:8})||o.tell('pcSit',{q:3,cool:500})},pcPick(k,i){if(i<0)return;if(k&&!S().lv.screens){o.tell('pcNoScreen',{q:1,cool:60});return}if(T-(last.pcSong??-999)<150||T-(last.pcFilm??-999)<150)return;o.tell(k?'pcFilm':'pcSong',{q:2,wait:4,cool:300,p:said(k?'pcFilm':'pcSong').length?.5:1})},ownFiles(){o.tell('ownFiles',{q:1.5,wait:10,cool:200})},
  sit(){first('sitDown',{q:2})||o.tell('sitDown',{q:3,cool:400})},mic(){o.tell('micUse',{q:3,wait:20,cool:150})},propLift(e){carryT=0;carry0=walked;const g={wet:'propSign',sofa:'propSofa',armchair:'propSofa',barrelR:'propBarrel',barrelB:'propBarrel',ext:'propExt'}[e.name];if(!said('propFirst').length)first('propFirst',{q:1});else if(g)o.tell(g,{q:1.5,cool:150})},propThrow(e){o.tell('propThrow',{q:1,cool:200,p:.6})},song(i){if(i==null)return;if(i<0){flips=0;o.tell('radioOff',{q:1})}else if(++flips>=5&&o.tell('songFlip',{q:1}))flips=0},channel(){},propPipe(e){o.tell(e.num===49?'radioPipe':'propPipe',{q:.5,cool:150,team:true})},propPress(e){o.tell('propPress',{q:.5,cool:150,team:true})},
  shoved1(e){if(dwell('lean',e.kg>40&&T-leanT<.5,1/60)>5){dw.lean=0;o.tell('propLean',{q:2,cool:300})}leanT=T},
  lift(b){first('firstLift',{q:1.5});carryT=0;carry0=walked;placed.delete(b.nid)},
  drop1(b,v){placed.add(b.nid);if(placed.size>60)placed.delete(placed.values().next().value);if(v){lastToss=[b,T,b.b?b.b.translation().y:me.y];if(me.y>1.2){if(!mates(9).length&&o.tell('tossNobody',{q:.5,p:.6}))return;first('firstToss',{q:.4,team:N.on})}}},
  rest(b){if(!placed.has(b.nid)||b.y0<.3)return;let n=1,c=b;for(let k=0;k<4;k++){let u=null;K.around(c.x-.1,c.x+.1,c.z-.1,c.z+.1,q=>{if(q!==c&&Math.abs(q.y1-c.y0)<.08&&placed.has(q.nid))u=q});if(!u)break;n++;c=u}if(n>=3)o.tell('neat',{q:1,cool:200})},
  toomuch(){o.tell('caughtHeavy',{q:0,cool:90,team:N.on})},cartcatch(){o.tell('caughtCart',{q:.5,team:N.on})},crush(b){crushT=T;return hook&&hook[0]===b&&T-hook[1]<4&&o.tell('hookHead',{q:0})||!!b&&lastToss?.[0]===b&&T-lastToss[1]<8&&o.tell('ownCrate',{q:0,cool:60})},hooked(b){hook=[b,T]},
  point(k,p,miss){if(!N.on)return;points.push(T);while(points.length&&T-points[0]>30)points.shift();if(k===2){warns.push([p.x,p.z,T]);return}if(miss){o.tell('pointNothing',{q:1});return}if(crew().some(w=>Math.hypot(w.tx-p.x,w.ty+.9-p.y,w.tz-p.z)<1)){o.tell('pointAt',{q:.6,cool:120,team:true});return}if(points.length>=11&&T-took>30)o.tell('pointMany',{i:1,q:1});else if(points.length>=6)o.tell('pointMany',{i:0,q:1})},
  given(id){if(lastGive&&lastGive[0]!==id&&T-lastGive[1]<10)o.tell('chain',{q:1,team:true,cool:0});else o.tell('pass',{q:1.5,cool:150,team:true})},got(id){lastGive=[id,T]},
  slide(){first('slideUp',{q:1})},slidebox(){if(Math.random()<.6)o.tell('slideCrate',{q:1.5,cool:180,team:N.on})},
  remote(on){if(!on)claw=null;dw.remote=0},claw(c){claw={c,had:c.load.length,y:c.at.y-c.arms.deep,t:T}},offclaw(h){if(h>3)o.tell('hangDrop',{q:0})},
  /* when the office is done with the crate itself */spilled(n){if(n>3)o.tell('spilled',{q:1,wait:16,cool:150})},together(){o.tell('together',{q:1,wait:4,cool:400,team:true})},waitHold(){o.tell('waitHold',{q:1,wait:9,cool:500})},letDown(){o.tell('letDown',{q:.5,cool:200,team:true})},tackled(){o.tell('tackle',{q:.5,cool:120,team:true})},taped(){o.tell('taped',{q:1,wait:16,cool:0})},
  cube(){first('cubeLift',{q:1,wait:4})},deny(short,shut){if(shut)o.tell('lockedUp',{q:1,cool:120});else if(short!=null&&short<=Math.max(5,S().cash*.03))return o.tell('almost',{q:.5});return false},
  buy(){buys.push(T);dw.board=0;if(buys.length>9)buys.shift()},
  press(n){press=T;ownFlush++;if(crew().some(w=>inPit(w.tx,w.ty,w.tz))){o.tell('prank',{q:0,cool:30,team:true});return}if(!n){o.tell('emptyPress',{q:0,cool:5});return}if(said('firstPay').length&&first('firstFlush',{q:0}))return;if(n===1&&o.tell('oneFlush',{q:.4,cool:120}))return;if(C.S.lv.arm&&n>=val('depth')&&o.tell('armBeaten',{q:.5,cool:240}))return;lowN=n<val('depth')*.15?lowN+1:0;if(lowN>=5&&o.tell('halfFlush',{q:.5}))lowN=0},
  open(){wrong=T-press<12?wrong+1:1;if(wrong>=9)o.tell('pressOpen',{i:1,q:.3,cool:0});else if(wrong>=2)o.tell('pressOpen',{i:0,q:.3,cool:0})},
  paid(u){if(first('firstPay',{q:0,k:2}))return;const i=[5000,1000].findIndex(n=>u>=n);if(i>=0)o.tell('flushBig',{i:1-i,q:1,wait:12,cool:0})},cubeIn(){first('cubeIn',{q:1.5,wait:12})},
  /** a thrown crate has broken open: what was special about it? (one line at most, the usual ones are in js/lines.js). p: where; prize: there was a special find in it */
  smash(b,p,prize){smashes.push(T);while(smashes.length&&T-smashes[0]>25)smashes.shift();const a={q:.2,k:1,cool:90,team:true},L=['burstFirst'];
   if(prize)L.push('burstFind');if(crew().some(w=>Math.hypot(w.tx-p.x,w.tz-p.z)<b.T.s[0]/2+1.3))L.push('burstNear');if(b.ti>1)L.push('burstBig');if(lastToss?.[0]===b&&lastToss[2]-p.y>4.4)L.push('burstHigh');if(smashes.length>2)L.push('burstRow');
   /* a guest only asks the host for it */return L.some(g=>o.tell(g,a)||!N.lead&&last[g]===T)},
  /** the suction hose (js/hose.js): s.by has it in the hands, by is whoever it takes something from */
  hose(k,s,by,own){if(k==='take')first('hoseFirst',{q:1});else if(k==='clog'&&own)o.tell('hoseClog',{q:.6,wait:4,cool:150});else if(own&&(k==='hat'||k==='suck'))o.tell(k==='hat'?'hoseHat':'hoseRob',{q:.6,wait:6,cool:120})},
  /** the cleaning robot (js/robot.js). What happens to it the whole team hears, what it does to somebody's legs only they */
  robot(k,s,by,own){const g={jam:'robotJam',ride:'robotRide',pit:'robotPit',spat:'robotSpat'}[k];if(g){if(N.lead)o.tell(g,{q:1,wait:8,cool:g==='robotJam'?240:90,team:true,p:g==='robotJam'?.7:1})}else if(own){if(k==='bump')o.tell('robotBump',{q:.8,cool:180});else if(k==='kick')o.tell('robotKick',{q:.6,cool:120});else if(k==='saved')o.tell('robotSaved',{q:.6,wait:5,cool:200,team:true})}},
  /** the queue of the cranes: so many are in it now */
  queue(n){if(n>=15)o.tell('queueLong',{q:1,wait:8});else first('queueFirst',{q:1})},
  /** the sound of the radio was turned: he waits until the hand has let go of the knob */volume(v){vol=[v,T]},
  /** the crane has fetched these crates by itself */craneTook(L){if(L.some(b=>{const p=b.b?b.b.translation():b;return b===C.target||dist(p.x,p.z)<b.T.s[0]/2+1.5&&me.y<p.y+1.2}))o.tell('craneThief',{q:.6,wait:4,cool:900})},
  count(was,now){for(let i=NUMBERS.length;i--;){const n=NUMBERS[i];if(n<4||!(was<n&&now>=n))continue;if(n<2e5&&n!==75e3){if(now===n)o.tell('numbers',{i,q:0,cool:0,team:true})}else num=i;break}},
  shoved(id){hits.s=[id,T];if(shove.id===id&&T-shove.t<7){shove.n=(shove.n||0)+1;if(shove.n>=2){shove.n=0;o.tell('shoveWar',{q:0,cool:120,team:true})}}},shove(id){if(hits.s&&hits.s[0]===id&&T-hits.s[1]<7)shove.n=(shove.n||0)+.5;Object.assign(shove,{id,t:T})},
  bonked(id){hits.b=[id,T];if(hits.a&&hits.a[0]===id&&T-hits.a[1]<12)o.tell('throwWar',{q:.5,team:true})},bonk(id){hits.a=[id,T]},
  joined(name){if(gone.has(name))return o.tell('rejoin',{k:2,team:true,cool:0});if(C.coop.crew.size===4)return o.tell('fullTeam',{k:2,team:true,cool:0})},left(name){gone.add(name);if(!C.coop.crew.size)return o.tell('lastOne',{k:2,team:true,cool:0})},
  key(c){if(USED.has(c)||/^Audio|^Media|^Numpad|^Print/.test(c))return;keysT.push(T);while(keysT.length&&T-keysT[0]>9)keysT.shift();if(keysT.length>=3&&o.tell('wrongKey',{q:1,cool:90}))keysT.length=0},
  resume(s){if(s>900)o.tell('pauseLong',{q:0,cool:0,wait:4});else if(s>45)o.tell('pauseBack',{q:0,cool:0,wait:4,p:.7});else if(s>9)o.tell('help',{q:0,cool:0,wait:4})}};
 /* every step of the physics: what is too quick for the rest */
 function fast(dt){const m=me;if(m.climb||m.hang||m.sl||C.flush.t>0&&m.y<-.1){peak=m.y;air=false}
  if(m.climb&&m.climb.y>.5)first('firstClimb',{q:1});
  if(!m.ground){peak=air?Math.max(peak,m.y):m.y;air=true}else{if(air){const h=peak-m.y;if(noFall)noFall=false;else if(h>1.15&&!(inPit(m.x,m.y,m.z)))fall(h)}air=false}
  for(let i=thrown.length;i--;){const e=thrown[i],b=e.it;e.t+=dt;if(C.pitN>=val('depth')||C.flush.t>0)e.full=true;if(!C.items.has(b)||e.in||e.t>2.4){thrown.splice(i,1);continue}const p=b.b.translation();
   if(e.t<1.6){for(const c of camsM)if(c.on&&Math.hypot(p.x-c.position.x,p.y-c.position.y-.13*c.up_,p.z-c.position.z)<.42)o.tell('cameraHit',{q:0});if(C.arm.lv&&Math.abs(p.x-BTN[0]-.6)<.5&&Math.abs(p.z-BTN[1])<.35&&p.y>1&&p.y<2.3)o.tell('armHit',{q:0});
    if(e.up&&e.t>.45&&Math.hypot(p.x-m.x,p.z-m.z)<.4&&p.y<m.y+2.1&&p.y>m.y+1.3){e.up=false;o.tell('headHit',{q:0})}}
   if(e.t>1.4&&!e.seen&&b.b.linvel){e.seen=true;if(b.belt||b.counted)continue;if(e.aim&&p.y<.5&&!e.full&&Math.hypot(p.x-PX,p.z)>PR+.25&&p.x>0)o.tell('missed',{q:.3,cool:14});
    if(e.hall&&p.x<-.4){for(const c of C.boxes)if(c.opened&&!c.cont&&c!==C.heldBox&&c.b){const q=c.b.translation();if(Math.abs(p.x-q.x)<c.T.s[0]*.45&&Math.abs(p.z-q.z)<c.T.s[2]*.45&&p.y>q.y-c.T.s[1]*.5&&p.y<q.y+c.T.s[1]*.5+.3){o.tell('backIn',{q:.6,cool:90});e.box=1;break}}
     if(!e.box&&p.y<.45&&!C.belt.on(p.x,p.z,.5)&&Math.abs(p.x-HX)>3){spill.push(T);while(spill.length&&T-spill[0]>7)spill.shift();if(spill.length>=8&&o.tell('spill',{q:.8,cool:240}))spill.length=0}}}}
  if(K.panels.length)for(const q of K.panels){if(q.end||q.t<.08||q.hit||!q.b)continue;const p=q.b.translation();if(Math.hypot(p.x-m.x,p.z-m.z)<.55&&p.y>m.y+1.2&&p.y<m.y+2.05&&q.b.linvel().y<-.8){q.hit=1;o.tell('lidHead',{q:0})}}}
 function fall(h){falls.push(T);while(falls.length&&T-falls[0]>240)falls.shift();if(falls.length>=3&&h>1.9&&o.tell('fallAgain',{q:0}))return;if(h>=3)h<3.5||h>4.7?o.tell('bigFall',{i:[1,2,3].find(i=>!said('bigFall').includes(i))??null,q:0,cool:25,team:false}):o.tell('bigFall',{q:0,cool:25});else if(h>1.7)o.tell('smallFall',{q:.5,cool:100,p:.5})}
 /* five times a second */
 function see(dt){const s=S(),L=s.lv,t=C.target,held=C.held,v=Math.hypot(me.vx,me.vz),go=going(),cp=Math.cos(me.pitch),d=pit(),hall=me.x<-.4,up=me.y>.5,use=C.inp.use||C.inp.thr||C.inp.toss;f=[-Math.sin(me.yaw)*cp,Math.sin(me.pitch),-Math.cos(me.yaw)*cp];
  const step=Math.hypot(me.x-px,me.z-pz);if(step<3)walked+=step;px=me.x;pz=me.z;still=step<.05&&!go?still+dt:0;const calm=still>1.2&&me.ground;
  // the very first moments
  if(s.count<1&&!said('firstStep').length){if(walked>1.2&&stat('time')>3)first('firstStep',{q:.8});else if(stat('time')<400)steps('frozen',dwell('frozen',still>0,dt),[20,37,56,78,104,120],{q:2})}
  if(me.run&&v>5)first('firstRun',{q:2});
  if(dwell('sneak',me.low&&v>.4&&me.ground,dt)>7)o.tell('sneak',{q:1.5,cool:300});
  // turning on the spot, walking backwards, walking into things
  let dy=((me.yaw-yaw0+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;yaw0=me.yaw;if(v>1.5||Math.abs(dy)<.02||dy*turn<0)turn*=v>1.5||dy*turn<0?0:.8;turn+=dy;if(Math.abs(turn)>19){turn=0;o.tell('spin',{q:1,cool:120})}
  if(dwell('back',v>2&&!C.cart.on&&!C.remote&&!me.sl&&(me.vx*f[0]+me.vz*f[2])/v<-.8*cp,dt)>5)o.tell('backwards',{q:1.5,cool:200});
  if(dwell('push',go&&v<.35&&me.ground&&!C.remote&&!C.cart.on&&!C.heldBox&&!team().hand,dt)>3){const wall=hall?me.x<XW+.9||Math.abs(me.z)>ZA-.9||me.x>-.95&&Math.abs(me.z)>1.3:me.x>XE-.9||Math.abs(me.z)>ZW-.9||me.x<.95&&Math.abs(me.z)>1.3;if(wall)o.tell('wallWalk',{q:1,cool:100});else if(dw.push>4){let n=0;for(const a of[0,HP/2,HP,HP*1.5])if(block(a,.5)&&block(a+Math.PI,.5))n++;if(n)o.tell('stuck',{q:.8,cool:120})}}
  // looking about
  const cam=camsM.some(c=>c.on&&sees(c.position.x,c.position.y+.1*c.up_,c.position.z,10,.988)),free=calm&&!C.heldBox&&!use;
  const post=free||calm?POSTERS.findIndex(([x,y,z,r])=>sees(x,y,z,3.4,.93)&&(me.x-x)*Math.sin(r)+(me.z-z)*Math.cos(r)>.3):-1;
  if(dwell('camera',cam&&calm,dt)>2.2)o.tell('camera',{q:1.5,cool:20});
  if(post!==near){near=post;dw.post=0}if(dwell('post',post>=0,dt)>1){const h=H(),P=h['@posters']||=[];if(!P.includes(post)){P.push(post);if(P.length>=POSTERS.length)first('postersAll',{q:1,wait:20})}if(dw.post>3.2){const n=POSTERS[post][4],g=/DUCKS/.test(n)?'ducks':/SMILE/.test(n)?'smile':/QUESTION/.test(n)?'question':null;g&&o.tell(g,{q:1.5})||o.tell('poster',{q:3,cool:70})}}
  if(dwell('up',free&&me.pitch>1&&!cam,dt)>4){if(hall&&Math.abs(me.z)<1.75&&o.tell('skylight',{q:1.5,cool:60}))dw.up=-30;else if(hall&&dist(DARK[0],DARK[2])<3)o.tell('lampOut',{q:1.5});else o.tell('lookUp',{q:2,cool:90})}
  if(dwell('dark',calm&&sees(...DARK,9,.98),dt)>3)o.tell('lampOut',{q:1.5});
  if(dwell('down',free&&me.pitch<-1.2&&!t&&!held.length&&d>PR+1.5&&me.y<.3,dt)>5)o.tell('lookDown',{q:2,cool:120});
  {const a=hall?[me.x-XW,-.2-me.x,ZA-Math.abs(me.z)]:[me.x-.2,XE-me.x,ZW-Math.abs(me.z)],c=Math.min(a[0],a[1])<1.5&&a[2]<1.5;if(dwell('corner',c&&calm,dt)>6)o.tell('corner',{q:2,cool:200})}
  const door=sees(...DOOR,4.6,.8);if(door&&!wasDoor){visits++}wasDoor=door||dist(XE,0)<5.5&&wasDoor;if(dwell('door',door&&calm,dt)>3.5&&(next('door')!==1||visits>1))o.tell('door',{q:1.5,cool:24});
  if(dwell('nothing',sees(XW,2.6,0,8,.86)&&calm,dt)>3)o.tell('nothingWall',{q:1.5,cool:22});
  if(dwell('gap',!held.length&&calm&&dist(W.PX-W.RR,0)<1.5&&!hall,dt)>7)o.tell('gapDoor',{q:3,cool:240});
  if(dwell('ext',calm&&(sees(-.37,.7,2.78,2.4,.9)||sees(.37,.7,3.35,2.4,.9)),dt)>3)o.tell('extinguisher',{q:2,cool:200});if(dwell('wet',calm&&sees(-7.3,.35,3.3,2.8,.88),dt)>3)o.tell('wetSign',{q:2,cool:200});
  if(dwell('led',calm&&(hall?sees(-.2,7,0,16,.93):sees(XE,4.02,0,14,.955)),dt)>7)o.tell('counterLook',{q:2.5,cool:220});if(dwell('awards',calm&&!hall&&BOARD.z.some(z=>sees(BOARD.x,BOARD.y,z,3.6,.86)),dt)>8)o.tell('awardsLook',{q:3,cool:260});
  if(dwell('pc',!!me.pc,dt)>70){dw.pc=-140;o.tell('pcLong',{q:2,cool:300})}if(dwell('pc2',!!me.pc&&crew().some(w=>w.fl&16384),dt)>9){dw.pc2=-400;o.tell('pcBoth',{q:2,cool:500,team:true})}
  if(dwell('screens',me.sit>0&&!me.pc,dt)>45){dw.screens=0;o.tell('screens',{q:3,cool:100})}
  if(dwell('gen',calm&&sees(13.7,.5,7.9,3,.85),dt)>3.5)o.tell('generator',{q:2});if(dwell('pipe',calm&&sees(SP[0]-.3,SP[1],SP[2],7,.965),dt)>3)o.tell('pipeLook',{q:2});if(me.x>-2.4&&hall&&Math.abs(me.z-SP[2])<1.2&&me.y>2.2)o.tell('pipeIn',{q:.5});
  if(me.x<XW+4)o.tell('farEnd',{q:2,cool:900});if(dwell('alone',me.x<-46&&!mates(14).length&&stat('time')>240,dt)>75)o.tell('halfAlone',{q:6,cool:600});
  // the basket and what is in it
  if(held.length){bag=Math.max(bag,held.length);if(held.length<=3&&hold0===held[0])holdT+=dt;else{hold0=held[0];holdT=0}steps('holdLong',holdT,[55,78,104,132],{q:2});if(held.length>=val('carry'))first('basketFull',{q:1.5})}else{hold0=null;holdT=0}
  if(dwell('full',held.length>=val('carry')&&calm&&d>PR+1.6&&t?.kind!=='shop'&&!mates(3).length,dt)>12)o.tell('basketWait',{q:3,cool:200});if(dwell('one',held.length===1&&s.count>12&&d<PR+1.6&&!C.pitN,dt)>.6&&hall===false&&backT>6)o.tell('basketOne',{q:1,cool:400});if(held.length!==1)backT=0;else backT+=dt;
  // through the gate and back
  const sd=me.x>.5?1:me.x<-.5?-1:side;if(sd!==side){if(side!=null){const h=H(),n=h['@gate']=(h['@gate']||0)+1;if(n>=100&&!stat('gate'))o.tell('gateClean',{q:1});cross.push([T,held.length]);while(cross.length&&T-cross[0][0]>26)cross.shift();if(sd<0&&held.length>=4&&cross.length>1&&cross.at(-2)[1]===held.length&&T-cross.at(-2)[0]>2.5&&s.count>0)o.tell('roundTrip',{q:.6});
    const k=next('gateDance');if(!held.length&&!C.cart.on&&k>=0&&cross.filter(c=>!c[1]).length>=(k?2:3)&&(k===3||(k%2===0)===(sd>0)))o.tell('gateDance',{q:0,cool:0})}side=sd}
  // crates: carrying, looking into them, standing in them
  const hb=C.heldBox;if(hb){carryT+=dt;if(carryT>45&&walked-carry0>45){o.tell('carryLong',{q:2,cool:120});carryT=10}if(hb.pour>.15)pour??={b:hb,n:hb.n,x:hb.at.x,z:hb.at.z}}if(pour){/* an empty one has vanished already */const a=pour,gone=!C.boxes.has(a.b);if(gone||a.b!==hb||a.n-hb.n>18)pour=null;if(a.n-(gone?0:a.b.n)>18&&(gone||a.b===hb)&&!C.belt.on(a.x,a.z,1)&&Math.abs(a.x-HX)>3.2&&a.x<-.5&&said('pourFirst').length)o.tell('pourBad',{q:1.5,cool:300,p:.6})}
  const ob=t?.kind==='box'?t:t?.box;if(dwell('contents',ob?.opened&&ob!==hb&&ob.n>3&&calm&&!use&&held.length<val('carry'),dt)>9)o.tell('contents',{q:3,cool:260});
  {let q=false;for(const b of C.boxes)if(b.opened&&b!==hb&&me.ground){const p=b.cont?b.g.position:b.b.translation(),w=b.cont?6:b.T.s[0],e=b.cont?2.4:b.T.s[2];const a=b.g.rotation.y||0,x=(me.x-p.x)*Math.cos(a)-(me.z-p.z)*Math.sin(a),z=(me.x-p.x)*Math.sin(a)+(me.z-p.z)*Math.cos(a);if(Math.abs(x)<w/2-.15&&Math.abs(z)<e/2-.15&&me.y<(b.op==='top'?p.y+b.T.s[1]/2+.08:p.y)&&me.y>p.y-(b.cont?1.6:b.T.s[1]/2+.15))q=true}if(dwell('inside',q&&calm,dt)>2.5)o.tell('inside',{q:1,cool:200})}
  if(calm&&K.going.some(g=>g.t>g.T*.45&&sees(g.g.position.x,g.g.position.y,g.g.position.z,6,.88)))o.tell('burnWatch',{q:1.5,cool:300,p:.4});
  // high up
  if(me.ground&&me.y>4&&!me.hang)o.tell('pileTop',{q:1.2,cool:300});
  if(up&&me.ground){let cont=false;for(const b of C.boxes)if(b.cont&&dist(b.g.position.x,b.g.position.z)<3.4&&Math.abs(me.y-2.6)<.25)cont=true;if(dwell('cont',cont,dt)>1)o.tell('containerTop',{q:1})}
  if(me.y>1.9&&calm){let low=0;K.around(me.x+f[0]/cp*.8-.1,me.x+f[0]/cp*.8+.1,me.z+f[2]/cp*.8-.1,me.z+f[2]/cp*.8+.1,c=>{if(!c.cont)low=Math.max(low,c.y1)});steps('ledge',dwell('ledge',low<me.y-1.4&&!team().hand,dt),[8,22,38],{q:2})}else dw.ledge=0;
  steps('armsUp',dwell('arms',team().up>0&&C.keys.KeyF,dt),[4,11,18],{q:.5});if(dwell('hand',team().hand&&N.on,dt)>8)o.tell('handIgnored',{q:1});if(N.on&&crew().some(w=>dist(w.tx,w.tz)<.55&&me.y-w.ty>1.2&&me.y-w.ty<2.1&&!me.ground))o.tell('boost',{q:.5,cool:200,team:true});
  // things that come down
  let fallN=0,shy=null;for(const b of C.boxes){if(b.cont||b.fix||!b.b||b===hb||b.ride||b.held)continue;const y=C.coop.other(b)?b.tv?.y||0:b.b.linvel().y;if(y>-2.2)continue;const p=b.b.translation(),r=dist(p.x,p.z);if(b.falling&&r<26)fallN++;if(y<-4.2&&r>b.T.s[0]/2+.25&&r<b.T.s[0]/2+1.15&&p.y>me.y+.3&&p.y<me.y+3.6&&!(lastToss?.[0]===b&&T-lastToss[1]<3))shy=b;for(let i=warns.length;i--;)if(Math.hypot(p.x-warns[i][0],p.z-warns[i][1])<4.5&&T-warns[i][2]>.3){warns.splice(i,1);o.tell('warned',{q:0,team:true})}}
  if(fallN>=4)o.tell('pileFall',{q:.5,cool:60,wait:3,team:N.on});if(shy)dw.shy=T;if(dw.shy&&T-dw.shy>.7){if(T-crushT>2)o.tell('closeCall',{q:.3,cool:70});dw.shy=0}for(let i=warns.length;i--;)if(T-warns[i][2]>6){warns.splice(i,1);o.tell('warnFalse',{q:1,p:.4,team:true})}
  // cranes
  const R=C.remote;for(const c of o.cranes||C.press.cranes){if(!c.g.visible)continue;if(c.trip&&!R)if(sees(c.at.x,c.at.y,c.at.z,30,.955)&&still>1)dw.crane=(dw.crane||0)+dt;if(c.load.length&&(c.by||c.trip)){const y=c.at.y-c.arms.deep;if(N.on&&c.by===N.id&&y<2.1&&Math.hypot(...c.vel)>1.6&&crew().some(w=>Math.hypot(w.tx-c.at.x,w.tz-c.at.z)<1.7))o.tell('craneNear',{q:0,team:true})}}
  if((dw.crane||0)>10&&o.tell('craneWatch',{q:2.5,cool:300}))dw.crane=0;if(still<.5)dw.crane=0;
  if(R&&R.by===N.id){if(dwell('swing',(o.swing??R.swing)>.5&&R.load.length>0,dt)>1)o.tell('craneSwing',{q:.8,cool:120});if(dwell('remote',!go&&!C.keys.Space&&!C.keys.ShiftLeft&&!C.keys.KeyC&&!C.inp.use,dt)>11)o.tell('craneIdle',{q:2,cool:200})}
  if(claw&&T-claw.t>1){const c=claw;claw=null;if(!c.had&&!c.c.load.length)o.tell('craneMiss',{q:.3,cool:60});else if(c.had&&c.y>3.6)o.tell('craneDrop',{q:.3,cool:60})}
  if(me.hang&&C.press.list.some(m=>m.lv&&Math.hypot(me.x-HX,me.z-m.z)<1.7))o.tell('hangPress',{q:0,team:false});
  // the belt
  const on=C.belt.lv&&me.ground&&C.belt.inn(me.x,me.z)&&me.y<C.belt.top(me.x)+.2,run=on&&C.belt.pace>.02&&!L.soles;if(run)onBelt=T;{const r=dwell('ride',run&&!go,dt),n=next('beltRide'),far=PX-PR-me.x;if(n===2?r>1&&far<9.5&&far>5.5&&Math.abs(me.z)<2:n>=0&&r>[4,11][n]&&far>10)o.tell('beltRide',{q:.8,cool:5})}
  if(dwell('against',run&&go&&me.vx<-.5&&C.belt.pace>.3,dt)>4)o.tell('beltAgainst',{q:1});
  // the press, the arm, the telephone
  const m=C.press.lv?C.press.at(me.z):null;if(dwell('cubes',m&&calm&&sees(HX,1.1,m.z,7,.9)&&m.load>0,dt)>11)o.tell('cubeWatch',{q:3,cool:260});if(dwell('arm',L.arm&&calm&&sees(BTN[0]+.7,1.5,BTN[1]+.2,3.2,.88)&&C.pitN>0,dt)>9)o.tell('armStare',{q:3});
  const ph=C.phone,pd=dist(PHONE[0],PHONE[2]);if(dwell('phone',calm&&ph.ringing<=0&&pd<2.4&&sees(...PHONE,2.6,.9),dt)>4)o.tell('phoneIdle',{q:2,cool:220});if(ph.ringing>0){call=Math.min(call,pd);if(call<2.4&&pd>6.5){call=99;o.tell('phonePass',{q:.5})}
   if(N.lead){const P=[{x:me.x,z:me.z,r:me.run},...crew().map(w=>({x:w.tx,z:w.tz,r:w.fl&1}))].map(p=>({...p,d:Math.hypot(p.x-PHONE[0],p.z-PHONE[2])}));if(P.filter(p=>p.r&&p.d<11).length>1)o.tell('phoneRace',{q:.3,team:true});if(ph.ringing<17&&P.every(p=>p.d>8))o.tell('phoneRing',{q:1,cool:200,team:true})}}else call=99;
  // the cart
  const cv=C.cart.on?v:0,ride=C.cart.riders;if(C.cart.on){cartUse=T;first('cartFirst',{q:1});if(!cart0)cart0=walked;if(!ride.length){if(walked-cart0>70&&o.tell('cartEmpty',{q:2,cool:0}))cart0=walked}else cart0=walked;if(pv>3.1&&v<.8&&go)o.tell('cartCrash',{q:.3,cool:60});if(cv>2.2&&crew().some(w=>Math.hypot(w.tx-C.cart.x+Math.sin(C.cart.yaw)*.7,w.tz-C.cart.z+Math.cos(C.cart.yaw)*.7)<.85&&w.ty<.2))o.tell('cartHit',{q:0,cool:60,team:true});if(cv>.8&&crew().some(w=>w.ty>.1&&w.ty<1.2&&C.cart.inside(w.tx,w.tz)))o.tell('cartRide',{q:.5,cool:120,team:true});
   if(ride.length>3&&Math.max(...ride.map(r=>r.y+r.b.T.s[1]/2))>2.1)o.tell('cartTower',{q:1})}else cart0=0;pv=v;
  // broom and blower
  const sw=C.broom.busy;if(!sw)mess=0;const pushN=C.pushed;if(dwell('air',sw&&!C.broom.kind&&!pushN&&go,dt)>5.5)o.tell('sweepNothing',{q:2,cool:200});if(sw&&!C.broom.kind){if(crew().some(w=>sees(w.tx,w.ty+.3,w.tz,1.9,.6)))o.tell('sweepMan',{q:.8});if(pushN>=26)o.tell('sweepHeap',{q:1})}if(sw&&C.broom.kind&&pushN>=14&&hall&&!C.belt.on(me.x+f[0]*2,me.z+f[2]*2,.6))o.tell('blowMess',{q:1});
  // the hole
  const e=d<PR+.95&&d>PR-.15&&me.y>-.05&&me.y<1&&me.pitch<-.35&&(PX-me.x)*f[0]-me.z*f[2]>0;if(dwell('edge',e&&calm&&!held.length&&C.flush.t<=0,dt)>6)o.tell('edge',{q:2,cool:24});
  const down=inPit(me.x,me.y,me.z);if(wasPit&&!down&&me.y>-.2&&C.flush.t>0&&C.flush.t<3.6&&hall===false)o.tell('escape',{q:0});wasPit=down&&C.flush.t>0;
  if(dwell('clog',C.flush.jam>0&&d<8&&!down,dt)>11)o.tell('clogStare',{q:.5});
  // the board
  if(t?.kind==='shop'&&me.x<0){H()['@board']=1;steps('browse',dwell('board',true,dt),[24,46,72,104],{q:2});const u=UP[t.i];if(dwell('shut'+t.i,u&&missing(u,L).length>0,dt)>4.5)o.tell('lockedUp',{q:2,cool:160})}else{dw.board=Math.max(0,(dw.board||0)-dt*4);for(const k in dw)if(k.startsWith('shut'))delete dw[k]}
  if(SET.vol===0)hush+=dt;else if(hush){const h=hush;hush=0;if(h>8)o.tell('muted',{q:0,cool:0,wait:6})}
  // somebody who watches instead of working
  if(C.tv?.deck.now&&dwell('tv',!go&&C.tv.sets.some(q=>q.visible&&sees(q.position.x,q.position.y,q.position.z,22,.965)),dt)>16){dw.tv=0;o.tell('tvLong',{q:3,cool:500})}
  // colleagues
  if(N.on&&N.lead){const P=[{x:me.x,y:me.y,z:me.z,a:!me.ground},...crew().map(w=>({x:w.tx,y:w.ty,z:w.tz,a:!!(w.fl&2)}))],n=P.length;if(n>1){const pits=P.filter(p=>inPit(p.x,p.y,p.z)).length;if(pits===n&&C.flush.t<=0)o.tell('allIn',{q:0,cool:30,team:true});if(P.every(p=>Math.hypot(p.x-PX,p.z)<PR+.1&&p.y<-1.2)&&C.flush.drop&&C.flush.t>0)o.tell('allGone',{q:0,cool:60,wait:5,team:true});if(dwell('leap',P.every(p=>p.a&&p.y<2&&p.y>-.2&&Math.hypot(p.x-PX,p.z)>PR),dt)>.25)o.tell('allJump',{q:.5,team:true})}
   if(n>2){const D=[];for(let i=0;i<n;i++)for(let j=0;j<i;j++)D.push(Math.hypot(P[i].x-P[j].x,P[i].z-P[j].z));if(dwell('meet',Math.max(...D)<3.8&&v<1&&crew().every(w=>Math.hypot(w.vx,w.vz)<1),dt)>14)o.tell('meeting',{q:1,cool:400,team:true});if(dwell('apart',Math.min(...D)>21,dt)>15)o.tell('apart',{q:4,team:true})}}
  if(N.on&&dwell('stare',calm&&crew().some(w=>sees(w.tx,w.ty+1.5,w.tz,3.2,.94)&&(-Math.sin(w.tyaw)*(me.x-w.tx)-Math.cos(w.tyaw)*(me.z-w.tz))/(dist(w.tx,w.tz)||1)>.92),dt)>8)o.tell('stare',{q:1,cool:300,team:true})}
 const team=()=>C.team;
 /* once a second */
 function slow(dt){const s=S(),L=s.lv,n0=o.now(),h=n0.getHours(),mi=n0.getMinutes(),st=stat('time');
  if(vol&&T-vol[1]>1.4){const v=vol[0];vol=null;if(v===10||v===0)o.tell(v?'radioLoud':'radioMute',{q:1,wait:8,cool:120,team:true})}
  let floor=0,belt=0,one=0;for(const i of C.items){if(i.counted||i.box||i.held)continue;if(i.belt){belt++;continue}const p=i.b.translation();if(C.belt.lv&&C.belt.inn(p.x,p.z,.04)&&p.y<C.belt.top(p.x)+.6)belt++;else if(p.y<1)floor++}
  if(N.lead){if(floor>380)o.tell('littered',{k:1,q:5,cool:500,team:true});if(floor>70)one=dw.mess=1;else if(!floor&&dw.mess){if(o.tell('tidy',{q:3,cool:400,team:true}))dw.mess=0}
   const B=C.belt.lv>0&&C.belt.pace>0;if(dwell('bare',B&&!belt,dt)>60)o.tell('beltEmpty',{q:5,cool:900,team:true});if(dwell('single',B&&belt===1,dt)>9)o.tell('beltOne',{q:2,team:true})}
  for(const[b,t]of mine)if(!C.boxes.has(b)||b.cont)mine.delete(b);else{const r=b.n/(b.full||1),p=b.g.position;if(t+25<T&&r>.2&&r<.8&&b!==C.heldBox&&!b.ride&&dist(p.x,p.z)>15&&!mates(99).some(w=>Math.hypot(w.tx-p.x,w.tz-p.z)<5)){mine.delete(b);o.tell('halfEmpty',{q:3,cool:400,p:.6})}}
  for(const b of C.boxes)if(b.opened&&!b.cont&&(b.own||0)===(N.on?N.id:0)&&!mine.has(b)&&dist(b.g.position.x,b.g.position.z)<4)mine.set(b,T);else if(mine.has(b)&&dist(b.g.position.x,b.g.position.z)<4)mine.set(b,T);
  if(me.ground&&me.y<.3&&me.x<-1&&placed.size>2){let k=0,q=new Set();for(let i=0;i<8;i++)for(const r of[.7,1.1,1.5]){const c=block(i*HP/2,r);if(c){k++;if(placed.has(c.nid))q.add(c);break}}if(k>=7&&q.size>2)o.tell('fort',{q:1,cool:300,team:N.on})}
  if(me.y>5&&me.ground){let top=0;for(const c of K.crates)if(c.y1>top)top=c.y1;if(me.y>top-.1)o.tell('highest',{q:1.5})}
  if(C.slide.on){let k=0;const[X,,Z]=C.slide.b;K.around(X-1.9,X+1.9,Z-1.9,Z+1.9,c=>{if(!c.cont&&placed.has(c.nid))k++});for(const b of C.boxes)if(!b.cont&&!b.sl&&!b.fix&&b!==C.heldBox&&Math.hypot(b.g.position.x-C.slide.b[0],b.g.position.z-C.slide.b[2])<1.9&&placedOrOwn(b))k++;if(k>=4)o.tell('slidePile',{q:1.5})}
  {const Q=[...C.items].filter(i=>i.t.cube&&!i.belt&&!i.counted);for(const a of Q){const p=a.b.translation();if(p.y>a.t.edge*1.2&&p.x<-.5&&Q.some(b=>{if(b===a)return false;const q=b.b.translation();return Math.hypot(p.x-q.x,p.z-q.z)<a.t.edge*.8&&q.y<p.y-.2})&&a.b.isSleeping()){o.tell('cubeStack',{q:2});break}}}
  if(C.cart.w&&!C.cart.on&&!C.cart.by&&C.cart.x<-48&&me.x>-22&&cartUse>0&&T-cartUse>150)o.tell('cartLost',{q:5});
  if(st>3600&&st<9e3&&!H()['@board'])o.tell('missing',{q:3});
  if(!N.lead)return;
  // for everybody, from the computer in charge
  const is=(g,v,n,m=1.4)=>{if(v>=n&&v<n*m)o.tell(g,{q:1,wait:30,cool:0,team:true})};is('openThousand',stat('open'),1000,1.05);is('caughtTen',stat('caught'),10);is('flush10',stat('flushes'),10);{const n=stat('burst'),i=[500,150,40,10].findIndex(k=>n>=k&&n<k*1.3);if(i>=0)o.tell('burstTally',{i:3-i,q:1,wait:20,cool:0,team:true})}is('flush100',stat('flushes'),100,1.1);is('callsTen',stat('calls'),10);
  {const k=Math.floor(st/3600);if(k>0&&k<6&&st%3600<240)o.tell('hours',{i:k-1,q:2,cool:0,team:true})}
  if(dayT>0&&(dayT-=dt)<=0)day(h,mi,n0);if(mi<20&&h===0)o.tell('midnight',{q:3,day:true});if(h===3)o.tell('late3',{q:4,day:true});if(h===12&&mi<15)o.tell('lunch',{q:4,day:true});
  if(!N.on&&stat('time')>70&&stat('time')<2e4&&T>50)o.tell('alone',{q:5,cool:4800});
  // money that nobody spends
  if(T%10<dt){const open=UP.filter(u=>cost(u)!=null&&!missing(u,L).length).map(cost);if(open.length&&s.cash>200&&s.cash>Math.min(...open)*5&&T-(buys.at(-1)??0)>420)o.tell('rich',{q:4,cool:1500,team:true})}
  // the end
  const c=s.count;if(c>0.9*QUOTA){let k=0;for(const x of K.crates)if(!x.opened)k++;for(const b of C.boxes)if(!b.opened&&!b.empty&&!b.todo)k++;if(k>0&&k<=12)o.tell('lastCrates',{q:2,team:true});if(!k){o.tell('lastCrate',{q:1,team:true});
    if(c<QUOTA){if(c+C.pitU>=QUOTA)o.tell('lastFlush',{k:2,cool:0,team:true});else if(QUOTA-c-C.pitU<400)steps('hunt',dwell('hunt',true,dt),[50,130,220],{q:3,cool:60,team:true})}}if(k<60)o.tell('echo',{q:5,cool:420,team:true})}
  // who works, and how much
  if((minute-=dt)<=0){minute=60;const g=count0==null?0:c-count0;count0=c;const a=rates.reduce((x,y)=>x+y,0)/(rates.length||1);if(rates.length>=8&&g>250&&g>a*2.6)o.tell('teamHigh',{q:1,cool:2400,wait:20,team:true});rates.push(g);if(rates.length>10)rates.shift();
   if(C.coop.crew.size){const ids=[N.id,...C.coop.crew.keys()],W=ids.map(i=>work.get(i)||(work.set(i,{u:0,t:T}),work.get(i))),sum=W.reduce((x,w)=>x+w.u,0);if(sum>400){const b=Math.max(...W.map(w=>w.u));if(b>sum*.62)o.tell('bestWorker',{q:4,cool:1800,p:.5,team:true});const z=W.filter(w=>T-w.t>600).length;if(z===1)o.tell('lazyWorker',{q:4,cool:1500,team:true})}}}
  if(N.on&&C.coop.crew.size&&quiet()>130&&T>300)o.tell('silentTeam',{k:0,q:130,team:true})}
 const placedOrOwn=b=>placed.has(b.nid)||b.own;
 /** a word about the day or the hour, once a day, some time after the shift has begun */
 function day(h,mi,d){const M=d.getMonth()+1,D=d.getDate(),w=d.getDay(),L=[];if(M===12&&D>=24&&D<=26)L.push('christmas');if(M===1&&D===1)L.push('newYear');if(M===4&&D===1)L.push('april1');if(M===10&&D===31)L.push('halloween');if(w===5&&D===13)L.push('friday13');if(h>=5&&h<9)L.push('morning');if(h>=18&&h<22)L.push('evening');if(w===1)L.push('monday');if(w===5&&D!==13)L.push('friday');if(w===0||w===6)L.push('weekend');
  const g=L.find(g=>Date.now()-(H()['@'+g]||0)>72e6);if(!g)return;if(!o.tell(g,{q:3,day:true,cool:0,team:true}))dayT=15;else if(L.length>1)dayT=rnd(900,1500)}
 return o}
