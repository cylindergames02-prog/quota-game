// The announcer's voice and manners (js/voice.js).  node tests/voice.mjs files|rush|line|play
import fs from 'fs';import {createHash} from 'crypto';
const part=process.argv[2]||'files';let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'  ok ':'FAIL ',n,x)};
const {LINES,idOf}=await import('../js/lines.js'),{PAGES}=await import('../js/pages.js'),ALL=[...Object.values(LINES).flat(),...PAGES],J=f=>JSON.parse(fs.readFileSync(f));
if(part==='files'){const dir=process.env.VOICE||'assets',v=J(dir+'/voice.json'),who=J('tools/voiced.json'),size=[...Array(v.n)].map((_,f)=>Buffer.from(J(`${dir}/voice${f}.b64.json`)[0],'base64'));
 const no=ALL.filter(s=>!v.i[idOf(s)]);ok('every line has a voice',!no.length,`${ALL.length-no.length} of ${ALL.length} ${no.slice(0,5).map(idOf)}`);
 const old=ALL.filter(s=>who[idOf(s)]?.[0]!==createHash('sha1').update(s).digest('hex').slice(0,8));ok('and it says the words that stand there now',!old.length,old.slice(0,9).map(idOf)+'');
 const L=Object.entries(v.i);ok('nothing points outside the files',L.every(([,[f,a,n]])=>a+n<=size[f]?.length));ok('every piece begins with a frame of sound',L.every(([,[f,a]])=>size[f][a]===255&&(size[f][a+1]&224)===224));
 const odd=ALL.filter(s=>{const r=v.i[idOf(s)];return r&&(r[3]<.7||s.length/r[3]>24||s.length/r[3]<7)});ok('no line is too short or too long for its words',!odd.length,odd.map(s=>idOf(s)+' '+(s.length/v.i[idOf(s)][3]).toFixed(1))+'');
 ok('the first file is small, none is too big',size[0].length<6e5&&size.every(b=>b.length<13e5),size.map(b=>(b.length/1e6).toFixed(1)).join(' '));
 for(const s of[LINES.start[0],...LINES.gate,...LINES.firstOpen])if(v.i[idOf(s)]?.[0])ok('what comes first lies in the first files',v.i[idOf(s)][0]<2,idOf(s))}
else{const {open}=await import('./lib.mjs'),g=await open({w:320,h:180,blind:true,start:part==='play'}),{J:E,p}=g;
 /* a make-believe announcer with a make-believe clock: how long a line takes goes by its length */
 await E(async()=>{const{makeVoice}=await import('./js/voice.js');window.L=kvota.LINES;window.make=()=>{const o={t:0,live:false,ring:false,log:[],cut:0},el=document.createElement('div');el.append(document.createElement('span'));document.body.append(el);
   o.v=makeVoice({el,now:()=>o.t,live:()=>o.live,ring:()=>o.ring,at:()=>null,hangUp(){o.cut++;o.log.at(-1).b=o.t;o.log.at(-1).cut=1},speak(id,s,w,slam,late){const d=2+s.length/15;o.late=late;o.log.push({id,s,a:o.t,b:o.t+d});return d}});o.el=el;
   o.run=(sec,f)=>{for(let i=0;i<sec*30;i++){o.t+=1/30;f?.(i);o.v.step(1/30);const l=o.log.at(-1);if(l&&o.t<l.b-.05&&!l.cut&&el.textContent!==l.s)o.wrong=(o.wrong||0)+1}};return o}});
 if(part==='rush'){ // everything at once, for ten minutes
  const r=await E(()=>{const o=make(),G=Object.keys(L);let said=0,asked=0;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
   o.run(600,i=>{if(i%3===0){asked++;const g=L[G[rnd()*G.length|0]];if(o.v.say(g[rnd()*g.length|0],rnd()<.02?2:rnd()<.9?1:0))said++}});
   const l=o.log;let talk=0,gap=99;for(const[i,x]of l.entries()){talk+=x.b-x.a;if(i)gap=Math.min(gap,x.a-l[i-1].b)}return{asked,n:l.length,cut:o.cut,wrong:o.wrong||0,gap,share:talk/600,q:o.v.queue.length}});
  ok('ten things a second: he picks a few',r.n>25&&r.n<110,`${r.asked} asked, ${r.n} said`);ok('no sentence is cut off',!r.cut);ok('the words on the screen are the ones he speaks',!r.wrong);ok('he breathes in between',r.gap>1,r.gap.toFixed(2)+' s');
  const c=await E(()=>{const o=make(),G=Object.keys(L);let k=0;o.run(600,i=>{if(i%6===0){const g=L[G[k++%G.length]];o.v.say(g[0],1)}});return{s:o.log.reduce((a,x)=>a+x.b-x.a,0)/600,n:o.log.length,ids:new Set(o.log.map(l=>l.id)).size}});ok('remarks alone fill about a third of the time at most',c.s>.2&&c.s<.42,(c.s*100).toFixed(0)+'% '+c.n);
  const s=await E(()=>{const o=make();let n=0;o.run(60,i=>{if(i%10===0&&o.v.say(L.gate[i/10%L.gate.length|0],1))n++});return n});ok('the same mistake over and over does not get an answer each time',s>=2&&s<=6,s+' in a minute')}
 if(part==='line'){
  const r=await E(()=>{const o=make(),R={};R.a=o.v.say(L.gate[0],1);const len=o.v.left;o.run(1);R.b=!o.v.say(L.spin[0],1);R.c=o.v.say(L.clog[0],2);R.same=!o.v.say(L.clog[1],2);R.d=o.v.say(L.firstPay[0],2);R.full=!o.v.say(L.start[0],2);R.still=o.v.text===L.gate[0];o.run(len-.5);R.breath=o.v.text===null;o.run(1);R.next=o.v.text===L.clog[0];
   o.run(20);R.after=o.log.map(l=>l.id).join();return R});
  ok('a remark is said',r.a);ok('a second one meanwhile is not',r.b);ok('something important waits',r.c&&r.still);ok('  only one of a kind',r.same);ok('  and only two at all',r.d&&r.full);ok('he takes a breath',r.breath);ok('then says it',r.next&&r.after==='gate-01,clog-01,firstPay-01',r.after);
  const o=await E(()=>{const o=make(),R={};const long=[...Object.values(L).flat()].sort((a,b)=>b.length-a.length);o.v.say(long[0],1);o.v.say(L.clog[0],2);o.run(1);R.stale=0;o.late(15);o.run(40);R.log=o.log.map(l=>l.id).join();R.left=o.v.queue.length;return R});ok('old news is not told any more',!o.log.includes('clog')&&!o.left,o.log);
  const m=await E(()=>{const o=make(),R={};o.v.say(L.clog[0],2);o.run(1);o.live=true;o.run(4);R.cut=o.cut===1&&o.v.text===null&&o.el.style.opacity==='0';R.no=!o.v.say(L.spin[0],1);o.live=false;o.run(2);R.again=o.v.text===L.clog[0];R.phone=o.v.say(L.rageIdle[0],3)&&o.v.text===L.rageIdle[0];R.three=!o.v.say(L.tipCart?.[0]||L.gate[0],3);o.run(30);o.ring=true;R.ring=!o.v.say(L.spin[0],1);R.about=o.v.say(L.phoneRing[0],1);return R});
  ok('he is quiet while somebody is at the microphone',m.cut&&m.no);ok('  and says important things again after that',m.again);ok('the telephone that was answered comes first',m.phone&&m.three);ok('while it rings he only talks about that',m.ring&&m.about);
  const l=await E(()=>{const o=make();o.v.say(L.gate[0],1);const a=o.v.left;o.late(1.5);const b=o.v.left;o.run(a+.5);return[b-a,o.v.text===L.gate[0]]});ok('a recording that comes late keeps its words on the screen',Math.abs(l[0]-1.5)<.01&&l[1]);
  const u=await E(async()=>{const m=await import('./js/lines.js'),o=make(),s=m.line('gate');o.v.say(L.spin[0],1);o.v.say(s,1);let k=0;for(let i=0;i<L.gate.length;i++)if(m.line('gate')===s)k++;return k});ok('what was not said may come another time',u===1)}
 if(part==='play'){ // the real voice, out of the real loudspeakers
  await p.mouse.click(5,5).catch(()=>{});await p.waitForFunction(()=>kvota.sound.state().ready,null,{timeout:25000});await E(()=>{kvota.eyes.test=true;kvota.eyes.still=-99});
  const st=await E(()=>Object.keys(kvota.sound.state().recs).length);ok('the list of recordings is there',st>0,st);
  await p.waitForFunction(()=>kvota.voice.level<0&&kvota.voice.quiet>1.5,null,{timeout:40000});await E(()=>{const s=kvota.sound.state(),r=s.ctx.createScriptProcessor(4096,2,2);kvota.voice.clear();window.rec=[];r.onaudioprocess=e=>{const d=e.inputBuffer.getChannelData(0);let q=0;for(const v of d)q+=v*v;rec.push([s.ctx.currentTime,Math.sqrt(q/d.length)])};s.master.connect(r);r.connect(s.ctx.destination);kvota.sound.listen()});
  const have=await E(()=>kvota.LINES.gate.findIndex((s,i)=>kvota.sound.state().recs[`gate-0${i+1}`]));await E(i=>{rec.length=0;kvota.say(kvota.LINES.gate[i],1)},have);const d=await E(()=>kvota.voice.left);await p.waitForTimeout(d*1000+700);
  const r=await E(()=>({log:kvota.sound.listen().map(l=>l.join()).filter(s=>/voice|spoken|hangup/.test(s)),rec:rec.map(r=>r[1]),op:document.getElementById('say').style.opacity}));const db=x=>20*Math.log10(x+1e-9),m=[...r.rec].sort((a,b)=>b-a),top=db(m[m.length*.2|0]);
  ok('he picks up, speaks and hangs up',/voice:.*spoken:.*hangup/.test(r.log.join(' ')),r.log.join(' '));ok('one can hear him well',top>-30&&top<-9,top.toFixed(1)+' dB, quiet '+db(m.at(-3)).toFixed(1));ok('and the words are gone when he is',r.op==='0')}
 await g.b.close()}
console.log(bad?bad+' wrong':'all fine');process.exit(bad?1:0);
