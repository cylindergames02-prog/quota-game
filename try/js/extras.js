/* What money buys when there is nothing sensible left to buy. None of it is good for anything, and that is the point:
   1 the red button in gold, 2 polished hard hats, 3 the employee of the month on the wall, 4 confetti at every flush, 5 a thank you (js/small.js, extra5) */
import {THREE,plain,lit,rnd,TAU} from './core.js';
import {btn,cbox,muv,cv,tex,text,STEN,ZW,PX,PR} from './world.js';
const PAPER=['#d8b13a','#b8351f','#2f6fb0','#e9e2cf','#3f8a4a'];
/** the crane as it would like to be remembered: in oil */
const oil=(g,W,H)=>{const bg=g.createRadialGradient(W*.5,H*.42,20,W*.5,H*.45,H*.75);bg.addColorStop(0,'#b8965a');bg.addColorStop(1,'#3a2a16');g.fillStyle=bg;g.fillRect(0,0,W,H);g.lineCap='round';g.lineJoin='round';
 const L=(p,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x*W,y*H):g.moveTo(x*W,y*H));g.stroke()};
 for(const[w,c,o]of[[46,'#2b1d08',.012],[38,'#b9861c',0],[10,'#ecc764',-.018]])L([[.34+o,-.02],[.38+o,.16],[.63+o,.30],[.50+o,.47]],w,c);
 for(const[x,y]of[[.38,.16],[.63,.30],[.50,.47]]){g.fillStyle='#17130d';g.beginPath();g.arc(x*W,y*H,27,0,TAU);g.fill();g.fillStyle='#4d4636';g.beginPath();g.arc(x*W-6,y*H-6,10,0,TAU);g.fill()}
 L([[.27,.55],[.73,.55]],30,'#16140f');L([[.28,.542],[.72,.542]],6,'#8a8168');for(const s of[-1,1]){L([[.5+s*.21,.55],[.5+s*.25,.67],[.5+s*.17,.74]],20,'#1c1913');L([[.5+s*.215,.56],[.5+s*.253,.665]],5,'#857b62');L([[.5+s*.08,.55],[.5+s*.10,.66],[.5+s*.05,.72]],16,'#1c1913')}
 // a bow tie: it is a formal portrait
 g.fillStyle='#7d1710';g.beginPath();g.moveTo(W*.5,H*.505);g.lineTo(W*.41,H*.465);g.lineTo(W*.41,H*.545);g.closePath();g.fill();g.beginPath();g.moveTo(W*.5,H*.505);g.lineTo(W*.59,H*.465);g.lineTo(W*.59,H*.545);g.closePath();g.fill();
 for(let i=0;i<500;i++){g.strokeStyle=`rgba(${Math.random()<.5?'255,226,160':'20,12,4'},${rnd(.02,.07)})`;g.lineWidth=rnd(1,4);const x=rnd(0,W),y=rnd(0,H*.8),a=rnd(-.6,.6);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*rnd(10,50),y+Math.sin(a)*rnd(10,50));g.stroke()}
 g.fillStyle='#b08a34';g.fillRect(W*.12,H*.80,W*.76,H*.15);text(g,'EMPLOYEE OF THE MONTH',W/2,H*.845,32,'#1c1407',{mw:W*.70});text(g,'THE CRANE. AGAIN.',W/2,H*.910,26,'#1c1407',{mw:W*.6})};
export function makeExtras(C){
 let lv=0;const red=[btn.material.color.getHex(),btn.material.emissive.getHex(),btn.material.metalness,btn.material.roughness];
 const g=new THREE.Group(),gold=plain(0xe0ad42,.36,{metalness:.45}),add=(geo,m)=>{const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;g.add(o);return o};g.name='portrait';g.visible=false;
 // hung a little crooked, high up, where everybody has to look up to it
 const W=.96,H=1.24;for(const s of[-1,1]){add(muv(cbox(W+.20,.11,.07,.016)).translate(0,s*(H/2+.045),.035),gold);add(muv(cbox(.11,H,.07,.016)).translate(s*(W/2+.045),0,.035),gold);add(muv(cbox(W+.06,.03,.09,.008)).translate(0,s*(H/2+.01),.045),gold);add(muv(cbox(.03,H,.09,.008)).translate(s*(W/2+.01),0,.045),gold)}
 let done=false;const paint=()=>{if(done)return;done=true;const o=add(new THREE.PlaneGeometry(W,H).translate(0,0,.03),lit(new THREE.MeshStandardMaterial({map:tex(cv(480,640,oil)),roughness:.45}),{alb:[.45,.36,.22]}));o.castShadow=false;add(muv(cbox(W,H,.02,.002)).translate(0,0,.012),plain(0x2a2016,.9))};
 g.position.set(5.75,3.51,ZW-.004);g.rotation.set(0,Math.PI,.025);C.scene.add(g);
 const o={get lv(){return lv},group:g,
  set(v){if(v===lv)return;lv=v;const m=btn.material,k=v>=1;m.color.setHex(k?0xc9962e:red[0]);m.emissive.setHex(k?0x9a5a08:red[1]);m.metalness=k?.85:red[2];m.roughness=k?.20:red[3];if(v>=3)paint();g.visible=v>=3},
  /** the hat of a colleague: his own colour, but one can see oneself in it */
  hat(m){const k=lv>=2;if(!m||m.shiny===k)return;m.shiny=k;m.metalness=k?.92:0;m.roughness=k?.16:1},
  /** the sluice opens */
  flush(){if(lv>=4)for(let i=0;i<150;i++){const a=i/150*TAU,r=PR+.25,s=rnd(.6,2.4);C.puff(PX+Math.cos(a)*r,.35,Math.sin(a)*r,-Math.cos(a)*s,rnd(3,5.6),-Math.sin(a)*s,rnd(1.6,3.2),PAPER[i%5],rnd(2.6,3.8))}}};
 return o}
