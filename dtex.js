/* Textury stěn dungeonů – sdílené pro editor.html, hrobka.html a později načítač dungeonů ve hře.
   DTex(THREE) vrací:
     LIST  – {klíč:{n:název,tint:barva}} v pořadí pro výběr
     canvas(klíč) – kreslený obrázek 512×512 (navazuje na sebe, 1 opakování = 4 m stěny)
     tex(klíč,rx,ry) – CanvasTexture (sRGB, opakování)
     mat(klíč) – MeshStandardMaterial s texturou a reliéfem (sdílený, pro stěny s UV podle polohy ve světě)
     worldUV(geo,ox,oy,oz,S) – přepočítá UV kvádru podle polohy ve světě (S = metrů na 1 opakování)
     FLIST, fcanvas(klíč), fmat(klíč) – totéž pro podlahy (pole ft u místnosti a dungeonu)
*/
function DTex(THREE){
  const LIST={
    cedic:{n:'Čedič s mořskou solí',tint:0xffffff},
    piskovec:{n:'Mořský pískovec',tint:0xffffff},
    prkna:{n:'Lodní prkna',tint:0xffffff},
    skala:{n:'Jeskynní skála s řasami',tint:0xffffff},
    cihly:{n:'Kamenné cihly (Krypta)',tint:0xbdb5a8},
    magma:{n:'Sopečná skála s lávou (svítí)',tint:0xffffff}
  };
  const rng=seed=>{let s=seed|0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
  // kreslí se v souřadnicích 256×256 (plátno 512 je zvětšené 2×); wrap() nakreslí věc i přes okraje, aby textura navazovala
  const wrap=(x,w,h,fn)=>{for(const dx of[-w,0,w])for(const dy of[-h,0,h]){x.save();x.translate(dx,dy);fn();x.restore()}};
  const speck=(x,w,h,R,n,cols,a)=>{for(let i=0;i<n;i++){x.fillStyle=cols[i%cols.length];x.globalAlpha=a*(.4+R()*.6);x.fillRect(R()*w,R()*h,1+R()*2,1+R()*2)}x.globalAlpha=1};
  // řada kvádrů, která navazuje vlevo i vpravo
  const row=(w,off,min,max,R,fn)=>{let bx=off;while(bx<off+w){const bw=min+R()*(max-min);fn(bx,bw);fn(bx-w,bw);bx+=bw}};
  const DRAW={
    cedic(x,w,h,R){
      const rr=(a,b)=>a+R()*(b-a);x.fillStyle='#121314';x.fillRect(0,0,w,h);const rows=4,bh=h/rows;
      for(let r=0;r<rows;r++)row(w,r%2?rr(30,50):rr(0,15),70,110,R,(bx,bw)=>{
        x.fillStyle=`hsl(${rr(200,220)},${rr(5,10)}%,${rr(15,22)}%)`;x.fillRect(bx+3,r*bh+3,bw-6,bh-6);
        x.fillStyle='rgba(255,255,255,.05)';x.fillRect(bx+3,r*bh+3,bw-6,4)});
      speck(x,w,h,R,1200,['#05060a','#3a4048'],.6);
      for(let i=0;i<22;i++){const sx=R()*w,sy=R()*h,l=rr(10,50),d=rr(1.5,3.5);wrap(x,w,h,()=>{x.fillStyle='rgba(235,240,235,.35)';x.fillRect(sx,sy,2,l);x.fillStyle='rgba(240,245,240,.5)';x.beginPath();x.arc(sx+1,sy,d,0,7);x.fill()})}
      for(let r=0;r<rows;r++)for(let i=0;i<30;i++){x.fillStyle='rgba(230,235,228,.45)';x.fillRect(R()*w,r*bh-2+rr(-2,2)+(r?0:h),rr(2,6),rr(1,3))}
      for(let i=0;i<8;i++){const ex=R()*w,ey=rr(h*.6,h),a=rr(8,20),b=rr(3,7);wrap(x,w,h,()=>{x.fillStyle='rgba(40,110,70,.35)';x.beginPath();x.ellipse(ex,ey,a,b,0,0,7);x.fill()})}
    },
    piskovec(x,w,h,R){
      const rr=(a,b)=>a+R()*(b-a);x.fillStyle='#8c7a5c';x.fillRect(0,0,w,h);const rows=5,bh=h/rows;
      for(let r=0;r<rows;r++)row(w,r%2?rr(25,40):rr(0,10),55,85,R,(cx,bw)=>{
        x.fillStyle=`hsl(${rr(36,44)},${rr(28,38)}%,${rr(58,68)}%)`;x.fillRect(cx+2,r*bh+2,bw-4,bh-4);
        for(let k=0;k<3;k++){x.strokeStyle='rgba(120,95,60,.35)';x.beginPath();const yy=r*bh+rr(6,bh-6);x.moveTo(cx+3,yy);x.lineTo(cx+bw-3,yy+rr(-2,2));x.stroke()}});
      speck(x,w,h,R,900,['#5c4a30','#f3ead2'],.5);
      for(let i=0;i<6;i++){const sx=R()*w,sy=R()*h,sr=rr(4,7);wrap(x,w,h,()=>{x.fillStyle='#efe3c7';x.beginPath();x.arc(sx,sy,sr,Math.PI,0);x.fill();x.strokeStyle='#a08a66';for(let k=-2;k<=2;k++){x.beginPath();x.moveTo(sx,sy);x.lineTo(sx+k*sr/2.4,sy-sr);x.stroke()}})}
      for(let i=0;i<5;i++){const sx=R()*w,sy=R()*h*.5,l=rr(30,90),ww=rr(2,4);wrap(x,w,h,()=>{x.fillStyle='rgba(255,255,245,.18)';x.fillRect(sx,sy,ww,l)})}
    },
    prkna(x,w,h,R){
      const rr=(a,b)=>a+R()*(b-a);const n=6,pw=h/n;
      for(let i=0;i<n;i++){x.fillStyle=`hsl(${rr(22,28)},${rr(30,40)}%,${rr(17,24)}%)`;x.fillRect(0,i*pw,w,pw);
        for(let k=0;k<14;k++){x.strokeStyle=R()>.5?'rgba(15,8,3,.45)':'rgba(90,60,35,.45)';x.lineWidth=rr(.5,1.5);x.beginPath();const yy=i*pw+rr(2,pw-2),e=rr(-2,2);x.moveTo(0,yy);x.bezierCurveTo(w*.3,yy+rr(-3,3),w*.6,yy+rr(-3,3),w,yy);x.stroke()}
        x.fillStyle='rgba(0,0,0,.6)';x.fillRect(0,i*pw,w,2);const off=i%2?w*.55:w*.2;x.fillRect(off,i*pw,2,pw);
        for(const yy of[i*pw+6,i*pw+pw-7])for(const xx of[off-6,off+8]){x.fillStyle='#8a6a4a';x.fillRect(xx-1,yy+2,2,rr(4,12));x.fillStyle='#3a3a3a';x.beginPath();x.arc(xx,yy,2.2,0,7);x.fill()}}
      speck(x,w,h,R,300,['#0a0503'],.4);
    },
    skala(x,w,h,R){
      const rr=(a,b)=>a+R()*(b-a);x.fillStyle='#3d4440';x.fillRect(0,0,w,h);
      for(let i=0;i<140;i++){const col=`hsl(${rr(140,170)},${rr(4,12)}%,${rr(18,36)}%)`,cx=R()*w,cy=R()*h,r=rr(8,28),pts=[];for(let a=0;a<7;a++){const an=a/7*Math.PI*2,q=r*rr(.6,1);pts.push([Math.cos(an)*q,Math.sin(an)*q])}
        wrap(x,w,h,()=>{x.fillStyle=col;x.beginPath();for(const [px,py] of pts)x.lineTo(cx+px,cy+py);x.fill()})}
      for(let i=0;i<12;i++){const lw=rr(1,2.5),pts=[[R()*w,R()*h]];for(let k=0;k<5;k++){const p=pts[pts.length-1];pts.push([p[0]+rr(-25,25),p[1]+rr(-25,25)])}
        wrap(x,w,h,()=>{x.strokeStyle='rgba(10,14,12,.7)';x.lineWidth=lw;x.beginPath();for(const [px,py] of pts)x.lineTo(px,py);x.stroke()})}
      for(let i=0;i<18;i++){const col=`rgba(${rr(40,70)|0},${rr(110,150)|0},${rr(60,80)|0},${rr(.35,.6)})`,ex=R()*w,ey=rr(h*.4,h),a=rr(10,30),b=rr(4,10),ro=rr(0,3);wrap(x,w,h,()=>{x.fillStyle=col;x.beginPath();x.ellipse(ex,ey,a,b,ro,0,7);x.fill()})}
      for(let i=0;i<10;i++){const sx=R()*w,sy=R()*h,l=rr(20,70);wrap(x,w,h,()=>{x.fillStyle='rgba(200,240,230,.12)';x.fillRect(sx,sy,1.5,l)})}
      speck(x,w,h,R,600,['#111','#7a8a80'],.5);
    },
    magma(x,w,h,R){ // černá sopečná skála, mezi kvádry žhnoucí lávové praskliny (svítí přes emissiveMap)
      const rr=(a,b)=>a+R()*(b-a);x.fillStyle='#ff5a0a';x.fillRect(0,0,w,h);const rows=4,bh=h/rows;
      for(let r=0;r<rows;r++)row(w,r%2?rr(28,48):rr(0,14),60,100,R,(bx,bw)=>{
        const g=x.createLinearGradient(0,r*bh,0,r*bh+bh);g.addColorStop(0,`hsl(${rr(10,20)},${rr(8,14)}%,${rr(9,13)}%)`);g.addColorStop(1,`hsl(${rr(5,15)},${rr(10,18)}%,${rr(5,8)}%)`);
        x.fillStyle=g;x.fillRect(bx+2.5,r*bh+2.5,bw-5,bh-5);x.fillStyle='rgba(255,255,255,.04)';x.fillRect(bx+2.5,r*bh+2.5,bw-5,3);
        x.fillStyle='rgba(255,90,10,.35)';x.fillRect(bx+2.5,r*bh+bh-6,bw-5,3)});
      for(let i=0;i<16;i++){const pts=[[R()*w,R()*h]];for(let k=0;k<6;k++){const p=pts[pts.length-1];pts.push([p[0]+rr(-18,18),p[1]+rr(4,20)])}
        const lw=rr(1,2.6);wrap(x,w,h,()=>{x.strokeStyle='rgba(255,140,30,.95)';x.lineWidth=lw;x.beginPath();for(const [px,py] of pts)x.lineTo(px,py);x.stroke();
          x.strokeStyle='rgba(255,230,120,.8)';x.lineWidth=lw*.4;x.beginPath();for(const [px,py] of pts)x.lineTo(px,py);x.stroke()})}
      speck(x,w,h,R,900,['#000','#3a2a24'],.55);speck(x,w,h,R,120,['#ffb040'],.7);
    },
    cihly(x,w,h,R){ // stejné jako v Kryptě
      const rr=(a,b)=>a+R()*(b-a);x.fillStyle='#120f0c';x.fillRect(0,0,w,h);
      for(let r=0;r<8;r++)row(w,r%2?24:0,36,54,R,(bx,bw)=>{x.fillStyle=`hsl(${rr(25,40)},8%,${rr(16,30)}%)`;x.fillRect(bx+1.5,r*32+1.5,bw-3,13);x.fillStyle='rgba(255,255,255,.05)';x.fillRect(bx+1.5,r*32+1.5,bw-3,2)});
      for(let r=0;r<8;r++)row(w,r%2?0:24,36,54,R,(bx,bw)=>{x.fillStyle=`hsl(${rr(25,40)},8%,${rr(16,30)}%)`;x.fillRect(bx+1.5,r*32+17.5,bw-3,13)});
      for(let i=0;i<45;i++){x.fillStyle=`rgba(70,110,50,${rr(.1,.3)})`;x.fillRect(R()*w,R()*h,rr(1.5,4),rr(10,45))}
    }
  };
  const cc={},tc={},mc={};
  function canvas(k){
    if(!DRAW[k])k='cihly';if(cc[k])return cc[k];
    const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.scale(2,2);
    let seed=0;for(const ch of k)seed=seed*31+ch.charCodeAt(0)|0;DRAW[k](x,256,256,rng(seed));return cc[k]=c;
  }
  function tex(k,rx=1,ry=1){
    const key=k+'|'+rx+'|'+ry;if(tc[key])return tc[key];
    const t=new THREE.CanvasTexture(canvas(k));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return tc[key]=t;
  }
  function mat(k){
    if(SH.has(k))return fmat(k);
    if(!DRAW[k])k='cihly';if(mc[k])return mc[k];const t=tex(k);
    const o={map:t,bumpMap:t,bumpScale:k==='prkna'?.03:.05,roughness:k==='cedic'?.8:.95,color:LIST[k].tint};
    if(k==='magma'){o.emissive=new THREE.Color(0xff6a1a);o.emissiveMap=t;o.emissiveIntensity=.55;o.roughness=.85}
    return mc[k]=new THREE.MeshStandardMaterial(o);
  }
  function worldUV(geo,ox,oy,oz,S=4){
    const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++){const x=p.getX(i)+ox,y=p.getY(i)+oy,z=p.getZ(i)+oz,ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));
      if(ax>.5)uv.setXY(i,z/S,y/S);else if(ay>.5)uv.setXY(i,x/S,z/S);else uv.setXY(i,x/S,y/S)}
    uv.needsUpdate=true;
  }

  // ---------- podlahy (5. 12. 2026): FLIST, fcanvas(k), fmat(k) – 1 opakování = 4 m, UV podle polohy ve světě (worldUV) ----------
  const FLIST={
    dlazba:{n:'Kočičí hlavy (Krypta)'},desky:{n:'Kamenné desky'},prkna_p:{n:'Dřevěná podlaha'},dlazdice:{n:'Zdobené dlaždice'},
    mramor:{n:'Mramorová šachovnice'},hlina:{n:'Udusaná hlína'},pisek:{n:'Písek'},mech:{n:'Mech a tráva'},led:{n:'Led'},lava:{n:'Lávová skála (svítí)'}
  };
  const FDRAW={
    dlazba(x,w,h,R){x.fillStyle='#17140f';x.fillRect(0,0,w,h);
      for(let i=0;i<150;i++){const cx=R()*w,cy=R()*h,rx=8+R()*8,ry=7+R()*6,a=R()*3,l=18+R()*16;
        wrap(x,w,h,()=>{x.translate(cx,cy);x.rotate(a);const g=x.createRadialGradient(-rx*.3,-ry*.3,1,0,0,rx);g.addColorStop(0,`hsl(32,9%,${l+10}%)`);g.addColorStop(1,`hsl(30,10%,${l-8}%)`);x.fillStyle=g;x.beginPath();x.ellipse(0,0,rx,ry,0,0,7);x.fill()})}
      speck(x,w,h,R,500,['#4a6a35','#2a2520'],.25)},
    desky(x,w,h,R){x.fillStyle='#211d19';x.fillRect(0,0,w,h);
      for(let row=0;row<4;row++){let px=R()*60;const y0=row*64;while(px<w+60){const sw=48+R()*62,l=26+R()*14,sx=px,sh=R()*.02;
        wrap(x,w,h,()=>{x.fillStyle=`hsl(${28+R()*10},7%,${l}%)`;x.fillRect(sx+2,y0+2,sw-4,60);x.fillStyle='rgba(255,255,255,.05)';x.fillRect(sx+2,y0+2,sw-4,3);
          x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1;if(R()<.4){x.beginPath();x.moveTo(sx+R()*sw,y0+3);x.lineTo(sx+R()*sw,y0+30+R()*28);x.lineTo(sx+R()*sw,y0+60);x.stroke()}});px+=sw}}
      speck(x,w,h,R,600,['#000','#6b6458'],.2)},
    prkna_p(x,w,h,R){x.fillStyle='#120b06';x.fillRect(0,0,w,h);
      for(let row=0;row<8;row++){let px=-R()*80;const y0=row*32;while(px<w){const len=70+R()*110,l=20+R()*12,hu=24+R()*8,sx=px;
        wrap(x,w,h,()=>{x.fillStyle=`hsl(${hu},38%,${l}%)`;x.fillRect(sx+1,y0+1,len-2,30);x.strokeStyle='rgba(0,0,0,.25)';
          for(let k=0;k<5;k++){const yy=y0+4+R()*24;x.beginPath();x.moveTo(sx,yy);x.bezierCurveTo(sx+len*.3,yy+R()*4-2,sx+len*.7,yy+R()*4-2,sx+len,yy);x.stroke()}
          x.fillStyle='#2a2a2a';for(const nx of[sx+5,sx+len-7])for(const ny of[y0+7,y0+24])x.fillRect(nx,ny,2,2)});px+=len}}},
    dlazdice(x,w,h,R){for(let i=0;i<8;i++)for(let j=0;j<8;j++){const l=24+R()*8;x.fillStyle=`hsl(${14+R()*8},45%,${l}%)`;x.fillRect(i*32+1,j*32+1,30,30);
        if((i+j)%2===0){x.fillStyle='#c8a24a';x.beginPath();x.moveTo(i*32+16,j*32+6);x.lineTo(i*32+26,j*32+16);x.lineTo(i*32+16,j*32+26);x.lineTo(i*32+6,j*32+16);x.fill();x.fillStyle='#2a4a6a';x.fillRect(i*32+13,j*32+13,6,6)}}
      x.fillStyle='#1a120c';for(let i=0;i<=8;i++){x.fillRect(i*32-1,0,2,h);x.fillRect(0,i*32-1,w,2)}speck(x,w,h,R,300,['#000'],.2)},
    mramor(x,w,h,R){for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#2e2d33':'#e4dfd4';x.fillRect(i*64,j*64,64,64)}
      x.lineWidth=1;for(let k=0;k<26;k++){const sx=R()*w,sy=R()*h;x.strokeStyle=`rgba(${R()<.5?'120,115,125':'200,195,205'},${.25+R()*.3})`;
        wrap(x,w,h,()=>{x.beginPath();x.moveTo(sx,sy);x.bezierCurveTo(sx+R()*80-40,sy+R()*80-40,sx+R()*80-40,sy+R()*80-40,sx+R()*120-60,sy+R()*120-60);x.stroke()})}
      x.fillStyle='rgba(0,0,0,.35)';for(let i=0;i<=4;i++){x.fillRect(i*64-1,0,2,h);x.fillRect(0,i*64-1,w,2)}},
    hlina(x,w,h,R){x.fillStyle='#4a3a2a';x.fillRect(0,0,w,h);
      for(let i=0;i<90;i++){const cx=R()*w,cy=R()*h,r=6+R()*22,l=18+R()*14;wrap(x,w,h,()=>{x.fillStyle=`hsla(28,30%,${l}%,.35)`;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()})}
      for(let i=0;i<70;i++){const cx=R()*w,cy=R()*h,r=1.5+R()*3;x.fillStyle=`hsl(30,6%,${30+R()*25}%)`;x.beginPath();x.ellipse(cx,cy,r,r*.7,R()*3,0,7);x.fill()}
      speck(x,w,h,R,800,['#2a1e14','#6a5640'],.35)},
    pisek(x,w,h,R){x.fillStyle='#b8965e';x.fillRect(0,0,w,h);
      for(let k=0;k<18;k++){const y0=k*14.2+R()*4;x.strokeStyle=k%2?'rgba(255,240,200,.18)':'rgba(90,60,25,.18)';x.lineWidth=3;x.beginPath();
        for(let px=0;px<=w;px+=8){const yy=y0+Math.sin(px/w*Math.PI*4+k)*4;px?x.lineTo(px,yy):x.moveTo(px,yy)}x.stroke()}
      speck(x,w,h,R,1500,['#7a5a30','#f0dcaa','#5a4a3a'],.4)},
    mech(x,w,h,R){x.fillStyle='#24381c';x.fillRect(0,0,w,h);
      for(let i=0;i<40;i++){const cx=R()*w,cy=R()*h,r=8+R()*20;wrap(x,w,h,()=>{x.fillStyle=`hsla(${80+R()*30},35%,${14+R()*12}%,.5)`;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()})}
      x.lineWidth=1;for(let i=0;i<1400;i++){const px=R()*w,py=R()*h,l=R()*5+2;x.strokeStyle=`hsl(${85+R()*35},${40+R()*25}%,${18+R()*22}%)`;x.beginPath();x.moveTo(px,py);x.lineTo(px+R()*2-1,py-l);x.stroke()}
      for(let i=0;i<25;i++){x.fillStyle='#3a2e20';x.beginPath();x.ellipse(R()*w,R()*h,3+R()*6,2+R()*4,R()*3,0,7);x.fill()}},
    led(x,w,h,R){const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#8ec8e0');g.addColorStop(1,'#bfe6f4');x.fillStyle=g;x.fillRect(0,0,w,h);
      for(let i=0;i<30;i++){const cx=R()*w,cy=R()*h,r=10+R()*30;wrap(x,w,h,()=>{x.fillStyle=`rgba(255,255,255,${.06+R()*.1})`;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()})}
      x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=1;for(let k=0;k<14;k++){let px=R()*w,py=R()*h;x.beginPath();x.moveTo(px,py);for(let j=0;j<5;j++){px+=R()*40-20;py+=R()*40-20;x.lineTo(px,py)}x.stroke()}
      speck(x,w,h,R,300,['#ffffff','#5a9ab8'],.35)},
    lava(x,w,h,R){x.fillStyle='#ff6a10';x.fillRect(0,0,w,h);
      for(let i=0;i<60;i++){const cx=R()*w,cy=R()*h,r=12+R()*18,l=7+R()*8;wrap(x,w,h,()=>{x.fillStyle=`hsl(15,12%,${l}%)`;x.beginPath();for(let k=0;k<7;k++){const a=k/7*Math.PI*2,rr=r*(.75+R()*.35);k?x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr):x.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath();x.fill()})}
      speck(x,w,h,R,400,['#ffd060','#2a1a14'],.35)}
  };

  // ---------- 10 materiálů pro stěny i podlahy (5. 12. 2026, podle předlohy od uživatele) ----------
  const SH_LIST={dub:'Dubová prkna',beton:'Leštěný beton',terakota:'Terakotové dlaždice',vinyl:'Šedá prkna (vinyl)',carrara:'Carrarský mramor',
    mozaika:'Skleněná mozaika',terazzo:'Terazzo',koberec:'Bouclé koberec',korek:'Korek',bridlice:'Břidlice'};
  const SH=new Set(Object.keys(SH_LIST));
  Object.assign(FDRAW,{
    dub(x,w,h,R){x.fillStyle='#2a1a0c';x.fillRect(0,0,w,h);
      for(let row=0;row<4;row++){let px=-R()*120;const y0=row*64;while(px<w){const len=110+R()*150,l=36+R()*10,sx=px;
        wrap(x,w,h,()=>{x.fillStyle=`hsl(${30+R()*6},${42+R()*10}%,${l}%)`;x.fillRect(sx+1,y0+1,len-2,62);x.strokeStyle='rgba(70,40,15,.28)';x.lineWidth=1;
          for(let k=0;k<9;k++){const yy=y0+4+R()*56;x.beginPath();x.moveTo(sx,yy);x.bezierCurveTo(sx+len*.3,yy+R()*6-3,sx+len*.7,yy+R()*6-3,sx+len,yy+R()*4-2);x.stroke()}
          if(R()<.6){const kx=sx+20+R()*(len-40),ky=y0+12+R()*40;x.fillStyle='rgba(60,32,12,.75)';x.beginPath();x.ellipse(kx,ky,5,3.5,0,0,7);x.fill();x.strokeStyle='rgba(60,32,12,.35)';for(const r of[8,12]){x.beginPath();x.ellipse(kx,ky,r,r*.55,0,0,7);x.stroke()}}});px+=len}}},
    beton(x,w,h,R){x.fillStyle='#8c8b88';x.fillRect(0,0,w,h);
      for(let i=0;i<60;i++){const cx=R()*w,cy=R()*h,r=15+R()*45;wrap(x,w,h,()=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);const v=R()<.5?255:40;g.addColorStop(0,`rgba(${v},${v},${v},${.04+R()*.05})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)})}
      speck(x,w,h,R,900,['#4a4a48','#b5b4b0'],.35)},
    terakota(x,w,h,R){x.fillStyle='#b9aea2';x.fillRect(0,0,w,h);
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){const tx=i*64+4,ty=j*64+4,hu=12+R()*10,sa=40+R()*15,l=46+R()*12;
        x.fillStyle=`hsl(${hu},${sa}%,${l}%)`;x.beginPath();x.roundRect?x.roundRect(tx,ty,56,56,6):x.rect(tx,ty,56,56);x.fill();
        for(let k=0;k<14;k++){x.fillStyle=`hsla(${hu+R()*10-5},${sa}%,${l+R()*14-7}%,.35)`;x.beginPath();x.arc(tx+4+R()*48,ty+4+R()*48,3+R()*9,0,7);x.fill()}
        x.fillStyle='rgba(255,255,255,.08)';x.fillRect(tx+3,ty+3,50,4)}},
    vinyl(x,w,h,R){for(let i=0;i<4;i++){const l=44+R()*12;x.fillStyle=`hsl(30,4%,${l}%)`;x.fillRect(i*64,0,64,h);
        x.strokeStyle='rgba(40,40,40,.22)';x.lineWidth=1;for(let k=0;k<22;k++){const sx=i*64+2+R()*60;x.beginPath();x.moveTo(sx,0);x.bezierCurveTo(sx+R()*4-2,h*.3,sx+R()*4-2,h*.7,sx,h);x.stroke()}
        x.strokeStyle='rgba(255,255,255,.1)';for(let k=0;k<8;k++){const sx=i*64+R()*64;x.beginPath();x.moveTo(sx,0);x.lineTo(sx,h);x.stroke()}
        x.fillStyle='rgba(20,20,20,.55)';x.fillRect(i*64,0,1.5,h);const cut=R()*h;x.fillRect(i*64,cut,64,1.5)}},
    carrara(x,w,h,R){x.fillStyle='#ebe9e4';x.fillRect(0,0,w,h);
      for(let i=0;i<25;i++){const cx=R()*w,cy=R()*h,r=20+R()*40;wrap(x,w,h,()=>{x.fillStyle=`rgba(200,198,195,${.08+R()*.08})`;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()})}
      for(let k=0;k<9;k++){let px=R()*w,py=R()*h;const a=R()*Math.PI*2,lw=.6+R()*1.6;x.strokeStyle=`rgba(${120+R()*40|0},${120+R()*40|0},${125+R()*40|0},${.35+R()*.3})`;x.lineWidth=lw;
        wrap(x,w,h,()=>{x.beginPath();x.moveTo(px,py);let qx=px,qy=py;for(let j=0;j<7;j++){qx+=Math.cos(a+R()-.5)*22;qy+=Math.sin(a+R()-.5)*22;x.lineTo(qx,qy);if(R()<.3){x.moveTo(qx,qy);x.lineTo(qx+R()*20-10,qy+R()*20-10);x.moveTo(qx,qy)}}x.stroke()})}},
    mozaika(x,w,h,R){x.fillStyle='#d6dde2';x.fillRect(0,0,w,h);
      for(let i=0;i<16;i++)for(let j=0;j<16;j++){const tx=i*16+1,ty=j*16+1,l=62+R()*28,hu=200+R()*20;const g=x.createLinearGradient(tx,ty,tx+14,ty+14);
        g.addColorStop(0,`hsl(${hu},${20+R()*25}%,${l}%)`);g.addColorStop(.5,`hsl(${hu},${10+R()*20}%,${Math.min(96,l+15)}%)`);g.addColorStop(1,`hsl(${hu},${25+R()*20}%,${l-12}%)`);
        x.fillStyle=g;x.fillRect(tx,ty,14,14);if(R()<.5){x.fillStyle='rgba(255,255,255,.55)';x.fillRect(tx+2,ty+2,5,2)}}},
    terazzo(x,w,h,R){x.fillStyle='#2c2c2f';x.fillRect(0,0,w,h);const cols=['#e8e4dc','#c9c4bb','#9a9792','#6b6a68','#b5452e','#d9803a','#5a8a8a','#f2efe8'];
      for(let i=0;i<520;i++){const cx=R()*w,cy=R()*h,r=1.5+R()*5,c=cols[(R()*cols.length)|0];wrap(x,w,h,()=>{x.fillStyle=c;x.beginPath();const n=5+((R()*3)|0);for(let k=0;k<n;k++){const a=k/n*Math.PI*2,rr=r*(.6+R()*.5);k?x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr):x.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath();x.fill()})}},
    koberec(x,w,h,R){x.fillStyle='#a8977a';x.fillRect(0,0,w,h);x.lineWidth=1.6;
      for(let j=0;j<64;j++)for(let i=0;i<64;i++){const cx=i*4+(j%2)*2,cy=j*4,l=55+R()*18;x.strokeStyle=`hsl(36,${18+R()*10}%,${l}%)`;x.beginPath();x.arc(cx,cy,1.8,Math.PI,0);x.stroke()}
      speck(x,w,h,R,600,['#6a5a44','#e6dccb'],.3)},
    korek(x,w,h,R){x.fillStyle='#b98450';x.fillRect(0,0,w,h);
      for(let i=0;i<2600;i++){const cx=R()*w,cy=R()*h,r=.6+R()*2.4;x.fillStyle=`hsl(${26+R()*10},${45+R()*20}%,${30+R()*35}%)`;x.beginPath();x.ellipse(cx,cy,r,r*(.5+R()*.5),R()*3,0,7);x.fill()}},
    bridlice(x,w,h,R){x.fillStyle='#16181a';x.fillRect(0,0,w,h);
      for(let i=0;i<2;i++)for(let j=0;j<2;j++){const tx=i*128+2,ty=j*128+2,l=20+R()*7;x.fillStyle=`hsl(210,6%,${l}%)`;x.fillRect(tx,ty,124,124);
        for(let k=0;k<26;k++){const yy=ty+R()*124,xx=tx+R()*60;x.fillStyle=`rgba(${R()<.5?'255,255,255':'0,0,0'},${.05+R()*.08})`;x.beginPath();x.moveTo(xx,yy);x.lineTo(xx+30+R()*60,yy+R()*10-5);x.lineTo(xx+20+R()*60,yy+6+R()*10);x.lineTo(xx-5,yy+4);x.closePath();x.fill()}
        x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=1;for(let k=0;k<6;k++){const yy=ty+R()*124;x.beginPath();x.moveTo(tx,yy);x.lineTo(tx+124,yy+R()*16-8);x.stroke()}}}
  });
  for(const k of SH){FLIST[k]={n:SH_LIST[k]};LIST[k]={n:SH_LIST[k],tint:0xffffff};DRAW[k]=FDRAW[k]}
  const SH_ROUGH={carrara:.3,mozaika:.12,beton:.55,vinyl:.7,terazzo:.45};
  const fcc={},fmc={};
  function fcanvas(k){if(!FDRAW[k])k='dlazba';if(fcc[k])return fcc[k];const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.scale(2,2);
    let seed=7;for(const ch of k)seed=seed*31+ch.charCodeAt(0)|0;FDRAW[k](x,256,256,rng(seed));return fcc[k]=c}
  function fmat(k){if(!FDRAW[k])k='dlazba';if(fmc[k])return fmc[k];const t=new THREE.CanvasTexture(fcanvas(k));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
    const o={map:t,bumpMap:t,bumpScale:k==='mramor'||k==='led'?.01:.05,roughness:k==='led'?.25:k==='mramor'?.4:.92};
    if(SH_ROUGH[k]!==undefined)o.roughness=SH_ROUGH[k];if(k==='mozaika'){o.metalness=.25;o.bumpScale=.02}if(k==='koberec')o.bumpScale=.08;
    if(k==='led')o.metalness=.1;if(k==='lava'){o.emissive=new THREE.Color(0xff7a20);o.emissiveMap=t;o.emissiveIntensity=.9}
    return fmc[k]=new THREE.MeshStandardMaterial(o)}
  return {LIST,canvas,tex,mat,worldUV,FLIST,fcanvas,fmat};
}
if(typeof module!=='undefined')module.exports=DTex;
