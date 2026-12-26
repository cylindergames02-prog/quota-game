/* The monitoring desk in the corner of the sluice room opposite the achievement board, after the owner's picture: an angled control desk with two
   rows of screens round the corner, one swivel chair, a paging microphone. It stands in the open, there are no walls round it (the owner wants it so).
   Only what stands still is built here (called from world.js); what the screens show, the sitting down and the microphone are in cctv.js and mic.js. */
import {THREE,HP,TAU,T,lit,plain,paint,sr} from './core.js';
/** the chair in the middle of it all, which way one looks from there, where somebody gets up to, and the foot of the microphone */
export const SEAT=[13.45,7.30],FACE=HP*2.5,UP=[12.66,6.51],MIC=[13.60,.74,7.93];
/** the screens: middle, how they are turned; w and h of the glass */
export const SCREENS=[],GLASS=[.524,.393];
/** is this spot at the desk? m: that much further out */
export const within=(x,z,m=0)=>x>11.2-m&&z>5.05-m;
export function buildOffice({M,put,box,rod,cable,at,muv,cbox,cylG,lathe,solid,sign,group,frame,cv,tex,text,blots,wearSign,scene,XE,ZW,spot}){
 const carpet=plain(0x39424f,.96),desk=plain(0xb7b9ae,.42),creamP=plain(0xb9b6a4,.55),slab=plain(0x2a3040,.5),dark=plain(0x15171c,.6),steel=paint(0x56646a,{wear:.34}),ivory=plain(0xcfc9b4,.5),fabric=plain(0x14161b,.95),hatY=plain(0xe0b010,.35),orange=plain(0xe9781f,.8);
 // a unit; the front of the back wing; where the two wings end; how deep the bend is. The desk is the same on both sides of the corner: mi turns a spot (x, z) over to the other wing
 const WU=.66,ZF=8.36,XA=11.40,XB=XA+4*WU,S=WU*Math.SQRT1_2,XF=XB+S,ZB=ZF-S,ZE=ZB-4*WU,V=new THREE.Vector3(),mi=(x,z)=>[z+XF-ZF,x+ZF-XF];
 // a tube under a hood over each wing
 {const glow=new THREE.MeshBasicMaterial({color:new THREE.Color(1.7,1.95,1.9)});glow.userData.emit=[3.2,3.6,3.5];const tube=(x,z,ry)=>{frame(new THREE.Matrix4().makeRotationY(ry).setPosition(x,2.38,z),()=>{box(0,.05,.16,1.5,.03,.20,steel,{b:.006});box(0,.01,.07,1.5,.10,.02,steel,{b:.005});for(const q of[-1,1])box(q*.71,.01,.17,.05,.05,.06,ivory,{b:.006})});const e=[Math.sin(ry),Math.cos(ry)],m=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,1.36,12).rotateZ(HP).rotateY(ry).translate(x+e[0]*.17,2.385,z+e[1]*.17),glow);scene.add(m);spot(x+e[0]*.22,2.35,z+e[1]*.22,0xe6f2ee,4.5,x+e[0]*1.1,z+e[1]*1.1,{ang:1.25,pen:.6})};
  const x=(XA+XB)/2;tube(x,ZW,Math.PI);tube(XE,mi(x,0)[1],-HP)}
 // ---- the console: four units along each wall, one across the corner
 const units=[...Array.from({length:4},(_,i)=>[XA+(i+.5)*WU,ZF,Math.PI,.44]),[XB+S/2,ZF-S/2,-HP*1.5,.38],...Array.from({length:4},(_,i)=>[XF,ZB-(i+.5)*WU,-HP,.44])];
 const prof=[[.745,0],[1.225,-.095],[1.705,-.018]]; // height and depth of the front: it leans away, then back over the desk
 units.forEach(([x,z,ry,d],i)=>frame(new THREE.Matrix4().makeRotationY(ry).setPosition(x,0,z),()=>{const w=WU;
  box(0,.36,-d/2,w-.004,.72,d,dark,{b:.004});box(0,.38,.004,w-.10,.56,.012,slab,{b:.004});for(let k=0;k<6;k++)box(0,.22+k*.05,.012,w-.22,.012,.008,M.black,{b:.002,cast:false});box(0,1.2,-d*.62,w-.01,.95,d*.62,dark,{b:.004});
  prof.slice(1).forEach(([y1,z1],r)=>{const[y0,z0]=prof[r],L=Math.hypot(y1-y0,z1-z0),a=Math.atan2(z1-z0,y1-y0),m=new THREE.Matrix4().makeRotationX(a).setPosition(0,(y0+y1)/2,(z0+z1)/2),part=(X,Y,Z,sx,sy,sz,mat,b=.004,c=false)=>put(muv(cbox(sx,sy,sz,b)).translate(X,Y,Z).applyMatrix4(m),mat,c);
   part(0,0,-.03,w-.008,L-.004,.05,slab,.004,true);for(const q of[-1,1]){part(q*(w/2-.017),0,.002,.032,L,.03,creamP);part(0,q*(L/2-.016),.002,w,.032,.03,creamP)}
   if(i===3&&r===0){// one of them has never had a screen: switches, and a card with good advice
    for(let k=0;k<4;k++)for(let j=0;j<6;j++){part(-.205+j*.082,.13-k*.055,.004,.030,.022,.012,(k*5+j*3)%7?ivory:(j%2?M.red:M.yellow),.003);if(!k)part(-.205+j*.082,.165,.002,.012,.012,.008,M.bolt,.002)}
    const c=plain(0xffffff,.7,{map:tex(cv(512,170,(g,W,H)=>{g.fillStyle='#d8d2bf';g.fillRect(0,0,W,H);text(g,'DO NOT ADJUST ANYTHING',W/2,H*.32,50,'#1d1b17',{mw:W*.92});text(g,'It is watching the right people already.',W/2,H*.70,30,'#8e1a10',{wt:600,mw:W*.92});blots(g,W,H,5,'rgba(80,55,20,.3)',10,60)}))});put(new THREE.PlaneGeometry(.40,.133).translate(0,-.135,-.0035).applyMatrix4(m),c,false);return}
   part(0,0,0,.592,.434,.022,dark,.014,true);part(0,-.2025,.012,.10,.008,.004,M.dirtySteel,.002);part(.262,-.2025,.012,.016,.011,.008,M.black,.003);for(let k=0;k<3;k++)part(.17+k*.026,-.2025,.013,.012,.009,.008,M.black,.003);
   const wm=new THREE.Matrix4().makeRotationY(ry).setPosition(x,0,z).multiply(m).multiply(new THREE.Matrix4().makeTranslation(0,.0085,.0125));SCREENS.push({m:wm,p:new THREE.Vector3().setFromMatrixPosition(wm),n:new THREE.Vector3(0,0,1).transformDirection(wm)})});
  // the lid slopes away to the back
  put(muv(cbox(w,.018,d+.05,.004)).rotateX(-.14).translate(0,1.688,-d/2-.005),steel,true)}));
 // what closes it at both ends and in the bend
 {const end=d=>muv(new THREE.ExtrudeGeometry(new THREE.Shape([[0,0],[d,0],[d,1.64],[.026,1.72],[-.012,1.71],[.095,1.225],[0,.745]].map(p=>new THREE.Vector2(...p))),{depth:.022,bevelEnabled:false}));put(end(.44).rotateY(-HP).translate(XA,0,ZF),creamP);put(end(.44).translate(XF,0,ZE-.022),creamP);
  // in the two bends the panels lean apart: a strip closes each of them
  const q=Math.SQRT1_2;for(const f of[(h,b)=>[[XB,h,ZF+b],[XB+q*b,h,ZF+q*b]],(h,b)=>[[XB+S+q*b,h,ZF-S+q*b],[XB+S+b,h,ZF-S]]]){const P=[],I=[];for(const[h,b]of prof)for(const p of f(h,.004-b))P.push(...p);for(let k=0;k<2;k++){const a=k*2;I.push(a,a+2,a+1,a+1,a+2,a+3,a,a+1,a+2,a+1,a+3,a+2)}let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g=g.toNonIndexed();g.computeVertexNormals();put(muv(g),creamP,false)}
  for(const[x,z,a]of[[XB+.13,ZF+.30,-1],[...mi(XB+.13,ZF+.30),-3]]){put(muv(cbox(.32,.72,.32,.01)).rotateY(a*Math.PI/8).translate(x,.36,z),dark);put(muv(cbox(.24,.9,.24,.01)).rotateY(a*Math.PI/8).translate(x,1.17,z),dark);put(muv(cbox(.40,.02,.40,.004)).rotateY(a*Math.PI/8).translate(x,1.672,z),steel)}}
 // the desk with its edge of oak
 {const K=[[XA-.06,ZF+.05],[XA-.06,ZF-.62],[XB-.256,ZF-.62],mi(XB-.256,ZF-.62),mi(XA-.06,ZF-.62),mi(XA-.06,ZF+.05),[XF+.05,ZF+.05]],y=.742,g=new THREE.ExtrudeGeometry(new THREE.Shape(K.map(p=>new THREE.Vector2(...p))),{depth:.030,bevelEnabled:false}).rotateX(HP).translate(0,y,0);put(muv(g),desk);
  for(let i=0;i<5;i++){const[a,b]=K[i],[c,d]=K[i+1],L=Math.hypot(c-a,d-b);put(muv(cbox(L+.012,.052,.020,.004)).rotateY(-Math.atan2(d-b,c-a)).translate((a+c)/2,y-.0225,(b+d)/2),M.wood)}
  for(const[x,z]of[[XA-.03,ZF-.56],[XB-.30,ZF-.56]].flatMap(p=>[p,mi(...p)]))box(x,.36,z,.045,.70,.05,M.gun);}
 for(const[x,z,ry,q]of[[XA,ZF,Math.PI,-1],[XF,ZE,-HP,1]])frame(new THREE.Matrix4().makeRotationY(ry).setPosition(x,0,z),()=>{box(q*.24,.35,.27,.42,.62,.50,M.gun,{b:.01});for(let k=0;k<3;k++){box(q*.24,.52-k*.19,.528,.39,.17,.016,creamP,{b:.004});box(q*.24,.56-k*.19,.542,.13,.014,.014,dark,{b:.004})}});
 {const both=(x,y,z,w,h,d,o)=>{solid(x,y,z,w,h,d,o);const[a,b]=mi(x,z);solid(a,y,b,d,h,w,o)};both((XA+XB)/2,.87,ZF+.20,4*WU+.1,1.74,.5,{ent:{kind:'screen'}});solid(XB+S/2+.12,.87,ZF-S/2+.12,.70,1.74,.44,{ry:HP/2,ent:{kind:'screen'}});both((XA+XB)/2-.10,.37,ZF-.30,4*WU-.08,.74,.62);both(XB+.10,.37,ZF-.55,.36,.74,.36)}
 // ---- on the desk
 const keys=lit(new THREE.MeshStandardMaterial({roughness:.6,map:tex(cv(512,190,(g,w,h)=>{g.fillStyle='#121316';g.fillRect(0,0,w,h);const k=(x,y,l,n=1)=>{g.fillStyle='#24262b';g.fillRect(x+2,y+2,l-4,27);g.fillStyle='#33363d';g.fillRect(x+4,y+3,l-8,21);if(n){g.fillStyle='rgba(220,220,210,.75)';g.fillRect(x+8,y+7,5,6)}};for(let r=0;r<5;r++)for(let i=0;i<15;i++)k(10+i*24.5,14+r*32,24);k(120,142,160,0);for(let r=0;r<5;r++)for(let i=0;i<4;i++)k(398+i*25,14+r*32,24)}))}),{alb:[.03,.03,.035]});
 for(const[x,z,a]of[[12.72,7.99,Math.PI+.06],[...mi(12.72,7.99),-HP-.06]])frame(new THREE.Matrix4().makeRotationY(a).setPosition(x,.744,z),()=>{put(muv(cbox(.45,.020,.165,.006)).rotateX(.05).translate(0,.012,0),dark);put(new THREE.PlaneGeometry(.44,.155).rotateX(-HP+.05).translate(0,.0235,0),keys,false);cable([[0,.006,-.08],[-.05,.006,-.18],[-.02,.006,-.30],[-.06,.036,-.37]],.0035,dark,24)});
 {const x=12.36,z=7.95;const g=new THREE.SphereGeometry(.05,20,10,0,TAU,0,HP).scale(.62,.55,1.05).rotateY(.2);put(muv(g).translate(x,.744,z),dark)}
 const telephone=(x,z,a)=>frame(new THREE.Matrix4().makeRotationY(a).setPosition(x,.744,z),()=>{put(muv(cbox(.20,.036,.21,.012)).rotateX(.16).translate(0,.034,0),ivory);for(let i=0;i<12;i++)put(muv(cbox(.017,.010,.014,.003)).rotateX(.16).translate(.012+i%3*.026,.058-(i/3|0)*.004,-.035+(i/3|0)*.026),dark,false);put(muv(cbox(.075,.004,.030,.002)).rotateX(.16).translate(.038,.066,-.075),slab,false);
   for(const q of[-1,1])put(cylG(.026,.024,.03,18).translate(-.062,.075,q*.078),ivory);put(muv(cbox(.040,.022,.185,.010)).translate(-.062,.092,0),ivory);const c=[];for(let i=0;i<=60;i++){const t=i/60,e=t*TAU*9;c.push([-.10-.05*Math.sin(t*Math.PI)+Math.cos(e)*.007,.012+Math.sin(e)*.007,.09-t*.16])}cable(c,.0026,ivory,180)});
 telephone(11.78,8.06,Math.PI-.15);telephone(...mi(11.78,8.06),-HP+.15);
 put(lathe([[0,0],[.026,0],[.034,.088],[.0365,.090],[.034,.092],[.031,.088],[.024,.012],[0,.012]],28).translate(12.20,.744,8.20),M.white);put(new THREE.CircleGeometry(.030,20).rotateX(-HP).translate(12.20,.812,8.20),plain(0x1c0f07,.2),false);
 // an orange bag that somebody has crumpled up
 {const g=new THREE.IcosahedronGeometry(.11,4),p=g.attributes.position,v=V;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize(),k=1+.20*Math.sin(n.x*7+n.y*5)*Math.cos(n.z*8)+.13*Math.sin(n.y*17+n.x*11)*Math.sin(n.z*13+1);v.multiplyScalar(k);v.y=Math.max(v.y*.72,-.055);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();put(muv(g).translate(14.22,.80,6.22),orange)}
 // the microphone: a heavy foot with a big red key, a neck, a head of wire mesh
 frame(new THREE.Matrix4().makeRotationY(HP*.3).setPosition(...MIC),()=>{const x=0,y=0,z=0;box(x,y+.022,z,.15,.044,.19,M.dirtySteel,{b:.014});box(x,y+.05,z-.045,.062,.016,.05,M.red,{b:.006});box(x,y+.046,z+.02,.10,.006,.03,dark,{b:.002});const n=[[x,y+.03,z+.065],[x,y+.16,z+.075],[x,y+.255,z+.055],[x,y+.315,z+.005]];cable(n,.0065,M.chrome,30);
  frame(new THREE.Matrix4().makeRotationX(-.95).setPosition(x,y+.328,z-.012),()=>{put(lathe([[0,-.035],[.014,-.034],[.017,-.01],[.021,.0],[.028,.02],[.0285,.045],[.022,.064],[.010,.073],[0,.074]],24),M.gun);for(let k=0;k<5;k++)put(new THREE.TorusGeometry([.0245,.0285,.0292,.0262,.019][k],.0016,6,24).rotateX(HP).translate(0,.010+k*.0125,0),M.chrome,false)});
  cable([[x,y+.02,z+.09],[x+.02,y+.006,z+.16],[x-.03,y+.006,z+.24],[x,y+.02,z+.31]],.004,dark,24);});solid(MIC[0],MIC[1]+.18,MIC[2],.20,.38,.22,{walk:false,ent:{kind:'mic'}});
  sign(XA+.42,2.08,ZW,.95,.26,Math.PI,(g,w,h)=>{g.fillStyle='#8e1a10';g.fillRect(0,0,w,h);text(g,'THINK BEFORE YOU SPEAK',w/2,h*.36,h*.36,'#efe6cc',{mw:w*.92});text(g,'Then do not speak.',w/2,h*.74,h*.24,'#e7c46a',{wt:600,mw:w*.9});wearSign(g,w,h)},{r:560,t:.006});
 // ---- next to it, a cabinet and somebody's hard hat
 {const x=10.80,z=ZW-.31;box(x,.40,z,.62,.76,.54,dark,{b:.012});box(x,.41,z-.276,.56,.68,.014,slab,{b:.006});box(x-.20,.46,z-.290,.018,.10,.014,M.dirtySteel,{b:.004});for(const q of[-1,1])box(x+q*.24,.015,z,.05,.03,.46,M.black);solid(x,.40,z,.62,.80,.56);
  const h=[];for(let i=0;i<=14;i++){const a=i/14*HP;h.push([Math.max(.0001,Math.cos(a)*.124),Math.sin(a)*.115])}put(lathe(h,36).scale(1,1,1.14).rotateY(.5).translate(x+.05,.800,z),hatY);put(muv(new THREE.CylinderGeometry(.132,.138,.010,36).scale(1,1,1.16)).rotateY(.5).translate(x+.05,.800,z),hatY);put(muv(cbox(.032,.020,.21,.009)).rotateY(.5).translate(x+.05,.914,z),hatY)}
 // ---- the swivel chair: it turns with whoever sits on it
 const chair=group(()=>{for(let i=0;i<5;i++){const a=i/5*TAU,c=Math.cos(a),s=Math.sin(a);put(muv(cbox(.27,.035,.050,.012)).rotateZ(-.12).translate(.16,.105,0).rotateY(-a),dark);put(cylG(.027,.027,.046,16).rotateX(HP).rotateY(-a+.6).translate(c*.285,.030,s*.285),M.black)}
  put(cylG(.045,.055,.07,20).translate(0,.13,0),dark);put(cylG(.026,.026,.26,16).translate(0,.27,0),M.gun);put(muv(cbox(.24,.035,.22,.01)).translate(0,.405,0),dark);
  {const g=cbox(.49,.085,.47,.035),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)+.10*x*x-.35*Math.pow(Math.max(0,z-.10),2)*1.6)}g.computeVertexNormals();put(muv(g).translate(0,.465,0),fabric)}
  // built with its back at -z
  put(muv(cbox(.07,.30,.03,.01)).rotateX(-.12).translate(0,.55,-.275),dark);{const g=new THREE.BoxGeometry(.43,.56,.06,14,18,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=y/.28,e=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(t),5)*.35));p.setXYZ(i,x*e*(1-.10*Math.max(0,t)),y,z*(1-.5*Math.pow(Math.abs(x)/.215,4))+.9*x*x-.05*(1-t*t)+.03)}g.computeVertexNormals();put(muv(g).rotateX(-.13).translate(0,.86,-.30),fabric)}
  for(const q of[-1,1]){const L=[[q*.20,.42,.02],[q*.285,.44,.03],[q*.315,.56,.06],[q*.315,.665,.10],[q*.30,.685,.02],[q*.30,.685,-.16],[q*.30,.62,-.22],[q*.27,.46,-.16],[q*.20,.43,-.08]];put(muv(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(...p)),false,'centripetal'),60,.017,10)),dark);put(muv(cbox(.055,.026,.24,.012)).translate(q*.30,.692,-.04),dark)}});
 chair.position.set(SEAT[0],0,SEAT[1]);chair.rotation.y=FACE-Math.PI+.25;scene.add(chair);solid(SEAT[0],.55,SEAT[1],.46,1.0,.46,{ent:{kind:'seat'}});
 // ---- the plate
 sign((XA+XB)/2,3.02,ZW,1.5,.40,Math.PI,(g,w,h)=>{g.fillStyle='#22324a';g.fillRect(0,0,w,h);text(g,'MONITORING',w/2,h*.38,h*.50,'#e9e2cf',{mw:w*.9,ls:3});text(g,'We saw you coming.',w/2,h*.78,h*.21,'#e0a81c',{wt:600,mw:w*.9});wearSign(g,w,h)},{r:460});
 return{chair}}
