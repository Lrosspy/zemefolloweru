/* mobnav.js – navigace příšer v dungeonech, aby se nezasekávaly o zdi a předměty.
   Myšlenka z mob_dungeon.py (A* + detekce zaseknutí + přepočet cesty), převedeno do JS:
   - vidí-li příšera cíl volnou cestou, jde rovnou (levné, plynulé)
   - jinak si spočítá cestu A* po mřížce 0,5 m (8 směrů, bez řezání rohů) a cestu vyhladí
   - cestu přepočítá každých ~0,7 s nebo když se cíl posune
   - když se 0,7 s skoro nehne, zahodí cestu, krátce úkrokem obejde překážku a spočítá novou
   - nedosažitelný cíl → dojde co nejblíž
   - nejvýš 3 výpočty A* za snímek pro všechny příšery dohromady (výkon)
   Použití v enemyStep: const w=MobNav.steer(e,tx,tz,free,dt,t); ...pohyb k w...; MobNav.track(e,did,mělo_ujít,dt);
*/
(function(){
  const CELL=.5,MAXN=2500,REPATH=.7,STUCK_T=.7,BUDGET=3;
  let frameT=-1,used=0;
  // volno i kousek kolem středu (aby cesta nevedla těsně podél zdi), poloměr max .4 kvůli úzkým dveřím
  function clearR(free,x,z,r){
    if(!free(x,z))return false;
    const k=Math.min(r,.4)*.8;
    return free(x+k,z)&&free(x-k,z)&&free(x,z+k)&&free(x,z-k);
  }
  // přímá viditelnost: vzorkuje úsečku po 25 cm
  function los(free,ax,az,bx,bz,r){
    const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/.25);
    for(let i=1;i<=n;i++){const q=i/n;if(!clearR(free,ax+(bx-ax)*q,az+(bz-az)*q,r))return false}
    return true;
  }
  // binární halda podle f
  function push(h,n){h.push(n);let i=h.length-1;while(i>0){const p=(i-1)>>1;if(h[p].f<=n.f)break;h[i]=h[p];i=p}h[i]=n}
  function pop(h){const top=h[0],last=h.pop();if(h.length){let i=0;const L=h.length;for(;;){let c=2*i+1;if(c>=L)break;if(c+1<L&&h[c+1].f<h[c].f)c++;if(h[c].f>=last.f)break;h[i]=h[c];i=c}h[i]=last}return top}
  const DIRS=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4142],[1,-1,1.4142],[-1,1,1.4142],[-1,-1,1.4142]];
  function astar(free,sx,sz,gx,gz,r){
    const ci=v=>Math.round(v/CELL),K=(i,j)=>i+','+j;
    const si=ci(sx),sj=ci(sz),gi=ci(gx),gj=ci(gz);
    const memo=new Map(),ok=(i,j)=>{const k=K(i,j);let v=memo.get(k);if(v===undefined){v=(i===gi&&j===gj)||(i===si&&j===sj)||clearR(free,i*CELL,j*CELL,r);memo.set(k,v)}return v};
    const hh=(i,j)=>{const a=Math.abs(i-gi),b=Math.abs(j-gj);return Math.max(a,b)+.4142*Math.min(a,b)};
    const open=[],g=new Map(),from=new Map();
    g.set(K(si,sj),0);push(open,{i:si,j:sj,f:hh(si,sj)});
    let best={i:si,j:sj},bestH=hh(si,sj),n=0,found=false;
    while(open.length&&n++<MAXN){
      const c=pop(open),ck=K(c.i,c.j),cg=g.get(ck);
      if(c.f>cg+hh(c.i,c.j)+1e-6)continue; // zastaralý záznam
      if(c.i===gi&&c.j===gj){best=c;found=true;break}
      const ch=hh(c.i,c.j);if(ch<bestH){bestH=ch;best=c}
      for(const[di,dj,w]of DIRS){
        const ni=c.i+di,nj=c.j+dj;if(!ok(ni,nj))continue;
        if(di&&dj&&(!ok(c.i+di,c.j)||!ok(c.i,c.j+dj)))continue; // nepřeskakuj roh zdi
        const nk=K(ni,nj),ng=cg+w;
        if(ng<(g.has(nk)?g.get(nk):Infinity)){g.set(nk,ng);from.set(nk,ck);push(open,{i:ni,j:nj,f:ng+hh(ni,nj)})}
      }
    }
    const pts=[];let k=K(best.i,best.j);
    while(k){const[i,j]=k.split(',').map(Number);pts.push({x:i*CELL,z:j*CELL});k=from.get(k)}
    pts.reverse();
    if(found)pts[pts.length-1]={x:gx,z:gz};
    pts.shift(); // první bod = buňka, kde příšera stojí
    return pts;
  }
  function steer(e,tx,tz,free,dt,t){
    if(t!==frameT){frameT=t;used=0}
    const p=e.g.position,r=e.rad||.4;
    const n=e.nav||(e.nav={path:null,i:0,t:0,tx:0,tz:0,stuck:0,side:0,sx:0,sz:0});
    n.t-=dt;
    if(n.side>0){n.side-=dt;return{x:p.x+n.sx,z:p.z+n.sz}} // úkrok stranou při zaseknutí
    if(los(free,p.x,p.z,tx,tz,r)){n.path=null;return{x:tx,z:tz}}
    const moved=Math.hypot(tx-n.tx,tz-n.tz)>1.5;
    if((!n.path||n.t<=0||moved)&&used<BUDGET){
      used++;n.path=astar(free,p.x,p.z,tx,tz,r);n.i=0;n.tx=tx;n.tz=tz;n.t=REPATH+Math.random()*.3;
    }
    const P=n.path;if(!P||!P.length)return{x:tx,z:tz};
    while(n.i<P.length-1&&Math.hypot(P[n.i].x-p.x,P[n.i].z-p.z)<.35)n.i++;
    while(n.i<P.length-1&&los(free,p.x,p.z,P[n.i+1].x,P[n.i+1].z,r))n.i++; // vyhlazení: přeskoč body, na které je vidět
    return P[n.i];
  }
  // ušlo = kolik se příšera opravdu posunula, chtěla = kolik měla ujít
  function track(e,did,want,dt){
    const n=e.nav;if(!n||want<=1e-4)return;
    if(did<want*.3)n.stuck+=dt;else n.stuck=Math.max(0,n.stuck-dt*2);
    if(n.stuck>STUCK_T){
      n.stuck=0;n.path=null;n.t=0;
      const a=Math.random()*Math.PI*2;n.sx=Math.cos(a)*1.5;n.sz=Math.sin(a)*1.5;n.side=.35;
    }
  }
  // náhodné místo k bloumání, které je volné (zkusí pár pokusů)
  function wanderPoint(free,hx,hz,rad){
    for(let k=0;k<8;k++){const x=hx+(Math.random()*2-1)*rad,z=hz+(Math.random()*2-1)*rad;if(clearR(free,x,z,.4))return{x,z}}
    return{x:hx,z:hz};
  }
  window.MobNav={steer,track,wanderPoint,los};
})();
