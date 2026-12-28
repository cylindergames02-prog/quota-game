// Writes the list of everything the announcer says, in Hungarian headings, to follow the recordings:  node tools/lines.mjs
// Which situation belongs to which group stands in tools/when.json; what is recorded, in assets/voice.json.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const here=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),J=f=>JSON.parse(fs.readFileSync(path.join(here,f),'utf8'));
const {LINES}=await import('../js/lines.js'),{SMALL,INORDER,NUMBERS}=await import('../js/small.js'),W=J('tools/when.json'),got=J('assets/voice.json').i,src=fs.readFileSync(path.join(here,'js/watch.js'),'utf8');
const again=new Set([...src.match(/const AGAIN=\{(.*?)\}/s)[1].matchAll(/(\w+):/g)].map(m=>m[1]));
const id=(g,i)=>`${g}-${String(i+1).padStart(2,'0')}`,hu=n=>String(n).replace(/\B(?=(\d{3})+$)/g,' '),cap=s=>s[0].toUpperCase()+s.slice(1);
const seen=new Set(),out=[];let all=0,done=0;
const group=(g,when)=>{const L=LINES[g];if(!L)throw Error('no such group: '+g);if(seen.has(g))throw Error('twice: '+g);seen.add(g);const n=L.filter((_,i)=>got[id(g,i)]).length;all+=L.length;done+=n;
 const how=L.length<2?'':INORDER.has(g)?'sorban':W.of[g]||g==='numbers'?'':'bármelyik',tag=[SMALL[g]?'ÚJ':'',how,SMALL[g]&&again.has(g)?'később újra':''].filter(Boolean).join(', ');
 out.push('',`${cap(when)}  (${g}${tag?'; '+tag:''})`);
 L.forEach((s,i)=>{const of=W.of[g]?.[i]??(g==='numbers'?hu(NUMBERS[i])+' darabnál':'');out.push(`   [${got[id(g,i)]?'x':' '}] ${id(g,i)}  ${of?`{${of}}  `:''}${s}`)})};
for(const [k,t] of W.themes.entries()){out.push('','',`${k+1}. ${t.theme.toUpperCase()}`,'='.repeat(t.theme.length+String(k+1).length+2));
 for(const [g,when] of Object.entries(t.groups)){if(g==='at…')for(const a of Object.keys(LINES).filter(k=>/^at\d+$/.test(k)).sort((a,b)=>a.slice(2)-b.slice(2)))group(a,hu(a.slice(2))+' darabnál');else group(g,when)}}
const miss=Object.keys(LINES).filter(g=>!seen.has(g));if(miss.length)throw Error('not in tools/when.json: '+miss);
const fresh=Object.values(SMALL).flat().length;
const head=['QUOTA: MINDEN, AMIT A BEMONDÓ MOND','',`Összesen ${all} mondat ${seen.size} helyzetben (ebből új: ${fresh} mondat ${Object.keys(SMALL).length} helyzetben). Felvéve: ${done}, hiányzik: ${all-done}.`,'',
 'Hogyan olvasd:','   - A fejléc megmondja, mikor szólal meg. Zárójelben a helyzet kódja áll.','   - "sorban": mindig a következő mondat jön. "bármelyik": véletlenszerűen választ.','   - Az ÚJ mondatok műszakonként egyszer hangzanak el; a "később újra" jelűek egy idő után megint jöhetnek.',
 '   - [ ] még nincs felvéve, [x] felvéve. Ezt akkor frissítjük, amikor a felvételek bekerülnek a játékba.','','Felvétel neve:','   - egy mondat: a mondat kódja, például gate-03.m4a','   - egy egész helyzet egyben: a helyzet kódja, például gate.m4a (a mondatok sorrendben, köztük kb. 2 másodperc csend)',
 '','Tartalom:',...W.themes.map((t,i)=>`   ${i+1}. ${t.theme}`)];
fs.writeFileSync(path.join(here,'BEMONDASOK.txt'),'\ufeff'+[...head,...out,''].join('\r\n'));console.log(`${all} lines, ${seen.size} situations, ${done} recorded`);
