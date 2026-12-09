/* ---------- utilities ---------- */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let rnd=Math.random;
function seeded(seed){let s=seed%2147483647;if(s<=0)s+=2147483646;return()=>((s=s*16807%2147483647)-1)/2147483646;}
function withSeed(seed,fn){const old=rnd;rnd=seeded(seed);try{return fn()}finally{rnd=old}}
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const pick=a=>a[Math.floor(rnd()*a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
function C(n,k){if(k<0||k>n)return 0;let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r)}
const fr=(n,d)=>`<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const nf=x=>Number(x).toLocaleString('en-US');
const fmtT=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const PRIMES=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113];
const isPrime=n=>PRIMES.includes(n);
function binomPMF(n,p,k){return C(n,k)*p**k*(1-p)**(n-k)}
function drawFrom(pools){/* pools: [[fn,count],...] -> array of items */const out=[];for(const [arr,k] of pools){const bag=shuffle(arr);for(let i=0;i<k;i++)out.push(bag[i%bag.length])}return out}
const store={get(k){try{return JSON.parse(localStorage.getItem('optoa:'+k))}catch(e){return null}},set(k,v){try{localStorage.setItem('optoa:'+k,JSON.stringify(v))}catch(e){}}};
const TESTS=[];
const VARIANTS=[['easy','Easier'],['sample','TraderMath sample'],['hard','Harder'],['full','Full mock']];
const vLabel=(t,vk)=>([...VARIANTS,...(t.extraVariants||[])].find(x=>x[0]===vk)||[0,vk])[1];

/* ---------- app shell ---------- */
const app=$('#app');
let cleanup=[];
function clearRun(){cleanup.forEach(f=>{try{f()}catch(e){}});cleanup=[]}
function onKey(fn){const h=e=>{if(e.target.matches('input,textarea')&&!fn.inputs)return;fn(e)};document.addEventListener('keydown',h);cleanup.push(()=>document.removeEventListener('keydown',h))}
function every(ms,fn){const id=setInterval(fn,ms);cleanup.push(()=>clearInterval(id));return id}
function later(ms,fn){const id=setTimeout(fn,ms);cleanup.push(()=>clearTimeout(id));return id}

function bestLine(t,vk){const b=store.get(`best:${t.id}:${vk}`);return b?`Best ${t.fmtBest?t.fmtBest(b):b.score+' / '+b.max}`:'Not tried yet'}

function home(){
  clearRun();location.hash='';
  app.innerHTML=`<div class="wrap"><section class="hero"><h1>Optiver online assessment, stage by stage</h1>
  <p>All six stages of the Optiver OA. Each one runs on its own with four sets: an easier warm-up, the TraderMath free sample exactly as published, a harder set, and a full-length mock at real timing. Beat The Odds adds a fifth: games, expected value and variance, modelled on candidate-reported 2026/27 sets. Everything except the samples is freshly generated every attempt.</p></section>
  <div class="stages">${TESTS.map(t=>`<article class="stage"><div><div class="num">Stage ${t.stage} · ${esc(t.skill)}</div><h2 style="margin-top:6px">${esc(t.name)}</h2><p>${t.blurb}</p><div class="meta">${t.chips.map(c=>`<span class="chip">${esc(c)}</span>`).join('')}</div></div>
  <div class="keys ${(t.extraVariants||[]).length?'k5':''}">${t.zap?`<button class="key smp" data-t="${t.id}" data-v="games"><b>Pick a game</b><span>9 games · 3 levels each</span><em>${t.gamesBest()}</em></button><button class="key" data-t="${t.id}" data-v="full"><b>Full battery</b><span>4 random games, standard level</span><em>${bestLine(t,'full')}</em></button>`
   :[...VARIANTS,...(t.extraVariants||[])].map(([vk,lab])=>{const v=t.variants[vk];return `<button class="key ${vk==='sample'?'smp':''}" data-t="${t.id}" data-v="${vk}"><b>${lab}</b><span>${esc(v.short)}</span><em>${bestLine(t,vk)}</em></button>`}).join('')}</div></article>`).join('')}
  </div><p class="note" style="padding-bottom:40px">Formats follow Optiver's own stage descriptions, TraderMath's lobby pages and published candidate reports. TraderMath samples were captured on 1 Dec 2026; answers and explanations here are worked independently. Best scores are kept in this browser only.</p></div>`;
  $$('.key').forEach(b=>b.onclick=()=>{const t=TESTS.find(x=>x.id===b.dataset.t);if(b.dataset.v==='games')t.gamesMenu();else brief(t,b.dataset.v)});
  window.scrollTo(0,0);
}

function brief(t,vk){
  clearRun();location.hash=t.id;
  const v=t.variants[vk];
  app.innerHTML=`<div class="stagebox brief"><div class="card"><div class="num" style="color:var(--red);font-weight:600;font-size:13px">Stage ${t.stage} · ${esc(t.name)}</div>
  <h1 style="margin-top:6px">${esc(vLabel(t,vk))}</h1><p>${v.desc}</p>
  <div class="rules">${v.facts.map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
  ${t.how?`<h3 style="margin-top:8px">How it works</h3><ul class="tips">${t.how.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}
  <div class="acts" style="margin-top:24px"><button class="btn pri" id="go">Start ${vk==='sample'?'sample':'test'}</button><button class="btn ghost" id="back">Back to stages</button><span class="sp"></span><span class="note">Press Enter to start</span></div></div></div>`;
  $('#go').onclick=()=>t.zap?t.runBattery():run(t,vk);$('#back').onclick=home;$('#go').focus();
  onKey(e=>{if(e.key==='Enter'){e.preventDefault();t.zap?t.runBattery():run(t,vk)}});
  window.scrollTo(0,0);
}

/* generic exam runner */
function run(t,vk){
  clearRun();
  const v=t.variants[vk];
  const items=t.make(vk);
  const S={t,vk,items,resp:items.map(()=>undefined),time:items.map(()=>0),queue:items.map((_,i)=>i),cur:-1,done:false,t0:0};
  const total=v.timing.mode==='total'?v.timing.sec:null;
  let deadline=0,qStart=0;
  app.innerHTML=`<div class="bar"><div class="in"><span class="ttl">${esc(t.name)}</span><span class="cnt" id="cnt"></span><span class="clock" id="clk"></span><button class="btn ghost" id="quit" style="min-height:40px;padding:6px 12px">End</button></div><div class="prog"><i id="pg" style="width:100%"></i></div></div><div class="stagebox"><div id="stage"></div></div>`;
  const clk=$('#clk'),pg=$('#pg'),cnt=$('#cnt'),stage=$('#stage');
  $('#quit').onclick=()=>finish();
  if(total){deadline=performance.now()+total*1000}
  let ctx=null;
  function tick(){
    const now=performance.now();
    if(total){const left=(deadline-now)/1000;clk.textContent=fmtT(left);clk.classList.toggle('low',left<=20);pg.style.width=Math.max(0,left/total*100)+'%';if(left<=0)return timeUp()}
    else if(ctx){const per=v.timing.sec;const left=(qStart+per*1000-now)/1000;clk.textContent=fmtT(left);clk.classList.toggle('low',left<=15);pg.style.width=Math.max(0,left/per*100)+'%';if(left<=0)perTimeout()}
  }
  every(200,tick);
  function perTimeout(){if(!ctx)return;const r=ctx.onTimeout?ctx.onTimeout():undefined;record(r===undefined?null:r,true)}
  function timeUp(){if(S.done)return;if(ctx&&ctx.onTimeout){const r=ctx.onTimeout();if(r!==undefined&&r!==null){S.resp[S.cur]=r}}finish()}
  function record(r,auto){
    if(S.done||!ctx)return;
    const i=S.cur;S.time[i]+=(performance.now()-qStart)/1000;
    if(r===null&&v.skipMode==='later'&&!auto){S.queue.push(i);S.resp[i]=null}
    else S.resp[i]=r;
    ctx=null;next();
  }
  function next(){
    clearKeys();
    // pull next unanswered from queue
    while(S.queue.length){const i=S.queue.shift();if(S.resp[i]===undefined||S.resp[i]===null&&v.skipMode==='later'){S.cur=i;return show(i)}}
    finish();
  }
  let keyCleanup=[];
  function clearKeys(){keyCleanup.forEach(f=>f());keyCleanup=[]}
  function show(i){
    const again=S.resp[i]===null;
    cnt.textContent=`${t.unit||'Question'} ${i+1} of ${items.length}${again?' · returned':''}`;
    stage.innerHTML='';const el=document.createElement('div');el.className='card';stage.appendChild(el);
    qStart=performance.now();
    ctx={el,item:items[i],variant:vk,
      submit:r=>record(r,false),
      skip:()=>record(null,false),
      skipLabel:v.skipMode==='later'?'Skip for now':'Skip question',
      key:fn=>{const h=e=>{if(e.target.matches('input,textarea')&&!fn.inputs)return;fn(e)};document.addEventListener('keydown',h);keyCleanup.push(()=>document.removeEventListener('keydown',h))},
      onTimeout:null};
    t.view(items[i],ctx);
    tick();window.scrollTo(0,0);
  }
  cleanup.push(clearKeys);
  function finish(){
    if(S.done)return;S.done=true;clearRun();clearKeys();
    results(S);
  }
  next();
}

function results(S){
  const {t,vk,items}=S;
  const g=items.map((it,i)=>t.grade(it,S.resp[i]??null));
  const pts=g.reduce((a,x)=>a+x.pts,0),max=g.reduce((a,x)=>a+x.max,0);
  const right=g.filter(x=>x.ok===true).length,wrong=g.filter(x=>x.ok===false).length,skip=g.filter(x=>x.ok===null).length;
  const answered=S.time.filter(x=>x>0);const avg=answered.length?answered.reduce((a,b)=>a+b,0)/answered.length:0;
  const key=`best:${t.id}:${vk}`;const prev=store.get(key);
  const sc=t.scoreValue?t.scoreValue(pts,max):pts;
  const isBest=!prev||sc>(prev.sv??prev.score);
  if(isBest)store.set(key,{score:t.fmtScore?t.fmtScore(pts,max):Math.round(pts*100)/100,max,sv:sc,date:Date.now()});
  app.innerHTML=`<div class="stagebox"><div class="card"><div style="color:var(--red);font-weight:600;font-size:13px">${esc(t.name)} · ${esc(vLabel(t,vk))}</div>
  <h1 style="margin-top:6px">${t.verdict?t.verdict(pts,max,g):(pts/max>=.8?'Strong run':pts/max>=.5?'Solid, with room to tighten':'Keep drilling this one')}</h1>
  <div class="score"><div class="big">${t.fmtScore?t.fmtScore(pts,max):`${String(Math.round(pts*100)/100).replace('-','−')}<span style="font-size:.4em;color:var(--mute)"> / ${max}</span>`}</div>
  <div class="sub"><div>${right}</div><span>correct</span></div><div class="sub"><div>${wrong}</div><span>wrong</span></div><div class="sub"><div>${skip}</div><span>skipped or unanswered</span></div><div class="sub"><div>${avg.toFixed(1)} s</div><span>average per answered item</span></div></div>
  <p class="note">${t.scoringNote||''}${isBest&&prev?' New best for this set.':''}</p>
  <div class="acts"><button class="btn pri" id="again">${vk==='sample'?'Retake sample':'New set, same level'}</button><button class="btn" id="back">Back to stages</button></div></div>
  <div class="acts" style="margin-top:28px"><h2>Question by question</h2><span class="sp"></span><button class="btn ghost" id="openall">Open all answers</button></div>
  <div class="rv">${items.map((it,i)=>{const x=g[i];const tag=x.ok===true?'<span class="tag ok">Correct</span>':x.ok===false?'<span class="tag bad">Wrong</span>':'<span class="tag skip">Skipped</span>';
   return `<details${x.ok!==true?' open':''}><summary>${tag}<span class="qs">${i+1}. ${t.summary(it)}</span><span class="note pt">${x.label||''}</span></summary><div class="body">${t.review(it,S.resp[i]??null)}</div></details>`}).join('')}</div></div>`;
  $('#again').onclick=()=>run(t,vk);$('#back').onclick=home;
  $('#openall').onclick=e=>{const ds=$$('.rv details');const open=ds.some(d=>!d.open);ds.forEach(d=>d.open=open);e.target.textContent=open?'Close all answers':'Open all answers'};
  window.scrollTo(0,0);
}

/* shared MCQ view: item {q, note, opts:[html], ans} */
function mcqView(item,ctx,extraHTML=''){
  ctx.el.innerHTML=`<div class="qtext">${item.q}</div>${item.note?`<div class="qnote">${item.note}</div>`:''}${extraHTML}
  <div class="opts">${item.opts.map((o,k)=>`<button class="opt" data-k="${k}"><small>${k+1}</small>${o}</button>`).join('')}</div>
  <div class="acts"><button class="btn ghost" id="skip">${ctx.skipLabel}</button><span class="sp"></span><span class="note">Press 1–${item.opts.length} to answer, S to skip</span></div>`;
  $$('.opt',ctx.el).forEach(b=>b.onclick=()=>ctx.submit(+b.dataset.k));
  $('#skip',ctx.el).onclick=()=>ctx.skip();
  ctx.key(e=>{const n=+e.key;if(n>=1&&n<=item.opts.length){e.preventDefault();ctx.submit(n-1)}else if(e.key==='s'||e.key==='S'){ctx.skip()}});
}
function mcqGrade(item,r,neg=1){if(r===null||r===undefined)return{pts:0,max:1,ok:null,label:'0'};const ok=r===item.ans;return{pts:ok?1:-neg,max:1,ok,label:ok?'+1':(neg?'−'+neg:'0')}}
/* ---------- shared review rendering ---------- */
/* e: string, or {idea, steps:[...], fast, trap} */
function explain(e){
  if(!e)return'';
  if(typeof e==='string')return `<div class="ex"><p>${e}</p></div>`;
  return `<div class="ex">${e.idea?`<p class="ex-idea">${e.idea}</p>`:''}${e.steps?`<h4>Working</h4><ol class="ex-steps">${e.steps.map(x=>`<li>${x}</li>`).join('')}</ol>`:''}${e.extra||''}${e.fast||e.trap?`<div class="ex-two">${e.fast?`<div><h4>Faster in the test</h4><p>${e.fast}</p></div>`:''}${e.trap?`<div><h4>Watch out for</h4><p>${e.trap}</p></div>`:''}</div>`:''}</div>`;
}
const vbox=(k,h)=>`<div class="vb ${k}">${h}</div>`;
function mcqReview(item,r,extra=''){
  const skipped=r===null||r===undefined;
  const chips=`<div class="ochips">${item.opts.map((o,k)=>`<span class="${k===item.ans?'c':k===r?'y':''}">${o}${k===item.ans?' <small>correct</small>':k===r?' <small>yours</small>':''}</span>`).join('')}</div>`;
  let v;
  if(skipped)v=vbox('skip','<b>Skipped.</b> No points either way.');
  else if(r===item.ans)v=vbox('ok','<b>Correct.</b>');
  else v=vbox('bad',`<b>You picked ${item.opts[r]}.</b> ${item.why&&item.why[r]?`That is ${item.why[r]}.`:'That value isn’t the result of a standard slip; it’s a filler option. Compare it with the working below.'}`);
  const exact=item.v!==undefined&&item.note&&/closest/i.test(item.note)&&Math.abs(+item.v-parseFloat(item.opts[item.ans]))>5e-4?`<p class="note">Exact value ${(+item.v).toFixed(4)}, so the nearest option is ${item.opts[item.ans]}.</p>`:'';
  return `<div class="qtext" style="font-size:16px">${item.q}</div>${item.note?`<div class="qnote">${item.note}</div>`:''}${extra}${chips}${v}${exact}${explain(item.expl)}`;
}
const strip=h=>String(h).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
