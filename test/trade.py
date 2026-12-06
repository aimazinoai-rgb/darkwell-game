import asyncio
from playwright.async_api import async_playwright
async def login(b, name, cls, errs):
    pg = await b.new_page(viewport={'width':1280,'height':720}); pg.on('pageerror', lambda e: errs.append(name+' '+str(e)))
    await pg.goto('http://localhost:7777'); await pg.wait_for_timeout(700)
    await pg.fill('#cname', name); await pg.fill('#cpass','1234'); await pg.click('#newtog'); await pg.click(f'#classes [data-k="{cls}"]'); await pg.click('#go'); await pg.wait_for_timeout(2500); return pg
async def main():
    errs=[]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        a = await login(b,'Baba','barb',errs); c = await login(b,'Kizim','sorc',errs)
        await a.evaluate("game.send({t:'unequip',s:'weapon'})"); await a.wait_for_timeout(400)
        await a.keyboard.press('p'); await a.wait_for_timeout(600); await a.click('[data-pa="tr_req"][data-n="Kizim"]'); await a.wait_for_timeout(600)
        await c.click('#trinv [data-a="1"]'); await a.wait_for_timeout(800)
        await a.click('[data-ti="0"]'); await a.wait_for_timeout(500)
        await a.fill('#trgold','25'); await a.click('[data-tr="gold"]'); await a.wait_for_timeout(500)
        await a.click('[data-tr="lock"]'); await c.wait_for_timeout(500); await c.click('[data-tr="lock"]'); await a.wait_for_timeout(600)
        await a.screenshot(path='/home/claude/shots/trade.png')
        await a.click('[data-tr="conf"]'); await c.wait_for_timeout(300); await c.click('[data-tr="conf"]'); await a.wait_for_timeout(800)
        print('Baba gold', await a.text_content('#gold'), '| Kizim gold', await c.text_content('#gold'), '| Kizim inv', await c.evaluate("game.inv.inv.map(i=>i.name)"))
        print(errs or 'no errors'); await b.close()
asyncio.run(main())
