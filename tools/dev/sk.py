import asyncio, base64, sys
from playwright.async_api import async_playwright
SK = sys.argv[1].split(',')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=False)
        pg = await b.new_page(viewport={'width':640,'height':400}); errs=[]; pg.on('pageerror', lambda e: errs.append(e.stack[:300]))
        await pg.goto('http://localhost:7777'); await pg.evaluate("localStorage.setItem('kul_set', JSON.stringify({q:2}))"); await pg.reload(); await pg.wait_for_timeout(5000)
        await pg.wait_for_selector('#lgo', state='visible', timeout=120000); await pg.fill('#cname','Tester'); await pg.fill('#cpass','1234'); await pg.click('#lgo'); await pg.wait_for_timeout(15000)
        await pg.evaluate("game.send({t:'portal',zone:'wilds'})"); await pg.wait_for_timeout(60000)
        await pg.evaluate("(()=>{const f=game.fx, o=f.update.bind(f); f.update=dt=>o(Math.min(dt,.04)); window.__u=1})()")
        cdp = await pg.context.new_cdp_session(pg)
        for k in SK:
            await pg.evaluate(f"""(()=>{{const D=game.D,sk=D.SKILLS['{k}'],x=game.pos.x,y=game.pos.y; const f={{x,y,a:-1.57,id:game.myId,tx:x,ty:y-5,s:'{k}',fin:'{k}'==='cleave'?1:0}}; game.fx.skillCast('{k}',sk,f);
              if(sk.type==='proj') game.fx.proj(999,x,y,0,-14,sk.color||0xff6600,sk.size||.5,1.5,'{k}');
              if(sk.type==='ground'||sk.type==='cloud') {{ game.fx.boom&&game.fx.boom(x,y-5,sk.r||3,sk.color||0xff6600,true); }} }})()""")
            await pg.wait_for_timeout(2200)
            r = await cdp.send('Page.captureScreenshot', {'format':'jpeg','quality':75}); open(f'shots/sk_{k}.jpg','wb').write(base64.b64decode(r['data']))
            await pg.wait_for_timeout(5000)
        print(errs[:4]); await b.close()
asyncio.run(main())
