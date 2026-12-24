// Poly Haven (CC0) sources -> compact game assets.  node tools/pack.mjs <models dir> <out dir>
// geo.json + geo.bin: quantised meshes;  items_*.webp: one shared atlas for every junk item;  p_*.webp: textures of the props
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptSimplifier as MS} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
const [src,out]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});await MS.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
// junk: [key, model, node filter, display name, sound, longest side in metres, density]
const ITEMS=JSON.parse(fs.readFileSync(new URL('items.json',import.meta.url)));
// props: name: [model, node filter, triangles, texture px, options]
const PROPS={lamp:['hanging_industrial_lamp',0,2600,512],ext:['korean_fire_extinguisher_01',0,3500,512,{mat:'body',cutBelow:.148}],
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
  for(const p of me.listPrimitives()){const mt=p.getMaterial();if(mt.getAlphaMode()!=='OPAQUE'||mt.getExtension('KHR_materials_transmission')||!mt.getBaseColorTexture())continue;if(o.mat&&!mt.getName().includes(o.mat))continue;
   const P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),U=p.getAttribute('TEXCOORD_0'),I=p.getIndices();if(!groups.has(mt))groups.set(mt,{mt,pos:[],nor:[],uv:[],idx:[]});const g=groups.get(mt),b=g.pos.length/3,e=[];
   for(let i=0;i<P.getCount();i++){g.pos.push(...mul(M,...P.getElement(i,e),1));const q=mul(M,...N.getElement(i,e),0),l=Math.hypot(...q)||1;g.nor.push(q[0]/l,q[1]/l,q[2]/l);U.getElement(i,e);g.uv.push(e[0],e[1])}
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
// --- junk atlas
const C=512,COLS=8,IN=C-8,rows=Math.ceil(ITEMS.length/COLS),lay=[[],[],[]];
for(const[k,it]of ITEMS.entries()){const[key,model,filter,name,snd,size,dens]=it,G=await gather(model,filter),g=G[0];if(!g){console.log('EMPTY',key);continue}
 let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];const hi=simp(g,1500),lo=simp(g,320);hi.pos.forEach((v,i)=>{mn[i%3]=Math.min(mn[i%3],v);mx[i%3]=Math.max(mx[i%3],v)});const S=mx.map((v,i)=>v-mn[i]),s=size/Math.max(...S),cx=k%COLS,cy=k/COLS|0;let bad=0;
 for(const q of[hi,lo]){q.pos=q.pos.map((v,i)=>(v-(mn[i%3]+mx[i%3])/2)*s);for(let i=0;i<q.uv.length;i+=2){let u=q.uv[i],v=q.uv[i+1];if(u<-.01||u>1.01||v<-.01||v>1.01)bad++;u=Math.min(1,Math.max(0,u));v=Math.min(1,Math.max(0,v));q.uv[i]=(cx*C+4+u*IN)/(COLS*C);q.uv[i+1]=(cy*C+4+v*IN)/(rows*C)}}
 const T=texs(g.mt);for(let m=0;m<3;m++)lay[m].push({input:await sharp(T[m]||{create:{width:8,height:8,channels:3,background:m==1?'#8080ff':'#ffb000'}}).resize(IN,IN).removeAlpha().extend({top:4,bottom:4,left:4,right:4,extendWith:'copy'}).png().toBuffer(),left:cx*C,top:cy*C});
 J.items.push({key,name,snd,dens,size:S.map(v=>+(v*s/2).toFixed(4)),hi:store(hi),lo:store(lo)});console.log(key,g.idx.length/3,'->',hi.idx.length/3,lo.idx.length/3,G.length>1?`(${G.length-1} other mats dropped)`:'',bad?`BAD UV ${bad}`:'')}
for(const[m,n]of[[0,'col'],[1,'nor'],[2,'arm']])await sharp({create:{width:COLS*C,height:rows*C,channels:3,background:'#808080'},limitInputPixels:false}).composite(lay[m]).webp({quality:m==0?84:m==1?82:74}).toFile(`${out}/items_${n}.webp`);
// --- props
const done=new Map();for(const[name,[model,filter,tris,px,o={}]]of Object.entries(PROPS)){const G=await gather(model,filter,o),tot=G.reduce((s,g)=>s+g.idx.length/3,0),L=[];
 for(const g of G){const id=model+'|'+g.mt.getName();if(!done.has(id)){const t=done.size;done.set(id,t);const T=texs(g.mt);for(let m=0;m<3;m++)await sharp(T[m]).resize(px,px).removeAlpha().webp({quality:m==0?82:m==1?80:72}).toFile(`${out}/p${t}_${['col','nor','arm'][m]}.webp`);J.tex.push(id)}
  const q=simp(g,Math.max(60,tris*g.idx.length/3/tot));L.push({t:done.get(id),...store(q)})}
 J.props[name]=L;console.log(name,tot|0,'->',L.map(l=>l.i/3).join('+'),'tex',L.map(l=>l.t).join())}
fs.writeFileSync(`${out}/geo.bin`,Buffer.concat(chunks));fs.writeFileSync(`${out}/geo.json`,JSON.stringify(J));
