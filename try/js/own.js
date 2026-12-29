/* Songs and films from the computer of the one whose shift it is (the host, or whoever plays alone). He picks the files at the computer beside the board (js/pc.js). They are never
   sent anywhere and never stored: his browser plays them straight from his disk. The others get what is playing as it plays, like a telephone call, straight from his browser to
   theirs (WebRTC): two sounds and one picture as small as the screens in the hall are drawn anyway. After the page has been loaded again he has to pick them again: a browser
   forgets the files of a page. The two sides find each other through the messages of the game (js/net.js), so it needs no server of its own. */
import {clamp} from './core.js';
import {N,ICE} from './net.js';
import {horn} from './sound.js';
const MOST=200,name=s=>String(s??'').replace(/\.[a-z0-9]{2,5}$/i,'').replace(/[_\s]+/g,' ').replace(/[^\p{L}\p{N} .,!?&()'+-]/gu,'').trim().slice(0,40)||'Untitled';
/** good sound for music, not the kind for speech */
const hifi=s=>s.replace(/(a=fmtp:\d+ [^\r\n]*useinbandfec=1)/g,'$1;stereo=1;sprop-stereo=1;maxaveragebitrate=160000');
/** C: decks [songs, films], tv, no(text), log(text), eyes(k): somebody has added some */
export function makeOwn(C){
 const{decks}=C,mine=[[],[]],lines=new Map(),dest=[],gate=[],linked=[];let busy='',open=0,cast=null,sent='',wait=0;
 const clear=()=>{for(const id of[...lines.keys()])hang(id)},hang=id=>{const l=lines.get(id);if(!l)return;lines.delete(id);l.pc.onconnectionstatechange=l.pc.ontrack=l.pc.onicecandidate=null;try{l.pc.close()}catch{}},
  lists=()=>mine.map(L=>L.map(e=>[e.title,Math.round((e.s||0)*10)/10])),live=k=>!!decks[k].now?.url,
  show=()=>{decks.forEach((d,k)=>d.extra(mine[k]));if(N.on&&N.lead)N.send('ol',...lists())};
 /** can this browser play it, and how long is it */
 const probe=(f,k)=>new Promise(r=>{const url=URL.createObjectURL(f),v=document.createElement('video'),end=e=>{clearTimeout(t);v.onloadedmetadata=v.onerror=null;v.removeAttribute('src');v.load();if(!e)URL.revokeObjectURL(url);r(e)},t=setTimeout(()=>end(null),15000);v.preload='metadata';v.muted=true;
  v.onloadedmetadata=()=>end(k&&!v.videoWidth?null:{title:name(f.name),by:'From this computer',url,s:Number.isFinite(v.duration)?v.duration:0,own:true,sound:!!k});v.onerror=()=>end(null);v.src=url});
 const o={get list(){return mine},lines,/** may he bring his own? Only the one whose shift it is */can:()=>N.lead,busy:()=>busy,/** the window with his files is open: the mouse is free meanwhile, the game goes on */get picking(){return performance.now()<open},
  /** ask for files. k: 0 songs, 1 films */
  add(k){if(busy||!o.can())return;const i=document.createElement('input');i.type='file';i.multiple=true;i.accept=k?'video/*,.mp4,.webm,.m4v,.mov':'audio/*,.mp3,.m4a,.ogg,.opus,.flac,.wav';i.onchange=()=>{open=performance.now()+1500;o.take(k,[...i.files])};i.oncancel=()=>{open=performance.now()+1500};open=performance.now()+6e5;i.click()},
  async take(k,files){files=files.slice(0,MOST-mine[k].length);if(!files.length)return 0;const bad=[];let n=0;busy='One moment';for(const f of files){const e=await probe(f,k);if(e){mine[k].push(e);n++}else bad.push(f.name)}busy='';show();if(n){C.log(k?n>1?`${n} films added`:'One film added':n>1?`${n} songs added`:'One song added');C.eyes(k)}if(bad.length)C.no(`${bad.length>1?bad.length+' files':name(bad[0])} cannot be played here. ${k?'Try mp4 or webm':'Try mp3'}`);return n},
  remove(k,e){const d=decks[k],i=mine[k].indexOf(e);if(i<0)return;const was=d.now;mine[k].splice(i,1);show();if(was===e)d.set(-1,0,true);else if(was){const j=d.list.indexOf(was);if(j!==d.i)d.set(j,d.t,true)}setTimeout(()=>URL.revokeObjectURL(e.url),2000)},
  /** what the others see in their lists */
  lists,hear(L){if(N.lead||!Array.isArray(L))return;decks.forEach((d,k)=>d.extra((Array.isArray(L[k])?L[k]:[]).slice(0,MOST).map(e=>({title:name(e?.[0]),by:'From the host',s:clamp(+e?.[1]||0,0,1e5),live:true,sound:!!k}))))},
  /** the screens have to be painted even if nobody here looks at them */
  get airs(){return lines.size>0&&live(1)},
  /** a few times a second */
  step(dt){if((wait-=dt)>0)return;wait=.25;const now=!N.on?'':N.lead?'lead':'guest'+N.host;if(now!==sent){if(sent)clear();sent=now;/* back among his own, or somebody else's shift */if(now[0]!=='g')show()}
   const ctx=horn.ctx();if(now!=='lead'||!ctx)return;for(const id of lines.keys())if(!N.names.has(id))hang(id);
   if(dest[0])gate.forEach((g,k)=>{const v=live(k)?1:0;if(g.v!==v){g.v=v;g.gain.setTargetAtTime(v,ctx.currentTime,.05)}});
   if(!live(0)&&!live(1))return;if(!dest[0])for(const k of[0,1]){dest[k]=ctx.createMediaStreamDestination();gate[k]=ctx.createGain();gate[k].gain.value=0;gate[k].connect(dest[k])}
   for(const k of[0,1])if(!linked[k]&&decks[k].src){decks[k].src.connect(gate[k]);linked[k]=true}
   for(const id of N.names.keys())if(id!==N.id){const l=lines.get(id);if(!l||l.dead&&performance.now()>l.dead)ring(id)}}};
 const wire=id=>{hang(id);const l={pc:new RTCPeerConnection(window.PEER_OPTS?.config||{iceServers:ICE}),ice:[]};lines.set(id,l);l.pc.onicecandidate=e=>{if(e.candidate)N.tell(id,'rt','i',e.candidate.toJSON())};l.pc.onconnectionstatechange=()=>{const s=l.pc.connectionState;if(s==='failed'||s==='closed')l.dead??=performance.now()+4000};return l};
 const ring=async id=>{const l=wire(id),{pc}=l;try{cast??=C.tv.canvas.captureStream(24);const pic=cast.getVideoTracks()[0];pic.contentHint='motion';const S=new MediaStream();pc.addTransceiver(dest[0].stream.getAudioTracks()[0],{direction:'sendonly'});pc.addTransceiver(dest[1].stream.getAudioTracks()[0],{direction:'sendonly',streams:[S]});const v=pc.addTransceiver(pic,{direction:'sendonly',streams:[S],sendEncodings:[{maxBitrate:1.1e6}]});
   const d=await pc.createOffer();d.sdp=hifi(d.sdp);await pc.setLocalDescription(d);N.tell(id,'rt','o',pc.localDescription.sdp)}catch(e){console.warn('own',e);l.dead=performance.now()+15000}};
 const ices=async l=>{for(const c of l.ice.splice(0))try{await l.pc.addIceCandidate(c)}catch{}};
 /** the messages with which two browsers find each other */
 N.handlers.rt=async(from,t,d)=>{try{if(t==='o'){if(N.lead||from!==N.host||typeof d!=='string')return;const l=wire(from),{pc}=l,ctx=horn.ctx(),got=[];pc.ontrack=e=>{const i=pc.getTransceivers().indexOf(e.transceiver),s=new MediaStream([e.track]);if(i>2)return;const el=document.createElement(i>1?'video':'audio');el.muted=true;el.playsInline=true;el.srcObject=s;el.play().catch(()=>{});l['e'+i]=el/* without a player of its own Chrome does not let the sound through */;if(i>1)decks[1].pic=el;else if(ctx)decks[i].wire(ctx.createMediaStreamSource(s))};
    await pc.setRemoteDescription({type:'offer',sdp:d});const a=await pc.createAnswer();a.sdp=hifi(a.sdp);await pc.setLocalDescription(a);N.tell(from,'rt','a',pc.localDescription.sdp);await ices(l)}
   else{const l=lines.get(from);if(!l)return;if(t==='a'){if(typeof d!=='string'||l.pc.signalingState!=='have-local-offer')return;await l.pc.setRemoteDescription({type:'answer',sdp:d});await ices(l)}else if(t==='i'&&d&&typeof d==='object'){l.ice.push(d);if(l.pc.remoteDescription)await ices(l)}}}catch(e){console.warn('own',e)}};
 N.handlers.ol=(from,...L)=>{if(from===N.host)o.hear(L)};
 return o}
