// Poly Haven (CC0) sources -> compact game assets.  node tools/pack.mjs <models dir> <out dir>
// geo.json + geo.bin: quantised meshes;  items_*.webp: one shared atlas for every junk item;  p_*.webp: textures of the props
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptSimplifier as MS} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
const [src,out]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});await MS.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
// junk: [key, model, node filter, display name, sound, longest side in metres, density, {all: keep glass too}]
const ITEMS=JSON.parse(fs.readFileSync(process.env.ITEMS||new URL('items.json',import.meta.url)));
// props: name: [model, node filter, triangles, texture px, options]
// FINDS=1: the special finds instead: bigger cells, finer meshes, no props, files called finds*  (ITEMS=tools/finds.json FINDS=1 node tools/pack.mjs <models> <out>)
const FD=!!process.env.FINDS,NAME=FD?'finds':'items';
const PROPS=FD?{}:{lamp:['hanging_industrial_lamp',0,2600,512],ext:['korean_fire_extinguisher_01',0,3500,512,{mat:'body',cutBelow:.148}],
 barrelR:['Barrel_01',0,1600,1024],barrelB:['barrel_03',0,1473,1024],power:['power_box_01',0,5000,512],util1:['utility_box_01',0,3500,512],util2:['utility_box_02',0,4500,1024],
 cam:['security_camera_01',0,3000,512],alarm:['fire_alarm',0,1600,256],wet:['WetFloorSign_01',0,228,512],truck:['hand_truck',0,5000,512],chest:['metal_tool_chest',0,6000,512],
 bag:['trashbag',0,2200,512],crate:['wooden_crate_01',0,2400,512],comp:['old_military_compressor',0,11000,1024],
 can:['metal_trash_can',/rust/,4000,512,{mat:'rust'}],pcrate:['plastic_crate_01',0,3500,512],cart:['tool_cart',0,7000,1024],
 crowbar:['crowbar_01',0,1500,512],gen:['portable_generator',0,7000,512],

 pipe1:['modular_industrial_pipes_01',/pipe01$/,600,1024],pipe2:['modular_industrial_pipes_01',/pipe02$/,648,1024],pipeS:['modular_industrial_pipes_01',/pipe03$/,984,1024],pipeU:['modular_industrial_pipes_01',/pipe05$/,984,1024],pipeL:['modular_industrial_pipes_01',/pipe04$/,840,1024],pipeT:['modular_industrial_pipes_01',/pipe06$/,1000,1024],pipeX:['modular_industrial_pipes_01',/pipe07$/,1200,1024],pipeV:['modular_industrial_pipes_01',/pipe08$/,4200,1024],
 duct:['modular_airduct_circular_01',/circular_triple$/,512,768],ductB:['modular_airduct_circular_01',/circular_bend_half$/,514,768],ductF:['modular_airduct_circular_01',/circular_fan$/,2600,768],ductH:['modular_airduct_circular_01',/circular_brace$/,740,768]};
const cache={},load=async m=>cache[m]??=await io.read(`${src}/${m}/${m}.gltf`);
const mul=(m,x,y,z,w)=>[m[0]*x+m[4]*y+m[8]*z+m[12]*w,m[1]*x+m[5]*y+m[9]*z+m[13]*w,m[2]*x+m[6]*y+m[10]*z+m[14]*w];
async function gather(model,filter,o={}){const d=await load(model),groups=new Map();
 for(const n of d.getRoot().listNodes()){const me=n.getMesh();if(!me)continue;if(filter&&!new RegExp(filter).test(n.getName()))continue;const M=n.getWorldMatrix();
  for(const p of me.listPrimitives()){const mt=p.getMaterial();if(!o.all&&(mt.getAlphaMode()!=='OPAQUE'||mt.getExtension('KHR_materials_transmission')||!mt.getBaseColorTexture()&&!o.plain))continue;if(o.mat&&!mt.getName().includes(o.mat))continue;
   const P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),U=p.getAttribute('TEXCOORD_0'),I=p.getIndices();if(!groups.has(mt))groups.set(mt,{mt,pos:[],nor:[],uv:[],idx:[]});const g=groups.get(mt),b=g.pos.length/3,e=[];
   for(let i=0;i<P.getCount();i++){g.pos.push(...mul(M,...P.getElement(i,e),1));const q=mul(M,...N.getElement(i,e),0),l=Math.hypot(...q)||1;g.nor.push(q[0]/l,q[1]/l,q[2]/l);if(U)U.getElement(i,e);else e[0]=e[1]=.5;g.uv.push(e[0],e[1])}
   for(let i=0;i<I.getCount();i+=3){const t=[0,1,2].map(k=>b+I.getScalar(i+k));if(o.cutBelow!=null&&t.every(v=>g.pos[v*3+1]<o.cutBelow))continue;g.idx.push(...t)}}}
 return[...groups.values()].sort((a,b)=>b.idx.length-a.idx.length)}
function simp(g,target){const P=new Float32Array(g.pos),n=g.idx.length/3;let I=new Uint32Array(g.idx);if(n>target){const at=new Float32Array(P.length/3*5);for(let i=0;i<P.length/3;i++){at.set(g.nor.slice(i*3,i*3+3),i*5);at.set(g.uv.slice(i*2,i*2+2),i*5+3)}
  I=MS.simplifyWithAttributes(I,P,3,at,5,[.5,.5,.5,1,1],null,Math.floor(target)*3,1,[])[0];if(I.length/3>target*1.35)I=MS.simplifySloppy(I,P,3,null,Math.floor(target)*3,1)[0]}
 const map=new Map(),r={pos:[],nor:[],uv:[],idx:[]};for(const v of I){let k=map.get(v);if(k==null){k=map.size;map.set(v,k);r.pos.push(P[v*3],P[v*3+1],P[v*3+2]);r.nor.push(...g.nor.slice(v*3,v*3+3));r.uv.push(g.uv[v*2],g.uv[v*2+1])}r.idx.push(k)}return r}
const chunks=[];let off=0;const push=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),o=off;chunks.push(b);off+=b.length;const pad=(4-off%4)%4;if(pad){chunks.push(Buffer.alloc(pad));off+=pad}return o};
function store(g){const n=g.pos.length/3,mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9],um=[1e9,1e9],ux=[-1e9,-1e9];g.pos.forEach((v,i)=>{mn[i%3]=Math.min(mn[i%3],v);mx[i%3]=Math.max(mx[i%3],v)});g.uv.forEach((v,i)=>{um[i%2]=Math.min(um[i%2],v);ux[i%2]=Math.max(ux[i%2],v)});
 const r=v=>+v.toFixed(5);return{n,i:g.idx.length,min:mn.map(r),max:mx.map(r),umin:um.map(r),umax:ux.map(r),p:push(Uint16Array.from(g.pos,(v,i)=>(v-mn[i%3])/(mx[i%3]-mn[i%3]||1)*65535)),nn:push(Int16Array.from(g.nor,v=>Math.max(-1,Math.min(1,v))*32767)),u:push(Uint16Array.from(g.uv,(v,i)=>(v-um[i%2])/(ux[i%2]-um[i%2]||1)*65535)),x:push(Uint16Array.from(g.idx))}}
const texs=mt=>[mt.getBaseColorTexture(),mt.getNormalTexture(),mt.getMetallicRoughnessTexture()].map(t=>t&&Buffer.from(t.getImage()));
const J={items:[],props:{},tex:[]};
// --- junk atlas. Small things get a 256 px cell, the rest 384. A cell only holds the part of the texture its object really uses
const AW=FD?3072:3840,PADC=4,lay=[[],[],[]],cells=[],area=g=>{let a=0;const P=g.pos;for(let i=0;i<g.idx.length;i+=3){const[x,y,z]=g.idx.slice(i,i+3).map(v=>v*3),u=[0,1,2].map(k=>P[y+k]-P[x+k]),w=[0,1,2].map(k=>P[z+k]-P[x+k]);a+=Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])}return a};
const cellOf=it=>FD?512:it[5]<=.26?256:384,order=[...ITEMS.keys()].sort((a,b)=>cellOf(ITEMS[b])-cellOf(ITEMS[a])||a-b);let cx=0,cy=0,rowH=0;for(const k of order){const c=cellOf(ITEMS[k]);if(cx+c>AW||rowH&&rowH!==c){cx=0;cy+=rowH;rowH=0}cells[k]=[cx,cy,c];cx+=c;rowH=c}const AH=cy+rowH;
const RES=[1,.75,.5],ES={};
for(const[k,it]of ITEMS.entries()){const[key,model,filter,name,snd,size,dens,o]=it;let G=await gather(model,filter,o);if(o?.zup)for(const g of G)for(const A of[g.pos,g.nor])for(let i=0;i<A.length;i+=3){const y=A[i+1];A[i+1]=A[i+2];A[i+2]=-y}if(!G.length){console.log('EMPTY',key);J.items.push(null);continue}
 const ar=G.map(area),A=ar.reduce((a,b)=>a+b);G=G.filter((g,i)=>ar[i]>A*(FD?.003:.008)).slice(0,FD?9:4);const nT=G.reduce((s,g)=>s+g.idx.length/3,0),[X,Y,C]=cells[k],div=G.length===1?[1,1]:G.length===2?[2,1]:G.length<5?[2,2]:[4,4],W=C/div[0],H=C/div[1];let warn='';
 const mk=t=>{const r={pos:[],nor:[],uv:[],idx:[]};G.forEach((g,gi)=>{const q=simp(g,Math.max(12,t*g.idx.length/3/nT)),b=r.pos.length/3;q.gi=gi;r.pos=r.pos.concat(q.pos);r.nor=r.nor.concat(q.nor);r.idx=r.idx.concat(q.idx.map(v=>v+b));const[u0,v0,su,sv]=g.crop,ox=X+(gi%div[0])*W,oy=Y+(gi/div[0]|0)*H;for(let i=0;i<q.uv.length;i+=2)r.uv.push((ox+PADC+(q.uv[i]-u0)/su*(W-2*PADC))/AW,(oy+PADC+(q.uv[i+1]-v0)/sv*(H-2*PADC))/AH)});return r};
 for(const g of G){// whole-tile shifts first, then the used rectangle
  const used=new Set(g.idx);let a=[1e9,1e9],b=[-1e9,-1e9];for(const v of used)for(const c of[0,1]){a[c]=Math.min(a[c],g.uv[v*2+c]);b[c]=Math.max(b[c],g.uv[v*2+c])}const sh=[0,1].map(c=>Math.floor(a[c]+1e-3));for(let i=0;i<g.uv.length;i++)g.uv[i]-=sh[i%2];a=a.map((v,c)=>v-sh[c]);b=b.map((v,c)=>v-sh[c]);if(b[0]>1.02||b[1]>1.02){warn+=` TILED ${b.map(v=>v.toFixed(1))}`;g.tile=[Math.ceil(b[0]-.02),Math.ceil(b[1]-.02)]}
  const m=.006,L=g.tile||[1,1];g.crop=[0,1].flatMap(c=>[Math.max(0,a[c]-m)]).concat([0,1].map(c=>Math.min(L[c],b[c]+m)-Math.max(0,a[c]-m)))}
 const hi=mk(FD?o?.tris||6500:it[5]<=.26?1000:1500),lo=mk(FD?o?.lo||2600:280),xs=mk(70),mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];hi.pos.forEach((v,i)=>{mn[i%3]=Math.min(mn[i%3],v);mx[i%3]=Math.max(mx[i%3],v)});const S=mx.map((v,i)=>v-mn[i]),s=size/Math.max(...S);for(const q of[hi,lo,xs])q.pos=q.pos.map((v,i)=>(v-(mn[i%3]+mx[i%3])/2)*s);
 for(const[gi,g]of G.entries()){const gl=o?.glass&&g.mt.getExtension('KHR_materials_transmission'),T=gl?[]:texs(g.mt),f=gl?o.glass:g.mt.getBaseColorFactor(),rf=gl?.12:g.mt.getRoughnessFactor(),mf=gl?0:g.mt.getMetallicFactor(),hex=v=>Math.round(Math.max(0,Math.min(1,v))*255);
  for(let m=0;m<3;m++){const r=RES[m],w=W*r,h=H*r,pd=PADC*r,bg=m===0?{r:hex(f[0]**.4545),g:hex(f[1]**.4545),b:hex(f[2]**.4545)}:m===1?{r:128,g:128,b:255}:{r:255,g:hex(rf),b:hex(mf)};let im=T[m]?sharp(T[m]).removeAlpha():sharp({create:{width:64,height:64,channels:3,background:bg}});const md=T[m]?await sharp(T[m]).metadata():{width:64,height:64};
   if(g.tile){const b=await im.png().toBuffer();im=sharp(await sharp({create:{width:md.width*g.tile[0],height:md.height*g.tile[1],channels:3,background:'#000'}}).composite([{input:b,tile:true,gravity:'northwest'}]).png().toBuffer())}
   const[u0,v0,su,sv]=g.crop,ex={left:Math.round(u0*md.width),top:Math.round(v0*md.height),width:Math.max(1,Math.round(su*md.width)),height:Math.max(1,Math.round(sv*md.height))},tw=md.width*(g.tile?.[0]||1),th=md.height*(g.tile?.[1]||1);ex.left=Math.min(ex.left,tw-1);ex.top=Math.min(ex.top,th-1);ex.width=Math.min(ex.width,tw-ex.left);ex.height=Math.min(ex.height,th-ex.top);
   im=im.extract(ex);if(m===0&&o?.tint)im=sharp(await im.png().toBuffer()).recomb(o.tint.map(t=>[.299,.587,.114].map(v=>v*t*1.9)));if(m===2&&o?.metal)im=sharp(await im.png().toBuffer()).linear([1,.7,0],[0,0,255]);
   lay[m].push({input:await im.resize(w-2*pd,h-2*pd,{fit:'fill'}).extend({top:pd,bottom:pd,left:pd,right:pd,extendWith:'copy'}).png().toBuffer(),left:(X+(gi%div[0])*W)*r,top:(Y+(gi/div[0]|0)*H)*r})}}
 J.items.push({key,name,snd,dens,cls:size<=.26?0:size<=.42?1:2,size:S.map(v=>+(v*s/2).toFixed(4)),hi:store(hi),lo:store(lo),...(FD?{}:{xs:store(xs)})});if(warn||G.length>1||hi.idx.length/3>2000||hi.idx.length/3<200)console.log(key,nT,'->',hi.idx.length/3,lo.idx.length/3,G.length+' mat',warn)}
console.log('items',J.items.length,'atlas',AW,AH,'geometry',off/1e6|0,'MB');
await Promise.all([[0,'col',82],[1,'nor',78],[2,'arm',70]].map(([m,n,q])=>sharp({create:{width:AW*RES[m],height:AH*RES[m],channels:3,background:'#808080'},limitInputPixels:false}).composite(lay[m]).webp({quality:q}).toFile(`${out}/${NAME}_${n}.webp`)));
// --- props
const done=new Map();for(const[name,[model,filter,tris,px,o={}]]of Object.entries(PROPS)){const G=await gather(model,filter,o),tot=G.reduce((s,g)=>s+g.idx.length/3,0),L=[];
 for(const g of G){const id=model+'|'+g.mt.getName();if(!done.has(id)){const t=done.size;done.set(id,t);const T=texs(g.mt);for(let m=0;m<3;m++)await sharp(T[m]).resize(px,px).removeAlpha().webp({quality:m==0?82:m==1?80:72}).toFile(`${out}/p${t}_${['col','nor','arm'][m]}.webp`);J.tex.push(id)}
  const q=simp(g,Math.max(60,tris*g.idx.length/3/tot));L.push({t:done.get(id),...store(q)})}
 J.props[name]=L;console.log(name,tot|0,'->',L.map(l=>l.i/3).join('+'),'tex',L.map(l=>l.t).join())}
const GEO=FD?'finds':'geo';fs.writeFileSync(`${out}/${GEO}.bin`,Buffer.concat(chunks));fs.writeFileSync(`${out}/${GEO}.json`,JSON.stringify(J));
