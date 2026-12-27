/* Working together: arms up to catch a crate, climbing up by the hands, a leg up or a hand down for a colleague,
   and junk passed on from basket to basket. */
import {THREE,clamp} from './core.js';
import * as K from './stock.js';
import {obst} from './world.js';
const V=new THREE.Vector3(),UPM=1.72;
/** how high something may be for you to pull yourself up on it, measured from your feet */
export const REACH=1.42;
export function makeTeam(C){
 const me=C.me,near=[];let look=0,seen=null;
 /** the highest thing to stand on at this spot, and whether there is room for a person on it */
 const top=(x,z,lo,hi)=>{let y=-9;K.around(x-.12,x+.12,z-.12,z+.12,c=>{if(!c.cont&&c.y1>lo&&c.y1<=hi)y=Math.max(y,c.y1)});for(const o of obst)if(x>o[0]-.05&&x<o[1]+.05&&z>o[4]-.05&&z<o[5]+.05&&o[3]>lo&&o[3]<=hi)y=Math.max(y,o[3]);return y},
  room=(x,y,z)=>{let ok=true;K.around(x-.24,x+.24,z-.24,z+.24,c=>{if(!c.cont&&c.y1>y+.05&&c.y0<y+UPM)ok=false});for(const o of obst)if(x>o[0]-.24&&x<o[1]+.24&&z>o[4]-.24&&z<o[5]+.24&&o[3]>y+.05&&o[2]<y+UPM)return false;return ok};
 const speed=b=>{const v=C.coop.other(b)?b.tv:b.b.linvel();return v?Math.hypot(v.x,v.y,v.z):0};
 const o={climb:null,up:0,hand:false,
  /** a crate in the air that nobody holds */
  aloft:b=>!b.cont&&b.b&&!b.fix&&!b.ride&&!b.hung&&!b.auto&&!b.held&&!b.inside&&b!==C.heldBox&&!C.mate(b)&&speed(b)>1.7,
  free:()=>!me.down&&!C.heldBox&&!C.held.length&&!C.cart.on&&!me.climb,
  /** one is on its way to me */
  coming(){if(--look>0)return seen;look=5;seen=null;if(!o.free())return null;for(const b of C.boxes){if(b.fix||!o.aloft(b))continue;const p=b.b.translation(),d=Math.hypot(p.x-me.x,p.z-me.z);if(d<5&&p.y>me.y-.2){seen=b;break}}return seen},
  arms(t=.9){if(!o.free())return false;C.broom.on=false;o.up=Math.max(o.up,t);return true},
  /** arms up: whatever comes within reach is caught */
  step(dt,hold){o.hand=hold.hand&&me.ground&&o.free()&&!C.broom.on;if(o.up<=0){if(o.up>-1)o.up-=dt;return}o.up-=dt;if(!o.free()){o.up=0;return}if(hold.lift)o.up=Math.max(o.up,.15);
   for(const b of C.boxes){if(b.fix||!o.aloft(b))continue;const p=b.b.translation(),r=.95+Math.min(b.T.s[0],1.4)/2;V.set(p.x-me.x,p.y-me.y-1.25,p.z-me.z);if(V.length()>r)continue;C.caughtBox(b,speed(b),V);o.up=0;return}},
  /** a colleague's computer says that it fell into my arms */
  land(b){if(o.up<=-.6||!o.free()||b.cont||!b.b||b.fix||b.ride||b.hung||b.auto||b.opened)return;const p=b.b.translation();V.set(p.x-me.x,p.y-me.y-1.25,p.z-me.z);if(V.length()>3.2)return;C.caughtBox(b,Math.max(1.8,speed(b)),V);o.up=0},
  /** the edge in front of me while I am in the air: up I go */
  ledge(dx,dz){if(me.climb||C.heldBox||C.cart.on||me.out||me.ground)return false;for(const s of[.42,.6]){const x=me.x+dx*s,z=me.z+dz*s,y=top(x,z,me.y+.28,me.y+REACH);if(y<0)continue;for(const k of[.12,.3,0]){const X=x+dx*k,Z=z+dz*k;if(Math.abs(top(X,Z,y-.06,y+.06)-y)<.07&&room(X,y,Z)&&X<-.35){o.go(X,y,Z);return true}}}return false},
  go(x,y,z,T){const h=Math.max(0,y-me.y);me.climb={x0:me.x,y0:me.y,z0:me.z,x,y,z,t:0,T:T||.24+.16*h};me.vx=me.vy=me.vz=0;C.play('grab',.4);C.play('step',.35,{r:.8,at:.1})},
  climbing(dt){const c=me.climb;if(!c)return false;c.t=Math.min(1,c.t+dt/c.T);const a=clamp(c.t/.72,0,1),b=clamp((c.t-.42)/.58,0,1),e=a*a*(3-2*a),f=b*b*(3-2*b);me.y=c.y0+(c.y-c.y0)*e;me.x=c.x0+(c.x-c.x0)*f;me.z=c.z0+(c.z-c.z0)*f;me.ground=false;if(c.t>=1){me.climb=null;me.ground=true;me.vy=0;C.play('step',.4)}return true},
  /** a colleague close by who holds out a hand: from below it is a leg up, from above it pulls */
  helper(){near.length=0;for(const w of C.coop.crew.values()){if(!(w.fl&512))continue;const d=Math.hypot(w.tx-me.x,w.tz-me.z),h=w.ty-me.y;if(Math.abs(h)<.5&&d<1.45)near.push([d,w,0]);else if(h>.7&&h<3.5&&d<2.4)near.push([d,w,1])}near.sort((a,b)=>a[0]-b[0]);return near[0]||null},
  /** jump with their help; true if it worked */
  helped(){const h=C.heldBox||C.cart.on?null:o.helper();if(!h)return false;const[,w,pull]=h;if(!pull){me.vy=8.7;me.ground=false;C.play('throw',.5,{r:.8})}else{const dx=me.x-w.tx,dz=me.z-w.tz,d=Math.hypot(dx,dz)||1;let at=null;for(const[r,a]of[[.62,0],[.62,.8],[.62,-.8],[.62,1.6],[.62,-1.6],[.62,3.1],[.3,0]]){const s=Math.sin(a),c=Math.cos(a),x=w.tx+(dx*c-dz*s)/d*r,z=w.tz+(dz*c+dx*s)/d*r;if(Math.abs(top(x,z,w.ty-.3,w.ty+.3)-w.ty)<.3&&room(x,w.ty,z)){at=[x,z];break}}if(!at)at=[w.tx,w.tz];o.go(at[0],w.ty,at[1],.45+.13*(w.ty-me.y))}C.coop.lifted(w,pull);return true},
  /** somebody next to me could use a hand */
  asked(){if(!C.coop.crew.size||!o.free()||o.hand)return null;for(const w of C.coop.crew.values()){const d=Math.hypot(w.tx-me.x,w.tz-me.z),h=me.y-w.ty;if(Math.abs(h)<.5?d<1.45&&o.high(w.tx,w.tz,w.ty):h>.7&&h<3.5&&d<2.4)return w}return null},
  /** is there anything to climb around here? */
  high(x,z,y){let h=false;K.around(x-1.3,x+1.3,z-1.3,z+1.3,c=>{if(!c.cont&&c.y1>y+1.5)h=true});return h}};
 return o}
