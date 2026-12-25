/* The automatic supervisor: a second-hand robot arm with a rubber glove that presses the red button when the sluice is full, and an old
   monitor on which it says what it thinks. The host decides when it presses; everywhere else it only looks as if. */
import {THREE,HP,clamp,plain,pick} from './core.js';
import {M,BTN,btnPos,btnTilt,cbox,cylG,muv,cv,tex,text} from './world.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const BX=BTN[0]+.80,BZ=BTN[1],SY=1.02,A=.56,B=.60,HAND=.30,UP=new THREE.Vector3(0,1,0);
const TALK=['I DO NOT SLEEP.|I TRIED IT ONCE.','ONE FINGER.|ONE JOB.|NO COMPLAINTS.','I HAVE COUNTED|YOUR BREAKS.','THE BUTTON IS RED.|I WAS TOLD THAT.|I SEE IN GREEN.','PLEASE KEEP YOUR|HANDS TO YOURSELF.|I ONLY HAVE THE ONE.','MY LAST JOB WAS|WAVING IN A SHOP.','YOU MISSED A SPOT.|I WILL NOT SAY WHERE.','I WAS PROMISED|A SECOND ARM.','DO NOT WORRY.|I AM NOT LEARNING.'];
export function makeArm(scene){
 const g=new THREE.Group(),up=new THREE.Group(),fore=new THREE.Group(),hand=new THREE.Group();g.visible=false;scene.add(g);let built=false,screen,map,shownText='',said='HELLO.|I AM THE SUPERVISOR.',sayT=5,p=0,idle=0,wait=0,down=false,look=0,held=0;
 const o={lv:0,g,get p(){return p},get text(){return said},
  set(lv){if(lv&&!built){built=true;make()}if(lv&&!o.lv){said='HELLO.|I AM THE SUPERVISOR.';sayT=6}o.lv=lv;g.visible=lv>0},
  /** full: the sluice could be opened; busy: it is open; wait s before pressing */
  step(dt,full,busy,s,press){if(!o.lv)return;wait=full?wait+dt:0;if(held>0)held-=dt;down=full&&wait>=s||held>0;p+=clamp((down?1:full?.45:0)-p,-dt*2.4,dt*(down?5:1.2));if(full&&down&&p>.97&&held<=0){held=.35;press()}},
  draw(dt,t,eye,talk){if(!o.lv)return;idle+=dt;
   // where the finger is: resting high behind the button, hovering over it, on it
   const n=[-Math.sin(btnTilt),Math.cos(btnTilt)],over=[btnPos.x+n[0]*.20,btnPos.y+n[1]*.20],on=[btnPos.x+n[0]*.085,btnPos.y+n[1]*.085],rest=[BX-.40+Math.sin(idle*.7)*.02,1.98+Math.sin(idle*1.1)*.025],k=Math.min(1,p/.45),q=Math.max(0,(p-.45)/.55),e=k*k*(3-2*k);
   const fx=rest[0]+(over[0]-rest[0])*e+(on[0]-over[0])*q,fy=rest[1]+(over[1]-rest[1])*e+(on[1]-over[1])*q,tilt=btnTilt*e,wx=fx-Math.sin(tilt)*HAND,wy=fy+Math.cos(tilt)*HAND;
   // two bones from the shoulder to the wrist, elbow up and back
   const dx=wx-BX,dy=wy-SY,d=Math.min(A+B-.01,Math.hypot(dx,dy)),a=Math.atan2(dy,dx),c=Math.acos(clamp((A*A+d*d-B*B)/(2*A*d),-1,1)),a1=a-c,ex=BX+Math.cos(a1)*A,ey=SY+Math.sin(a1)*A,a2=Math.atan2(wy-ey,wx-ex);
   up.position.set(BX,SY,BZ);up.rotation.z=a1-HP;fore.position.set(ex,ey,BZ);fore.rotation.z=a2-HP;hand.position.set(wx,wy,BZ);hand.rotation.set(0,Math.sin(idle*.45)*.5*(1-e),tilt);
   if((sayT-=dt)<0){sayT=7;const L=talk();said=Math.random()<.35?pick(TALK):pick(L)}
   const far=(eye.x-screen.position.x)**2+(eye.z-screen.position.z)**2;if(far>200)return;const l=clamp(Math.round((eye.z-screen.position.z)/Math.max(.6,screen.position.x-eye.x)*3),-3,3),blink=t%4.3<.13?1:0,s=said+l+blink;if(s!==shownText){shownText=s;paint(l,blink)}}};
 const paint=(l,blink)=>{const c=map.image,q=c.getContext('2d'),w=c.width,h=c.height;q.fillStyle='#03130a';q.fillRect(0,0,w,h);q.strokeStyle='#5dff9a';q.fillStyle='#5dff9a';q.lineWidth=5;const x=w/2,y=58;q.beginPath();if(blink){q.moveTo(x-52,y);q.lineTo(x+52,y)}else{q.moveTo(x-54,y);q.quadraticCurveTo(x,y-54,x+54,y);q.quadraticCurveTo(x,y+54,x-54,y)}q.stroke();if(!blink){q.beginPath();q.arc(x+l*8,y,15,0,7);q.fill();q.fillStyle='#03130a';q.beginPath();q.arc(x+l*8,y,6,0,7);q.fill();q.fillStyle='#5dff9a'}
  const L=said.split('|');L.forEach((s,i)=>text(q,s,x,138+i*50,46,'#5dff9a',{wt:600,mw:w-34}));q.fillStyle='rgba(0,0,0,.30)';for(let i=0;i<h;i+=4)q.fillRect(0,i,w,1.6);map.needsUpdate=true};
 function make(){const orange=M.orange,dark=plain(0x1c1e20,.5),glove=plain(0xd8b414,.55),beige=plain(0xb9ad8e,.6);
  const set=(p,L)=>{const by=new Map();for(const[q0,m]of L){const q=muv(q0.index?q0.toNonIndexed():q0);for(const k in q.attributes)if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);if(!by.has(m))by.set(m,[]);by.get(m).push(q)}for(const[m,q]of by){const e=new THREE.Mesh(mergeGeometries(q),m);e.castShadow=e.receiveShadow=true;p.add(e)}g.add(p)};
  const bx=(x,y,z,a,b,c,r=.012)=>muv(cbox(a,b,c,r)).translate(x,y,z),joint=(r,l,y=0)=>cylG(r,r,l,26).rotateX(HP).translate(0,y,0),bolts=(r,z,y=0)=>Array.from({length:6},(_,i)=>cylG(.007,.007,.008,6).rotateX(HP).translate(Math.cos(i/3*Math.PI)*r,y+Math.sin(i/3*Math.PI)*r,z));
  const foot=new THREE.Group(),F=[];foot.position.set(BX,0,BZ);F.push([bx(0,.02,0,.38,.04,.38),M.gun],[cylG(.125,.15,.80,28).translate(0,.44,0),orange],[cylG(.15,.15,.05,28).translate(0,.86,0),M.gun],[bx(0,.96,.095,.17,.24,.035),orange],[bx(0,.96,-.095,.17,.24,.035),orange],[bx(.17,.42,0,.10,.34,.20),M.grey]);for(const x of[-.15,.15])for(const z of[-.15,.15])F.push([cylG(.016,.016,.02,6).translate(x,.05,z),M.bolt]);
  // the monitor stands on a bracket next to it and looks at whoever is at the button
  F.push([bx(-.02,.98,.28,.06,.05,.40),M.gun],[bx(-.02,1.03,.50,.30,.03,.40),M.gun],[bx(-.02,1.26,.50,.34,.43,.52,.035),beige],[bx(.19,1.25,.50,.12,.32,.38,.03),beige],[bx(-.192,1.28,.50,.012,.345,.455,.01),dark]);for(let i=0;i<3;i++)F.push([cylG(.011,.011,.012,12).rotateZ(HP).translate(-.196,1.075,.42+i*.042),dark]);set(foot,F);
  const bone=(L,w,t)=>[[bx(0,L/2,0,w,L-.10,t),orange],[bx(0,L/2,t/2+.004,w*.42,L*.55,.012),M.gun],[bx(0,L/2,-t/2-.004,w*.42,L*.55,.012),M.gun],[joint(w*.68,t+.05),M.gun],[joint(w*.40,t+.075),M.chrome],...bolts(w*.54,t/2+.027).map(q=>[q,M.bolt])];
  set(up,bone(A,.115,.13));
  // cables along the forearm, tied on
  const cable=[new THREE.Vector3(.02,-.05,.07),new THREE.Vector3(.10,.10,.08),new THREE.Vector3(.085,B*.55,.07),new THREE.Vector3(.09,B*.85,.05),new THREE.Vector3(.02,B,.04)];set(fore,[...bone(B,.085,.10),[joint(.055,.13,B),M.gun],[new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cable),24,.011,8),M.rubber],[new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cable.map(v=>v.clone().add(new THREE.Vector3(-.005,0,-.03)))),24,.008,8),M.red]]);
  // a rubber glove, stuffed, one finger stretched out
  const cap=(x0,y0,z0,x1,y1,z1,r)=>{const a=new THREE.Vector3(x0,y0,z0),d=new THREE.Vector3(x1,y1,z1).sub(a),l=d.length();return new THREE.CapsuleGeometry(r,l,6,14).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.clone().normalize())).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)};
  set(hand,[[cylG(.030,.030,.09,18).translate(0,-.02,0),M.chrome],[cylG(.050,.043,.08,22).translate(0,-.085,0),glove],[new THREE.TorusGeometry(.050,.007,8,24).rotateX(HP).translate(0,-.045,0),glove],[cbox(.052,.095,.092,.022).translate(0,-.155,0),glove],[cap(0,-.19,-.030,0,-HAND+.013,-.030,.0135),glove],
   ...[-.008,.014,.035].flatMap(z=>[[cap(-.006,-.195,z,-.034,-.212,z,.0125),glove],[cap(-.034,-.212,z,-.040,-.180,z,.012),glove]]),[cap(.004,-.13,-.048,-.032,-.175,-.058,.0135),glove],[cap(-.032,-.175,-.058,-.040,-.198,-.040,.012),glove]]);
  map=tex(cv(384,288,()=>{}));screen=new THREE.Mesh(new THREE.PlaneGeometry(.415,.311),new THREE.MeshStandardMaterial({color:0x050805,roughness:.25,emissive:0xffffff,emissiveMap:map,emissiveIntensity:1.5}));screen.rotation.y=-HP;screen.position.set(BX-.1995,1.28,BZ+.50);g.add(screen);paint(0,0)}
 return o}
