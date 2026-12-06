import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':960,'height':540}); errs=[]; pg.on('pageerror', lambda e: errs.append(e.stack[:300]))
        pg.on('console', lambda m: m.type in ('error','warning') and 'GPU stall' not in m.text and errs.append(m.text[:200]))
        pg.on('response', lambda r: r.status>=400 and errs.append(str(r.status)+' '+r.url))
        await pg.goto('http://localhost:7777'); await pg.wait_for_timeout(10000)
        await pg.evaluate("game.setSetting('q',"+sys.argv[1]+")")
        await pg.wait_for_selector('#lgo', state='visible', timeout=120000); await pg.fill('#cname','Tester'); await pg.fill('#cpass','1234'); await pg.click('#lgo'); await pg.wait_for_timeout(7000)
        await pg.screenshot(path='/home/claude/shots/z_town.png', timeout=90000)
        for z in sys.argv[2].split(','):
            await pg.evaluate(f"game.send({{t:'portal',zone:'{z}'}})"); await pg.wait_for_timeout(6000)
            await pg.evaluate("game.send({t:'dbg_spawn'})"); await pg.wait_for_timeout(3000)
            fps = await pg.evaluate("document.querySelector('#fps').textContent")
            await pg.screenshot(path=f'/home/claude/shots/z_{z}.png', timeout=90000); print(z, fps)
        print(errs[:10] or 'no errors'); await b.close()
asyncio.run(main())
