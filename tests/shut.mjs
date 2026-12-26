// Nobody may look into a piece of furniture: node tests/shut.mjs   (no browser)
import {sources,look} from '../tools/holes.mjs';let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'  ok ':'FAIL ',n,x)},worst=(k,skip)=>sources[k]().filter(([n])=>!skip.test(n)).map(([n,L])=>[n,Math.max(...look(L).map(q=>q.s))]).filter(q=>q[1]>.03).map(([n,s])=>n+' '+Math.round(s*100)+'%');
{const L=worst('props',/^(duct|pipe)/);ok('furniture and other props are closed on all sides, underneath too',!L.length,L.join())}
// junk is drawn from both sides, so its sheets and hollows are fine; but a whole side may not be missing
for(const k of['items','finds']){const L=worst(k,/^(bananas|gasmask|binoculars|cursedship|deadhelm|spywatch)$/).filter(q=>+q.match(/(\d+)%/)[1]>25);ok('no whole side is missing: '+k,!L.length,L.join())}
console.log(bad?bad+' failed':'all fine');process.exit(bad?1:0);
