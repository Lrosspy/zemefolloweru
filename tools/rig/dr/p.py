import asyncio,sys,json,base64
from playwright.async_api import async_playwright
# p.py key out.png rows_json [opt_json] [export]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl']);pg=await b.new_page(viewport={'width':1600,'height':800})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type in('error','warning','log') else None)
        await pg.goto('http://localhost:8790/p.html')
        print(await pg.evaluate("async k=>{CUR=await ANIMS[k]();return CUR.info||''}",sys.argv[1]))
        await pg.evaluate("([r,o])=>shot(r,o)",[json.loads(sys.argv[3]),json.loads(sys.argv[4]) if len(sys.argv)>4 else {}])
        await pg.screenshot(path=sys.argv[2],type='jpeg',quality=80)
        if len(sys.argv)>5 and sys.argv[5]=='export':
            d=await pg.evaluate("exportGlb()");open('/tmp/dr/out_'+sys.argv[1]+'.glb','wb').write(base64.b64decode(d));print('glb',len(d)*3//4)
        print(errs[:8]);await b.close()
asyncio.run(main())
