/* There is one announcer and one microphone: what he says and when. The rules, so that he neither talks without end nor swallows his own words:
   1. A sentence that has begun is finished. Text and voice belong together, and nothing writes over them. Only two things cut in (k 3): the telephone that
      somebody has just answered, and somebody at the paging microphone.
   2. Important things (k 2) wait in line, two at most, one of a kind, and not longer than STALE: after that they are old news.
   3. Remarks (k 1) and small talk (k 0) never wait. While he is speaking, or has only just stopped, they are dropped, and may come up another time.
   4. The more he has talked lately, the less he remarks: SHARE of the last SPAN seconds. However fast things happen, he picks one of them. */
import {speak,hangUp} from './sound.js';
import {idOf,unsaid} from './lines.js';
export const SPAN=90,SHARE=[.15,.27],STALE=36,LINE=2,GAP=1.1,WIDE=118;
/** a long line stands on the screen piece by piece, while he says it: cut where he would take a breath, into pieces of about the same length */
export const pieces=s=>{const n=Math.ceil(s.length/WIDE),at=[...s.matchAll(/[.?!,:] /g)].map(m=>[m.index+2,m[0]!==', '?14:0]),cut=[0];for(let i=1;i<n;i++){const want=s.length*i/n;let b=null,d=1e9;for(const[p,good]of at){const e=Math.abs(p-want)-good;if(p>cut.at(-1)+24&&s.length-p>24&&e<d){d=e;b=p}}if(b)cut.push(b)}return cut.map((a,i)=>s.slice(a,cut[i+1]))};
/** C: el: where the words stand; at(id): which loudspeaker ('spot', true: at the ear); live(): somebody is at the microphone; ring(): the telephone rings */
export function makeVoice(C){
 const Q=[],told=[],talk=C.speak||speak,shut=C.hangUp||hangUp,now=C.now||(()=>performance.now()/1000);let end=0,k0=-1,on=false,quiet=0,rest=0,cur=null,from=0,parts=[],seen=-1,then=null;
 const group=s=>(idOf(s)||'').replace(/-\d+$/,''),off=()=>{on=false;then=null;C.el.style.opacity=0;quiet=0},
  /* the piece he is saying now */
  show=()=>{if(parts.length<2)return;const f=(now()-from)/Math.max(.1,end-from-.9);let i=0;while(i<parts.length-1&&f>=parts[i][1])i++;if(i!==seen){seen=i;for(const[j,p]of parts.entries())p[0].hidden=j!==i}};
 /** how much of the last while he has been talking */
 const share=()=>{const t=now();while(told.length&&t-told[0][1]>SPAN)told.shift();let n=0;for(const[a,b]of told)n+=Math.max(0,Math.min(b,t)-Math.max(a,t-SPAN));return n/SPAN};
 const begin=(s,k,spot,next,cont)=>{const id=idOf(s),w=C.at(id,spot),t=now();on=true;k0=k;cur=s;quiet=0;then=next?{s:next,spot}:null;{let n=0;parts=pieces(s).map(x=>{const e=document.createElement('span');e.textContent=x;return[e,(n+=x.length)/s.length]});seen=-1;for(const[i,p]of parts.entries())p[0].hidden=i>0;C.el.firstChild.replaceChildren(...parts.map(p=>p[0]))}C.el.style.opacity=1;
  const me=told[told.push([t,0])-1],d=talk(id,s,w,w===true&&/^rage/.test(id),late=>{if(cur===s&&on){from+=late;end+=late;me[1]+=late}},{more:!!next,cont:!!cont});from=t+(cont?.2:.5);end=me[1]=t+d;rest=2.2+d*.35;return true};
 const stop=()=>{if(!on)return;shut();if(told.length)told.at(-1)[1]=now();off()};
 const o={share,queue:Q,get text(){return on?cur:null},
  /** seconds until he has finished */
  get left(){return on?Math.max(0,end-now()):0},/** how important what he is saying is, or -1 */get level(){return on?k0:-1},/** for how long nobody has said anything */get quiet(){return on?0:quiet},
  /** k: 0 small talk, 1 a remark, 2 important, 3 cuts in. True if it is said, now or in a moment. next (with 3 only): a second line, said without hanging up in between */
  say(s,k=1,spot,next){
   if(k>2){if(on&&k0>2)return false;stop();return begin(s,k,spot,next)}
   const live=C.live(),g=group(s);
   if(k===2){if(!on&&!live&&!Q.length&&(quiet>=GAP||!told.length))return begin(s,k,spot);if(Q.length>=LINE||g&&(Q.some(q=>q.g===g)||on&&group(cur)===g)){unsaid(s);return false}Q.push({s,g,spot,t:now()});return true}
   if(on||live||Q.length||told.length&&quiet<(k?rest:rest*2)||share()>SHARE[k]||C.ring()&&!/^(phone|call)/.test(g)){unsaid(s);return false}
   return begin(s,k,spot)},
  /** every frame */
  step(dt){if(on){if(C.live()&&k0<3){const s=cur,k=k0;stop();if(k===2&&Q.length<LINE)Q.unshift({s,g:group(s),t:now()})}else if(now()>=end){if(then){const n=then;begin(n.s,k0,n.spot,null,true)}else off()}else show()}else quiet+=dt;
   while(Q.length&&now()-Q[0].t>STALE)unsaid(Q.shift().s);
   if(!on&&Q.length&&quiet>=GAP&&!C.live()){const q=Q.shift();begin(q.s,2,q.spot)}},
  /** another shift, or back to the menu */
  clear(){Q.length=0;stop();told.length=0}};
 return o}
