import asyncio, sys
from playwright.async_api import async_playwright
JS_NEAR="""()=>{const g=game;let b=null,bd=1e9;for(const e of g.ents.values()){if(e.k!=='m'||e.dying)continue;const d=Math.hypot(e.x-g.pos.x,e.y-g.pos.y);if(d<bd){bd=d;b=e}} return b?[b.x,b.y,bd]:null}"""
async def main():
    cls=sys.argv[1]; zone=sys.argv[2]; q=int(sys.argv[3])
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and '404' not in m.text else None)
        await pg.goto('http://localhost:7777'); await pg.wait_for_timeout(1000)
        await pg.evaluate(f"game.setSetting('q',{q})")
        await pg.fill('#cname','T2'+cls+zone); await pg.click(f'#classes [data-k="{cls}"]'); await pg.click('#races [data-k="orc"]'); await pg.click('#go'); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"game.send({{t:'portal',zone:'{zone}',tier:0}})"); await pg.wait_for_timeout(2000)
        await pg.mouse.move(700,300)
        shot=0
        for i in range(int(sys.argv[4]) if len(sys.argv)>4 else 140):
            n = await pg.evaluate(JS_NEAR)
            if not n: break
            x,y,d=n
            if d>7: await pg.evaluate(f"game.moveTarget={{x:{x},y:{y}}}")
            else:
                await pg.evaluate("game.moveTarget=null")
                s = 1+(i%4)
                await pg.evaluate(f"game.cast({s},{{x:{x},y:{y}}}); game.cast(0,{{x:{x},y:{y}}})")
                if shot<2 and i%15==0:
                    await pg.screenshot(path=f'/home/claude/shots/f_{cls}_{zone}_{shot}.png'); shot+=1
            await pg.wait_for_timeout(200)
        me = await pg.evaluate("JSON.stringify({lvl:game.me.lvl,hp:game.me.hp,fps:document.querySelector('#fps').textContent,drops:game.drops.size})")
        await pg.screenshot(path=f'/home/claude/shots/f_{cls}_{zone}_end.png')
        print(me); print('\n'.join(errs[:10])); await b.close()
asyncio.run(main())
