/* The radio beside the sluice, and what becomes of it: loudspeakers on the columns of the hall, just above the heads (the owner's wish: under the girders nobody saw them). The radio is a thing like any other (js/props.js): it can be carried about,
   thrown, and lost in the sluice, and then the pipe brings it back. Which song is on is chosen on the radio itself (js/deck.js). The loudspeakers give the left side of the song
   along one row of columns and the right side along the other, and each one is heard from where it hangs. */
import {THREE,HP,TAU,clamp,plain,SET,scene} from './core.js';
import {M,muv,cbox,cylG,cv,tex,text,solid,obst,world} from './world.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {makeDeck} from './deck.js';import {heard} from './sound.js';
/** its number among the things that stand about (LOOSE in js/world.js), and the stand it comes with */
/** the big knob: 0 is silence, 10 as loud as it gets; at 7 a song is as loud as it was recorded to be */
export const LOUD=10,loudness=v=>Math.pow(clamp(v,0,LOUD)/7,1.5);
export const RADIO=49,STAND=[4.25,3.95],HIGH=.92;
/** where the loudspeakers are: x, y, z, and which way they look: along the hall, on every second column on both sides. The first two look into the middle, above the screens; the others hang over the side aisles, because crates lean against the other side of their columns, and look a little towards the gate */
const ARM=.45,UP=3.24;export const SPOTS=[-4,-20,-36,-52].flatMap(x=>[1,-1].map(q=>{const in_=x===-4,a=in_?0:.55,nx=Math.sin(a),nz=(in_?-q:q)*Math.cos(a);return[x+nx*ARM,UP,q*9.25+(in_?-q:q)*.17+nz*ARM,Math.atan2(nx,nz),x,q]}));
const W=.44,H=.27,D=.18;
const yellow=plain(0xd89a10,.5),shell=plain(0x202326,.55),rub=plain(0x121314,.85),net=plain(0x34383b,.5,{metalness:.6}),steel=plain(0x9a9c98,.32,{metalness:.85}),screenC=cv(512,192,()=>{}),screenT=tex(screenC);
const glow=new THREE.MeshBasicMaterial({map:screenT,color:new THREE.Color(1.15,1.15,1.15)});
const strip=g=>{for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g.index?g.toNonIndexed():g},merged=L=>mergeGeometries(L.map(strip));
/** a round grille: a ring, a dished net with holes, and the cone behind it */
const mesh=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#3b4044';g.fillRect(0,0,w,h);g.fillStyle='#050606';for(let j=0;j<16;j++)for(let i=0;i<16;i++){g.beginPath();g.arc((i+(j%2?.75:.25))*16,(j+.5)*16,5.6,0,TAU);g.fill()}}),1),netM=plain(0xffffff,.5,{map:mesh,metalness:.4});
export function radioParts(){
 const Y=[],S=[],R=[],G=[],C=[],bx=(L,x,y,z,a,b,c,r=.01)=>L.push(muv(cbox(a,b,c,r)).translate(x,y,z));
 bx(S,0,0,0,W-.07,H-.045,D-.03,.02);for(const q of[-1,1]){// the yellow bumpers: a thick post at every corner, joined above and below
  for(const e of[-1,1])Y.push(muv(cylG(.021,.021,H-.02,16)).translate(q*(W/2-.021),0,e*(D/2-.021)));for(const y of[-1,1]){Y.push(muv(cylG(.019,.019,D-.042,14).rotateX(HP)).translate(q*(W/2-.021),y*(H/2-.022),0))}
  bx(Y,q*(W/2-.028),0,0,.022,H-.05,D-.05,.006);
  R.push(muv(new THREE.TorusGeometry(.066,.009,12,36)).translate(q*.118,-.012,D/2-.012));const c=new THREE.CircleGeometry(.064,36),u=c.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.0,u.getY(i));c.translate(q*.118,-.012,D/2-.010);G.push(c);
  for(const e of[-1,1])R.push(muv(cylG(.017,.019,.016,14)).translate(q*(W/2-.055),-H/2+.007,e*(D/2-.045)))}
 for(const e of[-1,1])for(const y of[-1,1])Y.push(muv(cylG(.013,.013,W-.05,14).rotateZ(HP)).translate(0,y*(H/2-.016),e*(D/2-.021)));
 // the handle, the knobs, the aerial
 bx(R,0,H/2+.020,0,.17,.022,.030,.009);for(const q of[-1,1])bx(R,q*.078,H/2+.003,0,.018,.030,.024,.006);
 for(const q of[-1,1])C.push(muv(cylG(.008,.009,.012,16).rotateX(HP)).translate(q*.031,-.082,D/2-.010));bx(C,0,-.082,D/2-.012,.022,.010,.010,.003);
 bx(R,0,.040,D/2-.014,.118,.056,.008,.004);
 const a=new THREE.CylinderGeometry(.0022,.0032,.30,10).translate(0,.15,0).rotateZ(-.42).translate(.12,H/2-.02,-D/2+.02);C.push(a);C.push(new THREE.SphereGeometry(.0055,12,8).translate(.12+Math.sin(.42)*.30,H/2-.02+Math.cos(.42)*.30,-D/2+.02));C.push(muv(cylG(.007,.007,.02,12)).translate(.12,H/2-.018,-D/2+.02));
 // the back: a flap for the batteries, and what it says there
 bx(R,0,-.01,-D/2+.012,.20,.13,.006,.004);bx(C,0,.045,-D/2+.009,.03,.010,.005,.002);
 const p=new THREE.PlaneGeometry(.108,.0405).translate(0,.040,D/2-.0092),label=new THREE.PlaneGeometry(.17,.09).rotateY(Math.PI).translate(0,-.02,-D/2+.0085),tag=plain(0xffffff,.8,{map:tex(cv(512,272,(g,w,h)=>{g.fillStyle='#d8d2bf';g.fillRect(0,0,w,h);text(g,'PROPERTY OF',w/2,h*.17,44,'#23211c',{mw:w*.9});text(g,'THE SLUICE ROOM',w/2,h*.36,60,'#23211c',{mw:w*.9});text(g,'If found, look harder:',w/2,h*.60,38,'#7c2415',{wt:600,mw:w*.9});text(g,'you are holding it.',w/2,h*.78,38,'#7c2415',{wt:600,mw:w*.9})}))});
 const size=[W,H,D];return[[Y,yellow],[S,shell],[R,rub],[C,steel],[G,netM],[[p],glow],[[label],tag]].map(([L,mat])=>({g:merged(L),mat,size}))}
/** the knob for the volume turns, so it is a piece of its own: a cap with a white line, among a row of notches */
const dial=()=>{const g=new THREE.Group(),line=plain(0xe9ecdf,.5),k=[cylG(.023,.025,.020,32).rotateX(HP),...Array.from({length:18},(_,i)=>new THREE.BoxGeometry(.0022,.0022,.017).translate(0,.0242,0).rotateZ(i*TAU/18))];const a=new THREE.Mesh(merged(k.map(muv)),steel),b=new THREE.Mesh(new THREE.BoxGeometry(.004,.013,.002).translate(0,.014,.0105),line);a.castShadow=true;g.add(a,b);g.position.set(0,-.040,D/2-.004);return g};
/** what stands on its little screen */
let shown='';const write=(n,lit,k,vol)=>{const s=vol!=null?'v'+vol:(lit?n?.title||'':'')+k;lit||=vol!=null;if(s===shown)return;shown=s;const g=screenC.getContext('2d'),w=512,h=192;g.fillStyle=lit?'#2b1602':'#0b0d0d';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,lit?'rgba(255,150,30,.32)':'rgba(120,130,130,.06)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h);
 if(vol!=null){text(g,vol?'VOLUME '+vol:'MUTE',w/2,h*.36,78,'#ffb23c',{mw:w*.92});for(let i=0;i<LOUD;i++){g.fillStyle=i<vol?'#ffb23c':'#4a2a08';const t=20+i*7;g.fillRect(26+i*47,h*.92-t,34,t)}}else if(lit){text(g,n.title.toUpperCase(),w/2,h*.36,66,'#ffb23c',{mw:w*.92});text(g,n.by||'',w/2,h*.62,38,'#c97f1c',{wt:600,mw:w*.92});for(let i=0;i<24;i++){g.fillStyle=i<k?'#ffb23c':'#4a2a08';g.fillRect(20+i*20,h*.80,14,18)}}else text(g,'OFF',w/2,h/2,60,'#273030');screenT.needsUpdate=true};
/** C: vol(): 0 to LOUD, props, lead(), ask(), tell(), changed(on), hush(): somebody is speaking */
export function makeMusic(C){
 let lv=0,post=null,ob=null,level=1,big=null,knob=null,was=-1,show=0;
 const deck=makeDeck({...C,key:0,json:'music.json',blob:true,media:()=>new Audio(),outs:[2,...SPOTS.map((_,i)=>i%2)]});
 // the stand: a plate on a post, dark, so that nobody takes it for the box with the red button
 const st=new THREE.Group();{const Yl=[],K=[],B=[],bx=(L,x,y,z,a,b,c,r=.01)=>L.push(muv(cbox(a,b,c,r)).translate(x,y,z));bx(B,0,.012,0,.36,.024,.36,.006);for(const x of[-1,1])for(const z of[-1,1])K.push(cylG(.013,.015,.016,6).translate(x*.14,.032,z*.14));bx(Yl,0,HIGH/2,0,.11,HIGH-.05,.11,.012);bx(Yl,0,HIGH-.022,0,.52,.030,.27,.008);bx(B,0,HIGH-.055,0,.30,.04,.16,.008);for(const z of[-1,1])bx(Yl,0,HIGH+.004,z*.128,.52,.030,.014,.005);
  for(const[L,m]of[[Yl,M.gun],[K,M.bolt],[B,M.gun]]){const o=new THREE.Mesh(merged(L),m);o.castShadow=o.receiveShadow=true;st.add(o)}st.position.set(STAND[0],0,STAND[1]);st.rotation.y=-2.36;st.visible=false;scene.add(st)}
 /** eight pairs of boxes, each on an arm that comes out of a clamp round its column */
 const hang=()=>{const bw=.66,bh=.62,bd=.46,B=[],G=[],R=[],K=[],bx=(L,x,y,z,a,b,c,r=.012)=>L.push(muv(cbox(a,b,c,r)).translate(x,y,z));
  for(const[y,t]of[[.33,-.10],[-.33,.16]]){const b=[],g=[],r=[],k=[];bx(b,0,0,0,bw,bh,bd,.02);for(const q of[-1,1]){r.push(muv(new THREE.TorusGeometry(.118,.014,12,40)).translate(q*.158,-.10,bd/2+.004));const c=new THREE.CircleGeometry(.117,40),u=c.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.6,u.getY(i)*1.6);g.push(c.translate(q*.158,-.10,bd/2+.008))}
   bx(k,0,.17,bd/2-.004,.50,.15,.02,.006);const h=new THREE.PlaneGeometry(.46,.115),u=h.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*4,u.getY(i));g.push(h.translate(0,.17,bd/2+.008));for(const q of[-1,1]){bx(k,q*(bw/2+.008),0,0,.016,.20,.10,.005);bx(k,q*(bw/2-.035),bh/2-.02,bd/2-.03,.05,.05,.07,.006);bx(k,q*(bw/2-.035),-bh/2+.02,bd/2-.03,.05,.05,.07,.006)}bx(k,0,0,-bd/2-.006,.22,.16,.016,.005);
   for(const[L,T]of[[b,B],[g,G],[r,R],[k,K]])for(const o of L)T.push(o.rotateX(t).translate(0,y,0))}
  // the plate that holds both boxes, the arm, the joint at the column
  bx(K,0,0,-bd/2-.012,.16,1.06,.022,.006);K.push(cylG(.032,.032,ARM-bd/2-.02,18).rotateX(HP).translate(0,0,-(ARM+bd/2)/2));K.push(cylG(.052,.052,.20,20).translate(0,0,-ARM+.01));for(const y of[-.42,.42])K.push(cylG(.013,.015,.016,6).rotateX(HP).translate(0,y,-bd/2-.03));
  const c=[],cl=(x,y,z,a,b,d)=>c.push(muv(cbox(a,b,d,.006)).translate(x,y,z));for(const e of[-.17,.17]){for(const f of[-1,1]){cl(0,e,f*.165,.36,.07,.03);cl(f*.165,e,0,.03,.07,.36);for(const t of[-1,1])c.push(cylG(.013,.015,.016,6).rotateX(HP).translate(f*.15,e,t*.186))}}for(const f of[-1,1])cl(0,0,f*.172,.17,.42,.02);
  const put=(L,m,at)=>{const o=new THREE.InstancedMesh(merged(L),m,SPOTS.length),T=new THREE.Object3D();SPOTS.forEach((s,i)=>{at(T,s);T.updateMatrix();o.setMatrixAt(i,T.matrix)});o.castShadow=o.receiveShadow=true;o.frustumCulled=false;scene.add(o);return o};
  return[...[[B,plain(0x34393d,.55)],[G,netM],[R,rub],[K,M.gun]].map(([L,m])=>put(L,m,(T,[x,y,z,a])=>{T.position.set(x,y,z);T.rotation.set(0,a,0)})),put(c,M.gun,(T,[,y,,,x,q])=>{T.position.set(x,y,q*9.25);T.rotation.set(0,0,0)})]};
 const e=()=>C.props.list.find(p=>p.num===RADIO);
 const o={deck,get lv(){return lv},get radio(){return e()},get boxes(){return big},
  set(v){if(v===lv)return;const had=lv;lv=v;if(v&&!knob)e().g.add(knob=dial());deck.live=v>0;C.props.show(RADIO,v>0);st.visible=v>0;
   if(v>0&&!post){post=solid(STAND[0],HIGH/2,STAND[1],.5,HIGH,.3,{ry:-2.36});ob=obst.at(-1)}else if(!v&&post){world.removeCollider(post,false);obst.splice(obst.indexOf(ob),1);post=ob=null}
   if(v>1)big??=hang();if(big)for(const m of big)m.visible=v>1;if(!had&&v)deck.set(deck.i,0)},
  /** every frame */
  draw(dt,on){level+=((C.hush()?.32:1)-level)*(1-Math.exp(-dt*(C.hush()?7:1.4)));const n=deck.now,V=C.vol();if(V!==was){show=was<0?0:1.8;was=V}show-=dt;if(knob)knob.rotation.z+=(-(V/LOUD-.5)*4.7-knob.rotation.z)*(1-Math.exp(-dt*14));write(n,!!n,n?Math.round(24*clamp(deck.t/(deck.long()||180),0,1)):0,show>0?V:null);const p=[];
   if(n&&on){const v=SET.mus*level*loudness(V),r=e(),b=r.b.translation(),h=heard(b.x,b.y,b.z,1.8,1.15);p.push([.62*v*h[0],r===C.props.held?0:h[1],Math.min(6500,h[2])]);for(const[x,y,z]of SPOTS){if(lv<2){p.push([0,0,9e3]);continue}const h=heard(x,y,z,6.2,1.55);p.push([.30*v*h[0],h[1],h[2]])}}
   deck.play(on,p)}};
 C.props.show(RADIO,false);return o}
