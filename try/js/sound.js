// Sound: recordings (assets/snd.*, listed in tools/sounds.json) played in a big, bare hall.
import {SET,rnd,clamp} from './core.js';
let ctx=null,out,wet,master,bank=null,ear=null,k0=1,pan=0,far=0,live=0;
const raw=Promise.all([fetch('assets/snd.json').then(r=>r.json()),fetch('assets/snd.b64.json').then(r=>r.json()).then(([s])=>{const t=atob(s),b=new Uint8Array(t.length);for(let i=0;i<b.length;i++)b[i]=t.charCodeAt(i);return b})]).catch(e=>{console.warn('No sound:',e);return null});

/** what the junk is made of; whatever is not listed goes by its kind */
const MADE={glass:'bulb led magnifier glasses saucer sugar salt medicine jug champagne mirror lantern goblet1 tomatoes milk wizardglasses glassslipper fireflask shell amber',
 ceramic:'gnome vase cat teacup pot1 pot2 vaseb vase1 vase2 vase3 vase4 plate teapot squareplate bowl flowerpot diya bust horse elephant photo1 shark whale pot',
 tin:'can spray1 spray3 spray4 beans sardines oiltin fishcan milkcan polish cigs lighter compass gallon thermos hisser',
 metal:'wrench spanner driver1 driver2 driver3 pliers ratchet stapler fishknife hammer hatchet burner2 bunsen handdrill pipewrench flashlight sprinkler blowtorch lube fancypen measure trap plane multi drill',
 iron:'propane hydrant jerry1 jerry2 toolbox bucket metaljug kettle rim shield wateringcan barrel phonebooth cannon urn brassvase pan statuehorse microwave register brassvase dustpan mantel bull lion microscope',
 wood:'king queen knight pawn rook ukulele bat spoon board candlestick mallet axe plunger pencil pencilcup chest clock wallclock darts cheese saw pixelpick wizardstaff wand puzzlebox chocolates',
 plastic:'boombox megaphone tv gamepad cassette walkman mixtape signal torch redpen bluepen camcorder camera cleaner bleach torch6v cam2 console laptop plasticchair tv2 radio multimeter drain firstaid suitcase binoculars spaceship medtape ammo',
 soft:'gloves hat gasmask buoy lifejacket armchair wicker1 wicker2 croissant bun cake carrotcake leather baseball boot bootd fedora sortinghat spidermask screammask whip',
 fruit:'lemon avocado apple lime pear pomegranate sweetpotato onion ginger kiwi lychee bananas football volleyball poisonapple',
 book:'book notebook postcard clipboard sticky compost seeds almanac goldticket',ball:'ball eraser',squeak:'duck rat',thud:'cannonball tyre',jingle:'pocketwatch gwatch onering'},
 KIND={squeak:'soft',clink:'metal',thud:'thud',soft:'soft',jingle:'jingle',clatter:'plastic'},of={};
for(const m in MADE)for(const k of MADE[m].split(' '))of[k]=m;

/** the answer of a hall of bare concrete and sheet metal: a few early walls, then a long tail that loses its highs first */
function hall(){const sr=ctx.sampleRate,n=sr*2.3|0,b=ctx.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0,h=0;for(let i=0;i<n;i++){const t=i/sr,w=Math.random()*2-1,a=.05+.55*Math.exp(-t*3.2);l+=(w-l)*a;h+=(l-h)*.012;d[i]=t<.014?0:(l-h)*Math.exp(-t*2.9)*Math.min(1,(t-.014)*30)}
  for(const[t,g]of c?[[.021,.5],[.043,-.36],[.071,.3]]:[[.017,.5],[.038,-.4],[.064,.32]])d[t*sr|0]+=g}return b}
export function wake(){if(ctx){ctx.resume();return}try{ctx=new(window.AudioContext||webkitAudioContext)()}catch{return}
 out=ctx.createDynamicsCompressor();Object.assign(out.threshold,{value:-13});out.knee.value=14;out.ratio.value=5;out.attack.value=.004;out.release.value=.22;master=ctx.createGain();out.connect(master).connect(ctx.destination);volume();
 wet=ctx.createGain();const r=ctx.createConvolver();r.buffer=hall();wet.connect(r).connect(out);
 tannoy();
 raw.then(async s=>{if(!s)return;const[idx,d]=s,b={};await Promise.all(Object.entries(idx).map(async([g,L])=>{const T=await Promise.all(L.map(([o,n])=>ctx.decodeAudioData(d.slice(o,o+n).buffer).catch(()=>null)));b[g]=T.map((a,i)=>a&&{a,loop:L[i][2]}).filter(Boolean)}));bank=b;fetchAll()})}
export const volume=()=>{if(master)master.gain.value=SET.vol;if(talk)loud(SET.say)};
export const hearing=me=>{ear=me};
/** everything played inside f comes from this place: quieter, duller and with more of the hall the farther away it is */
export const from=(x,z,f,least=0)=>{const dx=x-ear.x,dz=z-ear.z,d=Math.hypot(dx,dz),s=[k0,pan,far],wall=x<0===ear.x<0||Math.abs(z)<1.6&&Math.abs(ear.z)<1.6?1:.4;k0=Math.max(least,Math.min(1,3.4/(1.7+d))*wall);pan=clamp((dx*Math.cos(ear.yaw)-dz*Math.sin(ear.yaw))/Math.max(1.5,d),-1,1)*.75;far=clamp(d/26,0,1)+(wall<1?.35:0);try{f(k0)}finally{[k0,pan,far]=s}};
const last={};
/** play(name, volume, {r: speed and pitch, at: seconds from now, lp: cut the highs above, wet: share of the hall, i: this very take}) */
export function play(name,v=1,o={}){const L=bank?.[name];log?.push([name,+(v*k0).toFixed(3)]);if(!L?.length||(v*=k0)<.004||live>46&&v<.25||live>80)return;
 let i=o.i??(Math.random()*L.length|0);if(o.i==null&&L.length>1&&i===last[name])i=(i+1)%L.length;last[name]=i;const s=ctx.createBufferSource(),g=ctx.createGain(),t=ctx.currentTime+(o.at||0);s.buffer=L[i%L.length].a;s.playbackRate.value=(o.r||1)*rnd(.95,1.055);g.gain.value=v*rnd(.88,1.06);
 let n=s;const lp=Math.min(o.lp||2e4,far>.12&&!o.bus?15000*Math.pow(.13,Math.min(1.2,far)):2e4);if(lp<1.4e4){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;f.Q.value=.4;n=n.connect(f)}n=n.connect(g);
 if(pan&&!o.bus&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;n=n.connect(p)}if(o.bus){n.connect(o.bus)}else n.connect(out);const w=ctx.createGain();w.gain.value=o.bus?0:o.wet??.16+far*.9;n.connect(w).connect(wet);
 live++;o.keep?.push(s);s.onended=()=>{live--;w.disconnect()};s.start(t);if(o.len){g.gain.setValueAtTime(g.gain.value,t+o.len*.8);g.gain.linearRampToValueAtTime(0,t+o.len);s.stop(t+o.len+.02)}}
const loops={};
/** a sound that goes on: called every frame with how loud it is now */
export function hum(name,v,r=1,o={}){v*=k0;let l=loops[name];if(!l){const b=bank?.['~'+(o.of||name)]?.[0];if(!b||v<.003)return;const s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner?.()||ctx.createGain(),f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp||18000;s.buffer=b.a;s.loop=true;s.loopStart=.06;s.loopEnd=.06+b.loop;g.gain.value=0;s.connect(f).connect(g).connect(p).connect(out);if(o.wet){const w=ctx.createGain();w.gain.value=o.wet;p.connect(w).connect(wet)}s.start(0,rnd(0,b.loop));l=loops[name]={s,g,p,v:0,r:1,x:0}}
 const t=ctx.currentTime;if(Math.abs(v-l.v)>.002||v===0&&l.v){l.v=v;l.g.gain.setTargetAtTime(v,t,o.soft||.09)}if(Math.abs(r-l.r)>.01){l.r=r;l.s.playbackRate.setTargetAtTime(r,t,.12)}if(l.p.pan&&Math.abs(pan-l.x)>.03){l.x=pan;l.p.pan.setTargetAtTime(pan,t,.06)}}
export const hush=()=>{for(const k in loops)hum(k,0)};

/* ---- music and films: one player, several loudspeakers ---- */
/** el: what plays; outs: which side every loudspeaker gives, 0 left, 1 right, 2 both together out of a small box without any bass. It may also be a sound that comes in from elsewhere (an AudioNode). Returns what sets one of them: (which, volume, pan, highs above this are lost) */
export function speakers(el,outs){if(!ctx)return null;const src=el instanceof AudioNode?el:ctx.createMediaElementSource(el),two=ctx.createGain(),cut=ctx.createChannelSplitter(2);two.channelCount=2;two.channelCountMode='explicit';src.connect(two).connect(cut);
 const L=outs.map(c=>{const f=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner?.()||ctx.createGain(),w=ctx.createGain();f.type='lowpass';f.Q.value=.4;g.gain.value=0;
  if(c<2)cut.connect(f,c);else{const m=ctx.createGain(),h=ctx.createBiquadFilter();m.channelCount=1;m.channelCountMode='explicit';h.type='highpass';h.frequency.value=230;two.connect(m).connect(h).connect(f)}
  f.connect(g).connect(p).connect(out);w.gain.value=c<2?.22:.12;p.connect(w).connect(wet);return{f,g,p,v:0,x:0,l:0}});
 const set=(k,v,x,l)=>{const s=L[k],t=ctx.currentTime;if(Math.abs(v-s.v)>.001||!v&&s.v){s.v=v;s.g.gain.setTargetAtTime(v,t,.08)}if(s.p.pan&&Math.abs(x-s.x)>.02){s.x=x;s.p.pan.setTargetAtTime(clamp(x,-1,1),t,.06)}if(Math.abs(l-s.l)>s.l*.04){s.l=l;s.f.frequency.setTargetAtTime(Math.min(l,19000),t,.1)}};/** what comes in, before it is made louder or quieter */set.src=src;set.off=()=>src.disconnect(two);return set}
/** how a loudspeaker at x, y, z is heard: [volume 0 to 1, left or right, highs above this are lost]. near: how far away it is still as loud as it gets, fall: how quickly it gets quieter behind that */
export const heard=(x,y,z,near,fall)=>{const dx=x-ear.x,dy=y-ear.y-1.6,dz=z-ear.z,d=Math.hypot(dx,dy,dz),wall=x<0!==ear.x<0&&!(Math.abs(z)<1.6&&Math.abs(ear.z)<1.6);return[Math.min(1,Math.pow(near/Math.max(near,d),fall))*(wall?.42:1),(dx*Math.cos(ear.yaw)-dz*Math.sin(ear.yaw))/Math.max(1.5,d)*.8,17000*Math.exp(-d/26)*(wall?.3:1)+300]};

/* ---- the announcer: somebody picks up a receiver, talks, and hangs up ---- */
/* His recordings: assets/voice.json {n: how many files, i: {line: [file, from, bytes, seconds]}}. The files come one after the other while the game is running already;
   one that is wanted sooner is fetched at once (WAIT: for so long he may be late, after that only the words are shown). */
const voices=fetch('try/assets/voice.json').then(r=>r.json()).catch(()=>({n:0,i:{}})),box=[],WAIT=3;
const part=f=>box[f]??=(async()=>{for(let k=0;k<3;k++)try{const r=await fetch(`${[29, 30].includes(f)?'try/':''}assets/voice${f}.b64.json`+(k?'?'+k:''));if(!r.ok)throw 0;const t=atob((await r.json())[0]),b=new Uint8Array(t.length);for(let i=0;i<b.length;i++)b[i]=t.charCodeAt(i);return b}catch{await new Promise(r=>setTimeout(r,900*(k+1)))}box[f]=null;return null})();
let recs={},done=null,pa=null,ear2=null,spk=null,spot=null,spG,spP,ends=[];voices.then(v=>{recs=v.i||{};if(v.n)part(0)});
/** fetch everything he may ever say, in the background, without hurry: colleagues may be on the same line */
let fetched=false;const fetchAll=async()=>{if(fetched)return;fetched=true;const v=await voices;for(let f=0;f<v.n;f++){await part(f);await new Promise(r=>setTimeout(r,f<3?100:1200))}};
/** how loud he is (a setting); a colleague at the microphone is always as loud as before */
const loud=v=>{for(const[g,k]of ends)g.gain.value=k*v};
/** pa: old horn loudspeakers all over the hall, but close by and clear: a loudspeaker colours the voice, next to no echo (the owner found more of it too much). ear2: the same line, but in the receiver at your ear. spk: the little loudspeaker of one camera.
    done: for the recordings of the announcer and the supervisor, which have the sound of the horns or of the receiver in them already (tools/horn.py) */
function tannoy(){const bq=(type,f,q=.7,g=0)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.gain.value=g;return b},gn=v=>{const g=ctx.createGain();g.gain.value=v;return g},
  bend=k=>{const w=ctx.createWaveShaper(),c=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1;c[i]=Math.tanh(x*k+.12)-Math.tanh(.12)}w.curve=c;w.oversample='2x';return w},chain=(...n)=>{for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n},
  line=()=>[bq('highpass',430,.8),bq('highpass',330),bq('peaking',1250,.9,5),bq('lowpass',3300,.8)];
 const c=ctx.createDynamicsCompressor();c.threshold.value=-26;c.ratio.value=8;c.attack.value=.003;c.release.value=.16;
 pa=gn(1);const L=chain(pa,bq('highpass',85),bq('peaking',165,.8,5),bq('peaking',500,2.4,3),bq('peaking',760,1.6,-4),c,gn(1.6),bend(2),bq('peaking',3000,.9,4),bq('lowpass',7000,.7),gn(.24)),end=L.at(-1);end.connect(out);ends.push([end,.24]);
 chain(end,gn(.14),wet);
 const e2=gn(.42),e3=gn(.29);ends.push([e2,.42],[e3,.29]);spk=gn(1);spG=gn(0);spP=ctx.createStereoPanner?.()||gn(1);chain(spk,bq('highpass',360,.8),bq('highpass',260),bq('peaking',1400,1,7),bend(2.4),bq('lowpass',3900,.8),e2,spG,spP,out);chain(spG,gn(.55),wet);
 const c1=gn(.42),c2=gn(.38);ends.push([c1,.42],[c2,.38]);c1.connect(out);c2.connect(out);done={pa:c1,ear:c2};
 ear2=gn(1);chain(ear2,...line(),bend(1.7),bq('lowpass',3400),e3,out)}
let talk=null;
/** put the receiver down now, whatever is being said */
export const hangUp=()=>{const t=talk;talk=null;if(!t||!ctx)return;clearTimeout(t.id);const n=ctx.currentTime;for(const s of t.on)try{s.stop(n+.03)}catch{}if(n<t.end)if(t.bus===done?.pa)play('squelch',.3,{len:.12});else down(t.bus,0)};
const down=(bus,at)=>{if(bus===done?.pa)return;if(bus===done?.ear)return play('hangup',1.1,{bus,at,i:0});play('hangup',.5,{bus,at,i:0});play('hook',.26,{bus,at:at+.05});play('squelch',.22,{bus,at:at+.10,len:.16})};
/** say a line; returns how long it takes. slam: the receiver is slammed down at the end. late(s): it takes s seconds longer, the recording had to be fetched first.
    Without a recording only the line is heard, for as long as it takes to read. more: somebody goes on talking after it, so nobody hangs up; cont: this is what comes after */
export function speak(id,text,atEar,slam,late,{more,cont}={}){const r=recs[id],len=r?r[3]:1.1+text.length*.055,T0=r&&!atEar?.05:cont?.2:.62,all=T0+len+(more?.1:.35),gap=more?0:.4;if(!ctx||!bank){log?.push(['say:'+id,1]);return all+gap}loud(SET.say);
 const bus=atEar==='spot'?spk:atEar?r?done.ear:ear2:r?done.pa:pa,own=bus===done?.pa||bus===done?.ear,on=[],t=ctx.currentTime,me={bus,on,end:t+all};talk=me;log?.push([(r?'voice:':'say:')+id,1]);
 if(own){if(atEar&&!cont)play('pickup',1.2,{bus,keep:on})}else if(!cont){play('pickup',.42,{bus,keep:on});play('hook',.24,{bus,at:.16,keep:on});play('squelch',.3,{bus,at:.24,len:.22,keep:on})}
 const h=own?null:bank['~static']?.[0];let hiss=null;if(h){const s=hiss=ctx.createBufferSource(),g=ctx.createGain();s.buffer=h.a;s.loop=true;s.loopStart=.06;s.loopEnd=.06+h.loop;const a=cont?0:.2;g.gain.setValueAtTime(0,t+a);g.gain.linearRampToValueAtTime(r?.05:.09,t+a+.1);s.connect(g).connect(bus);s.start(t+a,rnd(0,h.loop));s.stop(t+all+.04);on.push(s)}
 const fin=()=>{if(talk===me){talk=null;if(more)return;down(bus,0);if(slam){play('handset',1,{bus,i:1});play('thud',.7,{bus,at:.02});play('bell',.3,{bus,i:1,at:.05})}}},till=s=>{clearTimeout(me.id);me.id=setTimeout(fin,s*1000)};till(all);
 if(r)part(r[0]).then(b=>b&&talk===me&&ctx.currentTime<t+T0+WAIT?ctx.decodeAudioData(b.slice(r[1],r[1]+r[2]).buffer):null).then(a=>{if(!a||talk!==me)return;const n=ctx.currentTime,d=Math.max(0,n-t-T0);
   if(d>.05){me.end+=d;till(me.end-n);hiss?.stop(me.end+.04);late?.(d)}const s=ctx.createBufferSource();s.buffer=a;s.connect(bus);s.start(t+T0+d);on.push(s);log?.push(['spoken:'+id,+d.toFixed(2)])}).catch(()=>{});
 return all+gap}

/** somebody else at the microphone: the same horns, but their own voice, piece by piece. at(): from now on it comes out of one camera only (x, z, here(): am I
    looking through that one?), or with null out of all the horns again */
let hornT=0;const bus=()=>spot?spk:pa;export const horn={ctx:()=>ctx,at(s){spot=s;horn.place(true)},
 /** the farther away the camera, the fainter */
 place(now){if(!spot)return 0;const dx=spot.x-ear.x,dz=spot.z-ear.z,d=Math.hypot(dx,dz),h=spot.here?.(),v=h?.85:Math.min(1,7/(3+d))*(spot.x<0===ear.x<0?1:.35),p=h?0:clamp((dx*Math.cos(ear.yaw)-dz*Math.sin(ear.yaw))/Math.max(1.5,d),-1,1)*.7;if(ctx&&spk){const t=ctx.currentTime,k=now?.005:.08;if(now||Math.abs(v-spG.v)>.01){spG.v=v;spG.gain.setTargetAtTime(v,t,k)}if(spP.pan&&(now||Math.abs(p-spP.v)>.02)){spP.v=p;spP.pan.setTargetAtTime(p,t,k)}}return v},
 begin(){hornT=0;if(!ctx||!bank)return;loud(1);play('pickup',.36,{bus:bus()});play('squelch',.26,{bus:bus(),at:.08,len:.2});log?.push(['horn',1])},
 piece(f,rate){log?.push(['voice',f.length]);if(!ctx||!pa||!f.length)return;const now=ctx.currentTime;if(hornT<now+.02)hornT=now+.24;if(hornT>now+3)return;const b=ctx.createBuffer(1,f.length,rate);b.copyToChannel(f,0);const s=ctx.createBufferSource(),g=ctx.createGain();g.gain.value=1.5;s.buffer=b;s.connect(g).connect(bus());s.start(hornT);hornT+=f.length/rate},
 end(late){if(ctx&&bank)down(bus(),late?Math.max(0,hornT-ctx.currentTime)+.05:0)}};

/** something falls, hits or is picked up: the harder, the louder and the brighter. Big things sound lower */
export const strike=(t,v)=>{const m=of[t.key]||KIND[t.snd]||'plastic',R=clamp(t.R||.1,.04,.45),r=clamp(Math.pow(.13/R,.28),.68,1.3);play(m,v*(.5+R*1.3),{r,lp:900+v*15000});if(v>.35&&R>.16&&m!=='soft'&&m!=='fruit')play('thud',v*R*1.1,{r:r*1.05})};
/** a crate lands: k = size 0..3, v = how hard */
export const crash=(k,v)=>{play('crate',v*.8,{r:1.08-k*.16});if(v>.5)play('plank',v*.3,{r:1-k*.12,at:.03});if(k>1)play('boom',v*.5*k/2,{r:1.05-k*.12})};
export const creak=k=>{play(Math.random()<.45?'crack':'creak',.34,{r:1.08-k*.1});if(k>1)play('creak',.2,{r:.7,at:.05})};
/** what has been played, for the tests */
let log=null;export const listen=()=>{const l=log||[];log=[];return l};
export const state=()=>({ready:!!bank,live,loops:Object.fromEntries(Object.entries(loops).map(([k,l])=>[k,l.v])),bank,ctx,out,master,recs});
