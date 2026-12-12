/* Vzhled postavy – update so 19. 12. 2026 13:00 (admin a moderátor dřív).
   Pohlaví, obličej, vlasy, tělo, oblečení. Low-poly přímo v kódu, stejná data pro planetu (index.html)
   i dungeony (hrobka/dungeon/dtest – předává se v URL jako ?a=...). Ukládá se do /look/<nick>. */
(function(){
const AV=window.AV={};
AV.FROM=Date.UTC(2026,11,19,12); // sobota 19. 12. 2026 13:00 Praha
AV.EARLY=['lubikosuch','j.kuric_'];
AV.meFn=()=>null;
AV.on=()=>Date.now()>=AV.FROM||AV.EARLY.includes(String(AV.meFn()||'').toLowerCase());
AV.looks={};
const key=id=>String(id||'').replace(/\./g,'-');

AV.SKIN=['#f6d7bd','#f1c9a5','#e3b48f','#d9a37c','#bd8459','#a8714d','#7a4d32','#55331f'];
AV.HAIRC=['#16110e','#3a2312','#5e3a1e','#7a3b1a','#b5532a','#d9b062','#f0e3b4','#9c9c9c','#3a6fd8','#e070b0'];
AV.EYEC=['#3b2414','#6b4a2b','#3a7bd5','#3f9a6a','#7d8a96','#1b1420'];
AV.CLOTH=['#d6332f','#e8792a','#f2c230','#8bc34a','#2fa35a','#3a7bd5','#24406b','#7a3fb0','#e070b0','#f1f1ec','#8a8f99','#2b2d33','#7a5230','#c9a66b'];
AV.OPT={
  hs:['Krátké','Ježek','Na stranu','Číro','Holá hlava','Kudrnaté','Mikádo','Dlouhé','Culík','Dva copy','Drdol','Pixie s ofinou'],
  ey:['Kulaté','Mandlové','Velké','Přivřené'],
  br:['Rovné','Zvednuté','Husté','Tenké'],
  mo:['Úsměv','Neutrální','Široký úsměv','Malá pusa'],
  bd:['Bez vousů','Strniště','Knír','Bradka','Plnovous','Dlouhý plnovous'],
  ht:['Menší','Střední','Vyšší'],
  bu:['Štíhlá','Normální','Silná'],
  tp:['Tričko','Dlouhý rukáv','Mikina s kapucí','Košile s vestou'],
  bt:['Kalhoty','Kraťasy','Sukně']
};
AV.KEYS=['sk','hs','hc','ey','ec','br','mo','bd','ht','bu','tp','tc','bt','pc','sc'];
AV.LIM={sk:8,hs:12,hc:10,ey:4,ec:6,br:4,mo:4,bd:6,ht:3,bu:3,tp:4,tc:14,bt:3,pc:14,sc:14};
AV.clean=o=>{if(!o||typeof o!=='object')return null;const L={g:o.g==='f'?'f':'m'};
  for(const k of AV.KEYS){const v=Math.floor(+o[k]);L[k]=v>=0&&v<AV.LIM[k]?v:0}
  if(L.g==='f')L.bd=0;return L};
AV.def=(g,sk)=>AV.clean(g==='f'
  ?{g:'f',sk:sk??1,hs:7,hc:2,ey:1,ec:1,br:3,mo:0,bd:0,ht:1,bu:1,tp:0,tc:8,bt:2,pc:6,sc:9}
  :{g:'m',sk:sk??1,hs:0,hc:1,ey:0,ec:0,br:0,mo:0,bd:0,ht:1,bu:1,tp:0,tc:5,bt:0,pc:6,sc:11});
AV.rand=g=>{const r=n=>Math.floor(Math.random()*n),L={g};for(const k of AV.KEYS)L[k]=r(AV.LIM[k]);
  if(g==='f')L.hs=[5,6,7,8,9,10,11,0][r(8)];else{L.hs=[0,1,2,3,4,5,7,8][r(8)];if(r(2))L.bd=0;if(L.bt===2)L.bt=0}
  if(r(7))L.hc=r(8);return AV.clean(L)};
AV.enc=L=>L?[L.g,...AV.KEYS.map(k=>L[k])].join('.'):'';
AV.dec=s=>{if(!s)return null;const p=String(s).split('.');if(p.length!==AV.KEYS.length+1)return null;
  const o={g:p[0]};AV.KEYS.forEach((k,i)=>o[k]=p[i+1]);return AV.clean(o)};
AV.of=id=>{if(!id||!AV.on())return null;const L=AV.looks[key(id)];return L?AV.clean(L):null};
AV.sig=id=>AV.enc(AV.of(id));
AV.colors=L=>({shirt:AV.CLOTH[L.tc],skin:AV.SKIN[L.sk],pants:AV.CLOTH[L.pc]});

/* ---------- díly hlavy (společné pro planetu i dungeony) ----------
   c = {R: poloměr hlavy, eyeY, mouthY (v násobcích R), lo: méně polygonů, M: barva -> materiál} */
const surf=(x,y)=>Math.sqrt(Math.max(0,1-x*x-y*y));
function shellGeo(T,r,th0,th1,gap,seg){return new T.SphereGeometry(r,seg,Math.max(4,seg*.6|0),Math.PI/2+gap/2,Math.PI*2-gap,th0,th1-th0)}
function frontGeo(T,r,th0,th1,w,seg){return new T.SphereGeometry(r,seg,Math.max(4,seg*.5|0),Math.PI/2-w/2,w,th0,th1-th0)}
function mk(T,g,R){return (geo,m,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x*R,y*R,z*R);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);g.add(o);return o}}
const _up={x:0,y:1,z:0};
function hair(T,L,c){
  const R=c.R,seg=c.lo?8:16,m=c.M(AV.HAIRC[L.hc],{side:2}),s=L.hs;
  const top=new T.Group(),rest=new T.Group();top.name='avHairTop';rest.name='avHairRest';
  const A=mk(T,top,R),B=mk(T,rest,R),sph=r=>new T.SphereGeometry(r*R,seg,Math.max(4,seg*.7|0));
  const cap=(k=1.07)=>{A(new T.SphereGeometry(k*R,seg,Math.max(4,seg*.6|0),0,Math.PI*2,0,Math.PI/2),m,0,0,-.02,1,1,1,-.5);
    B(shellGeo(T,k*R*.99,Math.PI*.42,Math.PI*.62,2.4,seg),m)}; // zátylek zůstane vidět i pod helmou
  const dir=(t,p)=>new T.Vector3(Math.sin(t)*Math.cos(p),Math.cos(t),Math.sin(t)*Math.sin(p));
  if(s===0)cap();
  else if(s===1){cap(1.04);for(let i=0;i<11;i++){const t=.15+(i%3)*.32,p=i*2.39,d=dir(t,p);if(d.z>.55)continue;
    const o=A(new T.ConeGeometry(.17*R,.5*R,c.lo?4:6),m,d.x*1.05,d.y*1.05,d.z*1.05);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d)}}
  else if(s===2){cap();A(sph(.55),m,.32,.8,.5,1.55,.5,.95,0,0,-.35)}
  else if(s===3){A(new T.SphereGeometry(1.02*R,seg,Math.max(4,seg*.6|0),0,Math.PI*2,0,Math.PI*.3),m);A(new T.BoxGeometry(.3*R,.55*R,1.7*R),m,0,1,-.12,1,1,1,-.25);
    B(shellGeo(T,1.01*R,Math.PI*.42,Math.PI*.6,2.6,seg),m)}
  else if(s===4){}
  else if(s===5){cap(1.04);for(let i=0;i<18;i++){const t=.1+(i%4)*.38,p=i*2.39,d=dir(t,p);if(d.z>.45&&d.y<.75)continue;A(sph(.3),m,d.x*1.08,d.y*1.08,d.z*1.08)}}
  else if(s===6||s===7){A(new T.SphereGeometry(1.09*R,seg,Math.max(4,seg*.6|0),0,Math.PI*2,0,Math.PI/2),m,0,0,-.02,1,1,1,-.5);
    B(shellGeo(T,1.1*R,Math.PI*.3,Math.PI*(s===6?.64:.7),2.1,seg),m);
    if(s===7){B(new T.BoxGeometry(1.6*R,1.9*R,.4*R),m,0,-1.05,-.72);for(const x of[-1,1])B(new T.BoxGeometry(.32*R,1.4*R,.3*R),m,x*.86,-.72,.32)}}
  else if(s===8){cap();B(sph(.3),m,0,.25,-1.05);B(new T.ConeGeometry(.24*R,1.3*R,seg),m,0,-.5,-1.15,1,1,1,Math.PI+.25)}
  else if(s===9){cap();for(const x of[-1,1]){for(let i=0;i<3;i++)B(sph(.21),m,x*.95,-.3-i*.4,-.18);B(sph(.12),c.M('#e0405a'),x*.95,-1.45,-.18)}}
  else if(s===10){cap();A(sph(.45),m,0,.95,-.55)}
  else if(s===11){cap(1.08);A(sph(.62),m,-.1,.66,.6,1.35,.45,.6,0,0,.2)}
  const g=new T.Group();g.name='avHair';g.add(top,rest);g.userData.top=top;return g;
}
function face(T,L,c){
  const R=c.R,g=new T.Group(),A=mk(T,g,R),seg=c.lo?6:12,ey=c.eyeY,f=L.g==='f';
  const dark=c.M('#1b1420'),iris=c.M(AV.EYEC[L.ec]),hairM=c.M(AV.HAIRC[L.hc]);
  const sc=[[1,1],[1.35,.75],[1.25,1.25],[1.3,.45]][L.ey],er=(c.lo?.17:.12)*R;
  for(const s of[-1,1]){
    const x=s*.36,z=surf(x,ey)*.98;
    if(c.lo)A(new T.SphereGeometry(er,seg,seg*.7|0),iris,x,ey,z,sc[0],sc[1],.6);
    else{A(new T.SphereGeometry(er,seg,seg*.7|0),c.M('#f7f3ee'),x,ey,z,sc[0],sc[1],.55);
      A(new T.SphereGeometry(er*.62,seg,seg*.7|0),iris,x,ey,z+.05,Math.min(1.1,sc[1]*1.1),sc[1],.5);
      A(new T.SphereGeometry(er*.3,seg,seg*.7|0),dark,x,ey,z+.08,1,sc[1],.5)}
    if(f)A(new T.BoxGeometry(.3*R,.05*R,.04*R),dark,x+s*.03,ey+sc[1]*.13,z+.01,1,1,1,0,0,-s*.2);
    const bh=[.06,.06,.1,.035][L.br],brz=[0,.32,.05,.12][L.br],by=ey+.26+(L.br===1?.04:0);
    A(new T.BoxGeometry(.32*R,bh*R,.06*R),hairM,x,by,surf(x,by)*1.0,1,1,1,0,0,-s*brz);
  }
  const my=c.mouthY,mz=surf(0,my)*(L.bd>=3?1.1:1.0),lip=c.M(f?'#c2455a':'#7a2a2a');
  if(L.mo===0)A(new T.TorusGeometry(.2*R,.045*R,4,10,Math.PI),lip,0,my+.08,mz,1,1,1,0,0,Math.PI);
  else if(L.mo===1)A(new T.BoxGeometry(.32*R,.05*R,.05*R),lip,0,my,mz);
  else if(L.mo===2){A(new T.TorusGeometry(.27*R,.06*R,4,12,Math.PI),lip,0,my+.1,mz,1,1,1,0,0,Math.PI);if(!c.lo)A(new T.BoxGeometry(.3*R,.06*R,.03*R),c.M('#ffffff'),0,my-.04,mz-.01)}
  else A(new T.SphereGeometry(.08*R,seg,seg*.7|0),lip,0,my,mz,1.3,.8,.5);
  if(L.bd){const bm=c.M(AV.HAIRC[L.hc],{side:2,op:L.bd===1?.32:1}),bseg=c.lo?8:14;
    if(L.bd===1)A(frontGeo(T,1.025*R,Math.PI*.58,Math.PI*.95,3,bseg),bm);
    if(L.bd>=2)for(const s of[-1,1])A(new T.SphereGeometry(.14*R,bseg,bseg*.6|0),bm,s*.12,my+.19,surf(.12,my+.19)*1.04,1.25,.45,.5,0,0,s*.35);
    if(L.bd===3)A(new T.ConeGeometry(.15*R,.42*R,bseg),bm,0,my-.38,surf(0,my-.3)*.95,1,1,1,Math.PI-.4);
    if(L.bd>=4)A(frontGeo(T,1.05*R,Math.PI*.56,Math.PI*.95,3.1,bseg),bm);
    if(L.bd===5)A(new T.ConeGeometry(.42*R,1.0*R,bseg),bm,0,my-.85,.55,1,1,1,Math.PI-.35);
  }
  return g;
}
AV.parts={hair,face};

/* ---------- planeta: malá postavička z makePerson / domů ---------- */
AV.planet=function(fig,L,o){
  const T=THREE;o=o||{};const M=o.mat,kids=fig.children.slice();
  const skin=M(AV.SKIN[L.sk]),cloth=M(AV.CLOTH[L.tc]),pants=M(AV.CLOTH[L.pc]),shoes=M(AV.CLOTH[L.sc]);
  const shirt=kids[0],head=kids.find(c=>c.isMesh&&c.geometry.type==='SphereGeometry'&&Math.abs(c.geometry.parameters.radius-.022)<1e-4);
  if(!shirt||!head)return;
  head.material=skin;
  for(const c of kids)if(c.isMesh&&c!==head&&c.position.y>.09&&c.position.y<.11&&c.position.z>.015&&(c.geometry.type==='SphereGeometry'||c.geometry.type==='TorusGeometry')&&(c.geometry.parameters.radius||1)<.008)fig.remove(c);
  const legL=fig.getObjectByName('legL'),legR=fig.getObjectByName('legR'),armL=fig.getObjectByName('armL'),armR=fig.getObjectByName('armR');
  for(const a of[armL,armR])if(a)a.children.forEach(c=>{if(c.isMesh&&c.geometry.type==='SphereGeometry')c.material=skin});
  const bu=[.85,1,1.18][L.bu],ht=[.93,1,1.07][L.ht],dy=(ht-1)*.085;
  if(o.shirt){
    shirt.material=cloth;
    for(const a of[armL,armR]){if(!a)continue;const box=a.children.find(c=>c.isMesh&&c.geometry.type==='BoxGeometry');if(!box)continue;
      if(L.tp===1||L.tp===2)box.material=cloth;
      else{box.material=skin;const sl=new T.Mesh(new T.BoxGeometry(.0135,.018,.0135),cloth);sl.position.y=Math.sign(box.position.y||-1)*.008;a.add(sl)}}
    if(L.tp===2){const hood=new T.Mesh(new T.TorusGeometry(.016,.0065,5,10),M(AV.CLOTH[L.tc]));hood.position.set(0,.087,-.014);hood.rotation.x=Math.PI/2.4;fig.add(hood)}
    if(L.tp===3){const v=new T.Mesh(new T.CylinderGeometry(.0268,.0328,.046,6,1,true,Math.PI*.25,Math.PI*1.5),M('#3b2a1c'));v.material.side=2;v.position.y=.06;fig.add(v)}
  }
  for(const lg of[legL,legR]){if(!lg)continue;const [leg,shoe]=lg.children;
    if(shoe)shoe.material=shoes;
    if(leg){leg.material=L.bt===0?pants:skin;leg.scale.x=leg.scale.z=bu;
      if(L.bt===1){const sh=new T.Mesh(new T.BoxGeometry(.0145*bu,.016,.0155*bu),pants);sh.position.y=-.007;lg.add(sh)}}}
  if(L.bt===2){const sk=new T.Mesh(new T.CylinderGeometry(.026,.037,.03,8,1,true),M(AV.CLOTH[L.pc]));sk.material.side=2;sk.position.y=.03;fig.add(sk)}
  shirt.scale.x*=bu*(L.g==='f'?.9:1);shirt.scale.z*=bu*(L.g==='f'?.95:1);
  // výška: trup a nohy se natáhnou, hlava a ruce se jen posunou
  if(ht!==1)for(const c of fig.children){if(c===shirt||c===legL||c===legR||(c.isMesh&&c.position.y<.05)){c.position.y*=ht;c.scale.y*=ht}else c.position.y+=dy}
  const c={R:.022,eyeY:.18,mouthY:-.14,lo:true,M:(col,op)=>op&&op.op<1?mTrans(T,col,op.op):M(col)};
  const hg=hair(T,L,c);hg.position.y=.1+dy;if(o.hat)hg.userData.top.visible=false;fig.add(hg);
  const fg=face(T,L,c);fg.position.y=.1+dy;fig.add(fg);
};
const transCache={};
function mTrans(T,col,op){const k=col+op;return transCache[k]||(transCache[k]=new T.MeshLambertMaterial({color:col,transparent:true,opacity:op,depthWrite:false,flatShading:true}))}

/* ---------- dungeony: hrdina z makeHero(null) ---------- */
const stdCache={};
const lin=c=>new THREE.Color(c).convertSRGBToLinear();
function stdM(col,op){const T=THREE,k=col+'|'+(op&&op.op||1)+'|'+(op&&op.side||0);
  return stdCache[k]||(stdCache[k]=new T.MeshStandardMaterial({color:lin(col),roughness:.75,side:op&&op.side?2:0,transparent:!!(op&&op.op<1),opacity:op&&op.op||1,depthWrite:!(op&&op.op<1)}))}
AV.hero=function(h,L){
  if(!h||!L)return;const T=THREE,m=h.m;
  const skinC=lin(AV.SKIN[L.sk]),tc=lin(AV.CLOTH[L.tc]),pc=lin(AV.CLOTH[L.pc]);
  m.skin.color.copy(skinC);m.hand.color.copy(skinC);m.tunic.color.copy(tc);m.cowl.color.copy(tc).multiplyScalar(.6);
  m.pants.color.copy(pc);m.shin.color.copy(pc);m.boot.color.copy(lin(AV.CLOTH[L.sc]));
  if(L.bt>0){m.shin.color.copy(skinC);if(L.bt===2)m.pants.color.copy(skinC)}
  h.avPants=m.pants.color.getHex();h.avShin=m.shin.color.getHex();h.avBoot=m.boot.color.getHex();
  // původní vlasy, oči, obočí a pusu schovej (lebka, uši a nos zůstanou)
  h.head.children.forEach((c,i)=>{if(i===0||!c.isMesh)return;const p=c.geometry.parameters||{};
    if(c.geometry.type==='ConeGeometry'||(c.geometry.type==='SphereGeometry'&&Math.abs(p.radius-.03)<1e-4))return;c.visible=false});
  const old=h.head.getObjectByName('avHead');if(old)h.head.remove(old);
  const hg=new T.Group();hg.name='avHead';hg.scale.set(1,1.12,1.04);h.head.add(hg);
  const c={R:.125,eyeY:.12,mouthY:-.5,lo:false,M:stdM};
  const hr=hair(T,L,c);hg.add(hr);h.avHairTop=hr.userData.top;hg.add(face(T,L,c));
  const A=(p,geo,mm,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,mm);o.position.set(x,y,z);p.add(o);return o};
  if(L.tp===1||L.tp===2)h.arms.forEach(a=>{const f=a.el.children[0];if(f)f.material=m.tunic});
  if(L.tp===2){A(h.torso,shellGeo(T,.17,Math.PI*.2,Math.PI*.7,3.4,14),m.cowl,0,.66,-.06).material=new T.MeshStandardMaterial({color:m.cowl.color.clone(),roughness:.75,side:2});
    A(h.torso,new T.BoxGeometry(.22,.1,.03),m.cowl,0,.17,.18)}
  if(L.tp===3){const v=A(h.torso,new T.CylinderGeometry(.212,.172,.42,14,1,true,Math.PI*.25,Math.PI*1.5),stdM('#3b2a1c',{side:1}),0,.25);
    for(const s of[-1,1])A(h.torso,new T.BoxGeometry(.07,.05,.02),stdM('#f1f1ec'),s*.05,.56,.12).rotation.z=s*.5}
  if(L.bt===2){const sk=A(h.body,new T.CylinderGeometry(.18,.28,.34,16,1,true),stdM(AV.CLOTH[L.pc],{side:1}),0,-.1)}
  const bu=[.88,1,1.14][L.bu];
  {const tx=bu*(L.g==='f'?.9:1);h.torso.scale.set(tx,1,bu);h.head.scale.set(1/tx,1,1/bu)}
  if(h.body.children[0])h.body.children[0].scale.x=L.g==='f'?1.07:1;
  h.legs.forEach(l=>l.hip.scale.set(bu,1,bu));
  h.g.scale.setScalar([.94,1,1.06][L.ht]);
};
/* hrdina pro náhled v okně tvorby postavy (stejná stavba jako makeHero v dungeonech) */
AV.baseHero=function(){
  const T=THREE,S=c=>new T.MeshStandardMaterial({color:c,roughness:.75});
  const m={skin:S(0xd9a27a),tunic:S(0x6e2f24),cowl:S(0x263852),pants:S(0x3a3128),shin:S(0x3a3128),boot:S(0x3b2a1c),leather:S(0x7d522e),hair:S(0x3a2312),eye:S(0x15110e),hand:S(0xd9a27a),bracer:S(0x7d522e)};
  const add=(o,x,y,z,p)=>{o.position.set(x,y,z);p.add(o);return o};
  const g=new T.Group(),body=new T.Group();body.position.y=.95;g.add(body);
  const a=(p,geo,mm,x=0,y=0,z=0)=>add(new T.Mesh(geo,mm),x,y,z,p),piv=(p,x=0,y=0,z=0)=>add(new T.Group(),x,y,z,p);
  a(body,new T.CylinderGeometry(.17,.15,.2,14),m.pants,0,.02);
  const torso=piv(body,0,.1);
  a(torso,new T.CylinderGeometry(.205,.165,.48,14),m.tunic,0,.24);
  a(torso,new T.TorusGeometry(.17,.028,6,18),m.leather,0,.03).rotation.x=Math.PI/2;
  a(torso,new T.SphereGeometry(.205,14,8,0,Math.PI*2,0,Math.PI/2),m.tunic,0,.47).scale.y=.45;
  a(torso,new T.TorusGeometry(.13,.06,8,16),m.cowl,0,.53).rotation.x=Math.PI/2;
  a(torso,new T.CylinderGeometry(.05,.06,.1,10),m.skin,0,.59);
  const head=piv(torso,0,.7);
  a(head,new T.SphereGeometry(.125,18,14),m.skin).scale.set(1,1.12,1.04);
  for(const s of[-1,1])a(head,new T.SphereGeometry(.03,8,6),m.skin,s*.125,0,0);
  a(head,new T.ConeGeometry(.022,.05,8),m.skin,0,-.02,.135).rotation.x=Math.PI/2;
  const legs=[],arms=[];
  for(const s of[-1,1]){const hip=piv(body,s*.09,-.04);a(hip,new T.CapsuleGeometry(.078,.26,4,10),m.pants,0,-.2);
    const knee=piv(hip,0,-.42);a(knee,new T.CapsuleGeometry(.066,.24,4,10),m.shin,0,-.16);
    a(knee,new T.CylinderGeometry(.085,.08,.2,12),m.boot,0,-.33);a(knee,new T.BoxGeometry(.12,.08,.24),m.boot,0,-.46,.05);legs.push({hip,knee})}
  for(const s of[-1,1]){const sp=piv(torso,s*.255,.42);sp.rotation.z=s*.1;a(sp,new T.SphereGeometry(.078,10,8),m.tunic);
    a(sp,new T.CapsuleGeometry(.058,.2,4,10),m.tunic,0,-.15);const el=piv(sp,0,-.31);el.rotation.x=-.15;
    a(el,new T.CapsuleGeometry(.05,.17,4,10),m.skin,0,-.12);a(el,new T.SphereGeometry(.057,10,8),m.hand,0,-.29);arms.push({sp,el})}
  return {g,body,torso,head,legs,arms,m};
};

/* ---------- okno tvorby postavy ---------- */
const CSS=`.avc{position:fixed;inset:0;z-index:60;background:rgba(6,5,16,.88);display:flex;align-items:center;justify-content:center;padding:10px;font-family:inherit;color:#f3efe6}
.avc-card{background:#16132b;border:2px solid #ffc300;border-radius:16px;width:min(920px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.6)}
.avc-card h2{margin:0;padding:12px 16px 4px;font-size:1.25rem}.avc-card .avc-sub{margin:0 16px 8px;opacity:.75;font-size:.85rem}
.avc-body{display:flex;gap:12px;padding:0 12px;min-height:0;flex:1}
.avc-prev{flex:0 0 42%;position:relative;background:radial-gradient(circle at 50% 40%,#2b2550,#0b0a1a);border-radius:12px;min-height:300px;touch-action:none}
.avc-prev canvas{width:100%;height:100%;display:block;cursor:grab}.avc-prev small{position:absolute;bottom:6px;left:0;right:0;text-align:center;opacity:.6;font-size:.75rem;pointer-events:none}
.avc-ctl{flex:1;display:flex;flex-direction:column;min-width:0;min-height:0}
.avc-gender{display:flex;gap:8px;margin-bottom:8px}.avc-gender button{flex:1;padding:10px;font-size:1.05rem;font-weight:800;border-radius:10px;border:2px solid #3a3466;background:#211d3d;color:inherit;cursor:pointer}
.avc-gender button.on{border-color:#ffc300;background:#3a2f0a}
.avc-tabs{display:flex;gap:4px;margin-bottom:6px}.avc-tabs button{flex:1;padding:7px 4px;border:0;border-radius:8px 8px 0 0;background:#211d3d;color:inherit;cursor:pointer;font-weight:700;font-size:.9rem}
.avc-tabs button.on{background:#2e2858;color:#ffc300}
.avc-pane{overflow:auto;background:#2e2858;border-radius:0 8px 8px 8px;padding:8px 10px;flex:1;min-height:0}
.avc-row{margin:4px 0 10px}.avc-row b{display:block;font-size:.85rem;margin-bottom:5px;opacity:.9}
.avc-chips{display:flex;flex-wrap:wrap;gap:5px}.avc-chips button{padding:6px 10px;border-radius:999px;border:2px solid #4a4380;background:#1c1836;color:inherit;cursor:pointer;font-size:.85rem}
.avc-chips button.on{border-color:#ffc300;background:#3a2f0a;color:#ffd84a}
.avc-sw{width:30px;height:30px;border-radius:50%;border:3px solid #1c1836;cursor:pointer;padding:0;box-shadow:0 0 0 2px #4a4380}
.avc-sw.on{box-shadow:0 0 0 3px #ffc300}
.avc-card footer{display:flex;gap:8px;padding:10px 12px;justify-content:flex-end;flex-wrap:wrap}
.avc-card footer button{padding:10px 16px;border-radius:10px;border:0;font-weight:800;cursor:pointer;font-size:.95rem}
.avc-save{background:#ffc300;color:#1a1400}.avc-rand,.avc-close{background:#2e2858;color:#f3efe6}.avc-msg{flex:1;align-self:center;font-size:.85rem;opacity:.85}
@media (max-width:640px){.avc-body{flex-direction:column}.avc-prev{flex:0 0 34vh;min-height:0}.avc-card{height:100%}}`;
const ROWS={
  telo:[['Pleť','sk','sw',AV.SKIN],['Výška','ht','ch'],['Postava','bu','ch']],
  oblicej:[['Oči','ey','ch'],['Barva očí','ec','sw',AV.EYEC],['Obočí','br','ch'],['Pusa','mo','ch'],['Vousy','bd','ch',null,'m']],
  vlasy:[['Účes','hs','ch'],['Barva vlasů','hc','sw',AV.HAIRC]],
  obleceni:[['Vršek','tp','ch'],['Barva vršku','tc','sw',AV.CLOTH],['Spodek','bt','ch'],['Barva spodku','pc','sw',AV.CLOTH],['Boty','sc','sw',AV.CLOTH]]
};
const TABS=[['telo','Tělo'],['oblicej','Obličej'],['vlasy','Vlasy'],['obleceni','Oblečení']];
AV.openCreator=function(opt){
  opt=opt||{};if(document.querySelector('.avc'))return;
  if(!document.getElementById('avcCss')){const st=document.createElement('style');st.id='avcCss';st.textContent=CSS;document.head.append(st)}
  let L=AV.clean(opt.look)||AV.def('m'),tab='telo',busy=false;
  const el=document.createElement('div');el.className='avc';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Tvorba postavy');
  el.innerHTML=`<div class="avc-card"><h2>👤 ${opt.first?'Vytvoř si svou postavu':'Vzhled postavy'}</h2><p class="avc-sub">${opt.first?'Novinka! Vyber si, jestli hraješ za ženu nebo za muže, a uprav si postavu. Uvidí ji všichni na planetě i v dungeonech.':'Změny uvidí všichni na planetě i v dungeonech.'}</p>
  <div class="avc-body"><div class="avc-prev"><canvas></canvas><small>Otáčej tažením</small></div>
  <div class="avc-ctl"><div class="avc-gender"><button type="button" data-g="f">👩 Žena</button><button type="button" data-g="m">👨 Muž</button></div>
  <div class="avc-tabs" role="tablist">${TABS.map(([k,n])=>`<button type="button" role="tab" data-t="${k}">${n}</button>`).join('')}</div><div class="avc-pane"></div></div></div>
  <footer><span class="avc-msg" role="status" aria-live="polite"></span><button type="button" class="avc-rand">🎲 Náhodně</button>${opt.first?'':'<button type="button" class="avc-close">Zavřít</button>'}<button type="button" class="avc-save">💾 Uložit postavu</button></footer></div>`;
  document.body.append(el);
  const $=s=>el.querySelector(s),pane=$('.avc-pane'),msg=$('.avc-msg');
  // 3D náhled
  const T=THREE,cv=$('canvas'),ren=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});ren.setPixelRatio(Math.min(2,devicePixelRatio||1));
  ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.2;
  const sc=new T.Scene();sc.add(new T.HemisphereLight(0xfff4e0,0x2a2440,1.1));const dl=new T.DirectionalLight(0xffffff,1.1);dl.position.set(2,4,3);sc.add(dl);
  const fl=new T.DirectionalLight(0xffc37a,.5);fl.position.set(-3,2,-2);sc.add(fl);
  const ground=new T.Mesh(new T.CircleGeometry(.7,32),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.3}));ground.rotation.x=-Math.PI/2;sc.add(ground);
  const cam=new T.PerspectiveCamera(30,1,.05,30);let hero=null,rotY=.4,drag=null,raf=0,camT={y:1.02,ty:.98,d:3.7};const camC={...camT};
  function rebuild(){if(hero)sc.remove(hero.g);hero=AV.baseHero();AV.hero(hero,L);sc.add(hero.g)}
  function size(){const r=cv.parentElement.getBoundingClientRect();ren.setSize(r.width,r.height,false);cam.aspect=r.width/Math.max(1,r.height);cam.updateProjectionMatrix()}
  function loop(t){raf=requestAnimationFrame(loop);if(!drag)rotY+=.004;
    for(const k in camT)camC[k]+=(camT[k]-camC[k])*.12;
    if(hero){hero.g.rotation.y=rotY;hero.body.position.y=.95+Math.sin(t/600)*.008}
    cam.position.set(0,camC.y,camC.d);cam.lookAt(0,camC.ty,0);ren.render(sc,cam)}
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,r:rotY};cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(drag)rotY=drag.r+(e.clientX-drag.x)*.012});
  const end=()=>drag=null;cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  addEventListener('resize',size);
  function setCam(){Object.assign(camT,tab==='oblicej'||tab==='vlasy'?{y:1.78,ty:1.72,d:1.35}:{y:1.02,ty:.98,d:3.7})}
  function render(){
    el.querySelectorAll('.avc-gender button').forEach(b=>b.classList.toggle('on',b.dataset.g===L.g));
    el.querySelectorAll('.avc-tabs button').forEach(b=>{const on=b.dataset.t===tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
    pane.replaceChildren();
    for(const [name,k,type,pal,only] of ROWS[tab]){
      if(only&&only!==L.g)continue;
      const row=document.createElement('div');row.className='avc-row';const b=document.createElement('b');b.textContent=name;const w=document.createElement('div');w.className='avc-chips';
      const n=AV.LIM[k];
      for(let i=0;i<n;i++){const bt=document.createElement('button');bt.type='button';
        if(type==='sw'){bt.className='avc-sw';bt.style.background=pal[i];bt.setAttribute('aria-label',name+' '+(i+1))}else bt.textContent=AV.OPT[k][i];
        if(L[k]===i){bt.classList.add('on');bt.setAttribute('aria-pressed','true')}
        bt.onclick=()=>{L={...L,[k]:i};rebuild();render()};w.append(bt)}
      row.append(b,w);pane.append(row);
    }
    setCam();
  }
  el.querySelectorAll('.avc-gender button').forEach(b=>b.onclick=()=>{if(L.g===b.dataset.g)return;L=AV.def(b.dataset.g,L.sk);rebuild();render()});
  el.querySelectorAll('.avc-tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;render()});
  $('.avc-rand').onclick=()=>{L=AV.rand(L.g);rebuild();render()};
  function close(){cancelAnimationFrame(raf);removeEventListener('resize',size);try{ren.dispose();ren.forceContextLoss()}catch(_){}el.remove();if(opt.onClose)opt.onClose()}
  if(!opt.first)$('.avc-close').onclick=close;
  $('.avc-save').onclick=async()=>{if(busy)return;busy=true;msg.textContent='Ukládám…';
    let ok=false;try{ok=await opt.onSave(L)}catch(_){ok=false}
    busy=false;if(ok)close();else msg.textContent='Uložení se nepovedlo. Zkus to prosím znovu.'};
  rebuild();render();requestAnimationFrame(()=>{size();raf=requestAnimationFrame(loop)});
  return {close};
};
})();
