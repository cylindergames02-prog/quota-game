// Plays the game to a browser and lets up to five people work the same shift.  node server.mjs [port]
// Nothing to install: static files over HTTP, and a relay over WebSocket that passes messages between the people in a room.
import http from 'http';import fs from 'fs';import path from 'path';import os from 'os';import crypto from 'crypto';import {fileURLToPath} from 'url';
const ROOT=path.dirname(fileURLToPath(import.meta.url)),PORT=+(process.argv[2]||process.env.PORT||8080),MAX=5,BIG=4<<20;
const MIME={html:'text/html; charset=utf-8',js:'text/javascript',json:'application/json',webp:'image/webp',jpg:'image/jpeg',png:'image/png',md:'text/plain; charset=utf-8',woff2:'font/woff2',mp3:'audio/mpeg',ogg:'audio/ogg',m4a:'audio/mp4',mp4:'video/mp4',webm:'video/webm'},OPEN=/^(index\.html|sounds\.html|CREDITS\.md|js\/[\w.-]+\.js|assets\/[\w.-]+)$/;
const srv=http.createServer((q,r)=>{let f;try{f=decodeURIComponent(q.url.split('?')[0]).slice(1)||'index.html'}catch{f=''}
 // only the game itself is served, nothing else that lies in this folder
 if(!OPEN.test(f)||f.includes('..')){r.writeHead(404).end('Not found');return}
 fs.stat(path.join(ROOT,f),(e,s)=>{if(e||!s.isFile()){r.writeHead(404).end('Not found');return}const tag=`"${s.size}-${s.mtimeMs|0}"`;if(q.headers['if-none-match']===tag){r.writeHead(304).end();return}const head={'content-type':MIME[f.split('.').pop()]||'application/octet-stream','content-length':s.size,'cache-control':'no-cache',etag:tag,'x-quota':'1','accept-ranges':'bytes'};
  // a film is sent in pieces, or nobody could start in the middle of it
  const m=/^bytes=(\d+)-(\d*)$/.exec(q.headers.range||''),a=m?+m[1]:0,b=m&&m[2]?Math.min(+m[2],s.size-1):s.size-1;if(m&&a>b){r.writeHead(416,{'content-range':`bytes */${s.size}`}).end();return}if(m){head['content-length']=b-a+1;head['content-range']=`bytes ${a}-${b}/${s.size}`}
  r.writeHead(m?206:200,head);if(q.method==='HEAD')r.end();else fs.createReadStream(path.join(ROOT,f),{start:a,end:b}).on('error',()=>r.destroy()).pipe(r)})});

/* rooms: the one who has been there longest is the host, whose game counts */
const rooms=new Map();
const frame=(op,d)=>{const n=d.length,h=n<126?Buffer.from([0x80|op,n]):n<65536?Buffer.from([0x80|op,126,n>>8,n&255]):(()=>{const b=Buffer.alloc(10);b[0]=0x80|op;b[1]=127;b.writeBigUInt64BE(BigInt(n),2);return b})();return Buffer.concat([h,d])};
function join(c,code,name){code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);if(!code)return c.end('No room code');let m=rooms.get(code);if(!m)rooms.set(code,m={n:0,all:new Map()});if(m.all.size>=MAX)return c.end('This shift is full: five workers at most');
 c.room=m;c.code=code;c.id=++m.n;m.all.set(c.id,c);c.name=String(name||'').slice(0,16);c.json({t:'you',id:c.id,host:Math.min(...m.all.keys()),peers:[...m.all.values()].filter(o=>o!==c).map(o=>[o.id,o.name])});for(const o of m.all.values())if(o!==c)o.json({t:'in',id:c.id,name:c.name})}
function gone(c){if(c.dead)return;c.dead=true;const m=c.room;if(!m)return;m.all.delete(c.id);if(!m.all.size)rooms.delete(c.code);else for(const o of m.all.values())o.json({t:'out',id:c.id,host:Math.min(...m.all.keys())})}
/** text messages from a client: first {t:'join',room,name}, then "<to>|<data>": to 0 is everybody else. They arrive as "<from>|<data>" */
function heard(c,s){if(!c.room){let o;try{o=JSON.parse(s)}catch{return c.end('?')}if(o?.t==='join')join(c,o.room,o.name);return}const i=s.indexOf('|');if(i<1||i>4)return;const to=+s.slice(0,i),out=frame(1,Buffer.from(c.id+s.slice(i)));if(to)c.room.all.get(to)?.raw(out);else for(const o of c.room.all.values())if(o!==c)o.raw(out)}
srv.on('upgrade',(q,k)=>{const key=q.headers['sec-websocket-key'];if(!key||!/^\/net\b/.test(q.url)){k.destroy();return}
 k.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');k.setNoDelay(true);
 const c={raw:b=>{if(k.writableLength<8<<20)k.write(b);else k.destroy()},json:o=>c.raw(frame(1,Buffer.from(JSON.stringify(o)))),end:why=>{c.json({t:'no',why});k.end(frame(8,Buffer.alloc(0)))}};let buf=Buffer.alloc(0),parts=[],len=0,alive=true;
 const beat=setInterval(()=>{if(!alive){k.destroy();return}alive=false;c.raw(frame(9,Buffer.alloc(0)))},20000);
 k.on('data',d=>{alive=true;buf=buf.length?Buffer.concat([buf,d]):d;for(;;){if(buf.length<2)return;const op=buf[0]&15,fin=buf[0]&128;let n=buf[1]&127,o=2;if(!(buf[1]&128)){k.destroy();return}if(n===126){if(buf.length<4)return;n=buf.readUInt16BE(2);o=4}else if(n===127){if(buf.length<10)return;n=Number(buf.readBigUInt64BE(2));o=10}if(n+len>BIG){k.destroy();return}if(buf.length<o+4+n)return;
   const m=buf.subarray(o,o+4),p=Buffer.from(buf.subarray(o+4,o+4+n));for(let i=0;i<n;i++)p[i]^=m[i&3];buf=buf.subarray(o+4+n);if(op===8){k.end(frame(8,Buffer.alloc(0)));gone(c);return}if(op===9){c.raw(frame(10,p));continue}if(op===10)continue;parts.push(p);len+=n;if(fin){const s=Buffer.concat(parts).toString();parts=[];len=0;heard(c,s)}}});
 const bye=()=>{clearInterval(beat);gone(c)};k.on('close',bye);k.on('error',bye)});
srv.listen(PORT,()=>{console.log(`Quota is running.\n  On this computer:   http://localhost:${PORT}`);for(const l of Object.values(os.networkInterfaces()).flat())if(l.family==='IPv4'&&!l.internal)console.log(`  On the same network: http://${l.address}:${PORT}`);console.log('Close this window to stop.')});
