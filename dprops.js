/* Společné rekvizity dungeonů – používá editor (editor.html) a hra.
   DProps(THREE) → {PROPS, CATS, build(typ, seed)}. Vytaženo z hrobka.html (stejné modely), socha bez kódu postavy. */
(function(){
window.DProps=function(THREE){
let seed=7;
const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+R()*(b-a);
const canv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c};
const T=(c,rx=1,ry=1)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t};
const brickC=canv(512,512,(x,w,h)=>{
  x.fillStyle='#120f0c';x.fillRect(0,0,w,h);
  for(let r=0;r<16;r++){let bx=r%2?-48:0;
    while(bx<w){const bw=rr(72,108)|0,l=rr(16,30);
      x.fillStyle=`hsl(${rr(25,40)},8%,${l}%)`;x.fillRect(bx+3,r*32+3,bw-6,26);
      x.fillStyle='rgba(255,255,255,.05)';x.fillRect(bx+3,r*32+3,bw-6,4);
      bx+=bw;}
  }
  for(let i=0;i<45;i++){x.fillStyle=`rgba(70,110,50,${rr(.1,.3)})`;x.fillRect(R()*w,R()*h,rr(3,8),rr(20,90))}
});
const woodC=canv(256,256,(x,w,h)=>{
  for(let i=0;i<4;i++){
    x.fillStyle=`hsl(28,${rr(28,40)}%,${rr(15,24)}%)`;x.fillRect(i*64,0,64,h);
    x.strokeStyle='rgba(0,0,0,.35)';
    for(let k=0;k<14;k++){const sx=i*64+R()*64;x.beginPath();x.moveTo(sx,0);x.bezierCurveTo(sx+rr(-6,6),h*.3,sx+rr(-6,6),h*.7,sx,h);x.stroke()}
    x.fillStyle='#0a0603';x.fillRect(i*64,0,3,h);
  }
});
const webC=canv(256,256,(x,w,h)=>{
  x.strokeStyle='rgba(225,230,235,.6)';x.lineWidth=1.2;const n=10;
  for(let i=0;i<n;i++){const a=i/(n-1)*Math.PI/2;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*w*1.4,Math.sin(a)*h*1.4);x.stroke()}
  for(let r=18;r<w*1.3;r+=rr(14,26)){x.beginPath();
    for(let i=0;i<n;i++){const a=i/(n-1)*Math.PI/2,q=r*rr(.93,1.05);i?x.lineTo(Math.cos(a)*q,Math.sin(a)*q):x.moveTo(Math.cos(a)*q,Math.sin(a)*q)}
    x.stroke();}
});
const flameC=canv(64,64,(x)=>{const g=x.createRadialGradient(32,36,0,32,32,32);g.addColorStop(0,'rgba(255,250,215,1)');g.addColorStop(.25,'rgba(255,180,60,.9)');g.addColorStop(.6,'rgba(200,70,10,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
const jollyC=canv(128,256,(x,w,h)=>{
  x.fillStyle='#0d0d10';x.beginPath();x.moveTo(0,0);x.lineTo(w,0);x.lineTo(w,h*.82);
  for(let i=6;i>=0;i--)x.lineTo(i*w/6,h*(.82+(i%2?.1:0)+R()*.06));x.closePath();x.fill();
  x.save();x.translate(64,118);x.fillStyle='#e9e2cf';
  for(const r of[.7,-.7]){x.save();x.rotate(r);x.fillRect(-46,-6,92,12);for(const s of[-1,1]){x.beginPath();x.arc(s*48,-6,8,0,7);x.arc(s*48,6,8,0,7);x.fill()}x.restore()}
  x.beginPath();x.arc(0,-34,27,0,7);x.fill();x.fillRect(-15,-14,30,16);
  x.fillStyle='#0d0d10';for(const s of[-1,1]){x.beginPath();x.arc(s*10,-36,7,0,7);x.fill()}
  x.beginPath();x.moveTo(0,-26);x.lineTo(-4,-19);x.lineTo(4,-19);x.fill();for(let i=-2;i<=2;i++)x.fillRect(i*6-1,-8,2,9);
  x.restore();
});
const M=o=>new THREE.MeshStandardMaterial(o);
const cache={};
const stone=(rx,ry)=>cache['s'+rx+ry]||(cache['s'+rx+ry]=(()=>{const t=T(brickC,rx,ry),m=M({map:t,bumpMap:t,bumpScale:.05,roughness:.95,color:0xbdb5a8});m.userData.kind='stone';return m})());
const woodM=M({map:T(woodC),roughness:.85});
const ironM=M({color:0x2d2b29,metalness:.8,roughness:.5});
const darkM=M({color:0x030303,roughness:1});
const statueM=M({color:0x8d918c,roughness:.95});
const boneM=M({color:0xd8cfb6,roughness:.8});
const shroomM=M({color:0x2ad6c0,emissive:0x1fcab0,emissiveIntensity:1.6});
const stemM=M({color:0xcfe8df,roughness:.7});
const coinM=M({color:0xf2b632,emissive:0x8a5a00,emissiveIntensity:.7,metalness:.85,roughness:.3});
const goldM=M({color:0xffc84a,emissive:0xd08a10,emissiveIntensity:1.3,metalness:.8,roughness:.25});
const darkWoodM=M({map:T(woodC),color:0x7a5a40,roughness:.9,side:THREE.DoubleSide});
const capG=new THREE.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2),stemG=new THREE.CylinderGeometry(.35,.5,1,8);
const flameT=T(flameC),webT=T(webC);
const webM=new THREE.MeshBasicMaterial({map:webT,transparent:true,depthWrite:false,side:THREE.DoubleSide,opacity:.75});
const banM=new THREE.MeshStandardMaterial({map:T(jollyC),transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.9});
const add=(o,x=0,y=0,z=0,p)=>{o.position.set(x,y,z);p.add(o);return o};
const P_=(g,geo,mm,x=0,y=0,z=0)=>add(new THREE.Mesh(geo,mm),x,y,z,g);
const PROPS={
  crate:{name:'Bedna',hb:[.5,.5],build(g){P_(g,new THREE.BoxGeometry(.9,.9,.9),woodM,0,.45);for(const y of[.05,.85])P_(g,new THREE.BoxGeometry(.94,.08,.94),ironM,0,y)}},
  crates:{name:'Hromada beden',hb:[1,.6],build(g){P_(g,new THREE.BoxGeometry(.9,.9,.9),woodM,-.5,.45);P_(g,new THREE.BoxGeometry(.8,.8,.8),woodM,.45,.4,.05).rotation.y=.3;P_(g,new THREE.BoxGeometry(.7,.7,.7),woodM,-.35,1.25).rotation.y=-.2}},
  barrel:{name:'Sud',hb:[.42,.42],build(g){P_(g,new THREE.CylinderGeometry(.4,.36,1,14),woodM,0,.5);for(const y of[.2,.8])P_(g,new THREE.CylinderGeometry(.41,.41,.06,14),ironM,0,y)}},
  chest:{name:'Truhla',hb:[.5,.35],build(g){P_(g,new THREE.BoxGeometry(.95,.55,.6),woodM,0,.275);P_(g,new THREE.CylinderGeometry(.3,.3,.95,14,1,false,0,Math.PI),woodM,0,.55).rotation.z=Math.PI/2;for(const x of[-.35,.35])P_(g,new THREE.BoxGeometry(.06,.57,.62),ironM,x,.28)}},
  table:{name:'Stůl',hb:[.8,.5],build(g){P_(g,new THREE.BoxGeometry(1.6,.1,1),woodM,0,.85);for(const x of[-.7,.7])for(const z of[-.4,.4])P_(g,new THREE.BoxGeometry(.1,.8,.1),woodM,x,.4,z)}},
  sarcophagus:{name:'Sarkofág',hb:[.6,1.2],build(g){P_(g,new THREE.BoxGeometry(1.1,.8,2.3),M({color:0x6f6a62,roughness:.95}),0,.4);P_(g,new THREE.BoxGeometry(1.25,.18,2.45),stone(.5,.5),0,.89)}},
  pillar:{name:'Sloup',hb:[.7,.7],build(g){P_(g,new THREE.BoxGeometry(1.4,.5,1.4),stone(.5,.5),0,.25);P_(g,new THREE.CylinderGeometry(.5,.55,6,14),stone(1,2),0,3.5);P_(g,new THREE.BoxGeometry(1.4,.4,1.4),stone(.5,.5),0,6.7)}},
  wall:{name:'Kamenná zeď',hb:[1.5,.3],build(g){P_(g,new THREE.BoxGeometry(3,3,.6),stone(1,1),0,1.5)}},
  rubble:{name:'Kamení',hb:[.7,.7],build(g){for(let i=0;i<6;i++)P_(g,new THREE.DodecahedronGeometry(rr(.15,.4)),stone(.5,.5),rr(-.6,.6),.15,rr(-.6,.6)).rotation.set(R()*3,R()*3,0)}},
  gate:{name:'Mříž',hb:[1.6,.2],build(g){for(let i=0;i<9;i++)P_(g,new THREE.CylinderGeometry(.035,.035,3.4,6),ironM,-1.4+i*.35,1.7);for(const y of[.9,2,3.1])P_(g,new THREE.BoxGeometry(3,.07,.07),ironM,0,y);for(const x of[-1.65,1.65])P_(g,new THREE.BoxGeometry(.3,3.6,.4),stone(.2,1),x,1.8)}},
  statue:{name:'Socha strážce',hb:[.6,.6],build(g){P_(g,new THREE.BoxGeometry(1.2,.8,1.2),stone(.3,.2),0,.4);P_(g,new THREE.BoxGeometry(.75,1.1,.45),statueM,0,1.95);for(const s of[-1,1]){P_(g,new THREE.BoxGeometry(.28,1,.3),statueM,s*.2,1,0);P_(g,new THREE.BoxGeometry(.22,1,.24),statueM,s*.5,1.95,0)}P_(g,new THREE.SphereGeometry(.26,10,8),statueM,0,2.8);P_(g,new THREE.CylinderGeometry(.05,.05,2.6,6),ironM,.62,2.1,.15)}},
  banner:{name:'Prapor na tyči',hb:[.2,.2],build(g){P_(g,new THREE.CylinderGeometry(.05,.05,3.4,8),woodM,0,1.7);P_(g,new THREE.BoxGeometry(1.4,.08,.08),woodM,0,3.3);P_(g,new THREE.PlaneGeometry(1.3,2.6),banM,0,1.98,.06)}},
  torch:{name:'Pochodeň na stojanu',hb:[.25,.25],fire:[0,2.25,0,.7],build(g){P_(g,new THREE.CylinderGeometry(.05,.07,2,8),woodM,0,1);P_(g,new THREE.CylinderGeometry(.14,.06,.18,8),ironM,0,2.05)}},
  brazier:{name:'Ohniště',hb:[.6,.6],fire:[0,1.6,0,1.4],build(g){P_(g,new THREE.CylinderGeometry(.55,.35,.35,14),ironM,0,1.05);for(let i=0;i<3;i++){const a=i/3*Math.PI*2;P_(g,new THREE.CylinderGeometry(.04,.04,1.1,6),ironM,Math.cos(a)*.3,.5,Math.sin(a)*.3).rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25)}}},
  candles:{name:'Svíčky',build(g){for(let i=0;i<5;i++){const h=rr(.12,.35),x=rr(-.3,.3),z=rr(-.3,.3);P_(g,new THREE.CylinderGeometry(.035,.04,h,8),M({color:0xefe6cf}),x,h/2,z);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameT,color:0xffc070,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.set(.16,.16,1);s.position.set(x,h+.06,z);g.add(s)}}},
  mushrooms:{name:'Svítící houby',build(g){for(let i=0;i<7;i++){const s=rr(.15,.45),q=add(new THREE.Group(),rr(-.6,.6),0,rr(-.6,.6),g);q.scale.setScalar(s);const st_=new THREE.Mesh(stemG,stemM);st_.scale.set(.25,1,.25);st_.position.y=.5;q.add(st_);const cp=new THREE.Mesh(capG,shroomM);cp.scale.set(.45,.3,.45);cp.position.y=.95;q.add(cp)}}},
  bones:{name:'Kosti a lebka',build(g){for(let i=0;i<5;i++)P_(g,new THREE.CylinderGeometry(.03,.03,rr(.3,.5),6),boneM,rr(-.5,.5),.03,rr(-.5,.5)).rotation.set(Math.PI/2,R()*3,0);const sk=P_(g,new THREE.SphereGeometry(.13,10,8),boneM,.1,.12,.1);for(const s of[-1,1])P_(sk,new THREE.SphereGeometry(.03,6,4),darkM,s*.045,.03,.11)}},
  web:{name:'Pavučina',build(g){P_(g,new THREE.PlaneGeometry(2.4,2.4),webM,0,1.4)}},
  cannon:{name:'Dělo',hb:[.6,.8],build(g){P_(g,new THREE.BoxGeometry(1.1,.35,1.5),darkWoodM,0,.35);for(const s of[-1,1])for(const z of[-.5,.5])P_(g,new THREE.CylinderGeometry(.22,.22,.1,12),darkWoodM,s*.6,.22,z).rotation.z=Math.PI/2;P_(g,new THREE.CylinderGeometry(.17,.25,1.9,14),ironM,0,.78,.25).rotation.x=Math.PI/2-.12}},
  anchor:{name:'Kotva',hb:[.6,.3],build(g){const q=add(new THREE.Group(),0,0,0,g);q.rotation.z=.32;P_(q,new THREE.CylinderGeometry(.09,.09,2.4,8),ironM,0,1.3);P_(q,new THREE.TorusGeometry(.22,.05,6,14),ironM,0,2.65);P_(q,new THREE.BoxGeometry(1,.12,.12),ironM,0,2.2);P_(q,new THREE.TorusGeometry(.75,.09,6,18,Math.PI),ironM,0,.85).rotation.z=Math.PI}},
  gold:{name:'Hromada zlaťáků',hb:[.7,.7],build(g){P_(g,new THREE.SphereGeometry(.9,14,8,0,Math.PI*2,0,Math.PI/2),coinM).scale.y=.45;for(let i=0;i<12;i++)P_(g,new THREE.CylinderGeometry(.09,.09,.025,10),coinM,rr(-1,1),rr(0,.35),rr(-1,1)).rotation.set(rr(-1,1),0,rr(-1,1))}},
  sack:{name:'Pytel',hb:[.4,.4],build(g){P_(g,new THREE.SphereGeometry(.38,10,8),M({color:0x9a8358,roughness:1}),0,.3).scale.set(1,.8,.85)}},
};
Object.assign(PROPS,{
  shelf:{name:'Police s lahvemi',hb:[.8,.25],build(g){for(const x of[-.75,.75])P_(g,new THREE.BoxGeometry(.08,2,.4),woodM,x,1);for(const y of[.3,1,1.7])P_(g,new THREE.BoxGeometry(1.6,.06,.4),woodM,0,y);const glass=M({color:0x3d7a5a,roughness:.2,metalness:.3,transparent:true,opacity:.85});for(const y of[.3,1,1.7])for(let i=0;i<4;i++)P_(g,new THREE.CylinderGeometry(.06,.07,rr(.2,.32),8),glass,-.55+i*.36+rr(-.05,.05),y+.15,0)}},
  stool:{name:'Stolička',hb:[.25,.25],build(g){P_(g,new THREE.CylinderGeometry(.25,.25,.08,10),woodM,0,.5);for(let i=0;i<3;i++){const a=i/3*Math.PI*2;P_(g,new THREE.CylinderGeometry(.03,.03,.5,6),woodM,Math.cos(a)*.17,.25,Math.sin(a)*.17)}}},
  cage:{name:'Klec',hb:[.6,.6],build(g){for(let i=0;i<10;i++){const a=i/10*Math.PI*2;P_(g,new THREE.CylinderGeometry(.03,.03,2,6),ironM,Math.cos(a)*.55,1,Math.sin(a)*.55)}for(const y of[.05,2])P_(g,new THREE.TorusGeometry(.55,.04,6,20),ironM,0,y).rotation.x=Math.PI/2}},
  skullpole:{name:'Lebka na kůlu',hb:[.15,.15],build(g){P_(g,new THREE.CylinderGeometry(.04,.06,1.8,6),woodM,0,.9);const sk=P_(g,new THREE.SphereGeometry(.16,10,8),boneM,0,1.9);for(const s of[-1,1])P_(sk,new THREE.SphereGeometry(.04,6,4),darkM,s*.055,.02,.13)}},
  rack:{name:'Stojan se zbraněmi',hb:[.8,.25],build(g){for(const x of[-.7,.7])P_(g,new THREE.BoxGeometry(.08,1.6,.3),woodM,x,.8);P_(g,new THREE.BoxGeometry(1.5,.08,.3),woodM,0,1.5);P_(g,new THREE.BoxGeometry(1.5,.08,.3),woodM,0,.2);for(let i=0;i<4;i++){const sw=P_(g,new THREE.BoxGeometry(.07,1.2,.02),ironM,-.45+i*.3,.85,.05);sw.rotation.z=rr(-.08,.08)}}}
});
// ---------- dalších 36 věcí (5. 12. 2026) ----------
const clothM=M({color:0x7a2430,roughness:1,side:THREE.DoubleSide}),ropeM2=M({color:0x8a7350,roughness:1}),leafM=M({color:0x2f6b3a,roughness:.9,side:THREE.DoubleSide});
const crystM=M({color:0x7fe7ff,emissive:0x2bb8e0,emissiveIntensity:1.4,roughness:.2,metalness:.1,transparent:true,opacity:.9});
const clayM=M({color:0x9a5a3a,roughness:.9}),paperM=M({color:0xe8dcb8,roughness:1,side:THREE.DoubleSide}),bloodM=M({color:0x5a0d12,roughness:.6});
Object.assign(PROPS,{
  barrels:{name:'Hromada sudů',hb:[1.1,.8],build(g){for(const [x,z] of[[-.45,0],[.45,0],[0,.75]]){P_(g,new THREE.CylinderGeometry(.4,.36,1,14),woodM,x,.5,z);for(const y of[.2,.8])P_(g,new THREE.CylinderGeometry(.41,.41,.06,14),ironM,x,y,z)}const b=P_(g,new THREE.CylinderGeometry(.4,.36,1,14),woodM,0,1.4,.25);b.rotation.z=Math.PI/2}},
  crate_open:{name:'Otevřená bedna',hb:[.5,.5],build(g){for(const [w,d,x,z] of[[.9,.08,0,-.41],[.9,.08,0,.41],[.08,.9,-.41,0],[.08,.9,.41,0]])P_(g,new THREE.BoxGeometry(w,.8,d),woodM,x,.4,z);P_(g,new THREE.BoxGeometry(.9,.06,.9),woodM,0,.03);const l=P_(g,new THREE.BoxGeometry(.95,.06,.95),woodM,.2,.05,.75);l.rotation.y=.4;for(let i=0;i<5;i++)P_(g,new THREE.SphereGeometry(.08,6,4),M({color:[0xc23b22,0xd9a520,0x6b8f2a][i%3]}),rr(-.25,.25),.62,rr(-.25,.25))}},
  chest_gold:{name:'Truhla plná zlata',hb:[.5,.35],build(g){P_(g,new THREE.BoxGeometry(.95,.55,.6),woodM,0,.275);for(const x of[-.35,.35])P_(g,new THREE.BoxGeometry(.06,.57,.62),goldM,x,.28);P_(g,new THREE.SphereGeometry(.42,12,6,0,Math.PI*2,0,Math.PI/2),coinM,0,.52).scale.set(1.05,.45,.65);const l=P_(g,new THREE.CylinderGeometry(.3,.3,.95,14,1,false,0,Math.PI),woodM,0,.62,-.42);l.rotation.set(-1.2,0,Math.PI/2)}},
  coin_bags:{name:'Měšce s penězi',hb:[.4,.4],build(g){for(let i=0;i<3;i++){const x=rr(-.3,.3),z=rr(-.3,.3);P_(g,new THREE.SphereGeometry(.18,10,8),M({color:0x7a5a34,roughness:1}),x,.16,z).scale.y=.9;P_(g,new THREE.CylinderGeometry(.05,.09,.1,8),M({color:0x7a5a34,roughness:1}),x,.33,z)}for(let i=0;i<6;i++)P_(g,new THREE.CylinderGeometry(.06,.06,.02,10),coinM,rr(-.5,.5),.01,rr(-.5,.5))}},
  urn:{name:'Urna',hb:[.3,.3],build(g){P_(g,new THREE.CylinderGeometry(.18,.12,.12,12),stone(.2,.2),0,.06);P_(g,new THREE.SphereGeometry(.3,14,10),stone(.3,.3),0,.42).scale.y=1.15;P_(g,new THREE.CylinderGeometry(.14,.2,.18,12),stone(.2,.2),0,.8);P_(g,new THREE.CylinderGeometry(.2,.2,.05,12),stone(.2,.2),0,.9)}},
  amphora:{name:'Amfora',hb:[.25,.25],build(g){P_(g,new THREE.SphereGeometry(.25,12,10),clayM,0,.45).scale.y=1.5;P_(g,new THREE.CylinderGeometry(.07,.12,.25,10),clayM,0,.95);for(const s of[-1,1])P_(g,new THREE.TorusGeometry(.1,.025,6,10,Math.PI),clayM,s*.14,.88).rotation.z=s*Math.PI/2}},
  chair:{name:'Židle',hb:[.25,.25],build(g){P_(g,new THREE.BoxGeometry(.5,.06,.5),woodM,0,.5);for(const x of[-.21,.21])for(const z of[-.21,.21])P_(g,new THREE.BoxGeometry(.06,.5,.06),woodM,x,.25,z);P_(g,new THREE.BoxGeometry(.5,.55,.06),woodM,0,.8,-.22)}},
  bench:{name:'Lavice',hb:[.9,.25],build(g){P_(g,new THREE.BoxGeometry(1.8,.08,.45),woodM,0,.45);for(const x of[-.75,.75])P_(g,new THREE.BoxGeometry(.08,.45,.4),woodM,x,.22)}},
  bed:{name:'Postel',hb:[.55,1.05],build(g){P_(g,new THREE.BoxGeometry(1.1,.35,2.1),woodM,0,.25);P_(g,new THREE.BoxGeometry(1,.15,1.95),M({color:0xd8ccb0,roughness:1}),0,.5);P_(g,new THREE.BoxGeometry(1.02,.16,1.2),clothM,0,.52,.35);P_(g,new THREE.BoxGeometry(.6,.14,.35),M({color:0xece4d0,roughness:1}),0,.62,-.75);P_(g,new THREE.BoxGeometry(1.1,.9,.08),woodM,0,.55,-1.03)}},
  bookshelf:{name:'Knihovna s knihami',hb:[.9,.25],build(g){P_(g,new THREE.BoxGeometry(1.8,2.2,.4),darkWoodM,0,1.1);const cols=[0x7a2430,0x2a4a7a,0x3d6b35,0x8a6a2a,0x4a2a5a];for(const y of[.2,.75,1.3,1.85]){let x=-.8;while(x<.75){const w=rr(.06,.12),h=rr(.32,.45);P_(g,new THREE.BoxGeometry(w,h,.3),M({color:cols[(R()*5)|0],roughness:.9}),x+w/2,y+h/2,.06);x+=w+.01}}}},
  throne:{name:'Trůn',hb:[.6,.6],build(g){P_(g,new THREE.BoxGeometry(1.4,.3,1.3),stone(.4,.4),0,.15);P_(g,new THREE.BoxGeometry(1,.5,.9),darkWoodM,0,.55);P_(g,new THREE.BoxGeometry(1,.1,.85),clothM,0,.85);P_(g,new THREE.BoxGeometry(1,1.9,.15),darkWoodM,0,1.35,-.4);for(const x of[-.5,.5]){P_(g,new THREE.BoxGeometry(.12,.45,.9),darkWoodM,x,1.0);P_(g,new THREE.SphereGeometry(.09,8,6),goldM,x,2.35,-.4)}P_(g,new THREE.ConeGeometry(.15,.3,4),goldM,0,2.45,-.4)}},
  wardrobe:{name:'Skříň',hb:[.6,.35],build(g){P_(g,new THREE.BoxGeometry(1.2,2.1,.65),darkWoodM,0,1.05);P_(g,new THREE.BoxGeometry(.02,1.9,.02),darkM,0,1.05,.33);for(const x of[-.08,.08])P_(g,new THREE.SphereGeometry(.035,6,4),goldM,x,1.1,.34)}},
  cauldron:{name:'Kotel s lektvarem',hb:[.55,.55],fire:[0,.25,0,.6],build(g){P_(g,new THREE.SphereGeometry(.5,14,10,0,Math.PI*2,Math.PI*.35,Math.PI*.65),ironM,0,.75);P_(g,new THREE.CircleGeometry(.44,16),M({color:0x5aff7a,emissive:0x2ad04a,emissiveIntensity:1.2}),0,.88).rotation.x=-Math.PI/2;for(let i=0;i<3;i++){const a=i/3*Math.PI*2;P_(g,new THREE.CylinderGeometry(.04,.04,.6,6),ironM,Math.cos(a)*.35,.3,Math.sin(a)*.35)}}},
  pillar_broken:{name:'Zlomený sloup',hb:[.7,.7],build(g){P_(g,new THREE.BoxGeometry(1.4,.5,1.4),stone(.5,.5),0,.25);P_(g,new THREE.CylinderGeometry(.5,.55,2.2,14),stone(1,1),0,1.6);const k=P_(g,new THREE.CylinderGeometry(.5,.5,1.6,14),stone(1,1),1.3,.45,.3);k.rotation.z=Math.PI/2-.1;k.rotation.y=.5;for(let i=0;i<4;i++)P_(g,new THREE.DodecahedronGeometry(rr(.1,.25)),stone(.3,.3),rr(-1,1.8),.12,rr(-1,1))}},
  obelisk:{name:'Obelisk',hb:[.5,.5],build(g){P_(g,new THREE.BoxGeometry(1,.4,1),stone(.4,.4),0,.2);P_(g,new THREE.CylinderGeometry(.22,.38,3.2,4),stone(.5,1.5),0,2).rotation.y=Math.PI/4;P_(g,new THREE.ConeGeometry(.26,.45,4),goldM,0,3.82).rotation.y=Math.PI/4}},
  altar:{name:'Oltář',hb:[.9,.5],build(g){P_(g,new THREE.BoxGeometry(1.9,.25,1.1),stone(.5,.3),0,.12);P_(g,new THREE.BoxGeometry(1.6,.8,.8),stone(.5,.3),0,.65);P_(g,new THREE.BoxGeometry(1.8,.12,.95),stone(.5,.3),0,1.1);P_(g,new THREE.BoxGeometry(1.4,.02,.5),clothM,0,1.17);P_(g,new THREE.SphereGeometry(.12,10,8),crystM,0,1.3)}},
  tombstone:{name:'Hrob s náhrobkem',hb:[.5,1],build(g){P_(g,new THREE.BoxGeometry(.9,.15,1.9),stone(.3,.5),0,.07);P_(g,new THREE.BoxGeometry(.8,.18,1.6),M({color:0x4a3a28,roughness:1}),0,.16,.1);const t=P_(g,new THREE.BoxGeometry(.75,1,.16),stone(.3,.4),0,.6,-.85);t.rotation.x=-.08;P_(g,new THREE.CylinderGeometry(.375,.375,.16,14,1,false,0,Math.PI),stone(.3,.3),0,1.1,-.89).rotation.set(Math.PI/2-.08,0,Math.PI/2)}},
  well:{name:'Studna',hb:[.9,.9],build(g){P_(g,new THREE.CylinderGeometry(.85,.9,.8,16,1,true),stone(1,.3),0,.4);P_(g,new THREE.TorusGeometry(.87,.1,6,18),stone(1,.2),0,.8).rotation.x=Math.PI/2;P_(g,new THREE.CircleGeometry(.8,16),M({color:0x0a1418,roughness:.2}),0,.25).rotation.x=-Math.PI/2;for(const x of[-.85,.85])P_(g,new THREE.BoxGeometry(.1,1.6,.1),woodM,x,1.3);P_(g,new THREE.CylinderGeometry(.06,.06,1.9,8),woodM,0,1.95).rotation.z=Math.PI/2;const r=P_(g,new THREE.ConeGeometry(1.2,.6,4),darkWoodM,0,2.4);r.rotation.y=Math.PI/4}},
  arch:{name:'Kamenný oblouk',hb:[1.8,.3],build(g){for(const x of[-1.5,1.5])P_(g,new THREE.BoxGeometry(.6,3,.6),stone(.3,1),x,1.5);P_(g,new THREE.TorusGeometry(1.5,.3,6,14,Math.PI),stone(1,.3),0,3).scale.z=1}},
  boulder:{name:'Balvan',hb:[.8,.8],build(g){P_(g,new THREE.DodecahedronGeometry(.9,0),stone(.5,.5),0,.6).scale.set(1,.75,.9);P_(g,new THREE.DodecahedronGeometry(.35,0),stone(.3,.3),.8,.2,.4)}},
  lantern:{name:'Lucerna na stojanu',hb:[.2,.2],fire:[0,1.75,0,.45],build(g){P_(g,new THREE.CylinderGeometry(.05,.07,1.6,8),ironM,0,.8);P_(g,new THREE.BoxGeometry(.3,.35,.3),M({color:0xffd27a,emissive:0xffa030,emissiveIntensity:1.2,transparent:true,opacity:.7}),0,1.78);P_(g,new THREE.ConeGeometry(.24,.18,4),ironM,0,2.04).rotation.y=Math.PI/4}},
  chandelier:{name:'Lustr se svíčkami',hang:true,build(g){P_(g,new THREE.CylinderGeometry(.22,.22,.06,12),ironM,0,-.03);P_(g,new THREE.CylinderGeometry(.02,.02,1.3,6),ironM,0,-.68);P_(g,new THREE.TorusGeometry(.7,.04,6,20),ironM,0,-1.38).rotation.x=Math.PI/2;for(let i=0;i<4;i++){const a=i/4*Math.PI*2,c=P_(g,new THREE.CylinderGeometry(.012,.012,1,4),ironM,Math.cos(a)*.35,-.9,Math.sin(a)*.35);c.rotation.set(Math.sin(a)*.6,0,-Math.cos(a)*.6)}for(let i=0;i<6;i++){const a=i/6*Math.PI*2,x=Math.cos(a)*.7,z=Math.sin(a)*.7;P_(g,new THREE.CylinderGeometry(.035,.04,.18,8),M({color:0xefe6cf}),x,-1.26,z);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:flameT,color:0xffc070,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(.2,.2,1);sp.position.set(x,-1.1,z);g.add(sp)}}},
  candelabra:{name:'Svícen',hb:[.2,.2],build(g){P_(g,new THREE.CylinderGeometry(.18,.22,.08,10),goldM,0,.04);P_(g,new THREE.CylinderGeometry(.03,.03,1.1,8),goldM,0,.6);P_(g,new THREE.BoxGeometry(.6,.04,.04),goldM,0,1.1);for(const x of[-.3,0,.3]){P_(g,new THREE.CylinderGeometry(.03,.035,.16,8),M({color:0xefe6cf}),x,1.22+(x?0:.08),0);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameT,color:0xffc070,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.set(.16,.16,1);s.position.set(x,1.36+(x?0:.08),0);g.add(s)}}},
  crystal:{name:'Svítící krystaly',hb:[.5,.5],build(g){for(let i=0;i<5;i++){const h=rr(.5,1.4),c=P_(g,new THREE.ConeGeometry(rr(.1,.2),h,5),crystM,rr(-.35,.35),h/2,rr(-.35,.35));c.rotation.set(rr(-.3,.3),R()*3,rr(-.3,.3))}}},
  campfire:{name:'Táborák',hb:[.6,.6],fire:[0,.4,0,1.1],build(g){for(let i=0;i<8;i++){const a=i/8*Math.PI*2;P_(g,new THREE.DodecahedronGeometry(.13),stone(.2,.2),Math.cos(a)*.55,.08,Math.sin(a)*.55)}for(let i=0;i<4;i++){const l=P_(g,new THREE.CylinderGeometry(.06,.07,.9,6),darkWoodM,0,.15,0);l.rotation.set(Math.PI/2,i/4*Math.PI,.15)}}},
  skeleton_sit:{name:'Sedící kostra',hb:[.35,.35],build(g){P_(g,new THREE.CylinderGeometry(.13,.15,.45,8),boneM,0,.35,-.1).rotation.x=-.25;for(let i=0;i<4;i++)P_(g,new THREE.TorusGeometry(.14,.02,4,10),boneM,0,.25+i*.09,-.1).rotation.x=Math.PI/2;const sk=P_(g,new THREE.SphereGeometry(.13,10,8),boneM,0,.72,-.04);for(const s of[-1,1])P_(sk,new THREE.SphereGeometry(.035,6,4),darkM,s*.045,.02,.11);for(const s of[-1,1]){P_(g,new THREE.CylinderGeometry(.025,.025,.45,6),boneM,s*.12,.08,.18).rotation.x=Math.PI/2;P_(g,new THREE.CylinderGeometry(.02,.02,.4,6),boneM,s*.2,.32,.05).rotation.x=.6}}},
  chains:{name:'Visící řetězy',hang:true,build(g){P_(g,new THREE.BoxGeometry(1.1,.06,.16),ironM,0,-.03);for(const x of[-.4,0,.4]){P_(g,new THREE.TorusGeometry(.05,.015,4,8),ironM,x,-.08,0);const n=6+((R()*4)|0);for(let i=0;i<n;i++){const l=P_(g,new THREE.TorusGeometry(.06,.015,4,8),ironM,x,-.16-i*.11,0);l.rotation.y=i%2?Math.PI/2:0}P_(g,new THREE.TorusGeometry(.12,.025,4,10),ironM,x,-.16-n*.11-.08,0)}}},
  rug:{name:'Koberec',build(g){P_(g,new THREE.BoxGeometry(2.2,.02,3.2),clothM,0,.01);P_(g,new THREE.BoxGeometry(1.8,.025,2.8),M({color:0xb08a3a,roughness:1}),0,.012);P_(g,new THREE.BoxGeometry(1.5,.03,2.5),clothM,0,.014)}},
  spikes:{name:'Bodcová past',hb:[.75,.75],build(g){P_(g,new THREE.BoxGeometry(1.6,.06,1.6),ironM,0,.03);for(let x=-.6;x<=.61;x+=.3)for(let z=-.6;z<=.61;z+=.3)P_(g,new THREE.ConeGeometry(.06,.45,6),ironM,x,.28,z);P_(g,new THREE.CircleGeometry(.4,12),bloodM,.3,.065,-.2).rotation.x=-Math.PI/2}},
  weapon_pile:{name:'Hromada zbraní',hb:[.6,.6],build(g){for(let i=0;i<6;i++){const sw=P_(g,new THREE.BoxGeometry(.07,1,.02),ironM,rr(-.4,.4),.08,rr(-.4,.4));sw.rotation.set(Math.PI/2,R()*3,0)}for(let i=0;i<2;i++)P_(g,new THREE.CylinderGeometry(.3,.3,.05,14),woodM,rr(-.3,.3),.1+i*.05,rr(-.3,.3)).rotation.x=rr(-.3,.3);P_(g,new THREE.SphereGeometry(.18,10,6,0,Math.PI*2,0,Math.PI/2),ironM,.35,.02,.3)}},
  roots:{name:'Kořeny a liány',hang:true,build(g){for(let i=0;i<7;i++){const h=rr(1.5,4),c=P_(g,new THREE.CylinderGeometry(.02,.06,h,5),M({color:0x4a3a22,roughness:1}),rr(-.8,.8),-h/2,rr(-.1,.1));c.rotation.z=rr(-.15,.15);if(R()<.6)P_(g,new THREE.PlaneGeometry(.25,.18),leafM,c.position.x,-h*rr(.3,.9),.05)}P_(g,new THREE.DodecahedronGeometry(.25),M({color:0x3a2e1c,roughness:1}),0,-.05,0).scale.set(3.5,.4,.8)}},
  ship_wheel:{name:'Kormidlo',hb:[.3,.3],build(g){P_(g,new THREE.BoxGeometry(.25,1,.25),darkWoodM,0,.5);const w=add(new THREE.Group(),0,1.25,.15,g);P_(w,new THREE.TorusGeometry(.5,.05,6,20),woodM);P_(w,new THREE.CylinderGeometry(.1,.1,.12,10),goldM).rotation.x=Math.PI/2;for(let i=0;i<8;i++){const a=i/8*Math.PI*2,s=P_(w,new THREE.CylinderGeometry(.025,.025,1.3,6),woodM);s.rotation.z=a}}},
  rope_coil:{name:'Smotané lano',hb:[.4,.4],build(g){for(let i=0;i<4;i++)P_(g,new THREE.TorusGeometry(.32-i*.04,.06,6,16),ropeM2,0,.06+i*.1,0).rotation.x=Math.PI/2}},
  map_stand:{name:'Mapa pokladu na stojanu',hb:[.4,.3],build(g){for(const x of[-.35,.35])P_(g,new THREE.CylinderGeometry(.03,.03,1.5,6),woodM,x,.75,.1).rotation.x=-.15;P_(g,new THREE.CylinderGeometry(.03,.03,1.5,6),woodM,0,.7,-.3).rotation.x=.35;const m=P_(g,new THREE.PlaneGeometry(.75,.55),paperM,0,1.25,.05);m.rotation.x=-.2;P_(g,new THREE.PlaneGeometry(.12,.12),bloodM,.15,1.2,.07).rotation.x=-.2}},
  rowboat:{name:'Loďka',hb:[.7,1.6],build(g){P_(g,new THREE.CylinderGeometry(.75,.45,3.2,10,1,true,Math.PI,Math.PI),darkWoodM,0,.42).rotation.x=Math.PI/2;for(const z of[-.6,.6])P_(g,new THREE.BoxGeometry(1.3,.06,.3),woodM,0,.4,z);const o=P_(g,new THREE.CylinderGeometry(.03,.03,2.2,6),woodM,.6,.55,0);o.rotation.set(Math.PI/2,0,.3)}},
  fishnet:{name:'Rybářská síť',build(g){const n=P_(g,new THREE.PlaneGeometry(2.4,2,8,6),M({color:0x8a7a5a,roughness:1,wireframe:true}),0,1.4);n.rotation.y=0;for(let i=0;i<3;i++)P_(g,new THREE.SphereGeometry(.07,8,6),M({color:0x3a7a9a,roughness:.3}),rr(-1,1),rr(.6,2),.02)}},
  stalagmite:{name:'Krápníky',hb:[.5,.5],build(g){for(let i=0;i<4;i++){const h=rr(.6,2.2);P_(g,new THREE.ConeGeometry(rr(.15,.32),h,7),stone(.3,.6),rr(-.4,.4),h/2,rr(-.4,.4))}}},
  mushroom_big:{name:'Obří svítící houba',hb:[.3,.3],build(g){const st_=new THREE.Mesh(stemG,stemM);st_.scale.set(.5,1.6,.5);st_.position.y=.8;g.add(st_);const cp=new THREE.Mesh(capG,shroomM);cp.scale.set(1.1,.6,1.1);cp.position.y=1.55;g.add(cp)}},
});
// ---------- dalších 12 věcí (8. 12. 2026): pasti, jeskyně, kámen, ozdoby ----------
const lavaM=M({color:0xff6a10,emissive:0xff4a00,emissiveIntensity:2.2,roughness:.5});
const waterM=M({color:0x2a5a6a,roughness:.05,metalness:.3,transparent:true,opacity:.8});
const mossM=M({color:0x3f6b2f,roughness:1});
const potM=[0x5aff7a,0xff5a7a,0x5ab0ff,0xffd84a].map(c=>M({color:c,emissive:c,emissiveIntensity:.6,roughness:.2,transparent:true,opacity:.85}));
Object.assign(PROPS,{
  saw_trap:{name:'Kotoučová past',hb:[.9,.2],build(g){P_(g,new THREE.BoxGeometry(2,.18,.4),stone(.6,.2),0,.09);P_(g,new THREE.BoxGeometry(1.8,.04,.08),darkM,0,.19);
    const saw=add(new THREE.Group(),.3,.42,0,g);saw.rotation.x=Math.PI/2;P_(saw,new THREE.CylinderGeometry(.42,.42,.03,20),ironM);
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2,t=P_(saw,new THREE.ConeGeometry(.06,.14,3),ironM,Math.cos(a)*.46,0,Math.sin(a)*.46);t.rotation.set(Math.PI/2,0,-a+Math.PI/2)}
    P_(saw,new THREE.CylinderGeometry(.08,.08,.06,10),darkM);P_(g,new THREE.BoxGeometry(.5,.02,.3),bloodM,-.4,.2,.05)}},
  pressure_plate:{name:'Nášlapná deska',build(g){P_(g,new THREE.BoxGeometry(1.1,.06,1.1),stone(.3,.3),0,.03);P_(g,new THREE.BoxGeometry(.9,.05,.9),M({color:0x6a6258,roughness:.9}),0,.07);
    for(let i=0;i<4;i++)P_(g,new THREE.BoxGeometry(.06,.02,.06),M({color:0xff4a3a,emissive:0xff2a1a,emissiveIntensity:1}),(i%2?.38:-.38),.1,(i<2?.38:-.38))}},
  pendulum:{name:'Kyvadlo s ostřím',hang:true,build(g){P_(g,new THREE.BoxGeometry(.5,.12,.5),ironM,0,-.06);const arm=add(new THREE.Group(),0,-.1,0,g);arm.rotation.z=.35;
    P_(arm,new THREE.CylinderGeometry(.03,.03,2.6,6),ironM,0,-1.3);const b=P_(arm,new THREE.CylinderGeometry(.7,.7,.04,20,1,false,Math.PI*.15,Math.PI*.7),ironM,0,-2.7);b.rotation.x=Math.PI/2;
    P_(arm,new THREE.BoxGeometry(.2,.2,.08),darkM,0,-2.55)}},
  lava_pool:{name:'Lávové jezírko',hb:[1.2,1],fire:[0,.25,0,.9],build(g){const l=P_(g,new THREE.CircleGeometry(1.25,18),lavaM,0,.03);l.rotation.x=-Math.PI/2;l.scale.set(1,.8,1);
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2;P_(g,new THREE.DodecahedronGeometry(rr(.16,.3)),stone(.3,.3),Math.cos(a)*1.3,.08,Math.sin(a)*1.05).rotation.set(R()*3,R()*3,0)}
    for(let i=0;i<3;i++)P_(g,new THREE.SphereGeometry(rr(.05,.1),8,6),lavaM,rr(-.6,.6),.06,rr(-.5,.5))}},
  puddle:{name:'Kaluž vody',build(g){const w=P_(g,new THREE.CircleGeometry(.9,16),waterM,0,.015);w.rotation.x=-Math.PI/2;w.scale.set(1.3,.8,1);
    const w2=P_(g,new THREE.CircleGeometry(.45,12),waterM,.8,.016,.4);w2.rotation.x=-Math.PI/2}},
  moss_rock:{name:'Kámen s mechem',hb:[.6,.6],build(g){P_(g,new THREE.DodecahedronGeometry(.6,0),stone(.4,.4),0,.4).scale.set(1.1,.7,.95);
    const m=P_(g,new THREE.DodecahedronGeometry(.62,0),mossM,0,.48);m.scale.set(1.05,.35,.9);for(let i=0;i<4;i++){const f=P_(g,new THREE.ConeGeometry(.05,.25,4),mossM,rr(-.4,.4),.8,rr(-.3,.3));f.rotation.z=rr(-.3,.3)}}},
  fountain:{name:'Kamenná fontánka',hb:[.8,.8],build(g){P_(g,new THREE.CylinderGeometry(.85,.9,.5,16),stone(1,.2),0,.25);const w=P_(g,new THREE.CircleGeometry(.75,16),waterM,0,.46);w.rotation.x=-Math.PI/2;
    P_(g,new THREE.CylinderGeometry(.12,.16,1,10),stone(.3,.5),0,.9);P_(g,new THREE.CylinderGeometry(.35,.1,.15,12),stone(.4,.2),0,1.45);P_(g,new THREE.SphereGeometry(.12,10,8),stone(.2,.2),0,1.6)}},
  gargoyle:{name:'Chrlič',hb:[.5,.5],build(g){P_(g,new THREE.BoxGeometry(1,1,1),stone(.4,.4),0,.5);const b=add(new THREE.Group(),0,1,0,g);
    P_(b,new THREE.BoxGeometry(.5,.55,.6),statueM,0,.35);const h=P_(b,new THREE.BoxGeometry(.38,.32,.4),statueM,0,.75,.18);for(const s of[-1,1]){P_(h,new THREE.ConeGeometry(.05,.22,4),statueM,s*.13,.22,-.05);P_(h,new THREE.SphereGeometry(.04,6,4),M({color:0xff3a2a,emissive:0xff2010,emissiveIntensity:1.5}),s*.09,.03,.2)}
    for(const s of[-1,1]){const w=P_(b,new THREE.BoxGeometry(.04,.6,.7),statueM,s*.34,.6,-.1);w.rotation.z=s*.5;P_(b,new THREE.BoxGeometry(.12,.35,.12),statueM,s*.18,.1,.25)}}},
  potion_table:{name:'Stůl s lektvary',hb:[.8,.5],build(g){P_(g,new THREE.BoxGeometry(1.6,.1,1),woodM,0,.85);for(const x of[-.7,.7])for(const z of[-.4,.4])P_(g,new THREE.BoxGeometry(.1,.8,.1),woodM,x,.4,z);
    for(let i=0;i<6;i++){const x=rr(-.65,.65),z=rr(-.35,.35),m=potM[i%4];P_(g,new THREE.SphereGeometry(.09,10,8),m,x,.99,z);P_(g,new THREE.CylinderGeometry(.03,.03,.12,8),m,x,1.12,z)}
    P_(g,new THREE.BoxGeometry(.4,.04,.3),paperM,.3,.92,.1).rotation.y=.3}},
  coffin:{name:'Rakev',hb:[.4,1],build(g){const sh=new THREE.Shape();sh.moveTo(0,-1);sh.lineTo(.32,-.9);sh.lineTo(.42,.45);sh.lineTo(.28,1);sh.lineTo(-.28,1);sh.lineTo(-.42,.45);sh.lineTo(-.32,-.9);sh.lineTo(0,-1);
    const geo=new THREE.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false});const c=P_(g,geo,darkWoodM,0,0);c.rotation.x=-Math.PI/2;
    const lid=P_(g,new THREE.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:false}),woodM,.15,.52,0);lid.rotation.set(-Math.PI/2,0,.12);
    const cr=M({color:0xc8a040,metalness:.6,roughness:.4});P_(g,new THREE.BoxGeometry(.06,.02,.5),cr,.15,.59,-.25);P_(g,new THREE.BoxGeometry(.3,.02,.06),cr,.15,.59,-.38)}},
  skull_pile:{name:'Hromada lebek',hb:[.6,.6],build(g){let n=0;for(const [r,y] of[[.5,.13],[.3,.36],[0,.58]])for(let i=0;i<(r?Math.round(r*16):1);i++){const a=i/(r*16||1)*Math.PI*2+y;
    const sk=P_(g,new THREE.SphereGeometry(.14,10,8),boneM,Math.cos(a)*r,y,Math.sin(a)*r);sk.rotation.y=a+Math.PI/2+rr(-.4,.4);for(const s of[-1,1])P_(sk,new THREE.SphereGeometry(.035,6,4),darkM,s*.05,.02,.12);n++}}},
  sword_stone:{name:'Meč v kameni',hb:[.6,.6],build(g){P_(g,new THREE.DodecahedronGeometry(.6,0),stone(.4,.4),0,.35).scale.set(1.2,.65,1);
    const bl=M({color:0xd8dde4,metalness:.9,roughness:.2});P_(g,new THREE.BoxGeometry(.09,1.1,.02),bl,0,1.05);P_(g,new THREE.BoxGeometry(.45,.07,.07),goldM,0,1.6);P_(g,new THREE.CylinderGeometry(.035,.035,.32,8),M({color:0x3a2416,roughness:1}),0,1.8);P_(g,new THREE.SphereGeometry(.06,8,6),goldM,0,1.98);
    const glow=P_(g,new THREE.SphereGeometry(.05,8,6),M({color:0x9ad8ff,emissive:0x5ab0ff,emissiveIntensity:2}),0,1.6,.05)}},
});

// ---------- 3D modely z Blenderu (tools/veci_blender.py) → models/veci/<id>.glb; načítají se až při použití ----------
const VECI={"bedna_lahvi":["Bedna s láhvemi",0.72,0.52],"bedna_piratu":["Pirátská bedna",1.09,0.73],"dalekohled":["Dalekohled na stojanu",0.52,0.99],"delove_koule":["Dělové koule",0.59,0.6],"erb_stit":["Štít se zkříženými meči",0.73,0.19],"globus":["Globus",0.54,0.54],"hrob_kriz":["Hrob s křížem",0.6,0.9],"hromada_zlata":["Hromada zlata",1.31,1.42],"kladka_lano":["Kladka s lanem",0.9,0.57],"kostky_stul":["Stolek s kostkami",0.78,0.8],"kostlivec_lezici":["Ležící kostlivec",1.44,1.06],"kostlivec_v_retezech":["Kostlivec v řetězech",1.0,0.39],"kreslo_kapitana":["Křeslo kapitána",0.61,0.58],"lahve_rumu":["Láhve rumu",0.37,0.45],"lebka_svicka":["Lebka se svíčkou",0.29,0.33],"lodni_lucerna":["Lodní lucerna",0.62,0.44],"lodni_okno":["Lodní okno",0.9,0.18],"lodni_zvon":["Lodní zvon",0.8,0.46],"obri_pavouk":["Obří pavouk",1.56,1.07],"papousek_bidlo":["Papoušek na bidle",0.5,0.5],"presypaci_hodiny":["Přesýpací hodiny",0.34,0.34],"pult_s_knihou":["Pult s knihou",0.55,0.39],"stojan_harpun":["Stojan s harpunami",0.9,0.35],"stojan_mecu":["Stojan s meči",1.0,0.3],"stul_s_mapou":["Stůl s mapou",1.4,0.9],"sud_prachu":["Sud střelného prachu",0.54,0.55],"sud_rumu":["Sud rumu na stojanu",1.02,0.68],"sud_vody_kbelik":["Sud vody s kbelíkem",0.97,0.68],"susene_ryby":["Sušené ryby",1.1,0.12],"truhla_otevrena":["Otevřená truhla s pokladem",0.82,0.73],"vitrina_mec":["Vitrína s mečem",0.94,0.44],"zlomeny_stozar":["Zlomený stožár",1.56,1.08],"kamen_stredni_1":["Střední kámen 1",1.4,1.36],"kamen_velky_1":["Velký kámen 1",2.01,2.67],"kamen_maly_1":["Malý kámen 1",0.34,0.35],"kamen_stredni_2":["Střední kámen 2",1.53,1.23],"kamen_velky_2":["Velký kámen 2",1.98,1.99],"kamen_velky_3":["Velký kámen 3",2.96,2.12],"kamen_velky_4":["Velký kámen 4",1.69,1.94],"kamen_velky_5":["Velký kámen 5",1.33,1.13],"kamen_stredni_3":["Střední kámen 3",1.71,1.6],"kamen_stredni_4":["Střední kámen 4",1.5,1.69],"kamen_stredni_5":["Střední kámen 5",1.65,1.44],"kamen_stredni_6":["Střední kámen 6",1.46,1.17],"kamen_maly_2":["Malý kámen 2",0.72,0.59],"kamen_maly_3":["Malý kámen 3",0.71,0.47],"kamen_maly_4":["Malý kámen 4",0.79,0.58],"kamen_maly_5":["Malý kámen 5",0.76,0.53],"kamen_maly_6":["Malý kámen 6",0.76,0.52],"kamen_maly_7":["Malý kámen 7",0.35,0.39],"kamen_maly_8":["Malý kámen 8",0.34,0.37],"kamen_runovy_1":["Runový kámen 1",0.27,0.29],"kamen_runovy_2":["Runový kámen 2",0.33,0.21],"kamen_runovy_3":["Runový kámen 3",0.28,0.22],"kamen_runovy_4":["Runový kámen 4",0.31,0.26],"kamen_runovy_5":["Runový kámen 5",0.32,0.28],"kamen_runovy_6":["Runový kámen 6",0.27,0.29],"kamen_runovy_7":["Runový kámen 7",0.29,0.29],"kamen_p1_1":["Kamenná deska 1",2.59,0.1],"kamen_p2_1":["Kamenná deska 2",2.41,0.2]};
const veciCache={};
const veciLoad=id=>veciCache[id]||(veciCache[id]=new Promise((ok,bad)=>{if(!THREE.GLTFLoader){bad(new Error('GLTFLoader chybí'));return}new THREE.GLTFLoader().load('models/veci/'+id+'.glb?v=1',g=>{g.scene.traverse(o=>{if(o.isMesh)o.userData.keep=true});ok(g.scene)},undefined,bad)}));
const veciPh=M({color:0x8a6a4a,transparent:true,opacity:.35,depthWrite:false});
for(const [id,[name,w,d]] of Object.entries(VECI))PROPS['v_'+id]={name,hb:[Math.max(.15,w/2),Math.max(.15,d/2)],glb:'models/veci/'+id+'.glb',build(g){
  const ph=P_(g,new THREE.BoxGeometry(w,.5,d),veciPh,0,.25);ph.userData.keep=true; // dokud se model nenačte
  veciLoad(id).then(sc=>{g.remove(ph);const m=sc.clone(true);g.add(m)}).catch(e=>console.warn('Model',id,'se nenačetl',e))}};
const CATS=[
  ['Bedny a poklady',['crate','crates','crate_open','barrel','barrels','sack','chest','chest_gold','gold','coin_bags','urn','amphora']],
  ['Nábytek',['table','chair','stool','bench','bed','shelf','bookshelf','wardrobe','rack','throne','cage','cauldron','potion_table']],
  ['Kámen',['pillar','pillar_broken','wall','arch','rubble','boulder','gate','sarcophagus','tombstone','statue','gargoyle','obelisk','altar','well','fountain']],
  ['Světlo',['torch','lantern','brazier','campfire','candles','candelabra','chandelier','crystal','mushrooms','mushroom_big']],
  ['Ozdoby',['banner','rug','bones','skull_pile','skeleton_sit','skullpole','coffin','sword_stone','web','chains','roots','weapon_pile']],
  ['Pasti',['spikes','saw_trap','pendulum','pressure_plate']],
  ['Piráti',['cannon','anchor','ship_wheel','rope_coil','map_stand','rowboat','fishnet']],
  ['Jeskyně',['stalagmite','moss_rock','puddle','lava_pool']],
  ['3D modely (Blender)',Object.keys(VECI).filter(k=>!k.startsWith('kamen_')).map(k=>'v_'+k)],
  ['Kameny (3D)',Object.keys(VECI).filter(k=>k.startsWith('kamen_')).map(k=>'v_'+k)]
];
function build(t,sd){const P=PROPS[t];if(!P)return null;seed=(sd|0)||7;const g=new THREE.Group();P.build(g);
  if(P.fire){const [fx,fy,fz,fs]=P.fire;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameT,color:0xff9a40,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.set(fs,fs*1.3,1);s.position.set(fx,fy+fs*.35,fz);g.add(s)}
  return g}
return {PROPS,CATS,build};
};
})();
