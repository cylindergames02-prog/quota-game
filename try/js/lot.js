/* What special find lies in a crate, if any. The hall keeps the pace: `goal` says how much of the collection should be together after so many delivered things,
   and the further the players are behind, the likelier the next crate holds something new. Three quarters by 200,000, before the machines take over; the rest until the end.
   Never more than one in a crate. No imports here: the balance sheet (tools/balance.mjs) uses it too. */
const PACE=[[0,.008],[300,.025],[1e3,.05],[3e3,.13],[1e4,.28],[3e4,.45],[1e5,.64],[2e5,.77],[3e5,.82],[9e5,1]];
/** how much of the collection, 0 to 1 */
export const goal=n=>{for(let i=1;i<PACE.length;i++){const[a,p]=PACE[i-1],[b,q]=PACE[i];if(n<b)return p+(q-p)*(n-a)/(b-a)}return 1};
/** how likely one that is already in the collection lies in a crate, for each kind (4: a container), when all of them are */
export const LUCK=[.34,.5,.75,1,1],ODDS=[10,5.5,2.4,1];
/** dice: random numbers; fit: what has room in the crate; had(t): is it known already; want: how many the players are behind; share: how much they have; luck: 0 never, 9 always */
export function lot(dice,k,fit,had,want,share,luck=1,more=1){
 const a=dice(),b=dice();if(!luck||!fit.length)return null;const old=fit.filter(had),fresh=fit.filter(t=>!had(t)),pn=fresh.length?Math.max(.02,Math.min(.9,want/3)):0,po=old.length?LUCK[k]*share*more:0;
 const L=fresh.length&&a<pn*luck?fresh:old.length&&a<(pn+po)*luck?old:luck>1?(fresh.length?fresh:old):null;if(!L)return null;
 let r=b*L.reduce((s,t)=>s+ODDS[t.tier],0);for(const t of L)if((r-=ODDS[t.tier])<=0)return t;return L[L.length-1]}
