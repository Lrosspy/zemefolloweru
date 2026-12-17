import asyncio,sys,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl']);pg=await b.new_page(viewport={'width':1600,'height':800})
        await pg.goto('http://localhost:8790/p.html')
        await pg.evaluate("([f,ry,mx])=>{window.GF=f;window.GRY=ry;window.GMX=mx}",[sys.argv[1],float(sys.argv[3]),int(sys.argv[4])])
        print(await pg.evaluate("async()=>{CUR=await ANIMS.grid();return CUR.info}"))
        await pg.evaluate("o=>{window.GOPT=o}",json.loads(sys.argv[5]) if len(sys.argv)>5 else None)
        await pg.evaluate("()=>{const c=document.getElementById('c');c.width=1600;c.height=800}")
        await pg.evaluate("()=>shot([['x','front']],window.GOPT||{ortho:8.5,cd:40,cy:8,cy2:8,cols:2,views:['front','side']})")
        await pg.screenshot(path=sys.argv[2],type='jpeg',quality=85)
        await b.close()
asyncio.run(main())
