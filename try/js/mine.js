/* Your own two hands. They belong to the same worker the others see (js/men.js), and they lie on what you hold. */
import {THREE,clamp,mix} from './core.js';
import {man,Arms} from './men.js';import {skin} from './crew.js';import {spot,turnOf} from './haul.js';import {track,LOB} from './fling.js';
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
 /** short things: how far the right hand is on its way to something (w), and what both hands do after a throw or a shove */
 const go={w:0,out:0,p:v3(),how:0},both={t:0,T:1,how:''},hurl={t:0};let k=1.1;
 const o={arms:null,ready:()=>call(),
  /** the right hand goes there and comes back. how: 0 takes something, 1 one finger presses, 2 the flat hand presses */
  touch(p,how=1){if(go.w<.05)go.p.copy(p);else go.p.lerp(p,.6);go.to=(go.to||v3()).copy(p);go.how=how;go.out=how?.20:.10},
  /** a single piece goes flying */
  toss(T=.26){hurl.t=2*T;hurl.T=T;go.out=0},
  /** both hands: 'away' after something heavy has been thrown, 'shove' */
  push(how){both.how=how;both.t=both.T=how==='shove'?.42:.46},
  /** what they do right now; called after everything else is in its place */
  draw(dt,on){if(on)call();if(!arms)return;const H={L:null,R:null},eye=cam.position,cq=cam.quaternion,vw=(x,y,z)=>v3(x,y,-z).applyQuaternion(cq).add(eye),vd=(x,y,z)=>v3(x,y,-z).applyQuaternion(cq).normalize(),F=v3(-Math.sin(me.yaw),0,-Math.cos(me.yaw)),L=v3(F.z,0,-F.x),dir=(a,b,c)=>L.clone().multiplyScalar(a).addScaledVector(F,c).setY(b).normalize(),perp=(v,n)=>v.addScaledVector(n,-v.dot(n)).normalize();
   let big=1.1;/* a touch bigger than life: eyes have a wider view than a camera, and his reach is longer when he leans in */
   both.t=Math.max(0,both.t-dt);hurl.t=Math.max(0,hurl.t-dt);if(!on)go.w=go.out=both.t=hurl.t=0;
   const e=on&&(C.inHands()||me.duo?.e),W=C.world,broom=W.broom,bas=W.basket;
   if(e?.g&&e.T){const d=me.duo;let f=F,off=null;if(d){const p=spot(e.T.s,d.k,e.g.position,turnOf(e.g.quaternion));f=v3(p.nx,0,p.nz);off=p.off}if(grip?.e!==e||grip.off!==off)grip=hold(e,f,off);lie(grip,H,f);both.t=go.w=0}
   else{grip=null;if(on){
    if(W.cart.on){const c=W.cart;c.g.updateMatrixWorld();for(const K of'LR'){H[K]={key:'cart',at:v3((K==='L'?-1:1)*Math.min(.30,c.w/2-.2),1.028,c.l/2+.217).applyMatrix4(c.g.matrixWorld),pn:v3(0,-1,0),fd:dir(0,-.1,1),grip:.85}}}
    else if(W.crow.visible){const c=W.crow,z=c.scale.x,D=v3(0,1,0).applyQuaternion(c.quaternion),p=l=>c.position.clone().addScaledVector(D,l-.27*z),held=(K,l)=>{const x=K==='L'?1:-1,pn=perp(vd(x*.4,-1,0),D),fd=perp(D.clone().multiplyScalar(.62).addScaledVector(vd(x,0,0),.78),pn);H[K]={key:'bar',at:p(l),pn,fd,grip:.98,depth:.030,along:.86}};big=.75;held('R',.08);if(z>1)held('L',.30)}
    else if(W.pole.g.visible){const g=W.pole.g,D=v3(0,1,0).applyQuaternion(g.quaternion);big=.8;for(const K of'LR'){const x=K==='L'?1:-1,pn=perp(vd(x*.8,-.6,0),D);H[K]={key:'pole',at:g.position.clone().addScaledVector(D,K==='L'?.46:.24),pn,fd:perp(D.clone().multiplyScalar(.55).addScaledVector(vd(x,.1,0),.83),pn),grip:.98,depth:.032,along:.86,quick:20,fast:26}}}
    else if(broom.on&&broom.kind===2){const m=W.hose.mine?.nz;big=.95;if(m)for(const K of'LR')H[K]={key:'hose',at:v3(0,.186,K==='L'?-.12:.10).applyQuaternion(m.quaternion).add(m.position),pn:v3(0,-1,0).applyQuaternion(m.quaternion),fd:dir(K==='L'?-1:1,0,.35),grip:.95}}
    else if(broom.on){if(broom.kind){const m=broom.air.g;big=.9;H.R={key:'air',at:v3(0,.182,.06).applyQuaternion(m.quaternion).add(m.position),pn:v3(0,-1,0).applyQuaternion(m.quaternion),fd:dir(1,0,.35),grip:.95}}
     else{const st=broom.parts[1],D=v3(0,1,0).applyQuaternion(st.quaternion),p=l=>st.position.clone().addScaledVector(D,l),fr=perp(dir(.55,-.2,.75),D),fl=perp(dir(-.6,.05,.8),D);H.R={key:'br',at:p(1.26*st.scale.y-.14),fd:fr,pn:v3().crossVectors(D.clone().negate(),fr),grip:.98,depth:.034,along:.86};H.L={key:'br',at:p(1.26*st.scale.y-.48),fd:fl,pn:v3().crossVectors(fl,D),grip:.98,depth:.034,along:.86}}}
    else{const b=bas.g,has=b.visible&&!bas.lay;
     if(has){big=.715;for(const K of'LR'){const x=K==='L'?-1:1;H[K]={key:'bas',at:v3(x*(bas.dim[0]/2+.012),bas.dim[1]*.28,.02).multiply(b.scale).applyQuaternion(b.quaternion).add(b.position),pn:v3(-x,0,0).applyQuaternion(b.quaternion),fd:v3(0,.35,-1).normalize().applyQuaternion(b.quaternion),grip:.55}}
      // tipping it over: the right hand goes under it and pushes its bottom up, the left one keeps hold of the edge
      const e=ss(.02,.34,bas.tip);if(e>0){const at=(x,y,z)=>v3(x,y,z).multiply(b.scale).applyQuaternion(b.quaternion).add(b.position),dr=(x,y,z)=>v3(x,y,z).normalize().applyQuaternion(b.quaternion),h=bas.dim;H.L.at.copy(at(-h[0]/2-.012,h[1]*.34,-.05*e));H.L.fd.copy(dr(.12*e,.35-.5*e,-1));if(e>.12)H.R={key:'under',at:at(h[0]*.20,-h[1]/2-.006,h[2]*.16),pn:dr(0,1,.08),fd:dr(-1,.05,-.25),grip:.14,quick:16,el:v3(-.7,-1,-.2)}}}
     else if(W.team.up>0){/* arms up: both go for whatever comes flying */big=1;const f=W.coming(),S=vw(0,-.16,0);let D=vd(0,0,1),r=.46,w=.21;if(f){D=f.g.position.clone().sub(S);const l=D.length(),z=f.T.s;D.divideScalar(l||1);const q=vd(0,0,1),a=D.dot(q);if(a<.55)D.addScaledVector(q,.55-a).normalize();r=clamp(l-Math.min(...z)/2,.34,.58);w=clamp(z[0]*.42,.17,.34)}const up=perp(vd(0,1,0),D);for(const K of'LR'){const x=K==='L'?-1:1,rt=vd(x,0,0);H[K]={key:'fly',at:S.clone().addScaledVector(D,r).addScaledVector(rt,w),pn:D.clone().addScaledVector(rt,-.35).normalize(),fd:up.clone().addScaledVector(rt,-.15).normalize(),grip:.12,fast:18}}}
     if(both.t>0){big=1;const u=1-both.t/both.T,sh=both.how==='shove',z=sh?mix(.30,.60,ss(0,.35,u))-.25*ss(.6,1,u):mix(.50,.62,ss(0,.3,u))-.14*ss(.5,1,u),y=sh?-.17-.25*ss(.65,1,u):mix(-.12,-.45,ss(.35,1,u));for(const K of'LR'){const x=K==='L'?-1:1;H[K]={key:'both',at:vw(x*(sh?.14:.25),y,z),pn:sh?vd(0,.1,1):vd(-x*.45,-.1,.9),fd:sh?vd(0,1,.1):vd(-x*.05,.75,.5),grip:.06,quick:24,fast:26}}}
     if(hurl.t>0){const u=2-hurl.t/hurl.T,[x,y,z,p,f,g]=track(LOB,u);H.R={key:'toss',at:vw(x,y,z),pn:vd(-.25,p,.55),fd:vd(-.1,f,.8),grip:g,quick:30,fast:34,el:v3(-.8,-1,-.4)};if(bas.hand)bas.hand.at=vw(x-.01,y+.035*clamp(p+.3,0,1)-.05*clamp(-p,0,1),z+.05)}
     // a cup of coffee: the hand lies round it from the right and goes with it
     if(W.cup.visible&&!(hurl.t>0)){const c=W.cup,U=v3(0,1,0).applyQuaternion(c.quaternion),pn=perp(vd(-1,0,.15),U);go.w=go.out=0;if(!has)big=1;H.R={key:'cup',at:v3(0,.034,.012).applyQuaternion(c.quaternion).add(c.position),pn,fd:perp(vd(-.15,0,1),U).addScaledVector(U,.12).normalize(),grip:.60,depth:.075,along:.90,quick:26,fast:26,el:v3(-.7,-1,-.2)}}
     // one hand reaches out; the other one keeps the basket
     go.out-=dt;go.w+=((go.out>0?1:0)-go.w)*(1-Math.exp(-dt*(go.out>0?24:12)));if(go.to)go.p.lerp(go.to,1-Math.exp(-dt*30));
     if(go.w>.03&&!(hurl.t>0)&&!W.cup.visible){const d=go.p.clone().sub(eye),l=d.length();d.divideScalar(l||1);const h=go.how,z=has?.715:1,far=eye.clone().addScaledVector(d,clamp(l-(h?.01:.04),.30,(h===2?.95:h?.66:.80)*z)),home=has?bas.g.position.clone().addScaledVector(vd(0,1,0),.10):vw(.22,-.42,.25);if(!has)big=1;H.R={key:'go'+h,at:home.lerp(far,go.w),pn:h===2?d.clone():h===1?perp(vd(-.15,-.6,.8),vd(-.25,.75,.8)):perp(v3(0,-1,0).addScaledVector(vd(-1,0,0),.35),d),fd:h===2?perp(vd(0,1,0),d):h===1?vd(-.25,.75,.8):d,point:h===1?1:0,el:v3(-.9,-.7,-.2),grip:h===1?.9:h===2?.04:go.out>0?.22:.8,along:h===1?1.7:.9,quick:30,fast:30}}}}}
   if(!on){arms.mesh.visible=false;return}
   k+=(big-k)*(1-Math.exp(-dt*14));arms.pose(dt,eye,Q.copy(cq).multiply(HALF),H,Math.tan(cam.fov*Math.PI/360),k);/* just loaded: not before all its joints have been in place once */if((arms.age=(arms.age||0)+1)<4)arms.mesh.visible=false}};
 return o}
