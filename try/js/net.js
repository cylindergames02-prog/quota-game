/* Working the same shift from several computers. Everybody runs the whole warehouse on their own machine; whatever somebody has
   touched last is theirs to simulate, the others only follow it. The host's saved game counts: money, quota, upgrades.
   This file only carries messages: over the relay in server.mjs, or straight between browsers (PeerJS) when there is no server. */
export const N={on:false,id:0,host:0,guest:false,names:new Map(),handlers:{},out:[],to:[],
 /** what goes to everybody travels in numbered bundles: how many I have sent, the last one heard from each, and the one being read now (0: meant for me alone) */
 sent:0,seen:new Map(),now:0,
 /** am I the one whose game counts? Alone: yes */
 get lead(){return !N.on||N.id===N.host},
 /** queue one message for everybody else */
 send(...m){if(N.on&&N.names.size>1)N.out.push(m)},
 tell(id,...m){if(N.on)N.to.push([id,m])},
 flush(){if(!N.on)return;if(N.out.length){const s=JSON.stringify([['q',++N.sent],...N.out]);N.out.length=0;N.link.send(0,s)}for(const[id,m]of N.to.splice(0))N.link.send(id,JSON.stringify([m]))}};
const heard=(from,s)=>{let L;try{L=JSON.parse(s)}catch{return}if(!Array.isArray(L)||!N.names.has(from))return;N.now=0;if(L[0]?.[0]==='q'&&Number.isFinite(L[0][1])){N.now=L.shift()[1];N.seen.set(from,N.now)}for(const m of L){const f=Array.isArray(m)&&N.handlers[m[0]];if(f)try{f(from,...m.slice(1))}catch(e){console.warn('net',m[0],e)}}};
const clean=s=>String(s??'').replace(/[^\p{L}\p{N} ._'-]/gu,'').trim().slice(0,16)||'Worker';
const enter=(o,link,me)=>{Object.assign(N,{on:true,id:o.id,host:o.host,guest:o.id!==o.host,link,sent:0});N.seen.clear();N.names.clear();N.names.set(o.id,me);for(const[i,n]of o.peers)N.names.set(i,clean(n))};
const event=o=>{if(o.t==='in'){N.names.set(o.id,clean(o.name));N.handlers.in?.(o.id)}else if(o.t==='out'){const n=N.names.get(o.id),was=N.host;N.host=o.host;N.handlers.out?.(o.id,n,was!==o.host);N.names.delete(o.id)}};
const TAKEN='This code is taken, try again';
const lost=why=>{if(!N.on)return;N.on=false;N.handlers.lost?.(why)};

/** the relay that came with the page */
const relay=(code,name)=>new Promise((ok,no)=>{const w=new WebSocket(location.origin.replace(/^http/,'ws')+'/net');let done=false;const fail=s=>{if(!done){done=true;no(new Error(s))}else lost(s)};
 w.onopen=()=>w.send(JSON.stringify({t:'join',room:code,name}));w.onerror=()=>fail('No connection');w.onclose=()=>fail('The connection was lost');
 w.onmessage=e=>{const s=e.data;if(s[0]==='{'){const o=JSON.parse(s);if(o.t==='you'){done=true;enter(o,{send:(to,d)=>w.readyState===1&&w.send(to+'|'+d),close:()=>w.close()},name);ok()}else if(o.t==='no')fail(o.why);else event(o)}else{const i=s.indexOf('|');heard(+s.slice(0,i),s.slice(i+1))}}});

/** no server: the host's browser is the relay, a public PeerJS broker only introduces the browsers to each other */
const lib=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('No connection'))};document.head.append(s)});
/** two public servers that tell a browser its own address, and the relay of PeerJS for networks that let nobody through */
export const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}];
const opts=()=>window.PEER_OPTS||{config:{iceServers:ICE}};
const NOBODY='Nobody works under this code',WALL='The two networks do not let each other through. Try another network: a phone hotspot often works';
/** which of my own pages this is: whoever comes back takes the place of the old connection */
const ME=Math.random().toString(36).slice(2,12);
const PIECE=12000,BUSY=48<<10,SILENT=20000;
/** where everybody is comes again a moment later: on a line that cannot keep up it is left out, so that the rest arrives in time */
const thin=d=>{let L;try{L=JSON.parse(d)}catch{return d}L=L.filter(m=>m[0]!=='m'&&m[0]!=='p'&&m[0]!=='vo');return L.length?JSON.stringify(L):''};
/** one line between two browsers. A single message may only be some 16 KB there, so long ones travel in pieces, each but the last marked with ~ */
const line=(c,heard,gone)=>{let part='',last=performance.now(),tick=last,dead=false;const put=s=>{if(c.open)try{c.send(s)}catch{}},end=why=>{if(dead)return;dead=true;clearInterval(beat);try{c.close()}catch{}gone(why)};
 const beat=setInterval(()=>{const t=performance.now();if(t-tick>6000)last=t;tick=t;if(t-last>SILENT)end('The connection was lost');else put('!')},2000);
 c.on('data',s=>{last=performance.now();if(dead||typeof s!=='string'||s==='!')return;if(s[0]==='~'){part+=s.slice(1);if(part.length>8<<20)end('The connection was lost');return}s=part+s;part='';heard(s)});c.on('close',()=>end('The connection was lost'));c.on('error',()=>end('The connection was lost'));
 return{end,get dead(){return dead},raw(s){if(s.length>PIECE){s=s.replace(/[^\x00-\x7f]/g,k=>'\\u'+k.charCodeAt(0).toString(16).padStart(4,'0'));while(s.length>PIECE){put('~'+s.slice(0,PIECE));s=s.slice(PIECE)}}put(s)},
  send(from,d){if((c.dataChannel?.bufferedAmount||0)>BUSY)d=thin(d);if(d)this.raw(from+'|'+d)}}};
addEventListener('pagehide',()=>{if(N.on)N.link.close()});
/** the broker may drop out while the shift goes on; it is only needed again for the next one who comes in */
const stay=p=>{let t=0;p.on('disconnected',()=>{clearTimeout(t);if(!p.destroyed)t=setTimeout(()=>{if(!p.destroyed&&p.disconnected)try{p.reconnect()}catch{}},3000)})};
async function direct(code,name,hosting){await lib();const id='quota-shift-'+code.toLowerCase();
 if(hosting)return new Promise((ok,no)=>{const p=new window.Peer(id,opts()),L=new Map();let n=1;const say=(o,but)=>{const s=JSON.stringify(o);for(const[i,c]of L)if(i!==but)c.raw(s)},pass=(from,d)=>{for(const[i,c]of L)if(i!==from)c.send(from,d)};
  p.on('error',e=>{console.info('peer',e.type,e.message);if(!N.on){p.destroy();no(new Error(e.type==='unavailable-id'?TAKEN:'No connection'))}});stay(p);
  p.on('open',()=>{if(N.on)return;enter({id:1,host:1,peers:[]},{send:(to,d)=>{if(to)L.get(to)?.send(1,d);else pass(1,d)},close:()=>p.destroy()},name);ok()});
  p.on('connection',c=>{let i=0;const l=line(c,s=>{if(!i){let o;try{o=JSON.parse(s)}catch{return}if(o?.t!=='join')return;for(const k of[...L.values()])if(o.key&&k.key===o.key)k.end();if(L.size>=4){l.raw(JSON.stringify({t:'no',why:'This shift is full: five workers at most'}));return}
     i=++n;l.key=o.key;const nm=clean(o.name);l.raw(JSON.stringify({t:'you',id:i,host:1,peers:[...N.names],old:!!(o.made&&made&&o.made!==made)}));say({t:'in',id:i,name:nm});L.set(i,l);event({t:'in',id:i,name:nm});return}
    const k=s.indexOf('|'),to=+s.slice(0,k),d=s.slice(k+1);if(to>1)L.get(to)?.send(i,d);else{if(!to)pass(i,d);heard(i,d)}},()=>{if(!i||!L.delete(i))return;say({t:'out',id:i,host:1});event({t:'out',id:i,host:1})})})});
 return new Promise((ok,no)=>{const p=new window.Peer(undefined,opts());let done=false,met=false;const fail=s=>{if(done)return;done=true;clearTimeout(t);const on=N.on&&N.link?.peer===p;p.destroy();if(on)lost(s);else no(new Error(s))},t=setTimeout(()=>fail(met?WALL:'No connection'),25000);
  // the host may be away from the broker for a moment while the shift goes on, that is no reason to leave
  p.on('error',e=>{console.info('peer',e.type,e.message);if(N.on&&N.link?.peer===p)return;fail(e.type==='peer-unavailable'?NOBODY:e.type==='webrtc'?WALL:'No connection')});stay(p);
  p.on('open',()=>{if(met)return;met=true;const c=p.connect(id,{reliable:true,serialization:'raw'});c.on('open',()=>l.raw(JSON.stringify({t:'join',name,key:ME,made})));
   const l=line(c,s=>{if(s[0]==='{'){const o=JSON.parse(s);if(o.t==='you'){clearTimeout(t);enter(o,{peer:p,old:o.old,send:(to,d)=>l.send(to,d),close:()=>{done=true;p.destroy()}},name);ok()}else if(o.t==='no')fail(o.why);else event(o)}else{const i=s.indexOf('|');heard(+s.slice(0,i),s.slice(i+1))}},why=>fail(N.on?why:WALL))})})}

/** when this copy of the game was put on the web, and whether there is a newer one by now */
let made='',served=null;export let stale=false;
/** 'relay' when the page came from server.mjs, 'direct' from any other web address, '' where a page may not talk to others */
export const way=async()=>{if(served!=null)return served;if(window.claude||/claude/.test(location.hostname))return served='';try{const r=await fetch('index.html',{method:'HEAD',cache:'no-store'});if(r.headers.get('x-quota'))return served='relay';const t=Date.parse(r.headers.get('last-modified')||'')||0;if(t){made=String(Date.parse(document.lastModified)/1000|0);stale=Math.abs(+made-t/1000)>2}}catch{}return served=/^https?:$/.test(location.protocol)?'direct':''};
export const newCode=()=>Array.from({length:4},()=>'ABCDEFGHJKLMNPRSTUVWXYZ'[Math.random()*23|0]).join('');
export async function connect(code,name,hosting){name=clean(name);const w=await way();if(!w)throw new Error('Playing together needs the downloaded game');await(w==='relay'?relay(code,name):direct(code,name,hosting));
 if(hosting&&N.id!==N.host||!hosting&&N.id===N.host){const w=hosting?TAKEN:NOBODY;N.on=false;N.link.close();throw new Error(w)}}
/** did it fail only because an earlier page of mine still holds the code? */
export const taken=e=>e.message===TAKEN,nobody=e=>e.message===NOBODY;
