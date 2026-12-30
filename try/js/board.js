/* The development plan: a chalkboard with every upgrade drawn on it, and lines from what has to come first (js/tree.js).
   Everything is in metres from the top left corner of the board; the picture is redrawn only when something on it changes. */
import {TEAM,RAISE} from './tree.js';
import {G,UP,node,shown,missing,cost,team,fmt,usd,big} from './core.js';
import {text,MARK,cv} from './world.js';
export const BW=4.36,BH=2.40,PPM=520;
const TW=.76,TH=.166,GX=.36,GY=.0285,X0=.12,Y0=.245,tx=c=>X0+c*(TW+GX),ty=r=>Y0+r*(TH+GY);
/** which upgrade is at this place? -1: none */
export const nodeAt=(x,y)=>UP.findIndex(u=>x>=tx(u.at[0])-.012&&x<=tx(u.at[0])+TW+.012&&y>=ty(u.at[1])-.012&&y<=ty(u.at[1])+TH+.012);
/** its left edge, right edge and middle height */
export const nodeBox=i=>[tx(UP[i].at[0]),tx(UP[i].at[0])+TW,ty(UP[i].at[1])+TH/2];
export const nodeSpot=i=>[tx(UP[i].at[0])+TW/2,ty(UP[i].at[1])+TH/2];
/** a level as it is written: $4, 125%, 12, HEAVY */
export const lvl=(u,l)=>u.key==='wage'&&team()>1?`+${+(RAISE[Math.min(5,team())]*l*100).toFixed(1)}%`:u.usd?usd(u.v[l]):u.pct?u.v[l]+'%':typeof u.v[l]==='number'?fmt(u.v[l]):u.v[l];
const short=u=>u.name.split(' ').pop(),O=(x,y,r)=>`M${x} ${y-r}A${r} ${r} 0 1 0 ${x+.1} ${y-r}`;
// little chalk drawings, 40 by 40
const ICON=Object.fromEntries(Object.entries({
 carry:'M5 16H35L31 34H9ZM12 16C12 4 28 4 28 16M14 21V29M20 21V29M26 21V29',
 hands:'M13 36V25L7 18C6 14 9 13 11 15L14 19V8C14 5 18 5 18 8V17V5C18 2 22 2 22 5V17V7C22 4 26 4 26 7V18V11C26 8 30 8 30 11V26C30 31 28 33 27 36Z',
 grip:'M4 20C4 32 12 37 20 37C28 37 36 32 36 20M4 20L9 17M36 20L31 17M10 24H18V16H10ZM21 24H29V16H21ZM15 14H24V5H15Z',
 robot:'M8 18H30V28H8ZM10 18L7 8H25L28 18M30 20H35V26H30M20 18V5M15 2H26V9H15Z'+O(13,32,3.4)+O(26,32,3.4)+O(23,5.5,1.5),robots:'M3 20H17V28H3ZM22 20H36V28H22ZM10 20V10M29 20V10M5 4H15V11H5ZM24 4H34V11H24Z'+O(6,32,2.6)+O(14,32,2.6)+O(25,32,2.6)+O(33,32,2.6),
 depth:'M5 10C5 4 35 4 35 10C35 16 5 16 5 10ZM5 10V28C5 36 35 36 35 28V10M20 18V30M16 26L20 30L24 26',
 wage:O(20,20,15)+'M26 15C24 11 14 11 15 16C16 21 26 18 26 24C26 29 15 30 13 25M20 9V31',
 tool:'M10 36L27 11C30 4 37 8 34 14M27 11L23 8M10 36L6 33',strength:'M3 20H37M8 12V28M12 8V32M28 8V32M32 12V28',
 legs:'M20 4V18M20 18C17 13 13 11 10 16C5 23 4 36 9 36C14 36 17 32 17 26V20M20 18C23 13 27 11 30 16C35 23 36 36 31 36C26 36 23 32 23 26V20',
 cart:'M4 8H10L14 26H33L36 13H12'+O(17,32,2.6)+O(30,32,2.6),broom:'M32 4L20 21M13 18L27 25L22 36L6 28ZM12 27L10 30M17 29L15 33',
 presses:'M3 8H13V22H3ZM16 8H26V22H16ZM29 8H37V22H29ZM3 28H37M8 22V28M21 22V28M33 22V28M20 28V36M16 32L20 36L24 32',motor:'M8 14H28V30H8ZM28 19H34V25H28M12 14V9H24V14M8 30V34M28 30V34M13 19V25M18 19V25M23 19V25',claw:'M20 3V10M12 10H28V15H12ZM12 15L5 24L11 34M28 15L35 24L29 34M20 15V22M15 22H25V31H15Z',fork:'M10 4V32M14 4V32M14 30H36M14 26H36V30M18 15H32V25H18ZM20 5H30V15H20Z'+O(10,35,2.6)+O(26,35,2.6),
 show:'M4 27V13L7 11V27M12 16C12 10 20 10 20 15C20 19 12 22 12 27H20M25 13C27 10 34 11 33 15C33 18 29 19 28 19C31 19 35 20 34 24C33 28 26 29 24 25M4 34H36',press:'M8 4H32V9H8ZM20 9V17M12 17H28V22H12ZM11 26H29V37H11ZM11 26L29 37M29 26L11 37',feed:'M4 6H36L27 20V32H13V20ZM17 11H23M20 11V16M17 32V36M23 32V36',crane:'M4 5H36M20 5V17M14 17H26V21H14ZM14 21L10 28L15 35M26 21L30 28L25 35M20 21V26',
 wide:'M10 8V32M30 8V32M14 20H26M17 16L13 20L17 24M23 16L27 20L23 24M5 8V32M35 8V32',sides:'M20 36V4M15 9L20 4L25 9M4 34V20H17M36 34V20H23M13 16L17 20L13 24M27 16L23 20L27 24',tape:O(17,21,14)+O(17,21,6.5)+'M17 7H33L36 10L33 13L36 16L33 19H31',arm:'M6 35H18M12 35V22L22 9L33 17M33 17V24M29 24H37M30 24V28M36 24V28'+O(12,22,2.5)+O(22,9,2.5),soles:'M11 4H22V17C27 20 35 20 35 27V29H11ZM11 34V30M16 34V30M21 34V30M26 34V30M31 34V30M35 34V30',
 belt:O(8,27,5)+O(32,27,5)+'M8 22H32M8 32H32M12 16H20V8H12ZM26 6L34 12L26 18M20 12H33',wheels:O(20,20,15)+O(20,20,3.5)+'M20 5V16M20 24V35M5 20H16M24 20H35',
 reach:'M3 26L15 22L25 13L34 5M34 5L35 13M34 5L26 5M3 34L17 29L30 17',wind:'M4 13H24C32 13 31 4 25 5M4 21H33C40 21 38 31 32 29M4 29H20C26 29 25 37 20 36',
 radio:'M5 14H35V34H5ZM12 14L28 5M18 20H31M18 20V24H31V20'+O(12,26,4)+'M19 29H31',computer:'M8 5H32V23H8ZM16 23V27H24V23M4 30H26V36H4ZM31 30C35 30 35 36 31 36C28 36 28 30 31 30M12 10L18 14L12 18',screens:'M4 7H36V28H4ZM14 34H26M20 28V34M16 12L26 17.5L16 23Z',
 hose:'M4 8H12V18C12 26 24 18 24 27L33 34M29 37L38 30M4 4V22M15 34L18 31M13 28L17 27M20 36V32',
 twin:'M4 21H18V35H4ZM22 21H36V35H22ZM8 4H32M20 4V9M11 9V17M8 14L11 17L14 14M29 9V17M26 14L29 17L32 14M11 9H29',
 pace:O(17,23,13)+'M17 23L23 16M14 6H20M17 6V10M27 9L30 12M30 6H38M32 12H38',
 extras:'M5 13L13 21L20 8L27 21L35 13L32 31H8ZM8 35H32',
 luck:'M20 20C8 18 8 5 16 7C20 8 20 14 20 20C20 14 21 8 25 7C33 5 32 18 20 20C32 20 33 33 25 32C21 31 20 26 20 20C20 26 19 31 15 32C7 33 8 20 20 20M20 20L27 38',
 flush:'M4 9H15L20 15L25 9H36M20 15V28M13 22L20 29L27 22M8 36H32M8 30V36M32 30V36',
 shoes:'M11 5H22V19C27 22 35 22 35 29V34H11ZM11 29H35M22 11H17M22 15H17',hook:'M5 36L25 13M25 13C28 9 26 4 31 4C37 4 37 12 32 13M8 33L12 37',blower:'M4 14H16V28H4ZM16 18L30 16V26L16 24M8 14C8 7 16 7 16 13M33 15H38M33 21H39M33 27H38',
 eye:'M3 20C11 8 29 8 37 20C29 32 11 32 3 20Z'+O(20,20,6)+O(20,20,1.5),sweep:'M3 12H17M7 20H21M3 28H15M35 5L29 19M24 18L34 23L30 35L18 28Z',
 brim:'M7 15L11 36H29L33 15M4 15H36M10 15C11 6 17 8 18 11C20 2 27 5 27 10C32 8 32 12 31 15'}).map(([k,p])=>[k,new Path2D(p)])),LOCK=new Path2D('M9 18H31V35H9ZM13 18V12C13 3 27 3 27 12V18'),TICK=new Path2D('M6 21L16 32L35 7');
let base,layer,grain,rs=1;const rr=(a=0,b=1)=>{rs=rs*16807%2147483647;return a+rs/2147483647*(b-a)};
const wood=(w,h)=>cv(w,h,(g)=>{rs=77;g.fillStyle='#1b2a24';g.fillRect(0,0,w,h);for(let i=0;i<46;i++){const x=rr(0,w),y=rr(0,h),r=rr(.06,.3)*w,q=g.createRadialGradient(x,y,0,x,y,r),a=rr(.012,.05);q.addColorStop(0,`rgba(205,215,205,${a})`);q.addColorStop(1,'rgba(205,215,205,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
 // where somebody wiped it with a sleeve
 g.lineCap='round';for(let i=0;i<70;i++){const x=rr(0,w),y=rr(0,h),l=rr(.05,.22)*w,a=rr(-.5,.3);g.strokeStyle=`rgba(215,225,215,${rr(.006,.024)})`;g.lineWidth=rr(8,42);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5,y+a*l-l*.18,x+l,y+a*l);g.stroke()}
 for(let i=0;i<900;i++){g.fillStyle=`rgba(230,235,228,${rr(.02,.10)})`;g.fillRect(rr(0,w),rr(0,h),rr(.6,2),rr(.6,2))}
 const q=g.createLinearGradient(0,h*.86,0,h);q.addColorStop(0,'rgba(225,230,222,0)');q.addColorStop(1,'rgba(225,230,222,.10)');g.fillStyle=q;g.fillRect(0,0,w,h)});
const W='#e9ece4',Y='#ffd24a',DIM='#8d9a92',OFF='#5d6c64',GRN='#9fe08c';
/** what decides how the picture looks */
export const sign_=()=>[team(),...UP.map(u=>{const c=cost(u);return G.S.lv[u.key]+(c==null?'m':missing(u,G.S.lv).length?'l':G.S.cash>=c?'y':'n')}),Math.round(G.S.cash).toPrecision(2)].join();
export function drawBoard(out,w,h){base??=wood(w,h);layer??=cv(w,h,()=>{});grain??=cv(w,h,g=>{rs=5;g.fillStyle='#000';for(let i=0;i<w*h/26;i++){g.globalAlpha=rr(.15,.75);g.fillRect(rr(0,w),rr(0,h),rr(.7,2.1),rr(.7,1.6))}});
 const g=layer.getContext('2d'),P=PPM,L=G.S.lv;g.clearRect(0,0,w,h);rs=11;g.lineCap=g.lineJoin='round';
 const pen=(c,lw)=>{g.strokeStyle=c;g.lineWidth=lw},stroke=(p,c,lw)=>{pen(c,lw);for(let k=0;k<2;k++){g.beginPath();p.forEach(([x,y],i)=>{const X=x*P+rr(-1.3,1.3),Y1=y*P+rr(-1.3,1.3);i?g.lineTo(X,Y1):g.moveTo(X,Y1)});g.globalAlpha=k?.45:1;g.stroke()}g.globalAlpha=1},
  t=(s,x,y,sz,c,o={})=>text(g,s,x*P,y*P,sz*P,c,{font:MARK,wt:400,...o,mw:o.mw&&o.mw*P}),icon=(p,x,y,s,c,lw=2.6)=>{g.save();g.translate(x*P,y*P);g.scale(s*P/40,s*P/40);pen(c,lw);g.stroke(p);g.restore()};
 t('DEVELOPMENT PLAN',X0,.125,.135,W,{al:'left',mw:1.9});stroke([[X0,.212],[X0+1.44,.206]],W,3);t(team()>1?`${team()} of you: ${Math.round((1-TEAM[Math.min(5,team())])*100)}% off everything, but small raises`:'money goes in at the left. nothing comes out.',BW-X0,.092,.054,DIM,{al:'right',mw:2.1});t(`Till: ${big(G.S.cash)}`,BW-X0,.180,.074,Y,{al:'right',mw:1});
 // what comes first: solid once it is reached
 for(const u of UP)for(const[k,n,no]of u.req){if(no)continue;const a=node(k),ok=shown(a,L[k])>=n,c=ok?W:OFF,[c0,r0]=a.at,[c1,r1]=u.at,m=.10;g.setLineDash(ok?[]:[9,10]);let lx,ly,sz=.042;
  if(c0===c1){const x=tx(c0)+TW/2;stroke([[x,ty(r0)+TH+.004],[x,ty(r1)-.004]],c,ok?4:3);lx=x+.11;ly=ty(r1)-GY/2;sz=.031}
  else{const x0=tx(c0)+TW+.004,x1=tx(c1)-.006,y0=ty(r0)+TH/2,y1=ty(r1)+TH/2,far=c1-c0>1,yy=far?y1+.05:y1,yb=ty(r0)-GY/2;stroke(far?[[x0,y0-.045],[x0+m,y0-.045],[x0+m,yb],[x1-m*1.2,yb],[x1-m*1.2,yy],[x1,yy]]:[[x0,y0],[x1,y1]],c,ok?4:3);g.setLineDash([]);stroke([[x1-.02,yy-.014],[x1,yy],[x1-.02,yy+.014]],c,ok?4:3);lx=far?x1-.105:(x0+x1)/2-.006;ly=far?yb-.024:UP.some(o=>o.req.some(q=>q[0]===k)&&o.at[0]-c0>1)?y0+.034:y0-.028}
  g.setLineDash([]);if(!ok)t(`LEVEL ${n}`,lx,ly,sz,ok?DIM:'#c9a04a')}
 for(const u of UP){const x=tx(u.at[0]),y=ty(u.at[1]),l=L[u.key],c=cost(u),miss=missing(u,L),lk=miss.length>0,top=c==null,can=!top&&!lk&&G.S.cash>=c,col=top?GRN:lk?OFF:can?Y:W;
  if(can){g.fillStyle='rgba(255,210,74,.13)';g.fillRect(x*P,y*P,TW*P,TH*P)}if(lk)g.setLineDash([9,10]);stroke([[x,y],[x+TW,y+.002],[x+TW-.001,y+TH],[x+.002,y+TH-.001],[x,y-.002]],col,can?4:2.4);g.setLineDash([]);
  icon(ICON[u.key],x+.026,y+.018,.130,col);t(u.name,x+.190,y+.045,.058,lk?DIM:col,{al:'left',mw:TW-.21});
  if(lk){icon(LOCK,x+.190,y+.091,.056,'#c9a04a',4);t(miss.map(([k,n])=>`${short(node(k))} ${n}`).join(', '),x+.262,y+.123,.049,'#c9a04a',{al:'left',mw:TW-.29})}
  else{const n=u.v.length-1+u.own,k=shown(u,l),x0=x+.191,wd=TW-.212;for(let q=0;q<n;q++){g.fillStyle=q<k?col:'rgba(233,236,228,.16)';g.fillRect((x0+q*wd/n)*P,(y+.079)*P,(wd/n-.005)*P,.015*P)}
   t(lvl(u,l),x0,y+.134,.050,DIM,{al:'left',mw:.23});if(top){icon(TICK,x+TW-.080,y+.107,.054,GRN,5);t('DONE',x+TW-.095,y+.134,.049,GRN,{al:'right'})}else t(big(c),x+TW-.024,y+.133,.060,col,{al:'right',mw:.30})}}
 [['yellow: can be paid for now',Y],['dashed: locked, follow the line',OFF],['green: as good as it gets',GRN]].forEach(([s,c],i)=>t(s,1.72,.072+i*.058,.046,c,{al:'left',mw:.72}));
 // chalk does not reach the pores
 g.globalCompositeOperation='destination-out';g.drawImage(grain,0,0);g.globalCompositeOperation='source-over';out.drawImage(base,0,0);out.drawImage(layer,0,0);}
