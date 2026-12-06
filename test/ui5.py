import asyncio, sys
from playwright.async_api import async_playwright
JS_NEAR="""()=>{const g=game;let b=null,bd=1e9;for(const e of g.ents.values()){if(e.k!=='m'||e.dying)continue;const d=Math.hypot(e.x-g.pos.x,e.y-g.pos.y);if(d<bd){bd=d;b=e}} return b?[b.x,b.y,bd]:null}"""
async def main():
    cls, zone, name = sys.argv[1], sys.argv[2], sys.argv[3]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type in ('error','warning') else None)
        await pg.goto('http://localhost:7777'); await pg.wait_for_timeout(800)
        await pg.evaluate("game.setSetting('q',1)")
        await pg.fill('#cname', name); await pg.fill('#cpass','1234'); await pg.click('#newtog'); await pg.click(f'#classes [data-k="{cls}"]'); await pg.click('#races [data-k="human"]'); await pg.click('#go')
        await pg.wait_for_timeout(6000); await pg.screenshot(path=f'/home/claude/shots/g_{name}_town.png')
        await pg.evaluate(f"game.send({{t:'portal',zone:'{zone}',tier:0}})"); await pg.wait_for_timeout(3000)
        await pg.mouse.move(700,300); shot=0
        for i in range(70):
            n = await pg.evaluate(JS_NEAR)
            if not n: break
            x,y,d=n
            if d>7: await pg.evaluate(f"game.moveTarget={{x:{x},y:{y}}}")
            else:
                await pg.evaluate("game.moveTarget=null"); await pg.evaluate(f"game.cast({1+(i%2)},{{x:{x},y:{y}}}); game.cast(0,{{x:{x},y:{y}}})")
                if shot<2 and i%10==0: await pg.screenshot(path=f'/home/claude/shots/g_{name}_{zone}_{shot}.png'); shot+=1
            await pg.wait_for_timeout(200)
        await pg.screenshot(path=f'/home/claude/shots/g_{name}_{zone}_end.png')
        print(await pg.evaluate("JSON.stringify({ok:"+"(window.game&&1),fps:document.querySelector('#fps').textContent,lvl:game.me.lvl})"))
        print('\n'.join(errs[:10])); await b.close()
asyncio.run(main())
