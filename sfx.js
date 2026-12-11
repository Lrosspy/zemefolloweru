// Hudba a zvuky dungeonů (Krypta, Hrobka). Soubory snd/*.mp3 jsou vygenerované syntézou (tools/synth.py), bez externích služeb.
// DSFX.setVol(fn) – hlasitost z posuvníku (0–1) · DSFX.startMusic(jméno) · DSFX.aggro/swing/hurt/death(e,vzdálenost) · DSFX.heroHurt()
(function(){
  const V='?v=1',cache={},last={};let vol=()=>1,music=null,musicOn=false;
  const gain=d=>Math.max(0,Math.min(1,1.15-(d||0)/26));
  function play(name,v,gap){
    const now=performance.now();if(last[name]&&now-last[name]<(gap||.08)*1000)return;
    const g=Math.max(0,Math.min(1,(v==null?1:v)*vol()));if(g<.02)return;last[name]=now;
    const base=cache[name]||(cache[name]=new Audio('snd/'+name+'.mp3'+V));
    const a=base._used?base.cloneNode():base;base._used=true;a.volume=g;a.play().catch(()=>{});
    tryMusic();
  }
  function tryMusic(){if(music&&!musicOn&&!document.hidden){musicOn=true;music.play().catch(()=>{musicOn=false})}}
  function startMusic(name){
    if(!music){music=new Audio('snd/'+name+'.mp3'+V);music.loop=true}
    music.volume=.32*vol();tryMusic();
    // prohlížeč pustí zvuk až po první akci hráče – zachytává se už ve fázi capture (hra si události může zastavit)
    for(const ev of ['pointerdown','mousedown','touchstart','keydown','click'])addEventListener(ev,tryMusic,{capture:true,passive:true});
    document.addEventListener('visibilitychange',()=>{if(!music)return;if(document.hidden)music.pause();else if(musicOn)music.play().catch(()=>{})});
  }
  // hlas příšery podle druhu (look.voice → ruční volba)
  function voice(d){
    const L=d.look||{};if(L.voice||d.voice)return L.voice||d.voice;
    if(/golem|strážce/i.test(d.name)||L.body==='golem')return 'golem';
    if(d.boss)return 'boss';
    if(L.body==='crab')return 'krab';
    if(/utopen/i.test(d.name))return 'utopenec';
    if(d.sound||L.body==='slime'||L.body==='wraith')return null; // vlastní zvuk / sliz / přízrak
    return 'kost';
  }
  window.DSFX={play,startMusic,voice,get music(){return music},
    setVol(fn){vol=fn;this.updateMusic()},
    updateMusic(){if(music)music.volume=.32*vol()},
    aggro(e,d){const v=voice(e.d);if(v)play(v+'_aggro',gain(d),.6)},
    swing(e,d){play(e.d.boss||voice(e.d)==='golem'?'swing_heavy':'swing',gain(d)*.8,.05)},
    hurt(e,d){const v=voice(e.d);play(v==='golem'?'golem_hit':v==='boss'?'boss_hit':'kost_hit',gain(d)*.8,.05)},
    death(e,d){const v=voice(e.d);play(v==='boss'?'boss_death':v==='golem'?'golem_aggro':'kost_death',gain(d),.05)},
    heroHurt(){play('hrdina_zasah',.7,.1)}};
})();
