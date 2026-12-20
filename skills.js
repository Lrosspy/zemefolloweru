// Vlastnosti postavy (upgrade systém, verze 2 – 13. 12. 2026)
// Data: /skills/<nick> = {v:2, s,h,c,d (počet nákupů), cv,dv (krit a úhyb v %), L (level při posledním přepočtu), last, t}
// Start: Síla 10 (základ ruky), HP 100, krit 1 %, úhyb 0 %. Starý systém (bez v:2) se bere jako vynulovaný.
// Přírůstek: síla +3 a HP +9, každých 10 nákupů o +1 (síla) / +3 (HP) víc. Krit a úhyb +1 % za nákup, strop 25 %.
// Cena k-tého nákupu = round(základ × q^(k−1)). Po každém levelu hráče se krit a úhyb násobí 0,95 (krit min 1 %, úhyb min 0 %).
(function(){
  const MAX=150,CAP=25,DECAY=.95,CRIT0=1,DODGE0=0;
  const STAT={
    s:{name:'Síla',icon:'💪',base:10,q:1.12,info:'víc poškození v boji'},
    h:{name:'HP',icon:'❤️',base:10,q:1.15,info:'víc maximálních životů'},
    c:{name:'Kritický zásah',icon:'🍀',base:50,q:1.25,info:'šance na 2× poškození (1–25 %)'},
    d:{name:'Úhyb',icon:'💨',base:50,q:1.25,info:'šance vyhnout se zásahu (0–25 %)'}};
  const KEYS=['s','h','c','d'];
  const v2=sk=>!!sk&&sk.v===2;
  const n=(sk,k)=>v2(sk)?Math.max(0,Math.min(MAX,Math.floor(+sk[k]||0))):0; // počet nákupů
  const cost=(k,i)=>Math.round(STAT[k].base*Math.pow(STAT[k].q,i-1)); // cena i-tého nákupu ve stříbrných
  const inc=(k,i)=>k==='s'?3+Math.floor((i-1)/10):k==='h'?9+3*Math.floor((i-1)/10):1; // přírůstek i-tého nákupu
  const gain=(k,cnt)=>{let g=0;for(let i=1;i<=cnt;i++)g+=inc(k,i);return g};
  const r2=x=>Math.round(x*100)/100;
  const cv=sk=>v2(sk)&&sk.cv!=null?Math.max(CRIT0,Math.min(CAP,+sk.cv||0)):CRIT0;   // krit v %
  const dv=sk=>v2(sk)&&sk.dv!=null?Math.max(DODGE0,Math.min(CAP,+sk.dv||0)):DODGE0; // úhyb v %
  // přepočet po level-upu: vrátí nový objekt, nebo null, když se nic nemění
  const strip=sk=>{const o={...sk};delete o.__g;return o}; // __g = body z GYMu (jen v paměti, neukládá se do /skills)
  const decay=(sk,level)=>{
    if(!v2(sk))return null;sk=strip(sk);const L0=Math.floor(+sk.L||0),L=Math.floor(+level||0);if(!L0||L<=L0)return null;
    const f=Math.pow(DECAY,L-L0);
    return {...sk,cv:r2(Math.max(CRIT0,cv(sk)*f)),dv:r2(Math.max(DODGE0,dv(sk)*f)),L};
  };
  // nákup: vrátí {next, price} nebo {err}
  const buy=(sk,k,level)=>{
    const base=v2(sk)?(decay(sk,level)||strip(sk)):{v:2,s:0,h:0,c:0,d:0,cv:CRIT0,dv:DODGE0,L:Math.max(1,Math.floor(+level||1))};
    const i=n(base,k)+1;if(i>MAX)return {err:'max'};
    const next={...base,[k]:i,last:k,L:Math.max(Math.floor(+base.L||1),Math.floor(+level||1))};
    if(k==='c'){if(cv(base)>=CAP)return {err:'max'};next.cv=r2(Math.min(CAP,cv(base)+1))}
    if(k==='d'){if(dv(base)>=CAP)return {err:'max'};next.dv=r2(Math.min(CAP,dv(base)+1))}
    next['p'+k]=cost(k,i); // cena posledního nákupu (pravidla podle ní hlídají, že další není levnější)
    return {next,price:cost(k,i)};
  };
  const pct=x=>(Math.round(x*100)/100).toLocaleString('cs-CZ')+' %';
  const txt=(sk,k)=>k==='s'?`Síla ${10+gain('s',n(sk,'s'))+gy(sk,'s')} (+${gain('s',n(sk,'s'))+gy(sk,'s')} poškození)`:k==='h'?`HP ${100+gain('h',n(sk,'h'))+gy(sk,'h')} (+${gain('h',n(sk,'h'))+gy(sk,'h')} max HP)`:k==='c'?`${pct(cv(sk))} krit`:`${pct(dv(sk))} úhyb`;
  const nextTxt=(sk,k)=>k==='c'||k==='d'?'+1 %':`+${inc(k,n(sk,k)+1)}`;
  const isMax=(sk,k)=>n(sk,k)>=MAX||(k==='c'&&cv(sk)>=CAP)||(k==='d'&&dv(sk)>=CAP);
  const FROM=Date.UTC(2026,11,20,11); // vydání: neděle 20. 12. 2026 12:00 Praha (admin a moderátor dřív); s ním se zapne i těžší aréna
  const open=nick=>Date.now()>=FROM||['lubikosuch','j.kuric_'].includes(String(nick||'').replace(/^@+/,'').toLowerCase());
  // bonus do boje (Krypta, Hrobka, aréna); základní krit 1 % jen pro hráče v novém systému nebo po vydání
  const gy=(sk,k)=>Math.max(0,Math.floor(+((sk&&sk.__g&&sk.__g[k])||0))); // body z GYMu: bench = Síla, rotoped = HP
  const bonus=sk=>{const on=v2(sk)||Date.now()>=FROM;
    return {dmg:gain('s',n(sk,'s'))+gy(sk,'s'),hp:gain('h',n(sk,'h'))+gy(sk,'h'),crit:on?cv(sk)/100:0,dodge:on?dv(sk)/100:0}};
  // permanentky do GYMu (/gympass/<nick> = {k,t}): sleva na vylepšení statů a rychlejší trénink
  const PASS={1:{name:'Permice pro slabé',icon:'🥉',price:10,min:10,disc:5,xp:0},2:{name:'Permice pro úspěšný',icon:'🥈',price:100,min:10,disc:15,xp:10},3:{name:'Permice Legend',icon:'🥇',price:1000,min:15,disc:20,xp:20}};
  const passOf=(gp,t)=>{const k=gp&&+gp.k,P=PASS[k];if(!P)return null;const left=+gp.t+P.min*60000-(t||Date.now());return left>5000?{k,...P,left}:null}; // 5 s rezerva proti hodinám serveru
  const pay=(price,gp,t)=>{const p=passOf(gp,t);return p?Math.ceil(price*(100-p.disc)/100):price};
  window.SKILLS={PASS,passOf,pay,gy,FROM,open,MAX,CAP,KEYS,STAT,cost,inc,gain,n,cv,dv,decay,buy,txt,nextTxt,isMax,bonus,HP_CAP:100000};
})();
