/* ---------- Stage 4: Intervals ---------- */
(()=>{
const f=(x,d=3)=>(+x).toFixed(d);
function gridSVG(R,Cc,cells){const s=34,W=Cc*s,H=R*s;let g='';cells.forEach((k,i)=>{const x=(i%Cc)*s+s/2,y=Math.floor(i/Cc)*s+s/2;
 if(k===0)g+=`<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="currentColor" stroke-width="2"/>`;
 else if(k===1)g+=`<rect x="${x-10}" y="${y-10}" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"/>`;
 else g+=`<path d="M${x},${y-12}L${x+11},${y+9}L${x-11},${y+9}Z" fill="none" stroke="currentColor" stroke-width="2"/>`});
 return `<svg viewBox="-4 -4 ${W+8} ${H+8}" style="max-width:${Math.min(560,W+8)}px" role="img" aria-label="Grid of shapes">${g}</svg>`}
const SH=['circles','squares','triangles'];
function gridItem(R,Cc,nk,cells,t){const n=cells.filter(c=>c===t).length;const rows=Array.from({length:R},(_,r)=>cells.slice(r*Cc,r*Cc+Cc).filter(c=>c===t).length);const two=rows[0]+rows[1];
 return{q:`The grid ${nk===2?'mixes circles and squares':'mixes circles, squares and triangles'}. Estimate how many ${SH[t]} it contains.`,vis:gridSVG(R,Cc,cells),truth:n,
  expl:{steps:[`Count two rows: ${rows[0]} + ${rows[1]} = ${two}.`,`Scale to ${R} rows: ${two} × ${R/2} = ${two*R/2}.`,`Rows actually hold ${rows.join(', ')}, so the true total is ${n}.`,`An interval of about ± one row’s worth (± ${Math.round(Cc*n/(R*Cc))+1}) around your scaled count would have caught it.`],fast:'Sample two or three rows spread out (top, middle, bottom) rather than adjacent ones; it averages out clumps.',trap:'Counting every cell burns the clock. A sampled estimate with a modest interval scores better than a perfect count you don’t finish.'}}}
function grid(R,Cc,nk,bias){const cells=Array.from({length:R*Cc},()=>{const u=rnd();return nk===2?(u<bias?1:0):(u<bias?1:u<bias+(1-bias)/2?0:2)});const t=pick(nk===2?[1,0]:[1,0,2]);return gridItem(R,Cc,nk,cells,t)}
function dots(n){const W=520,H=260;const pts=Array.from({length:n},()=>[12+rnd()*(W-24),12+rnd()*(H-24)]);const q=[0,0,0,0];pts.forEach(([x,y])=>q[(x>W/2?1:0)+(y>H/2?2:0)]++);
 const g=pts.map(([x,y])=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="currentColor"/>`).join('');
 return{q:`Estimate how many dots are in the box.`,vis:`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Scatter of dots"><rect width="${W}" height="${H}" fill="none" stroke="currentColor" stroke-opacity=".2"/><line x1="${W/2}" x2="${W/2}" y1="0" y2="${H}" stroke="currentColor" stroke-opacity=".06"/><line y1="${H/2}" y2="${H/2}" x1="0" x2="${W}" stroke="currentColor" stroke-opacity=".06"/>${g}</svg>`,truth:n,
  expl:{steps:['Split the box into four quarters by eye.',`Quarter counts: top-left ${q[0]}, top-right ${q[1]}, bottom-left ${q[2]}, bottom-right ${q[3]}.`,`Counting one quarter and multiplying by 4 gives between ${4*Math.min(...q)} and ${4*Math.max(...q)}, depending on which quarter you pick.`,`True total: ${n}. That spread is why about ±20% is the right width here.`],fast:'Count one quarter, ×4, then set bounds at roughly −20% and +20%.',trap:'Random scatter clumps. Narrow bounds around a single-quarter count miss more often than you’d expect.'}}}
function series(){const a=ri(5,30),b=+(0.5+rnd()*2.5).toFixed(2),sig=b*ri(2,4),X=ri(26,40);const vals=Array.from({length:20},(_,i)=>{let z=0;for(let j=0;j<6;j++)z+=rnd();return a+b*(i+1)+(z-3)*Math.SQRT2*sig});
 const W=560,H=230,L=40,T=14,B=30,Rr=12,mx=Math.max(...vals,a+b*X),mn=Math.min(0,...vals),X1=i=>L+(i-1)/(X-1)*(W-L-Rr),Y=v=>T+(1-(v-mn)/(mx-mn))*(H-T-B);
 let g=`<line x1="${X1(20)}" x2="${X1(X)}" y1="${H-B}" y2="${H-B}" stroke="var(--red)" stroke-dasharray="4 4"/><text x="${X1(X)}" y="${H-B+20}" text-anchor="end" font-size="13" fill="var(--red)">x = ${X}</text>`;
 [1,10,20].forEach(i=>g+=`<text x="${X1(i)}" y="${H-B+20}" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity=".7">${i}</text>`);
 g+=vals.map((v,k)=>`<circle cx="${X1(k+1).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3.6" fill="currentColor"/>`).join('');
 [0,Math.round(mx/2),Math.round(mx)].forEach(v=>g+=`<text x="${L-6}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="currentColor" fill-opacity=".6">${v}</text>`);
 const tr=a+b*X,m1=avg(vals.slice(0,5)),m2=avg(vals.slice(15)),sl=(m2-m1)/15,est=m2+sl*(X-18);
 return{q:`The 20 points follow a straight-line trend plus noise. Estimate the value of the underlying trend line at x = ${X}.`,vis:`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Noisy series">${g}</svg>`,truth:+tr.toFixed(2),
  expl:{steps:[`Average the first five points (centre x = 3): about ${f(m1,1)}. Average the last five (centre x = 18): about ${f(m2,1)}.`,`Slope ≈ (${f(m2,1)} − ${f(m1,1)}) / 15 = ${f(sl,2)} per step.`,`Extend from x = 18 to x = ${X}: ${f(m2,1)} + ${f(sl,2)} × ${X-18} ≈ ${f(est,1)}.`,`The true trend is ${a} + ${b}·x, which gives ${f(tr,1)} at x = ${X}.`],fast:'Two group averages (start and end) give a slope that ignores single noisy points.',trap:'Extending from the very last point carries all of its noise forward; the further you extrapolate, the wider the interval should be.'}}}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const P=(q,v,expl)=>({q,truth:v,prob:true,expl});
const mult=(a,b)=>{const up=Math.ceil(b/10)*10,dn=Math.floor(b/10)*10,use=up-b<=b-dn?up:dn,diff=b-use;return{steps:[`Round one factor to a friendly number: ${b} ≈ ${use}.`,`${nf(a)} × ${use} = ${nf(a*use)}.`,`Correct for the ${Math.abs(diff)} you ${diff>0?'dropped':'added'}: ${nf(a)} × ${Math.abs(diff)} = ${nf(a*Math.abs(diff))}, so ${nf(a*use)} ${diff>0?'+':'−'} ${nf(a*Math.abs(diff))} = ${nf(a*b)}.`],fast:'With the correction this is exact, so a zero-width interval [x, x] scores 100%. If you only round, keep about ±3%.',trap:'Rounding both factors the same way compounds the error; round one up and one down, or correct afterwards.'}};
const atLeastSix=k=>{const q=(5/6)**k;return{steps:['At least one six = 1 − P(no sixes).',`P(no sixes) = (5/6)<sup>${k}</sup> = ${f(q,4)}.`,`Answer 1 − ${f(q,4)} = ${f(1-q,4)}.`],fast:'Know (5/6)<sup>k</sup>: 0.83, 0.69, 0.58, 0.48, 0.40, 0.33, 0.28, 0.23, 0.19 for k = 1 to 9.',trap:'k/6 overshoots and can pass 1.'}};
const growth=(a,r,n)=>{const g=(1+r)**(n-1),v=a*g;return{steps:[`Term ${n} = ${a} × ${f(1+r,3)}<sup>${n-1}</sup> (the first term has no growth yet, so ${n-1} steps).`,`${f(1+r,3)}<sup>${n-1}</sup> ≈ e<sup>${n-1} × ${f(Math.log(1+r),4)}</sup> = e<sup>${f((n-1)*Math.log(1+r),3)}</sup> ≈ ${f(g,3)}.`,`${a} × ${f(g,3)} = ${f(v,1)}.`],fast:`Rule of 72: ${f(r*100,1)}% doubles in about ${f(72/(r*100),1)} steps; ${n-1} steps is about ${f((n-1)/(72/(r*100)),2)} doublings.`,trap:`Off-by-one: term ${n} has ${n-1} growth steps, not ${n}.`}};
const easy=[
()=>{const k=ri(2,4);return P(`You roll ${k} fair six-sided dice. Estimate the probability that at least one die shows a six.`,1-(5/6)**k,atLeastSix(k))},
()=>grid(6,6,2,.3+rnd()*.4),
()=>{const a=ri(12,49),b=ri(3,9);return{q:`Without working it out exactly, estimate ${a} × ${b}.`,truth:a*b,expl:{steps:[`Split ${a} into tens and units: ${Math.floor(a/10)*10} × ${b} = ${Math.floor(a/10)*10*b}, ${a%10} × ${b} = ${(a%10)*b}.`,`Add: ${a*b}.`],fast:'Small products are quick to do exactly; then [x, x] scores 100%.',trap:'Don’t widen an interval around a value you can compute exactly.'}}},
()=>{const a=ri(100,400),p=ri(5,45);const base=a*10;return{q:`Estimate ${p}% of ${nf(base)}.`,truth:base*p/100,expl:{steps:[`10% of ${nf(base)} = ${nf(base/10)}; 1% = ${nf(base/100)}.`,`${p}% = ${Math.floor(p/10)} × ${nf(base/10)} + ${p%10} × ${nf(base/100)} = ${nf(base*p/100)}.`],fast:'Build any percentage from 10% and 1% pieces.',trap:'This is exact with a little arithmetic, so don’t give away score with a wide interval.'}}},
()=>{const a=ri(100,300),n=ri(4,6);const v=a*1.1**(n-1);return{q:`A sequence starts at ${a} and each term is 10% larger than the one before. Estimate term ${n}.`,truth:+v.toFixed(2),expl:growth(a,.1,n)}},
()=>{const t=ri(4,10),w=t<=7?t-1:13-t,v=w/36;return P(`Two fair dice are rolled. Estimate the probability that they sum to ${t}.`,v,{steps:[`Ways to make ${t}: 6 − |${t} − 7| = ${w}.`,`P = ${w}/36 = ${f(v,4)}.`],fast:'Exact in seconds, so a zero-width interval is safe.',trap:'Count ordered pairs; (3,4) and (4,3) are both outcomes.'})}
];
const med=[
()=>{const k=ri(5,9);return P(`You roll ${k} fair six-sided dice. Estimate the probability that at least one die shows a six.`,1-(5/6)**k,atLeastSix(k))},
()=>grid(8,8,2,.3+rnd()*.4),
()=>{const a=ri(41,98),b=ri(41,98);return{q:`Without working it out exactly, estimate ${a} × ${b}.`,truth:a*b,expl:mult(a,b)}},
()=>{const a=ri(120,400),r=ri(4,9),n=ri(10,16);const v=a*(1+r/100)**(n-1);return{q:`A sequence starts at ${a} and each term is ${r}% larger than the one before. Estimate the value of term ${n}.`,truth:+v.toFixed(2),expl:growth(a,r/100,n)}},
()=>({q:`Two fair dice are rolled. Estimate the expected value of the larger of the two numbers.`,truth:161/36,expl:{steps:['P(max = k) = (2k − 1)/36.','E[max] = (1×1 + 2×3 + 3×5 + 4×7 + 5×9 + 6×11)/36 = 161/36.','= 4.47.'],fast:'The max of two dice sits a bit under 4.5; the min sits a bit over 2.5 (91/36 ≈ 2.53).',trap:'It is not 3.5: the larger die is pulled upward.'}}),
()=>dots(ri(40,80))
];
const hard=[
()=>{const n=ri(10,20),k=ri(Math.round(n/2)-2,Math.round(n/2)+1),v=binomPMF(n,.5,k);const pk=1/Math.sqrt(Math.PI*n/2),z=(k-n/2)/Math.sqrt(n/4),ap=pk*Math.exp(-(z*z)/2);return P(`A fair coin is flipped ${n} times. Estimate the probability of exactly ${k} heads.`,v,{steps:[`Exact: C(${n},${k}) / 2<sup>${n}</sup> = ${C(n,k)}/${2**n} = ${f(v,4)}.`,`Quick approximation: the peak is about 1/√(πn/2) = ${f(pk,3)}.`,`${k} is ${f(Math.abs(z),2)} standard deviations from ${n/2}; multiply by e<sup>−z²/2</sup> = ${f(Math.exp(-(z*z)/2),3)} → ${f(ap,3)}.`],fast:'Peak ≈ 0.8/√n for a fair coin, shrinking by e<sup>−z²/2</sup> away from the middle.',trap:'The most likely count still has a small probability: it’s well under 0.25 for n above 10.'})},
()=>grid(10,10,3,.25+rnd()*.25),
()=>{const a=ri(110,990),b=ri(110,990);return{q:`Without working it out exactly, estimate ${a} × ${b}.`,truth:a*b,expl:mult(a,b)}},
()=>{const x=ri(1100,99000),s=Math.floor(Math.sqrt(x)),lo=s*s,hi=(s+1)**2,est=s+(x-lo)/(hi-lo);return{q:`Estimate √${nf(x)}.`,truth:+Math.sqrt(x).toFixed(3),expl:{steps:[`Bracket by perfect squares: ${s}² = ${nf(lo)} and ${s+1}² = ${nf(hi)}.`,`${nf(x)} is ${f((x-lo)/(hi-lo),2)} of the way between them.`,`Interpolate: ${s} + ${f((x-lo)/(hi-lo),2)} ≈ ${f(est,2)}. True √${nf(x)} = ${f(Math.sqrt(x),2)}.`],fast:'Once bracketed between n and n + 1, the answer is pinned to within 1, so a ±1% interval is safe.',trap:'Count the digits first: a 5-digit number has a 3-digit root.'}}},
()=>{const n=pick([4,5,6,8,10,12]);let H=0;const terms=[];for(let i=1;i<=n;i++){H+=1/i;terms.push(`${n}/${n-i+1}`)}return{q:`You roll a fair ${n}-sided die until every face has appeared at least once. Estimate the expected number of rolls.`,truth:+(n*H).toFixed(3),expl:{steps:[`When you have seen j faces, a new one comes with probability (${n} − j)/${n}, so it takes ${n}/(${n} − j) rolls on average.`,`Add the stages: ${terms.join(' + ')}.`,`= ${n} × H<sub>${n}</sub> = ${n} × ${f(H,3)} = ${f(n*H,2)}.`],fast:'n·H<sub>n</sub> ≈ n(ln n + 0.58). For a six-sided die it’s 14.7.',trap:'The last few faces take the longest; ignoring that underestimates badly.'}}},
()=>{const a=ri(150,800),r=ri(15,45)/1000,n=ri(20,40);const v=a*(1+r)**(n-1);return{q:`A sequence starts at ${a} and grows by ${f(r*100,1)}% each term. Estimate term ${n}.`,truth:+v.toFixed(2),expl:growth(a,r,n)}},
series,
()=>dots(ri(90,160)),
()=>{const n=pick([5,6,7,8]),t=ri(1,2);let s=0;for(let j=t;j<=n;j++)s+=binomPMF(n,1/6,j);return P(`${n} fair dice are rolled. Estimate the probability that at least ${t} of them show a six.`,s,{steps:[`P(0 sixes) = (5/6)<sup>${n}</sup> = ${f((5/6)**n,4)}.`,...(t>1?[`P(1 six) = ${n} × (1/6)(5/6)<sup>${n-1}</sup> = ${f(binomPMF(n,1/6,1),4)}.`]:[]),`P(at least ${t}) = 1 − ${t>1?`${f((5/6)**n,4)} − ${f(binomPMF(n,1/6,1),4)}`:f((5/6)**n,4)} = ${f(s,4)}.`],fast:'P(1) = P(0) × n/5 for six-sided dice.',trap:'“At least 2” removes both the 0 and the 1 cases.'})},
()=>{const a=ri(2000000,9000000),b=ri(120,980);const b2=Math.round(b/50)*50||b;return{q:`Estimate ${nf(a)} ÷ ${b}.`,truth:+(a/b).toFixed(3),expl:{steps:[`Round the divisor: ${b} ≈ ${b2}.`,`${nf(a)} ÷ ${b2} ≈ ${nf(Math.round(a/b2))}.`,`Correct: you divided by ${b2>b?'more':'less'} than ${b}, so the true answer is ${b2>b?'higher':'lower'} by about ${f(Math.abs(b2-b)/b*100,1)}%. True value ${nf(Math.round(a/b))}.`],fast:'A rounding error of x% in the divisor moves the answer by about x% the other way.',trap:'Lost zeros: check the order of magnitude (millions ÷ hundreds = tens of thousands).'}}}
];
const SAMPLE=[
 P('You roll 7 fair six-sided dice. Estimate the probability that at least one die shows a six.',1-(5/6)**7,atLeastSix(7)),
 withSeed(4421,()=>{const cells=Array.from({length:64},()=>rnd()<.45?1:0);return gridItem(8,8,2,cells,1)}),
 {q:'Without working it out exactly, estimate 62 × 67.',truth:4154,expl:{steps:['Midpoint trick: 62 × 67 = 64.5² − 2.5².','64.5² = 4,160.25 and 2.5² = 6.25.','4,160.25 − 6.25 = 4,154.'],fast:'Or 62 × 70 − 62 × 3 = 4,340 − 186 = 4,154. Exact, so [4154, 4154] scores 100%.',trap:'60 × 70 = 4,200 is a fine anchor, but a ±5% interval around it gives away score you could keep.'}},
 {q:'A sequence starts at 185 and each term is 7% larger than the one before: 185, 198, 212, and so on. Estimate the value of term 13.',truth:416.66,expl:growth(185,.07,13)}
];
SAMPLE[1].q='The grid mixes circles and squares. Estimate how many squares it contains.';
SAMPLE[1].note='Grid generated here; TraderMath’s sample uses its own grid.';
const sc=(t,r)=>{if(!r)return 0;const[lo,hi]=r;if(!(lo>0)||!(hi>=lo))return 0;return t>=lo-1e-9&&t<=hi+1e-9?lo/hi:0};
const nOf=(arr,k)=>drawFrom([[arr,k]]).map(fn=>fn());
const show=x=>Math.abs(x)<10?(+x.toFixed(4)).toString():nf(+x.toFixed(2));
function lineSVG(t,r){const lo=r?Math.min(r[0],t):t,hi=r?Math.max(r[1],t):t;let a=Math.min(lo,t*.85),b=Math.max(hi,t*1.15);if(r&&r[0]<=0)a=Math.min(a,0);const pad=(b-a)*.06||1;a-=pad;b+=pad;
 const W=560,L=10,Rr=10,X=v=>L+(v-a)/(b-a)*(W-L-Rr);const y=36;
 let g=`<line x1="${L}" x2="${W-Rr}" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity=".25"/>`;
 g+=`<rect x="${X(t/1.1)}" y="${y-7}" width="${X(t*1.1)-X(t/1.1)}" height="14" fill="var(--grn)" fill-opacity=".18" rx="3"/>`;
 if(r)g+=`<rect x="${X(r[0])}" y="${y-5}" width="${Math.max(2,X(r[1])-X(r[0]))}" height="10" fill="var(--blu)" rx="3"/><text x="${X(r[0])}" y="${y+26}" font-size="13" text-anchor="middle" fill="var(--blu)">${show(r[0])}</text><text x="${X(r[1])}" y="${y+26}" font-size="13" text-anchor="middle" fill="var(--blu)">${show(r[1])}</text>`;
 g+=`<line x1="${X(t)}" x2="${X(t)}" y1="${y-16}" y2="${y+12}" stroke="var(--red)" stroke-width="2.5"/><text x="${X(t)}" y="${y-20}" font-size="13" text-anchor="middle" fill="var(--red)" font-weight="600">true ${show(t)}</text>`;
 return `<div class="vis" style="padding:6px 12px"><svg viewBox="0 0 ${W} 72" role="img" aria-label="Your interval against the true value">${g}</svg><div class="note" style="display:flex;gap:14px;flex-wrap:wrap"><span><b style="color:var(--blu)">■</b> your interval</span><span><b style="color:var(--red)">|</b> true value</span><span><b style="color:var(--grn)">■</b> a ±10% band (scores 82%)</span></div></div>`}
TESTS.push({id:'iv',stage:4,name:'Intervals',skill:'Estimation with bounds',
 blurb:'Give a lower and an upper bound. You score lower ÷ upper if the true value is inside, zero if it is not, so width costs you and missing costs everything.',
 chips:['Lower and upper bound','45–60 s per question','Score = lower ÷ upper','15 min stage'],
 how:['Score per question = lower ÷ upper if the true value lies inside (endpoints count), otherwise 0. A lower bound of 0 always scores 0.','If you can compute the value exactly, a zero-width interval [x, x] scores 100%.','If you cannot, aim for an interval about ±10–20% wide; [40, 50] around 42 scores 80%, [30, 60] scores 50%.','When the clock ends, whatever is in the boxes is submitted.'],
 variants:{
  easy:{short:'6 questions · 60 s each',desc:'Small dice probabilities, a 6×6 grid, 2-digit × 1-digit products, percentages and short growth runs.',facts:[['6','questions'],['60 s','per question'],['lo ÷ hi','if contained']],timing:{mode:'perQ',sec:60}},
  sample:{short:'4 questions · 45 s each',desc:'The TraderMath free preview: a dice probability, a shape grid, 62 × 67 and a 7% growth sequence. The grid itself is generated here.',facts:[['4','questions'],['45 s','per question'],['lo ÷ hi','if contained']],timing:{mode:'perQ',sec:45}},
  hard:{short:'8 questions · 45 s each',desc:'Binomial probabilities, 10×10 three-shape grids, 3-digit products, square roots, coupon collector, long compounding, noisy trend lines and dense dot counts.',facts:[['8','questions'],['45 s','per question'],['lo ÷ hi','if contained']],timing:{mode:'perQ',sec:45}},
  full:{short:'15 questions · 12 min',desc:'Full-length mock at TraderMath’s full-test size: 15 questions in about 12 minutes, mixed difficulty.',facts:[['15','questions'],['48 s','per question'],['≈12 min','total']],timing:{mode:'perQ',sec:48}}},
 make(vk){if(vk==='sample')return SAMPLE.map(x=>({...x}));if(vk==='easy')return nOf(easy,6);if(vk==='hard')return nOf(hard,8);return shuffle([...nOf(easy,3),...nOf(med,6),...nOf(hard,6)])},
 view(it,ctx){
  ctx.el.innerHTML=`${it.vis?`<div class="vis">${it.vis}</div>`:''}<div class="qtext">${it.q}</div><div class="qnote">${it.prob?'Give a lower and an upper bound for this probability (0 to 1).':'Give a lower and an upper bound.'}${it.note?' '+it.note:''}</div>
  <div class="ivin"><div><label for="lo">Lower bound</label><input id="lo" inputmode="decimal" autocomplete="off"></div><span class="to">to</span><div><label for="hi">Upper bound</label><input id="hi" inputmode="decimal" autocomplete="off"></div></div><div class="ivw" id="w"></div>
  <div class="acts"><button class="btn pri" id="sub">Submit</button><button class="btn ghost" id="skip">${ctx.skipLabel}</button><span class="sp"></span><span class="note">Tab between boxes, Enter submits</span></div>`;
  const lo=$('#lo',ctx.el),hi=$('#hi',ctx.el),w=$('#w',ctx.el);
  const val=()=>{const a=parseFloat(lo.value.replace(/,/g,'')),b=parseFloat(hi.value.replace(/,/g,''));return[a,b]};
  const upd=()=>{const[a,b]=val();if(a>0&&b>=a)w.textContent=`If it contains the answer this scores ${(a/b*100).toFixed(0)}%`;else if(Number.isFinite(a)&&Number.isFinite(b))w.textContent=a<=0?'A lower bound of 0 or less scores 0':'Upper bound must be at least the lower bound';else w.textContent=''};
  lo.oninput=hi.oninput=upd;lo.focus();
  const go=()=>{const[a,b]=val();if(!(Number.isFinite(a)&&Number.isFinite(b))||b<a){w.textContent='Enter both bounds, upper ≥ lower';return}ctx.submit([a,b])};
  $('#sub',ctx.el).onclick=go;$('#skip',ctx.el).onclick=()=>ctx.skip();
  const k=e=>{if(e.key==='Enter'){e.preventDefault();if(e.target===lo&&!hi.value)hi.focus();else go()}};k.inputs=true;ctx.key(k);
  ctx.onTimeout=()=>{const[a,b]=val();return Number.isFinite(a)&&Number.isFinite(b)&&b>=a?[a,b]:null};
 },
 grade(it,r){if(!r)return{pts:0,max:1,ok:null,label:'0%'};const s=sc(it.truth,r);return{pts:s,max:1,ok:s>0,label:Math.round(s*100)+'%'}},
 review(it,r){const t=it.truth,s=sc(t,r);
  let v;if(!r)v=vbox('skip','<b>Skipped.</b> Scores 0. Even a wide interval that contains the answer scores something, so always submit.');
  else if(r[0]<=0)v=vbox('bad','<b>Scored 0.</b> A lower bound of 0 or below always scores 0, even when it contains the answer.');
  else if(s===0)v=vbox('bad',`<b>Missed: scored 0.</b> The true value ${show(t)} is ${t<r[0]?'below your lower bound':'above your upper bound'} by ${f(Math.abs((t<r[0]?r[0]:r[1])-t)/t*100,1)}%.`);
  else{const wid=(r[1]/r[0]-1)*100;const cen=Math.sqrt(r[0]*r[1]);v=vbox('ok',`<b>Contained: scored ${Math.round(s*100)}%.</b> Your upper bound was ${f(wid,0)}% above your lower bound. ${s<.8?`A ±10% band around the truth would have scored 82%${Math.abs(cen-t)/t<.1?', and your centre was already that close':''}.`:'Tight work.'}`)}
  const widths=`<table class="wk" style="max-width:520px"><thead><tr><th>Interval around the true value</th><th>±2%</th><th>±5%</th><th>±10%</th><th>±20%</th><th>±50%</th></tr></thead><tbody><tr><td>Score if it contains it</td>${[.02,.05,.1,.2,.5].map(w=>`<td>${Math.round((1-w)/(1+w)*100)}%</td>`).join('')}</tr></tbody></table>`;
  return `${it.vis?`<div class="vis">${it.vis}</div>`:''}<div style="font-size:15px">${it.q}</div>${lineSVG(t,r)}<dl class="kv"><dt>Your interval</dt><dd>${r?`[${show(r[0])}, ${show(r[1])}]`:'Skipped'}</dd><dt>True value</dt><dd>${show(t)}</dd></dl>${v}${explain({...it.expl,extra:`<h4>What width costs</h4><div style="overflow-x:auto">${widths}</div>`})}`},
 summary:it=>esc(strip(it.q)),
 fmtScore:(p,m)=>`${Math.round(p/m*100)}%`,scoreValue:(p,m)=>p/m,fmtBest:b=>b.score,
 verdict:(p,m)=>p/m>=.7?'Tight and accurate':p/m>=.45?'Good coverage, tighten up':'Too many misses or wide bounds',
 scoringNote:'Average of lower ÷ upper across questions, 0 for any miss.'
});
window.__iv={easy,med,hard,SAMPLE,sc};
})();
