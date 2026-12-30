/* The upgrades: what they do, what they cost, and what has to come before what. Only data, so that tools/balance.mjs can play with it too.
   up(key, name, what the number means, the number at every level, first price, each step costs so many times more, {
     at:  [column, row] on the board,
     req: [[key, level]] all of these have to be reached first; the board draws a line from each (none when marked 'far'),
     own: the first level is there from the start (else it starts with nothing),
     pct, usd: how the number is written, fun: nobody needs it to reach the quota (tools/balance.mjs leaves it out) })
   Every piece of junk brings the same, one dollar at first; only a better wage raises that, half a dollar at a time up to five (the owner's numbers).
   The rest comes from special finds and from what is achieved (js/goals.js) */
/** how dear everything is: raises all prices, the high ones more. This sets how long the whole game takes (tools/balance.mjs) */
export const DEAR=[.4,1.04];
/** no single step costs more than this (the owner's wish, 2026-12-30). So that the game does not get shorter for it, what lies in the middle costs MID times as much and runs up to it gently */
export const TOP=130000,MID=1.7;
const round2=p=>{const k=10**Math.max(0,Math.floor(Math.log10(p))-1);return Math.round(p/k)*k},
steps=(n,first,grow)=>{const L=Array.from({length:n-1},(_,i)=>{const p=DEAR[0]*(first*grow**i)**DEAR[1],x=p*MID**Math.max(0,Math.min(1,Math.log(p/1000)/Math.log(6)));return Math.min(TOP,round2(x/Math.hypot(1,x/TOP/1.015)))});for(let i=L.length-2;i>=0;i--)if(L[i]>=L[i+1])L[i]=L[i+1]-5000;return L};
const up=(key,name,unit,v,first,grow,o)=>({key,name,unit,v,cost:steps(v.length,first,grow),req:[],own:1,...o});
export const UP=[
 up('wage','BETTER WAGE','dollars for every piece that goes down',[1,1.5,2,2.5,3,3.5,4,4.5,5],80,4.2,{at:[0,0],usd:1}),
 up('carry','BIGGER BASKET','pieces fit in the basket',[18,24,30,36,45,54,66,78,93,108,126,150],25,2.79,{at:[0,2]}),
 up('hands','FASTER HANDS','pieces a second',[4,5,6,7,8,10,12,14,17,20],20,2.99,{at:[0,1]}),
 up('depth','DEEPER SLUICE','pieces fit in the sluice',[60,83,113,150,195,248,308,375,450,540,630,720],30,2.0,{at:[0,7]}),
 up('tool','BIGGER CROWBAR','it can open',['SMALL','CRATES','HEAVY','COLOSSAL','CONTAINERS'],60,6.50,{at:[0,4]}),
 up('strength','STRONGER BACK','kg you can lift',[20,30,45,65,90,130,190,280,420,650],30,2.99,{at:[1,2],req:[['carry',2]]}),
 up('legs','BETTER LUNGS','seconds of running',[4,5,6,7,8,10,12,14,17,20],25,2.73,{at:[0,3]}),
 up('cart','CRATE CART','small crates fit on it',[0,4,8,12,18,24,30],800,4.42,{at:[2,2],req:[['strength',3],['legs',2]],own:0}),
 up('broom','BETTER BROOM','cm wide',[45,60,75,90,110,135,165,200],35,3.12,{at:[0,5]}),
 // for the ears and the eyes of everybody (js/music.js, js/tv.js): they bring nothing, and nothing else depends on them
 up('radio','RADIO','music at work',['SILENCE','SMALL RADIO','SOUND SYSTEM'],1100,13,{at:[1,0],req:[['wage',2]],own:0,fun:1}),
 up('computer','COMPUTER','songs and films to choose',['NO IDEA','DESK AND CHAIR'],1350,1,{at:[2,0],req:[['radio',1]],own:0,fun:1}),
 up('screens','SCREENS','screens in the hall',[0,1,3,5],1650,4.6,{at:[3,0],req:[['computer',1]],own:0,fun:1}),
 // only for the eyes: it counts nothing twice, and nothing else depends on it
 up('show','CREATIVE COUNTING','how the numbers are shown',['PLAIN','POP UP','ADD UP','ROLL','PER MINUTE','TIME LEFT'],60,3.2,{at:[0,6]}),
 // one press of the button takes this many: what lies next to the first piece comes along
 up('grip','BIG ARMFUL','pieces at one grab',[1,2,4,8,16,32],90,4.6,{at:[1,6],req:[['hands',3,'far'],['carry',2,'far']]}),
 up('wheels','GREASED WHEELS','cart speed',[100,115,130,150,175],2400,3.64,{at:[3,2],req:[['cart',1]],pct:1}),
 up('shoes','SAFETY SHOES','walking speed',[100,108,116,125,135,146,158,172],300,3.77,{at:[1,3],req:[['legs',3]],pct:1}),
 up('sweep','QUICK SWEEPING','sweeping speed',[100,125,150,180,215],500,3.38,{at:[1,5],req:[['broom',3]],pct:1}),
 up('reach','LONG ARMS','reach',[100,118,136,155,175],900,3.60,{at:[1,1],req:[['hands',4]],pct:1}),
 up('wind','SECOND WIND','faster to get your breath back',[100,130,165,210,260],450,3.40,{at:[2,3],req:[['shoes',2]],pct:1}),
 up('luck','LUCKY LABELS','special finds in the crates',[100,125,155,190,230],3200,3.90,{at:[1,4],req:[['tool',2]],pct:1}),
 up('flush','FASTER PLUMBING','sluice speed',[100,115,130,145,160],1600,3.60,{at:[1,7],req:[['depth',3]],pct:1}),
 up('belt','CONVEYOR BELT','cm a second, all the way to the sluice',[0,16,23,35,52,75,107,150],6000,2.0,{at:[0,8],req:[['depth',9]],own:0}),
 up('wide','WIDER BELT','cm wide',[94,115,140,170],65000,2.6,{at:[1,8],req:[['belt',2]]}),
 up('sides','SIDE BELTS','belts in the side aisles',['NONE','ONE','BOTH'],130000,2.4,{at:[2,8],req:[['wide',2]],own:0}),
 up('arm','AUTOMATIC SUPERVISOR','seconds until it presses the red button',[0,12,6,3,1],60000,2.5,{at:[2,7],req:[['flush',3]],own:0}),
 up('soles','NON-SLIP SOLES','the belt no longer takes you along',['NO','YES'],15000,1,{at:[3,3],req:[['shoes',3,'far'],['belt',1,'far']],own:0}),
 up('blower','LEAF BLOWER','metres of wind',[0,3,3.8,4.7,5.7,7],2500,3.2,{at:[2,5],req:[['sweep',2]],own:0}),
 // the way to a million: at the far end everything is pressed into cubes, first one press, then one at every belt
 up('press','JUNK PRESS','items in one cube',[0,50,100,200,400,800,1500],7000,2.5,{at:[3,4],req:[['belt',1,'far']],own:0}),
 up('feed','WIDER THROAT','the press eats, wood and all',['SMALL CRATES','CRATES','HEAVY CRATES','COLOSSAL'],9000,2.8,{at:[3,5],req:[['press',1]]}),
 up('pace','FASTER PRESS','seconds for one cube',[3,2.4,1.9,1.5,1.2,1],16000,2.4,{at:[3,7],req:[['press',2,'far']]}),
 // only when it cannot get any faster (the owner's wish)
 up('twin','TWO AT ONCE','cubes with one stroke',[1,2],620000,1,{at:[3,8],req:[['pace',6]]}),
 up('presses','SIDE PRESSES','more presses, at the side belts',['NONE','ONE','BOTH'],90000,2.2,{at:[3,6],req:[['feed',2],['sides',2,'far']],own:0}),
 // for people: whole piles at once on the cart, and the colossal ones
 // the containers stay the work of people, only with better tools (js/hose.js)
 up('hose','SUCTION HOSE','pieces a second, out of a container',[0,40,80,150,300],0,1,{cost:[38000,62000,90000,125000],at:[2,6],req:[['tool',5,'far'],['press',1,'far']],own:0}),
 // for what lies about on the floor. It means well (js/robot.js)
 up('robot','CLEANING ROBOT','pieces fit in its tank',[0,60,150,300],0,1,{cost:[24000,52000,88000],at:[0,10],req:[['belt',2,'far'],['broom',4,'far']],own:0}),
 up('robots','A SECOND ROBOT','so that it is not alone',['ONE','TWO'],0,1,{cost:[95000],at:[1,10],req:[['robot',2]]}),
 up('fork','LOADING FORK','crates of a pile the cart lifts at once',[0,2,3,4,6,8],11000,2.5,{at:[0,9],req:[['cart',3,'far'],['feed',2,'far']],own:0}),
 // the cranes cope with the crates, also the colossal ones, two for every press; the containers are left to the people (the owner's wish, 2026-12-29). They are quick, so all three cost as much as anything may
 up('crane','AUTOMATIC CRANE','cranes under the roof',[0,2,4,6],0,1,{cost:[60000,95000,TOP],at:[1,9],req:[['feed',2,'far']],own:0}),
 up('motor','CRANE MOTOR','metres a second',[4,5.5,7.5,10,13],0,1,{cost:[48000,72000,100000,TOP],at:[2,9],req:[['crane',1]]}),
 up('claw','BIGGER CLAW','crates a crane takes at a time',[1,2,3,4],0,1,{cost:[80000,105000,TOP],at:[3,9],req:[['motor',2]]}),
 // for whoever has more money than sense: none of it does anything (js/extras.js)
 up('extras','EXECUTIVE EXTRAS','perfectly useless',['NOTHING','GOLD BUTTON','SHINY HATS','A PORTRAIT','CONFETTI','A THANK YOU'],44600,2.34,{at:[2,4],req:[['press',2,'far']],own:0,fun:1}),
 // a joke, and the only thing here for whoever has colleagues
 up('tape','DUCT TAPE','the basket, when somebody knocks you over',['IT SPILLS','IT HOLDS'],1500,1,{at:[3,1],req:[['carry',4,'far']],own:0}),
 up('hook','HOOK POLE','metres long, pulls crates down',[0,4,5,6,7.5],2000,3.4,{at:[2,1],req:[['reach',2],['strength',4,'far']],own:0})];
export const node=k=>UP.find(u=>u.key===k);
/** levels as they are written on the board: 0 is "not there yet" */
export const shown=(u,l)=>l+u.own;
/** how many pieces a press holds, for every size of its cubes (the owner's numbers for the first two). What does not fit stays lying in the hopper until there is room */
export const HOPPER=[0,500,1500,4000,10000,24000,50000];
/** a press eats small crates from the first day; every wider throat takes a bigger kind. How many kinds fit */
export const throat=L=>L.press?L.feed+1:0;
/** edge of a cube in metres and the room it takes in the sluice, for every level of the press */
export const CUBE=[[.34,3],[.34,3],[.40,4],[.47,6],[.56,9],[.66,13],[.78,20]],
/** where the presses stand: at the middle belt, then at the two side belts */
ROWS=[0,-11.1,11.1];
/** which of its conditions are still open */
export const missing=(u,lv)=>lv[u.key]?[]:u.req.filter(([k,n])=>shown(node(k),lv[k])<n);
/** what everything costs a team, against one who works alone: less, because their wage hardly rises (RAISE); more the more they are. It makes all of them need about two and a half hours (tools/balance.mjs) */
export const TEAM=[1,1,.72,.78,.90,.95];
/** alone a better wage pays half a dollar more at every step. In a team everybody gets the raise and everybody carries, so there it is a few per cent a step, fewer the more they are (the owner's wish) */
export const RAISE=[0,.5,.08,.05,.035,.025];
export const wageOf=(l,n=1)=>n>1?1+RAISE[Math.min(5,n)]*l:node('wage').v[l];
export const price=(u,lv,n=1)=>{const c=u.cost[lv[u.key]];return c==null?null:Math.round(c*TEAM[Math.max(1,Math.min(5,n))])};
