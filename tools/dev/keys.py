import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=False)
        pg = await b.new_page(viewport={'width':640,'height':360})
        await pg.goto('http://localhost:7777'); await pg.evaluate("localStorage.setItem('kul_set', JSON.stringify({q:3}))"); await pg.reload(); await pg.wait_for_timeout(5000)
        await pg.wait_for_selector('#lgo', state='visible', timeout=120000); await pg.fill('#cname','Tester'); await pg.fill('#cpass','1234'); await pg.click('#lgo')
        await pg.evaluate("window.__K=[]; window.__S=new WeakSet(); setInterval(()=>{if(!window.game||!game.renderer)return; for(const q of game.renderer.info.programs) if(!__S.has(q)){__S.add(q); __K.push([q.name, performance.now()|0, game.renderer.info.programs.length, game.zone&&game.zone.name]);} if(!window.__H && game.zone && document.querySelector('#loading').classList.contains('hidden')) window.__H=performance.now()|0},50)")
        await pg.wait_for_timeout(130000)
        print(await pg.evaluate("window.__H"), await pg.evaluate("JSON.stringify(__K.filter(k=>k[1]>window.__H))"))
        await b.close()
asyncio.run(main())
