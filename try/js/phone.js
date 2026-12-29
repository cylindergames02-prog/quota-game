/* The office telephone. It rings only when the office has some advice (js/tips.js); whoever answers hears it and has to pass it on.
   Not answered: nothing happens, except that it was good advice. */
import {line} from './lines.js';
import {THREE,HP,TAU,rnd,clamp,plain} from './core.js';
import {solid,cbox,muv,PHONE} from './world.js';
const AT=PHONE;
export function makePhone(scene,{ring,say,due,over}){
 const g=new THREE.Group(),red=plain(0xa31812,.34),dark=plain(0x15140f,.5),cream=plain(0xd9cfb4,.5),brass=plain(0xb08a3a,.3,{metalness:.8});
 const add=(geo,m,p=g)=>{const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;p.add(o);return o},bx=(x,y,z,a,b,c,m,r=.012,p)=>add(muv(cbox(a,b,c,r)).translate(x,y,z),m,p),cy=(x,y,z,r0,r1,l,m,p,rx=HP)=>add(new THREE.CylinderGeometry(r0,r1,l,28).rotateX(rx).translate(x,y,z),m,p);
 // built facing +z, then turned to the hall
 bx(0,0,.018,.30,.44,.036,dark);bx(0,-.015,.075,.25,.36,.09,red,.03);bx(0,.045,.125,.17,.16,.014,cream,.006);
 for(let i=0;i<12;i++)bx(-.05+i%3*.05,.10-(i/3|0)*.037,.137,.034,.026,.012,dark,.005);
 bx(0,-.115,.123,.16,.05,.006,cream,.002);for(let i=0;i<5;i++)bx(-.05+i*.025,-.115,.127,.006,.034,.004,dark,.001);
 const bells=[-1,1].map(s=>add(new THREE.SphereGeometry(.052,28,14,0,TAU,0,HP).rotateX(HP).translate(s*.062,.205,.055),brass));cy(0,.205,.085,.009,.009,.02,dark);
 const lamp=new THREE.Mesh(new THREE.SphereGeometry(.026,20,12).translate(0,.292,.05),new THREE.MeshStandardMaterial({color:0x40120c,emissive:0xff3a18,emissiveIntensity:.1,roughness:.3}));g.add(lamp);cy(0,.292,.03,.034,.034,.03,dark);
 // the receiver lies in two forks at the left
 for(const y of[.095,-.115])bx(-.150,y,.075,.045,.025,.06,dark,.006);
 const h=new THREE.Group();h.position.set(-.165,-.01,.125);bx(0,0,.012,.040,.24,.030,red,.012,h);for(const y of[.115,-.115])cy(0,y,-.004,.036,.030,.042,red,h);g.add(h);
 const pts=[];for(let i=0;i<=150;i++){const t=i/150,a=t*TAU*17;pts.push(new THREE.Vector3(-.165+t*.10+Math.cos(a)*.010,-.145-Math.sin(t*Math.PI)*.15-t*.045,.10-t*.035+Math.sin(a)*.010))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),420,.0032,6),dark);
 g.position.set(...AT);g.rotation.y=-HP;scene.add(g);
 solid(AT[0]-.08,AT[1],AT[2],.18,.60,.44,{walk:false,ent:{kind:'phone'}});
 const o={g,ringing:0,/** seconds until it may ring again */wait:100,/** what the call is about */tip:null,lift:0,
  /** only on the host's machine */
  step(dt){if(o.ringing>0){o.clock(dt);if(o.ringing<=0){const k=o.tip;o.tip=null;o.wait=rnd(100,160);over(k,false);say(line('callMissed'))}}
   else if((o.wait-=dt)<=0){o.tip=due();if(o.tip){o.ringing=31;ring()}else o.wait=2}},
  /** what the call is about, or null if nobody is on the line */
  answer(){if(o.ringing<=0||!o.tip)return null;const k=o.tip;o.tip=null;o.ringing=0;o.lift=1.6;o.wait=rnd(210,300);over(k,true);return k},
  /** there is something to say right now */
  hurry(){if(o.ringing<=0)o.wait=Math.min(o.wait,.8)},
  clock(dt){const was=o.ringing;if(was<=0)return;o.ringing=Math.max(0,was-dt);if(Math.floor(was/2.6)!==Math.floor(o.ringing/2.6))ring()},
  state:()=>o.ringing,
  put(r){if(o.ringing<=0&&r>0)ring();if(r<=0&&o.ringing>2)o.lift=1.6;o.ringing=r},
  reset(){o.ringing=0;o.wait=100;o.tip=null},
  draw(dt,time){const r=o.ringing>0&&(o.ringing%2.6)>1.0;o.lift=Math.max(0,o.lift-dt);const k=clamp(Math.min(o.lift*5,(1.6-o.lift)*5),0,1);
   h.position.set(-.165-k*.02+(r?Math.sin(time*90)*.003:0),-.01+k*.05,.125+k*.12);h.rotation.set(k*.5,0,r?Math.sin(time*83)*.035:0);for(const[i,b]of bells.entries())b.position.x=r?Math.sin(time*97+i*2)*.002:0;
   lamp.material.emissiveIntensity=o.ringing>0?(Math.sin(time*12)>0?7:.6):.1}};
 return o}
