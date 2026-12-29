/* The coffee machine in the sluice room. It works from the first day, a cup costs money, and there is nothing to improve about it. Whoever drinks it does not
   get out of breath for a while and walks a little faster. The computer in charge takes the money and pours; the cup belongs to whoever is quicker. */
import {THREE,HP,clamp,plain,lit,G,usd} from './core.js';
import {solid,cbox,muv,cv,tex,text,STEN,wearSign,ZW} from './world.js';
export const AT=[2.3,ZW-.02],BREW=3.4,/** seconds it works, how much faster, and how much of the breath running still costs */LAST=80,QUICK=1.15,BREATH=.3,/** seconds it takes to drink it */DRINK=2.3;
/** the more has been delivered, the dearer it gets */
export const PRICE=[[0,5],[2e3,10],[1e4,25],[5e4,60],[1e5,120],[25e4,250],[5e5,400]];
export const price=()=>PRICE.findLast(p=>G.S.count>=p[0])[1];
export function makeCoffee(C){
 const g=new THREE.Group(),me=C.me,body=plain(0x5b2f1c,.42),cream=plain(0xcabf9f,.5),dark=plain(0x14130f,.5),steel=plain(0x9a9c98,.32,{metalness:.85}),paper=plain(0xd8d0ba,.8),brown=plain(0x2a1408,.25);
 const add=(geo,m,p=g)=>{const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;p.add(o);return o},bx=(x,y,z,a,b,c,m,r=.012)=>add(muv(cbox(a,b,c,r)).translate(x,y,z),m);
 // built facing +z, its back at z=0. The front has a niche where the cup stands
 const W=.74,H=1.78,D=.56;bx(0,.05,D/2,W-.06,.10,D-.06,dark);bx(0,.10+.40,D/2,W,.80,D,body,.02);bx(0,1.44,D/2,W,.68,D,body,.02);for(const s of[-1,1])bx(s*.265,1.0,D/2,.21,.24,D,body,.006);bx(0,1.0,.14,.34,.24,.28,dark,.004);
 bx(0,.905,D/2+.13,.34,.016,.28,steel,.004);for(let i=0;i<7;i++)bx(-.135+i*.045,.915,D/2+.13,.012,.006,.26,dark,.001);bx(0,1.085,.42,.09,.07,.09,steel);bx(0,1.045,.42,.03,.03,.03,dark,.004);
 bx(0,.50,D+.004,W-.08,.68,.012,cream,.01);bx(0,1.44,D+.004,W-.08,.58,.012,cream,.01);bx(W/2-.09,.50,D+.02,.03,.16,.02,steel);
 const sheet=(x,y,w,h,k,f)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h).translate(x,y,D+.0135),lit(new THREE.MeshStandardMaterial({map:tex(cv(Math.round(w*k),Math.round(h*k),f)),roughness:.6}),{alb:[.4,.34,.26]}));m.receiveShadow=true;g.add(m)};
 sheet(0,1.60,.62,.20,900,(q,w,h)=>{q.fillStyle='#5b2f1c';q.fillRect(0,0,w,h);text(q,'COFFEE',w/2,h*.44,h*.74,'#e8dcbc',{font:STEN,wt:400,mw:w*.92});text(q,'It keeps you awake. That is all we promise.',w/2,h*.88,h*.13,'#e0a81c',{wt:600,mw:w*.92});wearSign(q,w,h)});
 sheet(0,.52,.60,.52,700,(q,w,h)=>{q.fillStyle='#cabf9f';q.fillRect(0,0,w,h);text(q,'ONE CUP PER WORKER',w/2,h*.16,h*.12,'#3a1d12',{mw:w*.9});text(q,'NO MILK. NO REFUNDS.',w/2,h*.34,h*.12,'#7c2415',{mw:w*.9});['Contains coffee, or what the pipes had.','If it moves, return the cup.','The price follows your performance.'].forEach((s,i)=>text(q,s,w/2,h*(.56+i*.14),h*.085,'#3a2a1c',{wt:600,mw:w*.9}));wearSign(q,w,h)});
 // four buttons, one kind
 const lab=['BLACK','BLACKER','TODAY\'S SOUP','TEA (SOLD OUT)'];lab.forEach((s,i)=>{const y=1.425-i*.058;sheet(-.10,y,.34,.042,900,(q,w,h)=>{q.fillStyle='#e4dcc4';q.fillRect(0,0,w,h);text(q,s,w/2,h*.56,h*.72,'#2a1c12',{wt:700,mw:w*.92})});bx(.115,y,D+.016,.05,.034,.022,steel,.006)});
 bx(.235,1.36,D+.012,.09,.17,.02,steel,.006);bx(.235,1.40,D+.024,.006,.04,.006,dark,.001);
 const lamp=new THREE.Mesh(new THREE.SphereGeometry(.013,16,10).translate(.235,1.31,D+.024),new THREE.MeshStandardMaterial({color:0x182010,emissive:0x5dff4a,emissiveIntensity:.5,roughness:.3}));g.add(lamp);
 // the price, written by hand on a piece of tape, again and again
 const pc=document.createElement('canvas');pc.width=256;pc.height=96;const pt=new THREE.CanvasTexture(pc);pt.colorSpace=THREE.SRGBColorSpace;pt.anisotropy=8;const tag=new THREE.Mesh(new THREE.PlaneGeometry(.17,.064).rotateZ(.05).translate(.235,1.49,D+.0150),lit(new THREE.MeshStandardMaterial({map:pt,roughness:.8}),{alb:[.5,.45,.35]}));tag.receiveShadow=true;g.add(tag);
 let shown=0;const write=()=>{const p=price();if(p===shown)return;shown=p;const q=pc.getContext('2d');q.fillStyle='#ddd2ae';q.fillRect(0,0,256,96);q.fillStyle='#8c1f14';q.font='64px "Permanent Marker",cursive';q.textAlign='center';q.textBaseline='middle';q.fillText(usd(p),128,52);pt.needsUpdate=true};
 const cupOf=()=>{const o=new THREE.Group();add(new THREE.LatheGeometry([[0,.004],[.026,.004],[.036,.092],[.0385,.092],[.0385,.096],[.0345,.096],[.0335,.088],[.0245,.008],[0,.008]].map(p=>new THREE.Vector2(...p)),32),paper,o);const c=add(new THREE.CircleGeometry(.0330,28).rotateX(-HP).translate(0,.076,0),brown,o);c.castShadow=false;o.coffee=c;add(new THREE.CylinderGeometry(.0352,.0312,.036,32,1,true).translate(0,.050,0),body,o);return o};
 const cup=cupOf(),sip=cupOf();cup.position.set(0,.918,.42);g.add(cup);const note=new THREE.Mesh(new THREE.CylinderGeometry(.0362,.0322,.030,14,1,true,-.62,1.24).translate(0,.050,0),lit(new THREE.MeshStandardMaterial({map:tex(cv(256,64,(q,w,h)=>{q.fillStyle='#e9e2cc';q.fillRect(0,0,w,h);q.fillStyle='#1c1a18';q.font='56px "Permanent Marker",cursive';q.textAlign='center';q.textBaseline='middle';q.fillText('DENNIS',w/2,h/2+4,236)})),roughness:.8}),{alb:[.6,.57,.48]}));note.visible=false;cup.add(note);C.scene.add(sip);sip.visible=false;const jet=add(new THREE.CylinderGeometry(.0035,.0045,1,8).translate(0,.5,0),brown);jet.castShadow=false;
 const puffT=tex(cv(64,64,(q,w,h)=>{const r=q.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=r;q.fillRect(0,0,w,h)})),steam=[0,1,2].map(i=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:0x9a958a,transparent:true,opacity:0,depthWrite:false}));s.k=i/3;g.add(s);return s});
 g.position.set(AT[0],0,AT[1]);g.rotation.y=Math.PI;C.scene.add(g);solid(AT[0],H/2,AT[1]-D/2,W,H,D,{ent:{kind:'coffee'}});
 const spot=new THREE.Vector3(AT[0],.97,AT[1]-.42),V=new THREE.Vector3(),near=(f,...a)=>C.from(AT[0],AT[1],()=>C.play(f,...a));
 const o={at:spot,price,/** 0 nothing, 1 the cup is ready; below 0: still pouring */state:0,brew:0,drink:0,/** nobody has paid for this one, and there is a name on it */his:false,get ready(){return o.state>0},get busy(){return o.brew>0},
  /** somebody presses the button (by: who; only where the money is kept) */
  use(by){if(o.brew>0)return;if(o.state>0){o.state=0;C.tell(0,0,by);o.taken(by);return}const p=price();if(G.S.cash<p){C.poor(by);return}G.S.cash-=p;C.paid();C.tell(BREW,0,by);o.pour()},
  pour(free){o.state=0;o.brew=BREW;o.his=!!free;if(!free)near('coin',.5);near('button',.35,{at:.15});near('drip',.4,{at:1});near('air',.18,{r:1.6,at:BREW-.35,len:.5})},
  /** the cup has gone to somebody */
  taken(by){o.state=0;o.his=false;o.brew=0;near('grab',.25);if(by===C.id())o.swallow()},
  swallow(){o.drink=DRINK;o.from=true;me.buzz=LAST;me.sta=1;me.spent=false;C.had()},
  put(brew,state){o.brew=clamp(+brew||0,0,BREW);o.state=state?1:0;if(state)o.his=state>1},
  reset(){o.his=false;o.brew=o.state=o.drink=0;me.buzz=0},
  step(dt){if(o.brew>0&&(o.brew-=dt)<=0){o.brew=0;o.state=1;near('bell',.18,{r:1.5,len:.6})}me.buzz=Math.max(0,(me.buzz||0)-dt)},
  hint:k=>o.brew>0?'It is thinking':o.state>0?k('E')+(o.his?'Drink it anyway':'Drink the coffee'):G.S.cash<price()?`Coffee, ${usd(price())}. You can not afford to be awake`:k('E')+`Coffee, ${usd(price())}`,
  draw(dt,time,cam){const n=Math.hypot(cam.position.x-AT[0],cam.position.z-AT[1])<16;write();const f=o.brew>0?1-o.brew/BREW:0,on=o.brew>0?ss(.12,.2,f):o.state;cup.visible=on>0;note.visible=o.his;const lv=o.state>0?1:ss(.3,.92,f);cup.coffee.position.y=(lv-1)*.055;cup.coffee.scale.setScalar(.78+.22*lv);
   jet.visible=o.brew>0&&f>.28&&f<.92;if(jet.visible){const y=.918+.076+(lv-1)*.055;jet.position.set(Math.sin(time*31)*.0007,y,.42);jet.scale.y=1.03-y}
   lamp.material.emissive.setHex(o.brew>0?0xffa21a:0x5dff4a);lamp.material.emissiveIntensity=o.brew>0?(Math.sin(time*14)>0?3:.4):.7;if(o.brew>0)g.position.x=AT[0]+Math.sin(time*63)*.0012;
   for(const s of steam){s.k=(s.k+dt*.42)%1;s.visible=n&&(o.state>0||f>.4);s.position.set(Math.sin(time*1.3+s.k*7)*.012,1.0+s.k*.13,.45);s.scale.setScalar(.03+s.k*.07);s.material.opacity=.28*Math.sin(s.k*Math.PI)}},
  /** the cup in his hand: off the machine, up to the mouth, two gulps, and away with it. The hand (js/mine.js) holds what it finds here, so this comes first. free: nothing else is in his hands */
  cup:sip,sipping(dt,cam,free){const was=o.drink;if(was<=0){sip.visible=false;return}o.drink=Math.max(0,was-dt);const t=DRINK-o.drink,come=ss(.16,.62,t),up=ss(.62,1.0,t)*(1-ss(1.72,2.0,t)),tip=ss(.86,1.18,t)*(1-ss(1.60,1.84,t)),off=ss(1.95,DRINK,t);
   sip.visible=free&&o.drink>0;sip.position.copy(V.set(.15-.09*up+.10*off,-.25+.085*up+.015*tip-.42*off,-.43+.10*up+.12*off).applyQuaternion(cam.quaternion)).add(cam.position);if(come<1&&o.from){if(sip.position.distanceTo(spot)<1.5)sip.position.lerp(V.copy(spot).setY(.918),1-come);else o.from=false}
   sip.quaternion.copy(cam.quaternion).slerp(FLAT.setFromEuler(E.set(0,me.yaw,0)),1-Math.max(up,off)).multiply(Q.setFromEuler(E.set(1.15*tip,0,.06*up)));sip.coffee.visible=t<1.45;
   for(const a of[1.2,1.55])if(was>DRINK-a&&o.drink<=DRINK-a)C.play('squelch',.16,{r:1.7,len:.25})}};
 const Q=new THREE.Quaternion(),FLAT=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ');
 return o}
const ss=(a,b,t)=>{t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t)};
