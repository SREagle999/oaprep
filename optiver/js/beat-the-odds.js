/* ---------- Stage 1: Beat The Odds ---------- */
(()=>{
const CL='Select the answer that is closest.';
/* decimal option builder: correct first, distractors must sit a clear gap away */
function dec(v,wrong,d=2,n=5){
  const gap=d===3?0.012:0.025,out=[];
  const ok=x=>Number.isFinite(x)&&x>=0&&x<=1&&out.every(o=>Math.abs(o-x)>=gap);
  const add=x=>{x=+x.toFixed(d);if(ok(x))out.push(x)};
  add(v);wrong.forEach(add);
  let k=0;while(out.length<n&&k++<400){add(v+(rnd()<.5?-1:1)*(0.03+rnd()*0.3)*Math.max(v,0.15))}
  k=0;while(out.length<n&&k++<400)add(rnd());
  const s=shuffle(out.slice(0,n));return{opts:s.map(x=>x.toFixed(d)),ans:s.indexOf(out[0])};
}
function Q(q,v,wrong,expl,o={}){const d=o.d??2,n=o.n??5;const{opts,ans}=dec(v,wrong,d,n);return{q,note:o.note??(o.closest===false?`(${d} d.p.)`:CL),opts,ans,v,expl}}
const pct=x=>Math.round(x*100)+'%';
const dice2=f=>{let c=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(f(a,b))c++;return c};
function sumDist(n){let d=[1];for(let i=0;i<n;i++){const e=Array(d.length+6).fill(0);d.forEach((p,s)=>{for(let f=1;f<=6;f++)e[s+f]+=p});d=e}return d}/* index = sum */

const easy=[
()=>{const n=pick([4,6,8,10,12,20]),v=(n-1)/n;return Q(`You roll a fair ${n}-sided die twice. What is the probability that the second roll shows a different number from the first?`,v,[1/n,(n-1)/(2*n),.5,1-2/n],`Whatever the first roll is, the second must avoid one of ${n} faces: (n−1)/n = ${n-1}/${n} ≈ ${v.toFixed(3)}.`)},
()=>{const P=[['the sum is 7',(a,b)=>a+b===7],['the sum is at least 10',(a,b)=>a+b>=10],['the sum is a prime number',(a,b)=>isPrime(a+b)],['the product is even',(a,b)=>a*b%2===0],['the two dice differ by exactly 1',(a,b)=>Math.abs(a-b)===1],['at least one die shows a 5',(a,b)=>a===5||b===5],['the sum is 11 or 12',(a,b)=>a+b>=11],['the larger die shows a 4',(a,b)=>Math.max(a,b)===4],['the product is a multiple of 3',(a,b)=>a*b%3===0]];
 const [txt,f]=pick(P),c=dice2(f),v=c/36;return Q(`You throw two fair six-sided dice. What is the probability that ${txt}?`,v,[1-v,c/30,(c+1)/36,c/21],`Count the qualifying ordered pairs out of 36: ${c}/36 ≈ ${v.toFixed(3)}.`)},
()=>{const k=pick([3,4,5,6]);const F=(a,b)=>({t:fr(a,b),v:a/b});const opts=[F(1,2**(k-1)),F(1,2**k),F(1,2**(k+1)),F(1,2**(k-2)),F(3,2**(k+1))];const sh=shuffle(opts);
 return{q:`You draw ${k} balls one at a time from a bag holding equal numbers of red and blue balls, replacing each ball before the next draw. What is the probability that all ${k} balls are the same colour?`,note:CL,opts:sh.map(o=>o.t),ans:sh.indexOf(opts[0]),v:opts[0].v,expl:`All red has probability (1/2)<sup>${k}</sup>; all blue the same. Together 2 × 1/${2**k} = 1/${2**(k-1)}.`}},
()=>{const k=pick([2,3,4,5,6]),v=1-(5/6)**k;return Q(`You roll ${k} fair six-sided dice. What is the probability that at least one of them shows a six?`,v,[k/6,(5/6)**k,1-(1/6)**k,k/6*(5/6)],`Use the complement: 1 − (5/6)<sup>${k}</sup> = ${v.toFixed(3)}.`)},
()=>{const P=[['a heart or a king',c=>c.s===0,c=>c.r===13],['red or a face card (J, Q, K)',c=>c.s<2,c=>c.r>=11],['a spade or an ace',c=>c.s===3,c=>c.r===1],['a face card or an ace',c=>c.r>=11,c=>c.r===1],['a club or an even number (2–10)',c=>c.s===2,c=>c.r>=2&&c.r<=10&&c.r%2===0]];
 const [txt,A,B]=pick(P);let a=0,b=0,u=0;for(let s=0;s<4;s++)for(let r=1;r<=13;r++){const c={s,r};a+=A(c);b+=B(c);u+=A(c)||B(c)}const v=u/52;
 return Q(`One card is drawn from a well-shuffled 52-card deck. What is the probability that it is ${txt}?`,v,[(a+b)/52,a/52,a*b/52/52,(u+2)/52],`Inclusion–exclusion: ${a} + ${b} − ${a+b-u} (counted twice) = ${u} cards, so ${u}/52 ≈ ${v.toFixed(3)}.`)},
()=>{const r=ri(2,6),b=ri(2,6),N=r+b,v=r*(r-1)/(N*(N-1));return Q(`A bag holds ${r} red and ${b} blue balls. You draw two balls without replacement. What is the probability that both are red?`,v,[(r/N)**2,(r-1)/(N-1),r/N,2*v],`(${r}/${N}) × (${r-1}/${N-1}) = ${r*(r-1)}/${N*(N-1)} ≈ ${v.toFixed(3)}.`)},
()=>{const n=ri(4,7),k=ri(1,n-1),v=C(n,k)/2**n;return Q(`You flip a fair coin ${n} times. What is the probability of getting exactly ${k} heads?`,v,[1/(n+1),k/n,Math.min(1,C(n,k)/2**(n-1)),1/2**n],`C(${n},${k}) / 2<sup>${n}</sup> = ${C(n,k)}/${2**n} ≈ ${v.toFixed(3)}.`)},
()=>{const a=ri(2,8),b=ri(2,8),v=b/(a+b);return Q(`A fair random walk starts at 0 and moves +1 or −1 each step with equal probability. What is the probability it reaches +${a} before −${b}?`,v,[a/(a+b),.5,1/(a+b),b/(a+b+2)],`For a fair walk the chance of hitting +a first is b/(a+b) = ${b}/${a+b} ≈ ${v.toFixed(3)} (the walk is a martingale).`)}
];

const med=[
()=>{const a=ri(5,16)/100;let b;do b=ri(5,16)/100;while(b===a);const v=b/(1-(1-a)*(1-b));
 return Q(`A car breaks down if its engine fails or its wheels fail. The engine fails with probability ${pct(a)} and the wheels with probability ${pct(b)}, independently, and both can fail together. A car has broken down. What is the probability that the wheels failed?`,v,[b/(a+b),b*(1-a)/(1-(1-a)*(1-b)),b,a/(1-(1-a)*(1-b))],`P(break down) = 1 − (1−${a})(1−${b}) = ${(1-(1-a)*(1-b)).toFixed(4)}. Wheels failing always causes a breakdown, so P(wheels | breakdown) = ${b} / ${(1-(1-a)*(1-b)).toFixed(4)} = ${v.toFixed(3)}.`,{closest:false,n:4})},
()=>{const n=pick([12,18,24,30]),m=pick([2,3,4]),f=ri(1,6);let lt=0;for(let k=0;k<m;k++)lt+=binomPMF(n,1/6,k);const v=1-lt;
 return Q(`You roll ${n} fair six-sided dice. What is the probability that at least ${m} of them show a ${f}?`,v,[v-binomPMF(n,1/6,m),v+binomPMF(n,1/6,m-1),binomPMF(n,1/6,m),1-(5/6)**n],`Binomial(${n}, 1/6). P(X ≥ ${m}) = 1 − Σ<sub>k&lt;${m}</sub> C(${n},k)(1/6)<sup>k</sup>(5/6)<sup>${n}−k</sup> = ${v.toFixed(3)}. Mean is ${n/6}, so the answer sits ${m<=n/6?'above':'below'} one half.`,{closest:false,d:3,n:4})},
()=>{const p=pick([.55,.6,.65,.7,.75,.8]),q=+(1-p).toFixed(2),v=q*q/(p*p+q*q);
 return Q(`Priya and Sam play games until one of them is two games ahead; that player wins the match. Priya wins each game with probability ${p}. What is the probability that Sam wins the match?`,v,[p*p/(p*p+q*q),q*q,q,2*p*q],`Look at pairs of games. Sam wins a pair 2–0 with ${q}² = ${(q*q).toFixed(4)}, Priya with ${p}² = ${(p*p).toFixed(4)}; a split resets. So P(Sam) = q²/(p²+q²) = ${v.toFixed(3)}.`,{closest:false,d:3,n:4})},
()=>{const pr=pick([.01,.02,.05]),se=pick([.9,.95,.99]),fp=pick([.02,.05,.1]),v=pr*se/(pr*se+(1-pr)*fp);
 return Q(`A disease affects ${pct(pr)} of people. A test detects it ${pct(se)} of the time and gives a false positive ${pct(fp)} of the time. Someone tests positive. What is the probability they have the disease?`,v,[se,1-fp,pr*se,pr/(pr+fp)],`Bayes: (${pr}×${se}) / (${pr}×${se} + ${1-pr}×${fp}) = ${(pr*se).toFixed(4)} / ${(pr*se+(1-pr)*fp).toFixed(4)} = ${v.toFixed(3)}. The low base rate dominates.`,{closest:false,n:4})},
()=>{const k=ri(2,6),mx=rnd()<.5,v=mx?(2*k-1)/36:(13-2*k)/36;
 return Q(`Two fair dice are rolled. What is the probability that the ${mx?'larger':'smaller'} of the two numbers is exactly ${k}?`,v,[1/6,(mx?k*k:(7-k)**2)/36,k/36,1/11],mx?`P(max ≤ ${k}) − P(max ≤ ${k-1}) = (${k*k} − ${(k-1)**2})/36 = ${2*k-1}/36 ≈ ${v.toFixed(3)}.`:`P(min ≥ ${k}) − P(min ≥ ${k+1}) = (${(7-k)**2} − ${(6-k)**2})/36 = ${13-2*k}/36 ≈ ${v.toFixed(3)}.`,{d:3})},
()=>{const k=ri(4,7),n=pick([10,12,20,30]);let v=1;for(let i=0;i<k;i++)v*=1-i/n;
 return Q(`${k} people each pick a whole number from 1 to ${n} uniformly at random. What is the probability that all ${k} numbers are different?`,v,[1-v,Math.max(0,1-k*(k-1)/(2*n)),(1-1/n)**k,1-k/n],`Multiply the chances each new pick avoids the earlier ones: ${Array.from({length:k},(_,i)=>`${n-i}/${n}`).join(' × ')} ≈ ${v.toFixed(3)}.`,{d:3})},
()=>{const r=ri(4,8),b=ri(4,8),N=r+b,k=pick([3,4]),j=ri(1,k-1),v=C(r,j)*C(b,k-j)/C(N,k);
 return Q(`An urn holds ${r} red and ${b} blue balls. You draw ${k} without replacement. What is the probability that exactly ${j} are red?`,v,[C(k,j)*(r/N)**j*(b/N)**(k-j),j/k,C(r,j)/C(N,k),1-v],`Hypergeometric: C(${r},${j}) × C(${b},${k-j}) / C(${N},${k}) = ${C(r,j)*C(b,k-j)}/${C(N,k)} ≈ ${v.toFixed(3)}.`,{d:3,closest:false,n:4})},
()=>{const[c,p]=pick([['a six',1/6],['a 5 or a 6',1/3],['a number above 3',1/2],['a 1',1/6]]),v=1/(2-p);
 return Q(`Ann and Ben take turns rolling a fair die, Ann first. The first to roll ${c} wins. What is the probability Ann wins?`,v,[.5,p,1-v,2*p],`Ann wins on her first roll with p, otherwise both miss and the game restarts: P = p + (1−p)²P, so P = 1/(2−p) = ${v.toFixed(3)}.`,{d:3})}
];

function penney(A,B){const pref=new Set(['']);for(const s of [A,B])for(let i=1;i<s.length;i++)pref.add(s.slice(0,i));
 const nx=(s,c)=>{let t=s+c;if(t.endsWith(A))return'A';if(t.endsWith(B))return'B';while(t&&!(A.startsWith(t)||B.startsWith(t)))t=t.slice(1);return t};
 const P={};pref.forEach(s=>P[s]=.5);const val=s=>s==='A'?1:s==='B'?0:P[s];
 for(let it=0;it<3000;it++)pref.forEach(s=>P[s]=.5*val(nx(s,'H'))+.5*val(nx(s,'T')));return P['']}

const hard=[
()=>{let i,N,p,r,v;i=ri(2,5);N=i+ri(2,5);p=pick([.4,.45,.55,.6]);r=(1-p)/p;v=(1-r**i)/(1-r**N);
 return Q(`You have $${i} and bet $1 at a time, winning each bet with probability ${p}. You stop when you reach $${N} or go broke. What is the probability you reach $${N}?`,v,[i/N,1-v,p**(N-i),(i/N)**(p<.5?1.5:.7)],`Gambler's ruin with r = q/p = ${r.toFixed(3)}: P = (1 − r<sup>${i}</sup>)/(1 − r<sup>${N}</sup>) = ${v.toFixed(3)}. Compare the fair-game answer ${i}/${N} = ${(i/N).toFixed(3)}.`,{d:3,closest:false,n:4})},
()=>{const w=s=>6-Math.abs(s-7);const s=pick([4,5,6,8,9,10]);let t=7;if(rnd()<.4){do t=pick([3,4,5,6,8,9,10,11]);while(t===s)}const v=w(s)/(w(s)+w(t));
 return Q(`You roll two dice repeatedly. What is the probability that a sum of ${s} appears before a sum of ${t}?`,v,[w(s)/36,1-v,w(s)/(36-w(t)),w(s)/(w(s)+w(t)+6)],`Only rolls of ${s} or ${t} matter. They occur in ${w(s)} and ${w(t)} ways out of 36, so P = ${w(s)}/(${w(s)}+${w(t)}) = ${v.toFixed(3)}.`,{d:3})},
()=>{const m=ri(2,9),k=ri(2,6),two=rnd()<.6,ph=two?1:.75,v=ph**k/(ph**k+m*.5**k);
 return Q(`A box holds ${m} fair coins and one ${two?'two-headed coin':'coin that lands heads 75% of the time'}. You pick a coin at random and flip it ${k} times: all heads. What is the probability you picked the ${two?'two-headed':'biased'} coin?`,v,[1/(m+1),ph**k/(m+1),1-v,1/(1+m/2**(k-1))],`Likelihood ratio: ${two?'1':`0.75<sup>${k}</sup>`} vs (1/2)<sup>${k}</sup>, prior odds 1 : ${m}. Posterior = ${two?1:(.75**k).toFixed(4)} / (${two?1:(.75**k).toFixed(4)} + ${m}/${2**k}) = ${v.toFixed(3)}.`,{d:3,closest:false,n:4})},
()=>{const n=pick([3,4]),t=n===3?ri(13,16):ri(18,21),d=sumDist(n),tot=6**n;let c=0;for(let s=t;s<d.length;s++)c+=d[s];const v=c/tot;
 return Q(`You roll ${n} fair dice. What is the probability that their sum is at least ${t}?`,v,[(c-d[t])/tot,d[t]/tot,1-v,(c+d[t-1])/tot],`Count by symmetry from the top: sums ≥ ${t} mirror sums ≤ ${7*n-t}. There are ${c} of ${tot} outcomes, so ${v.toFixed(3)}.`,{d:3})},
()=>{const n=ri(4,8);let D=[1,0];for(let i=2;i<=n;i++)D[i]=(i-1)*(D[i-1]+D[i-2]);let f=1;for(let i=2;i<=n;i++)f*=i;const v=D[n]/f;
 return Q(`${n} traders drop their badges in a box and each takes one back at random. What is the probability that nobody gets their own badge?`,v,[1/n,1-v,(1-1/n)**(n-1),.5],`Derangements: D<sub>${n}</sub>/${n}! = ${D[n]}/${f} = ${v.toFixed(3)}, already very close to 1/e ≈ 0.368.`,{d:3})},
()=>{if(rnd()<.3)return Q(`A stick is broken at two points chosen uniformly at random. What is the probability the three pieces can form a triangle?`,.25,[.5,1/3,1/6,.75],`Each piece must be shorter than half the stick. In the unit square of break points, the valid region is 1/4 of the area.`,{d:3});
 const k=pick([2,3,4,5,7,9]),v=2/(k+1);return Q(`A stick is broken at one uniformly random point. What is the probability that the longer piece is at least ${k} times the length of the shorter piece?`,v,[1/k,1/(k+1),2/k,1/(2*k)],`Longer ≥ ${k}×shorter means the break lies within 1/(${k}+1) of either end, total 2/(${k+1}) = ${v.toFixed(3)}.`,{d:3})},
()=>{const vs=[[`at least one is a heart`,`both are hearts`,78/585,`C(13,2) / (C(52,2) − C(39,2)) = 78/585`,[1/4*12/51,1/4,13/52*12/52]],[`at least one is an ace`,`both are aces`,6/198,`C(4,2) / (C(52,2) − C(48,2)) = 6/198`,[3/51,1/13,4/52*3/51]],[`one of them is the ace of spades`,`both are aces`,3/51,`the other card is one of 51, of which 3 are aces: 3/51`,[6/198,1/13,1/17*.5]],[`at least one is red`,`both are red`,325/1001,`C(26,2) / (C(52,2) − C(26,2)) = 325/1001`,[25/51,1/4,1/3]]];
 const[g,a,v,w,wr]=pick(vs);return Q(`Two cards are dealt from a shuffled deck. Given that ${g}, what is the probability that ${a}?`,v,wr,`Condition on the event, not on a particular card: ${w} ≈ ${v.toFixed(3)}.`,{d:3,closest:false,n:4})},
()=>{const pats=['HHH','HHT','HTH','HTT','THH','THT','TTH','TTT'];let A,B;do{A=pick(pats);B=pick(pats)}while(A===B);const v=penney(A,B);
 return Q(`A fair coin is flipped until either ${A} or ${B} appears as three consecutive flips. What is the probability that ${A} appears first?`,v,[.5,1-v,Math.abs(v-.5)<.02?.65:.5,v>.5?.6:.4],`Track the longest suffix that is a prefix of either pattern and solve the absorption equations (or use Conway's leading numbers). P(${A} first) = ${v.toFixed(3)}. Penney's game is non-transitive, so intuition from symmetry often fails.`,{d:3})}
];

/* TraderMath free sample, verbatim options */
const SAMPLE=[
{q:'You roll a four-sided die twice. What is the probability that the second roll shows a different number than the first roll?',note:CL,opts:['0.25','0.33','0.94','0.75','0.56'],ans:3,expl:'The second roll must avoid one of four faces: 3/4 = 0.75.'},
{q:'You throw two six-sided dice. What is the probability that the sum of the dice add up to 11 or 12?',note:CL,opts:['0.5','0.75','0','0.1','0.25'],ans:3,expl:'Sum 11 has 2 ways, sum 12 has 1: 3/36 ≈ 0.083, closest to 0.1.'},
{q:'You draw four balls one by one from a bag containing equal amounts of red and blue balls. After each draw, you put the ball back. What is the probability that all balls you draw are of the same color?',note:CL,opts:[fr(3,32),fr(1,8),fr(1,4),fr(1,32),fr(1,16)],ans:1,expl:'All red (1/16) or all blue (1/16): 2/16 = 1/8.'},
{q:"A car is considered faulty if it breaks down before 13,000 km. A car breaks down if its engine fails or its wheels fail. The engine fails with probability 12%, and the wheels fail with probability 8%. The two faults are independent and can occur together. Don's car broke down at 12,000 km. What is the probability that the wheels failed?",note:'(2 d.p.)',opts:['0.42','0.63','0.40','0.08'],ans:0,expl:'P(breakdown) = 1 − 0.88 × 0.92 = 0.1904. P(wheels | breakdown) = 0.08 / 0.1904 ≈ 0.42. The 13,000 km line is just context: the car did break down.'},
{q:'You roll 24 fair six-sided dice. What is the probability that at least 3 of them show a 3?',note:'(3 d.p.)',opts:['0.708','0.212','0.788','0.918'],ans:2,expl:'Binomial(24, 1/6): P(0) + P(1) + P(2) = 0.0126 + 0.0604 + 0.1389 = 0.212, so P(X ≥ 3) = 0.788. Note 0.212 is the complement trap.'},
{q:'Priya and Sam play games until one of them is two games ahead, and that player wins the match. Priya wins each individual game with probability 0.7. What is the probability that Sam wins the match?',note:'(3 d.p.)',opts:['0.155','0.845','0.300','0.090'],ans:0,expl:'Pairs of games: Sam wins a pair 0.09, Priya 0.49, a split resets. P(Sam) = 0.09 / 0.58 = 0.155.'}
];

const nOf=(arr,k)=>drawFrom([[arr,k]]).map(f=>f());
TESTS.push({id:'bto',stage:1,name:'Beat The Odds',skill:'Probability',
 blurb:'Multiple-choice probability under a per-question clock. Dice, cards, Bayes, binomials, gambler’s ruin. Wrong answers cost a point, so skipping is a real decision.',
 chips:['Multiple choice','90 s per question','+1 / −1 / 0 skip','25 min stage'],
 how:['Each question has its own 90-second clock; when it runs out the question is skipped automatically.','Some questions ask for the closest option, so a fast estimate is often enough.','Scoring is +1 correct, −1 wrong, 0 skipped. Skip unless you have narrowed it to about two options.','Keyboard: 1–5 answers immediately, S skips.'],
 variants:{
  easy:{short:'8 questions · core rules',desc:'Single-step probability: complements, counting outcomes on two dice, cards with inclusion–exclusion, drawing without replacement.',facts:[['8','questions'],['90 s','per question'],['+1 / −1','skip scores 0']],timing:{mode:'perQ',sec:90}},
  sample:{short:'6 questions · fixed set',desc:'The TraderMath free preview for Beat The Odds, same questions and answer options. Answers here are worked independently.',facts:[['6','questions'],['90 s','per question'],['+1 / −1','skip scores 0']],timing:{mode:'perQ',sec:90}},
  hard:{short:'8 questions · multi-step',desc:'Gambler’s ruin, Bayes with repeated evidence, races between dice sums, derangements, broken sticks, conditional card problems and Penney’s game.',facts:[['8','questions'],['75 s','per question'],['+1 / −1','skip scores 0']],timing:{mode:'perQ',sec:75}},
  full:{short:'15 questions · real pace',desc:'Full-length mock at the published pace: a mixed set leaning on sample-level questions, with easy openers and hard finishers shuffled in.',facts:[['15','questions'],['90 s','per question'],['≈23 min','total']],timing:{mode:'perQ',sec:90}}},
 make(vk){if(vk==='sample')return SAMPLE.map(x=>({...x}));if(vk==='easy')return nOf(easy,8);if(vk==='hard')return nOf(hard,8);return shuffle([...nOf(easy,3),...nOf(med,8),...nOf(hard,4)])},
 view:(it,ctx)=>mcqView(it,ctx),
 grade:(it,r)=>mcqGrade(it,r,1),
 review:(it,r)=>mcqReview(it,r),
 summary:it=>esc(strip(it.q)),
 scoringNote:'Scored +1 correct, −1 wrong, 0 skipped.'
});
window.__bto={easy,med,hard,SAMPLE,penney};
})();
