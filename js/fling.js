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
