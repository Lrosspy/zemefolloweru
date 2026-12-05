/* Databáze příšer – Planeta followerů
   Každá příšera = jeden záznam. Novou přidáš tak, že zkopíruješ záznam, změníš id a hodnoty.
   Kde se příšera objeví, se zapisuje v seznamu SPAWNS v dungeon.html (např. {m:'skeleton',x:-3,z:-12}).

   Pole:
   name      jméno (ukáže se v hláškách)
   hp        životy
   dmg       poškození jednoho úderu
   speed     rychlost při honění hráče (m/s), walk = rychlost při hlídkování
   aggro     na kolik metrů si hráče všimne, leash = jak daleko od svého místa ho pronásleduje
   range     vzdálenost, ze které začne útok, reach = dosah úderu (hráč dál = netrefí)
   windup    za kolik sekund od začátku útoku přijde úder (čas na zablokování), atkDur = délka celého útoku
   cooldown  pauza mezi útoky (s)
   respawn   za kolik sekund se po smrti znovu objeví
   scale     velikost (1 = jako hráč)
   look      vzhled: color = barva těla, eyes = barva očí, ribs = žebra, weapon = model zbraně z inventáře
             (id věci: basic_sword, boss_sword, wood_sword_1…), weaponColor = přebarvení zbraně, shield = id štítu
   look.body  tvar těla: 'humanoid' (výchozí, kostlivci), 'golem' (balvany a láva), 'slime' (průhledný sliz)
             golem: lava = barva lávy (0xff6a10 oranžová, 0xa040ff fialová), light = láva svítí do okolí
             slime: color = barva slizu, glow = vnitřní záře, barY = výška ukazatele životů
   boss      true = velký ukazatel životů nahoře na obrazovce, když s ním bojuješ
   radius    jak je příšera široká (hráč jí neprojde, větší = snáz ji trefíš)
   look.body 'wraith' = Runový přízrak (tvar a běh z Blender skriptu prizrak_blender.py → prizrak.js)
   sound     zvuk, který příšera vydává dokola, když hráče honí nebo útočí (soubor ve složce snd/)
   drop      kořist po zabití: {chance:0.05, rarity:'rare'} = 5% šance na náhodnou Vzácnou věc z obchodu;
             dropFrom = konec hlášky „Právě jsi sebral … z <dropFrom>!“
   look.body 'glb' = hotový 3D model ze souboru: model = cesta k .glb (složka models/), height = výška modelu v metrech;
             díly modelu se hýbou podle jmen (Arm_L, Arm_R, Jaw, TatteredCape…), podstavec (Crypt Pedestal…) zůstane stát na místě
   Statistiky jde přepsat u každé položené příšery zvlášť v editoru dungeonů (editor.html → vybrat příšeru → Statistiky).
   Pravidlo pro všechny příšery: zásah hráče nepřeruší rozběhnutý útok příšery (útok vždy dokončí).
*/
window.MONSTERS={
  skeleton:{
    name:'Kostlivec',hp:60,dmg:9,speed:2.3,walk:.9,aggro:9,leash:16,range:1.45,reach:1.9,
    windup:.6,atkDur:.95,cooldown:1.1,respawn:30,scale:1.05,
    look:{color:0xd8cfb6,eyes:0xff3030,ribs:true,weapon:'basic_sword',weaponColor:0x6b4a32}
  },
  skeleton_guard:{
    name:'Kostlivec strážce',hp:150,dmg:16,speed:1.8,walk:.7,aggro:8,leash:12,range:1.6,reach:2.2,
    windup:.85,atkDur:1.3,cooldown:1.6,respawn:60,scale:1.3,
    look:{color:0x9d988c,eyes:0x40e0ff,ribs:true,weapon:'boss_sword',weaponColor:0x3a3a40,shield:'wood_shield_3'}
  },
  magma_golem:{ // BOSS: hranatý kolos z tmavých balvanů, mezi kterými prosvítá láva
    name:'Magmový golem',boss:true,hp:1500,dmg:35,speed:1.3,walk:.5,aggro:14,leash:22,range:1.25,reach:1.55,
    windup:1.3,atkDur:2.1,cooldown:2.4,respawn:600,scale:3.2,radius:.55,
    look:{body:'golem',color:0x2e2826,lava:0xff6a10,light:true}
  },
  rune_wraith:{ // vysoký bledý tvor bez očí se zářící runou v obličeji; běží 1,4× rychleji než hráč (5,2 m/s) – neutečeš
    name:'Runový přízrak',hp:50,dmg:30,speed:7.3,walk:1.1,aggro:15,leash:45,range:1.7,reach:2.4,
    windup:.55,atkDur:1.0,cooldown:1.5,respawn:90,scale:1,radius:.4,
    sound:'snd/prizrak.mp3',drop:{chance:.05,rarity:'rare'},dropFrom:'přízraku',
    look:{body:'wraith',barY:2.95}
  },
  ice_king:{ // BOSS Ledové krypty: kostěný král v ledové zbroji s korunou z ledu, mrazivou holí a koulí v ruce, stojí na ledovém podstavci
    name:'Ledový král',boss:true,hp:2500,dmg:40,speed:1.5,walk:.5,aggro:16,leash:24,range:2.2,reach:2.8,
    windup:1.2,atkDur:2.0,cooldown:2.2,respawn:600,scale:1,radius:.9,
    look:{body:'glb',model:'models/boss-ledova-krypta.glb',height:2.9,barY:3.4}
  },
  acid_slime:{ // poloprůhledná kyselinová kostka, uvnitř zaseklé kosti a starý meč
    name:'Kyselinový sliz',hp:90,dmg:12,speed:1.7,walk:.6,aggro:8,leash:14,range:1.3,reach:1.7,
    windup:.55,atkDur:.9,cooldown:1.4,respawn:40,scale:1.3,radius:.6,
    look:{body:'slime',color:0x7be04a,glow:0x2f8a18,barY:1.75}
  },
  ghost_unfollower:{ // fialový duch s rozedraným pláštěm, rohy, drápy a svítícíma azurovýma očima (Blender skript, model models/mob-duch-unfollowera.glb)
    name:'Duch unfollowera',hp:70,dmg:14,speed:2.6,walk:.8,aggro:10,leash:18,range:1.4,reach:1.9,
    windup:.6,atkDur:1.0,cooldown:1.3,respawn:45,scale:1,radius:.5,dropFrom:'ducha unfollowera',
    look:{body:'glb',model:'models/mob-duch-unfollowera.glb',height:1.9,barY:2.3}
  }
};
