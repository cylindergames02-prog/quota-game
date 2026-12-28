/* Throwing something heavy out of the hips, and catching it: with both hands. The thing in the hands really goes this way (game.js, props.js), and whoever watches sees the body do it (crew.js). */
import {clamp} from './core.js';
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
/** how long until it leaves the hands. r: its weight as a part of what he can lift */
export const windUp=r=>.34+.16*clamp(r,0,1);
/** u: 0 he begins, 1 he lets go. w: how far it is drawn back, f: how far it is swung forward (faster and faster) */
export const swing=u=>{const q=clamp((u-.52)/.48,0,1),f=q*q;return{w:ss(0,.5,u)*(1-f),f}};
/** where it is then, seen from the place where he carries it: z forward, x to his right, y up, turn: with his shoulders. k: how much of it */
export const path=(u,k=1)=>{const{w,f}=swing(u);return{back:.24*w*k,z:.24*f*k,x:.18*w*k,y:(-.20*w+.26*f)*k,turn:-.5*w*k,tilt:.18*w*k}};
/** caught: how long until he stands firm again. r: its weight as a part of what he can lift */
export const settle=r=>.50+.25*clamp(r,0,1);
/** u: 0 it is in his hands, 1 he stands again. How deep it has pushed him down */
export const sink=u=>ss(0,.34,u)*(1-ss(.40,1,u));
/** where it is then, like path(). r: the heavier, the deeper */
export const give=(u,r,k=1)=>{const q=sink(u)*k*(.6+.4*r);return{back:.08*q,z:0,x:0,y:-.36*q,turn:0,tilt:.10*q}};

/** smoothly through a row of places: K is [[t, a, b, c, ...], ...], t rising. The faster it goes at a place, the straighter through it */
export const track=(K,t,out=[])=>{const n=K.length;let i=0;while(i<n-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),p=K[i-1]||a,q=K[i+2]||b,u2=u*u,u3=u2*u;for(let j=1;j<a.length;j++){const m0=i?(b[j]-p[j])/(b[0]-p[0])*h:0,m1=K[i+2]?(q[j]-a[j])/(q[0]-a[0])*h:0;out[j-1]=(2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b[j]+(u3-u2)*m1}return out};
/** One piece, thrown from below with the right hand. t: 0 he reaches into the basket, 1 it leaves the hand, up to 2 until the hand is back.
    Seen from the eyes: to the right, up, ahead; then how far the palm is turned up, how far the fingers point up, how tight the grip is */
export const LOB=[[0,.13,-.33,.45,-.9,-.2,.15],[.24,.16,-.31,.43,-.6,-.1,.8],[.64,.27,-.43,.20,.1,-.55,.85],[1,.11,-.10,.60,.75,.45,.55],[1.22,.05,.02,.60,.35,.85,.04],[1.55,.10,-.14,.48,-.2,.5,.12],[2,.17,-.36,.36,-.8,.1,.3]];
