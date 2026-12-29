/* What is too heavy for one: whoever takes hold of it first waits there, and when there are enough of them they lift it together.
   After that it belongs to none of them. It goes where they walk on average, and who steps sideways turns it.
   The one who was first (lead) has it in the hands as far as the computers are concerned; the others say every few moments where they want to go ('gp' in js/coop.js). */
import {THREE,clamp,mix} from './core.js';
import * as K from './stock.js';
import {obst,PX,PR} from './world.js';
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const SIDE=[[0,1],[1,0],[0,-1],[-1,0]],UP=new THREE.Vector3(0,1,0),Q=new THREE.Quaternion(),V=new THREE.Vector3(),OUT={left:[-1,0,0],right:[1,0,0],front:[0,0,1],back:[0,0,-1],top:[0,1,0]};
/** how long it takes until it is up */
export const RAISE=.95;
/** places to take hold: k = side*3 + (0 its middle, 1 and 2 beside it). Where one stands there, in which direction one looks (n), and how far from the middle of the side (off) */
export const spot=(s,k,P,A)=>{const[nx,nz]=SIDE[k/3|0],o=k%3,w=nx?s[2]:s[0],off=o?(o===1?-1:1)*clamp(w*.29,.30,.70):0,d=(nx?s[0]:s[2])/2+.52,x=nx*d+nz*off,z=nz*d-nx*off,c=Math.cos(A),n=Math.sin(A);return{x:P.x+x*c+z*n,z:P.z-x*n+z*c,nx:-(nx*c+nz*n),nz:-(-nx*n+nz*c),off}};
export const turnOf=q=>2*Math.atan2(q.y,q.w);
export function makeHaul(C){
 /** a crate at rest goes back into the stock and has no body then: it gets one again */
 const me=C.me,key=e=>e.nid||e.id,real=e=>{if(!e.b&&e.nid&&K.ids.get(e.nid)===e)K.promote(e);return!!e.b?.isValid()},at=e=>e.b.translation(),kg=e=>e.kind==='prop'?e.kg:C.weigh(e),need=e=>Math.max(1,Math.ceil(kg(e)/C.val('strength')-1e-6)),name=w=>w.g.userData.nm;
 /** is there room for somebody here, with the feet at height y? me0: whoever is already stuck in something may get out of it */
 const inside=(x,z,y,m,h,skip)=>{for(const o of obst)if(x>o[0]-m&&x<o[1]+m&&z>o[4]-m&&z<o[5]+m&&o[3]>y+.3&&o[2]<y+h)return true;let bad=false;K.around(x-m,x+m,z-m,z+m,c=>{if(c!==skip&&!c.cont&&c.y1>y+.3&&c.y0<y+h)bad=true});return bad},
  floor=(x,z,y,skip)=>{let f=0;K.around(x-.15,x+.15,z-.15,z+.15,c=>{if(c!==skip&&!c.cont&&c.y1<=y+.35)f=Math.max(f,c.y1)});for(const o of obst)if(x>o[0]-.1&&x<o[1]+.1&&z>o[4]-.1&&z<o[5]+.1&&o[3]<=y+.35)f=Math.max(f,o[3]);return f},
  stand=(s,y,e)=>!inside(s.x,s.z,y,.24,1.72,e)&&Math.abs(floor(s.x,s.z,y,e)-y)<.45&&Math.hypot(s.x-PX,s.z)>PR+.3;
 const o={need,key,
  /** the colleagues who have taken hold of it as well */
  mates:e=>{const id=key(e),L=[];for(const w of C.coop.crew.values())if(w.duo?.id===id&&!(w.fl&2048))L.push(w);return L},
  /** a colleague who stands there and waits for me */
  waits:e=>o.mates(e).find(w=>w.duo.lead&&!w.hold),
  enough:e=>need(e)<=1+C.coop.crew.size,
  /** the closest free place. The middle of a side is best, as long as somebody can stand on the other one */
  pick(e){const P=at(e),A=turnOf(e.b.rotation()),s=e.T.s,M=o.mates(e).map(w=>spot(s,w.duo.k,P,A));let best=-1,bd=9;for(let k=0;k<12;k++){const p=spot(s,k,P,A),d=Math.hypot(p.x-me.x,p.z-me.z);if(d>2.7||M.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.52)||!stand(p,me.y,e))continue;const far=stand(spot(s,(k+6)%12-k%3,P,A),me.y,e),v=d+(k%3?far?.6:0:far?0:.6);if(v<bd){bd=v;best=k}}return best},
  take(e){if(me.duo||C.lifted())return;if(C.held.length){C.no('Empty your basket first');return}if(e.nid)K.promote(e);const k=o.pick(e);if(k<0){C.no('There is no room to take hold of it');return}
   const M=o.mates(e);me.duo={e,id:key(e),k,lead:!M.some(w=>w.duo.lead),up:false,t:0,ready:0,away:0,lost:0,ix:0,iz:0};C.broom.on=false;C.play('grab',.4);C.play('crate',.2);me.dv-=.4;if(me.duo.lead)C.eyes.on('waitHold',e)},
  /** let go. The rest follows by itself: with too few hands it falls (js/game.js) */
  off(say){const d=me.duo;if(!d)return;me.duo=null;C.play('grab',.25,{r:.8});if(d.lead&&d.up&&C.inHands()===d.e)C.drop();if(say)C.no(say)},
  /** what the legs do. wx, wz: where the keys want to go, in metres per second */
  walk(dt,wx,wz){const d=me.duo,e=d.e;if(!real(e)){me.duo=null;return}d.ix=wx;d.iz=wz;if(!d.up){d.away=Math.hypot(wx,wz)>1?d.away+dt:0;if(d.away>.4){o.off();return}}
   const P=d.up&&d.lead?d.P:at(e),s=spot(e.T.s,d.k,P,d.up&&d.lead?d.A:turnOf(e.b.rotation())),dx=s.x-me.x,dz=s.z-me.z,l=Math.hypot(dx,dz);if(d.up&&(l>1.5||Math.abs(me.y-(d.y0??me.y))>1.1)){o.off('You have lost your grip');return}
   const v=Math.min(d.up?8:3,l*(d.lead&&d.up?40:14)),k=l>1e-4?v/l:0;me.vx=dx*k;me.vz=dz*k},
  load(){const d=me.duo;return 1-.45*Math.min(1,kg(d.e)/(C.val('strength')*(1+o.mates(d.e).length)))},
  step(dt){const d=me.duo;if(!d)return;const e=d.e,M=o.mates(e);d.t+=dt;if(!real(e)||me.down||me.sit||me.hang||me.out||e.ride||e.hung||e.auto||e.kind!=='prop'&&!C.boxes.has(e)){o.off();return}
   if(d.up&&d.lead){if(C.inHands()!==e){me.duo=null}return}
   if(!d.up){const p=spot(e.T.s,d.k,at(e),turnOf(e.b.rotation()));if(M.some(w=>{const q=spot(e.T.s,w.duo.k,at(e),turnOf(e.b.rotation()));return w.id<C.id()&&Math.hypot(q.x-p.x,q.z-p.z)<.52})){const k=o.pick(e);if(k<0){o.off();return}d.k=k}}
   // two began at the same moment: the one with the lower number was first
   if(d.lead&&M.some(w=>w.duo.lead&&(w.id<C.id()||w.hold===d.id)))d.lead=false;const L=M.find(w=>w.duo.lead);
   if(d.lead)hold(d,e);
   if(d.lead){if(1+M.length>=need(e)&&M.every(w=>{const s=spot(e.T.s,w.duo.k,at(e),turnOf(e.b.rotation()));return Math.hypot(w.tx-s.x,w.tz-s.z)<.45})){if((d.ready+=dt)>.35)o.raise()}else d.ready=0;return}
   if(!L){d.lost+=dt;if(d.up)o.off();else if(d.lost>.6&&!M.some(w=>w.id<C.id()))d.lead=true;return}d.lost=0;const up=L.hold===d.id;if(up&&!d.up){d.up=true;d.t=0;d.y0=me.y;heavy()}else if(!up&&d.up)o.off()},
  raise(){const d=me.duo,e=d.e;C.grab(e);if(C.inHands()!==e){o.off();return}const p=at(e),q=e.b.rotation();Object.assign(d,{up:true,t:0,A:turnOf(q),q0:new THREE.Quaternion(q.x,q.y,q.z,q.w),P:new THREE.Vector3(p.x,p.y,p.z),yb:p.y,v:new THREE.Vector3(),w:0,y0:me.y});d.A0=d.A;heavy();C.tick('together');C.eyes.on('together',e)},
  /** the lead only: where it is now; called once per physics step in place of carry() and props.pre() */
  pose(dt){const d=me.duo,e=d.e,s=e.T.s,M=o.mates(e),n=M.length+1,box=e.kind!=='prop';let vx=d.ix,vz=d.iz,tq=0,rr=0,y=me.y;const push=(k,ix,iz)=>{const p=spot(s,k,d.P,d.A),x=p.x-d.P.x,z=p.z-d.P.z;tq+=z*ix-x*iz;rr+=x*x+z*z};push(d.k,vx,vz);for(const w of M){vx+=w.duo.ix;vz+=w.duo.iz;y+=w.ty;push(w.duo.k,w.duo.ix,w.duo.iz)}
   const go=ss(RAISE*.7,RAISE*1.2,d.t),k=1-Math.exp(-dt*6);d.v.x+=(vx/n*go-d.v.x)*k;d.v.z+=(vz/n*go-d.v.z)*k;d.w+=(clamp(tq/rr,-1.6,1.6)*go-d.w)*k;
   // nobody is dragged into a wall, and neither is the crate; if it does not go all at once, then as much of it as goes
   const holders=[[d.k,me.y],...M.map(w=>[w.duo.k,w.ty])],y1=d.P.y-s[1]/2,hull=(X,Z,A)=>{const c=Math.cos(A),q=Math.sin(A),L=[];for(let i=-1;i<=1;i+=.5)for(let j=-1;j<=1;j+=.5)if(Math.abs(i)===1||Math.abs(j)===1){const x=i*(s[0]/2-.06),z=j*(s[2]/2-.06);L.push([X+x*c+z*q,Z-x*q+z*c])}return L},P0=hull(d.P.x,d.P.z,d.A),was=P0.map(p=>inside(p[0],p[1],y1-.2,.04,s[1]+.1,e)),H0=holders.map(([k,y])=>inside(spot(s,k,d.P,d.A).x,spot(s,k,d.P,d.A).z,y,.2,1.7,e));
   const ok=(x,z,w)=>{const X=d.P.x+x*dt,Z=d.P.z+z*dt,A=d.A+w*dt;if(hull(X,Z,A).some((p,i)=>!was[i]&&inside(p[0],p[1],y1-.2,.04,s[1]+.1,e)))return false;return!holders.some(([k,y],i)=>{const p=spot(s,k,{x:X,z:Z},A);return!H0[i]&&inside(p.x,p.z,y,.2,1.7,e)})};
   let mv=null;for(const[a,b,c]of[[1,1,1],[1,1,0],[1,0,0],[0,1,0],[0,0,1]])if((a&&d.v.x||b&&d.v.z||c&&d.w)&&ok(d.v.x*a,d.v.z*b,d.w*c)){mv=[a,b,c];break}if(mv){d.v.x*=mv[0];d.v.z*=mv[1];d.w*=mv[2]}else{d.v.x=d.v.z=d.w=0}
   d.P.x+=d.v.x*dt;d.P.z+=d.v.z*dt;d.A+=d.w*dt;
   // poured out over the free side, not into anybody's lap
   Q.setFromAxisAngle(UP,d.A-d.A0).multiply(d.q0);let e1=0;if(box&&e.opened){const use=C.pouring()||M.some(w=>w.duo.use);e.pour=clamp((e.pour||0)+dt*(use?1.05:-2.4),0,1);e1=e.pour*e.pour*(3-2*e.pour);const out=OUT[e.op]||OUT.top;if(e.op==='top'||!OUT[e.op]){const p=spot(s,d.k,d.P,d.A);V.set(p.nx,0,p.nz);Q.premultiply(TQ.setFromAxisAngle(V,2.45*e1))}else{V.set(...out).applyQuaternion(Q).cross(UP).negate().normalize();Q.premultiply(TQ.setFromAxisAngle(V,mix(-.3,1.75,e1)))}}
   const M3=2*(Q.x*Q.y+Q.w*Q.z),M4=1-2*(Q.x*Q.x+Q.z*Q.z),M5=2*(Q.y*Q.z-Q.w*Q.x),hh=(Math.abs(M3)*s[0]+Math.abs(M4)*s[1]+Math.abs(M5)*s[2])/2,want=y/n+/* low enough to look over it */Math.max(hh+.12,Math.min(.98,1.46-hh))+.45*e1;d.yb+=(want-d.yb)*(1-Math.exp(-dt*7));const u=ss(0,1,d.t/RAISE);d.P.y=d.t<RAISE*1.5?mix(d.y1??=at(e).y,d.yb,u):d.yb;
   const sw=me.swung(e,dt,.7);V.copy(d.P);if(sw)V.add(sw.p);e.hv.subVectors(V,e.at).divideScalar(dt).clampLength(0,9);e.at.addScaledVector(e.hv,dt);if(e.pour>0||e1>0||box&&e.opened)e.hq.rotateTowards(Q,dt*2.5);else e.hq.copy(Q);/* set down as it is turned, see dropBox */if(!e.opened)e.hy=turnOf(e.hq)-me.yaw;e.b.setNextKinematicTranslation(e.at);e.b.setNextKinematicRotation(e.hq)},
  /** what the picture says */
  hint(k,sp){const d=me.duo,e=d.e;if(d.up)return d.lead?null:k('F')+'Let go';const n=need(e),m=1+o.mates(e).length;return(m>=n?'Up it goes':n===2?'Waiting for a second pair of hands':`${m} of ${n} pairs of hands`)+sp+k('F')+'Let go'}};
 /** hands on it: it does not slide away when somebody bumps into it. Only down, should there be nothing under it any more */
 const hold=(d,e)=>{if(e.fix)return;const v=e.b.linvel(),p=at(e),q=e.b.rotation();if(!d.hx){if(Math.hypot(v.x,v.z)>1.5)return;if(e.nid)C.coop.claimBox(e);else C.coop.claim(e);d.hx={x:p.x,z:p.z,q:{x:q.x,y:q.y,z:q.z,w:q.w}}}if(e.own!==C.id()){d.hx=null;return}e.b.setTranslation({x:d.hx.x,y:p.y,z:d.hx.z},true);e.b.setRotation(d.hx.q,true);e.b.setLinvel({x:0,y:Math.min(0,v.y),z:0},true);e.b.setAngvel({x:0,y:0,z:0},true)};
 const TQ=new THREE.Quaternion(),heavy=()=>{me.dv-=1.6;me.shake=Math.max(me.shake,.03);C.play('crate',.45,{r:.8});C.play('breath',.3,{wet:.04})};
 return Object.assign(o,{spot,turnOf})}
