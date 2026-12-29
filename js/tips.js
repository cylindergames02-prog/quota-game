/* What the office has to say over the telephone. It only calls when the players are stuck or keep doing something badly, and it calls once about each thing.
   No tasks, no reward: whoever answers hears the advice and has to pass it on. The words are in js/lines.js: tip... is kind, rage... is not. In short
   they stand on the screen (memo). */
import {LINES,line} from './lines.js';
import {G,val,fmt,usd,QUOTA,UP,cost,missing} from './core.js';
import {N} from './net.js';
import * as K from './stock.js';import {waiting} from './awards.js';
import {PHONE} from './world.js';
/** what a player may do wrong; every machine reports it to the host */
const KINDS=new Set(['locked','covered','heavy','gate','few','early','breath','stare']);
/** what helps most, if there is money for it */
const BEST=['tool','carry','depth','hands','cart','strength','legs','belt','press'];
const st=k=>G.S.stat[k]||0,lv=k=>G.S.lv[k]||0,open=()=>UP.filter(u=>cost(u)!=null&&!missing(u,G.S.lv).length),can=()=>open().filter(u=>cost(u)<=G.S.cash);
const where=(x,z)=>(x>-20?'near the gate':x>-45?'half way down the hall':'at the far end')+(z>7?', on the left':z<-7?', on the right':', in the middle');
export function makeTips(C){
 const me=C.me,seen=new Map(),held={},pos=new Map();let T=0,acc=0,side=0,wasSpent=false,stare=0,floor=0,find=null,onBelt=0,lastDown=0,lastBuy=0,lastCart=0,lastCrane=0,lastCube=0,was={};
 const often=(k,n,s)=>{for(const[q,L]of seen)if(q.startsWith(k+' ')&&L.filter(t=>T-t<s).length>=n)return true;return false},clear=k=>{for(const q of[...seen.keys()])if(q.startsWith(k+' '))seen.delete(q)},crew=()=>C.coop.crew,done=()=>G.S.tips??={};
 const lazy=()=>{if(!crew().size)return null;const L=[...pos].filter(([id])=>id===N.id||crew().has(id)),z=L.filter(([,p])=>T-p[2]>180);return z.length&&z.length<L.length?z[0][0]:null};
 /** the last pieces: where most of what is left lies */
 const rest=()=>{const L=[...K.crates].filter(c=>!c.opened).map(c=>[c.x,c.z,'crate']);for(const b of C.boxes)if(!(b.cont&&b.opened&&!b.todo?.length)&&(b.cont||b.n>0)&&!b.auto){const p=b.g.position;L.push([p.x,p.z,b.cont?'container':'crate'])}for(const i of C.items)if(!i.counted&&!i.box&&!i.belt){const p=i.b.translation();if(p.x<9)L.push([p.x,p.z,'loose'])}
  if(!L.length)return'Look in the baskets and in the sluice';const big=L.filter(l=>l[2]!=='loose'),Q=big.length?big:L,n={};for(const[x,z]of Q){const w=x>0?'behind the gate, by the sluice':where(x,z);n[w]=(n[w]||0)+1}const[w,k]=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];return`${k} ${big.length?k>1?'crates':'crate':k>1?'loose pieces':'loose piece'} ${w}`};
 /* in this order: is: does it apply? hold: for how many seconds without a break; again: after so many seconds it may come once more; memo: the advice in plain words */
 /* rage: true: always angry; mad: kind the first time, angry when it goes on */
 const L=[
  {k:'Stare',is:()=>often('stare',1,30),clear:'stare',again:600,max:3,rage:true,memo:()=>'Go back to work'},
  {k:'Clog',is:()=>C.flush.jam>0,hold:35,again:900,memo:()=>'Jump into the sluice to set it free'},
  {k:'Start',is:()=>!st('open')&&!G.S.count&&st('time')>120,hold:0,memo:()=>'Look at a small crate and press E'},
  {k:'Carry',is:()=>st('open')>0&&!G.S.count&&!C.pitU,hold:120,memo:()=>'Take junk with E, carry it through the gate, throw it into the hole'},
  {k:'Button',is:()=>C.pitU>0&&C.flush.t<=0&&C.flush.jam<=0&&(G.S.count+C.pitU>=QUOTA||!lv('arm')&&(!G.S.count||C.pitN>=val('depth')*.9)),hold:90,again:900,mad:true,memo:()=>'Press the red button next to the sluice'},
  {k:'Gate',is:()=>often('gate',3,150),clear:'gate',again:300,mad:true,memo:()=>'Only junk goes through the gate: empty the crate in the hall'},
  {k:'Covered',is:()=>often('covered',4,180),clear:'covered',again:300,mad:true,memo:()=>'Take the crates on top away first'},
  {k:'Crowbar',is:()=>often('locked',4,180),clear:'locked',again:300,mad:true,memo:()=>'Buy BIGGER CROWBAR at the board for the big crates'},
  {k:'Heavy',is:()=>often('heavy',4,180),clear:'heavy',again:300,mad:true,memo:()=>'Buy STRONGER BACK, or open the crate where it stands'},
  {k:'Basket',is:()=>often('few',4,420),clear:'few',again:420,mad:true,memo:()=>`Fill the basket before you walk: ${val('carry')} pieces fit in`},
  {k:'Fill',is:()=>often('early',5,420)&&!lv('arm'),clear:'early',again:420,mad:true,memo:()=>`Let ${fmt(val('depth'))} pieces fall in before you press the button: there is an achievement for full ones`},
  {k:'Board',is:()=>!UP.some(u=>lv(u.key))&&can().length>0,hold:75,memo:()=>`You can afford ${best()} at the board`},
  {k:'Buy',is:()=>{const c=open().map(cost);return c.length>0&&G.S.cash>=Math.min(...c)*1.5&&T-lastBuy>300},hold:30,again:1800,memo:()=>`You can afford ${best()} at the board`},
  {k:'Claim',is:()=>waiting()>0&&waiting()>=Math.max(30,G.S.cash*.25),hold:240,again:1500,memo:()=>`${usd(waiting())} to collect at the achievements, in the sluice room`},
  {k:'Floor',is:()=>floor>350,hold:45,again:1500,mad:true,memo:()=>'Take the broom with Q and sweep the junk through the gate'},
  {k:'Breath',is:()=>often('breath',5,240),clear:'breath',again:420,mad:true,memo:()=>'Let go of Shift before the bar is empty'},
  {k:'Idle',is:()=>lazy()!=null,hold:0,again:1200,rage:true,memo:()=>{const id=lazy();return id==null?'Somebody stood still for minutes':`${id===N.id&&!N.names.get(id)?'The host':N.names.get(id)} has not moved for minutes`}},
  {k:'Find',is:()=>!!find,hold:100,again:2400,memo:()=>find?`${find[0]}, ${find[1]>0?'by the sluice':where(find[1],find[2])}`:'Special finds pay far more'},
  {k:'Last',is:()=>G.S.count>QUOTA*.9&&QUOTA-G.S.count-C.pitU>0&&QUOTA-G.S.count-C.pitU<3000&&T-lastDown>50,hold:0,again:300,max:9,memo:rest},
  {k:'Stuck',is:()=>T-lastDown>300&&!C.pitU,hold:0,again:900,mad:true,memo:()=>'Open crates, fill the basket, throw it in, press the button'},
  {k:'Cart',is:()=>lv('cart')?T-lastCart>900:G.S.count>3000&&can().some(u=>u.key==='cart'),hold:60,memo:()=>lv('cart')?'Push the crate cart with E':'Buy CRATE CART at the board'},
  {k:'Belt',is:()=>C.belt.lv>0&&C.belt.pace>0&&!onBelt,hold:300,memo:()=>'Throw junk onto the belt in the middle aisle'},
  {k:'Cube',is:()=>C.press.lv>0&&T-lastCube>420,hold:0,memo:()=>'Throw junk into the press at the far end of the hall'},
  {k:'Pour',is:()=>st('open')>=40&&!st('pour'),hold:20,memo:()=>'Lift an open crate with F and hold the left button to tip it out'},
  {k:'Catch',is:()=>crew().size>0&&!st('caught')&&st('time')>1500,hold:60,memo:()=>'Hold F with empty hands to catch a crate that somebody throws'},
  {k:'Boost',is:()=>crew().size>0&&!st('boost')&&st('time')>2400,hold:60,memo:()=>'Hold H on top of a pile to pull a colleague up'},
  {k:'Slide',is:()=>!st('slid')&&st('time')>2700&&K.crates.size>800,hold:60,memo:()=>'Press R on top of a pile to put up a slide'},
  {k:'Crane',is:()=>C.press.lv>0&&lv('crane')>0&&T-lastCrane>900,hold:0,memo:()=>'Press X to drive a crane yourself'},
  {k:'Hook',is:()=>lv('hook')>0&&!st('hook'),hold:480,memo:()=>'Look up at the crate on top of a pile and pull it down with the hook'},
  {k:'Any',is:()=>st('time')-(done()['@']??0)>1500,hold:0,again:1500,max:4,memo:()=>''}];
 /** the upgrade that helps most, of those there is money for */
 const best=()=>{const c=can();return(BEST.map(k=>c.find(u=>u.key===k)).find(Boolean)||c[0]||{name:'something'}).name};
 const count=()=>{floor=onBelt=0;let f=null;for(const i of C.items){if(i.counted||i.box||i.held)continue;const p=i.b.translation();if(i.belt||C.belt.lv&&C.belt.inn(p.x,p.z,.04)&&p.y<C.belt.top(p.x)+.6){onBelt++;continue}if(p.y<1.2&&p.y>-.2){floor++;if(i.t.relic&&!f)f=[i.t.name,p.x,p.z]}}find=f};
 const o={L,held,late:s=>{T+=s},
  /** somebody does something that will not work: everybody's own machine notices, the host remembers */
  did(k,id=N.id){if(!KINDS.has(k))return;if(!N.lead){if(id===N.id)N.tell(N.host,'td',k);return}const q=k+' '+(k==='early'?0:id),l=seen.get(q)||[];l.push(T);if(l.length>12)l.shift();seen.set(q,l);if(k==='stare'){held.Stare=1;if(o.due()==='Stare')C.phone.hurry()}},
  step(dt){if(me.spent&&!wasSpent)o.did('breath');wasSpent=me.spent;const s=me.x>.5?1:me.x<-.5?-1:side;if(s!==side){if(s>0&&side<0&&C.held.length&&val('carry')>=12&&C.held.length<=val('carry')*.25)o.did('few');side=s}
   // somebody stares at the silent telephone
   const x=PHONE[0]-me.x,y=PHONE[1]-me.y-me.eye,z=PHONE[2]-me.z,l=Math.hypot(x,y,z),c=Math.cos(me.pitch);if(l<2.8&&C.phone.ringing<=0&&Math.hypot(me.vx,me.vz)<.4&&(-Math.sin(me.yaw)*c*x+Math.sin(me.pitch)*y-Math.cos(me.yaw)*c*z)/l>.9){if((stare+=dt)>13){stare=-40;o.did('stare')}}else if(stare>0)stare=0;else stare=Math.min(0,stare+dt);
   if(!N.lead)return;T+=dt;if((acc+=dt)<1)return;const d=acc;acc=0;count();const S=G.S,lvs=UP.reduce((n,u)=>n+S.lv[u.key],0),load=C.press.lv?st('cubes')*1e4+C.press.load:0;
   if(S.count!==was.count)lastDown=T;if(lvs!==was.lvs)lastBuy=T;if(load!==was.load)lastCube=T;was={count:S.count,lvs,load};if(!lv('cart')||C.cart.on||C.cart.by)lastCart=T;if(!lv('crane')||C.press.cranes.some(c=>c.by))lastCrane=T;
   for(const[id,x,z]of[[N.id,me.x+(C.remote?T:0),me.z],...[...crew().values()].map(w=>[w.id,w.tx,w.tz])]){const p=pos.get(id);if(!p||Math.hypot(p[0]-x,p[1]-z)>.4)pos.set(id,[x,z,T])}
   for(const t of L)held[t.k]=t.is()?(held[t.k]??0)+d:0},
  /** what is worth a call now, or null */
  due(){const t=st('time'),D=done();for(const x of L){if(!held[x.k]||held[x.k]<=(x.hold||0))continue;const[n,miss,at]=D[x.k]||[0,0,0];if(n>=(x.max||(x.again?3:1))||n&&t-at<(x.again||0)||miss>=3||miss&&!n&&t-at<300)continue;return x.k}return null},
  /** the call is over: answered, or not */
  over(k,ok){const D=done(),e=D[k]||=[0,0,0];e[ok?0:1]++;e[2]=D['@']=Math.round(st('time'));const x=L.find(x=>x.k===k);if(x?.clear)clear(x.clear);if(ok)held[k]=0},
  /** which of its lines, and the short version */
  words(k){const x=L.find(x=>x.k===k),g=(x.rage||x.mad&&(done()[k]?.[0]||0)>1?'rage':'tip')+k;return[g,Math.max(0,LINES[g].indexOf(line(g))),x.memo()]},
  has:g=>typeof g==='string'&&/^(tip|rage)[A-Z]/.test(g)&&Object.hasOwn(LINES,g),
  begin(){seen.clear();pos.clear();was={};T=lastDown=lastBuy=lastCart=lastCrane=lastCube=0;for(const k in held)held[k]=0}};
 return o}
