/* The automatic supervisor: a second-hand robot arm with somebody's old hand on it that presses the red button for them, and an old
   monitor on which it says what it thinks. The host decides when it presses; everywhere else it only looks as if. */
import {THREE,HP,clamp,plain,pick} from './core.js';
import {M,BTN,btnPos,btnTilt,cbox,cylG,lathe,muv,cv,tex,text} from './world.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {man,Arms} from './men.js';
/** shoulder, the two bones, from the wrist joint to the fingertip; how far the button goes down, and how high the finger waits above it */
const BX=BTN[0]+.86,BZ=BTN[1],SY=1.02,A=.68,B=.72,CUFF=.125,SLEEVE=.06,DOWN=.034,OVER=.17,TOP=.0925,v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const TALK=['I DO NOT SLEEP.|I TRIED IT ONCE.','ONE FINGER.|ONE JOB.|NO COMPLAINTS.','I HAVE COUNTED|YOUR BREAKS.','THE BUTTON IS RED.|I WAS TOLD THAT.|I SEE IN GREEN.','PLEASE KEEP YOUR|HANDS TO YOURSELF.|I ONLY HAVE THE ONE.','MY LAST JOB WAS|WAVING IN A SHOP.','YOU MISSED A SPOT.|I WILL NOT SAY WHERE.','I WAS PROMISED|A SECOND ARM.','DO NOT WORRY.|I AM NOT LEARNING.'];
/** a worker's right hand with one finger stretched out, frozen: the fingertip at 0, the finger straight down, the palm towards the arm */
const hand0=async()=>{const m=await man(0),a=new Arms(m),q=new THREE.Quaternion(),eye=v3();for(let i=0;i<50;i++)a.pose(.1,eye,q,{L:null,R:{key:'arm',at:v3(-.2,-.32,.42),pn:v3(0,-1,0),fd:v3(0,0,1),point:1,grip:.92,along:1,el:v3(-.6,-.7,-.2)}},.7,1);
 const e=a.mesh,g=e.geometry,S=e.skeleton,P=g.attributes.position,N=g.attributes.normal,J=g.attributes.skinIndex,W=g.attributes.skinWeight,n=P.count,p=[],o=[],mx=new THREE.Matrix4(),t=new THREE.Matrix4(),V=v3(),wr=a.pos('haR');S.bones.forEach(b=>b.updateWorldMatrix(true,false));const B=S.bones.map((b,i)=>new THREE.Matrix4().multiplyMatrices(b.matrixWorld,S.boneInverses[i]).multiply(e.bindMatrix));
 for(let i=0;i<n;i++){mx.elements.fill(0);for(let c=0;c<4;c++){const w=W.getComponent(i,c);if(w)for(let k=0,E=B[J.getComponent(i,c)].elements;k<16;k++)mx.elements[k]+=E[k]*w}p.push(v3().fromBufferAttribute(P,i).applyMatrix4(mx));o.push(v3().fromBufferAttribute(N,i).transformDirection(mx))}
 const I=g.index.array,ok=i=>p[i].x<0&&p[i].z>wr.z-SLEEVE,T=[];for(let i=0;i<I.length;i+=3)if(ok(I[i])&&ok(I[i+1])&&ok(I[i+2]))T.push(I[i],I[i+1],I[i+2]);let tip=p[T[0]];for(const i of T)if(p[i].z>tip.z)tip=p[i];
 // ahead becomes down, his down becomes the way back to the arm
 const turn=(a,q)=>q.set(-a.y,-a.z,a.x),pp=[],nn=[],G=new THREE.BufferGeometry();for(let i=0;i<n;i++){turn(V.subVectors(p[i],tip).clone(),V);pp.push(V.x,V.y,V.z);turn(o[i],V);nn.push(V.x,V.y,V.z)}
 G.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));G.setAttribute('uv',g.attributes.uv.clone());G.setIndex(T);const M=e.material.clone();a.gone?.();return{G,M,L:tip.z-wr.z,x:tip.y-wr.y,z:wr.x-tip.x}};
export function makeArm(scene){
 const g=new THREE.Group(),up=new THREE.Group(),fore=new THREE.Group(),hand=new THREE.Group(),flesh=new THREE.Group();g.visible=false;scene.add(g);let built=false,screen,map,shownText='',said='HELLO.|I AM THE SUPERVISOR.',sayT=5,p=0,idle=0,wait=0,down=false,held=0,LEN=.40,beat=0;
 /** what the finger does at p: rest, above the button (.45), on it and all the way down (1) */
 const stroke=()=>{const q=Math.max(0,(p-.45)/.55);return OVER-(OVER+DOWN)*q*q};
 const o={lv:0,g,get p(){return p},get text(){return said},hand,get len(){return LEN},
  /** how far the finger holds the button down */
  get push(){return o.lv?clamp(-stroke(),0,DOWN):0},
  set(lv){if(lv&&!built){built=true;make()}if(lv&&!o.lv){said='HELLO.|I AM THE SUPERVISOR.';sayT=6}o.lv=lv;g.visible=lv>0},
  /** full: the sluice should be opened; s: how long it waits before it presses; stuck: for how long the sluice has been clogged. Then it presses again, and again */
  step(dt,full,stuck,s,press,again){if(!o.lv)return;wait=full?wait+dt:0;if(held>0)held-=dt;
   if(stuck>0){wait=0;held=0;beat+=dt*1.9;const on=beat%1<.42,was=p;p+=clamp((on?1:.62)-p,-dt*4,dt*8);if(p>.97&&was<=.97)again()}
   else{beat=0;down=full&&wait>=s||held>0;p+=clamp((down?1:full?.45:0)-p,-dt*1.7,dt*(down?5:1.2));if(full&&down&&p>.97&&held<=0){held=.45;press()}}},
  draw(dt,t,eye,talk){if(!o.lv)return;idle+=dt;
   // where the finger is: folded away behind the button, waiting over it, pressing it
   const n=[-Math.sin(btnTilt),Math.cos(btnTilt)],k=Math.min(1,p/.45),e=k*k*(3-2*k),h=Math.max(stroke(),-DOWN)+TOP+(p>.4&&p<.5?Math.sin(idle*9)*.006:0),rest=[BX-.47+Math.sin(idle*.7)*.02,1.36+Math.sin(idle*1.1)*.02],on=[btnPos.x+n[0]*h,btnPos.y+n[1]*h];
   const fx=rest[0]+(on[0]-rest[0])*e,fy=rest[1]+(on[1]-rest[1])*e+Math.sin(e*Math.PI)*.10,tilt=btnTilt*e,wx=fx-Math.sin(tilt)*LEN,wy=fy+Math.cos(tilt)*LEN;
   // two bones from the shoulder to the wrist, elbow up and back
   const dx=wx-BX,dy=wy-SY,d=Math.min(A+B-.002,Math.hypot(dx,dy)),a=Math.atan2(dy,dx),c=Math.acos(clamp((A*A+d*d-B*B)/(2*A*d),-1,1)),a1=a-c,ex=BX+Math.cos(a1)*A,ey=SY+Math.sin(a1)*A,a2=Math.atan2(wy-ey,wx-ex);o.gap=Math.hypot(ex+Math.cos(a2)*B-wx,ey+Math.sin(a2)*B-wy);o.tip=h-TOP;
   up.position.set(BX,SY,BZ);up.rotation.z=a1-HP;fore.position.set(ex,ey,BZ);fore.rotation.z=a2-HP;hand.position.set(wx,wy,BZ);hand.rotation.set(0,0,tilt);flesh.rotation.y=Math.sin(idle*.45)*.6*(1-e);
   if((sayT-=dt)<0){sayT=7;const L=talk();said=Math.random()<.35?pick(TALK):pick(L)}
   const far=(eye.x-screen.position.x)**2+(eye.z-screen.position.z)**2;if(far>200)return;const l=clamp(Math.round((eye.z-screen.position.z)/Math.max(.6,screen.position.x-eye.x)*3),-3,3),blink=t%4.3<.13?1:0,s=said+l+blink;if(s!==shownText){shownText=s;paint(l,blink)}}};
 const paint=(l,blink)=>{const c=map.image,q=c.getContext('2d'),w=c.width,h=c.height;q.fillStyle='#03130a';q.fillRect(0,0,w,h);q.strokeStyle='#5dff9a';q.fillStyle='#5dff9a';q.lineWidth=5;const x=w/2,y=58;q.beginPath();if(blink){q.moveTo(x-52,y);q.lineTo(x+52,y)}else{q.moveTo(x-54,y);q.quadraticCurveTo(x,y-54,x+54,y);q.quadraticCurveTo(x,y+54,x-54,y)}q.stroke();if(!blink){q.beginPath();q.arc(x+l*8,y,15,0,7);q.fill();q.fillStyle='#03130a';q.beginPath();q.arc(x+l*8,y,6,0,7);q.fill();q.fillStyle='#5dff9a'}
  const L=said.split('|');L.forEach((s,i)=>text(q,s,x,138+i*50,46,'#5dff9a',{wt:600,mw:w-34}));q.fillStyle='rgba(0,0,0,.30)';for(let i=0;i<h;i+=4)q.fillRect(0,i,w,1.6);map.needsUpdate=true};
 function make(){const orange=M.orange,dark=plain(0x1c1e20,.5),beige=plain(0xb9ad8e,.6);
  const set=(p,L)=>{const by=new Map();for(const[q0,m]of L){const q=muv(q0.index?q0.toNonIndexed():q0);for(const k in q.attributes)if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);if(!by.has(m))by.set(m,[]);by.get(m).push(q)}for(const[m,q]of by){const e=new THREE.Mesh(mergeGeometries(q),m);e.castShadow=e.receiveShadow=true;p.add(e)}g.add(p)};
  const bx=(x,y,z,a,b,c,r=.012)=>muv(cbox(a,b,c,r)).translate(x,y,z),/* across the arm */drum=(r,l,y=0,z=0)=>cylG(r,r,l,32).rotateX(HP).translate(0,y,z),bolts=(r,z,y=0,n=6)=>Array.from({length:n},(_,i)=>cylG(.006,.006,.008,6).rotateX(HP).translate(Math.cos((i+.5)/n*Math.PI*2)*r,y+Math.sin((i+.5)/n*Math.PI*2)*r,z)),
   /** a cast arm: round at both ends and thinner towards the far one */
   cast=(r0,r1,L,t,z=0,b=.008)=>{const a=Math.asin((r0-r1)/L),s=new THREE.Shape();r0-=b;r1-=b;s.absarc(0,0,r0,Math.PI-a,Math.PI*2+a,false);s.absarc(0,L,r1,a,Math.PI-a,false);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:t-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:20}).translate(0,0,z-t/2+b)},
   joint=(r,l,y=0)=>[[drum(r,l,y),M.gun],[drum(r*.72,l+.014,y),dark],[drum(r*.34,l+.024,y),M.chrome],...[-1,1].flatMap(q=>bolts(r*.55,q*(l/2+.008),y).map(e=>[e,M.bolt]))],
   hose=(L,r,m)=>[new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(a=>v3(...a))),40,r,10),m];
  const foot=new THREE.Group(),F=[];foot.position.set(BX,0,BZ);F.push([bx(0,.0125,0,.46,.025,.46),M.gun],[lathe([[0,.025],[.185,.025],[.185,.055],[.150,.075],[.128,.14],[.112,.30],[.106,.62],[.112,.70],[.135,.735],[.135,.765],[0,.765]],40),orange],[cylG(.142,.142,.034,40).translate(0,.784,0),M.gun],[cylG(.118,.126,.05,40).translate(0,.825,0),dark]);
  for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;F.push([cylG(.011,.011,.014,6).translate(Math.cos(a)*.166,.066,Math.sin(a)*.166),M.bolt])}for(const x of[-.19,.19])for(const z of[-.19,.19])F.push([cylG(.016,.016,.02,6).translate(x,.034,z),M.bolt]);
  // the fork that carries the shoulder, the box with its brain, and the lead to it
  for(const z of[-.105,.105])F.push([cast(.105,.084,.17,.030,z).translate(0,SY-.17,0),orange]);F.push([bx(0,.862,0,.18,.05,.20),orange],[bx(.165,.42,0,.10,.30,.20),M.grey],[bx(.218,.47,0,.006,.12,.14,.002),dark],hose([[.165,.57,.03],[.17,.70,.05],[.19,.86,.03],[.16,.98,.0],[.10,1.0,.0]],.014,M.rubber));
  // the monitor stands on a bracket next to it and looks at whoever is at the button
  F.push([bx(-.02,.98,.28,.06,.05,.40),M.gun],[bx(-.02,1.03,.50,.30,.03,.40),M.gun],[bx(-.02,1.26,.50,.34,.43,.52,.035),beige],[bx(.19,1.25,.50,.12,.32,.38,.03),beige],[bx(-.192,1.28,.50,.012,.345,.455,.01),dark]);for(let i=0;i<3;i++)F.push([cylG(.011,.011,.012,12).rotateZ(HP).translate(-.196,1.075,.42+i*.042),dark]);set(foot,F);
  // the upper arm: two cheeks with the works between them. The forearm: one casting that turns between the cheeks
  set(up,[[cast(.080,.066,A,.026,-.066),orange],[cast(.080,.066,A,.026,.066),orange],[bx(0,A*.46,0,.075,A*.62,.108),dark],[bx(.030,A*.46,0,.03,A*.50,.09),M.gun],...joint(.062,.262),...joint(.052,.176,A),hose([[.075,.03,-.02],[.105,.16,-.02],[.082,A*.55,-.02],[.10,A*.85,-.02],[.055,A+.06,-.02]],.013,M.rubber),hose([[.07,.03,.02],[.092,.17,.02],[.074,A*.55,.02],[.09,A*.85,.02],[.05,A+.05,.02]],.009,M.red),...[.30,.62].map(q=>[bx(.075,A*q,0,.03,.022,.075,.006),M.gun])]);
  set(fore,[[cast(.060,.040,B,.084),orange],...[-1,1].map(q=>[cast(.030,.018,B*.60,.008,q*.044,.003).translate(0,B*.17,0),M.gun]),...joint(.036,.118,B),hose([[.03,.02,-.052],[.072,.14,-.03],[.060,B*.5,-.02],[.058,B*.82,-.02],[.02,B+.03,-.03]],.010,M.rubber),[bx(.052,B*.5,-.02,.026,.02,.05,.005),M.gun]]);
  // the wrist: a yoke round the joint, a steel cuff, and what came with it
  set(hand,[...[-1,1].map(q=>[cast(.030,.026,.055,.014,q*.068,.004).rotateZ(Math.PI),M.gun]),[bx(0,-.062,0,.060,.022,.150,.006),M.gun],[cylG(.030,.034,.03,28).translate(0,-.083,0),M.chrome],[lathe([[0,-.095],[.046,-.095],[.072,-.104],[.075,-CUFF-.012],[.069,-CUFF-.016],[.066,-.112],[0,-.106]].reverse(),36),M.gun],[drum(.007,.170).translate(.0,-.117,0),M.bolt]]);hand.add(flesh);
  hand0().then(({G,M:m,L,x,z})=>{const K=1.4,e=new THREE.Mesh(G,m);e.scale.setScalar(K);LEN=.104+(L+SLEEVE)*K;e.position.set(0,-LEN,0);e.castShadow=e.receiveShadow=true;flesh.add(e);o.flesh=e}).catch(e=>console.warn('The arm has no hand:',e));
  map=tex(cv(384,288,()=>{}));screen=new THREE.Mesh(new THREE.PlaneGeometry(.415,.311),new THREE.MeshStandardMaterial({color:0x050805,roughness:.25,emissive:0xffffff,emissiveMap:map,emissiveIntensity:1.5}));screen.rotation.y=-HP;screen.position.set(BX-.1995,1.28,BZ+.50);g.add(screen);paint(0,0)}
 return o}
