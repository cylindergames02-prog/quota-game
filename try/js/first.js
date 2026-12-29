/* The first round of a new worker: what to do next stands under the counter, and an arrow hangs over the place where it is done.
   It ends with the first purchase and never comes back, unless the shift starts over. What each one has done counts for that one only; the money counts for all. */
import {G,SET,UP,cost,missing,val,usd,saveSet} from './core.js';
import {N} from './net.js';
import * as K from './stock.js';
import {PX,RIM,btnPos,GH,BOARD} from './world.js';import {waiting} from './awards.js';
import {makeMark} from './crew.js';
const SAYS=['OPEN THIS','TAKE THIS','THROUGH HERE','POUR IT IN','PRESS THIS','UPGRADES','YOUR MONEY'];
export function makeFirst(C){
 const me=C.me,mark=makeMark(0,'THE OFFICE',SAYS,'#e0a81c'),o={on:false,now:''};let acc=9,crate=null,box=null,thrown=false,text='',carry=false,room=0,lid=0,near=false;
 const cheapest=()=>Math.min(...UP.filter(u=>cost(u)!=null&&!missing(u,G.S.lv).length).map(cost)),far=(x,z)=>Math.hypot(me.x-x,me.z-z);
 /** a small crate that can be opened from the floor: the nearest, those in front first */
 const find=()=>{let best=null,bd=1e9;for(const c of K.crates){if(c.ti||c.opened||c.auto||c.cont||c.y1>2.2||c.x>-1)continue;const dx=c.x-me.x,dz=c.z-me.z,d=Math.hypot(dx,dz);if(d>25)continue;const s=d+2*(1-(-Math.sin(me.yaw)*dx-Math.cos(me.yaw)*dz)/(d||1))+Math.max(0,c.y0-1)*1.5;if(s>=bd||K.above(c).length||!open(c))continue;bd=s;best=c}return best};
 /** is there room for somebody next to it? */
 const open=c=>{for(let i=0;i<8;i++){const a=i*Math.PI/4,x=c.x+Math.sin(a)*1.05,z=c.z+Math.cos(a)*1.05;if(Math.abs(z)>21.3)continue;let f=true;K.around(x-.32,x+.32,z-.32,z+.32,q=>{if(q.y1>.28&&q.y0<1.75)f=false});if(f)return true}return false};
 /** the crate the arrow stands over stays the same until it is open, gone, covered or far behind. While its lid comes off the arrow waits */
 const pick=()=>{if(crate?.opened&&!crate.empty&&lid++<15)return crate;lid=0;if(crate&&(!K.crates.has(crate)||crate.opened||crate.auto||K.above(crate).length||far(crate.x,crate.z)>26))crate=null;return crate||=find()};
 const has=q=>C.boxes.has(q)&&q.opened&&!q.cont&&q.n>0,full=()=>{if(box&&has(box)&&far(box.g.position.x,box.g.position.z)<16)return box;let b=null,bd=8;for(const q of C.boxes){if(!has(q))continue;const p=q.g.position,d=far(p.x,p.z);if(d<bd){bd=d;b=q}}return b};
 const use=C.touch?'the Use button':'E',thr=C.touch?'the Pour button':'the left button';
 const next=()=>{const n=C.held.length,cap=val('carry'),price=cheapest(),pay=G.S.cash+C.pitPay+waiting();box=full();if(me.x<-1.2)room=0;else if(me.x>-.2)room=1;if(n>=cap*.9||n&&room)carry=true;else if(!n)carry=false;
  if(G.S.cash>=price)return'buy';if(C.flush.t>0)return'wait';if(waiting()&&!n)return'collect';if(C.pitN>=val('depth')||C.pitU>0&&!n&&(!G.S.count||pay>=price||C.pitN>=val('depth')*.8))return'press';
  if(carry)return'throw';if(n||box&&(near=far(box.g.position.x,box.g.position.z)<(near?8:6)))return'fill';if(!box)pick();return G.S.count||box?'more':'open'};
 const W={
  open:()=>['Open a small crate',`Walk up to it and press ${use}`],
  fill:()=>['Fill your basket',`Look into the open crate and hold ${use}`],
  throw:()=>['Pour it into the sluice',`${!room?'Through the blue gate, up to the edge':'Right up to the edge'}, then hold ${thr}`],
  press:()=>['Press the red button','You are paid for what goes down, not for what you carry'],
  more:()=>['Bring more junk',`${usd(Math.ceil(cheapest()-G.S.cash))} short of your first upgrade`],
  collect:()=>['Collect your reward',`${usd(waiting())} for an achievement, at the board beside the gate`],
  buy:()=>['Buy your first upgrade',`Look at the board next to the gate and press ${use}`]};
 // it does not go away when somebody looks at the thing or walks up to it: one place, until that is done
 const show=s=>{const p=(x,y,z,k)=>mark.show({x,y,z},k),gate=()=>p(-.3,GH*.62,0,2),over=c=>c?p(c.x,c.y1,c.z,0):mark.hide();
  if(s==='open'||s==='more'||s==='fill'){if(box){const q=box.g.position;p(q.x,q.y+box.T.s[1]/2,q.z,1)}else over(pick())}
  else if(s==='throw')room?p(PX,RIM+.25,0,3):gate();
  else if(s==='press')room?p(btnPos.x,btnPos.y+.1,btnPos.z,4):gate();
  else if(s==='buy')room?gate():p(-.3,3.30,5.87,5);
  else if(s==='collect')room?p(BOARD.x+.1,BOARD.y+BOARD.h/2,BOARD.z[0],6):gate()};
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
