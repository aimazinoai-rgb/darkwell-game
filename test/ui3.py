import asyncio
from playwright.async_api import async_playwright
async def login(b, name, pw, cls=None, errs=None):
    pg = await b.new_page(viewport={'width':1280,'height':720})
    pg.on('pageerror', lambda e: errs.append(name+' PAGEERR '+str(e)))
    await pg.goto('http://localhost:7777'); await pg.wait_for_timeout(800)
    await pg.fill('#cname', name); await pg.fill('#cpass', pw)
    if cls:
        await pg.click('#newtog'); await pg.click(f'#classes [data-k="{cls}"]'); await pg.click('#go')
    else: await pg.click('#lgo')
    await pg.wait_for_timeout(1500); return pg
async def main():
    errs=[]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        a = await login(b,'Emre','1234','barb',errs)
        c = await login(b,'Ali','abcd','sorc',errs)
        bad = await login(b,'Ali','yanlis',None,errs)
        print('wrong pw msg:', await bad.text_content('#lerr'))
        bad2 = await login(b,'Emre','0000',None,errs)
        print('wrong admin msg:', await bad2.text_content('#lerr'))
        print('admin btn visible:', await a.is_visible('#admbtn'), ' player admin btn:', await c.is_visible('#admbtn'))
        await a.click('#admbtn'); await a.wait_for_timeout(800)
        await a.click('[data-adm="view"][data-n="Ali"]'); await a.wait_for_timeout(300)
        await a.click('[data-adm="gold"]'); await a.wait_for_timeout(800)
        await a.screenshot(path='/home/claude/shots/admin.png')
        print('Ali gold:', await c.text_content('#gold'))
        # güncelleme bildirimi simülasyonu
        await c.evaluate("game.onMsg({t:'update',ver:'1.3.0',notes:'Yeni zindan'})"); await c.wait_for_timeout(300)
        await c.screenshot(path='/home/claude/shots/update.png')
        print('\n'.join(errs) or 'no errors'); await b.close()
asyncio.run(main())
