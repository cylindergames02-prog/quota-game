/* Somebody else is in the hall. Now and then three red dots creep over a crate, stay for a moment and are gone.
   Only the one who sees them sees them: nothing is sent to the others, and nothing happens. */
import {THREE,rnd,clamp} from './core.js';
export function makeHunter({cam,world,R,scene,mine,open,seen}){
 const g=new THREE.CircleGeometry(.016,16),m=new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,.015,.008)}),dots=[0,1,2].map(()=>{const d=new THREE.Mesh(g,m);d.visible=false;d.frustumCulled=false;scene.add(d);return d}),
  ray=new R.Ray({x:0,y:0,z:0},{x:0,y:0,z:1}),F=new THREE.Vector3(),N=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),SIDE=new THREE.Vector3(1,0,0);
 let wait=rnd(700,1200),t=0,yaw=0,pitch=0,way=1,shown=0;
 const off=()=>{t=0;for(const d of dots)d.visible=false};
 /** how they move: in from the side, a few careful steps, then they have found something */
 const path=k=>[way*(.42*Math.pow(1-k,1.6)+.035*Math.sin(k*17)),-.10+.12*k+.02*Math.sin(k*23+1)];
 return{get on(){return t>0},now(){wait=0},
  draw(dt){
   if(t<=0){wait-=dt;if(wait>0)return;if(!open()){wait=20;return}
    cam.getWorldDirection(F);yaw=Math.atan2(F.x,F.z);pitch=clamp(Math.asin(F.y),-.35,.30);way=Math.random()<.5?1:-1;t=7;shown=0}
   t-=dt;if(t<=0||!open()){off();wait=shown>2.5?rnd(900,1700):40;if(shown>2.5)seen();return}
   const[a,b]=path(1-t/7),y=yaw+a,p=pitch+b;F.set(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p));Object.assign(ray.origin,cam.position);Object.assign(ray.dir,F);
   const h=world.castRayAndGetNormal(ray,16,true,undefined,0x00010001,mine());if(!h){for(const d of dots)d.visible=false;return}
   shown+=dt;const D=h.timeOfImpact,s=.052*Math.max(1,D/3.5);N.set(h.normal.x,h.normal.y,h.normal.z);A.crossVectors(Math.abs(N.y)>.9?SIDE:UP,N).normalize();B.crossVectors(N,A);
   // three corners of a small triangle, lying on whatever they fall on; they tremble a little and go out one by one
   dots.forEach((d,i)=>{const q=Math.PI/2+i*Math.PI*2/3+.15*Math.sin(t*2.1);d.position.copy(cam.position).addScaledVector(F,D).addScaledVector(A,Math.cos(q)*s).addScaledVector(B,Math.sin(q)*s).addScaledVector(N,.012);d.quaternion.setFromUnitVectors(Z,N);d.scale.setScalar(Math.max(1,D/3.5));d.visible=t>.18*(i+1)&&t<7-.12*i})}}}
const Z=new THREE.Vector3(0,0,1);
