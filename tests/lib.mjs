import {createRequire} from 'module';
import fs from 'fs';
let pw;for(const from of[import.meta.url,'/'])try{pw=createRequire(from)('playwright');break}catch{}
if(!pw)throw Error('Install the test browser first: npm i -D playwright, then npx playwright install chromium');
export const {chromium,devices}=pw;
const MIME={js:'text/javascript',html:'text/html',json:'application/json',bin:'application/octet-stream',webp:'image/webp',jpg:'image/jpeg',mp3:'audio/mpeg',webm:'video/webm'};
const face=(f,d,w)=>`@font-face{font-family:"${f}";font-weight:${w};src:url(https://fonts.test/${d}/files/${d}-latin-${w}-normal.woff2) format("woff2")}`;
const FONTS=[500,600,700].map(w=>face('Barlow Condensed','barlow-condensed',w)).join('')+face('Saira Stencil One','saira-stencil-one',400)+face('Permanent Marker','permanent-marker',400);
export const launch=()=>chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-features=WebRtcHideLocalIpsWithMdns,LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests']});
export async function open({phone=false,w=1120,h=630,start=true,q='',dpr=1,luck=0,blind=false,peer=0,base='http://game/',browser}={}){
 const b=browser||await launch();
 const c=await b.newContext(phone?{...devices['iPhone 13 landscape'],defaultBrowserType:undefined}:{viewport:{width:w,height:h},deviceScaleFactor:dpr});const p=await c.newPage();p.setDefaultTimeout(90000);
 p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n').slice(1,4).join(' | ')));p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|ERR_|GL Driver/.test(m.text())&&console.log(m.type(),m.text().slice(0,1800)));
 await p.route('**/*',r=>{const u=r.request().url().split('?')[0],m=u.match(/cdn\.jsdelivr\.net\/npm\/((?:@[^/]+\/)?[^@/]+)@[^/]+\/(.*)/);if(m)return r.fulfill({path:`${process.cwd()}/node_modules/${m[1]}/${m[2]}`,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}});
  if(u.startsWith('http://localhost'))return r.continue();if(u.startsWith('http://game/')){let f=u.slice(12)||'index.html';if(process.env.VOICE&&f.startsWith('assets/voice'))f=process.env.VOICE+f.slice(6);return fs.existsSync(f)?r.fulfill({path:f,contentType:MIME[f.split('.').pop()]||'text/plain'}):r.fulfill({status:404,body:''})}if(u.includes('fonts.googleapis.com'))return r.fulfill({contentType:'text/css',headers:{'access-control-allow-origin':'*'},body:FONTS});if(u.startsWith('https://fonts.test/'))return r.fulfill({path:'node_modules/@fontsource/'+u.slice(19),contentType:'font/woff2',headers:{'access-control-allow-origin':'*'}});return r.abort()});
 // the browser without a window chokes on a captured mouse: seconds for one picture and gigabytes of memory
 await p.addInitScript(()=>{HTMLElement.prototype.requestPointerLock=()=>Promise.resolve()});
 if(peer)await p.addInitScript(port=>{window.PEER_OPTS={host:'localhost',port,path:'/',secure:false,config:{iceServers:[]}}},peer);if(blind)await p.addInitScript(b=>{window.NODRAW=b!=='late';let k;Object.defineProperty(window,'kvota',{configurable:true,get:()=>k,set:v=>{v.blind=1;k=v}})},blind);const t=Date.now();await p.goto(base+q);await p.waitForFunction(()=>window.kvota||document.getElementById('go').textContent.startsWith('Error'),null,{timeout:200000}).catch(e=>console.log('LOAD',e.message));console.log('load ms',Date.now()-t,await p.textContent('#go'));
 const J=(f,a)=>p.evaluate(f,a);await J(l=>{if(window.kvota){kvota.luck=l;kvota.clog=0;kvota.bulk=0}},luck);
 if(start){await p.evaluate(()=>kvota.start());await p.waitForTimeout(300)}
 return{b,p,J,adv:n=>J(n=>{for(let i=0;i<n;i++)kvota.step(1/60)},n),shot:async(n,k=9)=>{await J(async k=>{kvota.blind=0;if(k<9)kvota.speed=0;for(let i=0;i<k;i++)await new Promise(requestAnimationFrame)},k);await p.screenshot({path:`${process.env.OUT||'/tmp'}/${n}.png`,timeout:120000});await J(()=>{kvota.blind=kvota.speed=1})},
  place:(x,z,yaw,pitch=0)=>J(a=>Object.assign(kvota.me,{x:a[0],z:a[1],y:0,vx:0,vy:0,vz:0,yaw:a[2],pitch:a[3]}),[x,z,yaw,pitch])}}
