// Poly Haven (CC0) sources -> compact game assets.  node tools/pack.mjs <models dir> <out dir>
// geo.json + geo.bin: quantised meshes;  items_*.webp: one shared atlas for every junk item;  p_*.webp: textures of the props
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptSimplifier as MS} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
// (OWN is set by tools/own.mjs: the owner's own models instead of all this)
// DECOR=1: only the furniture of the sluice room and other later props (tools/decor.json), into decor.*:  DECOR=1 node tools/pack.mjs <models> assets
const [src,out]=process.argv.slice(2),OWN=!!process.env.OWN,DECOR=!!process.env.DECOR;fs.mkdirSync(out,{recursive:true});await MS.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
// junk: [key, model, node filter, display name, sound, longest side in metres, density, {all: keep glass too}]
const ITEMS=OWN||DECOR?[]:JSON.parse(fs.readFileSync(process.env.ITEMS||new URL('items.json',import.meta.url)));
// props: name: [model, node filter, triangles, texture px, options]
// FINDS=1: the special finds instead: bigger cells, finer meshes, no props, files called finds*  (ITEMS=tools/finds.json FINDS=1 node tools/pack.mjs <models> <out>)
const FD=!!process.env.FINDS,NAME=FD?'finds':'items';
const PROPS=OWN?JSON.parse(process.env.OWN):DECOR?JSON.parse(fs.readFileSync(new URL('decor.json',import.meta.url))):FD?{}:{lamp:['hanging_industrial_lamp',0,2600,512],ext:['korean_fire_extinguisher_01',0,3500,512,{mat:'body',cutBelow:.148}],
 barrelR:['Barrel_01',0,1600,1024],barrelB:['barrel_03',0,1473,1024],power:['power_box_01',0,5000,512],util1:['utility_box_01',0,3500,512],util2:['utility_box_02',0,4500,1024],
 cam:['security_camera_01',0,3000,512],alarm:['fire_alarm',0,1600,256],wet:['WetFloorSign_01',0,228,512],truck:['hand_truck',0,5000,512],chest:['metal_tool_chest',0,6000,512],
 bag:['trashbag',0,2200,512],crate:['wooden_crate_01',0,2400,512],comp:['old_military_compressor',0,11000,1024],
 can:['metal_trash_can',/rust/,4000,512,{mat:'rust'}],pcrate:['plastic_crate_01',0,3500,512],cart:['tool_cart',0,7000,1024],
 crowbar:['crowbar_01',0,1500,512],gen:['portable_generator',0,7000,512],

 pipe1:['modular_industrial_pipes_01',/pipe01$/,600,1024],pipe2:['modular_industrial_pipes_01',/pipe02$/,648,1024],pipeS:['modular_industrial_pipes_01',/pipe03$/,984,1024],pipeU:['modular_industrial_pipes_01',/pipe05$/,984,1024],pipeL:['modular_industrial_pipes_01',/pipe04$/,840,1024],pipeT:['modular_industrial_pipes_01',/pipe06$/,1000,1024],pipeX:['modular_industrial_pipes_01',/pipe07$/,1200,1024],pipeV:['modular_industrial_pipes_01',/pipe08$/,4200,1024],
 duct:['modular_airduct_circular_01',/circular_triple$/,512,768],ductB:['modular_airduct_circular_01',/circular_bend_half$/,514,768],ductF:['modular_airduct_circular_01',/circular_fan$/,2600,768],ductH:['modular_airduct_circular_01',/circular_brace$/,740,768]};
const cache={},load=async m=>cache[m]??=await(OWN?(await import('./own.mjs')).read(`${src}/${m}`):io.read(`${src}/${m}/${m}.gltf`));
const mul=(m,x,y,z,w)=>[m[0]*x+m[4]*y+m[8]*z+m[12]*w,m[1]*x+m[5]*y+m[9]*z+m[13]*w,m[2]*x+m[6]*y+m[10]*z+m[14]*w];
async function gather(model,filter,o={}){const d=await load(model),groups=new Map();
 for(const n of d.getRoot().listNodes()){const me=n.getMesh();if(!me)continue;if(filter&&!new RegExp(filter).test(n.getName()))continue;const M=n.getWorldMatrix();
  for(const p of me.listPrimitives()){const mt=p.getMaterial();if(!o.all&&(mt.getAlphaMode()!=='OPAQUE'||mt.getExtension('KHR_materials_transmission')||!mt.getBaseColorTexture()&&!o.plain))continue;if(o.mat&&!mt.getName().includes(o.mat))continue;
   const P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),U=p.getAttribute('TEXCOORD_0'),I=p.getIndices();if(!groups.has(mt))groups.set(mt,{mt,pos:[],nor:[],uv:[],idx:[]});const g=groups.get(mt),b=g.pos.length/3,e=[];
   for(let i=0;i<P.getCount();i++){g.pos.push(...mul(M,...P.getElement(i,e),1));const q=mul(M,...N.getElement(i,e),0),l=Math.hypot(...q)||1;g.nor.push(q[0]/l,q[1]/l,q[2]/l);if(U)U.getElement(i,e);else e[0]=e[1]=.5;g.uv.push(e[0],e[1])}
   for(let i=0;i<I.getCount();i+=3){const t=[0,1,2].map(k=>b+I.getScalar(i+k));if(o.cutBelow!=null&&t.every(v=>g.pos[v*3+1]<o.cutBelow))continue;g.idx.push(...t)}}}
 return[...groups.values()].sort((a,b)=>b.idx.length-a.idx.length)}
// Fewer triangles without tearing: equal corners are joined first, then edges go in the order of the damage they do. Seams of the texture are kept as long as
// possible, seams that only come from hard edges are not. A model that would fall apart keeps more triangles than asked for (up to `max` times as many).
function weld(g){if(g.w)return g.w;const map=new Map(),pos=[],nor=[],uv=[],idx=[],at=new Map();let mx=0;for(const v of g.idx)for(let c=0;c<3;c++)mx=Math.max(mx,Math.abs(g.pos[v*3+c]));const q=2e4/mx;
 for(const v of g.idx){const pk=[0,1,2].map(c=>Math.round(g.pos[v*3+c]*q)).join(),uk=Math.round(g.uv[v*2]*4096)+','+Math.round(g.uv[v*2+1]*4096),k=pk+'|'+uk+'|'+[0,1,2].map(c=>Math.round(g.nor[v*3+c]*12)).join();let i=map.get(k);if(i==null){map.set(k,i=pos.length/3);pos.push(...g.pos.slice(v*3,v*3+3));nor.push(...g.nor.slice(v*3,v*3+3));uv.push(g.uv[v*2],g.uv[v*2+1]);if(!at.has(pk))at.set(pk,{u:new Set(),v:[]});const e=at.get(pk);e.u.add(uk);e.v.push(i)}idx.push(i)}
 const I=[];for(let i=0;i<idx.length;i+=3)if(idx[i]!==idx[i+1]&&idx[i+1]!==idx[i+2]&&idx[i]!==idx[i+2])I.push(idx[i],idx[i+1],idx[i+2]);const lock=new Uint8Array(pos.length/3);for(const e of at.values())if(e.u.size>1)for(const v of e.v)lock[v]=2;return g.w={pos,nor,uv,idx:I,lock}}
function simp(g,target,max=1.3,tol=0){const w=weld(g),P=new Float32Array(w.pos),n=w.idx.length/3,T=Math.floor(target)*3;let I=new Uint32Array(w.idx),how='',err=0;
 if(n>target){const at=new Float32Array(P.length/3*5);for(let i=0;i<P.length/3;i++){at.set(w.nor.slice(i*3,i*3+3),i*5);at.set(w.uv.slice(i*2,i*2+2),i*5+3)}
  const go=(I,W,lock,f)=>{const few=tol?MS.simplifyWithAttributes(I.slice(),P,3,at,5,W,lock,Math.floor(T*.3/3)*3,tol,f):null;return few&&few[0].length<=T?few:MS.simplifyWithAttributes(I,P,3,at,5,W,lock,T,1,f)};
  for(const[k,W,lock,f]of[['a',[.3,.3,.3,1,1],null,[]],['b',[.3,.3,.3,1,1],w.lock,['Permissive']],['c',[.2,.2,.2,1.5,1.5],null,['Permissive']],['d',[.1,.1,.1,.6,.6],null,['Permissive','Prune']]]){const[r,e]=go(new Uint32Array(w.idx),W,lock,f);I=r;how=k;err=e;if(r.length/3<=target*max)break}}
 const map=new Map(),r={pos:[],nor:[],uv:[],idx:[],how,err};for(const v of I){let k=map.get(v);if(k==null){k=map.size;map.set(v,k);r.pos.push(P[v*3],P[v*3+1],P[v*3+2]);r.nor.push(...w.nor.slice(v*3,v*3+3));r.uv.push(w.uv[v*2],w.uv[v*2+1])}r.idx.push(k)}return r}
// The part of a texture between its islands is often black, and shows up as cracks along the seams once the picture is small: fill it with the nearest colour that is really used
function bleed(px,w,h,g){const N=w*h,m=new Uint8Array(N),[u0,v0,su,sv]=g.crop,I=g.idx,q=new Int32Array(N);
 for(let i=0;i<I.length;i+=3){const X=[0,1,2].map(k=>(g.uv[I[i+k]*2]-u0)/su*w-.5),Y=[0,1,2].map(k=>(g.uv[I[i+k]*2+1]-v0)/sv*h-.5),D=(X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0]);
  const x0=Math.max(0,Math.ceil(Math.min(...X))),x1=Math.min(w-1,Math.floor(Math.max(...X))),y0=Math.max(0,Math.ceil(Math.min(...Y))),y1=Math.min(h-1,Math.floor(Math.max(...Y)));if(!D)continue;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const a=((X[1]-x)*(Y[2]-y)-(X[2]-x)*(Y[1]-y))/D,b=((X[2]-x)*(Y[0]-y)-(X[0]-x)*(Y[2]-y))/D;if(a>=0&&b>=0&&a+b<=1)m[y*w+x]=1}}
 // the outermost ring is already mixed with the background: drop it where something is left behind it
 const e=m.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(m[i]&&(x&&!m[i-1]||x<w-1&&!m[i+1]||y&&!m[i-w]||y<h-1&&!m[i+w]))e[i]=0}
 let a=0,b=0;for(let i=0;i<N;i++)if(e[i])q[b++]=i;if(b<N*.02){b=0;for(let i=0;i<N;i++)if(e[i]=m[i])q[b++]=i}if(!b)return;
 while(a<b){const i=q[a++],x=i%w,y=i/w|0;for(const[X,Y]of[[x-1,y],[x+1,y],[x,y-1],[x,y+1]])if(X>=0&&Y>=0&&X<w&&Y<h){const j=Y*w+X;if(!e[j]){e[j]=1;px[j*3]=px[i*3];px[j*3+1]=px[i*3+1];px[j*3+2]=px[i*3+2];q[b++]=j}}}}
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
 const mk=(t,max,tol)=>{const r={pos:[],nor:[],uv:[],idx:[],how:''};G.forEach((g,gi)=>{const q=simp(g,Math.max(12,t*g.idx.length/3/nT),max,tol),b=r.pos.length/3;r.how+=q.how+(q.err*100|0);if(q.err>.25)r.bad=1100;else if(q.err>.12)r.bad=Math.max(r.bad||0,750);r.pos=r.pos.concat(q.pos);r.nor=r.nor.concat(q.nor);r.idx=r.idx.concat(q.idx.map(v=>v+b));const[u0,v0,su,sv]=g.crop,ox=X+(gi%div[0])*W,oy=Y+(gi/div[0]|0)*H;for(let i=0;i<q.uv.length;i+=2)r.uv.push((ox+PADC+(q.uv[i]-u0)/su*(W-2*PADC))/AW,(oy+PADC+(q.uv[i+1]-v0)/sv*(H-2*PADC))/AH)});return r};
 for(const g of G){// whole-tile shifts first, then the used rectangle
  const used=new Set(g.idx);let a=[1e9,1e9],b=[-1e9,-1e9];for(const v of used)for(const c of[0,1]){a[c]=Math.min(a[c],g.uv[v*2+c]);b[c]=Math.max(b[c],g.uv[v*2+c])}const sh=[0,1].map(c=>Math.floor(a[c]+1e-3));for(let i=0;i<g.uv.length;i++)g.uv[i]-=sh[i%2];a=a.map((v,c)=>v-sh[c]);b=b.map((v,c)=>v-sh[c]);if(b[0]>1.02||b[1]>1.02){warn+=` TILED ${b.map(v=>v.toFixed(1))}`;g.tile=[Math.ceil(b[0]-.02),Math.ceil(b[1]-.02)]}
  const m=.006,L=g.tile||[1,1];g.crop=[0,1].flatMap(c=>[Math.max(0,a[c]-m)]).concat([0,1].map(c=>Math.min(L[c],b[c]+m)-Math.max(0,a[c]-m)))}
 const hi=mk(FD?o?.tris||6500:o?.tris||(it[5]<=.26?1500:2200),1.3,FD?0:.004),lo=(q=>!FD&&!o?.lo&&q.bad?mk(q.bad,1.6):q)(mk(FD?o?.lo||2600:o?.lo||400,1.6)),mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const g of G)for(const v of new Set(g.idx))for(let c=0;c<3;c++){mn[c]=Math.min(mn[c],g.pos[v*3+c]);mx[c]=Math.max(mx[c],g.pos[v*3+c])}const S=mx.map((v,i)=>v-mn[i]),s=size/Math.max(...S);const xs=FD?null:mk(110,1.6);for(const q of xs?[hi,lo,xs]:[hi,lo])q.pos=q.pos.map((v,i)=>(v-(mn[i%3]+mx[i%3])/2)*s);
 if(!process.env.ONLY_GEO)for(const[gi,g]of G.entries()){const gl=o?.glass&&g.mt.getExtension('KHR_materials_transmission'),T=gl?[]:texs(g.mt),f=gl?o.glass:g.mt.getBaseColorFactor(),rf=gl?.12:g.mt.getRoughnessFactor(),mf=gl?0:g.mt.getMetallicFactor(),hex=v=>Math.round(Math.max(0,Math.min(1,v))*255);
  for(let m=0;m<3;m++){const r=RES[m],w=W*r,h=H*r,pd=PADC*r,bg=m===0?{r:hex(f[0]**.4545),g:hex(f[1]**.4545),b:hex(f[2]**.4545)}:m===1?{r:128,g:128,b:255}:{r:255,g:hex(rf),b:hex(mf)};let im=T[m]?sharp(T[m]).removeAlpha():sharp({create:{width:64,height:64,channels:3,background:bg}});const md=T[m]?await sharp(T[m]).metadata():{width:64,height:64};
   if(g.tile){const b=await im.png().toBuffer();im=sharp(await sharp({create:{width:md.width*g.tile[0],height:md.height*g.tile[1],channels:3,background:'#000'}}).composite([{input:b,tile:true,gravity:'northwest'}]).png().toBuffer())}
   const[u0,v0,su,sv]=g.crop,ex={left:Math.round(u0*md.width),top:Math.round(v0*md.height),width:Math.max(1,Math.round(su*md.width)),height:Math.max(1,Math.round(sv*md.height))},tw=md.width*(g.tile?.[0]||1),th=md.height*(g.tile?.[1]||1);ex.left=Math.min(ex.left,tw-1);ex.top=Math.min(ex.top,th-1);ex.width=Math.min(ex.width,tw-ex.left);ex.height=Math.min(ex.height,th-ex.top);
   im=im.extract(ex);if(m===0&&o?.tint)im=sharp(await im.png().toBuffer()).recomb(o.tint.map(t=>[.299,.587,.114].map(v=>v*t*1.9)));if(m===2&&o?.metal)im=sharp(await im.png().toBuffer()).linear([1,.7,0],[0,0,255]);
   if(T[m]&&!g.tile){const k=Math.min(4,Math.max(1,Math.round(ex.width/(w-2*pd)))),W2=(w-2*pd)*k,H2=(h-2*pd)*k,{data}=await sharp(await im.png().toBuffer()).resize(W2,H2,{fit:'fill'}).toColourspace('srgb').removeAlpha().raw().toBuffer({resolveWithObject:true});if(data.length===W2*H2*3){bleed(data,W2,H2,g);im=sharp(data,{raw:{width:W2,height:H2,channels:3}})}else warn+=' RAW'+data.length}
   lay[m].push({input:await im.resize(w-2*pd,h-2*pd,{fit:'fill'}).extend({top:pd,bottom:pd,left:pd,right:pd,extendWith:'copy'}).png().toBuffer(),left:(X+(gi%div[0])*W)*r,top:(Y+(gi/div[0]|0)*H)*r})}}
 J.items.push({key,name,snd,dens,cls:size<=.26?0:size<=.42?1:2,size:S.map(v=>+(v*s/2).toFixed(4)),hi:store(hi),lo:store(lo),...(FD?{}:{xs:store(xs)})});console.log(k,key,nT,'->',hi.idx.length/3,hi.how,lo.idx.length/3,lo.how,G.length+'/'+ar.length+' mat',warn)}
console.log('items',J.items.length,'atlas',AW,AH,'geometry',off/1e6|0,'MB');
const NT=!!process.env.ONLY_GEO||OWN; // meshes only, when the pictures have not changed
if(!NT&&!DECOR)await Promise.all([[0,'col',82],[1,'nor',78],[2,'arm',70]].map(([m,n,q])=>sharp({create:{width:AW*RES[m],height:AH*RES[m],channels:3,background:'#808080'},limitInputPixels:false}).composite(lay[m]).webp({quality:q}).toFile(`${out}/${NAME}_${n}.webp`)));
if(process.env.ONLY){fs.writeFileSync(`${out}/geo.bin`,Buffer.concat(chunks));fs.writeFileSync(`${out}/geo.json`,JSON.stringify(J));process.exit(0)}
// --- props
const done=new Map();for(const[name,[model,filter,tris,px,o={}]]of Object.entries(PROPS)){const G=await gather(model,filter,o),tot=G.reduce((s,g)=>s+g.idx.length/3,0),L=[];
 for(const g of G){const id=model+'|'+g.mt.getName();if(!done.has(id)){const t=done.size;done.set(id,t);if(OWN)await(await import('./own.mjs')).pictures(g.mt,px,`${out}/own${t}_`);const T=texs(g.mt);if(!NT)for(let m=0;m<3;m++)await sharp(T[m]||{create:{width:8,height:8,channels:3,background:[{r:200,g:190,b:170},{r:128,g:128,b:255},{r:255,g:150,b:0}][m]}}).resize(px,px).removeAlpha().webp({quality:m==0?82:m==1?80:72}).toFile(`${out}/${DECOR?'d':'p'}${t}_${['col','nor','arm'][m]}.webp`);J.tex.push(id)}
  const q=simp(g,Math.max(60,tris*g.idx.length/3/tot));L.push({t:done.get(id),...store(q)})}
 J.props[name]=L;if(o.inner)L[0].inner=o.inner;console.log(name,tot|0,'->',L.map(l=>l.i/3).join('+'),'tex',L.map(l=>l.t).join())}
const GEO=OWN?'own':DECOR?'decor':FD?'finds':'geo';if(OWN||DECOR){delete J.items;J.tex=J.tex.length}fs.writeFileSync(`${out}/${GEO}.bin`,Buffer.concat(chunks));fs.writeFileSync(`${out}/${GEO}.json`,JSON.stringify(J));
