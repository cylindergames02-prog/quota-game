/* The upgrades: what they do, what they cost, and what has to come before what. Only data, so that tools/balance.mjs can play with it too.
   up(key, name, what the number means, the number at every level, first price, each step costs so many times more, {
     at:  [column, row] on the board,
     req: [[key, level]] all of these have to be reached first; the board draws a line from each (none when marked 'far'),
     own: the first level is there from the start (else it starts with nothing),
     usd / pct: how the number is written }) */
/** how dear everything is: raises all prices, the high ones more. This sets how long the whole game takes (tools/balance.mjs) */
export const DEAR=[2.3,1.13];
const steps=(n,first,grow)=>Array.from({length:n-1},(_,i)=>{const p=DEAR[0]*(first*grow**i)**DEAR[1],k=10**Math.max(0,Math.floor(Math.log10(p))-1);return Math.round(p/k)*k});
const up=(key,name,unit,v,first,grow,o)=>({key,name,unit,v,cost:steps(v.length,first,grow),req:[],own:1,...o});
export const UP=[
 up('carry','BIGGER BASKET','pieces fit in the basket',[12,16,20,24,30,36,44,52,62,72,84,100],25,2.79,{at:[0,1]}),
 up('hands','FASTER HANDS','pieces a second',[4,5,6,7,8,10,12,14,17,20],20,2.99,{at:[0,0]}),
 up('depth','DEEPER SLUICE','pieces fit in the sluice',[40,55,75,100,130,165,205,250,300,360,420,480],30,2.55,{at:[0,6]}),
 up('value','BETTER WAGE','per item',[1,2,3,4,5,6,8,10,12,15,18,22,27,33,40,50],45,3.06,{at:[0,5],usd:1}),
 up('tool','BIGGER CROWBAR','it can open',['SMALL','CRATES','HEAVY','COLOSSAL','CONTAINERS'],60,6.50,{at:[0,3]}),
 up('strength','STRONGER BACK','kg you can lift',[20,30,45,65,90,130,190,280,420,650],30,2.99,{at:[1,1],req:[['carry',2]]}),
 up('legs','BETTER LUNGS','seconds of running',[4,5,6,7,8,10,12,14,17,20],25,2.73,{at:[0,2]}),
 up('cart','CRATE CART','small crates fit on it',[0,4,6,8,12,18],800,4.42,{at:[2,1],req:[['strength',3],['legs',2]],own:0}),
 up('broom','BETTER BROOM','cm wide',[45,60,75,90,110,135,165,200],35,3.12,{at:[0,4]}),
 // the books, not the hands, are what gets a team to a million: every piece is written down as several
 up('count','CREATIVE COUNTING','items per piece, on paper',[1,2,3,4,5,6,8,10,12,14,17,20,24,28,33,39,46,53,60],200,2.10,{at:[1,5],req:[['value',3]]}),
 up('throw','THROWING ARM','throwing power',[100,112,125,140,155],240,3.38,{at:[1,0],req:[['hands',3]],pct:1}),
 up('wheels','GREASED WHEELS','cart speed',[100,115,130,150,175],2400,3.64,{at:[3,1],req:[['cart',1]],pct:1}),
 up('shoes','SAFETY SHOES','walking speed',[100,105,110,115,121,128],300,3.77,{at:[1,2],req:[['legs',3]],pct:1}),
 up('eye','COLLECTOR\'S EYE','pay for special finds',[100,150,200,300,400,600],1400,4.16,{at:[1,3],req:[['tool',2]],pct:1}),
 up('sweep','QUICK SWEEPING','sweeping speed',[100,125,150,180,215],500,3.38,{at:[1,4],req:[['broom',3]],pct:1}),
 up('brim','TO THE BRIM','extra pay for a full sluice',[25,35,45,60,80,100],1200,4.03,{at:[1,6],req:[['depth',3]],pct:1}),
 up('reach','LONG ARMS','reach',[100,118,136,155,175],900,3.60,{at:[2,0],req:[['throw',3]],pct:1}),
 up('wind','SECOND WIND','faster to get your breath back',[100,130,165,210,260],450,3.40,{at:[2,2],req:[['shoes',2]],pct:1}),
 up('luck','LUCKY LABELS','special finds in the crates',[100,125,155,190,230],3200,3.90,{at:[2,3],req:[['eye',2]],pct:1}),
 up('flush','FASTER PLUMBING','sluice speed',[100,115,130,145,160],1600,3.60,{at:[2,6],req:[['brim',2]],pct:1}),
 up('belt','CONVEYOR BELT','cm a second, all the way to the sluice',[0,12,18,27,40,58,82,115],40000,2.2,{at:[0,7],req:[['depth',9]],own:0}),
 up('phone','COMPANY PHONE','longer double pay',[100,130,170,220,300],6000,3.90,{at:[2,5],req:[['count',4]],pct:1}),
 up('wide','WIDER BELT','cm wide',[94,115,140,170],65000,2.6,{at:[1,7],req:[['belt',2]]}),
 up('sides','SIDE BELTS','belts in the side aisles',['NONE','ONE','BOTH'],130000,2.4,{at:[2,7],req:[['wide',2]],own:0}),
 up('sticky','STICKY BELT','nothing slides off any more',['NO','GLUED'],400000,1,{at:[3,7],req:[['sides',1]],own:0}),
 up('arm','AUTOMATIC SUPERVISOR','seconds until it presses the red button',[0,12,6,3,1],60000,2.5,{at:[3,6],req:[['flush',3]],own:0}),
 up('soles','NON-SLIP SOLES','the belt no longer takes you along',['NO','YES'],15000,1,{at:[3,2],req:[['shoes',3,'far'],['belt',1,'far']],own:0}),
 up('blower','LEAF BLOWER','metres of wind',[0,3,3.8,4.7,5.7,7],2500,3.2,{at:[2,4],req:[['sweep',2]],own:0}),
 up('charge','BLASTING CHARGE','crates it opens at once',[0,3,5,7,10,14],9000,3.4,{at:[3,3],req:[['tool',4,'far']],own:0}),
 up('hook','HOOK POLE','metres long, pulls crates down',[0,4,5,6,7.5],2000,3.4,{at:[3,0],req:[['reach',2],['strength',4,'far']],own:0})];
export const node=k=>UP.find(u=>u.key===k);
/** levels as they are written on the board: 0 is "not there yet" */
export const shown=(u,l)=>l+u.own;
/** which of its conditions are still open */
export const missing=(u,lv)=>lv[u.key]?[]:u.req.filter(([k,n])=>shown(node(k),lv[k])<n);
/** more hands bring in more money, so everything costs a team more; a little less than by the head, so that a team is done sooner */
export const TEAM=[1,1,1.8,2.75,3.75,4.75];
export const price=(u,lv,n=1)=>{const c=u.cost[lv[u.key]];return c==null?null:Math.round(c*TEAM[Math.max(1,Math.min(5,n))])};
