// Poly Haven (CC0) modellek játékra optimalizálása: node tools/models.mjs <forrás mappa> <cél> <max háromszög> <textúra px> id...
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {dedup,prune,weld,simplify,flatten,join,textureCompress,quantize} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
const [src,dst,maxT,px,...ids]=process.argv.slice(2);fs.mkdirSync(dst,{recursive:true});await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
await Promise.all(ids.map(async id=>{try{const d=await io.read(`${src}/${id}/${id}.gltf`);const n=()=>d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((s,p)=>s+p.getIndices().getCount()/3,0);const a=n();
 for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){p.setAttribute('TANGENT',null);p.setAttribute('TEXCOORD_1',null);p.setAttribute('COLOR_0',null)}
 await d.transform(dedup(),flatten(),...(process.env.KEEP?[]:[join({keepNamed:false})]),weld());
 if(a>maxT)await d.transform(simplify({simplifier:MeshoptSimplifier,ratio:maxT/a,error:.02,lockBorder:false}));
 await d.transform(textureCompress({encoder:sharp,targetFormat:'webp',resize:[+px,+px],quality:82}),quantize({quantizePosition:14}),prune());
 await io.write(`${dst}/${id}.glb`,d);console.log(id,a,'->',Math.round(n()),(fs.statSync(`${dst}/${id}.glb`).size/1024|0)+'KB',d.getRoot().listMeshes().length+'m')}catch(e){console.log('ERR',id,e.message)}}));
