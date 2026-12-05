/* načítač testu: data dungeonu poslal editor (🎮 Ve hře) do localStorage 'dtest-map' – nic se nečte ani nezapisuje na server */
(function(){
  let d=null;try{d=JSON.parse(localStorage.getItem('dtest-map')||'null')}catch(_){}
  const arr=x=>!x?[]:Array.isArray(x)?x.filter(Boolean):Object.values(x);
  if(!d||!arr(d.rooms).length){document.body.innerHTML='<div style="color:#eee;font:16px sans-serif;padding:40px;background:#0b0a1a;min-height:100vh">🧪 Testovací dungeon nenalezen.<br><br>Otevři editor dungeonů a klikni na <b>🎮 Ve hře</b>.</div>';return}
  d.rooms=arr(d.rooms);d.doors=arr(d.doors);d.items=arr(d.items);d.links=arr(d.links);d.xwalls=arr(d.xwalls);for(const w of d.xwalls){w.doors=arr(w.doors);for(const q of w.doors){q.o=+q.o||0;q.w=+q.w||2.6;q.h=+q.h||4}w.f=+w.f||0;w.x0=+w.x0;w.z0=+w.z0;w.x1=+w.x1;w.z1=+w.z1}
  for(const r of d.rooms){r.f=+r.f||0;r.h=+r.h||5}for(const l of d.links){l.f=+l.f||0;l.r=(+l.r||0)&3;l.x=+l.x;l.z=+l.z}for(const i of d.items){i.f=+i.f||0;i.y=+i.y||0}
  window.DMAP=d;window.DTEST=true;
  const s=document.createElement('script');s.textContent=document.getElementById('engine').textContent;document.body.appendChild(s);
})();
