/* ---------- Stage 3: Likelihood-list ---------- */
(()=>{
/* graph templates: nodes in a 640x300 box; edges [from,to,bend] */
const G=[
 {n:{A:[70,150],B:[210,62],C:[210,238],E:[365,268],F:[440,150],D:[580,150]},e:[['A','B'],['A','C'],['B','F'],['C','F'],['C','E'],['E','F'],['F','D'],['D','A',150]]},
 {n:{A:[80,150],B:[250,60],C:[250,240],D:[420,150],E:[570,150]},e:[['A','B'],['A','C'],['B','D'],['C','D'],['C','B'],['D','E'],['E','A',150],['D','C',20]]},
 {n:{A:[80,150],B:[240,150],C:[400,150],D:[560,150]},e:[['A','B',18],['B','A',18],['B','C',18],['C','B',18],['C','D',18],['D','C',18]],periodic:2},
 {n:{A:[110,240],B:[320,55],C:[530,240],D:[320,175]},e:[['A','B'],['B','C'],['C','A'],['A','D'],['D','C'],['B','D']]},
 {n:{H:[320,150],P:[110,60],Q:[530,60],R:[110,240],S:[530,240]},e:[['H','P'],['H','Q'],['H','R'],['P','H',18],['H','P',18],['Q','S'],['S','H'],['R','S'],['P','Q']]},
 {n:{A:[90,150],B:[260,55],C:[430,55],D:[260,245],E:[430,245],F:[580,150]},e:[['A','B'],['B','C'],['C','F'],['F','A'],['A','D'],['D','E'],['E','F'],['B','E'],['C','A']]},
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

function outs(T){const o={};Object.keys(T.n).forEach(i=>o[i]=T.e.filter(e=>e[0]===i).map(e=>e[1]));return o}
function routes(T,start,N){const o=outs(T),res={};const go=(node,path,fs)=>{if(path.length-1===N){(res[node]=res[node]||[]).push({path,fs});return}o[node].forEach(n=>go(n,[...path,n],[...fs,o[node].length]))};go(start,[start],[]);return res}
function markov(N,wantPeriodic){
 for(let tries=0;tries<60;tries++){
  const pool=G.filter(g=>wantPeriodic===undefined||!!g.periodic===wantPeriodic);const T=pick(pool);const ids=Object.keys(T.n);
  const letters=shuffle(['A','B','C','D','E','F','G','K']).slice(0,ids.length).sort();const map={};shuffle(ids).forEach((id,i)=>map[id]=letters[i]);
  const start=pick(ids);const p=walk(T,start,N);
  const c=pick3(ids.map(id=>({t:`The order is at venue ${map[id]}.`,p:p[id],id})),N>10?.02:.04);if(!c)continue;
  const when=N>10?`after ${N} seconds`:`after exactly ${N} seconds`;
  return mk(`An order-routing engine passes a child order around internal venues, shown as a directed graph. Every second the order moves along one outgoing arrow; where a venue has several outgoing arrows, the engine picks one uniformly at random.<br><br>The order is released at venue ${map[start]} (filled). Rank the following by how likely each is to be where the order sits ${when}.`,graphSVG(T,map,start),c,markovExpl(T,map,start,N,p,c));
 }
 return markov(N);
}
function markovExpl(T,map,start,N,p,c){
 const o=outs(T),ids=Object.keys(T.n),so=c.slice().sort((a,b)=>b.p-a.p);
 const frac=k=>k===1?'1':`1/${k}`;
 const table=`<table class="wk"><thead><tr><th>Venue</th>${ids.slice().sort((a,b)=>map[a]<map[b]?-1:1).map(id=>`<th>${map[id]}</th>`).join('')}</tr></thead><tbody><tr><td>P(after ${N} s)</td>${ids.slice().sort((a,b)=>map[a]<map[b]?-1:1).map(id=>`<td>${f3(p[id])}</td>`).join('')}</tr></tbody></table>`;
 if(N<=4){const R=routes(T,start,N);
  return{steps:[`List every route of exactly ${N} moves from ${map[start]}. At a venue with k exits, each exit has probability 1/k; multiply along the route.`,
   ...so.map(x=>{const rs=R[x.id]||[];return rs.length?`${map[x.id]}: ${rs.map(r=>`${r.path.map(z=>map[z]).join('→')} (${r.fs.map(frac).join(' × ')})`).join(' + ')} = ${f3(x.p)}`:`${map[x.id]}: no route of exactly ${N} moves ends here, so 0`}),
   'Rank by those totals.'],fast:'With two or three moves, listing routes beats any formula. Count exits at each venue first.',trap:'A venue right next to the start can be unreachable in exactly '+N+' moves, and a far one can collect several routes.'};}
 const top=so[0].id,inn=T.e.filter(e=>e[1]===top).map(e=>e[0]);
 const check=`Check ${map[top]}: ${inn.map(u=>`${map[u]} ${f3(p[u])} ÷ ${o[u].length}`).join(' + ')} ≈ ${f3(p[top])}.`;
 if(T.periodic){const live=ids.filter(id=>p[id]>1e-9).map(id=>map[id]).sort();
  return{steps:[`Every loop in this graph has a length divisible by ${T.periodic}, so the venues fall into ${T.periodic} groups that the order visits in strict rotation.`,`${N} = ${Math.floor(N/T.periodic)} × ${T.periodic} + ${N%T.periodic}, so after ${N} moves the order must be in the group ${N%T.periodic} step${N%T.periodic===1?'':'s'} round from ${map[start]}: ${live.join(', ')}.`,'Every venue outside that group has probability exactly 0.',`Inside the group, split the share by flow: ${so.map(x=>`${map[x.id]} ${f3(x.p)}`).join(', ')}.`],extra:table,fast:'Count loop lengths first. If they share a common factor, the chain is periodic and the step count decides which venues are possible at all.',trap:'The long-run average share is not the answer here: on this exact step some venues are impossible.'};}
 return{steps:[`After ${N} moves the start no longer matters (every loop length shares no common factor, so the chain mixes). The order sits at its long-run distribution.`,'Long-run rule: each venue’s share equals the total flowing in, where each incoming arrow carries its source’s share ÷ the source’s number of exits.',check,`Shares for the three venues: ${so.map(x=>`${map[x.id]} ${f3(x.p)}`).join(' > ')}.`],extra:table,fast:'Set one venue to 1, push shares along the arrows (single-exit venues pass everything on), then compare. You never need to normalise just to rank.',trap:'Closeness to the start is irrelevant after 100 moves; what matters is how much flow each venue receives.'};
}

/* forecasting formulas over v1..v20 */
const PRED=[
 {h:fr('1·v<sub>1</sub> + 2·v<sub>2</sub> + ⋯ + 20·v<sub>20</sub>','1 + 2 + ⋯ + 20'),w:i=>i,n:'Recency-weighted average'},
 {h:fr('20·v<sub>1</sub> + 19·v<sub>2</sub> + ⋯ + 1·v<sub>20</sub>','1 + 2 + ⋯ + 20'),w:i=>21-i,n:'Early-weighted average'},
 {h:fr('v<sub>1</sub> + v<sub>2</sub> + ⋯ + v<sub>20</sub>','20'),w:()=>1,n:'Plain average'},
 {h:'v<sub>20</sub>',w:i=>i===20?1:0,n:'Last value'},
 {h:'v<sub>20</sub> + (v<sub>20</sub> − v<sub>19</sub>)',w:i=>i===20?2:i===19?-1:0,n:'Last value plus last change'},
 {h:fr('v<sub>16</sub> + v<sub>17</sub> + ⋯ + v<sub>20</sub>','5'),w:i=>i>15?1:0,n:'Average of the last five'}
];
function predStats(f,sig,P){let s=0;for(let i=1;i<=20;i++)s+=P.w(i);let m=0,v2=0;for(let i=1;i<=20;i++){const w=P.w(i)/s;m+=w*f(i);v2+=w*w}const bias=f(21)-m;return{bias,centre:m,nv:sig*sig*(1+v2),mse:bias*bias+sig*sig*(1+v2)}}
function chartSVG(vals,ylab){const W=600,H=250,L=48,Rr=16,T=16,B=40;const mx=Math.max(...vals),mn=Math.min(0,...vals);const step=mx>60?20:mx>30?10:5;const top=Math.ceil(mx/step)*step;const X=i=>L+(i-1)/(19)*(W-L-Rr),Y=v=>T+(1-(v-mn)/(top-mn))*(H-T-B);
 let g='';for(let v=Math.ceil(mn/step)*step;v<=top;v+=step)g+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" stroke-opacity=".12"/><text x="${L-8}" y="${Y(v)+5}" text-anchor="end" font-size="14" fill="currentColor" fill-opacity=".7">${v}</text>`;
 [1,5,10,15,20].forEach(i=>g+=`<text x="${X(i)}" y="${H-B+20}" text-anchor="middle" font-size="14" fill="currentColor" fill-opacity=".7">${i}</text>`);
 g+=`<text x="${W-Rr}" y="${H-4}" text-anchor="end" font-size="13" fill="currentColor" fill-opacity=".7">Session</text><text x="${L}" y="11" font-size="13" fill="currentColor" fill-opacity=".7">${ylab}</text>`;
 const d=vals.map((v,k)=>`${k?'L':'M'}${X(k+1).toFixed(1)},${Y(v).toFixed(1)}`).join('');
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart of 20 readings">${g}<path d="${d}" fill="none" stroke="var(--red)" stroke-width="2.2"/>${vals.map((v,k)=>`<circle cx="${X(k+1).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3.4" fill="currentColor"/>`).join('')}</svg>`}
function forecastExpl(target,st,noisy){
 const so=st.slice().sort((a,b)=>a.mse-b.mse);
 return{steps:[`The curve’s shape puts v<sub>21</sub> at about ${target.toFixed(1)}.`,...so.map(x=>`${x.n}: centred near ${x.centre.toFixed(1)}, ${Math.abs(x.bias)<.05?'on target':`${Math.abs(x.bias).toFixed(1)} ${x.bias>0?'too low':'too high'}`}${noisy?`; noise adds ${x.nv.toFixed(1)} to its squared error`:''}.`),'Rank by expected squared error (bias² + noise): smaller means more likely to land close.'],
  fast:noisy?'Pure noise around a level: average as many readings as you can. Extrapolating the last change doubles the noise.':'A smooth curve: put the weight where the level is now. Weight on early readings drags the forecast back toward old values.',
  trap:'Don’t pick the most sophisticated-looking formula; match the weighting to the curve’s shape.'};
}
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
  const it=mk(`A desk marks its cumulative P&amp;L (in $000s) at the end of each of 20 sessions, v<sub>1</sub>, …, v<sub>20</sub>. The series ${sc.d}.<br><br>Rank these three forecasts of v<sub>21</sub> from most to least likely to land close to the actual value.`,chartSVG(vals,'Cumulative P&L ($000s)'),c,forecastExpl(sc.f(21),c,sc.sig>1));it.metric='mse';return it;
 }
 return markov(100,false)}

function table(){
 const cls=['North','South','East'];const bands=['Below 50','50–69','70–84','85+'];
 const rows=cls.map(()=>{const sk=rnd()*2-1;return bands.map((_,j)=>Math.max(1,Math.round(ri(4,14)+sk*(j-1.5)*ri(1,4))))});
 const tot=bands.map((_,j)=>rows.reduce((a,r)=>a+r[j],0)),N=tot.reduce((a,b)=>a+b,0);
 const cand=[];const sets=[[0],[3],[2,3],[1,2],[0,1],[1,2,3]],sn=['scored below 50','scored 85 or more','scored 70 or more','scored between 50 and 84','scored below 70','scored 50 or more'];
 cls.forEach((c,i)=>sets.forEach((s,k)=>{const n=s.reduce((a,j)=>a+rows[i][j],0),d=rows[i].reduce((a,b)=>a+b,0);cand.push({t:`A randomly chosen student from ${c} ${sn[k]}.`,p:n/d,how:`${c} row: ${s.map(j=>`${bands[j]} ${rows[i][j]}`).join(' + ')} = ${n}, out of ${d} in ${c}: ${n}/${d}`})}));
 sets.forEach((s,k)=>{const n=s.reduce((a,j)=>a+tot[j],0);cand.push({t:`A randomly chosen student from the whole year ${sn[k]}.`,p:n/N,how:`All row: ${s.map(j=>`${bands[j]} ${tot[j]}`).join(' + ')} = ${n}, out of ${N} students: ${n}/${N}`})});
 const c=pick3(cand,.04,.1);if(!c)return table();
 const vis=`<table class="dt"><thead><tr><th>Class</th>${bands.map(b=>`<th>${b}</th>`).join('')}<th>Total</th></tr></thead><tbody>${cls.map((c,i)=>`<tr><td>${c}</td>${rows[i].map(x=>`<td>${x}</td>`).join('')}<td>${rows[i].reduce((a,b)=>a+b,0)}</td></tr>`).join('')}<tr><td><b>All</b></td>${tot.map(x=>`<td><b>${x}</b></td>`).join('')}<td><b>${N}</b></td></tr></tbody></table>`;
 const so=c.slice().sort((a,b)=>b.p-a.p);
 return mk(`The table shows exam results for three classes, by score band. Rank the statements from most to least likely.`,vis,c,{steps:[...so.map(x=>`${x.how} = ${x.p.toFixed(3)}.`),'Rank by those fractions.'],fast:'Turn each statement into count / group size and compare. When two are close, cross-multiply instead of dividing.',trap:'Each statement has its own denominator: one class’s total or the whole year’s. Big raw counts in a big group can still be a small share.'});
}
function conj(hard){
 const a=ri(30,90),b=ri(15,70),cc=ri(10,60),d=ri(10,50);/* P&C, P only, C only, neither */const N=a+b+cc+d;
 const cand=[{t:'A randomly chosen trader uses Python.',p:(a+b)/N,how:`Python row: ${a} + ${b} = ${a+b}, out of ${N}`},{t:'A randomly chosen trader uses C++.',p:(a+cc)/N,how:`C++ column: ${a} + ${cc} = ${a+cc}, out of ${N}`},{t:'A randomly chosen trader uses both Python and C++.',p:a/N,how:`Both cell: ${a}, out of ${N}`},{t:'A randomly chosen trader uses neither language.',p:d/N,how:`Neither cell: ${d}, out of ${N}`},{t:'A randomly chosen trader uses exactly one of the two.',p:(b+cc)/N,how:`One-language cells: ${b} + ${cc} = ${b+cc}, out of ${N}`}];
 if(hard)cand.push({t:'A randomly chosen Python user also uses C++.',p:a/(a+b),how:`Both ${a}, out of the ${a+b} Python users (the denominator shrinks)`},{t:'A randomly chosen C++ user does not use Python.',p:cc/(a+cc),how:`C++ only ${cc}, out of the ${a+cc} C++ users`},{t:'A trader who uses at least one language uses both.',p:a/(a+b+cc),how:`Both ${a}, out of the ${a+b+cc} who use at least one`});
 const c=pick3(cand,hard?.03:.05,.1);if(!c)return conj(hard);
 const vis=`<table class="dt"><thead><tr><th>${N} traders</th><th>Use C++</th><th>No C++</th></tr></thead><tbody><tr><td>Use Python</td><td>${a}</td><td>${b}</td></tr><tr><td>No Python</td><td>${cc}</td><td>${d}</td></tr></tbody></table>`;
 const so=c.slice().sort((x,y)=>y.p-x.p);
 return mk(`A survey of a trading floor records who uses Python and who uses C++. Rank the statements from most to least likely.`,vis,c,{steps:[...so.map(x=>`${strip(x.t)} ${x.how} = ${x.p.toFixed(3)}.`),'Rank by those fractions.'],fast:'Read “both” from one cell, a single language from a row or column total, and “given …” by changing the denominator to that row or column.',trap:'“Both” can never beat either of its parts (the conjunction fallacy). A “given …” statement can, because it divides by a smaller group.'});
}
function dice(hard){
 const atl=(n,k)=>{let s=0;for(let j=0;j<k;j++)s+=binomPMF(n,1/6,j);return 1-s};
 const cand=[];for(let k=1;k<=6;k++)cand.push({t:`At least one six in ${k} roll${k>1?'s':''} of a fair die.`,p:1-(5/6)**k,how:`1 − (5/6)<sup>${k}</sup>`});
 cand.push({t:'At least two sixes in 12 rolls of a fair die.',p:atl(12,2),how:'1 − P(0) − P(1) for Binomial(12, 1/6) = 1 − 0.112 − 0.269'},{t:'At least three sixes in 18 rolls of a fair die.',p:atl(18,3),how:'1 − P(0) − P(1) − P(2) for Binomial(18, 1/6)'},{t:'At least one double six in 24 rolls of a pair of dice.',p:1-(35/36)**24,how:'1 − (35/36)<sup>24</sup>'},{t:'Three dice all show different numbers.',p:120/216,how:'6 × 5 × 4 / 216 = 120/216'},{t:'Two cards dealt from a deck share a suit.',p:12/51,how:'the second card matches the first card’s suit: 12/51'},{t:'Ten fair coin flips give exactly 5 heads.',p:C(10,5)/1024,how:'C(10,5)/2<sup>10</sup> = 252/1024'},{t:'Ten fair coin flips give at least 7 heads.',p:(C(10,7)+C(10,8)+C(10,9)+1)/1024,how:'(120 + 45 + 10 + 1)/1024 = 176/1024'},{t:'Two dice sum to 7.',p:1/6,how:'6/36'},{t:'Two dice sum to 8 or more.',p:15/36,how:'5 + 4 + 3 + 2 + 1 = 15 ways out of 36'},{t:'Four dice include at least one pair of equal numbers.',p:1-360/1296,how:'1 − (6 × 5 × 4 × 3)/1296 = 1 − 360/1296'},{t:'In a room of 23 people, two share a birthday.',p:.507,how:'1 − (365 × 364 × ⋯ × 343)/365<sup>23</sup>, the classic birthday result'},{t:'In a room of 30 people, someone shares your birthday.',p:1-(364/365)**29,how:'1 − (364/365)<sup>29</sup>: each of the other 29 must miss your day'});
 const np=hard&&rnd()<.5;const c=np?[cand[5],cand[6],cand[7]]:hard?pick3(cand,.015,.03):pick3(cand,.08,.18);
 const so=c.slice().sort((a,b)=>b.p-a.p);
 return mk(`Rank the following events from most to least likely.`,'',c,{steps:[...so.map(x=>`${strip(x.t)} ${x.how} = ${x.p.toFixed(3)}.`),'Rank by those values.'],
  fast:np?'Newton–Pepys: needing k sixes from 6k rolls gets less likely as k grows, because the spread around the mean grows more slowly than the mean.':'Rough anchors: (5/6)<sup>k</sup> for no sixes in k rolls; 1/e ≈ 0.37 for “no match” problems; 0.5 at 23 people for shared birthdays.',
  trap:np?'Scaling the requirement and the number of rolls together does not keep the probability fixed.':'Birthday-style “any pair” events are far likelier than “matches a specific item” events of the same size.'});
}

const SAMPLE=[
 (()=>{const T=G[0];const map={A:'A',B:'B',C:'C',D:'D',E:'E',F:'F'};const p=walk(T,'A',100);const st=[{t:'The order is at venue E.',p:p.E,id:'E'},{t:'The order is at venue B.',p:p.B,id:'B'},{t:'The order is at venue D.',p:p.D,id:'D'}];
  return mk(`An order-routing engine passes a child order around a network of internal venues, shown below as a directed graph. Every second the order moves along one outgoing arrow to a new venue; where a venue has several outgoing arrows the engine picks one of them uniformly at random.<br><br>The order is released at venue A. Rank the following in order of how likely each is to be where the order sits after 100 seconds.`,graphSVG(T,map,'A'),st,
  {steps:['Loops A→B→F→D→A and A→C→F→D→A have length 4; A→C→E→F→D→A has length 5. No common factor, so after 100 moves the order sits at its long-run distribution.','Push shares from A = 1: B and C each get ½ (A has two exits). E gets ½ of C = ¼. F gets B + ½C + E = ½ + ¼ + ¼ = 1. D gets all of F = 1, and passes it back to A = 1, which is consistent.',`Totals 4.25, so D = 1/4.25 = ${f3(p.D)}, B = 0.5/4.25 = ${f3(p.B)}, E = 0.25/4.25 = ${f3(p.E)}.`,'Order: D, B, E: the exact reverse of how they are listed.'],extra:'',fast:'You never need to normalise to rank: D = 1, B = ½, E = ¼ already gives the order.',trap:'D looks far from A, but every route funnels through F into D, so D collects the most flow.'})})(),
 (()=>{const f=i=>35.3-25.5*.84**(i-1);const vals=Array.from({length:20},(_,i)=>+f(i+1).toFixed(2));const st=[PRED[0],PRED[1],PRED[2]].map(P=>({t:P.h,n:P.n,...predStats(f,.2,P)}));st.forEach(x=>x.p=-x.mse);
  const it=mk(`A desk's cumulative profit for the quarter (in thousands of dollars) is marked at the end of each of 20 consecutive sessions. Call the 20 readings v<sub>1</sub>, v<sub>2</sub>, …, v<sub>20</sub>, so that v<sub>1</sub> is the profit after the first session and v<sub>20</sub> the profit after the twentieth.<br><br>A quant proposes three formulas for predicting v<sub>21</sub>, the cumulative profit after session 21. Rank them in order of how likely each is to land within $1,000 of the actual value.`,chartSVG(vals,'Cumulative profit ($000s)'),st,
  {...forecastExpl(f(21),st,false),trap:'The plain average looks “neutral” but sits far below a curve that has already flattened near 35. (Chart redrawn from the TraderMath sample.)'});it.metric='mse';return it})()
];

const E=()=>pick([()=>markov(ri(2,3)),table,()=>conj(false),()=>dice(false)])();
const Hd=()=>pick([()=>markov(pick([99,100,101]),true),()=>markov(100,false),forecast,()=>dice(true),()=>conj(true)])();
const valTxt=(it,x)=>it.metric==='mse'?x.mse.toFixed(2):f3(x.p);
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
 review(it,r){
  const mse=it.metric==='mse';const vals=it.st.map(x=>mse?x.mse:x.p);const best=mse?Math.min(...vals):Math.max(...vals);
  const bar=x=>{const w=mse?best/x.mse:(best>0?x.p/best:0);return `<span class="barc"><i style="width:${Math.max(2,w*64)}px"></i>${valTxt(it,x)}</span>`};
  const tbl=`<table class="wk"><thead><tr><th>Rank</th><th style="text-align:left">Statement</th><th>${mse?'Expected squared error (lower is closer)':'Probability'}</th><th>Yours</th></tr></thead><tbody>${it.order.map((k,i)=>{const yp=r?r.indexOf(k):-1;return `<tr><td>${i+1}</td><td style="text-align:left">${it.st[k].t}</td><td>${bar(it.st[k])}</td><td><span class="mk ${r?(yp===i?'ok':'bad'):''}">${r?`${yp+1}${yp===i?' ✓':' ✗'}`:'—'}</span></td></tr>`}).join('')}</tbody></table>`;
  let v;
  if(!r)v=vbox('skip','<b>Skipped.</b> No points.');
  else if(r.every((k,i)=>k===it.order[i]))v=vbox('ok','<b>Correct order.</b>');
  else if(r[0]!==it.order[0]){const k=it.order[0];v=vbox('bad',`<b>Not quite.</b> The ${mse?'closest forecast':'most likely statement'} is “${strip(it.st[k].t)}” (${valTxt(it,it.st[k])}), which you put ${['first','second','third'][r.indexOf(k)]}.`)}
  else{let a=-1,b=-1;for(let i=0;i<3&&a<0;i++)for(let j=i+1;j<3;j++){if(it.order.indexOf(r[i])>it.order.indexOf(r[j])){a=r[i];b=r[j];break}}
   v=vbox('bad',`<b>Not quite.</b> You put “${strip(it.st[a].t)}” above “${strip(it.st[b].t)}”, but the second ${mse?`lands closer (${valTxt(it,it.st[b])} vs ${valTxt(it,it.st[a])})`:`is more likely (${valTxt(it,it.st[b])} vs ${valTxt(it,it.st[a])})`}.`)}
  return `${it.vis?`<div class="vis">${it.vis}</div>`:''}<div style="font-size:15px">${it.stem}</div><div style="overflow-x:auto">${tbl}</div>${v}${explain(it.expl)}`},
 summary:it=>esc(strip(it.stem).slice(0,140)),
 scoringNote:'1 point for the exact order of all three statements; no partial credit.'
});
window.__ll={G,walk,markov,forecast,table,conj,dice,SAMPLE};
})();
