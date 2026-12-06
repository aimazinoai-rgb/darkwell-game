import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=False)
        pg = await b.new_page(viewport={'width':960,'height':540}); errs=[]; pg.on('pageerror', lambda e: errs.append(e.stack[:400])); pg.on('console', lambda m: errs.append('C:'+m.text[:200]) if m.type in('error','warning') else None)
        await pg.goto('http://localhost:7777'); await pg.evaluate(f"localStorage.setItem('kul_set', JSON.stringify({{q:{sys.argv[2]}}}))"); await pg.reload(); await pg.wait_for_timeout(8000)
        await pg.wait_for_selector('#lgo', state='visible', timeout=120000); await pg.fill('#cname','Tester'); await pg.fill('#cpass','1234'); await pg.click('#lgo'); await pg.wait_for_timeout(8000)
        for z in sys.argv[1].split(','):
            await pg.evaluate(f"game.send({{t:'portal',zone:'{z}'}})")
            for i in range(6):
                await pg.wait_for_timeout(15000)
                try: print(z, i, await asyncio.wait_for(pg.evaluate("[document.querySelector('#zname')&&document.querySelector('#zname').textContent, game.zoneId||game.zkey, game.world.walls&&game.world.walls.map(w=>w.pos.length), game.renderer.info.render.calls, game.renderer.info.render.triangles]"), 20))
                except Exception as e: print(z,i,'HANG',e)
                if i<5: continue
                cdp = await pg.context.new_cdp_session(pg); import base64; r = await cdp.send('Page.captureScreenshot', {'format':'jpeg','quality':80}); open(f'shots/P_{z}.jpg','wb').write(base64.b64decode(r['data']))
        print(errs[:8]); print(await pg.evaluate("JSON.stringify(game.logs.filter(l=>l.includes('HATA')).slice(-12))")); await b.close()
asyncio.run(main())
