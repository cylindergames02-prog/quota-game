/* The workers' bodies: five men in working clothes, one for every place on the shift. Bodies: Microsoft Rocketbox (tools/men.mjs), movements: Quaternius (tools/moves.mjs).
   The recordings give the way they stand, walk and run; feet that stand stay where they are, and hands go exactly to what they hold.
   Everything is worked out in the hall itself: +z is where a man looks, before he is turned by his yaw. */
import {THREE,TAU,clamp,mix,lit,scene,touch} from './core.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),X=V(1),Y=V(0,1),Z=V(0,0,1),ss=(a,b,t)=>{t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t)};
/** how tall each of them is, compared with the model */
const TALL=[.965,.95,.975,.94,.96];
const bytes=async f=>{for(let k=0;;k++)try{const r=await fetch('assets/'+f+'.b64.json'+(k?'?'+k:''));if(!r.ok)throw Error(f+' '+r.status);const t=atob((await r.json())[0]),b=new Uint8Array(t.length);for(let i=0;i<b.length;i++)b[i]=t.charCodeAt(i);return b.buffer}catch(e){if(k>3)throw e;await new Promise(r=>setTimeout(r,500*2**k))}};
const head=b=>{const n=new DataView(b).getUint32(0,true);return[JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),4+n]};
const pic=async(f,srgb)=>{const i=new Image();for(let k=0;;k++)try{i.src='assets/'+f+(k?'?'+k:'');await i.decode();break}catch(e){if(k>3)throw e;await new Promise(r=>setTimeout(r,500*2**k))}
 let s=i;if(touch){s=document.createElement('canvas');s.width=i.width/2;s.height=i.height/2;s.getContext('2d').drawImage(i,0,0,s.width,s.height)}const t=new THREE.Texture(s);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;t.flipY=false;t.needsUpdate=true;return t};
/** cloth, skin and plastic in one: roughness sits in the blue of the normal map */
const FRAG={pars:'\nuniform sampler2D tN;float sR,sM;vec3 sN;',map:'#include <map_fragment>\n{vec4 a=texture2D(tN,vUv);sN=vec3(a.xy*2.-1.,0.);sN.z=sqrt(max(.05,1.-dot(sN.xy,sN.xy)));sR=a.b;}',rough:'float roughnessFactor=clamp(sR,.2,1.);',normal:'normal=normalize(tbnUV(-vViewPosition,normal,vUv)*sN);'};
const stuff=(c,n,col=0xffffff)=>lit(new THREE.MeshStandardMaterial({map:c,color:new THREE.Color(col).multiplyScalar(.86),shadowSide:THREE.DoubleSide}),{alb:[.3,.25,.2],uniforms:{tN:{value:n}},frag:FRAG});
let moves=null,kit=null;const MEN=[];
const getMoves=()=>moves??=bytes('moves').then(b=>{const[H,at]=head(b),D=new Int16Array(b,at),W=92;for(const c of Object.values(H.clips))c.D=D.subarray(c.at*W,(c.at+c.n)*W);return H}).catch(e=>{moves=null;throw e}),getKit=()=>kit??=Promise.all([pic('men_c.webp',true),pic('men_n.webp')]).catch(e=>{kit=null;throw e});
/** a man's mesh and skeleton, fetched when he first turns up */
export const man=i=>MEN[i]??=(async()=>{const[b,c,n,M,[kc,kn]]=await Promise.all([bytes('man'+i),pic(`man${i}_c.webp`,true),pic(`man${i}_n.webp`),getMoves(),getKit()]),[H,p0]=head(b),k=TALL[i],nv=H.nv;let p=p0;const take=(T,n)=>{const a=new T(b,p,n);p+=Math.ceil(a.byteLength/4)*4;return a};
  const P=take(Uint16Array,nv*3),N=take(Int8Array,nv*4),U=take(Uint16Array,nv*2),J=take(Uint8Array,nv*4),W=take(Uint8Array,nv*4),I=take(Uint16Array,H.ni),pos=new Float32Array(nv*3);for(let v=0;v<nv*3;v++)pos[v]=(H.lo[v%3]+P[v]/65535*(H.hi[v%3]-H.lo[v%3]))*k;
  const g=new THREE.BufferGeometry(),A=(n,a,s,q)=>g.setAttribute(n,new THREE.BufferAttribute(a,s,q));A('position',pos,3);{const q=new Float32Array(nv*3);for(let v=0;v<nv;v++)for(let j=0;j<3;j++)q[v*3+j]=N[v*4+j]/127;A('normal',q,3)}A('uv',U,2,true);A('skinIndex',J,4);A('skinWeight',W,4,true);g.setIndex(new THREE.BufferAttribute(I,1));
  const geo=H.grp.map(([s,n])=>{if(!n)return null;const q=new THREE.BufferGeometry();for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);q.setIndex(new THREE.BufferAttribute(I.subarray(s,s+n),1));q.boundingSphere=new THREE.Sphere(V(0,1,0),2);return q});
  return{i,H,k,geo,M,skin:stuff(c,n,i===4?0xc4c0b8:0xffffff),kit:stuff(kc,kn),inv:H.inv.map(a=>{const m=new THREE.Matrix4().fromArray(a);m.elements[12]*=k;m.elements[13]*=k;m.elements[14]*=k;return m}),kc,kn}})().catch(e=>{MEN[i]=null;throw e});
// ---------- the skeleton in plain words
const BONE={hips:'Pelvis',sp1:'Spine',sp2:'Spine1',sp3:'Spine2',neck:'Neck',head:'Head',clL:'L_Clavicle',uaL:'L_UpperArm',faL:'L_Forearm',haL:'L_Hand',clR:'R_Clavicle',uaR:'R_UpperArm',faR:'R_Forearm',haR:'R_Hand',thL:'L_Thigh',caL:'L_Calf',ftL:'L_Foot',toL:'L_Toe0',thR:'R_Thigh',caR:'R_Calf',ftR:'R_Foot',toR:'R_Toe0'};
const LIMBS=Object.keys(BONE),NEXT={uaL:'faL',faL:'haL',uaR:'faR',faR:'haR',thL:'caL',caL:'ftL',thR:'caR',caR:'ftR'},DOWN=V(0,-1),LEFT=V(-1),DIR={uaL:X,faL:X,haL:X,uaR:LEFT,faR:LEFT,haR:LEFT,thL:DOWN,caL:DOWN,thR:DOWN,caR:DOWN},UPPER=['sp1','sp2','sp3','neck','head','clL','clR','uaL','uaR','faL','faR','haL','haR'];
/** turn so that x is where the fingers point and the palm looks along pn */
const basis=(f,pn)=>{const y=pn.clone().negate(),x=f.clone().addScaledVector(y,-f.dot(y)).normalize();return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,V().crossVectors(x,y)))};
const wp=o=>V().setFromMatrixPosition(o.matrixWorld),wq=o=>Q().setFromRotationMatrix(o.matrixWorld),t0=V(),t1=V(),t2=V(),q0=Q(),q1=Q();
export class Figure{
 constructor(m,tint){this.m=m;const{H,k}=m,B=this.bones=H.bones.map(b=>{const o=new THREE.Bone();o.name=b.n;o.position.fromArray(b.t).multiplyScalar(k);o.quaternion.fromArray(b.q);return o}),R=this.obj=new THREE.Group();R.matrixAutoUpdate=false;H.bones.forEach((b,i)=>(b.p<0?R:B[b.p]).add(B[i]));R.updateMatrixWorld(true);
  this.sk=new THREE.Skeleton(B,m.inv);this.hat=stuff(m.kc,m.kn,tint);this.hat.color.multiplyScalar(.84);const ms=[m.skin,this.hat,m.kit];m.geo.forEach((g,i)=>{if(!g)return;const o=new THREE.SkinnedMesh(g,ms[i]);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.bindMode='detached';R.add(o);o.bind(this.sk,new THREE.Matrix4())});scene.add(R);
  const by=n=>B.find(b=>b.name===n);this.b={};this.bq={};this.bp={};for(const l of LIMBS){const o=this.b[l]=by(BONE[l]);this.bq[l]=wq(o);this.bp[l]=wp(o)}const p=this.bp;
  this.ref={};for(const l of LIMBS){this.ref[l]=this.bq[l].clone();const n=NEXT[l];if(n)this.ref[l].premultiply(Q().setFromUnitVectors(t0.subVectors(p[n],p[l]).normalize().clone(),DIR[l]))}
  this.leg=p.thL.distanceTo(p.caL)+p.caL.distanceTo(p.ftL);this.arm=p.uaL.distanceTo(p.faL)+p.faL.distanceTo(p.haL);this.toe=Math.min(p.toL.y,p.toR.y);this.ank=Math.min(p.ftL.y,p.ftR.y);this.th={L:p.thL.clone().sub(p.hips),R:p.thR.clone().sub(p.hips)};
  this.hand={};for(const s of'LR'){const w=p['ha'+s],g=n=>wp(by(s+'_Finger'+n)),fd=g(2).sub(w),len=fd.length();fd.normalize();const ix=g(1).sub(g(4));ix.addScaledVector(fd,-ix.dot(fd)).normalize();const pn=s==='L'?V().crossVectors(fd,ix):V().crossVectors(ix,fd);
   this.hand[s]={fd,pn,len,ax:V().crossVectors(fd,pn),Bi:basis(fd,pn).invert(),fing:[0,1,2,3,4].map(i=>['','1','2'].map(j=>{const o=by(s+'_Finger'+i+j);return{o,q:wq(o)}})),grip:.25,point:0,g:-1,w:0,at:V(),n:V(0,-1),key:'',d:V()};this.ref['ha'+s]=this.bq['ha'+s].clone().premultiply(basis(DIR['ha'+s],DOWN).multiply(this.hand[s].Bi))}
  this.lids=['L','R'].map(s=>{const o=by(s+'EyeBlinkTop'),u=by(s+'EyeBlinkBottom');return o&&u?{o,a:o.position.clone(),d:u.position.clone().sub(o.position)}:null}).filter(Boolean);
  this.d={};for(const l of LIMBS)this.d[l]=Q();this.hip=V();this.ph=Math.random();this.t=Math.random()*9;this.wait=2;this.W={idle:1,walk:0,jog:0,run:0,crouch:0,air:0,sit:0};this.foot={L:{w:0,at:V()},R:{w:0,at:V()}};this.dip=0;this.dv=0;this.kn=false;this.kt=0;this.kw=0;this.kl=0;this.ka={};this.lt=p.thL.distanceTo(p.caL);this.lc=p.caL.distanceTo(p.ftL);this.lf=p.ftL.distanceTo(p.toL);this.turn=0;this.root=V();this.yaw=0;this.fw=V()}
 // ---- bones: whoever writes one keeps what hangs on it up to date only as far as it is needed next
 set(l,q){const o=this.b[l];o.quaternion.copy(q0.setFromRotationMatrix(o.parent.matrixWorld).invert().multiply(q));o.updateMatrix();o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix)}
 pos(l){return wp(this.b[l])}rot(l){return wq(this.b[l])}
 chain(...L){for(const l of L){const o=this.b[l];o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix)}}
 /** the mixed recordings, in the man's own space. L: [name, weight, seconds or share of a step] */
 mix(L){let sum=0;const D=this.d,h=this.hip.set(0,0,0);this.on={L:0,R:0};for(const[n,w,t]of L){if(w<.002)continue;const c=this.m.M.clips[n],u=((t%1)+1)%1*c.n,i=(u|0)%c.n,j=(i+1)%c.n,f=u-(u|0),a=c.D,p=i*92,r=j*92;sum+=w;const k=w/sum;h.x+=(mix(a[p],a[r],f)/20000-h.x)*k;h.y+=(mix(a[p+1],a[r+1],f)/20000-h.y)*k;h.z+=(mix(a[p+2],a[r+2],f)/20000-h.z)*k;
   for(let l=0;l<22;l++){const x=p+3+l*4,y=r+3+l*4;q0.set(a[x],a[x+1],a[x+2],a[x+3]).normalize();q1.set(a[y],a[y+1],a[y+2],a[y+3]).normalize();q0.slerp(q1,f);k>=1?D[LIMBS[l]].copy(q0):D[LIMBS[l]].slerp(q0,k)}if(a[p+91]&1)this.on.L+=w;if(a[p+91]&2)this.on.R+=w}h.multiplyScalar(this.leg)}
 bend(L,q){for(const l of L)this.d[l].premultiply(q)}
 /** s: x y z yaw (as he looks), vx vz, pitch, air, sit, squat, lean, twist, hit, look; hands: what they do. All of it as it is right now */
 step(dt,s){const W=this.W,v=Math.hypot(s.vx,s.vz),e=k=>1-Math.exp(-dt*k),Yq=Q().setFromAxisAngle(Y,s.yaw),fw=this.fw.set(Math.sin(s.yaw),0,Math.cos(s.yaw));this.root.set(s.x,s.y,s.z);this.yaw=s.yaw;this.t+=dt;
  // which way he goes, seen from where he looks: backwards the steps run backwards, sideways the hips turn half of the way
  let a=v>.4?Math.atan2(s.vx*fw.z-s.vz*fw.x,s.vx*fw.x+s.vz*fw.z):0,dir=1;if(Math.abs(a)>1.9||this.dir<0&&Math.abs(a)>1.4){dir=-1;a-=Math.sign(a)*Math.PI}this.dir=dir;this.turn+=(clamp(a,-1.6,1.6)-this.turn)*e(9);const hy=this.turn*.55,st=this.turn-hy;
  const gr=s.air?0:1,go=ss(.15,.9,v),r=ss(1.9,3.4,v),q=ss(6.2,8.2,v),T={sit:s.sit?1:0,crouch:0,air:s.air?1:0};for(const k in T)W[k]+=(T[k]-W[k])*e(k==='air'?14:8);const rest=(1-W.sit)*(1-W.crouch)*(1-W.air);
  // how far two steps take him: the faster, the further. The stride of the recording is stretched or cut to that
  const C=this.m.M.clips,len=v<1.2?1.35:v<4.4?mix(1.35,3.6,(v-1.2)/3.2):mix(3.6,4.7,Math.min(1,(v-4.4)/3.5)),own=mix(mix(C.Walk.speed*C.Walk.dur,C.Jog.speed*C.Jog.dur,r),C.Sprint.speed*C.Sprint.dur,q)*this.leg,was=this.ph;this.len=go>.01?clamp(len/own,.45,1.3):1;if(gr)this.ph+=dir*dt*v/len;
  this.stepped=gr&&go>.5&&(Math.floor((was-.07)*2)!==Math.floor((this.ph-.07)*2));
  this.calm=(1-go)*rest;const n=x=>this.t/C[x].dur;this.mix([['Idle',rest*(1-go),n('Idle')],['Walk',rest*go*(1-r),this.ph],['Jog',rest*go*r*(1-q),this.ph],['Sprint',rest*go*r*q,this.ph],['Crouch_Idle',W.crouch*(1-W.sit),n('Crouch_Idle')],['Jump',W.air*(1-W.sit)*(1-W.crouch),n('Jump')],['Sitting_Idle',W.sit,n('Sitting_Idle')]]);
  // knees give way when he lands
  if(this.wasAir>.25&&!s.air)this.dv-=Math.min(2.6,1+this.wasAir*2);this.wasAir=s.air?(this.wasAir||0)+dt:0;{const N=Math.ceil(dt/.008);for(let i=0;i<N;i++){const h=dt/N;this.dv+=(-this.dip*170-this.dv*19)*h;this.dip+=this.dv*h}}this.dip=clamp(this.dip,-.3,.05);
  const d=this.d,side=X,F=l=>Q().setFromAxisAngle(side,l),/* the knee goes down first, only then does he sink any lower */reach=s.kneel&&v<.5?mix(Math.min(.3,s.low||0),s.low||0,this.kh||0):s.low||0,low=Math.min(1,reach),deep=Math.max(0,reach-1);this.lowNow=low;
  this.hip.y+=.025*this.calm+this.dip-.36*low-.34*deep+(W.sit?W.sit*(s.seat??0):0);this.hip.z-=.10*low+.08*deep+.05*(s.lean||0);
  // what lies low is worked on from one knee: the right one goes down, the left foot stays in front, and that is how he gets up again
  {const want=!s.air&&!s.sit&&v<.5&&s.kneel;this.kl=want?Math.min(.1,this.kl+dt):0;if(want&&this.kl>=.1){this.kn=true;this.kw=.45}else if(!want&&(this.kw-=dt)<0||v>.5||s.air||s.sit)this.kn=false;
   this.kt=clamp(this.kt+(this.kn?dt/.55:-dt/(v>.5||s.air?.28:.65)),0,1);const u=this.kt,a=this.kf=ss(0,.62,u),h=this.kh=ss(.18,1,u);
   if(u>0){const kz=.05+.24*deep,jy=.058+Math.sqrt(this.lt**2-kz*kz),y=jy-this.th.R.y;this.hip.y=mix(this.hip.y,y,h);this.hip.z=mix(this.hip.z,-.15-.08*deep,h);
    const sl=1.25,ay=this.toe+this.lf*Math.sin(sl);this.pitchR=(sl-Math.asin(clamp((this.ank-this.toe)/this.lf,0,1)))*a;this.kR=V(this.th.R.x*1.05,ay,this.hip.z+this.th.R.z+kz-Math.sqrt(Math.max(0,this.lc**2-(ay-.058)**2)));this.kL=V(this.th.L.x*1.15,this.ank,.09)}else this.ka={}}
  // hips to where he goes, shoulders to where he looks
  if(Math.abs(hy)>.01){this.bend(LIMBS,Q().setFromAxisAngle(Y,hy));for(const[l,k]of[['sp1',.25],['sp2',.55],['sp3',1]])d[l].premultiply(Q().setFromAxisAngle(Y,-hy*k));this.bend(UPPER.slice(3),Q().setFromAxisAngle(Y,-hy))}
  const lean=(s.lean||0)+mix(.62*low+.38*deep,.36*low+.72*deep,this.kh);if(lean){d.sp1.premultiply(F(lean*.45));d.sp2.premultiply(F(lean*.75));this.bend(UPPER.slice(2),F(lean))}if(lean)this.bend(['neck','head'],F(-lean*.55));
  if(s.twist){const t=Q().setFromAxisAngle(Y,s.twist);d.sp2.premultiply(Q().setFromAxisAngle(Y,s.twist*.5));this.bend(UPPER.slice(2),t)}
  if(s.hit>.01){this.bend(['sp2','sp3','clL','clR'],F(-s.hit*.35));this.bend(['neck','head'],F(-s.hit*.75));d.head.premultiply(Q().setFromAxisAngle(Z,s.hit*.4))}
  {const p=clamp(-s.pitch,-.9,.9)+(s.nod||0);d.sp3.premultiply(F(p*.10));d.neck.premultiply(F(p*.35));d.head.premultiply(F(p*.72));if(s.look)for(const[l,k]of[['neck',.4],['head',1]])d[l].premultiply(Q().setFromAxisAngle(Y,s.look*k))}
  // into the hall
  this.world(Yq);const base=s.y;
  for(const k of'LR')this.feet(k,s,dt,base,st,dir,(this.on[k]>.5&&gr&&!W.sit)||0,Yq);
  this.miss=V();for(const k of'LR')this.reach(k,s.hands?.[k]||null,dt,Yq);
  if((this.wait-=dt)<0)this.wait=1.5+Math.random()*4;{const c=clamp(1-Math.abs(this.wait-.09)/.09,0,1);if(c!==this.lid){this.lid=c;for(const l of this.lids){l.o.position.copy(l.a).addScaledVector(l.d,c*.75)}}}
  this.obj.updateMatrixWorld(true)}
 world(Yq){const h=this.b.hips,D=this.d;h.position.copy(this.hip).applyQuaternion(Yq).add(this.root);h.parent.matrixWorld.identity();for(const l of LIMBS){q1.multiplyQuaternions(Yq,D[l]);if(l==='thL'||l==='thR'){const o=this.b[l],hp=this.b.hips;o.position.copy(this.th[l[2]]).applyQuaternion(Q().multiplyQuaternions(Yq,D.hips)).add(t0.setFromMatrixPosition(hp.matrixWorld)).applyMatrix4(new THREE.Matrix4().copy(o.parent.matrixWorld).invert())}this.set(l,q1.multiply(this.ref[l]))}}
 /** a standing foot is held by its ball; if the body wants to be somewhere else, it takes a small step */
 feet(k,s,dt,y0,st,dir,on,Yq){const f=this.foot[k],toe=this.pos('to'+k),ank=this.pos('ft'+k),W=this.W,fl=y0+this.toe,c=this.root;
  // sideways: the stride is turned, the feet stay a foot's width apart
  // the recorded idler stands with his legs wide apart, like a boxer: ordinary people do not
  if(this.calm>.01){const y=s.yaw,hx=Math.cos(y),hz=-Math.sin(y),dx=toe.x-c.x,dz=toe.z-c.z,a=(dx*hx+dz*hz)*this.calm*-.42,b=(dx*-hz+dz*hx)*this.calm*-.6,mx=hx*a-hz*b,mz=hz*a+hx*b;toe.x+=mx;toe.z+=mz;ank.x+=mx;ank.z+=mz}
  if(!s.air&&(Math.abs(st)>.02||Math.abs(this.len-1)>.02)){const y=s.yaw+this.turn*.55,hx=Math.cos(y),hz=-Math.sin(y),gx=-hz,gz=hx/* to the left and ahead of the hips */,ah=(toe.x-c.x)*gx+(toe.z-c.z)*gz,l=ah*this.len,a=l*Math.cos(st)-ah,b=l*Math.sin(st),mx=gx*a+hx*b,mz=gz*a+hz*b;toe.x+=mx;toe.z+=mz;ank.x+=mx;ank.z+=mz}
  if(s.air||W.air>.6){f.w=0;f.on=false;return}
  if(W.sit>.5){f.on=false;const a=ank.clone();a.y=Math.max(a.y,y0+this.ank);this.leg2(k,a);return}
  if(on&&!f.on){f.at.set(toe.x,fl,toe.z);f.on=true;f.st=null}if(!on){f.on=false;f.st=null}
  if(f.on){const e=Math.hypot(toe.x-f.at.x,toe.z-f.at.z),o=this.foot[k==='L'?'R':'L'],v=Math.hypot(s.vx,s.vz);if(v>.6){if(e>.14)f.at.lerp(t0.set(toe.x,fl,toe.z),1-.14/e)}else if(!f.st&&(e>.32||e>.09&&!o.st))f.st={a:f.at.clone(),u:0};f.at.y=fl}
  if(f.st){const q=f.st;q.u=Math.min(1,q.u+dt/.30);const u=q.u*q.u*(3-2*q.u);f.at.set(mix(q.a.x,toe.x,u),fl+Math.sin(Math.PI*q.u)*.06,mix(q.a.z,toe.z,u));if(q.u>=1)f.st=null}
  f.w=clamp(f.w+(f.on?dt/.09:-dt/.12),0,1);const g=toe.clone();g.y=Math.max(g.y,fl);g.lerp(f.at,f.w*f.w*(3-2*f.w));const a=ank.add(g).sub(toe);a.y=Math.max(a.y,y0+this.ank*.85);
  if(this.kt>0){/* kneeling: the feet are set down once, and follow only when he moves away from them */const w=(k==='L'?this.kL:this.kR).clone().applyQuaternion(Yq).add(c),q=this.ka[k]??=w.clone(),e=Math.hypot(w.x-q.x,w.z-q.z),u=this.kf;if(e>.07||u<.98)q.lerp(w,u<.98?1:1-.07/e);q.y=w.y;const up=Math.sin(Math.PI*u)*(k==='R'?.07:.03);a.lerp(q,u);a.y+=up;if(u>.5)f.w=0}
  this.leg2(k,a,k==='R'&&this.kt>0?this.pitchR:0)}
 leg2(k,a,pitch=0){const q=this.rot('ft'+k),t=pitch?this.rot('to'+k):null,fw=V(0,0,1).applyQuaternion(this.d.hips).applyAxisAngle(Y,this.yaw);this.two('th'+k,'ca'+k,'ft'+k,a,fw,.03+Math.max(this.kf||0,Math.min(1,this.lowNow||0))*.8);if(pitch)q.premultiply(q1.setFromAxisAngle(t1.set(Math.cos(this.yaw),0,-Math.sin(this.yaw)),pitch));this.set('ft'+k,q);this.chain('to'+k);if(t)this.set('to'+k,t)}
 /** two bones and a joint that bends towards pole */
 two(A,B,C,to,pole,pw=.03){const a=this.pos(A),b=this.pos(B),c=this.pos(C),l1=a.distanceTo(b),l2=b.distanceTo(c),d=to.clone().sub(a),L=clamp(d.length(),Math.abs(l1-l2)+.02,(l1+l2)*.997);d.normalize();const e=b.clone().sub(a),p=e.addScaledVector(d,-e.dot(d));if(pole)p.addScaledVector(pole.addScaledVector(d,-pole.dot(d)).normalize(),pw);p.normalize();
  const x=(l1*l1-l2*l2+L*L)/(2*L),y=Math.sqrt(Math.max(0,l1*l1-x*x)),el=a.clone().addScaledVector(d,x).addScaledVector(p,y),end=a.clone().addScaledVector(d,L);
  this.set(A,this.rot(A).premultiply(Q().setFromUnitVectors(b.clone().sub(a).normalize(),el.clone().sub(a).normalize())));this.chain(B,C);const b2=this.pos(B),c2=this.pos(C);this.set(B,this.rot(B).premultiply(Q().setFromUnitVectors(c2.sub(b2).normalize(),end.sub(b2).normalize())));this.chain(C)}
 /** t: {key, at: where the palm lies, pn: which way it looks, fd: the fingers (left out: straight on from the arm), grip, point, along, depth, el: elbow}. null: the arm swings as it was recorded */
 reach(k,t,dt,Yq){const h=this.hand[k],e=x=>1-Math.exp(-dt*x),Yi=Yq.clone().invert();
  if(t){if(h.key!==t.key){if(h.w>.05)h.d.copy(h.at).add(this.root).sub(t.at).applyQuaternion(Yi);else h.d.set(0,0,0);h.key=t.key;h.nw=0}h.t=t;h.d.multiplyScalar(Math.exp(-dt*9));h.nw=Math.min(1,(h.nw||0)+dt*5);h.at.copy(h.d).applyQuaternion(Yq).add(t.at).sub(this.root);const n=t0.copy(t.pn).applyQuaternion(Yi);h.n.lerp(n,h.nw).normalize();h.fdL??=V(0,0,1);if(t.fd)h.fdL.lerp(t0.copy(t.fd).applyQuaternion(Yi),h.nw).normalize()}else h.key='';
  h.w+=((t?1:0)-h.w)*e(t?.fast||(t?13:8));h.grip+=((t?.grip??.28)-h.grip)*e(14);h.point+=((t?.point??0)-h.point)*e(12);
  if(h.w>.01){const T=h.t,w=ss(0,1,h.w),pn=h.n.clone().applyQuaternion(Yq),at=h.at.clone().add(this.root),ha=this.b['ha'+k],r0=this.rot('ha'+k),p0=this.pos('ha'+k),pole=(T.el?.clone()||V(k==='L'?.45:-.45,-1,-.45)).applyQuaternion(Yq);let f=T.fd?h.fdL.clone().applyQuaternion(Yq):null;
   for(let i=0;i<(T.fd?1:3);i++){if(!T.fd){f=this.pos('ha'+k).sub(this.pos('fa'+k)).normalize();if(T.roll)f.lerp(T.roll,.45)}f.addScaledVector(pn,-f.dot(pn)).normalize();const q=basis(f,pn).multiply(h.Bi).multiply(this.bq['ha'+k]),wr=at.clone().addScaledVector(f,-h.len*(T.along??.9)).addScaledVector(pn,-(T.depth??.028));if(!i&&t&&!t.free){/* too far away: by how much, and where to */const u=wr.clone().sub(this.pos('ua'+k)),l=u.length()-this.arm*.96;if(l>0)this.miss.addScaledVector(u,l/u.length())}
    this.two('ua'+k,'fa'+k,'ha'+k,i?wr:p0.clone().lerp(wr,w),pole.clone());this.set('ha'+k,w<1?r0.clone().slerp(q,w):q);if(w<1)break}
   // part of the wrist's turn belongs to the forearm
   {const fq=this.rot('fa'+k),hq=this.rot('ha'+k),ax=this.pos('ha'+k).sub(this.pos('fa'+k)).normalize(),rel=hq.clone().multiply(q0.copy(this.ref['ha'+k]).invert()).multiply(fq.clone().multiply(q1.copy(this.ref['fa'+k]).invert()).invert());let a=2*Math.atan2(rel.x*ax.x+rel.y*ax.y+rel.z*ax.z,rel.w);if(a>Math.PI)a-=TAU;if(a<-Math.PI)a+=TAU;this.set('fa'+k,fq.premultiply(q1.setFromAxisAngle(ax,a*.55)));this.set('ha'+k,hq)}}
  const g=h.grip,pt=h.point;if(Math.abs(g+pt*9-h.g)>.004){h.g=g+pt*9;const Bq=this.bq['ha'+k];for(let i=0;i<5;i++){let par=Bq.clone();for(let j=0;j<3;j++){const{o,q}=h.fing[i][j],c=i===1?g*(1-pt):g+(i?pt*(1.3-g):0),w=q.clone();if(i)w.premultiply(Q().setFromAxisAngle(h.ax,c*[.75,1.75,2.4][j]*(1+(i-2)*.05)));else w.premultiply(Q().setFromAxisAngle(h.fd,(k==='L'?1:-1)*c*[.55,.6,.65][j])).premultiply(Q().setFromAxisAngle(h.ax,c*[.1,.4,.8][j]));o.quaternion.copy(par.clone().invert().multiply(w));par=w}}}}
 /** where the palm is right now and how it lies: for what is carried in it */
 palm(k){const h=this.hand[k],D=this.rot('ha'+k).multiply(this.bq['ha'+k].clone().invert());return{p:this.pos('ha'+k).addScaledVector(h.fd.clone().applyQuaternion(D),h.len*.86).addScaledVector(h.pn.clone().applyQuaternion(D),.034),q:D,fd:h.fd.clone().applyQuaternion(D),pn:h.pn.clone().applyQuaternion(D)}}
 gone(){scene.remove(this.obj);this.sk.dispose();this.hat.dispose()}
}
