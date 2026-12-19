// Požehnání u chrámu (vánoční event 20. 12. – 31. 12. 2026)
// Data: /bless/<nick> = {k:'d'|'l'|'j', t:server čas}. Platí 15 min, vždy jen jedno; další až po 1 h od vzetí (cooldown u Santy).
//  d = Drak: +50 poškození · l = Lev: +100 max HP · j = Jelen: herby ×1,4 šance, peníze ×1,3 (planeta, aréna, dungeony)
// Pravidla: zápis jen vlastní nick, 20. 12. 0:00 – 31. 12. 23:59 (admin + moderátor dřív), boostnuté odměny pustí jen při aktivním Jelenovi.
(function(){
  const DB='https://planetafolloweru-default-rtdb.europe-west1.firebasedatabase.app';
  const FROM=Date.UTC(2026,11,19,23),END=Date.UTC(2026,11,31,23),DUR=15*60000,CD=60*60000;
  const EARLY=['lubikosuch','j.kuric_'];
  const KIND={
    d:{name:'Požehnání Draka',icon:'🐉',color:'#ff5a3c',info:'+50 poškození'},
    l:{name:'Požehnání Lva',icon:'🦁',color:'#ffb52e',info:'+100 HP'},
    j:{name:'Požehnání Jelena',icon:'🦌',color:'#7ad36b',info:'+40 % šance na byliny, +30 % peněz z prací, arény a dungeonů'}};
  let cur=null,off=0,nick='',badge=null,was=null;const subs=[];
  const now=()=>Date.now()+off;
  const clean=n=>String(n||'').replace(/^@+/,'').toLowerCase();
  const key=n=>clean(n).replace(/\./g,'-');
  const open=n=>{const t=now();if(t>=END)return false;return t>=FROM||EARLY.includes(clean(n))};
  const kind=()=>cur&&KIND[cur.k]&&now()<cur.t+DUR?cur.k:null;
  const left=()=>kind()?Math.max(0,cur.t+DUR-now()):0;
  const cd=()=>cur?Math.max(0,cur.t+CD-now()):0; // za jak dlouho jde vzít další požehnání
  const fmt=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  function set(v){cur=v&&v.k&&+v.t?{k:v.k,t:+v.t}:null;paint();const k=kind();if(was!==k){was=k;subs.forEach(f=>{try{f(k)}catch(_){}})}}
  async function load(n){
    nick=n||nick;if(!nick)return null;
    try{const r=await fetch(DB+'/bless/'+key(nick)+'.json',{cache:'no-store'});if(r.ok){const d=r.headers.get('date');if(d){const s=Date.parse(d);if(s&&Math.abs(s-Date.now())>3000)off=s-Date.now()}set(await r.json())}}catch(_){}
    return kind();
  }
  // vybrat požehnání; token = Firebase ID token přihlášeného hráče
  async function take(n,k,token){
    if(!KIND[k])return {err:'kind'};if(!open(n))return {err:'closed'};
    await load(n);if(kind())return {err:'active',k:kind()};if(cd())return {err:'cd',left:cd()};
    try{const r=await fetch(DB+'/bless/'+key(n)+'.json?auth='+encodeURIComponent(token),{method:'PUT',body:JSON.stringify({k,t:{'.sv':'timestamp'}})});
      if(!r.ok)return {err:'save'};const v=await r.json();off=+v.t-Date.now();set({k,t:+v.t});return {ok:true}}catch(_){return {err:'save'}}
  }
  // úprava bonusů z dovedností (skills.js) – volá se znovu, když požehnání skončí
  const skb=b=>{const k=kind(),o={...b};if(k==='d')o.dmg=(o.dmg||0)+50;if(k==='l')o.hp=(o.hp||0)+100;return o};
  const money=x=>kind()==='j'?Math.round(x*1.3):x;
  const herb=p=>kind()==='j'?p*1.4:p;
  const watch=f=>{subs.push(f)};
  // horní sloupec upozornění: všechno pod sebou, nic přes sebe (požehnání, maják, další)
  function stack(){let st=document.getElementById('topStack');if(!st){st=document.createElement('div');st.id='topStack';
    st.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translateX(-50%);z-index:60;display:flex;flex-direction:column;align-items:center;gap:6px;width:max-content;max-width:calc(100vw - 24px);pointer-events:none';document.body.appendChild(st)}return st}
  function paint(){
    if(typeof document==='undefined'||!document.body)return;
    const k=kind();
    if(!k){if(badge)badge.hidden=true;return}
    if(!badge){badge=document.createElement('div');badge.id='blessBadge';badge.style.cssText='padding:6px 12px;border-radius:16px;background:rgba(12,10,30,.82);border:1.5px solid;color:#fff;font:600 13px system-ui,sans-serif;text-align:center;max-width:100%;box-sizing:border-box;box-shadow:0 0 14px rgba(0,0,0,.4);order:1';stack().appendChild(badge)}
    const K=KIND[k];badge.hidden=false;badge.style.borderColor=K.color;badge.style.boxShadow='0 0 14px '+K.color+'66';
    badge.textContent=`${K.icon} ${K.name} · ${K.info} · ${fmt(left())}`;
  }
  setInterval(()=>{const k=kind();paint();if(was!==k){was=k;subs.forEach(f=>{try{f(k)}catch(_){}})}},1000);
  window.BLESS={stack,FROM,END,DUR,CD,KIND,open,kind,left,cd,fmt,load,take,skb,money,herb,watch,now};
})();
