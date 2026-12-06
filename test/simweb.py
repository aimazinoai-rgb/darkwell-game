import asyncio
from playwright.async_api import async_playwright
MOCK = """window.__out=[];window.__saves={};window.__ready=0;
window.KS={send:(i,s)=>__out.push([i,s.slice(0,40)]),closeConn:()=>{},save:(k,s)=>__saves[k]=s,load:k=>__saves[k]||null,list:()=>JSON.stringify(Object.values(__saves)),log:s=>console.log('LOG',s),
admin:()=>null,version:()=>'1.2.0',remove:k=>delete __saves[k],ready:()=>__ready=1};"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = await b.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if 'hata' in m.text.lower() else None)
        await pg.add_init_script(MOCK); await pg.goto('file:///home/claude/kul/android/server/assets/sim.html'); await pg.wait_for_timeout(500)
        r = await pg.evaluate("""()=>{ SIM.batch([[0,1],[1,1,JSON.stringify({t:'join',name:'Veli',pass:'1234',cls:'hunter',race:'elf'})]],0.05);
          SIM.batch([[1,1,JSON.stringify({t:'portal',zone:'d1',tier:0})]],0.05); for(let i=0;i<200;i++) SIM.batch([[1,1,JSON.stringify({t:'cast',s:0,x:50,y:50})]],0.05);
          return {online:SIM.online(),ready:__ready, n:__out.length, types:[...new Set(__out.map(o=>o[1].slice(0,12)))], saves:Object.keys(__saves)} }""")
        print(r); print(errs[:5]); await b.close()
asyncio.run(main())
