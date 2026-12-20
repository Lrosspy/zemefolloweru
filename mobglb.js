/* Příšery z hotového 3D modelu – Planeta followerů
   monsters.js: look:{body:'glb', model:'models/<soubor>.glb', height:<výška v m>, barY:<výška ukazatele životů>}
   - Model kouká do −Z (stejně jako v editoru), ve hře se kouká do +Z → otočí se o 180°.
   - Má-li model animace (Idle, Move/Walk/Run, Attack, Hit, Death), přehrávají se podle stavu příšery.
   - Bez animací se díly hýbou podle jmen: Arm_L, Arm_R (ruce), Jaw (čelist), TatteredCape/Cape (plášť);
     díly se jménem Pedestal… (podstavec) zůstanou stát na místě.
   Použití: spawnEnemy → MobGLB.make(L), enemyStep → MobGLB.anim(e,dt,t). */
(function(){
  const CACHE={};
  const load=url=>CACHE[url]||(CACHE[url]=new Promise((ok,bad)=>new THREE.GLTFLoader().load(url,ok,undefined,bad)));
  const cloneScene=o=>THREE.SkeletonUtils?THREE.SkeletonUtils.clone(o):o.clone(true);
  const findClip=(clips,names)=>{
    for(const n of names){const c=clips.find(c=>c.name.toLowerCase()===n);if(c)return c}
    for(const n of names){const c=clips.find(c=>c.name.toLowerCase().includes(n));if(c)return c}
    return null};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

  // obalí díl kloubem v jeho horní části (rameno, pant čelisti, horní lem pláště), aby se otáčel správně
  function pivot(root,test){
    let node=null;root.traverse(o=>{if(!node&&o!==root&&test(o.name||''))node=o});
    if(!node||!node.parent)return null;
    root.updateMatrixWorld(true);
    const bb=new THREE.Box3().setFromObject(node);if(bb.isEmpty())return null;
    const p=new THREE.Vector3((bb.min.x+bb.max.x)/2,bb.max.y,(bb.min.z+bb.max.z)/2);
    const j=new THREE.Group();j.name=node.name+'_klob';
    node.parent.add(j);j.position.copy(node.parent.worldToLocal(p));j.updateMatrixWorld(true);
    j.attach(node);return j;
  }

  function make(L){
    const H=L.height||2,g=new THREE.Group();g.rotation.order='YXZ';
    const h={g,glb:true,mat:new THREE.MeshStandardMaterial(),ready:false,ph:0,k:1,mats:[],fl:false};
    // dokud se model nenačte, ukáže se průhledná silueta
    const tmp=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,H,10),
      new THREE.MeshBasicMaterial({color:0x8866ff,transparent:true,opacity:.25,depthWrite:false}));
    tmp.position.y=H/2;g.add(tmp);
    load(L.model).then(gl=>{
      const m=cloneScene(gl.scene),wrap=new THREE.Group();wrap.rotation.y=L.faceZ?0:Math.PI;wrap.add(m); // look.faceZ: model už kouká do +Z (Meshy) → neotáčet
      // vlastní kopie materiálů (kvůli červenému bliknutí při zásahu)
      m.traverse(o=>{if(o.isMesh)o.frustumCulled=false;}); // animovaný model se jinak při otáčení kamery schovával (počítá se z klidové pózy)
      m.traverse(o=>{if(!o.isMesh||!o.material)return;
        const one=x=>{const c=x.clone();h.mats.push({m:c,e:c.emissive?c.emissive.clone():null,i:c.emissiveIntensity||0});return c};
        o.material=Array.isArray(o.material)?o.material.map(one):one(o.material)});
      // tělo (všechno kromě podstavce) – kvůli vznášení a náklonu
      const body=new THREE.Group();body.name='Telo_glb';m.add(body);
      for(const c of[...m.children])if(c!==body&&!/pedestal/i.test(c.name))body.attach(c);
      h.body=body;
      if(gl.animations&&gl.animations.length){
        const A=gl.animations;h.mixer=new THREE.AnimationMixer(m);
        h.clips={idle:findClip(A,['idle']),move:findClip(A,['move','walk','run']),attack:findClip(A,['attack']),attacks:A.filter(c=>/attack/i.test(c.name)),
          hit:findClip(A,['hit']),death:findClip(A,['death','die'])};
      }else{
        h.parts={armL:pivot(m,n=>n==='Arm_L'),armR:pivot(m,n=>n==='Arm_R'),jaw:pivot(m,n=>n==='Jaw'),
          cape:pivot(m,n=>n==='TatteredCape'||/cape/i.test(n))};
      }
      // velikost podle look.height a postavit na zem doprostřed
      // model s kostrou (např. z Meshy): síť je v jiných jednotkách než kosti → měří se podle kostí (+ rezerva na hlavu)
      const boxOf=o=>{o.updateMatrixWorld(true);let bones=0;const bx=new THREE.Box3(),v=new THREE.Vector3();o.traverse(n=>{if(n.isBone){bones++;bx.expandByPoint(n.getWorldPosition(v))}});
        const mb=new THREE.Box3().setFromObject(o),r=(mb.max.y-mb.min.y)/Math.max(1e-6,bx.max.y-bx.min.y);if(bones>=8&&(r>3||r<1/3)){const s=bx.getSize(new THREE.Vector3());bx.max.y+=s.y*.12;bx.min.x-=s.y*.06;bx.max.x+=s.y*.06;bx.min.z-=s.y*.06;bx.max.z+=s.y*.06;return bx}return mb};
      let bb=boxOf(m);
      const sz=bb.getSize(new THREE.Vector3());h.k=H/Math.max(sz.y,1e-6);m.scale.multiplyScalar(h.k);
      bb=boxOf(m);
      m.position.set(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);
      if(L.shiftZ)m.position.z+=L.shiftZ; // look.shiftZ: posun modelu dopředu/dozadu (drak s dlouhým ocasem – střed u krku)
      g.remove(tmp);g.add(wrap);h.ready=true;
    }).catch(err=>{console.warn('Model příšery se nenačetl',L.model,err);tmp.material.color.set(0xff00ff)});
    return h;
  }

  function play(h,clip,o={}){
    if(!clip)return;
    const a=h.mixer.clipAction(clip);a.timeScale=o.ts||1;
    if(h.cur===a)return;
    a.reset();a.setLoop(o.once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!o.once;a.play();
    if(h.cur)h.cur.crossFadeTo(a,o.fade||.2,false);
    h.cur=a;
  }

  function anim(e,dt,t){
    const h=e.h,d=e.d;
    const f=e.flash>0; // červené bliknutí při zásahu
    if(f!==h.fl){h.fl=f;for(const q of h.mats){
      if(f){if(q.m.emissive)q.m.emissive.set(0xff2020);q.m.emissiveIntensity=1.2}
      else{if(q.e)q.m.emissive.copy(q.e);q.m.emissiveIntensity=q.i}}}
    if(!h.ready)return;
    if(h.mixer){ // model s vlastními animacemi
      const C=h.clips;
      if(e.state!=='wind')h.inWind=false;
      if(e.dead)play(h,C.death||C.hit||C.idle,{once:!!(C.death||C.hit),fade:.1});
      else if(e.state==='wind'&&C.attack){ // víc útoků (Attack, Attack2…) se střídá náhodně
        if(!h.inWind){h.inWind=true;h.atk=C.attacks.length>1?C.attacks[Math.floor(Math.random()*C.attacks.length)]:C.attack}
        play(h,h.atk,{once:true,fade:.1,ts:h.atk.duration/Math.max(.1,d.atkDur)})}
      else if(f&&C.hit)play(h,C.hit,{once:true,fade:.08});
      else if(e.spd>.15&&C.move)play(h,C.move,{ts:clamp(e.spd/Math.max(.3,(d.walk||1)*1.5),.6,2.5)});
      else play(h,C.idle||C.move);
      // vzdálené příšery: animace se počítá méně často (nad 12 m každý 2. snímek, nad 20 m každý 3., nad 40 m vůbec – jsou v mlze)
      h.acc=(h.acc||0)+dt;let step=1;
      try{if(typeof cam!=='undefined'&&!e.dead){const dx=e.g.position.x-cam.position.x,dz=e.g.position.z-cam.position.z,d2=dx*dx+dz*dz;step=d2>1600?0:d2>400?3:d2>144?2:1}}catch(_){}
      if(step===0){h.acc=Math.min(h.acc,.5);return}
      h.skip=(h.skip||0)+1;
      if(h.skip>=step){h.skip=0;h.mixer.update(h.acc);h.acc=0}
      return;
    }
    // model bez animací: pohyb dílů podle jmen
    const P=h.parts||{},mv=Math.min(1,e.spd/Math.max(.5,d.speed*.5));
    h.ph+=dt*(1.5+e.spd*2.5);
    let up=0,hit=0;
    if(e.state==='wind'&&!e.dead){if(e.t<d.windup)up=e.t/d.windup;else{up=1;hit=Math.min(1,(e.t-d.windup)/Math.max(.01,d.atkDur-d.windup))}}
    const sw=Math.sin(h.ph)*(.08+.35*mv),atk=up*2.2-hit*2.4;
    if(P.armL)P.armL.rotation.x=sw+atk;
    if(P.armR)P.armR.rotation.x=-sw+atk;
    if(P.jaw)P.jaw.rotation.x=-(.05+.3*up*(1-hit))+Math.sin(t*3)*.03;
    if(P.cape){P.cape.rotation.x=-.25*mv+Math.sin(t*2)*.05;P.cape.rotation.z=Math.sin(t*1.3)*.05}
    if(h.body){
      h.body.position.y=(Math.sin(t*2)*.02+Math.abs(Math.sin(h.ph))*.05*mv)/h.k;
      h.body.rotation.x=.15*up*(1-hit)-.3*hit-.08*mv;
    }
    if(e.dead)e.g.rotation.x=-Math.min(1.45,e.dead*(d.boss?1.5:4)); // bez animace smrti se svalí jako ostatní
  }

  window.MobGLB={make,anim};
})();
