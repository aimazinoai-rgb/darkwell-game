import asyncio
from playwright.async_api import async_playwright
async def login(b, name, pw, cls, errs, mobile=False):
    ctx = await b.new_context(viewport={'width':800,'height':384} if mobile else {'width':1280,'height':720}, has_touch=mobile, is_mobile=mobile, device_scale_factor=2 if mobile else 1)
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name+' PAGEERR '+str(e)))
    await pg.goto('http://localhost:7777'); await pg.wait_for_timeout(800)
    await pg.fill('#cname', name); await pg.fill('#cpass', pw)
    await pg.click('#newtog'); await pg.click(f'#classes [data-k="{cls}"]'); await pg.click('#go'); await pg.wait_for_timeout(1500); return pg
async def main():
    errs=[]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        a = await login(b,'Emre','1234','barb',errs)
        c = await login(b,'Ayse','abcd','hunter',errs, mobile=True)
        await a.keyboard.press('p'); await a.wait_for_timeout(700)
        await a.click('[data-pa="pinv"][data-n="Ayse"]'); await a.wait_for_timeout(700)
        print('invite visible on Ayse:', await c.is_visible('#pinv'))
        await c.tap('#pinv [data-a="1"]'); await c.wait_for_timeout(1500)
        await a.keyboard.press('Escape'); await a.wait_for_timeout(200)
        await a.evaluate("game.send({t:'chat',text:'Merhaba parti',ch:'p'})"); await a.evaluate("game.send({t:'chat',text:'Herkese selam',ch:'g'})"); await a.evaluate("game.send({t:'chat',text:'gizli',ch:'w',to:'Ayse'})")
        await a.wait_for_timeout(1200)
        print('Ayse chat:', await c.inner_text('#chatlog'))
        print('Emre party hud:', await a.inner_text('#party'))
        await c.screenshot(path='/home/claude/shots/m_town.png')
        await c.evaluate("game.send({t:'portal',zone:'wilds'})"); await c.wait_for_timeout(2500)
        await c.screenshot(path='/home/claude/shots/m_wilds.png')
        await c.tap('#chatbtn'); await c.wait_for_timeout(300); await c.screenshot(path='/home/claude/shots/m_chat.png')
        await a.click('#admbtn'); await a.wait_for_timeout(600); await a.click('[data-adm="log"]'); await a.wait_for_timeout(600)
        await a.screenshot(path='/home/claude/shots/adm_log.png')
        print('client log lines:', await a.evaluate("game.logs.length"))
        print('\n'.join(errs) or 'no errors'); await b.close()
asyncio.run(main())
