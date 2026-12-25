// Plays the whole quota on paper and says how long it takes: node tools/balance.mjs
// A worker who goes back and forth at a steady pace and always buys what pays for itself soonest. eff: how much of the time is really spent working.
import {UP,price,missing,node} from '../js/tree.js';
export function sim({n=1,eff=.72,jobs=.12,full=.6,find=.10}={}){
 const lv=Object.fromEntries(UP.map(u=>[u.key,0])),at=(L,k)=>node(k).v[L[k]];let t=0,cash=0,count=0,last=0,took=0,hands=0;const miles={},gaps=[],log=[];
 const rate=L=>{const v=k=>at(L,k),carry=v('carry'),hands=v('hands'),cart=L.cart>0,shoe=v('shoes')/100;
  const per=[43,61,80,170,250][L.tool],open=[2.6,3,3.6,5,8][L.tool]*(1-.05*L.hook)*(1-.09*L.charge); // pieces in a crate, seconds to get at them
  const far=(13-(cart?3.5*(1+(v('wheels')/100-1)*.4):0)-(L.tool>3?1:0))+Math.min(16,took/75000*9); // nothing new comes: the nearest crates are used up first
  const run=Math.min(.88,v('legs')/12*(1+.12*(v('wind')/100-1))),speed=(4.4+2.9*run)*shoe,walk=2*far/speed+1.2-.25*(v('throw')/100-1)-.35*(v('reach')/100-1);
  const work=w=>n*carry/(w+carry/(hands*.8)+carry*Math.min(.13,Math.max(.045,.75/hands))*1.15+.5+open*carry/per*(cart?1.12:1))*eff*(1+.015*L.broom+.02*L.sweep+.03*L.blower);
  // the belt: only a few steps to the middle aisle, but it takes no more than fits on it in one layer (about 35 pieces on a metre)
  let r=work(walk);if(L.belt){const b=work(2*4.5/speed+.8),q=v('belt')/100*35;r=Math.max(r,Math.min(b,q)+Math.max(0,1-q/b)*r)}const cap=v('depth')/(400/v('flush')+1.6+(n>1?0:1.5));return 1/(1/r+1/(cap*(n>1?2.2:1.25)))};
 /** packs of ten: how many items a piece is, on the average */
 const items=L=>[1,1.7,2,2.1,2.4][L.tool];
 const pay=L=>{const v=k=>at(L,k);return rate(L)*items(L)*v('value')*v('count')*(1+v('brim')/100*full)*(1+jobs*v('phone')/100)*(1+find*v('eye')/100*(.4+.6*v('luck')/100))};
 while(count<1e6&&t<4e4){const r=rate(lv),m=pay(lv);cash+=m;took+=r*items(lv);hands+=r;count+=r*items(lv)*at(lv,'count');t++;for(const k of[100,1e3,1e4,1e5,5e5])if(count>=k&&!miles[k])miles[k]=t;
  for(;;){let best=null;for(const u of UP){const c=price(u,lv,n);if(c==null||missing(u,lv).length)continue;const L={...lv,[u.key]:lv[u.key]+1};let g=pay(L)-m;
    if(L[u.key]<=3)g=Math.max(g,m*.03);                                                            // people like to try things, and they open the way to others
    if(UP.some(o=>!lv[o.key]&&o.req.some(([k,q])=>k===u.key&&lv[k]+u.own<q)))g=Math.max(g,m*.05);
    if(g<=0)continue;const p=c/g+Math.max(0,c-cash)/m;if(!best||p<best.p)best={u,c,p}}
   if(!best||cash<best.c)break;cash-=best.c;lv[best.u.key]++;gaps.push([t-last,t,best.u.key]);last=t;log.push([t,best.u.key,lv[best.u.key]])}}
 gaps.push([t-last,t,'the end']);return{t,took,hands,miles,gaps,log,lv,rate:rate(lv),max:UP.reduce((s,u)=>s+u.v.length-1,0)}}
if(process.argv[1].endsWith('balance.mjs')){const m=s=>(s/60).toFixed(0);
 for(const[name,n,eff]of[['alone',1,.72],['alone, slow',1,.5],['alone, fast',1,.9],['two',2,.62],['three',3,.58],['four',4,.54],['five',5,.5]]){const r=sim({n,eff}),g=[...r.gaps].sort((a,b)=>b[0]-a[0]),per=[];for(let q=0;q<r.t;q+=600)per.push(r.log.filter(l=>l[0]>=q&&l[0]<q+600).length);
  console.log(`${name}: ${m(r.t)} min, ${r.log.length} of ${r.max} bought, every 10 min ${per.join(' ')}\n   longest waits (min) ${g.slice(0,4).map(x=>`${(x[0]/60).toFixed(1)} before ${m(x[1])} ${x[2]}`).join(', ')}; ${Math.round(r.hands)} pieces by hand, ${Math.round(r.took)} items really there; reached ${Object.entries(r.miles).map(([k,t])=>k+' at '+m(t)).join(', ')}`);
  if(process.argv[2]===name)console.log(r.log.map(l=>`${m(l[0])}:${l[1]}${l[2]}`).join(' '),JSON.stringify(r.lv))}}
