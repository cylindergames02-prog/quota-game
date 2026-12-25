/* Achievements, a first simple set, and the board in the sluice room that shows them next to every special find so far. */
import {N} from './net.js';
import {THREE,G,T,HP,TAU,touch,ren,geo,meshGeo} from './core.js';
import {text,sign,BOARD} from './world.js';
import {relics,relicFrag,TIER} from './relics.js';
const scans=new Map(geo.finds.filter(Boolean).map(f=>{const g=meshGeo(f.hi,geo.findBuf);return[f.key,{geo:g,lo:meshGeo(f.lo,geo.findBuf),scan:true,snd:f.snd,dens:f.dens,size:f.size}]}));
export const FINDS=relics(scans),KEYS=new Set(FINDS.map(f=>f.key));
const st=k=>G.S.stat[k]||0,found=()=>Object.keys(G.S.found).filter(k=>KEYS.has(k)).length;
/* key, title, what for, how far (now), goal */
export const AWARDS=[
 ['first','FIRST DAY','Get 1 item through the sluice',()=>G.S.count,1],
 ['hundred','PAID BY THE PIECE','Deliver 100 items',()=>G.S.count,100],
 ['thousand','CAREER PATH','Deliver 1,000 items',()=>G.S.count,1e3],
 ['tenk','NO WEEKENDS','Deliver 10,000 items',()=>G.S.count,1e4],
 ['hundredk','LIFER','Deliver 100,000 items',()=>G.S.count,1e5],
 ['million','THE QUOTA','Deliver 1,000,000 items',()=>G.S.count,1e6],
 ['find1','THIS IS NOT JUNK','Find something special',found,1],
 ['find10','FAN','Find 10 special things',found,10],
 ['find50','COLLECTOR','Find 50 special things',found,50],
 ['find100','MUSEUM DIRECTOR',`Find all ${FINDS.length} special things`,found,FINDS.length],
 ['legend','IT BELONGS IN A MUSEUM','Find a legendary thing',()=>FINDS.filter(f=>f.tier===3&&G.S.found[f.key]).length,1],
 ['sunk','NOBODY SAW THAT','Flush a legendary thing',()=>st('sunk'),1],
 ['open25','CROWBAR DIPLOMA','Open 25 crates',()=>st('open'),25],
 ['open250','UNBOXING CHANNEL','Open 250 crates',()=>st('open'),250],
 ['colossal','THINK BIGGER','Open a colossal crate',()=>st('open3'),1],
 ['container','SPECIAL DELIVERY','Open a container',()=>st('open4'),1],
 ['pour','NOT MY MESS','Pour 10 crates empty',()=>st('pour'),10],
 ['sweep','EMPLOYEE OF THE BROOM','Sweep for 2 minutes',()=>st('sweep'),120],
 ['flushed','HUMAN WASTE','Get flushed',()=>st('flushed'),1],
 ['full','PLEASE DO NOT OVERFILL','Release 10 full sluices',()=>st('full'),10],
 ['gate','YOU KNOW WHY','Take a crate to the gate 5 times',()=>st('gate'),5],
 ['run','CARDIO','Run 5 kilometres',()=>st('run'),5000],
 ['long','NATURAL TALENT','Land a throw from 7 metres',()=>st('long7'),1],
 ['jobs','YES, OFFICE','Answer 5 calls from the office',()=>st('calls'),5],
 ['spring','BOING','Open a crate that was packed wrong',()=>st('spring'),1],
 ['cart','OWN VEHICLE','Buy the crate cart',()=>G.S.lv.cart,1],
 ['maxed','NOTHING LEFT TO BUY','Finish any upgrade',()=>st('maxed'),1],
 // these take two
 ['catch','SAFE HANDS','Throw 25 things into a colleague\'s basket',()=>st('catch'),25],
 ['bonk','WORKPLACE ACCIDENT','Hit a colleague with junk',()=>st('bonk'),1],
 ['shove','TEAM BUILDING','Shove a colleague 10 times',()=>st('shove'),10]];
/** something happened: count it. What a guest does counts on the host's card; todo is sent there twice a second */
export const todo={};export const tick=(k,n=1)=>{G.S.stat[k]=st(k)+n;if(!N.lead)todo[k]=(todo[k]||0)+n};
/** which ones were just earned? */
export const check=()=>AWARDS.filter(a=>!G.S.got[a[0]]&&a[3]()>=a[4]&&(G.S.got[a[0]]=1));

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

/* ---- the board ---- */
const{y:Y,h:HT,w:BW,z:ZL,x:F}=BOARD,INK='#e9e2cf',DIM='#77806f',GOLD='#f0b93a',TC=['#a9b0a4','#6fb7e8','#c58bf0','#f0b93a'];
const back=(g,w,h,title,right)=>{g.fillStyle='#20302a';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,240,200,.10)');q.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#c8961f';g.fillRect(0,0,w,h*.092);text(g,title,w*.018,h*.05,h*.062,'#201c14',{al:'left',ls:2});text(g,right,w*.982,h*.05,h*.056,'#201c14',{al:'right'})};
const R=touch?360:680,opt={r:R,back:null,t:0,screws:false,self:.30,rough:.6},mA=sign(F,Y,ZL[0],BW,HT,HP,()=>{},opt),mF=sign(F,Y,ZL[1],BW,HT,HP,()=>{},opt);
const medal=(g,x,y,r,on)=>{g.beginPath();for(let i=0;i<32;i++){const a=i/32*TAU,q=i%2?r:r*.88;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();if(on){const q=g.createRadialGradient(x-r*.3,y-r*.4,r*.1,x,y,r);q.addColorStop(0,'#ffe9a0');q.addColorStop(.6,GOLD);q.addColorStop(1,'#9a6a12');g.fillStyle=q}else g.fillStyle='#33423a';g.fill();g.fillStyle=on?'#6b4708':'#1d2822';g.beginPath();for(let i=0;i<10;i++){const a=-HP+i*Math.PI/5,q=i%2?r*.24:r*.56;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()};
let sig='';
export function drawAwards(){const S=G.S,s=AWARDS.map(a=>S.got[a[0]]?'x':Math.floor(a[3]()/a[4]*12)).join()+found();if(s===sig)return;sig=s;
 mA.redraw((g,w,h)=>{const n=AWARDS.filter(a=>S.got[a[0]]).length;back(g,w,h,'EMPLOYEE ACHIEVEMENTS',`${n} / ${AWARDS.length}`);const cw=w*.976/3,ch=h*.885/Math.ceil(AWARDS.length/3);AWARDS.forEach((a,i)=>{const x=w*.012+i%3*cw,y=h*.104+(i/3|0)*ch,on=!!S.got[a[0]],now=Math.min(a[4],a[3]());g.fillStyle=on?'rgba(240,185,58,.16)':'rgba(0,0,0,.24)';g.fillRect(x+4,y+4,cw-8,ch-8);medal(g,x+ch*.50,y+ch*.5,ch*.34,on);text(g,a[1],x+ch*.95,y+ch*.32,ch*.285,on?GOLD:INK,{al:'left',mw:cw-ch*1.1});text(g,a[2],x+ch*.95,y+ch*.60,ch*.215,on?INK:DIM,{al:'left',wt:500,mw:cw-ch*1.1});
   if(!on){g.fillStyle='#0f1713';g.fillRect(x+ch*.95,y+ch*.77,cw-ch*1.2,ch*.07);g.fillStyle='#8fae7c';g.fillRect(x+ch*.95,y+ch*.77,(cw-ch*1.2)*now/a[4],ch*.07)}else text(g,'DONE',x+ch*.95,y+ch*.81,ch*.17,'#8fae7c',{al:'left',ls:2})})});
 mF.redraw((g,w,h)=>{back(g,w,h,'NOT QUITE JUNK',`${found()} / ${FINDS.length}`);const nx=14,ny=10,cw=w*.976/nx,ch=h*.885/ny,z=Math.min(cw,ch)*.94;FINDS.forEach((f,i)=>{const x=w*.012+i%nx*cw,y=h*.104+(i/nx|0)*ch,on=!!S.found[f.key];g.fillStyle=on?'rgba(236,228,205,.20)':'rgba(0,0,0,.24)';g.fillRect(x+3,y+3,cw-6,ch-6);if(on){g.fillStyle=TC[f.tier];g.fillRect(x+3,y+ch-8,cw-6,5)}if(shots.c)g.drawImage(on?shots.c:shots.q,i%NX*TW,(i/NX|0)*TW,TW,TW,x+(cw-z)/2,y+(ch-z)/2,z,z)});
  const x=w*.012+6*cw+10,y=h*.104+9*ch;TIER.forEach((t,i)=>{g.fillStyle=TC[i];g.fillRect(x+i*cw*1.98,y+ch*.38,ch*.24,ch*.24);text(g,t.toUpperCase(),x+i*cw*1.98+ch*.36,y+ch*.52,ch*.25,INK,{al:'left',wt:600,mw:cw*1.55})})})}
