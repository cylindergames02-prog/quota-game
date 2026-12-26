// The cameras, the monitoring room and its microphone:  node tests/cctv.mjs cams|room|mic   (two players: node tests/net.mjs mic)
import {open} from './lib.mjs';
const part=process.argv[2]||'cams';let bad=0;const ok=(n,c,...x)=>{console.log(c?'  ok ':'FAIL ',n,x.length?JSON.stringify(x):'');if(!c)bad++};
{
 const g=await open({w:640,h:360,blind:true}),{J}=g;
 await J(()=>{window.at=(x,z,yaw=0,pitch=0)=>Object.assign(kvota.me,{x,z,y:0,vx:0,vy:0,vz:0,yaw,pitch});window.run=(s,f)=>{for(let i=0;i<s*60;i++){f?.(i);kvota.use(1/60);kvota.step(1/60);kvota.draw(1/60)}};
  window.key=(c,d=true)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c}));window.off=c=>{const p=c.p.position,m=kvota.me;return Math.abs(((Math.atan2(m.x-p.x,m.z-p.z)-c.p.rotation.y+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI)}});
 if(part==='cams'){
  const n=await J(()=>kvota.cctv.list.map(c=>[c.name,c.live]));ok('cameras for all the places',n.length===27,n.length);ok('cranes, presses and belts have none yet',n.filter(c=>c[1]).length===18&&n.slice(18).every(c=>!c[1]),n.filter(c=>c[1]).length);
  const W={0:[-3,1],1:[9,-3],2:[2,-1],3:[-2,6.5],4:[-1.5,-6],5:[2.5,6],6:[5,2],7:[-16,1],8:[-30,-1],9:[-58,1],10:[-9,11],11:[-30,11],12:[-58,11],13:[-9,-11],14:[-30,-11],15:[-58,-11],16:[-3,-5],17:[12.2,7]};
  const r=await J(W=>Object.entries(W).map(([i,[x,z]])=>{at(x,z);run(3);const c=kvota.cctv.list[i];return[c.name,+off(c).toFixed(2),!!c.who]}),W);for(const[a,b,c]of r)ok(`${a} looks at whoever is there`,b<.12&&c,b);
  const l=await J(()=>{const c=kvota.cctv.list[10],y=[];at(-9,11);run(2);at(-1,16);run(4,()=>y.push(c.p.rotation.y));const d=Math.max(...y.map(v=>Math.abs(v-c.yaw)));at(12,-6);run(6);return[d,c.lim,!!c.who]});ok('no further than its bracket lets it',l[0]<=l[1]+.01&&!l[2],...l);
  const h=await J(()=>{const c=kvota.cctv.list[10],s=[];run(20,i=>i%120||s.push(c.p.rotation.y));return Math.max(...s)-Math.min(...s)});ok('with nobody there it looks from side to side',h>.25,h);
  const s=await J(()=>{const c=kvota.cctv.list[5];at(-10,.5);run(3);return!!c.who});ok('no camera follows anybody through a wall',!s);
  const b=await J(()=>{const S=kvota.S.lv;S.belt=1;S.sides=2;S.press=1;S.crane=1;S.press=1;kvota.levels();run(1);return[kvota.belt.lv,kvota.press.lv,kvota.cctv.list.filter(c=>c.live).map(c=>c.name).slice(18)]});ok('they come with the machines',b[2].length>=4,...b);
 }
 if(part==='room'){
  const d=await J(()=>{at(11.4,4.6,Math.PI);key('KeyW');run(1.1);key('KeyW',false);return[kvota.me.x,kvota.me.z]});ok('it stands in the open: one just walks up to it',d[1]>6.3&&d[1]<7.8,...d);
  const b=await J(()=>{at(12.2,6.9,Math.PI);key('KeyW');run(2);key('KeyW',false);return[kvota.me.x,kvota.me.z,kvota.me.y]});ok('the desk holds',b[1]<7.6&&b[2]<.1,...b);
  const b2=await J(()=>{at(13.0,6.1,-Math.PI/2);key('KeyW');run(2);key('KeyW',false);return[kvota.me.x,kvota.me.z,kvota.me.y]});ok('and so does the other wing',b2[0]<13.75&&b2[2]<.1,...b2);
  const c=await J(()=>{const dx=13.45-12.66,dz=7.30-6.51;at(12.66,6.51,Math.atan2(-dx,-dz),-.7);run(.3);const h=document.getElementById('tip')?.textContent;const kd=kvota.target?.kind;key('KeyE');run(.2);key('KeyE',false);run(1.2);return[kd,h,kvota.me.sit,kvota.me.x,kvota.me.z,kvota.me.eye]});ok('E at the chair sits down',c[2]>0&&Math.abs(c[3]-13.45)<.1&&c[5]<1.3,...c);
  const e=await J(()=>{Object.assign(kvota.me,{yaw:Math.PI*1.25,pitch:.15});run(.2);const s=kvota.cctv.sel,a=kvota.cctv.show[s];key('KeyD');key('KeyD',false);run(.1);const b=kvota.cctv.show[s];key('KeyA');key('KeyA',false);run(.1);return[s,a,b,kvota.cctv.show[s]]});ok('D and A change the picture that one looks at',e[0]>=0&&e[1]!==e[2]&&e[3]!==e[2],...e);
  const kvota_n=await J(()=>kvota.cctv.show.length),f=await J(()=>{const u=new Set(kvota.cctv.show);run(60);return[u.size,kvota.cctv.show.every(i=>kvota.cctv.list[i].live),new Set(kvota.cctv.show).size]});ok('every screen shows another camera, none that is not there',f[1]&&f[2]===kvota_n,...f);
  const l=await J(()=>{key('KeyF');key('KeyF',false);run(1);const a=kvota.cam.fov;key('KeyF');key('KeyF',false);run(1);return[a,kvota.cam.fov]});ok('F leans in and back',l[0]<l[1]*.7,...l);
  const m=await J(()=>{const x=kvota.me.x;key('KeyR');key('KeyQ');key('KeyX');run(.3);for(const k of['KeyR','KeyQ','KeyX'])key(k,false);return[kvota.me.sit>0,x-kvota.me.x]});ok('sitting, nothing else happens',m[0]&&Math.abs(m[1])<.05,...m);
  const u=await J(()=>{key('Space');run(.1);key('Space',false);run(.5);const p=[kvota.me.x,kvota.me.z];key('KeyW');run(.4);key('KeyW',false);return[kvota.me.sit,...p,Math.hypot(kvota.me.x-p[0],kvota.me.z-p[1]),kvota.me.y]});ok('Space gets up, and one can walk away',!u[0]&&u[3]>.2,...u);
 }
 if(part==='mic'){
  const r=await J(async()=>{const m=await import('/js/mic.js').catch(()=>import('./js/mic.js')),f=Float32Array.from({length:680},(_,i)=>Math.sin(i/9)*.4),b=m.unpack(m.pack(f));let e=0;for(let i=0;i<f.length;i++)e=Math.max(e,Math.abs(b[i]-f[i]));return[b.length,e,m.pack(f).length]});ok('a voice survives the packing',r[0]===680&&r[1]<.02&&r[2]<1000,...r);
  const s=await J(async()=>{Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async()=>{throw Error('no')}}});at(13.2,7.45,Math.atan2(-.40,-.48),-.95);run(.3);const k=kvota.target?.kind;key('KeyE');run(.2);await new Promise(r=>setTimeout(r,50));key('KeyE',false);run(.2);return[k,document.getElementById('say').textContent,kvota.mic.on,!!kvota.mic.stream]});ok('without a microphone something is read out',s[0]==='mic'&&s[1].length>20&&!s[3],...s);
  const t=await J(async()=>{let stopped=0;const ac=new AudioContext(),d=ac.createMediaStreamDestination();Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async()=>{const s=d.stream;for(const t of s.getTracks()){const q=t.stop.bind(t);t.stop=()=>{stopped++;q()}}return s}}});kvota.mic.reset();kvota.inp.use=true;kvota.mic.press();await new Promise(r=>setTimeout(r,400));const on=kvota.mic.mine;kvota.inp.use=false;kvota.mic.release();const off=kvota.mic.mine;const kept=!!kvota.mic.stream;at(2,0);run(.3);return[on,off,kept,!!kvota.mic.stream,stopped]});ok('it is on only while E is held, and switched off when one leaves',t[0]&&!t[1]&&t[2]&&!t[3]&&t[4]===1,...t);
 }
 await g.b.close();
}
console.log(bad?`${bad} wrong`:'all fine');process.exit(bad?1:0);
