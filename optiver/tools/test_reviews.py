"""Render every post-game review with right, wrong, skipped and edge-case answers,
and fail on any exception or stray 'undefined' / 'NaN' text. Also plays each Zap-N
game briefly and checks its breakdown screen.

Run from the optiver folder:  python3 tools/test_reviews.py
"""
import asyncio, json, os, pathlib, sys
from playwright.async_api import async_playwright
URL = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
LAUNCH = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
JS = r"""
() => {
 const bad=[]; let n=0;
 const chk=(html,tag)=>{n++; const t=html.replace(/<[^>]+>/g,' '); if(/undefined|NaN|\[object /.test(t)) bad.push(tag+': '+t.match(/.{0,60}(undefined|NaN|\[object ).{0,40}/)[0]); };
 for(const t of TESTS.filter(x=>!x.zap)) for(const vk of ['sample','easy','hard','full',...(t.extraVariants||[]).map(x=>x[0])]) for(let rep=0;rep<(vk==='sample'?1:6);rep++){
   const items=t.make(vk);
   items.forEach((it,i)=>{
     const resps=[null];
     if(t.id==='bto'||t.id==='nl'){ it.opts.forEach((_,k)=>resps.push(k)); }
     if(t.id==='ll'){ resps.push([0,1,2],[2,1,0],[1,0,2],it.order.slice()); }
     if(t.id==='iv'){ const v=it.truth; resps.push([v*.9,v*1.1],[v*1.2,v*1.3],[0,v*2],[v,v]); }
     if(t.id==='ob'){ const pos=it.cards.map(()=>({s:0,b:0})); it.recipe.forEach(([c,s,q])=>pos[c][s]+=q); resps.push({pos,cash:it.profit}); }
     for(const r of resps){ try{ chk(t.review(it,r),`${t.id}/${vk}#${i} r=${JSON.stringify(r)}`); chk(t.summary(it),`${t.id} summary`); const g=t.grade(it,r); if(!isFinite(g.pts)) bad.push(`${t.id} grade`);}catch(e){ bad.push(`${t.id}/${vk}#${i} threw ${e.message}`); } }
   });
 }
 return {n, bad:[...new Set(bad)].slice(0,25), nbad:bad.length};
}
"""
async def play(pg, gid, lv):
    await pg.evaluate("TESTS.find(x=>x.zap).gamesMenu()"); await pg.wait_for_timeout(200)
    await pg.click(f'.lv button[data-g="{gid}"][data-l="{lv}"]'); await pg.click('#go'); await pg.wait_for_timeout(700)
    if gid in ('ts','rc'):
        for k in range(8): await pg.keyboard.press('f' if k%2 else 'j'); await pg.wait_for_timeout(450)
    elif gid=='pc':
        await pg.wait_for_timeout(5500); await pg.keyboard.type('1234'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(1300)
    elif gid=='cm':
        for k in range(6): await pg.keyboard.press(str(k%3+1)); await pg.wait_for_timeout(150)
    elif gid=='tn':
        await pg.fill('#ex','1+1'); await pg.keyboard.press('Enter'); await pg.click('#sk'); await pg.click('#sk')
    elif gid=='ss':
        for k in range(8): await pg.keyboard.press('1'); await pg.wait_for_timeout(250)
    elif gid=='pu':
        for k in range(4):
            for j in range(3): await pg.click('#pm')
            if await pg.locator('#co').is_enabled(): await pg.click('#co')
            await pg.wait_for_timeout(1000)
    elif gid=='sk':
        for k in range(6):
            await pg.locator('.peg[data-i]').nth(k%3).click(); await pg.locator('.peg[data-i]').nth((k+1)%3).click(); await pg.wait_for_timeout(100)
    elif gid=='mf':
        for g in range(3):
            for _ in range(4 if lv!='easy' else 3): await pg.locator('[data-p]').nth(g).click()
            await pg.click('#ck'); await pg.wait_for_timeout(100)
    if await pg.locator('#quit').count(): await pg.click('#quit')
    await pg.wait_for_timeout(300)
    txt = await pg.locator('#app').inner_text()
    return txt
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--no-sandbox'],**LAUNCH)
    pg=await b.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(300)
    r=await pg.evaluate(JS)
    print('reviews rendered:',r['n'],'problems:',r['nbad']); [print('  ',x) for x in r['bad']]
    zbad=[]
    for gid in ['ts','rc','pc','cm','tn','ss','pu','sk','mf']:
        for lv in ['easy','hard']:
            t=await play(pg,gid,lv)
            if 'What this game measures' not in t: zbad.append(f'{gid}/{lv}: no breakdown')
            if 'undefined' in t or 'NaN' in t: zbad.append(f'{gid}/{lv}: '+t[max(0,t.find("undefined"),t.find("NaN"))-60:][:120])
    print('zap problems:',zbad); print('page errors:',errs)
    await b.close()
    sys.exit(1 if r['nbad'] or zbad or errs else 0)
asyncio.run(main())
