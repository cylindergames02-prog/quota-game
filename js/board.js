/* The development plan: a chalkboard with every upgrade drawn on it, and lines from what has to come first (js/tree.js).
   Everything is in metres from the top left corner of the board; the picture is redrawn only when something on it changes. */
import {G,UP,node,shown,missing,cost,team,fmt,usd,big} from './core.js';
import {text,MARK,cv} from './world.js';
export const BW=4.36,BH=2.06,PPM=520;
const TW=.76,TH=.205,GX=.36,GY=.050,X0=.12,Y0=.275,tx=c=>X0+c*(TW+GX),ty=r=>Y0+r*(TH+GY),CARD=[tx(3)-.16,ty(3)+.03,TW+.24,TH*3.1+GY*2];
/** which upgrade is at this place? -1: none */
export const nodeAt=(x,y)=>UP.findIndex(u=>x>=tx(u.at[0])-.012&&x<=tx(u.at[0])+TW+.012&&y>=ty(u.at[1])-.012&&y<=ty(u.at[1])+TH+.012);
export const nodeSpot=i=>[tx(UP[i].at[0])+TW/2,ty(UP[i].at[1])+TH/2];
/** a level as it is written: $4, 125%, 12, HEAVY */
export const lvl=(u,l)=>u.usd?'$'+u.v[l]:u.pct?u.v[l]+'%':typeof u.v[l]==='number'?fmt(u.v[l]):u.v[l];
const short=u=>u.name.split(' ').pop(),O=(x,y,r)=>`M${x} ${y-r}A${r} ${r} 0 1 0 ${x+.1} ${y-r}`;
// little chalk drawings, 40 by 40
const ICON=Object.fromEntries(Object.entries({
 carry:'M5 16H35L31 34H9ZM12 16C12 4 28 4 28 16M14 21V29M20 21V29M26 21V29',
 hands:'M13 36V25L7 18C6 14 9 13 11 15L14 19V8C14 5 18 5 18 8V17V5C18 2 22 2 22 5V17V7C22 4 26 4 26 7V18V11C26 8 30 8 30 11V26C30 31 28 33 27 36Z',
 depth:'M5 10C5 4 35 4 35 10C35 16 5 16 5 10ZM5 10V28C5 36 35 36 35 28V10M20 18V30M16 26L20 30L24 26',
 value:O(20,20,15)+'M26 15C24 11 14 11 15 16C16 21 26 18 26 24C26 29 15 30 13 25M20 9V31',
 tool:'M10 36L27 11C30 4 37 8 34 14M27 11L23 8M10 36L6 33',strength:'M3 20H37M8 12V28M12 8V32M28 8V32M32 12V28',
 legs:'M20 4V18M20 18C17 13 13 11 10 16C5 23 4 36 9 36C14 36 17 32 17 26V20M20 18C23 13 27 11 30 16C35 23 36 36 31 36C26 36 23 32 23 26V20',
 cart:'M4 8H10L14 26H33L36 13H12'+O(17,32,2.6)+O(30,32,2.6),broom:'M32 4L20 21M13 18L27 25L22 36L6 28ZM12 27L10 30M17 29L15 33',
 count:'M8 8V32M15 8V32M22 8V32M29 8V32M3 27L36 12',throw:'M5 34C7 12 20 5 30 14M30 14L23 13M30 14L30 7'+O(33,25,4),
 trick:O(20,20,15)+O(20,20,8.5)+O(20,20,2),wheels:O(20,20,15)+O(20,20,3.5)+'M20 5V16M20 24V35M5 20H16M24 20H35',
 reach:'M3 26L15 22L25 13L34 5M34 5L35 13M34 5L26 5M3 34L17 29L30 17',wind:'M4 13H24C32 13 31 4 25 5M4 21H33C40 21 38 31 32 29M4 29H20C26 29 25 37 20 36',
 luck:'M20 20C8 18 8 5 16 7C20 8 20 14 20 20C20 14 21 8 25 7C33 5 32 18 20 20C32 20 33 33 25 32C21 31 20 26 20 20C20 26 19 31 15 32C7 33 8 20 20 20M20 20L27 38',
 flush:'M4 9H15L20 15L25 9H36M20 15V28M13 22L20 29L27 22M8 36H32M8 30V36M32 30V36',
 shoes:'M11 5H22V19C27 22 35 22 35 29V34H11ZM11 29H35M22 11H17M22 15H17',stock:'M3 10H23V29H3ZM23 16H31L37 23V29H23'+O(10,30,3.6)+O(30,30,3.6),
 eye:'M3 20C11 8 29 8 37 20C29 32 11 32 3 20Z'+O(20,20,6)+O(20,20,1.5),sweep:'M3 12H17M7 20H21M3 28H15M35 5L29 19M24 18L34 23L30 35L18 28Z',
 brim:'M7 15L11 36H29L33 15M4 15H36M10 15C11 6 17 8 18 11C20 2 27 5 27 10C32 8 32 12 31 15',
 phone:'M5 13C13 3 27 3 35 13L32 19L25 17V12C21 11 19 11 15 12V17L8 19ZM12 20L7 35H33L28 20'+O(20,27,3.8)}).map(([k,p])=>[k,new Path2D(p)])),LOCK=new Path2D('M9 18H31V35H9ZM13 18V12C13 3 27 3 27 12V18'),TICK=new Path2D('M6 21L16 32L35 7');
let base,layer,grain,rs=1;const rr=(a=0,b=1)=>{rs=rs*16807%2147483647;return a+rs/2147483647*(b-a)};
const wood=(w,h)=>cv(w,h,(g)=>{rs=77;g.fillStyle='#1b2a24';g.fillRect(0,0,w,h);for(let i=0;i<46;i++){const x=rr(0,w),y=rr(0,h),r=rr(.06,.3)*w,q=g.createRadialGradient(x,y,0,x,y,r),a=rr(.012,.05);q.addColorStop(0,`rgba(205,215,205,${a})`);q.addColorStop(1,'rgba(205,215,205,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
 // where somebody wiped it with a sleeve
 g.lineCap='round';for(let i=0;i<70;i++){const x=rr(0,w),y=rr(0,h),l=rr(.05,.22)*w,a=rr(-.5,.3);g.strokeStyle=`rgba(215,225,215,${rr(.006,.024)})`;g.lineWidth=rr(8,42);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5,y+a*l-l*.18,x+l,y+a*l);g.stroke()}
 for(let i=0;i<900;i++){g.fillStyle=`rgba(230,235,228,${rr(.02,.10)})`;g.fillRect(rr(0,w),rr(0,h),rr(.6,2),rr(.6,2))}
 const q=g.createLinearGradient(0,h*.86,0,h);q.addColorStop(0,'rgba(225,230,222,0)');q.addColorStop(1,'rgba(225,230,222,.10)');g.fillStyle=q;g.fillRect(0,0,w,h)});
const W='#e9ece4',Y='#ffd24a',DIM='#8d9a92',OFF='#5d6c64',GRN='#9fe08c';
/** what decides how the picture looks */
export const sign_=hover=>[hover,team(),...UP.map(u=>{const c=cost(u);return G.S.lv[u.key]+(c==null?'m':missing(u,G.S.lv).length?'l':G.S.cash>=c?'y':'n')}),hover>=0?big(G.S.cash):Math.round(G.S.cash).toPrecision(2)].join();
export function drawBoard(out,w,h,hover){base??=wood(w,h);layer??=cv(w,h,()=>{});grain??=cv(w,h,g=>{rs=5;g.fillStyle='#000';for(let i=0;i<w*h/26;i++){g.globalAlpha=rr(.15,.75);g.fillRect(rr(0,w),rr(0,h),rr(.7,2.1),rr(.7,1.6))}});
 const g=layer.getContext('2d'),P=PPM,L=G.S.lv;g.clearRect(0,0,w,h);rs=11;g.lineCap=g.lineJoin='round';
 const pen=(c,lw)=>{g.strokeStyle=c;g.lineWidth=lw},stroke=(p,c,lw)=>{pen(c,lw);for(let k=0;k<2;k++){g.beginPath();p.forEach(([x,y],i)=>{const X=x*P+rr(-1.3,1.3),Y1=y*P+rr(-1.3,1.3);i?g.lineTo(X,Y1):g.moveTo(X,Y1)});g.globalAlpha=k?.45:1;g.stroke()}g.globalAlpha=1},
  t=(s,x,y,sz,c,o={})=>text(g,s,x*P,y*P,sz*P,c,{font:MARK,wt:400,...o,mw:o.mw&&o.mw*P}),icon=(p,x,y,s,c,lw=2.6)=>{g.save();g.translate(x*P,y*P);g.scale(s*P/40,s*P/40);pen(c,lw);g.stroke(p);g.restore()};
 t('DEVELOPMENT PLAN',X0,.125,.135,W,{al:'left',mw:1.9});stroke([[X0,.212],[X0+1.44,.206]],W,3);t(team()>1?`everything costs ${team()} times as much: there are ${team()} of you`:'money goes in at the left. nothing comes out.',BW-X0,.092,.054,DIM,{al:'right',mw:2.1});t(`Till: ${big(G.S.cash)}`,BW-X0,.180,.074,Y,{al:'right',mw:1});
 // what comes first: solid once it is reached
 for(const u of UP)for(const[k,n]of u.req){const a=node(k),ok=shown(a,L[k])>=n,c=ok?W:OFF,[c0,r0]=a.at,[c1,r1]=u.at,m=.10;g.setLineDash(ok?[]:[9,10]);let lx,ly;
  if(c0===c1){const x=tx(c0)+TW/2;stroke([[x,ty(r0)+TH+.004],[x,ty(r1)-.004]],c,ok?4:3);lx=x+.11;ly=ty(r1)-GY/2}
  else{const x0=tx(c0)+TW+.004,x1=tx(c1)-.006,y0=ty(r0)+TH/2,y1=ty(r1)+TH/2,far=c1-c0>1,yy=far?y1+.05:y1,yb=ty(r0)-GY/2;stroke(far?[[x0,y0-.045],[x0+m,y0-.045],[x0+m,yb],[x1-m*1.2,yb],[x1-m*1.2,yy],[x1,yy]]:[[x0,y0],[x1,y1]],c,ok?4:3);g.setLineDash([]);stroke([[x1-.02,yy-.014],[x1,yy],[x1-.02,yy+.014]],c,ok?4:3);lx=far?x1-.105:(x0+x1)/2-.006;ly=far?yb-.024:UP.some(o=>o.req.some(q=>q[0]===k)&&o.at[0]-c0>1)?y0+.034:y0-.028}
  g.setLineDash([]);if(!ok||UP[hover]===u)t(`LEVEL ${n}`,lx,ly,.042,ok?DIM:'#c9a04a')}
 for(const[i,u]of UP.entries()){const x=tx(u.at[0]),y=ty(u.at[1]),l=L[u.key],c=cost(u),miss=missing(u,L),lk=miss.length>0,top=c==null,can=!top&&!lk&&G.S.cash>=c,on=i===hover,col=top?GRN:lk?OFF:can?Y:W;
  if(can||on){g.fillStyle=can?'rgba(255,210,74,.13)':'rgba(233,236,228,.08)';g.fillRect(x*P,y*P,TW*P,TH*P)}if(lk)g.setLineDash([9,10]);stroke([[x,y],[x+TW,y+.002],[x+TW-.001,y+TH],[x+.002,y+TH-.001],[x,y-.002]],col,on?6:can?4:2.4);g.setLineDash([]);
  icon(ICON[u.key],x+.022,y+.030,.142,col);t(u.name,x+.190,y+.056,.060,lk?DIM:col,{al:'left',mw:TW-.21});
  if(lk){icon(LOCK,x+.190,y+.112,.058,'#c9a04a',4);t(miss.map(([k,n])=>`${short(node(k))} ${n}`).join(', '),x+.262,y+.145,.050,'#c9a04a',{al:'left',mw:TW-.29})}
  else{const n=u.v.length-1+u.own,k=shown(u,l),x0=x+.191,wd=TW-.212;for(let q=0;q<n;q++){g.fillStyle=q<k?col:'rgba(233,236,228,.16)';g.fillRect((x0+q*wd/n)*P,(y+.098)*P,(wd/n-.005)*P,.015*P)}
   t(lvl(u,l),x0,y+.158,.052,DIM,{al:'left',mw:.23});if(top){icon(TICK,x+TW-.080,y+.130,.056,GRN,5);t('DONE',x+TW-.095,y+.158,.050,GRN,{al:'right'})}else t(big(c),x+TW-.024,y+.158,.062,col,{al:'right',mw:.30})}}
 // chalk does not reach the pores
 g.globalCompositeOperation='destination-out';g.drawImage(grain,0,0);g.globalCompositeOperation='source-over';out.drawImage(base,0,0);out.drawImage(layer,0,0);
 // the note with the details
 {const[cx,cy,cw,ch]=CARD,u=UP[hover],T=(s,x,y,sz,c,o={})=>text(out,s,x*P,y*P,sz*P,c,{...o,mw:(o.mw||cw-.12)*P});out.save();out.translate((cx+cw/2)*P,(cy+ch/2)*P);out.rotate(-.012);out.translate(-cw/2*P,-ch/2*P);out.fillStyle='rgba(0,0,0,.35)';out.fillRect(6,8,cw*P,ch*P);out.fillStyle='#d8d0b6';out.fillRect(0,0,cw*P,ch*P);
  out.fillStyle='rgba(70,90,120,.13)';for(let y=.15;y<ch-.02;y+=.062)out.fillRect(.03*P,y*P,(cw-.06)*P,1.4);out.fillStyle='rgba(226,220,190,.72)';for(const x of[.10,cw-.10]){out.save();out.translate(x*P,0);out.rotate(x<.5?-.5:.5);out.fillRect(-.055*P,-.016*P,.11*P,.034*P);out.restore()}
  const I='#23201a',R='#8e1a10';if(!u){T('HOW THIS WORKS',cw/2,.10,.075,R,{});['Look at a box to read about it.','A dashed box is locked. Its line shows','what has to be good enough first.','A yellow box can be paid for right now.'].forEach((s,i)=>T(s,cw/2,.215+i*.075,.058,I,{wt:600}));T('Complaints: see sluice.',cw/2,ch-.06,.045,'#6c6350',{wt:500})}
  else{const l=L[u.key],c=cost(u),miss=missing(u,L),n=u.v.length-1+u.own;T(u.name,.06,.095,.085,R,{al:'left',mw:cw-.42});T(`level ${shown(u,l)} of ${n}`,cw-.06,.10,.052,'#6c6350',{al:'right',wt:600,mw:.34});
   const m=cw/2;if(c==null)T(lvl(u,l),m,.24,.12,I);else{T(lvl(u,l),m-.13,.24,.11,'#6c6350',{al:'right',mw:.42});T(lvl(u,l+1),m+.13,.24,.125,I,{al:'left',mw:.45});out.strokeStyle=I;out.lineWidth=6;out.beginPath();out.moveTo((m-.07)*P,.24*P);out.lineTo((m+.06)*P,.24*P);out.moveTo((m+.025)*P,.21*P);out.lineTo((m+.06)*P,.24*P);out.lineTo((m+.025)*P,.27*P);out.stroke()}
   T(u.unit,m,.345,.058,I,{wt:600});
   if(c==null)T('As good as it gets.',m,.50,.075,'#2e6b28');else if(miss.length)u.req.forEach(([k,q],i)=>{const ok=shown(node(k),L[k])>=q;T(`${ok?'\u2713':'\u2717'}  ${node(k).name.toLowerCase()}, level ${q}`,m,(u.req.length>1?.445:.48)+i*.08,.062,ok?'#2e6b28':R,{wt:600})});else{T(usd(c),m,.47,.105,G.S.cash>=c?'#2e6b28':I);T(G.S.cash>=c?'Press E to buy':`${usd(Math.ceil(c-G.S.cash))} short`,m,.56,.05,G.S.cash>=c?'#2e6b28':R,{wt:600})}}
  out.restore()}}
