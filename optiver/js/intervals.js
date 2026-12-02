/* ---------- Stage 4: Intervals ---------- */
(()=>{
function gridSVG(R,Cc,kinds,cells){const s=34,W=Cc*s,H=R*s;let g='';cells.forEach((k,i)=>{const x=(i%Cc)*s+s/2,y=Math.floor(i/Cc)*s+s/2;
 if(k===0)g+=`<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="currentColor" stroke-width="2"/>`;
 else if(k===1)g+=`<rect x="${x-10}" y="${y-10}" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"/>`;
 else g+=`<path d="M${x},${y-12}L${x+11},${y+9}L${x-11},${y+9}Z" fill="none" stroke="currentColor" stroke-width="2"/>`});
 return `<svg viewBox="-4 -4 ${W+8} ${H+8}" style="max-width:${Math.min(560,W+8)}px" role="img" aria-label="Grid of shapes">${g}</svg>`}
const SH=['circles','squares','triangles'];
function grid(R,Cc,nk,bias){const cells=Array.from({length:R*Cc},()=>{const u=rnd();return nk===2?(u<bias?1:0):(u<bias?1:u<bias+(1-bias)/2?0:2)});const t=pick(nk===2?[1,0]:[1,0,2]);const n=cells.filter(c=>c===t).length;
 return{q:`The grid ${nk===2?'mixes circles and squares':'mixes circles, squares and triangles'}. Estimate how many ${SH[t]} it contains.`,vis:gridSVG(R,Cc,nk,cells),truth:n,expl:`There are ${n} ${SH[t]} out of ${R*Cc} cells. Fast method: count one or two rows, scale by the number of rows, then widen the interval by about one row's worth either side.`}}
function dots(n){let g='';const W=520,H=260;for(let i=0;i<n;i++){g+=`<circle cx="${(12+rnd()*(W-24)).toFixed(1)}" cy="${(12+rnd()*(H-24)).toFixed(1)}" r="4.5" fill="currentColor"/>`}return{q:`Estimate how many dots are in the box.`,vis:`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Scatter of dots"><rect width="${W}" height="${H}" fill="none" stroke="currentColor" stroke-opacity=".2"/>${g}</svg>`,truth:n,expl:`There are ${n} dots. Split the box into quarters, count one, multiply by four, and keep the interval at about ±20%.`}}
function series(){const a=ri(5,30),b=+(0.5+rnd()*2.5).toFixed(2),sig=b*ri(2,4),X=ri(26,40);const vals=Array.from({length:20},(_,i)=>{let z=0;for(let j=0;j<6;j++)z+=rnd();return a+b*(i+1)+(z-3)*Math.SQRT2*sig});
 const W=560,H=230,L=40,T=14,B=30,Rr=12,mx=Math.max(...vals,a+b*X),mn=Math.min(0,...vals),X1=i=>L+(i-1)/(X-1)*(W-L-Rr),Y=v=>T+(1-(v-mn)/(mx-mn))*(H-T-B);
 let g=`<line x1="${X1(20)}" x2="${X1(X)}" y1="${H-B}" y2="${H-B}" stroke="var(--red)" stroke-dasharray="4 4"/><text x="${X1(X)}" y="${H-B+20}" text-anchor="end" font-size="13" fill="var(--red)">x = ${X}</text>`;
 [1,10,20].forEach(i=>g+=`<text x="${X1(i)}" y="${H-B+20}" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity=".7">${i}</text>`);
 g+=vals.map((v,k)=>`<circle cx="${X1(k+1).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3.6" fill="currentColor"/>`).join('');
 [0,Math.round(mx/2),Math.round(mx)].forEach(v=>g+=`<text x="${L-6}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="currentColor" fill-opacity=".6">${v}</text>`);
 const tr=a+b*X;return{q:`The 20 points follow a straight-line trend plus noise. Estimate the value of the underlying trend line at x = ${X}.`,vis:`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Noisy series">${g}</svg>`,truth:+tr.toFixed(2),expl:`The trend is ${a} + ${b}·x, so at x = ${X} it is ${tr.toFixed(1)}. Fit the line through the middle of the cloud, not through the last point; noise at the end is the trap.`}}
const P=(q,v,expl)=>({q,truth:v,prob:true,expl});
const easy=[
()=>{const k=ri(2,4),v=1-(5/6)**k;return P(`You roll ${k} fair six-sided dice. Estimate the probability that at least one die shows a six.`,v,`1 − (5/6)<sup>${k}</sup> = ${v.toFixed(4)}.`)},
()=>grid(6,6,2,.3+rnd()*.4),
()=>{const a=ri(12,49),b=ri(3,9);return{q:`Without working it out exactly, estimate ${a} × ${b}.`,truth:a*b,expl:`${a} × ${b} = ${a*b}.`}},
()=>{const a=ri(100,400),p=ri(5,45);return{q:`Estimate ${p}% of ${nf(a*10)}.`,truth:a*10*p/100,expl:`${p}% of ${nf(a*10)} = ${nf(a*10*p/100)}.`}},
()=>{const a=ri(100,300),n=ri(4,6);const v=a*1.1**(n-1);return{q:`A sequence starts at ${a} and each term is 10% larger than the one before. Estimate term ${n}.`,truth:+v.toFixed(2),expl:`${a} × 1.1<sup>${n-1}</sup> = ${v.toFixed(1)}.`}},
()=>{const t=ri(4,10),v=(t<=7?t-1:13-t)/36;return P(`Two fair dice are rolled. Estimate the probability that they sum to ${t}.`,v,`${Math.round(v*36)} of 36 outcomes: ${v.toFixed(4)}.`)}
];
const med=[
()=>{const k=ri(5,9),v=1-(5/6)**k;return P(`You roll ${k} fair six-sided dice. Estimate the probability that at least one die shows a six.`,v,`1 − (5/6)<sup>${k}</sup> = ${v.toFixed(4)}.`)},
()=>grid(8,8,2,.3+rnd()*.4),
()=>{const a=ri(41,98),b=ri(41,98);return{q:`Without working it out exactly, estimate ${a} × ${b}.`,truth:a*b,expl:`${a} × ${b} = ${nf(a*b)}. Round one factor up and one down to stay close.`}},
()=>{const a=ri(120,400),r=ri(4,9),n=ri(10,16);const v=a*(1+r/100)**(n-1);return{q:`A sequence starts at ${a} and each term is ${r}% larger than the one before. Estimate the value of term ${n}.`,truth:+v.toFixed(2),expl:`${a} × ${(1+r/100).toFixed(2)}<sup>${n-1}</sup> = ${v.toFixed(1)}. Rule of 72: ${r}% doubles in about ${(72/r).toFixed(1)} steps.`}},
()=>{const v=161/36;return{q:`Two fair dice are rolled. Estimate the expected value of the larger of the two numbers.`,truth:v,expl:`E[max] = Σ k·(2k−1)/36 = 161/36 ≈ 4.47.`}},
()=>dots(ri(40,80))
];
const hard=[
()=>{const n=ri(10,20),k=ri(Math.round(n/2)-2,Math.round(n/2)+1),v=binomPMF(n,.5,k);return P(`A fair coin is flipped ${n} times. Estimate the probability of exactly ${k} heads.`,v,`C(${n},${k}) / 2<sup>${n}</sup> = ${v.toFixed(4)}. Near the middle use 1/√(πn/2) ≈ ${(1/Math.sqrt(Math.PI*n/2)).toFixed(3)} and shrink for distance from n/2.`)},
()=>grid(10,10,3,.25+rnd()*.25),
()=>{const a=ri(110,990),b=ri(110,990);return{q:`Without working it out exactly, estimate ${a} × ${b}.`,truth:a*b,expl:`${a} × ${b} = ${nf(a*b)}.`}},
()=>{const x=ri(1100,99000);return{q:`Estimate √${nf(x)}.`,truth:+Math.sqrt(x).toFixed(3),expl:`√${nf(x)} = ${Math.sqrt(x).toFixed(2)}. Bracket between perfect squares, then interpolate.`}},
()=>{const n=pick([4,5,6,8,10,12]);let H=0;for(let i=1;i<=n;i++)H+=1/i;return{q:`You roll a fair ${n}-sided die until every face has appeared at least once. Estimate the expected number of rolls.`,truth:+(n*H).toFixed(3),expl:`Coupon collector: n·H<sub>n</sub> = ${n} × ${H.toFixed(3)} = ${(n*H).toFixed(2)}.`}},
()=>{const a=ri(150,800),r=+(1+ri(15,45)/1000).toFixed(3),n=ri(20,40);const v=a*r**(n-1);return{q:`A sequence starts at ${a} and grows by ${((r-1)*100).toFixed(1)}% each term. Estimate term ${n}.`,truth:+v.toFixed(2),expl:`${a} × ${r}<sup>${n-1}</sup> = ${v.toFixed(1)}. Use e<sup>${n-1}×${(r-1).toFixed(3)}</sup> ≈ e<sup>${((n-1)*(r-1)).toFixed(2)}</sup> as a check.`}},
series,
()=>dots(ri(90,160)),
()=>{const n=pick([5,6,7,8]),t=ri(1,2),v=(()=>{let s=0;for(let j=t;j<=n;j++)s+=binomPMF(n,1/6,j);return s})();return P(`${n} fair dice are rolled. Estimate the probability that at least ${t} of them show a six.`,v,`1 − Σ<sub>j&lt;${t}</sub> C(${n},j)(1/6)<sup>j</sup>(5/6)<sup>${n}−j</sup> = ${v.toFixed(4)}.`)},
()=>{const a=ri(2000000,9000000),b=ri(120,980);return{q:`Estimate ${nf(a)} ÷ ${b}.`,truth:+(a/b).toFixed(3),expl:`${nf(a)} ÷ ${b} = ${nf(Math.round(a/b))}.`}}
];
const SAMPLE=[
 P('You roll 7 fair six-sided dice. Estimate the probability that at least one die shows a six.',1-(5/6)**7,`1 − (5/6)<sup>7</sup> = 1 − 0.279 = 0.721.`),
 withSeed(4421,()=>grid(8,8,2,.45)),
 {q:'Without working it out exactly, estimate 62 × 67.',truth:4154,expl:'62 × 67 = 4,154. Quick bracket: 60 × 70 = 4,200, close to the answer.'},
 {q:'A sequence starts at 185 and each term is 7% larger than the one before: 185, 198, 212, and so on. Estimate the value of term 13.',truth:416.66,expl:'185 × 1.07<sup>12</sup> = 185 × 2.252 = 416.7. Rule of 72: 7% doubles in about 10 steps, so 12 steps is a bit over ×2.'}
];
SAMPLE[1].q='The grid mixes circles and squares. Estimate how many squares it contains.';
SAMPLE[1].note='Grid generated here; TraderMath’s sample uses its own grid.';
{const m=SAMPLE[1].vis.match(/<rect /g);SAMPLE[1].truth=m?m.length:0;SAMPLE[1].expl=`There are ${SAMPLE[1].truth} squares out of 64 cells. Count two rows, scale by four, and widen by about a row either side.`}
const sc=(t,r)=>{if(!r)return 0;const[lo,hi]=r;if(!(lo>0)||!(hi>=lo))return 0;return t>=lo-1e-9&&t<=hi+1e-9?lo/hi:0};
const nOf=(arr,k)=>drawFrom([[arr,k]]).map(f=>f());
const show=x=>Math.abs(x)<10?(+x.toFixed(4)).toString():nf(+x.toFixed(2));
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
 review(it,r){return `${it.vis?`<div class="vis">${it.vis}</div>`:''}<div style="font-size:15px">${it.q}</div><dl class="kv"><dt>Your interval</dt><dd>${r?`[${show(r[0])}, ${show(r[1])}] → ${Math.round(sc(it.truth,r)*100)}%`:'Skipped'}</dd><dt>True value</dt><dd>${show(it.truth)}</dd></dl><div class="expl">${it.expl}</div>`},
 summary:it=>esc(strip(it.q)),
 fmtScore:(p,m)=>`${Math.round(p/m*100)}%`,scoreValue:(p,m)=>p/m,fmtBest:b=>b.score,
 verdict:(p,m)=>p/m>=.7?'Tight and accurate':p/m>=.45?'Good coverage, tighten up':'Too many misses or wide bounds',
 scoringNote:'Average of lower ÷ upper across questions, 0 for any miss.'
});
window.__iv={easy,med,hard,SAMPLE,sc};
})();
