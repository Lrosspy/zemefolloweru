// Dovednosti postavy (styl Shakes & Fidget): body se kupují za stříbrné po jednom, každý další bod je o 7 % dražší.
// Data: /skills/<nick> = {s,v,o,l,last,t}; ceny v /skillcost/<bod> (stejný vzorec, pravidla podle nich hlídají platbu).
(function(){
  const MAX=150,GROW=1.07,BASE=10;
  const cost=n=>Math.ceil(BASE*Math.pow(GROW,n-1)); // cena n-tého bodu ve stříbrných
  const dodge=n=>Math.min(.3,n*.003),crit=n=>Math.min(.25,n*.0025);
  const pct=x=>(Math.round(x*1000)/10).toLocaleString('cs-CZ')+' %';
  const DEF=[
    {k:'s',name:'Síla',icon:'💪',info:'víc poškození v boji',txt:n=>`+${n} poškození`},
    {k:'v',name:'Výdrž',icon:'❤️',info:'víc maximálních životů',txt:n=>`+${n*5} max HP`},
    {k:'o',name:'Obratnost',icon:'💨',info:'šance vyhnout se zásahu (max 30 %)',txt:n=>`${pct(dodge(n))} úhyb`},
    {k:'l',name:'Štěstí',icon:'🍀',info:'šance na kritický zásah 2× (max 25 %)',txt:n=>`${pct(crit(n))} kritický zásah`}];
  const lv=(sk,k)=>Math.max(0,Math.min(MAX,Math.floor(+(sk&&sk[k])||0)));
  const bonus=sk=>({dmg:lv(sk,'s'),hp:lv(sk,'v')*5,dodge:dodge(lv(sk,'o')),crit:crit(lv(sk,'l'))});
  const table=()=>{const t={};for(let n=1;n<=MAX;n++)t[n]=cost(n);return t}; // pro zápis /skillcost adminem
  const FROM=8.64e15; // vydání: zatím neurčeno (jen admin lubikosuch); s ním se zapne i těžší aréna
  const open=nick=>Date.now()>=FROM||String(nick||'').replace(/^@+/,'')==='lubikosuch';
  window.SKILLS={FROM,open,MAX,cost,lv,bonus,DEF,table,HP_CAP:250+MAX*5};
})();
