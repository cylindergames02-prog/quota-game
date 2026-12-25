// Sound: every name that is played exists, the recordings decode, and the things that happen are heard.  node tests/sound.mjs names|play|mix
import fs from 'fs';import {open} from './lib.mjs';
const part=process.argv[2]||'names';let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'  ok ':'FAIL ',n,c&&!x?'':x)};
if(part==='names'){const idx=JSON.parse(fs.readFileSync('assets/snd.json')),src=['game','sound'].map(f=>fs.readFileSync(`js/${f}.js`,'utf8')).join('\n'),P=new Set([...src.matchAll(/\bplay\((?:[^'()]*\?)?'(\w+)'/g)].map(m=>m[1])),H=new Set([...src.matchAll(/\bhum\('(\w+)'/g)].map(m=>'~'+m[1]));
 const made=[...src.match(/MADE=\{([\s\S]*?)\},\n KIND/)[1].matchAll(/(\w+):'([^']*)'/g)],mats=made.map(m=>m[1]);const geo=JSON.parse(fs.readFileSync('assets/geo.json')).items.map(t=>t.key),named=new Set(made.flatMap(m=>m[2].split(' ')));
 ok('every sound has a recording',[...P,...H,...mats].every(n=>idx[n]),[...P,...H,...mats].filter(n=>!idx[n])+'');ok('every recording is used',Object.keys(idx).every(n=>P.has(n)||H.has(n)||mats.includes(n)),Object.keys(idx).filter(n=>!P.has(n)&&!H.has(n)&&!mats.includes(n))+'');ok('every kind of junk has a material',geo.every(k=>named.has(k)),geo.filter(k=>!named.has(k))+'');ok('nothing is generated any more',!/createOscillator/.test(src))}
else{const g=await open({w:320,h:180,blind:true}),{J,p}=g;await p.mouse.click(5,5).catch(()=>{});await p.waitForFunction(()=>kvota.sound.state().ready,null,{timeout:20000}).catch(()=>{});
 const st=await J(()=>{const s=kvota.sound.state();return{ready:s.ready,n:Object.values(s.bank||{}).flat().length,run:s.ctx?.state}});const want=Object.values(JSON.parse(fs.readFileSync('assets/snd.json'))).flat().length;ok('all recordings decode',st.n===want&&st.run==='running',JSON.stringify(st));
 const heard=async(name,want,f,a)=>{await J(()=>kvota.sound.listen());await J(f,a);const L=(await J(()=>kvota.sound.listen())).map(l=>l[0]);ok(name,want.every(w=>w.split('|').some(x=>L.includes(x))),[...new Set(L)].join(' '))};
 if(part==='play'){await J(()=>{kvota.speed=0;window.run=n=>{for(let i=0;i<n;i++)kvota.step(1/60)}});
  await heard('footsteps',['step'],()=>{kvota.inp.my=-1;run(60);kvota.inp.my=0});
  await heard('opening a crate',['break','plank'],()=>{const c=[...kvota.K.crates].filter(c=>!c.ti&&c.x>-15).sort((a,b)=>b.y1-a.y1)[0];kvota.K.promote(c);kvota.K.prise(c);kvota.fillBox(c);kvota.openBox(c);run(80);window.c0=c});
  await heard('taking something',['grab'],()=>{kvota.take([...kvota.items].find(i=>i.box===c0));run(2)});
  await heard('something falls',['glass|ceramic|tin|metal|iron|wood|plastic|soft|fruit|book|ball|squeak|thud|jingle'],()=>{const m=kvota.me;kvota.spawnItem(kvota.types[4],{x:m.x+.5,y:2,z:m.z},{x:0,y:0,z:0});run(80)});
  await heard('the sluice',['button','alarm','hydra','junkfall','rumble','slam'],()=>{Object.assign(kvota.me,{x:4.6,z:0});for(let i=0;i<20;i++)kvota.spawnItem(kvota.types[i*7],{x:7.6+Math.sin(i)*.9,y:.6+i*.1,z:Math.cos(i)*.9},{x:0,y:0,z:0});run(220);kvota.doFlush();run(330)});
  await heard('  and the money',['tally|coin','register'],()=>{for(let i=0;i<12;i++)kvota.spawnItem(kvota.types[i*7],{x:7.6+Math.sin(i)*.9,y:.6+i*.1,z:Math.cos(i)*.9},{x:0,y:0,z:0});run(260);kvota.doFlush();run(330)})}
 if(part==='mix'){ // record what comes out of the loudspeakers
  await J(()=>{const s=kvota.sound.state(),r=s.ctx.createScriptProcessor(4096,2,2);window.rec=[];r.onaudioprocess=e=>rec.push(new Float32Array(e.inputBuffer.getChannelData(0)));s.master.connect(r);r.connect(s.ctx.destination)});
  const cut=async(n,ms,f)=>{await J(()=>{rec.length=0});if(f)await J(f);await p.waitForTimeout(ms);const x=Float32Array.from(await J(()=>{const n=rec.reduce((a,b)=>a+b.length,0),o=new Float32Array(n);let i=0;for(const r of rec){o.set(r,i);i+=r.length}return Array.from(o)}));let pk=0,s=0;for(const v of x){pk=Math.max(pk,Math.abs(v));s+=v*v}console.log(`      ${n.padEnd(12)} peak ${pk.toFixed(2)} rms ${(20*Math.log10(Math.sqrt(s/x.length)+1e-9)).toFixed(1)} dB`);if(process.env.OUT)fs.writeFileSync(`${process.env.OUT}/mix-${n}.f32`,Buffer.from(x.buffer));return{pk,db:20*Math.log10(Math.sqrt(s/x.length)+1e-9)}};
  await p.waitForTimeout(6000); // the first announcement has faded
  const q=await cut('hall',4000);ok('the hall is never silent, but quiet',q.db>-52&&q.db<-34,q.db);
  const w=await cut('steps',2500,()=>{for(let i=0;i<5;i++)for(const[n,v]of[['step',.32],['grit',.1]])kvota.sound.play(n,v,{at:.2+i*.42})});ok('steps are heard, and not loud',w.pk>.03&&w.pk<.45,w.pk);
  const c=await cut('crate',2000,()=>{const c=[...kvota.K.crates].filter(c=>!c.ti&&c.x>-15).sort((a,b)=>b.y1-a.y1)[0];kvota.K.promote(c);kvota.K.prise(c);kvota.fillBox(c);kvota.openBox(c)});ok('a crate is louder than a step',c.pk>w.pk,c.pk);
  const f=await cut('sluice',5200,()=>{Object.assign(kvota.me,{x:4.6,z:0});kvota.doFlush()});ok('nothing is overdriven',Math.max(f.pk,c.pk,w.pk)<1,f.pk);
  for(const m of['glass','ceramic','tin','metal','iron','wood','plastic','soft','fruit','ball','squeak','book','jingle','thud'])await cut('m-'+m,700,`kvota.sound.play('${m}',.5)`)}
 await g.b.close()}
console.log(bad?`${bad} FAILED`:'all fine');process.exit(bad?1:0);
