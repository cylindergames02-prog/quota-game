/* Achievements: every one has a few steps, and every step is worth money that somebody has to come and collect at the board in the sluice room.
   S.got: how many steps are reached, S.clm: how many of them are paid. Next to it hangs a board with every special find so far. */
import {N} from './net.js';
import {THREE,G,T,HP,TAU,touch,ren,geo,meshGeo,scene,usd} from './core.js';
import {text,sign,BOARD,awardEnt,LOOSE} from './world.js';import {GOALS} from './goals.js';
import {relics,relicFrag,TIER} from './relics.js';
const scans=new Map(geo.finds.filter(Boolean).map(f=>{const g=meshGeo(f.hi,geo.findBuf);return[f.key,{geo:g,lo:meshGeo(f.lo,geo.findBuf),scan:true,snd:f.snd,dens:f.dens,size:f.size}]}));
export const FINDS=relics(scans),KEYS=new Set(FINDS.map(f=>f.key));
const st=k=>G.S.stat[k]||0,found=()=>Object.keys(G.S.found).filter(k=>KEYS.has(k)).length;
const items=()=>G.S.count,legends=()=>FINDS.filter(f=>f.tier===3&&G.S.found[f.key]).length,of=(k,by=1)=>()=>st(k)/by;
/* how far it is; everything else about them is in goals.js */
const NOW={first:items,hundred:items,thousand:items,tenk:items,hundredk:items,million:items,find1:found,find10:found,find50:found,find100:found,legend:legends,sunk:of('sunk'),open25:of('open'),open250:of('open'),/* emptied, not only opened: opening ten of them takes three minutes */colossal:of('gone3'),container:of('gone4'),pour:of('pour'),sweep:of('sweep',60),flushed:of('flushed'),full:of('full'),gate:of('gate'),run:of('run',1000),long:of('long7'),jobs:of('calls'),
 plumber:of('unclog'),spring:of('spring'),slid:of('slid'),cart:()=>G.S.lv.cart,press:of('eaten'),cubes:of('cubes'),maxed:of('maxed'),/* every piece counts once: the pipe gives them all back */props:()=>LOOSE.filter(l=>st('prop'+l[0])).length,catch:of('catch'),bonk:of('bonk'),shove:of('shove'),boost:of('boost')};
export const AWARDS=Object.entries(GOALS).map(([key,[title,what,goals,pay]])=>({key,title,what,goals:key==='find100'?[FINDS.length]:goals,pay,now:NOW[key]}));
export const reached=a=>Math.min(a.goals.length,G.S.got[a.key]||0),paidFor=a=>Math.min(a.goals.length,G.S.clm[a.key]||0);
/** the money that waits at the board: for one of them, for all */
export const due=a=>{let s=0;for(let i=paidFor(a);i<reached(a);i++)s+=a.pay[i];return s},waiting=()=>AWARDS.reduce((s,a)=>s+due(a),0);
/** pay out everything one of them owes; how much that was */
export const collect=i=>{const a=AWARDS[i],s=a?due(a):0;if(s){G.S.clm[a.key]=reached(a);G.S.cash+=s}return s};
/** the one meant when somebody presses E: what they look at, or else the first that has something to pay */
export const meant=i=>AWARDS[i]&&due(AWARDS[i])?i:AWARDS.findIndex(a=>due(a)>0);
export const wording=(a,n)=>a.what.replace('#',a.goals[n].toLocaleString('en-US'));
/** something happened: count it. What a guest does counts on the host's card; todo is sent there twice a second */
export const todo={};export const tick=(k,n=1)=>{G.S.stat[k]=st(k)+n;if(!N.lead)todo[k]=(todo[k]||0)+n};
/** which steps were just reached? Only the last one, if somebody took several at once */
export const check=()=>AWARDS.filter(a=>{const n=reached(a);let m=n;while(m<a.goals.length&&a.now()>=a.goals[m]-1e-6)m++;if(m>n)G.S.got[a.key]=m;return m>n});

/* ---- small pictures of the finds, taken once at the start ---- */
const TW=touch?96:176,NX=20,shots={};
export function photograph(){const n=FINDS.length,W=NX*TW,H=Math.ceil(n/NX)*TW,rt=new THREE.WebGLRenderTarget(W,H),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.01,30),f=relicFrag('nz'),m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide});
 m.defines={USE_UV:''};const m2=new THREE.MeshStandardMaterial({map:T.finds_col,normalMap:T.finds_nor,roughnessMap:T.finds_arm,metalnessMap:T.finds_arm,metalness:1,roughness:1,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nfloat nz(vec2 p){return .4;}').replace('#include <color_fragment>',f.color).replace('#include <roughnessmap_fragment>',f.rough).replace('#include <metalnessmap_fragment>',f.metal).replace('#include <emissivemap_fragment>',f.emis)};
 const e=new THREE.Scene();e.background=new THREE.Color(.3,.3,.32);for(const[x,y,z,s]of[[0,5,0,3],[-5,2,3,1.6],[5,1,4,1.2]]){const b=new THREE.Mesh(new THREE.BoxGeometry(s,s*.3,s),new THREE.MeshBasicMaterial({color:new THREE.Color(6,6,6)}));b.position.set(x,y,z);e.add(b)}const pm=new THREE.PMREMGenerator(ren),env=pm.fromScene(e);sc.environment=env.texture;
 sc.add(new THREE.HemisphereLight(0xffffff,0x998877,1.8));const d=new THREE.DirectionalLight(0xfff0dd,3);d.position.set(-2,4,3);sc.add(d);
 const auto=ren.autoClear,col=new THREE.Color(),al=ren.getClearAlpha();ren.getClearColor(col);ren.setRenderTarget(rt);ren.setClearColor(0,0);ren.clear();ren.autoClear=false;
 FINDS.forEach((it,i)=>{const o=new THREE.Mesh(it.geo,it.scan?m2:m),R=Math.hypot(...it.size),s=it.size;sc.add(o);if(s[1]>s[0]*2.6&&s[1]>s[2]*2.6)o.rotation.z=-.7;const flat=s[1]<Math.min(s[0],s[2])*.45;cam.position.set(R*1.5,R*(flat?3:1.2),R*(flat?2.7:3.7));cam.lookAt(0,0,0);rt.viewport.set(i%NX*TW,H-((i/NX|0)+1)*TW,TW,TW);rt.scissor.copy(rt.viewport);rt.scissorTest=true;ren.setRenderTarget(rt);ren.render(sc,cam);sc.remove(o)});
 const px=new Uint8Array(W*H*4);ren.readRenderTargetPixels(rt,0,0,W,H,px);ren.setRenderTarget(null);ren.autoClear=auto;ren.setClearColor(col,al);rt.dispose();env.dispose();pm.dispose();m.dispose();m2.dispose();
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=((H-1-y)*W+x)*4,b=(y*W+x)*4,A=px[a+3]/255||1;for(let k=0;k<3;k++)im.data[b+k]=Math.min(255,255*Math.pow(px[a+k]/255/A,1/2.2));im.data[b+3]=px[a+3]}g.putImageData(im,0,0);
 // what has not been found yet is only a dark shape
 const q=document.createElement('canvas');q.width=W;q.height=H;const h=q.getContext('2d');h.drawImage(c,0,0);h.globalCompositeOperation='source-in';h.fillStyle='#1c241f';h.fillRect(0,0,W,H);shots.c=c;shots.q=q}

/** the pictures of these finds (their places in FINDS) on the canvas c, at most sixteen; false if there are none */
export function picture(c,L){if(!shots.c)return false;const n=Math.min(L.length,16),nx=n<7?n:Math.min(8,Math.ceil(n/(n>8?2:1))),w=n<7?66:50,s=2;c.width=nx*w*s;c.height=Math.ceil(n/nx)*w*s;c.style.width=nx*w+'px';const g=c.getContext('2d');
 for(let i=0;i<n;i++){const y=(i/nx|0)*w*s,x=(i%nx+Math.max(0,nx-(n-(i/nx|0)*nx))/2)*w*s,k=L[i];if(i===15&&L.length>16){text(g,'+'+(L.length-15),x+w,y+w,w*.8,INK);continue}g.fillStyle='rgba(236,228,205,.14)';g.fillRect(x+4,y+4,w*s-8,w*s-8);g.fillStyle=TC[FINDS[k].tier];g.fillRect(x+4,y+w*s-8,w*s-8,4);g.drawImage(shots.c,k%NX*TW,(k/NX|0)*TW,TW,TW,x+4,y+2,w*s-8,w*s-8)}return true}

/* ---- the board ---- */
const{y:Y,h:HT,w:BW,z:ZL,x:F}=BOARD,INK='#e9e2cf',DIM='#77806f',GOLD='#f0b93a',TC=['#a9b0a4','#6fb7e8','#c58bf0','#f0b93a'];
const back=(g,w,h,title,right)=>{g.fillStyle='#20302a';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,240,200,.10)');q.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#c8961f';g.fillRect(0,0,w,h*.092);text(g,title,w*.018,h*.05,h*.062,'#201c14',{al:'left',ls:2});text(g,right,w*.982,h*.05,h*.056,'#201c14',{al:'right'})};
const R=touch?360:680,opt={r:R,back:null,t:0,screws:false,self:.30,rough:.6},mA=sign(F,Y,ZL[0],BW,HT,HP,()=>{},opt),mF=sign(F,Y,ZL[1],BW,HT,HP,()=>{},opt);
const medal=(g,x,y,r,on)=>{g.beginPath();for(let i=0;i<32;i++){const a=i/32*TAU,q=i%2?r:r*.88;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();if(on){const q=g.createRadialGradient(x-r*.3,y-r*.4,r*.1,x,y,r);q.addColorStop(0,'#ffe9a0');q.addColorStop(.6,GOLD);q.addColorStop(1,'#9a6a12');g.fillStyle=q}else g.fillStyle='#33423a';g.fill();g.fillStyle=on?'#6b4708':'#1d2822';g.beginPath();for(let i=0;i<10;i++){const a=-HP+i*Math.PI/5,q=i%2?r*.24:r*.56;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()};
/* where each of them is written */
const COL=3,ROW=Math.ceil(AWARDS.length/COL),X0=.012,Y0=.098,CW=.976/COL,CH=.893/ROW;
/** which one do these eyes look at? */
export const lookAward=(p,d)=>{if(!p){awardEnt.i=-1;return}const t=(F+.002-p.x)/d.x,u=(ZL[0]+BW/2-p.z-d.z*t)/BW,v=(Y+HT/2-p.y-d.y*t)/HT,c=Math.floor((u-X0)/CW),r=Math.floor((v-Y0)/CH),i=r*COL+c;awardEnt.i=c>=0&&c<COL&&r>=0&&r<ROW&&i<AWARDS.length?i:-1};
/** the left (-1) or right (1) edge of one of them on the board */
export const awardEdge=(i,s,v)=>v.set(F+.02,Y+HT/2-(Y0+((i/COL|0)+.5)*CH)*HT,ZL[0]+BW/2-(X0+(i%COL+(s<0?0:1))*CW)*BW);
const frameM=new THREE.Mesh((()=>{const w=CW*BW/2-.004,h=CH*HT/2-.004,s=new THREE.Shape([[-w,-h],[w,-h],[w,h],[-w,h]].map(p=>new THREE.Vector2(...p))),k=.006;s.holes.push(new THREE.Path([[-w+k,-h+k],[-w+k,h-k],[w-k,h-k],[w-k,-h+k]].map(p=>new THREE.Vector2(...p))));return new THREE.ShapeGeometry(s)})(),new THREE.MeshBasicMaterial({color:0xf0e6c8}));frameM.rotation.y=HP;frameM.visible=false;scene.add(frameM);const EV=new THREE.Vector3();
/** a frame round the one somebody looks at */
export const markAward=i=>{frameM.visible=i>=0;if(i>=0){awardEdge(i,1,EV);frameM.position.set(F+.012,EV.y,EV.z+CW*BW/2)}};
let sig='';
export function drawAwards(){const S=G.S,s=AWARDS.map(a=>{const n=reached(a);return n+'/'+paidFor(a)+'/'+(n<a.goals.length?Math.floor(a.now()/a.goals[n]*14):'')}).join()+found();if(s===sig)return;sig=s;
 mA.redraw((g,w,h)=>{const all=AWARDS.reduce((n,a)=>n+a.goals.length,0),n=AWARDS.reduce((n,a)=>n+reached(a),0);g.fillStyle='#20302a';g.fillRect(0,0,w,h);back(g,w,h,'ACHIEVEMENTS, WITH MONEY',`${n} / ${all}`);const cw=w*CW,ch=h*CH;
  AWARDS.forEach((a,i)=>{const x=w*X0+i%COL*cw,y=h*Y0+(i/COL|0)*ch,N=a.goals.length,n=reached(a),m=due(a),end=n===N,q=end?N-1:n,tx=x+ch*.97,tw=cw-ch*1.12;g.fillStyle=m?'#c8961f':end?'rgba(240,185,58,.13)':'rgba(0,0,0,.24)';g.fillRect(x+3,y+3,cw-6,ch-6);medal(g,x+ch*.49,y+ch*.44,ch*.30,n>0);
   for(let k=0;k<N;k++){g.fillStyle=m?(k<n?'#201c14':'rgba(32,28,20,.3)'):k<n?GOLD:'#0f1713';g.fillRect(x+ch*(.49-N*.11+k*.22)+1,y+ch*.80,ch*.17,ch*.09)}
   text(g,a.title,tx,y+ch*.27,ch*.27,m?'#201c14':n?GOLD:INK,{al:'left',mw:tw*.70});if(m){text(g,`COLLECT ${usd(m)}`,tx,y+ch*.68,ch*.40,'#201c14',{al:'left',mw:tw});return}
   text(g,end?'PAID':usd(a.pay[q]),x+cw-ch*.14,y+ch*.27,ch*.27,end?'#8fae7c':INK,{al:'right',mw:tw*.28});text(g,wording(a,q),tx,y+ch*.55,ch*.21,end?DIM:INK,{al:'left',wt:500,mw:tw});
   if(!end){g.fillStyle='#0f1713';g.fillRect(tx,y+ch*.76,tw,ch*.08);g.fillStyle='#8fae7c';g.fillRect(tx,y+ch*.76,tw*Math.min(1,a.now()/a.goals[q]),ch*.08)}})});
 mF.redraw((g,w,h)=>{back(g,w,h,'NOT QUITE JUNK',`${found()} / ${FINDS.length}`);const nx=16,ny=12,cw=w*.976/nx,ch=h*.885/ny,z=Math.min(cw,ch)*.94;FINDS.forEach((f,i)=>{const x=w*.012+i%nx*cw,y=h*.104+(i/nx|0)*ch,on=!!S.found[f.key];g.fillStyle=on?'rgba(236,228,205,.20)':'rgba(0,0,0,.24)';g.fillRect(x+3,y+3,cw-6,ch-6);if(on){g.fillStyle=TC[f.tier];g.fillRect(x+3,y+ch-8,cw-6,5)}if(shots.c)g.drawImage(on?shots.c:shots.q,i%NX*TW,(i/NX|0)*TW,TW,TW,x+(cw-z)/2,y+(ch-z)/2,z,z)});
  const x=w*.012+8*cw+6,y=h*.104+11*ch;TIER.forEach((t,i)=>{g.fillStyle=TC[i];g.fillRect(x+i*cw*1.98,y+ch*.38,ch*.24,ch*.24);text(g,t.toUpperCase(),x+i*cw*1.98+ch*.36,y+ch*.52,ch*.25,INK,{al:'left',wt:600,mw:cw*1.55})})})}
