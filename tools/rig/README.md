# Animace GLB příšery zdarma (Brutální rytíř, 12. 12. 2026)
1. `node simp.mjs 0.12 0.012` – src.glb → simp.glb (vyhodí skryté tělo Object_70–74, weld + simplify meshopt). Uprav filtr dílů pro jiný model.
2. `python3 r.py nahled.png Idle,Walk,Attack q - export` (server: `python3 -m http.server 8766` ve složce s three.min.js, GLTFLoader.js, GLTFExporter.js, BufferGeometryUtils.js z three@0.147) – rig.js napojí všechny díly na kostru (pevné pláty = nejbližší kost, velké kusy = 2 sousední kosti, zbloudilé kusy mimo postavu pryč), vytvoří klipy a uloží knight.glb.
3. `node opt.mjs` – prune, dedup, resample, quantize → knight-opt.glb (≈1,1 MB) → models/.
Pózy jsou rotace kolem světových os (postava kouká do +Z, levá ruka = +X). Kosti mají jména z Blender metarigu (thigh.L, upper_arm.R …).
