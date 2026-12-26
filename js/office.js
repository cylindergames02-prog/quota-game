/* The monitoring room in the corner of the sluice room opposite the achievement board, after the owner's picture: a low office with a tiled
   ceiling, a bent control desk with two rows of screens, a swivel chair, a paging microphone. Only what stands still is built here (called from
   world.js); what the screens show, the sitting down and the microphone are in cctv.js. */
import {THREE,HP,TAU,T,lit,plain,paint,sr} from './core.js';
/** the room: from x X0 to the outer wall, from z Z0 to the outer wall; H: how high its ceiling is */
export const X0=10.16,Z0=5.66,H=2.62;
/** the chair, where somebody gets up to, and the middle of the microphone */
export const SEAT=[13.0,7.28],UP=[12.05,6.98],MIC=[12.83,.74,8.05];
/** the screens: middle, how they are turned; w and h of the glass */
export const SCREENS=[],GLASS=[.452,.342];
/** is this spot in the room? */
export const within=(x,z,m=0)=>x>X0-m&&z>Z0-m;
export function buildOffice({M,put,box,rod,cable,at,muv,cbox,cylG,lathe,bolt,solid,sign,poster,group,frame,cv,tex,text,blots,scuff,wearSign,scene,ents,XE,ZW,spot}){
 const wall=plain(0x9c9d92,.86),carpet=plain(0x39424f,.96),desk=plain(0xb7b9ae,.42),creamP=plain(0xb9b6a4,.55),slab=plain(0x2a3040,.5),dark=plain(0x15171c,.6),steel=paint(0x56646a,{wear:.34}),ivory=plain(0xcfc9b4,.5),fabric=plain(0x14161b,.95),shellY=plain(0xd9a21f,.45),hatY=plain(0xe0b010,.35),orange=plain(0xd9481a,.8),
  XW0=X0+.10,ZN=Z0+.10,ZS=ZW-.07,XS=XE-.07,cx=(XW0+XS)/2,cz=(ZN+ZS)/2,W=XS-XW0,D=ZS-ZN,HO=2.86;
 // ---- walls: painted steel outside, office paint inside
 const north=(a,b,y0,y1)=>{const w=b-a,h=y1-y0,x=(a+b)/2,y=(y0+y1)/2;if(w<=0)return;box(x,y,Z0+.025,w,h,.05,steel,{b:.004});box(x,y,Z0+.077,w,h,.046,wall,{b:.003})};
 const DA=10.52,DB=11.46,DH=2.08,WA=12.96,WB=14.72,WY0=1.14,WY1=2.16;
 north(X0,DA,0,HO);north(DA,DB,DH,HO);north(DB,12.10,0,HO);north(12.70,WA,0,HO);north(WA,WB,0,WY0);north(WA,WB,WY1,HO);north(WB,XE,0,HO);north(12.10,12.70,0,HO);
 box(X0+.025,HO/2,(Z0+ZW)/2,.05,HO,ZW-Z0,steel,{b:.004});box(X0+.077,HO/2,(Z0+ZW)/2,.046,HO,ZW-Z0,wall,{b:.003});
 box(cx,H/2,ZW-.045,W,H,.05,wall,{b:.003});box(XE-.045,H/2,cz,.05,H,D+.1,wall,{b:.003});
 solid(X0+.05,HO/2,(Z0+ZW)/2,.1,HO,ZW-Z0);solid((X0+DA)/2,HO/2,Z0+.05,DA-X0,HO,.1);solid((DB+XE)/2,HO/2,Z0+.05,XE-DB,HO,.1);solid((DA+DB)/2,(DH+HO)/2,Z0+.05,DB-DA,HO-DH,.1,{walk:false});solid((X0+XE)/2,HO,(Z0+ZW)/2,XE-X0,.08,ZW-Z0,{walk:false});solid(DA,DH/2,ZN+.46,.06,DH,.86);
 // steel posts and a rail outside, so that it looks bolted together
 for(const x of[X0+.02,DA-.06,DB+.06,12.90,XE-.06])box(x,HO/2,Z0-.012,.08,HO,.05,M.gun,{b:.006});for(const z of[Z0+.02,7.3,ZW-.62])box(X0-.012,HO/2,z,.05,HO,.08,M.gun,{b:.006});
 box((X0+XE)/2,HO+.03,Z0+.02,XE-X0+.06,.10,.14,M.gun,{b:.008});box(X0+.02,HO+.03,(Z0+ZW)/2,.14,.10,ZW-Z0,M.gun,{b:.008});box((X0+XE)/2,.06,Z0-.018,XE-X0,.12,.03,M.hazS,{b:.003});box(X0-.018,.06,(Z0+ZW)/2,.03,.12,ZW-Z0,M.hazS,{b:.003});box((DA+DB)/2,.062,Z0-.0185,DB-DA,.13,.034,M.gun,{b:.003});
 box((X0+XE)/2,HO,(Z0+ZW)/2,XE-X0,.06,ZW-Z0,steel,{b:.004});
 for(const y of[.9,1.95])for(const x of[X0+.02,DB+.06,12.90,XE-.06])for(const q of[-.02,.02])bolt([x+q,y,Z0-.038],[0,0,-1],.008);
 // the pillar of the hall that stands in the corner of the window is panelled over
 box(12.40,H/2,6.285,.70,H,.05,wall,{b:.006});for(const q of[-1,1])box(12.40+q*.335,H/2,6.01,.05,H,.52,wall,{b:.006});box(12.40,.06,6.315,.70,.10,.012,dark,{b:.003,cast:false});
 // skirting inside
 for(const[x,z,w,d]of[[cx,ZS-.01,W,.02],[XS-.01,cz,.02,D],[XW0+.01,cz,.02,D],[(DB+XS)/2,ZN+.01,XS-DB,.02]])box(x,.06,z,w,.10,d,dark,{b:.003,cast:false});
 // ---- floor and ceiling
 box(cx,.006,cz,W,.012,D,carpet,{b:.002,cast:false});box((DA+DB)/2,.010,Z0+.05,DB-DA,.02,.12,M.dirtySteel,{b:.003});
 const tiles=lit(new THREE.MeshStandardMaterial({roughness:.95,map:tex(cv(512,512,(g,w,h)=>{g.fillStyle='#8f9187';g.fillRect(0,0,w,h);g.globalAlpha=.5;for(let i=0;i<2600;i++){g.fillStyle=i%3?'#6d6f66':'#a5a79b';const r=sr(.6,2);g.fillRect(sr(0,w),sr(0,h),r,r)}g.globalAlpha=1;blots(g,w,h,7,'rgba(92,66,28,.30)',16,80);g.fillStyle='#c4c4b8';for(let i=0;i<=2;i++){g.fillRect(i*w/2-5,0,10,h);g.fillRect(0,i*h/2-5,w,10)}g.fillStyle='rgba(0,0,0,.45)';for(let i=0;i<=2;i++){g.fillRect(i*w/2+5,0,3,h);g.fillRect(0,i*h/2+5,w,3)}}),true)}),{alb:[.42,.42,.38]});
 {const g=new THREE.PlaneGeometry(W,D).rotateX(HP),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+W/2)/1.2,(p.getZ(i)+D/2)/1.2);put(g.translate(cx,H,cz),tiles,false)}
 // two lamps with a frosted cover: they fill one tile across and two along
 const glow=new THREE.MeshBasicMaterial({color:new THREE.Color(2.3,2.6,2.55)});glow.userData.emit=[5,5.6,5.4];
 for(const[x,z]of[[XW0+1.5,ZN+1.5],[XW0+3.9,ZN+1.5]]){box(x,H-.006,z,1.20,.02,.32,M.white,{b:.004,cast:false});const m=new THREE.Mesh(new THREE.PlaneGeometry(1.12,.25).rotateX(HP).translate(x,H-.018,z),glow);scene.add(m);for(const q of[-.28,0,.28])box(x+q,H-.022,z,.006,.01,.25,M.white,{b:.001,cast:false});spot(x,H-.06,z,0xe6f2ee,15,x,z,{ang:1.45,pen:.6})}
 {const x=cx,z=ZN+.62;put(cylG(.05,.06,.035,24).translate(x,H-.018,z),ivory);put(cylG(.02,.03,.02,16).translate(x,H-.045,z),dark,false);box(x+1.0,H-.03,z+1.2,.09,.05,.07,M.red,{b:.01});box(x+.35,H-.008,ZN+2.1,.6,.016,.3,M.gun,{b:.004,cast:false});for(let i=0;i<9;i++)box(x+.35,H-.018,ZN+1.98+i*.03,.54,.008,.012,creamP,{b:.002,cast:false})}
 // ---- the door stands open against the wall, the window looks at the pit
 for(const x of[DA+.02,DB-.02])box(x,DH/2,Z0+.05,.05,DH,.14,M.cream,{b:.006});box((DA+DB)/2,DH-.02,Z0+.05,DB-DA,.05,.14,M.cream,{b:.006});
 {const x=DA+.0,z=ZN+.46;box(x,DH/2,z,.045,DH-.05,.86,M.cream,{b:.006});box(x+.028,1.45,z,.012,.6,.40,dark,{b:.004});for(const q of[-1,1])rod([x+q*.03,1.02,z+.34],[x+q*.075,1.02,z+.34],.011,M.chrome,10);rod([x+.075,1.02,z+.35],[x+.075,1.02,z+.23],.010,M.chrome,10);for(const y of[.3,1.0,1.75])rod([x-.02,y-.05,ZN+.02],[x-.02,y+.05,ZN+.02],.012,M.bolt,10)}
 {const y=(WY0+WY1)/2,h=WY1-WY0,w=WB-WA,x=(WA+WB)/2;for(const q of[-1,1]){box(x+q*(w/2-.02),y,Z0+.05,.06,h,.14,M.cream,{b:.006});box(x,y+q*(h/2-.02),Z0+.05,w,.06,.14,M.cream,{b:.006})}box(x,y,Z0+.05,.035,h,.05,M.cream,{b:.004});box(x,WY0-.0,ZN+.05,w+.1,.03,.12,ivory,{b:.004});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w-.08,h-.08),new THREE.MeshStandardMaterial({color:0x9db4ac,roughness:.08,metalness:0,transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide}));m.position.set(x,y,Z0+.05);scene.add(m)}
 // ---- the console: four units in a row, the fifth turned towards the chair
 const WU=.66,ZF=8.36,XA=11.52,XB=XA+4*WU,S=WU*Math.SQRT1_2,V=new THREE.Vector3(),
  units=[...Array.from({length:4},(_,i)=>[XA+(i+.5)*WU,ZF,Math.PI,.44]),[XB+S/2,ZF-S/2,-HP*1.5,.38]];
 const prof=[[.745,0],[1.225,-.095],[1.705,-.018]]; // height and depth of the front: it leans away, then back over the desk
 units.forEach(([x,z,ry,d],i)=>frame(new THREE.Matrix4().makeRotationY(ry).setPosition(x,0,z),()=>{const w=WU;
  box(0,.36,-d/2,w-.004,.72,d,dark,{b:.004});box(0,.38,.004,w-.10,.56,.012,slab,{b:.004});for(let k=0;k<6;k++)box(0,.22+k*.05,.012,w-.22,.012,.008,M.black,{b:.002,cast:false});box(0,1.2,-d*.62,w-.01,.95,d*.62,dark,{b:.004});
  prof.slice(1).forEach(([y1,z1],r)=>{const[y0,z0]=prof[r],L=Math.hypot(y1-y0,z1-z0),a=Math.atan2(z1-z0,y1-y0),m=new THREE.Matrix4().makeRotationX(a).setPosition(0,(y0+y1)/2,(z0+z1)/2),part=(X,Y,Z,sx,sy,sz,mat,b=.004,c=false)=>put(muv(cbox(sx,sy,sz,b)).translate(X,Y,Z).applyMatrix4(m),mat,c);
   part(0,0,-.03,w-.008,L-.004,.05,slab,.004,true);for(const q of[-1,1]){part(q*(w/2-.017),0,.002,.032,L,.03,creamP);part(0,q*(L/2-.016),.002,w,.032,.03,creamP)}
   if(i===1&&r===0){// one of them has never had a screen: switches, and a card with good advice
    for(let k=0;k<4;k++)for(let j=0;j<6;j++){part(-.205+j*.082,.13-k*.055,.004,.030,.022,.012,(k*5+j*3)%7?ivory:(j%2?M.red:M.yellow),.003);if(!k)part(-.205+j*.082,.165,.002,.012,.012,.008,M.bolt,.002)}
    const c=plain(0xffffff,.7,{map:tex(cv(512,170,(g,W,H)=>{g.fillStyle='#d8d2bf';g.fillRect(0,0,W,H);text(g,'DO NOT ADJUST ANYTHING',W/2,H*.32,50,'#1d1b17',{mw:W*.92});text(g,'It is watching the right people already.',W/2,H*.70,30,'#8e1a10',{wt:600,mw:W*.92});blots(g,W,H,5,'rgba(80,55,20,.3)',10,60)}))});put(new THREE.PlaneGeometry(.40,.133).translate(0,-.135,-.0035).applyMatrix4(m),c,false);return}
   part(0,0,0,.548,.436,.022,dark,.014,true);part(0,-.193,.012,.10,.010,.004,M.dirtySteel,.002);part(.225,-.193,.012,.018,.014,.008,M.black,.003);for(let k=0;k<3;k++)part(.13+k*.026,-.193,.013,.012,.012,.008,M.black,.003);
   const wm=new THREE.Matrix4().makeRotationY(ry).setPosition(x,0,z).multiply(m).multiply(new THREE.Matrix4().makeTranslation(0,.012,.0125));SCREENS.push({m:wm,p:new THREE.Vector3().setFromMatrixPosition(wm),n:new THREE.Vector3(0,0,1).transformDirection(wm)})});
  // the lid slopes away to the back
  put(muv(cbox(w,.018,d+.05,.004)).rotateX(-.14).translate(0,1.688,-d/2-.005),steel,true)}));
 // what closes it at both ends and in the bend
 {const sh=new THREE.Shape([[.0,0],[.44,0],[.44,1.64],[-.018+.044,1.72],[-.012,1.71],[.095,1.225],[.0,.745]].map(p=>new THREE.Vector2(...p))),g=()=>muv(new THREE.ExtrudeGeometry(sh,{depth:.022,bevelEnabled:false}));put(g().rotateY(-HP).translate(XA,0,ZF),creamP);
  put(g().rotateY(-HP-Math.PI/4).translate(XB+S+.004,0,ZF-S+.004),creamP);
  const c=(h,b)=>[XB-b*.383,h,ZF+b*.924];for(let k=0;k<2;k++)rod(c(prof[k][0],-prof[k][1]),c(prof[k+1][0],-prof[k+1][1]),.021,creamP,12);put(muv(cbox(.34,1.62,.34,.01)).rotateY(-Math.PI/8).translate(XB+.13,.82,ZF+.30),dark);put(muv(cbox(.42,.02,.40,.004)).rotateY(-Math.PI/8).translate(XB+.10,1.668,ZF+.24),steel)}
 // the desk with its edge of oak
 {const K=[[XA-.06,ZF+.05],[XA-.06,ZF-.62],[XB-.256,ZF-.62],[XB+.029,ZF-.905],[XB+S,ZF-S],[XB+.03,ZF+.05]],y=.742,g=new THREE.ExtrudeGeometry(new THREE.Shape(K.map(p=>new THREE.Vector2(...p))),{depth:.030,bevelEnabled:false}).rotateX(HP).translate(0,y,0);put(muv(g),desk);
  for(let i=0;i<4;i++){const[a,b]=K[i],[c,d]=K[i+1],L=Math.hypot(c-a,d-b);put(muv(cbox(L+.012,.052,.020,.004)).rotateY(-Math.atan2(d-b,c-a)).translate((a+c)/2,y-.0225,(b+d)/2),M.wood)}
  for(const[x,z]of[[XA-.03,ZF-.56],[XB-.02,ZF-.60]])box(x,.36,z,.045,.70,.05,M.gun);box(XA+.24,.35,ZF-.27,.42,.62,.50,M.gun,{b:.01});for(let k=0;k<3;k++){box(XA+.24,.52-k*.19,ZF-.528,.39,.17,.016,creamP,{b:.004});box(XA+.24,.56-k*.19,ZF-.542,.12,.012,.016,M.dirtySteel,{b:.004})}
  solid((XA+XB)/2,.87,ZF+.20,4*WU+.1,1.74,.5,{ent:{kind:'screen'}});solid(XB+S/2+.12,.87,ZF-S/2+.12,.70,1.74,.44,{ry:HP/2,ent:{kind:'screen'}});solid((XA+XB)/2-.10,.37,ZF-.30,4*WU-.08,.74,.62);solid(XB+.10,.37,ZF-.55,.36,.74,.36)}
 // ---- on the desk
 const keys=lit(new THREE.MeshStandardMaterial({roughness:.6,map:tex(cv(512,190,(g,w,h)=>{g.fillStyle='#121316';g.fillRect(0,0,w,h);const k=(x,y,l,n=1)=>{g.fillStyle='#24262b';g.fillRect(x+2,y+2,l-4,27);g.fillStyle='#33363d';g.fillRect(x+4,y+3,l-8,21);if(n){g.fillStyle='rgba(220,220,210,.75)';g.fillRect(x+8,y+7,5,6)}};for(let r=0;r<5;r++)for(let i=0;i<15;i++)k(10+i*24.5,14+r*32,24);k(120,142,160,0);for(let r=0;r<5;r++)for(let i=0;i<4;i++)k(398+i*25,14+r*32,24)}))}),{alb:[.03,.03,.035]});
 for(const[x,z,a]of[[12.13,7.98,.10],[13.36,7.96,-.12]]){put(muv(cbox(.45,.020,.165,.006)).rotateX(.05).rotateY(Math.PI+a).translate(x,.756,z),dark);put(new THREE.PlaneGeometry(.44,.155).rotateX(-HP+.05).rotateY(Math.PI+a).translate(x,.7675,z),keys,false);cable([[x,.75,z+.08],[x+.05,.75,z+.18],[x+.02,.75,z+.32],[x+.06,.78,ZF+.0]],.003,dark,20)}
 {const x=12.50,z=7.93;const g=new THREE.SphereGeometry(.05,20,10,0,TAU,0,HP).scale(.62,.55,1.05).rotateY(.2);put(muv(g).translate(x,.744,z),dark)}
 const telephone=(x,z,a)=>frame(new THREE.Matrix4().makeRotationY(a).setPosition(x,.744,z),()=>{put(muv(cbox(.20,.036,.21,.012)).rotateX(.16).translate(0,.034,0),ivory);for(let i=0;i<12;i++)put(muv(cbox(.017,.010,.014,.003)).rotateX(.16).translate(.012+i%3*.026,.058-(i/3|0)*.004,-.035+(i/3|0)*.026),dark,false);put(muv(cbox(.075,.004,.030,.002)).rotateX(.16).translate(.038,.066,-.075),slab,false);
   for(const q of[-1,1])put(cylG(.026,.024,.03,18).translate(-.062,.075,q*.078),ivory);put(muv(cbox(.040,.022,.185,.010)).translate(-.062,.092,0),ivory);const c=[];for(let i=0;i<=60;i++){const t=i/60,e=t*TAU*9;c.push([-.10-.05*Math.sin(t*Math.PI)+Math.cos(e)*.007,.012+Math.sin(e)*.007,.09-t*.16])}cable(c,.0026,ivory,180)});
 telephone(11.78,8.06,Math.PI-.15);telephone(13.92,7.92,Math.PI+.55);
 put(lathe([[0,0],[.026,0],[.034,.088],[.0365,.090],[.034,.092],[.031,.088],[.024,.012],[0,.012]],28).translate(12.36,.744,8.20),M.white);put(new THREE.CircleGeometry(.030,20).rotateX(-HP).translate(12.36,.812,8.20),plain(0x1c0f07,.2),false);
 // an orange bag that somebody has crumpled up
 {const g=new THREE.IcosahedronGeometry(.11,4),p=g.attributes.position,v=V;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize(),k=1+.20*Math.sin(n.x*7+n.y*5)*Math.cos(n.z*8)+.13*Math.sin(n.y*17+n.x*11)*Math.sin(n.z*13+1);v.multiplyScalar(k);v.y=Math.max(v.y*.72,-.055);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();put(muv(g).translate(14.24,.80,7.90),orange)}
 // the microphone: a heavy foot with a big red key, a neck, a head of wire mesh
 {const[x,y,z]=MIC;box(x,y+.022,z,.15,.044,.19,M.dirtySteel,{b:.014});box(x,y+.05,z-.045,.062,.016,.05,M.red,{b:.006});box(x,y+.046,z+.02,.10,.006,.03,dark,{b:.002});const n=[[x,y+.03,z+.065],[x,y+.16,z+.075],[x,y+.255,z+.055],[x,y+.315,z+.005]];cable(n,.0065,M.chrome,30);
  frame(new THREE.Matrix4().makeRotationX(-.95).setPosition(x,y+.328,z-.012),()=>{put(lathe([[0,-.035],[.014,-.034],[.017,-.01],[.021,.0],[.028,.02],[.0285,.045],[.022,.064],[.010,.073],[0,.074]],24),M.gun);for(let k=0;k<5;k++)put(new THREE.TorusGeometry([.0245,.0285,.0292,.0262,.019][k],.0016,6,24).rotateX(HP).translate(0,.010+k*.0125,0),M.chrome,false)});
  cable([[x,y+.02,z+.09],[x+.02,y+.006,z+.16],[x-.03,y+.006,z+.24],[x,y+.02,ZF]],.004,dark,24);solid(x,y+.18,z,.18,.38,.22,{walk:false,ent:{kind:'mic'}});
  sign(x-.0,2.02,ZS-.0,.95,.26,Math.PI,(g,w,h)=>{g.fillStyle='#8e1a10';g.fillRect(0,0,w,h);text(g,'THINK BEFORE YOU SPEAK',w/2,h*.36,h*.36,'#efe6cc',{mw:w*.92});text(g,'Then do not speak.',w/2,h*.74,h*.24,'#e7c46a',{wt:600,mw:w*.9});wearSign(g,w,h)},{r:560,t:.006})}
 // ---- along the walls
 {const x=XS-.27,z=ZN+.32;box(x,.67,z,.50,1.34,.58,dark,{b:.008});for(let k=0;k<4;k++){const y=.18+k*.325;box(x-.256,y,z,.018,.30,.53,creamP,{b:.006});box(x-.270,y+.05,z,.018,.014,.13,M.dirtySteel,{b:.004});box(x-.267,y+.10,z-.13,.004,.05,.09,M.white,{b:.001,cast:false})}solid(x,.67,z,.52,1.34,.60);box(x+.02,1.37,z,.32,.05,.24,ivory,{b:.004});box(x+.03,1.41,z+.02,.30,.03,.22,M.wood,{b:.003})}
 {const x=13.62,z=ZN+.29;box(x,.40,z,.62,.76,.54,dark,{b:.012});box(x,.41,z+.276,.56,.68,.014,slab,{b:.006});box(x-.20,.46,z+.290,.018,.10,.014,M.dirtySteel,{b:.004});for(const q of[-1,1])box(x+q*.24,.015,z,.05,.03,.46,M.black);solid(x,.40,z,.62,.80,.56);
  const h=[];for(let i=0;i<=14;i++){const a=i/14*HP;h.push([Math.max(.0001,Math.cos(a)*.124),Math.sin(a)*.115])}put(lathe(h,36).scale(1,1,1.14).rotateY(.5).translate(x+.05,.800,z),hatY);put(muv(new THREE.CylinderGeometry(.132,.138,.010,36).scale(1,1,1.16)).rotateY(.5).translate(x+.05,.800,z),hatY);put(muv(cbox(.032,.020,.21,.009)).rotateY(.5).translate(x+.05,.914,z),hatY)}
 {const x=XW0+.34,z=8.26;box(x,.735,z,.62,.032,1.16,M.wood,{b:.006});for(const a of[-1,1])for(const b of[-1,1])box(x+a*.27,.36,z+b*.53,.035,.72,.035,M.gun);for(const b of[-1,1])box(x,.68,z+b*.53,.54,.05,.025,M.gun);solid(x,.37,z,.62,.75,1.16);box(x-.05,.765,z+.2,.21,.03,.29,M.white,{b:.002});box(x-.04,.785,z+.19,.21,.012,.29,ivory,{b:.002});box(x-.20,1.02,z+.52,.02,.62,.82,M.white,{rz:.0,b:.004})
  // the yellow chair
  ;const c=(x,z,ry)=>frame(new THREE.Matrix4().makeRotationY(ry).setPosition(x,0,z),()=>{const n=10,k=14,P=[],I=[];const f=(u,v)=>{/* u across, v from the front edge over the seat up the back */const X=(u-.5)*(.44-.05*Math.max(0,v-.55));let y,z;if(v<.5){const t=v/.5;z=.21-t*.36;y=.45-.02*Math.sin(t*Math.PI)-.05*Math.pow(1-t,6)}else if(v<.64){const t=(v-.5)/.14*HP;z=-.15-.07*Math.sin(t);y=.45+.07*(1-Math.cos(t))}else{const t=(v-.64)/.36;z=-.22-.07*t;y=.52+.32*t}return[X,y+.018*(2*u-1)**2,z+.03*(v>.6?(2*u-1)**2:0)]};
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++)P.push(...f(i/n,j/k));for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,a+1,b,b,a+1,b+1)}const m=P.length/3,Q=P.slice();for(let i=0;i<m;i++)Q[i*3+1]-=.014;const J=I.slice();for(let i=0;i<I.length;i+=3)J.push(I[i]+m,I[i+2]+m,I[i+1]+m);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...P,...Q],3));g.setIndex(J);g.computeVertexNormals();put(muv(g),shellY);
    for(const q of[-1,1]){rod([q*.20,0,.22],[q*.16,.44,.13],.011,M.chrome,10);rod([q*.20,0,-.24],[q*.16,.44,-.10],.011,M.chrome,10);rod([q*.16,.435,.13],[q*.16,.435,-.10],.011,M.chrome,10)}});c(XW0+.72,7.28,.35);solid(XW0+.72,.42,7.28,.42,.84,.42)}
 // ---- the swivel chair: it turns with whoever sits on it
 const chair=group(()=>{for(let i=0;i<5;i++){const a=i/5*TAU,c=Math.cos(a),s=Math.sin(a);put(muv(cbox(.27,.035,.050,.012)).rotateZ(-.12).translate(.16,.105,0).rotateY(-a),dark);put(cylG(.027,.027,.046,16).rotateX(HP).rotateY(-a+.6).translate(c*.285,.030,s*.285),M.black)}
  put(cylG(.045,.055,.07,20).translate(0,.13,0),dark);put(cylG(.026,.026,.26,16).translate(0,.27,0),M.gun);put(muv(cbox(.24,.035,.22,.01)).translate(0,.405,0),dark);
  {const g=cbox(.49,.085,.47,.035),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)+.10*x*x-.35*Math.pow(Math.max(0,z-.10),2)*1.6)}g.computeVertexNormals();put(muv(g).translate(0,.465,0),fabric)}
  // built with its back at -z
  put(muv(cbox(.07,.30,.03,.01)).rotateX(-.12).translate(0,.55,-.275),dark);{const g=new THREE.BoxGeometry(.43,.56,.06,14,18,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=y/.28,e=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(t),5)*.35));p.setXYZ(i,x*e*(1-.10*Math.max(0,t)),y,z*(1-.5*Math.pow(Math.abs(x)/.215,4))+.9*x*x-.05*(1-t*t)+.03)}g.computeVertexNormals();put(muv(g).rotateX(-.13).translate(0,.86,-.30),fabric)}
  for(const q of[-1,1]){const L=[[q*.20,.42,.02],[q*.285,.44,.03],[q*.315,.56,.06],[q*.315,.665,.10],[q*.30,.685,.02],[q*.30,.685,-.16],[q*.30,.62,-.22],[q*.27,.46,-.16],[q*.20,.43,-.08]];put(muv(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(...p)),false,'centripetal'),60,.017,10)),dark);put(muv(cbox(.055,.026,.24,.012)).translate(q*.30,.692,-.04),dark)}});
 chair.position.set(SEAT[0],0,SEAT[1]);chair.rotation.y=.35;scene.add(chair);solid(SEAT[0],.55,SEAT[1],.46,1.0,.46,{ent:{kind:'seat'}});
 // ---- the plates
 sign((DA+DB)/2,DH+.30,Z0-.0,1.30,.36,Math.PI,(g,w,h)=>{g.fillStyle='#22324a';g.fillRect(0,0,w,h);text(g,'MONITORING',w/2,h*.38,h*.50,'#e9e2cf',{mw:w*.9,ls:3});text(g,'We saw you coming.',w/2,h*.78,h*.21,'#e0a81c',{wt:600,mw:w*.9});wearSign(g,w,h)},{r:460});
 sign(XW0,1.72,8.26,.92,.62,HP,(g,w,h)=>{g.fillStyle='#8c7a55';g.fillRect(0,0,w,h);blots(g,w,h,30,'rgba(60,42,18,.35)',6,40);const note=(x,y,W,H,c,a,L)=>{g.save();g.translate(x*w,y*h);g.rotate(a);g.fillStyle=c;g.fillRect(0,0,W*w,H*h);g.fillStyle='#a3190f';g.beginPath();g.arc(W*w/2,H*h*.08,4,0,TAU);g.fill();L.forEach((l,i)=>text(g,l,W*w/2,H*h*(.28+i*.19),H*h*.14,'#23211c',{mw:W*w*.88,wt:600}));g.restore()};note(.05,.07,.27,.52,'#e9e2cf',-.04,['ROTA','Mon: nobody','Tue: nobody','Wed: see Mon']);note(.38,.10,.27,.40,'#e2c95a',.05,['LUNCH','Not on camera.','Not at all.']);note(.70,.06,.25,.58,'#e9e2cf',-.02,['MISSING:','one worker','Last seen on','camera 9. Often.']);note(.36,.58,.32,.34,'#c9d6d0',.02,['If a screen goes dark','look away from it']);note(.06,.68,.24,.24,'#d9a7a0',.06,['Whose bag','is this'])},{r:560,back:M.wood,t:.02,screws:false});
 return{chair}}
