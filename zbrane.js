/* Zbraně a štíty z 3D modelů (balík „Light and dark swords and shields“, 12. 12. 2026).
   ZBR.make(id, velikost) → THREE.Group, model se dočte sám. Meč: úchop v počátku, čepel +Y, délka 1 m.
   Štít: střed v počátku, líc míří −Z, výška 0,75 m. Používá planeta (index.html) i dungeony. */
(function(){
const Z=window.ZBR={};
Z.DEF={light_sword:{f:'models/items/svetly-mec.glb',kind:'sword'},dark_sword:{f:'models/items/temny-mec.glb',kind:'sword'},
  light_shield:{f:'models/items/svetly-stit.glb',kind:'shield'},dark_shield:{f:'models/items/temny-stit.glb',kind:'shield'}};
const cache={};
function load(id){
  if(cache[id])return cache[id];
  return cache[id]=new Promise((ok,bad)=>{if(!THREE.GLTFLoader){bad(new Error('GLTFLoader chybí'));return}
    new THREE.GLTFLoader().load(Z.DEF[id].f+'?v=1',gl=>{gl.scene.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;o.userData.keep=true;
      if(o.material&&o.material.transparent){o.material.blending=THREE.AdditiveBlending;o.material.depthWrite=false}}); // záře a kouř svítí
      ok(gl.scene)},undefined,bad)});
}
Z.has=id=>!!(id&&Z.DEF[id]);
Z.make=(id,size)=>{const g=new THREE.Group();g.name='zbr_'+id;
  if(Z.has(id))load(id).then(sc=>{const m=sc.clone(true);m.scale.multiplyScalar(size||1);g.add(m)}).catch(e=>console.warn('Zbraň',id,'se nenačetla',e));
  return g};
})();
