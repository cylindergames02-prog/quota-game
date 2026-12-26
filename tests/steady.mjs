// The arrow of the first round and the bubble at the boards stay where they are: node tests/steady.mjs
import {open} from './lib.mjs';
const g=await open({w:1024,h:576,blind:true,start:false}),{J}=g;let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'  ok ':'FAIL ',n,x)};
await J(()=>{kvota.speed=0;kvota.start();
 // moves the head and lets the office think, without waiting for real time
 window.tick=(o={})=>{Object.assign(kvota.me,o,{vx:0,vz:0,vy:0});for(let i=0;i<14;i++)kvota.guide.step(1/60);return[kvota.guide.now,...kvota.guide.mark.at.toArray().map(v=>+v.toFixed(3)),kvota.guide.mark.on].join()};
 // where the arrow is on the screen
 window.at=dt=>{const c=kvota.cam,m=kvota.me;c.position.set(m.x,1.62,m.z);c.rotation.set(m.pitch,m.yaw,0);c.updateMatrixWorld();kvota.guide.mark.draw(dt,c);const v=new kvota.THREE.Vector3();const s=kvota.scene.children.filter(o=>o.isSprite&&o.renderOrder===50&&o.visible);return s.length?s[s.length-1].position.clone().project(c).toArray().slice(0,2):null}});
let L=await J(()=>{const L=[];for(let i=0;i<40;i++)L.push(tick({x:-3+Math.sin(i*.7)*1.5,z:Math.cos(i*.9)*2,y:0,yaw:i*.8,pitch:Math.sin(i)*.5}));return[...new Set(L)]});
ok('one crate, however one turns and walks about',L.length===1&&L[0].startsWith('open')&&L[0].endsWith('true'),L.join(' | '));
let r=await J(()=>{const a=kvota.guide.mark.at.clone(),m=kvota.me,o=[];Object.assign(m,{x:a.x+3.5,z:a.z,y:0,pitch:Math.atan2(a.y-1.62,3.5),yaw:Math.PI/2});for(let i=0;i<60;i++)at(1/60);
 const p=[];for(let i=0;i<120;i++){tick();p.push(at(1/60))}const still=Math.max(...p.map(q=>Math.hypot(q[0]-p[0][0],q[1]-p[0][1])));
 // one slow turn all the way round and back: no jumps on the screen
 let last=at(1/60),jump=0,flips=0;for(let i=0;i<720;i++){if(i%12===0)tick();m.yaw=Math.PI/2+(i<360?i:720-i)*Math.PI/180;const q=at(1/60),d=Math.hypot(q[0]-last[0],q[1]-last[1]);jump=Math.max(jump,d);if(d>.35)flips++;last=q}
 return{still,jump,flips}});
ok('it stands still while nobody moves',r.still<.0005,r.still);ok('no jumps while one turns round',r.jump<.35&&!r.flips,JSON.stringify(r));
L=await J(()=>{const a=kvota.guide.mark.at.clone();const L=[];for(const d of[3,2,1.2,.9,1.4,2.5])L.push(tick({x:a.x+d,z:a.z,yaw:Math.PI/2,pitch:-.2}));kvota.look();L.push(tick());return[...new Set(L)]});
ok('it stays when one walks up to the crate and looks at it',L.length===1,L.join(' | '));
L=await J(()=>{const k=kvota,L=[];for(let i=0;i<12;i++)k.basket.add(k.types[i],new k.THREE.Vector3(-3,1.5,0),new k.THREE.Quaternion());for(let i=0;i<20;i++)L.push(tick({x:-.7+(i%2)*.3,z:0}));return[...new Set(L)]});
ok('no wavering in the gate',L.length===1,L.join(' | '));
// the bubble: the same place on the board from wherever one looks
r=await J(()=>{const{W,cam,me,THREE:T}=kvota,V=T.Vector3,el=document.getElementById('bub'),o=[];kvota.S.cash=100;
 const corner=(q,x)=>{const n=q.x/innerWidth*2-1,m=1-q.y/innerHeight*2,d=new V(n,m,.5).unproject(cam).sub(cam.position),t=(x-cam.position.x)/d.x;return[cam.position.y+d.y*t,cam.position.z+d.z*t]};
 const quad=x=>{const s=getComputedStyle(el).transform.match(/matrix3d\((.*)\)/);if(!s)return null;const e=s[1].split(',').map(Number),w=el.offsetWidth,h=el.offsetHeight,pt=(a,b)=>{const q=e[3]*a+e[7]*b+e[15];return{x:(e[0]*a+e[4]*b+e[12])/q,y:(e[1]*a+e[5]*b+e[13])/q}};return[...corner(pt(0,0),x),...corner(pt(w,h),x)]};
 for(const[kind,edge,i,s]of[['shop',W.shopEdge,2,-1],['award',kvota.awards.awardEdge,4,1]]){const a=edge(i,1,new V()).clone(),b=edge(i,-1,new V()).clone(),c=a.clone().add(b).multiplyScalar(.5),R=[];
  for(const[dx,dz,off]of[[1.7,0,0],[1.7,0,.012],[1.5,.5,-.02],[1.9,-.6,.01],[1.3,.2,0]]){Object.assign(me,{x:c.x+s*dx,z:c.z+dz,y:0});cam.position.set(me.x,1.62,me.z);cam.lookAt(c.x,c.y+off,c.z+off);kvota.look();R.push([kvota.target?.kind+kvota.target?.i,el.className,...(quad(c.x)||[])])}
  let D=0;for(const q of R)for(let k=2;k<6;k++)D=Math.max(D,Math.abs(q[k]-R[0][k]));o.push({kind,D,all:R.every(q=>q[0]===kind+i&&q[1].startsWith('on')),q:R[0].slice(2).map(v=>+v.toFixed(2)),edge:[+a.y.toFixed(2),+a.z.toFixed(2)]})}return o});
for(const q of r)ok('the bubble is nailed to the board: '+q.kind,q.all&&q.D<.006,JSON.stringify(q));
console.log(bad?bad+' failed':'all fine');await g.b.close();process.exit(bad?1:0);
