/* ---------- Stage 6: Zap-N ---------- */
(()=>{
const LV=[['easy','Easier'],['std','Standard'],['hard','Harder']];
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const ms=x=>Math.round(x)+' ms';
function shell(g,lvName){
 clearRun();
 app.innerHTML=`<div class="bar"><div class="in"><span class="ttl">Zap-N · ${esc(g.name)}</span><span class="cnt" id="cnt">${esc(lvName)}</span><span class="clock" id="clk"></span><button class="btn ghost" id="quit" style="min-height:40px;padding:6px 12px">End</button></div><div class="prog"><i id="pg" style="width:0%"></i></div></div><div class="stagebox"><div class="card" id="zc"></div></div>`;
 return{el:$('#zc'),cnt:t=>$('#cnt').textContent=t,clk:t=>{$('#clk').textContent=t},pg:f=>{$('#pg').style.width=Math.min(100,f*100)+'%'},quit:fn=>{$('#quit').onclick=fn}};
}
const twoKey=(fn)=>onKey(e=>{const k=e.key.toLowerCase();if(k==='f'||k==='arrowleft'){e.preventDefault();fn('L')}else if(k==='j'||k==='arrowright'){e.preventDefault();fn('R')}});

const GAMES=[
{id:'ts',name:'Task Switch',skill:'Cognitive flexibility',time:'1–3 min',
 desc:'A digit appears with a coloured cue. Orange cue: odd or even? Blue cue: lower or higher than 5? The rule switches without warning.',
 controls:'Left button, F or ← for Odd / Lower. Right button, J or → for Even / Higher.',
 L:{easy:{n:20,sw:.3,rt:3000},std:{n:32,sw:.5,rt:2200},hard:{n:48,sw:.5,rt:1500}},
 play(p,sh,done){
  let i=0,rule=ri(0,1),res=[],t0=0,cur=null,tm=0;
  sh.el.innerHTML=`<div class="zap"><div><div id="cue" class="zcue"></div><div class="zstim" id="st">&nbsp;</div><div class="zbtns"><button class="btn" id="L">Odd · Lower</button><button class="btn" id="R">Even · Higher</button></div><div class="zinfo" id="fb">&nbsp;</div></div></div>`;
  const cue=$('#cue'),st=$('#st'),fb=$('#fb');
  const trial=()=>{if(i>=p.n)return end();const sw=i>0&&rnd()<p.sw;if(sw)rule=1-rule;let d;do d=ri(1,9);while(d===5);cur={d,rule,sw};
   cue.textContent=rule?'Lower or higher than 5?':'Odd or even?';cue.style.background=rule?'var(--blut)':'#fde7cf';cue.style.color=rule?'var(--blu)':'#9a4a00';st.textContent=d;fb.innerHTML='&nbsp;';sh.cnt(`Trial ${i+1} of ${p.n}`);sh.pg(i/p.n);t0=performance.now();tm=later(p.rt,()=>ans(null))};
  const ans=s=>{if(!cur)return;clearTimeout(tm);const want=cur.rule?(cur.d<5?'L':'R'):(cur.d%2?'L':'R');const ok=s===want;res.push({ok,rt:performance.now()-t0,sw:cur.sw,d:cur.d,rule:cur.rule,s,want});fb.textContent=s===null?'Too slow':ok?'Correct':'Wrong';fb.style.color=ok?'var(--grn)':'var(--red)';cur=null;st.innerHTML='&nbsp;';i++;later(380,trial)};
  $('#L').onclick=()=>ans('L');$('#R').onclick=()=>ans('R');twoKey(ans);
  const end=()=>{const c=res.filter(r=>r.ok);const swc=avg(c.filter(r=>r.sw).map(r=>r.rt))-avg(c.filter(r=>!r.sw).map(r=>r.rt));
   const acc=a=>a.length?Math.round(a.filter(r=>r.ok).length/a.length*100):null,sa=acc(res.filter(r=>r.sw)),ra=acc(res.filter(r=>!r.sw)),to=res.filter(r=>r.s===null).length;
   const lab=(rule,x)=>x===null?'no answer':rule?(x==='L'?'Lower':'Higher'):(x==='L'?'Odd':'Even');
   const read=[sa!==null&&ra!==null?`Accuracy right after a rule change: ${sa}%. On repeat trials: ${ra}%. ${sa<ra-10?'Your errors cluster on switches: you are carrying the old rule over. Glance at the cue colour before the digit.':'Your errors are not concentrated on switches, so they are more likely rushing or lapses than rule confusion.'}`:'Not enough trials to compare switch and repeat accuracy.',
    c.some(r=>r.sw)&&c.some(r=>!r.sw)?`Switch cost ${ms(swc)}: that is how much slower your correct answers were just after a change. ${swc>250?'That is a large gap; practising with the standard level until both rules feel automatic shrinks it.':'A small gap means you keep both rules ready.'}`:'',
    to?`${to} trial${to>1?'s':''} ran out of time (limit ${p.rt/1000} s at this level). A timed-out trial counts as an error.`:'No trials timed out.'].filter(Boolean);
   const errs=res.map((r,k)=>({...r,k})).filter(r=>!r.ok);
   done({score:c.length,max:p.n,head:`${c.length} / ${res.length||p.n}`,lines:[['Accuracy',res.length?Math.round(c.length/res.length*100)+'%':'—'],['Mean correct response time',ms(avg(c.map(r=>r.rt)))],['Switch cost',c.some(r=>r.sw)?ms(swc):'—']],
    what:'Cognitive flexibility: how quickly and accurately you swap between two rules. Scores weigh both accuracy and speed, and the key number is the switch cost.',read,
    tip:'Say the rule to yourself as the cue appears (“odd–even”, “high–low”) and map left/right once: left is always Odd or Lower, right is always Even or Higher.',
    log:errs.length?{title:`Your ${errs.length} error${errs.length>1?'s':''}`,head:['Trial','Digit','Rule','After a switch?','You said','Correct'],rows:errs.map(r=>[r.k+1,r.d,r.rule?'Lower / higher':'Odd / even',r.sw?'Yes':'No',lab(r.rule,r.s),lab(r.rule,r.want)])}:null})};
  sh.quit(end);trial();
 }},
{id:'rc',name:'Response Conflict',skill:'Inhibition',time:'1–3 min',
 desc:'Respond to the direction of the target arrow and ignore everything else. Flanker trials surround it with arrows; Simon trials place it on one side of the screen.',
 controls:'Left button, F or ← for left. Right button, J or → for right.',
 L:{easy:{n:24,rt:2500},std:{n:36,rt:1800},hard:{n:48,rt:1250}},
 play(p,sh,done){
  let i=0,res=[],t0=0,cur=null,tm=0;
  sh.el.innerHTML=`<div class="zap" style="min-height:300px"><div style="width:100%"><div class="zinfo" id="ty">&nbsp;</div><div id="ar" style="position:relative;height:130px;font:700 64px/130px 'Inter Tight',sans-serif;letter-spacing:.08em"></div><div class="zbtns"><button class="btn" id="L">← Left</button><button class="btn" id="R">Right →</button></div><div class="zinfo" id="fb">&nbsp;</div></div></div>`;
  const ar=$('#ar'),fb=$('#fb'),ty=$('#ty');
  const trial=()=>{if(i>=p.n)return end();const dir=pick(['L','R']),kind=pick(['f','s']),cong=rnd()<.5;const a=d=>d==='L'?'←':'→',o=d=>d==='L'?'R':'L';
   if(kind==='f'){const fl=cong?dir:o(dir);ar.innerHTML=`<div style="text-align:center">${a(fl)+a(fl)}<span style="color:var(--red)">${a(dir)}</span>${a(fl)+a(fl)}</div>`;ty.textContent='Middle arrow'}
   else{const side=cong?dir:o(dir);ar.innerHTML=`<div style="position:absolute;top:0;${side==='L'?'left:8%':'right:8%'};color:var(--red)">${a(dir)}</div>`;ty.textContent='Arrow direction, not position'}
   cur={dir,kind,cong};sh.cnt(`Trial ${i+1} of ${p.n}`);sh.pg(i/p.n);fb.innerHTML='&nbsp;';t0=performance.now();tm=later(p.rt,()=>ans(null))};
  const ans=s=>{if(!cur)return;clearTimeout(tm);const ok=s===cur.dir;res.push({ok,rt:performance.now()-t0,cong:cur.cong,kind:cur.kind,dir:cur.dir,s});fb.textContent=s===null?'Too slow':ok?'Correct':'Wrong';fb.style.color=ok?'var(--grn)':'var(--red)';cur=null;ar.innerHTML='';i++;later(350,trial)};
  $('#L').onclick=()=>ans('L');$('#R').onclick=()=>ans('R');twoKey(ans);
  const end=()=>{const c=res.filter(r=>r.ok);const cost=avg(c.filter(r=>!r.cong).map(r=>r.rt))-avg(c.filter(r=>r.cong).map(r=>r.rt));
   const acc=a=>a.length?Math.round(a.filter(r=>r.ok).length/a.length*100)+'%':'—';const inc=res.filter(r=>!r.cong),con=res.filter(r=>r.cong);
   const read=[`Accuracy when everything pointed the same way: ${acc(con)}. When the distractor pointed the other way: ${acc(inc)}.`,
    `Flanker trials ${acc(res.filter(r=>r.kind==='f'))}, Simon trials ${acc(res.filter(r=>r.kind==='s'))}. ${(()=>{const fa=res.filter(r=>r.kind==='f'),sa=res.filter(r=>r.kind==='s');const a=x=>x.length?x.filter(r=>r.ok).length/x.length:1;return a(fa)<a(sa)-.08?'The surrounding arrows trip you more than the position: narrow your focus to the red middle arrow.':a(sa)<a(fa)-.08?'Position trips you more than the surrounding arrows: ignore where the arrow appears and read only where it points.':'Both kinds of conflict affect you about equally.'})()}`,
    c.some(r=>!r.cong)&&c.some(r=>r.cong)?`Conflict cost ${ms(cost)}: the extra time you needed when the distractor disagreed.`:''].filter(Boolean);
   const errs=res.map((r,k)=>({...r,k})).filter(r=>!r.ok);const dn=d=>d===null?'no answer':d==='L'?'Left':'Right';
   done({score:c.length,max:p.n,head:`${c.length} / ${res.length||p.n}`,lines:[['Accuracy',res.length?Math.round(c.length/res.length*100)+'%':'—'],['Mean correct response time',ms(avg(c.map(r=>r.rt)))],['Conflict cost',c.some(r=>!r.cong)?ms(cost):'—']],
    what:'Inhibition: acting on the relevant signal while suppressing a competing one. The conflict cost is the slowdown when the distraction disagrees with the target.',read,
    tip:'Fix your eyes on the centre of the screen before each trial. React to the red arrow’s direction only; treat everything else as background.',
    log:errs.length?{title:`Your ${errs.length} error${errs.length>1?'s':''}`,head:['Trial','Type','Distractor','Target pointed','You answered'],rows:errs.map(r=>[r.k+1,r.kind==='f'?'Flanker':'Simon',r.cong?'Agreed':'Disagreed',dn(r.dir),dn(r.s)])}:null})};
  sh.quit(end);trial();
 }},
{id:'pc',name:'Pincode',skill:'Working memory',time:'2–4 min',
 desc:'Digits flash one at a time. Then type them back in the order asked: as shown, reversed, or sorted from low to high. Length grows after a correct answer and shrinks after a miss.',
 controls:'Type with the keyboard or keypad, Enter to submit, Backspace to delete.',
 L:{easy:{r:8,start:4,modes:['forward'],ms:800},std:{r:8,start:5,modes:['forward','reverse'],ms:650},hard:{r:10,start:6,modes:['forward','reverse','sorted'],ms:500}},
 play(p,sh,done){
  let r=0,len=p.start,pts=0,best=0,log=[],entry='',phase='show',seq=[],mode='forward';
  sh.el.innerHTML=`<div class="zap"><div><div class="zinfo" id="md">&nbsp;</div><div class="zstim" id="st" style="min-height:100px">&nbsp;</div><div id="in" style="font:600 34px 'Inter Tight',sans-serif;letter-spacing:.2em;min-height:44px"></div><div class="pad" id="pad">${[1,2,3,4,5,6,7,8,9,'⌫',0,'OK'].map(k=>`<button data-k="${k}">${k}</button>`).join('')}</div><div class="zinfo" id="fb">&nbsp;</div></div></div>`;
  const st=$('#st'),md=$('#md'),inp=$('#in'),fb=$('#fb');
  const want=()=>mode==='reverse'?seq.slice().reverse():mode==='sorted'?seq.slice().sort((a,b)=>a-b):seq;
  const round=()=>{if(r>=p.r)return end();phase='show';entry='';inp.textContent='';mode=pick(p.modes);seq=Array.from({length:len},()=>ri(0,9));sh.cnt(`Round ${r+1} of ${p.r} · ${len} digits`);sh.pg(r/p.r);md.textContent='Memorise';fb.innerHTML='&nbsp;';
   let k=0;const step=()=>{if(k>=seq.length){st.innerHTML='&nbsp;';phase='in';md.innerHTML=`Type them <b>${mode==='forward'?'in the order shown':mode==='reverse'?'in reverse order':'sorted, low to high'}</b>`;return}st.textContent=seq[k++];later(p.ms,()=>{st.innerHTML='&nbsp;';later(180,step)})};later(500,step)};
  const key=k=>{if(phase!=='in')return;if(k==='⌫')entry=entry.slice(0,-1);else if(k==='OK')return submit();else if(entry.length<12)entry+=k;inp.textContent=entry||' '};
  const submit=()=>{if(!entry)return;phase='fb';const ok=entry===want().join('');log.push({len,ok,mode,seq:seq.join(''),entry,want:want().join('')});if(ok){pts+=len;best=Math.max(best,len);len++}else len=Math.max(3,len-1);fb.textContent=ok?'Correct':`It was ${want().join('')}`;fb.style.color=ok?'var(--grn)':'var(--red)';r++;later(1100,round)};
  $('#pad').onclick=e=>{const b=e.target.closest('button');if(b)key(b.dataset.k)};
  onKey(e=>{if(/^[0-9]$/.test(e.key))key(e.key);else if(e.key==='Backspace')key('⌫');else if(e.key==='Enter')key('OK')});
  const end=()=>{const fw=log.filter(x=>x.mode==='forward'),ot=log.filter(x=>x.mode!=='forward');const a=x=>x.length?`${x.filter(y=>y.ok).length} / ${x.length}`:'—';const last=log.slice(-4);
   const read=[`Forward recall ${a(fw)} correct${ot.length?`; reversed or sorted ${a(ot)}`:''}. ${ot.length&&ot.filter(y=>y.ok).length/ot.length<fw.filter(y=>y.ok).length/Math.max(1,fw.length)-.15?'Transforming the order costs you more than holding the digits: rehearse the reversed or sorted version while the digits are still flashing.':''}`,
    last.length?`Your span settled around ${(avg(last.map(x=>x.len))).toFixed(1)} digits over the last ${last.length} rounds. Length goes up one after a hit and down one after a miss, so this is roughly your working limit at this speed.`:'',
    log.some(x=>!x.ok)?'Look at the misses below: a swapped pair of neighbouring digits points to order errors, a wrong digit points to the item fading.':''].filter(Boolean);
   done({score:pts,head:`${pts} pts`,lines:[['Longest correct span',best||'—'],['Rounds correct',`${log.filter(x=>x.ok).length} / ${log.length}`],['Reverse / sorted correct',`${log.filter(x=>x.ok&&x.mode!=='forward').length} / ${ot.length}`]],
    what:'Working memory: holding a sequence and manipulating it (reversing or sorting) before answering. Points are the total length of the sequences you recalled correctly.',read,
    tip:'Chunk the digits into pairs or triples as they flash (“47 – 92 – 1”). For sorted recall, keep a running count of each digit rather than the order; for reverse, rebuild the chunks back to front.',
    log:{title:'Round by round',head:['Round','Shown','Asked for','You typed','Correct answer',''],rows:log.map((x,k)=>[k+1,x.seq,x.mode==='forward'?'As shown':x.mode==='reverse'?'Reversed':'Sorted',x.entry,x.want,x.ok?'<span class="mk ok">✓</span>':'<span class="mk bad">✗</span>'])}})};
  sh.quit(end);round();
 }},
{id:'cm',name:'Code Match',skill:'Perceptual speed',time:'1.5 min',
 desc:'Find the exact match for the target code among near-identical decoys with swapped pairs and lookalike characters (O/0, I/1, S/5, B/8). The clock per code shrinks as your streak grows.',
 controls:'Click the matching code, or press its number key.',
 L:{easy:{o:4,len:6,T:90,it:8},std:{o:6,len:7,T:90,it:6},hard:{o:8,len:8,T:90,it:4.5}},
 play(p,sh,done){
  const AL='ABCDEFGHJKLMNPQRSTUVWXYZ0123456789OIS';const LK={O:'0','0':'O',I:'1','1':'I',S:'5','5':'S',B:'8','8':'B',Z:'2','2':'Z',G:'6','6':'G',E:'F',F:'E',M:'N',N:'M',U:'V',V:'U',C:'G',Q:'O'};
  let wl=[],right=0,wrong=0,miss=0,streak=0,end0=performance.now()+p.T*1000,tm=0,cur=null,t0=0,rts=[];
  const fmt=s=>s.slice(0,Math.ceil(s.length/2))+'-'+s.slice(Math.ceil(s.length/2));
  const variant=s=>{const a=s.split('');if(rnd()<.5){const i=ri(0,a.length-2);if(a[i]===a[i+1])return null;[a[i],a[i+1]]=[a[i+1],a[i]]}else{const c=a.map((x,i)=>LK[x]?i:-1).filter(i=>i>=0);if(!c.length){const i=ri(0,a.length-1);a[i]=pick(AL.split('').filter(x=>x!==a[i]))}else{const i=pick(c);a[i]=LK[a[i]]}}return a.join('')};
  sh.el.innerHTML=`<div class="zap"><div style="width:100%"><div class="target" id="tg"></div><div class="codes" id="cs"></div><div class="zinfo" id="fb">&nbsp;</div></div></div>`;
  const tg=$('#tg'),cs=$('#cs'),fb=$('#fb');
  const next=()=>{let s;do{s=Array.from({length:p.len},()=>pick(AL.split(''))).join('')}while(!/[OIS0158BZ2]/.test(s));const set=new Set([s]);let k=0;while(set.size<p.o&&k++<200){const v=variant(pick([...set]));if(v)set.add(v)}
   const opts=shuffle([...set]);cur={s,opts};tg.textContent=fmt(s);cs.innerHTML=opts.map((o,i)=>`<button data-i="${i}">${p.o<=9?`<small style="font:12px Inter;color:var(--mute);margin-right:8px">${i+1}</small>`:''}${fmt(o)}</button>`).join('');
   const lim=p.it*Math.max(.45,1-streak*.05);t0=performance.now();clearTimeout(tm);tm=later(lim*1000,()=>{miss++;streak=0;fb.textContent='Too slow';fb.style.color='var(--red)';next()})};
  const choose=i=>{if(!cur)return;const ok=cur.opts[i]===cur.s;if(ok){right++;streak++;rts.push(performance.now()-t0)}else{wrong++;streak=0;wl.push({t:cur.s,c:cur.opts[i]})}fb.textContent=ok?`Correct · streak ${streak}`:'Wrong';fb.style.color=ok?'var(--grn)':'var(--red)';next()};
  cs.onclick=e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.i)};
  onKey(e=>{const n=+e.key;if(n>=1&&n<=p.o)choose(n-1)});
  every(200,()=>{const left=(end0-performance.now())/1000;sh.clk(fmtT(left));sh.pg(1-left/p.T);if(left<=0)end()});
  const diffHTML=(a,b)=>fmt(b).split('').map((ch,k)=>{const j=k>Math.ceil(b.length/2)-1?k-1:k;return ch!=='-'&&b[j]!==a[j]?`<b style="color:var(--red)">${esc(ch)}</b>`:esc(ch)}).join('');
  const kind=(a,b)=>{const d=[...a].map((x,k)=>x!==b[k]?k:-1).filter(k=>k>=0);return d.length===2&&d[1]===d[0]+1&&a[d[0]]===b[d[1]]?'Swapped pair':d.length===1&&LK[a[d[0]]]===b[d[0]]?'Lookalike character':'Other change'};
  const end=()=>{const kinds={};wl.forEach(w=>{const k=kind(w.t,w.c);kinds[k]=(kinds[k]||0)+1});const tot=right+wrong+miss;
   const read=[tot?`${right} of ${tot} codes matched (${Math.round(right/tot*100)}%), ${wrong} wrong, ${miss} timed out.`:'No codes attempted.',
    wl.length?`Your wrong picks were: ${Object.entries(kinds).map(([k,v])=>`${k.toLowerCase()} ×${v}`).join(', ')}. ${kinds['Swapped pair']>=(kinds['Lookalike character']||0)?'Read in fixed chunks and check order within each chunk.':'Check the lookalike set (O/0, I/1, S/5, B/8, Z/2, G/6) deliberately on every code.'}`:'No wrong picks: accuracy is solid, so push for speed next time.',
    miss?'Timeouts reset your streak, and the per-code clock only shrinks while the streak grows. A fast reasonable pick often beats a slow perfect one.':''].filter(Boolean);
   done({score:right-wrong,head:`${right-wrong} pts`,lines:[['Correct',right],['Wrong',wrong],['Timed out',miss],['Mean time to a correct match',ms(avg(rts))]],
    what:'Perceptual speed and accuracy: spotting an exact match among near-identical strings under a shrinking clock. Points are correct minus wrong.',read,
    tip:'Split the target into its two halves. Eliminate options by the first half, then the second, and only then check lookalike characters.',
    log:wl.length?{title:'Your wrong picks (changed characters in red)',head:['Target','You picked','Difference'],rows:wl.map(w=>[`<code>${esc(fmt(w.t))}</code>`,`<code>${diffHTML(w.t,w.c)}</code>`,kind(w.t,w.c)])}:null})};
  sh.quit(end);sh.cnt('Match the code');next();
 }},
{id:'tn',name:'Target Number',skill:'Arithmetic flexibility',time:'3–5 min',
 desc:'Combine all the given numbers, each exactly once, with + − × ÷ and brackets to hit the target. Work backwards from the target.',
 controls:'Type an expression such as (8 − 2) × 4 + 1 and press Enter. Skip gives a new puzzle.',
 L:{easy:{n:3,ops:'+-*',mx:9,T:180,lo:5,hi:40},std:{n:4,ops:'+-*/',mx:10,T:240,lo:10,hi:100},hard:{n:4,ops:'+-*/',mx:13,T:300,lo:60,hi:250,div:true}},
 play(p,sh,done){
  let solved=0,skipped=0,cur=null,hist=[];const end0=performance.now()+p.T*1000;
  const gen=()=>{for(let k=0;k<5000;k++){const nums=Array.from({length:p.n},()=>ri(1,p.mx));let items=nums.map(v=>({v,e:String(v)}));let usedDiv=false,ok=true;
   while(items.length>1){items=shuffle(items);const a=items.pop(),b=items.pop();const op=pick(p.ops.split(''));let v;if(op==='+')v=a.v+b.v;else if(op==='-'){v=a.v-b.v;if(v<=0){ok=false;break}}else if(op==='*')v=a.v*b.v;else{if(b.v===0||a.v%b.v||b.v===1){ok=false;break}v=a.v/b.v;usedDiv=true}items.push({v,e:`(${a.e} ${op==='*'?'×':op==='/'?'÷':op==='-'?'−':'+'} ${b.e})`})}
   if(!ok)continue;const t=items[0].v;if(t<p.lo||t>p.hi)continue;if(p.div&&!usedDiv)continue;if(nums.includes(t))continue;return{nums,t,sol:items[0].e.replace(/^\((.*)\)$/,'$1')}}return{nums:[2,3,4,6],t:24,sol:'(6 − 2) × (3 + 4) − 4'}};
  const evalExpr=s=>{s=s.replace(/×|x|X/g,'*').replace(/÷/g,'/').replace(/−/g,'-');if(!/^[\d\s+\-*/().]+$/.test(s))return null;const tk=s.match(/\d+|[+\-*/()]/g)||[];let i=0,used=[];
   const prim=()=>{const t=tk[i++];if(t==='('){const v=expr();if(tk[i++]!==')')throw 0;return v}if(/^\d+$/.test(t)){used.push(+t);return +t}throw 0};
   const term=()=>{let v=prim();while(tk[i]==='*'||tk[i]==='/'){const o=tk[i++],w=prim();v=o==='*'?v*w:v/w}return v};
   const expr=()=>{let v=term();while(tk[i]==='+'||tk[i]==='-'){const o=tk[i++],w=term();v=o==='+'?v+w:v-w}return v};
   try{const v=expr();if(i!==tk.length)return null;return{v,used}}catch(e){return null}};
  sh.el.innerHTML=`<div class="zap"><div style="width:100%"><div class="zinfo">Target</div><div class="zstim" id="tg"></div><div class="tn-nums" id="ns"></div><input class="tn-in" id="ex" autocomplete="off" spellcheck="false" aria-label="Expression"><div class="zbtns"><button class="btn pri" id="ck">Check</button><button class="btn" id="sk">Skip</button></div><div class="zinfo" id="fb">&nbsp;</div></div></div>`;
  const ex=$('#ex'),fb=$('#fb');
  const next=()=>{cur={...gen(),t0:performance.now()};$('#tg').textContent=cur.t;$('#ns').innerHTML=cur.nums.map(n=>`<span>${n}</span>`).join('');ex.value='';ex.focus();sh.cnt(`Solved ${solved} · skipped ${skipped}`)};
  const check=()=>{const r=evalExpr(ex.value);if(!r){fb.textContent='Could not read that expression';fb.style.color='var(--red)';return}
   const a=r.used.slice().sort((x,y)=>x-y).join(),b=cur.nums.slice().sort((x,y)=>x-y).join();if(a!==b){fb.textContent='Use each number exactly once';fb.style.color='var(--red)';return}
   if(Math.abs(r.v-cur.t)>1e-9){fb.textContent=`That makes ${+r.v.toFixed(4)}, not ${cur.t}`;fb.style.color='var(--red)';return}
   solved++;hist.push({...cur,ok:true,mine:ex.value.trim(),secs:(performance.now()-cur.t0)/1000});fb.textContent='Solved';fb.style.color='var(--grn)';next()};
  $('#ck').onclick=check;$('#sk').onclick=()=>{skipped++;hist.push({...cur,ok:false,secs:(performance.now()-cur.t0)/1000});fb.innerHTML=`One way: ${esc(cur.sol)} = ${cur.t}`;fb.style.color='var(--mute)';next()};
  const k=e=>{if(e.key==='Enter'){e.preventDefault();check()}};k.inputs=true;onKey(k);
  every(200,()=>{const left=(end0-performance.now())/1000;sh.clk(fmtT(left));sh.pg(1-left/p.T);if(left<=0)end()});
  const end=()=>{const sv=hist.filter(h=>h.ok);const read=[`Solved ${solved} of ${solved+skipped} puzzles you saw${sv.length?`, averaging ${avg(sv.map(h=>h.secs)).toFixed(0)} s each`:''}.`,skipped?'Every skipped puzzle has a worked solution below. Read each one backwards from the target: that is the habit that makes these fast.':'No skips.'];
   done({score:solved,head:`${solved} solved`,lines:[['Skipped',skipped],['Solve rate',solved+skipped?Math.round(solved/(solved+skipped)*100)+'%':'—']],
    what:'Arithmetic flexibility: searching combinations of numbers and operations quickly. Points are puzzles solved before the clock runs out.',read,
    tip:'Work backwards: factor the target (e.g. 72 = 8 × 9), see which pair of numbers makes one factor, then use the rest to make the other. If no factor fits, aim for a product just above or below the target and fix the gap with what’s left.',
    log:hist.length?{title:'Every puzzle',head:['Numbers','Target','Your answer','One solution','Time'],rows:hist.map(h=>[h.nums.join(', '),h.t,h.ok?esc(h.mine):'<span class="note">Skipped</span>',esc(h.sol),h.secs.toFixed(0)+' s'])}:null})};
  sh.quit(end);next();
 }},
{id:'ss',name:'Sweet Spot',skill:'Timing',time:'1–1.5 min',
 desc:'Dials appear and expire. Each needle sweeps round; click a dial while its needle is inside the red arc. Clicks outside the arc cost a point.',
 controls:'Click or tap a dial, or press 1, 2 or 3 for the dial in that position.',
 L:{easy:{T:60,maxD:1,w:75,sp:[90,140],life:6.5},std:{T:75,maxD:2,w:55,sp:[120,210],life:5.5},hard:{T:90,maxD:3,w:40,sp:[160,280],life:4.5}},
 play(p,sh,done){
  let hits=0,misses=0,expired=0,run=true,early=0,late=0,offs=[];const slots=[null,null,null].slice(0,3);const end0=performance.now()+p.T*1000;let last=performance.now();
  sh.el.innerHTML=`<div class="zap"><div style="width:100%;display:grid;justify-items:center"><div class="dials" id="ds" style="grid-template-columns:repeat(${p.maxD},minmax(0,1fr));max-width:${p.maxD*220}px">${Array.from({length:p.maxD},(_,i)=>i).map(i=>`<button class="dial" data-i="${i}" aria-label="Dial ${i+1}"><svg viewBox="-50 -50 100 100"><circle r="42" fill="none" stroke="currentColor" stroke-opacity=".15" stroke-width="8"/><path class="arc" fill="none" stroke="var(--red)" stroke-width="8"/><line class="nd" x1="0" y1="0" x2="0" y2="-40" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle r="4" fill="currentColor"/><text class="lab" y="28" text-anchor="middle" font-size="10" fill="currentColor" fill-opacity=".5">${i+1}</text></svg></button>`).join('')}</div><div class="zinfo" id="fb">&nbsp;</div></div></div>`;
  const ds=$$('.dial'),fb=$('#fb');
  const arcPath=(a,w)=>{const r=42,s=(a-90)*Math.PI/180,e=(a+w-90)*Math.PI/180;return `M${(r*Math.cos(s)).toFixed(2)},${(r*Math.sin(s)).toFixed(2)} A${r},${r} 0 ${w>180?1:0} 1 ${(r*Math.cos(e)).toFixed(2)},${(r*Math.sin(e)).toFixed(2)}`};
  const spawn=i=>{slots[i]={th:ri(0,359),sp:ri(p.sp[0],p.sp[1])*(rnd()<.3?-1:1),a:ri(0,359),w:p.w,born:performance.now(),life:p.life*1000};$('.arc',ds[i]).setAttribute('d',arcPath(slots[i].a,p.w));ds[i].style.opacity=1};
  const inArc=d=>{const x=((d.th-d.a)%360+360)%360;return x<=d.w};
  const loop=()=>{if(!run)return;const now=performance.now(),dt=(now-last)/1000;last=now;
   const active=slots.filter(Boolean).length;
   for(let i=0;i<p.maxD;i++){const d=slots[i];if(!d){if(active<p.maxD&&rnd()<dt*1.2)spawn(i);else{ds[i].style.opacity=.25;$('.arc',ds[i]).setAttribute('d','')}continue}
    d.th=(d.th+d.sp*dt+360)%360;$('.nd',ds[i]).setAttribute('transform',`rotate(${d.th.toFixed(1)})`);const age=(now-d.born)/d.life;ds[i].style.opacity=String(1-Math.max(0,age-.75)*2);if(age>=1){slots[i]=null;expired++}}
   const left=(end0-now)/1000;sh.clk(fmtT(left));sh.pg(1-left/p.T);sh.cnt(`Hits ${hits} · misses ${misses}`);if(left<=0)return end();requestAnimationFrame(loop)};
  const hit=i=>{const d=slots[i];if(!d)return;if(inArc(d)){hits++;slots[i]=null;fb.textContent='Hit';fb.style.color='var(--grn)'}else{misses++;let x=((d.th-d.a)%360+360)%360;let lt=x-d.w,er=360-x;if(d.sp<0){const y=((d.a+d.w-d.th)%360+360)%360;lt=y-d.w;er=360-y}if(lt<er){late++;offs.push(lt)}else{early++;offs.push(er)}fb.textContent=lt<er?`Late by ${Math.round(lt)}°`:`Early by ${Math.round(er)}°`;fb.style.color='var(--red)'}};
  $('#ds').onclick=e=>{const b=e.target.closest('.dial');if(b)hit(+b.dataset.i)};
  onKey(e=>{const n=+e.key;if(n>=1&&n<=p.maxD)hit(n-1)});
  cleanup.push(()=>{run=false});
  spawn(0);requestAnimationFrame(loop);
  const end=()=>{if(!run)return;run=false;const read=[`${hits} hits, ${misses} misses, ${expired} dials expired untouched.`,misses?`Of your misses, ${early} were early and ${late} late, by ${Math.round(avg(offs))}° on average. ${late>early?'You react after the needle enters the arc; start the click a little before it arrives.':early>late?'You fire too soon; wait until the needle has entered the arc.':'Your misses are balanced, so work on consistency rather than shifting your timing.'}`:'No misses: your timing is clean.',expired>hits/2?'Many dials expired: scan all dials continually rather than locking onto one.':''].filter(Boolean);
  done({score:hits-misses,head:`${hits-misses} pts`,lines:[['Hits',hits],['Misses (clicked outside)',misses],['Expired dials',expired]],
   what:'Timing and divided attention: predicting when a moving needle will be inside a target zone, across several dials at once. Points are hits minus misses.',read,
   tip:'Anticipate rather than react: begin the click when the needle is about a tenth of a turn before the arc. Watch the dial that will expire soonest first.'})};
  sh.quit(end);
 }},
{id:'pu',name:'Pump',skill:'Risk taking',time:'2–4 min',
 desc:'Each pump adds money to the balloon. Collect to bank it, or keep pumping and risk a pop that loses that balloon’s money. It measures risk appetite and how you adjust after a loss.',
 controls:'Pump button or Space. Collect button or Enter.',
 L:{easy:{n:10,M:[32],c:5},std:{n:15,M:[64],c:5},hard:{n:20,M:[128,32,8],c:5}},
 play(p,sh,done){
  const COL={128:'#1d5fd1',32:'#b8860b',8:'#e8251a',64:'#1d5fd1'};
  let b=0,pumps=0,T=0,M=0,bank=0,hist=[],busy=false;
  sh.el.innerHTML=`<div class="zap"><div style="width:100%"><svg viewBox="-60 -70 120 140" style="width:200px;height:230px"><g id="bl" class="balloon"><ellipse id="be" rx="20" ry="24" fill="#1d5fd1"/><path d="M-4,24 L4,24 L0,30 Z" id="bk" fill="#1d5fd1"/></g><path d="M0,30 C-6,45 6,55 0,68" fill="none" stroke="currentColor" stroke-opacity=".4"/></svg>
  <div style="display:flex;justify-content:center;gap:30px;flex-wrap:wrap"><div><div class="zinfo">This balloon</div><div class="rd" id="cv" style="font-size:30px">$0.00</div></div><div><div class="zinfo">Banked</div><div class="rd" id="bv" style="font-size:30px">$0.00</div></div></div>
  <div class="zbtns"><button class="btn pri" id="pm">Pump</button><button class="btn" id="co">Collect</button></div><div class="zinfo" id="fb">&nbsp;</div></div></div>`;
  const money=c=>'$'+(c/100).toFixed(2);
  const newB=()=>{if(b>=p.n)return end();pumps=0;M=pick(p.M);T=ri(1,M);const c=COL[M];$('#be').setAttribute('fill',c);$('#bk').setAttribute('fill',c);draw();sh.cnt(`Balloon ${b+1} of ${p.n}${p.M.length>1?' · colour matters':''}`);sh.pg(b/p.n);busy=false};
  const draw=()=>{const s=1+pumps*.025;$('#bl').setAttribute('transform',`scale(${Math.min(s,2.3)})`);$('#cv').textContent=money(pumps*p.c);$('#bv').textContent=money(bank)};
  const pump=()=>{if(busy)return;pumps++;if(pumps>=T){busy=true;hist.push({M,pumps,popped:true,T});$('#fb').textContent=`Popped at ${pumps} pumps`;$('#fb').style.color='var(--red)';$('#bl').setAttribute('transform','scale(0)');b++;later(900,newB)}else{draw();$('#fb').innerHTML='&nbsp;'}};
  const col=()=>{if(busy||!pumps)return;busy=true;bank+=pumps*p.c;hist.push({M,pumps,popped:false,T});$('#fb').textContent=`Banked ${money(pumps*p.c)}`;$('#fb').style.color='var(--grn)';draw();b++;later(700,newB)};
  $('#pm').onclick=pump;$('#co').onclick=col;onKey(e=>{if(e.key===' '){e.preventDefault();pump()}else if(e.key==='Enter'){e.preventDefault();col()}});
  const end=()=>{const safe=hist.filter(h=>!h.popped);const afterPop=hist.filter((h,i)=>i>0&&hist[i-1].popped).map(h=>h.pumps),afterCash=hist.filter((h,i)=>i>0&&!hist[i-1].popped).map(h=>h.pumps);
   const opt=hist.reduce((a,h)=>a+p.c*h.M/4,0),ratio=safe.length?avg(safe.map(h=>h.pumps/(h.M/2))):0,nm=m=>m===128?'Blue (max 128)':m===32?'Gold (max 32)':m===8?'Red (max 8)':`Blue (max ${m})`;
   const read=[`Max-EV play (stopping at M/2 pumps) averages ${money(opt)} over these ${hist.length} balloons; you banked ${money(bank)}.`,safe.length?`On balloons you cashed, you stopped at ${Math.round(ratio*100)}% of the max-EV point on average. ${ratio<.7?'You are leaving money on the table by stopping early.':ratio>1.3?'You push past the max-EV point, so pops are eating your gains.':'That is close to the value-maximising level.'}`:'',afterPop.length&&afterCash.length?`After a pop you pumped ${avg(afterPop).toFixed(1)} times on the next balloon, versus ${avg(afterCash).toFixed(1)} after a cash-out. ${avg(afterPop)<avg(afterCash)*.75?'A big drop after a loss suggests your plan shifts with recent results rather than staying fixed.':'Your behaviour stays steady after losses.'}`:''].filter(Boolean);
   done({score:bank,head:money(bank),what:'Risk taking under uncertainty: how much you push for reward when each step adds both gain and risk, and whether a recent loss changes your plan.',read,
    log:{title:'Balloon by balloon',head:['#','Balloon','Pumps','Would have popped at','Outcome','Max-EV stop'],rows:hist.map((h,k)=>[k+1,nm(h.M),h.pumps,h.T,h.popped?'<span class="mk bad">Popped</span>':`<span class="mk ok">+${money(h.pumps*p.c)}</span>`,h.M/2])},lines:[['Balloons popped',`${hist.filter(h=>h.popped).length} / ${hist.length}`],['Avg pumps on banked balloons',safe.length?avg(safe.map(h=>h.pumps)).toFixed(1):'—'],['Pumps after a pop vs after a cash-out',afterPop.length&&afterCash.length?`${avg(afterPop).toFixed(1)} vs ${avg(afterCash).toFixed(1)}`:'—'],['Max-EV target',p.M.map(m=>`${m/2} pumps${p.M.length>1?` (${m===128?'blue':m===32?'gold':'red'})`:''}`).join(', ')]],
    tip:`Here the pop point is uniform between 1 and the balloon's maximum M, so stopping at k pumps is worth k·(1 − k/M) and peaks at k = M/2. Big drops in pumping after a pop show loss-chasing caution rather than a plan.`})};
  sh.quit(end);newB();
 }},
{id:'sk',name:'Skyline',skill:'Planning',time:'Untimed',
 desc:'Rearrange the coloured blocks on three towers to match the target skyline in as few moves as possible. Towers have limited height. Planning before your first move is the skill being measured.',
 controls:'Click a tower to lift its top block, then click another tower to drop it.',
 L:{easy:{n:4,caps:[3,2,1],k:3,d:[2,3]},std:{n:5,caps:[3,2,1],k:3,d:[4,5]},hard:{n:5,caps:[4,3,2],k:4,d:[6,7,8]}},
 play(p,sh,done){
  const COLS=['#e8251a','#1d5fd1','#d9a400','#127a3e'];
  const ser=s=>s.map(x=>x.join('')).join('|');
  const moves=s=>{const out=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j&&s[i].length&&s[j].length<p.caps[j]){const t=s.map(x=>x.slice());t[j].push(t[i].pop());out.push(t)}return out};
  const bfs=(a)=>{const dist=new Map([[ser(a),0]]),q=[a],all=[a];while(q.length){const s=q.shift(),d=dist.get(ser(s));for(const t of moves(s)){const k=ser(t);if(!dist.has(k)){dist.set(k,d+1);q.push(t);all.push(t)}}}return{dist,all}};
  const pathTo=(a,g)=>{const par=new Map([[ser(a),null]]),q=[a];while(q.length){const s=q.shift();if(ser(s)===ser(g))break;for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j&&s[i].length&&s[j].length<p.caps[j]){const t=s.map(x=>x.slice());t[j].push(t[i].pop());const k=ser(t);if(!par.has(k)){par.set(k,[s,i,j]);q.push(t)}}}const mv=[];let k=ser(g);while(par.get(k)){const[s,i,j]=par.get(k);mv.unshift([i,j]);k=ser(s)}return mv};
  const randState=()=>{for(;;){const s=[[],[],[]];shuffle([...Array(p.k).keys()]).forEach(b=>{const ok=[0,1,2].filter(j=>s[j].length<p.caps[j]);s[pick(ok)].push(b)});return s}};
  let start,n=0,results=[],cur,goal,mv=0,sel=-1,t0=0,first=0,minD=0;
  const newP=()=>{if(n>=p.n)return end();cur=randState();const{dist,all}=bfs(cur);const d=pick(p.d);const c=all.filter(s=>dist.get(ser(s))===d);if(!c.length)return newP();goal=pick(c);minD=d;start=cur.map(x=>x.slice());mv=0;sel=-1;t0=performance.now();first=0;sh.cnt(`Puzzle ${n+1} of ${p.n} · minimum ${d} moves`);sh.pg(n/p.n);draw()};
  const tower=(s,i,mini)=>`<div class="peg ${mini?'mini':''} ${!mini&&sel===i?'sel':''}" ${mini?'':`data-i="${i}" role="button" tabindex="0" aria-label="Tower ${i+1}"`} style="min-height:${(mini?18:38)*p.caps[i]+12}px">${s[i].map(b=>`<div class="blk" style="background:${COLS[b]}"></div>`).join('')}</div>`;
  const draw=()=>{sh.el.innerHTML=`<div style="display:grid;gap:18px"><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap"><div><div class="zinfo" style="margin:0 0 6px">Target</div><div class="pegs" style="gap:10px;justify-content:flex-start">${[0,1,2].map(i=>tower(goal,i,true)).join('')}</div></div><div class="rd" style="font-size:28px">${mv} <span class="note">moves</span></div></div><div class="pegs" id="pg">${[0,1,2].map(i=>tower(cur,i,false)).join('')}</div><div class="zinfo" id="fb">Lift a block from any tower.</div></div>`;
   $('#pg').onclick=e=>{const t=e.target.closest('[data-i]');if(t)click(+t.dataset.i)}};
  const click=i=>{if(sel<0){if(cur[i].length){sel=i;draw()}return}if(i===sel){sel=-1;draw();return}if(cur[i].length>=p.caps[i]){sel=-1;draw();$('#fb').textContent='That tower is full';return}
   if(!first)first=performance.now()-t0;cur[i].push(cur[sel].pop());sel=-1;mv++;draw();if(ser(cur)===ser(goal)){results.push({min:minD,mv,plan:first,sol:pathTo(start,goal).map(([i,j])=>`${i+1}→${j+1}`).join(', ')});n++;$('#fb').textContent=mv===minD?'Solved in the minimum':`Solved in ${mv} (minimum ${minD})`;later(900,newP)}};
  onKey(e=>{const k=+e.key;if(k>=1&&k<=3)click(k-1)});
  const end=()=>{const eff=results.length?avg(results.map(r=>r.min/r.mv)):0;const pl=avg(results.map(r=>r.plan))/1000,ex=results.filter(r=>r.mv>r.min);
   const read=[results.length?`${results.filter(r=>r.mv===r.min).length} of ${results.length} solved in the minimum number of moves.`:'No puzzles solved.',results.length?`You planned for ${pl.toFixed(1)} s on average before the first move. ${ex.length&&pl<4?'Your extra moves came with short planning: spend a few more seconds before the first move.':ex.length?'You plan, but some routes were still longer than needed; compare your moves with the shortest solutions below.':'Planning time is paying off.'}`:''].filter(Boolean);
   done({what:'Planning: working out a sequence of moves in your head before acting. Efficiency is the minimum number of moves ÷ the moves you used.',read,log:results.length?{title:'Puzzle by puzzle (towers numbered left to right)',head:['#','Minimum','Your moves','Planning time','One shortest solution'],rows:results.map((r,k)=>[k+1,r.min,r.mv===r.min?`<span class="mk ok">${r.mv}</span>`:`<span class="mk bad">${r.mv}</span>`,(r.plan/1000).toFixed(1)+' s',r.sol])}:null,score:Math.round(eff*100*results.length/p.n),head:`${Math.round(eff*100)}% efficiency`,lines:[['Puzzles solved',`${results.length} / ${p.n}`],['Solved in the minimum',results.filter(r=>r.mv===r.min).length],['Avg planning time before first move',results.length?(avg(results.map(r=>r.plan))/1000).toFixed(1)+' s':'—']],tip:'Before touching anything, find which block must end up at the bottom of the tallest target tower and clear a path to it. Planning time is cheap; extra moves are not.'})};
  sh.quit(end);newP();
 }},
{id:'mf',name:'Mystery Figure',skill:'Deduction',time:'Untimed',
 desc:'Guess the hidden row of figures. After each guess you only learn how many figures are in exactly the right place, not which ones. Fewer guesses is better.',
 controls:'Click figures in the palette to fill the row, click a slot to clear it, then Check.',
 L:{easy:{n:2,s:3,k:4},std:{n:2,s:4,k:5},hard:{n:3,s:4,k:6}},
 play(p,sh,done){
  const SHP=[['circle','#e8251a'],['square','#1d5fd1'],['triangle','#127a3e'],['diamond','#b8860b'],['star','#7a3fb8'],['hex','#0f7f86']];
  const svg=(i,sz=34)=>{const[t,c]=SHP[i];const d={circle:'<circle r="13"/>',square:'<rect x="-12" y="-12" width="24" height="24" rx="2"/>',triangle:'<path d="M0,-14L13,11L-13,11Z"/>',diamond:'<path d="M0,-15L13,0L0,15L-13,0Z"/>',star:'<path d="M0,-15L4,-5L15,-5L6,2L9,13L0,6L-9,13L-6,2L-15,-5L-4,-5Z"/>',hex:'<path d="M-7,-13L7,-13L14,0L7,13L-7,13L-14,0Z"/>'}[t];return `<svg viewBox="-16 -16 32 32" width="${sz}" height="${sz}"><g fill="${c}">${d}</g></svg>`};
  const bound=Math.ceil(Math.log(p.k**p.s)/Math.log(p.s+1));
  let n=0,secret,guess,hist,att=[],past=[];
  const newP=()=>{if(n>=p.n)return end();secret=Array.from({length:p.s},()=>ri(0,p.k-1));guess=Array(p.s).fill(-1);hist=[];sh.cnt(`Puzzle ${n+1} of ${p.n} · ${p.s} slots, ${p.k} figures, repeats allowed`);sh.pg(n/p.n);draw()};
  const draw=()=>{sh.el.innerHTML=`<div style="display:grid;gap:6px">${hist.map((h,i)=>`<div class="mf-row"><span class="note" style="width:24px">${i+1}</span>${h.g.map(x=>`<span class="mf-slot" style="cursor:default">${svg(x)}</span>`).join('')}<span class="mf-fb"><b style="color:var(--ink)">${h.c}</b> in place</span></div>`).join('')}
   <div class="mf-row" style="margin-top:8px"><span class="note" style="width:24px">${hist.length+1}</span>${guess.map((x,i)=>`<button class="mf-slot" data-s="${i}" aria-label="Slot ${i+1}">${x>=0?svg(x):''}</button>`).join('')}<span class="mf-fb"></span></div>
   <div class="mf-pal">${Array.from({length:p.k},(_,i)=>`<button class="mf-slot" data-p="${i}" aria-label="${SHP[i][0]}">${svg(i)}</button>`).join('')}</div>
   <div class="zbtns"><button class="btn pri" id="ck" ${guess.includes(-1)?'disabled':''}>Check</button></div><div class="zinfo">Information-efficient play needs about ${bound}–${bound+2} guesses.</div></div>`;
   sh.el.onclick=e=>{const s=e.target.closest('[data-s]'),q=e.target.closest('[data-p]');if(s){guess[+s.dataset.s]=-1;draw()}else if(q){const i=guess.indexOf(-1);if(i>=0){guess[i]=+q.dataset.p;draw()}}else if(e.target.closest('#ck'))check()}};
  const check=()=>{if(guess.includes(-1))return;const c=guess.filter((x,i)=>x===secret[i]).length;hist.push({g:guess.slice(),c});guess=Array(p.s).fill(-1);if(c===p.s){att.push(hist.length);past.push({secret:secret.slice(),hist:hist.slice()});n++;draw();sh.el.insertAdjacentHTML('beforeend',`<div class="zinfo" style="color:var(--grn);font-weight:600">Solved in ${hist.length}</div>`);later(1200,newP)}else draw()};
  const end=()=>{const a=avg(att);const row=g=>`<span style="display:inline-flex;gap:2px;vertical-align:middle">${g.map(x=>svg(x,22)).join('')}</span>`;
   const read=[att.length?`You averaged ${a.toFixed(1)} guesses against an information bound of about ${bound}. ${a>bound+3?'Each guess can tell you a lot more: change fewer slots between guesses so each answer isolates one fact.':'That is efficient play.'}`:'No puzzles solved this time.','The bound comes from counting: there are '+p.k+'<sup>'+p.s+'</sup> = '+(p.k**p.s)+' possible rows, and each answer has at most '+(p.s+1)+' outcomes, so no strategy can be sure in fewer than about '+bound+' guesses.'];
   done({what:'Deduction: designing guesses that extract the most information, then reasoning from count-only feedback.',read,log:past.length?{title:'Your solved puzzles',head:['#','Hidden row','Guesses (with number in place)'],rows:past.map((x,k)=>[k+1,row(x.secret),x.hist.map(h=>`${row(h.g)} <b>${h.c}</b>`).join('<br>')])}:null,score:att.length?Math.round(bound/a*100*att.length/p.n):0,head:att.length?`${a.toFixed(1)} guesses`:'Not solved',lines:[['Puzzles solved',`${att.length} / ${p.n}`],['Information bound',`≈ ${bound} guesses`],['Gap to efficient play',att.length?`${(a-bound).toFixed(1)} guesses`:'—']],tip:'Change one or two slots at a time from a known baseline. A guess of all one figure tells you exactly how many of that figure there are.'})};
  sh.quit(end);newP();
 }}
];

function bestOf(g,lv){const b=store.get(`best:zap:${g.id}:${lv}`);return b?b.head:'—'}
function intro(g,lv,next){
 clearRun();
 app.innerHTML=`<div class="stagebox brief"><div class="card"><div style="color:var(--red);font-weight:600;font-size:13px">Stage 6 · Zap-N · ${esc(g.skill)}</div><h1 style="margin-top:6px">${esc(g.name)}</h1><p>${g.desc}</p>
 <div class="rules"><div><b>${esc(LV.find(x=>x[0]===lv)[1])}</b><span>level</span></div><div><b>${esc(g.time)}</b><span>typical length</span></div><div><b>${esc(bestOf(g,lv))}</b><span>your best at this level</span></div></div>
 <h3>Controls</h3><p class="note" style="font-size:15px">${g.controls}</p>
 <div class="acts" style="margin-top:20px"><button class="btn pri" id="go">Start</button><button class="btn ghost" id="back">All games</button><span class="sp"></span><span class="note">Press Enter to start</span></div></div></div>`;
 const go=()=>next();$('#go').onclick=go;$('#back').onclick=menu;onKey(e=>{if(e.key==='Enter'){e.preventDefault();go()}});$('#go').focus();window.scrollTo(0,0);
}
function play(g,lv,after){const sh=shell(g,LV.find(x=>x[0]===lv)[1]);let fin=false;g.play(g.L[lv],sh,r=>{if(fin)return;fin=true;clearRun();after(r)})}
function single(g,lv){intro(g,lv,()=>play(g,lv,r=>{const k=`best:zap:${g.id}:${lv}`,prev=store.get(k);const nb=!prev||r.score>prev.score;if(nb)store.set(k,{score:r.score,head:r.head});resultView([{g,lv,r}],()=>single(g,lv),nb&&prev)}))}
function resultView(rs,again,newBest){
 app.innerHTML=`<div class="stagebox">${rs.map(({g,lv,r})=>`<div class="card" style="margin-bottom:14px"><div style="color:var(--red);font-weight:600;font-size:13px">Zap-N · ${esc(g.name)} · ${esc(LV.find(x=>x[0]===lv)[1])}</div><div class="score" style="margin-bottom:6px"><div class="big" style="font-size:clamp(44px,7vw,68px)">${r.head}</div></div>
  <dl class="kv">${r.lines.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
  <div class="ex">${r.what?`<h4>What this game measures</h4><p>${r.what}</p>`:''}${r.read&&r.read.length?`<h4>Reading your numbers</h4><ul class="ex-steps">${r.read.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<h4>How to improve</h4><p>${r.tip}</p></div>
  ${r.log?`<details open style="margin-top:12px"><summary style="cursor:pointer;font-weight:600">${r.log.title}</summary><div style="overflow-x:auto"><table class="wk"><thead><tr>${r.log.head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${r.log.rows.map(rw=>`<tr>${rw.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`:''}</div>`).join('')}
 ${newBest?'<p class="note">New best at this level.</p>':''}<div class="acts"><button class="btn pri" id="again">Play again</button><button class="btn" id="menu">All games</button><button class="btn ghost" id="home2">Back to stages</button></div></div>`;
 $('#again').onclick=again;$('#menu').onclick=menu;$('#home2').onclick=home;window.scrollTo(0,0);
}
function menu(){
 clearRun();location.hash='zap';
 app.innerHTML=`<div class="wrap"><section class="hero" style="padding-bottom:6px"><h1>Zap-N games</h1><p>Optiver’s final stage is one or more short neuro-assessment games, each 2–15 minutes and scored separately. These nine train the faculties TraderMath lists for the stage. Standard is the TraderMath-style setting; there is no fixed TraderMath sample for games.</p></section>
 <div class="games">${GAMES.map(g=>`<article class="game"><div class="note" style="color:var(--red);font-weight:600">${esc(g.skill)} · ${esc(g.time)}</div><h3>${esc(g.name)}</h3><p>${g.desc}</p><div class="lv">${LV.map(([k,l])=>`<button data-g="${g.id}" data-l="${k}" class="${k==='std'?'smp':''}">${l}</button>`).join('')}</div><div class="best">Best: ${LV.map(([k,l])=>`${l.slice(0,4)} ${esc(bestOf(g,k))}`).join(' · ')}</div></article>`).join('')}</div>
 <div class="acts" style="padding:20px 0 48px"><button class="btn pri" id="bat">Full battery: 4 random games</button><button class="btn ghost" id="back">Back to stages</button></div></div>`;
 $$('.lv button').forEach(b=>b.onclick=()=>single(GAMES.find(g=>g.id===b.dataset.g),b.dataset.l));$('#bat').onclick=battery;$('#back').onclick=home;window.scrollTo(0,0);
}
function battery(){const list=shuffle(GAMES).slice(0,4);const rs=[];const step=k=>{if(k>=list.length){const sc=rs.reduce((a,x)=>a+(x.r.max?x.r.score/x.r.max:Math.min(1,x.r.score/100)),0);store.set('best:zap:full',{score:'Completed',max:'',date:Date.now()});return resultView(rs,battery,false)}const g=list[k];intro(g,'std',()=>play(g,'std',r=>{rs.push({g,lv:'std',r});step(k+1)}))};step(0)}

TESTS.push({id:'zap',stage:6,name:'Zap-N',skill:'Neuro games',zap:true,
 blurb:'One or more short neuro-assessment games: task switching, conflict, memory spans, perceptual speed, arithmetic, timing, risk, planning and deduction.',
 chips:['9 games','3 levels each','2–15 min per game','Scored separately'],
 variants:{full:{desc:'Four random games back to back at the standard level, the way a battery feels on the day.',facts:[['4','games'],['Standard','level'],['≈12 min','total']]}},
 gamesBest:()=>{const n=GAMES.filter(g=>LV.some(([k])=>store.get(`best:zap:${g.id}:${k}`))).length;return `${n} of 9 games played`},
 gamesMenu:menu,runBattery:battery,fmtBest:b=>'Completed once'});
window.__zap={GAMES};
})();
