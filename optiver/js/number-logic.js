/* ---------- Stage 2: NumberLogic ---------- */
(()=>{
/* a term is a number or [num,den] */
const isF=x=>Array.isArray(x);
const show=x=>isF(x)?fr(x[0],x[1]):nf(x);
const txt=x=>isF(x)?`${x[0]}/${x[1]}`:nf(x);
const same=(a,b)=>isF(a)?isF(b)&&a[0]===b[0]&&a[1]===b[1]:a===b;
const sg=d=>d<0?`−${-d}`:`+${d}`;
const diffs=t=>t.slice(1).map((x,i)=>x-t[i]);
const list=a=>a.map(txt).join(', ');
function options(next,alts=[]){
  const out=[next];const add=x=>{if(x===undefined||x===null)return;if(isF(x)){if(x[0]<=0||x[1]<=0)return}else if(!Number.isFinite(x)||(next>0&&x<=0))return;if(!out.some(o=>same(o,x)))out.push(x)};
  alts.forEach(add);
  if(isF(next)){const[n,d]=next;shuffle([[n-1,d+1],[n+1,d],[n-1,d],[n,d+1],[n,d-1],[n+1,d+1],[n-1,d-1],[n+2,d]]).forEach(add)}
  else{const m=Math.max(1,Math.abs(next));const offs=shuffle([1,2,3,4,5,6,8,9,10,12,15,18,20].map(o=>o*(m>500?ri(1,3):1)));offs.forEach(o=>add(next+(rnd()<.5?o:-o)))}
  for(let k=1;out.length<5;k++)add(isF(next)?[next[0]+k,next[1]+k]:next+k*(rnd()<.5||next-k<=0?1:-1));
  const pickd=[next,...shuffle(out.slice(1,3)),...shuffle(out.slice(3))].slice(0,5);
  const s=shuffle(pickd);return{opts:s,ans:s.findIndex(x=>same(x,next))};
}
/* e: {rule, ops, notes, rows, steps, trap, alts} */
function item(terms,e){const next=terms[terms.length-1];const{opts,ans}=options(next,e.alts||[]);return{terms:terms.slice(0,-1),next,opts,ans,...e}}
const run=(a,fn,n)=>{const t=[a];for(let i=1;i<n;i++)t.push(fn(t[i-1],i,t));return t};

const easy=[
()=>{const a=ri(2,60),d=pick([3,4,5,6,7,8,9,11,12,-3,-4,-6,-7]);const t=run(a+(d<0?60:0),x=>x+d,6);
 return item(t,{rule:`Add ${d} each time.`,ops:t.slice(1).map(()=>sg(d)),steps:['Check the gaps between neighbours: they are all the same.',`Every step is ${sg(d)}, so ${txt(t[4])} ${sg(d)} = ${txt(t[5])}.`],trap:'Confirm at least three gaps before committing; one matching gap proves nothing.'})},
()=>{const r=pick([2,3]),a=ri(1,6),up=rnd()<.5;const t=up?run(a,x=>x*r,6):run(a*r**5,x=>x/r,6);
 return item(t,{rule:`${up?'Multiply':'Divide'} by ${r}.`,ops:t.slice(1).map(()=>(up?'×':'÷')+r),steps:['The gaps grow (or shrink) quickly, which points to a ratio rather than a difference.',`Each term is ${up?'×':'÷'}${r} the last: ${txt(t[4])} ${up?'×':'÷'} ${r} = ${txt(t[5])}.`],trap:'If gaps double each time, the sequence is geometric; don’t try to fit a growing difference.'})},
()=>{const a=ri(1,30),d=ri(1,5),k=ri(1,3);const t=run(a,(x,i)=>x+d+k*(i-1),6);const df=diffs(t);
 return item(t,{rule:`Differences grow by ${k}.`,ops:df.map(sg),steps:[`Gaps: ${df.slice(0,4).map(sg).join(', ')}.`,`They rise by ${k} each time, so the next gap is ${sg(df[4])}.`,`${txt(t[4])} ${sg(df[4])} = ${txt(t[5])}.`],trap:'When the first gaps aren’t constant, take the gaps of the gaps before trying anything fancier.'})},
()=>{const s=ri(1,6),c=ri(-3,5);const t=Array.from({length:6},(_,i)=>(s+i)**2+c);const cs=c?` ${c>0?'+':'−'} ${Math.abs(c)}`:'';
 return item(t,{rule:`Squares${cs}.`,ops:diffs(t).map(sg),notes:t.map((_,i)=>`${s+i}²${c?(c>0?'+':'−')+Math.abs(c):''}`),steps:[`Gaps: ${diffs(t).slice(0,4).map(sg).join(', ')}, consecutive odd numbers, which is the signature of squares.`,`Terms are n²${cs} for n = ${s}, ${s+1}, …`,`Next: ${s+5}²${cs} = ${t[5]}.`],trap:'Odd-number gaps (3, 5, 7, …) mean squares even when an offset hides them.'})},
()=>{const a=ri(10,40),p=ri(4,12),m=ri(1,p-1);const t=run(a,(x,i)=>i%2?x+p:x-m,7);const df=diffs(t);
 return item(t,{rule:`Alternate +${p} and −${m}.`,ops:df.map(sg),steps:[`Gaps: ${df.slice(0,5).map(sg).join(', ')}: two values alternating.`,`The last shown step was ${sg(df[4])}, so the next is ${sg(df[5])}.`,`${txt(t[5])} ${sg(df[5])} = ${txt(t[6])}.`],trap:`Over each pair the net change is +${p-m}; a single constant step won’t fit.`})},
()=>{const a=ri(1,5),b=ri(2,7);const t=run(a,(x,i,t)=>i===1?b:t[i-1]+t[i-2],7);
 return item(t,{rule:'Each term is the sum of the previous two.',notes:t.map((x,i)=>i<2?'start':`${t[i-2]}+${t[i-1]}`),steps:['The gaps repeat earlier terms, which hints at adding neighbours.',`Check: ${t[2]} = ${t[0]} + ${t[1]}, ${t[3]} = ${t[1]} + ${t[2]}.`,`Next: ${t[4]} + ${t[5]} = ${t[6]}.`],trap:'If the gaps look like the sequence itself shifted, it’s a Fibonacci-style sum.'})},
()=>{const a=ri(1,6),c=pick([1,-1,2,3]);const t=run(a,x=>2*x+c,6);
 return item(t,{rule:`Double, then ${c>0?'add':'subtract'} ${Math.abs(c)}.`,ops:t.slice(1).map(()=>`×2${sg(c)}`),steps:['Each term is roughly twice the last, but not exactly.',`Test 2 × previous: 2 × ${t[0]} = ${2*t[0]}, actual ${t[1]}: off by ${sg(c)} every time.`,`Next: 2 × ${t[4]} ${sg(c)} = ${t[5]}.`],trap:'When ratios are close to a whole number but not equal, look for “× then ±”.'})}
];
const med=[
()=>{const m=ri(3,8),k=ri(2,9),a=ri(2,9);const t=run(a,(x,i)=>i%2?x*m:x+k,7);
 return item(t,{rule:`Alternate ×${m} and +${k}.`,ops:t.slice(1).map((_,i)=>i%2?`+${k}`:`×${m}`),alts:[t[5]*m,t[6]+k],steps:['Big jumps alternate with small ones: two operations take turns.',`Small steps: ${t[1]} → ${t[2]} is +${k}. Big steps: ${t[0]} → ${t[1]} is ×${m}.`,`The last step shown was ×${m}, so next is +${k}: ${t[5]} + ${k} = ${t[6]}.`],trap:`Don’t fit one ratio to the big terms. ${t[5]*m} (multiplying again) is the usual wrong pick.`})},
()=>{for(let tries=0;tries<200;tries++){const top=pick([6,7]),mu=ri(1,6);const ops=[];for(let d=top;d>=1;d--)ops.push(d);
  for(let st=mu*60;st<4000;st+=mu*12){let x=st,good=true;const t=[x];ops.forEach((d,j)=>{if(!good)return;if(j%2===0){if(x%d){good=false;return}x/=d}else x*=d;t.push(x)});if(good&&t.length>=7){const tt=t.slice(0,7);const ol=ops.slice(0,6).map((d,j)=>(j%2?'×':'÷')+d);
   return item(tt,{rule:`Alternate dividing and multiplying by a falling counter.`,ops:ol,steps:['Terms go down, up, down: look at ratios, not gaps.',`${tt[0]} ÷ ${ops[0]} = ${tt[1]}, × ${ops[1]} = ${tt[2]}, ÷ ${ops[2]} = ${tt[3]}, …`,`The number counts down by one and the operation alternates, so the next step is ${ol[5]}: ${tt[5]} → ${tt[6]}.`],trap:'Guessing from only the last ratio gives a near miss; follow the whole counter.'})}}}
  return item([432,72,360,90,270,135,135],{rule:'÷6, ×5, ÷4, ×3, ÷2, ×1.',ops:['÷6','×5','÷4','×3','÷2','×1'],steps:['Ratios alternate ÷ and × with a falling counter.'],trap:''})},
()=>{const a=ri(10,40),b=ri(30,60),s=ri(1,3),k=ri(1,2);const A=run(a,(x,i)=>x+s+i,5),B=run(b,x=>x+k,5);const t=[];for(let i=0;i<4;i++){t.push(A[i],B[i])}t.length=7;t.push(B[3]);
 return item(t,{rule:'Two sequences interleaved.',rows:[{label:'Odd places',vals:A.slice(0,4),ops:diffs(A.slice(0,4)).map(sg)},{label:'Even places',vals:B.slice(0,4),ops:diffs(B.slice(0,4)).map(sg),ans:true}],alts:[A[3],A[4]],
  steps:['Neighbouring terms jump up and down, so split by position.',`Odd places: ${list(A.slice(0,4))} (gaps +${s+1}, +${s+2}, +${s+3}).`,`Even places: ${list(B.slice(0,3))} (gaps +${k}).`,`The 8th term is an even place: ${B[2]} + ${k} = ${B[3]}.`],trap:`Make sure you continue the right sub-sequence. ${A[3]} (the next odd-place term) is the trap answer.`})},
()=>{const k=pick([2,3]),a=ri(1,4),b=ri(2,30);const t=run(a,(x,i,t)=>i===1?b:t[i-1]+k*t[i-2],8);
 return item(t,{rule:`Each term = previous + ${k} × the one before.`,notes:t.map((x,i)=>i<2?'start':`${t[i-1]}+${k}×${t[i-2]}`),steps:['Neither gaps nor ratios settle, so try combining the previous two terms.',`Test: ${t[2]} = ${t[1]} + ${k} × ${t[0]} ✓, ${t[3]} = ${t[2]} + ${k} × ${t[1]} ✓.`,`Next: ${t[6]} + ${k} × ${t[5]} = ${t[7]}.`],trap:'Always verify a two-term rule on a second triple before trusting it.'})},
()=>{const n=ri(3,8),d=ri(2,6),q=ri(3,9),s1=ri(1,2),s2=s1+1;const t=[];let N=n,D=q;for(let i=0;i<7;i++){t.push([N,D]);N+=d;D+=i%2?s2:s1}
 return item(t,{rule:'Numerators and denominators follow separate rules.',rows:[{label:'Numerators',vals:t.map(x=>x[0]),ops:t.slice(1).map(()=>`+${d}`),ans:true},{label:'Denominators',vals:t.map(x=>x[1]),ops:t.slice(1).map((_,i)=>`+${i%2?s2:s1}`),ans:true}],
  steps:['Treat the tops and bottoms as two separate sequences.',`Numerators: ${list(t.slice(0,6).map(x=>x[0]))} (+${d} each).`,`Denominators: ${list(t.slice(0,6).map(x=>x[1]))} (alternating +${s1}, +${s2}).`,`Next: ${t[6][0]}/${t[6][1]}.`],trap:'Don’t simplify the fractions: the pattern lives in the raw numbers, and the options differ by 1 in either part.'})},
()=>{const a=ri(20,60),d=ri(10,30),n0=ri(30,50),nd=ri(-6,6)||3,d0=ri(3,6),dd=ri(1,4);const t=[];for(let i=0;i<3;i++){t.push(a+d*i,[n0+nd*i,d0+dd*i])}t.push(a+3*d);
 return item(t,{rule:'Whole numbers and fractions run side by side.',rows:[{label:'Whole numbers',vals:[a,a+d,a+2*d,a+3*d],ops:[`+${d}`,`+${d}`,`+${d}`],ans:true},{label:'Fractions',vals:[0,1,2].map(i=>[n0+nd*i,d0+dd*i]),ops:null}],alts:[n0+3*nd],
  steps:['Whole numbers and fractions alternate, so treat them as two sequences.',`Whole numbers: ${a}, ${a+d}, ${a+2*d} (+${d} each).`,`The next term is in a whole-number slot: ${a+2*d} + ${d} = ${a+3*d}.`],trap:'The fractions are a distraction for this question; the next slot is a whole number.'})},
()=>{const a=ri(2,20),d=ri(1,4),r=pick([2,3]);const t=run(a,(x,i)=>x+d*r**(i-1),7);const df=diffs(t);
 return item(t,{rule:`Differences multiply by ${r}.`,ops:df.map(sg),steps:[`Gaps: ${df.slice(0,5).map(sg).join(', ')}.`,`Each gap is ×${r} the last, so the next gap is +${df[5]}.`,`${t[5]} + ${df[5]} = ${t[6]}.`],trap:'Ratios of the terms look messy here; the clean pattern is in the gaps.'})},
()=>{const m=pick([2,3]),c=pick([-2,-1,1,2,3]),a=ri(2,6);const t=run(a,x=>m*x+c,7);
 return item(t,{rule:`×${m} then ${sg(c)}.`,ops:t.slice(1).map(()=>`×${m}${sg(c)}`),steps:[`Ratios are close to ${m}.`,`${m} × ${t[0]} = ${m*t[0]}, actual ${t[1]}: off by ${sg(c)}. Same for the next pair.`,`Next: ${m} × ${t[5]} ${sg(c)} = ${t[6]}.`],trap:'Near-integer ratios usually mean “multiply, then add a constant”.'})}
];
const hard=[
()=>{const a=ri(1,20),d=ri(1,4),e=ri(1,3),f2=ri(1,2);let diff=d,dd=e;const t=run(a,x=>{const y=x+diff;diff+=dd;dd+=f2;return y},7);const d1=diffs(t),d2=diffs(d1);
 return item(t,{rule:'Third-order differences are constant.',ops:d1.map(sg),steps:[`First gaps: ${d1.slice(0,5).join(', ')}.`,`Gaps of the gaps: ${d2.slice(0,4).join(', ')}; these grow by ${f2}.`,`So the next second gap is ${d2[4]}, the next first gap ${d1[4]} + ${d2[4]} = ${d1[5]}, and the next term ${t[5]} + ${d1[5]} = ${t[6]}.`],trap:'Keep differencing until a row is constant; then rebuild upward one row at a time.'})},
()=>{const a=ri(0,2),b=ri(1,3),c=ri(2,4);const t=run(a,(x,i,t)=>i===1?b:i===2?c:t[i-1]+t[i-2]+t[i-3],8);
 return item(t,{rule:'Each term is the sum of the previous three.',notes:t.map((x,i)=>i<3?'start':`${t[i-3]}+${t[i-2]}+${t[i-1]}`),steps:['Growth is Fibonacci-like but faster.',`Check: ${t[3]} = ${t[0]} + ${t[1]} + ${t[2]}, ${t[4]} = ${t[1]} + ${t[2]} + ${t[3]}.`,`Next: ${t[4]} + ${t[5]} + ${t[6]} = ${t[7]}.`],trap:'If adding two terms falls short, try three.'})},
()=>{const s=ri(1,6),a=ri(1,30);const t=run(a,(x,i)=>x+PRIMES[s+i-1],7);const df=diffs(t);
 return item(t,{rule:'Add consecutive primes.',ops:df.map(sg),steps:[`Gaps: ${df.slice(0,5).join(', ')}: consecutive primes.`,`The next prime is ${df[5]}.`,`${t[5]} + ${df[5]} = ${t[6]}.`],trap:'Gaps that are all odd and irregular are often primes; list them out.'})},
()=>{const s=ri(2,6);const t=Array.from({length:7},(_,i)=>{const n=s+i;return n*n+(n%2?-n:n)});
 return item(t,{rule:'n² + n for even n, n² − n for odd n.',notes:t.map((_,i)=>{const n=s+i;return `${n}²${n%2?'−':'+'}${n}`}),steps:['Each term sits near a perfect square: compare with n².',`Offsets alternate: ${[0,1,2].map(i=>{const n=s+i;return `${t[i]} = ${n}² ${n%2?'−':'+'} ${n}`}).join(', ')}.`,`Next n = ${s+6}: ${s+6}² ${(s+6)%2?'−':'+'} ${s+6} = ${t[6]}.`],trap:'Gaps alone look irregular here; anchor to the nearest square instead.'})},
()=>{const a=ri(2,9),b=ri(30,60),c=ri(5,20),dc=ri(2,5);const A=run(a,x=>x*2,3),B=run(b,x=>x-dc,3),Cc=run(c,x=>x+dc+1,3);const t=[];for(let i=0;i<3;i++)t.push(A[i],B[i],Cc[i]);t.length=7;t.push(B[2]);
 return item(t,{rule:'Three sequences interleaved.',rows:[{label:'Places 1, 4, 7',vals:A,ops:['×2','×2']},{label:'Places 2, 5, 8',vals:B,ops:[`−${dc}`,`−${dc}`],ans:true},{label:'Places 3, 6',vals:Cc.slice(0,2),ops:[`+${dc+1}`]}],alts:[Cc[2],A[2]+B[1]-B[0]],
  steps:['No two-way split works, so try every third term.',`Places 1, 4, 7: ${list(A)} (×2).`,`Places 2, 5: ${B[0]}, ${B[1]} (−${dc}).`,`Places 3, 6: ${Cc[0]}, ${Cc[1]} (+${dc+1}).`,`The 8th term continues places 2, 5: ${B[1]} − ${dc} = ${B[2]}.`],trap:`${Cc[2]} continues the wrong sub-sequence.`})},
()=>{const ds=n=>String(n).split('').reduce((a,b)=>a+ +b,0);const a=ri(11,49);const t=run(a,x=>x+ds(x),7);
 return item(t,{rule:'Add the digit sum of the previous term.',ops:t.slice(0,-1).map(x=>`+${ds(x)}`),steps:['The gaps are small and irregular: compare each with the digits of the term before it.',`${t[0]} → +${ds(t[0])} (${String(t[0]).split('').join('+')}), ${t[1]} → +${ds(t[1])}.`,`Next: ${t[5]} + ${ds(t[5])} = ${t[6]}.`],trap:'Irregular small gaps often come from digit sums or digit products.'})},
()=>{const k=pick([3,4]),a=ri(1,3),b=ri(2,6);const t=run(a,(x,i,t)=>i===1?b:k*t[i-1]-t[i-2],7);
 return item(t,{rule:`Each term = ${k} × previous − the one before.`,notes:t.map((x,i)=>i<2?'start':`${k}×${t[i-1]}−${t[i-2]}`),steps:[`Ratios approach about ${(t[6]/t[5]).toFixed(2)}, not a whole number.`,`Try ${k} × previous minus the one before: ${k} × ${t[2]} − ${t[1]} = ${t[3]} ✓.`,`Next: ${k} × ${t[5]} − ${t[4]} = ${t[6]}.`],trap:'A ratio that drifts toward an irrational number signals a two-term recurrence.'})},
()=>{const a=ri(1,3),b=ri(2,4);const F=run(a,(x,i,t)=>i===1?b:t[i-1]+t[i-2],7),s=ri(1,3);const t=F.map((n,i)=>[n,(s+i)**2]);
 return item(t,{rule:'Numerators add the previous two; denominators are squares.',rows:[{label:'Numerators',vals:F,ops:F.slice(1).map((_,i)=>i?`${F[i-1]}+${F[i]}`:''),ans:true},{label:'Denominators',vals:t.map(x=>x[1]),ops:t.slice(1).map((_,i)=>`${s+i+1}²`),ans:true}],
  steps:['Split the fractions into tops and bottoms.',`Numerators: ${list(F.slice(0,6))}: each is the sum of the previous two.`,`Denominators: ${list(t.slice(0,6).map(x=>x[1]))}: squares of ${s} to ${s+5}.`,`Next: (${F[4]} + ${F[5]}) / ${s+6}² = ${F[6]}/${(s+6)**2}.`],trap:'Two different rules can drive the two parts; solve them independently.'})},
()=>{const a=ri(1,30),s=ri(1,3);const t=run(a,(x,i)=>x+(s+i-1)**2,7);const df=diffs(t);
 return item(t,{rule:'Add consecutive squares.',ops:df.map(sg),steps:[`Gaps: ${df.slice(0,5).join(', ')}: perfect squares.`,`Next gap: ${s+5}² = ${df[5]}.`,`${t[5]} + ${df[5]} = ${t[6]}.`],trap:'Square gaps make second differences odd numbers; either view gets you there.'})},
()=>{const a=ri(3,9);const t=run(a,(x,i)=>i%2?x*2:x-(i/2),8);
 return item(t,{rule:'Alternate ×2 and subtract 1, 2, 3, …',ops:t.slice(1).map((_,i)=>i%2?`−${(i+1)/2}`:'×2'),steps:['The terms go up a lot, then down a little.',`Steps: ×2, −1, ×2, −2, ×2, −3: the subtraction grows by one each time.`,`The last shown step was −3, so next is ×2: ${t[6]} × 2 = ${t[7]}.`],trap:'Two interleaved operations with a growing constant: write the steps out explicitly.'})}
];
const SAMPLE=[
{terms:[432,72,360,90,270,135],next:135,opts:[132,135,144,128,140],ans:1,rule:'÷6, ×5, ÷4, ×3, ÷2, so next is ×1.',ops:['÷6','×5','÷4','×3','÷2','×1'],steps:['Terms go down, up, down: look at ratios.','432 ÷ 6 = 72, 72 × 5 = 360, 360 ÷ 4 = 90, 90 × 3 = 270, 270 ÷ 2 = 135.','The number counts down 6, 5, 4, 3, 2 and the operation alternates, so the next step is × 1: 135.'],trap:'It feels wrong for the sequence to repeat 135, which is why 132–144 are offered.'},
{terms:[6,48,54,432,438,3504],next:3510,opts:[3510,3511,3518,3517,3515],ans:0,rule:'Alternate ×8 and +6.',ops:['×8','+6','×8','+6','×8','+6'],steps:['Big jumps alternate with small ones.','6 × 8 = 48, 48 + 6 = 54, 54 × 8 = 432, 432 + 6 = 438, 438 × 8 = 3504.','The last step was × 8, so next is + 6: 3510.'],trap:'All five options are within 8 of each other; only exact arithmetic separates them.'},
{terms:[23,44,25,45,28,46,32],next:47,opts:[50,47,40,43,44],ans:1,rule:'Two interleaved sequences.',rows:[{label:'Odd places',vals:[23,25,28,32],ops:['+2','+3','+4']},{label:'Even places',vals:[44,45,46,47],ops:['+1','+1','+1'],ans:true}],steps:['Neighbours jump up and down, so split by position.','Odd places: 23, 25, 28, 32 (+2, +3, +4).','Even places: 44, 45, 46 (+1).','The 8th term is an even place: 47.'],trap:'37 would continue the odd places (+5); it isn’t offered, but 40 and 43 come from mixing the two.'},
{terms:[47,[45,5],72,[39,4],97,[43,11]],next:122,opts:[122,106,110,138,125],ans:0,rule:'Whole numbers rise by 25.',rows:[{label:'Whole numbers',vals:[47,72,97,122],ops:['+25','+25','+25'],ans:true}],steps:['Whole numbers and fractions alternate, and the next slot is a whole number.','47, 72, 97: each +25.','Next: 97 + 25 = 122.'],trap:'The fractions (45/5, 39/4, 43/11) don’t follow a clean rule; they are there to slow you down.'},
{terms:[[5,7],[10,8],[15,10],[20,11],[25,13],[30,14]],next:[35,16],opts:[[34,17],[36,16],[34,16],[35,16],[35,15]],ans:3,rule:'Numerators +5; denominators alternate +1, +2.',rows:[{label:'Numerators',vals:[5,10,15,20,25,30,35],ops:['+5','+5','+5','+5','+5','+5'],ans:true},{label:'Denominators',vals:[7,8,10,11,13,14,16],ops:['+1','+2','+1','+2','+1','+2'],ans:true}],steps:['Split tops and bottoms.','Numerators: 5, 10, 15, 20, 25, 30 → next 35.','Denominators: 7, 8, 10, 11, 13, 14 alternate +1, +2 → next 16.','Answer 35/16.'],trap:'The options differ by 1 in the top or bottom; check both parts.'},
{terms:[1,30,33,123,222,591,1257],next:3030,opts:[3021,3036,3039,3031,3030],ans:4,rule:'Each term = previous + 3 × the one before.',notes:['start','start','30+3×1','33+3×30','123+3×33','222+3×123','591+3×222','1257+3×591'],steps:['Gaps (29, 3, 90, 99, 369, 666) and ratios don’t settle, so combine earlier terms.','Test: 33 = 30 + 3 × 1, 123 = 33 + 3 × 30, 222 = 123 + 3 × 33.','Next: 1257 + 3 × 591 = 3030.'],trap:'All options sit within 20 of each other, so a near-miss rule won’t help.'}
];
function chainHTML(vals,ops,notes,ansLast){return `<div class="chain">${vals.map((x,i)=>`${i?(ops&&ops[i-1]!==undefined?`<span class="op">${ops[i-1]}</span>`:'<span class="c" style="color:var(--mute)">,</span>'):''}<span class="tm ${ansLast&&i===vals.length-1?'ans':''}">${show(x)}${notes?`<small>${notes[i]??''}</small>`:''}</span>`).join('')}</div>`}
const nOf=(arr,k)=>drawFrom([[arr,k]]).map(fn=>fn());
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
 review(it,r){
  const all=[...it.terms,it.next];
  const pic=it.rows?`<div class="seq" style="font-size:22px;padding:6px 0">${all.map(x=>`<span>${show(x)}</span>`).join('<span class="c">,</span>')}</div>${it.rows.map(rw=>`<div style="display:grid;grid-template-columns:minmax(0,9em) minmax(0,1fr);gap:8px;align-items:end"><span class="note">${rw.label}</span>${chainHTML(rw.vals,rw.ops,null,rw.ans)}</div>`).join('')}`
   :chainHTML(all,it.ops,it.notes,true);
  const chips=`<div class="ochips">${it.opts.map((o,k)=>`<span class="${k===it.ans?'c':k===r?'y':''}">${show(o)}${k===it.ans?' <small>correct</small>':k===r?' <small>yours</small>':''}</span>`).join('')}</div>`;
  const v=r===null||r===undefined?vbox('skip','<b>Not answered.</b> No points either way.'):r===it.ans?vbox('ok','<b>Correct.</b>'):vbox('bad',`<b>You picked ${txt(it.opts[r])}.</b> The rule is: ${it.rule}`);
  return `${pic}${chips}${v}${explain({steps:it.steps,trap:it.trap,fast:'Order of checks that clears most sequences: gaps → ratios → alternating steps → split odd/even places → previous-two-terms rules.'})}`},
 summary:it=>it.terms.map(txt).join(', ')+', ?',
 scoringNote:'Scored +1 correct, −1 wrong, 0 unanswered.'
});
window.__nl={easy,med,hard,SAMPLE};
})();
