/* ---------- Stage 5: Orderbooks ---------- */
(()=>{
const PROD=[['Oil','#1f2a30'],['Copper','#b5562b'],['Silver','#7c8790'],['Gold','#b8860b'],['Wheat','#a3842c'],['Coffee','#6b4226'],['Sugar','#5f7d95'],['Cotton','#4f7a5c']];
const FRUIT={Cherries:'#b3123a',Grapes:'#6b2fb3',Eggs:'#a07a2c',Fish:'#2b6cb0',Apples:'#2f8f3a',Bananas:'#b59a00',Lemons:'#a6a600'};
const col=n=>FRUIT[n]||(PROD.find(p=>p[0]===n)||[0,'#555'])[1];
const keyOf=comp=>Object.keys(comp).sort().map(k=>k+comp[k]).join('|');
const fair=(comp,f)=>Object.entries(comp).reduce((a,[k,q])=>a+q*f[k],0);
function card(comp,f,spread){const F=fair(comp,f);const sz=Object.values(comp).reduce((a,b)=>a+b,0);const a=ri(1,spread+Math.floor(sz/2)),b=ri(1,spread+Math.floor(sz/2));return{comp,sell:F-a,buy:F+b}}
/* recipe: list of [cardIndex, side 's'|'b', qty]; adjust one price so profit = p */
function cash(cards,rec){return rec.reduce((a,[i,s,q])=>a+(s==='s'?cards[i].sell:-cards[i].buy)*q,0)}
function build(kind){
 for(let tries=0;tries<200;tries++){
  const prods=shuffle(PROD.map(p=>p[0]));const f={};prods.forEach(p=>f[p]=ri(6,20));
  const X=prods[0],Y=prods[1],Z=prods[2];let cards=[],rec=[],adj=null;
  const profit=ri(1,4);
  if(kind==='direct'){cards=[card({[X]:1},f,2),card({[X]:1},f,2),card({[Y]:1},f,2)];rec=[[0,'b',1],[1,'s',1]];adj=[1,'s']}
  else if(kind==='bundle'){const k=ri(2,3);cards=[card({[X]:1},f,2),card({[X]:k},f,2),card({[Y]:1},f,2)];if(rnd()<.5){rec=[[0,'b',k],[1,'s',1]];adj=[1,'s']}else{rec=[[1,'b',1],[0,'s',k]];adj=[1,'b']}}
  else if(kind==='mixed'){const k=ri(1,3);cards=[card({[X]:1},f,2),card({[Y]:1},f,2),card({[X]:k,[Y]:1},f,2)];if(rnd()<.5){rec=[[0,'b',k],[1,'b',1],[2,'s',1]];adj=[2,'s']}else{rec=[[2,'b',1],[0,'s',k],[1,'s',1]];adj=[2,'b']}}
  else if(kind==='ratio'){const[a,b]=pick([[2,3],[3,4],[2,5],[4,6]]);const g=gcd(a,b),L=a*b/g;cards=[card({[X]:a},f,2),card({[X]:b},f,2),card({[Y]:1},f,2)];const na=L/a,nb=L/b;if(rnd()<.5){rec=[[0,'b',na],[1,'s',nb]];adj=[1,'s']}else{rec=[[1,'b',nb],[0,'s',na]];adj=[1,'b']}if(na>6||nb>6)continue}
  else if(kind==='synth'){cards=[card({[X]:1,[Y]:1},f,2),card({[Y]:1},f,2),card({[X]:1,[Y]:2},f,2),card({[Z]:1},f,2)];if(rnd()<.5){rec=[[0,'b',1],[1,'b',1],[2,'s',1]];adj=[2,'s']}else{rec=[[2,'b',1],[0,'s',1],[1,'s',1]];adj=[2,'b']}}
  else if(kind==='chain'){cards=[card({[X]:1,[Y]:1},f,2),card({[Y]:1,[Z]:1},f,2),card({[X]:1,[Z]:1},f,2),card({[Y]:2},f,2)];/* XY + YZ - XZ = 2Y */if(rnd()<.5){rec=[[0,'b',1],[1,'b',1],[2,'s',1],[3,'s',1]];adj=[3,'s']}else{rec=[[3,'b',1],[2,'b',1],[0,'s',1],[1,'s',1]];adj=[3,'b']}}
  /* set the adjusted price so the recipe yields exactly `profit` */
  const[ai,as]=adj;const qa=rec.find(r=>r[0]===ai&&r[1]===as)[2];
  const others=rec.filter(r=>!(r[0]===ai&&r[1]===as));const base=cash(cards,others);
  let need=as==='s'?(profit-base)/qa:(base-profit)/qa;
  if(!Number.isInteger(need)){need=as==='s'?Math.ceil(need):Math.floor(need)}
  if(as==='s'){cards[ai].sell=need;if(cards[ai].buy<=need)cards[ai].buy=need+ri(1,3)}else{cards[ai].buy=need;if(cards[ai].sell>=need)cards[ai].sell=need-ri(1,3)}
  if(cards.some(c=>c.sell<=0))continue;
  const pr=cash(cards,rec);if(pr<=0)continue;
  /* decoy single for chain/synth boards so all goods appear */
  const order=shuffle(cards.map((_,i)=>i));const cs=order.map(i=>cards[i]);const map={};order.forEach((o,n)=>map[o]=n);
  return{cards:cs,recipe:rec.map(([i,s,q])=>[map[i],s,q]),profit:pr,kind};
 }
}
const TRAP={direct:'Compare one card’s bid (left) with the other card’s offer (right). Bid against bid, or offer against offer, tells you nothing.',bundle:'Price everything at the side you can actually trade: you buy at the right-hand price and sell at the left-hand one, never at a midpoint.',mixed:'Price everything at the side you can actually trade: you buy at the right-hand price and sell at the left-hand one, never at a midpoint.',ratio:'One-for-one doesn’t net out when bundle sizes differ. Trade in the ratio that matches the unit counts (the lowest common multiple).',synth:'The arbitrage needs a combination: one bundle plus a single makes the other bundle.',chain:'No single card is mispriced against another; you need three bundles together to cancel the goods.',sample:'Price everything at the side you can actually trade: buy at the right-hand price, sell at the left-hand one.'};
const nameTxt=c=>Object.entries(c).map(([k,q])=>(q>1?q+'× ':'')+k).join(' + ');
const bnm=c=>Object.keys(c).length>1||Object.values(c)[0]>1?`[${nameTxt(c)}]`:nameTxt(c);
const nameHTML=c=>Object.entries(c).map(([k,q])=>`<span>${q>1?q+'× ':''}<span class="pb" style="background:${col(k)}">${k[0]}</span>${k}</span>`).join('<span class="pl">+</span>');
const S=(cards,recipe,profit)=>({cards:cards.map(([comp,sell,buy])=>({comp,sell,buy})),recipe,profit,kind:'sample'});
const SAMPLE=[
 S([[{Cherries:1},9,13],[{Grapes:1},14,18],[{Grapes:2},20,24]],[[2,'b',1],[1,'s',2]],4),
 S([[{Eggs:1},10,18],[{Cherries:1},13,16],[{Fish:1},13,16],[{Cherries:2,Fish:1},33,35]],[[3,'b',1],[1,'s',2],[2,'s',1]],4),
 S([[{Fish:1},7,13],[{Apples:1},14,16],[{Apples:2},35,38]],[[1,'b',2],[2,'s',1]],3),
 S([[{Bananas:1},9,13],[{Bananas:1,Eggs:2},24,27],[{Eggs:1},11,14],[{Apples:1},5,11]],[[1,'b',1],[0,'s',1],[2,'s',2]],4),
 S([[{Lemons:1},11,15],[{Grapes:1},13,16],[{Grapes:3,Lemons:1},42,46]],[[2,'b',1],[1,'s',3],[0,'s',1]],4),
 S([[{Fish:2},17,21],[{Fish:1},12,14]],[[0,'b',1],[1,'s',2]],3)
];
const gen=(kinds,n)=>Array.from({length:n},(_,i)=>build(kinds[i%kinds.length])).map(x=>x).sort(()=>rnd()-.5);
TESTS.push({id:'ob',stage:5,name:'Orderbooks',skill:'Arbitrage spotting',unit:'Puzzle',
 blurb:'Cards show products and bundles with a sell price and a buy price. Combine trades so every unit you sell is covered and cash comes out positive.',
 chips:['Tap prices to trade','One clock for all puzzles','1 point per arbitrage','Wrong submit costs time only'],
 how:['Each card: sell at the left price (the bid), buy at the right price (the offer). Tap a price to add a unit; tap the counter badge to take one back. Up to 6 units per side.','Valid arbitrage: every product nets to zero units and cash is positive. Any valid arbitrage scores 1, so take the simplest one.','A wrong submission shakes and costs nothing but time. Skipping scores 0.','Scan order: same product on two cards, then bundle vs its parts, then bundle-size ratios.'],
 variants:{
  easy:{short:'6 puzzles · 4 min',desc:'Direct crosses and simple bundles against singles, with a running ledger of your position and cash.',facts:[['6','puzzles'],['4 min','one clock'],['Ledger','shown']],timing:{mode:'total',sec:240},ledger:true},
  sample:{short:'6 puzzles · 3 min',desc:'The TraderMath free preview: six fixed boards on one 3-minute clock, same products and prices.',facts:[['6','puzzles'],['3 min','one clock'],['1 pt','each']],timing:{mode:'total',sec:180}},
  hard:{short:'8 puzzles · 4 min',desc:'Bundle-size ratios that need several units, synthetic bundles, three-bundle chains and decoy cards. No ledger.',facts:[['8','puzzles'],['4 min','one clock'],['No','ledger']],timing:{mode:'total',sec:240}},
  full:{short:'20 puzzles · 8 min',desc:'Full-length mock at the reported real format: 20 boards on one 8-minute clock, difficulty mixed rather than ramping.',facts:[['20','puzzles'],['8 min','one clock'],['≈24 s','per board']],timing:{mode:'total',sec:480}}},
 make(vk){if(vk==='sample')return SAMPLE.map(x=>JSON.parse(JSON.stringify(x)));if(vk==='easy')return gen(['direct','bundle','mixed'],6);if(vk==='hard')return gen(['ratio','synth','chain','ratio','mixed'],8);return gen(['direct','bundle','mixed','ratio','synth','bundle','chain'],20)},
 view(it,ctx){
  const ledger=ctx.variant==='easy';
  const pos=it.cards.map(()=>({s:0,b:0}));
  ctx.el.innerHTML=`<div class="qtext" style="font-size:18px">Find the simplest arbitrage: buy and sell so every sale is covered and the cash comes out ahead.</div><div class="qnote">Up to 6 units per side on each card.</div><div class="obgrid" id="g"></div>${ledger?'<div class="ledger" id="lg"></div>':''}<div class="flash" id="fl"></div>
  <div class="acts"><button class="btn pri" id="sub">Submit arbitrage</button><button class="btn" id="rst">Reset</button><button class="btn ghost" id="skip">Skip puzzle</button></div>`;
  const g=$('#g',ctx.el),fl=$('#fl',ctx.el);
  const draw=()=>{g.innerHTML=it.cards.map((c,i)=>{const bun=Object.keys(c.comp).length>1||Object.values(c.comp)[0]>1;return `<div class="obc ${bun?'bun':''}"><div class="hd"><span class="kind">${bun?'Bundle':'Product'}</span></div><div class="nm">${nameHTML(c.comp)}</div><div class="ob-sides">
   <button class="ob-side s" data-i="${i}" data-s="s" aria-label="Sell ${esc(nameTxt(c.comp))} at ${c.sell}"><span>Sell</span><b>${c.sell}</b>${pos[i].s?`<i class="bd" data-i="${i}" data-s="s" data-rm="1">${pos[i].s}</i>`:''}</button>
   <button class="ob-side b" data-i="${i}" data-s="b" aria-label="Buy ${esc(nameTxt(c.comp))} at ${c.buy}"><span>Buy</span><b>${c.buy}</b>${pos[i].b?`<i class="bd" data-i="${i}" data-s="b" data-rm="1">${pos[i].b}</i>`:''}</button></div></div>`}).join('');
   if(ledger){const n=net();const cs=cashNow();$('#lg',ctx.el).innerHTML=`<span class="${cs>0?'good':cs<0?'bad':''}">Cash ${cs>0?'+':''}${cs}</span>`+Object.entries(n).map(([k,v])=>`<span class="${v?'bad':''}">${k} ${v>0?'+':''}${v}</span>`).join('')}};
  const net=()=>{const n={};it.cards.forEach(c=>Object.keys(c.comp).forEach(k=>n[k]=0));it.cards.forEach((c,i)=>Object.entries(c.comp).forEach(([k,q])=>n[k]+=q*(pos[i].b-pos[i].s)));return n};
  const cashNow=()=>it.cards.reduce((a,c,i)=>a+pos[i].s*c.sell-pos[i].b*c.buy,0);
  g.addEventListener('click',e=>{const t=e.target.closest('[data-i]');if(!t)return;const i=+t.dataset.i,s=t.dataset.s;if(t.dataset.rm){e.stopPropagation();pos[i][s]=Math.max(0,pos[i][s]-1)}else pos[i][s]=Math.min(6,pos[i][s]+1);fl.textContent='';draw()});
  $('#rst',ctx.el).onclick=()=>{pos.forEach(p=>{p.s=0;p.b=0});fl.textContent='';draw()};
  $('#skip',ctx.el).onclick=()=>ctx.skip();
  $('#sub',ctx.el).onclick=()=>{const n=net(),cs=cashNow(),any=pos.some(p=>p.s||p.b);const flat=Object.values(n).every(v=>v===0);
   if(any&&flat&&cs>0){ctx.submit({pos:pos.map(p=>({...p})),cash:cs})}
   else{fl.className='flash bad';fl.textContent=!any?'Nothing traded yet.':!flat?'Not covered: some product does not net to zero.':'Covered, but cash is not positive.';g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake')}};
  draw();
 },
 grade(it,r){if(!r)return{pts:0,max:1,ok:null,label:'0'};return{pts:1,max:1,ok:true,label:'+'+r.cash}},
 review(it,r){
  const legsOf=pos=>{const L=[];it.cards.forEach((c,i)=>{if(pos[i].b)L.push([i,'b',pos[i].b]);if(pos[i].s)L.push([i,'s',pos[i].s])});return L};
  const ticket=legs=>{const net={};let cash=0;
   const rows=legs.map(([i,sd,q])=>{const c=it.cards[i],px=sd==='b'?c.buy:c.sell,cf=(sd==='s'?1:-1)*px*q;cash+=cf;Object.entries(c.comp).forEach(([k,n])=>net[k]=(net[k]||0)+(sd==='b'?1:-1)*n*q);
    return `<tr><td>${sd==='b'?'Buy':'Sell'}</td><td style="text-align:left">${q} × ${bnm(c.comp)}</td><td>${px}</td><td>${cf>0?'+':'−'}${Math.abs(cf)}</td><td style="text-align:left">${Object.entries(c.comp).map(([k,n])=>`${k} ${sd==='b'?'+':'−'}${n*q}`).join(', ')}</td></tr>`}).join('');
   return `<div style="overflow-x:auto"><table class="wk"><thead><tr><th>Side</th><th style="text-align:left">What</th><th>Price</th><th>Cash</th><th style="text-align:left">Goods</th></tr></thead><tbody>${rows}<tr class="hi"><td><b>Net</b></td><td></td><td></td><td><b>${cash>0?'+':''}${cash}</b></td><td style="text-align:left">${Object.entries(net).map(([k,v])=>`${k} ${v} ${v===0?'✓':'✗'}`).join(', ')}</td></tr></tbody></table></div>`};
  const buys=it.recipe.filter(x=>x[1]==='b'),sells=it.recipe.filter(x=>x[1]==='s');
  const nm=l=>l.map(([i,,q])=>`${q} × ${bnm(it.cards[i].comp)}`).join(' + ');
  const cost=buys.reduce((a,[i,,q])=>a+it.cards[i].buy*q,0),proc=sells.reduce((a,[i,,q])=>a+it.cards[i].sell*q,0);
  const v=!r?vbox('skip','<b>Skipped.</b> Scores 0. Every board has at least one arbitrage; here is one.'):vbox('ok',`<b>Solved for +${r.cash}.</b> Any valid arbitrage scores the same point, however small the profit.`);
  return `<div class="obgrid" style="margin-top:0">${it.cards.map(c=>`<div class="obc"><div class="nm" style="min-height:0">${nameHTML(c.comp)}</div><div class="note">Sell ${c.sell} · Buy ${c.buy}</div></div>`).join('')}</div>${v}
   ${r?`<h4 style="margin:12px 0 0">Your trades</h4>${ticket(legsOf(r.pos))}`:''}<h4 style="margin:12px 0 0">${r?'The intended arbitrage':'One arbitrage'}</h4>${ticket(it.recipe)}
   ${explain({steps:[`Spot it: ${nm(buys)} hold exactly the same goods as ${nm(sells)}, so buying one side and selling the other leaves you flat.`,`Buy side, at the offers (right-hand prices): ${buys.map(([i,,q])=>`${q} × ${it.cards[i].buy}`).join(' + ')} = ${cost}.`,`Sell side, at the bids (left-hand prices): ${sells.map(([i,,q])=>`${q} × ${it.cards[i].sell}`).join(' + ')} = ${proc}.`,`Every product nets to zero and cash is ${proc} − ${cost} = +${proc-cost}.`],fast:'Scan in this order: the same product on two cards, each bundle against the sum of its parts, bundles of the same product in different sizes, then combinations of bundles.',trap:TRAP[it.kind]||TRAP.sample})}`},
 summary:it=>esc(it.cards.map(c=>nameTxt(c.comp)).join(' · ')),
 scoringNote:'1 point per valid arbitrage, regardless of profit size.'
});
window.__ob={build,SAMPLE,cash};
})();
