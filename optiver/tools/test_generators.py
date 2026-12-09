"""Stress-test every question generator: answer keys, option sets, arbitrage recipes, ranking gaps.

Requires:  pip install playwright && python -m playwright install chromium
Run from the repo root:  python3 tools/test_generators.py
Set CHROME_PATH to use an installed Chrome instead of Playwright's Chromium.
"""
import asyncio, json, os, pathlib, sys
from playwright.async_api import async_playwright
URL = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
LAUNCH = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
JS = r"""
() => {
 const errs=[]; const N=300;
 const chk=(c,m)=>{if(!c) errs.push(m)};
 // BTO
 const B=window.__bto;
 for(const [nm,arr] of [['easy',B.easy],['med',B.med],['hard',B.hard]]) arr.forEach((f,fi)=>{for(let k=0;k<N;k++){let it;try{it=f()}catch(e){errs.push(`bto ${nm}${fi} throw ${e}`);break}
   chk(it.opts.length>=4,`bto ${nm}${fi} few opts ${it.opts.length} ${it.q}`); chk(it.ans>=0&&it.ans<it.opts.length,`bto ${nm}${fi} ans idx`);
   chk(new Set(it.opts).size===it.opts.length,`bto ${nm}${fi} dup opts`); chk(isFinite(it.v)&&it.v>=0&&it.v<=1,`bto ${nm}${fi} v ${it.v}`);}});
 // NL
 const L=window.__nl; const same=(a,b)=>Array.isArray(a)?Array.isArray(b)&&a[0]===b[0]&&a[1]===b[1]:a===b;
 for(const [nm,arr] of [['easy',L.easy],['med',L.med],['hard',L.hard]]) arr.forEach((f,fi)=>{for(let k=0;k<N;k++){let it;try{it=f()}catch(e){errs.push(`nl ${nm}${fi} throw ${e}`);break}
   chk(it.opts.length===5,`nl ${nm}${fi} opts ${it.opts.length} ${JSON.stringify(it.terms)}`); chk(same(it.opts[it.ans],it.next),`nl ${nm}${fi} ans`);
   chk(it.terms.length>=5,`nl ${nm}${fi} short`); chk(it.terms.every(x=>Array.isArray(x)?Number.isInteger(x[0])&&Number.isInteger(x[1]):Number.isInteger(x)),`nl ${nm}${fi} nonint ${JSON.stringify(it.terms)}`);
   chk(Array.isArray(it.next)||Math.abs(it.next)<1e7,`nl ${nm}${fi} huge ${it.next}`);}});
 // LL
 const LL=window.__ll; const gens={m2:()=>LL.markov(2),m3:()=>LL.markov(3),mp:()=>LL.markov(100,true),mp99:()=>LL.markov(99,true),ma:()=>LL.markov(100,false),fc:LL.forecast,tb:LL.table,cj:()=>LL.conj(false),cjh:()=>LL.conj(true),de:()=>LL.dice(false),dh:()=>LL.dice(true)};
 const kinds={};
 for(const [nm,f] of Object.entries(gens)) for(let k=0;k<120;k++){let it;try{it=f()}catch(e){errs.push(`ll ${nm} throw ${e.stack}`);break}
   if(!it){errs.push(`ll ${nm} undefined`);break}
   chk(it.st.length===3,`ll ${nm} st`); const ps=it.order.map(i=>it.st[i].p); chk(ps[0]>ps[1]&&ps[1]>ps[2],`ll ${nm} ties ${ps}`); kinds[nm]=(kinds[nm]||0)+1;}
 LL.SAMPLE.forEach((it,i)=>chk(JSON.stringify(it.order)===JSON.stringify(i===0?[2,1,0]:[0,2,1]),`ll sample ${i} order ${it.order}`));
 // IV
 const I=window.__iv;
 for(const [nm,arr] of [['easy',I.easy],['med',I.med],['hard',I.hard]]) arr.forEach((f,fi)=>{for(let k=0;k<N;k++){let it;try{it=f()}catch(e){errs.push(`iv ${nm}${fi} throw ${e}`);break} chk(isFinite(it.truth)&&it.truth>0,`iv ${nm}${fi} truth ${it.truth}`)}});
 chk(I.sc(42,[30,60])===.5 && I.sc(42,[43,50])===0 && I.sc(42,[0,50])===0,'iv score');
 // OB
 const O=window.__ob;
 for(const kind of ['direct','bundle','mixed','ratio','synth','chain']) for(let k=0;k<N;k++){const it=O.build(kind); if(!it){errs.push('ob null '+kind);break}
   const net={}; it.recipe.forEach(([i,s,q])=>{Object.entries(it.cards[i].comp).forEach(([p,n])=>net[p]=(net[p]||0)+(s==='b'?1:-1)*n*q)}); chk(Object.values(net).every(v=>v===0),`ob ${kind} net`);
   chk(O.cash(it.cards,it.recipe)===it.profit&&it.profit>0,`ob ${kind} profit`); chk(it.cards.every(c=>c.sell<c.buy&&c.sell>0),`ob ${kind} prices ${JSON.stringify(it.cards)}`); chk(it.recipe.every(r=>r[2]<=6),`ob ${kind} qty`);}
 O.SAMPLE.forEach((it,i)=>chk(O.cash(it.cards,it.recipe)===it.profit,`ob sample ${i}`));
 // Games, EV & variance: closest option must be the marked answer
 (window.BTO_GAMES||[]).forEach((fn,fi)=>{for(let k=0;k<N;k++){let it;try{it=fn()}catch(e){errs.push(`games${fi} throw ${e}`);break}
   const vals=it.opts.map(o=>parseFloat(String(o).replace(/,/g,'')));
   chk(it.opts.length===5,`games${fi} opts ${it.opts.length}`); chk(new Set(it.opts).size===5,`games${fi} dup ${it.opts}`);
   chk(Number.isFinite(it.v),`games${fi} v ${it.v}`);
   const logm=vals.every(x=>x>0)&&vals[4]/vals[0]>500; const dist=x=>logm?Math.abs(Math.log(x/it.v)):Math.abs(x-it.v);
   const best=vals.map((x,i)=>[dist(x),i]).sort((a,b)=>a[0]-b[0]);
   chk(best[0][1]===it.ans,`games${fi} closest ${it.v} opts ${it.opts} ans ${it.opts[it.ans]} :: ${it.q.slice(0,70)}`);}});
 // sample answer checks
 const bs=B.SAMPLE; chk(bs[4].opts[bs[4].ans]==='0.788'&&bs[5].opts[bs[5].ans]==='0.155','bto sample');
 return {errs:[...new Set(errs)].slice(0,40), n:errs.length, kinds, llsample:LL.SAMPLE.map(x=>x.st.map(s=>s.p))};
}
"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--no-sandbox'],**LAUNCH)
    pg=await b.new_page()
    errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL)
    await pg.wait_for_timeout(500)
    r=await pg.evaluate(JS)
    print(json.dumps(r,indent=1)); print('pageerrors',errs)
    await b.close()
    sys.exit(1 if r['errs'] or errs else 0)
asyncio.run(main())
