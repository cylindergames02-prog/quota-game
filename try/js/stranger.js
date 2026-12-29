/* Somebody stands in the picture of a camera, and nowhere else. Only whoever sits at the monitoring desk can have him on a screen; a colleague who
   stands there and walks over to look finds an empty floor. He wears no hard hat. He is on camera nine first, then on one that hangs closer, and in the end
   on the one that shows the desk, right behind the chair. Nothing about him is sent to anybody. */
import {THREE,clamp,scene,rnd} from './core.js';
import {man,Figure} from './men.js';
import {SEAT,FACE} from './office.js';
/** the layer only the cameras in the hall draw */
export const GHOST=2;
const FIRST=600,PAUSE=[110,220],STAYS=42,SEEN=5.5;
/** camera (as counted in js/cctv.js, from 0; `node tests/extras.mjs nobody` checks the names) and where he stands in front of it; back: he looks away from it at first */
export const PLACES=[[8,-32.4,.35],[7,-15.2,-.4],[0,-2.4,.6],[6,8.6,-3.4],[17,SEAT[0]+Math.sin(FACE)*1.12,SEAT[1]+Math.cos(FACE)*1.12]];
export function makeStranger(C){
 let fig=null,asked=false,stage=0,wait=6,here=null,t=0,seen=0,told=false,yaw=0;
 const fetchHim=()=>{if(asked)return;asked=true;man(C.body()).then(m=>{fig=new Figure(m,0x4a4a46);fig.obj.visible=false;fig.obj.traverse(o=>{o.layers.set(GHOST);if(o.isMesh)o.castShadow=false});for(const o of fig.obj.children)if(o.isMesh&&o.material===fig.hat)o.visible=false}).catch(()=>{asked=false})},
  gone=()=>{const i=here;here=null;fig.obj.visible=false;C.cctv.flicker(PLACES[i][0]);wait=rnd(...PAUSE);if(i<4&&seen>1.2)C.said(i);if(seen>1.2||i===4)stage=i<4?i+1:Math.random()*4|0};
 const o={get at(){return here==null?null:PLACES[here]},get stage(){return stage},set stage(i){stage=i},get fig(){return fig},hurry(){if(here!=null){here=null;fig.obj.visible=false}wait=0},reset(){if(here!=null)gone();stage=0;wait=6},
  /** seat: am I sitting at the desk; people: everybody who is here */
  draw(dt,seat,people){
   if(!seat){if(here!=null){here=null;fig.obj.visible=false;wait=rnd(20,40)}return}
   if(C.time()<FIRST)return;fetchHim();if(!fig)return;
   if(here==null){if((wait-=dt)>0)return;const[cam,x,z]=PLACES[stage];if(!C.cctv.list[cam].live||!C.free(x,z)||stage<4&&people.some(p=>Math.hypot(p.x-x,p.z-z)<9)){wait=4;return}
    here=stage;t=0;seen=0;told=false;const p=C.cctv.list[cam].p.position;yaw=stage===4?FACE+Math.PI:Math.atan2(x-p.x,z-p.z)+.35;C.cctv.put(cam,STAYS);fig.obj.visible=true}
   const[cam,x,z]=PLACES[here];t+=dt;const p=C.cctv.list[cam].p.position,on=C.cctv.view===cam||C.cctv.sel>=0&&C.cctv.show[C.cctv.sel]===cam;if(on)seen+=dt;else if(here===4&&t>3)seen+=dt*.4;
   if(here<4)C.cctv.aim(cam,x,1.1,z);if(here===0&&t>2.5&&!told||here===4&&seen>1.5&&!told){told=true;C.said(here)}
   // somebody comes near, or he has been looked at long enough: first he looks into the lens
   if(here<4&&people.some(p=>Math.hypot(p.x-x,p.z-z)<7)||seen>SEEN||t>STAYS){gone();return}
   const to=Math.atan2(p.x-x,p.z-z);if(here<4&&seen>SEEN-3.2){const d=((to-yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;yaw+=clamp(d*2,-1.1,1.1)*Math.min(dt,.05)}
   const look=here<4&&seen>SEEN-3.2?Math.atan2(p.y-1.6,Math.hypot(p.x-x,p.z-z)):here===4?-.3:-.12;fig.step(Math.min(dt,.1),{x,y:0,z,yaw,vx:0,vz:0,pitch:look,air:0,sit:0,hit:0,hands:{L:null,R:null},lean:0,twist:0,look:0})}};
 return o}
