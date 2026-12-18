#!/usr/bin/env python3
"""Vyrobí ohen.html – Dračí jeskyni (dřív Ohnivá krypta) pro hráče (update 19. 12. 2026 13:00).
Stejný engine jako dtest.html (make_dtest.py z hrobka.html), ale:
  - mapa se načte z /ohen/map (zveřejní ji admin v editoru tlačítkem 🔥 Do hry),
  - normální hra s účtem (HP, výbava, peníze se ukládají), chat zůstává,
  - odměna z truhly bosse: 10 zlatých (od 18. 12., dřív 5), max 10× denně (/ohenday), občas legendární mazlíček (/ohendrop),
  - do otevření jen admin a moderátor (bez odměny), stavění (B) vypnuté.
Spuštění v kořeni repa:  python3 tools/make_ohen.py"""
import re,sys
src=open('tools/make_dtest.py',encoding='utf-8').read()
def S(a,b):
    global src
    if src.count(a)!=1: sys.exit('make_dtest.py se změnil: '+a[:60])
    src=src.replace(a,b)
S("open('tools/dtest_loader.js',encoding='utf-8')","open('tools/ohen_loader.js',encoding='utf-8')")
S("L=re.sub(r'<script src=\"chat\\.js\"></script>\\n<script>PlanetChat\\(.*?</script>\\n','',L,flags=re.S)","pass")
S("open('dtest.html','w',encoding='utf-8').write(L)\nprint('dtest.html OK',len(L))","")
g={'__name__':'make'};exec(compile(src,'make_dtest.py','exec'),g)
L=g['L']
def R(a,b):
    global L
    n=L.count(a)
    if n!=1: sys.exit(f'NENALEZENO ({n}×): {a[:90]}')
    L=L.replace(a,b)

# ---------- název, otevření ----------
R('<title>Test dungeonu</title>\n<meta name="robots" content="noindex">','<title>Dračí jeskyně – Planeta followerů</title>')
R('<header class="hud"><b id="dtName">🧪 Test dungeonu</b>','<header class="hud"><b id="dtName">🐉 Dračí jeskyně</b>')
R("const DUNGEON_FROM=Date.UTC(2026,11,12,12),","const DUNGEON_FROM=Date.UTC(2026,11,19,12),") # sobota 19. 12. 2026 13:00 Praha
L=L.replace('Hrobka je zatím zavřená','Dračí jeskyně je zatím zavřená').replace('Na otevření se teprve chystá. 🏴‍☠️','Otevře se v sobotu 19. 12. ve 13:00. 🔥')
L=L.replace('Do hrobky můžou','Do jeskyně můžou')
# ---------- stavění vypnuté, žádná mapa Hrobky ----------
# stavění (B) pro admina: ukládá do /ohen/map i do editoru (/dungeons/ledova-krypta/map)
# stavění na všech patrech: myš míří na podlahu patra, kde stojíš/letíš, a pokládá se jen na podlahu toho patra
assert L.count('ray.ray.intersectPlane(gPlane,gHit)')==2
L=L.replace('ray.ray.intersectPlane(gPlane,gHit)','(gPlane.constant=-flOf(FY)*FH,ray.ray.intersectPlane(gPlane,gHit))')
R("const inArea=(x,z)=>AREAS.some(a=>x>=a.x0-.3&&x<=a.x1+.3&&z>=a.z0-.3&&z<=a.z1+.3);","const inArea=(x,z)=>{const f=flOf(FY);return AREAS.some(a=>(a.f===undefined||a.f===f)&&x>=a.x0-.3&&x<=a.x1+.3&&z>=a.z0-.3&&z<=a.z1+.3)};")
R("  for(const it of mapItems){const P=it.enemy?it.enemy.g.position:{x:it.x,z:it.z};","  for(const it of mapItems){if((+it.f||0)!==flOf(FY))continue;const P=it.enemy?it.enemy.g.position:{x:it.x,z:it.z};")
R("  const it=placeItem({t:ed.sel,x:q.x,z:q.z,r:ed.rot,s:ed.sel.startsWith('m:')?1:ed.scale});","  const it=placeItem({t:ed.sel,x:q.x,z:q.z,r:ed.rot,s:ed.sel.startsWith('m:')?1:ed.scale,f:flOf(FY)});")
R("FY=(+r.f||0)*FH+.4;placeItem({t,x:clamp(x,-900,900),z:clamp(z,-900,900),r:+r.r||0,s:clamp(+r.s||1,.2,5),f:+r.f||0,y:+r.y||0})}","FY=(+r.f||0)*FH+.4;placeItem({t,x:clamp(x,-900,900),z:clamp(z,-900,900),r:+r.r||0,s:clamp(+r.s||1,.2,5),f:+r.f||0,y:+r.y||0,src:r})}")
R("  const ok=await api('PUT','hrobka/map',{...data,t:{'.sv':'timestamp'}});",
"""  // Dračí jeskyně: věci ze hry zpátky do formátu editoru (start, 3D modely a šablony z editoru zůstanou)
  let nid=+DM.nid||1;const keep=DM.items.filter(i=>i.t==='start'||String(i.t).startsWith('glb:')||String(i.t).startsWith('tpl:'));
  const items=keep.concat(mapItems.map(i=>{const o=i.src?{...i.src}:{id:'h'+(nid++),y:0};o.t=i.t;o.x=+(+i.x).toFixed(2);o.z=+(+i.z).toFixed(2);o.r=+(+i.r).toFixed(3);o.s=+(+i.s).toFixed(2);o.f=+i.f||0;return o}));
  const full={...DM,items,nid};for(const k of Object.keys(full))if(full[k]===undefined)delete full[k];
  const ok=await api('PUT','ohen/map',full)&&await api('PUT','dungeons/ledova-krypta/map',full);if(ok){DM.items=items;DM.nid=nid}""")
R("  if(ok){ed.dirty=false;edMsg(`✅ Uloženo pro všechny hráče (${data.items.length} věcí a příšer).`)}","  if(ok){ed.dirty=false;edMsg(`✅ Uloženo do hry i do editoru (${mapItems.length} věcí a příšer).`)}")
L=L.replace("if(ed.dirty)toast('Pozor: změny v hrobce nejsou uložené.')","if(ed.dirty)toast('Pozor: změny v jeskyni nejsou uložené.')").replace("'Sem nejde nic položit (mimo podlahu hrobky).'","'Sem nejde nic položit (mimo podlahu).'")
R("  try{if(st.user)m=await api('GET','hrobka/map');else{const r=await fetch(`${LIVE_DB}/hrobka/map.json`,{cache:'no-store'});if(r.ok)m=await r.json()}}catch(_){}","")
# ---------- odměna ----------
R("const HROB_GOLD=300,","const HROB_GOLD=1000,")
L=L.replace("'hrobkaday/'","'ohenday/'").replace("'hrobkawin/'","'ohenwin/'")
R("  if(runs>=RUNS_MAX){toast(`Dnes už máš ${RUNS_MAX} pokladů z Hrobky.","  if(runs>=RUNS_MAX){toast(`Dnes už máš ${RUNS_MAX} pokladů z Dračí jeskyně.")
R("    const body={['ohenday/'+k]:{d:day,n:runs+1,t:{'.sv':'timestamp'}},['money/'+k]:cur+HROB_GOLD};",
  "    const body={['ohenday/'+k]:{d:day,n:runs+1,t:{'.sv':'timestamp'}},['money/'+k]:cur+HROB_GOLD};pet=petRoll();if(pet)body['ohendrop/'+k+'/'+pet]={t:{'.sv':'timestamp'}};")
R("  const runs=st.runs||0,first=!st.hwin;","  const runs=st.runs||0,first=!st.hwin;let pet=null;")
R("'Porazil jsi Kapitána Černou vdovu poprvé! ⭐<br>':'')+'<b>+3 zlaté</b>'+rest",
  "'Porazil jsi strážce Dračí jeskyně poprvé! ⭐<br>':'')+'<b>+10 zlatých</b>'+(pet?`<br><br>🐾 <b>Získal jsi mazlíčka: ${PET_NAMES[pet]}!</b><br>Najdeš ho v inventáři na planetě.`:'')+rest")
L=L.replace("gate('🏴‍☠️ Poklad kapitána',","gate('🐉 Poklad Dračí jeskyně',").replace("'Hrobka ještě není otevřená, takže jako admin poklad","'Dračí jeskyně ještě není otevřená, takže jako admin poklad")
L=L.replace("'Truhla kapitána (prázdná)':'Otevřít truhlu kapitána 🎁'","'Truhla (prázdná)':'Otevřít truhlu 🎁'")
R("let bChest=null;","""let bChest=null;
const PET_NAMES={pet_labrador:'Labradorské štěně',pet_kote:'Kotě',pet_kachna:'Kachnička',pet_buldocek:'Buldoček',pet_knirac:'Knírač',pet_zrzavy:'Zrzavé štěně',pet_cerny:'Černé štěně',pet_krysa:'Krysa',pet_ptak:'Červený ptáček',pet_hyena:'Hyena'};
function petRoll(){if(Math.random()>=0.1)return null;const have=st.ohenPets||{},all=Object.keys(PET_NAMES).filter(p=>!have[p]&&!(st.items&&st.items[p]));if(!all.length)return null;return all[Math.floor(Math.random()*all.length)]}""")
R("st.hwin=!!(await api('GET','ohenwin/'+k))}","st.hwin=!!(await api('GET','ohenwin/'+k));st.ohenPets=(await api('GET','ohendrop/'+k))||{}}")
L=L.replace("{const hd=await api('GET','hrobkaday/'+k);","{const hd=await api('GET','ohenday/'+k);")
R("    st.money=cur+HROB_GOLD;\n","    st.money=cur+HROB_GOLD;if(pet){st.ohenPets=st.ohenPets||{};st.ohenPets[pet]=true}\n")
if 'hrobka' in re.sub(r'hrobka\.html|Hrobk[ay]|hrobky|hrobce','',L).lower().replace('hrobka-mapa',''):
    for m in re.finditer(r'.{60}hrobka.{40}',L):print('POZOR hrobka:',m.group(0))
open('ohen.html','w',encoding='utf-8').write(L)
print('ohen.html OK',len(L))
