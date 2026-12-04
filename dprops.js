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
const CATS=[
  ['Bedny a poklady',['crate','crates','barrel','sack','chest','gold']],
  ['Nábytek',['table','stool','shelf','rack','cage']],
  ['Kámen',['pillar','wall','rubble','gate','sarcophagus','statue']],
  ['Světlo',['torch','brazier','candles','mushrooms']],
  ['Ozdoby',['banner','bones','skullpole','web']],
  ['Piráti',['cannon','anchor']]
];
function build(t,sd){const P=PROPS[t];if(!P)return null;seed=(sd|0)||7;const g=new THREE.Group();P.build(g);
  if(P.fire){const [fx,fy,fz,fs]=P.fire;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameT,color:0xff9a40,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.set(fs,fs*1.3,1);s.position.set(fx,fy+fs*.35,fz);g.add(s)}
  return g}
return {PROPS,CATS,build};
};
})();
