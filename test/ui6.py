import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    cls, zone, name, types = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(',')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        await pg.goto('http://localhost:7777'); await pg.wait_for_timeout(800); await pg.evaluate("game.setSetting('q',1)")
        await pg.fill('#cname', name); await pg.fill('#cpass','1234'); await pg.click('#newtog'); await pg.click(f'#classes [data-k="{cls}"]'); await pg.click('#go')
        await pg.wait_for_timeout(5000)
        await pg.evaluate(f"game.send({{t:'portal',zone:'{zone}',tier:0}})"); await pg.wait_for_timeout(3000)
        for t in types: await pg.evaluate(f"game.send({{t:'dbg_spawn',type:'{t}'}})")
        await pg.wait_for_timeout(1800); await pg.screenshot(path=f'/home/claude/shots/h_{name}_0.png')
        for i in range(10):
            await pg.evaluate("(()=>{const g=game;let b=null,bd=1e9;for(const e of g.ents.values()){if(e.k!=='m'||e.dying)continue;const d=Math.hypot(e.x-g.pos.x,e.y-g.pos.y);if(d<bd){bd=d;b=e}} if(b){g.cast(1,{x:b.x,y:b.y});g.cast(0,{x:b.x,y:b.y})}})()")
            await pg.wait_for_timeout(250)
        await pg.screenshot(path=f'/home/claude/shots/h_{name}_1.png')
        print('\n'.join(errs[:10]) or 'ok'); await b.close()
asyncio.run(main())
