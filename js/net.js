/* Working the same shift from several computers. Everybody runs the whole warehouse on their own machine; whatever somebody has
   touched last is theirs to simulate, the others only follow it. The host's saved game counts: money, quota, upgrades.
   This file only carries messages: over the relay in server.mjs, or straight between browsers (PeerJS) when there is no server. */
export const N={on:false,id:0,host:0,guest:false,names:new Map(),handlers:{},out:[],to:[],
 /** am I the one whose game counts? Alone: yes */
 get lead(){return !N.on||N.id===N.host},
 /** queue one message for everybody else */
 send(...m){if(N.on&&N.names.size>1)N.out.push(m)},
 tell(id,...m){if(N.on)N.to.push([id,m])},
 flush(){if(!N.on)return;if(N.out.length){const s=JSON.stringify(N.out);N.out.length=0;N.link.send(0,s)}for(const[id,m]of N.to.splice(0))N.link.send(id,JSON.stringify([m]))}};
const heard=(from,s)=>{let L;try{L=JSON.parse(s)}catch{return}if(!Array.isArray(L)||!N.names.has(from))return;for(const m of L){const f=Array.isArray(m)&&N.handlers[m[0]];if(f)try{f(from,...m.slice(1))}catch(e){console.warn('net',m[0],e)}}};
const clean=s=>String(s??'').replace(/[^\p{L}\p{N} ._'-]/gu,'').trim().slice(0,16)||'Worker';
const enter=(o,link,me)=>{Object.assign(N,{on:true,id:o.id,host:o.host,guest:o.id!==o.host,link});N.names.clear();N.names.set(o.id,me);for(const[i,n]of o.peers)N.names.set(i,clean(n))};
const event=o=>{if(o.t==='in'){N.names.set(o.id,clean(o.name));N.handlers.in?.(o.id)}else if(o.t==='out'){const n=N.names.get(o.id),was=N.host;N.host=o.host;N.handlers.out?.(o.id,n,was!==o.host);N.names.delete(o.id)}};
const lost=why=>{if(!N.on)return;N.on=false;N.handlers.lost?.(why)};

/** the relay that came with the page */
const relay=(code,name)=>new Promise((ok,no)=>{const w=new WebSocket(location.origin.replace(/^http/,'ws')+'/net');let done=false;const fail=s=>{if(!done){done=true;no(new Error(s))}else lost(s)};
 w.onopen=()=>w.send(JSON.stringify({t:'join',room:code,name}));w.onerror=()=>fail('No connection');w.onclose=()=>fail('The connection was lost');
 w.onmessage=e=>{const s=e.data;if(s[0]==='{'){const o=JSON.parse(s);if(o.t==='you'){done=true;enter(o,{send:(to,d)=>w.readyState===1&&w.send(to+'|'+d),close:()=>w.close()},name);ok()}else if(o.t==='no')fail(o.why);else event(o)}else{const i=s.indexOf('|');heard(+s.slice(0,i),s.slice(i+1))}}});

/** no server: the host's browser is the relay, a public PeerJS broker only introduces the browsers to each other */
const lib=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';s.onload=ok;s.onerror=()=>no(new Error('No connection'));document.head.append(s)});
const opts=()=>window.PEER_OPTS||{};
async function direct(code,name,hosting){await lib();const id='quota-shift-'+code.toLowerCase();
 if(hosting)return new Promise((ok,no)=>{const p=new window.Peer(id,opts()),L=new Map();let n=1;const all=(d,but)=>{for(const[i,c]of L)if(i!==but&&c.open)c.send(d)};
  p.on('error',e=>{console.info('peer',e.type,e.message);if(!N.on)no(new Error(e.type==='unavailable-id'?'This code is taken, try again':'No connection'))});p.on('disconnected',()=>{if(N.on)p.reconnect()});
  p.on('open',()=>{enter({id:1,host:1,peers:[]},{send:(to,d)=>{if(to)L.get(to)?.send('1|'+d);else all('1|'+d)},close:()=>p.destroy()},name);ok()});
  p.on('connection',c=>{let i=0;c.on('data',s=>{if(typeof s!=='string')return;if(!i){let o;try{o=JSON.parse(s)}catch{return}if(L.size>=4){c.send(JSON.stringify({t:'no',why:'This shift is full: five workers at most'}));return}i=++n;const nm=clean(o.name);c.send(JSON.stringify({t:'you',id:i,host:1,peers:[...N.names]}));all(JSON.stringify({t:'in',id:i,name:nm}));L.set(i,c);event({t:'in',id:i,name:nm});return}
    const k=s.indexOf('|'),to=+s.slice(0,k),d=s.slice(k+1);if(to>1)L.get(to)?.send(i+'|'+d);else{if(!to)all(i+'|'+d,i);heard(i,d)}});const bye=()=>{if(!i||!L.delete(i))return;all(JSON.stringify({t:'out',id:i,host:1}));event({t:'out',id:i,host:1})};c.on('close',bye);c.on('error',bye)})});
 return new Promise((ok,no)=>{const p=new window.Peer(undefined,opts());const t=setTimeout(()=>no(new Error('Nobody works under this code')),20000),fail=s=>{clearTimeout(t);if(N.on)lost(s);else no(new Error(s))};p.on('error',e=>fail(e.type==='peer-unavailable'?'Nobody works under this code':'No connection'));
  p.on('open',()=>{const c=p.connect(id,{reliable:true,serialization:'json'});c.on('open',()=>c.send(JSON.stringify({t:'join',name})));c.on('close',()=>fail('The host has left'));c.on('data',s=>{if(typeof s!=='string')return;if(s[0]==='{'){const o=JSON.parse(s);if(o.t==='you'){clearTimeout(t);enter(o,{send:(to,d)=>c.open&&c.send(to+'|'+d),close:()=>p.destroy()},name);ok()}else if(o.t==='no')fail(o.why);else event(o)}else{const i=s.indexOf('|');heard(+s.slice(0,i),s.slice(i+1))}})})})}

let served=null;
/** 'relay' when the page came from server.mjs, 'direct' from any other web address, '' where a page may not talk to others */
export const way=async()=>{if(served!=null)return served;if(window.claude||/claude/.test(location.hostname))return served='';try{const r=await fetch('index.html',{method:'HEAD'});if(r.headers.get('x-quota'))return served='relay'}catch{}return served=/^https?:$/.test(location.protocol)?'direct':''};
export const newCode=()=>Array.from({length:4},()=>'ABCDEFGHJKLMNPRSTUVWXYZ'[Math.random()*23|0]).join('');
export async function connect(code,name,hosting){name=clean(name);const w=await way();if(!w)throw new Error('Playing together needs the downloaded game');await(w==='relay'?relay(code,name):direct(code,name,hosting));
 if(hosting&&N.id!==N.host||!hosting&&N.id===N.host){const w=hosting?'This code is taken, try again':'Nobody works under this code';N.on=false;N.link.close();throw new Error(w)}}
export const leaveShift=()=>{const l=N.link;N.on=false;l?.close()};
