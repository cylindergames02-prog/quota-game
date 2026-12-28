// How a body really moves while it sweeps, tosses something and heaves something: recordings of people from the CMU Graphics Lab Motion Capture Database
// (mocap.cs.cmu.edu, free for any use; as BVH by B. Hahne) -> assets/acts.b64.json.   node tools/acts.mjs <folder with 143/143_28.bvh ...> assets
// The same language as tools/moves.mjs: every limb as its turn away from a T-pose (the first frame of each file), 30 rows a second or whatever the act needs.
import * as T from 'three';import fs from 'fs';
const [src,out]=process.argv.slice(2),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),X=V(1),Y=V(0,1);
const LIMBS=['hips','sp1','sp2','sp3','neck','head','clL','uaL','faL','haL','clR','uaR','faR','haR','thL','caL','ftL','toL','thR','caR','ftR','toR'],DIR={uaL:X,faL:X,haL:X,uaR:V(-1),faR:V(-1),haR:V(-1),thL:V(0,-1),caL:V(0,-1),thR:V(0,-1),caR:V(0,-1)},NEXT={uaL:'faL',faL:'haL',uaR:'faR',faR:'haR',thL:'caL',caL:'ftL',thR:'caR',caR:'ftR'};
const CMU={Hips:'hips',LowerBack:'sp1',Spine:'sp2',Spine1:'sp3',Neck1:'neck',Head:'head',LeftShoulder:'clL',LeftArm:'uaL',LeftForeArm:'faL',LeftHand:'haL',RightShoulder:'clR',RightArm:'uaR',RightForeArm:'faR',RightHand:'haR',LeftUpLeg:'thL',LeftLeg:'caL',LeftFoot:'ftL',LeftToeBase:'toL',RightUpLeg:'thR',RightLeg:'caR',RightFoot:'ftR',RightToeBase:'toR'};
const load=(f,mirror)=>{const L=fs.readFileSync(`${src}/${f}.bvh`,'utf8').split(/\r?\n/),J=[],st=[];let i=0,cur;for(;!/MOTION/.test(L[i]);i++){const t=L[i].trim().split(/\s+/);if(/ROOT|JOINT|End/.test(t[0])){cur={n:t[0]==='End'?'':t[1],p:st.at(-1),c:0};J.push(cur)}else if(t[0]==='{')st.push(cur);else if(t[0]==='}')st.pop();else if(t[0]==='OFFSET')cur.o=V(+t[1],+t[2],+t[3]);else if(t[0]==='CHANNELS')cur.c=+t[1]}
 const rows=L.slice(i+3).filter(l=>l.trim()).map(l=>l.trim().split(/\s+/).map(Number)),e=new T.Euler(),r=Math.PI/180,sw=b=>/[LR]$/.test(b)?b.slice(0,-1)+(b.at(-1)==='L'?'R':'L'):b;
 const fk=d=>{let k=0;const P={},q={};for(const j of J){let o=j.o.clone();if(j.c===6){o=V(d[0],d[1],d[2]);k=3}j.q=Q();if(j.c){e.set(d[k+2]*r,d[k+1]*r,d[k]*r,'ZYX');j.q.setFromEuler(e);k+=3}if(j.p){j.x=o.applyQuaternion(j.p.q).add(j.p.x);j.q.premultiply(j.p.q)}else j.x=o;const m=CMU[j.n];if(m){P[m]=j.x.clone();q[m]=j.q.clone()}}return{P,q}};
 const r0=fk(rows[0]),R={};for(const b in r0.q){R[b]=r0.q[b].clone();const n=NEXT[b];if(n)R[b].premultiply(Q().setFromUnitVectors(r0.P[n].clone().sub(r0.P[b]).normalize(),DIR[b]))}const leg=r0.P.thL.distanceTo(r0.P.caL)+r0.P.caL.distanceTo(r0.P.ftL);
 return rows.slice(1).map(d=>{const x=fk(d),P={},D={};for(const b of LIMBS){const p=x.P[b].divideScalar(leg),q=x.q[b].multiply(R[b].clone().invert()),n=mirror?sw(b):b;P[n]=mirror?V(-p.x,p.y,p.z):p;D[n]=mirror?new T.Quaternion(q.x,-q.y,-q.z,q.w):q}return{P,D}})};
const HZ=120,at=(F,t)=>{const x=T.MathUtils.clamp(t*HZ,0,F.length-1.001),i=x|0,u=x-i,a=F[i],b=F[i+1],P={},D={};for(const n of LIMBS){P[n]=a.P[n].clone().lerp(b.P[n],u);D[n]=a.D[n].clone().slerp(b.D[n],u)}return{P,D}};
const blend=(a,b,u)=>{const P={},D={};for(const n of LIMBS){P[n]=a.P[n].clone().lerp(b.P[n],u);D[n]=a.D[n].clone().slerp(b.D[n],u)}return{P,D}};
const H={limbs:LIMBS,clips:{}},rows=[];
/** f: poses; face: which way (radians) is ahead; loop */
const put=(name,f,face,x={})=>{const q=Q().setFromAxisAngle(Y,-face);let hx=0,hz=0,fl=9;for(const p of f){for(const n of LIMBS){p.P[n].applyQuaternion(q);p.D[n].premultiply(q)}fl=Math.min(fl,p.P.toL.y,p.P.toR.y);hx+=(p.P.toL.x+p.P.toR.x+p.P.ftL.x+p.P.ftR.x)/4/f.length;hz+=(p.P.toL.z+p.P.toR.z+p.P.ftL.z+p.P.ftR.z)/4/f.length}
 if(x.strokes)hx=hz=0;
 H.clips[name]={at:rows.length,n:f.length,dur:1,speed:0,...x};const last={};f.forEach(p=>{const r=[p.P.hips.x-hx,p.P.hips.y-fl+.04,p.P.hips.z-hz].map(u=>Math.round(u*20000));for(const b of LIMBS){const q=p.D[b],l=last[b]??=new T.Quaternion(0,0,0,1);if(q.dot(l)<0)q.set(-q.x,-q.y,-q.z,-q.w);last[b]=q;r.push(...q.toArray().map(u=>Math.round(u*32767)))}r.push(3);rows.push(r)});
 console.log(name,f.length,'rows, face',(face*57.3).toFixed(0),'hips',f[0].P.hips.y.toFixed(2),JSON.stringify(x));return f};
const yaw=v=>Math.atan2(v.x,v.z);
// ---- the push broom: whole strokes, each from the hand furthest back over the furthest forward to back again, 24 rows each. The recorded man has his left hand on top: mirrored
{const F=load('143/143_28',true),t=F.map((_,i)=>i/HZ),dir=V();const mid=i=>F[i].P.haR.clone().add(F[i].P.haL).sub(F[i].P.toL).sub(F[i].P.toR);
 // ahead is where the hands go to and fro
 let sx=0,sz=0,xz=0,mx=0,mz=0;const S=[];for(let i=.8*HZ|0;i<4*HZ;i++){const m=mid(i);S.push(m);mx+=m.x;mz+=m.z}mx/=S.length;mz/=S.length;for(const m of S){sx+=(m.x-mx)**2;sz+=(m.z-mz)**2;xz+=(m.x-mx)*(m.z-mz)}const a=.5*Math.atan2(2*xz,sz-sx);dir.set(Math.sin(a),0,Math.cos(a));if(dir.dot(V(0,0,1).applyQuaternion(F[200].D.hips))<0)dir.negate();
 const z=F.map((_,i)=>mid(i).dot(dir)),near=[],far=[];for(let i=30;i<4.2*HZ;i++){let lo=true,hi=true;for(let j=-24;j<=24;j++){if(z[i+j]<z[i])lo=false;if(z[i+j]>z[i])hi=false}if(lo)near.push(i);if(hi)far.push(i)}
 console.log('back',near.map(i=>t[i].toFixed(2)).join(' '),'front',far.map(i=>t[i].toFixed(2)).join(' '));
 const K=4,N=24,n0=near.findIndex(i=>t[i]>1.2),
  // he walks a little while he sweeps: here he stays where he is, only the small steps remain
  mids=F.map(p=>[0,2].map(k=>['toL','toR','ftL','ftR'].reduce((a,b)=>a+p.P[b].getComponent(k),0)/4)),here=t=>{const i=t*HZ|0,o=[0,0];let w=0;for(let j=-90;j<=90;j++){const q=mids[i+j];if(!q)continue;const c=1+Math.cos(j/90*Math.PI);o[0]+=q[0]*c;o[1]+=q[1]*c;w+=c}const p=at(F,t);for(const b of LIMBS){p.P[b].x-=o[0]/w;p.P[b].z-=o[1]/w}return p},pose=(k,u)=>{const a=near[n0+k],c=near[n0+k+1],b=far.find(i=>i>a&&i<c),x=u<.5?a+(b-a)*u*2:b+(c-b)*(u*2-1);return here(x/HZ)},f=[];
 for(let k=0;k<K;k++)for(let i=0;i<N;i++){let p=pose(k,i/N);/* the last stroke glides over into the one before the first */if(k===K-1&&i>=N/2)p=blend(p,pose(-1,i/N),(i-N/2)/(N/2));f.push(p)}
 put('Sweep',f,yaw(dir),{strokes:K});f.forEach((p,i)=>{if(i<24&&i%4===0)console.log(i,'R',p.P.haR.toArray().map(v=>v.toFixed(2)).join(),'L',p.P.haL.toArray().map(v=>v.toFixed(2)).join(),'hip',p.P.hips.toArray().map(v=>v.toFixed(2)).join())})}
// ---- one-handed, from below: back, forward, let go (row 32 of 64), and back again
const act=(name,file,marks,ahead,mirror)=>{const F=load(file,mirror),N=32,f=[];for(let i=0;i<=2*N;i++){const u=i/N;let j=0;while(j<marks.length-2&&u>marks[j+1][0])j++;const[a,ta]=marks[j],[b,tb]=marks[j+1];f.push(at(F,ta+(tb-ta)*(u-a)/(b-a)))}const g=ahead(F);put(name,f,g,{rel:.5});for(let i=0;i<=2*N;i+=8){const p=f[i].P;console.log((i/N).toFixed(2),'R',p.haR.toArray().map(v=>v.toFixed(2)).join(),'L',p.haL.toArray().map(v=>v.toFixed(2)).join(),'hip',p.hips.toArray().map(v=>v.toFixed(2)).join(),'feet',p.toL.z.toFixed(2),p.toR.z.toFixed(2))}};
act('Toss','124/124_12',[[0,.50],[.5,.97],[1,1.50],[1.4,1.72],[2,2.45]],F=>yaw(at(F,1.58).P.haR.sub(at(F,1.0).P.haR)));
// ---- with both hands, out of the knees and up
act('Heave','015/15_12',[[0,14.35],[.5,15.18],[1,15.92],[1.35,16.15],[2,16.75]],F=>{const h=V(0,0,1).applyQuaternion(at(F,15.2).D.hips);return yaw(h)});
const h=JSON.stringify(H),hb=Buffer.from(h.padEnd(Math.ceil((h.length+4)/4)*4-4)),l=Buffer.alloc(4);l.writeUInt32LE(hb.length);const all=Buffer.concat([l,hb,Buffer.from(Int16Array.from(rows.flat()).buffer)]);fs.writeFileSync(`${out}/acts.b64.json`,JSON.stringify([all.toString('base64')]));console.log(all.length/1e3,'kB',rows[0].length);
