/* nozoom.js – zákaz přiblížení obrazu na mobilu a tabletu.
   Rychlé opakované ťukání (souboj, útok, tlačítka) už nezvětší stránku:
   - viewport bez škálování (Android, starší prohlížeče),
   - touch-action:manipulation na všem (vypne zoom dvojitým ťuknutím, i na iOS),
   - zablokovaná gesta roztažení dvěma prsty na iPhonu/iPadu (Safari ignoruje user-scalable=no). */
(function(){
  // 1) viewport – zachová viewport-fit=cover, pokud ho stránka měla
  var vp=document.querySelector('meta[name="viewport"]');
  var cover=vp&&/viewport-fit=cover/.test(vp.content);
  if(!vp){vp=document.createElement('meta');vp.name='viewport';(document.head||document.documentElement).appendChild(vp);}
  vp.content='width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no'+(cover?',viewport-fit=cover':'');

  // 2) CSS – prvky s vlastním touch-action:none (joystick, plátno) mají vyšší prioritu a zůstanou
  var st=document.createElement('style');
  st.textContent='html,body,*{touch-action:manipulation}html{-webkit-text-size-adjust:100%;text-size-adjust:100%}'+
    'button,.btn,[role=button]{-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}';
  (document.head||document.documentElement).appendChild(st);

  // 3) iOS Safari – gesta zoomu dvěma prsty
  ['gesturestart','gesturechange','gestureend'].forEach(function(ev){
    document.addEventListener(ev,function(e){e.preventDefault();},{passive:false});
  });

  // 4) pojistka: kdyby se obraz přesto zvětšil (např. starý iOS), vrátit dvojklik bez zoomu
  document.addEventListener('dblclick',function(e){
    var t=e.target;
    if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
    e.preventDefault();
  },{passive:false});
})();
