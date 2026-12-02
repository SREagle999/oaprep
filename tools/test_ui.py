"""Click through every stage, variant and Zap-N game; fail on any page error. Screenshots go to tools/screens/.

Requires:  pip install playwright && python -m playwright install chromium
Run from the repo root:  python3 tools/test_ui.py
Set CHROME_PATH to use an installed Chrome instead of Playwright's Chromium.
"""
import asyncio, json, os, pathlib, sys
from playwright.async_api import async_playwright
URL = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
LAUNCH = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
SHOTS = pathlib.Path(__file__).resolve().parent / 'screens'; SHOTS.mkdir(exist_ok=True)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--no-sandbox'],**LAUNCH)
    pg=await b.new_page(viewport={'width':1200,'height':900})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
    await pg.goto(URL); await pg.wait_for_timeout(400)
    await pg.screenshot(path=str(SHOTS)+'/s_home.png',full_page=False)
    for tid in ['bto','nl','ll','iv','ob']:
      for vk in ['sample','easy','hard','full']:
        await pg.click('#home'); await pg.wait_for_timeout(100)
        await pg.click(f'.key[data-t="{tid}"][data-v="{vk}"]'); await pg.wait_for_timeout(100)
        await pg.click('#go'); await pg.wait_for_timeout(200)
        if vk=='sample': await pg.screenshot(path=str(SHOTS)+f'/s_{tid}.png',full_page=True)
        # answer a couple then end
        for k in range(3):
          if tid in ('bto','nl'):
            if await pg.locator('.opt').count(): await pg.locator('.opt').first.click()
          elif tid=='ll':
            if await pg.locator('#sub').count(): await pg.click('#sub')
          elif tid=='iv':
            if await pg.locator('#lo').count(): await pg.fill('#lo','1'); await pg.fill('#hi','100000'); await pg.click('#sub')
          elif tid=='ob':
            if await pg.locator('#skip').count(): await pg.click('#skip')
          await pg.wait_for_timeout(80)
        if await pg.locator('#quit').count(): await pg.click('#quit')
        await pg.wait_for_timeout(150)
        ok=await pg.locator('#again').count()
        if not ok: errs.append(f'no results {tid} {vk}')
        if vk=='sample': await pg.screenshot(path=str(SHOTS)+f'/r_{tid}.png',full_page=False)
    # orderbook solve sample puzzle 1: buy bundle(2) sell grapes x2
    await pg.click('#home'); await pg.click('.key[data-t="ob"][data-v="sample"]'); await pg.click('#go'); await pg.wait_for_timeout(200)
    await pg.click('.ob-side.b[data-i="2"]'); await pg.click('.ob-side.s[data-i="1"]'); await pg.click('.ob-side.s[data-i="1"]'); await pg.click('#sub'); await pg.wait_for_timeout(150)
    print('ob advanced:', await pg.locator('#cnt').inner_text())
    await pg.click('.ob-side.b[data-i="0"]'); await pg.click('#sub'); await pg.wait_for_timeout(100)
    print('ob wrong flash:', await pg.locator('#fl').inner_text())
    await pg.screenshot(path=str(SHOTS)+'/s_ob2.png',full_page=True)
    # zap
    await pg.click('#home'); await pg.click('.key[data-t="zap"][data-v="games"]'); await pg.wait_for_timeout(150)
    await pg.screenshot(path=str(SHOTS)+'/s_zap.png',full_page=False)
    for gid in ['ts','rc','pc','cm','tn','ss','pu','sk','mf']:
      for lv in ['easy','hard']:
        if await pg.locator('#menu').count(): await pg.click('#menu')
        await pg.wait_for_timeout(150)
        await pg.click(f'.lv button[data-g="{gid}"][data-l="{lv}"]'); await pg.click('#go'); await pg.wait_for_timeout(1500)
        if lv=='hard': await pg.screenshot(path=str(SHOTS)+f'/z_{gid}.png',full_page=False)
        if gid=='pu': await pg.click('#pm'); await pg.click('#pm'); await pg.click('#co')
        if gid=='sk': await pg.locator('.peg[data-i]').first.click(); await pg.locator('.peg[data-i]').nth(1).click()
        if gid=='mf': 
          for _ in range(4): await pg.locator('[data-p]').first.click()
          await pg.click('#ck')
        await pg.click('#quit'); await pg.wait_for_timeout(200)
        if not await pg.locator('#again').count(): errs.append(f'no zap result {gid} {lv}')
    await pg.screenshot(path=str(SHOTS)+'/z_res.png',full_page=False)
    print('errors',errs)
    failed=bool(errs)
    # narrow
    pg2=await b.new_page(viewport={'width':390,'height':844})
    await pg2.goto(URL); await pg2.wait_for_timeout(300)
    await pg2.screenshot(path=str(SHOTS)+'/m_home.png')
    w=await pg2.evaluate('document.documentElement.scrollWidth'); print('mobile width',w)
    await pg2.click('.key[data-t="ob"][data-v="sample"]'); await pg2.click('#go'); await pg2.wait_for_timeout(200)
    await pg2.screenshot(path=str(SHOTS)+'/m_ob.png',full_page=True)
    print('mobile width ob',await pg2.evaluate('document.documentElement.scrollWidth'))
    await b.close()
    sys.exit(1 if failed else 0)
asyncio.run(main())
