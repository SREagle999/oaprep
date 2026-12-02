/* ---------- Stage 3: Likelihood-list ---------- */
(()=>{
/* graph templates: nodes in a 640x300 box; edges [from,to,bend] */
const G=[
 {n:{A:[70,150],B:[210,62],C:[210,238],E:[365,268],F:[440,150],D:[580,150]},e:[['A','B'],['A','C'],['B','F'],['C','F'],['C','E'],['E','F'],['F','D'],['D','A',150]]},
 {n:{A:[80,150],B:[250,60],C:[250,240],D:[420,150],E:[570,150]},e:[['A','B'],['A','C'],['B','D'],['C','D'],['C','B'],['D','E'],['E','A',150],['D','C',20]]},
 {n:{A:[80,150],B:[240,150],C:[400,150],D:[560,150]},e:[['A','B',18],['B','A',18],['B','C',18],['C','B',18],['C','D',18],['D','C',18]],periodic:2},
 {n:{A:[110,240],B:[320,55],C:[530,240],D:[320,175]},e:[['A','B'],['B','C'],['C','A'],['A','D'],['D','C'],['B','D']]},
 {n:{H:[320,150],P:[110,60],Q:[530,60],R:[110,240],S:[530,240]},e:[['H','P'],['H','Q'],['H','R'],['P','H',18],['H','P',18],['Q','S'],['S','H'],['R','S'],['P','Q']]},
 {n:{A:[90,150],B:[260,55],C:[430,55],D:[260,245],E:[430,245],F:[580,150]},e:[['A','B'],['B','C'],['C','F'],['F','A',-170],['A','D'],['D','E'],['E','F'],['B','E']]},
 {n:{A:[80,150],B:[250,60],C:[250,240],D:[420,60],E:[420,240]},e:[['A','B'],['A','C'],['B','D'],['C','D'],['C','E'],['D','A',196],['E','A',-196]],periodic:3}
];
function walk(T,start,N){const ids=Object.keys(T.n);const out={};ids.forEach(i=>out[i]=T.e.filter(e=>e[0]===i).map(e=>e[1]));let p={};ids.forEach(i=>p[i]=0);p[start]=1;for(let s=0;s<N;s++){const q={};ids.forEach(i=>q[i]=0);ids.forEach(i=>out[i].forEach(j=>q[j]+=p[i]/out[i].length));p=q}return p}
function graphSVG(T,map,start){
 const W=640,H=300,R=21;
 const P=id=>({x:T.n[id][0],y:T.n[id][1]});
 let minY=Infinity,maxY=-Infinity;Object.values(T.n).forEach(v=>{minY=Math.min(minY,v[1]-R-8);maxY=Math.max(maxY,v[1]+R+8)});
 const edges=T.e.map(([a,b,bend=0])=>{const p=P(a),q=P(b);const mx=(p.x+q.x)/2,my=(p.y+q.y)/2,dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy);const cx=mx-dy/L*bend,cy=my+dx/L*bend;
  const ay=.5*my+.5*cy;minY=Math.min(minY,ay-10);maxY=Math.max(maxY,ay+10);
  const tr=(a,b,r)=>{const vx=b.x-a.x,vy=b.y-a.y,l=Math.hypot(vx,vy)||1;return{x:a.x+vx/l*r,y:a.y+vy/l*r}};const c={x:cx,y:cy};const s=tr(p,c,R+2),e=tr(q,c,R+5);
  return `<path d="M${s.x.toFixed(1)},${s.y.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${e.x.toFixed(1)},${e.y.toFixed(1)}" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1.6" marker-end="url(#ah)"/>`}).join('');
 const nodes=Object.keys(T.n).map(id=>{const p=P(id);const st=id===start;return `<circle cx="${p.x}" cy="${p.y}" r="${R}" fill="${st?'var(--ink)':'var(--panel)'}" stroke="currentColor" stroke-opacity=".6"/><text x="${p.x}" y="${p.y+6}" text-anchor="middle" font-size="17" font-weight="600" fill="${st?'var(--panel)':'currentColor'}">${map[id]}</text>`}).join('');
 return `<svg viewBox="0 ${minY} ${W} ${maxY-minY}" role="img" aria-label="Directed graph of venues"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="currentColor" fill-opacity=".7"/></marker></defs>${edges}${nodes}</svg>`;
}
function pick3(cands,minGap,rel=.12){/* cands [{t,p}] -> 3 with clear gaps, or null */
 for(let k=0;k<200;k++){const s=shuffle(cands).slice(0,3);const so=s.slice().sort((a,b)=>b.p-a.p);if(so[0].p-so[1].p>=Math.max(minGap,so[0].p*rel)&&so[1].p-so[2].p>=Math.max(minGap,so[1].p*rel))return s}return null}
function mk(stem,vis,st,expl,orderBy='p'){const order=st.map((x,i)=>i).sort((a,b)=>st[b][orderBy]-st[a][orderBy]);return{stem,vis,st,order,expl}}
const f3=x=>x<1e-9?'0':x.toFixed(3);

function markov(N,wantPeriodic){
 for(let tries=0;tries<60;tries++){
  const pool=G.filter(g=>wantPeriodic===undefined||!!g.periodic===wantPeriodic);const T=pick(pool);const ids=Object.keys(T.n);
  const letters=shuffle(['A','B','C','D','E','F','G','K']).slice(0,ids.length).sort();const map={};shuffle(ids).forEach((id,i)=>map[id]=letters[i]);
  const start=pick(ids);const p=walk(T,start,N);
  const c=pick3(ids.map(id=>({t:`The order is at venue ${map[id]}.`,p:p[id],id})),N>10?.02:.04);if(!c)continue;
  const steps=N>10?`after ${N} seconds`:`after exactly ${N} seconds`;
  const per=T.periodic&&N>10?` Every cycle in this graph has a length divisible by ${T.periodic}, so the walk is periodic: after ${N} steps it can only sit in the class ${N%T.periodic} steps from the start, and some venues have probability exactly 0.`:'';
  const ex=N>10?`After ${N} steps the walk is ${T.periodic?'locked into its periodic class':'at (or extremely close to) its stationary distribution'}. Solve flow balance: each venue's weight equals the sum of incoming weight shares.${per} Probabilities: ${c.map(x=>`${map[x.id]} ${f3(x.p)}`).join(', ')}.`
   :`Enumerate paths of length ${N} from ${map[start]}, multiplying 1/(out-degree) at each step: ${c.map(x=>`${map[x.id]} ${f3(x.p)}`).join(', ')}.`;
  return mk(`An order-routing engine passes a child order around internal venues, shown as a directed graph. Every second the order moves along one outgoing arrow; where a venue has several outgoing arrows, the engine picks one uniformly at random.<br><br>The order is released at venue ${map[start]} (filled). Rank the following by how likely each is to be where the order sits ${steps}.`,graphSVG(T,map,start),c,ex);
 }
 return markov(N);
}

/* forecasting formulas over v1..v20 */
const Phi=x=>{const t=1/(1+.3275911*Math.abs(x)/Math.SQRT2),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-(x*x)/2);return x>=0?.5*(1+y):.5*(1-y)};
const PRED=[
 {h:fr('1·v<sub>1</sub> + 2·v<sub>2</sub> + ⋯ + 20·v<sub>20</sub>','1 + 2 + ⋯ + 20'),w:i=>i,n:'recency-weighted average'},
 {h:fr('20·v<sub>1</sub> + 19·v<sub>2</sub> + ⋯ + 1·v<sub>20</sub>','1 + 2 + ⋯ + 20'),w:i=>21-i,n:'early-weighted average'},
 {h:fr('v<sub>1</sub> + v<sub>2</sub> + ⋯ + v<sub>20</sub>','20'),w:()=>1,n:'plain average'},
 {h:'v<sub>20</sub>',w:i=>i===20?1:0,n:'last value'},
 {h:'v<sub>20</sub> + (v<sub>20</sub> − v<sub>19</sub>)',w:i=>i===20?2:i===19?-1:0,n:'last value plus last change'},
 {h:fr('v<sub>16</sub> + v<sub>17</sub> + ⋯ + v<sub>20</sub>','5'),w:i=>i>15?1:0,n:'average of the last five'}
];
function predStats(f,sig,P){let s=0;for(let i=1;i<=20;i++)s+=P.w(i);let m=0,v2=0;for(let i=1;i<=20;i++){const w=P.w(i)/s;m+=w*f(i);v2+=w*w}const bias=f(21)-m;return{bias,mse:bias*bias+sig*sig*(1+v2)}}
function chartSVG(vals,ylab){const W=600,H=250,L=48,Rr=16,T=16,B=40;const mx=Math.max(...vals),mn=Math.min(0,...vals);const step=mx>60?20:mx>30?10:5;const top=Math.ceil(mx/step)*step;const X=i=>L+(i-1)/(19)*(W-L-Rr),Y=v=>T+(1-(v-mn)/(top-mn))*(H-T-B);
 let g='';for(let v=Math.ceil(mn/step)*step;v<=top;v+=step)g+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" stroke-opacity=".12"/><text x="${L-8}" y="${Y(v)+5}" text-anchor="end" font-size="14" fill="currentColor" fill-opacity=".7">${v}</text>`;
 [1,5,10,15,20].forEach(i=>g+=`<text x="${X(i)}" y="${H-B+20}" text-anchor="middle" font-size="14" fill="currentColor" fill-opacity=".7">${i}</text>`);
 g+=`<text x="${W-Rr}" y="${H-4}" text-anchor="end" font-size="13" fill="currentColor" fill-opacity=".7">Session</text><text x="${L}" y="11" font-size="13" fill="currentColor" fill-opacity=".7">${ylab}</text>`;
 const d=vals.map((v,k)=>`${k?'L':'M'}${X(k+1).toFixed(1)},${Y(v).toFixed(1)}`).join('');
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart of 20 readings">${g}<path d="${d}" fill="none" stroke="var(--red)" stroke-width="2.2"/>${vals.map((v,k)=>`<circle cx="${X(k+1).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3.4" fill="currentColor"/>`).join('')}</svg>`}
function forecast(){
 const S=[
  ()=>{const Lv=ri(30,45),s=ri(5,12),r=.8+rnd()*.07;return{f:i=>Lv-(Lv-s)*r**(i-1),sig:.25,d:'rises quickly and then flattens out'}},
  ()=>{const a=ri(2,10),b=1+rnd()*1.5;return{f:i=>a+b*i,sig:.3,d:'climbs at a steady rate'}},
  ()=>{const mu=ri(20,40);return{f:()=>mu,sig:3,d:'moves around a constant level with independent noise'}},
  ()=>{const a=ri(3,8),c=.6+rnd()*.6;return{f:i=>a+c*1.15**i,sig:.25,d:'accelerates upward'}}
 ];
 for(let k=0;k<80;k++){const sc=pick(S)();const st=PRED.map(P=>({t:P.h,n:P.n,...predStats(sc.f,sc.sig,P)}));
  const c=(()=>{for(let j=0;j<200;j++){const s=shuffle(st).slice(0,3);const so=s.slice().sort((a,b)=>a.mse-b.mse);if(so[1].mse>=so[0].mse*1.6&&so[2].mse>=so[1].mse*1.6)return s}return null})();if(!c)continue;
  const vals=Array.from({length:20},(_,i)=>{let z=0;for(let j=0;j<6;j++)z+=rnd();return +(sc.f(i+1)+(z-3)*Math.SQRT2*sc.sig).toFixed(2)});
  c.forEach(x=>x.p=-x.mse);
  return mk(`A desk marks its cumulative P&amp;L (in $000s) at the end of each of 20 sessions, v<sub>1</sub>, …, v<sub>20</sub>. The series ${sc.d}.<br><br>Rank these three forecasts of v<sub>21</sub> from most to least likely to land close to the actual value.`,chartSVG(vals,'Cumulative P&L ($000s)'),c,
   `Think of each forecast as a weighted average and ask where its weight sits relative to the trend. Expected squared error (bias² + noise): ${c.map(x=>`${x.n} ${x.mse.toFixed(2)}`).join(', ')}. ${sc.sig>1?'With pure noise, averaging many points wins and extrapolating the last change doubles the noise.':'With a smooth trend, weight on recent points (or extrapolating the last change) tracks the level; weight on early points drags the forecast back.'}`);
 }
 return markov(100,false)}

function table(){
 const cls=['North','South','East'];const bands=['Below 50','50–69','70–84','85+'];
 const rows=cls.map(()=>{const sk=rnd()*2-1;return bands.map((_,j)=>Math.max(1,Math.round(ri(4,14)+sk*(j-1.5)*ri(1,4))))});
 const tot=bands.map((_,j)=>rows.reduce((a,r)=>a+r[j],0)),N=tot.reduce((a,b)=>a+b,0);
 const cand=[];const sets=[[0],[3],[2,3],[1,2],[0,1],[1,2,3]],sn=['scored below 50','scored 85 or more','scored 70 or more','scored between 50 and 84','scored below 70','scored 50 or more'];
 cls.forEach((c,i)=>sets.forEach((s,k)=>{const n=s.reduce((a,j)=>a+rows[i][j],0),d=rows[i].reduce((a,b)=>a+b,0);cand.push({t:`A randomly chosen student from ${c} ${sn[k]}.`,p:n/d,w:`${n}/${d}`})}));
 sets.forEach((s,k)=>{const n=s.reduce((a,j)=>a+tot[j],0);cand.push({t:`A randomly chosen student from the whole year ${sn[k]}.`,p:n/N,w:`${n}/${N}`})});
 const c=pick3(cand,.04,.1);if(!c)return table();
 const vis=`<table class="dt"><thead><tr><th>Class</th>${bands.map(b=>`<th>${b}</th>`).join('')}<th>Total</th></tr></thead><tbody>${cls.map((c,i)=>`<tr><td>${c}</td>${rows[i].map(x=>`<td>${x}</td>`).join('')}<td>${rows[i].reduce((a,b)=>a+b,0)}</td></tr>`).join('')}<tr><td><b>All</b></td>${tot.map(x=>`<td><b>${x}</b></td>`).join('')}<td><b>${N}</b></td></tr></tbody></table>`;
 return mk(`The table shows exam results for three classes, by score band. Rank the statements from most to least likely.`,vis,c,`Each is a count over the right denominator: ${c.map(x=>`${x.w} = ${x.p.toFixed(3)}`).join('; ')}. Watch the denominator: a class row, or the whole year.`);
}
function conj(hard){
 const a=ri(30,90),b=ri(15,70),cc=ri(10,60),d=ri(10,50);/* P&C, P only, C only, neither */const N=a+b+cc+d;
 const cand=[{t:'A randomly chosen trader uses Python.',p:(a+b)/N,w:`${a+b}/${N}`},{t:'A randomly chosen trader uses C++.',p:(a+cc)/N,w:`${a+cc}/${N}`},{t:'A randomly chosen trader uses both Python and C++.',p:a/N,w:`${a}/${N}`},{t:'A randomly chosen trader uses neither language.',p:d/N,w:`${d}/${N}`},{t:'A randomly chosen trader uses exactly one of the two.',p:(b+cc)/N,w:`${b+cc}/${N}`}];
 if(hard)cand.push({t:'A randomly chosen Python user also uses C++.',p:a/(a+b),w:`${a}/${a+b}`},{t:'A randomly chosen C++ user does not use Python.',p:cc/(a+cc),w:`${cc}/${a+cc}`},{t:'A trader who uses at least one language uses both.',p:a/(a+b+cc),w:`${a}/${a+b+cc}`});
 const c=pick3(cand,hard?.03:.05,.1);if(!c)return conj(hard);
 const vis=`<table class="dt"><thead><tr><th>${N} traders</th><th>Use C++</th><th>No C++</th></tr></thead><tbody><tr><td>Use Python</td><td>${a}</td><td>${b}</td></tr><tr><td>No Python</td><td>${cc}</td><td>${d}</td></tr></tbody></table>`;
 return mk(`A survey of a trading floor records who uses Python and who uses C++. Rank the statements from most to least likely.`,vis,c,`${c.map(x=>`${x.w} = ${x.p.toFixed(3)}`).join('; ')}. A conjunction (“both”) can never beat either of its parts, but a conditional (“given…”) changes the denominator and can.`);
}
function dice(hard){
 const cand=[];const atl=(n,k)=>{let s=0;for(let j=0;j<k;j++)s+=binomPMF(n,1/6,j);return 1-s};
 for(let k=1;k<=6;k++)cand.push({t:`At least one six in ${k} roll${k>1?'s':''} of a fair die.`,p:1-(5/6)**k});
 cand.push({t:'At least two sixes in 12 rolls of a fair die.',p:atl(12,2)},{t:'At least three sixes in 18 rolls of a fair die.',p:atl(18,3)},{t:'At least one double six in 24 rolls of a pair of dice.',p:1-(35/36)**24},{t:'Three dice all show different numbers.',p:120/216},{t:'Two cards dealt from a deck share a suit.',p:12/51},{t:'Ten fair coin flips give exactly 5 heads.',p:C(10,5)/1024},{t:'Ten fair coin flips give at least 7 heads.',p:(C(10,7)+C(10,8)+C(10,9)+1)/1024},{t:'Two dice sum to 7.',p:1/6},{t:'Two dice sum to 8 or more.',p:15/36},{t:'Four dice include at least one pair of equal numbers.',p:1-360/1296},{t:'In a room of 23 people, two share a birthday.',p:.507},{t:'In a room of 30 people, someone shares your birthday.',p:1-(364/365)**29});
 const c=hard?(rnd()<.5?[cand[5],cand[6],cand[7]]:pick3(cand,.015,.03)):pick3(cand,.08,.18);
 return mk(`Rank the following events from most to least likely.`,'',c,`${c.map(x=>`${strip(x.t)} ${x.p.toFixed(3)}`).join('; ')}. ${hard?'Newton–Pepys: more sixes needed from proportionally more rolls is less likely, because the spread grows slower than the mean.':''}`);
}

const SAMPLE=[
 (()=>{const T=G[0];const map={A:'A',B:'B',C:'C',D:'D',E:'E',F:'F'};const p=walk(T,'A',100);const st=[{t:'The order is at venue E.',p:p.E},{t:'The order is at venue B.',p:p.B},{t:'The order is at venue D.',p:p.D}];
  return mk(`An order-routing engine passes a child order around a network of internal venues, shown below as a directed graph. Every second the order moves along one outgoing arrow to a new venue; where a venue has several outgoing arrows the engine picks one of them uniformly at random.<br><br>The order is released at venue A. Rank the following in order of how likely each is to be where the order sits after 100 seconds.`,graphSVG(T,map,'A'),st,
  `Cycles A→B→F→D→A and A→C→F→D→A have length 4 and A→C→E→F→D→A has length 5, so the chain is aperiodic and after 100 steps sits at its stationary distribution. Balance: D = F = A, B = C = A/2, E = C/2 = A/4. Normalised: D ≈ ${p.D.toFixed(3)}, B ≈ ${p.B.toFixed(3)}, E ≈ ${p.E.toFixed(3)}. The displayed order is exactly reversed.`)})(),
 (()=>{const f=i=>35.3-25.5*.84**(i-1);const vals=Array.from({length:20},(_,i)=>+f(i+1).toFixed(2));const st=[PRED[0],PRED[1],PRED[2]].map(P=>({t:P.h,n:P.n,...predStats(f,.2,P)}));st.forEach(x=>x.p=-x.mse);
  return mk(`A desk's cumulative profit for the quarter (in thousands of dollars) is marked at the end of each of 20 consecutive sessions. Call the 20 readings v<sub>1</sub>, v<sub>2</sub>, …, v<sub>20</sub>, so that v<sub>1</sub> is the profit after the first session and v<sub>20</sub> the profit after the twentieth.<br><br>A quant proposes three formulas for predicting v<sub>21</sub>, the cumulative profit after session 21. Rank them in order of how likely each is to land within $1,000 of the actual value.`,chartSVG(vals,'Cumulative profit ($000s)'),st,
  `The curve has flattened near 35, so v<sub>21</sub> ≈ 35. Weighting recent readings gives about ${(f(21)-st[0].bias).toFixed(1)}, the plain average about ${(f(21)-st[2].bias).toFixed(1)}, and weighting early readings about ${(f(21)-st[1].bias).toFixed(1)}. Order: recency-weighted, plain average, early-weighted. (Chart redrawn from the TraderMath sample.)`)})()
];

const E=()=>pick([()=>markov(ri(2,3)),table,()=>conj(false),()=>dice(false)])();
const Hd=()=>pick([()=>markov(pick([99,100,101]),true),()=>markov(100,false),forecast,()=>dice(true),()=>conj(true)])();
TESTS.push({id:'ll',stage:3,name:'Likelihood-list',skill:'Ranking outcomes',
 blurb:'Three statements, one chart, table or scenario. Put them in order from most to least likely. Only the exact order scores.',
 chips:['Rank 3 statements','90 s per question','1 point, exact order only','Auto-submits at 0:00'],
 how:['Drag the statements into order, or use the arrow buttons. A focused row also moves with the ↑ and ↓ keys.','When the clock hits zero the current order is submitted, so set your best guess early.','Only the exact order of all three scores 1 point; there is no partial credit.','Look for the trap: a conjunction that cannot beat its parts, a periodic chain with a zero, a denominator that changes.'],
 variants:{
  easy:{short:'5 questions · direct counts',desc:'Short walks on a graph, score tables, a two-way survey table and dice events with wide gaps between the three probabilities.',facts:[['5','questions'],['90 s','per question'],['1 pt','exact order only']],timing:{mode:'perQ',sec:90}},
  sample:{short:'2 questions · fixed set',desc:'The TraderMath free preview: a Markov chain on a venue graph and three forecasting formulas for a P&L curve.',facts:[['2','questions'],['90 s','per question'],['1 pt','exact order only']],timing:{mode:'perQ',sec:90}},
  hard:{short:'5 questions · traps and close calls',desc:'Long-run and periodic Markov chains, competing forecast formulas, Newton–Pepys style dice races and conditional survey questions with narrow gaps.',facts:[['5','questions'],['75 s','per question'],['1 pt','exact order only']],timing:{mode:'perQ',sec:75}},
  full:{short:'10 questions · 14 min',desc:'Full-length mock at TraderMath’s full-test size: 10 questions, mixed sources and difficulty.',facts:[['10','questions'],['90 s','per question'],['≈14 min','total']],timing:{mode:'perQ',sec:90}}},
 make(vk){if(vk==='sample')return SAMPLE.map(x=>({...x,st:x.st.map(s=>({...s}))}));if(vk==='easy')return Array.from({length:5},E);if(vk==='hard')return Array.from({length:5},Hd);return shuffle([...Array.from({length:4},E),...Array.from({length:6},Hd)])},
 view(it,ctx){
  let ord=it.st.map((_,i)=>i);
  ctx.el.innerHTML=`${it.vis?`<div class="vis">${it.vis}</div>`:''}<div class="qtext" style="font-size:17px">${it.stem}</div><div class="qnote">Most likely on top. Drag, or use the arrows.</div><div class="ll" id="ll"></div>
  <div class="acts"><button class="btn pri" id="sub">Submit order</button><button class="btn ghost" id="skip">${ctx.skipLabel}</button><span class="sp"></span><span class="note">Enter submits</span></div>`;
  const box=$('#ll',ctx.el);
  const draw=(focus)=>{box.innerHTML=ord.map((k,pos)=>`<div class="ll-row" tabindex="0" data-pos="${pos}"><span class="rk">${pos+1}</span><span>${it.st[k].t}</span><span class="mv"><button data-d="-1" aria-label="Move up" ${pos===0?'disabled':''}>↑</button><button data-d="1" aria-label="Move down" ${pos===ord.length-1?'disabled':''}>↓</button></span></div>`).join('');if(focus!==undefined)box.children[focus]?.focus()};
  const mv=(pos,d)=>{const q=pos+d;if(q<0||q>=ord.length)return;[ord[pos],ord[q]]=[ord[q],ord[pos]];draw(q)};
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;mv(+b.closest('.ll-row').dataset.pos,+b.dataset.d)});
  box.addEventListener('keydown',e=>{const r=e.target.closest('.ll-row');if(!r)return;if(e.key==='ArrowUp'){e.preventDefault();mv(+r.dataset.pos,-1)}if(e.key==='ArrowDown'){e.preventDefault();mv(+r.dataset.pos,1)}});
  let drag=null;
  box.addEventListener('pointerdown',e=>{const r=e.target.closest('.ll-row');if(!r||e.target.closest('button'))return;drag={from:+r.dataset.pos,el:r};r.classList.add('drag');r.setPointerCapture(e.pointerId)});
  box.addEventListener('pointermove',e=>{if(!drag)return;const rows=[...box.children];let to=rows.findIndex(x=>{const b=x.getBoundingClientRect();return e.clientY<b.top+b.height/2});if(to<0)to=rows.length-1;if(to!==drag.from){const[k]=ord.splice(drag.from,1);ord.splice(to,0,k);draw();drag.from=to;drag.el=box.children[to];drag.el.classList.add('drag')}});
  const end=()=>{if(drag){drag=null;draw()}};box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
  draw();
  $('#sub',ctx.el).onclick=()=>ctx.submit(ord.slice());$('#skip',ctx.el).onclick=()=>ctx.skip();
  ctx.onTimeout=()=>ord.slice();
  ctx.key(e=>{if(e.key==='Enter'&&!e.target.closest('button')){e.preventDefault();ctx.submit(ord.slice())}});
 },
 grade(it,r){if(!r)return{pts:0,max:1,ok:null,label:'0'};const ok=r.every((k,i)=>k===it.order[i]);return{pts:ok?1:0,max:1,ok,label:ok?'+1':'0'}},
 review(it,r){const li=o=>`<ol style="margin:4px 0;padding-left:22px">${o.map(k=>`<li>${it.st[k].t}</li>`).join('')}</ol>`;return `${it.vis?`<div class="vis">${it.vis}</div>`:''}<div style="font-size:15px">${it.stem}</div><dl class="kv"><dt>Your order</dt><dd>${r?li(r):'Skipped'}</dd><dt>Correct</dt><dd>${li(it.order)}</dd></dl><div class="expl">${it.expl}</div>`},
 summary:it=>esc(strip(it.stem).slice(0,140)),
 scoringNote:'1 point for the exact order of all three statements; no partial credit.'
});
window.__ll={G,walk,markov,forecast,table,conj,dice,SAMPLE};
})();
