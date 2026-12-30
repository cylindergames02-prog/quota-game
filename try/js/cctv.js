/* The cameras all over the warehouse, after the owner's picture: a white tube under a hood, a ring of red lights round the lens, on a jointed bracket.
   Every one turns after whoever works in front of it, but only as far as its bracket lets it; with nobody there it looks from side to side. Those at the
   cranes, the presses and the belts only hang there once there is something to look at. What they see is on the screens in the monitoring desk
   (js/office.js): one small picture after the other, so that it costs next to nothing, and only while somebody can see the screens. */
import {THREE,HP,TAU,clamp,ren,scene,paint,plain,lit,touch,rnd} from './core.js';
import {M,muv,cbox,cylG,cv,tex,text,camsM,XW,XE,PX} from './world.js';
import {SCREENS,GLASS} from './office.js';import {GHOST} from './stranger.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const UPV=new THREE.Vector3(0,1,0),ZV=new THREE.Vector3(0,0,1),V=new THREE.Vector3(),Q=new THREE.Quaternion(),MX=new THREE.Matrix4(),M2=new THREE.Matrix4(),NONE=new THREE.Matrix4().makeScale(0,0,0),ONE=new THREE.Vector3(1,1,1),TURN=new THREE.Quaternion().setFromAxisAngle(UPV,Math.PI),HOT=new THREE.Color();
const N_=[0,0,-1],S_=[0,0,1],E_=[1,0,0],W_=[-1,0,0],D_=[0,-1,0],ZS=11.1;
/** name, where its plate is screwed on, which way the plate faces, what it looks at when nobody is there; lim: how far it turns; when: what has to be bought first, on: what it follows then */
const LIST=[
 ['GATE',[-8.6,4.79,.62],D_,[0,1.5,0]],['SLUICE',[XE-.02,4.6,-6.1],W_,[PX,0,0]],['GATE, OTHER SIDE',[2.9,5.26,1.6],D_,[-.2,1.0,0],{lim:.9}],
 ['IMPROVEMENTS',[-3.86,4.0,9.25],E_,[-.24,1.7,5.87]],['TELEPHONE',[-3.86,4.0,-9.25],E_,[-.2,1.5,-5.05]],['ACHIEVEMENTS',[3.6,3.45,8.98],N_,[.2,1.8,5.4]],['RED BUTTON',[12.4,5.26,2.6],D_,[5.4,.4,1.0]],
 ['MIDDLE AISLE, FRONT',[-8.6,4.79,-.62],D_,[-20,.4,0]],['MIDDLE AISLE, MIDDLE',[-38.8,4.79,.62],D_,[-28,.4,0]],['MIDDLE AISLE, BACK',[XW+.02,4.45,0],E_,[-52,.4,0]],
 ['LEFT AISLE, FRONT',[-.22,4.3,ZS],W_,[-13,.4,ZS]],['LEFT AISLE, MIDDLE',[-38.8,4.79,ZS],D_,[-28,.4,ZS]],['LEFT AISLE, BACK',[XW+.02,4.45,ZS],E_,[-52,.4,ZS]],
 ['RIGHT AISLE, FRONT',[-.22,4.3,-ZS],W_,[-13,.4,-ZS]],['RIGHT AISLE, MIDDLE',[-38.8,4.79,-ZS],D_,[-28,.4,-ZS]],['RIGHT AISLE, BACK',[XW+.02,4.45,-ZS],E_,[-52,.4,-ZS]],
 ['STAFF RETURNS',[-.22,4.15,-2.75],W_,[-3.4,0,-6]],['MONITORING',[11.05,3.2,8.98],N_,[13.0,.9,7.3]],
 ...[[-16,-1],[-34,1],[-52,-1]].map(([x,q],k)=>['CRANE '+'ABC'[k],[x,8.3,q*21.98],q<0?S_:N_,[x,4,0],{lim:1.4,when:C=>C.press.lv&&C.press.cranes[k*2].g.visible,/* the one of the two that is at work */on:C=>(C.press.cranes[k*2].trip?C.press.cranes[k*2]:C.press.cranes[k*2+1]).at}]),
 ...[0,-1,1].map((q,k)=>['PRESS '+(k+1),[-54,4.79,q*ZS-(q?0:.62)],D_,[-64,1.0,q*ZS],{when:C=>C.press.list.some(m=>m.lv&&Math.abs(m.z-q*ZS)<3)}]),
 ['MAIN BELT',[-23.6,4.79,.62],D_,[-40,.1,0],{when:C=>C.belt.lv>0}],...[1,-1].map((q,k)=>[(q>0?'LEFT':'RIGHT')+' BELT',[-4.14,4.1,q*9.25],W_,[-12,.1,q*ZS],{when:C=>C.belt.lines>(q<0?1:2)}]),
 /* no camera hangs there: it is the hall from above, where the crates for the cranes are chosen (js/plan.js) */['CRANES, FROM ABOVE',[-32,6.9,0],D_,[-32,0,.01],{top:true,when:C=>C.plan&&C.press.lv&&C.press.cranes[0].g.visible}]];
/** the screen that shows it all the time: the upper one in the corner */
const PIN=8;
export const NAMES=LIST.map(l=>l[0]);

/* ---- the model: made once, drawn as often as there are cameras ---- */
const white=paint(0xe4e6e4,{wear:.17,gloss:1}),black=plain(0x0b0c0e,.35);
function model(){
 const body=[],dark=[],R=.074,add=(L,g)=>{for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);L.push(g.index?g.toNonIndexed():g)},lathe=(p,n=40)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n).rotateX(HP);
 // the tube, in two parts with a seam; its front ring; LatheGeometry stands along y, turned to z
 add(body,muv(lathe([[0,-.150],[.052,-.149],[.066,-.143],[R,-.130],[R,.092],[R-.0025,.0935],[R-.0025,.0965],[R,.098],[R,.166],[R-.003,.171],[R-.010,.172],[R-.011,.160]])));
 add(dark,lathe([[R-.010,.1605],[.0,.1605]],36));add(dark,lathe([[.030,.158],[.030,.172],[.026,.176],[.021,.176],[.018,.166],[.0,.166]],32));
 // the hood: bent sheet metal, open below, longer above than at the sides
 {const n=36,H=.098,P=[],I=[],pt=(i,e,o)=>{const t=i/n*2-1,s=Math.min(1,Math.abs(t)/.62),a=HP-Math.sign(t)*s*HP;let x,y;const r=H+o;if(Math.abs(t)<=.62){x=Math.cos(a)*r;y=Math.sin(a)*r}else{x=Math.sign(t)*r;y=-(Math.abs(t)-.62)/.38*.062}const f=.258-.075*Math.pow(clamp((.075-y)/.14,0,1),1.4);return[x*.96,y+.006,e?f:-.178]};
  for(const o of[0,.0045])for(let i=0;i<=n;i++)for(const e of[0,1])P.push(...pt(i,e,o));const w=(n+1)*2;for(let i=0;i<n;i++){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3);const b=a+w;I.push(b,b+1,b+2,b+1,b+3,b+2);for(const e of[0,1]){const p=a+e,q=b+e;e?I.push(p,p+2,q,q,p+2,q+2):I.push(p,q,p+2,q,q+2,p+2)}}for(const i of[0,n]){const p=i*2,q=p+w;i?I.push(p,q,p+1,q,q+1,p+1):I.push(p,p+1,q,q,p+1,q+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const f=g.toNonIndexed();f.computeVertexNormals();
  // smooth across the bend
  const p=f.attributes.position,nn=f.attributes.normal,M0=new Map(),key=i=>`${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;for(let i=0;i<p.count;i++){const k=key(i);(M0.get(k)||M0.set(k,[]).get(k)).push(new THREE.Vector3().fromBufferAttribute(nn,i))}const N2=[];for(let i=0;i<p.count;i++){const a=new THREE.Vector3().fromBufferAttribute(nn,i),s=new THREE.Vector3();for(const b of M0.get(key(i)))if(a.dot(b)>.75)s.add(b);s.normalize();N2.push(s.x,s.y,s.z)}f.setAttribute('normal',new THREE.Float32BufferAttribute(N2,3));add(body,muv(f));
  for(const q of[-1,1])add(dark,cylG(.006,.006,.004,10).rotateZ(HP).translate(q*(H+.004)*.96,-.034,-.10))}
 // the ring of lights
 const led=new THREE.RingGeometry(.029,R-.012,40,1);{const u=led.attributes.uv,p=led.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/(2*R)+.5,p.getY(i)/(2*R)+.5)}led.translate(0,0,.1615);
 const glass=new THREE.SphereGeometry(.022,24,8,0,TAU,0,.75).rotateX(HP).translate(0,0,.153);
 // the print on the hood, once on each side
 const deco=[];for(const q of[-1,1]){const n=14,P=[],U=[],I=[];for(let i=0;i<=n;i++)for(const e of[0,1]){const a=HP-q*(.10+i/n*(HP-.02)),r=.098+.0052;P.push(Math.cos(a)*r*.96,Math.sin(a)*r+.006,q*(e?.118:-.150)*-1);U.push(e?0:1,1-i/n)}for(let i=0;i<n;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getX(n)*q<0){for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];g.setIndex(I);g.computeVertexNormals()}deco.push(g)}
 // the yoke between the joint (at 0) and the tube (.15 above it)
 const yoke=[];add(yoke,muv(cbox(.050,.040,.135,.010)).translate(0,.072,-.015));add(yoke,muv(cbox(.030,.058,.050,.008)).translate(0,.040,-.005));add(yoke,cylG(.024,.024,.062,24).rotateZ(HP).translate(0,.018,0));for(const q of[-1,1])add(yoke,cylG(.010,.010,.006,6).rotateZ(HP).translate(q*.034,.018,0));
 // the bracket: the plate is at 0 and faces +z, the joint is .2 in front of it
 const arm=[],scr=[];{const s=new THREE.Shape(),w=.062,h=.092,r=.022;s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);add(arm,muv(new THREE.ExtrudeGeometry(s,{depth:.007,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:2,curveSegments:6})));
  add(arm,muv(new THREE.LatheGeometry([[.045,0],[.044,.018],[.034,.034],[.026,.050],[.023,.150]].map(p=>new THREE.Vector2(...p)),28).rotateX(HP).translate(0,-.012,.008)));add(arm,cylG(.026,.031,.084,28).translate(0,-.022,.2));add(arm,muv(new THREE.SphereGeometry(.029,24,14).translate(0,.008,.2)));add(arm,muv(new THREE.SphereGeometry(.0305,24,12,0,TAU,HP,HP).translate(0,-.062,.2)));add(arm,muv(new THREE.SphereGeometry(.026,20,12).translate(0,-.012,.178)));
  for(const x of[-.042,.042])for(const y of[-.070,.070])add(scr,cylG(.0085,.0095,.006,14).rotateX(HP).translate(x,y,.012));add(scr,cylG(.013,.013,.008,6).rotateZ(HP).translate(.030,-.030,.2));add(scr,cylG(.013,.013,.008,6).rotateZ(HP).translate(-.030,-.030,.2));
  add(scr,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.03,.04,.008],[.040,.05,.05],[.052,.02,.10],[.050,.05,.15],[.03,.09,.165]].map(p=>new THREE.Vector3(...p))),30,.0055,8))}
 return{body:mergeGeometries(body),dark:mergeGeometries(dark),led,glass,deco:mergeGeometries(deco),yoke:mergeGeometries(yoke),arm:mergeGeometries(arm),scr:mergeGeometries(scr)}}
const print=()=>tex(cv(512,320,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='rgba(70,74,78,.75)';for(let i=0;i<5;i++)g.fillRect(0,10+i*11,w*.93,4);g.save();g.translate(w*.40,h*.62);g.transform(1,0,-.18,1,0,0);text(g,'CCD',-62,0,62,'#26282b',{wt:700});text(g,'camera',62,6,48,'#26282b',{wt:600});g.restore();
 g.strokeStyle='#26282b';g.lineWidth=4;g.strokeRect(w*.70,h*.48,112,60);g.beginPath();g.moveTo(w*.70+56,h*.48);g.lineTo(w*.70+56,h*.48+60);g.stroke();g.fillStyle='#b3281c';g.beginPath();g.arc(w*.70+28,h*.48+26,9,0,TAU);g.fill();for(let i=0;i<8;i++){const a=i/8*TAU;g.save();g.translate(w*.70+28,h*.48+26);g.rotate(a);g.fillRect(12,-1.5,7,3);g.restore()}g.fillStyle='#26282b';g.beginPath();g.arc(w*.70+84,h*.48+26,13,0,TAU);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(w*.70+91,h*.48+21,12,0,TAU);g.fill();g.globalCompositeOperation='source-over';for(const x of[28,84]){g.fillStyle='#26282b';g.fillRect(w*.70+x-14,h*.48+47,28,5)}
 g.globalCompositeOperation='destination-out';for(let i=0;i<90;i++){g.globalAlpha=Math.random();g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*9,1.5)}}));
const ring=()=>tex(cv(256,256,(g,w,h)=>{g.fillStyle='#0a0202';g.fillRect(0,0,w,h);for(const[r,n,o]of[[.215,14,0],[.300,20,.1],[.383,27,0]])for(let i=0;i<n;i++){const a=(i+o)/n*TAU,x=w/2+Math.cos(a)*r*w,y=h/2+Math.sin(a)*r*h,q=g.createRadialGradient(x,y,0,x,y,11);q.addColorStop(0,'#ffd9c8');q.addColorStop(.28,'#ff3a24');q.addColorStop(.62,'#8e0d08');q.addColorStop(1,'rgba(60,0,0,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,11,0,TAU);g.fill()}}));

/* ---- the screens ---- */
/** how fast somebody at the desk can turn a camera: a small motor, no hurry */
export const MOTOR=.42;const LEAD=.42,DOWN=1.25,UPW=-.35;
const NC=3,CW=touch?256:640,CH=touch?192:480,HOLD=40;
export function makeCctv(C){
 const L=LIST.map(([name,P,n,to,o={}],i)=>{const p=new THREE.Object3D(),N=new THREE.Vector3(...n),up=n[1]<0?-1:1;p.rotation.order='YXZ';p.position.set(...P).addScaledVector(N,.2);V.set(...to).sub(p.position);
  const c={i,name,p,up,...o,lim:o.lim??1.15,yaw:Math.atan2(V.x,V.z),pit:Math.atan2(-V.y,Math.hypot(V.x,V.z)),live:!o.when,who:null,man:null,hold:0,ph:i*1.7,m:new THREE.Matrix4().compose(V.set(...P),new THREE.Quaternion().setFromUnitVectors(ZV,N),ONE)};p.rotation.set(c.pit,c.yaw,0);p.on=c.live;p.up_=up;if(!o.top)camsM.push(p);return c});const TOP=L.findIndex(c=>c.top);
 const G=model(),K=L.length,im=(g,m)=>{const o=new THREE.InstancedMesh(g,m,K);o.frustumCulled=false;o.userData.skip=true;o.receiveShadow=true;scene.add(o);return o};
 const redM=new THREE.MeshBasicMaterial({map:ring(),color:new THREE.Color(1.9,1.25,1.2)}),parts=[im(G.body,white),im(G.dark,black),im(G.led,redM),im(G.glass,new THREE.MeshStandardMaterial({color:0x05070c,roughness:.05,metalness:.6})),im(G.deco,lit(new THREE.MeshStandardMaterial({map:print(),transparent:true,depthWrite:false,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2})))],yoke=im(G.yoke,white),arm=im(G.arm,white),scr=im(G.scr,M.gun);
 const plates=()=>{for(const c of L)for(const o of[arm,scr]){o.setMatrixAt(c.i,c.live&&!c.top?c.m:NONE);o.instanceMatrix.needsUpdate=true}};plates();
 const flip=new THREE.Matrix4().makeRotationZ(Math.PI),lift=[new THREE.Matrix4().makeTranslation(0,-.15,0),new THREE.Matrix4().makeTranslation(0,.15,0)];
 // one picture that holds all the screens, and one mesh for all their glass
 const NS=SCREENS.length,ROWS=Math.ceil(NS/NC),rt=new THREE.WebGLRenderTarget(NC*CW,ROWS*CH,{depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,anisotropy:4}),eye=new THREE.PerspectiveCamera(66,CW/CH,.05,80);rt.scissorTest=true;
 const one=new THREE.WebGLRenderTarget(CW,CH,{type:THREE.HalfFloatType,samples:touch?0:4}),qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{m:{value:one.texture}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D m;void main(){vec3 c=max(texture2D(m,v).rgb,0.);c=1.-exp(-c*1.5);gl_FragColor=vec4(sqrt(mix(c,c*c*(3.-2.*c),.15)),1.);}'})));
 const show=SCREENS.map((s,i)=>[12,9,6,3,15,16,8,13,2,0,5,1,7,4,10,11,14][i%17]),snow=new Float32Array(NS),kept=new Float32Array(NS),auto=SCREENS.map((_,i)=>9+i*1.7),LH=26;let turn=0,wait=0,n=0,sel=-1,view=-1,loud=-1;for(let i=0;i<K;i++)parts[2].setColorAt(i,HOT.setScalar(1));
 const lab=cv(512,LH*(K+1),(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);NAMES.forEach((s,i)=>text(g,`CAM ${String(i+1).padStart(2,'0')}  ${s}`,6,(i+.55)*LH,22,'#fff',{al:'left',wt:600}))}),labT=tex(lab);labT.colorSpace=THREE.NoColorSpace;labT.generateMipmaps=false;labT.minFilter=THREE.LinearFilter;
 const mat=new THREE.ShaderMaterial({uniforms:{m:{value:rt.texture},l:{value:labT},t:{value:0},on:{value:0},cam:{value:new Float32Array(NS)},sn:{value:snow},hot:{value:-1}},vertexShader:'attribute float c;varying vec2 v;varying float kk;varying vec3 e,n;void main(){v=uv;kk=c;vec4 p=modelViewMatrix*vec4(position,1.);e=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
  fragmentShader:`varying vec2 v;varying float kk;varying vec3 e,n;uniform sampler2D m,l;uniform float t,on,hot,cam[${NS}],sn[${NS}];
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){float k=floor(kk+.5);int i=int(k);float C=cam[i],s=sn[i];vec2 u=v;float roll=fract(t*.07+k*.31),bar=smoothstep(.10,.0,abs(u.y-roll));u.x+=(h(vec2(floor(u.y*120.),floor(t*24.)))-.5)*.05*s;
 vec2 g=clamp(u,.006,.994),a=vec2((mod(k,${NC}.)+g.x)/${NC}.,(floor(k/${NC}.)+g.y)/${ROWS}.);vec3 c=texture2D(m,a,-1.3).rgb;c*=c;vec3 o=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.8)*vec3(.95,1.02,1.);float w=h(floor(v*vec2(200.,150.))+floor(t*30.)*7.);o=mix(o,vec3(w*.75),clamp(s,0.,1.))*(1.+bar*.03);
 float f=fwidth(v.y)*150.;o*=mix(.97+.03*sin(v.y*150.*6.2832),.97,smoothstep(.25,.6,f));
 if(v.y<.105&&v.x>.03&&v.x<.93){vec2 q=vec2((v.x-.03)/.90*.80,1.-(C+(1.-(v.y-.02)/.080))/${(K+1).toFixed(1)});if(v.y>.02)o=mix(o*.45,vec3(.92,1.,.95),texture2D(l,q).r);}
 {vec2 q=(v-vec2(.93,.90))*vec2(1.33,1.);if(fract(t*.8+k*.2)<.55&&length(q)<.022)o=vec3(1.,.08,.04);}
 vec2 d=abs(v-.5)*2.;o*=(1.-.45*pow(length(d)*.72,3.))*smoothstep(1.,.965,max(d.x,d.y));o*=on*(hot==k?1.35:1.)*1.05;
 float r=pow(1.-abs(dot(normalize(e),normalize(n))),3.);gl_FragColor=vec4(o+vec3(.010,.012,.013)+r*.02,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
 const glassG=mergeGeometries(SCREENS.map((s,i)=>{const g=new THREE.PlaneGeometry(GLASS[0],GLASS[1],10,8),p=g.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j)/GLASS[0]*2,y=p.getY(j)/GLASS[1]*2;p.setZ(j,.010*(1-.5*x*x)*(1-.5*y*y)-.002)}g.computeVertexNormals();g.setAttribute('c',new THREE.BufferAttribute(new Float32Array(p.count).fill(i),1));return g.applyMatrix4(s.m)})),glass=new THREE.Mesh(glassG,mat);glass.userData.skip=true;scene.add(glass);
 const stare={x:0,y:-.15,z:0,t:0,who:null};eye.layers.enable(GHOST);
 const INV=SCREENS.map(s=>s.m.clone().invert()),sees=[];
 const live=i=>L[i].live,next=(i,d)=>{if(i===PIN&&live(TOP)){if(show[i]!==TOP)snow[i]=1;show[i]=TOP;return}let k=show[i];for(let q=0;q<K;q++){k=(k+d+K)%K;if(live(k)&&k!==TOP&&!show.includes(k))break}if(live(k)&&k!==TOP)show[i]=k;snow[i]=1},free=(x,z,c)=>(x<0)===(c.p.position.x<0);
 const pose=(c,to)=>{c.p.updateMatrix();MX.multiplyMatrices(c.p.matrix,lift[c.up>0?1:0]);to.position.set(0,-.004,.19).applyMatrix4(MX);to.quaternion.copy(c.p.quaternion).multiply(TURN)};
 const o={list:L,show,rt,glass,mat,get sel(){return sel},/** the camera somebody here looks through, or -1 */get view(){return view},/** the camera a voice comes out of, or -1: its lights beat */set loud(i){loud=i},
  /** look through this camera; -1: back to the desk, and the screen goes on showing the last one */
  watch(i){if(view>=0){L[view].hold=Math.min(L[view].hold,3);if(i<0&&sel>=0){const j=show.indexOf(view);if(sel!==PIN||!live(TOP)){if(j>=0&&j!==sel)show[j]=show[sel];show[sel]=view;kept[sel]=HOLD}}}view=i},
  step(i,d){for(let q=0;q<K;q++){i=(i+d+K)%K;if(live(i)&&i!==TOP)break}return i},
  /** put the eye of the player where the camera is */
  pose(i,cam){pose(L[i],cam)},
  /** the mouse asks, the motor follows: never further ahead than it can catch up with in a second */
  steer(i,dx,dy){if(!dx&&!dy)return;const c=L[i],r=c.p.rotation,m=c.man&&c.hold>0?c.man:c.man={y:r.y,p:r.x};m.y=clamp(clamp(m.y-dx,r.y-LEAD,r.y+LEAD),c.yaw-c.lim,c.yaw+c.lim);m.p=clamp(clamp(m.p+dy,r.x-LEAD,r.x+LEAD),UPW,DOWN);c.hold=5},
  /** somebody else turns it */
  turn(i,y,p){const c=L[i];if(!c?.live||i===view)return;c.man={y:clamp(y,c.yaw-c.lim,c.yaw+c.lim),p:clamp(p,UPW,DOWN)};c.hold=5},
  /** how often the pictures have to change: only while somebody in this room looks that way, and seldom from afar */
  near(x,z,d){if(x<.3)return 0;V.set(13.6-x,0,7.45-z);const l=V.length();return l>1.5&&V.x*d.x+V.z*d.z<l*.25?0:l<4.5?1:.2},
  /** which screen is looked at from here in this direction */
  look(p,d,far=3){let b=-1,bd=far;for(let i=0;i<NS;i++){const s=SCREENS[i],k=d.dot(s.n);if(k>=-.05)continue;const t=V.copy(s.p).sub(p).dot(s.n)/k;if(t<0||t>bd)continue;V.copy(d).multiplyScalar(t).add(p).applyMatrix4(INV[i]);if(Math.abs(V.x)<GLASS[0]/2+.05&&Math.abs(V.y)<GLASS[1]/2+.05){b=i;bd=t}}return sel=b},
  /** this camera comes up on some screen, if none shows it yet, and stays there */
  put(i,s=HOLD){let j=show.indexOf(i);if(j<0){do j=Math.random()*NS|0;while(j===sel||j===PIN);show[j]=i;snow[j]=1}kept[j]=Math.max(kept[j],s)},
  flicker(i){const j=show.indexOf(i);if(j>=0)snow[j]=1.6;if(i===view)C.flash?.()},
  /** hold it on this place, unless somebody turns it by hand */
  aim(i,x,y,z){const c=L[i],p=c.p.position;if(i===view||c.hold>1)return;V.set(x,y,z).sub(p);const a=((Math.atan2(V.x,V.z)-c.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;c.man={y:c.yaw+clamp(a,-c.lim,c.lim),p:clamp(Math.atan2(-V.y,Math.hypot(V.x,V.z)),UPW,DOWN)};c.hold=.5},
  /** all of them look at one empty spot for t seconds; whoever steps onto it has them all on himself for a while */
  stare(x,z,t){stare.x=x;stare.z=z;stare.t=t;stare.who=null},get staring(){return stare.t>0?stare:null},
  /** the next camera, or the one before, on this screen; it stays there for a while */
  flip(i,d=1){next(i,d);kept[i]=HOLD;return NAMES[show[i]]},
  /** the cameras turn. people: everybody who is here, as {x, y, z} */
  draw(dt,time,people){
   let was=false;for(const c of L)if(c.when){const v=!!c.when(C);if(v!==c.live){c.live=c.p.on=v;was=true}}if(was)plates();if(stare.t>0){stare.t-=dt;if(!stare.who){const w=people.find(w=>Math.hypot(w.x-stare.x,w.z-stare.z)<1.8);if(w){stare.who=w;stare.t=7}}}
   for(const c of L){if(!c.live||c.top){for(const q of parts)q.setMatrixAt(c.i,NONE);yoke.setMatrixAt(c.i,NONE);continue}const p=c.p.position;let T=null;
    if(c.on){const a=c.on(C);T=a}else{let bd=c.who?1e9:26*26;sees.length=0;for(const w of people){if(!free(w.x,w.z,c))continue;const dx=w.x-p.x,dz=w.z-p.z,d2=dx*dx+dz*dz;let a=((Math.atan2(dx,dz)-c.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;if(d2>30*30||Math.abs(a)>c.lim+.12&&d2>.5)continue;const k=d2*(w===c.who?.6:1);if(k<bd){bd=k;T=w}}c.who=T;if(stare.t>0)T=stare.who||stare}
    let ty=c.yaw+Math.sin(time*.21+c.ph)*c.lim*.62,tp=c.pit+Math.sin(time*.13+c.ph*2)*.06;if(T){V.set(T.x,(T.y||0)+(c.on?0:1.15),T.z).sub(p);let a=((Math.atan2(V.x,V.z)-c.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;ty=c.yaw+clamp(a,-c.lim,c.lim);tp=clamp(Math.atan2(-V.y,Math.hypot(V.x,V.z)),UPW,DOWN)}
    const mine=c.hold>0;if(mine){ty=c.man.y;tp=c.man.p;if(c.i!==view)c.hold-=dt}const s=mine?MOTOR:T?1.5:.5,r=c.p.rotation;r.y+=clamp((ty-r.y)*2.2,-s,s)*Math.min(.05,dt);r.x+=clamp((tp-r.x)*2.2,-s,s)*Math.min(.05,dt);
    c.p.updateMatrix();MX.multiplyMatrices(c.p.matrix,lift[c.up>0?1:0]);for(const q of parts)q.setMatrixAt(c.i,c.i===view?NONE:MX);parts[2].setColorAt(c.i,HOT.setScalar(c.i===loud?1.2+1.6*Math.abs(Math.sin(time*7)):1));yoke.setMatrixAt(c.i,c.up>0?c.p.matrix:M2.multiplyMatrices(c.p.matrix,flip))}
   for(const q of[...parts,yoke])q.instanceMatrix.needsUpdate=true;parts[2].instanceColor.needsUpdate=true;
   for(let i=0;i<NS;i++){snow[i]=Math.max(0,snow[i]-dt*4);kept[i]=Math.max(0,kept[i]-dt);if(i===PIN&&live(TOP)?show[i]!==TOP:!live(show[i]))next(i,1);else if(!kept[i]&&(auto[i]-=dt)<0){auto[i]=rnd(11,19);if(i!==sel)next(i,1)}mat.uniforms.cam.value[i]=show[i]}mat.uniforms.t.value=time%600;mat.uniforms.hot.value=C.me.sit?sel:-1},
  /** take one picture. k: how many frames to leave out in between */
  feed(near,k=2){const U=mat.uniforms;U.on.value+=((near?1:0)-U.on.value)*.2;if(!near)return false;if(++wait<k/near)return false;wait=0;n++;const i=sel>=0&&n%2?sel:turn=(turn+1)%NS;o.take(i);return true},
  take(i){const top=show[i]===TOP;if(!top){pose(L[show[i]],eye);eye.updateMatrixWorld()}rt.viewport.set(i%NC*CW,(i/NC|0)*CH,CW,CH);rt.scissor.copy(rt.viewport);
   const was=ren.getRenderTarget(),sh=ren.shadowMap.autoUpdate,hid=[glass,...C.hide()].filter(q=>q&&q.visible);for(const q of hid)q.visible=false;if(top){C.plan.small(rt,one,CW,CH);for(const q of hid)q.visible=true;return}ren.shadowMap.autoUpdate=false;ren.setRenderTarget(one);ren.render(scene,eye);ren.setRenderTarget(rt);ren.render(qs,qc);ren.setRenderTarget(was);ren.shadowMap.autoUpdate=sh;for(const q of hid)q.visible=true}};
 return o}
