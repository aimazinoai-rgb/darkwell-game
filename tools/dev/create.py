import asyncio, base64
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=False)
        pg = await b.new_page(viewport={'width':1280,'height':800}); errs=[]; pg.on('pageerror', lambda e: errs.append(e.stack[:300]))
        await pg.goto('http://localhost:7777'); await pg.wait_for_timeout(45000)
        await pg.click('#newtog'); await pg.wait_for_timeout(500)
        await pg.click('#races .card[data-k=orc]'); await pg.wait_for_timeout(1500)
        await pg.click('[data-lkk=s][data-lki="5"]'); await pg.wait_for_timeout(1500)
        await pg.click('[data-lkk=w][data-lki="4"]'); await pg.wait_for_timeout(1500)
        await pg.click('[data-lkk=h][data-lki="4"]'); await pg.wait_for_timeout(2500)
        el = await pg.query_selector('#create'); await el.scroll_into_view_if_needed()
        await el.screenshot(path='shots/create.png')
        print(errs[:3]); await b.close()
asyncio.run(main())
