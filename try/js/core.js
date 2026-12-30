// Settings, renderer, asset loading, and the one lighting model every surface in the game shares.
import {N} from './net.js';
import * as THREE from 'three';
export {THREE};

/* ============ SETTINGS: tune the game here ============ */
export const QUOTA=1e6;
/* Crates. s: outer size, kg: weight when full, hold: seconds until the lid is off, tool: crowbar needed. What is inside is packed ahead of time by tools/cram.mjs */
export const TYPES=[
 {name:'Small crate',   s:[.62,.46,.46],kg:19,  hold:.42, tool:0},
 {name:'Crate',         s:[.98,.80,.76],kg:85,  hold:.5,tool:1},
 {name:'Heavy crate',   s:[1.5,1.3,1.2],kg:640, hold:.65,tool:2},
 {name:'Colossal crate',s:[2.3,2.3,1.9],kg:2900,hold:.8,tool:3},
 {name:'Container',     s:[2.4,2.55,6], kg:28000,hold:.9,tool:4}];
// upgrades, their prices and what has to come before what: js/tree.js
import {UP,node,shown,missing,price,CUBE,ROWS} from './tree.js';export {UP,node,shown,missing,CUBE,ROWS};
/** how many share the work, and what the next level costs them */
export const team=()=>N.on?Math.max(1,N.names.size):1,cost=u=>price(u,G.S.lv,team());
export const DEPTHS=[1.1,1.25,1.42,1.62,1.85,2.1,2.38,2.7,3.05,3.45,3.9,4.4];
/** the cart for every level: width, length and height of the load in metres */
export const CARTS=[null,[.70,1.06,.94],[1.36,1.06,.94],[1.36,1.52,.94],[1.36,1.52,1.44],[1.36,2.02,1.44],[1.36,2.50,1.44]];
/* ============ STATE ============ */
export const KEY='kvota-proto-1';
/** the copy for trying things out (the folder try/, or ?try at the end of the address): there is always money, and it saves in a place of its own */
export const TRY=/\/try\/(index\.html)?$/.test(location.pathname)||new URLSearchParams(location.search).has('try'),SAVE=KEY+(TRY?'-try':'');
export const fresh=()=>({count:0,cash:0,lv:Object.fromEntries(UP.map(u=>[u.key,0])),said:{},stat:{},got:{},clm:{},found:{},v:9});
export const G={S:fresh()};
try{const o=JSON.parse(localStorage.getItem(SAVE));if(o&&o.lv){o.lv={...fresh().lv,...o.lv};if(!o.v)o.lv.tool=Math.min(4,o.lv.tool+1);
 // version 3: many small steps instead of five big ones; keep what was bought
 if((o.v||0)<3){const L=o.lv;L.carry=[0,1,4,7,10][L.carry]??0;L.depth=[0,4,6,8,11][L.depth]??0;L.value=[0,1,3,6,9][L.value]??0;o.v=3}
 // version 5: nothing is counted several times any more; what was sold for that is gone
 if(o.v<5){for(const k of Object.keys(o.lv))if(!UP.some(u=>u.key===k))delete o.lv[k];o.v=5}
 // version 6: the press takes small crates without a wider throat
 if(o.v<6){o.lv.feed=Math.max(0,(o.lv.feed|0)-1);o.v=6}
 // version 7: nothing makes a piece worth more any more, money comes from achievements. What was bought for that is gone, and so is what it brought in; everything achieved so far can be collected
 if(o.v<7){for(const k of Object.keys(o.lv))if(!UP.some(u=>u.key===k))delete o.lv[k];o.cash=Math.max(0,Math.min(+o.cash||0,+o.count||0));o.clm={};o.v=7}
 // version 8: no sticky belt any more (the channel holds everything anyway) and no throwing arm (everybody throws well). Whoever has them gets the money back
 if(o.v<8){const L=o.lv;o.cash=(+o.cash||0)+(L.sticky?270000:0)+[0,120,540,2040,7340][Math.min(4,L.throw|0)];delete L.sticky;delete L.throw;o.v=8}
 // version 9: the cranes leave the containers alone (the owner's wish). Whoever has bought that gets the money back
 if(o.v<9){if(o.lv.tipper)o.cash=(+o.cash||0)+57000;delete o.lv.tipper;o.v=9}
 for(const k of['said','stat','got','clm','found'])o[k]??={};
 for(const u of UP)o.lv[u.key]=Math.max(0,Math.min(u.v.length-1,o.lv[u.key]|0));G.S=o}}catch{}
/** what the player likes: kept apart from the shift itself */
export const SET={mouse:1,vol:.8,say:1,mus:.7,fov:74};try{Object.assign(SET,JSON.parse(localStorage.getItem(KEY+'-set')||'{}'))}catch{}
export const saveSet=()=>{try{localStorage.setItem(KEY+'-set',JSON.stringify(SET))}catch{}};
/** the hall as it was left, beside the shift itself: a long text, so it is written only where the whole of it is known (keep in js/game.js) */
export const HALL=SAVE+'-hall';
export const save=()=>{if(N.guest)return;try{localStorage.setItem(SAVE,JSON.stringify(G.S))}catch{}};
export const val=k=>node(k).v[G.S.lv[k]];

/* ============ SMALL HELPERS ============ */
export const $=i=>document.getElementById(i);
export const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const fmt=n=>Math.floor(n).toLocaleString('en-US'),usd=n=>'$'+(n<1000&&Math.abs(n%1)>.004?n.toFixed(2):fmt(n));
/** short form for panels: $4.6M */
export const big=n=>n<1e6?usd(n):'$'+(n/(n<1e9?1e6:1e9)).toFixed(n<1e7||n>=1e9&&n<1e10?2:1)+(n<1e9?'M':'B');
export const HP=Math.PI/2,TAU=Math.PI*2;
// the level is built from a fixed seed: the baked light only fits this exact layout
let seed=20261224;/** things that were added later throw their own dice, so that the warehouse around them stays as it was */
export const aside=(n,f)=>{const s=seed;seed=n;try{return f()}finally{seed=s}};export const sr=(a=0,b=1)=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return a+((t^t>>>14)>>>0)/4294967296*(b-a)};

/* ============ RENDERER ============ */
export const touch=matchMedia('(pointer:coarse)').matches;if(touch)document.body.classList.add('touch');
export const ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:touch,powerPreference:'high-performance'});
ren.setPixelRatio(Math.min(devicePixelRatio,touch?1.25:1.5));
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;ren.shadowMap.autoUpdate=true;
ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.15;
export const scene=new THREE.Scene();scene.background=new THREE.Color(0x05070a);scene.fog=new THREE.FogExp2(0x1d2a38,.0205);
export const cam=new THREE.PerspectiveCamera(SET.fov,1,.05,95);cam.rotation.order='YXZ';scene.add(cam);

/* ============ LOADING ============ */
const LEVEL=['conc_c.jpg','conc_n.jpg','dirty_c.jpg','dirty_n.jpg','hangar_c.jpg','hangar_n.jpg','wall_c.jpg','wall_n.jpg','green_c.jpg','green_n.jpg','steel_c.webp','steel_n.jpg','rust_c.webp','rust_n.jpg','plate_c.jpg','plate_n.jpg','corr_c.jpg','corr_n.jpg','wood_c.jpg','wood_n.jpg','plank_c.jpg','plank_n.jpg','grate_c.webp','grate_n.jpg'];
export const T={};
let total=1,got=0;const tick=()=>{got++;const p=Math.round(got/total*100);$('go').textContent=`Loading ${p}%`;$('load').style.width=p+'%'};
const image=async(f,srgb,rep=true)=>{const i=new Image();i.src='assets/'+f;try{await i.decode()}catch{await new Promise(r=>setTimeout(r,400));i.src='assets/'+f+'?2';await i.decode()}
 let src=i;if(touch){const c=document.createElement('canvas');c.width=i.width/2;c.height=i.height/2;c.getContext('2d').drawImage(i,0,0,c.width,c.height);src=c}
 const t=new THREE.Texture(src);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.flipY=rep;t.needsUpdate=true;tick();return t};
const bin=async f=>{const r=await fetch((f==='bake.bin'?'try/':'')+'assets/'+f.replace('.bin','.b64.json'));if(!r.ok)throw Error('Missing file: '+f);const t=atob((await r.json())[0]),b=new Uint8Array(t.length);for(let i=0;i<b.length;i++)b[i]=t.charCodeAt(i);tick();return b.buffer};
export let geo,bake=null;const geoT=[];
{const j=await(await fetch('assets/geo.json')).json();geo=j;total=LEVEL.length+j.tex.length*3+6+3;const dec=await(await fetch('assets/decor.json')).json(),nd=j.tex.length,no=nd+dec.tex;total+=dec.tex*3+1;
 const jobs=LEVEL.map(async f=>{T[f.split('.')[0]]=await image(f,f.includes('_c'))});
 j.tex.forEach((_,i)=>{geoT[i]={};for(const k of['col','nor','arm'])jobs.push(image(`p${i}_${k}.webp`,k==='col',false).then(t=>{geoT[i][k]=t}))});
 // the furniture (tools/decor.json)
 for(let i=0;i<dec.tex;i++){geoT[nd+i]={};for(const k of['col','nor','arm'])jobs.push(image(`d${i}_${k}.webp`,k==='col',false).then(t=>{geoT[nd+i][k]=t}))}jobs.push(bin('decor.bin').then(b=>{geo.decBuf=b}));for(const L of Object.values(dec.props))for(const m of L){m.dec=1;m.t+=nd}Object.assign(j.props,dec.props);
 for(const k of['col','nor','arm'])jobs.push(image(`items_${k}.webp`,k==='col',false).then(t=>{T['items_'+k]=t}));
 for(const k of['col','nor','arm'])jobs.push(image(`finds_${k}.webp`,k==='col',false).then(t=>{T['finds_'+k]=t}));
 jobs.push((async()=>{const[a,b]=await Promise.all([fetch('assets/finds.json').then(r=>r.json()),bin('finds.bin')]);geo.finds=a.items;geo.findBuf=b})());
 jobs.push(bin('geo.bin').then(b=>{geo.buf=b}));for(const k of['bales','cram'])jobs.push(fetch(`assets/${k}.json`).then(r=>r.json()).then(b=>{geo[k]=b}));
 jobs.push((async()=>{try{if(location.search.includes('nobake'))throw 0;const h=await(await fetch('try/assets/bake.json')).json();bake={h,b:await bin('bake.bin')}}catch{tick()}})());
 // models of the owner's own (tools/own.mjs) take the place of ours: as long as the old one at its longest, standing in the same spot
 jobs.push((async()=>{try{const o=await(await fetch('assets/own.json')).json();T.posters=await Promise.all([...Array(o.posters||0)].map((_,i)=>image(`ownposter${i}.webp`,true,false)));if(!o.tex)return;geo.own=o;geo.ownBuf=await bin('own.bin');const n=no;await Promise.all([...Array(o.tex)].map(async(_,i)=>{geoT[n+i]={};for(const k of['col','nor','arm'])geoT[n+i][k]=await image(`own${i}_${k}.webp`,k==='col',false)}))}catch(e){console.warn('own models',e);geo.own=null}})());
 await Promise.all(jobs);
 const box=L=>[0,1,2].map(k=>[Math.min(...L.map(m=>m.min[k])),Math.max(...L.map(m=>m.max[k]))]);
 for(const[name,L]of Object.entries(geo.own?.props||{})){const a=box(L),b=geo.props[name]&&box(geo.props[name]),len=q=>Math.max(...q.map(v=>v[1]-v[0])),s=b?len(b)/len(a):1,c=(q,k)=>k===1?q[1][0]:(q[k][0]+q[k][1])/2;for(const m of L){m.own=1;m.t+=no;if(b)for(let k=0;k<3;k++)for(const e of[m.min,m.max])e[k]=(e[k]-c(a,k))*s+c(b,k)}geo.props[name]=L}}
// quantised mesh -> BufferGeometry
export const meshGeo=(m,buf=m.own?geo.ownBuf:m.dec?geo.decBuf:geo.buf)=>{const g=new THREE.BufferGeometry(),P=new Uint16Array(buf,m.p,m.n*3),N=new Int16Array(buf,m.nn,m.n*3),U=new Uint16Array(buf,m.u,m.n*2),p=new Float32Array(m.n*3),n=new Float32Array(m.n*3),u=new Float32Array(m.n*2);
 for(let i=0;i<m.n*3;i++){const k=i%3;p[i]=m.min[k]+P[i]/65535*(m.max[k]-m.min[k]);n[i]=N[i]/32767}for(let i=0;i<m.n*2;i++){const k=i%2;u[i]=m.umin[k]+U[i]/65535*(m.umax[k]-m.umin[k])}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(m.x,m.x+m.i*2)),1));return g};

/* ============ LIGHTING ============
 Bounced light is path traced ahead of time (tools/bake.cpp): a lightmap for floors, walls and ceilings,
 and a 3D grid of light probes for everything else, moving things included. Reflections come from two box-projected cube maps. */
const HF=THREE.DataUtils.toHalfFloat,V3=(...a)=>new THREE.Vector3(...a);
/* The hall's lamps are worked out in the shader. Their shadows come from a height map of the stock (hgt), which changes as crates go;
   the two lamps nearest to the player are swapped, softly, for lights with a sharp shadow map (lampK says how much of each lamp is left here). */
export const LAMPS=[],MAXL=20,HM={x:-66,z:-22,w:660,h:440,s:.1,top:7};
export const hgtData=new Uint16Array(HM.w*HM.h),hgt=new THREE.DataTexture(hgtData,HM.w,HM.h,THREE.RedFormat,THREE.HalfFloatType);hgt.magFilter=THREE.LinearFilter;hgt.minFilter=(hgt.generateMipmaps=ren.extensions.has('EXT_color_buffer_float'))?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;hgt.needsUpdate=true;
export const LAMP={ang:1.06,pen:.92,dist:19,decay:1.35,col:new THREE.Color(0xffd6a4)};
export const U={vA:{value:null},vB:{value:null},lmT:{value:null},envA:{value:null},envB:{value:null},giK:{value:1.1},aMin:{value:V3(-66,-1,-22)},aDim:{value:V3(1,1,1)},bMin:{value:V3(0,-5,-9)},bDim:{value:V3(1,1,1)},cel:{value:new THREE.Vector2(1,.5)},eRef:{value:.6},time:{value:0},
 /* the channel of the belts (js/belt.js): half its width, is there one in the left, in the right aisle. A material with CUT is not drawn there */
 cutU:{value:V3(0,0,0)},lampP:{value:Array.from({length:MAXL},()=>new THREE.Vector4(0,-99,0,0))},lampK:{value:new Float32Array(MAXL).fill(1)},lampC:{value:LAMP.col},hT:{value:hgt}};
const vol3=(d,x,y,z)=>{const t=new THREE.Data3DTexture(d,x,y,z*3);t.format=THREE.RGBAFormat;t.type=THREE.HalfFloatType;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t};
if(bake){const h=bake.h;h.vol.forEach((v,i)=>{U[i?'vB':'vA'].value=vol3(new Uint16Array(bake.b,v.off,v.n[0]*v.n[1]*v.n[2]*12),...v.n);U[i?'bMin':'aMin'].value.set(...v.min);U[i?'bDim':'aDim'].value.set(...v.n);U.cel.value.setComponent(i,v.cell)});U.eRef.value=h.eref;
 const l=new THREE.DataTexture(new Uint32Array(bake.b,h.lm.off,h.lm.w*h.lm.h),h.lm.w,h.lm.h,THREE.RGBFormat,THREE.UnsignedInt5999Type);l.internalFormat='RGB9_E5';l.minFilter=l.magFilter=THREE.LinearFilter;l.generateMipmaps=false;l.needsUpdate=true;U.lmT.value=l}
else{const a=HF(0),w=HF(.22),d=new Uint16Array(96);for(let i=0;i<24;i++)d.set([a,a,a,w],i*4);U.vA.value=U.vB.value=vol3(d,2,2,2);U.aDim.value.set(2,2,2);U.bDim.value.set(2,2,2);U.cel.value.set(40,20);const t=new THREE.DataTexture(new Uint16Array([w,w,w,w]),1,1,THREE.RGBAFormat,THREE.HalfFloatType);t.needsUpdate=true;U.lmT.value=t}
/** the channel of the conveyor belts, below the floor: how deep the rubber lies (about the height of a small crate), where it begins and ends; the side aisles, where their belts turn, the middle of the turn. All belts are equally wide (the owner's wish) */
export const DITCH={y:-.46,x0:-62,x1:5.54,zs:11.1,xc:-5.15,r:.98};
const HEAD=`
varying vec3 vW;uniform highp sampler3D vA,vB;uniform sampler2D lmT,hT;uniform vec3 aMin,aDim,bMin,bDim,lampC;uniform vec2 cel;uniform float eRef,giK,time;uniform vec3 cutU;uniform vec4 lampP[NL];uniform float lampK[NL];
#ifdef USE_ENVMAP
uniform samplerCube envB;
#endif
#ifdef LM
varying vec2 vL;
#endif
#ifdef CUT
bool cutF(vec3 p){if(cutU.x<=0.||p.x<${DITCH.x0.toFixed(2)}||p.x>${DITCH.x1.toFixed(2)}||p.y<${(DITCH.y-.12).toFixed(2)})return false;float z=abs(p.z);if(z<cutU.x)return true;if((p.z<0.?cutU.y:cutU.z)<=0.||z>${DITCH.zs.toFixed(2)}+cutU.x||p.x>${DITCH.xc.toFixed(2)}+cutU.x)return false;
 float cx=p.x-(${(DITCH.xc-DITCH.r).toFixed(2)}),cz=z-${(DITCH.zs-DITCH.r).toFixed(2)};return cx<0.?abs(z-${DITCH.zs.toFixed(2)})<cutU.x:cz<0.?abs(p.x-(${DITCH.xc}))<cutU.x:abs(length(vec2(cx,cz))-${DITCH.r})<cutU.x;}
#endif
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z);}
float fb(vec2 p){return vn(p)*.52+vn(p*2.13+7.1)*.27+vn(p*4.37+3.7)*.14+vn(p*9.1)*.07;}
float fb3(vec3 p){return vn3(p)*.55+vn3(p*2.3+5.2)*.29+vn3(p*5.1+1.7)*.16;}
vec3 giS(highp sampler3D v,vec3 p,vec3 n,vec3 mn,vec3 dm,float c){vec3 q=clamp((p+n*c*.42-mn)/c+.5,vec3(.5),dm-.5)/dm;float z=q.z/3.;vec4 r=texture(v,vec3(q.xy,z)),g=texture(v,vec3(q.xy,z+1./3.)),b=texture(v,vec3(q.xy,z+2./3.));return max(vec3(r.w+dot(r.xyz,n),g.w+dot(g.xyz,n),b.w+dot(b.xyz,n)),0.);}
vec3 giVol(vec3 p,vec3 n){return p.x<0.?giS(vA,p,n,aMin,aDim,cel.x):giS(vB,p,n,bMin,bDim,cel.y);}
vec3 boxP(vec3 r){bool a=vW.x<.05;vec3 mn=a?vec3(-66.,0.,-22.):vec3(.2,0.,-9.),mx=a?vec3(-.2,11.,22.):vec3(15.,5.6,9.),c=a?vec3(-6.,2.6,0.):vec3(3.9,2.2,-.6);vec3 k=max((mx-vW)/r,(mn-vW)/r);float t=min(min(k.x,k.y),k.z);return vW+r*max(t,0.)-c;}
float hs(vec3 p,vec3 q){if(p.y<.02)p.y=.02;/* the picture of the heights knows no channel */vec3 d=q-p;float te=min(1.,(HTOP-p.y)/d.y),r=1.;if(te<=0.)return 1.;float n=clamp(ceil(length(d.xz)*te/(HST*(1.+.07*distance(p,cameraPosition)))),3.,HSN),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float lo=log2(max(1.,length(d.xz)*te/n*13.));for(float k=0.;k<n;k++){float t=te*(k+.45+.18*j)/n;vec3 w=p+d*t;r=min(r,1.-smoothstep(-.04,.14+.9*t,textureLod(hT,(w.xz-aMin.xz)/vec2(HSX,HSZ),lo*min(1.,.35+k*.35)).r-w.y));if(r<.02)break;}return r;}
mat3 tbnUV(vec3 e,vec3 n,vec2 uv){vec3 a=dFdx(e),b=dFdy(e);vec2 s=dFdx(uv),t=dFdy(uv);vec3 p=cross(b,n),q=cross(n,a);vec3 T=p*s.x+q*t.x,B=p*s.y+q*t.y;float d=max(dot(T,T),dot(B,B));float k=d==0.?0.:inversesqrt(d);return mat3(T*k,B*k,n);}
vec3 nrm(vec4 t){vec2 p=t.rg*2.-1.;return vec3(p,sqrt(max(0.,1.-dot(p,p))));}
`;
/** Attach the shared lighting to a material. o.lm: uses the lightmap; o.frag: extra GLSL {pars,map,normal,rough,metal,emis} */
export function lit(m,o={}){m.defines={...m.defines,NL:MAXL,HSN:touch?'8.':'16.',HST:touch?'.8':'.38',HTOP:HM.top.toFixed(2),HSX:(HM.w*HM.s).toFixed(2),HSZ:(HM.h*HM.s).toFixed(2),LD:LAMP.dist.toFixed(2),LDC:LAMP.decay.toFixed(2),LC0:Math.cos(LAMP.ang).toFixed(4),LC1:Math.cos(LAMP.ang*(1-LAMP.pen)).toFixed(4),...(o.lm?{LM:''}:{}),...(o.frag?{USE_UV:''}:{}),...o.defines};const f=o.frag||{};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.uniforms);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;\n#ifdef LM\nattribute vec2 lm;varying vec2 vL;\n#endif'+(f.vpars||''))
   .replace('#include <project_vertex>',`#include <project_vertex>
   vec4 wq=vec4(transformed,1.);
   #ifdef USE_BATCHING
    wq=batchingMatrix*wq;
   #endif
   #ifdef USE_INSTANCING
    wq=instanceMatrix*wq;
   #endif
   vW=(modelMatrix*wq).xyz;
   #ifdef LM
    vL=lm;
   #endif
   ${f.vert||''}`);
  let q=s.fragmentShader.replace('#include <common>','#include <common>'+HEAD+(f.pars||''))
   .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n#ifdef CUT\nif(cutF(vW))discard;\n#endif')
   .replace('#include <envmap_physical_pars_fragment>',THREE.ShaderChunk.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );','reflectVec=boxP(reflectVec);vec4 envMapColor = vW.x<.05?textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) ):textureLod( envB, envMapRotation * reflectVec, roughnessToMip( roughness ) );'))
   .replace('#include <lights_fragment_begin>',`float mr0=material.roughness;material.roughness=max(mr0,.24);
#include <lights_fragment_begin>
   if(vW.x<0.){vec3 gN=normalize(cross(dFdx(vW),dFdy(vW)));gN*=sign(dot(gN,cameraPosition-vW));vec3 wN=transformDirectionByInverseViewMatrix(geometryNormal,viewMatrix);
    for(int i=0;i<NL;i++){vec4 L=lampP[i];vec3 v=L.xyz-vW;float d2=dot(v,v);if(d2>LD*LD||v.y<=0.||L.w*lampK[i]<=0.)continue;float d=sqrt(d2);v/=d;if(dot(v,wN)<=0.)continue;
     float q=d/LD,a=L.w*lampK[i]*smoothstep(LC0,LC1,v.y)/max(pow(d,LDC),.01);q*=q;q=saturate(1.-q*q);a=a*q*q-.012;if(a<=0.)continue;a*=hs(vW+gN*.17+vec3(0.,.03,0.),L.xyz);if(a<.004)continue;
     directLight.color=lampC*a;directLight.direction=normalize((viewMatrix*vec4(v,0.)).xyz);directLight.visible=true;RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}}
   material.roughness=mr0;`)
   .replace('#include <lights_fragment_maps>',`
   #ifdef LM
    vec3 gI=texture2D(lmT,vL).rgb;
   #else
    vec3 gI=giVol(vW,transformDirectionByInverseViewMatrix(normal,viewMatrix));
   #endif
   irradiance=gI*giK*${(o.gi??1).toFixed(2)};
   #if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
    float sO=min(dot(gI,vec3(.3,.5,.2))/eRef,1.5);
    radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*sO;
    #ifdef USE_CLEARCOAT
     clearcoatRadiance+=getIBLRadiance(geometryViewDir,geometryClearcoatNormal,material.clearcoatRoughness)*sO;
    #endif
   #endif`);
  if(f.map)q=q.replace('#include <map_fragment>',f.map);if(f.color!=null)q=q.replace('#include <color_fragment>',f.color);if(f.rough)q=q.replace('#include <roughnessmap_fragment>',f.rough);if(f.metal)q=q.replace('#include <metalnessmap_fragment>',f.metal);if(f.normal)q=q.replace('#include <normal_fragment_maps>',f.normal);if(f.emis)q=q.replace('#include <emissivemap_fragment>',f.emis);
  s.fragmentShader=q};
 m.customProgramCacheKey=()=>JSON.stringify([o.lm,o.gi,f,o.defines]);m.userData.alb=o.alb||[.4,.4,.4];m.userData.lit=true;return m}

const S1='\nuniform sampler2D tA,nA,tB,nB;',std=(o,c={})=>new THREE.MeshStandardMaterial({roughness:1,metalness:0,...c});
const Ux=(a,b,x={})=>({tA:{value:T[a+'_c']},nA:{value:T[a+'_n']},...(b?{tB:{value:T[b+'_c']},nB:{value:T[b+'_n']}}:{}),...x});
const NRM='normal=normalize(tbnUV(-vViewPosition,normal,vUv)*sN);',RGH='float roughnessFactor=clamp(sR,.03,1.);';

/** Floors: two scans blended, slab joints, damp patches, tyre-worn lanes */
export const floorMat=(a,b,o)=>lit(std(),{lm:1,alb:o.alb,uniforms:Ux(a,b,{pud:{value:o.pud},jx:{value:new THREE.Vector4(...o.joint)},tint:{value:new THREE.Color(...o.tint)}}),frag:{pars:S1+'uniform float pud;uniform vec4 jx;uniform vec3 tint;float sR;vec3 sN;',
 map:`{vec2 p=vW.xz,u=p/3.,w=mat2(.8,.6,-.6,.8)*p/3.1+.37;vec4 a=texture2D(tA,u),b=texture2D(tB,w),an=texture2D(nA,u),bn=texture2D(nB,w);
  float n=fb(p*.31+4.),k=smoothstep(.40,.62,fb(p*.62+11.)+(a.g-b.g)*.35)*.85;vec3 c=mix(a.rgb,b.rgb,k)*tint;sN=mix(nrm(an),nrm(bn),k);sR=mix(an.b,bn.b,k)*.92+.06;
  c*=.72+.56*n;float st=smoothstep(.60,.74,fb(p*1.35+31.));c*=1.-.34*st;sR-=.12*st;
  float lane=smoothstep(1.5,.6,abs(abs(p.y)-.62))*step(p.x,0.);float sc=fb(vec2(p.x*.7,p.y*9.));c*=1.-.16*lane*smoothstep(.4,.7,sc);sR-=.10*lane;
  vec2 q=abs(fract((p-jx.xy)/jx.zw+.5)-.5)*jx.zw;float jd=min(q.x,q.y)+(fb(p*7.)-.5)*.006,aw=fwidth(p.x)+fwidth(p.y);float j=smoothstep(.007+aw,.004,jd)*min(1.,.02/aw),jb=smoothstep(.09,.0,jd);c*=1.-.72*j;c*=1.-.14*jb;sR=mix(sR,.95,j);
  float pd=smoothstep(.0,.035,fb(p*.55+pud)+.12*fb(p*2.6)-.735);pd*=1.-.6*j;c*=1.-.42*pd;sR=mix(sR,.045,pd);sN=normalize(mix(sN,vec3(0,0,1),pd*.97));float rim=pd*(1.-pd)*4.;c*=1.-.12*rim;
  diffuseColor.rgb=c;}`,rough:RGH,normal:NRM}});

/** Walls: board-marked concrete above, peeling green paint below, grime at the foot, water streaks from the top */
export const wallMat=(o)=>lit(std(),{lm:o.lm,alb:o.alb||[.42,.4,.36],uniforms:Ux('wall','green',{dado:{value:o.dado||0},pt:{value:new THREE.Color(...(o.paint||[1,1,1]))},topY:{value:o.top||6}}),frag:{pars:S1+'uniform float dado,topY;uniform vec3 pt;float sR;vec3 sN;',
 map:`{vec2 p=vUv,u=p/2.71;vec4 a=texture2D(tA,u),an=texture2D(nA,u);float n=fb(p*.42+2.);vec3 c=a.rgb*(.74+.5*n);sN=nrm(an);sR=an.b;
  float s=vn(vec2(p.x*5.5,p.y*.22+9.))*.6+vn(vec2(p.x*17.,p.y*.4))*.4,str=smoothstep(.56,.86,s)*smoothstep(topY-4.2,topY,vW.y+1.2*fb(p));c*=1.-.42*str;c=mix(c,c*vec3(1.05,.93,.76),str*.8);
  if(dado>0.){vec2 w=p/2.05+vec2(.21,.13);vec4 b=texture2D(tB,w),bn=texture2D(nB,w);float e=vW.y-dado+(fb(p*2.6)-.5)*.035+(b.r-.35)*.05,k=smoothstep(.012,-.012,e),q=smoothstep(.40,.50,b.r+b.b*.2)*1.;
   float bare=smoothstep(.13,.02,abs(vn(p*.8+3.)-.0))*0.+smoothstep(.72,.78,fb(p*.9+21.))*smoothstep(.2,.9,dado-vW.y+.6);
   vec3 g=b.rgb*mix(pt,vec3(.95,.92,.85),q)*(.8+.35*n);k*=1.-bare;c=mix(c*mix(1.,.86,step(e,0.)),g,k);sN=mix(sN,nrm(bn),k);sR=mix(sR,bn.b*.62+q*.25,k);
   c*=1.-.5*smoothstep(.022,.0,abs(e+.004))*k*.6;}
  float f=vW.y+(fb(p*3.1)-.5)*.35;c*=1.-.55*smoothstep(.42,.0,f);c*=1.-.25*smoothstep(1.1,.2,f)*fb(p*1.7);sR=mix(sR,.95,smoothstep(.5,0.,f)*.6);
  diffuseColor.rgb=c;}`,rough:RGH,normal:NRM}});

/** Painted steel in any colour. wear 0..1 mixes in the heavily rusted scan; stripe>0 paints hazard stripes of that pitch */
const paints=new Map();
export const paint=(col,{wear=.28,stripe=0,metal=.0,gloss=1,wide=0}={})=>{const k=[col,wear,stripe,metal,gloss,wide].join();if(paints.has(k))return paints.get(k);const c=new THREE.Color(col);
 const m=lit(std({}, {color:c}),{alb:stripe?[.3,.22,.05]:[c.r*.8,c.g*.8,c.b*.8],uniforms:Ux('steel','rust',{wear:{value:wear},stp:{value:stripe},mt:{value:metal},gl:{value:gloss}}),frag:{pars:S1+'uniform float wear,stp,mt,gl;float sR,sM;vec3 sN;',
 map:`{vec2 u=vUv/.9,w=vUv/1.7+.31;vec4 a=texture2D(tA,u),b=texture2D(tB,w),an=texture2D(nA,u),bn=texture2D(nB,w);float pa=a.a*2.-1.,pb=b.a*2.-1.;
  float n=fb3(vW*1.9+3.)*.62+fb3(vW*8.)*.38,k=smoothstep(.78-wear*.62,.86-wear*.62,n);vec3 tn=diffuse;
  if(stp>0.){float s=(vUv.x+vUv.y)/stp,aw=fwidth(s);tn=mix(vec3(.62,.36,.02),vec3(.018,.018,.02),smoothstep(.25-aw,.25+aw,abs(fract(s)-.5)));}
  vec3 bare=mix(vec3(.23,.22,.21),b.rgb*vec3(.62,.60,.62),.7);vec3 A=mix(a.rgb,a.rgb*tn*1.22,pa),B=mix(bare,b.rgb*tn*1.15,pb);
  float chip=smoothstep(.60,.66,fb3(vW*23.)*.5+n*.5+wear*.12);A=mix(A,vec3(.17,.155,.14),chip*.75);
  vec3 c=mix(A,B,k*(1.-pb*.6));float dust=fb3(vW*.9+9.);c*=.78+.40*dust;c=mix(c,vec3(.15,.13,.105),smoothstep(.35,.0,vW.y)*step(0.,vW.y)*.35);
  sN=normalize(mix(nrm(an),nrm(bn),k)*vec3(.8,.8,1.));sR=mix(mix(.62,.40,gl)+an.b*.22-dust*.10,mix(.82,.5,pb),k)+chip*.12;sM=mix(mt,.12,k*(1.-pb));sM=mix(sM,.55,chip*.8);diffuseColor.rgb=c;}`,rough:RGH,metal:'float metalnessFactor=sM;',normal:NRM}});
 paints.set(k,m);return m};

/** One scan: diamond plate, corrugated sheet, wood, cardboard, grating */
export const one=(t,size,{tint=0xffffff,metal=0,rough=1,alb,lm,o={},ns=1,side,inst}={})=>lit(std({}, {color:tint,side:side??THREE.FrontSide,...o}),{lm,alb:alb||[.3,.28,.25],uniforms:Ux(t),frag:{pars:S1.replace(',tB,nB','')+'float sR,sM;vec3 sN;',
 map:`{vec2 u=vUv/float(${size.toFixed(3)});vec4 a=texture2D(tA,u),an=texture2D(nA,u);float n=fb3(vW*1.3+2.);sN=normalize(nrm(an)*vec3(${ns.toFixed(2)},${ns.toFixed(2)},1.));sR=an.b*${rough.toFixed(2)}+(n-.5)*.18;sM=${metal.toFixed(2)};diffuseColor.rgb*=a.rgb*(.78+.44*n);${t==='grate'?'float sl=a.a*2.-1.;sM*=sl;diffuseColor.rgb*=mix(.25,1.,sl);':''}}`,rough:RGH,metal:'float metalnessFactor=sM;',normal:NRM}});
/** Plain material (rubber, plastic, printed sheet) with a little surface noise */
export const plain=(col,rough=.7,o={},alb)=>{const c=new THREE.Color(col);return lit(new THREE.MeshStandardMaterial({color:c,roughness:rough,...o}),{alb:alb||[c.r,c.g,c.b],frag:{map:`#include <map_fragment>
 float pn=fb3(vW*2.6);diffuseColor.rgb*=.86+.28*pn;`,rough:'#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor+(pn-.5)*.25,.04,1.);'}})};
/** Material of a scanned prop */
const pm=[];export const propMat=i=>pm[i]??=lit(new THREE.MeshStandardMaterial({map:geoT[i].col,normalMap:geoT[i].nor,roughnessMap:geoT[i].arm,metalnessMap:geoT[i].arm,roughness:1,metalness:1}),{alb:[.3,.27,.24],frag:{map:'#include <map_fragment>\n float pao=texture2D(roughnessMap,vRoughnessMapUv).r;diffuseColor.rgb*=.45+.55*pao;'}});
