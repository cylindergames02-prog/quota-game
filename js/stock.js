// The stock: every wooden crate and container in the warehouse can be opened. Crates nobody has touched are drawn in bulk.
import {THREE,T,TYPES,QUOTA,val,geo,lit,sr,rnd,pick,clamp,mix,ss,HP,TAU,touch,ren,scene,cam,HM,hgtData,hgt} from './core.js';
import {R,world,ents,obst,cbox,cv,tex,text,SANS,STEN,MARK,conts,ROW5,XW} from './world.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const HF=THREE.DataUtils.toHalfFloat,NT=4;

/* ============ STENCILS: one sheet, 4 x 8 cells. 0-9 fronts, 10-15 sides; painted crates: 16-23 fronts, 24-27 sides ============ */
const CELL=512,ink='rgba(24,20,17,.86)',red='rgba(128,22,14,.84)';
const sheet=cv(CELL*4,CELL*8,g=>{const cell=(i,f)=>{g.save();g.translate(i%4*CELL,(i>>2)*CELL);g.beginPath();g.rect(0,0,CELL,CELL);g.clip();f();g.restore()};
 const st=(s,y,px,c=ink,o={})=>text(g,s,256,y,px,c,{font:STEN,wt:400,mw:470,...o}),mk=(s,x,y,px,o={})=>text(g,s,x,y,px,'rgba(20,18,20,.9)',{font:MARK,wt:400,al:'left',...o});
 const paper=(x,y,w,h,r,f)=>{g.save();g.translate(x,y);g.rotate(r);g.fillStyle='rgba(20,12,6,.35)';g.fillRect(-w/2+3,-h/2+4,w,h);g.fillStyle='#d9d3c1';g.fillRect(-w/2,-h/2,w,h);f(w,h);g.restore()};
 const bars=(x,y,w,h)=>{g.fillStyle='#24211e';for(let q=x;q<x+w-6;){const b=sr(1.5,5);g.fillRect(q,y,b,h);q+=b+sr(1.5,5)}};
 const up=(x,y,s,c=ink)=>{g.fillStyle=c;for(const q of[0,s*.62]){g.beginPath();g.moveTo(x+q,y);g.lineTo(x+q+s*.26,y+s*.36);g.lineTo(x+q+s*.1,y+s*.36);g.lineTo(x+q+s*.1,y+s*.86);g.lineTo(x+q-s*.1,y+s*.86);g.lineTo(x+q-s*.1,y+s*.36);g.lineTo(x+q-s*.26,y+s*.36);g.fill()}g.fillRect(x-s*.3,y+s*.93,s*1.22,s*.07)};
 const glass=(x,y,s)=>{g.fillStyle=g.strokeStyle=ink;g.beginPath();g.moveTo(x-s*.28,y);g.lineTo(x+s*.28,y);g.quadraticCurveTo(x+s*.28,y+s*.46,x+s*.05,y+s*.5);g.lineTo(x+s*.05,y+s*.86);g.lineTo(x+s*.24,y+s);g.lineTo(x-s*.24,y+s);g.lineTo(x-s*.05,y+s*.86);g.lineTo(x-s*.05,y+s*.5);g.quadraticCurveTo(x-s*.28,y+s*.46,x-s*.28,y);g.fill()};
 cell(0,()=>{st('TOP SECRET',170,84);st('JUNK DIV. 0000009',262,50);st('DO NOT OPEN!',342,62)});
 cell(1,()=>{for(const[i,a,b]of[[0,'CASE -','4,417'],[1,'WT. -','YES'],[2,'SIZE -','TOO BIG']]){text(g,a,40,130+i*92,62,ink,{font:STEN,wt:400,al:'left'});mk(b,262,128+i*92,58,{mw:235})}st('JUNK CO.',430,50)});
 cell(2,()=>{paper(256,180,300,150,-.03,(w,h)=>text(g,'EMPTY',0,6,112,'#1b1917',{mw:w*.86}));mk("(it isn't)",190,318,54);st('CASE 0912',424,46)});
 cell(3,()=>{st('PROPERTY OF',150,62);st('NOBODY',240,112);st('IF FOUND, KEEP WALKING',340,40)});
 cell(4,()=>{st('FRAGILE',150,104,red);g.fillStyle=red;g.save();g.translate(256,150);g.rotate(-.07);g.fillRect(-215,-7,430,14);g.restore();glass(256,232,130);st('NOT ANY MORE',420,42)});
 cell(5,()=>{up(216,70,130);st('THIS SIDE',290,84);st('WHATEVER',380,84)});
 cell(6,()=>{st('LOT 7',130,96);st('CONTENTS: JUNK',218,50);g.save();g.translate(270,350);g.rotate(-.16);g.strokeStyle=red;g.lineWidth=9;g.strokeRect(-190,-52,380,104);text(g,'REJECTED',0,5,84,red,{font:STEN,wt:400,mw:350});g.restore()});
 cell(7,()=>{st('HEAVY',165,132);st('LIFT WITH SOMEBODY',276,42);st("ELSE'S BACK",330,42);st('KG  -  ENOUGH',410,40)});
 cell(8,()=>{st('JUNK CO.',160,112);g.fillStyle=ink;g.fillRect(40,232,432,7);st('CONTENTS:',290,46);st('DO NOT ASK',356,68)});
 cell(9,()=>{st('9',190,250);st('OF  1,000,000',370,44);st('ONLY',424,40)});
 cell(10,()=>{up(212,130,150);st('KEEP UPRIGHT-ISH',340,42)});
 cell(11,()=>{st('0044-B',150,84);paper(256,300,280,170,.04,(w,h)=>{text(g,'TO: YOU',-w/2+14,-h/2+32,34,'#23201c',{al:'left'});text(g,'FROM: YOU, EARLIER',-w/2+14,-h/2+64,24,'#23201c',{al:'left',wt:500});bars(-w/2+14,-h/2+84,w-28,58)})});
 cell(12,()=>{st('KEEP DRY',190,92);st('(TOO LATE)',280,56)});
 cell(13,()=>{mk('VC 277',90,170,96);mk('no returns',110,290,52)});
 cell(14,()=>{st('NO HOOKS',180,86);st('NO QUESTIONS',270,62)});
 cell(15,()=>{st('16-09',170,130);st('AISLE  -  ANY',280,46)});
 // painted crates: small army type in lines, [text, size, left?]
 const yl='rgba(222,200,78,.97)',lines=(i,y,L)=>cell(i,()=>{for(const[t,px,x]of L){text(g,t,x??256,y,px,yl,{font:STEN,wt:400,al:x==null?undefined:'left',mw:x==null?486:506-x});y+=px*1.12}});
 lines(16,78,[['1310-309-4936-13562',74],['JUNK, ASSORTED, 40 MM',46],['NOT FOR GUNS M1, M2',56],['OR ANYTHING ELSE',56],['LOT MA-500-F',64]]);
 lines(17,120,[['6 SPOONS, PROTECTIVE',50,14],['6 SPOONS, SPARE',50,14],['1 FORK (DECOY)',50,14],['AND ACCESSORIES',50,14],['T-42',66,330]]);
 lines(18,140,[['1440 PCS.',118],['GROSS 12 KG',62],['NET: REGRET',62]]);
 lines(19,120,[['HANDLE AS IF',72],['SOMEBODY IS',72],['WATCHING',112],['(SEE POSTER)',40]]);
 lines(20,150,[['SURPLUS',130],['OF EVERYTHING',66],['EXCEPT TIME',66]]);
 lines(21,130,[['PRACTICE JUNK',78],['HARMLESS',104],['MOSTLY',60]]);
 lines(22,110,[['DEPT. OF',66],['DEPARTMENTS',88],['FORM 27-B',72],['IN TRIPLICATE',50]]);
 lines(23,170,[['317',210],['OF 316',86]]);
 lines(24,190,[['LOT MA-500',84],['3582',120]]);lines(25,230,[['No 317',130]]);lines(26,170,[['WT 52',96],['CU 1.00',96],['OK: YES',60]]);
 cell(27,()=>{g.strokeStyle=yl;g.lineWidth=15;g.lineJoin='round';g.beginPath();g.moveTo(256,120);g.lineTo(420,390);g.lineTo(92,390);g.closePath();g.stroke();text(g,'2',256,316,150,yl,{font:STEN,wt:400})});
 // sprayed edges: knock tiny holes into everything
 g.globalCompositeOperation='destination-out';for(let i=0;i<5200;i++){const r=sr(.5,2.4);g.globalAlpha=sr(.2,.8);const x=sr(0,2048),y=sr(0,2048);g.fillRect(x,y,r,r);g.fillRect(x,y+2048,r,r)}});
const stenT=tex(sheet);stenT.minFilter=THREE.LinearMipmapLinearFilter;

/* ============ MATERIAL ============
 vColor of an instance: r age (0 fresh pine, 1 old and grey; + 2 for every 1/200 that has burned away), g brightness, b stencil number / 16. attribute uf: position on the face and which face it is */
const crateMat=lo=>lit(new THREE.MeshStandardMaterial({roughness:1,metalness:0}),{alb:[.27,.18,.10],uniforms:{tA:lo?impA:{value:T.plank_c},nA:lo?impN:{value:T.plank_n},stT:{value:stenT}},
 frag:{pars:'\nuniform sampler2D tA,nA,stT;varying vec3 vF,vO;float sR,sM,c0=0.;vec3 sN;',vpars:'\nattribute vec3 uf;varying vec3 vF,vO;',vert:'vF=uf;vO=position;',color:'',
 map:`{vec2 gx=dFdx(vF.xy)/vec2(4.,8.),gy=dFdy(vF.xy)/vec2(4.,8.);vec4 a=texture2D(tA,vUv),b=texture2D(nA,vUv);float pt=floor(vF.z/16.+.01),fz=vF.z-16.*pt,ag=vColor.r,gone=floor(ag*.5+.001)/200.,ce=floor(vColor.g<0.?0.:vColor.b*16.+.5);vec3 q3=vO+vColor.rgb*vec3(37.,91.,53.);
  ag=clamp(ag-gone*400.-(gone>0.?.4:0.),0.,1.);if(gone>0.){float e=fb3(q3*5.)*.62+vn3(q3*46.)*.16+.22*clamp(vO.y*.35+.5,0.,1.)-gone*1.06;if(e<0.)discard;totalEmissiveRadiance+=vec3(9.,2.6,.45)*smoothstep(.055,.0,e)+vec3(1.2,.22,.02)*smoothstep(.16,.03,e);c0=smoothstep(.2,.02,e);}
  float lu=dot(a.rgb,vec3(.3,.59,.11));vec3 c=mix(mix(vec3(lu),a.rgb,.80)*vec3(1.05,.96,.82),mix(vec3(lu),a.rgb,.45)*vec3(.72,.63,.54),ag)*vColor.g;
  c=mix(c,vec3(.02,.016,.013),c0);float n=fb3(q3*2.1),m=fb3(q3*7.3);c*=.70+.6*n;c*=1.-.35*smoothstep(.56,.74,fb3(q3*vec3(3.1,1.2,3.1)+9.));
  ${lo?'sN=normalize(b.rgb*2.-1.);sR=.82;':'sN=normalize(nrm(b)*vec3(1.25,1.25,1.));sR=b.b;'}sM=0.;
  // painted: olive green that has worn off along the grain and at the corners
  if(pt>.5&&fz<3.5){float w=fb3(q3*vec3(2.6,7.,2.6)+3.)*.62+vn3(q3*vec3(23.,41.,23.))*.2+(lu-.22)*.55+ag*.10;float k=smoothstep(.67,.56,w)${lo?'*(1.-b.a)':''};float h=fract(ce*.37+vColor.g*7.);
   vec3 pc=pt<1.5?mix(vec3(.165,.190,.076),vec3(.112,.148,.080),h):mix(vec3(.072,.090,.050),vec3(.105,.112,.072),h);pc*=(.62+1.2*lu)*(.8+.4*n)*vColor.g;c=mix(c,pc,k*(1.-c0));sR=mix(sR,.62,k*.7);}
  if(fz>.5&&fz<2.5){float cl=pt>.5?(fz<1.5?16.+mod(ce,8.):24.+mod(ce*3.+1.,4.)):fz<1.5?ce:10.+mod(ce*5.+3.,6.);vec2 q=vF.xy;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec2 k=vec2(mod(cl,4.),7.-floor(cl/4.));vec4 s=textureGrad(stT,(k+q)/vec2(4.,8.),gx,gy);float w=pt>.5?.30+.70*smoothstep(.84,.62,m):mix(smoothstep(.70,.46,m+(.5-lu)*.35),1.,step(.55,dot(s.rgb,vec3(.33))));c=mix(c,s.rgb,s.a*w*(1.-.25*ag));}}
  // nails, red corner plates, rope, latches, straps
  if(fz>3.5){float r=fb3(q3*9.);if(fz<4.5){c=vec3(.10,.085,.07);sR=.5;sM=.6;}else if(fz<5.5){c=mix(vec3(.30,.040,.032),vec3(.16,.15,.14),smoothstep(.56,.66,r+vn3(q3*60.)*.12));c=mix(c,vec3(.10,.045,.02),smoothstep(.60,.72,fb3(q3*5.+7.)));sR=.48;sM=smoothstep(.56,.66,r)*.6;}
   else if(fz<6.5){c=vec3(.26,.155,.075)*(.55+.6*step(.5,fract(dot(vO,vec3(0.,60.,60.))))+.3*n);sR=.95;}else if(fz<7.5){c=mix(vec3(.17,.165,.15),vec3(.12,.055,.025),smoothstep(.52,.70,r));sR=.42;sM=.75;}else if(fz<8.5){c=vec3(.030,.031,.034)*(.7+.6*step(.5,fract(dot(vO,vec3(90.)))));sR=.8;}else{c=vec3(.008,.006,.005);sR=1.;}sN=vec3(0.,0.,1.);}
  float du=smoothstep(.5,1.,fz>2.5&&fz<3.5?1.:0.)*(.25+.5*n);c=mix(c,vec3(.23,.205,.175),du*.55);sR=clamp(sR+du*.15,.35,1.);
  diffuseColor.rgb=c;}`,rough:'float roughnessFactor=sR;',metal:'float metalnessFactor=sM;',normal:'normal=normalize(tbnUV(-vViewPosition,normal,vUv)*sN);'}});
const impA={value:null},impN={value:null};

/* ============ MODELS ============
 Two ways of building a crate: 0 = boards with nailed battens, 1 = framed panels. Every board is a separate piece. */
const OUT={front:[0,0,1],back:[0,0,-1],right:[1,0,0],left:[-1,0,0],top:[0,1,0],bottom:[0,-1,0]};
/** 0 boards with battens, 1 framed panels, 2 olive ammunition box, 3 chest with red corners (heavy crates: strapped down). The later ones have dice of their own, so that the warehouse stays as it was. */
export const NV=4;const sr0=sr,VAR=[[.30,.46],[.24,.40],[.20,.42],[.18,.30]];
const variant=(ti,v,h)=>h<VAR[ti][0]?2:h<VAR[ti][1]?3:v;
const build=(ti,v0)=>{let sd=(ti+1)*7919+v0*104729;const sr=v0<2?sr0:(a=0,b=1)=>{sd=sd*16807%2147483647;return a+sd/2147483647*(b-a)},strap=v0===3&&ti===2,v=strap?1:v0,pt=v<2?0:v-1,[w,h,d]=TYPES[ti].s,big=ti>1,tb=big?.026:.018,bt=big?.034:.022,bw=[.06,.085,.12,.15][ti],hs=big?.085:.03,y0=-h/2+hs,y1=h/2-bt-tb,H=y1-y0,yc=(y0+y1)/2,P={};
 const mid=v===1&&H>.75,yr=y0+H*.29,yf=mid?(yr+y1-bw/2)/2:yc,hf=mid?y1-yr-bw*1.5:v===1?H-bw*2:H,S1=v>1?Math.min(w*.62,H*1.12):Math.min(w-2*(bw+(v?0:w*.07))-.03,hf)*(v?.99:.94),S2=v>1?Math.min(d*.40,H*.5):Math.min(d-(v?bw*2:0)-bt*2-tb*2-.03,hf)*.86,yq=v>1?H*.26:0;
 const add=(part,cx,cy,cz,sx,sy,sz,ax,batten)=>{const g=cbox(sx,sy,sz,batten?(big?.006:.004):.0025).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,D=[sx,sy,sz],k=p.count,u=new Float32Array(k*2),f=new Float32Array(k*3),s0=sr()<.8?sr(0,5)|0:sr(5,8)|0,u0=sr(),o=OUT[part];
  for(let i=0;i<k;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)],m=[n.getX(i),n.getY(i),n.getZ(i)],a=m.map(Math.abs).indexOf(Math.max(...m.map(Math.abs)));let U,V;if(a===ax){const[b,c]=[0,1,2].filter(z=>z!==ax);U=u0+q[b]*.12;V=clamp(q[c]/.16,-.5,.5)*.8}else{const c=3-a-ax;U=q[ax]/1.75+u0;V=q[c]/D[c]*Math.min(1,D[c]/.15)*.93}u[i*2]=U;u[i*2+1]=(s0+.5+V)/8;
   const X=q[0]+cx,Y=q[1]+cy,Z=q[2]+cz,dt=m[0]*o[0]+m[1]*o[1]+m[2]*o[2];let F=[0,0,pt&&batten?16*pt:0];if(dt>.5){if(o[2])F=[X*o[2]/S1+.5,(Y-yf)/S1+.5,1+16*pt];else if(o[0])F=[-Z*o[0]/S2+.5,(Y-yf+yq)/S2+.5,2+16*pt];else if(o[1]>0)F=[0,0,3+16*pt]}else F=[0,0,(m[1]>.5?3:0)+(pt&&batten?16*pt:0)];f.set(F,i*3)}
  g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setAttribute('uf',new THREE.BufferAttribute(f,3));g.translate(cx,cy,cz);g.batten=batten;(P[part]??=[]).push(g)};
 const nail=(part,x,y,z)=>{const o=OUT[part],g=new THREE.CircleGeometry(big?.009:.006,5);if(o[1])g.rotateX(-HP*o[1]);else g.rotateY(o[2]<0?Math.PI:o[0]*HP);g.translate(x+o[0]*.0012,y+o[1]*.0012,z+o[2]*.0012);const q=g.toNonIndexed(),k=q.attributes.position.count;q.setAttribute('uf',new THREE.BufferAttribute(new Float32Array(k*3).map((_,i)=>i%3===2?4:0),3));q.batten=true;(P[part]??=[]).push(q)};
 const split=(L,c)=>{const n=Math.max(2,Math.round(L/c)),r=Array.from({length:n},()=>sr(.86,1.14)),t=r.reduce((a,b)=>a+b);let q=-L/2;return r.map(e=>{const l=e/t*L,m=[q+l/2,l-.005];q+=l;return m})},bd=big?.17:ti?.135:.115;
 // metal, rope and webbing: k 5 red plate, 6 rope, 7 steel, 8 strap
 const raw=(part,g,k)=>{const q=g.index?g.toNonIndexed():g,n=q.attributes.position.count;q.setAttribute('uf',new THREE.BufferAttribute(new Float32Array(n*3).map((_,i)=>i%3===2?k:0),3));{const P=q.attributes.position,N=q.attributes.normal;q.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from({length:n*2},(_,j)=>{const i=j>>1,x=Math.abs(N.getX(i))>.6,y=Math.abs(N.getY(i))>.6;return j&1?(y?P.getZ(i):P.getY(i)):(x?P.getZ(i):P.getX(i))}),2))}for(const a in q.attributes)if(!['position','normal','uv','uf'].includes(a))q.deleteAttribute(a);q.batten=true;(P[part]??=[]).push(q)},met=(part,x,y,z,a,b,c,k=7,r=.0015)=>raw(part,cbox(a,b,c,r).translate(x,y,z),k);
 const grip=(q,x,y,r)=>{const e=Math.min(.10,d*.17),C=new THREE.CatmullRomCurve3([[0,e],[-.01,e*.96],[-e*.62,e*.62],[-e*.86,0],[-e*.62,-e*.62],[-.01,-e*.96],[0,-e]].map(([Y,Z])=>new THREE.Vector3(x+q*r*(Math.abs(Z)<e*.9?1.2:.4),y+Y,Z))),pt=q>0?'right':'left';raw(pt,new THREE.TubeGeometry(C,16,r,6),6);for(const z of[-e,e])raw(pt,new THREE.SphereGeometry(r*1.75,8,6).translate(x+q*r*.7,y+r,z),6)};
 const latch=(x,z,q,k)=>{const s=big?1.5:1,pt=q>0?'front':'back';met(pt,x,y1-.052*s,z+q*.004,.030*s,.075*s,.008);met(pt,x,y1-.030*s,z+q*.010,.022*s,.040*s,.008);if(k){met(pt,x,y1-.105*s,z+q*.004,.040*s,.022*s,.008);for(const e of[-1,1])met(pt,x+e*.013*s,y1-.07*s,z+q*.011,.004*s,.07*s,.004)}};
 if(v===2){const zf=d/2-bt-tb/2,bx=[-1,1].map(q=>q*w*.30),r=big?.014:.0085; // ammunition box
  for(const[pt,q]of[['front',1],['back',-1]]){const L=split(H,Math.max(bd*1.5,H/2.4));for(const[y,l]of L){add(pt,0,yc+y,q*zf,w,l,tb,0);for(const e of[-1,1])nail(pt,e*(w/2-.03),yc+y+sr(-.25,.25)*l,q*(d/2-bt))}for(const e of[-1,1])latch(e*w*.38,q*(d/2-bt),q,q>0)}
  for(const[pt,q]of[['right',1],['left',-1]]){const L=split(H,Math.max(bd*1.5,H/2.4)),sd=d-bt*2-tb*2;for(const[y,l]of L)add(pt,q*(w/2-bt-tb/2),yc+y,0,tb,l,sd,2);for(const e of[-1,1]){add(pt,q*(w/2-bt/2),yc,e*(sd/2-bw*.55),bt,H-.004,bw*1.1,1,true);for(const y of[-.36,.36])nail(pt,q*w/2,yc+y*H,e*(sd/2-bw*.55))}grip(q,q*(w/2-bt),yc+H*.20,r)}
  const L=split(d-bt*2,bd*1.3);for(const[z,l]of L)add('top',0,y1+tb/2,z,w,tb,l,0);for(const x of bx){add('top',x,h/2-bt/2,0,bw*1.25,bt,d-bt*2-.01,2,true);for(const[z]of L)for(const e of[-.3,.3])nail('top',x+e*bw,h/2,z+sr(-.02,.02))}for(const a of[-1,1])for(const b of[-1,1])met('top',a*(w/2-.035),h/2-bt+.002,b*(d/2-bt-.03),.055,.004,.045)
 }else if(v===3){const zf=d/2-bt-tb/2,pw=bw*1.15,r=big?.014:.0085,X=w/2-.005; // chest with red corners
  for(const[pt,q]of[['front',1],['back',-1]]){const L=split(H,Math.max(bd*1.5,H/2.4));for(const[y,l]of L)add(pt,0,yc+y,q*zf,w-.01,l,tb,0);
   for(const e of[-1,1]){const x=e*(w/2-pw/2);met(pt,x,yc+H*.10,q*(d/2-bt+.0025),pw,H*.80,.005,5);met(pt,x,yc-H*.40,q*(d/2-bt+.0025),pw,H*.20,.005,4);for(const y of[-.42,-.18,.12,.42])for(const k of ti?[-.25,.25]:[0])raw(pt,new THREE.SphereGeometry(big?.014:.0075,8,4).scale(1,1,.5).translate(x+k*pw,yc+y*H,q*(d/2-bt+.005)),7);
    for(const k of[-1,1])add(pt,e*w*.255+k*bw*.95,y1-H*.24,q*(d/2-bt/2),bw*.55,H*.44,bt,1,true);latch(e*w*.255,q*(d/2-bt),q,q>0)}}
  for(const[pt,q]of[['right',1],['left',-1]]){const L=split(H,Math.max(bd*1.3,H/3)),sd=d-bt*2-tb*2;for(const[y,l]of L)add(pt,q*(X-tb/2),yc+y,0,tb,l,sd,2);for(const e of[-1,1]){const z=e*(d/2-bt-pw/2);met(pt,q*(w/2-.0025),yc+H*.10,z,.005,H*.80,pw,5);met(pt,q*(w/2-.0025),yc-H*.40,z,.005,H*.20,pw,4);for(const y of[-.42,-.18,.12,.42])raw(pt,new THREE.SphereGeometry(big?.014:.0075,8,4).scale(.5,1,1).translate(q*w/2,yc+y*H,z),7)}grip(q,q*X,yc+H*.18,r)}
  const L=split(d-bt*2,bd*1.3);for(const[z,l]of L)add('top',0,y1+tb/2,z,w-.004,tb,l,0);for(const e of[-1,1]){add('top',e*w*.36,h/2-bt/2,0,bw,bt,d-bt*2-.01,2,true);for(const[z]of L)nail('top',e*w*.36,h/2,z);for(const b of[-1,1])met('top',e*(w/2-pw/2),h/2-bt+.003,b*(d/2-bt-pw*.4),pw,.006,pw*.8,5)}
 }else if(v===0){const zf=d/2-bt-tb/2,bx=[-1,1].map(q=>q*(w/2-bw*.5-w*.07));
  for(const[pt,q]of[['front',1],['back',-1]]){const L=split(H,bd);for(const[y,l]of L)add(pt,0,yc+y,q*zf,w,l,tb,0);for(const x of bx){add(pt,x,yc,q*(d/2-bt/2),bw,H,bt,1,true);for(const[y,l]of L)for(const e of[-.27,.27])nail(pt,x+sr(-.1,.1)*bw+e*bw,yc+y+sr(-.2,.2)*l,q*d/2)}}
  for(const[pt,q]of[['right',1],['left',-1]]){const L=split(H,bd),sd=d-bt*2-tb*2;for(const[y,l]of L){add(pt,q*(w/2-tb/2),yc+y,0,tb,l,sd,2);for(const e of[-1,1])nail(pt,q*w/2,yc+y,e*(sd/2-.02))}}
  const L=split(d-bt*2,bd);for(const[z,l]of L)add('top',0,y1+tb/2,z,w,tb,l,0);for(const x of bx){add('top',x,h/2-bt/2,0,bw,bt,d-bt*2,2,true);for(const[z]of L)for(const e of[-.25,.25])nail('top',x+e*bw,h/2,z+sr(-.02,.02))}
 }else{const L=split(w-bt*2,bd*1.15),L2=split(d-bt*2-tb*2,bd*1.15),ry=[y0+bw/2,y1-bw/2,...(mid?[yr]:[])],sg=mid?[[(y0+bw+yr-bw/2)/2,yr-bw/2-y0-bw],[(yr+bw/2+y1-bw)/2,y1-bw-yr-bw/2]]:[[yc,H-bw*2]];
  for(const[pt,q]of[['front',1],['back',-1]]){for(const[x,l]of L)add(pt,x,yc,q*(d/2-bt-tb/2),l,H,tb,1);for(const y of ry){add(pt,0,y,q*(d/2-bt/2),w,bw,bt,0,true);for(const[x]of L)nail(pt,x,y+sr(-.2,.2)*bw,q*d/2)}for(const e of[-1,1]){const seg=sg;for(const[y,l]of seg)add(pt,e*(w/2-bw/2),y,q*(d/2-bt/2),bw,l-.003,bt,1,true)}}
  for(const[pt,q]of[['right',1],['left',-1]]){for(const[z,l]of L2)add(pt,q*(w/2-bt-tb/2),yc,z,tb,H,l,1);const D2=d-bt*2;for(const y of ry){add(pt,q*(w/2-bt/2),y,0,bt,bw,D2,2,true);for(const[z]of L2)nail(pt,q*w/2,y+sr(-.2,.2)*bw,z)}for(const e of[-1,1]){const seg=sg;for(const[y,l]of seg)add(pt,q*(w/2-bt/2),y,e*(D2/2-bw/2),bt,l-.003,bw,1,true)}}
  const L3=split(d,bd);for(const[z,l]of L3)add('top',0,y1+tb/2,z,w,tb,l,0);for(const e of[-1,1]){add('top',e*(w/2-bw/2),h/2-bt/2,0,bw,bt,d,2,true);add('top',0,h/2-bt/2,e*(d/2-bw/2),w-bw*2-.004,bt,bw,0,true);for(const[z]of L3)nail('top',e*(w/2-bw/2),h/2,z)}}
 if(strap)for(const e of[-1,1]){const x=e*w*.27,T=.005;for(const[pt,q]of[['front',1],['back',-1]])met(pt,x,(y0+h/2)/2,q*(d/2+T/2),.052,h/2-y0+T,T,8,.001);met('top',x,h/2+T/2,0,.052,T,d+T*2,8,.001);met('front',x,y0+H*.62,d/2+.010,.082,.050,.016);met('front',x,y0+H*.62,d/2+.020,.060,.012,.010,4)}
 add('bottom',0,y0+tb/2,0,w-.06,tb,d-bt*2-tb*2-.004,0);{const n=ti===3?3:2;for(let i=0;i<n;i++)add('bottom',mix(-1,1,i/(n-1))*(w/2-.1),-h/2+hs/2,0,ti>1?.1:.05,hs,d-.02,2,true)}
 // the closed crate has no hidden faces
 const closed=[];for(const pt in P)for(const g of P[pt]){const o=OUT[pt],p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv.array,f=g.attributes.uf.array,Q={p:[],n:[],u:[],f:[]};for(let t=0;t<p.length;t+=9){const dt=(n[t]+n[t+3]+n[t+6])*o[0]+(n[t+1]+n[t+4]+n[t+7])*o[1]+(n[t+2]+n[t+5]+n[t+8])*o[2];if(g.batten?dt<-.3:dt<.3)continue;for(let i=0;i<9;i++){Q.p.push(p[t+i]);Q.n.push(n[t+i]);Q.f.push(f[t+i])}for(let i=0;i<6;i++)Q.u.push(u[t/3*2+i])}
  const c=new THREE.BufferGeometry();c.setAttribute('position',new THREE.Float32BufferAttribute(Q.p,3));c.setAttribute('normal',new THREE.Float32BufferAttribute(Q.n,3));c.setAttribute('uv',new THREE.Float32BufferAttribute(Q.u,2));c.setAttribute('uf',new THREE.Float32BufferAttribute(Q.f,3));closed.push(c)}
 // something dark behind the cracks between the boards, else the light of the floor shines through
 {const g=new THREE.BoxGeometry(w-bt*2-tb*2+.002,H+.001,d-bt*2-tb*2+.002).toNonIndexed().translate(0,yc,0);g.setAttribute('uf',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3).map((_,i)=>i%3===2?9:0),3));closed.push(g)}
 const all=mergeGeometries(closed),shell={},panel={};const mg=l=>mergeGeometries(l);
 return{hi:all,pt,yq,parts:P,shell:o=>shell[o]??=mg(Object.entries(P).filter(([k])=>k!==o).flatMap(([,l])=>l)),panel:o=>panel[o]??=mg(P[o]),in:[w-tb*2-bt*2,H,d-tb*2-bt*2],y0:y0+tb,S1,S2,yf}};
export const models=TYPES.slice(0,NT).map((_,ti)=>[0,1,2,3].map(v=>build(ti,v)));
// the light version is a plain box that wears photographs of the detailed one
{const C=256,NC=NT*NV,rt=()=>{const t=new THREE.WebGLRenderTarget(C*NC,C*3,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,samples:4});t.texture.anisotropy=8;return t},A=rt(),N=rt(),vs='varying vec2 u;varying vec3 n,e;varying float k;attribute vec3 uf;void main(){u=uv;n=normalMatrix*normal;k=uf.z;vec4 m=modelViewMatrix*vec4(position,1.);e=m.xyz;gl_Position=projectionMatrix*m;}';
 const mA=new THREE.ShaderMaterial({uniforms:{t:{value:T.plank_c}},vertexShader:vs,fragmentShader:'varying vec2 u;varying float k;uniform sampler2D t;void main(){float c=mod(k,16.);gl_FragColor=vec4(c>8.5?vec3(.01,.008,.006):c>7.5?vec3(.03):c>6.5?vec3(.13,.12,.10):c>5.5?vec3(.22,.13,.065):c>4.5?vec3(.25,.04,.03):c>3.5?vec3(.05):texture2D(t,u).rgb,1.);}'}),mN=new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec3 n;varying float k;void main(){gl_FragColor=vec4(normalize(n)*.5+.5,step(3.5,mod(k,16.)));}'});
 const o=new THREE.OrthographicCamera(),sc=new THREE.Scene(),cc=ren.getClearColor(new THREE.Color()).clone(),ca=ren.getClearAlpha(),ac=ren.autoClear;ren.autoClear=false;
 for(const[t,m,c]of[[A,mA,0x30200f],[N,mN,0x8080ff]]){t.viewport.set(0,0,C*NC,C*3);t.scissorTest=false;ren.setRenderTarget(t);ren.setClearColor(new THREE.Color(c).convertLinearToSRGB(),1);ren.clear();
  for(let ti=0;ti<NT;ti++)for(let v=0;v<NV;v++){const[w,h,d]=TYPES[ti].s,me=new THREE.Mesh(models[ti][v].hi,m);sc.add(me);for(const[r,a,b,p]of[[0,w,h,[0,0,9]],[1,d,h,[9,0,0]],[2,w,d,[0,9,0]]]){o.left=-a/2;o.right=a/2;o.top=b/2;o.bottom=-b/2;o.near=.1;o.far=20;o.up.set(0,r===2?0:1,r===2?-1:0);o.position.set(...p);o.lookAt(0,0,0);o.updateProjectionMatrix();t.viewport.set((ti*NV+v)*C,r*C,C,C);t.scissor.set((ti*NV+v)*C,r*C,C,C);t.scissorTest=true;ren.setRenderTarget(t);ren.render(sc,o)}sc.remove(me)}}
 ren.setRenderTarget(null);ren.setClearColor(cc,ca);ren.autoClear=ac;impA.value=A.texture;impN.value=N.texture;
 for(let ti=0;ti<NT;ti++)for(let v=0;v<NV;v++){const[w,h,d]=TYPES[ti].s,g=new THREE.BoxGeometry(w-.012,h-.006,d-.012),u=g.attributes.uv,n=g.attributes.normal,p=g.attributes.position,f=new Float32Array(u.count*3),e=.006;const{S1,S2,yf:yc,pt,yq}=models[ti][v];
  for(let i=0;i<u.count;i++){const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i),r=Math.abs(nz)>.5?0:Math.abs(nx)>.5?1:2;u.setXY(i,(ti*NV+v+clamp(u.getX(i),e,1-e))/NC,(r+clamp(u.getY(i),e,1-e))/3);f.set(r===0?[p.getX(i)*nz/S1+.5,(p.getY(i)-yc)/S1+.5,1+16*pt]:r===1?[-p.getZ(i)*nx/S2+.5,(p.getY(i)-yc+yq)/S2+.5,2+16*pt]:[0,0,ny>0?3+16*pt:0],i*3)}
  g.setAttribute('uf',new THREE.BufferAttribute(f,3));models[ti][v].lo=g}}
export const matHi=crateMat(false),matLo=crateMat(true);

/* ============ BOOKKEEPING: where things stand ============ */
const CS=1.5,cells=new Map(),key=(i,j)=>i*512+j,span=(c,f)=>{for(let i=Math.floor((c.x0-HM.x)/CS);i<=Math.floor((c.x1-HM.x)/CS);i++)for(let j=Math.floor((c.z0-HM.z)/CS);j<=Math.floor((c.z1-HM.z)/CS);j++)f(key(i,j))};
const enter=c=>{let[w,h,d]=c.T.s;if(c.tip){const m=m4.makeRotationFromQuaternion(c.tip).elements,s=[w,h,d],q=i=>Math.abs(m[i])*s[0]+Math.abs(m[i+4])*s[1]+Math.abs(m[i+8])*s[2];w=q(0);h=q(1);d=q(2)}const a=c.tip?1:Math.abs(Math.cos(c.ry)),b=c.tip?0:Math.abs(Math.sin(c.ry)),e=Math.min(a,b)<.09?0:1,W=e?w*a+d*b:a>b?w:d,D=e?w*b+d*a:a>b?d:w;c.x0=c.x-W/2;c.x1=c.x+W/2;c.z0=c.z-D/2;c.z1=c.z+D/2;c.y0=c.y-h/2;c.y1=c.y+h/2;span(c,k=>{if(!cells.has(k))cells.set(k,new Set());cells.get(k).add(c)});c.fix=true;stamp(c)};
const leave=c=>{if(!c.fix)return;span(c,k=>cells.get(k)?.delete(c));c.fix=false;stamp(c)};
export const around=(x0,x1,z0,z1,f)=>{const seen=new Set();for(let i=Math.floor((x0-HM.x)/CS);i<=Math.floor((x1-HM.x)/CS);i++)for(let j=Math.floor((z0-HM.z)/CS);j<=Math.floor((z1-HM.z)/CS);j++){const s=cells.get(key(i,j));if(s)for(const c of s)if(!seen.has(c)&&c.x1>x0&&c.x0<x1&&c.z1>z0&&c.z0<z1){seen.add(c);f(c)}}};
// height map for the lamp shadows
let hDirty=false;const base=new Float32Array(HM.w*HM.h);
const cellsOf=(x0,x1,z0,z1)=>[Math.max(0,Math.round((x0-HM.x)/HM.s)),Math.min(HM.w,Math.round((x1-HM.x)/HM.s)),Math.max(0,Math.round((z0-HM.z)/HM.s)),Math.min(HM.h,Math.round((z1-HM.z)/HM.s))];
const fill=(i0,i1,j0,j1,y)=>{for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const k=j*HM.w+i;if(y>hv[k]){hv[k]=y;hgtData[k]=HF(y)}}},hv=new Float32Array(HM.w*HM.h);
const stamp=c=>{const r=cellsOf(c.x0,c.x1,c.z0,c.z1);if(c.fix)fill(...r,c.opened&&(c.op==='top'||c.tip)?c.y0+.2:c.y1);else{for(let j=r[2];j<r[3];j++)for(let i=r[0];i<r[1];i++){const k=j*HM.w+i;hv[k]=base[k];hgtData[k]=HF(base[k])}around(c.x0,c.x1,c.z0,c.z1,o=>{if(!o.fix)return;const q=cellsOf(o.x0,o.x1,o.z0,o.z1);fill(Math.max(r[0],q[0]),Math.min(r[1],q[1]),Math.max(r[2],q[2]),Math.min(r[3],q[3]),o.opened&&(o.op==='top'||o.tip)?o.y0+.2:o.y1)})}hDirty=true};
/** after the lid is gone light falls into the crate */
export const restamp=c=>{if(c.fix){c.fix=false;stamp(c);c.fix=true;stamp(c)}};
for(const o of obst)if(o[1]<=.1&&o[2]<1&&o[3]<HM.top&&o[1]-o[0]<8){const r=cellsOf(o[0],o[1],o[4],o[5]);for(let j=r[2];j<r[3];j++)for(let i=r[0];i<r[1];i++){const k=j*HM.w+i;base[k]=Math.max(base[k],o[3])}}
for(const c of conts){const r=cellsOf(c.x-1.2,c.x+1.2,c.z-3,c.z+3);for(let j=r[2];j<r[3];j++)for(let i=r[0];i<r[1];i++)base[j*HM.w+i]=2.55}
hv.set(base);for(let i=0;i<hv.length;i++)hgtData[i]=HF(hv[i]);

/* ============ CRATES ============ */
/** every crate has a name (nid) that is the same on everybody's computer */
export const crates=new Set(),boxes=new Set(),cols=[],ids=new Map(),hook={loose:null,eyes:[]},name=(c,n)=>{if(c.nid&&ids.get(c.nid)===c)ids.delete(c.nid);c.nid=n;if(n)ids.set(n,c);return c};export const toss=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507)+0x9e3779b9|0;return((h^h>>>13)>>>0)/4294967296}};let lodDirty=true;
const eu=new THREE.Euler(),qa=new THREE.Quaternion(),va=new THREE.Vector3(),one1=new THREE.Vector3(1,1,1),m4=new THREE.Matrix4();
const place=c=>{c.m??=new Float32Array(16);m4.compose(va.set(c.x,c.y,c.z),qa.setFromEuler(eu.set(0,c.ry,0)),one1).toArray(c.m)};
const newCrate=(s,col)=>({kind:'box',tip:null,inside:null,ti:s.ti,T:TYPES[s.ti],v:s.v,x:s.x,y:s.y,z:s.z,ry:s.ry,tone:s.tone,col,still:true,opened:false,prog:0,g:null,b:null});
/** at rest and untouched: only an entry in the bulk drawing and a fixed collider */
const rest=c=>{c.still=true;c.g=c.b=null;place(c);enter(c);const[w,h,d]=c.T.s;c.c=world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(c.x,c.y,c.z).setRotation(qa.setFromEuler(eu.set(0,c.ry,0))).setFriction(.8));ents.set(c.c.handle,c);crates.add(c);lodDirty=true;return c};
export const single=(g,m,tone)=>{const o=new THREE.InstancedMesh(g,m,1);o.setMatrixAt(0,m4.identity());o.setColorAt(0,new THREE.Color(...tone));o.castShadow=o.receiveShadow=true;return o};
/** its own model and a body made of one block, or of boards once it has been opened (hollow) */
const embody=(c,q,dyn)=>{const[w,h,d]=c.T.s,md=c.md=models[c.ti][c.v],g=c.g=new THREE.Group();c.still=false;c.body=single(md.hi,matHi,c.tone);g.add(c.body);g.position.set(c.x,c.y,c.z);g.quaternion.copy(q);scene.add(g);
 c.b=world.createRigidBody((dyn?R.RigidBodyDesc.dynamic().setSleeping(true):R.RigidBodyDesc.fixed()).setTranslation(c.x,c.y,c.z).setRotation(q).enabledRotations(false,c.ti<2,false).setAngularDamping(2.5).setLinearDamping(.25));c.c=world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setDensity(45).setFriction(.6),c.b);ents.set(c.c.handle,c);c.cs=[c.c];c.shake=c.hop=c.popT=0;c.idle=0;c.n=0;boxes.add(c);return c};
/** touched: no longer part of the bulk (still fixed until it is lifted or loses its support) */
export const promote=c=>{if(!c.still||c.cont)return c;crates.delete(c);ents.delete(c.c.handle);world.removeCollider(c.c,false);lodDirty=true;return embody(c,qa.setFromEuler(eu.set(0,c.ry,0)).clone(),false)};
/** a crate that was packed inside another one */
export const born=(ti,x,y,z,q,inside,nid='x'+Math.random(),v)=>{const r=toss(nid),old=r();const c=name(newCrate({ti,v:[r()<.55?0:1].map(q=>[0,1,2,3].includes(v)?v:variant(ti,q,toss(nid+'v')()))[0],x,y,z,ry:0,tone:[old,(.8+.32*r())*(1-old*.1),(r()*10|0)/16]},null),nid);c.inside=inside;return embody(c,q,true)};
const uncol=c=>{if(c.hand){ents.delete(c.hand.handle);c.hand=null}for(const o of c.cs||[c.c]){ents.delete(o.handle);if(!c.b)world.removeCollider(o,false)}};
/** the solid block becomes six walls, so that the junk inside is real and can fall out */
export const hollow=c=>{if(c.ws)return;const[w,h,d]=c.T.s,[iw,,id]=c.md.in,b0=c.md.y0,t1=h/2-.04,W={},add=(k,x,y,z,a,b,e)=>{const o=W[k]=world.createCollider(R.ColliderDesc.cuboid(a/2,b/2,e/2).setTranslation(x,y,z).setDensity(150).setFriction(.55),c.b);ents.set(o.handle,c)};uncol(c);world.removeCollider(c.c,false);
 const tx=(w-iw)/2,tz=(d-id)/2;add('bottom',0,(b0-h/2)/2,0,w,b0+h/2,d);add('top',0,(t1+h/2)/2,0,w,h/2-t1,d);const H=t1-b0,yc=(t1+b0)/2;for(const q of[-1,1]){add(q>0?'right':'left',q*(w-tx)/2,yc,0,tx,H,d);add(q>0?'front':'back',0,yc,q*(d-tz)/2,iw,H,tz)}c.ws=W;c.wd=Object.fromEntries(Object.entries(W).map(([k,o])=>[k,[o.translationWrtParent(),o.halfExtents()]]));c.cs=Object.values(W);c.c=W.bottom};
/** tipped over, the boards are smooth: otherwise half of it stays in there, wedged */
export const slick=(c,on)=>{if(on===!!c.slick)return;c.slick=on;for(const o of c.cs){o.setFriction(on?.04:.55);o.setFrictionCombineRule(on?R.CoefficientCombineRule.Min:R.CoefficientCombineRule.Average)}};
/** while a crate is being swung about its walls are thicker (outwards), so that nothing slips through them */
const TH=.14,wide=(k,[t,h],on)=>{const o=OUT[k],e=on?TH:0,cover=on?TH:0,a=['x','y','z'].map((q,i)=>h[q]+(o[i]?e/2:cover)),b=['x','y','z'].map((q,i)=>t[q]+o[i]*e/2);return[b,a]};
export const thick=(c,on)=>{if(!on)slick(c,false);for(const k in c.ws){const[t,h]=wide(k,c.wd[k],on);c.ws[k].setHalfExtents({x:h[0],y:h[1],z:h[2]});c.ws[k].setTranslationWrtParent({x:t[0],y:t[1],z:t[2]})}};
/** a crate that was opened at the side is carried leaning back, with an arm in front of the opening */
export const cover=(c,on)=>{if(on&&!c.hand){const[t,h]=wide(c.op,c.wd[c.op],true);OUT[c.op].forEach((v,i)=>t[i]+=v*.05);c.hand=world.createCollider(R.ColliderDesc.cuboid(...h).setTranslation(...t).setDensity(0),c.b);ents.set(c.hand.handle,c)}else if(!on&&c.hand){ents.delete(c.hand.handle);world.removeCollider(c.hand,true);c.hand=null}};
const unwall=(c,k)=>{const o=c.ws?.[k];if(!o)return;ents.delete(o.handle);world.removeCollider(o,true);delete c.ws[k];c.cs=Object.values(c.ws)};
/** let go of the ground: crates standing on it lose their support */
export const loosen=(c,push,quiet)=>{if(c.cont)return;promote(c);const was=c.fix,r=[c.x0,c.x1,c.z0,c.z1,c.y1];leave(c);if(c.col){c.col=null}c.b.setBodyType(R.RigidBodyType.Dynamic,true);c.idle=0;if(push)c.b.setLinvel(push,true);if(!quiet){hook.loose?.(c);if(was)unsettle(...r)}};
/** does it stand on the floor or on crates that are at rest? On loose junk it must stay a free body */
/** the crates that stand on this one: it stays shut until they are gone. Containers have doors, they do not mind */
/** which side of a crate is up: v is that direction, a how far it is from pointing straight up, up: it stands as it should */
export const lying=r=>{const m=m4.makeRotationFromQuaternion(qa.copy(r)).elements;let i=0;for(const k of[1,2])if(Math.abs(m[k*4+1])>Math.abs(m[i*4+1]))i=k;const s=Math.sign(m[i*4+1])||1;return{i,v:new THREE.Vector3(m[i*4],m[i*4+1],m[i*4+2]).multiplyScalar(s),a:Math.acos(Math.min(1,Math.abs(m[i*4+1]))),up:i===1&&s>0}};
/** how much room it takes the way it lies there: half of it along x, y and z */
export const reach=(c,r)=>{const m=m4.makeRotationFromQuaternion(qa.copy(r)).elements,s=c.T.s;return[0,1,2].map(k=>(Math.abs(m[k])*s[0]+Math.abs(m[k+4])*s[1]+Math.abs(m[k+8])*s[2])/2)};
export const above=c=>{const L=[];if(c.cont||c.tip&&(c.opened||lying(c.tip).a>.03))return L;around(c.x0,c.x1,c.z0,c.z1,o=>{if(o!==c&&!o.cont&&Math.abs(o.y0-c.y1)<.09&&Math.min(o.x1,c.x1)-Math.max(o.x0,c.x0)>.06&&Math.min(o.z1,c.z1)-Math.max(o.z0,c.z0)>.06)L.push(o)});return L};
export const stands=c=>{const p=c.b.translation(),r0=c.b.rotation(),l=lying(r0),over=!l.up||l.a>.03,[w,h,d]=over?reach(c,r0).map(v=>v*2):c.T.s,y=p.y-h/2;if(over&&l.a>.03)return y<.05;{const d=hook.deck?.(p.x,p.z);if(d&&y-d>-.06&&y-d<.27)return true}if(y<.05)return true;const r=over?0:eu.setFromQuaternion(qa.copy(r0),'YXZ').y,t=Math.abs(Math.sin(r))>.7,W=(t?d:w)/2,D=(t?w:d)/2;eu.order='XYZ';let a=0;around(p.x-W,p.x+W,p.z-D,p.z+D,o=>{if(o!==c&&!o.cont&&!o.opened&&Math.abs(o.y1-y)<.05)a+=Math.max(0,Math.min(o.x1,p.x+W)-Math.max(o.x0,p.x-W))*Math.max(0,Math.min(o.z1,p.z+D)-Math.max(o.z0,p.z-D))});return a>W*D*4*.42};
export const unsettle=(x0,x1,z0,z1,y)=>{const up=[];around(x0,x1,z0,z1,o=>{if(!o.cont&&Math.abs(o.y0-y)<.06)up.push(o)});for(const o of up){let a=0;const A=(o.x1-o.x0)*(o.z1-o.z0);around(o.x0,o.x1,o.z0,o.z1,q=>{if(q!==o&&Math.abs(q.y1-o.y0)<.06)a+=Math.max(0,Math.min(q.x1,o.x1)-Math.max(q.x0,o.x0))*Math.max(0,Math.min(q.z1,o.z1)-Math.max(q.z0,o.z0))});if(a<A*.42){o.falling=true;loosen(o)}}};
const readBack=c=>{const p=c.b.translation(),q=c.b.rotation();c.x=p.x;c.y=p.y;c.z=p.z;c.ry=eu.setFromQuaternion(qa.set(q.x,q.y,q.z,q.w),'YXZ').y;c.tip=Math.abs(eu.x)+Math.abs(eu.z)>.03?qa.clone():null;eu.order='XYZ'};
/** it stands where it is, also while its lid is coming off */
export const plant=c=>{if(c.fix)return;readBack(c);c.falling=false;c.b.setBodyType(R.RigidBodyType.Fixed,true);enter(c)};
export const settle=c=>{readBack(c);c.falling=false;if(!c.opened&&!c.ws&&!c.tip){dispose(c);uncol(c);world.removeRigidBody(c.b);boxes.delete(c);c.inside=null;rest(c)}else{c.b.setBodyType(R.RigidBodyType.Fixed,true);enter(c)}};
const dispose=c=>{if(c.g&&!c.cont){scene.remove(c.g);c.g.traverse(o=>o.isInstancedMesh&&o.dispose())}};
export const destroy=(c,keep)=>{if(c.cont)return;hook.gone?.(c);name(c,null);if(c.still){leave(c);ents.delete(c.c.handle);world.removeCollider(c.c,false);crates.delete(c);lodDirty=true}else{const r=c.fix&&[c.x0,c.x1,c.z0,c.z1,c.y1];leave(c);uncol(c);world.removeRigidBody(c.b);boxes.delete(c);if(!keep)dispose(c);if(r)unsettle(...r)}if(c.col){c.col=null}};
export const free=dispose;
/** it hits the floor too hard: the six sides fly apart and what was inside lies about */
export const smash=(c,v)=>{const g=c.g,o0=g.position;g.position.copy(c.b.translation());g.quaternion.copy(c.b.rotation());for(const k of['top','right','left','front','back']){const o=OUT[k],P=single(c.md.panel(k),matHi,c.tone),q=c.md.panel(k);if(!q.boundingBox)q.computeBoundingBox();const ct=q.boundingBox.getCenter(new THREE.Vector3()),hs=q.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(.5),n=new THREE.Vector3(...o).applyQuaternion(g.quaternion),p=ct.clone().applyQuaternion(g.quaternion).add(o0);
  const b=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x+n.x*.05,Math.max(p.y,hs.y+.02)+n.y*.05,p.z+n.z*.05).setRotation(g.quaternion).setLinvel(n.x*rnd(1.6,3)+v.x*.4,rnd(1,2.4)+n.y*1.6,n.z*rnd(1.6,3)+v.z*.4).setAngvel({x:rnd(-5,5),y:rnd(-3,3),z:rnd(-5,5)}).setAngularDamping(.6).setCcdEnabled(true));
  world.createCollider(R.ColliderDesc.cuboid(hs.x,hs.y,hs.z).setDensity(16).setFriction(.7).setCollisionGroups(0x0002fffb),b);const w=new THREE.Group();P.position.copy(ct).negate();w.add(P);scene.add(w);panels.push({w,b,t:0,h:hs,m:P,tone:c.tone,own:c,gone:null,ghost:0,ax:hs.x<hs.y&&hs.x<hs.z?0:hs.y<hs.z?1:2,tries:0,chk:1.6})}
 destroy(c)};

/* ============ OPENING: the lid or the side that faces you comes off ============ */
export const panels=[],lids={stay:3}; // seconds until a lid that came off burns away
export const side=c=>{const[w,h]=c.T.s;va.copy(cam.position).sub(c.g.position);const y=va.y;va.applyQuaternion(qa.copy(c.g.quaternion).invert());let lid=y>h/2+.28;const g=c.g.position,m=Math.min(w,c.T.s[2])*.4;if(lid)around(g.x-m,g.x+m,g.z-m,g.z+m,o=>{if(o!==c&&Math.abs(o.y0-g.y-h/2)<.06)lid=false});if(lid)return'top';const[,,d]=c.T.s;return Math.abs(va.x)/w>Math.abs(va.z)/d?(va.x>0?'right':'left'):va.z>0?'front':'back'};
export const prise=(c,op)=>{if(c.op)return;c.op=op||side(c);c.g.remove(c.body);c.body.dispose();c.body=single(c.md.shell(c.op),matHi,c.tone);c.pan=single(c.md.panel(c.op),matHi,c.tone);c.g.add(c.body,c.pan)};
/** p 0..1 while levering: the board creeps outwards, corner by corner */
export const lever=(c,p)=>{const o=OUT[c.op],k=p*4,s=Math.floor(k),f=k-s,e=(s+ss(.25,.8,f))/4,t=(s%2?1:-1)*.05*Math.sin(Math.min(1,f*1.4)*Math.PI)*(.4+p),L=e*(.02+.035*c.T.s[1]);c.pan.position.set(o[0]*L,o[1]*L,o[2]*L);if(o[1])c.pan.rotation.set(t*.3,0,t);else if(o[2])c.pan.rotation.set(o[2]*e*.05,0,t*.4);else c.pan.rotation.set(t*.4,0,-o[0]*e*.05)};
/** A free spot on the floor for a lid, and the speed that takes it there: past you, not into you, and not on top of the last one if it can be helped */
const lidHit=(h,own)=>o=>{const e=ents.get(o.handle);return e!==own&&e?.kind!=='item'&&(o.collisionGroups()>>>16)!==4&&(o.collisionGroups()>>>16)!==2&&!o.isSensor()};
const land=(c,p,hs)=>{const r=Math.max(hs.x,hs.y,hs.z)*.96,own=lidHit(0,c),a0=Math.atan2(cam.position.x-p.x,cam.position.z-p.z),ID={x:0,y:0,z:0,w:1},spot=new R.Cuboid(r*.8,.12,r*.8),ball=new R.Ball(.16);let best=null,bs=1e9;
 for(let i=0;i<22;i++){const sd=i%2?1:-1,a=a0+sd*(.25+(i>>1)*.13),D=[1.1,1.6,2.1,2.7][i%4]+r*.5+rnd(0,.25),x=p.x+Math.sin(a)*D,z=p.z+Math.cos(a)*D,near=Math.hypot(x-cam.position.x,z-cam.position.z);if(near<r*.8+.35)continue;
  let sc=D*.5+Math.abs(a-a0)*.25;for(const q of panels){if(q.end)continue;const t=q.gone?q.gone:q.b.translation(),d=Math.hypot(t.x-x,t.z-z),m=r+Math.max(q.h.x,q.h.y,q.h.z);if(d<m)sc+=(1-d/m)*4}if(sc>=bs)continue;
  if(world.intersectionWithShape({x,y:.2,z},ID,spot,undefined,undefined,undefined,undefined,own))continue;
  if(!world.castRay(new R.Ray({x,y:.3,z},{x:0,y:-1,z:0}),.42,true,undefined,undefined,undefined,undefined,own))continue;
  const vy=2.6,h=Math.max(.05,p.y-.08),T=(vy+Math.sqrt(vy*vy+28*h))/14,vx=(x-p.x)/T,vz=(z-p.z)/T;let ok=true,A={x:p.x,y:p.y,z:p.z};
  for(let k=1;k<=6&&ok;k++){const t=T*k/6.4,B={x:p.x+vx*t,y:p.y+vy*t-7*t*t,z:p.z+vz*t};if(world.castShape(A,ID,{x:B.x-A.x,y:B.y-A.y,z:B.z-A.z},ball,0,1,false,undefined,undefined,undefined,undefined,own))ok=false;A=B}
  if(ok){bs=sc;best={x,z,vx,vy,vz,T}}}
 return best};
export const pop=c=>{unwall(c,c.op);const o=OUT[c.op],P=c.pan;P.updateWorldMatrix(true,false);const g=c.md.panel(c.op);g.computeBoundingBox();const ct=g.boundingBox.getCenter(new THREE.Vector3()),hs=g.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(.5),q=new THREE.Quaternion(),p=ct.clone().applyMatrix4(P.matrixWorld);P.getWorldQuaternion(q);c.g.remove(P);c.pan=null;
 // a lid flies off to one side, seen from where you stand
 const n=new THREE.Vector3(...o).applyQuaternion(c.g.quaternion),big=c.ti>1,ca=Math.atan2(cam.position.x-c.g.position.x,cam.position.z-c.g.position.z)+(Math.random()<.5?1:-1)*rnd(.9,1.4),lx=Math.sin(ca),lz=Math.cos(ca),b=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x+n.x*.06,p.y+n.y*.06,p.z+n.z*.06).setRotation(q).setLinvel(...(o[1]?[lx*2.5,3.1,lz*2.5]:[n.x*(big?.7:1.7),.5,n.z*(big?.7:1.7)])).setAngularDamping(.5).setCcdEnabled(true));
 // near the floor a side just topples outwards; everything else is thrown clear
 const fly=!o[1]&&p.y-hs.y<.3?null:land(c,p,hs);if(fly){b.setLinvel({x:fly.vx,y:fly.vy,z:fly.vz},true);const l=Math.hypot(fly.vx,fly.vz)||1,w=(o[1]?0:Math.PI/2)/fly.T*1.12;b.setAngvel(o[1]?{x:rnd(-.5,.5),y:rnd(-1.4,1.4),z:rnd(-.5,.5)}:{x:n.z*w,y:rnd(-.3,.3),z:-n.x*w},true)}
 else b.setAngvel(o[1]?{x:lz*4,y:rnd(-1,1),z:-lx*4}:{x:n.z*(big?1.0:2.2),y:rnd(-.4,.4),z:-n.x*(big?1.0:2.2)},true);world.createCollider(R.ColliderDesc.cuboid(hs.x,hs.y,hs.z).setDensity(16).setFriction(.7).setCollisionGroups(fly?0x00020008:0x0002fffb),b);
 const w=new THREE.Group();P.position.copy(ct).negate();P.rotation.set(0,0,0);w.add(P);scene.add(w);panels.push({w,b,t:0,h:hs,m:P,tone:c.tone,own:c,gone:fly,ghost:fly?fly.T*.8:0,ax:hs.x<hs.y&&hs.x<hs.z?0:hs.y<hs.z?1:2,tries:0,chk:1.6})};
/* ============ GONE: an emptied crate burns away in sparks, and its lid with it ============ */
export const going=[];
const burn=(m,tone,k)=>{const q=Math.floor(clamp(k,0,1)*200);m.setColorAt(0,col.setRGB(tone[0]+2*q+(q?.4:0),tone[1],tone[2]));m.instanceColor.needsUpdate=true;m.castShadow=k<.3};const col=new THREE.Color();
export const vanish=c=>{const s=c.T.s;going.push({g:c.g,l:[c.body,...(c.pan?[c.pan]:[])],tone:c.tone,t:0,s,T:.75+c.ti*.18});for(const p of panels)if(p.own===c&&!p.end)p.end=.001;destroy(c,true)};
const spot=new THREE.Vector3(),half=new THREE.Vector3();
/** f(x,y,z,n): throw n sparks from here */
const ember=(g,s,k,n,f)=>{for(let i=0;i<n;i++){half.set(rnd(-.5,.5)*s[0],rnd(-.5,.5)*s[1],rnd(-.5,.5)*s[2]);const a=Math.random()*3|0;half.setComponent(a,(Math.random()<.5?-.5:.5)*s[a]);spot.copy(half).applyQuaternion(g.quaternion).add(g.position);f(spot.x,spot.y,spot.z)}};
export const stepGone=(dt,f)=>{for(let i=going.length-1;i>=0;i--){const o=going[i];o.t+=dt;const k=o.t/o.T;for(const m of o.l)burn(m,o.tone,k);if(k<.92)ember(o.g,o.s,k,Math.ceil(dt*60*(1.5+o.s[0]*o.s[1]*2.2)),f);if(k>=1){scene.remove(o.g);o.g.traverse(q=>q.isInstancedMesh&&q.dispose());going.splice(i,1)}}};
export const stepPanels=(dt,f)=>{let loose=0;for(const p of panels)if(!p.end)loose++;for(let i=panels.length-1;i>=0;i--){const p=panels[i];p.t+=dt;const q=p.b.translation(),r=p.b.rotation();
  // being pulled out from between tightly packed crates it catches on nothing; as soon as it is clear it is solid
  if(p.ghost>0){const k=p.b.collider(0);if(!p.soft){p.soft=1;k.setCollisionGroups(0x00020008)}p.ghost-=dt;p.soft++;if(p.ghost<=0||p.soft>5&&!world.intersectionWithShape(q,r,new R.Cuboid(p.h.x+.01,p.h.y+.01,p.h.z+.01),undefined,undefined,undefined,undefined,lidHit(0,null))){p.ghost=p.soft=0;k.setCollisionGroups(0x0002fffb)}}
  if(p.t>p.chk&&!p.end){p.gone=null;p.chk=p.t+.8;
  // one that got stuck upright or on a ledge is helped down; one whose support has gone falls
  va.set(p.ax===0?1:0,p.ax===1?1:0,p.ax===2?1:0).applyQuaternion(qa.set(r.x,r.y,r.z,r.w));const v=p.b.linvel(),slow=v.x*v.x+v.y*v.y+v.z*v.z<.05,flat=Math.abs(va.y)>.9;if(slow&&(!flat||q.y>.42)){p.b.wakeUp();if(p.tries<4&&p.t<12){p.tries++;const g=land(p.own,{x:q.x,y:q.y+.15,z:q.z},p.h);if(g){p.gone=g;p.ghost=g.T*.8;p.b.setLinvel({x:g.vx,y:g.vy,z:g.vz},true);if(!flat){const s=va.y<0?-1:1;p.b.setAngvel({x:va.z*s*-1.6/g.T,y:0,z:va.x*s*1.6/g.T},true)}}}}}p.w.position.set(q.x,q.y,q.z);p.w.quaternion.set(r.x,r.y,r.z,r.w);if(!p.end&&(p.t>lids.stay||(loose>16&&i===0&&p.t>5)))p.end=.001;if(p.end){p.end+=dt;const k=p.end/.8;burn(p.m,p.tone,k);if(k<.9&&f)ember(p.w,[p.h.x*2,p.h.y*2,p.h.z*2],k,1,f)}if(p.end>.8||q.y<-9){world.removeRigidBody(p.b);scene.remove(p.w);p.w.traverse(o=>o.isInstancedMesh&&o.dispose());panels.splice(i,1)}}};

/* ============ HOW MUCH IS IN IT: every crate has its contents from the start, so the whole stock can be counted ============ */
const units=[],unitOf=(id,k)=>id>=300&&id<400?units[id-300][k%units[id-300].length]:id>=200&&id<300?10:1;
/** which of the crates inside another one gets which contents: they take turns */
geo.cram.forEach((L,ti)=>units[ti]=L.map(p=>{let k=0;return p.reduce((n,e)=>n+unitOf(e[0],e[0]>=300?k++:0),0)}));
/** the number of its contents: nested ones carry it at the end of their name, the others in the plan of the stock */
export const packOf=(nid,ti)=>{let m=/p(\d+)$/.exec(nid);if(m)return+m[1]%units[ti].length;m=/^s(\d+)\.(\d+)/.exec(nid);return m?cols[+m[1]].spec[+m[2]].pk:toss(nid)()*units[ti].length|0};
export const unitsIn=(nid,ti)=>units[ti][packOf(nid,ti)],unitsOf=c=>c.cont?c.pk.reduce((n,p)=>n+units[4][p],0):unitsIn(c.nid,c.ti),unitsPack=(ti,k)=>units[ti][k%units[ti].length];

/* ============ THE STOCK ITSELF ============ */
const put=(col,ti,x,y,z,ry,bias)=>{const old=clamp(bias+sr(-.45,.45),0,1),s={ti,v:variant(ti,sr()<.55?0:1,toss('k'+col.id+(ti===col.ti?'':'.'+col.spec.length))()),x,y:y+TYPES[ti].s[1]/2,z,ry:ry+(sr()<.5?Math.PI:0),tone:[old,sr(.80,1.12)*(1-old*.10),(sr(0,10)|0)/16]};col.spec.push(s);return y+TYPES[ti].s[1]};
const column=(ti,x,z,ry,H,bias,deep)=>{const c={id:cols.length,ti,x,z,w:TYPES[ti].s[0],d:TYPES[ti].s[2],spec:[],ry,bias,deep,y:0};do higher(c);while(c.y+TYPES[ti].s[1]<=H);cols.push(c);return c};
const HIGH=6.55,DEEP=1.35,higher=c=>{const n=c.spec.length;c.y=put(c,c.ti,c.x+sr(-.012,.012)*(n>0),c.y,c.z+sr(-.012,.012)*(n>0),c.ry+(n?sr(-.02,.02):sr(-.008,.008))*(c.ti<2?1.6:1),c.bias)};
/** smaller ones on top */
const crown=c=>{const{ti,x,z,w,d,y,bias}=c;if(ti>1&&sr()<.6){const s=ti===3?1:0;const k=ti===3?2:Math.min(2,1+(sr()*2|0));for(let i=0;i<k;i++){const t=sr()<.6?1:0,W=TYPES[t].s[0];const px=x+(k===1?sr(-.2,.2):(i-.5)*w*.5),pz=z+sr(-.12,.12)*d;if(k>1&&W>w*.5-.02&&t===1&&w<2)put(c,0,px,y,pz,sr(-.2,.2),bias);else{const y2=put(c,t,px,y,pz,sr(-.12,.12),bias);if(sr()<.35)put(c,0,px+sr(-.1,.1),y2,pz,sr(-.3,.3),bias)}}}};
const busy=(x0,x1,z0,z1)=>conts.some(c=>x1>c.x-1.3&&x0<c.x+1.3&&z1>c.z-3.15&&z0<c.z+3.1);
/** fill a rectangle with rows of crates, low by the aisle and higher further in */
const block=(x0,x1,z0,z1,inn,far,both,most=4.55)=>{const s=Math.sign(z1-z0),D=Math.abs(z1-z0);let q=0,i=0;const bias0=sr(.1,.7);while(q<D-.44){const left=D-q,edge=both?Math.min(q,D-q):q;let ti;const r=sr();ti=edge<.9?(r<.40?0:r<.93?1:2):edge<2.2?(r<.5?1:r<.96-far*.2?2:3):(r<.18?1:r<.62-far*.3?2:3);if(i===0&&far<.25&&ti>1)ti=1;while(ti>0&&TYPES[ti].s[2]+.03>left)ti--;const d=TYPES[ti].s[2];let x=x0+sr(0,.1);
  while(x<x1-.44){let t=ti;const w0=TYPES[t].s[0];if(x+w0>x1){while(t>0&&x+TYPES[t].s[0]>x1)t--;if(x+TYPES[t].s[0]>x1)break}const w=TYPES[t].s[0],zc=z0+s*(q+d/2);if(busy(x,x+w,Math.min(zc-d/2,zc+d/2),Math.max(zc-d/2,zc+d/2))){x+=.3;continue}
   if(sr()<.05){x+=sr(.25,.8);continue}const e2=edge+d/2,H=Math.min(most,(.95+e2*1.05)*sr(.74,1.24)*(1+far*.25));column(t,x+w/2,zc,s>0?Math.PI:0,Math.max(Math.min(H,[2.1,3.3,9,9][t]),TYPES[t].s[1]),clamp(bias0+sr(-.2,.2),0,1),most<4?0:e2+far*.8);x+=w+sr(.02,.085)}
  q+=d+sr(.03,.09);i++}};
/* in front of the containers they are not piled so high that nobody would find those */
[[-21,-9.4],[-36.2,-24.2],[-51.4,-39.4],[-65.6,-54.6]].forEach(([a,b],i)=>{const f=i/3;for(const s of[-1,1]){block(a,b,s*2.62,s*8.92,0,f,true);if(i===1)block(a,b,s*12.78,s*(ROW5.z-3.1),0,.1,false,2.1);else block(a,b,s*12.78,s*21.7,0,f,false)}});
for(const s of[-1,1])block(-7.4,-.75,s*12.78,s*21.7,0,0,false);
/** between the middle aisle and the screens on the second pair of columns (js/tv.js) nothing grows and nothing lies on the high ones: they are to be seen from there */
const sight=c=>c.x>-17&&c.x<-7&&Math.abs(c.z)<9;
for(const c of cols){c.n=c.spec.length;crown(c);if(sight(c)){if(c.y>2.8)c.spec.length=c.n;while(c.n>1&&c.y>3.8&&c.spec.length===c.n){c.spec.pop();c.n--;c.y-=TYPES[c.ti].s[1]}}}
/** one more layer, under whatever lies on top */
const raise=c=>{const y=c.y,top=c.spec.splice(c.n);higher(c);for(const s of top)s.y+=c.y-y;c.spec.push(...top);c.n++};
/* Exactly one million: the piles further in grow until it is nearly there, then some crates get other contents until it is there to the piece */
export const WHOLE=QUOTA;{conts.forEach((k,i)=>k.e.pk=[0,1,2,3].map(q=>toss(`k${i}/${q}`)()*units[4].length|0));
 let sum=conts.reduce((n,k)=>n+unitsOf({cont:1,pk:k.e.pk}),0);const L=[],pk=(s,id)=>{s.pk=toss(id)()*units[s.ti].length|0;sum+=units[s.ti][s.pk];L.push(s)};cols.forEach((c,i)=>c.spec.forEach((s,k)=>pk(s,`p${i}.${k}`)));
 const grow=cols.map((c,i)=>({c,i,h:TYPES[c.ti].s[1],H:Math.min(HIGH,(1.2+c.deep*DEEP)*sr(.72,1.2)),o:sr()})).filter(g=>g.c.deep>1.7&&g.c.ti&&!sight(g.c)).sort((a,b)=>a.o-b.o);
 for(let more=true;more&&sum<WHOLE-1700;){more=false;for(const g of grow){if(g.c.y+g.h>g.H||Math.max(...g.c.spec.map(s=>s.y+TYPES[s.ti].s[1]/2))+g.h>6.95||sum>=WHOLE-1700)continue;raise(g.c);pk(g.c.spec[g.c.n-1],`p${g.i}.${g.c.n}+`);more=true}}
 for(let r=0;sum!==WHOLE&&r<4;r++)for(const s of L){const d=WHOLE-sum;if(!d)break;if(s.ti>1)continue;const u=units[s.ti],was=u[s.pk];let b=s.pk;for(let q=0;q<u.length;q++)if(Math.abs(d-(u[q]-was))<Math.abs(d-(u[b]-was)))b=q;sum+=u[b]-was;s.pk=b}
 if(sum!==WHOLE)console.warn('stock',sum)}
const stockCol=(c,gen=(c.gen??-1)+1)=>{c.gen=gen;const i=cols.indexOf(c);for(const[k,s]of c.spec.entries())rest(name(newCrate(s,c),`s${i}.${k}.${gen}`))};for(const c of cols)stockCol(c);
// containers
for(const k of conts){const e=k.e;Object.assign(e,{ti:4,T:TYPES[4],cont:k,still:false,opened:false,prog:0,shake:0,hop:0,popT:0,fix:true,x:k.x,y:1.27,z:k.z,x0:k.x-1.2,x1:k.x+1.2,z0:k.z-3,z1:k.z+3,y0:0,y1:2.55,a:0,v:0,t:0});e.g=new THREE.Group();e.g.applyMatrix4(k.M4);e.g.position.y=1.27;e.g.updateMatrixWorld();span(e,q=>{if(!cells.has(q))cells.set(q,new Set());cells.get(q).add(e)});k.open=[];e.gen=0;name(e,`k${conts.indexOf(k)}.0`);boxes.add(e)}
const off=o=>{o.on=false;o.o&&(o.o[2]=99);o.c.setEnabled(false)},on=(o,y)=>{o.on=true;o.o&&(o.o[2]=y);o.c.setEnabled(true)};
for(const k of conts){k.shut.y=k.shut.o[2];k.fill.y=k.fill.o[2];k.fill.on=true;k.leaf=[-1,1].map(q=>{const[a,b]=k.W3(-k.L/2-.5,q*(k.d/2-.02)),o=[a-(.06),a+.06,99,2.5,b-.5,b+.5];obst.push(o);return o})}
export const openCont=e=>{off(e.cont.shut);e.opened=true;for(const o of e.cont.leaf)o[2]=0};
/** behind the junk that is loose comes a solid block; lx: where it starts, along the container. Nothing left: no block */
export const contFront=(e,lx=-2.9)=>{const k=e.cont;k.lx=lx;const b=2.88,o=k.fill.o,top=2.36;if(lx>b-.1){off(k.fill);return}const m=(lx+b)/2,h=(b-lx)/2,z=k.z+k.q0*m;if(!k.fill.on)on(k.fill,k.fill.y);k.fill.c.setHalfExtents({x:k.d/2-.05,y:top/2,z:h});k.fill.c.setTranslation({x:k.x,y:top/2,z});o[3]=top;o[4]=z-h;o[5]=z+h};
/** crates that can be seen in there but not touched yet */
export const ghosts=new Set();export const ghost=(ti,x,y,z,q)=>{const s={ti,v:variant(ti,Math.random()<.55?0:1,Math.random()),x,y,z,tone:[Math.random(),rnd(.8,1.12),(rnd(0,10)|0)/16],m:new Float32Array(16)};m4.compose(va.set(x,y,z),q,one1).toArray(s.m);ghosts.add(s);lodDirty=true;return s};export const moveGhost=(s,x,y,z,q)=>{Object.assign(s,{x,y,z});m4.compose(va.set(x,y,z),q,one1).toArray(s.m);lodDirty=true};export const unghost=s=>{ghosts.delete(s);lodDirty=true};
/** nothing in it any more, not even for those who never looked */
export const hollowOut=e=>{if(e.empty)return;for(const s of e.ghosts||[])unghost(s);e.ghosts=[];e.sec=[[],[],[],[]];e.todo=[];e.list=[];e.cur=3;e.moving=e.auto=false;if(!e.opened){openCont(e);e.popT=0}contFront(e,9);e.empty=e.awake=true};
export const shut=(e,gen)=>shutCont(e,gen);const shutCont=(e,gen=e.gen+1)=>{e.gen=gen;name(e,`k${conts.indexOf(e.cont)}.${gen}`);e.own=0;e.empty=e.awake=e.moving=e.auto=false;e.todo=null;const k=e.cont;on(k.shut,k.shut.y);on(k.fill,k.fill.y);contFront(e);for(const s of e.ghosts||[])unghost(s);e.ghosts=null;e.sec=null;e.n=0;for(const o of k.leaf)o[2]=99;e.opened=false;e.list=e.P=e.ord=e.see=null;e.prog=0;e.a=e.v=0;e.t=0;e.popT=0;for(const d of k.doors)d.o.rotation.y=0};

/* ============ OUT OF SIGHT ============ */
const fr=new THREE.Frustum(),sp=new THREE.Sphere();
export const unseen=(x,z,r=1.8)=>{for(const e of hook.eyes)if(Math.hypot(e.x-x,e.z-z)<16+r)return false;if(Math.hypot(cam.position.x-x,cam.position.z-z)<9+r)return false;fr.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));return !fr.intersectsSphere(sp.set(va.set(x,1.8,z),r+1.2))};
/** the names a stock that has been refilled has on the host's computer */
export const regen=L=>{cols.forEach((c,i)=>c.gen=L[i]|0);for(const o of crates)if(o.col)name(o,o.nid.replace(/\d+$/,o.col.gen))};
/** open, without the show: the lid is simply not there */
export const openQuiet=(c,op)=>{prise(c,op);hollow(c);c.g.remove(c.pan);c.pan=null;unwall(c,c.op);c.opened=true;c.popT=9;c.todo=[]};

/* ============ BULK DRAWING ============ */
const total=models.map((m,ti)=>m.map((_,v)=>Math.max(1,cols.reduce((n,c)=>n+c.spec.filter(s=>s.ti===ti&&s.v===v).length,0))+60));
const bulk=models.map((m,ti)=>m.map((q,v)=>[['hi',matHi],['lo',matLo]].map(([k,mt],l)=>{const o=new THREE.InstancedMesh(q[k],mt,total[ti][v]);o.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(total[ti][v]*3),3);o.castShadow=l===0;o.receiveShadow=true;o.count=0;o.frustumCulled=false;scene.add(o);return o})));
const lp=new THREE.Vector3(1e9,0,0);export let lodR=touch?7:11;export const setLod=r=>{lodR=r;lodDirty=true};
export const redraw=(all)=>{if(hDirty){hDirty=false;hgt.needsUpdate=true}if(!lodDirty&&!all&&lp.distanceToSquared(cam.position)<2)return false;lodDirty=false;lp.copy(cam.position);const n=bulk.map(m=>m.map(()=>[0,0])),r2=lodR*lodR;for(const L of[crates,ghosts])for(const c of L){const dx=c.x-lp.x,dy=c.y-lp.y,dz=c.z-lp.z,l=!all&&dx*dx+dy*dy+dz*dz<r2?0:1,o=bulk[c.ti][c.v][l],i=n[c.ti][c.v][l]++;if(i>=o.instanceMatrix.count)continue;o.instanceMatrix.array.set(c.m,i*16);o.instanceColor.array.set(c.tone,i*3)}
 bulk.forEach((m,a)=>m.forEach((q,b)=>q.forEach((o,l)=>{o.count=Math.min(n[a][b][l],o.instanceMatrix.count);o.visible=o.count>0;o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true})));return true};
redraw(true);
export const stat=()=>({crates:crates.size,cols:cols.length,byType:TYPES.slice(0,NT).map((_,t)=>[...crates].filter(c=>c.ti===t).length),tris:models.map(m=>m.map(q=>q.hi.attributes.position.count/3))});
/** everything back to how it was on the first day */
export const reset=()=>{for(const p of panels)p.end||=.001;for(const b of[...boxes])if(!b.cont)destroy(b);for(const c of[...crates]){name(c,null);c.col=null;leave(c);ents.delete(c.c.handle);world.removeCollider(c.c,false);crates.delete(c)}for(const c of cols)stockCol(c);for(const k of conts)if(k.e.opened)shutCont(k.e);lodDirty=true};
