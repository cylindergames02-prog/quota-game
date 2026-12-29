/* What plays the songs of the radio (js/music.js) and the programmes on the screens in the hall (js/tv.js): a list, what is on, and how far it has got. The computer in
   charge says what is on, so that everybody hears and sees the same. A song or a film is a file in assets/; the lists are assets/music.json and assets/tv.json:
   [{"file":"song_hold.mp3","title":"Please Hold","by":"The Waiting Room"}, ...]. Whoever wants another song puts the file there and adds a line. */
import {clamp} from './core.js';
import {speakers} from './sound.js';
/** C: key 0 radio, 1 screens; own: programmes that need no file; json: the list; media(): makes the element that plays; blob: fetch the whole file first; lead(), ask(key,i), tell(key,i,t), changed() */
export function makeDeck(C){
 const el=C.media(),own=C.own||[];let loaded=false,want=null,file=null,out,off=0,said=0,url=null,more=[[],[]],line=null;
 const o={el,list:[...own],/** what is on (-1: nothing), and for how many seconds */i:0,t:0,/** has been bought */live:false,
  get now(){return o.live?o.list[o.i]||null:null},
  /** the next one down the list (d 1) or up (d -1); after the last comes silence */
  turn(d=1){const n=o.list.length+1,i=(o.i+1+d+n)%n-1;C.lead()?o.set(i,0,true):C.ask(C.key,i)},
  set(i,t=0,loud){i=clamp(i|0,-1,loaded?o.list.length-1:99);const same=i===o.i;o.i=i;o.t=Math.max(0,+t||0);if(o.now?.tube){if(same)o.tube?.to(o.t,loud)}else if(!same||loud)want=o.t;else if(playing()&&Math.abs(el.currentTime-o.t)>.8)want=o.t;if(loud)C.tell(C.key,o.i,o.t);if(!same)C.changed(loud)},
  /** how long it is, if anybody knows */
  long:()=>{const n=o.now;return n?n.s||(file===(n.file||n.url)&&Number.isFinite(el.duration)&&el.duration>1?n.s=el.duration:0):0},
  /** songs or films that are only there today: k 0 one's own (js/own.js), 1 from YouTube (js/tube.js, which also puts its player here: tube). url: played from there; live: what plays comes in through wire(), as a sound, and pic, a player with the picture */
  extra(L,k=0){const on=o.list[o.i];for(const e of more.flat()){const i=o.list.indexOf(e);if(i>=0)o.list.splice(i,1)}more[k]=[...L];o.list.push(...more[1],...more[0]);if(!loaded)return;const i=on?o.list.indexOf(on):-1;/* what is on stays on, wherever it stands in the list now */if(i>=0&&i!==o.i){o.i=i;C.changed();if(C.lead())C.tell(C.key,o.i,o.t)}else if(o.i>=o.list.length){o.i=-1;C.changed()}},pic:null,wire(node){line?.off();line=speakers(node,C.outs)},/** what it plays, before it is made louder or quieter */get src(){return out?.src},
  /** every step of the world */
  step(dt){if(!o.now)return;const T=o.now.tube?o.tube:null;o.t=T?T.at(o.now,o.t,dt):playing()&&want==null?el.currentTime:o.t+dt;const s=o.long();if(T?T.over(o.now):want==null&&el.ended&&file===(o.now.file||o.now.url)||s&&o.t>=s+.4){o.i=(o.i+1)%o.list.length;o.t=want=0;C.changed();if(C.lead())C.tell(C.key,o.i,0)}
   if(C.lead()&&(said-=dt)<=0){said=5;C.tell(C.key,o.i,o.t)}},
  /** every frame. on: the world is running; places: [[volume, left or right, highs above this are lost], ...], one for each loudspeaker */
  play(on,places){const n=o.now,f=on&&(n?.file||n?.url)||null;
   if(f!==file&&f){file=f;want=o.t;el.pause();el.removeAttribute('src');el.load();/* or the old song goes on until the new one is here */if(url)URL.revokeObjectURL(url);url=null;if(n.url)el.src=f;else if(C.blob)fetch('assets/'+f).then(r=>r.ok?r.blob():Promise.reject(r.status)).then(b=>{if(file===f)el.src=url=URL.createObjectURL(b)}).catch(()=>{});else el.src='assets/'+f}
   o.tube?.play(on,n,n?.tube?Math.hypot(...places.map(p=>p[0])):0);if(line)places.forEach((p,k)=>line(k,on&&n?.live?p[0]:0,p[1],p[2]));
   if(!f){if(!el.paused){el.pause();want=o.t}return}
   if(want!=null&&el.readyState>0){/* not where it was to begin, but where it is by now: loading takes a while */if(Math.abs(el.currentTime-o.t)>.25)el.currentTime=o.t;want=null}
   if(el.paused&&!el.ended&&el.src&&performance.now()>off){off=performance.now()+700;el.play().catch(()=>{})}
   out??=speakers(el,C.outs);if(out)places.forEach((p,k)=>out(k,...p))}};
 const playing=()=>file&&file===(o.now?.file||o.now?.url)&&!el.paused&&el.readyState>2;
 o.ready=fetch('assets/'+C.json).then(r=>r.ok?r.json():[]).catch(()=>[]).then(L=>{const m=[...more];o.extra([]);o.extra([],1);for(const q of Array.isArray(L)?L:[])if(/^[\w.-]+$/.test(q?.file||''))o.list.push({file:q.file,title:String(q.title||q.file).slice(0,40),by:String(q.by||'').slice(0,40),s:+q.s||0});o.extra(m[0]);o.extra(m[1],1);loaded=true;if(o.i>=o.list.length)o.i=0});
 return o}
