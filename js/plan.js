/* The hall from above, on the middle screen of the monitoring desk, once there is a crane (the owner's wish): whoever sits there clicks the crates which the cranes are to fetch, and they
   do it in that order. What is in the queue has a pale yellow frame and its number. The queue is the same for everybody: the computer in charge keeps it, the others ask for changes
   ('qu'), and whatever has been fetched, opened or carried off drops out of it by itself. With nothing in it the cranes choose for themselves (craneTarget in js/game.js).
   The picture is the real hall, seen straight down from just under the girders. */
import {THREE,TAU,clamp,ren,scene} from './core.js';
import {N} from './net.js';
import {turnOf} from './press.js';
export const MOST=99;
/** the hall: x from, to; z from, to; and how high the eye is: under everything that holds the roof up */
const HALL=[-66,.6,-22,22],TOP=6.92,NEAR=7,CX=(HALL[0]+HALL[1])/2,HX=HALL[1]-HALL[0]+1.6,HZ=HALL[3]-HALL[2]+1.6;
const good=L=>Array.isArray(L)&&L.length<=MOST&&L.every(i=>typeof i==='string'&&i.length<40);
/** C: K, top(c): true if it is a crate for the cranes, or else why not (a text); play and no(text): the sounds; touch */
export function makePlan(C){
 const{K}=C,eye=new THREE.OrthographicCamera(-1,1,1,-1,0,9),V=new THREE.Vector3();eye.up.set(0,0,-1);eye.position.set(CX,TOP,0);eye.lookAt(CX,0,0);
 let list=[],wait=0,x=CX,z=0,high=0,want=0,on=false,over=null,W=1,H=1,rt=null;const cur={x:0,y:0},keys=new Set();
 // the picture first goes into a buffer, then onto the glass: brighter than the eye sees it, the hall is dark
 const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.ShaderMaterial({uniforms:{m:{value:null},k:{value:3.4}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D m;uniform float k;void main(){vec3 c=max(texture2D(m,v).rgb,0.);c=1.-exp(-c*k);c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.82)*vec3(.95,1.02,1.);gl_FragColor=vec4(sqrt(c),1.);}'});qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),qm));
 const fs=new THREE.Scene(),fm=new THREE.ShaderMaterial({uniforms:{w:{value:3}},transparent:true,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;uniform float w;void main(){vec2 f=min(v,1.-v)/max(fwidth(v),vec2(1e-6));float d=min(f.x,f.y);gl_FragColor=vec4(1.,.90,.52,max(.13,.95*(1.-smoothstep(w-1.,w,d))));}'});
 const frames=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),fm,MOST);frames.frustumCulled=false;frames.count=0;fs.add(frames);const T=new THREE.Object3D(),at=c=>{const p=c.b&&!c.fix?c.b.translation():c;return[p.x,p.z]},yaw=c=>{if(c.b&&!c.fix){const q=c.b.rotation();return 2*Math.atan2(q.y,q.w)}return turnOf(c)};
 const put=()=>{let n=0;for(const id of list){const c=K.ids.get(id);if(!c)continue;const[a,b]=at(c);T.position.set(a,TOP-.5,b);T.rotation.set(0,yaw(c),0);T.scale.set(c.T.s[0]+.08,1,c.T.s[2]+.08);T.updateMatrix();frames.setMatrixAt(n++,T.matrix)}frames.count=n;frames.instanceMatrix.needsUpdate=true};
 const shoot=(to,mid,w,h,cx,cz,tall,line,gain)=>{qm.uniforms.k.value=gain;const wide=tall*w/h;eye.left=-wide/2;eye.right=wide/2;eye.top=tall/2;eye.bottom=-tall/2;eye.position.x=cx;eye.position.z=cz;eye.updateProjectionMatrix();eye.updateMatrixWorld();put();fm.uniforms.w.value=line;qm.uniforms.m.value=mid.texture;
  const was=ren.getRenderTarget(),sh=ren.shadowMap.autoUpdate,ac=ren.autoClear;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(mid);ren.render(scene,eye);ren.setRenderTarget(to);ren.autoClear=false;ren.render(qs,qc);if(frames.count)ren.render(fs,eye);ren.autoClear=ac;ren.setRenderTarget(was);ren.shadowMap.autoUpdate=sh};
 const fit=(w,h)=>Math.max(HZ,HX*h/w);
 // the numbers, the arrow and what is under it
 const can=document.createElement('canvas');can.id='plan';const g=can.getContext('2d');document.getElementById('cam').append(can);
 const map=(X,Z)=>[(X-x)/high*H+W/2,(Z-z)/high*H+H/2],spot=()=>[x+(cur.x-W/2)/H*high,z+(cur.y-H/2)/H*high];
 /** the highest crate at this spot */
 const under=(X,Z)=>{let b=null,h=-1;K.around(X-.01,X+.01,Z-.01,Z+.01,c=>{const[a,d]=at(c),r=yaw(c),q=X-a,w=Z-d,u=q*Math.cos(r)-w*Math.sin(r),v=q*Math.sin(r)+w*Math.cos(r);if(Math.abs(u)<c.T.s[0]/2+.02&&Math.abs(v)<c.T.s[2]/2+.02&&c.y1>h){h=c.y1;b=c}});return b};
 const box=(c,col,l)=>{const[a,b]=at(c),r=yaw(c),k=H/high,[X,Y]=map(a,b);g.save();g.translate(X,Y);g.rotate(-r);g.strokeStyle=col;g.lineWidth=l;g.strokeRect(-c.T.s[0]*k/2,-c.T.s[2]*k/2,c.T.s[0]*k,c.T.s[2]*k);g.restore()};
 const paint=()=>{const d=Math.min(2,devicePixelRatio||1),k=H/high;if(can.width!==Math.round(W*d)||can.height!==Math.round(H*d)){can.width=Math.round(W*d);can.height=Math.round(H*d)}g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);if(over)box(over,typeof over.ok==='string'?'#e0563a':'#ffffff',1.5);
  g.textAlign='center';g.textBaseline='middle';list.forEach((id,i)=>{const c=K.ids.get(id);if(!c)return;const[X,Y]=map(...at(c)),s=clamp(Math.min(c.T.s[0],c.T.s[2])*k*.62,9,34);g.font=`700 ${s}px "Barlow Condensed",sans-serif`;g.lineWidth=s*.22;g.lineJoin='round';g.strokeStyle='rgba(16,15,10,.85)';g.strokeText(i+1,X,Y);g.fillStyle='#ffe685';g.fillText(i+1,X,Y)});
  const s=list.length?`${list.length} in the queue`:'The cranes choose for themselves';g.textAlign='left';g.font='600 24px "Barlow Condensed",sans-serif';g.lineWidth=5;g.strokeStyle='rgba(0,0,0,.6)';g.strokeText(s,28,72);g.fillStyle='#ffe685';g.fillText(s,28,72);if(over?.ok&&over.ok!==true){g.strokeText(over.ok,cur.x+24,cur.y+8);g.fillStyle='#ffb09c';g.fillText(over.ok,cur.x+24,cur.y+8)}
  g.save();g.translate(cur.x,cur.y);if(C.touch){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(-12,0);g.lineTo(12,0);g.moveTo(0,-12);g.lineTo(0,12);g.stroke()}else{g.beginPath();for(const[a,b]of[[0,0],[0,19],[4.6,14.6],[8,22],[11,20.6],[7.6,13.4],[14,13.4]])g.lineTo(a,b);g.closePath();g.fillStyle='#fff';g.strokeStyle='#111';g.lineWidth=1.6;g.fill();g.stroke()}g.restore()};
 const change=L=>{list=L;if(N.on&&N.lead)N.send('qu',list)};
 /** the computer in charge: these crates come into the queue, or go out of it if the first one is in it; none: it is emptied */
 const order=ids=>{if(!ids.length){if(list.length)change([]);return}if(list.includes(ids[0])){change(list.filter(i=>!ids.includes(i)));return}const L=ids.filter(i=>!list.includes(i)&&C.top(K.ids.get(i))===true);if(L.length)change([...list,...L].slice(0,MOST))};
 N.handlers.qu=(f,ids)=>{if(!good(ids))return;if(N.lead)order(ids);else if(f===N.host)list=ids};
 const ask=ids=>N.lead?order(ids):N.tell(N.host,'qu',ids);
 const o={get list(){return list},set list(L){if(good(L))list=[...L]},get on(){return on},cur,eye,under,order:ask,get over(){return over},get high(){return high},
  /** somebody sits down in front of it, or gets up */
  open(v){if(v===on)return;on=v;keys.clear();can.style.display=v?'block':'none';if(v){W=innerWidth;H=innerHeight;high=want=fit(W,H);x=CX;z=0;cur.x=W/2;cur.y=H/2}over=null},
  key(c,down){if(down)keys.add(c);else keys.delete(c)},
  /** the mouse, in pixels; a finger pulls the hall along under the cross in the middle */
  move(dx,dy){if(C.touch){x-=dx/H*high;z-=dy/H*high;return}cur.x=clamp(cur.x+dx,0,W-3);cur.y=clamp(cur.y+dy,0,H-3)},
  /** nearer or further away, round the arrow */
  zoom(d){want=clamp(want*Math.pow(1.22,d),NEAR,fit(W,H))},
  /** button 0: this crate, 2: the whole pile, from the top down */
  click(b){const c=under(...spot());if(!c)return;const k=C.top(c);if(k!==true){C.no(k);return}let L=[c];if(b===2){for(let i=0;i<L.length;i++)K.around(L[i].x0,L[i].x1,L[i].z0,L[i].z1,q=>{if(!L.includes(q)&&!q.cont&&Math.abs(q.y1-L[i].y0)<.09&&Math.min(q.x1,L[i].x1)-Math.max(q.x0,L[i].x0)>.06&&Math.min(q.z1,L[i].z1)-Math.max(q.z0,L[i].z0)>.06&&C.top(q)===true&&K.above(q).every(u=>L.includes(u)))L.push(q)})}
   const had=list.includes(c.nid);C.play('button',.25,{r:had?1:1.4});ask(L.map(q=>q.nid));if(!had)C.queued?.(list.length+(N.lead?0:L.length))},
  /** every step: what is gone drops out */
  step(dt){if(!N.lead||!list.length||(wait-=dt)>0)return;wait=.4;const L=list.filter(i=>C.top(K.ids.get(i))===true);if(L.length!==list.length)change(L)},
  draw(dt){if(!on)return;W=innerWidth;H=innerHeight;const v=high*dt*.75,k=(...L)=>L.some(q=>keys.has(q))?1:0,E=C.touch?-1:3;let mx=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),mz=k('KeyS','ArrowDown')-k('KeyW','ArrowUp');if(!C.touch){if(cur.x<E)mx=-1;else if(cur.x>W-E-3)mx=1;if(cur.y<E)mz=-1;else if(cur.y>H-E-3)mz=1}
   const[a,b]=spot();high+=(want-high)*(1-Math.exp(-dt*12));if(Math.abs(want-high)<.01)high=want;const[c,d]=spot();x+=a-c+mx*v;z+=b-d+mz*v;const w=high*W/H,lx=Math.max(0,(HX-w)/2),lz=Math.max(0,(HZ-high)/2);x=clamp(x,CX-lx,CX+lx);z=clamp(z,-lz,lz);if(C.touch){cur.x=W/2;cur.y=H/2}
   over=under(...spot());if(over)over.ok=C.top(over);paint()},
  /** the whole picture, straight onto the screen */
  render(){const s=ren.getDrawingBufferSize(V2);if(!rt)rt=new THREE.WebGLRenderTarget(s.x,s.y,{type:THREE.HalfFloatType,samples:C.touch?0:4});else if(rt.width!==s.x||rt.height!==s.y)rt.setSize(s.x,s.y);shoot(null,rt,s.x,s.y,x,z,high,2.6*ren.getPixelRatio(),3.4)},
  /** the small one on the desk. to: where it goes, its viewport is set already; mid: a buffer of the size w by h */
  small(to,mid,w,h){shoot(to,mid,w,h,CX,0,fit(w,h),1.7,/* the glass on the desk brightens it once more */1.1)}};
 const V2=new THREE.Vector2();return o}
