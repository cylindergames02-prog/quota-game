/* The office telephone. It rings now and then; whoever answers gets a small job with a time limit.
   Done in time: double pay for a while. Not done, or not answered: nothing happens. Nothing at all. */
import {THREE,G,HP,TAU,rnd,pick,clamp,plain,val,fmt} from './core.js';
import {solid,cbox,muv,PHONE} from './world.js';
const AT=PHONE;
/* key: which counter has to grow (G.S.stat), n: by how much, t: seconds, pay: seconds of double pay */
export const JOBS=[
 {key:'pieces',pay:60,mk:()=>{const n=Math.round(val('depth')*.9/5)*5;return[n,85+n*.2]},title:n=>`Release ${fmt(n)} pieces of junk`,say:'The office is expecting numbers. Large ones. Now, please.'},
 {key:'open',pay:60,mk:()=>[4,70],title:n=>`Open ${n} crates`,say:'A crate has gone missing. Open some others until you feel better about it.'},
 {key:'full',pay:75,mk:()=>[1,80+val('depth')*.35],title:()=>'Release a sluice filled to the brim',say:'Somebody downstairs has ordered a full one.'},
 {key:'long',pay:60,mk:()=>[6,80],title:n=>`Land ${n} throws from at least 3 metres`,say:'A visitor is watching. Try to look as if you enjoy this.'},
 {key:'flushed',pay:60,if:()=>G.S.count>=150,mk:()=>[1,60],title:()=>'Send somebody down the sluice',say:'Drain inspection. Somebody has to go down. A volunteer has already been chosen.'},
 {key:'pour',pay:60,if:()=>G.S.count>=150,mk:()=>[2,80],title:n=>`Pour ${n} crates empty`,say:'Our lawyers say you are allowed to simply tip them over.'},
 {key:'sweep',pay:60,mk:()=>[12,55],title:n=>`Sweep the floor for ${n} seconds`,say:'We are having guests. They are the kind that looks at floors.'},
 {key:'run',pay:60,mk:()=>[90,70],title:n=>`Run ${n} metres`,say:'It is wellness day. Participation is voluntary and will be checked.'},
 {key:'still',pay:60,mk:()=>[10,30],title:n=>`Stand perfectly still for ${n} seconds`,say:'We are counting the employees. Do not move. The number has to be right this time.'}];
const LATE=['You took too long. This has been noted.','Never mind. Somebody else did it. There is nobody else.'],GOOD=['Good. Double pay, for a moment.','The office is pleased. That is rare. Double pay.','Adequate. Enjoy your double pay.'];
export function makePhone(scene,{ring,say,ding}){
 const g=new THREE.Group(),red=plain(0xa31812,.34),dark=plain(0x15140f,.5),cream=plain(0xd9cfb4,.5),brass=plain(0xb08a3a,.3,{metalness:.8});
 const add=(geo,m,p=g)=>{const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;p.add(o);return o},bx=(x,y,z,a,b,c,m,r=.012,p)=>add(muv(cbox(a,b,c,r)).translate(x,y,z),m,p),cy=(x,y,z,r0,r1,l,m,p,rx=HP)=>add(new THREE.CylinderGeometry(r0,r1,l,28).rotateX(rx).translate(x,y,z),m,p);
 // built facing +z, then turned to the hall
 bx(0,0,.018,.30,.44,.036,dark);bx(0,-.015,.075,.25,.36,.09,red,.03);bx(0,.045,.125,.17,.16,.014,cream,.006);
 for(let i=0;i<12;i++)bx(-.05+i%3*.05,.10-(i/3|0)*.037,.137,.034,.026,.012,dark,.005);
 bx(0,-.115,.123,.16,.05,.006,cream,.002);for(let i=0;i<5;i++)bx(-.05+i*.025,-.115,.127,.006,.034,.004,dark,.001);
 const bells=[-1,1].map(s=>add(new THREE.SphereGeometry(.052,28,14,0,TAU,0,HP).rotateX(HP).translate(s*.062,.205,.055),brass));cy(0,.205,.085,.009,.009,.02,dark);
 const lamp=new THREE.Mesh(new THREE.SphereGeometry(.026,20,12).translate(0,.292,.05),new THREE.MeshStandardMaterial({color:0x40120c,emissive:0xff3a18,emissiveIntensity:.1,roughness:.3}));g.add(lamp);cy(0,.292,.03,.034,.034,.03,dark);
 // the receiver lies in two forks at the left
 for(const y of[.095,-.115])bx(-.150,y,.075,.045,.025,.06,dark,.006);
 const h=new THREE.Group();h.position.set(-.165,-.01,.125);bx(0,0,.012,.040,.24,.030,red,.012,h);for(const y of[.115,-.115])cy(0,y,-.004,.036,.030,.042,red,h);g.add(h);
 const pts=[];for(let i=0;i<=150;i++){const t=i/150,a=t*TAU*17;pts.push(new THREE.Vector3(-.165+t*.10+Math.cos(a)*.010,-.145-Math.sin(t*Math.PI)*.15-t*.045,.10-t*.035+Math.sin(a)*.010))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),420,.0032,6),dark);
 g.position.set(...AT);g.rotation.y=-HP;scene.add(g);
 solid(AT[0]-.08,AT[1],AT[2],.18,.60,.44,{walk:false,ent:{kind:'phone'}});
 const o={g,job:null,ringing:0,wait:75,double:0,lift:0,next:null,
  /** seconds between calls; counters are read from the running statistics */
  step(dt,moving){const S=G.S;o.double=Math.max(0,o.double-dt);
   if(o.job){const j=o.job;if(j.key==='still'){if(moving)S.stat.still=j.from;else if(j.t0-j.t>2)S.stat.still=(S.stat.still||0)+dt}
    j.t-=dt;j.now=Math.min(j.n,(S.stat[j.key]||0)-j.from);if(j.now>=j.n){o.job=null;o.double=j.pay;o.wait=rnd(100,170);S.stat.jobs=(S.stat.jobs||0)+1;ding(true);say(pick(GOOD))}else if(j.t<=0){o.job=null;o.wait=rnd(70,130);ding(false);say(pick(LATE))}}
   else if(o.ringing>0){const was=o.ringing;o.ringing-=dt;if(Math.floor(was/2.6)!==Math.floor(o.ringing/2.6))ring();if(o.ringing<=0)o.wait=rnd(60,110)}
   else if(S.count>=60&&o.double<=0&&(o.wait-=dt)<=0){o.ringing=31;ring()}},
  answer(){if(o.job||o.ringing<=0)return false;o.ringing=0;o.lift=1.6;const L=JOBS.filter(j=>(!j.if||j.if())&&j!==o.last),J=o.next||pick(L);o.next=null;o.last=J;const[n,t]=J.mk();o.job={key:J.key,n,t,t0:t,pay:J.pay,title:J.title(n),from:G.S.stat[J.key]||0,now:0};say(J.say);return true},
  /** a guest only watches the clock; everything else comes from the host */
  follow(dt){o.double=Math.max(0,o.double-dt);if(o.job)o.job.t=Math.max(0,o.job.t-dt);if(o.ringing>0){const was=o.ringing;o.ringing=Math.max(0,o.ringing-dt);if(Math.floor(was/2.6)!==Math.floor(o.ringing/2.6))ring()}},
  state:()=>[o.job&&{title:o.job.title,n:o.job.n,now:o.job.now,t:o.job.t,t0:o.job.t0},o.ringing,o.double],
  put([job,r,d]){const had=o.job;if(o.ringing<=0&&r>0)ring();if(r<=0&&o.ringing>0&&job)o.lift=1.6;o.job=job;o.ringing=r;if(had&&!job)ding(d>0);o.double=d},
  reset(){o.job=null;o.ringing=0;o.wait=75;o.double=0},
  draw(dt,time){const r=o.ringing>0&&(o.ringing%2.6)>1.0;o.lift=Math.max(0,o.lift-dt);const k=clamp(Math.min(o.lift*5,(1.6-o.lift)*5),0,1);
   h.position.set(-.165-k*.02+(r?Math.sin(time*90)*.003:0),-.01+k*.05,.125+k*.12);h.rotation.set(k*.5,0,r?Math.sin(time*83)*.035:0);for(const[i,b]of bells.entries())b.position.x=r?Math.sin(time*97+i*2)*.002:0;
   lamp.material.emissiveIntensity=o.ringing>0?(Math.sin(time*12)>0?7:.6):o.job?1.2:.1}};
 return o}
