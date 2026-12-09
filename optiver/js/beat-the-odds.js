/* ---------- Stage 1: Beat The Odds ---------- */
(()=>{
const CL='Select the answer that is closest.';
const f=(x,d=3)=>(+x).toFixed(d);
/* option builder. wrong: [[value, reason or null], ...]. Distractors must sit a clear gap from each other. */
function dec(v,wrong,d=2,n=5){
  const gap=d===3?0.012:0.025,out=[];
  const ok=x=>Number.isFinite(x)&&x>=0&&x<=1&&out.every(o=>Math.abs(o.x-x)>=gap);
  const add=(x,why=null)=>{x=+x.toFixed(d);if(ok(x))out.push({x,why})};
  add(v);wrong.forEach(w=>Array.isArray(w)?add(w[0],w[1]):add(w));
  let k=0;while(out.length<n&&k++<400){add(v+(rnd()<.5?-1:1)*(0.03+rnd()*0.3)*Math.max(v,0.15))}
  k=0;while(out.length<n&&k++<400)add(rnd());
  const s=shuffle(out.slice(0,n));return{opts:s.map(o=>o.x.toFixed(d)),ans:s.indexOf(out[0]),why:s.map(o=>o.why)};
}
function Q(q,v,wrong,expl,o={}){const d=o.d??2,n=o.n??5;const{opts,ans,why}=dec(v,wrong,d,n);return{q,note:o.note??(o.closest===false?`(${d} d.p.)`:CL),opts,ans,why,v,expl}}
const pct=x=>Math.round(x*100)+'%';
const pascal=n=>Array.from({length:n+1},(_,k)=>C(n,k)).join(' ');
function sumDist(n){let d=[1];for(let i=0;i<n;i++){const e=Array(d.length+6).fill(0);d.forEach((p,s)=>{for(let fc=1;fc<=6;fc++)e[s+fc]+=p});d=e}return d}

const easy=[
()=>{const n=pick([4,6,8,10,12,20]),v=(n-1)/n;return Q(`You roll a fair ${n}-sided die twice. What is the probability that the second roll shows a different number from the first?`,v,
 [[1/n,'the probability the two rolls are the same, not different'],[(n-1)/(2*n),'half the right answer, as if only one ordering counted'],[.5,'an even-odds guess that ignores the number of faces'],[1-2/n,'the result of subtracting 1/n twice, once per roll']],
 {steps:['The first roll can be anything. It only fixes the number the second roll must avoid.',`The second roll avoids that one face in ${n-1} of ${n} cases.`,`P = ${n-1}/${n} = ${f(v)}.`],fast:'“Different” on two rolls is always 1 − P(same) = 1 − 1/n.',trap:'Don’t multiply two probabilities: the first roll has no restriction at all.'})},
()=>{const P=[['the sum is 7',(a,b)=>a+b===7],['the sum is at least 10',(a,b)=>a+b>=10],['the sum is a prime number',(a,b)=>isPrime(a+b)],['the product is even',(a,b)=>a*b%2===0],['the two dice differ by exactly 1',(a,b)=>Math.abs(a-b)===1],['at least one die shows a 5',(a,b)=>a===5||b===5],['the sum is 11 or 12',(a,b)=>a+b>=11],['the larger die shows a 4',(a,b)=>Math.max(a,b)===4],['the product is a multiple of 3',(a,b)=>a*b%3===0]];
 const [txt,fn]=pick(P);const hits=[];let u=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){if(fn(a,b))hits.push(`(${a},${b})`);if(a<=b&&fn(a,b))u++}const c=hits.length,v=c/36;
 const list=c<=12?hits.join(', '):`${hits.slice(0,8).join(', ')}, … (${c} in all)`;
 return Q(`You throw two fair six-sided dice. What is the probability that ${txt}?`,v,[[u/21,`${u}/21, counting unordered pairs instead of the 36 ordered outcomes`],[1-v,'the complement: the chance it does not happen'],[(c+1)/36,'an off-by-one in the count'],[(c-1)/36,'an off-by-one in the count']],
 {steps:['Two distinguishable dice give 6 × 6 = 36 equally likely ordered outcomes.',`Outcomes where ${txt}: ${list}.`,`P = ${c}/36 = ${f(v)}.`],fast:'For sums, the number of ways to make s is 6 − |s − 7|: 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1 for sums 2 to 12.',trap:'(2,5) and (5,2) are different outcomes. Counting unordered pairs out of 21 gives the wrong answer because doubles are only one outcome each.'})},
()=>{const k=pick([3,4,5,6]);const F=(a,b,why)=>({t:fr(a,b),v:a/b,why});const opts=[F(1,2**(k-1)),F(1,2**k,'only the all-red case: you forgot all blue'),F(1,2**(k+1),'the result of halving instead of doubling'),F(1,2**(k-2),'the result of doubling twice'),F(3,2**(k+1),null)];const sh=shuffle(opts);
 return{q:`You draw ${k} balls one at a time from a bag holding equal numbers of red and blue balls, replacing each ball before the next draw. What is the probability that all ${k} balls are the same colour?`,note:CL,opts:sh.map(o=>o.t),ans:sh.indexOf(opts[0]),why:sh.map(o=>o.why),v:opts[0].v,
  expl:{steps:[`All red: (1/2)<sup>${k}</sup> = 1/${2**k}.`,'All blue: the same, 1/'+2**k+'.',`They can’t both happen, so add: 2/${2**k} = 1/${2**(k-1)}.`],fast:`The first draw sets the colour; the other ${k-1} must match it: (1/2)<sup>${k-1}</sup> = 1/${2**(k-1)}.`,trap:'Counting only one colour halves the answer.'}}},
()=>{const k=pick([2,3,4,5,6]),q=(5/6)**k,v=1-q;return Q(`You roll ${k} fair six-sided dice. What is the probability that at least one of them shows a six?`,v,
 [[k/6,`${k}/6, adding 1/6 per die, which double-counts rolls with two or more sixes`],[q,'P(no sixes), the complement'],[1-(1/6)**k,'1 − P(all sixes), the wrong complement'],[k/6*(5/6),null]],
 {steps:['“At least one” is easiest through its complement: 1 − P(none).',`P(one die is not a six) = 5/6, so P(none of ${k}) = (5/6)<sup>${k}</sup> = ${f(q)}.`,`P = 1 − ${f(q)} = ${f(v)}.`],fast:'Memorise (5/6)<sup>k</sup>: 0.83, 0.69, 0.58, 0.48, 0.40, 0.33 for k = 1 to 6.',trap:'k/6 overcounts and passes 1 once k reaches 7, which is impossible for a probability.'})},
()=>{const P=[['a heart or a king','hearts','kings','the king of hearts',c=>c.s===0,c=>c.r===13],['red or a face card (J, Q, K)','red cards','face cards','the 6 red face cards',c=>c.s<2,c=>c.r>=11],['a spade or an ace','spades','aces','the ace of spades',c=>c.s===3,c=>c.r===1],['a face card or an ace','face cards','aces','none (they can’t overlap)',c=>c.r>=11,c=>c.r===1],['a club or an even number (2–10)','clubs','even cards','the 5 even clubs',c=>c.s===2,c=>c.r>=2&&c.r<=10&&c.r%2===0]];
 const [txt,na,nb,ov,A,B]=pick(P);let a=0,b=0,u=0;for(let s=0;s<4;s++)for(let r=1;r<=13;r++){const c={s,r};a+=A(c);b+=B(c);u+=A(c)||B(c)}const v=u/52;
 return Q(`One card is drawn from a well-shuffled 52-card deck. What is the probability that it is ${txt}?`,v,[[(a+b)/52,'the result of adding both counts without removing the overlap'],[a/52,`the share of ${na} alone`],[a*b/52/52,'the result of multiplying the two chances, which is the rule for “and” with independent events'],[(u+2)/52,null]],
 {steps:[`Count the ${na}: ${a}.`,`Count the ${nb}: ${b}.`,`Cards counted twice: ${ov} (${a+b-u}).`,`${a} + ${b} − ${a+b-u} = ${u} cards, so P = ${u}/52 = ${f(v)}.`],fast:'For “or”: add, then subtract the overlap (inclusion–exclusion).',trap:'Forgetting the overlap counts those cards twice.'})},
()=>{const r=ri(2,6),b=ri(2,6),N=r+b,v=r*(r-1)/(N*(N-1));return Q(`A bag holds ${r} red and ${b} blue balls. You draw two balls without replacement. What is the probability that both are red?`,v,
 [[(r/N)**2,`(${r}/${N})², as if the first ball were put back`],[(r-1)/(N-1),'only the second draw’s probability'],[r/N,'only the first draw’s probability'],[2*v,'double the answer, as if order counted twice']],
 {steps:[`First ball red: ${r}/${N}.`,`Given that, ${r-1} red remain among ${N-1}: ${r-1}/${N-1}.`,`Multiply: ${r}/${N} × ${r-1}/${N-1} = ${r*(r-1)}/${N*(N-1)} = ${f(v)}.`],fast:`Count pairs instead: C(${r},2) / C(${N},2) = ${C(r,2)}/${C(N,2)}.`,trap:'Squaring r/N assumes replacement and overstates the chance.'})},
()=>{const n=ri(4,7),k=ri(1,n-1),v=C(n,k)/2**n;return Q(`You flip a fair coin ${n} times. What is the probability of getting exactly ${k} heads?`,v,
 [[1/(n+1),`1/${n+1}, treating the ${n+1} possible head-counts as equally likely`],[k/n,`${k}/${n}, the share of heads, which is not a probability`],[Math.min(1,C(n,k)/2**(n-1)),'the result of dividing by 2^(n−1) instead of 2^n'],[1/2**n,'the probability of one particular sequence']],
 {steps:[`Every sequence of ${n} flips has probability 1/2<sup>${n}</sup> = 1/${2**n}.`,`Sequences with exactly ${k} heads: choose their positions, C(${n},${k}) = ${C(n,k)}.`,`P = ${C(n,k)}/${2**n} = ${f(v)}.`],fast:`Pascal’s row ${n}: ${pascal(n)}. The row sums to ${2**n}.`,trap:'Head-counts are not equally likely: middle counts have many more sequences.'})},
()=>{const a=ri(2,8),b=ri(2,8),v=b/(a+b);return Q(`A fair random walk starts at 0 and moves +1 or −1 each step with equal probability. What is the probability it reaches +${a} before −${b}?`,v,
 [[a/(a+b),'the two distances swapped'],[.5,'the even-odds answer, which ignores that the barriers are at different distances'],[1/(a+b),null]],
 {steps:['A fair walk has expected position 0 at every step, including the moment it stops.',`If p = P(+${a} first), then p × ${a} + (1 − p) × (−${b}) = 0.`,`So p = ${b}/(${a} + ${b}) = ${f(v)}.`],fast:'P(reach +a first) = b/(a + b): the nearer barrier is more likely.',trap:'The distance to the other barrier goes on top, not your own.'})}
];

const med=[
()=>{const a=ri(5,16)/100;let b;do b=ri(5,16)/100;while(b===a);const pn=(1-a)*(1-b),pb=1-pn,v=b/pb;
 return Q(`A car breaks down if its engine fails or its wheels fail. The engine fails with probability ${pct(a)} and the wheels with probability ${pct(b)}, independently, and both can fail together. A car has broken down. What is the probability that the wheels failed?`,v,
 [[b/(a+b),`${b}/(${a}+${b}), which ignores the overlap where both fail`],[b*(1-a)/pb,'wheels failing with the engine fine, which leaves out the cases where both failed'],[b,'P(wheels) before you knew the car broke down'],[a/pb,'the engine’s probability, not the wheels’']],
 {steps:[`P(no breakdown) = (1 − ${a})(1 − ${b}) = ${f(pn,4)}.`,`P(breakdown) = 1 − ${f(pn,4)} = ${f(pb,4)}.`,`Wheels failing always causes a breakdown, so P(wheels and breakdown) = P(wheels) = ${b}.`,`P(wheels | breakdown) = ${b} / ${f(pb,4)} = ${f(v)}.`],fast:'When a cause guarantees the event, P(cause | event) = P(cause) / P(event).',trap:'Splitting a/(a + b) forgets that both faults can happen at once.'},{closest:false,n:4})},
()=>{const n=pick([12,18,24,30]),m=pick([2,3,4]),face=ri(1,6);const Pk=k=>binomPMF(n,1/6,k);let lt=0;for(let k=0;k<m;k++)lt+=Pk(k);const v=1-lt;
 return Q(`You roll ${n} fair six-sided dice. What is the probability that at least ${m} of them show a ${face}?`,v,
 [[lt,`P(fewer than ${m}), the complement`],[v-Pk(m),`P(more than ${m}), which leaves out exactly ${m}`],[v+Pk(m-1),`P(at least ${m-1}), an off-by-one`],[Pk(m),`P(exactly ${m}) only`],[1-(5/6)**n,'P(at least one)']],
 {steps:[`The count X of ${face}s is Binomial(${n}, 1/6), with mean ${n/6}.`,`P(X ≥ ${m}) = 1 − [${Array.from({length:m},(_,k)=>`P(${k})`).join(' + ')}].`,...Array.from({length:m},(_,k)=>`P(${k}) = C(${n},${k}) (1/6)<sup>${k}</sup> (5/6)<sup>${n-k}</sup> = ${f(Pk(k),4)}`),`Sum = ${f(lt,4)}, so P = 1 − ${f(lt,4)} = ${f(v)}.`],fast:'Start from P(0) = (5/6)<sup>n</sup>, then each next term is the last × (n − k)/(k + 1) × 1/5.',trap:`The complement of “at least ${m}” is “at most ${m-1}”. Using “at most ${m}” is the classic slip.`},{closest:false,d:3,n:4})},
()=>{const p=pick([.55,.6,.65,.7,.75,.8]),q=+(1-p).toFixed(2),v=q*q/(p*p+q*q);
 return Q(`Priya and Sam play games until one of them is two games ahead; that player wins the match. Priya wins each game with probability ${p}. What is the probability that Sam wins the match?`,v,
 [[p*p/(p*p+q*q),'Priya’s chance, not Sam’s'],[q*q,'Sam winning the first two games only'],[q,'Sam’s chance of winning a single game'],[2*p*q,'the chance a pair of games splits 1–1']],
 {steps:['From a level score, look at games in pairs.',`Sam wins both: ${q}² = ${f(q*q,4)}. Priya wins both: ${p}² = ${f(p*p,4)}.`,`A 1–1 split (probability ${f(2*p*q,4)}) returns to level, so it changes nothing.`,`P(Sam) = q² / (p² + q²) = ${f(q*q,4)} / ${f(p*p+q*q,4)} = ${f(v)}.`],fast:'Win-by-two squares the odds: Sam’s odds are (q/p)², here '+`(${q}/${p})² = ${f((q/p)**2,3)}.`,trap:'q² alone ignores that split pairs restart the match.'},{closest:false,d:3,n:4})},
()=>{const pr=pick([.01,.02,.05]),se=pick([.9,.95,.99]),fp=pick([.02,.05,.1]),v=pr*se/(pr*se+(1-pr)*fp);const N=10000,sick=pr*N,well=N-sick,tp=sick*se,fpn=well*fp;
 return Q(`A disease affects ${pct(pr)} of people. A test detects it ${pct(se)} of the time and gives a false positive ${pct(fp)} of the time. Someone tests positive. What is the probability they have the disease?`,v,
 [[se,'the sensitivity, P(positive | disease), not P(disease | positive)'],[1-fp,'the specificity'],[pr*se,'P(disease and positive), not divided by P(positive)'],[pr/(pr+fp),'a ratio that skips weighting false positives by the healthy majority']],
 {steps:[`Picture ${nf(N)} people: ${nf(sick)} have it, ${nf(well)} don’t.`,`True positives: ${nf(sick)} × ${se} = ${nf(tp)}.`,`False positives: ${nf(well)} × ${fp} = ${nf(fpn)}.`,`P(disease | positive) = ${nf(tp)} / (${nf(tp)} + ${nf(fpn)}) = ${f(v)}.`],fast:'Counting people (natural frequencies) is faster and safer than Bayes’ formula under time pressure.',trap:'The base rate dominates: a good test on a rare disease still gives mostly false positives.'},{closest:false,n:4})},
()=>{const k=ri(2,6),mx=rnd()<.5,v=mx?(2*k-1)/36:(13-2*k)/36;
 return Q(`Two fair dice are rolled. What is the probability that the ${mx?'larger':'smaller'} of the two numbers is exactly ${k}?`,v,
 [[1/6,`the chance a single die shows ${k}`],[(mx?k*k:(7-k)**2)/36,mx?`P(larger ≤ ${k}), the cumulative chance`:`P(smaller ≥ ${k}), the cumulative chance`],[k/36,null]],
 {steps:mx?[`P(larger ≤ ${k}) = both dice ≤ ${k} = (${k}/6)² = ${k*k}/36.`,`P(larger ≤ ${k-1}) = ${(k-1)**2}/36.`,`P(larger = ${k}) = (${k*k} − ${(k-1)**2})/36 = ${2*k-1}/36 = ${f(v)}.`]:[`P(smaller ≥ ${k}) = both dice ≥ ${k} = (${7-k}/6)² = ${(7-k)**2}/36.`,`P(smaller ≥ ${k+1}) = ${(6-k)**2}/36.`,`P(smaller = ${k}) = (${(7-k)**2} − ${(6-k)**2})/36 = ${13-2*k}/36 = ${f(v)}.`],fast:mx?'P(max = k) = (2k − 1)/36: the L-shaped strip in the 6×6 grid.':'P(min = k) = (13 − 2k)/36.',trap:'Squared fractions give the cumulative “at most” chance; subtract to get “exactly”.'},{d:3})},
()=>{const k=ri(4,7),n=pick([10,12,20,30]);let v=1;for(let i=0;i<k;i++)v*=1-i/n;const ap=Math.exp(-k*(k-1)/(2*n));
 return Q(`${k} people each pick a whole number from 1 to ${n} uniformly at random. What is the probability that all ${k} numbers are different?`,v,
 [[1-v,'P(at least one repeat), the complement'],[Math.max(0,1-k*(k-1)/(2*n)),`1 − C(${k},2)/${n}, a first-order approximation that is too low`],[(1-1/n)**k,'(1 − 1/n)^k, as if each pick only had to avoid one number'],[1-k/n,null]],
 {steps:['Let the picks come one at a time. Each must avoid every earlier number.',`${Array.from({length:k},(_,i)=>`${n-i}/${n}`).join(' × ')}`,`= ${f(v)}.`],fast:`e<sup>−k(k−1)/(2n)</sup> = e<sup>−${f(k*(k-1)/(2*n),2)}</sup> ≈ ${f(ap)} gets you close.`,trap:'Each new pick has more numbers to avoid than the last.'},{d:3})},
()=>{const r=ri(4,8),b=ri(4,8),N=r+b,k=pick([3,4]),j=ri(1,k-1),num=C(r,j)*C(b,k-j),v=num/C(N,k);const bin=C(k,j)*(r/N)**j*(b/N)**(k-j);
 return Q(`An urn holds ${r} red and ${b} blue balls. You draw ${k} without replacement. What is the probability that exactly ${j} are red?`,v,
 [[bin,'the binomial answer, which assumes replacement'],[j/k,`${j}/${k}, the share of red in the draw`],[C(r,j)/C(N,k),'the result of forgetting to choose the blue balls'],[1-v,'the complement']],
 {steps:[`Ways to choose any ${k} of ${N}: C(${N},${k}) = ${C(N,k)}.`,`Ways with exactly ${j} red: C(${r},${j}) × C(${b},${k-j}) = ${C(r,j)} × ${C(b,k-j)} = ${num}.`,`P = ${num}/${C(N,k)} = ${f(v)}.`],fast:'Choose the reds and the blues separately and multiply; ordering never needs to enter.',trap:`The binomial (${f(bin)}) is close but wrong: without replacement each red drawn makes the next red less likely.`},{d:3,closest:false,n:4})},
()=>{const[c,p,pt]=pick([['a six',1/6,'1/6'],['a 5 or a 6',1/3,'1/3'],['a number above 3',1/2,'1/2'],['a 1',1/6,'1/6']]),v=1/(2-p);
 return Q(`Ann and Ben take turns rolling a fair die, Ann first. The first to roll ${c} wins. What is the probability Ann wins?`,v,
 [[.5,'the answer if taking turns were fair'],[p,'Ann winning on her first roll only'],[1-v,'Ben’s chance'],[2*p,null]],
 {steps:[`Ann wins at once with probability p = ${pt}.`,`Otherwise both miss (probability (1 − p)² = ${f((1-p)**2,4)}) and it is Ann’s turn again: the same position.`,`P = p + (1 − p)² P, so P = p / (1 − (1 − p)²) = 1/(2 − p) = ${f(v)}.`],fast:'First mover wins with 1/(2 − p). For a six that is 6/11 ≈ 0.545.',trap:'Going first is an advantage, so 1/2 is wrong.'},{d:3})}
];

function penney(A,B){const pref=new Set(['']);for(const s of [A,B])for(let i=1;i<s.length;i++)pref.add(s.slice(0,i));
 const nx=(s,c)=>{let t=s+c;if(t.endsWith(A))return'A';if(t.endsWith(B))return'B';while(t&&!(A.startsWith(t)||B.startsWith(t)))t=t.slice(1);return t};
 const P={};pref.forEach(s=>P[s]=.5);const val=s=>s==='A'?1:s==='B'?0:P[s];
 for(let it=0;it<3000;it++)pref.forEach(s=>P[s]=.5*val(nx(s,'H'))+.5*val(nx(s,'T')));return P['']}

const hard=[
()=>{const i=ri(2,5),N=i+ri(2,5),p=pick([.4,.45,.55,.6]),q=+(1-p).toFixed(2),r=q/p,v=(1-r**i)/(1-r**N);
 return Q(`You have $${i} and bet $1 at a time, winning each bet with probability ${p}. You stop when you reach $${N} or go broke. What is the probability you reach $${N}?`,v,
 [[i/N,'the fair-game answer, which ignores the edge'],[1-v,'the probability of going broke'],[p**(N-i),'winning every remaining bet in a row']],
 {steps:[`Let r = q/p = ${q}/${p} = ${f(r)}.`,`Gambler’s ruin: P(reach ${N} from ${i}) = (1 − r<sup>${i}</sup>) / (1 − r<sup>${N}</sup>).`,`= (1 − ${f(r**i,4)}) / (1 − ${f(r**N,4)}) = ${f(v)}.`],fast:`Sanity-check against the fair answer ${i}/${N} = ${f(i/N)}: an edge (p > 0.5) pushes it up, a disadvantage pushes it down.`,trap:'p raised to the remaining wins counts only the straight-line path to the target.'},{d:3,closest:false,n:4})},
()=>{const w=s=>6-Math.abs(s-7);const s=pick([4,5,6,8,9,10]);let t=7;if(rnd()<.4){do t=pick([3,4,5,6,8,9,10,11]);while(t===s)}const v=w(s)/(w(s)+w(t));
 return Q(`You roll two dice repeatedly. What is the probability that a sum of ${s} appears before a sum of ${t}?`,v,
 [[w(s)/36,`P(sum ${s}) on a single roll, not the race`],[1-v,`the chance ${t} comes first`],[w(s)/(w(s)+w(t)+6),null]],
 {steps:['Rolls that are neither sum change nothing; the race just continues.',`Ways out of 36: sum ${s} → ${w(s)}, sum ${t} → ${w(t)}.`,`So the first deciding roll is a ${s} with probability ${w(s)}/(${w(s)} + ${w(t)}) = ${f(v)}.`],fast:'“A before B” in repeated independent trials = P(A) / (P(A) + P(B)).',trap:'The single-roll chance ignores all the rolls that decide nothing.'},{d:3})},
()=>{const m=ri(2,9),k=ri(2,6),two=rnd()<.6,ph=two?1:.75,L=ph**k,v=L/(L+m*.5**k);
 return Q(`A box holds ${m} fair coins and one ${two?'two-headed coin':'coin that lands heads 75% of the time'}. You pick a coin at random and flip it ${k} times: all heads. What is the probability you picked the ${two?'two-headed':'biased'} coin?`,v,
 [[1/(m+1),'the prior, before seeing any flips'],[L/(m+1),'P(special coin and all heads), not divided by P(all heads)'],[1-v,'the chance it is a fair coin'],[1/(1+m/2**(k-1)),'the result of counting one flip too few']],
 {steps:[`Prior odds, special : fair = 1 : ${m}.`,`Chance of ${k} heads: special ${two?'1':`0.75<sup>${k}</sup> = ${f(L,4)}`}; fair (1/2)<sup>${k}</sup> = 1/${2**k}.`,`Posterior odds = ${f(L,4)} : ${m}/${2**k} = ${f(L,4)} : ${f(m/2**k,4)}.`,`P = ${f(L,4)} / (${f(L,4)} + ${f(m/2**k,4)}) = ${f(v)}.`],fast:two?'Each head doubles the odds for the two-headed coin: start at 1 : m and double k times.':'Each head multiplies the odds for the biased coin by 0.75/0.5 = 1.5.',trap:'The prior 1/(m + 1) is where you start, not the answer.'},{d:3,closest:false,n:4})},
()=>{const n=pick([3,4]),t=n===3?ri(13,16):ri(18,21),d=sumDist(n),tot=6**n;let c=0;for(let s=t;s<d.length;s++)c+=d[s];const v=c/tot;
 const rows=[];for(let s=6*n;s>=t;s--)rows.push(`${s}: ${d[s]}`);
 return Q(`You roll ${n} fair dice. What is the probability that their sum is at least ${t}?`,v,
 [[(c-d[t])/tot,`the result of leaving out the sum ${t} itself`],[d[t]/tot,`P(sum = ${t}) only`],[1-v,'the complement'],[(c+d[t-1])/tot,`the result of including ${t-1} as well`]],
 {steps:[`${n} dice give 6<sup>${n}</sup> = ${tot} outcomes.`,`Ways to make each sum from the top: ${rows.join(', ')}.`,`Total ${c} outcomes, so P = ${c}/${tot} = ${f(v)}.`],fast:n===3?'Three dice, from the top: sums 18, 17, 16, 15, 14, 13 have 1, 3, 6, 10, 15, 21 ways (triangular numbers).':'Four dice, from the top: sums 24, 23, 22, 21, 20, 19, 18 have 1, 4, 10, 20, 35, 56, 80 ways.',trap:'“At least t” includes t. The tail is symmetric: sums ≥ t match sums ≤ '+(7*n-t)+'.'},{d:3})},
()=>{const n=ri(4,8);let D=[1,0];for(let i=2;i<=n;i++)D[i]=(i-1)*(D[i-1]+D[i-2]);let fa=1;for(let i=2;i<=n;i++)fa*=i;const v=D[n]/fa;
 return Q(`${n} traders drop their badges in a box and each takes one back at random. What is the probability that nobody gets their own badge?`,v,
 [[1/n,'the chance one particular person gets their own'],[1-v,'the chance at least one person gets their own'],[(1-1/n)**n,'(1 − 1/n)^n, treating each person as independent'],[.5,null]],
 {steps:['Count derangements D(n), permutations with no fixed point: D(n) = (n − 1)(D(n − 1) + D(n − 2)), D(1) = 0, D(2) = 1.',`D(3..${n}) = ${D.slice(3,n+1).join(', ')}.`,`P = D(${n}) / ${n}! = ${D[n]}/${fa} = ${f(v)}.`],fast:'From n = 5 on, the answer is 1/e ≈ 0.368 to three decimals.',trap:'The people are not independent: one person getting a wrong badge changes everyone else’s odds.'},{d:3})},
()=>{if(rnd()<.3)return Q(`A stick is broken at two points chosen uniformly at random. What is the probability the three pieces can form a triangle?`,.25,[[.5,null],[1/3,null],[.75,'the chance they cannot form a triangle']],
  {steps:['Three pieces form a triangle exactly when every piece is shorter than half the stick.','Plot the two break points (x, y) in the unit square.','The region where all three pieces are below 1/2 is two small triangles of total area 1/4.'],fast:'The answer is the classic 1/4; it is worth memorising.',trap:'It is not 1/2: two independent breaks have to land in the right places together.'},{d:3});
 const k=pick([2,3,4,5,7,9]),v=2/(k+1);return Q(`A stick is broken at one uniformly random point. What is the probability that the longer piece is at least ${k} times the length of the shorter piece?`,v,
 [[1/(k+1),'the answer for only one end of the stick'],[2/k,'the result of using 1/k for the shorter piece instead of 1/(k + 1)'],[1/k,null]],
 {steps:['Let the break be at x along a stick of length 1; the shorter piece is min(x, 1 − x).',`Longer ≥ ${k} × shorter means shorter ≤ 1/(${k} + 1) = 1/${k+1}.`,`That happens for x ≤ 1/${k+1} or x ≥ ${k}/${k+1}: total length 2/${k+1} = ${f(v)}.`],fast:'Ratio at least k ⇔ the break is within 1/(k + 1) of either end.',trap:'There are two ends; counting one halves the answer.'},{d:3})},
()=>{const vs=[
  {g:'at least one is a heart',a:'both are hearts',v:78/585,w:[[13/52*12/51,'P(both hearts) with no condition at all'],[12/51,'what you get if you know the first card is a heart'],[1/4,'the chance a single card is a heart']],st:['Pairs of cards: C(52,2) = 1,326.','Pairs with no heart: C(39,2) = 741, so pairs with at least one heart: 585.','Pairs with two hearts: C(13,2) = 78.','P = 78/585 = 0.133.']},
  {g:'at least one is an ace',a:'both are aces',v:6/198,w:[[3/51,'what you get if you know a specific card is an ace'],[4/52*3/51,'P(both aces) with no condition']],st:['Pairs: C(52,2) = 1,326. Pairs with no ace: C(48,2) = 1,128, so 198 have at least one ace.','Pairs with two aces: C(4,2) = 6.','P = 6/198 = 0.030.']},
  {g:'one of them is the ace of spades',a:'both are aces',v:3/51,w:[[6/198,'the answer for “at least one ace”, a weaker condition'],[1/13,null]],st:['The ace of spades is one card; the other card is one of the remaining 51.','Three of those 51 are aces.','P = 3/51 = 0.059.']},
  {g:'at least one is red',a:'both are red',v:325/1001,w:[[25/51,'what you get if you know the first card is red'],[26/52*25/51,'P(both red) with no condition']],st:['Pairs: 1,326. Pairs with no red card: C(26,2) = 325, so 1,001 pairs have at least one red.','Pairs with two red cards: C(26,2) = 325.','P = 325/1,001 = 0.325.']}];
 const x=pick(vs);return Q(`Two cards are dealt from a shuffled deck. Given that ${x.g}, what is the probability that ${x.a}?`,x.v,x.w,{steps:x.st,fast:'Count pairs: (pairs meeting both conditions) / (pairs meeting the given one).',trap:'“At least one is X” is weaker information than “this particular card is X”, so it gives a lower probability.'},{d:3,closest:false,n:4})},
()=>{const pats=['HHH','HHT','HTH','HTT','THH','THT','TTH','TTT'];let A,B;do{A=pick(pats);B=pick(pats)}while(A===B);const v=penney(A,B);
 return Q(`A fair coin is flipped until either ${A} or ${B} appears as three consecutive flips. What is the probability that ${A} appears first?`,v,
 [[.5,'the answer if equally likely patterns tied'],[1-v,`the chance ${B} comes first`]],
 {steps:[`Track the state as the longest recent run of flips that could still start ${A} or ${B}.`,'For each state write P = ½ × P(after H) + ½ × P(after T), with P = 1 once '+A+' appears and 0 once '+B+' does.',`Solving gives P(${A} first) = ${f(v)}.`],fast:'Penney’s rule: against pattern X₁X₂X₃, the strongest reply is (not X₂) X₁ X₂. A pattern that can “overlap into” the other tends to win.',trap:'Every 3-flip pattern is equally likely at a fixed position, but races are decided by overlaps, so they don’t tie.'},{d:3})}
];

/* TraderMath free sample, verbatim options */
const SAMPLE=[
{q:'You roll a four-sided die twice. What is the probability that the second roll shows a different number than the first roll?',note:CL,opts:['0.25','0.33','0.94','0.75','0.56'],ans:3,v:.75,why:['P(same number), the opposite event',null,'1 − 1/16, treating “same” as both rolls hitting one particular number',null,'(3/4)², multiplying a 3/4 for each roll'],
 expl:{steps:['The first roll sets the number; it has no restriction.','The second roll must avoid it: 3 of 4 faces.','P = 3/4 = 0.75.'],fast:'P(different) = 1 − 1/n.',trap:'Don’t multiply 3/4 twice; only one roll is constrained.'}},
{q:'You throw two six-sided dice. What is the probability that the sum of the dice add up to 11 or 12?',note:CL,opts:['0.5','0.75','0','0.1','0.25'],ans:3,v:3/36,why:[null,null,'too small: 11 or 12 can happen',null,null],
 expl:{steps:['36 equally likely ordered outcomes.','Sum 11: (5,6), (6,5) → 2. Sum 12: (6,6) → 1.','P = 3/36 = 0.083, and the closest option is 0.1.'],fast:'Ways to make sum s = 6 − |s − 7|.',trap:'Options are coarse here; pick the nearest, not an exact match.'}},
{q:'You draw four balls one by one from a bag containing equal amounts of red and blue balls. After each draw, you put the ball back. What is the probability that all balls you draw are of the same color?',note:CL,opts:[fr(3,32),fr(1,8),fr(1,4),fr(1,32),fr(1,16)],ans:1,v:1/8,why:[null,null,'the result of doubling twice',  'the result of halving instead of doubling','only the all-red case: you forgot all blue'],
 expl:{steps:['All red: (1/2)⁴ = 1/16. All blue: 1/16.','Add the two: 2/16 = 1/8.'],fast:'The first ball sets the colour; the other three must match: (1/2)³ = 1/8.',trap:'Counting only one colour gives 1/16.'}},
{q:"A car is considered faulty if it breaks down before 13,000 km. A car breaks down if its engine fails or its wheels fail. The engine fails with probability 12%, and the wheels fail with probability 8%. The two faults are independent and can occur together. Don's car broke down at 12,000 km. What is the probability that the wheels failed?",note:'(2 d.p.)',opts:['0.42','0.63','0.40','0.08'],ans:0,v:.08/.1904,why:[null,'the engine’s probability, 0.12 / 0.1904','0.08 / (0.08 + 0.12), which ignores the overlap','the prior P(wheels), before learning the car broke down'],
 expl:{steps:['P(no breakdown) = 0.88 × 0.92 = 0.8096, so P(breakdown) = 0.1904.','Wheels failing always means a breakdown, so P(wheels and breakdown) = 0.08.','P(wheels | breakdown) = 0.08 / 0.1904 = 0.42.'],fast:'When the cause guarantees the event: P(cause | event) = P(cause) / P(event).',trap:'The 13,000 km detail is noise; the car did break down. And 0.08/(0.08 + 0.12) ignores the double-fault cases.'}},
{q:'You roll 24 fair six-sided dice. What is the probability that at least 3 of them show a 3?',note:'(3 d.p.)',opts:['0.708','0.212','0.788','0.918'],ans:2,v:.7882,why:[null,'P(at most 2), the complement',null,null],
 expl:{steps:['X ~ Binomial(24, 1/6), mean 4.','P(0) = (5/6)²⁴ = 0.0126. P(1) = 24 × (1/6)(5/6)²³ = 0.0604. P(2) = 276 × (1/6)²(5/6)²² = 0.1389.','P(X ≥ 3) = 1 − 0.2119 = 0.788.'],fast:'Each term from the last: × (n − k)/(k + 1) × 1/5. P(1) = 0.0126 × 24/5, P(2) = P(1) × 23/10.',trap:'0.212 is the complement, placed there to catch a skipped “1 −”.'}},
{q:'Priya and Sam play games until one of them is two games ahead, and that player wins the match. Priya wins each individual game with probability 0.7. What is the probability that Sam wins the match?',note:'(3 d.p.)',opts:['0.155','0.845','0.300','0.090'],ans:0,v:.09/.58,why:[null,'Priya’s chance, not Sam’s','Sam’s chance of winning one game','0.3², Sam winning the first two games only'],
 expl:{steps:['Look at pairs of games from level.','Sam wins both: 0.09. Priya wins both: 0.49. A split (0.42) resets.','P(Sam) = 0.09 / (0.09 + 0.49) = 0.155.'],fast:'Win-by-two: P = q² / (p² + q²).',trap:'0.090 forgets that split pairs keep the match going.'}}
];

const nOf=(arr,k)=>drawFrom([[arr,k]]).map(fn=>fn());
TESTS.push({id:'bto',stage:1,name:'Beat The Odds',skill:'Probability',
 blurb:'Multiple-choice probability under a per-question clock. Dice, cards, Bayes, binomials, gambler’s ruin. Wrong answers cost a point, so skipping is a real decision.',
 chips:['Multiple choice','90 s per question','+1 / −1 / 0 skip','25 min stage'],
 how:['Each question has its own 90-second clock; when it runs out the question is skipped automatically.','Some questions ask for the closest option, so a fast estimate is often enough.','Scoring is +1 correct, −1 wrong, 0 skipped. Skip unless you have narrowed it to about two options.','Keyboard: 1–5 answers immediately, S skips.'],
 variants:{
  easy:{short:'8 questions · core rules',desc:'Single-step probability: complements, counting outcomes on two dice, cards with inclusion–exclusion, drawing without replacement.',facts:[['8','questions'],['90 s','per question'],['+1 / −1','skip scores 0']],timing:{mode:'perQ',sec:90}},
  sample:{short:'6 questions · fixed set',desc:'The TraderMath free preview for Beat The Odds, same questions and answer options. Answers here are worked independently.',facts:[['6','questions'],['90 s','per question'],['+1 / −1','skip scores 0']],timing:{mode:'perQ',sec:90}},
  hard:{short:'8 questions · multi-step',desc:'Gambler’s ruin, Bayes with repeated evidence, races between dice sums, derangements, broken sticks, conditional card problems and Penney’s game, plus three game and expected-value questions.',facts:[['8','questions'],['75 s','per question'],['+1 / −1','skip scores 0']],timing:{mode:'perQ',sec:75}},
  full:{short:'20 questions · 2026 mix',desc:'Full-length mock weighted like candidate-reported 2026/27 sets: about half games, expected values, variance and random walks, the rest probability and counting. Coarse “closest” options throughout.',facts:[['20','questions'],['90 s','per question'],['30 min','total']],timing:{mode:'perQ',sec:90}},
  ev:{short:'10 questions · EV, variance, walks',desc:'Games and expected value (Wald’s identity, products, exponential payouts, re-roll decisions), variance and standard deviation, random walks on lines and polygons, and counting with dice, cards and digits. Modelled on candidate-reported 2026/27 Beat The Odds sets, with new numbers every attempt and the real test’s coarse “closest” options.',facts:[['10','questions'],['90 s','per question'],['+1 / −1','skip scores 0']],timing:{mode:'perQ',sec:90}}},
 extraVariants:[['ev','Games, EV & variance']],
 make(vk){const GM=window.BTO_GAMES||[];if(vk==='sample')return SAMPLE.map(x=>({...x}));if(vk==='easy')return nOf(easy,8);if(vk==='hard')return shuffle([...nOf(hard,5),...nOf(GM,3)]);if(vk==='ev')return nOf(GM,10);return shuffle([...nOf(easy,2),...nOf(med,5),...nOf(hard,3),...nOf(GM,10)])},
 view:(it,ctx)=>mcqView(it,ctx),
 grade:(it,r)=>mcqGrade(it,r,1),
 review:(it,r)=>mcqReview(it,r),
 summary:it=>esc(strip(it.q)),
 scoringNote:'Scored +1 correct, −1 wrong, 0 skipped.'
});
window.__bto={easy,med,hard,SAMPLE,penney};
})();
