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
  },
  /* ---------- Hrobka vládce pirátů (hrobka.html) ----------
     Pirátské doplňky pro look (jen tělo 'humanoid'): hat:'tricorn'|'bandana', hatColor, eyepatch:true, coat = barva kabátu,
     beard = barva vousů, ghost = barva přízračné záře, weapon2 = zbraň i do levé ruky.
     look.body 'crab' = obří krab (shell = barva krunýře, claw = barva klepet).
     Boss navíc: rise = vstane ze země, až přijdeš blíž ({msg}); summon = při poklesu životů přivolá posily
     ({at:[0.66,0.33], m:'id příšery', n:počet, msg}); enrage = pod polovinou životů zrychlí ({speed, cooldown, msg}). */
  pirate_skeleton:{ // kostlivec v rudém šátku s páskou přes oko a šavlí
    name:'Kostlivec pirát',hp:75,dmg:11,speed:2.5,walk:1,aggro:9,leash:16,range:1.45,reach:1.95,
    windup:.55,atkDur:.9,cooldown:1.0,respawn:40,scale:1.05,dropFrom:'kostlivce piráta',
    look:{color:0xd8cfb6,eyes:0xff5a20,ribs:true,weapon:'basic_sword',weaponColor:0xb8c0c8,hat:'bandana',hatColor:0xa0161c,eyepatch:true}
  },
  pirate_brute:{ // statný kostlivec bocman v kabátě s tříkorákem, šavle + štít z poklice sudu
    name:'Kostlivec bocman',hp:170,dmg:17,speed:1.9,walk:.7,aggro:8,leash:12,range:1.6,reach:2.2,
    windup:.85,atkDur:1.3,cooldown:1.5,respawn:60,scale:1.3,dropFrom:'bocmana',
    look:{color:0xc9bea2,eyes:0xffb020,ribs:true,weapon:'boss_sword',weaponColor:0x8a8f96,shield:'wood_shield_2',hat:'tricorn',hatColor:0x1a1410,coat:0x3a1d14,beard:0x2a2622}
  },
  drowned_sailor:{ // utopený námořník: zelenomodrý, pomalý, ale vydrží hodně a tvrdě udeří
    name:'Utopenec',hp:130,dmg:15,speed:1.5,walk:.5,aggro:8,leash:13,range:1.5,reach:2.0,
    windup:.9,atkDur:1.35,cooldown:1.6,respawn:50,scale:1.15,dropFrom:'utopence',
    look:{color:0x5f8f86,eyes:0x9effe8,weapon:'wood_sword_2',weaponColor:0x4a5a50,hat:'bandana',hatColor:0x2d4a5a,beard:0x3f6b52,ghost:0x1f6b5a}
  },
  giant_crab:{ // obří krab ze zatopené síně: nízký, široký, štípe klepety
    name:'Obří krab',hp:110,dmg:13,speed:2.2,walk:.8,aggro:8,leash:12,range:1.5,reach:2.0,
    windup:.5,atkDur:.85,cooldown:1.2,respawn:45,scale:1.1,radius:.75,dropFrom:'obřího kraba',
    look:{body:'crab',shell:0xc2401f,claw:0xe0602a,barY:1.4}
  },
  gold_golem:{ // strážce pokladnice: kolos ze zlaťáků a kamení se žlutou září
    name:'Strážce pokladu',hp:420,dmg:22,speed:1.6,walk:.5,aggro:9,leash:12,range:1.9,reach:2.6,
    windup:1.0,atkDur:1.5,cooldown:1.8,respawn:120,scale:1.45,radius:.8,dropFrom:'strážce pokladu',
    look:{body:'golem',color:0x6b5a2a,lava:0xffc83a,light:true}
  },
  brute_knight:{ // obrněný rytíř s mečem (model od uživatele, zmenšený na 32 tis. trojúhelníků; animace Idle/Walk/Attack/Attack2/Hit/Death z 12. 12. 2026)
    name:'Brutální rytíř',hp:320,dmg:18,speed:1.9,walk:.7,aggro:9,leash:18,range:2.1,reach:2.8,
    windup:.6,atkDur:1.2,cooldown:1.4,respawn:60,scale:1,radius:.6,
    look:{body:'glb',model:'models/mob-brutalni-rytir.glb',faceZ:true,height:2.6,barY:3}
  },
  heavy_knight:{ // rytíř v těžké zbroji s obouruční sekerou (model od uživatele, 12. 12. 2026, kostra a animace z tools/rig)
    name:'Těžký rytíř',hp:380,dmg:20,speed:1.8,walk:.7,aggro:9,leash:18,range:2.3,reach:3.0,
    windup:0.6,atkDur:1.2,cooldown:1.4,respawn:60,scale:1,radius:0.6,
    look:{body:'glb',model:'models/mob-tezky-rytir.glb',faceZ:true,height:2.7,barY:3.1}
  },
  bone_warrior:{ // kostlivec se sekerou a štítem (model „zombie“ od uživatele)
    name:'Kostěný válečník',hp:140,dmg:12,speed:2.2,walk:.7,aggro:9,leash:18,range:1.9,reach:2.6,
    windup:0.6,atkDur:1.2,cooldown:1.4,respawn:60,scale:1,radius:0.6,
    look:{body:'glb',model:'models/mob-kosteny-valecnik.glb',faceZ:true,height:2.0,barY:2.4}
  },
  lava_elemental:{ // balvany s lávou uvnitř
    name:'Lávový elementál',hp:450,dmg:22,speed:1.6,walk:.7,aggro:9,leash:18,range:2.3,reach:3.0,
    windup:0.6,atkDur:1.2,cooldown:1.4,respawn:60,scale:1,radius:0.6,
    look:{body:'glb',model:'models/mob-lavovy-elemental.glb',faceZ:true,height:2.8,barY:3.2}
  },
  lava_elemental_boss:{ // BOSS: obří lávový elementál
    name:'Lávový titán',hp:2200,dmg:34,speed:1.7,walk:.7,aggro:11,leash:22,range:3.1,reach:3.8,
    windup:0.65,atkDur:1.3,cooldown:1.1,respawn:1e9,scale:1,radius:0.8,boss:true,dropFrom:'lávového titána',
    look:{body:'glb',model:'models/mob-lavovy-elemental.glb',faceZ:true,height:4.2,barY:4.6}
  },
  bodyhighjacker:{ // vznášející se trup s chapadly na hlavě (nemá nohy)
    name:'Bodyhighjacker',hp:300,dmg:20,speed:1.7,walk:.7,aggro:9,leash:18,range:2.1,reach:2.8,
    windup:0.6,atkDur:1.2,cooldown:1.4,respawn:60,scale:1,radius:0.6,
    look:{body:'glb',model:'models/mob-bodyhighjacker.glb',faceZ:true,height:2.2,barY:2.6}
  },
  bodyhighjacker_boss:{ // BOSS: obří Bodyhighjacker
    name:'Bodyhighjacker – Pán těl',hp:2000,dmg:32,speed:1.8,walk:.7,aggro:11,leash:22,range:2.9,reach:3.6,
    windup:0.65,atkDur:1.3,cooldown:1.1,respawn:1e9,scale:1,radius:0.8,boss:true,dropFrom:'Pána těl',
    look:{body:'glb',model:'models/mob-bodyhighjacker.glb',faceZ:true,height:3.6,barY:4.0}
  },
  bloodlancer:{ // rytířka ve stříbrné zbroji s kopím
    name:'Bloodlancer',hp:320,dmg:22,speed:2.6,walk:.7,aggro:9,leash:18,range:2.5,reach:3.2,
    windup:0.6,atkDur:1.2,cooldown:1.4,respawn:60,scale:1,radius:0.6,
    look:{body:'glb',model:'models/mob-bloodlancer.glb?v=2',faceZ:true,height:2.3,barY:2.7}
  },
  bloodlancer_boss:{ // BOSS: velitelka Bloodlancerů
    name:'Bloodlancer – Krvavá královna',hp:2000,dmg:33,speed:2.8,walk:.7,aggro:11,leash:22,range:3.1,reach:3.8,
    windup:0.65,atkDur:1.3,cooldown:1.1,respawn:1e9,scale:1,radius:0.8,boss:true,dropFrom:'Krvavé královny',
    look:{body:'glb',model:'models/mob-bloodlancer.glb?v=2',faceZ:true,height:3.3,barY:3.7}
  },
  chain_reaper:{ // postava v kápi s rezavou kosou na řetězu
    name:'Řetězový žnec',hp:350,dmg:21,speed:2.0,walk:.7,aggro:9,leash:18,range:2.7,reach:3.4,
    windup:0.6,atkDur:1.2,cooldown:1.4,respawn:60,scale:1,radius:0.6,
    look:{body:'glb',model:'models/mob-retezovy-zenec.glb',faceZ:true,height:2.6,barY:3.0}
  },
  chain_reaper_boss:{ // BOSS: obří Řetězový žnec
    name:'Řetězový žnec – Pán řetězů',hp:2400,dmg:35,speed:2.1,walk:.7,aggro:11,leash:22,range:3.3,reach:4.0,
    windup:0.65,atkDur:1.3,cooldown:1.1,respawn:1e9,scale:1,radius:0.8,boss:true,dropFrom:'Pána řetězů',
    look:{body:'glb',model:'models/mob-retezovy-zenec.glb',faceZ:true,height:3.8,barY:4.2}
  },
  pirate_captain:{ // BOSS: přízračný kapitán „Černá vdova“ – vstane ze svého hrobu, dvě šavle, přivolává posádku
    name:'Kapitán Černá vdova',hp:1400,dmg:24,speed:2.4,walk:.8,aggro:11,leash:22,range:1.9,reach:2.6,
    windup:.75,atkDur:1.15,cooldown:1.2,respawn:1e9,scale:1,radius:.7,boss:true,dropFrom:'kapitána',
    look:{body:'glb',model:'models/boss-kapitan-cerna-vdova.glb',faceZ:true,height:3,barY:3.5}, // 3D model z 10. 12. 2026 (Higgsfield/Meshy, animace Idle/Walk/Attack/Hit/Death)
    lookOld:{color:0xcfe9d8,eyes:0x7dff9a,ribs:true,weapon:'boss_sword',weaponColor:0x9aa3ad,weapon2:'basic_sword',hat:'tricorn',hatColor:0x0d0d10,coat:0x14261c,beard:0x1d3326,ghost:0x2aff7a,eyepatch:true},
    rise:{msg:'⚰️ Hrob se otřásá… Kapitán Černá vdova vstává z mrtvých!'},
    summon:{at:[.66,.33],m:'pirate_skeleton',n:2,msg:'☠️ Kapitán: „Posádko, ke mně!“'},
    enrage:{speed:3.1,cooldown:.7,msg:'💢 Kapitán zuří – je rychlejší!'}
  },
  // ---------- Dračí bojovníci (Dračí jeskyně, modely od uživatele 17. 12. 2026, kostry a animace z tools/rig/dr) ----------
  dragon_knight:{ // rytíř v dračí zbroji s obřím mečem: drží meč před sebou, útok = 3 seky za sebou (shora, zboku, šikmo)
    name:'Dračí rytíř',cat:'drak',hp:360,dmg:12,hit2:1.0,dmg2:12,hit3:1.56,dmg3:14,speed:1.9,walk:.7,aggro:9,leash:18,range:2.3,reach:3.0,
    windup:.44,atkDur:2.0,cooldown:1.6,respawn:60,scale:1,radius:.6,
    look:{body:'glb',model:'models/mob-dragon-valecnik.glb?v=4',faceZ:true,height:2.7,barY:3.1}
  },
  dragon_warrior:{ // okřídlený dračí bojovník, mlátí pěstmi: 2 rychlé údery za sebou (levá+pravá nebo pravá+levá)
    name:'Dračí bojovník',cat:'drak',hp:420,dmg:14,hit2:.75,dmg2:14,speed:1.8,walk:.7,aggro:9,leash:18,range:2.1,reach:2.8,
    windup:.45,atkDur:1.1,cooldown:1.5,respawn:60,scale:1,radius:.7,
    look:{body:'glb',model:'models/mob-dragon-bojovnik.glb?v=4',faceZ:true,height:2.8,barY:3.2}
  },
  dragon_hound:{ // trojhlavý pekelný pes, kouše (prostřední hlava / boční hlavy)
    name:'Trojhlavý pes',cat:'drak',hp:300,dmg:18,speed:2.8,walk:1,aggro:10,leash:18,range:2.2,reach:2.9,
    windup:.45,atkDur:1.0,cooldown:1.2,respawn:60,scale:1,radius:.8,
    look:{body:'glb',model:'models/mob-dragon-pes.glb?v=4',faceZ:true,height:1.9,barY:2.3}
  },
  red_dragon:{ // rudý drak: létá nízko (mečem dosáhneš), hodně životů, pomalý; kouše dopředu a do strany
    name:'Rudý drak',cat:'drak',hp:1600,dmg:28,speed:1.1,walk:.45,aggro:11,leash:20,range:2.4,reach:3.2,
    windup:.7,atkDur:1.4,cooldown:1.8,respawn:120,scale:1,radius:1.2,
    look:{body:'glb',model:'models/mob-dragon-drak.glb?v=4',faceZ:true,height:1.5,shiftZ:-2.25,barY:2.7}
  },
  red_dragon_boss:{ // BOSS: obří rudý drak
    name:'Rudý drak – vládce jeskyně',cat:'drak',hp:3200,dmg:34,speed:1.2,walk:.45,aggro:12,leash:24,range:3.0,reach:3.8,
    windup:.7,atkDur:1.4,cooldown:1.3,respawn:1e9,scale:1,radius:1.6,boss:true,dropFrom:'rudého draka',
    look:{body:'glb',model:'models/mob-dragon-drak.glb?v=4',faceZ:true,height:2.0,shiftZ:-3.0,barY:3.4}
  }
};
