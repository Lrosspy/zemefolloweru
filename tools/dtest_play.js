/* ---------- test dungeonu: postava, životy, útok, výbava (nic se neukládá do účtu) ---------- */
const LO=Object.assign({hp:0,dmg:0,shirt:'#6e2f24',skin:'#d9a27a',god:false,equip:{}},(()=>{try{return JSON.parse(localStorage.getItem('dtest-lo')||'{}')}catch(_){return {}}})());
const dmgBase=dmgOf;dmgOf=g=>LO.dmg>0?LO.dmg:dmgBase(g);
const refreshBase=refreshGear;refreshGear=function(){const h=st.hp;refreshBase();if(LO.hp>0){st.hpMax=LO.hp;st.hp=Math.min(h,st.hpMax)}hud()};
function applyLook(){try{hero.m.tunic.color.set(LO.shirt);hero.m.skin.color.set(LO.skin);hero.m.hand.color.set(LO.skin)}catch(_){}}
function ladderGo(L,to){const y=to*FH,p=hero.g.position;FY=y+.4;
  for(const rad of[1,1.4,1.9,2.5])for(let i=0;i<12;i++){const a=i/12*Math.PI*2,x=L.x+Math.sin(a)*rad,z=L.z+Math.cos(a)*rad;
    if(free(x,z)&&Math.abs(groundAt(x,z,y+.4)-y)<.05){$('fade').style.opacity=1;setTimeout(()=>{p.set(x,y,z);vy=0;$('fade').style.opacity=0},250);return}}
  FY=p.y+.01;toast(to>L.f?'Nahoře u žebříku není kam vylézt.':'Dole u žebříku není kam slézt.')}
for(const L of DM.links)if(L.k==='ladder'){spots.push({x:L.x,z:L.z,y:L.f*FH,txt:'Vylézt po žebříku 🧗',act(){ladderGo(L,L.f+1)}});spots.push({x:L.x,z:L.z,y:(L.f+1)*FH,txt:'Slézt po žebříku 🧗',act(){ladderGo(L,L.f)}})}
const escH=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function loSave(){try{localStorage.setItem('dtest-lo',JSON.stringify(LO))}catch(_){}}
function loApply(){applyLook();st.equip={...LO.equip};refreshGear();const i=$('loInfo');if(i)i.textContent=`❤️ ${Math.round(st.hp)} / ${st.hpMax} HP · ⚔️ útok ${dmgOf(st.gear)}`+(LO.god?' · 🛡️ nesmrtelný':'')}
function loadoutOpen(){
  let el=$('lo');if(!el){el=document.createElement('div');el.id='lo';document.body.appendChild(el)}
  el.style.cssText='position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:rgba(5,4,15,.72);font:14px "Nunito Sans",sans-serif;color:#eee';
  const lab='display:flex;flex-direction:column;gap:3px;font-size:12px;color:#b8b3dd',inp='font:inherit;font-size:14px;color:#eee;background:#211e3d;border:1px solid #3a3566;border-radius:6px;padding:5px 7px';
  const sel=SLOTS.filter(([k])=>Object.values(ITEMS).some(v=>v.slot===k)).map(([k,n,ic])=>`<label style="${lab}">${ic} ${escH(n)}<select data-sl="${k}" style="${inp}"><option value="">— nic —</option>${Object.entries(ITEMS).filter(([,v])=>v.slot===k).map(([id,v])=>`<option value="${id}" ${LO.equip[k]===id?'selected':''}>${escH(v.name)} · ${(RAR[v.rarity||'common']||['?'])[0]}</option>`).join('')}</select></label>`).join('');
  el.innerHTML=`<div style="background:#16142b;border:1px solid #3a3566;border-radius:14px;padding:18px 20px;width:min(600px,94vw);max-height:92vh;overflow:auto">
    <h2 style="margin:0 0 4px;font-family:Cinzel,serif;color:#ffc300">🧪 Test: ${escH(DM.name||'dungeon')}</h2>
    <p style="margin:0 0 14px;color:#9a95c4">Jen pro tebe. Nic se neukládá do tvého účtu ani do hry. Během hry otevřeš tohle okno klávesou <b>O</b>, <b>V</b> = létání.</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
      <label style="${lab}">👕 Barva oblečení<input type="color" id="loS" value="${LO.shirt}" style="${inp};height:34px;padding:2px"></label>
      <label style="${lab}">🙂 Barva kůže<input type="color" id="loK" value="${LO.skin}" style="${inp};height:34px;padding:2px"></label>
      <label style="${lab}">❤️ Max. HP (0 = podle výbavy)<input type="number" id="loH" min="0" max="100000" step="10" value="${LO.hp}" style="${inp}"></label>
      <label style="${lab}">⚔️ Útok (0 = podle zbraně)<input type="number" id="loD" min="0" max="100000" step="5" value="${LO.dmg}" style="${inp}"></label>
      <label style="grid-column:1/-1;display:flex;gap:8px;align-items:center"><input type="checkbox" id="loG" ${LO.god?'checked':''}> 🛡️ Nesmrtelnost (příšery ti neuberou životy)</label>
      ${sel}
    </div>
    <div id="loInfo" style="margin:14px 0;color:#ffc300;font-weight:700"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button id="loGo" style="${inp};background:#ffc300;color:#1a1400;border-color:#ffc300;font-weight:700;cursor:pointer">▶ Hrát</button>
      <button id="loHeal" style="${inp};cursor:pointer">❤️ Doplnit HP</button>
      <button id="loRe" style="${inp};cursor:pointer">↺ Od začátku</button>
      <button id="loDef" style="${inp};cursor:pointer">Výchozí hodnoty</button>
    </div></div>`;
  const upd=()=>{LO.shirt=$('loS').value;LO.skin=$('loK').value;LO.hp=Math.max(0,+$('loH').value||0);LO.dmg=Math.max(0,+$('loD').value||0);LO.god=$('loG').checked;
    LO.equip={};for(const s of el.querySelectorAll('[data-sl]'))if(s.value)LO.equip[s.dataset.sl]=s.value;loSave();loApply()};
  for(const x of el.querySelectorAll('input,select')){x.oninput=upd;x.onchange=upd;x.addEventListener('keydown',e=>e.stopPropagation())}
  $('loGo').onclick=()=>{upd();el.remove()};
  $('loHeal').onclick=()=>{st.hp=st.hpMax;st.dead=false;hud();loApply()};
  $('loRe').onclick=()=>location.reload();
  $('loDef').onclick=()=>{Object.assign(LO,{hp:0,dmg:0,shirt:'#6e2f24',skin:'#d9a27a',god:false,equip:{}});loSave();el.remove();loadoutOpen()};
  loApply();
}
function startTest(){
  document.body.classList.remove('locked');st.demo=true;st.user=null;st.nick='test';st.isAdmin=false;
  st.items=Object.fromEntries(Object.keys(ITEMS).filter(k=>ITEMS[k].slot&&ITEMS[k].slot!=='bag').map(k=>[k,true]));
  st.equip={...LO.equip};st.counts={herbs:0,meds:3,grain:0,bread:5};st.money=0;st.dia=0;
  applyLook();refreshGear();st.hp=st.hpMax;st.dead=false;gateEl.hidden=true;$('who').textContent='test – nic se neukládá';if($('dtName'))$('dtName').textContent='🧪 '+(DM.name||'Test dungeonu');
  if($('demo'))$('demo').hidden=true;if($('edBtn'))$('edBtn').hidden=true;if($('flyBtn'))$('flyBtn').hidden=false;hud();loadoutOpen();
}
window.DTDBG={st,enemies,LOCKS,mapItems,AREAS,hero,free,groundAt,spots,setFY:y=>{FY=y}}; // ladění testu z konzole
