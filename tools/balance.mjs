// Plays the whole quota on paper and says how long it takes: node tools/balance.mjs
// A worker who goes back and forth at a steady pace and always buys what pays for itself soonest. eff: how much of the time is really spent working
// (the robot players of tests/shift.mjs and crew.mjs came nowhere near .7, so .55 alone and .5 in a pair).
// Everything is counted once, so the million has to be carried, pressed and let down for real; nothing new is delivered.
import {goal} from '../js/lot.js';
import {UP,TEAM,wageOf,price,missing,node,throat as kinds,CUBE} from '../js/tree.js';import {GOALS,FARM} from '../js/goals.js';
const KG=[19,85,640,2900],UNITS=[43,146,576,2197],KIND=[1388,1400,658,127];
export function sim({n=1,eff=.55,full=.6,find=.012,until=4e4}={}){
 const lv=Object.fromEntries(UP.map(u=>[u.key,0])),at=(L,k)=>node(k).v[L[k]];let t=0,cash=0,count=0,last=0;const miles={},gaps=[],log=[],from={hand:0,throat:0,crane:0,hose:0};
 /** items a second: by hand over the rim or the belt, whole crates into the press, and what the crane fetches */
 const v2=l=>l||0,clamp1=x=>Math.max(.45,Math.min(.92,x));let took=0;const flow=L=>{const v=k=>at(L,k),carry=v('carry'),hands=v('hands'),cart=L.cart>0,shoe=v('shoes')/100,items=[1,1.7,2,2.1,2.4][L.tool];
  const per=[43,61,80,170,250][L.tool],open=[2.6,3,3.6,5,8][L.tool]*(1-.05*L.hook); // pieces in a crate, seconds to get at them
  const far=(13-(cart?(2.9+.25*L.cart)*(1+(v('wheels')/100-1)*.4):0)-(L.tool>3?1:0))+Math.min(14,count/90000*9); // the nearest crates are used up first
  const run=Math.min(.88,v('legs')/12*(1+.12*(v('wind')/100-1))),speed=(4.4+2.9*run)*shoe,walk=2*far/speed+1.2-.05-.35*(v('reach')/100-1);
  const work=w=>carry/(w+carry/(hands*.8*Math.min(v('grip'),1+v('grip')*.7))+/* tipping the basket over (js/game.js, pour) */.62+carry*Math.min(.042,Math.max(.0167,.17/hands))*1.15+.5+open*carry/per*(cart?1.12:1))*eff*(1+.015*L.broom+.02*L.sweep+.03*L.blower);
  // the belt: only a few steps to the middle aisle, but its trough takes no more than about 40 loose pieces on a metre
  let r=n*work(walk);if(L.belt){const b=n*work(2*4.5/speed+.8),q=v('belt')/100*40;r=Math.max(r,Math.min(b,q)+Math.max(0,1-q/b)*r)}
  const pit=v('depth'),cyc=400/v('flush')/100*100/100+1.6+(n>1||L.arm?0:1.5),lets=(room,u)=>1/((cyc+(L.arm?v('arm'):4))/(pit/room*u));  // how fast the sluice lets things through
  // the cleaning robots: what is poured out on the floor they carry to the belt, about two pieces a second each (measured, tests/robot.mjs), and only the driving to the belt costs time
  if(L.robot&&L.belt)r+=(1+L.robots)*v('robot')/(v('robot')/2.1+10)/items;
  let hand=r*items;hand=1/(1/hand+1/(lets(1,items)*(n>1?2.2:1.25)));
  if(!L.press)return{hand,throat:0,crane:0,hose:0,all:hand};
  const size=v('press'),[edge,room]=CUBE[L.press],mach=1+Math.min(v2(L.presses),L.sides),line=Math.min(mach*size/v('pace'),v('belt')/100/(edge+.12)*size,lets(room,size));
  // whole crates: the best kind the throat takes and the back can lift (two can carry a heavier one)
  let throat=0;for(let k=0;k<kinds(L);k++)if(v('strength')*(n>1?1.6:1)>=KG[k]){const d=4+Math.min(16,count/60000*3),T=2*d/(speed*.8)+2.2+k*.6-.15*L.hook;throat=Math.max(throat,n*eff*UNITS[k]/T*(k&&n>1&&v('strength')<KG[k]?.6:1))}
  // the cranes: two for every press, always the biggest kind first that the throat takes; the containers are left to the people (measured with the real ones, tests/press.mjs)
  // one of them has the cart: the fork lifts whole piles and tips them in
  if(L.fork){const d=5+Math.min(16,count/60000*3),load=clamp1(1-v('fork')*[0,19,60,220,300][kinds(L)]/(v('strength')*14)),sp=(4.4+2.9*run)*shoe*Math.min(1.15,load*v('wheels')/100);throat=throat*(n-1)/n+eff*v('fork')*[0,43,87,179,230][kinds(L)]/(2*d/sp+3.6)}
  const d=11+Math.min(48,count/1e6*50),V=v('motor'),many=[1,1.8,2.5,3.1][L.claw],pool=[[372e3,1700],[260e3,620],[228e3,146*many],[61e3,43*many]].slice(4-kinds(L));let gone=took,U=0;for(const[u,p]of pool){if(gone<u){U=p;break}gone-=u}const slow=Math.sqrt(4/V),crane=v('crane')*U/(3.6*Math.min(1,slow)+1.4*slow+1.2+2*d/V),
  // the suction hoses: one or two people at the containers, as long as there is something in them (measured: about 7 600 pieces in each of the ten)
   two=Math.min(n,2)/n,suck=L.hose&&from.hose<72e3?Math.min(n,2)*eff*.7*v('hose'):0,hose=suck>throat*two?suck:0;if(hose)throat*=1-two;const sum=throat+crane+hose,k=sum?Math.min(1,line/sum):0;
  // whoever feeds the press does not carry junk by hand; everybody does what brings in more
  const best=(throat+hose)*k>hand;return{hand:best?0:hand,hose:best?hose*k:0,throat:best?throat*k:0,crane:best?crane*k:Math.min(crane,line),all:0}};
 const rate=L=>{const f=flow(L);return f.hand+f.throat+f.crane+f.hose};
 const pay=L=>{const v=k=>at(L,k);return rate(L)*(wageOf(L.wage,n)+find*(.4+.6*v('luck')/100))};
 /** what has been done by now, roughly: how far everybody is with each goal. Not everybody bothers with everything */
 const done=()=>{const h=from.hand,o=h/60,k=Math.max(0,kinds(lv)-1),m=t/60,F=183*goal(count*at(lv,'luck')/100);return{first:count,hundred:count,thousand:count,tenk:count,hundredk:count,million:count,find1:F,find10:F,find50:F,find100:F,legend:F*.1,sunk:F*.1,open25:o,open250:o,colossal:lv.tool>2?(m-60)/9:0,container:lv.tool>3?(m-110)/8:0,
  pour:lv.strength>1?o*.12:0,sweep:m*.06,flushed:m/25,full:Math.min(m*.5,count/at(lv,'depth')),run:m*.09,long:m*.2,jobs:m/15,plumber:m/30,cart:lv.cart,press:from.throat/UNITS[Math.min(1,k)],maxed:UP.filter(u=>lv[u.key]===u.v.length-1).length,props:m/20}};
 const got={},curve=[],claims=[];let earned=0;const claim=()=>{const D=done();for(const k in D){const[,,G,P]=GOALS[k];got[k]??=0;while(got[k]<G.length&&D[k]>=G[got[k]]){cash+=P[got[k]];claims.push([t,k,got[k]+1,P[got[k]],P[got[k]]/pay(lv)/60]);earned+=P[got[k]++]}}};
 while(count<1e6&&t<until){const f=flow(lv),r=f.hand+f.throat+f.crane+f.hose,m=pay(lv);cash+=m;count+=r;for(const k in from)from[k]+=f[k];took=from.crane;t++;if(t%60===0){claim();curve.push([t,count,m])}for(const k of[100,1e3,1e4,1e5,5e5])if(count>=k&&!miles[k])miles[k]=t;
  for(;;){let best=null;for(const u of UP){if(u.fun)continue;/* nobody needs them */const c=price(u,lv,n);if(c==null||missing(u,lv).length)continue;const L={...lv,[u.key]:lv[u.key]+1};let g=pay(L)-m;
    if(L[u.key]<=3)g=Math.max(g,m*.03);                                                            // people like to try things, and they open the way to others
    if(UP.some(o=>!lv[o.key]&&o.req.some(([k,q])=>k===u.key&&lv[k]+u.own<q)))g=Math.max(g,m*.05);
    if(['press','pace','feed','crane','belt','presses','motor','claw','sides','fork','hose','robot'].includes(u.key))g=Math.max(g,m*.15);                       // the machines are what everybody is saving for
    if(g<=0)continue;const p=c/g+Math.max(0,c-cash)/m;if(!best||p<best.p)best={u,c,p}}
   // whoever saves up for something big takes a small thing on the way, if it hardly delays it
   if(best&&cash<best.c){let sm=null;for(const u of UP){if(u.fun)continue;const c=price(u,lv,n);if(c!=null&&c<=cash&&c<best.c*.12&&!missing(u,lv).length&&(!sm||c<sm.c))sm={u,c}}if(sm)best=sm}
   if(!best||cash<best.c)break;cash-=best.c;lv[best.u.key]++;gaps.push([t-last,t,best.u.key]);last=t;log.push([t,best.u.key,lv[best.u.key]])}}
 gaps.push([t-last,t,'the end']);return{t,cash,count,from,earned,got,curve,claims,miles,gaps,log,lv,rate:rate(lv),max:UP.reduce((s,u)=>s+u.v.length-1,0)}}
/** is there a way round the work? What an achievement pays for a minute to somebody who does nothing else, against what honest work brings when it first can be done */
export function farm(G0=GOALS){const c=sim({n:1,eff:.55}).curve,pace=n=>{const i=Math.max(0,c.findIndex(q=>q[1]>=n)),a=c[Math.max(0,i-1)];return a[2]*60};
 return Object.entries(FARM).map(([k,[s,need]])=>{const[,,G,P]=G0[k],work=pace(need);let got=0,pay=0,step=0;G.forEach((g,i)=>{got+=P[i];const v=got/Math.max(1,g*s/60);if(v>pay){pay=v;step=g}});return{k,step,pay,work,share:pay/work,total:got}}).sort((a,b)=>b.share-a.share)}
if(process.argv[1]?.endsWith('balance.mjs')&&process.argv[2]==='farm')for(const f of farm())console.log(`${f.k.padEnd(10)} up to ${String(f.step).padStart(4)}: $${f.pay.toFixed(0).padStart(5)} a minute, work brings $${f.work.toFixed(0).padStart(5)} (${Math.round(f.share*100)}%), all steps $${f.total}`);
// node tools/balance.mjs worth: when each step is reached, and how many minutes of work its money is by then
else if(process.argv[1]?.endsWith('balance.mjs')&&process.argv[2]==='worth')for(const[t,k,n,p,w]of sim({n:+process.argv[3]||1,eff:.55}).claims)console.log(`${String(Math.round(t/60)).padStart(4)} min  ${(k+' '+n).padEnd(12)} $${String(p).padStart(6)}  ${w.toFixed(2)} min of work`);
else if(process.argv[1]?.endsWith('balance.mjs')){const m=s=>(s/60).toFixed(0);
 for(const[name,n,eff]of[['alone',1,.55],['alone, slow',1,.42],['alone, fast',1,.75],['two',2,.5],['three',3,.45],['four',4,.42],['five',5,.38]]){const r=sim({n,eff}),g=[...r.gaps].sort((a,b)=>b[0]-a[0]),per=[];for(let q=0;q<r.t;q+=600)per.push(r.log.filter(l=>l[0]>=q&&l[0]<q+600).length);
  console.log(`${name}: ${m(r.t)} min, ${r.log.length} of ${r.max} bought, every 10 min ${per.join(' ')}\n   longest waits (min) ${g.slice(0,4).map(x=>`${(x[0]/60).toFixed(1)} before ${m(x[1])} ${x[2]}`).join(', ')}; by hand ${Math.round(r.from.hand)}, crates into the press ${Math.round(r.from.throat)}, crane ${Math.round(r.from.crane)}, hose ${Math.round(r.from.hose)}; for achievements $${Math.round(r.earned)}, left over $${Math.round(r.cash)}; reached ${Object.entries(r.miles).map(([k,t])=>k+' at '+m(t)).join(', ')}`);
  if(process.argv[2]===name)console.log(r.log.map(l=>`${m(l[0])}:${l[1]}${l[2]}`).join(' '),JSON.stringify(r.lv))}}
