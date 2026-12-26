/* The first round of a new worker: what to do next stands under the counter, and an arrow hangs over the place where it is done.
   It ends with the first purchase and never comes back, unless the shift starts over. What each one has done counts for that one only; the money counts for all. */
import {G,SET,UP,cost,missing,val,usd,saveSet} from './core.js';
import {N} from './net.js';
import * as K from './stock.js';
import {PX,RIM,btnPos,GH,BOARD} from './world.js';import {waiting} from './awards.js';
import {makeMark} from './crew.js';
const SAYS=['OPEN THIS','TAKE THIS','THROUGH HERE','THROW IT IN','PRESS THIS','UPGRADES','YOUR MONEY'];
export function makeFirst(C){
 const me=C.me,mark=makeMark(0,'THE OFFICE',SAYS,'#e0a81c'),o={on:false,now:''};let acc=9,crate=null,box=null,thrown=false,text='',carry=false,t0=0;
 const cheapest=()=>Math.min(...UP.filter(u=>cost(u)!=null&&!missing(u,G.S.lv).length).map(cost)),far=(x,z)=>Math.hypot(me.x-x,me.z-z);
 /** a small crate that can be opened from the floor: the nearest, those in front first */
 const find=()=>{let best=null,bd=1e9;for(const c of K.crates){if(c.ti||c.opened||c.auto||c.cont||c.y1>2.2||c.x>-1)continue;const dx=c.x-me.x,dz=c.z-me.z,d=Math.hypot(dx,dz);if(d>25)continue;const s=d+2*(1-(-Math.sin(me.yaw)*dx-Math.cos(me.yaw)*dz)/(d||1))+Math.max(0,c.y0-1)*1.5-(c===crate?1.5:0);if(s>=bd||K.above(c).length||!open(c))continue;bd=s;best=c}return best};
 /** is there room for somebody next to it? */
 const open=c=>{for(let i=0;i<8;i++){const a=i*Math.PI/4,x=c.x+Math.sin(a)*1.05,z=c.z+Math.cos(a)*1.05;if(Math.abs(z)>21.3)continue;let f=true;K.around(x-.32,x+.32,z-.32,z+.32,q=>{if(q.y1>.28&&q.y0<1.75)f=false});if(f)return true}return false};
 const full=()=>{let b=null,bd=9;for(const q of C.boxes){if(!q.opened||q.cont||!(q.n>0))continue;const p=q.g.position,d=far(p.x,p.z);if(d<bd){bd=d;b=q}}return b};
 const use=C.touch?'the Use button':'E',thr=C.touch?'the Throw button':'the left button';
 const next=()=>{const n=C.held.length,cap=val('carry'),price=cheapest(),pay=G.S.cash+C.pitU+waiting();box=full();if(n>=cap*.9)carry=true;else if(!n)carry=false;
  if(G.S.cash>=price)return'buy';if(C.flush.t>0)return'wait';if(waiting()&&!n)return'collect';if(C.pitN>=val('depth')||C.pitU>0&&!n&&(!G.S.count||pay>=price||C.pitN>=val('depth')*.8))return'press';
  if(n&&(carry||me.x>-.5))return'throw';if(!crate||crate.opened||crate.auto||K.above(crate).length)crate=null;if(n||box&&far(box.g.position.x,box.g.position.z)<6)return'fill';crate=find();return G.S.count?'more':'open'};
 const W={
  open:()=>['Open a small crate',`Walk up to it and press ${use}`],
  fill:()=>['Fill your basket',`Look into the open crate and hold ${use}`],
  throw:()=>['Throw it into the sluice',`${me.x<0?'Through the blue gate':'Look at the hole'}, then hold ${thr}`],
  press:()=>['Press the red button','You are paid for what goes down, not for what you carry'],
  more:()=>['Bring more junk',`${usd(Math.ceil(cheapest()-G.S.cash))} short of your first upgrade`],
  collect:()=>['Collect your reward',`${usd(waiting())} for an achievement, at the board beside the gate`],
  buy:()=>['Buy your first upgrade',`Look at the board next to the gate and press ${use}`]};
 const show=s=>{const p=(x,y,z,k,e)=>mark.show({x,y,z},k,e);
  if((s==='open'||s==='more')&&crate){if(C.target!==crate)return p(crate.x,crate.y1,crate.z,0)}
  else if(s==='fill'){const b=box;if(b&&far(b.g.position.x,b.g.position.z)>1.9)return p(b.g.position.x,b.g.position.y+b.T.s[1]/2,b.g.position.z,1);if(!b&&(crate||=find())&&C.target!==crate)return p(crate.x,crate.y1,crate.z,0)}
  else if(s==='throw'){if(me.x<-.6)return p(-.3,GH*.62,0,2);if(far(PX,0)>3.6)return p(PX,RIM+.25,0,3)}
  else if(s==='press'){if(C.target?.kind!=='flush')return me.x<-.6?p(-.3,GH*.62,0,2):p(btnPos.x,btnPos.y+.1,btnPos.z,4)}
  else if(s==='buy'){if(C.target?.kind!=='shop')return me.x>0?p(-.3,GH*.62,0,2):p(-.3,2.9,5.87,5)}
  else if(s==='collect'){if(C.target?.kind!=='award')return me.x<-.6?p(-.3,GH*.62,0,2):p(BOARD.x+.1,BOARD.y+BOARD.h/2,BOARD.z[0],6)}
  mark.hide()};
 const end=()=>{o.on=false;o.now='';text='';mark.hide();if(!SET.known){SET.known=1;saveSet()}};
 return Object.assign(o,{mark,
  /** the lines under the counter, or nothing */
  text:()=>o.on?text:'',
  threw(){thrown=true},
  /** another shift, or this one from the beginning */
  begin(again){if(again)SET.known=0;o.on=!SET.known;thrown=false;crate=box=null;carry=false;acc=9;if(!o.on)mark.hide()},
  step(dt){if(!o.on)return;if((acc+=dt)<.2)return;acc=0;const lv=UP.some(u=>G.S.lv[u.key]>0);
   // whoever joins a team that already has something learns only how to get junk into the hole
   if(lv&&(!N.guest||thrown)||G.S.count>5000&&!N.guest){end();return}let s=next();if(lv&&(s==='buy'||s==='press'||s==='more'))s='open';if(s!=='wait')o.now=s;if(s==='wait'){mark.hide();return}const[a,b]=W[s]();text=`<b>${a}</b><span>${b}</span>`;show(s)},
  draw(dt,cam){if(o.on||mark.on)mark.draw(dt,cam)}})}
