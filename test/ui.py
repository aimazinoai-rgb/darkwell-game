import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        errs=[]
        pg.on('console', lambda m: errs.append(m.type+': '+m.text) if m.type in ('error','warning') else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        await pg.goto('http://localhost:7777'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/home/claude/shots/1menu.png')
        cls = sys.argv[1] if len(sys.argv)>1 else 'sorc'
        await pg.fill('#cname','Test'+cls)
        await pg.click(f'#classes [data-k="{cls}"]'); await pg.click('#races [data-k="elf"]')
        await pg.click('#go'); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/home/claude/shots/2town.png')
        await pg.evaluate("game.send({t:'portal',zone:'wilds'})"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/home/claude/shots/3wilds.png')
        # monsterlara yürü ve saldır
        for i in range(60):
            await pg.evaluate("""()=>{const g=game;let b=null,bd=1e9;for(const e of g.ents.values()){if(e.k!=='m'||e.dying)continue;const d=Math.hypot(e.x-g.pos.x,e.y-g.pos.y);if(d<bd){bd=d;b=e}} if(b){g.target={kind:'mon',id:b.id}; if(bd<12){g.cast(1,{x:b.x,y:b.y});}} else {g.moveTarget={x:g.pos.x+8,y:g.pos.y+3}}}""")
            await pg.wait_for_timeout(250)
            if i==30: await pg.screenshot(path='/home/claude/shots/4fight.png')
        await pg.screenshot(path='/home/claude/shots/5fight.png')
        await pg.keyboard.press('i'); await pg.wait_for_timeout(400); await pg.screenshot(path='/home/claude/shots/6inv.png')
        await pg.keyboard.press('Escape'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400); await pg.screenshot(path='/home/claude/shots/7set.png')
        fps = await pg.evaluate("document.querySelector('#fps').textContent")
        print('FPS', fps); print('\n'.join(errs[:20]))
        await b.close()
asyncio.run(main())
