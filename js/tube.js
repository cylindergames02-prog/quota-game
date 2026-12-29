/* YouTube on the computer beside the board: songs that may not lie beside the game, played by YouTube itself. Everybody's browser runs YouTube's own player (the IFrame Player API)
   in a small window that stays in sight while something is on: that is their rule, and so are the adverts. Nothing is downloaded, stored or passed on: the game only tells the others which video
   is on and how far it has got. What comes out of that player cannot be led through the loudspeakers of the hall, but it can be as loud as they are from where one stands.
   Searching needs a key (YouTube Data API v3, free, about a hundred searches a day). Whoever has one pastes it into the search field once; it stays in his own browser and is never sent to the
   others: they ask the one whose shift it is. Without a key the same field opens the search on youtube.com, and a link pasted with Ctrl+V plays at once. */
import {clamp,KEY} from './core.js';
import {N} from './net.js';
const API='https://www.googleapis.com/youtube/v3/',MOST=30,ID=/^[\w-]{11}$/,tidy=(s,n=70)=>String(s??'').replace(/[\u0000-\u001f\u007f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
/** which video a link means, or null */
export const videoOf=s=>{const m=String(s||'').trim().match(/^(?:https?:\/\/)?(?:(?:www|m|music)\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})(?![\w-])/i);return m?m[1]:null};
const isKey=s=>/^AIza[\w-]{30,45}$/.test(s),plainText=s=>new DOMParser().parseFromString(String(s||''),'text/html').documentElement.textContent,secs=s=>{const m=String(s||'').match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);return m?(+m[1]||0)*86400+(+m[2]||0)*3600+(+m[3]||0)*60+(+m[4]||0):0};
/** C: deck (the songs), alone(): nobody else is here, choose(i): for everybody, no(text), log(text) */
export function makeTube(C){
 const{deck}=C,store=KEY+'-tube',by=new Map();let key='',mine=[],theirs=[],hostKey=false,was='',text='',typing=false,busy='',found=null,asked=0,free=0;
 // the player
 let yt=null,state='',cur='',synced=false,since=0,quiet=0,off=0,again=0,said=0,vol=-1,volT=0,paused=false,told='',box=null,spot='';
 try{const s=JSON.parse(localStorage.getItem(store)||'{}');if(isKey(s.key||''))key=s.key;if(Array.isArray(s.list))mine=s.list.map(e=>entry(...e)).filter(Boolean).slice(-MOST)}catch{}
 const keep=()=>{try{localStorage.setItem(store,JSON.stringify({key,list:mine.map(flat)}))}catch{}};
 function flat(e){return[e.tube,e.title,e.by,Math.round(e.s||0),e.sure?1:0]}
 /** one and the same thing for one and the same video, so that the deck finds what is on again when the list changes */
 function entry(id,title,who,s,sure){if(!ID.test(id||''))return null;let e=by.get(id);if(!e)by.set(id,e={tube:id,title:'',by:'',s:0,sure:false});e.title=tidy(title)||e.title||'Untitled';e.by=tidy(who,40)||e.by||'YouTube';s=clamp(+s||0,0,1e5);if(s&&(sure||!e.sure)){e.s=s;e.sure=!!sure}return e}
 const list=()=>N.lead?mine:theirs,show=()=>{deck.extra(list(),1);if(N.lead){keep();if(N.on)N.send('yl',mine.map(flat),!!key)}};
 const at=id=>deck.list.findIndex(e=>e.tube===id);
 /** into the list of the one whose shift it is, and on */
 const put=(...a)=>{const e=entry(...a);if(!e)return;const L=mine.filter(x=>x!==e);while(L.length>=MOST){const i=L.findIndex(x=>x!==deck.now);L.splice(i,1)}if(mine.includes(e))L.splice(mine.indexOf(e),0,e);else L.push(e);mine=L;show();C.choose(at(e.tube))};
 const drop=id=>{const e=by.get(id);if(!mine.includes(e))return;const on=deck.now===e;if(on)deck.set(-1,0,true);mine=mine.filter(x=>x!==e);show()};
 const get=async(what,q)=>{const r=await fetch(API+what+'?'+new URLSearchParams({...q,key})),j=await r.json().catch(()=>({}));if(!r.ok){const w=j.error?.errors?.[0]?.reason||j.error?.status||'';throw Error(/quota|rateLimit/i.test(w)?'YouTube has had enough searches for today. A link still works':/keyInvalid|badRequest|INVALID|forbidden|accessNotConfigured|refer|ipRefer|DENIED/i.test(w)?'YouTube does not accept this search key':'YouTube did not answer')}return j};
 const times=async ids=>{const j=await get('videos',{part:'contentDetails',id:ids.join()}),m={};for(const i of j.items||[])m[i.id]=secs(i.contentDetails?.duration);return m};
 const look=async q=>{const j=await get('search',{part:'snippet',type:'video',videoEmbeddable:'true',maxResults:'20',q}),L=(j.items||[]).filter(i=>ID.test(i.id?.videoId||'')),t=L.length?await times(L.map(i=>i.id.videoId)).catch(()=>({})):{};return L.map(i=>[i.id.videoId,tidy(plainText(i.snippet?.title)),tidy(plainText(i.snippet?.channelTitle),40),t[i.id.videoId]||0])};
 const results=(L,q)=>{found={q,list:(Array.isArray(L)?L:[]).slice(0,20).filter(e=>Array.isArray(e)&&ID.test(e[0])).map(e=>({tube:e[0],title:tidy(e[1])||'Untitled',by:tidy(e[2],40),s:clamp(+e[3]||0,0,1e5)}))}};
 const link=async id=>{busy='One moment';let t='',a='',s=0;try{const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+id));if(r.status===401||r.status===403){busy='';C.no('YouTube does not let this one be played anywhere else');return}if(r.status===400||r.status===404){busy='';C.no('YouTube does not know this video');return}const j=await r.json();t=j.title;a=j.author_name}catch{}if(key)try{s=(await times([id]))[id]||0}catch{}busy='';o.add({tube:id,title:t,by:a,s})};
 /** the player: made when the first video is chosen, not before; until then nothing here talks to YouTube */
 const make=()=>{if(state)return;state='load';box=document.getElementById('tube');const fail=()=>{state='fail';C.no('YouTube cannot be reached from here')},t=setTimeout(fail,20000),ready=()=>{const d=document.createElement('div');box.replaceChildren(d);
   yt=null;const p=new window.YT.Player(d,{width:'100%',height:'100%',playerVars:{playsinline:1,rel:0,disablekb:1,origin:location.origin},events:{onReady(){clearTimeout(t);yt=p;state='ready'},onError(e){const n=deck.now;if(!n?.tube||n.tube!==cur)return;const c=e.data;if(told!==cur){told=cur;C.no(c===101||c===150?'YouTube does not let this one be played anywhere else':c===100?'This video is gone':'YouTube cannot play this one here')}if(N.lead)[100,101,150].includes(c)?drop(cur):deck.set(-1,0,true)}}})};
  if(window.YT?.Player){ready();return}const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev?.();ready()};const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{clearTimeout(t);fail()};document.head.append(s)};
 /** an advert is running instead of what was asked for: its length is not the right one */
 const advert=n=>{const d=yt.getDuration?.()||0;return n.sure&&d>0&&Math.abs(d-n.s)>3};
 deck.tube={
  /** how far it has got. t: how far the deck thinks it has. Adverts come before some of it, and not for everybody: alone the game waits for them, with others it goes on and whoever was held up jumps in */
  at(n,t,dt){if(!yt||cur!==n.tube)return t+dt;const now=performance.now(),s=yt.getPlayerState?.(),wait=C.alone()&&now-since<9e4;if(s!==1||advert(n)){if(synced&&(off||=now)&&now-off>700){synced=false;since=now}return wait||synced?t:t+dt}off=0;
   const c=yt.getCurrentTime?.()||0;if(!synced){synced=true;since=now;if(Math.abs(c-t)>.8){yt.seekTo(t,true);quiet=now+1500}}if(!n.sure&&now-since>4000){const d=yt.getDuration?.()||0;if(d>1&&Math.abs(d-n.s)>1){n.s=d;if(N.lead)keep()}}return now<quiet?t+dt:c},
  over:n=>!!yt&&cur===n.tube&&synced&&yt.getPlayerState?.()===0||!!n.s&&n.sure&&deck.t>n.s+2.5,
  /** the one in charge says it is somewhere else */
  to(t,hard){const now=performance.now();if(!yt||!synced||now<quiet)return;if(Math.abs((yt.getCurrentTime?.()||0)-t)>(hard?.5:1.2)){yt.seekTo(t,true);quiet=now+1500}},
  /** every frame. v: how loud, 0 to 1 */
  play(on,n,v){const e=n?.tube?n:null,now=performance.now();if(e&&on&&!state)make();if(box)box.hidden=!e||!on||state!=='ready';document.body.classList.toggle('tubed',!!box&&!box.hidden);if(!yt)return;
   if(!e){if(cur){cur='';synced=false;yt.stopVideo()}return}if(!on){if(!paused){paused=true;yt.pauseVideo()}return}
   if(cur!==e.tube||deck.t<.05&&yt.getPlayerState?.()===0&&now>again){cur=e.tube;synced=paused=false;off=0;since=now;again=now+2500;vol=-1;yt.loadVideoById({videoId:cur,startSeconds:Math.round(deck.t*10)/10});yt.unMute?.()}
   else{const s=yt.getPlayerState?.();if(paused){paused=false;yt.playVideo()}else if((s===2||s===5)&&now>again){again=now+1500;yt.playVideo()}if(!synced&&now-since>12000&&said!==cur){said=cur;C.log('YouTube is showing something else first')}}
   const q=Math.round(clamp(v,0,1)*100);if(q!==vol&&now>volT){volT=now+120;vol=q;yt.setVolume(q)}}};
 /** the mouse is let go without the game stopping: for the buttons of YouTube, or to look for a link in another window */
 const loose=()=>{free=performance.now()+6e5;document.body.classList.add('mouse');if(document.pointerLockElement)document.exitPointerLock()};
 const o={get text(){return text},get typing(){return typing},set typing(v){typing=!!v},busy:()=>busy,get found(){return found},forget(){found=null},get shelf(){return list()},get key(){return!!key},/** can he search from here */get can(){return!!key||!N.lead&&hostKey},get on(){return!!deck.now?.tube},get loose(){return performance.now()<free},free:loose,
  /** the mouse is caught again */caught(){if(free){free=0;window.focus()}document.body.classList.remove('mouse')},
  noKey(){key='';show();C.log('The search key is forgotten')},
  add(e){N.lead?put(e.tube,e.title,e.by,e.s,!!e.s):N.tell(N.host,'ya',e.tube,e.title,e.by,e.s)},remove(e){N.lead?drop(e.tube):N.tell(N.host,'yx',e.tube)},
  /** what stands in the field, or what was pasted: a link, a key, or words to look for */
  async go(s=text){s=s.trim();typing=false;if(!s||busy)return;const id=videoOf(s);if(id){text='';return link(id)}if(isKey(s)){key=s;text='';show();C.log('The search key stays on this computer');return}
   if(!o.can){text=s;loose();window.open('https://www.youtube.com/results?search_query='+encodeURIComponent(s),'_blank');return}
   if(performance.now()-asked<1200)return;asked=performance.now();text=s;busy='Searching';if(!key){N.tell(N.host,'yq',s.slice(0,80));const t=asked;setTimeout(()=>{if(busy&&asked===t){busy='';C.no('Nobody answered')}},15000);return}
   try{results(await look(s.slice(0,80)),s)}catch(e){asked=0;C.no(e.message.startsWith('YouTube')?e.message:'YouTube did not answer')}busy=''},
  paste(s){s=String(s||'').trim().slice(0,300);if(videoOf(s)||isKey(s))return o.go(s);text=(text+s.replace(/\s+/g,' ')).slice(0,80);typing=true},
  /** a key was pressed while he types. True: it was meant for the field */
  type(e){if(!typing||e.ctrlKey&&!e.altKey||e.metaKey)return typing;if(e.key==='Enter')o.go();else if(e.key==='Escape'||e.key==='Tab')typing=false;else if(e.key==='Backspace')text=[...text].slice(0,-1).join('');else if([...e.key].length===1&&text.length<80)text+=e.key;else return true;e.preventDefault();return true},
  set text(v){text=String(v).slice(0,80)},
  /** what whoever comes in is told */tell:()=>[mine.map(flat),!!key],
  hear(L,k){if(N.lead||!Array.isArray(L))return;hostKey=!!k;theirs=L.slice(0,MOST).map(e=>Array.isArray(e)?entry(...e):null).filter(Boolean);show()},
  /** a few times a second: back among his own songs, or on somebody else's shift */
  step(){const w=!N.on?'':N.lead?'lead':'guest'+N.host;if(w===was)return;was=w;busy='';if(w[0]!=='g'){theirs=[];hostKey=false;show()}},
  /** changes when there is something new to draw */get sig(){return[text,typing,busy,found?found.q+found.list.length:'',list().map(e=>e.tube+(e.s|0)).join(),!!key,hostKey].join('~')},
  /** the window: in its corner, or where the frame on the glass is. YouTube wants it no smaller than 200 by 200 */
  place(r){if(!box||box.hidden)return;let s='';if(r){const w=Math.max(200,r[2]),h=Math.max(200,r[3]);s=[clamp(r[0]+r[2]/2-w/2,0,innerWidth-w),clamp(r[1]+r[3]/2-h/2,0,innerHeight-h),w,h].map(v=>Math.round(v)).join()}if(s===spot)return;spot=s;const[l,t,w,h]=s.split(',');Object.assign(box.style,s?{left:l+'px',top:t+'px',width:w+'px',height:h+'px',bottom:'auto'}:{left:'',top:'',width:'',height:'',bottom:''})},
  get player(){return{cur,synced,state}}};
 let last=0;const H=N.handlers;
 H.ya=(f,id,t,a,s)=>{if(N.lead)put(id,t,a,s,+s>0)};H.yx=(f,id)=>{if(N.lead&&typeof id==='string')drop(id)};H.yl=(f,L,k)=>{if(f===N.host)o.hear(L,k)};
 H.yq=async(f,q)=>{if(!N.lead||typeof q!=='string')return;if(!key||performance.now()-last<1000){N.tell(f,'yr','Ask again in a moment');return}last=performance.now();try{N.tell(f,'yr','',await look(q.slice(0,80)),q.slice(0,80))}catch(e){N.tell(f,'yr',e.message.startsWith('YouTube')?e.message:'YouTube did not answer')}};
 H.yr=(f,err,L,q)=>{if(f!==N.host||N.lead)return;busy='';err?C.no(tidy(err,90)):results(L,tidy(q,80))};
 show();return o}
