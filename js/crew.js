/* The other workers, as you see them: everybody wears the same overalls and vest, only the hard hat has a colour of its own. */
import {THREE,HP,TAU,plain,scene,clamp,mix} from './core.js';
import {tex,cv,text,muv,cbox,basketParts} from './world.js';
import {makeBroom} from './broom.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const HATS=[0xd9a514,0xd8d5cc,0x2f6fb0,0xb8351f,0x3f8a4a],hatOf=id=>HATS[(id-1)%5];
const V=new THREE.Vector3(),A=new THREE.Vector3(),MX=new THREE.Matrix4(),Q=new THREE.Quaternion(),SV=new THREE.Vector3(),EU=new THREE.Euler();
const CLOTH=plain(0x39465a,.92),VEST=plain(0xd9661a,.8),TAPE=plain(0xc9cdc8,.32),BOOT=plain(0x1c1815,.6),GLOVE=plain(0x8a6a3a,.85),SKIN=plain(0xc08a68,.62),HAIR=plain(0x2b2018,.95),WHITE=plain(0xe6e2d8,.35),DARK=plain(0x14110f,.3);
/** a rounded limb from (0,0) down to (0,-l); depth: how flat it is */
const limb=(r0,r1,l,depth=1,n=18)=>{const p=[];for(let i=0;i<=5;i++){const a=i/5*HP;p.push(new THREE.Vector2(Math.sin(a)*r1,-l+r1*.8-Math.cos(a)*r1*.8))}for(let i=1;i<6;i++)p.push(new THREE.Vector2(mix(r1,r0,i/6)+Math.sin(i*2.1)*.003,mix(-l+r1*.8,-r0*.8,i/6)));for(let i=0;i<=5;i++){const a=i/5*HP;p.push(new THREE.Vector2(Math.max(.0001,Math.cos(a)*r0),-r0*.8+Math.sin(a)*r0*.8))}p[0].x=.0001;return new THREE.LatheGeometry(p,n).scale(1,1,depth)};
/** a round body through rings [y, half width, half depth, z] */
const loft=(R,n=26)=>{const P=[],I=[],m=n+1;for(const[y,w,d,z=0]of R)for(let i=0;i<=n;i++){const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a),k=.82;P.push(Math.sign(c)*Math.abs(c)**k*w,y,Math.sign(s)*Math.abs(s)**k*d+z)}for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const a=j*m+i,b=a+m;I.push(a,b,a+1,b,b+1,a+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal;for(let j=0;j<R.length;j++){const a=j*m,b=a+n;V.fromBufferAttribute(N,a).add(A.fromBufferAttribute(N,b)).normalize();N.setXYZ(a,V.x,V.y,V.z);N.setXYZ(b,V.x,V.y,V.z)}return muv(g)};
const mesh=(p,m,...G)=>{const o=new THREE.Mesh(G.length>1?mergeGeometries(G.map(g=>{const q=g.index?g.toNonIndexed():g;for(const k in q.attributes)if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);if(!q.attributes.uv)muv(q);return q})):G[0],m);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const ball=(r,x,y,z,sx=1,sy=1,sz=1,n=18)=>new THREE.SphereGeometry(r,n,n*.7|0).scale(sx,sy,sz).translate(x,y,z);
/** a mark that floats over what somebody points at; seen through everything, for a few seconds. kind: 0 this crate, 1 this spot, 2 watch out.
    It stays with the crate (e) when that moves, and waits at the edge of the picture while one looks elsewhere. */
export const SAYS=['THIS ONE','OVER HERE','WATCH OUT'];
/** an arrow over a crate or a spot, with a name and a few words. tint: always this colour */
export function makeMark(id,name,says=SAYS,tint=''){const T=[],skin=k=>T[k]??=tex(cv(320,200,(c,w,h)=>{const col=tint||(k===2?'#e0402a':'#'+new THREE.Color(hatOf(id)).getHexString());c.shadowColor='#000';c.shadowBlur=10;text(c,name,w/2,26,30,'#cfc9bb',{mw:300});text(c,says[k],w/2,74,50,k===2&&!tint?'#ff8a70':'#f1ece0',{mw:300});c.fillStyle=col;c.beginPath();c.moveTo(w/2-44,112);c.lineTo(w/2+44,112);c.lineTo(w/2,186);c.closePath();c.fill();c.lineWidth=5;c.strokeStyle='#14130f';c.stroke()}));
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:skin(1),transparent:true,depthTest:false,depthWrite:false,fog:false}));s.center.set(.5,.08);s.renderOrder=50;s.visible=false;scene.add(s);let t=0,on=null,kind=1,side=1,sx=0,sy=0,ox=0,oy=0,edge=null,fresh=true;const at=new THREE.Vector3(),P=new THREE.Vector3();
 return{show(p,k=1,e=null){at.copy(p);on=e;kind=k;s.material.map=skin(k);t=k===2&&!tint?4:6},hide(){t=Math.min(t,.2)},draw(dt,cam){t-=dt;s.visible=t>0;if(t<=0){on=null;fresh=true;return}if(on){const q=on.b?on.b.isValid()?on.b.translation():null:on.x!=null?on:null;if(q)at.set(q.x,q.y+on.T.s[1]/2,q.z);else on=null}
  const hop=tint?0:Math.abs(Math.sin(t*(kind===2?9:4)))*.03;P.set(at.x,at.y+.06,at.z);const d=Math.max(2.5,cam.position.distanceTo(P));P.y+=hop*Math.max(1,d*.3);let k=.13*d;
  // out of the picture: it hangs at the edge, on the side to which one has to turn. Right behind one's back it does not change sides all the time,
  // and between the place itself and the edge it glides
  P.applyMatrix4(cam.matrixWorldInverse);const h=Math.tan(cam.fov*Math.PI/360),w=h*cam.aspect,z=-P.z;let x=z>.1?P.x/z/w:9,y=z>.1?P.y/z/h:9;const out=Math.abs(x)>.88||y>.62||y<-.84;
  if(out){if(z<=.1||Math.abs(x)>.88){if(Math.abs(Math.atan2(P.x,z))<2.5)side=P.x<0?-1:1;x=side*.88;y=P.y/Math.max(1,Math.hypot(P.x,P.z))/h}y=clamp(y,-.84,.62)}
  if(fresh)ox=oy=0;else if(out!==edge){ox=sx-x;oy=sy-y}else if(out&&Math.abs(x-sx+ox)>.8)ox=sx-x;fresh=false;edge=out;const e=Math.exp(-dt*12);ox*=e;oy*=e;sx=x+ox;sy=y+oy;
  if(out||Math.abs(ox)+Math.abs(oy)>.004){P.set(sx*w*3,sy*h*3,-3);k=.13*3}
  s.position.copy(P).applyMatrix4(cam.matrixWorld);s.scale.set(k*1.6,k,1);s.material.opacity=clamp(t*2,0,1)},gone(){scene.remove(s);for(const m of T)m?.dispose();s.material.dispose()},get on(){return t>0},get kind(){return kind},at}}
export function makeWorker(id,name){
 const g=new THREE.Group(),grp=(p,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);p.add(o);return o},hat=plain(hatOf(id),.38);
 const hips=grp(g,0,.93,0),chest=grp(hips,0,.06,0),head=grp(chest,0,.56,.0);
 mesh(hips,CLOTH,loft([[-.13,.10,.09],[-.10,.155,.115],[0,.172,.122],[.10,.160,.115],[.14,.15,.11]]));
 mesh(chest,CLOTH,loft([[-.02,.158,.115],[.12,.168,.122],[.30,.190,.128],[.41,.188,.115,-.005],[.47,.135,.088,-.008],[.505,.070,.066,0],[.53,.062,.060,.004]]));
 mesh(chest,VEST,loft([[.02,.170,.128],[.12,.178,.134],[.30,.198,.139],[.41,.194,.124,-.005],[.462,.146,.098,-.008]]));
 for(const y of[.10,.26])mesh(chest,TAPE,loft([[y-.024,y<.2?.178:.1965,y<.2?.135:.1395],[y+.024,y<.2?.183:.1995,y<.2?.138:.1405]]));for(const s of[-1,1])mesh(chest,TAPE,cbox(.042,.19,.008,.002).rotateX(-.10).translate(s*.085,.355,.130),cbox(.042,.19,.008,.002).rotateX(.06).translate(s*.085,.355,-.136));
 // head: tired, not shaved this week
 mesh(head,SKIN,ball(.098,0,.105,.004,.86,1.14,.98,28),limb(.052,.050,.12).translate(0,.06,-.008),ball(.017,0,.092,.100,.85,1.2,1),ball(.022,0,.105,.090,.6,1.7,.7),...[-1,1].map(s=>ball(.024,s*.086,.100,-.006,.42,1.1,.8)),ball(.05,0,.030,.040,.95,.62,.9));
 mesh(head,HAIR,ball(.101,0,.115,-.010,.87,1.06,.99,24).translate(0,.004,-.004),...[-1,1].map(s=>cbox(.036,.009,.012,.003).rotateZ(s*-.14).translate(s*.034,.139,.0935)),cbox(.058,.013,.016,.004).translate(0,.063,.0965));
 {const f=ball(.0995,0,.082,.012,.87,.98,.96,28);mesh(head,SKIN,f)}
 const eyes=[-1,1].map(s=>mesh(head,WHITE,ball(.0135,s*.034,.112,.0865,1.15,.72,.7)));for(const s of[-1,1])mesh(head,DARK,ball(.0062,s*.034,.112,.0955,1,1,.5));mesh(head,SKIN,...[-1,1].map(s=>ball(.0150,s*.034,.1195,.0855,1.2,.62,.78)));mesh(head,DARK,cbox(.036,.004,.006,.001).translate(0,.044,.0955));void eyes;
 mesh(head,hat,(()=>{const p=[];for(let i=0;i<=12;i++){const a=i/12*HP;p.push(new THREE.Vector2(Math.max(.0001,Math.cos(a)*.122),Math.sin(a)*.112))}return new THREE.LatheGeometry(p,30).scale(.96,1,1.10).translate(0,.150,-.004)})(),new THREE.CylinderGeometry(.128,.134,.010,30).scale(.97,1,1.12).translate(0,.150,0),ball(.062,0,.150,.108,1.3,.10,.75),cbox(.030,.022,.20,.010).translate(0,.258,-.004));
 const arm=s=>{const sh=grp(chest,s*.212,.425,-.005),el=grp(sh,0,-.275,0);mesh(sh,CLOTH,limb(.066,.050,.31));mesh(el,CLOTH,limb(.051,.040,.24));const h=grp(el,0,-.235,0);mesh(h,GLOVE,limb(.038,.045,.10,.72),ball(.018,s*-.032,-.045,.022,1,1.9,1));return{sh,el,h}},leg=s=>{const hp=grp(hips,s*.092,-.05,0),kn=grp(hp,0,-.42,0);mesh(hp,CLOTH,limb(.088,.066,.47));mesh(kn,CLOTH,limb(.066,.056,.36));mesh(kn,BOOT,limb(.060,.056,.16).translate(0,-.27,0),loft([[-.462,.050,.135,.050],[-.440,.053,.140,.052],[-.405,.052,.130,.046],[-.37,.050,.080,.008]]));return{hp,kn}};
 const L=[arm(-1),arm(1)],F=[leg(-1),leg(1)];
 // the basket
 const bas=new THREE.Group();{for(const{g:q,mat}of basketParts(.52).parts){const m=new THREE.Mesh(q,mat);m.castShadow=m.receiveShadow=true;bas.add(m)}g.add(bas)}bas.visible=false;
 const label=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(cv(512,96,(c,w,h)=>{c.shadowColor='#000';c.shadowBlur=12;text(c,name,w/2,h/2,58,'#f1ece0',{mw:480})})),transparent:true,depthWrite:false,fog:false}));label.scale.set(.96,.18,1);g.add(label);
 const broom=makeBroom(scene);broom.build(0);scene.add(g);
 g.userData.nm=name;const o={g,id,name,x:0,y:0,z:0,yaw:0,pitch:0,vx:0,vz:0,fl:0,bag:[],tx:0,ty:0,tz:0,tyaw:0,tpitch:0,ph:0,lean:0,sq:0,car:0,hit:0,shove:0,point:0,mark:makeMark(id,name),broom,fresh:true,
  /** what the network said last */
  set(s){[o.tx,o.ty,o.tz,o.tyaw,o.tpitch,o.fl,o.n,o.hold]=s;if(o.fresh||Math.hypot(o.tx-o.x,o.tz-o.z)>4){o.x=o.tx;o.y=o.ty;o.z=o.tz;o.yaw=o.tyaw;o.fresh=false}},
  draw(dt,cam,putItem,foot){const k=1-Math.exp(-dt*13),px=o.x,pz=o.z;o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*(1-Math.exp(-dt*20));o.z+=(o.tz-o.z)*k;let d=((o.tyaw-o.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;o.yaw+=d*k;o.pitch+=(o.tpitch-o.pitch)*k;
   if(dt>0){o.vx+=((o.x-px)/dt-o.vx)*.3;o.vz+=((o.z-pz)/dt-o.vz)*.3}const v=Math.hypot(o.vx,o.vz),run=clamp((v-4.6)/2,0,1),fwd=-(o.vx*Math.sin(o.yaw)+o.vz*Math.cos(o.yaw)),dir=fwd<-.3?-1:1,w=clamp(v/3,0,1),air=o.fl&2?1:0;
   const was=o.ph;o.ph+=dt*v*1.75*dir;if(!air&&v>.6&&Math.floor(was/Math.PI)!==Math.floor(o.ph/Math.PI))foot?.(o);const s=Math.sin(o.ph),c=Math.cos(o.ph),amp=mix(.5,.95,run)*w;
   g.position.set(o.x,o.y+Math.abs(c)*.028*w-.02*w,o.z);g.rotation.y=o.yaw+Math.PI;o.lean+=((run*.16+(o.fl&8?.10:0)+(o.fl&16?.18:0)+(o.fl&512?.42+.45*o.sq:0))*(dir>0?1:-.4)-o.lean)*k;/* down on their heels to reach somebody below */o.sq+=((o.fl&512&&o.pitch<-.3?1:0)-o.sq)*(1-Math.exp(-dt*9));o.st=(o.st||0)+((o.fl&1024?1:0)-(o.st||0))*(1-Math.exp(-dt*8));hips.position.y=.93-.44*Math.max(o.sq,o.st*.86);hips.rotation.x=o.lean;chest.rotation.y=s*.10*w;chest.rotation.x=(o.fl&32?.45:0)*(.5+.5*Math.sin(o.ph*2+performance.now()/160));
   o.hit*=Math.exp(-dt*7);head.rotation.set(-o.pitch*.62-o.lean+o.hit,-s*.08*w,o.hit*.5);
   for(const[i,q]of F.entries()){const e=i?1:-1,a=s*e,b=c*e;q.hp.rotation.x=-o.lean+mix(air?(i?-.7:.15):-a*amp,i?-1.05:-1.35,o.sq);q.kn.rotation.x=mix(air?.9:Math.max(0,b)*amp*1.25+.05,i?1.75:1.80,o.sq);q.hp.rotation.z=(i?1:-1)*.16*o.sq;if(o.st>.01){q.hp.rotation.x=mix(q.hp.rotation.x,-1.5,o.st);q.kn.rotation.x=mix(q.kn.rotation.x,1.42,o.st)}}
   const carry=o.hold||o.n>0&&!(o.fl&4)||o.fl&16?1:0;o.car+=(carry-o.car)*(1-Math.exp(-dt*9));const cr=o.car,up=clamp(o.pitch,-.8,.8)*.3;o.shove=Math.max(0,o.shove-dt*4);o.point=Math.max(0,o.point-dt);o.mark.draw(dt,cam);
   for(const[i,q]of L.entries()){const e=i?1:-1,a=-s*e*amp*.8;let sx=mix(a-.08,-.52-up,cr),ex=mix(-.28-run*.9*w-.1,-.95,cr),sz=mix(e*.09,e*.04,cr);if(o.fl&4){sx=i?-.42+Math.sin(o.ph)*.08:-.72;ex=i?-.75:-.45;sz=-e*.22}if(o.fl&32&&!cr){sx=-1.35;ex=-.5;sz=-e*.2}if(o.st>.01){sx=mix(sx,-.75,o.st);ex=mix(ex,-.62,o.st);sz=mix(sz,e*.02,o.st)}if(o.fl&256){sx=-2.55;ex=-.35;sz=-e*.12}if(o.fl&512){sx=mix(-.62,i?-.62:.15,o.sq);ex=mix(-.55,i?-.06:-.75,o.sq);sz=mix(-e*.30,i?-.04:.12,o.sq)}if(o.shove){sx=mix(sx,-1.55,o.shove);ex=mix(ex,-.05,o.shove)}if(i&&o.point>0){const p=Math.min(1,o.point*3);sx=mix(sx,-1.5-o.pitch,p);ex=mix(ex,-.06,p)}q.sh.rotation.set(sx-o.lean,0,sz);q.el.rotation.x=ex}
   bas.visible=o.n>0&&!o.hold&&!(o.fl&20);if(bas.visible){bas.position.set(0,1.10-Math.sin(o.lean)*.1,.42);let i=0;for(const t of o.bag){const a=i*2.4,r=.05+.13*Math.sqrt((i%9)/9);V.set(Math.cos(a)*r*1.15,1.10+.02+(i/9|0)*.06+(i%3)*.018,.42+Math.sin(a)*r*.75).applyAxisAngle(SV.set(0,1,0),g.rotation.y).add(g.position);const z=Math.min(1,.10/t.R);MX.compose(V,Q.setFromEuler(EU.set(a,a*2,a*3)),SV.set(z,z,z));putItem(t,MX,true);i++}}
   const dc=Math.hypot(cam.position.x-o.x,cam.position.z-o.z);label.position.set(0,2.02,0);label.material.opacity=clamp((26-dc)/8,0,1)*.9;const ls=clamp(dc/6,.7,2);label.scale.set(.96*ls,.18*ls,1);
   broom.on=!!(o.fl&4);broom.busy=!!(o.fl&64);broom.kind=o.fl&128?1:0;broom.air.busy=broom.busy;broom.d=broom.busy?1.05+.35*Math.sin(performance.now()/210):.52;broom.lift=broom.busy?.0:.05;V.set(o.x,o.y+1.86,o.z);broom.draw(dt,{position:V},o,false)},
  gone(){o.mark.gone();scene.remove(g);g.traverse(q=>{q.geometry?.dispose()});for(const q of broom.parts)scene.remove(q);label.material.map.dispose();label.material.dispose();hat.dispose()}};
 return o}
