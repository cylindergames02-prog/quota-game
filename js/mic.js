/* The paging microphone on the monitoring desk: hold E and speak, and your own voice comes out of the horns in the hall, on everybody's computer.
   Q at the desk speaks through one camera instead, the one that is looked at: loud for whoever stands in front of it, faint for the others.
   The sound travels like everything else between the players: 8000 samples a second, eight bits each, in small pieces. Nothing is kept. Whoever is
   alone hears themselves a moment later. Without a microphone (or without permission) one of the PAGES is read out instead. */
import {N} from './net.js';
import {horn} from './sound.js';
const RATE=8000,MOST=20,B64=s=>{const t=atob(s),b=new Uint8Array(t.length);for(let i=0;i<b.length;i++)b[i]=t.charCodeAt(i);return b};
export const PAGES=['Attention. This is not an emergency. We would have sounded happier.','Would the owner of the left shoe please come to the sluice. We have the rest of you here.','A reminder to all staff: the break has been moved. It is now behind you.','Whoever is standing on the belt: you are going the right way.','Lost property is open. It has lost its key.','To the colleague in the left aisle: we can see that. All nine of us.','There is cake in the canteen. There is no canteen.','Please keep working. I am only testing whether anybody listens.'];
/** eight bits a sample, finer where it is quiet, as on the telephone */
export const pack=f=>{const b=new Uint8Array(f.length);for(let i=0;i<f.length;i++){const x=Math.max(-1,Math.min(1,f[i])),y=Math.log(1+255*Math.abs(x))/Math.log(256);b[i]=128+Math.round((x<0?-y:y)*127)}let s='';for(const v of b)s+=String.fromCharCode(v);return btoa(s)};
export const unpack=s=>{const b=B64(s),f=new Float32Array(b.length);for(let i=0;i<b.length;i++){const y=(b[i]-128)/127;f[i]=Math.sign(y)*(Math.pow(256,Math.abs(y))-1)/255}return f};
export function makeMic(C){
 let stream=null,node=null,on=false,asking=false,no=false,kept=[],len=0,page=Math.random()*PAGES.length|0,from=0,hold=0,at=-1;
 const alone=()=>!N.on||N.names.size<2,name=id=>N.names.get(id)||'Somebody',/** out of which camera; -1: all the horns */to=i=>horn.at((at=Number.isInteger(i)?i:-1)<0?null:C.cam(at)||(at=-1,null)),tells=f=>C.tell(at<0?`${name(f)} is on the loudspeakers`:`${name(f)} speaks through a camera: ${C.place(at)}`);
 const shut=()=>{node?.disconnect();node=null;for(const t of stream?.getTracks()||[])t.stop();stream=null};
 /** a piece of sound from the microphone */
 const piece=(d,rate)=>{if(!on)return;const k=rate/RATE,n=Math.floor(d.length/k),f=new Float32Array(n);for(let i=0;i<n;i++){let s=0,m=0;for(let j=i*k|0;j<(i+1)*k&&j<d.length;j++){s+=d[j];m++}f[i]=s/(m||1)}len+=n/RATE;if(alone())kept.push(f);else N.send('vo',pack(f));if(len>MOST)o.release()};
 const begin=()=>{if(on)return;on=true;len=0;kept=[];to(at);horn.begin();N.send('vb',at)};
 const wire=()=>{const c=horn.ctx();if(!c||!stream||node)return;const src=c.createMediaStreamSource(stream),p=c.createScriptProcessor(2048,1,1),z=c.createGain();z.gain.value=0;p.onaudioprocess=e=>piece(e.inputBuffer.getChannelData(0),c.sampleRate);src.connect(p);p.connect(z);z.connect(c.destination);node={disconnect(){src.disconnect();p.disconnect();z.disconnect();p.onaudioprocess=null}}};
 const read=()=>{const i=page=(page+1)%PAGES.length;to(at);if(C.say(PAGES[i],at))N.send('vt',i,at)};
 const o={/** is somebody speaking? */get on(){return on||from>0},get mine(){return on},get at(){return at},get stream(){return stream},piece,
  async press(cam=-1,key='E'){if(from){C.no(`${name(from)} is speaking`);return}if(on||asking)return;hold=1;at=cam;
   if(stream){wire();begin();C.used();return}
   if(no||!navigator.mediaDevices?.getUserMedia){read();C.used();return}
   asking=true;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}})}catch{no=true}asking=false;
   if(!stream){C.no('No microphone here, so somebody reads something out instead');read();return}
   if(hold){wire();begin();C.used()}else C.tell(`The microphone works now. Hold ${key} and speak`)},
  /** go on speaking through another camera */
  move(i){if(on&&i!==at){to(i);N.send('vw',at)}},
  release(){hold=0;if(!on)return;on=false;horn.end();N.send('ve');if(kept.length){const L=kept,c=at;kept=[];setTimeout(()=>{if(on||from)return;to(c);horn.begin();for(const f of L)horn.piece(f,RATE);horn.end(true)},700)}},
  /** whoever walks away has the microphone switched off for good */
  away(){o.release();if(stream)shut()},reset(){o.away();no=false}};
 const H=N.handlers;
 H.vb=(f,c)=>{if(on&&f>N.id)return;if(on)o.release();from=f;to(c);horn.begin();tells(f);clearTimeout(o.t);o.t=setTimeout(()=>{if(from===f){from=0;horn.end(true)}},(MOST+4)*1000)};
 H.vo=(f,s)=>{if(f!==from||typeof s!=='string'||s.length>4000)return;horn.piece(unpack(s),RATE)};
 H.vw=(f,c)=>{if(f===from)to(c)};
 H.ve=f=>{if(f!==from)return;from=0;horn.end(true)};
 H.vt=(f,i,c)=>{const s=Number.isInteger(i)&&PAGES[i];if(s&&!on&&!from){to(c);C.say(s,at);tells(f)}};
 return o}
