import asyncio, base64
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=False)
        pg = await b.new_page(viewport={'width':1200,'height':700}); errs=[]; pg.on('pageerror', lambda e: errs.append(e.stack[:400]))
        await pg.goto('http://localhost:7777'); await pg.evaluate("localStorage.setItem('kul_set', JSON.stringify({q:1}))"); await pg.reload(); await pg.wait_for_timeout(50000)
        n = await pg.evaluate("""(()=>{const D=game.D;const out=[];for(const r of ['human','elf','dwarf','orc']) for(const [s,w,g] of [[0,2,0],[5,4,0],[3,1,1]]){const L={...D.LOOK_DEF,s,w,g,h:w===4?4:2};out.push(KP('plague',r,D.RACES[r],D.lookStr({},L)));}
          const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99999;background:#222;display:flex;flex-wrap:wrap;gap:4px';out.forEach(u=>{const i=document.createElement('img');i.src=u||'';i.style.width='190px';d.appendChild(i)});document.body.appendChild(d);return out.filter(Boolean).length})()""")
        print('n', n); await pg.wait_for_timeout(2000)
        cdp = await pg.context.new_cdp_session(pg); r = await cdp.send('Page.captureScreenshot', {'format':'png'}); open('shots/races_lo.png','wb').write(base64.b64decode(r['data']))
        print(errs[:4]); await b.close()
asyncio.run(main())
