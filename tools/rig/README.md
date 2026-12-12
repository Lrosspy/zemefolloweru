# Animace GLB příšery zdarma (Brutální rytíř, 12. 12. 2026)
1. `node simp.mjs 0.12 0.012` – src.glb → simp.glb (vyhodí skryté tělo Object_70–74, weld + simplify meshopt). Uprav filtr dílů pro jiný model.
2. `python3 r.py nahled.png Idle,Walk,Attack q - export` (server: `python3 -m http.server 8766` ve složce s three.min.js, GLTFLoader.js, GLTFExporter.js, BufferGeometryUtils.js z three@0.147) – rig.js napojí všechny díly na kostru (pevné pláty = nejbližší kost, velké kusy = 2 sousední kosti, zbloudilé kusy mimo postavu pryč), vytvoří klipy a uloží knight.glb.
3. `node opt.mjs` – prune, dedup, resample, quantize → knight-opt.glb (≈1,1 MB) → models/.
Pózy jsou rotace kolem světových os (postava kouká do +Z, levá ruka = +X). Kosti mají jména z Blender metarigu (thigh.L, upper_arm.R …).

## Modely bez kostry (12. 12. 2026: Těžký rytíř, Kostěný válečník, Lávový elementál, Bodyhighjacker, Bloodlancer, Řetězový žnec)
- `node mon.mjs in.glb out.glb 22000 1024` (weld + simplify + webp); když simplify nestačí (nesvařené švy): `node slop.mjs out.glb out.s.glb 22000`.
- `rig2.js` → tabulka MOD: klouby ručně podle mřížky (model srovnaný na výšku 16, nohy y=0, kouká do +Z, zbraň v levé ruce +X; ry = otočení, mx = zrcadlení), `rule` = díly natvrdo k ruce/hlavě (zbraň, štít, chapadla).
- `python3 r2.py nahled.png Idle,Attack front - <klic> 1` (1 = vykreslí kosti), export: `... - <klic> 0 export` → R_<klic>.glb, pak `node opt2.mjs R_x.glb F_x.glb 1024`.
- `split.mjs`: rozdělí balík kamenů na samostatné dekorace (models/veci/kamen_*.glb, dprops VECI, kategorie „Kameny (3D)“).
