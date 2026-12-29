/* Creative counting: it makes the numbers easier to see and counts nothing twice. Every level adds something:
   1 the number of pieces pops up where they land, 2 it adds up over the sluice and the press, 3 the counters roll, 4 pieces a minute, 5 the time that is left */
import {THREE,$,G,QUOTA,val,node,clamp,fmt,usd} from './core.js';
const V=new THREE.Vector3(),NP=22;
export const lvl=()=>G.S.lv.show||0;
export function makeShow(cam){
 const box=$('pops'),P=Array.from({length:NP},()=>{const e=document.createElement('b');box.append(e);return{e,t:9,T:1,n:0}}),sums={},hist=[];let t=0,tick=0,rate=0,txt='';
 const put=(e,x,y,z,k,dy=0)=>{V.set(x,y,z).project(cam);const on=V.z<1&&Math.abs(V.x)<1.1&&Math.abs(V.y)<1.2,d=Math.hypot(x-cam.position.x,y-cam.position.y,z-cam.position.z);if(!on||d>34||k<=0){if(e.style.visibility!=='hidden')e.style.visibility='hidden';return}
   e.style.visibility='visible';e.style.opacity=Math.min(1,k).toFixed(2);e.style.transform=`translate(-50%,-50%) translate(${((V.x+1)/2*innerWidth).toFixed(1)}px,${((1-V.y)/2*innerHeight-dy).toFixed(1)}px) scale(${(clamp(5.5/d,.45,1.2)*(e.big||1)*Math.min(1.15,innerHeight/860)).toFixed(3)})`};
 const o={
  /** n more pieces (or dollars) here. What lands at the same spot within a moment is one number */
  pop(x,y,z,n,money,key=''){if(lvl()<1||!(n>0))return;let p=P.find(p=>p.t<.30&&p.key===key&&p.money===money&&(key||Math.hypot(p.x-x,p.z-z)<.7));if(!p){p=P.reduce((a,b)=>b.t/b.T>a.t/a.T?b:a);Object.assign(p,{x,y,z,n:0,money,key})}p.n+=n;p.t=0;p.T=money?1.9:1.25;p.e.className=money?'m':p.n>=100?'l':'';p.e.textContent=money?'+'+usd(p.n):'+'+fmt(p.n)},
  /** a sum that stands somewhere and grows */
  sum(key,x,y,z,n,unit){if(lvl()<2)return;let s=sums[key];if(!s){const e=document.createElement('b');e.className='s';box.append(e);s=sums[key]={e,n:0,was:0,t:9,k:0}}if(n>s.n){s.t=0;s.k=1}else if(n<s.n&&n>0)s.t=Math.min(s.t,1);if(n<=0)s.t=Math.max(s.t,3.2);else s.n=n;Object.assign(s,{x,y,z,unit});if(n<=0)s.n=0},
  draw(dt){t+=dt;for(const p of P){if(p.t>p.T){if(p.e.style.visibility!=='hidden')p.e.style.visibility='hidden';continue}p.t+=dt;const q=p.t/p.T;p.e.big=1+.35*Math.max(0,1-p.t*7);put(p.e,p.x,p.y+.12,p.z,(1-q)*2.4,46*(1-(1-q)*(1-q)))}
   for(const k in sums){const s=sums[k];s.t+=dt;s.k*=Math.exp(-dt*9);s.was+=(s.n-s.was)*(1-Math.exp(-dt*11));if(Math.abs(s.n-s.was)<.6)s.was=s.n;s.e.big=1+.28*s.k;const h=`${fmt(Math.round(s.was))}<i>${s.unit}</i>`;if(s.n>0&&h!==s.h)s.e.innerHTML=s.h=h;put(s.e,s.x,s.y,s.z,lvl()<2?0:(4.2-s.t)*1.2)}
   if((tick-=dt)>0)return;tick=.5;const c=G.S.count;hist.push([t,c]);while(hist.length>2&&hist[1][0]<t-120)hist.shift();const[t0,c0]=hist[0];if(c<c0)hist.length=0;else if(t-t0>4){const r=(c-c0)/(t-t0)*60;rate=rate?rate+(r-rate)*.12:r}
   const l=lvl(),left=QUOTA-c,m=left/Math.max(rate,1e-3),h=l<4||c>=QUOTA?'':`<span>${fmt(Math.round(rate))} a minute</span>`+(l<5?'':`<span>${rate<1?'at this pace: never':m<1.5?'about a minute to go':m<90?`about ${Math.round(m)} minutes to go`:m<60*72?`about ${Math.round(m/60)} hours to go`:`about ${fmt(Math.round(m/1440))} days to go`}</span><u style="width:${(c/QUOTA*100).toFixed(2)}%"></u>`);if(h!==txt)$('rate').innerHTML=txt=h},
  /** write a number; from the third level on every digit is a wheel */
  write(e,s,tail=''){if(lvl()<3){if(e.wheels)e.wheels=null;const h=s+tail;if(e.now!==h)e.innerHTML=e.now=h;return}
   if(!e.wheels||e.wheels.length!==s.length||e.wheels.some((w,i)=>!!w!==/\d/.test(s[i]))){e.now=null;e.innerHTML='';e.wheels=[...s].map(c=>{const q=document.createElement('span');if(!/\d/.test(c)){q.textContent=c;e.append(q);return null}q.className='w';const i=document.createElement('span');i.innerHTML='0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9';q.append(i);e.append(q);return i});const r=document.createElement('span');r.innerHTML=tail;e.append(r)}
   else e.wheels.forEach((w,i)=>{if(!w&&e.childNodes[i].textContent!==s[i])e.childNodes[i].textContent=s[i]});
   [...s].forEach((c,i)=>{const w=e.wheels[i];if(w)w.style.transform=`translateY(-${c*10}%)`})}};
 return o}
