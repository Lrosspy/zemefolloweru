/* ---------- dungeon z editoru: stavba místo pirátského světa Hrobky (jen dtest.html) ---------- */
const DTX=DTex(THREE),DPX=DProps(THREE);
const THEME_WT={krypta:'cihly',pirati:'prkna',jeskyne:'skala',voda:'skala',poklad:'piskovec',chodba:'cihly'};
const THEME_FT={krypta:'dlazba',pirati:'prkna_p',jeskyne:'hlina',voda:'pisek',poklad:'mramor',chodba:'desky'};
const ftOf=r=>(r.ft&&DTX.FLIST[r.ft]?r.ft:'')||(DM.ft&&DTX.FLIST[DM.ft]?DM.ft:'')||THEME_FT[r.th]||'dlazba';
const wtOf=r=>(r.wt&&DTX.LIST[r.wt]?r.wt:'')||(DM.wt&&DTX.LIST[DM.wt]?DM.wt:'')||THEME_WT[r.th]||'cihly';
const WT=.4,portalMat={uniforms:{uT:{value:0}}};
const BB={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,y0:1e9};
for(const r of DM.rooms){BB.x0=Math.min(BB.x0,r.x);BB.x1=Math.max(BB.x1,r.x+r.w);BB.z0=Math.min(BB.z0,r.z);BB.z1=Math.max(BB.z1,r.z+r.d);BB.y0=Math.min(BB.y0,r.f*FH)}
const hangTopD=it=>{const f=it.f||0,r=DM.rooms.find(q=>q.f===f&&it.x>=q.x&&it.x<=q.x+q.w&&it.z>=q.z&&it.z<=q.z+q.d);return f*FH+(r?r.h:5)}; // závěsné věci ze stropu
const roomById=id=>DM.rooms.find(r=>r.id===id);
function wallLineD(r,s){
  if(s==='n')return {ax:'x',c:r.z,a:r.x,b:r.x+r.w};if(s==='s')return {ax:'x',c:r.z+r.d,a:r.x,b:r.x+r.w};
  if(s==='w')return {ax:'z',c:r.x,a:r.z,b:r.z+r.d};return {ax:'z',c:r.x+r.w,a:r.z,b:r.z+r.d};
}
function doorPosD(dr){const r=roomById(dr.r);if(!r)return null;const L=wallLineD(r,dr.s);return {ax:L.ax,c:L.c,m:L.a+(+dr.o||0),f:r.f}}
function gapsD(r,s){const L=wallLineD(r,s),g=[];
  for(const dr of DM.doors){const p=doorPosD(dr);if(!p||p.f!==r.f||p.ax!==L.ax||Math.abs(p.c-L.c)>.01)continue;const w=+dr.w||2.6,a=p.m-w/2,b=p.m+w/2;if(b<=L.a+1e-6||a>=L.b-1e-6)continue;g.push({a:Math.max(a,L.a),b:Math.min(b,L.b),h:+dr.h||4})}
  return g.sort((x,y)=>x.a-y.a)}
function slab(r,y,holes,mat,th){ // deska podlahy nebo stropu s dírami pro schody, žebříky a propadla
  const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(r.w,0);sh.lineTo(r.w,r.d);sh.lineTo(0,r.d);sh.lineTo(0,0);
  for(const p of holes){const x0=Math.max(p.x0,r.x),x1=Math.min(p.x1,r.x+r.w),z0=Math.max(p.z0,r.z),z1=Math.min(p.z1,r.z+r.d);if(x1-x0<.05||z1-z0<.05)continue;
    const a=clamp(x0-r.x,.02,r.w-.02),b=clamp(x1-r.x,.02,r.w-.02),c=clamp(z0-r.z,.02,r.d-.02),d=clamp(z1-r.z,.02,r.d-.02),q=new THREE.Path();
    q.moveTo(a,c);q.lineTo(a,d);q.lineTo(b,d);q.lineTo(b,c);q.lineTo(a,c);sh.holes.push(q)}
  const geo=new THREE.ExtrudeGeometry(sh,{depth:th,bevelEnabled:false});geo.rotateX(Math.PI/2);
  const m=new THREE.Mesh(geo,mat);m.position.set(r.x,y,r.z);scene.add(m);return m}
const floorM=floor(.25,.25),ceilM=stone(.25,.25);
const ROOMS=DM.rooms.map(r=>({n:r.n||(r.k==='hall'?'Chodba':'Místnost'),x0:r.x,x1:r.x+r.w,z0:r.z,z1:r.z+r.d,f:r.f}));
const roomOf=(x,z)=>ROOMS.findIndex(r=>r.f===flOf(FY)&&x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1);
for(const r of DM.rooms){
  const y0=r.f*FH,wm=DTX.mat(wtOf(r));
  {const fm=slab(r,y0,DM.links.filter(L=>(L.k!=='trap'&&L.f===r.f-1)||(L.k==='trap'&&L.f===r.f)).map(lfp),DTX.fmat(ftOf(r)),.25);DTX.worldUV(fm.geometry,r.x,y0,r.z,4)}
  slab(r,y0+r.h+.3,DM.links.filter(L=>(L.k!=='trap'&&L.f===r.f)||(L.k==='trap'&&L.f===r.f+1)).map(lfp),ceilM,.3); // strop s dírou i pod propadlem z patra nad
  AREAS.push({x0:r.x+WT+.35,x1:r.x+r.w-WT-.35,z0:r.z+WT+.35,z1:r.z+r.d-WT-.35,h:r.h,f:r.f,y0});
  for(const s of ['n','s','w','e']){
    const Lw=wallLineD(r,s),gaps=gapsD(r,s),segs=[];let cur=Lw.a;
    for(const g of gaps){if(g.a>cur+1e-6)segs.push([cur,g.a,0,r.h]);if(g.h<r.h-1e-6)segs.push([g.a,g.b,g.h,r.h]);cur=Math.max(cur,g.b)}
    if(Lw.b>cur+1e-6)segs.push([cur,Lw.b,0,r.h]);
    const inw=(s==='n'||s==='w')?WT/2:-WT/2;
    for(const [a,b,h0,h1] of segs){const len=b-a,mid=(a+b)/2,hh=h1-h0,yc=y0+h0+hh/2,px=Lw.ax==='x'?mid:Lw.c+inw,pz=Lw.ax==='x'?Lw.c+inw:mid;
      const geo=Lw.ax==='x'?new THREE.BoxGeometry(len,hh,WT):new THREE.BoxGeometry(WT,hh,len);DTX.worldUV(geo,px,yc,pz,4);
      const m=new THREE.Mesh(geo,wm);m.position.set(px,yc,pz);scene.add(m)}
    if(r.k!=='hall'&&(s==='w'||s==='e')&&r.d>=4&&r.h>=4){const mz=(Lw.a+Lw.b)/2;if(!gaps.some(g=>mz>g.a-1.2&&mz<g.b+1.2))torch(s==='w'?r.x+WT+.05:r.x+r.w-WT-.05,y0+3.2,mz,s==='w'?Math.PI/2:-Math.PI/2)}
  }
}
// start hráče (předmět 'start' z editoru, jinak střed první místnosti v přízemí)
const startIt=DM.items.find(i=>i.t==='start');
const START0=startIt?{x:+startIt.x,y:startIt.f*FH,z:+startIt.z,r:+startIt.r||0}:(()=>{const r=DM.rooms.find(q=>q.f===0&&q.k!=='hall')||DM.rooms[0];return {x:r.x+r.w/2,y:r.f*FH,z:r.z+r.d/2,r:0}})();
// vzdálenost místností od startu (kvůli tomu, ze které strany zamčených dveří padá klíč)
function doorRooms(dr){const p=doorPosD(dr);if(!p)return [];return DM.rooms.filter(r=>r.f===p.f&&['n','s','w','e'].some(s=>{const L=wallLineD(r,s);return L.ax===p.ax&&Math.abs(L.c-p.c)<.01&&p.m>L.a&&p.m<L.b}))}
const RDIST={};{
  const at=(x,z,f)=>DM.rooms.find(r=>r.f===f&&x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d);
  const edges=[];for(const dr of DM.doors){const rs=doorRooms(dr);for(const a of rs)for(const b of rs)if(a!==b)edges.push([a.id,b.id])}
  for(const L of DM.links){const a=at(L.x,L.z,L.f),b=at(L.x,L.z,L.k==='trap'?L.f-1:L.f+1);if(a&&b)edges.push([a.id,b.id],[b.id,a.id])}
  const s0=at(START0.x,START0.z,flOf(START0.y+.4));if(s0){RDIST[s0.id]=0;const q=[s0.id];while(q.length){const id=q.shift();for(const [a,b] of edges)if(a===id&&RDIST[b]===undefined){RDIST[b]=RDIST[a]+1;q.push(b)}}}
}
// dveře: kamenný rám, průchod; zamčené dveře = křídlo, které se otevře klíčem z poslední příšery v místnosti
for(const dr of DM.doors){
  const p=doorPosD(dr);if(!p)continue;const y0=p.f*FH,w0=+dr.w||2.6,H=Math.min(+dr.h||4,(roomById(dr.r)||{h:5}).h),ax=p.ax;
  AREAS.push(ax==='x'?{x0:p.m-w0/2+.35,x1:p.m+w0/2-.35,z0:p.c-WT-.9,z1:p.c+WT+.9,h:H,f:p.f,y0}:{x0:p.c-WT-.9,x1:p.c+WT+.9,z0:p.m-w0/2+.35,z1:p.m+w0/2-.35,h:H,f:p.f,y0});
  if(dr.k==='open')continue;
  const put=(w,h,d,m,a,y)=>{const g=ax==='x'?new THREE.BoxGeometry(w,h,d):new THREE.BoxGeometry(d,h,w);const mm=new THREE.Mesh(g,m);mm.position.set(ax==='x'?a:p.c,y,ax==='x'?p.c:a);scene.add(mm)};
  put(.45,H+.3,WT*2+.3,stone(.5,1),p.m-w0/2-.1,y0+(H+.3)/2);put(.45,H+.3,WT*2+.3,stone(.5,1),p.m+w0/2+.1,y0+(H+.3)/2);put(w0+.9,.45,WT*2+.32,stone(1,.5),p.m,y0+H+.1);
  if(!dr.lock)continue;
  const rs=doorRooms(dr).sort((a,b)=>(RDIST[a.id]??99)-(RDIST[b.id]??99)),from=rs[0],to=rs[1]||rs[0];
  const sg=from?(Math.sign((ax==='x'?from.z+from.d/2:from.x+from.w/2)-p.c)||1):1,w=w0-.1,piv=new THREE.Group(),r0=ax==='x'?0:-Math.PI/2;
  piv.position.set(ax==='x'?p.m-w0/2+.05:p.c,y0,ax==='x'?p.c:p.m-w0/2+.05);piv.rotation.y=r0;scene.add(piv);
  box(w,H-.05,.16,woodM,w/2,(H-.05)/2,0,piv);for(const yy of[.6,2,3.4])if(yy<H-.2)box(w,.12,.2,ironM,w/2,yy,0,piv);box(.34,.44,.24,goldM,w-.4,1.6,0,piv);
  LOCKS.push({room:from?DM.rooms.indexOf(from):-1,ax,m:p.m,c:p.c,w:w0,f:p.f,gx:p.m,z:p.c,piv,r0,locked:true,dropped:false,to:to?(to.n||'Chodba'):'',
    sx:ax==='x'?p.m:p.c+sg*1.7,sz:ax==='x'?p.c+sg*1.7:p.m});
}
// schody, žebříky, propadla
for(const L of DM.links){const g=new THREE.Group();g.position.set(L.x,L.f*FH,L.z);g.rotation.y=L.r*Math.PI/2;scene.add(g);
  if(L.k==='stairs'){const w=+L.w||2.5,l=LDEF.stairs.l,n=20,ri=FH/n,ru=l/n;for(let i=0;i<n;i++)box(w,(i+1)*ri,ru,stone(.5,.5),0,(i+1)*ri/2,-l/2+ru*(i+.5),g)}
  else if(L.k==='ladder'){const H=FH+1;for(const sd of[-1,1])box(.08,H,.08,woodM,sd*.42,H/2,0,g);for(let y=.35;y<H;y+=.35)box(.84,.05,.06,woodM,0,y,0,g)}
  else{const w=+L.w||2,t=.15;box(w+2*t,.12,t,woodM,0,.06,-w/2-t/2,g);box(w+2*t,.12,t,woodM,0,.06,w/2+t/2,g);box(t,.12,w,woodM,-w/2-t/2,.06,0,g);box(t,.12,w,woodM,w/2+t/2,.06,0,g)}}
// samostatné stěny z editoru (xwalls) – s otvory pro dveře, kamenným rámem a zamčenými křídly (zamčené jen u stěn v ose x/z)
for(const w of XW){const L=Math.max(Math.hypot(w.x1-w.x0,w.z1-w.z0),.05),H=xwHD(w),t=+w.t||.4,ang=Math.atan2(w.z1-w.z0,w.x1-w.x0),ux=Math.cos(ang),uz=Math.sin(ang),y0=(w.f||0)*FH;
  const mat=DTX.mat(w.wt||(DM.wt&&DTX.LIST[DM.wt]?DM.wt:'cihly')),gaps=(w.doors||[]).map(d=>({a:Math.max(0,d.o-d.w/2),b:Math.min(L,d.o+d.w/2),h:Math.min(d.h,H),d})).sort((a,b)=>a.a-b.a),segs=[];let cur=0;
  for(const g of gaps){if(g.a>cur+1e-6)segs.push([cur,g.a,0,H]);if(g.h<H-1e-6)segs.push([g.a,g.b,g.h,H]);cur=Math.max(cur,g.b)}if(L>cur+1e-6)segs.push([cur,L,0,H]);
  const piece=(a,b,h0,h1,m,th)=>{const geo=new THREE.BoxGeometry(b-a,h1-h0,th);geo.rotateY(-ang);const c=(a+b)/2,cx=w.x0+ux*c,cy=y0+h0+(h1-h0)/2,cz=w.z0+uz*c;if(m===mat)DTX.worldUV(geo,cx,cy,cz,4);const ms=new THREE.Mesh(geo,m);ms.position.set(cx,cy,cz);scene.add(ms)};
  for(const [a,b,h0,h1] of segs)piece(a,b,h0,h1,mat,t);
  for(const g of gaps){const fr=stone(.5,1);piece(g.a-.22,g.a+.02,0,g.h+.3,fr,t+.3);piece(g.b-.02,g.b+.22,0,g.h+.3,fr,t+.3);if(g.h<H-.3)piece(g.a-.22,g.b+.22,g.h,g.h+.4,fr,t+.32);
    if(!g.d.lock)continue;const axX=Math.abs(uz)<1e-6,axZ=Math.abs(ux)<1e-6;if(!axX&&!axZ)continue; // šikmé zamčené dveře zatím jen otevřené
    const c=(g.a+g.b)/2,mx=w.x0+ux*c,mz=w.z0+uz*c,ax=axX?'x':'z',m=axX?mx:mz,cc=axX?w.z0:w.x0,dw=g.b-g.a,Hd=g.h,piv=new THREE.Group(),r0=ax==='x'?0:-Math.PI/2;
    piv.position.set(ax==='x'?m-dw/2+.05:cc,y0,ax==='x'?cc:m-dw/2+.05);piv.rotation.y=r0;scene.add(piv);
    box(dw-.1,Hd-.05,.16,woodM,(dw-.1)/2,(Hd-.05)/2,0,piv);for(const yy of[.6,2,3.4])if(yy<Hd-.2)box(dw-.1,.12,.2,ironM,(dw-.1)/2,yy,0,piv);box(.34,.44,.24,goldM,dw-.5,1.6,0,piv);
    const sC=(axX?START0.z:START0.x)-cc,sg=Math.sign(sC)||1,ri=DM.rooms.findIndex(r=>r.f===(w.f||0)&&mx>=r.x&&mx<=r.x+r.w&&mz>=r.z&&mz<=r.z+r.d);
    LOCKS.push({room:ri,ax,m,c:cc,w:dw,f:w.f||0,gx:m,z:cc,piv,r0,locked:true,dropped:false,to:ri>=0?(DM.rooms[ri].n||'Místnost'):'',sx:ax==='x'?m:cc+sg*1.7,sz:ax==='x'?cc+sg*1.7:m})}
}
