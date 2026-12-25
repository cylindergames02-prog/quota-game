/* The hook pole: pulls a crate down from the top of a pile (F, when it is too far or too heavy to be lifted). */
import {THREE,clamp,ss} from './core.js';
import {cylG,M} from './world.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const UP=new THREE.Vector3(0,1,0),A=new THREE.Vector3(),B=new THREE.Vector3(),D=new THREE.Vector3(),TIP=new THREE.Vector3();
export function makePole(scene){
 const g=new THREE.Group(),shaft=new THREE.Mesh(cylG(.013,.016,1,12).translate(0,.5,0),M.wood),sleeve=new THREE.Mesh(cylG(.019,.019,.30,12),M.rubber),head=new THREE.Group();
 const c=new THREE.CatmullRomCurve3([[0,0,0],[0,.10,0],[.02,.155,0],[.062,.165,0],[.088,.13,0],[.080,.085,0]].map(v=>new THREE.Vector3(...v))),h=new THREE.Mesh(mergeGeometries([new THREE.TubeGeometry(c,24,.0085,8),cylG(.019,.021,.09,12).translate(0,0,0)].map(q=>{q.deleteAttribute('uv');return q.toNonIndexed()})),M.dirtySteel);
 head.add(h);for(const m of[shaft,sleeve,h]){m.castShadow=m.receiveShadow=true}g.add(shaft,sleeve,head);g.visible=false;scene.add(g);let t=9,go=null,at=null,did=false;
 return{g,get busy(){return t<1},
  /** p: where it bites; f: called when it has a hold; where(v): the crate it hangs on */
  pull(p,f,where){t=0;TIP.copy(p);go=f;at=where;did=false},
  draw(dt,cam){t+=dt;g.visible=t<.85;if(!g.visible)return;const out=t<.55?ss(0,.2,t):1-ss(.55,.85,t);if(!did&&t>=.22){did=true;go?.()}if(did&&t<.5&&at)at(TIP);
   A.set(.26,-.46,-.10).applyQuaternion(cam.quaternion).add(cam.position);B.copy(TIP).sub(A);const L=Math.max(.7,B.length()*clamp(out,.12,1));D.copy(B).normalize();g.position.copy(A);g.quaternion.setFromUnitVectors(UP,D);shaft.scale.y=L;sleeve.position.y=.22;head.position.y=L}}}
