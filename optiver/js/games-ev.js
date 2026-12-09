/* ---------- Beat The Odds: games, expected value and variance ----------
   Question families modelled on candidate-reported 2026/27 sets: stopping games (Wald),
   products and exponential payouts, random walks on lines and polygons, CLT estimates,
   variance and standard deviation, re-roll decisions and counting with dice, cards and digits.
   Options sit on coarse grids like the real test, and the answer is the closest option. */
(()=>{
const CL='Select the answer that is closest.';
const f=(x,d=3)=>(+x).toFixed(d);
const Phi=x=>{const t=1/(1+.3275911*Math.abs(x)/Math.SQRT2),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-(x*x)/2);return x>=0?.5*(1+y):.5*(1-y)};
const cap=s=>s[0].toUpperCase()+s.slice(1);

/* Build 5 options on a coarse grid with one clear closest option.
   kind 'p' = probability grid, 'n' = evenly spaced numbers, 'log' = ×10 ladder. */
function coarse(v,kind,traps=[]){
  const tryGrid=(pts,dist,fmt,step)=>{
    const order=pts.map((x,i)=>[dist(x,v),i]).sort((a,b)=>a[0]-b[0]);const i=order[0][1];
    if(order[1][0]-order[0][0]<0.3*step)return null;
    const lo=Math.max(0,i-4),hi=Math.min(i,pts.length-5);if(hi<lo)return null;
    const s=ri(lo,hi);const opts=pts.slice(s,s+5);
    const why=opts.map(()=>null);
    traps.forEach(([tv,reason])=>{if(!Number.isFinite(tv)||!reason)return;const[dk,k]=opts.map((x,j)=>[dist(x,tv),j]).sort((a,b)=>a[0]-b[0])[0];if(dk<=0.5*step+1e-9&&k!==i-s&&!why[k])why[k]=reason});
    return{opts:opts.map(fmt),ans:i-s,why};
  };
  if(kind==='p'){
    const grids=shuffle([[0.1,0],[0.2,0.1],[0.05,0],[0.25,0],[0.03,0.21],[0.05,0.5]]);
    for(const[st,base]of grids){const pts=[];for(let x=base;x<=1+1e-9;x+=st)pts.push(+x.toFixed(3));if(pts.length<5)continue;
      const r=tryGrid(pts,(a,b)=>Math.abs(a-b),x=>String(+x.toFixed(2)),st);if(r)return r}
  }else if(kind==='n'){
    const cands=[];for(let e=-2;e<=6;e++)for(const m of[1,2,2.5,5]){const st=m*10**e;const q=v/st;if(q>=1.5&&q<=9)cands.push(st)}
    for(const st of shuffle(cands)){const top=Math.round(v/st)+ri(0,4);const pts=[];for(let j=Math.max(1,top-8);j<=top+4;j++)pts.push(+(j*st).toFixed(4));
      const dp=st>=1?1:Math.max(1,(String(st).split('.')[1]||'').length);const r=tryGrid(pts,(a,b)=>Math.abs(a-b),x=>x.toFixed(dp),st);if(r)return r}
  }else{
    for(const m of shuffle([1,1.5,2,3,5])){const pts=[];for(let e=-1;e<=8;e++)pts.push(+(m*10**e).toPrecision(3));
      const lin=pts.map(x=>Math.abs(x-v)),lg=pts.map(x=>Math.abs(Math.log10(x/v)));const iL=lin.indexOf(Math.min(...lin)),iG=lg.indexOf(Math.min(...lg));if(iL!==iG)continue;
      const r=tryGrid(pts,(a,b)=>Math.abs(Math.log10(a/b)),x=>nf(x),1);if(r)return r}
  }
  /* fallback: tight linear grid */
  const st=Math.max(Math.abs(v)/4,0.01);const pts=[-2,-1,0,1,2].map(j=>+(v+j*st).toFixed(3)).filter(x=>x>=0);while(pts.length<5)pts.push(+(pts[pts.length-1]+st).toFixed(3));
  const sh=shuffle(pts.slice(0,5));return{opts:sh.map(x=>String(x)),ans:sh.indexOf(+v.toFixed(3)),why:sh.map(()=>null)};
}
function G(q,v,kind,expl,traps){const{opts,ans,why}=coarse(v,kind,traps);return{q,note:CL,opts,ans,why,v,expl}}

/* exact helpers */
const conv=(a,b)=>{const o=Array(a.length+b.length-1).fill(0);a.forEach((x,i)=>b.forEach((y,j)=>o[i+j]+=x*y));return o};
const DIE=[0,1,1,1,1,1,1].map(x=>x/6);
let CARDS3=null;const cards3=()=>{if(CARDS3)return CARDS3;const d=[];for(let v=1;v<=13;v++)for(let s=0;s<4;s++)d.push(v);let prod=0,n=0,nd=0,inc=0,tot=0;
 for(let i=0;i<52;i++)for(let j=0;j<52;j++){if(j===i)continue;for(let k=0;k<52;k++){if(k===i||k===j)continue;tot++;if(d[i]<=d[j]&&d[j]<=d[k])nd++;if(d[i]<d[j]&&d[j]<d[k])inc++;if(i<j&&j<k){prod+=d[i]*d[j]*d[k];n++}}}
 return CARDS3={prod:prod/n,nd:nd/tot,inc:inc/tot}};

const games=[
/* 1. CLT on a sum of uniforms */
()=>{const[k,lo,hi,T,desc,ev]=pick([[3,10,99,100,'three two-digit numbers','is a three-digit number'],[2,10,99,100,'two two-digit numbers','is at least 100'],[4,10,99,200,'four two-digit numbers','is at least 200'],[3,1,100,200,'three whole numbers from 1 to 100','is at least 200'],[5,1,6,21,'five dice','is at least 21'],[10,1,6,40,'ten dice','is at least 40']]);
 const n=hi-lo+1;let d=[1];const one=Array(hi+1).fill(0);for(let x=lo;x<=hi;x++)one[x]=1/n;for(let i=0;i<k;i++)d=conv(d,one);let v=0;for(let s=T;s<d.length;s++)v+=d[s];
 const m1=(lo+hi)/2,sd1=Math.sqrt((n*n-1)/12),mu=k*m1,sd=sd1*Math.sqrt(k),z=(T-0.5-mu)/sd;
 return G(`${cap(desc)} are chosen uniformly at random${desc.includes('dice')?' (rolled)':''}. What is the probability that their sum ${ev}?`,v,'p',
  {steps:[`One value: mean ${m1}, SD √((${n}² − 1)/12) = ${f(sd1,2)}.`,`The sum of ${k}: mean ${mu}, SD √${k} × ${f(sd1,2)} = ${f(sd,2)}.`,`z = (${T} − 0.5 − ${mu}) / ${f(sd,2)} = ${f(z,2)}, so P(sum ≥ ${T}) ≈ ${f(1-Phi(z))}.`,`An exact count gives ${f(v)}.`],fast:'Mean and SD of the total, one z-score, read the normal tail: z = 1 → 16%, 1.5 → 7%, 2 → 2.3%.',trap:'0.5 would only be right if the threshold sat at the mean.'},[[.5,'what you’d get if the threshold sat right at the mean']])},
/* 2. expected product */
()=>{if(rnd()<.5){const k=ri(2,4),v=3.5**k;return G(`${k} fair dice are rolled. What is the expected value of the product of the numbers shown?`,v,'n',
  {steps:['The dice are independent, so the expected product is the product of the expected values.',`E[product] = 3.5<sup>${k}</sup> = ${f(v,2)}.`],fast:'Independent: E[XY] = E[X]E[Y]. No need to list outcomes.',trap:'Multiplying is only valid for independent factors; adding the means answers a different question.'},[[3.5*k,`${f(3.5*k,1)}, the expected sum rather than the product`],[3.5**(k-1),'one die too few']])}
 const v=cards3().prod;return G('Three cards are drawn without replacement from a 52-card deck in which A = 1, 2 = 2, …, K = 13. What is the expected value of the product of the three values?',v,'n',
  {steps:['Each card on its own averages (1 + … + 13)/13 = 7.','With replacement the expected product would be 7³ = 343.','Without replacement the values are slightly negatively correlated (a high card leaves fewer high cards), pulling the product a little below 343.',`Exact: ${f(v,1)}.`],fast:'Start from the independent answer, then nudge for the small correlation.',trap:'21 is the expected sum, not the product.'},[[21,'the expected sum of the three values'],[7*7,'the product of only two cards']])},
/* 3. stopping games and Wald */
()=>{const c=pick([[`a number greater than ${4}`,1/3,'2 failed rolls averaging 2.5 plus a success averaging 5.5'],['a number greater than 3',1/2,'1 failed roll averaging 2 plus a success averaging 5'],['a six',1/6,'5 failed rolls averaging 3 plus the 6'],['an even number',1/2,'1 failed roll averaging 3 plus a success averaging 4'],['the same number twice in a row',null,''],['a 1',1/6,'5 failed rolls averaging 4 plus the 1']]);
 const EN=c[1]?1/c[1]:7,v=EN*3.5;
 return G(`You roll a fair die until you roll ${c[0]}. You are paid the sum of all your rolls, including the last. What is the expected payout?`,v,'n',
  {steps:[c[1]?`Each roll succeeds with probability ${f(c[1],3)}, so the expected number of rolls is 1/p = ${f(EN,2)}.`:'After the first roll, each roll repeats the previous one with probability 1/6, so E[number of rolls] = 1 + 6 = 7.',`Wald’s identity: E[sum] = E[number of rolls] × E[one roll] = ${f(EN,2)} × 3.5 = ${f(v,2)}.`,c[2]?`Check by pieces: ${c[2]}, which also gives ${f(v,2)}.`:'The stopping rule depends on the rolls, but Wald still applies because each decision uses only rolls already seen.'],fast:'Any “roll until …” sum is E[N] × 3.5. Find E[N] and you are done.',trap:'Paying only the final roll, or forgetting the first roll before the waiting starts.'},
  [[c[1]?(c[0].includes('greater than 4')?5.5:c[0].includes('greater than 3')?5:c[0].includes('even')?4:c[0].includes('six')?6:1):6*3.5,c[1]?'only the value of the final roll':'6 × 3.5, which forgets the first roll'],[(EN-1)*3.5,'one roll too few']])},
/* 4. distinct digits */
()=>{const d=ri(2,5);let cnt=0,p=9;for(let L=1;L<=d;L++){if(L>1)p*= (11-L);cnt+=p}const v=cnt/10**d;const terms=[];let q=9;for(let L=1;L<=d;L++){if(L>1)q*=(11-L);terms.push(nf(q))}
 return G(`An integer is chosen uniformly at random from 1 to ${nf(10**d)} inclusive. What is the probability that all of its digits are different?`,v,'p',
  {steps:['Count numbers with all-different digits by length (the first digit can’t be 0).',`Lengths 1 to ${d}: ${terms.join(' + ')} = ${nf(cnt)}. (${nf(10**d)} itself repeats 0.)`,`P = ${nf(cnt)} / ${nf(10**d)} = ${f(v)}.`],fast:'Length L contributes 9 × 9 × 8 × … (L factors).',trap:'Counting d-digit strings with leading zeros (10 × 9 × 8 …) overcounts.'},[])},
/* 5. two dice difference */
()=>{const k=ri(1,4),ge=rnd()<.5;let c=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(ge?Math.abs(a-b)>=k:Math.abs(a-b)>k)c++;const v=c/36;
 return G(`Two fair dice are rolled. What is the probability that the difference between the two numbers is ${ge?'at least':'greater than'} ${k}?`,v,'p',
  {steps:['Difference d (d ≥ 1) occurs in 2(6 − d) ordered outcomes; difference 0 in 6.',`Qualifying differences: ${Array.from({length:6},(_,d)=>d).filter(d=>ge?d>=k:d>k).map(d=>`${d} (${d?2*(6-d):6})`).join(', ')} → ${c} outcomes.`,`P = ${c}/36 = ${f(v)}.`],fast:'Differences 0–5 occur 6, 10, 8, 6, 4, 2 times out of 36.',trap:'“Greater than” vs “at least” shifts the count by one whole difference.'},[[(ge?c-2*(6-k):c+2*(6-k-1))/36,'the count with “at least” and “greater than” mixed up']])},
/* 6. random walk exit and polygon walks */
()=>{const t=pick(['line','return','opposite','meet']);
 if(t==='line'){const a=ri(2,8),b=ri(2,8),v=a*b;return G(`A token starts at 0 on a number line. On each fair coin flip it moves +1 or −1. What is the expected number of flips until it first reaches +${a} or −${b}?`,v,'n',
  {steps:['For a fair ±1 walk started at 0, the expected time to hit +a or −b is a × b.',`Here ${a} × ${b} = ${v}.`,'Reason: X² − t is a martingale, so E[X²] at the stop equals E[t]; with P(+a) = b/(a+b), E[X²] = a·b.'],fast:'Fair walk exit time = product of the two distances (a² if symmetric).',trap:`a + b = ${a+b} is the gap between barriers; time scales like distance squared.`},[[a+b,'the distance between the barriers, not the time'],[(a+b)**2,'(a + b)², the square of the full gap']])}
 if(t==='return'){const n=ri(4,12);return G(`A particle sits on a vertex of a regular ${n}-sided polygon. Each second a fair coin decides whether it moves one edge clockwise or anticlockwise. What is the expected time until it first returns to its starting vertex?`,n,'n',
  {steps:['The walk on a cycle is symmetric, so in the long run every vertex is visited equally often: 1/'+n+' of the time.','Kac’s lemma: the expected return time to a state is 1 / (its long-run share).',`E[return time] = ${n} seconds.`],fast:'Return time on an n-gon (or any symmetric walk on n equally visited states) = n.',trap:'2 is the shortest possible return (step out and straight back), not the average.'},[[2,'the shortest possible return, not the average']])}
 if(t==='opposite'){const N=pick([6,8,10,12]),st=pick([[1/3,'a die: 1–2 clockwise, 3–4 anticlockwise, 5–6 stay put'],[0,'a fair coin: heads clockwise, tails anticlockwise'],[1/2,'two coins: HH clockwise, TT anticlockwise, otherwise stay put']]),k=N/2,v=k*k/(1-st[0]);
  return G(`A particle sits on a vertex of a regular ${N}-sided polygon. Each second ${st[1]}. What is the expected time for it to first reach the vertex directly opposite its start?`,v,'n',
  {steps:[`The opposite vertex is ${k} edges away either way, so it’s a fair walk until distance ${k}.`,`Without pauses: ${k}² = ${k*k} moves on average.`,st[0]?`It moves only ${f(1-st[0],2)} of the time, so divide: ${k*k} / ${f(1-st[0],2)} = ${f(v,1)} seconds.`:`No pauses, so ${v} seconds.`],fast:'Distance² for a fair walk; divide by the chance of moving for a lazy walk.',trap:`${k} is the distance, not the time.`},[[k,'the distance, not the time'],[k*k,st[0]?'the number of moves, ignoring the seconds it stays put':null]])}
 const N=pick([6,8,10,12]),m=N/2,k=2*ri(1,Math.floor(m/2))/2||1,gap=2*k,v=2*k*(m-k),coins=rnd()<.5;
 return G(`Two particles sit on a regular ${N}-sided polygon, ${gap} edges apart. Each second, a coin is flipped for each particle to move it one edge clockwise or anticlockwise. On average, how many ${coins?'coins are flipped':'seconds pass'} before they meet?`,coins?2*v:v,'n',
  {steps:['Track only the gap between them. Each second it changes by +2 (prob 1/4), −2 (1/4) or 0 (1/2).',`In units of 2 edges, the gap is a lazy fair walk on a cycle of ${m} positions, starting ${k} from zero.`,`Fair walk: ${k} × (${m} − ${k}) = ${k*(m-k)} moves; it moves only half the time, so ${v} seconds.`,coins?`Two coins per second: ${2*v} flips.`:''].filter(Boolean),fast:'Reduce two walkers to one gap walk, then use a × b and divide by the chance of moving.',trap:coins?'Count coins, not seconds: two flips per second.':'Moving towards each other is only one of four outcomes; half the time the gap stays put.'},[[coins?v:2*v,coins?'the number of seconds, not coins':'the number of coins, not seconds']])},
/* 7. two distinct integers */
()=>{const n=pick([9,10,12]),t=ri(n,n+4);let c=0;for(let a=1;a<=n;a++)for(let b=a+1;b<=n;b++)if(a+b>=t)c++;const v=c/C(n,2);
 return G(`Two distinct integers are chosen at random from 1 to ${n} inclusive. What is the probability that their sum is ${t} or more?`,v,'p',
  {steps:[`There are C(${n},2) = ${C(n,2)} unordered pairs.`,`Count pairs with sum ≥ ${t} (for each smaller number a, the larger runs from max(a + 1, ${t} − a) to ${n}): ${c}.`,`P = ${c}/${C(n,2)} = ${f(v)}.`],fast:'List by the smaller number; each row is a short run.',trap:'Distinct integers: pairs like (5,5) are not allowed, and ordered counts double everything.'},[])},
/* 8. runs in coin flips */
()=>{const r=pick([3,3,4]),n=r===3?ri(5,10):ri(8,14);
 const W=[1];for(let L=1;L<=n;L++){let t=0;for(let j=1;j<r&&j<=L;j++)t+=W[L-j];W[L]=t}const noRun=2*W[n];const v=1-noRun/2**n;
 return G(`You flip ${n} fair coins in a row. What is the probability that at some point you get ${r} of the same face in a row?`,v,'p',
  {steps:[`Count sequences with no run of ${r}. Each such sequence is a series of blocks of equal faces, each block 1 to ${r-1} long, alternating H and T.`,`The count follows a(n) = ${Array.from({length:r-1},(_,j)=>`a(n − ${j+1})`).join(' + ')}, giving ${nf(noRun)} of ${nf(2**n)}.`,`P = 1 − ${nf(noRun)}/${nf(2**n)} = ${f(v)}.`],fast:r===3?'For runs of 3: 2, 4, 6, 10, 16, 26, 42, 68, 110, 178 sequences avoid it for n = 1 to 10 (Fibonacci-like).':'Build the no-run count with the recursion; it only takes a few lines.',trap:`Runs of either face count, not just heads.`},[[1-noRun/2**n/2,'only counting runs of heads']])},
/* 9. |H - T| */
()=>{const n=pick([16,36,64,100,144,196,400]);let e=0;const lg=k=>{let s=0;for(let i=2;i<=k;i++)s+=Math.log(i);return s};for(let h=0;h<=n;h++)e+=Math.exp(lg(n)-lg(h)-lg(n-h)-n*Math.LN2)*Math.abs(2*h-n);
 return G(`${n} $1 coins are flipped onto a table. Coins are removed in pairs, one heads and one tails, until no such pair remains. You keep the coins left on the table. What is the fair value of this game?`,e,'n',
  {steps:['You keep |H − T| coins.',`H − T has mean 0 and SD √${n} = ${Math.sqrt(n)}.`,`For a bell-shaped quantity, E|X| ≈ SD × √(2/π) ≈ 0.8 × ${Math.sqrt(n)} = ${f(0.798*Math.sqrt(n),2)}.`,`Exact: $${f(e,2)}.`],fast:'E|H − T| ≈ 0.8√n.',trap:'The most likely gap is 0, but the average gap is not.'},[[0,'the most likely gap, not the average'],[Math.sqrt(n),'the SD of H − T; the average of |H − T| is about 0.8 of it']])},
/* 10. exponential payout */
()=>{const c=pick([2,2,3]),k=c===2?ri(2,4):2,per=(c**7-c)/(c-1)/6,v=per**k,jen=c**(3.5*k);
 return G(`${k===2?'Two':k===3?'Three':'Four'} fair dice are rolled and the game pays ${c} to the power of the sum of the rolls. What is the expected value of the game?`,v,'log',
  {steps:[`Per die: E[${c}<sup>X</sup>] = (${Array.from({length:6},(_,i)=>c**(i+1)).join(' + ')}) / 6 = ${f(per,2)}.`,`The dice are independent, so E[${c}<sup>sum</sup>] = ${f(per,2)}<sup>${k}</sup> = ${nf(Math.round(v))}.`],fast:'E[c^(X+Y)] = E[c^X] · E[c^Y] for independent dice.',trap:`${c}<sup>expected sum</sup> = ${c}<sup>${3.5*k}</sup> ≈ ${nf(Math.round(jen))} is far too low: a convex payout rewards variance (Jensen’s inequality).`},[[jen,`${c}^(expected sum) ≈ ${nf(Math.round(jen))}, which ignores Jensen’s inequality`]])},
/* 11. patterns among dice */
()=>{const t=pick(['some','alld','pairs','some']);const n=t==='alld'?ri(3,6):t==='pairs'?pick([5,6]):ri(4,6),m=t==='some'?ri(2,Math.min(4,n-1)):0;let c=0,tot=6**n;const cnt=Array(6);
 for(let x=0;x<tot;x++){cnt.fill(0);let y=x;for(let i=0;i<n;i++){cnt[y%6]++;y=Math.floor(y/6)}if(t==='some'?Math.max(...cnt)>=m:t==='alld'?Math.max(...cnt)<=1:cnt.filter(z=>z>=2).length>=2)c++}const v=c/tot;
 const q=t==='some'?`at least ${m} of them show the same number`:t==='alld'?'all show different numbers':'at least two different numbers each appear at least twice (two pairs or better)';
 return G(`You roll ${n} fair dice. What is the probability that ${q}?`,v,'p',
  {steps:t==='alld'?[`First die anything; each next must avoid the earlier ones: ${Array.from({length:n},(_,i)=>`${6-i}/6`).join(' × ')}.`,`= ${f(v)}.`]:[`Count outcomes by the pattern of face counts (e.g. ${n} dice split as 3+1+1+…).`,`Of the 6<sup>${n}</sup> = ${nf(tot)} outcomes, ${nf(c)} qualify.`,`P = ${f(v)}.`],fast:t==='some'&&m===2?'At least two the same = 1 − P(all different).':'Use the complement when the event is “at least”, and count partition patterns when it is a shape like “two pairs”.',trap:'Several faces can qualify at once; adding per-face probabilities double-counts.'},t==='some'?[[Math.min(1,6*binomTail(n,m)),'6 × P(a particular face appears that often), which double-counts']]:[])},
/* 12. no numbers in common */
()=>{const n=pick([6,10]),k=pick([2,3]);let s=0;const tot=n**k;for(let x=0;x<tot;x++){const set=new Set();let y=x;for(let i=0;i<k;i++){set.add(y%n);y=Math.floor(y/n)}s+=((n-set.size)/n)**k}const v=s/tot,naive=((n-k)/n)**k;
 return G(`You and a friend each have a machine that outputs random integers from 1 to ${n}. You each draw ${k} numbers (repeats possible). What is the probability that none of your numbers appears among your friend’s?`,v,'p',
  {steps:[`Your ${k} draws cover D distinct values; your friend’s ${k} draws must each avoid them: ((${n} − D)/${n})<sup>${k}</sup>.`,`Average over D (repeats among your draws help a little): ${f(v)}.`,`Ignoring repeats gives ((${n} − ${k})/${n})<sup>${k}</sup> = ${f(naive)}, slightly low.`],fast:'Start from ((n − k)/n)^k and nudge up for the chance your own draws repeat.',trap:'Both sides draw with replacement; the friend’s draws are not “without replacement from the rest”.'},[[naive,'the answer if your own draws never repeated']])},
/* 13. bankroll with ± rolls */
()=>{const s=pick([6,8,10,12]),R=pick([8,10]);if(rnd()<.4){const v=s+R/2;return G(`You start with $${s} and roll a die ${R} times. Each even roll is added to your bankroll and each odd roll is subtracted. What is your expected final bankroll?`,v,'n',
  {steps:['Per roll: +(2 + 4 + 6)/6 − (1 + 3 + 5)/6 = +2 − 1.5 = +0.5.',`Over ${R} rolls: +${R/2}, so ${s} + ${R/2} = ${v}.`],fast:'Find the drift per step and multiply.',trap:'The odd and even faces don’t cancel: evens are bigger.'},[[s,'assuming odd and even rolls cancel']])}
 let p=new Map([[s,1]]),bust=0;for(let i=0;i<R;i++){const q=new Map();p.forEach((pr,x)=>{for(let fc=1;fc<=6;fc++){const y=fc%2?x-fc:x+fc;if(y<=0)bust+=pr/6;else q.set(y,(q.get(y)||0)+pr/6)}});p=q}
 return G(`You start with $${s} and roll a die ${R} times. Each even roll is added and each odd roll is subtracted. What is the probability your bankroll hits $0 or below at some point?`,bust,'p',
  {steps:['The drift is only +0.5 per roll, but one odd roll can cost up to 5.',`Track the bankroll distribution roll by roll, removing paths that hit 0.`,`P(bust within ${R} rolls) = ${f(bust)}.`],fast:'Ask how many bad rolls in a row it takes to bust and roughly how likely that start is; that brackets the option.',trap:'Positive expected drift doesn’t make ruin unlikely early on.'},[])},
/* 14. remove dice */
()=>{const n=pick([60,100,120,200]),r=pick([['all the odd numbers',[2,4,6],'even'],['every die showing 1 or 2',[3,4,5,6],'3–6'],['every 6',[1,2,3,4,5],'1–5'],['every die showing 4 or more',[1,2,3],'1–3']]),per=r[1].reduce((a,b)=>a+b,0)/6,v=n*per,meanKept=r[1].reduce((a,b)=>a+b,0)/r[1].length;
 return G(`You roll ${n} dice onto a table and remove ${r[0]}. What is the expected sum of the dice left on the table?`,v,'n',
  {steps:[`Each die contributes its value only if it stays (${r[2]}): (${r[1].join(' + ')})/6 = ${f(per,3)} on average.`,`Linearity: ${n} × ${f(per,3)} = ${f(v,1)}.`],fast:'Expected contribution per die × number of dice. No need to count how many stay.',trap:`${n} × ${f(meanKept,2)} uses the average kept value but forgets only some dice stay.`},[[n*3.5,'the sum before removing anything'],[n*meanKept,'the average kept value × all dice, as if every die stayed']])},
/* 15. contains a digit */
()=>{const d=ri(3,7),dg=ri(1,9),v=1-0.9**d;return G(`An integer is chosen at random from 1 to ${nf(10**d)} inclusive. What is the probability that it contains the digit ${dg} at least once?`,v,'p',
  {steps:[`Write numbers as ${d}-digit strings with leading zeros; each digit avoids ${dg} with probability 0.9.`,`P(no ${dg}) = 0.9<sup>${d}</sup> = ${f(0.9**d)}.`,`P(at least one) = ${f(v)}.`],fast:'0.9^k: 0.81, 0.73, 0.66, 0.59, 0.53, 0.48 for k = 2 to 7.',trap:`${d} × 0.1 = ${f(d*0.1,1)} overcounts numbers with several ${dg}s.`},[[d*.1,`${d} × 0.1, which double-counts numbers with several ${dg}s`]])},
/* 16. equal sums */
()=>{const n=pick([6,10]),w=[];for(let a=1;a<=n;a++)for(let b=1;b<=n;b++)w[a+b]=(w[a+b]||0)+1;const sq=w.filter(Boolean).reduce((a,x)=>a+x*x,0),v=sq/n**4;
 return G(`You and a friend each ${n===6?'roll two dice':'take two random integers from 1 to 10'} and add them. What is the probability that your two sums are equal?`,v,'p',
  {steps:['P(equal) = Σ over sums s of P(you get s) × P(friend gets s) = Σ p(s)².',`Ways per sum: ${w.filter(Boolean).join(', ')}; squares add to ${sq}.`,`P = ${sq}/${nf(n**4)} = ${f(v)}.`],fast:'Collision probability = Σ p². Middle sums dominate.',trap:`1/${2*n-1} treats all ${2*n-1} sums as equally likely.`},[[1/(2*n-1),'treating every sum as equally likely']])},
/* 17. heads comparisons */
()=>{const n=pick([4,6,8,10]);if(rnd()<.5){const tie=C(n,n/2)/2**n,v=(1-tie)/2;return G(`You flip ${n} fair coins. What is the probability of getting more heads than tails?`,v,'p',
  {steps:[`P(tie) = C(${n},${n/2})/2<sup>${n}</sup> = ${f(tie)}.`,'More heads and more tails are equally likely by symmetry.',`P = (1 − ${f(tie)})/2 = ${f(v)}.`],fast:'(1 − P(tie)) / 2 for an even number of coins.',trap:'0.5 forgets that a tie is possible with an even number of coins.'},[[.5,'forgetting that a tie is possible']])}
 const k=ri(n/2-1,n/2+1);let s=0;for(let j=0;j<=k;j++)s+=C(n,j);const v=s/2**n;return G(`You flip ${n} fair coins. What is the probability that at most ${k} are heads?`,v,'p',
  {steps:[`Add C(${n}, j) for j = 0 to ${k}: ${Array.from({length:k+1},(_,j)=>C(n,j)).join(' + ')} = ${s}.`,`P = ${s}/${2**n} = ${f(v)}.`],fast:k===n/2?'At most half: 1/2 + P(exactly half)/2.':'Use symmetry around n/2 to halve the counting.',trap:'“At most” includes k itself.'},[[(s-C(n,k))/2**n,'leaving out exactly '+k]])},
/* 18. standard deviation */
()=>{const t=pick(['dice','coins','bet','prod']);
 if(t==='dice'){const n=pick([4,9,16,25,36,100]),v=Math.sqrt(n*35/12);return G(`You roll ${n} fair dice. What is the standard deviation of their sum?`,v,'n',
  {steps:['One die: variance 35/12 ≈ 2.92, SD 1.71.',`Independent variances add: ${n} × 35/12 = ${f(n*35/12,2)}.`,`SD = √${f(n*35/12,2)} = ${f(v,2)} (= 1.71 × √${n}).`],fast:'SD of a sum of n identical independent pieces = SD of one × √n.',trap:`Adding SDs (${f(1.708*n,1)}) overstates it; only variances add.`},[[1.708*n,'adding standard deviations instead of variances'],[n*35/12,'the variance, not the SD']])}
 if(t==='coins'){const n=pick([16,36,64,100,400]),a=pick([1,2,5]),v=a*Math.sqrt(n)/2;return G(`You flip ${n} fair coins and win $${a} for every head. What is the standard deviation of your winnings?`,v,'n',
  {steps:[`Heads ~ Binomial(${n}, 1/2): variance ${n} × ¼ = ${n/4}, SD ${Math.sqrt(n)/2}.`,`Scaling by $${a} scales the SD by ${a}: $${f(v,1)}.`],fast:'Coins: SD of heads = √n / 2.',trap:'Scaling winnings by a multiplies the variance by a², the SD by a.'},[[a*n/4,'the variance, not the SD'],[a*a*n/4,'a² × variance, still a variance']])}
 if(t==='bet'){const a=pick([2,5,10]),v=a*Math.sqrt(35/12);return G(`A game pays $${a} times the roll of one fair die. What is the standard deviation of the payout?`,v,'n',
  {steps:['One die: SD √(35/12) = 1.71.',`Multiplying by ${a} multiplies the SD by ${a}: $${f(v,2)}.`],fast:'SD(aX) = a × SD(X).',trap:`The mean payout is $${3.5*a}; the SD is a different number.`},[[3.5*a,'the expected payout, not the SD'],[a*a*35/12,'the variance']])}
 const v=Math.sqrt((91/6)**2-12.25**2);return G('Two fair dice are rolled and you are paid the product of the two numbers. What is the standard deviation of the payout?',v,'n',
  {steps:['E[XY] = 3.5 × 3.5 = 12.25.','E[(XY)²] = E[X²]E[Y²] = (91/6)² = 230.0.','Variance = 230.0 − 12.25² = 80.0, so SD = 8.94.'],fast:'For independent X, Y: Var(XY) = E[X²]E[Y²] − (E[X]E[Y])².',trap:'Var(X)·Var(Y) = 8.5 misses the mean terms.'},[[12.25,'the expected product, not the SD'],[80,'the variance, not the SD']])},
/* 19. re-roll decisions */
()=>{const r=ri(1,3),vals=[3.5];for(let i=1;i<=3;i++){const c=vals[i-1];let s=0;for(let fc=1;fc<=6;fc++)s+=Math.max(fc,c);vals.push(s/6)}const v=vals[r];
 return G(`You roll a fair die and are paid its value. You may re-roll up to ${r} time${r>1?'s':''}, but you must keep the last roll you make. With the best strategy, what is the game worth?`,v,'n',
  {steps:['Work backwards. With no re-rolls left a roll is worth 3.5.',...Array.from({length:r},(_,i)=>`With ${i+1} re-roll${i?'s':''} left: keep anything above ${f(vals[i],2)}, otherwise re-roll. Value = average of max(roll, ${f(vals[i],2)}) = ${f(vals[i+1],2)}.`)],fast:'Values: 3.5, 4.25, 4.67, 4.94 for 0 to 3 re-rolls.',trap:'Keep a roll only if it beats the value of continuing, not if it beats 3.5.'},[[3.5,'the value with no re-roll'],[6,'the best possible roll, not the value']])},
/* 20. card spacing */
()=>{const g=pick([1,2,3]),trip=C(13-2*(g-1),3),v=trip*64/C(52,3);
 return G(`Three cards are drawn from a 52-card deck with A = 1, 2 = 2, …, K = 13. What is the probability that the three values ${g===1?'are all different':`all differ from each other by at least ${g}`}?`,v,'p',
  {steps:[g===1?'Choose 3 different values: C(13,3) = 286.':`Values pairwise at least ${g} apart: squeeze out the forced gaps and choose freely, C(13 − ${2*(g-1)}, 3) = ${trip}.`,`Each value triple can come from 4 × 4 × 4 = 64 suit choices.`,`P = ${trip} × 64 / C(52,3) = ${nf(trip*64)} / 22,100 = ${f(v)}.`],fast:'k values pairwise ≥ g apart from 1..n: C(n − (k − 1)(g − 1), k).',trap:'Card values repeat four times; count value triples, then multiply by suits.'},[])},
/* 21. order of three cards */
()=>{const c=cards3(),nd=rnd()<.6,v=nd?c.nd:c.inc;return G(`Three cards are drawn in order from a 52-card deck with A = 1, …, K = 13. What is the probability that the values are ${nd?'non-decreasing (each card at least the value of the one before)':'strictly increasing'}?`,v,'p',
  {steps:['If all three values differ, exactly one of their 6 orders is increasing: 1/6 of those cases.',nd?'Ties also count as non-decreasing, which lifts the answer above 1/6.':'Ties can never be strictly increasing, so the answer is a bit below 1/6.',`Exact: ${f(v)}.`],fast:'Start from 1/6 and adjust for ties (about 17% of draws have a repeated value).',trap:nd?'1/6 ignores ties.':'1/6 counts tied draws as if they could be increasing.'},[[1/6,'1/6, which ignores ties']])},
/* 22. expected max/min/diff of two dice */
()=>{const t=pick([['larger',161/36],['smaller',91/36],['absolute difference between',70/36]]);return G(`Two fair dice are rolled. What is the expected value of the ${t[0]}${t[0].startsWith('abs')?' the two numbers':' of the two numbers'}?`,t[1],'n',
  {steps:t[0]==='larger'?['P(max = k) = (2k − 1)/36.','E = (1·1 + 2·3 + 3·5 + 4·7 + 5·9 + 6·11)/36 = 161/36 = 4.47.']:t[0]==='smaller'?['E[min] = 7 − E[max] = 7 − 4.47 = 2.53, since min + max = sum of both dice (mean 7).']:['P(|X − Y| = d) = 2(6 − d)/36 for d ≥ 1.','E = (1·10 + 2·8 + 3·6 + 4·4 + 5·2)/36 = 70/36 = 1.94.'],fast:'E[max] = 4.47, E[min] = 2.53, E|X − Y| = 1.94.',trap:'3.5 is one die’s mean; the larger is pulled up and the smaller down.'},[[3.5,'one die’s mean']])}
];
function binomTail(n,m){let s=0;for(let j=m;j<=n;j++)s+=binomPMF(n,1/6,j);return s}
window.BTO_GAMES=games;window.__coarse=coarse;
})();
