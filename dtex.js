/* Textury stěn dungeonů – sdílené pro editor.html, hrobka.html a později načítač dungeonů ve hře.
   DTex(THREE) vrací:
     LIST  – {klíč:{n:název,tint:barva}} v pořadí pro výběr
     canvas(klíč) – kreslený obrázek 512×512 (navazuje na sebe, 1 opakování = 4 m stěny)
     tex(klíč,rx,ry) – CanvasTexture (sRGB, opakování)
     mat(klíč) – MeshStandardMaterial s texturou a reliéfem (sdílený, pro stěny s UV podle polohy ve světě)
     worldUV(geo,ox,oy,oz,S) – přepočítá UV kvádru podle polohy ve světě (S = metrů na 1 opakování)
*/
function DTex(THREE){
  const LIST={
    cedic:{n:'Čedič s mořskou solí',tint:0xffffff},
    piskovec:{n:'Mořský pískovec',tint:0xffffff},
    prkna:{n:'Lodní prkna',tint:0xffffff},
    skala:{n:'Jeskynní skála s řasami',tint:0xffffff},
    cihly:{n:'Kamenné cihly (Krypta)',tint:0xbdb5a8}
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
    if(!DRAW[k])k='cihly';if(mc[k])return mc[k];const t=tex(k);
    return mc[k]=new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:k==='prkna'?.03:.05,roughness:k==='cedic'?.8:.95,color:LIST[k].tint});
  }
  function worldUV(geo,ox,oy,oz,S=4){
    const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++){const x=p.getX(i)+ox,y=p.getY(i)+oy,z=p.getZ(i)+oz,ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));
      if(ax>.5)uv.setXY(i,z/S,y/S);else if(ay>.5)uv.setXY(i,x/S,z/S);else uv.setXY(i,x/S,y/S)}
    uv.needsUpdate=true;
  }
  return {LIST,canvas,tex,mat,worldUV};
}
if(typeof module!=='undefined')module.exports=DTex;
