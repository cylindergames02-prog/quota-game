// Crouching:  node tests/extras.mjs crouch
import {open} from './lib.mjs';
const part=process.argv[2]||'crouch',g=await open(part==='look'?{w:960,h:540,blind:'late'}:{w:320,h:180,blind:true}),{J}=g;let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'  ok ':'FAIL',n,v?'':x)};
await J(()=>{kvota.speed=0;kvota.begun=true;kvota.jack=0;kvota.phone.wait=1e9;const{me}=kvota;window.run=(s,f)=>{for(let i=0;i<s*60;i++){if(f&&f(i)===false)return;kvota.step(1/60)}};
 window.at=(x,z,yaw=0,pitch=0,y=0)=>{for(const k in kvota.keys)kvota.keys[k]=false;Object.assign(me,{x,z,y,yaw,pitch,vx:0,vy:0,vz:0,ground:true,run:false,sta:1,spent:false})};
 window.press=()=>{for(let i=0;i<30;i++)kvota.draw(1/60);kvota.look();kvota.inp.use=true;kvota.hands(1/60);run(.1);kvota.inp.use=false;kvota.hands(1/60);run(.1)};window.walk=(s,shift)=>{const x=me.x,z=me.z;kvota.keys.KeyW=true;kvota.keys.ShiftLeft=!!shift;run(s);kvota.keys.KeyW=kvota.keys.ShiftLeft=false;return Math.hypot(me.x-x,me.z-z)}});
if(part==='crouch'){
 const r=await J(()=>{const{me,keys}=kvota;at(-10,0,Math.PI/2);const up=walk(2);at(-10,0,Math.PI/2);keys.KeyC=true;run(.2);const x=me.x;keys.KeyW=true;run(2);const low=Math.abs(me.x-x),was=me.low;keys.KeyW=false;for(let i=0;i<60;i++)kvota.draw(1/60);const eye=me.eye;keys.KeyC=false;run(.2);for(let i=0;i<60;i++)kvota.draw(1/60);
  // a beam over his head: he stays down until he is out from under it
  const back=[me.eye,me.low],o=[-15,-13,1.3,1.6,-1,1];kvota.W.obst.push(o);at(-14,3,0);const stop=(keys.KeyW=true,run(1.5),me.z);keys.KeyC=true;run(.95);const under=me.z;keys.KeyC=false;keys.KeyW=false;run(.3);const stays=me.low;keys.KeyW=true;run(1.6);const out=[me.z,me.low];keys.KeyW=false;kvota.W.obst.splice(kvota.W.obst.indexOf(o),1);return{up,low,was,eye,after:back[1],back:back[0],stop,under,stays,out}});
 ok('crouched he is slow',r.was&&r.low/r.up>.3&&r.low/r.up<.6,r.low/r.up);ok('and low',r.eye<1.05,r.eye);ok('and up again',!r.after&&r.back>1.6,r.back);ok('standing he bumps into the beam',r.stop>1.2,r.stop);ok('crouched he gets under it',r.under<1.1&&r.under>-1.3,r.under);ok('and cannot stand up there',r.stays);ok('until he is out',r.out[0]<-1.2&&!r.out[1],r.out)}
await g.b.close();console.log(bad?bad+' FAILED':'all fine');process.exit(bad?1:0);
