import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(e.stack)); pg.on('console', lambda m: m.type=='warning' and errs.append(m.text))
        await pg.goto('http://localhost:7777'); await pg.wait_for_timeout(9000)
        await pg.fill('#cname','Hero'+sys.argv[1]); await pg.fill('#cpass','1234'); await pg.click('#newtog'); await pg.click('#classes [data-k="barb"]'); await pg.click('#go'); await pg.wait_for_timeout(5000)
        print(await pg.evaluate("JSON.stringify({hero:!!(window.game&&game.ents.get(game.myId).mesh.userData.hero)})"))
        await pg.evaluate("game.send({t:'adm_gold',name:'Hero"+sys.argv[1]+"',amt:99999})"); await pg.wait_for_timeout(300)
        await pg.evaluate("for(const sl of ['weapon','helm','chest','gloves','boots']) game.send({t:'gamble',slot:sl})"); await pg.wait_for_timeout(800)
        n = await pg.evaluate("game.inv.inv.length")
        for i in range(n): await pg.evaluate("game.send({t:'equip',i:0})"); await pg.wait_for_timeout(200)
        await pg.keyboard.press('c'); await pg.wait_for_timeout(2000); await pg.screenshot(path='/home/claude/shots/hero_char.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        await pg.evaluate("game.cam && (game.camDist=6)"); await pg.wait_for_timeout(800)
        await pg.screenshot(path='/home/claude/shots/hero_world.png')
        print(errs[:6] or 'no errors'); await b.close()
asyncio.run(main())
