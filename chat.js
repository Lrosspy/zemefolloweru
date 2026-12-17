// Společný chat planety pro minihry (aréna, krypta, kopání…). Stejná data jako chat ve městě: /chat v RTDB.
// Použití: <script src="chat.js"></script> a pak PlanetChat({nick:()=>st.nick, bottom:'60px', onOpen(){…}})
(function(){
const DB='https://planetafolloweru-default-rtdb.europe-west1.firebasedatabase.app';
const SHOW=5,KEEP=100;
const BAD=/(kurv|p[ií]č|kokot|zmrd|čur[aá]k|mrd|buzer|negr|fuck|shit|bitch)\p{L}*/giu;
const clean=t=>String(t||'').replace(/[\u0000-\u001f]/g,' ').replace(/\s+/g,' ').trim().slice(0,120).replace(BAD,m=>m[0]+'***');
const CSS=`
.pchat{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(env(safe-area-inset-bottom,0px) + var(--pchat-b,60px));z-index:6;width:min(320px,calc(100% - 24px));border-radius:16px;padding:8px 10px;border:1px solid transparent;background:transparent;transition:background .2s,border-color .2s;pointer-events:none;font-family:"Nunito Sans",system-ui,sans-serif;color:#fff4e2}
.pchat.open{background:rgba(16,12,20,.88);border-color:rgba(255,226,180,.22);pointer-events:auto;z-index:60}
.pchat ul{list-style:none;margin:0 0 6px;padding:0;display:flex;flex-direction:column;gap:3px;font-size:13px;line-height:1.3}
.pchat li{text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 8px rgba(0,0,0,.6);overflow-wrap:anywhere}
.pchat.open li{text-shadow:none}
.pchat.open ul{max-height:min(45vh,340px);overflow-y:auto;overscroll-behavior:contain;padding-right:4px;scrollbar-width:thin}
.pchat li b{color:#ffc300;font-weight:800}
.pchat li.mine b{color:#7fe0a0}
.pchat li.sys{color:#d9cbb4;font-style:italic}
.pchat .po{pointer-events:auto;font:inherit;font-size:13px;padding:7px 12px;border-radius:999px;background:rgba(20,18,40,.6);color:#fff4e2;border:1px solid rgba(255,226,180,.25);cursor:pointer}
.pchat.open .po{display:none}
.pchat form{display:none;gap:6px;align-items:center}
.pchat.open form{display:flex}
.pchat input{flex:1;min-width:0;font:inherit;font-size:16px;padding:9px 11px;border-radius:10px;border:1px solid rgba(255,226,180,.25);background:rgba(0,0,0,.4);color:#fff4e2}
.pchat form button{font:inherit;padding:9px 12px;border-radius:10px;font-size:13px;border:0;cursor:pointer;background:#ffc300;color:#2b1d0e;font-weight:800}
.pchat form button.x{background:rgba(255,255,255,.12);color:#fff4e2}
.pchat p{font-size:11px;color:#d9cbb4;margin:4px 2px 0;display:none}
.pchat .pg{pointer-events:auto;font:inherit;font-size:14px;margin-left:6px;padding:6px 9px;border-radius:999px;background:rgba(20,18,40,.6);color:#fff4e2;border:1px solid rgba(255,226,180,.25);cursor:pointer}
.pchat.open .pg{display:none}
.pchat.hid:not(.open) ul{display:none}
.pchat .pg.off{opacity:.55}
.pchat.open p{display:block}`;
window.PlanetChat=function(opt){
  opt=opt||{};
  const nick=()=>{try{return opt.nick&&opt.nick()||null}catch(_){return null}};
  const st=document.createElement('style');st.textContent=CSS;document.head.append(st);
  const el=document.createElement('div');el.className='pchat';el.setAttribute('aria-label','Chat planety');
  if(opt.bottom)el.style.setProperty('--pchat-b',opt.bottom);
  el.innerHTML='<ul aria-live="polite"></ul><button class="po" type="button">💬 Psát do chatu</button><button class="pg" type="button" title="Skrýt / ukázat zprávy chatu">⚙️</button><form autocomplete="off"><input maxlength="120" placeholder="Napiš zprávu…" enterkeyhint="send"><button type="submit">Poslat</button><button type="button" class="x" aria-label="Zavřít chat">✕</button></form><p>Enter pošle · Esc zavře</p>';
  document.body.append(el);
  // ⚙️ = skrýt / ukázat zprávy (stejné nastavení jako „Ukazovat chat“ na planetě, localStorage planeta-set)
  const gear=el.querySelector('.pg');
  const setGet=()=>{try{return JSON.parse(localStorage.getItem('planeta-set')||'{}')}catch(_){return {}}};
  const applyHide=()=>{const off=setGet().chat===false;el.classList.toggle('hid',off);gear.classList.toggle('off',off);gear.title=off?'Ukázat zprávy chatu':'Skrýt zprávy chatu'};
  gear.onclick=e=>{e.preventDefault();e.stopPropagation();const v=setGet();v.chat=v.chat===false;try{localStorage.setItem('planeta-set',JSON.stringify(v))}catch(_){}applyHide();gear.blur()};
  applyHide();
  const log=el.querySelector('ul'),form=el.querySelector('form'),input=el.querySelector('input'),hint=el.querySelector('p');
  const msgs={};let lastSent=0,residents=null;
  const isOpen=()=>el.classList.contains('open');
  function render(){
    const open=isOpen(),stick=!open||log.scrollHeight-log.scrollTop-log.clientHeight<40;
    const all=Object.entries(msgs).sort((a,b)=>a[0]<b[0]?-1:1);
    if(all.length>KEEP)for(const [k] of all.slice(0,all.length-KEEP))delete msgs[k];
    log.textContent='';const me=nick();
    for(const [,m] of all.slice(open?-KEEP:-SHOW)){
      const li=document.createElement('li');
      if(m.sys){li.className='sys';li.textContent=m.x}
      else{const b=document.createElement('b');b.textContent=m.n+': ';li.append(b,document.createTextNode(m.x));if(me&&m.n==='@'+me)li.className='mine'}
      log.append(li);
    }
    if(open&&stick)log.scrollTop=log.scrollHeight;
  }
  function set(k,m){
    if(!m||typeof m!=='object'){delete msgs[k];return}
    const n=String(m.n||'').slice(0,32),x=clean(m.x);
    if(!/^@[A-Za-z0-9._]{1,30}$/.test(n)||!x)return;msgs[k]={n,x};
  }
  try{
    const es=new EventSource(DB+'/chat.json?orderBy=%22%24key%22&limitToLast=100');
    const apply=(e,merge)=>{try{
      const m=JSON.parse(e.data);if(!m||typeof m.path!=='string')return;
      const p=m.path.split('/').filter(Boolean);
      if(!p.length){if(!merge)for(const k in msgs)delete msgs[k];if(m.data&&typeof m.data==='object')for(const k in m.data)set(k,m.data[k])}
      else if(p.length===1)set(p[0],m.data);
      render();
    }catch(_){}};
    es.addEventListener('put',e=>apply(e,false));es.addEventListener('patch',e=>apply(e,true));
  }catch(_){}
  // psát smí jen obyvatelé planety (stejně jako ve městě)
  async function canWrite(){
    const me=nick();if(!me)return false;
    if(!residents){try{const j=await (await fetch('followers.json',{cache:'no-cache'})).json();residents=new Set((j.followers||[]).filter(f=>!f.left).map(f=>f.id))}catch(_){residents=new Set()}}
    return residents.has(me);
  }
  async function open(){
    el.classList.add('open');render();log.scrollTop=log.scrollHeight;
    try{if(document.pointerLockElement)document.exitPointerLock()}catch(_){}
    try{opt.onOpen&&opt.onOpen()}catch(_){}
    const ok=await canWrite();
    if(!ok){hint.textContent=nick()?'Psát můžou jen obyvatelé planety. Dej follow @planetafolloweru a za chvíli tu máš dům.':'Pro psaní v chatu se přihlas.';input.disabled=true}
    else{hint.textContent='Enter pošle · Esc zavře';input.disabled=false;setTimeout(()=>input.focus(),0)}
  }
  function close(){el.classList.remove('open');input.blur();render();try{opt.onClose&&opt.onClose()}catch(_){}}
  el.querySelector('.po').onclick=open;el.querySelector('.x').onclick=close;
  log.addEventListener('wheel',e=>{if(isOpen())e.stopPropagation()},{passive:true});
  for(const t of ['keydown','keyup','keypress'])input.addEventListener(t,e=>{if(t==='keydown'&&e.key==='Escape'){e.preventDefault();close()}e.stopPropagation()});
  for(const t of ['pointerdown','mousedown','click','wheel','contextmenu'])el.addEventListener(t,e=>e.stopPropagation());
  addEventListener('keydown',e=>{
    if(e.target&&e.target.closest&&e.target.closest('input,textarea,select,button,a'))return;
    if((opt.keys||['Enter','t','T']).includes(e.key)&&!isOpen()&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!(opt.blocked&&opt.blocked())){e.preventDefault();e.stopImmediatePropagation();open()}
  },true);
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(!await canWrite())return;
    const x=clean(input.value);if(!x)return;
    const now=Date.now();
    if(now-lastSent<3000){hint.textContent='Pomalu 🙂 další zprávu můžeš poslat za pár vteřin.';return}
    lastSent=now;input.value='';hint.textContent='Enter pošle · Esc zavře';
    fetch(DB+'/chat.json',{method:'POST',body:JSON.stringify({n:'@'+nick(),x,t:{'.sv':'timestamp'}})})
      .then(r=>{if(!r.ok)throw 0}).catch(()=>{hint.textContent='Zprávu se nepodařilo poslat. Zkus to za chvíli znovu.'});
  });
  return {open,close};
};
})();
