// The five workers: Microsoft Rocketbox avatars (MIT) -> compact game assets.   node tools/men.mjs <dir with *.high.glb> assets
// man<i>.b64.json: header length, header, quantised mesh (body and head | hard hat | tool belt) and skeleton;  man<i>_c/_n.webp: colour, and normal (rg) with roughness (b);  men_*: hard hat and tool belt, the same for all
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder} from 'meshoptimizer';import {Matrix4,Vector3} from 'three';import sharp from 'sharp';import fs from 'fs';
const [src,out]=process.argv.slice(2),MEN=['02','03','04','05','08'];await MeshoptDecoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const S=1024,raw=(t,w,h)=>sharp(Buffer.from(t.getImage())).resize(w,h,{kernel:'lanczos3',fit:'fill'}).removeAlpha().toColourspace('srgb').raw().toBuffer();
/** cells: [material, x, w, h] side by side in one picture */
async function sheet(name,W,H,cells,mats){const C=Buffer.alloc(W*H*3),N=Buffer.alloc(W*H*3);for(const[k,x0,w,h]of cells){const m=mats[k],c=await raw(m.getBaseColorTexture(),w,h),n=await raw(m.getNormalTexture(),w,h),r=await raw(m.getMetallicRoughnessTexture(),w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=(y*w+x)*3,b=(y*W+x+x0)*3;for(let i=0;i<3;i++)C[b+i]=c[a+i];N[b]=n[a];N[b+1]=n[a+1];N[b+2]=r[a+1]}}
 const o={raw:{width:W,height:H,channels:3}};await sharp(C,o).webp({quality:86,smartSubsample:true}).toFile(`${out}/${name}_c.webp`);await sharp(N,o).webp({quality:88,smartSubsample:true}).toFile(`${out}/${name}_n.webp`)}
let shared=null;
for(const[i,n]of MEN.entries()){const d=await io.read(`${src}/Construction_Male_${n}.high.glb`),r=d.getRoot(),mats={},parts=[[],[],[]];let skin;
 for(const no of r.listNodes()){const me=no.getMesh();if(!me)continue;const sk=no.getSkin();skin??=sk;const J=sk.listJoints(),same=J.every((j,k)=>j.getName()===skin.listJoints()[k].getName());if(!same)throw Error('two skeletons');
  /* the packed positions are unpacked by the bones' matrices, for each mesh in its own way: do that here once and for all */const at=J.findIndex(j=>/Pelvis/.test(j.getName())),U=new Matrix4().fromArray(J[at].getWorldMatrix()).multiply(new Matrix4().fromArray(sk.getInverseBindMatrices().getElement(at,[])));for(const p of me.listPrimitives()){const k=p.getMaterial().getName().replace(/^m\d+_/,'');mats[k]=p.getMaterial();parts[{body:0,head:0,helmet:1,tools:2}[k]].push([k,p,U])}}
 const J=skin.listJoints(),jm=J.map(j=>new Matrix4().fromArray(j.getWorldMatrix()).invert().toArray());
 const parentOf=j=>{let p=j.getParentNode?.();return p?J.indexOf(p):-1};
 // the one node above the pelvis: its turn goes into the first bone
 const bones=J.map(j=>({n:j.getName().replace(/^Bip01 /,'').replace(/ /g,'_'),p:parentOf(j),t:j.getTranslation().map(v=>+v.toFixed(5)),q:j.getRotation().map(v=>+v.toFixed(6))}));const top=J[0].getParentNode(),base=top?{t:top.getWorldTranslation(),q:top.getWorldRotation(),s:top.getWorldScale()}:null;
 const U={body:[0,.5],head:[.5,.5],helmet:[0,.5],tools:[.5,.5]},pos=[],nor=[],uv=[],ji=[],jw=[],ix=[],grp=[];let nv=0,umax=0,umin=0;
 for(const P of parts){const start=ix.length;for(const[k,p,un]of P){const g=s=>p.getAttribute(s),n=g('POSITION').getCount(),e=[];const[u0,us]=U[k];
   for(let v=0;v<n;v++){pos.push(...new Vector3(...g('POSITION').getElement(v,[]).slice(0,3)).applyMatrix4(un).toArray());nor.push(...g('NORMAL').getElement(v,e).slice(0,3));const t=[...g('TEXCOORD_0').getElement(v,e)].slice(0,2);umax=Math.max(umax,...t);umin=Math.min(umin,...t);uv.push(u0+us*Math.min(1,Math.max(0,t[0])),Math.min(1,Math.max(0,t[1])));ji.push(...g('JOINTS_0').getElement(v,[]).slice(0,4));const w=[...g('WEIGHTS_0').getElement(v,[])].slice(0,4),s=w.reduce((a,b)=>a+b)||1;const q=w.map(x=>Math.round(x/s*255));q[q.indexOf(Math.max(...q))]+=255-q.reduce((a,b)=>a+b);jw.push(...q)}
   for(const v of p.getIndices().getArray())ix.push(v+nv);nv+=n}grp.push([start,ix.length-start])}
 let lo=[9,9,9],hi=[-9,-9,-9];pos.forEach((v,k)=>{lo[k%3]=Math.min(lo[k%3],v);hi[k%3]=Math.max(hi[k%3],v)});
 const H=JSON.stringify({nv,ni:ix.length,lo,hi,grp,bones,base,inv:jm.map(m=>m.map(v=>+v.toFixed(6)))}),h=Buffer.from(H.padEnd(Math.ceil((H.length+4)/4)*4-4));
 const A=Uint16Array.from(pos,(v,k)=>Math.round((v-lo[k%3])/(hi[k%3]-lo[k%3])*65535)),B=Int8Array.from(nor.flatMap((v,k)=>k%3===2?[Math.round(v*127),0]:[Math.round(v*127)])),C=Uint16Array.from(uv,v=>Math.round(v*65535)),L=Buffer.alloc(4);L.writeUInt32LE(h.length);
 const f=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength),pad=b=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4)]),all=Buffer.concat([L,h,pad(f(A)),pad(f(B)),pad(f(C)),Buffer.from(ji),Buffer.from(jw),pad(f(Uint16Array.from(ix)))]);
 fs.writeFileSync(`${out}/man${i}.b64.json`,JSON.stringify([all.toString('base64')]));await sheet('man'+i,S*2,S,[['body',0,S,S],['head',S,S,S]],mats);if(mats.tools&&!shared){shared=1;await sheet('men',S,S/2,[['helmet',0,S/2,S/2],['tools',S/2,S/2,S/2]],mats)}
 console.log(n,nv,'v',ix.length/3,'t',grp.join(' / '),'uv',umin,umax,'base',JSON.stringify(base),'height',(hi[1]-lo[1]).toFixed(2),(all.length/1e3|0)+' kB')}
