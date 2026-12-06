import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:7777'); await pg.wait_for_timeout(4000); await pg.evaluate("game.setSetting('q',3)")
        await pg.fill('#cname','Emre'); await pg.fill('#cpass','1234'); await pg.click('#lgo'); await pg.wait_for_timeout(4000)
        await pg.evaluate("game.send({t:'portal',zone:'d1',tier:0})"); await pg.wait_for_timeout(6000)
        await pg.screenshot(path='/home/claude/shots/q3.png'); print(errs[:5] or 'no errors'); await b.close()
asyncio.run(main())
