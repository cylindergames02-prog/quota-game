// The level: warehouse A (x -66..0, z -22..22), sluice room B (x 0..15, z -9..9). All sizes in metres.
import {BW,BH,PPM,nodeAt,nodeSpot,nodeBox,drawBoard,sign_} from './board.js';
import {aside,THREE,U,T,G,ren,scene,touch,geo,meshGeo,propMat,lit,paint,one,plain,floorMat,wallMat,sr,rnd,mix,clamp,ss,HP,TAU,fmt,usd,QUOTA,DEPTHS,TYPES,LAMPS,LAMP} from './core.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import R from 'rapier';
import {cbox} from './shape.js';import {buildOffice} from './office.js';
export {cbox};
await R.init();
export {R};
export const world=new R.World({x:0,y:-14,z:0});world.timestep=1/60;
/** After every step Rapier 0.21 goes through every body and every collider, twice, to see whether a soft body was cut in pieces. There are none here, and with
    four thousand crates that took more time than the physics and left 40 MB of rubbish a second behind */
export const quick=w=>{w.mapNewSoftBodies=()=>{};return w};quick(world);
/** collision bit 8 means "inside the crate somebody is holding": nothing has it unless it is given */
export const FREE=0xfff7ffff,HELDIN=0x00080008;{const mk=world.createCollider.bind(world);world.createCollider=(d,b)=>{if((d.collisionGroups>>>0)===0xffffffff)d.setCollisionGroups(FREE);return mk(d,b)}}

export const ents=new Map(),obst=[];

export const XW=-66,XE=15,ZA=22,ZW=9,HA=11,HB=5.6,WT=.2,RS=3.3,TOP=15.2,FANY=8.1,SUNY=15;  // hall end, room B end, half depth of the hall and of room B, heights, half thickness of the dividing wall, the exhaust shaft over the sluice: radius, top, the fan in it, the light behind the fan
export const PX=7.6,PR=2.3,RIM=.2,RA=1.25,RR=PR+1.15;     // sluice centre and radius, rim height, railing arc
export const GW=2.1,GH=3.3,BTN=[4.2,2.7],SP=[-.9,4.3,-4.6],BX=-2.45,BZ=-7.0;
const SK=1.7;                                             // half width of the skylight

/* ---------- text and canvas helpers ---------- */
export const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
export const tex=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
export const SANS='"Barlow Condensed","Arial Narrow",sans-serif',STEN='"Saira Stencil One",Impact,sans-serif',MARK='"Permanent Marker",cursive';
await Promise.race([Promise.all(['700 40px "Barlow Condensed"','500 40px "Barlow Condensed"','600 40px "Barlow Condensed"','40px "Saira Stencil One"','40px "Permanent Marker"'].map(f=>document.fonts.load(f,'A$0').catch(()=>{}))),new Promise(r=>setTimeout(r,4000))]);
export const text=(g,s,x,y,px,col,{al='center',wt=700,mw,font=SANS,ls=0}={})=>{g.font=`${wt} ${px}px ${font}`;g.letterSpacing=ls+'px';g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';if(mw){const w=g.measureText(s).width;if(w>mw)g.font=`${wt} ${px*mw/w}px ${font}`}g.fillText(s,x,y);g.letterSpacing='0px'};
export const blots=(g,w,h,n,col,r0,r1)=>{for(let i=0;i<n;i++){const x=sr(0,w),y=sr(0,h),r=sr(r0,r1),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}};
export const scuff=(g,w,h,n,col)=>{g.strokeStyle=col;for(let i=0;i<n;i++){g.lineWidth=sr(.4,1.8);g.globalAlpha=sr(.1,.6);const x=sr(0,w),y=sr(0,h),a=sr(0,TAU),l=sr(4,w*.12);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}g.globalAlpha=1};
const SEG=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgedc','abc','abcdefg','abcdfg'];
/** seven-segment digits, unlit segments stay faintly visible */
export const seg7=(g,s,x,y,h,on,off,right)=>{const w=h*.52,t=h*.105,gap=h*.2,adv=w+gap;const W=[...s].reduce((a,c)=>a+(c===','?h*.13:adv),0);if(right)x-=W-gap;const k=h*.06;
 const S={a:[[0,0],[w,0]],d:[[0,h],[w,h]],g:[[0,h/2],[w,h/2]],f:[[0,0],[0,h/2]],b:[[w,0],[w,h/2]],e:[[0,h/2],[0,h]],c:[[w,h/2],[w,h]]};
 g.save();g.translate(0,y);g.transform(1,0,-.09,1,h*.05,0);for(const c of s){if(c===','){g.fillStyle=on;g.beginPath();g.arc(x-gap*.42,h+t*.2,t*.62,0,TAU);g.fill();x+=h*.13;continue}
  for(const q in S){const lit=c>='0'&&c<='9'&&SEG[c].includes(q);g.fillStyle=lit?on:off;const[[x0,y0],[x1,y1]]=S[q],hz=y0===y1;g.beginPath();if(hz){g.moveTo(x+x0+k,y0);g.lineTo(x+x0+k+t/2,y0-t/2);g.lineTo(x+x1-k-t/2,y0-t/2);g.lineTo(x+x1-k,y0);g.lineTo(x+x1-k-t/2,y0+t/2);g.lineTo(x+x0+k+t/2,y0+t/2)}else{const X=x+x0;g.moveTo(X,y0+k);g.lineTo(X+t/2,y0+k+t/2);g.lineTo(X+t/2,y1-k-t/2);g.lineTo(X,y1-k);g.lineTo(X-t/2,y1-k-t/2);g.lineTo(X-t/2,y0+k+t/2)}g.fill()}x+=adv}g.restore()};

/* ---------- materials ---------- */
export const M={
 fA:floorMat('conc','dirty',{pud:3.1,joint:[-15,0,5,6],tint:[.74,.75,.77],alb:[.15,.15,.145]}),
 fB:floorMat('conc','hangar',{pud:8.4,joint:[2.6,0,5,6],tint:[.74,.72,.68],alb:[.14,.135,.125]}),
 wA:wallMat({lm:1,dado:1.72,paint:[.92,.98,.95],top:11}),wB:wallMat({lm:1,dado:1.72,top:5.6}),cB:wallMat({lm:1,dado:0,top:99,alb:[.35,.33,.3]}),
 conc:wallMat({dado:0,top:99}),roof:one('corr',2.7,{tint:0x9aa2a8,metal:.35,lm:1,alb:[.12,.125,.13]}),
 truss:paint(0x4d5a63,{wear:.3}),blue:paint(0x23527f,{wear:.24}),orange:paint(0xc4540f,{wear:.26}),yellow:paint(0xd89a10,{wear:.3}),grey:paint(0x8c9490,{wear:.24}),gun:paint(0x3f4549,{wear:.22,metal:.25}),red:paint(0xa32114,{wear:.22}),teal:paint(0x1f7078,{wear:.32}),green:paint(0x2f5a41,{wear:.3}),cream:paint(0xbdb69e,{wear:.3}),
 pit:paint(0x4a4038,{wear:.95}),dirtySteel:paint(0x6a6f70,{wear:.62,metal:.4}),hazard:paint(0xffffff,{stripe:.3,wear:.3}),hazS:paint(0xffffff,{stripe:.14,wear:.26}),
 chrome:lit(new THREE.MeshStandardMaterial({color:0xc4c8ca,roughness:.16,metalness:1}),{alb:[.5,.5,.5]}),bolt:lit(new THREE.MeshStandardMaterial({color:0x6c6e6d,roughness:.6,metalness:.8}),{alb:[.3,.3,.3]}),
 plate:one('plate',.5,{metal:.62,rough:.82,tint:0xcfd2d4,alb:[.22,.21,.19],ns:1.3}),plateDk:one('plate',.5,{metal:.6,rough:.85,tint:0x9a9c9e,alb:[.17,.16,.15],ns:1.4}),grate:one('grate',.6,{metal:.7,alb:[.1,.095,.09],ns:1.5}),wood:one('wood',1.8,{tint:0xffe6c4,alb:[.36,.28,.2]}),
 rubber:plain(0x17181a,.82),black:plain(0x0c0d0e,.55),plastic:plain(0x22262a,.42),white:plain(0xcfccc2,.6),paper:null};
const WALLM=new Set([M.wA,M.wB,M.cB]);

/* ---------- geometry helpers: everything static ends up in one mesh per material ---------- */
/** whose piece it is: a container can be taken out of the still picture and turned (js/tipper.js) */
let tag=null;let bucket=new Map(),XF=null; // XF: frame in which the next pieces are built (containers)
/** while this is set, what is built gives way to the channel of the belts */
let cutting=false;const cuts=new Map(),cutOf=m=>{if(!cuts.has(m)){const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.defines={...m.defines,CUT:''};cuts.set(m,c)}return cuts.get(m)};
export const put=(g,mat,cast=true)=>{if(cutting&&!('CUT'in(mat.defines||{})))mat=cutOf(mat);if(g.index)g=g.toNonIndexed();for(const k in g.attributes)if(!['position','normal','uv','lm'].includes(k))g.deleteAttribute(k);if(XF)g.applyMatrix4(XF);if(tag)g.tag=tag;const k=mat.uuid+cast;if(!bucket.has(k))bucket.set(k,{mat,cast,l:[]});bucket.get(k).l.push(g)};
/** collect the pieces made by f into a group of their own (a door that has to move) */
const group=f=>{const b0=bucket,x0=XF;bucket=new Map();XF=null;f();const o=new THREE.Group();for(const{mat,cast,l}of bucket.values()){const m=new THREE.Mesh(mergeGeometries(l),mat);m.castShadow=cast;m.receiveShadow=true;o.add(m)}bucket=b0;XF=x0;return o};
const buildStatics=()=>{for(const{mat,cast,l}of bucket.values()){const m=new THREE.Mesh(mergeGeometries(l),mat);m.castShadow=cast;m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m);let s=0;for(const g of l){const n=g.attributes.position.count;if(g.tag){const P=g.tag.parts,p=P.at(-1);if(p?.mesh===m&&p.start+p.count===s)p.count+=n;else P.push({mesh:m,start:s,count:n})}s+=n}}bucket.clear()};
/** texture coordinates in metres, taken from position; offset so neighbouring parts never line up */
export const muv=(g,o=0)=>{const p=g.attributes.position,n=g.attributes.normal;if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(p.count*2),2));const u=g.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));if(ay>=ax&&ay>=az)u.setXY(i,p.getX(i)+o,p.getZ(i)+o);else if(ax>=az)u.setXY(i,p.getZ(i)+o,p.getY(i));else u.setXY(i,p.getX(i)+o,p.getY(i))}return g};
export const solid=(x,y,z,sx,sy,sz,{walk=true,ent,ry=0}={})=>{const d=R.ColliderDesc.cuboid(sx/2,sy/2,sz/2).setTranslation(x,y,z).setFriction(.8);if(ry)d.setRotation(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)));const c=world.createCollider(d);if(ent)ents.set(c.handle,ent);if(walk){const c1=Math.abs(Math.cos(ry)),s1=Math.abs(Math.sin(ry)),hx=(sx*c1+sz*s1)/2,hz=(sx*s1+sz*c1)/2;obst.push([x-hx,x+hx,y-sy/2,y+sy/2,z-hz,z+hz])}return c};
let uo=0;const nuo=()=>uo=(uo+.377)%1.7;
const box=(x,y,z,sx,sy,sz,mat,{b=.008,ry=0,rx=0,rz=0,phys,ent,cast=true}={})=>{const g=muv(cbox(sx,sy,sz,b),nuo());if(rx||ry||rz)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')));put(g.translate(x,y,z),mat,cast);if(phys)solid(x,y,z,sx,sy,sz,{ent,ry})};
const v3=a=>new THREE.Vector3(...a),UPV=new THREE.Vector3(0,1,0);
const between=(a,b,g,mat,cast,roll=0)=>{a=v3(a);b=v3(b);const q=new THREE.Quaternion().setFromUnitVectors(UPV,b.clone().sub(a).normalize());if(roll)q.multiply(new THREE.Quaternion().setFromAxisAngle(UPV,roll));put(g.applyMatrix4(new THREE.Matrix4().compose(a.add(b).multiplyScalar(.5),q,new THREE.Vector3(1,1,1))),mat,cast)};
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const beam=(a,b,w,mat,d=w,cast=true)=>between(a,b,muv(cbox(w,len(a,b),d,.006),nuo()),mat,cast);
export const cylG=(r0,r1,L,seg=14,open=false)=>{const g=new THREE.CylinderGeometry(r0,r1,L,seg,1,open),u=g.attributes.uv,n=g.attributes.normal,p=g.attributes.position,o=nuo();for(let i=0;i<u.count;i++)if(Math.abs(n.getY(i))>.9)u.setXY(i,p.getX(i)+o,p.getZ(i));else u.setXY(i,u.getX(i)*TAU*Math.max(r0,r1)+o,u.getY(i)*L);return g};
const rod=(a,b,r,mat,seg=14,cast=true)=>between(a,b,cylG(r,r,len(a,b),seg),mat,cast);
const at=(g,x,y,z,rx=0,ry=0,rz=0)=>g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(1,1,1)));
/** hex bolt with washer; n = outward direction */
const bolt=(p,n,r=.014,mat=M.bolt)=>{const q=new THREE.Quaternion().setFromUnitVectors(UPV,v3(n).normalize()),m=new THREE.Matrix4().compose(v3(p),q,new THREE.Vector3(1,1,1));put(new THREE.CylinderGeometry(r*1.65,r*1.65,r*.35,10).translate(0,r*.17,0).applyMatrix4(m),mat,false);put(new THREE.CylinderGeometry(r*.92,r,r*.9,6).translate(0,r*.75,0).applyMatrix4(m),mat,false)};
/** I-beam between two points; w flange width, h depth; roll turns it about its axis */
const ibeam=(a,b,w,h,mat,roll=0,t=.014)=>{const L=len(a,b),G=[cbox(w,L,t,.003).translate(0,0,h/2-t/2),cbox(w,L,t,.003).translate(0,0,-h/2+t/2),cbox(t*.8,L,h-t*2,.002)];for(const g of G)between(a,b,muv(g,nuo()),mat,true,roll)};
export const lathe=(pts,seg=48)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg),u=g.attributes.uv,R0=Math.max(...pts.map(p=>p[0]));let L=0;const ac=pts.map((p,i)=>L+=i?Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]):0);for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*TAU*R0,ac[i%pts.length]);return g};
/** pipe with proper round elbows */
const pipe=(pts,r,mat,seg=16)=>{const P=pts.map(v3),k=r*2.4,c=new THREE.CurvePath();let pr=P[0];for(let i=1;i<P.length-1;i++){const a=P[i].clone().add(P[i-1].clone().sub(P[i]).setLength(k)),b=P[i].clone().add(P[i+1].clone().sub(P[i]).setLength(k));c.add(new THREE.LineCurve3(pr,a));c.add(new THREE.QuadraticBezierCurve3(a,P[i],b));pr=b}c.add(new THREE.LineCurve3(pr,P.at(-1)));
 const L=c.getLength(),o=nuo();for(const q of c.curves){const l=q.getLength(),g=new THREE.TubeGeometry(q,q.isLineCurve3?1:8,r,seg),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)*TAU*r+o,u.getX(i)*l+o);put(g,mat)}};
/** bolted flange pair on a pipe running along axis ax (0 x, 1 y, 2 z) */
const flange=(p,ax,r,mat,nb=8)=>{const d=.022,o=(k,q=0,s=0)=>{const v=[...p];v[ax]+=k;v[(ax+1)%3]+=q;v[(ax+2)%3]+=s;return v};rod(o(-d*2),o(-.004),r*1.42,mat,26);rod(o(.004),o(d*2),r*1.42,mat,26);rod(o(-.005),o(.005),r*1.3,M.rubber,20,false);for(let i=0;i<nb;i++){const a=(i+.5)/nb*TAU,q=Math.cos(a)*r*1.23,s=Math.sin(a)*r*1.23,n=[0,0,0];n[ax]=1;bolt(o(d*2,q,s),n,r*.055+.004);n[ax]=-1;bolt(o(-d*2,q,s),n,r*.055+.004)}};
const collar=(p,ax,r,mat,th=.03)=>{const a=[...p],b=[...p];a[ax]-=th/2;b[ax]+=th/2;rod(a,b,r*1.5,mat,28)};
const cable=(pts,r=.012,mat=M.rubber,n=40)=>{const c=new THREE.CatmullRomCurve3(pts.map(v3),false,'centripetal');put(new THREE.TubeGeometry(c,n,r,7),mat,false)};
const conduit=(pts,r=.013)=>{pipe(pts,r,M.grey,8);for(let i=0;i<pts.length-1;i++){const a=v3(pts[i]),b=v3(pts[i+1]),n=Math.floor(a.distanceTo(b)/1.1);for(let k=1;k<=n;k++){const p=a.clone().lerp(b,k/(n+1));put(muv(cbox(.05,.05,.05,.004)).scale(1,.5,1).translate(...p.toArray()),M.gun,false)}}};
/** scanned prop, origin at the centre of its base (or top) */
const pBox=n=>{const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const m of geo.props[n])for(let k=0;k<3;k++){b[k]=Math.min(b[k],m.min[k]);b[k+3]=Math.max(b[k+3],m.max[k])}return b};
export const propParts=(n,piv='base')=>{const b=pBox(n),o=piv==='base'?[-(b[0]+b[3])/2,-b[1],-(b[2]+b[5])/2]:piv==='top'?[-(b[0]+b[3])/2,-b[4],-(b[2]+b[5])/2]:piv==='back'?[-(b[0]+b[3])/2,-(b[1]+b[4])/2,-b[2]]:[-(b[0]+b[3])/2,-(b[1]+b[4])/2,-(b[2]+b[5])/2];return geo.props[n].map(m=>({g:meshGeo(m).translate(...o),mat:propMat(m.t),size:[b[3]-b[0],b[4]-b[1],b[5]-b[2]]}))};
/** what the upgrade puts on it: silver tape round the rim, over two corners, and an end that will not stick. size, low: as basketParts gives them */
const TAPE=[];export const basketTape=(s,low)=>{const[a,h,b]=[s[0]/2+.004,low-.034,s[2]/2+.004],L=[],e=.0035,w=.040,add=(x,y,z,i,j,k,ry=0,rz=0,rx=0)=>L.push(muv(cbox(i,j,k,.001)).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(1,1,1))));
 for(const q of[-1,1]){add(q*a,h,0,e,w,2*b+e);add(0,h+.003*q,q*b,2*a+e,w,e)}for(const[x,z]of[[-1,-1],[1,-1],[1,1]]){const l=.17;add(x*(a-l/2),low+.003,z*(b-l/2),l*1.5,e,w,x*z*HP/2);add(x*(a-l),low-.022,z*(b+.003),w,.052,e);add(x*(a+.003),low-.022,z*(b-l),e,.052,w)}add(a*.38,h-.050,b+.012,w,.072,e,0,.16,-.22);
 TAPE[0]??=plain(0x585d61,.5);const g=mergeGeometries(L.map(q=>q.index?q.toNonIndexed():q));return{g,mat:TAPE[0]}};
/** the carried basket, w wide: the owner's own model if there is one, else a plastic crate. size: of the room inside */
export const basketParts=w=>{const own=!!geo.props.basket,L=propParts(own?'basket':'pcrate','c'),z=L[0].size,t=z[2]>z[0],k=w/Math.max(z[0],z[2]),h=own?1:.8,i=own&&geo.props.basket[0].inner||[1,1,1];return{size:[w*i[0],z[1]*k*h*i[1],Math.min(z[0],z[2])*k*i[2]],low:z[1]*k*h/2,parts:L.map(({g,mat})=>{g.scale(k,k*h,k);if(t)g.rotateY(HP);return{g,mat}})}};
const prop=(n,x,y,z,ry=0,s=1,{piv,rx=0,rz=0,cast=true}={})=>{for(const{g,mat}of propParts(n,piv))put(at(g.scale(s,s,s),x,y,z,rx,ry,rz),mat,cast)};

/* ---------- lightmapped surfaces ---------- */
const TX=.07,AW=1024;export const charts=[];
const chart=(n,ua,u0,u1,va,v0,v1,fa,f,nrm,tx=TX)=>charts.push({n,ua,u0,u1,va,v0,v1,fa,f,nrm,w:Math.ceil((u1-u0)/tx)+2,h:Math.ceil((v1-v0)/tx)+2});
const TA=.15;chart('fA',0,XW,0,2,-ZA,ZA,1,0,1,TA);chart('fB',0,0,XE,2,-ZW,ZW,1,0,1);
chart('wAw',2,-ZA,ZA,1,0,HA,0,XW,1,TA);chart('wAe',2,-ZA,ZA,1,0,HA,0,-WT,-1,.1);chart('wAn',0,XW,-WT,1,0,HA,2,-ZA,1,TA);chart('wAs',0,XW,-WT,1,0,HA,2,ZA,-1,TA);
chart('wBw',2,-ZW,ZW,1,0,HB,0,WT,1);chart('wBe',2,-ZW,ZW,1,0,HB,0,XE,-1);chart('wBn',0,WT,XE,1,0,HB,2,-ZW,1);chart('wBs',0,WT,XE,1,0,HB,2,ZW,-1);
chart('cAn',0,XW,-WT,2,-ZA,-SK,1,HA,-1,TA);chart('cAs',0,XW,-WT,2,SK,ZA,1,HA,-1,TA);chart('cB',0,WT,XE,2,-ZW,ZW,1,HB,-1);
export let lmH=0;{let x=0,y=0,h=0;for(const c of[...charts].sort((a,b)=>b.h-a.h)){if(x+c.w>AW){x=0;y+=h;h=0}c.x=x;c.y=y;x+=c.w;h=Math.max(h,c.h)}lmH=y+h}
const surf=(n,mat,holes=[],outer)=>{const c=charts.find(q=>q.n===n),sh=new THREE.Shape((outer||[[c.u0,c.v0],[c.u1,c.v0],[c.u1,c.v1],[c.u0,c.v1]]).map(p=>new THREE.Vector2(...p)));for(const h of holes)sh.holes.push(h);const g=new THREE.ShapeGeometry(sh,72),p=g.attributes.position,k=p.count,P=new Float32Array(k*3),N=new Float32Array(k*3),L=new Float32Array(k*2),uv=g.attributes.uv;
 for(let i=0;i<k;i++){const u=p.getX(i),v=p.getY(i);P[i*3+c.ua]=u;P[i*3+c.va]=v;P[i*3+c.fa]=c.f;N[i*3+c.fa]=c.nrm;uv.setXY(i,u,v);L[i*2]=(c.x+1+(u-c.u0)/(c.u1-c.u0)*(c.w-2))/AW;L[i*2+1]=(c.y+1+(v-c.v0)/(c.v1-c.v0)*(c.h-2))/lmH}
 g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('lm',new THREE.BufferAttribute(L,2));const ix=g.index.array,a=v3([P[ix[0]*3],P[ix[0]*3+1],P[ix[0]*3+2]]),b=v3([P[ix[1]*3],P[ix[1]*3+1],P[ix[1]*3+2]]),d=v3([P[ix[2]*3],P[ix[2]*3+1],P[ix[2]*3+2]]),nn=b.sub(a).cross(d.sub(a));if(nn.getComponent(c.fa)*c.nrm<0)for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}put(g,mat,n!=='fA'&&n!=='fB')};
const hole=pts=>new THREE.Path(pts.map(p=>new THREE.Vector2(...p)));
M.fA.defines.CUT=M.fB.defines.CUT='';surf('fA',M.fA);{const h=new THREE.Path();h.absarc(PX,0,PR+.2,0,TAU,true);surf('fB',M.fB,[h])}
for(const n of['wAw','wAn','wAs'])surf(n,M.wA);for(const n of['wBn','wBs'])surf(n,M.wB);
const gate=[[-GW,0],[-GW,GH],[GW,GH],[GW,0]],outE=(h,z)=>[[-z,0],[-GW,0],[-GW,GH],[GW,GH],[GW,0],[z,0],[z,h],[-z,h]];
surf('wAe',M.wA,[],outE(HA,ZA));surf('wBw',M.wB,[],outE(HB,ZW));
const DW=1.35,DH=2.95,DD=.32;surf('wBe',M.wB,[],[[-ZW,0],[-DW,0],[-DW,DH],[DW,DH],[DW,0],[ZW,0],[ZW,HB],[-ZW,HB]]);
surf('cAn',M.roof);surf('cAs',M.roof);{const h=new THREE.Path();h.absarc(PX,0,RS+.1,0,TAU,true);surf('cB',M.cB,[h])}
// collision for the shell
/** the pieces of the floor that js/belt.js takes out and puts back with a channel in them: hall, sluice room up to the pit, and the ring round it on that side */
export const floors=[solid((XW-.2)/2,-.5,0,-XW+.2,1,ZA*2,{walk:false})];{const r=PR+.05;floors.push(solid((PX-r-.2)/2,-.5,0,PX-r+.2,1,ZW*2,{walk:false}));for(const[x0,x1,z0,z1]of[[PX+r,XE,-ZW,ZW],[PX-r,PX+r,-ZW,-r],[PX-r,PX+r,r,ZW]])solid((x0+x1)/2,-.5,(z0+z1)/2,x1-x0,1,z1-z0,{walk:false})}
solid(XW-.5,HA/2,0,1,HA,ZA*2+2);solid(XE+.5,HB/2,0,1,HB,ZW*2+2);for(const q of[-1,1]){solid(XW/2,HA/2,q*(ZA+.5),-XW+1,HA,1);solid(XE/2+.2,HB/2,q*(ZW+.5),XE,HB,1);solid(0,HA/2,q*(ZA+GW)/2,.4,HA,ZA-GW)}
solid(0,(HA+GH)/2,0,.4,HA-GH,GW*2,{walk:false});solid(XW/2,HA+.9,0,-XW+1,1,ZA*2+2,{walk:false});for(const[x0,x1,z0,z1]of[[-.5,PX-RS,-ZW-1,ZW+1],[PX+RS,XE+.5,-ZW-1,ZW+1],[PX-RS,PX+RS,-ZW-1,-RS],[PX-RS,PX+RS,RS,ZW+1]])solid((x0+x1)/2,HB+.5,(z0+z1)/2,x1-x0,1,z1-z0,{walk:false});for(let i=0;i<12;i++){const a=(i+.5)/12*TAU,q=RS+.25;solid(PX+Math.cos(a)*q,(HB+TOP)/2,Math.sin(a)*q,.5,TOP-HB,2,{ry:-a,walk:false})}solid(PX,TOP-1.5,0,RS*2,.4,RS*2,{walk:false});
// blockers so that no light leaks round the outside (also used by the light baker)
const shell=new THREE.MeshBasicMaterial({color:0,side:THREE.DoubleSide});shell.userData.alb=[0,0,0];
for(const[x,y,z,sx,sy,sz]of[[XW-.15,HA/2,0,.1,HA+1.5,ZA*2+1],[XW/2,HA/2,ZA+.15,-XW+1,HA+1.5,.1],[XW/2,HA/2,-ZA-.15,-XW+1,HA+1.5,.1],[XW/2,HA+.12,(ZA+SK)/2+.15,-XW+.6,.06,ZA-SK+.1],[XW/2,HA+.12,-(ZA+SK)/2-.15,-XW+.6,.06,ZA-SK+.1],[.1,(HA+HB)/2+.2,0,.1,HA-HB+.6,ZA*2+1],[.1,HB/2,(ZA+ZW)/2+.3,.1,HB+1,ZA-ZW+.3],[.1,HB/2,-(ZA+ZW)/2-.3,.1,HB+1,ZA-ZW+.3]]){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz).translate(x,y,z),shell);m.castShadow=true;scene.add(m)}
{const h=new THREE.Path(),q=new THREE.Shape([[-.1,-9.3],[15.3,-9.3],[15.3,9.3],[-.1,9.3]].map(p=>new THREE.Vector2(...p)));h.absarc(PX,0,RS+.14,0,TAU,true);q.holes.push(h);for(const g of[new THREE.ShapeGeometry(q,48).rotateX(HP).translate(0,HB+.12,0),new THREE.CylinderGeometry(RS+.14,RS+.14,TOP-HB,48,1,true).translate(PX,(TOP+HB)/2+.1,0)]){const m=new THREE.Mesh(g,shell);m.castShadow=true;scene.add(m)}}

/* ---------- skirting, wall kerbs ---------- */
const kerb=(x0,z0,x1,z1,mat=M.conc)=>{const dx=x1-x0,dz=z1-z0;box((x0+x1)/2,.06,(z0+z1)/2,Math.abs(dx)||.07,.12,Math.abs(dz)||.07,mat,{b:.012})};
kerb(XW,-ZA+.03,-WT,-ZA+.03);kerb(XW,ZA-.03,-WT,ZA-.03);kerb(XW+.03,-ZA,XW+.03,ZA);kerb(-WT-.03,-ZA,-WT-.03,-GW-.6);kerb(-WT-.03,GW+.6,-WT-.03,ZA);
kerb(WT,-ZW+.03,XE,-ZW+.03);kerb(WT,ZW-.03,XE,ZW-.03);kerb(WT+.03,-ZW,WT+.03,-GW-.6);kerb(WT+.03,GW+.6,WT+.03,ZW);kerb(XE-.03,-ZW,XE-.03,-DW-.2);kerb(XE-.03,DW+.2,XE-.03,ZW);

/* ---------- roof of the hall: skylight, trusses, columns ---------- */
export const skyM=new THREE.MeshBasicMaterial({map:tex(cv(1024,128,(g,w,h)=>{g.fillStyle='#a9c4da';g.fillRect(0,0,w,h);blots(g,w,h,70,'rgba(235,244,255,.6)',10,80);blots(g,w,h,60,'rgba(50,62,70,.55)',4,30);g.fillStyle='rgba(60,66,66,.5)';for(let i=0;i<40;i++)g.fillRect(sr(0,w),h-sr(2,16),sr(8,50),16)})),color:new THREE.Color(.24,.31,.40)});skyM.userData.sky=1;
{const m=new THREE.Mesh(new THREE.PlaneGeometry(-XW,SK*2).rotateX(HP).translate(XW/2,HA+.62,0),skyM);scene.add(m);
 for(const q of[-1,1]){box(XW/2,HA+.3,q*(SK+.05),-XW,.66,.1,M.truss,{b:.01});box(XW/2,HA-.02,q*(SK+.03),-XW,.06,.2,M.truss)}for(const x of[XW+.05,-.25])box(x,HA+.3,0,.1,.66,SK*2,M.truss);
 for(let x=XW+1.5;x<-.3;x+=1.5)box(x,HA+.56,0,.05,.09,SK*2,M.truss);for(const z of[-.85,0,.85])box(XW/2,HA+.55,z,-XW,.07,.05,M.truss)}
const TR=[-4,-12,-20,-28,-36,-44,-52,-60],CZ=9.25,Y0=9.5,Y1=10.6;
for(const x of TR){for(const y of[Y0,Y1])for(const e of[-.05,.05])box(x+e,y,0,.075,.13,ZA*2-.36,M.truss,{b:.006});
 for(let i=0;i<22;i++){const z=-ZA+i*2,t=i%2;beam([x,t?Y0:Y1,z+(i===0?.2:0)],[x,t?Y1:Y0,z+2-(i===21?.2:0)],.06,M.truss,.06);if(i)box(x+.09,t?Y0+.07:Y1-.07,z,.012,.28,.4,M.truss,{b:.002})}
 for(const z of[-ZA+.12,-CZ,CZ,ZA-.12]){const w=Math.abs(z)>ZA-1,q=Math.sign(z);ibeam([x,.03,z],[x,w?HA:Y0,z],.24,.26,M.truss);box(x,.02,z-(w?q*.08:0),.46,.04,.5,M.truss,{b:.006});for(const e of[-.18,.18])for(const f of w?[-q]:[-1,1])bolt([x+e,.04,z-(w?q*.08:0)+f*.2],[0,1,0],.02);
  if(!w){solid(x,3,z,.28,6,.3);for(const f of[-1,1])box(x,.8,z+f*.137,.25,1.4,.012,M.hazS,{b:.002});for(const f of[-1,1])box(x+f*.126,.8,z,.012,1.4,.262,M.hazS,{b:.002});for(const f of[-1,1]){beam([x,Y0-1.1,z],[x,Y0,z+f*1.1],.07,M.truss);beam([x,Y0-1.5,z],[x+f*1.3,Y0-.75,z],.07,M.truss)}box(x,Y0-1.3,z,.3,.5,.3,M.truss,{b:.004})}}}
// lattice girders along the rows of columns
for(const z of[-CZ,CZ]){for(const y of[Y0-.8,Y0-.06])for(const e of[-.045,.045])box(XW/2,y,z+e,-XW-.4,.11,.07,M.truss,{b:.006});for(let i=0,x=XW+.3;x<-1.2;x+=1,i++)beam([x,i%2?Y0-.8:Y0-.06,z],[x+1,i%2?Y0-.06:Y0-.8,z],.045,M.truss)}
for(const z of[-19.5,-17,-14.5,-12,-9.5,-7,-4.6,-2.4,2.4,4.6,7,9.5,12,14.5,17,19.5])box(XW/2,HA-.1,z,-XW,.18,.07,M.truss,{b:.006});
/* services hung below the trusses */
const strap=(x,y,z,r,top)=>{rod([x,y+r,z],[x,top,z],.008,M.bolt,6,false);put(new THREE.TorusGeometry(r+.006,.009,6,22).scale(1,1,2.2).rotateY(HP).translate(x,y,z),M.gun,false)};
pipe([[XW,9.02,-7.0],[-WT,9.02,-7.0]],.2,M.grey,18);for(const x of TR)strap(x,9.02,-7,.2,Y0-.05);for(let x=-62.5;x<-1;x+=6)flange([x,9.02,-7],0,.2,M.grey,8);for(const x of[XW+.02,-WT-.02])collar([x,9.02,-7],0,.2,M.grey);
pipe([[XW,9.2,-6.3],[-WT,9.2,-6.3]],.06,M.red,10);for(const x of TR)strap(x,9.2,-6.3,.06,Y0-.05);for(let x=-64;x<-1;x+=4){rod([x,9.14,-6.3],[x,9.0,-6.3],.016,M.red,8);put(lathe([[0,-.02],[.035,-.015],[.03,0],[.012,.01]],10).translate(x,8.99,-6.3),M.bolt,false)}for(const x of[XW+.02,-WT-.02])collar([x,9.2,-6.3],0,.06,M.red);
{const s=1.45,L=1.42*s,y=8.98,z=6.35;for(let x=XW+.02;x<-WT-.4;x+=L-.02){for(const{g,mat}of propParts('duct','c')){g.scale(s,s,s).rotateY(HP);put(g.translate(Math.min(x+L/2,-WT-L/2),y,z),mat)}}for(const x of TR)strap(x,y,z,.19*s,Y0-.05);for(const x of[-9.4,-31])for(const{g,mat}of propParts('ductF','c'))put(at(g.scale(1.1,1.1,1.1),x,y-.2,z-.16,-HP*.62,Math.PI,0),mat);for(const x of[XW+.02,-WT-.02])collar([x,y,z],0,.2*s,M.dirtySteel)}

/* ---------- gate: portal scanner through the wall ---------- */
{const D=.62,q1=GW-.02,th=.34; // liner
 for(const q of[-1,1]){box(0,(GH-.03)/2,q*(GW-.015),D*2+.1,GH-.03,.07,M.gun,{b:.01});solid(0,GH/2,q*(GW+.22),1.34,GH,.5)}box(0,GH-.035,0,D*2+.1,.07,GW*2,M.gun,{b:.01});
 for(const s of[-1,1]){const x=s*(D-.14);for(const q of[-1,1]){box(x,(GH+th)/2-.0,q*(GW+th/2-.02),.36,GH+th,th,M.cream,{b:.03});box(x+s*.186,.72,q*(GW+th/2-.02),.016,1.36,th-.05,M.hazard,{b:.004});box(x+s*.186,2.1,q*(GW+th/2-.02),.012,1.0,.2,M.gun,{b:.004});for(const y of[.1,1.5,2.75,3.4])for(const e of[-.12,.12])bolt([x+s*.181,y,q*(GW+th/2-.02)+e],[s,0,0],.013);box(x,.012,q*(GW+th/2-.02),.46,.024,th+.1,M.gun,{b:.006})}
  box(x,GH+th/2,0,.36,th,GW*2+.02,M.cream,{b:.03});box(x+s*.186,GH+th/2,0,.012,.2,GW*2-.3,M.gun,{b:.004})}
 // light curtain strips
 for(const q of[-1,1]){box(0,1.62,q*(GW-.075),.09,3.0,.06,M.black,{b:.012});}
 // threshold
 cutting=true;box(0,.012,0,1.5,.024,GW*2-.1,M.plate,{b:.006,cast:false});for(const s of[-1,1])box(s*.78,.008,0,.1,.016,GW*2-.1,M.hazS,{b:.006,cast:false});cutting=false}
export const curtDots=new THREE.MeshBasicMaterial({color:new THREE.Color(.5,1.6,3.2)});{const P=[];for(const q of[-1,1])for(let i=0;i<30;i++)P.push(new THREE.CircleGeometry(.009,8).rotateY(q>0?Math.PI:0).translate(0,.2+i*.098,q*(GW-.106)));put(mergeGeometries(P.map(g=>g.toNonIndexed())),curtDots,false)}
export const curtain=new THREE.Mesh(new THREE.PlaneGeometry(GW*2-.2,GH-.2),new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(0x57b8ff)},o:{value:.06},t:U.time},transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 c;uniform float o,t;void main(){float l=smoothstep(.75,1.,abs(fract(v.y*30.)-.5)*2.);float e=smoothstep(.45,.5,abs(v.x-.5))*.8;gl_FragColor=vec4(c*(o*(.35+l*1.6+e)*(.85+.15*sin(t*3.+v.y*9.))),1.);}'}));curtain.position.set(0,GH/2+.02,0);curtain.rotation.y=HP;scene.add(curtain);
const beaconOn=(x,y,z,col,em)=>{box(x,y+.015,z,.22,.03,.22,M.gun,{b:.006});rod([x,y+.03,z],[x,y+.07,z],.085,M.black,20);const m=new THREE.Mesh(lathe([[.062,0],[.062,.11],[.05,.15],[.025,.17],[0,.172]],22),new THREE.MeshStandardMaterial({color:col,emissive:em,emissiveIntensity:.1,roughness:.2}));m.position.set(x,y+.07,z);scene.add(m);for(let i=0;i<4;i++){const a=i*HP+.4,c=Math.cos(a)*.082,s=Math.sin(a)*.082;rod([x+c,y+.06,z+s],[x+c,y+.21,z+s],.005,M.bolt,6,false)}put(new THREE.TorusGeometry(.082,.005,6,20).rotateX(HP).translate(x,y+.21,z),M.bolt,false);put(new THREE.TorusGeometry(.082,.005,6,20).rotateX(HP).translate(x,y+.14,z),M.bolt,false);return m};
export const beacon=beaconOn(-.48,GH+.34,0,0x5a1208,0xff2a0c);export const siren=new THREE.PointLight(0xff3010,0,11);siren.position.set(-1.1,GH+.6,0);scene.add(siren);

/* ---------- signs ---------- */
/** printed plate with thickness and screws, or a glowing screen; ry = which way it faces */
/** A picture whose sides can be halved six times without a remainder: otherwise each smaller copy that the graphics card makes for looking from afar is
    a little shifted against the one before, and the writing slides about as one walks. The picture stays in the corner, its edges are drawn on into the rest */
const even=(w,h,f)=>{const E=n=>Math.ceil(n/64)*64,c=cv(E(w),E(h),()=>{}),t=tex(c);t.repeat.set(w/c.width,h/c.height);t.offset.set(0,1-h/c.height);
 const draw=f=>{const g=c.getContext('2d');g.save();g.clearRect(0,0,c.width,c.height);f(g,w,h);g.restore();if(c.width>w)g.drawImage(c,w-1,0,1,h,w,0,c.width-w,h);if(c.height>h)g.drawImage(c,0,h-1,c.width,1,0,h,c.width,c.height-h);t.needsUpdate=true};draw(f);return[t,draw]};
export const sign=(x,y,z,w,h,ry,f,{glow,r=340,t=.014,back=M.gun,screws=!glow,alpha,rough=.55,self=0}={})=>{const[tx,draw]=even(Math.round(w*r),Math.round(h*r),f),mat=glow?new THREE.MeshBasicMaterial({map:tx}):lit(new THREE.MeshStandardMaterial({map:tx,roughness:rough,transparent:!!alpha,...(self?{emissive:0xffffff,emissiveMap:tx,emissiveIntensity:self}:{})}),{alb:[.3,.28,.24]}),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat),n=new THREE.Vector3(Math.sin(ry),0,Math.cos(ry)),s=new THREE.Vector3(Math.cos(ry),0,-Math.sin(ry));if(back){put(at(muv(cbox(w+.012,h+.012,t,.004)),x+n.x*t/2,y,z+n.z*t/2,0,ry),back)}m.position.set(x+n.x*(t+.0015),y,z+n.z*(t+.0015));m.rotation.y=ry;m.receiveShadow=true;m.userData.glow=glow;scene.add(m);
 if(screws)for(const a of[-1,1])for(const b of[-1,1]){const e=a*(w/2-.035);bolt([x+s.x*e+n.x*(t+.002),y+b*(h/2-.035),z+s.z*e+n.z*(t+.002)],n.toArray(),.007)}
 m.redraw=draw;return m};
export const wearSign=(g,w,h,k=1)=>{blots(g,w,h,10*k,'rgba(30,20,10,.28)',w*.02,w*.13);scuff(g,w,h,60*k,'rgba(235,230,215,.55)');scuff(g,w,h,40*k,'rgba(25,18,12,.7)');const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(20,12,6,.18)');q.addColorStop(.25,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(20,12,6,.3)');g.fillStyle=q;g.fillRect(0,0,w,h)};
sign(-WT-.012,4.62,0,3.3,.8,-HP,(g,w,h)=>{g.fillStyle='#a3190f';g.fillRect(0,0,w,h);g.strokeStyle='#efe9dc';g.lineWidth=h*.028;g.strokeRect(h*.06,h*.06,w-h*.12,h*.88);g.fillStyle='#efe9dc';g.beginPath();g.arc(h*.56,h*.5,h*.33,0,TAU);g.fill();g.strokeStyle='#a3190f';g.lineWidth=h*.055;g.beginPath();g.arc(h*.56,h*.5,h*.27,0,TAU);g.stroke();g.fillStyle='#2a1a10';g.fillRect(h*.42,h*.4,h*.28,h*.22);g.fillStyle='#a3190f';g.fillRect(h*.42,h*.47,h*.28,h*.02);g.save();g.translate(h*.56,h*.5);g.rotate(-.78);g.fillRect(-h*.27,-h*.028,h*.54,h*.056);g.restore();text(g,'NO CRATES BEYOND THIS POINT',h*1.02,h*.4,h*.34,'#efe9dc',{al:'left',mw:w-h*1.18});text(g,'Junk only. You will be scanned.',h*1.02,h*.72,h*.19,'#efe9dc',{al:'left',wt:500});wearSign(g,w,h,2)},{r:420});
// printed posters: paper sheet, slightly curled, held by tape
/** every poster: where it hangs, which way it looks and what it says */
export const POSTERS=[];const poster=(x,y,z,ry,a,b,bg='#d8d2bf',fg='#23211c',icon)=>{POSTERS.push([x,y,z,ry,typeof a==='string'?a:'']);const w=.84,h=1.14,c=cv(512,704,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=fg;g.lineWidth=5;g.strokeRect(20,20,W-40,H-40);if(typeof a!=='string')g.drawImage(a,0,0,W,H);else{const L=a.split('|'),sz=88;L.forEach((l,i)=>text(g,l,W/2,H*(icon?.52:.26)+i*sz*.98,sz,fg,{mw:W-80}));icon?.(g,W,H,fg);g.fillStyle=fg;g.fillRect(40,H*.855,W-80,4);text(g,b,W/2,H*.91,30,fg,{wt:500,mw:W-70})}g.strokeStyle='rgba(0,0,0,.10)';g.lineWidth=2;g.beginPath();g.moveTo(0,H/2);g.lineTo(W,H/2);g.moveTo(W/2,0);g.lineTo(W/2,H);g.stroke();blots(g,W,H,14,'rgba(90,62,24,.20)',20,120);scuff(g,W,H,30,'rgba(255,255,255,.4)')});
 const g=new THREE.PlaneGeometry(w,h,14,18),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/w+.5,v=p.getY(i)/h+.5,k=ss(.5,0,Math.hypot((1-u)*1.1,v)),k2=ss(.35,0,Math.hypot(u,v));p.setZ(i,.004+k*k*.09+k2*k2*.05+Math.sin(u*9+v*4)*.0015)}g.computeVertexNormals();const m=new THREE.Mesh(g,lit(new THREE.MeshStandardMaterial({map:tex(c),roughness:.85,side:THREE.DoubleSide}),{alb:[.4,.37,.3]}));m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;scene.add(m);
 const s=[Math.cos(ry),-Math.sin(ry)],n=[Math.sin(ry),Math.cos(ry)];for(const[e,f,r]of[[-1,1,.7],[1,1,-.7],[-1,-.96,-.7]]){const q=new THREE.PlaneGeometry(.13,.04).rotateZ(r);put(at(q,x+s[0]*e*(w/2-.02)+n[0]*.0075,y+f*(h/2-.02),z+s[1]*e*(w/2-.02)+n[1]*.0075,0,ry),tapeM,false)}};
export const tapeM=lit(new THREE.MeshPhysicalMaterial({color:0xb9945a,roughness:.28,transparent:true,opacity:.78,clearcoat:.5,side:THREE.DoubleSide}),{alb:[.35,.26,.14]});
const eye=(g,W,H,c)=>{g.strokeStyle=g.fillStyle=c;g.lineWidth=12;g.beginPath();g.moveTo(W*.18,H*.25);g.quadraticCurveTo(W/2,H*.06,W*.82,H*.25);g.quadraticCurveTo(W/2,H*.42,W*.18,H*.25);g.stroke();g.beginPath();g.arc(W/2,H*.243,W*.105,0,TAU);g.fill();g.fillStyle='#d8d2bf';g.beginPath();g.arc(W*.53,H*.225,W*.03,0,TAU);g.fill()};
const zero=(g,W,H,c)=>text(g,'0',W/2,H*.27,300,c);
const fall=(g,W,H,c)=>{g.strokeStyle=g.fillStyle=c;g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(W*.14,H*.38);g.lineTo(W*.42,H*.38);g.moveTo(W*.68,H*.38);g.lineTo(W*.86,H*.38);g.stroke();for(const[x,y,r]of[[.55,.15,.3],[.5,.27,-.5],[.6,.42,.9]]){g.save();g.translate(W*x,H*y);g.rotate(r);g.fillRect(-26,-26,52,52);g.restore()}};
const cup=(g,W,H,c)=>{g.strokeStyle=g.fillStyle=c;g.fillRect(W*.34,H*.2,W*.27,H*.17);g.lineWidth=14;g.beginPath();g.arc(W*.62,H*.28,34,-1.3,1.3);g.stroke();g.lineWidth=8;for(const x of[.4,.475,.55]){g.beginPath();g.moveTo(W*x,H*.175);g.quadraticCurveTo(W*(x+.04),H*.145,W*x,H*.115);g.stroke()}g.strokeStyle='#a3190f';g.lineWidth=18;g.beginPath();g.arc(W*.48,H*.25,W*.24,0,TAU);g.moveTo(W*.31,H*.37);g.lineTo(W*.65,H*.13);g.stroke()};
poster(-WT-.002,1.98,-5.9,-HP,'SMILE!|THE POSTER|IS WATCHING','Human Resources',undefined,undefined,eye);
poster(WT+.002,1.98,-4.35,HP,'DAYS SINCE|ANYONE ASKED|A QUESTION','Workplace safety board','#c8961f','#201c14',zero);
poster(XE-.002,1.98,-4.4,-HP,'IF IT FALLS,|IT WAS NEVER|YOURS','Sluice Operations','#35525f','#e9e2cf',fall);
poster(3.4,1.98,ZW-.002,Math.PI,'BREAKS ARE|SMOKING FOR|THE WEAK','Workers\' Union (dissolved)','#cfc6ad','#3a1d12',cup);
// the later posters. Icons are drawn in a square of 100 around (0, 0), about as wide as the poster's upper half is high
const icon=(k,f)=>(g,W,H,c)=>{g.save();g.translate(W/2,H*.245);g.scale(k*W/245,k*W/245);g.strokeStyle=g.fillStyle=c;g.lineCap=g.lineJoin='round';f(g,c,(d,w)=>{const p=new Path2D(d);if(w){g.lineWidth=w;g.stroke(p)}else g.fill(p)},(d,w,o)=>{g.save();g.globalCompositeOperation='source-over';g.strokeStyle=g.fillStyle=o;const p=new Path2D(d);if(w){g.lineWidth=w;g.stroke(p)}else g.fill(p);g.restore()});g.restore()};
const hat=bg=>icon(1.05,(g,c,p,q)=>{p('M-40 14C-42 -30 -20 -42 0 -42C20 -42 42 -30 40 14Z');p('M-54 14H54C54 26 44 28 30 28H-30C-44 28 -54 26 -54 14Z');q('M-13 -39L-11 6M13 -39L11 6',4,bg);q('M2 -44L-7 -26L6 -16L-5 0L3 12',5,bg)});
const load=icon(1.0,(g,c,p)=>{g.fillRect(-46,-50,92,46);p('M-40 -2H40',5);g.beginPath();g.arc(-20,16,8.5,0,TAU);g.fill();p('M-8 12C6 4 20 10 24 26L20 34L4 24Z');p('M-6 16L-22 4L-26 -2M18 30L4 38L10 54M22 28L30 40L26 54',8);p('M2 54H14M20 54H33',6)});
const duckIcon=bg=>icon(1.0,(g,c,p,q)=>{g.lineWidth=9;g.beginPath();g.arc(-6,-8,40,0,TAU);g.stroke();q('M-6 -44A36 36 0 1 0 -5.9 -44Z',0,bg);p('M24 24L48 50',14);p('M-30 2C-30 20 -18 22 -6 22C12 22 20 12 20 -4C14 2 8 0 4 -2C8 -8 8 -14 5 -19C0 -28 -16 -27 -18 -15L-28 -12L-19 -7C-18 -4 -20 -2 -24 -1C-28 0 -30 0 -30 2Z');q('M-9 -17A2.6 2.6 0 1 0 -8.9 -17Z',0,bg)});
const pitIcon=bg=>icon(1.05,(g,c,p,q)=>{for(let i=0;i<16;i++){g.save();g.rotate(i*TAU/16);g.fillRect(-5,-52,10,14);g.restore()}g.beginPath();g.arc(0,0,44,0,TAU);g.fill();g.strokeStyle=bg;for(const[r,w]of[[36,3],[28,2.5],[21,2],[15,1.6]]){g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}});
const noTime=bg=>icon(1.05,(g,c,p,q)=>{g.lineWidth=9;g.beginPath();g.arc(0,0,44,0,TAU);g.stroke();for(let i=0;i<12;i++){g.save();g.rotate(i*TAU/12);g.fillRect(i%3?-1.6:-3,-36,i%3?3.2:6,i%3?6:11);g.restore()}g.beginPath();g.arc(0,0,4,0,TAU);g.fill();p('M-16 46L-22 54M16 46L22 54',6)});
const broomIcon=bg=>icon(1.05,(g,c,p,q)=>{g.fillRect(-3.5,-54,7,72);g.beginPath();g.roundRect(-34,16,68,11,3);g.fill();p('M-32 29H32L37 52H-37Z');q('M-22 32L-25 50M-11 32L-13 50M0 32V50M11 32L13 50M22 32L25 50',2.4,bg);p('M-52 54H-44M44 54H54M-50 40H-46M47 42H51',5)});
const greybeard=bg=>icon(1.05,(g,c,p,q)=>{p('M-34 -14C-22 -20 -16 -22 -13 -28L6 -56L3 -46L14 -27C18 -21 24 -18 33 -14C16 -8 -16 -8 -34 -14Z');p('M-15 -8C-6 -5 6 -5 15 -8L16 4C26 10 30 28 32 54H-32C-30 28 -26 10 -16 4Z');q('M-12 -4C-4 -2 4 -2 12 -4L11 4C10 20 5 32 0 40C-5 32 -10 20 -11 4Z',0,bg);p('M-8 2H-3M3 2H8M0 4V10',2.6);p('M46 54V-34',6);p('M46 -34C36 -40 38 -54 47 -55C56 -54 57 -44 50 -42',5);p('M18 18L44 6',9)});
const cat=bg=>icon(1.05,(g,c,p,q)=>{p('M-20 -22L-24 -50L-8 -40H8L24 -50L20 -22C22 -10 14 -4 10 -2C24 10 28 30 26 52H-26C-28 30 -24 10 -10 -2C-14 -4 -22 -10 -20 -22Z');p('M24 48C46 50 52 32 42 22C36 16 32 24 37 28',7);q('M-12 -24C-9 -28 -6 -28 -3 -24C-6 -21 -9 -21 -12 -24ZM12 -24C9 -28 6 -28 3 -24C6 -21 9 -21 12 -24Z',0,bg);q('M-3 -16H3L0 -12Z',0,bg);q('M-8 -15L-30 -19M-8 -13L-30 -11M8 -15L30 -19M8 -13L30 -11',1.6,bg);q('M0 30V52M-9 40V52M9 40V52',2.4,bg)});
const chain=bg=>icon(1.05,(g,c,p)=>{for(const[x,y,r]of[[-36,20,-.55],[-12,6,-.55],[12,-8,-.55],[36,-22,-.55]]){g.save();g.translate(x,y);g.rotate(r+(x===12?.5:0));g.lineWidth=x===12?7.5:9;g.beginPath();if(x===12){g.arc(-6,0,9.5,Math.PI*.35,Math.PI*1.65);g.moveTo(12,-9.5);g.arc(8,0,9.5,-Math.PI/2+.2,Math.PI/2-.9)}else g.roundRect(-19,-9.5,38,19,9.5);g.stroke();g.restore()}});
aside(4242,()=>{const C=['#d8d2bf','#23211c'],Y=['#c8961f','#201c14'],B=['#35525f','#e9e2cf'],S=['#cfc6ad','#3a1d12'],R=['#64190f','#eadfca'],G2=['#4c5a41','#e6dfc6'];
 poster(-WT-.002,2.02,9.15,-HP,'HARD HATS|ARE FOR|MORALE','Workplace safety board',...Y,hat(Y[0]));
 poster(-WT-.002,1.95,10.35,-HP,'REPORT|SUSPICIOUS|DUCKS','Internal Affairs',...S,duckIcon(S[0]));
 poster(-WT-.002,2.0,-10.5,-HP,'THE FLOOR|REMEMBERS|YOU','Cleaning Services (one broom)',...G2,broomIcon(G2[0]));
 poster(WT+.002,2.02,-5.6,HP,'YOUR SHIFT|ENDS|EVENTUALLY','Time Department',...C,noTime(C[0]));
 poster(XE-.002,1.95,-3.44,-HP,'IT IS|ONLY|A HOLE','Sluice Operations',...R,pitIcon(R[0]));
 poster(XE-.002,2.0,3.85,-HP,'LIFT WITH|YOUR BACK.|WE HAVE MORE','Human Resources',...C,load);
 poster(4.6,2.03,ZW-.002,Math.PI,'TEAMWORK|IS|MANDATORY','Department of Voluntary Work',...B,chain(B[0]));
 // two for those who go to the pictures
 poster(-WT-.002,2.13,-3.95,-HP,'YOU SHALL|NOT PASS|WITH A CRATE','Gate Operations (one old man)',...C,greybeard(C[0]));
 poster(-WT-.002,1.97,-12.2,-HP,'MISSING:|ONE CAT,|GINGER','Last seen on a very quiet ship',...S,cat(S[0]));
 // finished pictures from the folder own/ (tools/own.mjs) hang where there is still room
 [[-WT-.002,2.0,11.55,-HP],[XE-.002,2.0,2.75,-HP],[-WT-.002,1.97,12.7,-HP],[XE-.002,1.97,-5.5,-HP]].forEach((p,i)=>{const t=T.posters?.[i];if(t)poster(...p,t.image,'')})});
sign(-WT-.001,1.62,2.78,.3,.42,-HP,(g,w,h)=>{g.fillStyle='#a3190f';g.fillRect(0,0,w,h);text(g,'FIRE',w/2,h*.24,w*.34,'#efe9dc');text(g,'EXTINGUISHER',w/2,h*.46,w*.15,'#efe9dc',{mw:w*.86});text(g,'Ask your supervisor',w/2,h*.68,w*.085,'#efe9dc',{wt:500});text(g,'before any fire.',w/2,h*.79,w*.085,'#efe9dc',{wt:500});wearSign(g,w,h)},{r:700});

/* ---------- floor paint ---------- */
/** fresh: words that have to be read are not worn away as much as the lines */
const decal=(map,{fresh,...o}={})=>lit(new THREE.MeshStandardMaterial({map,transparent:true,roughness:.62,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,depthWrite:false,...o}),{alb:[.2,.17,.08],defines:{CUT:'',FRESH:fresh?'.92':'.70'},frag:{map:'#include <map_fragment>\n float dw=fb(vW.xz*2.2+4.)*.55+fb(vW.xz*19.)*.45;diffuseColor.a*=smoothstep(FRESH,FRESH-.18,dw)*.88;diffuseColor.rgb*=.6+.7*fb(vW.xz*1.1);'}});
const yel=decal(tex(cv(8,8,(g,w,h)=>{g.fillStyle='#d39b12';g.fillRect(0,0,w,h)})));
const strip=(x,z,sx,sz)=>put(new THREE.PlaneGeometry(sx,sz).rotateX(-HP).translate(x,.0025,z),yel,false);
for(const z of[-2.42,2.42]){strip(-4.6,z,6.8,.1);strip((XW-8.8)/2,z,-XW-9.2,.1)}for(const q of[-1,1])for(const z of[9.62,12.62])strip((XW-8.8)/2,q*z,-XW-9.2,.1);
const stencil=(x,z,w,h,rot,f,fresh)=>{const t=tex(cv(64*Math.round(w*5),64*Math.round(h*5),f)),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h).rotateX(-HP).rotateY(rot).translate(x,.003,z),decal(t,{fresh}));m.receiveShadow=true;m.renderOrder=1;scene.add(m);return m};
const chev=(g,w,h)=>{g.fillStyle='#d39b12';for(let i=0;i<3;i++){const y=h*(.02+i*.32);g.beginPath();g.moveTo(w/2,y);g.lineTo(w,y+h*.24);g.lineTo(w,y+h*.36);g.lineTo(w/2,y+h*.12);g.lineTo(0,y+h*.36);g.lineTo(0,y+h*.24);g.fill()}};
/** what is painted along the middle of the floor, and what takes its place, whole and beside it, once a belt runs there */
const mid=[],byside=[],words=(a,b,k)=>(g,w,h)=>{text(g,a,w/2,h*.28,h*k,'#d8d2c0',{font:STEN,wt:400,mw:w});text(g,b,w/2,h*.76,h*k,'#d8d2c0',{font:STEN,wt:400,mw:w})};
export const floorWords=belt=>{for(const m of mid)m.visible=!belt;for(const m of byside)m.visible=belt};
for(const x of[-3.1,-7.6,-37.8])mid.push(stencil(x,0,.8,1.1,-HP,chev));mid.push(stencil(-1.55,0,2.6,.52,-HP,(g,w,h)=>text(g,'JUNK ONLY',w/2,h*.55,h*.95,'#d8d2c0',{font:STEN,wt:400,mw:w}),true));
for(const q of[-1,1])byside.push(stencil(-1.75,q*1.68,1.36,.92,-HP,words('JUNK','ONLY',.5),true));byside.push(stencil(-22.6,1.68,1.36,.92,-HP,words('SLUICE','22 M',.46),true),stencil(-53,1.68,1.36,.92,-HP,words('TURN','AROUND',.46),true));
stencil(13.35,0,2.3,1.5,-HP,(g,w,h)=>{g.strokeStyle='#d39b12';g.lineWidth=16;g.strokeRect(8,8,w-16,h-16);text(g,'KEEP',w/2,h*.33,h*.33,'#d39b12',{font:STEN,wt:400});text(g,'CLEAR',w/2,h*.68,h*.33,'#d39b12',{font:STEN,wt:400})});
mid.push(stencil(-22.6,0,2.0,1.3,-HP,(g,w,h)=>{text(g,'SLUICE',w/2,h*.3,h*.42,'#d8d2c0',{font:STEN,wt:400,mw:w});text(g,'22 M',w/2,h*.75,h*.42,'#d8d2c0',{font:STEN,wt:400,mw:w})}),stencil(-53,0,2.0,1.3,-HP,(g,w,h)=>{text(g,'TURN',w/2,h*.3,h*.46,'#d8d2c0',{font:STEN,wt:400,mw:w});text(g,'AROUND',w/2,h*.75,h*.42,'#d8d2c0',{font:STEN,wt:400,mw:w})}));floorWords(false);

/* ---------- the sluice ---------- */
export const pitWall=(()=>{const pts=[];for(let y=.05,k=0;y>-15;k++){const o=PR+(k%2?.07:0);pts.push([o,y],[o,y-.1]);y-=.125}const g=lathe(pts,96);const ng=g.toNonIndexed();ng.computeVertexNormals();const p=ng.attributes.position,n=ng.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),l=Math.hypot(x,z),ny=n.getY(i),h=Math.sqrt(Math.max(0,1-ny*ny));n.setXYZ(i,-x/l*h,ny,-z/l*h)}const m=new THREE.Mesh(ng.translate(PX,0,0),paint(0x4a4038,{wear:.95}).clone());m.material.onBeforeCompile=M.pit.onBeforeCompile;m.material.customProgramCacheKey=M.pit.customProgramCacheKey;m.material.defines={...M.pit.defines,CUT:''};m.material.side=THREE.DoubleSide;m.receiveShadow=true;scene.add(m);return m})();
{cutting=true;const r=PR;put(lathe([[r+.44,-.02],[r+.43,.1],[r+.40,.165],[r+.35,.195],[r+.3,RIM],[r+.235,RIM],[r+.225,RIM-.02],[r+.055,RIM-.02],[r+.045,RIM],[r+.02,RIM-.008],[r,.165],[r,-.12]],112).translate(PX,0,0),M.dirtySteel);
 // teeth
 const s=new THREE.Shape([[0,-.085],[.10,-.05],[.17,-.03],[.185,0],[.17,.03],[.10,.05],[0,.085]].map(p=>new THREE.Vector2(...p))),tg=new THREE.ExtrudeGeometry(s,{depth:.085,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1}).rotateX(-HP);for(let i=0;i<40;i++){const a=i/40*TAU;put(at(muv(tg.clone(),nuo()),PX+Math.cos(a)*(r+.012),.03,Math.sin(a)*(r+.012),0,Math.PI-a),i%2?M.yellow:M.dirtySteel)}
 for(let i=0;i<28;i++){const a=(i+.5)/28*TAU;bolt([PX+Math.cos(a)*(r+.268),RIM,Math.sin(a)*(r+.268)],[0,1,0],.021)}
 // radial grating round the rim, in framed sectors over a dark channel
 const r0=r+.45,r1=r+1.33,N=16;{const g=new THREE.RingGeometry(r0,r1,128,1).rotateX(-HP),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=i%129/128;u.setXY(i,k*Math.round(TAU*(r0+r1)/2/.6)*.6,Math.hypot(x,z)>r0+.1?.88:0)}put(g.translate(PX,.006,0),M.grate,false)}
 for(const q of[r0,r1])put(lathe([[q-.022,0],[q-.022,.014],[q-.016,.018],[q+.016,.018],[q+.022,.014],[q+.022,0]].reverse(),128).translate(PX,0,0),M.dirtySteel,false);
 for(let i=0;i<N;i++){const a=(i+.5)/N*TAU,m=(r0+r1)/2;put(at(muv(cbox(r1-r0,.018,.05,.004),nuo()),PX+Math.cos(a)*m,.009,Math.sin(a)*m,0,-a),M.dirtySteel,false);for(const q of[r0+.09,r1-.09])bolt([PX+Math.cos(a)*q,.018,Math.sin(a)*q],[0,1,0],.009)}
 // painted hazard ring
 const w0=r1+.05,w1=r1+.33,hz=new THREE.RingGeometry(w0,w1,160,1).rotateX(-HP),u=hz.attributes.uv,K=54;for(let i=0;i<u.count;i++)u.setXY(i,i%161/160*K,i<161?0:.9);put(hz.translate(PX,.0025,0),decal((()=>{const t=tex(cv(256,128,(g,w,h)=>{g.fillStyle='#d39b12';g.fillRect(0,0,w,h);g.fillStyle='#131312';for(const o of[-w,0,w]){g.beginPath();g.moveTo(o+0,h);g.lineTo(o+w/2,h);g.lineTo(o+w,0);g.lineTo(o+w/2,0);g.fill()}}),true);return t})()),false);
 const n=28,wd=2*(PR+1)*Math.tan(Math.PI/n);for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,w=[solid(PX+Math.cos(a)*(PR+.55),-7.5,Math.sin(a)*(PR+.55),1.1,15,wd,{walk:false,ry:-a}),solid(PX+Math.cos(a)*(PR+.2),RIM/2,Math.sin(a)*(PR+.2),.42,RIM,wd*.85,{walk:false,ry:-a})];if(i>11&&i<16)floors.push(...w)}cutting=false}
export const ringM=new THREE.MeshBasicMaterial({color:new THREE.Color(1.9,.85,.22)});ringM.userData.emit=[5,2.2,.55];for(let y=-.62;y>-9;y-=1.75){const m=new THREE.Mesh(new THREE.TorusGeometry(PR+.045,.016,6,96).rotateX(HP).translate(PX,y,0),ringM);scene.add(m);for(const e of[-.045,.045]){const c=new THREE.Mesh(new THREE.TorusGeometry(PR+.035,.02,6,96).rotateX(HP).translate(PX,y+e,0),M.gun);scene.add(c)}}
export const GN=48,gauge=new THREE.InstancedMesh(cbox(.1,.02,.17,.006),new THREE.MeshBasicMaterial(),GN);for(let i=0;i<GN;i++){const a=Math.PI+(i+.5)/GN*TAU;gauge.setMatrixAt(i,new THREE.Matrix4().makeRotationY(-a).setPosition(PX+Math.cos(a)*(PR+.14),RIM-.012,Math.sin(a)*(PR+.14)));gauge.setColorAt(i,new THREE.Color(0x222222))}gauge.frustumCulled=false;scene.add(gauge);
{cutting=true;for(let i=0;i<GN;i++){const a=Math.PI+i/GN*TAU;put(at(muv(cbox(.17,.02,.03,.004)),PX+Math.cos(a)*(PR+.14),RIM-.01,Math.sin(a)*(PR+.14),0,-a),M.gun,false)}cutting=false}
/** the little lamps on the rim stand aside for a belt this wide */
export const notch=w=>{const m=new THREE.Matrix4();for(let i=0;i<GN;i++){const a=Math.PI+(i+.5)/GN*TAU,x=Math.cos(a)*(PR+.14),z=Math.sin(a)*(PR+.14);m.makeRotationY(-a).setPosition(PX+x,RIM-.012,z);if(x<0&&Math.abs(z)<w)m.scale(new THREE.Vector3(0,0,0));gauge.setMatrixAt(i,m)}gauge.instanceMatrix.needsUpdate=true};
/* railing: posts on bolted plates, top and mid rail, toe board */
const railPosts=(P,mat)=>{for(const[x,z,ry]of P){rod([x,.01,z],[x,1.04,z],.021,mat,12);box(x,.007,z,.13,.014,.13,mat,{b:.003,ry});for(const a of[-1,1])for(const b of[-1,1]){const c=Math.cos(ry),s=Math.sin(ry),u=a*.045,v=b*.045;bolt([x+u*c+v*s,.014,z-u*s+v*c],[0,1,0],.007)}put(new THREE.SphereGeometry(.03,12,8).translate(x,1.04,z),mat);put(new THREE.SphereGeometry(.026,10,8).translate(x,.56,z),mat)}};
{const arc=(r,a)=>[PX+Math.cos(a)*r,Math.sin(a)*r],pts=(r,y,n=40)=>Array.from({length:n+1},(_,i)=>{const[x,z]=arc(r,-RA+i/n*RA*2);return new THREE.Vector3(x,y,z)}),tube=(y,r,m)=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts(RR,y)),80,r,10),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)*.13,u.getX(i)*RR*RA*2);put(g,m)};tube(1.04,.024,M.orange);tube(.56,.018,M.orange);
 const P=[];for(let i=0;i<=8;i++){const a=-RA+i/8*RA*2,[x,z]=arc(RR,a);P.push([x,z,-a]);world.createCollider(R.ColliderDesc.cylinder(.51,.05).setTranslation(x,.51,z))}railPosts(P,M.orange);
 const g=lathe([[RR-.034,.03],[RR-.034,.15],[RR-.028,.15],[RR-.028,.03]],8);const sh=new THREE.CylinderGeometry(RR-.03,RR-.03,.13,64,1,true,HP-RA,RA*2);const u=sh.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*RR*RA*2,u.getY(i)*.13);const shi=sh.clone();shi.scale(1,1,1);const ix=shi.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}for(let i=0;i<shi.attributes.normal.count;i++)shi.attributes.normal.setXYZ(i,-shi.attributes.normal.getX(i),0,-shi.attributes.normal.getZ(i));for(const q of[sh,shi])put(q.translate(PX,.1,0),M.hazS);
 const[sx,sz]=arc(RR-.03,0);sign(sx,.8,sz,.62,.32,-HP,(g,w,h)=>{g.fillStyle='#d39b12';g.fillRect(0,0,w,h);g.strokeStyle='#16140f';g.lineWidth=7;g.strokeRect(9,9,w-18,h-18);text(g,'MIND THE GAP',w/2,h*.38,h*.32,'#16140f',{mw:w*.86});text(g,'The gap minds you back.',w/2,h*.72,h*.17,'#16140f',{wt:500});wearSign(g,w,h)},{r:600})}
/* iris blades */
export const BL=12,blades=[],iris=new THREE.Group();iris.position.x=PX;scene.add(iris);
{const a=Math.PI/BL,s=new THREE.Shape(),r=PR+.1,k=11,gp=.006;s.moveTo(.05,0);const ed=(sg,i)=>{const d=.05+i/k*(r-.05),o=(i%2?.028:-.028)+(sg>0?-gp:gp);return[Math.cos(sg*a)*d-Math.sin(sg*a)*o,Math.sin(sg*a)*d+Math.cos(sg*a)*o]};for(let i=1;i<=k;i++)s.lineTo(...ed(-1,i));s.absarc(0,0,r,-a+.004,a-.004,false);for(let i=k;i>=1;i--)s.lineTo(...ed(1,i));
 const g=muv(new THREE.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.01,bevelThickness:.014,bevelSegments:2}).rotateX(-HP)),B=[];const rib=(l,w,h,x,y)=>B.push(muv(cbox(l,h,w,.008).translate(x,y,0),B.length*.4));rib(PR*.6,.07,.05,PR*.62,.105);const hz=muv(cbox(.22,.016,.62,.004).translate(PR*.93-.02,.09,0));
 const bs=[];for(const[x,z]of[[.55,0],[1.0,.14],[1.0,-.14],[1.7,.3],[1.7,-.3],[2.15,0]])bs.push(new THREE.CylinderGeometry(.02,.024,.016,8).translate(x,x===.55||x===2.15?.135:.09,z));const rg=mergeGeometries(B),bg=mergeGeometries(bs);
 for(let i=0;i<BL;i++){const p=new THREE.Group();p.rotation.y=i/BL*TAU;const sl=new THREE.Group();for(const[q,m]of[[g,M.plateDk],[rg,M.dirtySteel],[hz,M.hazS],[bg,M.bolt]]){const o=new THREE.Mesh(q,m);o.receiveShadow=true;sl.add(o)}p.add(sl);iris.add(p);blades.push(sl)}}
export const hatchBody=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased());

/* ---------- button console ---------- */
export const btnTilt=.42,btnPos=new THREE.Vector3(BTN[0]-.035,1.1,BTN[1]);
{const[x,z]=BTN;box(x,.012,z,.5,.024,.46,M.gun,{b:.006});for(const a of[-1,1])for(const b of[-1,1])bolt([x+a*.2,.024,z+b*.18],[0,1,0],.014);box(x+.02,.42,z,.24,.8,.26,M.yellow,{b:.02});box(x-.105,.4,z,.008,.5,.19,M.gun,{b:.003});for(const y of[.2,.6])for(const b of[-.07,.07])bolt([x-.11,y,z+b],[-1,0,0],.006);
 const s=new THREE.Shape([[-.24,.0],[.22,.0],[.22,.27],[.17,.29],[-.24,.105]].map(p=>new THREE.Vector2(...p))),g=muv(new THREE.ExtrudeGeometry(s,{depth:.44,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}));put(g.translate(x,.82,z-.22),M.yellow);solid(x,.45,z,.5,.9,.46,{ent:{kind:'flush'}});
 const n=[-Math.sin(btnTilt),Math.cos(btnTilt),0],on=(d,e=0,f=0)=>[btnPos.x+n[0]*d-n[1]*e,btnPos.y+n[1]*d+n[0]*e*1,btnPos.z+f],c0=on(-.06),c1=on(-.018);rod(c0,c1,.15,M.black,36);rod(on(-.03),on(-.004),.128,M.chrome,36);
 for(const q of[-1,1]){pipe([on(-.07,-.13,q*.19),on(.12,-.13,q*.19),on(.12,.13,q*.19),on(-.07,.13,q*.19)],.011,M.chrome,10)}
 {const c=world.createCollider(R.ColliderDesc.cuboid(.24,.16,.24).setTranslation(x,1.1,z));ents.set(c.handle,{kind:'flush'})}
 sign(x-.107,.42,z,.17,.4,-HP,(g,w,h)=>{g.fillStyle='#14130f';g.fillRect(0,0,w,h);g.strokeStyle='#d39b12';g.lineWidth=5;g.strokeRect(6,6,w-12,h-12);text(g,'OPEN',w/2,h*.2,w*.36,'#e0a81c');text(g,'SLUICE',w/2,h*.36,w*.3,'#e0a81c');g.fillStyle='#e0a81c';g.beginPath();g.moveTo(w*.5,h*.5);g.lineTo(w*.68,h*.64);g.lineTo(w*.32,h*.64);g.fill();text(g,'Hands clear.',w/2,h*.76,w*.13,'#cfc8b4',{wt:500});text(g,'You are paid on release.',w/2,h*.85,w*.11,'#cfc8b4',{wt:500});wearSign(g,w,h)},{r:900,t:.004,screws:false});
 // armoured cable to the rim
 const a=Math.atan2(z,x-PX),ex=PX+Math.cos(a)*(PR+1.34),ez=Math.sin(a)*(PR+1.34);beam([x+.1,.02,z-.05],[ex,.02,ez],.04,M.rubber,.12)}
export const btn=new THREE.Mesh(lathe([[0,.092],[.05,.09],[.085,.08],[.107,.058],[.11,.035],[.1,.02],[.075,.012],[.075,-.05]].reverse(),44),lit(new THREE.MeshPhysicalMaterial({color:0xb00d08,emissive:0xff1a08,emissiveIntensity:.5,roughness:.28,clearcoat:.8,clearcoatRoughness:.12}),{gi:1.2}));btn.position.copy(btnPos);btn.rotation.z=btnTilt;btn.castShadow=true;scene.add(btn);
export const amber=[[4.35,-2.35],[10.75,-2.75]].map(([x,z])=>{box(x,.01,z,.24,.02,.24,M.gun);for(const a of[-1,1])for(const b of[-1,1])bolt([x+a*.09,.02,z+b*.09],[0,1,0],.01);rod([x,.02,z],[x,1.5,z],.032,M.yellow,14);box(x,1.5,z,.12,.02,.12,M.gun);solid(x,.75,z,.12,1.5,.12);return beaconOn(x,1.5,z,0x7a4406,0xff8a10)});

/* ---------- sluice room: beams, pillars, pipework ---------- */
for(const x of[2.9,12.4]){box(x,HB-.17,0,.42,.34,ZW*2,M.conc,{b:.02});for(const q of[-1,1]){if(q>0)continue;/* none in front of the boards and the monitoring desk */const z=q*5.95;box(x,(HB-.34)/2,z,.62,HB-.34,.62,M.conc,{b:.03,phys:true});for(const[dx,dz]of[[1,1],[1,-1],[-1,1],[-1,-1]]){box(x+dx*.285,.62,z+dz*.306,.06,1.2,.012,M.hazS,{b:.003});box(x+dx*.306,.62,z+dz*.285,.012,1.2,.06,M.hazS,{b:.003})}}}
for(const q of[-1,1])box(7.65,HB-.1,q*(ZW+RS+.4)/2,.3,.2,ZW-RS-.4,M.conc,{b:.015});
const NZ=-8.3;for(const y of[2.5,3.6]){pipe([[WT,y,NZ],[XE,y,NZ]],.36,M.yellow,28);for(const x of[1.7,4.3,7.0,9.7,12.2,14.1])flange([x,y,NZ],0,.36,M.yellow,14);for(const x of[WT+.02,XE-.02])collar([x,y,NZ],0,.36,M.gun,.05)}
for(const x of[3,5.7,8.4,11,13.2]){ibeam([x,.03,NZ-.02],[x,4.15,NZ-.02],.12,.14,M.gun,HP);box(x,.015,NZ,.3,.03,.3,M.gun);for(const y of[2.5,3.6]){box(x,y-.39,NZ+.1,.14,.05,.62,M.gun);put(new THREE.TorusGeometry(.372,.014,8,30).scale(1,1,2.2).rotateY(HP).translate(x+.09,y,NZ),M.gun)}}
for(const[y,r]of[[1.62,.11],[1.24,.11],[.88,.075]]){const z=-8.62;pipe([[WT,y,z],[XE,y,z]],r,M.grey,18);for(let x=1.2;x<XE;x+=2.7)flange([x,y,z],0,r,M.grey,8);for(const x of[WT+.02,XE-.02])collar([x,y,z],0,r,M.gun)}
// teal risers with valves from the floor to the ceiling (scanned)
const riser=(x,z,list,ry=0,s=1)=>{let y=0;for(const n of list){const q=propParts(n)[0],h=q.size[1]*s;put(at(q.g.scale(s,s,s),x,y,z,0,ry),q.mat);y+=h-.004}return y};
{let k=0;for(const[x,l]of[[6.35,['pipe1','pipeV','pipe2','pipe2','pipe1']],[10.4,['pipe2','pipeV','pipe2','pipe1','pipeX']],[13.7,['pipe1','pipe1','pipeV','pipe2','pipe1']]]){const y=riser(x,-7.62,l,0);pipe([[x,y-.05,-7.62],[x,HB,-7.62]],.085,M.teal,14);collar([x,HB-.02,-7.62],1,.12,M.gun);solid(x,1,-7.62,.3,2,.3,{walk:false})}}
{const z=-6.95,P=[];for(let x=.75;x<14.6;x+=1.725)P.push([x,z,0]);railPosts(P,M.orange);const a=P[0][0],b=P.at(-1)[0];for(const[y,r]of[[1.04,.024],[.56,.018]])rod([a,y,z],[b,y,z],r,M.orange,12);box((a+b)/2,.09,z+.026,b-a,.12,.006,M.hazS,{b:.002});solid((a+b)/2,.52,z,b-a+.1,1.04,.1);solid(7.5,1.5,-8.1,15,3,1.7,{walk:false})}
// two banks of three pipes along the ceiling, left and right of the shaft, held by common clamps
for(const[q,m]of[[-1,M.blue],[1,M.red]]){const y=HB-.36,r=.09,Z=[4.02,4.27,4.52].map(z=>z*q);for(const z of Z){pipe([[WT,y,z],[XE,y,z]],r,m,20);for(const x of[WT+.02,XE-.02])collar([x,y,z],0,r,M.gun)}
 for(let x=1.35;x<XE;x+=2.45){box(x,y+r+.02,Z[1],.09,.035,.74,M.gun,{b:.006});box(x,y-r-.02,Z[1],.09,.035,.74,M.gun,{b:.006});for(const e of[-.35,.35]){rod([x,y-r-.05,Z[1]+e],[x,HB,Z[1]+e],.011,M.bolt,8,false)}}
 Z.forEach((z,i)=>{const x=4.6+i*.62+(q>0?5.2:0);flange([x-.17,y,z],0,r,m,8);flange([x+.17,y,z],0,r,m,8);rod([x-.13,y,z],[x+.13,y,z],r*1.18,M.gun,22);rod([x,y,z],[x,y-.21,z],.018,M.bolt,8);put(at(new THREE.TorusGeometry(.075,.011,8,24),x,y-.21,z,HP),M.red);for(const e of[0,HP])rod([x-Math.cos(e)*.07,y-.21,z-Math.sin(e)*.07],[x+Math.cos(e)*.07,y-.21,z+Math.sin(e)*.07],.007,M.red,6,false)})}
// cable tray
{const z=-5.42,y=HB-.56,w=.32;for(const e of[-w/2,w/2]){box(XE/2+.1,y+.03,z+e,XE-.24,.07,.012,M.dirtySteel,{b:.003})}for(let x=.4;x<XE;x+=.35)box(x,y,z,.03,.012,w,M.dirtySteel,{b:.002,cast:false});for(let x=1.4;x<XE;x+=2.5){for(const e of[-w/2-.02,w/2+.02])rod([x,y-.02,z+e],[x,HB,z+e],.006,M.bolt,6,false);box(x,y-.02,z,.04,.025,w+.1,M.gun,{b:.003})}
 for(let i=0;i<7;i++){const o=-.12+i*.04,p=[];for(let x=.22;x<=14.9;x+=.98)p.push([x,y+.022+(i%3)*.006,z+o+sr(-.012,.012)]);cable(p,.013+(i%3)*.003,[M.rubber,M.plastic,M.rubber,cabO()][i%4],90)}}
function cabO(){return cabO.m??=plain(0xb04a10,.5)}

/* ---------- shipping containers ---------- */
const corrU=(L,p=.278)=>{const o=[],n=Math.max(1,Math.round(L/p)),q=L/n;for(let i=0;i<n;i++)for(const[f,d]of[[0,0],[.25,0],[.375,1],[.625,1],[.75,0]])if(i===0||f)o.push([(i+f)*q,d]);o.push([L,0]);return o};
/** corrugated sheet L x H in its own xy plane; d = depth of the waves; range cuts out a part (for painted text) */
const corrG=(L,H,d,{r,lift=0}={})=>{const P=[],N=[],V=[],c=corrU(L).map(([u,k])=>[u-L/2,-k*d+lift]);const[u0,u1,v0,v1]=r||[-L/2,L/2,-H/2,H/2];for(let i=0;i<c.length-1;i++){let[a,za]=c[i],[b,zb]=c[i+1];if(b<=u0||a>=u1)continue;const cut=u=>za+(zb-za)*(u-a)/(b-a),A=Math.max(a,u0),B=Math.min(b,u1),zA=cut(A),zB=cut(B),l=Math.hypot(b-a,zb-za),n=[-(zb-za)/l,0,(b-a)/l];for(const[u,v,z]of[[A,v0,zA],[B,v0,zB],[B,v1,zB],[A,v0,zA],[B,v1,zB],[A,v1,zA]]){P.push(u,v,z);N.push(...n);V.push(r?(u-u0)/(u1-u0):u,r?(v-v0)/(v1-v0):v)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));return g};
export const conts=[],contLamp=new THREE.MeshBasicMaterial({color:new THREE.Color(1.7,1.45,1.1)}),contL=new THREE.PointLight(0xffdcae,0,8,1.6);contL.position.set(-10,1,0);scene.add(contL);
/** container with doors that open; its door end looks towards the side aisle */
const cont=(x,z,mat,txt,sub)=>{const L=6,h=2.55,d=2.4,p=.15,hx=L/2,q0=Math.sign(z),M4=new THREE.Matrix4().makeRotationY(-q0*HP).setPosition(x,0,z),W3=(lx,lz)=>[x+q0*-lz,z+q0*lx],own={parts:[],walls:[]};XF=M4;tag=own;
 const slv=(lx,y,lz,sx,sy,sz,o)=>{const[a,b]=W3(lx,lz);const c=solid(a,y,b,sz,sy,sx,o);return{c,o:o?.walk===false?null:obst.at(-1)}};
 for(const X of[-hx+p/2,hx-p/2])for(const Z of[-d/2+p/2,d/2-p/2]){box(X,h/2,Z,p,h-.3,p,mat,{b:.01});for(const Y of[.06,h-.06]){box(X,Y,Z,p+.018,.12,p+.018,M.gun,{b:.008});for(const[a,b,r]of[[0,(Z<0?-1:1)*(p/2+.0095),Z<0?Math.PI:0],[(X<0?-1:1)*(p/2+.0095),0,X<0?-HP:HP]])put(at(new THREE.CircleGeometry(.028,12).scale(1.5,1,1),X+a,Y,Z+b,0,r),M.black,false)}}
 for(const Z of[-d/2+.05,d/2-.05]){box(0,.07,Z,L-p*2,.14,.08,mat,{b:.008});box(0,h-.045,Z,L-p*2,.09,.08,mat,{b:.008})}box(0,h-.03,0,L-.1,.03,d-.1,mat);box(0,.1,0,L-.1,.04,d-.1,M.gun);
 const H=h-.23;for(const[X,Z,w,r]of[[0,-d/2+.028,L-p*2,Math.PI],[0,d/2-.028,L-p*2,0],[hx-.028,0,d-p*2,HP]])put(at(corrG(w,H,.045),X,.14+H/2,Z,0,r),mat);
 // inside: plywood walls, plank floor
 box(.02,.127,0,L-.12,.018,d-.2,M.wood,{b:.002});for(const Z of[-1,1])box(.05,.14+H/2,Z*(d/2-.095),L-.24,H,.012,M.wood,{b:.002});box(hx-.1,.14+H/2,0,.012,H,d-.22,M.wood,{b:.002});box(0,h-.075,0,L-.2,.012,d-.2,M.gun,{b:.002});
 box(-1.6,h-.095,0,.5,.03,.16,M.gun,{b:.006});{const g=muv(cbox(.42,.035,.1,.01)).translate(-1.6,h-.12,0);put(g,contLamp,false)}
 // door frame
 const X=-hx+.03;box(-hx+.05,.075,0,.09,.13,d-p*2,mat);box(-hx+.05,h-.07,0,.09,.14,d-p*2,mat);for(const q of[-1,1])for(let i=0;i<4;i++)rod([X-.004,.36+i*.6,q*(d/2-p+.004)],[X-.004,.5+i*.6,q*(d/2-p+.004)],.018,mat,10);
 const wL=L-p*2;for(const[Z,r,s1]of[[-d/2+.028,Math.PI,1],[d/2-.028,0,-1]])put(at(corrG(wL,H,.045,{r:s1>0?[wL/2-2.5,wL/2-.35,-.35,.55]:[-wL/2+.35,-wL/2+2.5,-.35,.55],lift:.003}),0,.14+H/2,Z,0,r),decal(tex(cv(768,320,(g,w,h)=>text(g,txt,w/2,h*.5,h*.74,'#d8a22a',{font:STEN,wt:400,mw:w*.96})))),false);
 XF=null;tag=null;
 // leaves, each hinged at its outer edge
 const doors=[-1,1].map(q=>{const w=(d-p*2)/2-.012,DH2=h-.32,o=group(()=>{const Z=-q*(w/2);box(0,.16+DH2/2,Z,.04,DH2,w,mat,{b:.008});for(let i=0;i<4;i++)box(-.026,.16+DH2*(.14+i*.24),Z,.022,.3,w-.14,mat,{b:.012});
  for(const e of[-.27,.24]){const zz=Z+e*w;rod([-.065,.03,zz],[-.065,h-.02,zz],.019,M.dirtySteel,12);for(const Y of[.12,.62,1.9,2.4])box(-.05,Y,zz,.05,.07,.09,M.dirtySteel,{b:.006});box(-.07,1.1,zz,.03,.05,.07,M.dirtySteel);beam([-.08,1.1,zz],[-.08,1.02,zz-q*.3],.016,M.dirtySteel,.035)}
  // white shipping letters on the other leaf, and a small yellow warning
  if(q<0){const n=txt.replace(/\D/g,''),g=new THREE.PlaneGeometry(.94,.94).rotateY(-HP).translate(-.0386,1.60,Z);put(g,decal(tex(cv(512,512,(g,w,h)=>{const W='#dfe3df',L=(s,y,px)=>text(g,s,24,y,px,W,{font:SANS,wt:600,al:'left',mw:w-48});L('KVTA 2253'+n,52,80);L('22 G 1',128,64);[['MAX. GROSS','67,200 LBS'],['TARE','YES'],['NET','REGRET'],['CU. CAP.','ENOUGH']].forEach(([a,b],i)=>{L(a,216+i*46,34);text(g,b,w*.52,216+i*46,34,W,{font:SANS,wt:600,al:'left',mw:w*.45})});
   g.fillStyle='#d9b021';g.beginPath();g.moveTo(84,400);g.lineTo(150,508);g.lineTo(18,508);g.fill();text(g,'!',84,472,72,'#1a1712');text(g,'HIGH VOLUME',172,470,40,'#d9b021',{al:'left',mw:300})})),{polygonOffset:false}),false)}
  if(q>0){const g=new THREE.PlaneGeometry(.92,.3).rotateY(-HP).translate(-.0385,1.72,Z);put(g,lit(new THREE.MeshStandardMaterial({map:tex(cv(576,192,(g,w,h)=>{g.fillStyle='#b9b29c';g.fillRect(0,0,w,h);const[a,b]=sub.split('  /  ');text(g,a,w/2,h*(b?.34:.54),h*.36,'#23201a',{mw:w*.86});if(b)text(g,b,w/2,h*.72,h*.27,'#7c2415',{wt:600,mw:w*.86});wearSign(g,w,h)})),roughness:.55}),{alb:[.3,.28,.24]}),false)}});
  const pv=new THREE.Group();pv.matrixAutoUpdate=true;const[a,b]=W3(X+.02,q*(d/2-p-.004));pv.position.set(a,0,b);pv.rotation.y=-q0*HP;const inner=new THREE.Group();inner.add(o);pv.add(inner);scene.add(pv);return{o:inner,q}});
 own.walls.push(...[-1,1].map(Z=>slv(0,h/2,Z*(d/2-.05),L,h,.1)),slv(hx-.05,h/2,0,.1,h,d-.2),slv(0,h-.05,0,L,.1,d-.2),slv(0,.068,0,L,.136,d-.2));
 const e={kind:'box'};conts.push({tag:own,e,x,z,q0,W3,M4,L,h,d,doors,shut:slv(-hx+.04,h/2,0,.12,h,d-.2,{ent:e}),fill:slv(0,1.2,0,L-.5,2.1,d-.3,{ent:e})})};
[[-18.6,0x1d6478,.44,'KV-09','NET 30,480 KG  /  GROSS REGRET'],[-15.9,0x7c2f22,.42,'KV-10','RETURN TO: NOBODY'],[-34.4,0x2f5a41,.4,'KV-23','DO NOT SHAKE  /  AGAIN'],[-47.2,0xb06a1a,.42,'KV-31','PERISHABLE  /  PERISHED'],[-62.6,0x7c2f22,.5,'KV-44','LIVE CARGO  /  PROBABLY NOT'],[-59.9,0x1d6478,.5,'KV-45','SEE KV-44']].forEach(([x,c,w,t,u])=>cont(x,16.05,paint(c,{wear:w}),t,u));
[[-26.2,0xb06a1a,.4,'KV-17','LOST PROPERTY  /  YOURS'],[-28.9,0x1d6478,.46,'KV-18','AIR  /  SECOND HAND'],[-42.8,0x2b4d70,.44,'KV-28','FRAGILE  /  WAS'],[-56.4,0x2f5a41,.46,'KV-38','RETURN TO: SENDER  /  SENDER DECLINED']].forEach(([x,c,w,t,u])=>cont(x,-16.05,paint(c,{wear:w}),t,u));
// two that stand close together: the gap is boarded up, or the last pieces would roll in there and nobody could get them out
aside(4711,()=>{const o0=uo;[[-17.25,1],[-61.25,1],[-27.55,-1]].forEach(([x,q],i)=>{const w=.292,H=2.5;for(let k=0,y=.01;k<5;k++){const h=[.52,.46,.55,.44,.49][(k+i)%5];box(x,y+h/2,q*(13.10+(k%2)*.006),w,h-.012,.026,M.wood,{b:.004});y+=h}
 for(let z=13.12,k=0;z<19;z+=.99,k++)box(x,H+.018,q*(z+.49),w,.026,.975,M.wood,{b:.004});solid(x,H/2+.012,q*16.07,w,H+.026,5.96,{});
 sign(x,1.52,q*13.078,.23,.30,q>0?Math.PI:0,(g,w,h)=>{g.fillStyle='#c9c0a4';g.fillRect(0,0,w,h);text(g,'MIND',w/2,h*.2,h*.17,'#23201a',{mw:w*.86});text(g,'THE GAP',w/2,h*.4,h*.17,'#23201a',{mw:w*.86});const[a,b]=[['IT KEPT','THE LAST ONE'],['IT WAS','HERE FIRST'],['IT DOES NOT','MIND YOU']][i];text(g,a,w/2,h*.66,h*.1,'#7c2415',{wt:600,mw:w*.86});text(g,b,w/2,h*.8,h*.1,'#7c2415',{wt:600,mw:w*.86});wearSign(g,w,h)},{r:900,t:.004,screws:false})});uo=o0});

/* ---------- electrical cabinets and generator in room B ---------- */
{const n=2,w=.84,H=2.1,D=.55,x0=8.9,z=ZW-.02-D/2,f=z-D/2;box(x0+(n-1)*w/2,.04,z,n*w,.08,D-.06,M.gun);for(let i=0;i<n;i++){const x=x0+i*w;box(x,.08+H/2,z,w-.006,H,D,M.cream,{b:.012});box(x,.1+H/2,f-.006,w-.07,H-.1,.014,M.cream,{b:.006});for(const y of[.32,1.78])for(let k=0;k<7;k++)box(x,y+k*.028,f-.015,w*.52,.009,.008,M.gun,{b:.002,cast:false});box(x+w*.36,1.12,f-.022,.03,.17,.022,M.gun,{b:.005});box(x+w*.36,1.15,f-.04,.024,.1,.02,M.dirtySteel,{b:.006});
  for(let k=0;k<3;k++){put(cylG(.017,.017,.018,14).rotateX(HP).translate(x-.12+k*.07,1.6,f-.02),M.chrome,false)}if(i%2===0)pipe([[x,H+.06,z],[x,2.70,z],[x,2.70,ZW-.02]],.03,M.grey,10)}solid(x0+(n-1)*w/2,H/2,z,n*w,H,D);
 sign(x0+w,1.36,f-.013,.34,.3,Math.PI,(g,w,h)=>{g.fillStyle='#d39b12';g.fillRect(0,0,w,h);g.fillStyle='#16140f';g.beginPath();g.moveTo(w*.56,h*.08);g.lineTo(w*.36,h*.42);g.lineTo(w*.49,h*.42);g.lineTo(w*.42,h*.7);g.lineTo(w*.64,h*.32);g.lineTo(w*.51,h*.32);g.fill();text(g,'IT KNOWS',w/2,h*.85,h*.2,'#16140f',{mw:w*.86});wearSign(g,w,h)},{r:700,t:.004,screws:false})}

/* ---------- loading door 09 ---------- */
{const x=XE,D=DD;for(const q of[-1,1]){box(x+D/2,DH/2,q*(DW+.03),D+.02,DH,.06,M.gun);box(x-.02,DH/2+.02,q*(DW+.09),.07,DH+.12,.2,M.cream,{b:.012})}box(x+D/2,DH+.03,0,D+.02,.06,DW*2+.1,M.gun);box(x-.02,DH+.1,0,.07,.2,DW*2+.38,M.cream,{b:.012});box(x+D/2,.01,0,D+.1,.02,DW*2,M.plate);
 const lx=x+D-.1;for(const q of[-1,1]){const w=DW-.012,z=q*(w/2+.004);box(lx,DH/2+.01,z,.08,DH-.03,w,M.green,{b:.012});for(const y of[.09,1.02,1.95,2.84])box(lx-.055,y,z,.04,.1,w-.03,M.green,{b:.008});for(const e of[-1,1])box(lx-.055,DH/2,z+e*(w/2-.06),.04,DH-.1,.09,M.green,{b:.008});for(const[a,b]of[[.14,.97],[1.07,1.9],[2.0,2.79]])beam([lx-.05,a,z-(w/2-.11)],[lx-.05,b,z+(w/2-.11)],.045,M.green,.03);for(const y of[.45,1.48,2.5]){rod([lx-.09,y-.09,q*(DW-.03)],[lx-.09,y+.09,q*(DW-.03)],.026,M.dirtySteel,14);box(lx-.075,y,q*(DW-.16),.02,.09,.24,M.dirtySteel,{b:.004});for(const e of[.1,.2])bolt([lx-.085,y,q*(DW-.02-e)],[-1,0,0],.011)}
  pipe([[lx-.08,1.0,q*.14],[lx-.15,1.0,q*.14],[lx-.15,1.36,q*.14],[lx-.08,1.36,q*.14]],.014,M.chrome,10)}
 box(lx-.1,1.66,0,.05,.14,.62,M.dirtySteel,{b:.01});rod([lx-.13,1.6,.22],[lx-.13,1.48,.22],.04,M.yellow,14);put(new THREE.TorusGeometry(.032,.008,8,18).rotateY(HP).translate(lx-.13,1.62,.22),M.chrome);
 sign(lx-.076,2.38,.64,.56,.4,-HP,(g,w,h)=>{g.fillStyle='#b9b29c';g.fillRect(0,0,w,h);text(g,'09',w/2,h*.54,h*.92,'#8e1a10',{font:STEN,wt:400});wearSign(g,w,h)},{r:500,t:.006});sign(lx-.076,2.38,-.64,.56,.4,-HP,(g,w,h)=>{g.fillStyle='#b9b29c';g.fillRect(0,0,w,h);text(g,'NOT AN EXIT',w/2,h*.36,h*.3,'#23201a',{mw:w*.88});text(g,'Stop asking.',w/2,h*.7,h*.19,'#23201a',{wt:500});wearSign(g,w,h)},{r:500,t:.006})}

const SZ=5.87,SY=1.70,shopEnt={kind:'shop',i:-1};
/* ---------- counters ---------- */
export const leds=[];for(const[x,y,w,h,ry]of[[XE-.02,4.02,5.2,1.02,-HP],[-WT-.02,7.0,7.2,1.36,-HP]]){const s=1;box(x-.07,y,0,.14,h+.2,w+.2,M.gun,{b:.02});box(x-.145,y+h/2+.05,0,.05,.05,w+.2,M.black,{b:.01});box(x-.145,y-h/2-.05,0,.05,.05,w+.2,M.black,{b:.01});for(const q of[-1,1]){box(x-.145,y,q*(w/2+.05),.05,h+.14,.05,M.black,{b:.01});box(x-.03,y+h/2+.18,q*w*.36,.05,.2,.08,M.gun);for(const e of[-.05,.05])bolt([x-.055,y+h/2+.2+e,q*w*.36],[-1,0,0],.011)}leds.push(sign(x-.142,y,0,w,h,ry,()=>{},{glow:1,r:w>6?160:200,back:null,t:0}))}
export const fx={ledFlash:0};export const drawLed=()=>{for(const l of leds)l.redraw((g,w,h)=>{g.fillStyle='#0a0503';g.fillRect(0,0,w,h);const on=fx.ledFlash>0?'#fff0c4':'#ff7a1e',s=fmt(G.S.count);const full='8,888,888',pad=full.slice(0,full.length-s.length).replace(/8/g,' ')+s;const H=h*.56,u=pad.replace(/ ,/g,' ,');seg7(g,pad.split('').map((c,i)=>c===','&&pad[i-1]===' '?' ,'.trim():c).join('').replace(/^[ ,]+/,m=>m.replace(/,/g,'')),w*.955,h*.12,H,on,'rgba(120,40,8,.20)',true);text(g,'DELIVERED',w*.045,h*.25,h*.17,'#c65c14',{al:'left',wt:600});text(g,'QUOTA '+fmt(QUOTA),w*.955,h*.86,h*.15,'#a94c10',{al:'right',wt:600,ls:2});text(g,'IN STOCK '+fmt(Math.max(0,QUOTA-G.S.count)),w*.045,h*.86,h*.15,'#a94c10',{al:'left',wt:600,ls:2});g.fillStyle='rgba(0,0,0,.22)';for(let y=0;y<h;y+=4)g.fillRect(0,y,w,1.4)})};

/* ---------- the development plan: one chalkboard with every upgrade (js/board.js, js/tree.js) ---------- */
{const x=-WT-.004,f=x-.034;box(x-.012,SY,SZ,.024,BH+.03,BW+.03,M.wood);for(const q of[-1,1]){box(x-.02,SY+q*(BH/2+.028),SZ,.052,.062,BW+.118,M.wood,{b:.008});box(x-.02,SY,SZ+q*(BW/2+.028),.052,BH,.062,M.wood,{b:.008});for(const e of[-1,1])bolt([x-.046,SY+e*(BH/2+.028),SZ+q*(BW/2+.028)],[-1,0,0],.009)}
 // tray with chalk and a sponge
 box(x-.075,SY-BH/2-.058,SZ,.11,.014,BW*.62,M.wood,{b:.004});box(x-.128,SY-BH/2-.046,SZ,.010,.026,BW*.62,M.wood,{b:.003});for(const[z,l,m]of[[-.55,.07,M.white],[-.42,.05,M.yellow],[-.30,.08,M.white],[.38,.04,M.white]])rod([x-.085,SY-BH/2-.045,SZ+z],[x-.08,SY-BH/2-.045,SZ+z+l],.0058,m,10);box(x-.075,SY-BH/2-.033,SZ+.62,.06,.034,.13,M.yellow,{b:.01});
 solid(x-.03,SY,SZ,.09,BH+.12,BW+.12,{ent:shopEnt})}
export const shopSign=sign(-WT-.029,SY,SZ,BW,BH,-HP,()=>{},{r:PPM,back:null,t:0,self:.42,rough:.95,screws:false});
let shopWas='',shopT=0;const redrawShop=()=>{const s=sign_();if(s===shopWas)return;shopWas=s;shopT=performance.now();shopSign.redraw((g,w,h)=>drawBoard(g,w,h))};
/** once a frame: a big picture, so only for somebody who can see it, and not for every coin */
export const drawShops=p=>{if(p.x<.5&&Math.hypot(p.x,p.z-SZ)<16&&performance.now()-shopT>250||!shopWas)redrawShop()};
/** the player looks from here in this direction (null: elsewhere): which upgrade is there? */
export const lookShop=(p,d)=>{const t=p&&(-WT-.0305-p.x)/d.x,i=p?nodeAt(p.z+d.z*t-SZ+BW/2,SY+BH/2-p.y-d.y*t):-1;shopEnt.i=i};
/** a corner of its box in the room (side -1 left, 1 right), for the bubble next to it */
export const shopEdge=(i,side,v)=>{const[a,b,y]=nodeBox(i);return v.set(-WT-.03,SY+BH/2-y,SZ-BW/2+(side<0?a:b))};
/** where upgrade i is drawn: height and place along the wall */
export const shopSpot=i=>{const[x,y]=nodeSpot(i);return[SY+BH/2-y,SZ-BW/2+x]};
sign(-WT-.004,SY+BH/2+.25,SZ,3.0,.27,-HP,(g,w,h)=>{g.fillStyle='#14130f';g.fillRect(0,0,w,h);g.fillStyle='#d39b12';g.fillRect(0,0,h*.16,h);g.fillRect(w-h*.16,0,h*.16,h);text(g,'EMPLOYEE DEVELOPMENT',w/2,h*.54,h*.66,'#e0a81c',{mw:w*.88,ls:4});wearSign(g,w,h,2)},{r:420});

/* ---------- spit pipe ---------- */
{const[,y,z]=SP,r=.62,x0=-WT,x1=-1.28;const tube=lathe([[r,0],[r,x0-x1-.1],[r+.02,x0-x1-.06],[r+.075,x0-x1-.05],[r+.085,x0-x1-.02],[r+.075,x0-x1+.01],[r+.02,x0-x1+.02],[r-.045,x0-x1+.005],[r-.055,x0-x1-.03],[r-.055,0]],56).rotateZ(HP).translate(x0,y,z);const m=new THREE.Mesh(tube,M.dirtySteel.clone());Object.assign(m.material,{onBeforeCompile:M.dirtySteel.onBeforeCompile,customProgramCacheKey:M.dirtySteel.customProgramCacheKey,defines:M.dirtySteel.defines,side:THREE.DoubleSide});m.castShadow=m.receiveShadow=true;scene.add(m);
 put(cylG(r+.24,r+.24,.03,48).rotateZ(HP).translate(x0-.016,y,z),M.gun);for(let i=0;i<14;i++){const a=i/14*TAU;bolt([x0-.031,y+Math.sin(a)*(r+.15),z+Math.cos(a)*(r+.15)],[-1,0,0],.02)}for(const x of[-.62,-.9])put(new THREE.TorusGeometry(r+.012,.018,8,48).rotateY(HP).translate(x,y,z),M.dirtySteel);
 put(at(cylG(r+.008,r+.008,.13,48,true),-1.06,y,z,0,0,HP),M.hazS);
 for(const q of[-1,1]){beam([x0-.02,y-1.15,z+q*.32],[-.95,y-r*.88,z+q*.32],.06,M.gun);box(x0-.012,y-1.15,z+q*.32,.024,.26,.16,M.gun);for(const e of[-.09,.09])bolt([x0-.024,y-1.15+e,z+q*.32],[-1,0,0],.012);box(-.7,y-r-.015,z+q*.32,.9,.05,.06,M.gun)}box(-.92,y-r-.03,z,.1,.05,.86,M.gun);
 const d=new THREE.Mesh(new THREE.CylinderGeometry(r-.06,r-.06,1.0,40,1,true).rotateZ(HP).translate(-.72,y,z),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying float x;void main(){x=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float x;void main(){gl_FragColor=vec4(vec3(.012,.01,.008)*smoothstep(-.4,-1.2,x),1.);}'}));scene.add(d);const e=new THREE.Mesh(new THREE.CircleGeometry(r-.05,40).rotateY(-HP).translate(-.24,y,z),new THREE.MeshBasicMaterial({color:0}));scene.add(e);
 const soot=new THREE.Mesh(new THREE.PlaneGeometry(2.6,3.4).rotateY(-HP).translate(x0-.004,y-.7,z),lit(new THREE.MeshStandardMaterial({color:0x0b0907,roughness:.95,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,map:tex(cv(256,320,(g,w,h)=>{blots(g,w,h*.6,10,'rgba(255,255,255,.35)',30,90);for(let i=0;i<26;i++){const x=sr(w*.22,w*.78),l=sr(.3,.95)*h*.6,q=g.createLinearGradient(0,h*.35,0,h*.35+l);q.addColorStop(0,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x,h*.35,sr(2,9),l)}}))})));scene.add(soot);
 sign(x0-.001,y+1.02,z,1.1,.26,-HP,(g,w,h)=>{g.fillStyle='#d39b12';g.fillRect(0,0,w,h);text(g,'STAFF RETURNS',w/2,h*.54,h*.72,'#16140f',{mw:w*.92});wearSign(g,w,h)},{r:460})}

/* ---------- where the crate cart stands (js/cart.js) ---------- */
stencil(BX,BZ,2.3,2.7,0,(g,w,h)=>{g.strokeStyle='#d39b12';g.lineWidth=20;const e=10,c=w*.2;for(const[a,b,p,q]of[[e,e,1,1],[w-e,e,-1,1],[e,h-e,1,-1],[w-e,h-e,-1,-1]]){g.beginPath();g.moveTo(a+p*c,b);g.lineTo(a,b);g.lineTo(a,b+q*c);g.stroke()}text(g,'CART',w/2,h*.44,h*.2,'#d39b12',{font:STEN,wt:400});text(g,'BAY',w/2,h*.62,h*.2,'#d39b12',{font:STEN,wt:400})});
sign(-WT-.004,2.3,-8.15,1.5,.5,-HP,(g,w,h)=>{g.fillStyle='#cfc8b2';g.fillRect(0,0,w,h);text(g,'RETURN CART HERE',w/2,h*.34,h*.36,'#1d1b17',{mw:w*.9});text(g,'So far nobody has.',w/2,h*.74,h*.24,'#7c2415',{wt:600});wearSign(g,w,h)},{r:460});

/* ---------- where the office telephone hangs (js/phone.js) ---------- */
export const PHONE=[-WT-.004,1.52,-5.05];
sign(-WT-.004,2.06,PHONE[2],.56,.24,-HP,(c,w,q)=>{c.fillStyle='#cfc8b2';c.fillRect(0,0,w,q);text(c,'OFFICE',w/2,q*.36,q*.44,'#1d1b17',{mw:w*.86});text(c,'We call you.',w/2,q*.76,q*.26,'#7c2415',{wt:600})},{r:460});

/* ---------- everything that makes it look used (scanned props) ---------- */
prop('power',-WT-.0,1.7,-3.35,-HP,1.1,{piv:'back'});conduit([[-WT-.05,1.98,-3.35],[-WT-.05,3.02,-3.35]]);prop('alarm',-WT-.001,1.55,-2.86,-HP,1.3,{piv:'back'});
box(-WT-.05,.8,2.78,.06,.3,.1,M.red);box(WT+.05,.8,3.35,.06,.3,.1,M.red);
const BAYZ=8.46;
/** what stands about and can be carried off (js/props.js): number for the save, model, x, how high it stands, z, turned by, size, kg, name, sound; hang: it hangs on the wall until somebody takes it */
export const LOOSE=[
 [0,'truck',-1.0,0,-10.0,.35,1,12,'Hand truck','metal',{hull:1}],[1,'cart',-.95,0,-4.2,HP+.02,1,34,'Tool trolley','metal'],[2,'chest',-.95,.96,-4.2,-HP+.05,.8,14,'Tool chest','metal'],[3,'can',-6.35,0,-9.7,1.2,1,11,'Bin','metal'],[4,'bag',-6.9,0,-9.25,.6,1.05,6,'Bag of rubbish','soft',{hull:1}],
 [6,'util2',-.75,0,-8.05,-HP,1.25,55,'Cupboard','metal'],[7,'wet',-7.3,0,3.3,.5,1.05,2,'Wet floor sign','plastic',{hull:1}],[8,'ext',-WT-.17,.62,2.78,-HP,1,9,'Fire extinguisher','metal',{hang:1}],
 // The sluice room is kept in order: few things, each in its place, in straight rows. Numbers that are missing here (5, 16 to 19, 21 to 29, 32 to 47) were junk that has been cleared away; do not use them again.
 [9,'ext',WT+.17,.62,3.35,HP,1,9,'Fire extinguisher','metal',{hang:1}],[48,'buoy',WT+.09,1.62,-2.88,HP,.85,2,'Lifebuoy','plastic',{hang:1}],
 // the barrels in their bay, one under each gauge
 [10,'barrelR',5.42,0,BAYZ,.4,1,60,'Red barrel','barrel',{round:1}],[11,'barrelB',6.075,0,BAYZ,1.9,1,18,'Blue barrel','barrel',{round:1}],[12,'barrelB',6.73,0,BAYZ,.2,1,18,'Blue barrel','barrel',{round:1}],[13,'barrelB',7.385,0,BAYZ,2.4,1,18,'Blue barrel','barrel',{round:1}],
 [14,'util1',1.15,0,8.62,Math.PI,1.3,48,'Locker','metal'],[15,'gen',14.3,0,-3.95,HP,1.15,45,'Generator','metal'],
 // the welfare area, and where the staff wait for the pipe
 [20,'sofa',14.48,0,3.85,-HP,1.12,38,'Sofa','soft',{dim:.75}],
 [30,'chair',.68,0,-3.65,HP,1,3,'Plastic chair','plastic',{dim:.55}],[31,'chair',.68,0,-4.35,HP,1,3,'Plastic chair','plastic',{dim:.55}],
 // the radio on its stand beside the red button, in sight from the gate and from the board: only once it has been bought (js/music.js)
 [49,'~radio',4.25,.925,3.95,-2.36,1,3,'Radio','plastic']];
/** the cameras; js/cctv.js hangs them up */
export const camsM=[];

/* ---------- lamps ---------- */
export const lampM=new THREE.MeshBasicMaterial({color:new THREE.Color(5,3.9,2.4)}),lampBad=lampM.clone();lampM.userData.emit=[14,10,6];lampBad.userData.emit=[0,0,0];
export const coneMat=(col,o)=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(col)},o:{value:o}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.FrontSide,vertexShader:'varying float h;varying vec3 n,e;void main(){h=uv.y;n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);e=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying float h;varying vec3 n,e;uniform vec3 c;uniform float o;void main(){float f=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(c*o*pow(f,2.6)*pow(max(h,0.),2.4)*smoothstep(0.,1.2,length(e)),1.);}'});
export const LIGHTS=[];
const spot=(x,y,z,c,I,tx,tz,{ang=1.12,pen=.75,rt=false,sh=1024,ty=0,dist=20}={})=>{const o={type:'spot',p:[x,y,z],t:[tx,ty,tz],c:new THREE.Color(c).toArray(),I,ang,pen,dist,decay:1.35,rt};LIGHTS.push(o);if(!rt)return o;const l=new THREE.SpotLight(c,I,dist,ang,pen,1.35);l.position.set(x,y,z);l.target.position.set(tx,ty,tz);l.castShadow=true;l.shadow.mapSize.set(touch?512:sh,touch?512:sh);l.shadow.bias=-.0005;l.shadow.normalBias=.025;l.shadow.radius=1.6;l.shadow.camera.near=.25;scene.add(l,l.target);o.l=l;return o};
/** The lamp the owner picked: a bell of bare metal with a rolled, rusty rim, a ribbed box with the ballast above it, all on a thin rod with a ring. Inside: a reflector pressed into a honeycomb */
const bellM=paint(0x8d9498,{wear:.42,metal:.55}),comb=tex(cv(1024,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#fff6e0');q.addColorStop(.35,'#f0cf96');q.addColorStop(1,'#a87f4c');g.fillStyle=q;g.fillRect(0,0,w,h);const n=32,r=w/n/1.732;for(let j=0;j*r*1.5<h+r;j++)for(let i=0;i<=n;i++){const x=(i+(j%2)/2)*w/n,y=j*r*1.5;g.beginPath();for(let k=0;k<6;k++)g.lineTo(x+Math.sin(k*TAU/6)*r*.93,y+Math.cos(k*TAU/6)*r*.93);g.closePath();g.strokeStyle='rgba(74,46,18,.62)';g.lineWidth=4;g.stroke();const o=g.createRadialGradient(x-r*.2,y-r*.3,0,x,y,r);o.addColorStop(0,'rgba(255,255,240,.5)');o.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=o;g.fill()}}),true);
export const reflM=new THREE.MeshBasicMaterial({map:comb,color:new THREE.Color(1.75,1.5,1.1),side:THREE.DoubleSide}),reflBad=reflM.clone();reflM.userData.emit=[5,3.7,2.2];reflBad.userData.emit=[0,0,0];
const lampBell=(x,y,z,up,bulb,refl)=>{const P=(L,m,c,n=40)=>put(lathe(L,n).translate(x,y,z),m,c);
 // the bell with its rolled rim
 P([[.352,.012],[.350,.05],[.336,.13],[.306,.225],[.258,.318],[.196,.388],[.128,.428],[.098,.440]],bellM);const rim=new THREE.TorusGeometry(.356,.017,10,48).rotateX(HP).translate(x,y+.004,z);put(muv(rim),M.pit);
 P([[.115,.432],[.118,.452],[.098,.470],[.066,.480],[.052,.482]],M.pit,true,28);for(let i=0;i<7;i++)put(cylG(i%2?.044:.052,i%2?.044:.052,.022,20).translate(x,y+.492+i*.022,z),M.gun);
 // the ballast: two halves with ribs, a seam between them
 const Y=y+.650,half=(h,a,b,dy)=>{const g=cylG(a,b,h,8);g.rotateY(Math.PI/8);put(g.toNonIndexed().scale(1,1,.86).translate(x,Y+dy,z),bellM)};half(.105,.108,.126,.146);half(.082,.126,.108,.030);put(muv(cbox(.262,.022,.226,.008)).translate(x,Y+.082,z),bellM);
 for(let i=-3;i<=3;i++)for(const q of[-1,1])for(const[dy,h,o]of[[.146,.082,.096],[.032,.058,.098]])put(muv(cbox(.012,h,.014,.004)).translate(x+i*.024,Y+dy,z+q*o),M.gun,false);
 put(cylG(.030,.045,.03,14).translate(x,Y+.212,z),M.gun);put(muv(new THREE.TorusGeometry(.030,.0065,8,20)).translate(x,Y+.250,z),M.pit);put(muv(new THREE.TorusGeometry(.024,.006,8,20)).rotateY(HP).translate(x,Y+.292,z),M.pit);rod([x,Y+.31,z],[x,up,z],.0105,M.dirtySteel,8);
 const r=new THREE.Mesh(new THREE.LatheGeometry([[.345,.012],[.341,.05],[.327,.13],[.297,.22],[.249,.312],[.187,.380],[.110,.418],[.0,.424]].reverse().map(p=>new THREE.Vector2(...p)),48).translate(x,y,z),refl),b=new THREE.Mesh(lathe([[0,.13],[.052,.145],[.078,.19],[.076,.24],[.046,.31],[.04,.42]],24).translate(x,y,z),bulb);scene.add(r,b)};
const lampAt=(x,top,z,{rt,I=60,tx=x,tz=z}={})=>{const y=top-1.35;lampBell(x,y,z,top+.34,lampM,reflM);const c=new THREE.Mesh(new THREE.CylinderGeometry(.33,2.4,4.2,40,1,true).translate(x,y-2.10,z),coneMat(0xffe2b8,.16));scene.add(c);spot(x,y-.12,z,0xfff0e0,3.6,x,z,{ang:2.3,pen:.5});return{l:spot(x,y-.03,z,0xffecd8,I,tx,tz,{rt}),c}};
/** lamp of the hall: hangs on a long rod below the roof steel. bad: 1 flickers, 2 is dead */
export const LY0=6.3;const hallLamp=(x,z,I,bad=0)=>{lampBell(x,LY0,z,HA,bad?(bad===2?lampDead:lampBad):lampM,bad?(bad===2?reflDead:reflBad):reflM);box(x,HA-.06,z,.16,.12,.16,M.gun,{cast:false});if(bad===2)return;
 const c=new THREE.Mesh(new THREE.CylinderGeometry(.33,3.5,5.9,40,1,true).translate(x,LY0-2.95,z),coneMat(0xffd9ac,.11));scene.add(c);LAMPS.push({x,y:LY0-.03,z,I,bad,c});LIGHTS.push({type:'spot',p:[x,LY0-.03,z],t:[x,0,z],c:LAMP.col.toArray(),I,ang:LAMP.ang,pen:LAMP.pen,dist:LAMP.dist,decay:LAMP.decay,rt:true});spot(x,LY0-.12,z,0xffd6a4,4.5,x,z,{ang:2.3,pen:.5})};
const reflDead=new THREE.MeshStandardMaterial({color:0x6a6253,map:comb,roughness:.35,metalness:.6,side:THREE.DoubleSide});
const lampDead=new THREE.MeshStandardMaterial({color:0x2a2620,roughness:.4});
hallLamp(-5.2,0,92);hallLamp(-4.4,7.4,84);hallLamp(-4.4,-8.2,80);for(const[x,b,I]of[[-17,0,104],[-29,0,108],[-41,1,116],[-53,0,136],[-63,0,140]])hallLamp(x,0,I,b);
for(const[x,b,I]of[[-12,0,86],[-24,0,90],[-36,2,0],[-48,0,116],[-60,1,128]])hallLamp(x,11.1,I,b);for(const[x,b,I]of[[-12,0,86],[-24,1,90],[-36,0,98],[-48,0,116],[-60,0,128]])hallLamp(x,-11.1,I,b);
/** the two lamps nearest to the player get a proper shadow map */
export const nearL=[0,1].map(()=>{const l=new THREE.SpotLight(LAMP.col,0,LAMP.dist,LAMP.ang,LAMP.pen,LAMP.decay);l.position.set(-5.2,LY0-.03,0);l.castShadow=true;l.shadow.mapSize.set(touch?768:2048,touch?768:2048);l.shadow.bias=-.0005;l.shadow.normalBias=.022;l.shadow.radius=1;l.shadow.camera.near=.3;l.id2=-1;l.w=0;scene.add(l,l.target);return l});
export const pitLamp={l:spot(PX,SUNY,0,0xf0f6e6,440,PX-.02,0,{rt:true,ang:Math.atan((RS-.03)/(SUNY-HB+.3)),pen:.12,dist:60,sh:2048})};lampAt(12.4,HB-.34,-2.6,{I:26,tx:12.9,tz:-3.4});lampAt(2.9,HB-.34,5.2,{I:30,tx:2.2,tz:5.6});
/* ---------- signs over the cross aisles, far end ---------- */
const aisle=(x,z,a,b)=>{const w=2.3,h=.72,y=5.15;for(const r of[HP,-HP])sign(x+(r>0?.006:-.006),y,z,w,h,r,(g,W,H)=>{g.fillStyle='#1d3f2c';g.fillRect(0,0,W,H);g.strokeStyle='#d8d2bf';g.lineWidth=H*.03;g.strokeRect(H*.07,H*.07,W-H*.14,H*.86);text(g,a,H*.62,H*.54,H*.8,'#e0a81c',{font:STEN,wt:400});text(g,b,(W+H*1.1)/2,H*.54,H*.44,'#e9e2cf',{mw:W-H*1.5});wearSign(g,W,H,2)},{r:300,back:null,screws:false,t:.006,self:.16});box(x,y,z,.01,h+.02,w+.02,M.gun,{b:.003});for(const e of[-.95,.95])rod([x,y+h/2,z+e],[x,HA,z+e],.007,M.bolt,6,false)};
for(const[x,a,b]of[[-8.6,'A','THINGS'],[-23.6,'B','OTHER THINGS'],[-38.8,'C','MORE THINGS'],[-54,'D','DO NOT']]){aisle(x,0,a,b);if(x<-9){aisle(x,11.1,a+'2',b);aisle(x,-11.1,a+'1',b)}}
sign(XW+.004,3.1,0,5.2,1.5,HP,(g,w,h)=>{g.fillStyle='#a3190f';g.fillRect(0,0,w,h);g.strokeStyle='#efe9dc';g.lineWidth=h*.025;g.strokeRect(h*.06,h*.06,w-h*.12,h*.88);text(g,'THERE IS NOTHING BEHIND THIS WALL',w/2,h*.38,h*.3,'#efe9dc',{mw:w*.9});text(g,'Please stop knocking. It only encourages them.',w/2,h*.7,h*.15,'#efe9dc',{wt:500,mw:w*.86});wearSign(g,w,h,3)},{r:220,self:.05});
/* the achievement boards on the sluice room side of the dividing wall; what is on them is drawn in awards.js */
export const BOARD={y:1.93,h:1.96,w:2.34,z:[6.64,4.16],x:WT+.045},awardEnt={kind:'award',i:-1};solid(WT+.03,BOARD.y,BOARD.z[0],.03,BOARD.h,BOARD.w,{ent:awardEnt,walk:false});
for(const z of BOARD.z){const{y,h,w}=BOARD;for(const s of[-1,1]){box(WT+.03,y+s*(h/2+.03),z,.06,.06,w+.12,M.gun);box(WT+.03,y,z+s*(w/2+.03),.06,h,.06,M.gun);rod([WT,y+h/2+.10,z+s*.75],[WT+.20,y+h/2+.17,z+s*.75],.012,M.gun,8);for(const t of[-1,1])bolt([WT+.06,y+t*(h/2+.03),z+s*(w/2+.03)],[1,0,0],.012)}box(WT+.02,y,z,.03,h,w,M.gun);rod([WT+.20,y+h/2+.17,z-.95],[WT+.20,y+h/2+.17,z+.95],.026,M.gun,12)}
/* ---------- what makes the sluice room more than a hole in a floor: the ventilation, the turbocharger, the hoist ---------- */
/** things that move by themselves: the turbines, the hook, the needles; js/game.js calls it once a frame */
const LIVE=[];export const liven=(t,dt,o)=>{for(const f of LIVE)f(t,dt,o)};
aside(5150,()=>{const o0=uo,ring=(r,y,n=24,a0=0)=>Array.from({length:n},(_,i)=>{const a=(i+a0)/n*TAU;return[PX+Math.cos(a)*r,y,Math.sin(a)*r]});

 const pol=(a,r,y)=>[PX+Math.cos(a)*r,y,Math.sin(a)*r],rad=(a,r,y,sx,sy,sz,m,o={})=>put(at(muv(cbox(sx,sy,sz,o.b??.012),nuo()),...pol(a,r,y),0,-a,o.rz||0),m,o.cast??true);
 /** flat ring: r0 inside, r1 outside, from y0 up to y1 */
 const hoop=(r0,r1,y0,y1,m,n=64)=>{const c=p=>put(lathe(p,n).translate(PX,0,0),m);c([[r1,y0],[r1,y1]]);c([[r0,y1],[r0,y0]]);c([[r0,y0],[r1,y0]]);c([[r1,y1],[r0,y1]])};
 const slack=(a,b,d,n=6)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-d*4*t*(1-t),a[2]+(b[2]-a[2])*t]});
 /** thick ribbed hose with clamps at both ends */
 const hose=(pts,r,m=M.rubber)=>{const c=new THREE.CatmullRomCurve3(pts.map(v3),false,'centripetal'),L=c.getLength(),n=Math.round(L/.028),g=new THREE.TubeGeometry(c,n,r,12),p=g.attributes.position,q=new THREE.Vector3(),w=new THREE.Vector3();for(let i=0;i<=n;i++){c.getPointAt(i/n,q);const k=i%3?1.05:.90;for(let j=0;j<=12;j++){const e=i*13+j;w.fromBufferAttribute(p,e).sub(q).multiplyScalar(k).add(q);p.setXYZ(e,w.x,w.y,w.z)}}g.computeVertexNormals();put(muv(g,nuo()),m,true);
  for(const t of[.012,.33,.66,.988]){const a=c.getPointAt(t),d=c.getTangentAt(t).multiplyScalar(.03);rod(a.clone().sub(d).toArray(),a.clone().add(d).toArray(),r*1.16,t>.1&&t<.9?M.bolt:M.gun,20,false)}};
 // ---- the exhaust: a round shaft over the pit. One big fan turns in it and cuts the daylight into pieces
 {const N=16,F0=HB-.30,YF=FANY,RF=RS-.34;
  put(lathe([[RS,TOP],[RS,11],[RS,8.2],[RS,HB-.02]],72).translate(PX,0,0),M.conc);
  const sky=new THREE.Mesh(new THREE.CircleGeometry(RS+.1,48).rotateX(HP).translate(PX,TOP-.02,0),new THREE.MeshBasicMaterial({map:tex(cv(512,512,(c,w,h)=>{c.fillStyle='#dfe8e2';c.fillRect(0,0,w,h);blots(c,w,h,30,'rgba(255,255,250,.7)',30,140);blots(c,w,h,40,'rgba(70,80,72,.35)',6,50);c.strokeStyle='rgba(24,28,28,.9)';for(let i=0;i<=8;i++){c.lineWidth=i%4?4:11;c.beginPath();c.moveTo(i*w/8,0);c.lineTo(i*w/8,h);c.moveTo(0,i*h/8);c.lineTo(w,i*h/8);c.stroke()}})),color:new THREE.Color(1.9,2.0,1.95)}));sky.material.userData.emit=[9,10,9.6];scene.add(sky);
  for(const y of[6.55,8.75,11,13.2])hoop(RS-.16,RS+.02,y-.09,y+.09,M.truss);
  for(let i=0;i<N;i++){const a=i/N*TAU,[x,,z]=pol(a,RS-.09,0);ibeam([x,HB+.1,z],[x,TOP-.1,z],.13,.17,M.truss,HP-a);for(const y of[6.55,8.75])for(const q of[-1,1])bolt(pol(a+q*.035,RS-.165,y),[-Math.cos(a),0,-Math.sin(a)],.014)}
  // the lip under the ceiling: a heavy ring made of blocks
  hoop(RS-.03,RS+.42,F0,HB+.02,M.truss,72);put(lathe([[RS+.424,F0+.05],[RS+.424,HB-.06]],72).translate(PX,0,0),M.hazS);put(lathe([[RS-.034,HB+.0],[RS-.034,F0+.03]],72).translate(PX,0,0),M.hazS);
  for(let i=0;i<N;i++){const a=(i+.5)/N*TAU,o=i%4===1;rad(a,RS+.22,F0-.03,.60,.20,.52,o?M.red:M.dirtySteel,{b:.03});rad(a,RS+.22,F0-.135,.36,.02,.30,M.gun,{b:.004});for(let k=0;k<5;k++)rad(a,RS+.10+k*.06,F0-.148,.016,.012,.26,M.black,{b:.002,cast:false});for(const q of[-1,1])for(const u of[-1,1])bolt(pol(a+q*.055,RS+.22+u*.25,F0-.13),[0,-1,0],.013)}
  // what runs along its wall: three pipes all the way round, round vents, a ladder
  for(const[y,r,m]of[[5.86,.075,M.blue],[6.05,.075,M.blue],[6.24,.055,M.yellow]]){put(at(new THREE.TorusGeometry(RS-.13,r,14,96),PX,y,0,HP),m);for(let i=0;i<8;i++){const a=(i+.25)/8*TAU,p=pol(a,RS-.13,y),t=[-Math.sin(a),0,Math.cos(a)];for(const q of[-.03,.03])rod([p[0]+t[0]*(q-.02),y,p[2]+t[2]*(q-.02)],[p[0]+t[0]*(q+.018),y,p[2]+t[2]*(q+.018)],r*1.5,M.gun,20)}}
  for(let i=0;i<8;i++){const a=(i*2+1.5)/N*TAU,y=7.62,G=(p,m,n=36)=>put(lathe(p,n).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...pol(a,RS-.01,y)),new THREE.Quaternion().setFromUnitVectors(UPV,new THREE.Vector3(-Math.cos(a),0,-Math.sin(a))),new THREE.Vector3(1,1,1))),m);
   if(i%2){G([[.36,0],[.36,.07],[.33,.10],[.27,.10],[.25,.06],[.25,.01]],M.gun);for(let k=-3;k<=3;k++){const h=Math.sqrt(.26*.26-(k*.07)**2);rad(a,RS-.08,y+k*.07,.02,.014,h*2,M.dirtySteel,{b:.002})}G([[.25,.012],[0,.012]],M.black)}else for(const q of[-1,1]){const o=pol(a+q*.085,RS-.02,y);put(lathe([[.17,0],[.17,.10],[.15,.12],[.12,.12],[.11,.08],[.11,.01]],28).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...o),new THREE.Quaternion().setFromUnitVectors(UPV,new THREE.Vector3(-Math.cos(a),0,-Math.sin(a))),new THREE.Vector3(1,1,1))),M.dirtySteel);rad(a+q*.085,RS-.035,y,.012,.21,.21,M.black,{b:.004,cast:false})}}
  {const a=1.18;for(const q of[-1,1])rod(pol(a+q*.07,RS-.26,HB+.2),pol(a+q*.07,RS-.26,TOP-.6),.02,M.yellow,10);for(let h=HB+.4;h<TOP-.6;h+=.3)rod(pol(a-.07,RS-.26,h),pol(a+.07,RS-.26,h),.012,M.yellow,8,false)}
  // the fan: five broad blades, a hub, pairs of thin struts below it
  const wid=u=>u<.60?.46+1.42*(t=>t*t*(3-2*t))(u/.60):1.88*Math.sqrt(Math.max(0,1-((u-.60)/.402)**2)),swp=u=>.30*u*u-.06,tw=u=>.62-.30*u,r0=.42,NB=5;
  const petal=()=>{const n=22,k=7,P=[],I=[];for(let i=0;i<=n;i++){const u=1-(1-i/n)**1.5,r=r0+(RF-.06-r0)*u,w=wid(u),c=Math.cos(tw(u)),q=Math.sin(tw(u));for(let j=0;j<=k;j++){const v=j/k-.5,x=v*w+swp(u)*w*.5,b=.09*w*(1-4*v*v);P.push(x*c+b*q,r,x*q-b*c)}}for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*(k+1)+j,b=a+k+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=g.attributes.normal.array,X=[],N=[];for(let f=0;f<I.length;f+=3)for(const[L,s]of[[[0,1,2],1],[[0,2,1],-1]])for(const e of L){const i=I[f+e];X.push(P[i*3]+m[i*3]*.012*s,P[i*3+1]+m[i*3+1]*.012*s,P[i*3+2]+m[i*3+2]*.012*s);N.push(m[i*3]*s,m[i*3+1]*s,m[i*3+2]*s)}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(X,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return o};
  hoop(RF+.02,RS+.02,YF-.42,YF+.42,M.gun);put(lathe([[RF+.014,YF-.20],[RF+.014,YF-.36]],72).translate(PX,0,0),M.hazS);
  for(let i=0;i<3;i++){const a=i/3*Math.PI+.5,c=-Math.sin(a)*.11,s=Math.cos(a)*.11,y=YF-.62;for(const q of[-1,1]){const p=pol(a,RS-.08,y),e=pol(a+Math.PI,RS-.08,y);rod([p[0]+c*q,y,p[2]+s*q],[e[0]+c*q,y,e[2]+s*q],.034,M.gun,12)}}
  put(lathe([[0,-.98],[.22,-.95],[.42,-.84],[.52,-.70],[.54,-.52]],40).translate(PX,YF,0),M.dirtySteel);
  const fan=new THREE.Group(),f=group(()=>{put(at(cylG(.54,.54,.62,44),0,0,.08,HP),M.gun);for(let k=0;k<NB;k++)put(muv(petal(),nuo()).rotateZ(k/NB*TAU),M.gun)});fan.add(f);fan.rotation.x=HP;fan.position.set(PX,YF,0);scene.add(fan);f.traverse(m=>{m.castShadow=false});
  // the same fan as a stencil in front of the lamp: what it leaves over falls on the floor and hangs in the air
  const K=Math.tan(pitLamp.l.ang)*(SUNY-YF),D=pitLamp.l.l,shade=cv(512,512,(c,w,h)=>{const s=w/2/K;c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle=c.shadowColor='#1c1c1c';c.shadowBlur=9;c.translate(w/2,h/2);c.scale(1,-1);for(let k=0;k<NB;k++){c.save();c.rotate(k/NB*TAU);c.beginPath();const L=[];for(let i=0;i<=30;i++){const u=i/30,W=wid(u),q=Math.cos(tw(u)),r=r0+(RF-.06-r0)*u;L.push([(-.5*W+swp(u)*W*.5)*q,r]);L.unshift([(.5*W+swp(u)*W*.5)*q,r])}L.forEach(([x,y],i)=>i?c.lineTo(x*s,y*s):c.moveTo(x*s,y*s));c.fill();c.restore()}c.beginPath();c.arc(0,0,.54*s,0,TAU);c.fill()}),
   sT=new THREE.CanvasTexture(shade);sT.generateMipmaps=true;sT.minFilter=THREE.LinearMipmapLinearFilter;const rt=new THREE.WebGLRenderTarget(256,256,{depthBuffer:false}),sc=new THREE.Scene(),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,2),sm=new THREE.ShaderMaterial({uniforms:{m:{value:sT},a:{value:new THREE.Matrix2()}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D m;uniform mat2 a;void main(){gl_FragColor=vec4(texture2D(m,(a*v)*.5+.5).rgb,1.);}',depthTest:false});
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),sm);m.frustumCulled=false;sc.add(m)}D.map=rt.texture;
  // where the lamp's picture has the x and the z axis of the room
  let A=null;const axes=()=>{D.updateMatrixWorld(true);D.target.updateMatrixWorld(true);D.shadow.updateMatrices(D);const uvOf=(x,z)=>{const q=new THREE.Vector4(PX+x,YF,z,1).applyMatrix4(D.shadow.matrix);return[(q.x/q.w)*2-1,(q.y/q.w)*2-1]},o=uvOf(0,0),i=uvOf(K,0),j=uvOf(0,K);return[i[0]-o[0],i[1]-o[1],j[0]-o[0],j[1]-o[1]]};
  // the light in the air
  const kc=(RS-.03)/(SUNY-F0),air=new THREE.ShaderMaterial({uniforms:{m:{value:sT},s:{value:new THREE.Vector2(1,0)},o:{value:.052}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.BackSide,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
   fragmentShader:`varying vec3 w;uniform sampler2D m;uniform vec2 s;uniform float o;
void main(){vec3 C=vec3(${PX.toFixed(3)},${SUNY.toFixed(3)},0.),p=cameraPosition,e=w-p;float T=length(e);e/=T;vec3 q=p-C;const float k=${(kc*kc).toFixed(5)};
float a=e.x*e.x+e.z*e.z-k*e.y*e.y,b=q.x*e.x+q.z*e.z-k*q.y*e.y,c=q.x*q.x+q.z*q.z-k*q.y*q.y,d=b*b-a*c,t0=0.;if(c>0.&&d>0.&&abs(a)>1e-4){float r=sqrt(d),t1=(-b-r)/a,t2=(-b+r)/a;float n=min(t1,t2),f=max(t1,t2);t0=n>0.?n:max(f,0.);}t0=min(t0,T);
float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),L=0.,h=(T-t0)/${touch?'9.':'18.'};for(int i=0;i<${touch?9:18};i++){vec3 x=p+e*(t0+(float(i)+j)*h)-C;x.y=min(x.y,-.05);vec2 u=x.xz/(-x.y)*${((SUNY-YF)/K).toFixed(5)};float R=length(x.xz)/(-x.y)/${kc.toFixed(5)};u=vec2(u.x*s.x+u.y*s.y,-u.x*s.y+u.y*s.x);L+=max(0.,texture2D(m,u*.5+.5).r-.2)*smoothstep(1.,.86,R)*pow(${((SUNY-YF)).toFixed(3)}/(-x.y),1.5);}
gl_FragColor=vec4(vec3(.86,.95,.84)*L*h*o,1.);}`});
  {const y0=.03,y1=YF-.45,m=new THREE.Mesh(new THREE.CylinderGeometry((SUNY-y1)*kc,(SUNY-y0)*kc,y1-y0,64).translate(PX,(y0+y1)/2,0),air);m.renderOrder=6;scene.add(m)}
  let w=.32;LIVE.push((t,dt,o)=>{w+=((o.flush?1.9:.32)-w)*(1-Math.exp(-dt*(o.flush?.8:.3)));f.rotation.z=(f.rotation.z+w*dt)%TAU;const a=f.rotation.z,c=Math.cos(a),s=Math.sin(a);air.uniforms.s.value.set(c,s);A??=axes();
   // picture -> room -> fan
   const[p,q,u,v]=A,d=p*v-u*q,X=[v/d,-u/d],Z=[-q/d,p/d];sm.uniforms.a.value.set(c*X[0]+s*Z[0],c*X[1]+s*Z[1],-s*X[0]+c*Z[0],-s*X[1]+c*Z[1]);const r=ren.getRenderTarget();ren.setRenderTarget(rt);ren.render(sc,oc);ren.setRenderTarget(r)});
  sign(PX-RS-.47,HB-.36,0,1.9,.34,-HP,(c,w,h)=>{c.fillStyle='#d39b12';c.fillRect(0,0,w,h);text(c,'EXHAUST',w/2,h*.38,h*.56,'#16140f',{mw:w*.9,ls:4});text(c,'What goes up is not our department.',w/2,h*.80,h*.2,'#4a1509',{wt:600,mw:w*.92});wearSign(c,w,h)},{r:460})}
 // boxes on the pillars, and the hoses that feed the ring
 for(const[x,z]of[[12.4,-5.95],[2.9,-5.95]]){const a=Math.atan2(z,x-PX),q=-Math.sign(z),X=x+(x>PX?-.0:.0);for(const y of[3.18,3.98]){box(X,y,z+q*.43,.46,.74,.26,M.gun,{b:.03});box(X,y,z+q*.565,.36,.60,.02,M.dirtySteel,{b:.02});for(let k=0;k<4;k++)box(X,y-.16+k*.07,z+q*.58,.24,.016,.014,M.black,{b:.002,cast:false});for(const u of[-1,1])for(const e of[-1,1])bolt([X+u*.15,y+e*.26,z+q*.575],[0,0,q],.012)}
  const s=x>PX?-1:1;for(let k=0;k<3;k++){const y=4.18-k*.42,b=a+(k-1)*.13*-q*s,e=pol(b,RS+.30,F2());rod([X+s*.22,y,z+q*.43],[X+s*.30,y,z+q*.43],.085,M.bolt,20);hose([[X+s*.28,y,z+q*.43],[X+s*.62,y-.02,z+q*.52],[(X+e[0])/2+s*.15,3.72-k*.16+.1,(z+q*.43+e[2])/2],[e[0]-s*.22,4.55,e[2]-q*.12],e],.062)}}
 function F2(){return HB-.42}
 // valves in the corner, three pipes in a row
 [[-5.42,3.9,M.blue],[-5.78,3.5,M.blue],[-6.14,3.1,M.blue]].forEach(([z,h,m],i)=>{const x=XE-.34,r=.088;pipe([[XE-.02,.34,z],[x,.34,z],[x,h,z],[XE-.02,h,z]],r,m,22);for(const y of[.34,h]){put(at(cylG(r*2,r*2,.03,28),XE-.015,y,z,0,0,HP),m);for(let k=0;k<6;k++){const a=k/6*TAU;bolt([XE-.03,y+Math.cos(a)*r*1.6,z+Math.sin(a)*r*1.6],[-1,0,0],.011)}}for(const y of[.72,h-.42])flange([x,y,z],1,r,m,8);
  const v=1.62-i*.0;flange([x,v-.16,z],1,r,m,8);flange([x,v+.16,z],1,r,m,8);rod([x,v-.12,z],[x,v+.12,z],r*1.2,M.gun,24);rod([x,v,z],[x-.2,v,z],.02,M.bolt,10);put(at(new THREE.TorusGeometry(.105,.014,8,28),x-.2,v,z,0,HP),M.red);for(const e of[0,HP])rod([x-.2,v-Math.cos(e)*.1,z-Math.sin(e)*.1],[x-.2,v+Math.cos(e)*.1,z+Math.sin(e)*.1],.009,M.red,6,false);rod([x,2.2,z],[x,2.62,z],r*1.16,m,24)});solid(XE-.3,1.5,-5.78,.5,3,1);
 // steel plates from the gate to the pit
 cutting=true;for(let i=0;i<3;i++)for(const q of[-1,1]){const w=1.02,x=.74+i*(w+.012),z=q*.53;box(x,.004,z,w,.010,1.04,i%2===(q>0?0:1)?M.plate:M.plateDk,{b:.003,cast:false});for(const a of[-1,1])for(const b of[-1,1])bolt([x+a*(w/2-.06),.009,z+b*.45],[0,1,0],.008)}cutting=false;
 // a strip of steel along the edge of the green paint, and steel posts beside the door
 const cut=(a,b,on)=>{let L=[[a,b]];for(const p of POSTERS){const q=on(p);if(q!=null)L=L.flatMap(([u,v])=>q+.46<u||q-.46>v?[[u,v]]:[[u,q-.46],[q+.46,v]].filter(([u,v])=>v-u>.05))}return L};
 for(const[A,B,z,nz]of[[WT,8.42,ZW,-1],[12.8,XE,ZW,-1]])for(const[x0,x1]of cut(A,B,p=>Math.abs(p[2]-z)<.1&&p[0]>0?p[0]:null))box((x0+x1)/2,1.735,z+nz*.012,x1-x0,.055,.024,M.gun,{b:.004});for(const[x,s,L]of[[XE,-1,[[-6.9,-1.55],[1.55,ZW]]],[WT,1,[[-6.9,-1.5],[1.5,2.85],[7.95,ZW]]]])for(const[A,B]of L)for(const[a,b]of cut(A,B,p=>Math.abs(p[0]-x)<.1?p[2]:null))box(x+s*.012,1.735,(a+b)/2,.024,.055,b-a,M.gun,{b:.004});
 for(const q of[-1,1]){ibeam([XE-.10,0,q*2.86],[XE-.10,HB,q*2.86],.18,.18,M.truss,HP);box(XE-.1,.02,q*2.86,.3,.04,.32,M.gun);box(XE-.196,.7,q*2.86,.012,1.3,.16,M.hazS,{b:.002});solid(XE-.1,1.5,q*2.86,.2,3,.2)}
 // a flexible duct along the south wall, hung from the ceiling
 {const y=4.42,z=ZW-.56,r=.36,Q=[];for(let u=0;u<=14.4;u+=.036)Q.push([r+.014*Math.cos(u/.18*TAU),u]);put(at(lathe(Q,40),XE-.2,y,z,0,0,HP),M.gun);
  for(const x of[WT+.10,XE-.10]){put(at(cylG(r+.13,r+.13,.16,8),x,y,z,0,0,HP),M.dirtySteel);put(at(cylG(r+.17,r+.17,.05,8),x+(x<5?.10:-.10),y,z,0,0,HP),M.gun)}
  for(const x of[1.5,3.0,5.95,7.4,8.85,11.8,13.3]){put(at(cylG(r+.03,r+.03,.07,40),x,y,z,0,0,HP),M.bolt);for(const q of[-1,1]){rod([x,y,z+q*(r+.05)],[x,HB,z+q*(r+.05)],.011,M.bolt,8);box(x,y,z+q*(r+.05),.06,.10,.05,M.gun,{b:.006})}}
  for(const x of[4.45,10.35]){const R=.86;box(x,y,z,.70,R,R,M.dirtySteel,{b:.02});for(const q of[-1,1])box(x+q*.34,y,z,.035,R+.06,R+.06,M.gun,{b:.006});box(x,y,z-R/2-.008,.46,.60,.016,M.gun,{b:.02});for(const a of[-1,1])for(const b of[-1,1])bolt([x+a*.18,y+b*.24,z-R/2-.016],[0,0,-1],.014);for(const b of[-1,1])box(x,y+b*.285,z-R/2-.03,.05,.05,.03,M.chrome,{b:.006});for(const q of[-.24,.24])rod([x+q,y+R/2,z],[x+q,HB,z],.012,M.bolt,8)}
  sign(9.74,2.50,ZW-.004,1.5,.19,Math.PI,(c,w,h)=>{c.fillStyle='#d39b12';c.fillRect(0,0,w,h);text(c,'FRESH AIR. RATIONED.',w/2,h*.36,h*.46,'#16140f',{mw:w*.92});text(c,'Please breathe out before you leave. It is ours.',w/2,h*.77,h*.24,'#4a1509',{wt:600,mw:w*.92});wearSign(c,w,h)},{r:460})}
 // and the air goes on through a turbocharger that somebody fitted by themselves
 {const cx=WT+.42,cy=4.12,cz=7.45,n=64,m=20,P=[],I=[];for(let i=0;i<=n;i++){const t=i/n,p=-HP+(1-t)*TAU,Rr=.30+.20*t,r=.10+.22*t,c=Math.cos(p),q=Math.sin(p);for(let j=0;j<=m;j++){const a=j/m*TAU,k=Rr+Math.cos(a)*r;P.push(cx+Math.sin(a)*r,cy+q*k,cz+c*k)}}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;I.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY(((n>>1)*(m+1))+0)*(P[((n>>1)*(m+1))*3+1]-cy)<0){for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];g.setIndex(I);g.computeVertexNormals()}put(muv(g,nuo()),M.dirtySteel);
  const L=(p,k=48)=>at(lathe(p,k),cx,cy,cz,0,0,-HP);put(L([[.0,-.36],[.42,-.36],[.42,-.30],[.34,-.26],[.34,.18],[.30,.30],[.30,.46],[.34,.48],[.36,.52],[.34,.56],[.29,.55],[.265,.48],[.255,.20]]),M.gun);put(at(new THREE.CircleGeometry(.27,32),cx+.17,cy,cz,0,HP),M.black,false);for(let i=0;i<10;i++){const a=i/10*TAU;bolt([cx+.305,cy+Math.sin(a)*.322,cz+Math.cos(a)*.322],[1,0,0],.013)}put(at(cylG(.306,.306,.05,40,true),cx+.40,cy,cz,0,0,HP),M.red);
  const w=group(()=>{for(let k=0;k<12;k++){const L=[];for(let i=0;i<=5;i++){const u=i/5;L.push([.05+.10*u*0,.10,0])}const s=new THREE.Shape([[.04,-.02],[.245,-.05],[.245,.045],[.05,.12]].map(p=>new THREE.Vector2(...p))),b=new THREE.ExtrudeGeometry(s,{depth:.007,bevelEnabled:false});b.rotateY(-HP);b.rotateX(.0);const p=b.attributes.position;for(let i=0;i<p.count;i++){const r=p.getZ(i),h=p.getY(i),a=h*4.2;const x=p.getX(i);p.setXYZ(i,h,r*Math.cos(a)+x*Math.sin(a)*-1,r*Math.sin(a)+x*Math.cos(a))}b.computeVertexNormals();put(muv(b,nuo()).rotateX(k/12*TAU),M.chrome)}put(at(lathe([[0,-.03],[.075,-.03],[.06,.06],[.045,.13],[.028,.155],[0,.16]],24),0,0,0,0,0,-HP),M.chrome)});w.position.set(cx+.28,cy,cz);scene.add(w);w.traverse(m=>{m.castShadow=false});let v=1;LIVE.push((t,dt,o)=>{v+=((o.flush?34:2.2)-v)*(1-Math.exp(-dt*(o.flush?1.6:.45)));w.rotation.x-=v*dt});
  // the pipe along the wall, over the boards, up through the roof before the gate
  const py=cy-.50,r=.32,z1=2.62;pipe([[cx,py,cz],[cx,py,z1],[cx,HB+.05,z1]],r-.015,M.gun,36);{const Q=[];for(let y=0;y<=3.72;y+=.03)Q.push([r+.012*Math.cos(y/.15*TAU)+.004,y]);put(at(lathe(Q,44),cx,py,3.42,HP),M.gun)}for(const z of[7.15,5.95,4.75,3.56]){put(at(cylG(r+.055,r+.055,.05,40),cx,py,z,HP),M.gun);for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;bolt([cx+Math.cos(a)*(r+.034),py+Math.sin(a)*(r+.034),z-.026],[0,0,-1],.010)}}put(cylG(r+.055,r+.055,.05,40).translate(cx,4.62,z1),M.gun);put(cylG(r+.12,r+.12,.03,40).translate(cx,HB-.015,z1),M.gun);
  for(const z of[5.80,4.30]){put(at(new THREE.TorusGeometry(r+.012,.016,8,40),cx,py,z),M.bolt);for(const q of[-1,1])rod([cx+q*(r+.02),py,z],[cx+q*(r+.02),HB,z],.010,M.bolt,8)}
  {const z=5.35,R=.70;box(cx,py,z,R,R,.56,M.dirtySteel,{b:.02});for(const q of[-1,1]){box(cx,py,z+q*.27,R+.06,R+.06,.03,M.gun,{b:.006})}box(cx+R/2+.008,py,z,.016,.50,.38,M.gun,{b:.02});for(const a of[-1,1])for(const b of[-1,1])bolt([cx+R/2+.016,py+a*.2,z+b*.14],[1,0,0],.014);for(const a of[-1,1])box(cx+R/2+.03,py+a*.235,z,.03,.05,.05,M.chrome,{b:.006})}
  pipe([[cx+.05,cy+.33,cz],[cx+.05,4.86,cz],[cx+.05,4.86,8.3],[cx+.05,HB+.03,8.3]],.10,M.orange,18);pipe([[cx-.1,cy-.4,cz+.1],[cx-.1,3.2,cz+.45],[WT+.06,3.05,cz+.45],[WT+.06,1.9,cz+.45]],.026,M.chrome,10);
  sign(cx+r+.004,py+.01,6.55,.86,.20,HP,(c,w,h)=>{c.fillStyle='#a32114';c.fillRect(0,0,w,h);text(c,'TURBO',w/2,h*.40,h*.62,'#efe6cc',{mw:w*.9,ls:3});text(c,'Warranty void since 1984',w/2,h*.83,h*.2,'#e7c46a',{wt:600,mw:w*.9});wearSign(c,w,h)},{r:560,t:.01,screws:false})}
 // instruments that show what matters
 [['MORALE',['NONE','SOME'],(t)=>.04+.02*Math.sin(t*13)*(Math.sin(t*.7)>.9?3:1)],['PIT',['EMPTY','FULL'],(t,o)=>o.pit+.008*Math.sin(t*9)],['PRESSURE',['LOW','OH NO'],(t,o)=>o.flush?.93+.05*Math.sin(t*31):.28+o.pit*.4+.02*Math.sin(t*3.1)],['PATIENCE',['OURS','GONE'],(t,o)=>clamp(o.quota,.0,1)*.2+.72+.03*Math.sin(t*1.3)]].forEach(([nm,[a,b],f],i)=>{const x=5.42+i*.655,y=2.30,z=ZW,r=.25;
  put(at(lathe([[r-.03,.0],[r-.03,.07],[r-.012,.085],[r+.018,.085],[r+.03,.07],[r+.03,0]].reverse(),40),x,y,z,-HP),i%2?M.red:M.chrome);
  put(new THREE.CircleGeometry(r-.01,40).rotateY(Math.PI).translate(x,y,z-.03),lit(new THREE.MeshStandardMaterial({roughness:.5,map:tex(cv(320,320,(c,w,h)=>{c.fillStyle='#e4dcc4';c.fillRect(0,0,w,h);c.translate(w/2,h/2);for(let k=0;k<=20;k++){const q=(-.75+k/20*1.5)*Math.PI/1.0-HP;c.strokeStyle=k>16?'#a3190f':'#1d1b17';c.lineWidth=k%5?2.5:6;c.beginPath();c.moveTo(Math.cos(q)*118,Math.sin(q)*118);c.lineTo(Math.cos(q)*(k%5?106:96),Math.sin(q)*(k%5?106:96));c.stroke()}c.strokeStyle='#a3190f';c.lineWidth=7;c.beginPath();c.arc(0,0,124,(.8*1.5-.75)*Math.PI-HP,.75*Math.PI-HP);c.stroke();text(c,nm,0,52,38,'#1d1b17',{mw:170});text(c,a,-62,98,21,'#1d1b17',{wt:600});text(c,b,62,98,21,'#a3190f',{wt:600});c.setTransform(1,0,0,1,0,0);blots(c,w,h,6,'rgba(70,45,15,.25)',12,60)}))}),{alb:[.4,.37,.3]}),false);
  const nd=group(()=>{const s=new THREE.Shape([[-.008,-.045],[.008,-.045],[.0025,.18],[-.0025,.18]].map(p=>new THREE.Vector2(...p)));put(muv(new THREE.ExtrudeGeometry(s,{depth:.004,bevelEnabled:false})),M.black,false);put(cylG(.02,.02,.012,16).rotateX(HP),M.chrome,false)});nd.position.set(x,y,z-.05);nd.rotation.y=Math.PI;scene.add(nd);let v=0;LIVE.push((t,dt,o)=>{v+=(clamp(f(t,o),0,1)-v)*(1-Math.exp(-dt*5));nd.rotation.z=(.75-v*1.5)*Math.PI});
  const gl=new THREE.Mesh(new THREE.CircleGeometry(r-.02,36).rotateY(Math.PI).translate(x,y,z-.075),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.06,metalness:0,transparent:true,opacity:.09,depthWrite:false}));scene.add(gl);pipe([[x,y+r+.02,z-.04],[x,y+r+.16,z-.04]],.012,M.chrome,8)});
 pipe([[5.2,2.72,ZW-.04],[7.62,2.72,ZW-.04]],.018,M.chrome,10);
 // the bay for the barrels, painted on the floor
 for(const[x,z,w,d]of[[6.4025,BAYZ-.42,2.80,.07],[5.0375,BAYZ+.03,.07,.83],[7.7675,BAYZ+.03,.07,.83]])box(x,.002,z,w,.004,d,M.yellow,{b:.001,cast:false});
 const picture=(n,x,y,z,ry,s,k,f)=>{const e=[Math.sin(ry),Math.cos(ry)],[w,h]=k;prop(n,x,y,z,ry,s,{piv:'back'});const m=new THREE.Mesh(new THREE.PlaneGeometry(w*s,h*s),lit(new THREE.MeshStandardMaterial({map:tex(cv(Math.round(w*s*520),Math.round(h*s*520),f)),roughness:.7}),{alb:[.25,.2,.15]}));const d=(n==='frame'?.026:.07)*s;m.position.set(x+e[0]*d,y,z+e[1]*d);m.rotation.y=ry;scene.add(m)};
 [['JANUARY','NOBODY'],['FEBRUARY','THE BROOM'],['MARCH','VACANT'],['APRIL','NOBODY'],['MAY','SEE APRIL'],['JUNE','YOU?  NO.']].forEach(([a,b],i)=>{const z=[6.32,7.07,7.82][i%3],y=i<3?3.32:2.78;picture('frame',XE,y,z,-HP,.92,[.54,.4],(c,W,H)=>{c.fillStyle='#cfc6ad';c.fillRect(0,0,W,H);c.fillStyle='#3a362c';if(i===1){c.fillRect(W*.485,H*.08,W*.03,H*.42);c.fillRect(W*.4,H*.5,W*.2,H*.05);for(let k=0;k<8;k++)c.fillRect(W*(.4+k*.026),H*.55,W*.014,H*.15)}else{c.globalAlpha=.32;c.beginPath();c.arc(W/2,H*.29,H*.15,0,TAU);c.fill();c.beginPath();c.ellipse(W/2,H*.68,H*.27,H*.2,0,Math.PI,0);c.fill();c.globalAlpha=1;if(i!==5)text(c,'?',W/2,H*.31,H*.24,'#cfc6ad')}c.fillStyle='#8e1a10';c.fillRect(0,H*.72,W,H*.28);text(c,b,W/2,H*.82,H*.13,'#efe6cc',{mw:W*.9});text(c,a,W/2,H*.93,H*.08,'#e7c46a',{wt:600});blots(c,W,H,5,'rgba(60,40,15,.25)',10,60)})});
 sign(XE-.004,3.72,7.07,1.5,.17,-HP,(c,W,H)=>{c.fillStyle='#8e1a10';c.fillRect(0,0,W,H);text(c,'EMPLOYEE OF THE MONTH',W/2,H*.55,H*.72,'#e7c46a',{mw:W*.92});wearSign(c,W,H)},{r:460});
 sign(XE-.004,2.82,3.85,1.55,.34,-HP,(c,W,H)=>{c.fillStyle='#1d3f2c';c.fillRect(0,0,W,H);text(c,'WELFARE AREA',W/2,H*.37,H*.46,'#e9e2cf',{mw:W*.9});text(c,'Enjoy yourself. You have ninety seconds.',W/2,H*.76,H*.2,'#e0a81c',{wt:600,mw:W*.9});wearSign(c,W,H)},{r:460});
 // where one waits to be returned
 sign(WT+.004,2.88,-3.65,1.5,.36,HP,(c,W,H)=>{c.fillStyle='#22324a';c.fillRect(0,0,W,H);text(c,'WAITING AREA',W/2,H*.36,H*.46,'#e9e2cf',{mw:W*.9});text(c,'Now serving number 0000003. You are 9999998.',W/2,H*.76,H*.2,'#e0a81c',{wt:600,mw:W*.92});wearSign(c,W,H)},{r:460});
 prop('wclock',XE-.0,3.0,-3.8,-HP,1.7,{piv:'back'});sign(XE-.004,2.66,-3.8,.62,.1,-HP,(c,W,H)=>{c.fillStyle='#14130f';c.fillRect(0,0,W,H);text(c,'FOR DECORATION ONLY',W/2,H*.55,H*.6,'#e0a81c',{mw:W*.9})},{r:900,t:.006,screws:false});
 uo=o0});
/* ---------- the monitoring desk ---------- */
const frame=(m,f)=>{const x0=XF;XF=x0?x0.clone().multiply(m):m;try{f()}finally{XF=x0}};
export const office=aside(6107,()=>{const o0=uo,o=buildOffice({M,put,box,rod,cable,at,muv,cbox,cylG,lathe,bolt,solid,sign,poster,group,frame,cv,tex,text,blots,scuff,wearSign,scene,ents,XE,ZW,spot});uo=o0;return o});
buildStatics();
export const glow=new THREE.PointLight(0xff5a18,0,9);glow.position.set(PX,-1,0);scene.add(glow);
export const pitFill=new THREE.PointLight(0xffb060,3,5);pitFill.position.set(PX,-.3,0);scene.add(pitFill);
export const LY=RIM-.045; // junk below this height is in the sluice
/** photograph both rooms once and use them as reflections */
export const captureEnv=()=>{const pm=new THREE.PMREMGenerator(ren),hide=[curtain],shot=(x,y,z)=>{const t=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),c=new THREE.CubeCamera(.1,60,t);c.position.set(x,y,z);scene.add(c);for(const h of hide)h.visible=false;const tm=ren.toneMapping;ren.toneMapping=THREE.NoToneMapping;c.update(ren,scene);ren.toneMapping=tm;scene.remove(c);for(const h of hide)h.visible=true;const e=pm.fromCubemap(t.texture).texture;t.dispose();return e};
 const a=shot(-6,2.6,0),b=shot(3.9,2.2,-.6);U.envB.value=b;scene.environment=a;scene.environmentIntensity=1};
