import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:7777'); await pg.wait_for_timeout(800); await pg.evaluate("game.setSetting('q',1)")
        await pg.fill('#cname','Yogun'); await pg.fill('#cpass','1234'); await pg.click('#newtog'); await pg.click('#classes [data-k="sorc"]'); await pg.click('#go'); await pg.wait_for_timeout(5000)
        await pg.evaluate("game.send({t:'portal',zone:'wilds'})"); await pg.wait_for_timeout(4000)
        for i in range(25):
            await pg.evaluate("(()=>{const g=game;let b=null,bd=1e9;for(const e of g.ents.values()){if(e.k!=='m'||e.dying)continue;const d=Math.hypot(e.x-g.pos.x,e.y-g.pos.y);if(d<bd){bd=d;b=e}} if(b){ if(bd>9) g.moveTarget={x:b.x,y:b.y}; else {g.moveTarget=null; g.cast(1,{x:b.x,y:b.y}); g.cast(0,{x:b.x,y:b.y});}}})()")
            await pg.wait_for_timeout(300)
        print(await pg.evaluate("JSON.stringify({mons:[...game.ents.values()].filter(e=>e.k==='m').length, fps:document.querySelector('#fps').textContent})"))
        await pg.screenshot(path='/home/claude/shots/dens.png'); print(errs[:3]); await b.close()
asyncio.run(main())
