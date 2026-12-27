/* Your own two hands. They belong to the same worker the others see (js/men.js), and they lie on what you hold. */
import {THREE,clamp,mix} from './core.js';
import {man,Arms} from './men.js';import {skin} from './crew.js';import {spot,turnOf} from './haul.js';
const UP=new THREE.Vector3(0,1,0),v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=new THREE.Quaternion(),ss=(a,b,t)=>{t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t)},/** from the wanted place on, the nearest first: ahead along the thing, and down */SEEK=[0,.06,.12,.18,.24,.32,.40].flatMap(a=>[0,-.05,-.10,-.15,-.20,-.26,-.32,-.40,-.50].map(b=>[a,b])).sort((a,b)=>a[0]-a[1]*.8-b[0]+b[1]*.8),HALF=new THREE.Quaternion().setFromAxisAngle(UP,Math.PI);
export function makeMine(C){
 const{me,cam}=C;let arms=null,who=-1,grip=null,wait=0,asked=null;cam.layers.enable(1);
 const call=()=>{const i=((C.id()||1)-1)%5;if(i===who||wait>performance.now())return asked;who=i;return asked=man(i).then(m=>{if(who!==i)return;arms?.gone();arms=o.arms=new Arms(m)}).catch(e=>{console.warn('No hands yet:',e);who=-1;wait=performance.now()+5e3})};
 /** where the hands lie on a crate or a piece of furniture: chosen once, when it is taken, and from then on they go with it */
 const hold=(e,F,off)=>{const q=e.g.quaternion,h=e.T.s.map(a=>a/2),L=v3(F.z,0,-F.x),ax=[v3(1),v3(0,1),v3(0,0,1)].map(a=>a.applyQuaternion(q)),by=(D,no)=>{let b=0,m=-1;for(let i=0;i<3;i++){const a=Math.abs(ax[i].dot(D));if(i!==no&&a>m){m=a;b=i}}return b},i=by(L,-1),j=by(UP,i),n=3-i-j,sg=(a,D)=>Math.sign(ax[a].dot(D))||1,s=[sg(i,L),sg(j,UP),sg(n,F)],c=e.g.position,l=ax[i].multiplyScalar(s[0]),u=ax[j].multiplyScalar(s[1]),f=ax[n].multiplyScalar(s[2]),id='m'+i+j+n+s,
   // how high up: where one sees them
   y=Math.max(0,h[j]-.07),inv=q.clone().invert(),G={e,off,side:h[i]<.50&&!off,h:[h[i],h[j],h[n]]};for(const[k,a]of[['l',l],['u',u],['f',f]])G[k]=a.clone().applyQuaternion(inv);if(e.kind!=='prop')return G;
  for(const K of'LR'){const x=K==='L'?1:-1,p=c.clone();let pn,fd;
   if(G.side){p.addScaledVector(l,x*h[i]).addScaledVector(f,-Math.max(0,h[n]-.11)).addScaledVector(u,y);pn=l.clone().multiplyScalar(-x);fd=null;skin(e,K+id+'s',p,pn,f,u,SEEK,.10+h[i]/* its own half of the thing, not the far one */)}
   else{const w=off===null?x*Math.min(.40,h[i]*.8):-off+x*Math.min(off?.24:.40,h[i]*.8);p.addScaledVector(l,w).addScaledVector(f,-h[n]);p.y=clamp(me.y+1.21,c.y-h[j]+.1,c.y+h[j]-.1);pn=f.clone();fd=l.clone().multiplyScalar(-x*.35).addScaledVector(u,.9).normalize();skin(e,K+id+'f'+Math.round((p.y-c.y)*10)+(off?.toFixed(1)??''),p,pn,l.clone().multiplyScalar(-x),u)}
   G[K]={p:p.sub(c).applyQuaternion(inv),pn:pn.clone().applyQuaternion(inv),fd:fd?.applyQuaternion(inv),f:f.clone().applyQuaternion(inv)}}
  return G},
 /** a crate has flat sides: there the hands slide along to wherever it is closest to him, so that he never loses hold of it while he tips it */
 lie=(G,H,F)=>{const e=G.e,q=e.g.quaternion,c=e.g.position,key='e'+(e.nid||e.id),w=a=>a.clone().applyQuaternion(q);if(e.kind==='prop'){for(const K of'LR'){const a=G[K];H[K]={key,at:w(a.p).add(c),pn:w(a.pn),fd:a.fd&&w(a.fd),roll:a.fd?null:w(a.f),grip:a.fd?.10:.14,el:v3(K==='L'?1:-1,-.8,-.15)}}return}
  const l=w(G.l),u=w(G.u),f=w(G.f),[hl,hu,hf]=G.h,near=v3(me.x+F.x*.42,me.y+1.21,me.z+F.z*.42).sub(c),a=near.dot(f),b=near.dot(u),lim=(v,m)=>clamp(v,-Math.max(0,m),Math.max(0,m));
  if(G.side){const p=c.clone().addScaledVector(f,lim(a,hf-.11)).addScaledVector(u,lim(b,hu-.07));for(const K of'LR'){const x=K==='L'?1:-1;H[K]={key,at:p.clone().addScaledVector(l,x*hl),pn:l.clone().multiplyScalar(-x),roll:v3(F.x,.25,F.z).normalize(),grip:.14,el:v3(x,-.8,-.15)}}}
  else{const r=.05,m=.09,qa=lim(a,hf-r),qb=lim(b,hu-r-m*(Math.abs(a)>hf?1:0)),n=f.clone().multiplyScalar(a-qa).addScaledVector(u,b-qb).normalize(),p=c.clone().addScaledVector(f,qa).addScaledVector(u,qb).addScaledVector(n,r),t=v3().crossVectors(l,n);if(t.y+t.dot(F)*.6<0)t.negate();for(const K of'LR'){const x=K==='L'?1:-1;H[K]={key,at:p.clone().addScaledVector(l,G.off===null?x*Math.min(.40,hl*.8):-G.off+x*Math.min(G.off?.24:.40,hl*.8)),pn:n.clone().negate(),fd:l.clone().multiplyScalar(-x*.35).addScaledVector(t,.9).normalize(),grip:.10,el:v3(x,-.8,-.15)}}}};
 const o={arms:null,ready:()=>call(),
  /** what they do right now; called after everything else is in its place */
  draw(dt,on){if(on)call();if(!arms)return;const H={L:null,R:null};let k=1.1;/* a touch bigger than life: eyes have a wider view than a camera, and his reach is longer when he leans in */
   const e=on&&(C.inHands()||me.duo?.e);if(e?.g&&e.T){const d=me.duo;let F=v3(-Math.sin(me.yaw),0,-Math.cos(me.yaw)),off=null;if(d){const p=spot(e.T.s,d.k,e.g.position,turnOf(e.g.quaternion));F=v3(p.nx,0,p.nz);off=p.off}if(grip?.e!==e||grip.off!==off)grip=hold(e,F,off);lie(grip,H,F)}else grip=null;
   if(!on){arms.mesh.visible=false;return}
   arms.pose(dt,cam.position,Q.copy(cam.quaternion).multiply(HALF),H,Math.tan(cam.fov*Math.PI/360),k)}};
 return o}
