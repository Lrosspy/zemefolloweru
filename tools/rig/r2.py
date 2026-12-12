import asyncio,json,sys,base64
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl'])
        pg=await b.new_page(viewport={'width':1500,'height':1000});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') else None)
        await pg.goto('http://localhost:8768/r2.html');await pg.evaluate("window.CD=55;window.CY=8;window.KEY='%s';window.SKL=%s"%(sys.argv[5],sys.argv[6] if len(sys.argv)>6 else 0))
        names=sys.argv[2].split(',');view=sys.argv[3];src=sys.argv[4] if len(sys.argv)>4 and sys.argv[4]!='-' else None
        print(await pg.evaluate("([n,v,s])=>sheet(n,v,s)",[names,view,src]))
        await pg.screenshot(path=sys.argv[1])
        if len(sys.argv)>7 and sys.argv[7]=='export':
            d=await pg.evaluate("exportGlb()");open('/tmp/k/out/R_'+sys.argv[5]+'.glb','wb').write(base64.b64decode(d));print('glb',len(d)*3//4)
        print(errs[:5]);await b.close()
asyncio.run(main())
