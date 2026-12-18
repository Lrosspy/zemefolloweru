#!/usr/bin/env python3
"""Vyrobí dtest.html (testovací hra dungeonu z editoru) z enginu hrobka.html.
Spuštění v kořeni repa:  python3 tools/make_dtest.py
Pirátský svět Hrobky se nahradí stavbou z dat editoru (localStorage 'dtest-map', posílá editor tlačítkem 🎮 Ve hře).
Nic se nezapisuje do databáze (st.demo). Jen pro admina – stránka se neobjevuje nikde ve hře."""
import re,sys
L=open('hrobka.html',encoding='utf-8').read()
def R(a,b,cnt=1):
    global L
    n=L.count(a)
    if n!=cnt: sys.exit(f'NENALEZENO ({n}×): {a[:90]}')
    L=L.replace(a,b)
def cut(start,end,new):
    global L
    i=L.index(start);j=L.index(end,i);L=L[:i]+new+L[j:]
# hudba podle motivu mapy: ohnivý (Dračí jeskyně) má vlastní
R("DSFX.startMusic('hudba_hrobka');","DSFX.startMusic(DM.theme==='ohen'?'hudba_jeskyne':'hudba_hrobka');")

# ---------- hlavička ----------
R('<title>Hrobka vládce pirátů</title>','<title>Test dungeonu</title>\n<meta name="robots" content="noindex">')
# engine do <script type="text/plain"> – spustí ho až načítač, když má data dungeonu
i=L.index('<script>\n',L.index('<script src="sekery.js"></script>'))
L=L[:i]+'<script src="dtex.js?v=20261217a"></script>\n<script src="dprops.js?v=20261211a"></script>\n<script type="text/plain" id="engine">\n'+L[i+len('<script>\n'):]
i=L.index('</script>',L.index('id="engine"'))
L=L[:i]+'</script>\n<script>\n'+open('tools/dtest_loader.js',encoding='utf-8').read()+'\n'+L[i:]
R('<header class="hud"><b>Hrobka vládce pirátů</b>','<header class="hud"><b id="dtName">🧪 Test dungeonu</b>')
R('</head>','<style>#edBtn{display:none!important}</style>\n</head>')
# bez chatu
L=re.sub(r'<script src="chat\.js"></script>\n<script>PlanetChat\(.*?</script>\n','',L,flags=re.S)

# ---------- kolize: patra, zamčené dveře v obou osách ----------
R("const groundAt=(x,z)=>{let y=0;for(const g of GROUND)if(x>=g.x0&&x<=g.x1&&z>=g.z0&&z<=g.z1&&g.y>y)y=g.y;return y};",
  open('tools/dtest_ground.js',encoding='utf-8').read())
R("  if(!AREAS.some(a=>x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1))return false;\n  if(!EDITING)for(const L of LOCKS)if(L.locked&&Math.abs(x-L.gx)<DW/2+.2&&Math.abs(z-L.z)<.8)return false;",
  "  const fF=flOf(FY);if(!AREAS.some(a=>a.f===fF&&x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1))return false;\n  if(!EDITING)for(const L of LOCKS)if(L.locked&&L.f===fF&&(L.ax==='x'?(Math.abs(x-L.m)<L.w/2+.2&&Math.abs(z-L.c)<.8):(Math.abs(z-L.m)<L.w/2+.2&&Math.abs(x-L.c)<.8)))return false;\n  if(stairsBlock(x,z)||xwBlock(x,z))return false;")

# ---------- pirátský svět → stavba z editoru ----------
cut('/* ---------- 1. Pirátská zátoka','/* ---------- truhla v zátoce',open('tools/dtest_build.js',encoding='utf-8').read()+'\n')
cut('/* ---------- truhla v zátoce','/* pavučiny */',"let chestOpen=false,lidA=0;const lidP={rotation:{x:0}},chest={userData:{}};\n\n")
cut('[[-11.2,10.6,-21.2','/* prach',"\n")   # pavučiny Hrobky (webM zůstává pro rekvizitu)
R("for(let i=0;i<DN;i++){dpos[i*3]=rr(-10,20);dpos[i*3+1]=rr(0,11);dpos[i*3+2]=rr(-168,8)}",
  "for(let i=0;i<DN;i++){dpos[i*3]=rr(BB.x0,BB.x1);dpos[i*3+1]=rr(BB.y0,BB.y0+11);dpos[i*3+2]=rr(BB.z0,BB.z1)}")
R("const START=new THREE.Vector3(4,0,6);hero.g.position.copy(START);hero.g.rotation.y=Math.PI;",
  "const START=new THREE.Vector3(START0.x,START0.y,START0.z);hero.g.position.copy(START);hero.g.rotation.y=START0.r;FY=START0.y+.4;")

# ---------- výbava a životy z testovacího panelu ----------
R("const dmgOf=g=>","let dmgOf=g=>")
R("  st.hp=Math.max(0,st.hp-n);hurtT=.6;","  if(!LO.god)st.hp=Math.max(0,st.hp-n);hurtT=.6;")

# ---------- příšery a hráč: patro ----------
R("function enemyStep(e,dt,t){\n","function enemyStep(e,dt,t){\n  FY=(e.y0||0)+.4;if(!e.dead&&Math.abs((e.y0||0)-hero.g.position.y)>3.5)return;\n")
R("g.position.y=e.dead>2?-(e.dead-2)*.6:0;","g.position.y=(e.y0||0)+(e.dead>2?-(e.dead-2)*.6:0);")
R("if(free(kx,kz))e.g.position.set(kx,0,kz)","FY=(e.y0||0)+.4;if(free(kx,kz))e.g.position.set(kx,e.g.position.y,kz)")
R("    if(e.dead||(e.d.rise&&!e.risen))continue;const dx=e.g.position.x-p.x","    if(e.dead||(e.d.rise&&!e.risen)||Math.abs((e.y0||0)-p.y)>3.5)continue;const dx=e.g.position.x-p.x")
R("roomKey(e);","FY=(e.y0||0)+.4;roomKey(e);")
R("if(e.dead)return false;","if(e.dead||Math.abs((e.y0||0)-p.y)>3.5)return false;")
R("  const stp=speed*dt;","  FY=p.y+.01;const stp=speed*dt;")
R("e.g.position.y=groundAt(it.x,it.z);","e.g.position.y=e.y0=groundAt(it.x,it.z);")
R("const g=add(new THREE.Group(),it.x,groundAt(it.x,it.z),it.z);g.rotation.y=it.r;","const g=add(new THREE.Group(),it.x,P.hang?hangTopD(it):groundAt(it.x,it.z)+(it.y||0),it.z);g.rotation.y=it.r;")
R("    placeItem({t,x:clamp(x,-40,40),z:clamp(z,-200,30),r:+r.r||0,s:clamp(+r.s||1,.3,4)})}",
  "    FY=(+r.f||0)*FH+.4;placeItem({t,x:clamp(x,-900,900),z:clamp(z,-900,900),r:+r.r||0,s:clamp(+r.s||1,.2,5),f:+r.f||0,y:+r.y||0})}")
R("loadMap(DEFAULT_MAP);","loadMap({items:DM.items.filter(i=>i.t!=='start'&&!String(i.t).startsWith('glb:')&&!String(i.t).startsWith('tpl:'))});")
R("for(const it of mapItems){if(!it.hb)continue;","for(const it of mapItems){if(!it.hb||(it.f||0)!==flOf(FY))continue;")
# rekvizity, které Hrobka nemá (nové v dprops.js)
R("const mapItems=[];","for(const k in DPX.PROPS)if(!PROPS[k]){const P=DPX.PROPS[k];PROPS[k]={name:P.name,hb:P.hb,fire:P.fire,hang:P.hang,build(g){const q=DPX.build(k,7);q.traverse(o=>{if(o.isSprite)o.visible=false});g.add(q)}}}\nconst mapItems=[];")

# ---------- interakce: dveře na obou osách, patra, žebříky ----------
cut("const spots=[\n  {x:PX,z:PZ+1.45","];\n","const spots=[\n")
R("for(const L of LOCKS)spots.push({x:L.gx,z:L.z+1.7,L,","for(const L of LOCKS)spots.push({x:L.sx,z:L.sz,y:L.f*FH,L,")
R("if(s.L&&!s.L.locked)continue;","if(s.L&&!s.L.locked)continue;if(s.y!==undefined&&Math.abs(s.y-p.y)>2.5)continue;")
R("L.piv.rotation.y+=((L.locked?0:1.65)-L.piv.rotation.y)","L.piv.rotation.y+=((L.r0||0)+(L.locked?0:1.65)-L.piv.rotation.y)")
R("y<a.h-.3","y>a.y0-.6&&y<a.y0+a.h-.3")
R("cam.position.set(tg.x+cx*camD,Math.max(.4,tg.y+cy*camD),tg.z+cz*camD);","cam.position.set(tg.x+cx*camD,Math.max(gy+.4,tg.y+cy*camD),tg.z+cz*camD);") # kamera drží výšku podle podlahy, na které hráč stojí (patra)
R("  if(!canEdit())return;st.fly=!st.fly;","  if(!canEdit()&&!window.DTEST)return;st.fly=!st.fly;")
R("  if(e.code==='KeyV'&&!e.repeat&&invEl.hidden&&gateEl.hidden&&canEdit()){toggleFly();return}",
  "  if(e.code==='KeyV'&&!e.repeat&&invEl.hidden&&gateEl.hidden&&(canEdit()||window.DTEST)){toggleFly();return}\n  if(e.code==='KeyO'&&!e.repeat&&window.DTEST){loadoutOpen();return}")
R("p.x=clamp(nx,-60,60);p.z=clamp(nz,-220,60)","p.x=clamp(nx,BB.x0-20,BB.x1+20);p.z=clamp(nz,BB.z0-20,BB.z1+20)")

# ---------- start testu ----------
R("async function boot(){\n","async function boot(){\n  if(window.DTEST){startTest();return}\n")
i=L.index("\nboot();\n")
L=L[:i]+"\n"+open('tools/dtest_play.js',encoding='utf-8').read()+L[i:]
open('dtest.html','w',encoding='utf-8').write(L)
print('dtest.html OK',len(L))
