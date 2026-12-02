/* ---------- Stage 2: NumberLogic ---------- */
(()=>{
/* a term is a number or [num,den] */
const isF=x=>Array.isArray(x);
const show=x=>isF(x)?fr(x[0],x[1]):nf(x);
const same=(a,b)=>isF(a)?isF(b)&&a[0]===b[0]&&a[1]===b[1]:a===b;
function options(next,alts=[]){
  const out=[next];const add=x=>{if(x===undefined||x===null)return;if(isF(x)){if(x[0]<=0||x[1]<=0)return}else if(!Number.isFinite(x)||(next>0&&x<=0))return;if(!out.some(o=>same(o,x)))out.push(x)};
  alts.forEach(add);
  if(isF(next)){const[n,d]=next;shuffle([[n-1,d+1],[n+1,d],[n-1,d],[n,d+1],[n,d-1],[n+1,d+1],[n-1,d-1],[n+2,d]]).forEach(add)}
  else{const m=Math.max(1,Math.abs(next));const offs=shuffle([1,2,3,4,5,6,8,9,10,12,15,18,20].map(o=>o*(m>500?ri(1,3):1)));offs.forEach(o=>add(next+(rnd()<.5?o:-o)))}
  for(let k=1;out.length<5;k++)add(isF(next)?[next[0]+k,next[1]+k]:next+k*(rnd()<.5||next-k<=0?1:-1));
  const pickd=[next,...shuffle(out.slice(1,3)),...shuffle(out.slice(3))].slice(0,5);
  const s=shuffle(pickd);return{opts:s,ans:s.findIndex(x=>same(x,next))};
}
function item(terms,rule,alts){const next=terms[terms.length-1];const{opts,ans}=options(next,alts);return{terms:terms.slice(0,-1),next,opts,ans,rule}}
const run=(a,f,n)=>{const t=[a];for(let i=1;i<n;i++)t.push(f(t[i-1],i,t));return t};

const easy=[
()=>{const a=ri(2,60),d=pick([3,4,5,6,7,8,9,11,12,-3,-4,-6,-7]);const s=a+(d<0?60:0);return item(run(s,x=>x+d,6),`Add ${d} each time.`)},
()=>{const r=pick([2,3]),a=ri(1,6);return rnd()<.5?item(run(a,x=>x*r,6),`Multiply by ${r}.`):item(run(a*r**5,x=>x/r,6),`Divide by ${r}.`)},
()=>{const a=ri(1,30),d=ri(1,5),k=ri(1,3);return item(run(a,(x,i)=>x+d+k*(i-1),6),`Differences grow by ${k}: +${d}, +${d+k}, +${d+2*k}, …`)},
()=>{const s=ri(1,6),c=ri(-3,5);return item(Array.from({length:6},(_,i)=>(s+i)**2+c),`Squares${c?` ${c>0?'plus':'minus'} ${Math.abs(c)}`:''}: ${s}², ${s+1}², …`)},
()=>{const a=ri(10,40),p=ri(4,12),m=ri(1,p-1);return item(run(a,(x,i)=>i%2?x+p:x-m,7),`Alternate +${p} and −${m}.`)},
()=>{const a=ri(1,5),b=ri(2,7);return item(run(a,(x,i,t)=>i===1?b:t[i-1]+t[i-2],7),`Each term is the sum of the previous two.`)},
()=>{const a=ri(1,6),c=pick([1,-1,2,3]);return item(run(a,x=>2*x+c,6),`Double and ${c>0?'add':'subtract'} ${Math.abs(c)}.`)}
];
const med=[
()=>{const m=ri(3,8),k=ri(2,9),a=ri(2,9);return item(run(a,(x,i)=>i%2?x*m:x+k,7),`Alternate ×${m} and +${k}.`,[0])},
()=>{for(let tries=0;tries<200;tries++){const top=pick([6,7]),mu=ri(1,6);const ops=[];for(let d=top;d>=1;d--)ops.push(d);let ok=false;
  for(let st=mu*60;st<4000;st+=mu*12){let x=st,good=true;const t=[x];ops.forEach((d,j)=>{if(!good)return;if(j%2===0){if(x%d){good=false;return}x/=d}else x*=d;t.push(x)});if(good&&t.length>=7){return item(t.slice(0,7),`Alternate dividing and multiplying by a falling counter: ÷${ops[0]}, ×${ops[1]}, ÷${ops[2]}, ×${ops[3]}, ÷${ops[4]}, ×${ops[5]}.`)}}}
  return item([432,72,360,90,270,135,135],'÷6, ×5, ÷4, ×3, ÷2, ×1.')},
()=>{const a=ri(10,40),b=ri(30,60),s=ri(1,3),k=ri(1,2);const A=run(a,(x,i)=>x+s+i,5),B=run(b,x=>x+k,5);const t=[];for(let i=0;i<4;i++){t.push(A[i],B[i])}t.length=7;t.push(B[3]);return item(t,`Two interleaved sequences: odd places +${s+1}, +${s+2}, +${s+3}; even places +${k}.`,[A[3],A[4]])},
()=>{const k=pick([2,3]),a=ri(1,4),b=ri(2,30);return item(run(a,(x,i,t)=>i===1?b:t[i-1]+k*t[i-2],8),`Each term = previous + ${k} × the one before it.`)},
()=>{const n=ri(3,8),d=ri(2,6),q=ri(3,9),s1=ri(1,2),s2=s1+1;const t=[];let N=n,D=q;for(let i=0;i<7;i++){t.push([N,D]);N+=d;D+=i%2?s2:s1}return item(t,`Numerators +${d}; denominators alternate +${s1}, +${s2}.`)},
()=>{const a=ri(20,60),d=ri(10,30),n0=ri(30,50),nd=ri(-6,6)||3,d0=ri(3,6),dd=ri(1,4);const t=[];for(let i=0;i<3;i++){t.push(a+d*i,[n0+nd*i,d0+dd*i])}t.push(a+3*d);return item(t,`Whole numbers in odd places rise by ${d}; the fractions run alongside (numerator ${nd>0?'+':''}${nd}, denominator +${dd}).`,[n0+3*nd])},
()=>{const a=ri(2,20),d=ri(1,4),r=pick([2,3]);return item(run(a,(x,i)=>x+d*r**(i-1),7),`Differences multiply by ${r}: +${d}, +${d*r}, +${d*r*r}, …`)},
()=>{const m=pick([2,3]),c=pick([-2,-1,1,2,3]),a=ri(2,6);return item(run(a,x=>m*x+c,7),`×${m} then ${c>0?'+':'−'}${Math.abs(c)}.`)}
];
const hard=[
()=>{const a=ri(1,20),d=ri(1,4),e=ri(1,3),f=ri(1,2);let diff=d,dd=e;return item(run(a,x=>{const y=x+diff;diff+=dd;dd+=f;return y},7),`Differences +${d}, +${d+e}, …; their own differences grow by ${f}.`)},
()=>{const a=ri(0,2),b=ri(1,3),c=ri(2,4);return item(run(a,(x,i,t)=>i===1?b:i===2?c:t[i-1]+t[i-2]+t[i-3],8),`Each term is the sum of the previous three.`)},
()=>{const s=ri(1,6),a=ri(1,30);return item(run(a,(x,i)=>x+PRIMES[s+i-1],7),`Add consecutive primes: +${PRIMES[s]}, +${PRIMES[s+1]}, …`)},
()=>{const s=ri(2,6);return item(Array.from({length:7},(_,i)=>{const n=s+i;return n*n+(n%2?-n:n)}),`n² + n for even n, n² − n for odd n (n = ${s}, ${s+1}, …).`)},
()=>{const a=ri(2,9),r=2,b=ri(30,60),c=ri(5,20),dc=ri(2,5);const A=run(a,x=>x*r,3),B=run(b,x=>x-dc,3),Cc=run(c,x=>x+dc+1,3);const t=[];for(let i=0;i<3;i++)t.push(A[i],B[i],Cc[i]);t.length=7;t.push(B[2]);return item(t,`Three interleaved sequences: ×2 | −${dc} | +${dc+1}.`,[Cc[2],A[2]+B[1]-B[0]])},
()=>{const ds=n=>String(n).split('').reduce((a,b)=>a+ +b,0);const a=ri(11,49);return item(run(a,x=>x+ds(x),7),`Add the digit sum of the previous term.`)},
()=>{const k=pick([3,4]),a=ri(1,3),b=ri(2,6);return item(run(a,(x,i,t)=>i===1?b:k*t[i-1]-t[i-2],7),`Each term = ${k} × previous − the one before.`)},
()=>{const a=ri(1,3),b=ri(2,4);const F=run(a,(x,i,t)=>i===1?b:t[i-1]+t[i-2],7),s=ri(1,3);return item(F.map((n,i)=>[n,(s+i)**2]),`Numerators follow Fibonacci-style addition; denominators are squares ${s}², ${s+1}², …`)},
()=>{const a=ri(1,30),s=ri(1,3);return item(run(a,(x,i)=>x+(s+i-1)**2,7),`Add consecutive squares: +${s*s}, +${(s+1)**2}, …`)},
()=>{const a=ri(3,9);return item(run(a,(x,i)=>i%2?x*2:x-(i/2),8),`Alternate ×2 and subtract 1, 2, 3, …`)}
];
const SAMPLE=[
{terms:[432,72,360,90,270,135],next:135,opts:[132,135,144,128,140],ans:1,rule:'÷6, ×5, ÷4, ×3, ÷2, so next is ×1: 135.'},
{terms:[6,48,54,432,438,3504],next:3510,opts:[3510,3511,3518,3517,3515],ans:0,rule:'Alternate ×8 and +6.'},
{terms:[23,44,25,45,28,46,32],next:47,opts:[50,47,40,43,44],ans:1,rule:'Two interleaved sequences: 23, 25, 28, 32 (+2, +3, +4) and 44, 45, 46, so the next even-place term is 47.'},
{terms:[47,[45,5],72,[39,4],97,[43,11]],next:122,opts:[122,106,110,138,125],ans:0,rule:'The whole numbers 47, 72, 97 rise by 25; the fractions in between are filler. Next whole number: 122.'},
{terms:[[5,7],[10,8],[15,10],[20,11],[25,13],[30,14]],next:[35,16],opts:[[34,17],[36,16],[34,16],[35,16],[35,15]],ans:3,rule:'Numerators +5; denominators alternate +1, +2 (7, 8, 10, 11, 13, 14, 16).'},
{terms:[1,30,33,123,222,591,1257],next:3030,opts:[3021,3036,3039,3031,3030],ans:4,rule:'Each term = previous + 3 × the one before: 1257 + 3 × 591 = 3030.'}
];
const nOf=(arr,k)=>drawFrom([[arr,k]]).map(f=>f());
TESTS.push({id:'nl',stage:2,name:'NumberLogic',skill:'Numerical reasoning',
 blurb:'Spot the rule and pick the next term. Interleaved sequences, alternating operations, recurrences and fractions, against one clock for the whole set.',
 chips:['Next term, 5 options','One clock for the set','+1 / −1 / 0 skip','Skips come back'],
 how:['One clock covers the whole set. Choosing an option answers immediately.','“Skip for now” sends the question to the back of the queue; it returns if time remains.','Scoring here is +1 correct, −1 wrong, 0 unanswered. TraderMath lists negative marking for its full test.','Check in this order: differences, ratios, alternating operations, two interleaved sequences, recurrences on the previous two terms.'],
 variants:{
  easy:{short:'8 questions · 6 min',desc:'One rule per sequence: constant steps, ratios, growing differences, squares, Fibonacci-style sums.',facts:[['8','questions'],['6 min','for the set'],['+1 / −1','skip 0, returns later']],timing:{mode:'total',sec:360},skipMode:'later'},
  sample:{short:'6 questions · 5 min',desc:'The TraderMath free preview for NumberLogic, same sequences and options.',facts:[['6','questions'],['5 min','about 50 s each'],['+1 / −1','skip 0, returns later']],timing:{mode:'total',sec:300},skipMode:'later'},
  hard:{short:'8 questions · 7 min',desc:'Third-order differences, three interleaved sequences, prime and square increments, digit sums, second-order recurrences and two-rule fractions.',facts:[['8','questions'],['7 min','for the set'],['+1 / −1','skip 0, returns later']],timing:{mode:'total',sec:420},skipMode:'later'},
  full:{short:'27 questions · 25 min',desc:'Full-length mock at TraderMath’s full-test size: 27 sequences in 25 minutes, mixed difficulty.',facts:[['27','questions'],['25 min','about 55 s each'],['+1 / −1','skip 0, returns later']],timing:{mode:'total',sec:1500},skipMode:'later'}},
 make(vk){if(vk==='sample')return SAMPLE.map(x=>({...x}));if(vk==='easy')return nOf(easy,8);if(vk==='hard')return nOf(hard,8);return shuffle([...nOf(easy,6),...nOf(med,13),...nOf(hard,8)])},
 view(it,ctx){const q={q:`<div class="seq">${it.terms.map(x=>`<span>${show(x)}</span><span class="c">,</span>`).join('')}<span class="q">?</span></div>`,note:'What comes next?',opts:it.opts.map(show),ans:it.ans};mcqView(q,ctx)},
 grade:(it,r)=>mcqGrade(it,r,1),
 review(it,r){return `<div class="seq" style="font-size:22px">${it.terms.map(x=>`<span>${show(x)}</span><span class="c">,</span>`).join('')}<span>${show(it.next)}</span></div><dl class="kv"><dt>Your answer</dt><dd>${r===null?'Skipped / unanswered':show(it.opts[r])}</dd><dt>Correct</dt><dd>${show(it.next)}</dd></dl><div class="expl">${it.rule}</div>`},
 summary:it=>it.terms.map(x=>isF(x)?x[0]+'/'+x[1]:nf(x)).join(', ')+', ?',
 scoringNote:'Scored +1 correct, −1 wrong, 0 unanswered.'
});
window.__nl={easy,med,hard,SAMPLE};
})();
