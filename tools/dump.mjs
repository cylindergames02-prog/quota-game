// Writes the level's triangles, lights and lightmap charts for the light baker: node tools/dump.mjs <out dir>
import fs from 'fs';import {open} from '../tests/lib.mjs';
const out=process.argv[2],g=await open({w:320,h:180,start:false,q:'?nobake'});
const r=await g.J(()=>{const{THREE,W,scene}=kvota,tri=[],mid=[],mats=[],mi=new Map(),v=new THREE.Vector3(),m4=new THREE.Matrix4();
 const matId=m=>{if(!mi.has(m)){mi.set(m,mats.length);const u=m.userData;mats.push({alb:u.alb||[0,0,0],emit:u.emit||[0,0,0],sky:u.sky?1:0,two:m.side===2?1:0})}return mi.get(m)};
 const add=(geo,mat,M)=>{const p=geo.attributes.position,ix=geo.index,n=ix?ix.count:p.count,id=matId(mat);for(let i=0;i<n;i++){v.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(M);tri.push(v.x,v.y,v.z);if(i%3===0)mid.push(id)}};
 for(const k of kvota.items)0;const dyn=new Set();for(const e of kvota.props.list)e.g.traverse(o=>dyn.add(o));for(const b of kvota.boxes)b.g.traverse(o=>dyn.add(o));W.iris.position.y=-4.5;scene.updateMatrixWorld(true);
 scene.traverse(o=>{if(!o.isMesh||o.isBatchedMesh||dyn.has(o)||o===W.gauge)return;const m=o.material;if(!(m.userData.lit||m.userData.sky||m.userData.emit||m.userData.alb))return;if(m.transparent&&!m.userData.sky)return;if(W.camsM.some(c=>c===o.parent))return;
  if(o.isInstancedMesh){let G=o.geometry;const cnt=(G.index?G.index.count:G.attributes.position.count)/3;if(cnt>600||m.map){G.computeBoundingBox();const s=G.boundingBox.getSize(new THREE.Vector3()),c=G.boundingBox.getCenter(new THREE.Vector3());G=new THREE.BoxGeometry(s.x,s.y,s.z).translate(c.x,c.y,c.z)}for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);add(G,m,m4.premultiply(o.matrixWorld))}return}
  add(o.geometry,m,o.matrixWorld)});
 window.__t=new Float32Array(tri);window.__m=new Int32Array(mid);return{n:mid.length,mats,lights:W.LIGHTS.map(({l,...x})=>x),charts:W.charts,w:1024,h:W.lmH}});
const pull=async(name,bytes)=>{const B=[];for(let o=0;o<bytes;o+=3e6){B.push(Buffer.from(await g.J(([n,o])=>{const a=new Uint8Array(window[n].buffer,o,Math.min(3e6,window[n].byteLength-o));let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(s)},[name,o]),'base64'))}return Buffer.concat(B)};
fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+'/tri.bin',await pull('__t',r.n*36));fs.writeFileSync(out+'/mid.bin',await pull('__m',r.n*4));
const L=[`${r.n} ${r.mats.length} ${r.lights.length} ${r.charts.length} ${r.w} ${r.h}`];for(const m of r.mats)L.push([...m.alb,...m.emit,m.sky,m.two].join(' '));
for(const l of r.lights)L.push(l.type==='sun'?['1',...l.d,...l.c,l.I,0,0,0,0,0,0,1].join(' '):['0',...l.p,...l.c,l.I,...l.t,l.ang,l.pen,l.dist,l.rt?1:0].join(' '));
for(const c of r.charts)L.push([c.ua,c.u0,c.u1,c.va,c.v0,c.v1,c.fa,c.f,c.nrm,c.x,c.y,c.w,c.h].join(' '));fs.writeFileSync(out+'/scene.txt',L.join('\n')+'\n');console.log(r.n,'triangles',r.mats.length,'materials',r.lights.length,'lights',r.w,r.h);await g.b.close();
