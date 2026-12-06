import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=False)
        pg = await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(e.stack[:300]))
        await pg.goto('http://localhost:7777'); await pg.evaluate("localStorage.setItem('kul_set', JSON.stringify({q:0}))"); await pg.reload(); await pg.wait_for_timeout(4000)
        await pg.wait_for_selector('#lgo', state='visible', timeout=120000); await pg.fill('#cname','Tester'); await pg.fill('#cpass','1234'); await pg.click('#lgo'); await pg.wait_for_timeout(30000)
        await pg.evaluate("game.ui.open('skills')"); await pg.wait_for_timeout(3000)
        await pg.screenshot(path='shots/panel.png')
        print(errs[:3]); await b.close()
asyncio.run(main())
