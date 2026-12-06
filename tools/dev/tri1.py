import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=False)
        pg = await b.new_page(viewport={'width':800,'height':450})
        await pg.goto('http://localhost:7777'); await pg.evaluate("localStorage.setItem('kul_set', JSON.stringify({q:1}))"); await pg.reload(); await pg.wait_for_timeout(5000)
        await pg.wait_for_selector('#lgo', state='visible', timeout=120000); await pg.fill('#cname','Tester'); await pg.fill('#cpass','1234'); await pg.click('#lgo'); await pg.wait_for_timeout(15000)
        await pg.evaluate(f"game.send({{t:'portal',zone:'{sys.argv[1]}'}})"); await pg.wait_for_timeout(70000)
        print(await pg.evaluate("[game.renderer.info.render.triangles, game.renderer.info.render.calls]"))
        print(await pg.evaluate("""(()=>{const agg={};game.scene.traverse(o=>{if(!o.isMesh||!o.visible)return;const g=o.geometry;const t=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);let p=o,n='';while(p&&!n){n=p.name||(p.userData&&p.userData.k)||'';p=p.parent;}const k=(n||o.material.name||g.type).slice(0,30)+(o.isInstancedMesh?'[I]':'')+(o.isSkinnedMesh?'[S]':'');agg[k]=(agg[k]||0)+t});return Object.entries(agg).sort((a,b)=>b[1]-a[1]).slice(0,18).map(e=>e[0]+'='+(e[1]|0)).join(' | ')})()"""))
        await b.close()
asyncio.run(main())
