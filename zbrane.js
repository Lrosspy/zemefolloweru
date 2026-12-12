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
// ---------- aura: pulzující záře + jiskry/kouř kolem zbraně (světlé = zlatobílá, temné = modrá) ----------
let glowTex=null;
function glowT(){if(glowTex)return glowTex;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return glowTex=new THREE.CanvasTexture(c)}
const AURA={light:{c1:0xfff1b0,c2:0xffffff},dark:{c1:0x3a8dff,c2:0x9ad8ff}};
function aura(id){
  const d=Z.DEF[id],sw=d.kind==='sword',col=AURA[id.startsWith('dark')?'dark':'light'],g=new THREE.Group();g.name='aura';
  const mk=(c,o)=>new THREE.SpriteMaterial({map:glowT(),color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending});
  const glow=new THREE.Sprite(mk(col.c1,.45));if(sw){glow.scale.set(.42,1.25,1);glow.position.y=.5}else glow.scale.set(1.05,1.15,1);g.add(glow);
  const core=new THREE.Sprite(mk(col.c2,.3));if(sw){core.scale.set(.18,.95,1);core.position.y=.5}else core.scale.set(.6,.7,1);g.add(core);
  const P=[],N=sw?12:14;for(let i=0;i<N;i++){const p=new THREE.Sprite(mk(i%2?col.c1:col.c2,.9));p.userData={ph:i/N,sp:.6+Math.random()*.6,r:.6+Math.random()*.6};p.scale.setScalar(.001);g.add(p);P.push(p)}
  glow.onBeforeRender=()=>{const t=performance.now()/1000;glow.material.opacity=.38+.14*Math.sin(t*2.6);core.material.opacity=.22+.12*Math.sin(t*3.7+1);
    for(const p of P){const u=p.userData,k=(t*u.sp*.35+u.ph)%1,a=u.ph*6.283+t*u.sp*1.6;
      if(sw){p.position.set(Math.cos(a)*.09*u.r,-.05+k*1.15,Math.sin(a)*.09*u.r)} // stoupají podél čepele
      else{const R=.42*u.r;p.position.set(Math.cos(a)*R,Math.sin(a)*R*1.1,-.05-.12*k)} // krouží kolem štítu
      const f=Math.sin(k*Math.PI);p.material.opacity=.9*f;p.scale.setScalar((sw?.05:.07)*(.6+f))}};
  return g}

Z.make=(id,size)=>{const g=new THREE.Group();g.name='zbr_'+id;
  if(Z.has(id)){const au=aura(id);au.scale.setScalar(size||1);g.add(au);load(id).then(sc=>{const m=sc.clone(true);m.scale.multiplyScalar(size||1);g.add(m)}).catch(e=>console.warn('Zbraň',id,'se nenačetla',e))}
  return g};
})();
