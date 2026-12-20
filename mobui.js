/* mobui.js – úsporné rozhraní dungeonů na mobilu (dotykové displeje).
   Tlačítka nahoře se schovají do menu ☰, nápověda po chvíli zmizí,
   HUD a dotyková tlačítka jsou menší a kamera na výšku odjede dál. */
(function(){
  const touch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window)||navigator.maxTouchPoints>0;
  if(!touch)return;
  document.documentElement.classList.add('mob');
  const css=`
html.mob .hud{top:max(10px,env(safe-area-inset-top));left:12px}
html.mob .hud b{font-size:17px}
html.mob .hud .hpw{width:min(200px,46vw);height:14px;margin-top:5px}
html.mob .hud .hpw em{font-size:10px;line-height:14px}
html.mob .hud .kills{font-size:11px;max-width:52vw}
html.mob .tools{top:max(10px,env(safe-area-inset-top));right:10px;max-width:none;gap:6px;flex-direction:row;flex-wrap:nowrap;align-items:flex-start}
html.mob .tools:not(.open)>*:not(#invBtn):not(#mobMenu){display:none!important}
html.mob .tools.open{flex-direction:column;align-items:stretch;background:rgba(5,8,10,.88);padding:8px;border-radius:14px;border:1px solid rgba(233,196,106,.4);max-height:calc(100vh - 140px);overflow:auto}
html.mob .tools.open #mobMenu{order:-1;align-self:flex-end}
html.mob .tools button{min-height:40px;padding:6px 10px;font-size:13px}
html.mob .tools #invBtn,html.mob .tools #mobMenu{width:44px;height:44px;padding:0;justify-content:center;font-size:20px}
html.mob .tools.open #invBtn{width:auto;justify-content:flex-start;padding:6px 10px;font-size:13px}
html.mob .tools #modeBtn{display:none!important}
html.mob .vol input{width:90px}
html.mob #help{font-size:11px;bottom:6px;padding:4px 10px;transition:opacity .6s}
html.mob #help.mobhide{opacity:0}
html.mob #touchBtns{right:12px;bottom:40px;gap:10px}
html.mob #touchBtns button{width:54px;height:54px;font-size:22px}
html.mob #touchBtns #atkBtn{width:72px;height:72px;font-size:28px}
html.mob #joy{left:14px;bottom:40px}
html.mob #prompt{bottom:calc(env(safe-area-inset-bottom,0px) + 190px);max-width:min(78vw,340px);min-height:40px;padding:8px 16px;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;z-index:30;box-shadow:0 3px 12px rgba(0,0,0,.5)}
html.mob #prompt:active{transform:translateX(-50%) scale(.96)}
`;
  const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);

  function init(){
    const nav=document.querySelector('nav.tools');
    if(nav&&!document.getElementById('mobMenu')){
      const m=document.createElement('button');
      m.id='mobMenu';m.type='button';m.textContent='☰';m.setAttribute('aria-label','Menu');m.setAttribute('aria-expanded','false');
      nav.appendChild(m);
      const set=o=>{nav.classList.toggle('open',o);m.textContent=o?'✕':'☰';m.setAttribute('aria-expanded',String(o))};
      m.addEventListener('click',e=>{e.stopPropagation();set(!nav.classList.contains('open'))});
      document.addEventListener('pointerdown',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target))set(false)},true);
      const inv=document.getElementById('invBtn');
      if(inv){inv.addEventListener('click',()=>set(false));
        const fix=()=>{if(!nav.classList.contains('open')&&inv.textContent!=='🎒'){inv.dataset.full=inv.textContent;inv.textContent='🎒'}
          else if(nav.classList.contains('open')&&inv.dataset.full&&inv.textContent==='🎒')inv.textContent=inv.dataset.full};
        inv.setAttribute('aria-label','Inventář');fix();
        new MutationObserver(fix).observe(nav,{attributes:true,attributeFilter:['class']});}
    }
    const help=document.getElementById('help');
    if(help){setTimeout(()=>help.classList.add('mobhide'),8000);help.addEventListener('transitionend',()=>{if(help.classList.contains('mobhide'))help.style.visibility='hidden'})}
    // Na výšku je obraz úzký – kamera odjede dál, aby postava nezakrývala výhled
    const cam=()=>{try{if(typeof dist==='number'){const p=innerHeight>innerWidth;if(p&&dist<8)dist=8;else if(!p&&dist===8)dist=5.5}}catch(_){}};
    cam();setTimeout(cam,1500);addEventListener('resize',()=>setTimeout(cam,200));
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
