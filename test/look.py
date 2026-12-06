import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:7777'); await pg.wait_for_timeout(5000)
        await pg.fill('#cname','Emre'); await pg.fill('#cpass','1234'); await pg.click('#newtog'); await pg.click('#classes [data-k="plague"]'); await pg.click('[data-lkk="c"][data-lki="2"]'); await pg.click('[data-lkk="s"][data-lki="3"]')
        await pg.screenshot(path='/home/claude/shots/lk_create.png'); await pg.click('#go'); await pg.wait_for_timeout(4000)
        # bir sürü eşya ver: kumar
        await pg.evaluate("game.send({t:'adm_gold',name:'Emre',amt:99999})"); await pg.wait_for_timeout(500)
        for sl in ['weapon','helm','chest','gloves','boots','ring','amulet','weapon','helm']:
            await pg.evaluate("game.inv.gold=99999")
        await pg.evaluate("""(async()=>{ for(const sl of ['weapon','helm','chest','gloves','boots','ring','amulet']) game.send({t:'gamble',slot:sl}); })()""")
        await pg.wait_for_timeout(800)
        await pg.keyboard.press('i'); await pg.wait_for_timeout(1500); await pg.screenshot(path='/home/claude/shots/lk_inv.png')
        n = await pg.evaluate("game.inv.inv.length"); print('inv', n)
        for i in range(n): await pg.evaluate("game.send({t:'equip',i:0})"); await pg.wait_for_timeout(250)
        await pg.keyboard.press('Escape'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); await pg.keyboard.press('c'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/home/claude/shots/lk_char.png')
        await pg.click('[data-act="look"]'); await pg.wait_for_timeout(1200); await pg.screenshot(path='/home/claude/shots/lk_edit.png')
        await pg.click('[data-lk="save"]'); await pg.wait_for_timeout(500)
        await pg.evaluate("game.send({t:'portal',zone:'wilds'})"); await pg.wait_for_timeout(3500)
        await pg.evaluate("game.send({t:'dbg_spawn',type:'bonepriest'}); game.send({t:'dbg_spawn',type:'cultist'}); game.send({t:'dbg_spawn',type:'skeleton'})"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/home/claude/shots/lk_world.png')
        print(errs[:5] or 'no errors'); await b.close()
asyncio.run(main())
