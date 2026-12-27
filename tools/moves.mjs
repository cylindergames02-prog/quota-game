// Movements for the workers: Universal Animation Library by Quaternius (CC0) -> assets/moves.b64.json.   node tools/moves.mjs <AnimationLibrary_Godot_Standard.gltf> assets
// Every limb is written as its turn away from a T-pose, so that any skeleton can take it over (js/men.js). Loops that are walked start with the left foot in front, so that they can be mixed.
import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import fs from 'fs';import path from 'path';
globalThis.self=globalThis;globalThis.ProgressEvent=class{};const [src,out]=process.argv.slice(2),FPS=30,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),X=V(1),Y=V(0,1);
const CLIPS=['Idle_Loop','Walk_Loop','Jog_Fwd_Loop','Sprint_Loop','Crouch_Idle_Loop','Jump_Loop','Sitting_Idle_Loop'];
const LIMBS=['hips','sp1','sp2','sp3','neck','head','clL','uaL','faL','haL','clR','uaR','faR','haR','thL','caL','ftL','toL','thR','caR','ftR','toR'],DIR={uaL:X,faL:X,haL:X,uaR:V(-1),faR:V(-1),haR:V(-1),thL:V(0,-1),caL:V(0,-1),thR:V(0,-1),caR:V(0,-1)},NEXT={uaL:'faL',faL:'haL',uaR:'faR',faR:'haR',thL:'caL',caL:'ftL',thR:'caR',caR:'ftR'};
const UAL={hips:'hips',spine001:'sp1',spine002:'sp2',spine003:'sp3',neck:'neck',head:'head',shoulderL:'clL',upper_armL:'uaL',forearmL:'faL',handL:'haL',shoulderR:'clR',upper_armR:'uaR',forearmR:'faR',handR:'haR',thighL:'thL',shinL:'caL',footL:'ftL',toeL:'toL',thighR:'thR',shinR:'caR',footR:'ftR',toeR:'toR'};
const j=JSON.parse(fs.readFileSync(src));for(const b of j.buffers)b.uri='data:application/octet-stream;base64,'+fs.readFileSync(path.join(path.dirname(src),decodeURI(b.uri))).toString('base64');delete j.images;delete j.textures;delete j.samplers;for(const m of j.materials||[]){delete m.normalTexture;delete m.pbrMetallicRoughness}
const gltf=await new GLTFLoader().parseAsync(JSON.stringify(j),''),root=gltf.scene,mix=new T.AnimationMixer(root),B={};root.traverse(o=>{const k=o.name.replace(/^DEF-/,'').replace(/[.]/g,'');if(UAL[k])B[UAL[k]]=o});
const read=()=>{root.updateMatrixWorld(true);const P={},q={};for(const b in B){P[b]=B[b].getWorldPosition(V());q[b]=B[b].getWorldQuaternion(Q())}return{P,q}},by=n=>gltf.animations.find(a=>a.name===n);
const at=(n,t)=>{mix.stopAllAction();const a=mix.clipAction(by(n));a.play();a.time=Math.min(t,by(n).duration-1e-4);mix.update(0);return read()};
const r0=at('A_TPose',0),R={};for(const b in r0.q){R[b]=r0.q[b].clone();const n=NEXT[b];if(n)R[b].premultiply(Q().setFromUnitVectors(r0.P[n].clone().sub(r0.P[b]).normalize(),DIR[b]))}
const leg=r0.P.thL.distanceTo(r0.P.caL)+r0.P.caL.distanceTo(r0.P.ftL),rows=[],H={fps:FPS,limbs:LIMBS,clips:{}};
for(const n of CLIPS){const d=by(n).duration,N=Math.round(d*FPS),f=[],walk=/Walk|Jog|Sprint/.test(n);for(let i=0;i<N;i++)f.push(at(n,i/N*d));
 let v=0,s0=0,hx=0,hz=0;const S=[];if(walk){for(let i=0;i<N;i++){const a=f[i].P,b=f[(i+N-1)%N].P,k=a.toL.y<a.toR.y?'toL':'toR';S.push([a[k].y,(b[k].z-a[k].z)*N/d]);if(a.toL.z>f[s0].P.toL.z)s0=i}const lo=Math.min(...S.map(x=>x[0])),q=S.filter(x=>x[0]<lo+.05*leg).map(x=>x[1]).sort((a,b)=>a-b);v=q[q.length>>1]/leg}
 for(const x of f){hx+=x.P.hips.x/N;hz+=x.P.hips.z/N}
 const L=f.map((_,i)=>f[(i+s0)%N]);let fl=9;for(const x of L)fl=Math.min(fl,x.P.toL.y,x.P.toR.y);
 // a foot stands when it is low and slides back just as fast as the worker walks
 const on=['L','R'].map(s=>{const k='to'+s,o=L.map((x,i)=>{const a=L[(i+N-1)%N].P[k],b=L[(i+1)%N].P[k];return Math.hypot(b.x-a.x,(b.z-a.z)+v*leg*2*d/N)*N/d/2<(walk?1.2:.4)&&x.P[k].y-fl<.09*leg});return o.map((_,i)=>{let m=0;for(let q=-1;q<=1;q++)m+=o[(i+q+N)%N];return m>1})});
 H.clips[n.replace(/_Loop|_Fwd/g,'')]={at:rows.length,n:N,dur:+d.toFixed(4),speed:+v.toFixed(4)};
 L.forEach((x,i)=>{const r=[(x.P.hips.x-hx)/leg,x.P.hips.y/leg,(x.P.hips.z-(walk?hz:hz))/leg].map(u=>Math.round(u*20000));for(const b of LIMBS){const q=x.q[b].clone().multiply(R[b].clone().invert());if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);r.push(...q.toArray().map(u=>Math.round(u*32767)))}r.push((on[0][i]?1:0)|(on[1][i]?2:0));rows.push(r)});
 console.log(n,N,'frames',(v).toFixed(2),'legs/s, hips',(L[0].P.hips.y/leg).toFixed(2),'left',on[0].map(x=>+x).join(''),'right',on[1].map(x=>+x).join(''),'hz',hz.toFixed(2))}
const h=JSON.stringify(H),hb=Buffer.from(h.padEnd(Math.ceil((h.length+4)/4)*4-4)),l=Buffer.alloc(4);l.writeUInt32LE(hb.length);const all=Buffer.concat([l,hb,Buffer.from(Int16Array.from(rows.flat()).buffer)]);fs.writeFileSync(`${out}/moves.b64.json`,JSON.stringify([all.toString('base64')]));console.log(all.length/1e3,'kB',rows[0].length);
