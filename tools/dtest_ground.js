// ---------- dungeon z editoru: data, patra, výška země (jen dtest.html) ----------
const DM=window.DMAP,FH=6;let FY=0;
const flOf=y=>Math.floor((y+1)/FH);
const LDEF={stairs:{w:2.5,l:9},ladder:{w:1,l:.6},trap:{w:2,l:2}};
function lfp(L){let w=L.k==='ladder'?1:(+L.w||LDEF[L.k].w),l=L.k==='trap'?w:LDEF[L.k].l;if(L.r%2){const t=w;w=l;l=t}return {x0:L.x-w/2,x1:L.x+w/2,z0:L.z-l/2,z1:L.z+l/2}}
const inBox=(x,z,a,m=0)=>x>=a.x0+m&&x<=a.x1-m&&z>=a.z0+m&&z<=a.z1-m;
const holeAt=(x,z,f)=>DM.links.some(L=>((L.k!=='trap'&&L.f===f-1)||(L.k==='trap'&&L.f===f))&&inBox(x,z,lfp(L),.08));
const stT=(L,x,z)=>{const th=L.r*Math.PI/2;return Math.max(0,Math.min(1,((x-L.x)*Math.sin(th)+(z-L.z)*Math.cos(th))/LDEF.stairs.l+.5))};
const groundAt=(x,z,y=FY)=>{let best=-60; // nejvyšší podlaha nebo schod pod danou výškou (díry v podlaze = pád o patro níž)
  for(const r of DM.rooms){const y0=r.f*FH;if(y0>y+.5||y0<=best)continue;if(x<r.x||x>r.x+r.w||z<r.z||z>r.z+r.d)continue;if(holeAt(x,z,r.f))continue;best=y0}
  for(const L of DM.links){if(L.k!=='stairs'||!inBox(x,z,lfp(L)))continue;const yy=(L.f+stT(L,x,z))*FH;if(yy<=y+.5&&yy>best)best=yy}
  return best};
const stairsBlock=(x,z)=>DM.links.some(L=>{if(L.k!=='stairs'||!inBox(x,z,lfp(L)))return false;const yy=(L.f+stT(L,x,z))*FH;return yy>FY+.6&&yy<FY+FH-.6}); // zboku do schodů nejde
const XW=DM.xwalls||[];
const xwHD=w=>{if(+w.h>0)return +w.h;const mx=(w.x0+w.x1)/2,mz=(w.z0+w.z1)/2,r=DM.rooms.find(q=>q.f===(w.f||0)&&mx>=q.x&&mx<=q.x+q.w&&mz>=q.z&&mz<=q.z+q.d);return r?r.h:5};
const segD=(px,pz,w)=>{const dx=w.x1-w.x0,dz=w.z1-w.z0,l2=dx*dx+dz*dz||1e-9,t=Math.max(0,Math.min(1,((px-w.x0)*dx+(pz-w.z0)*dz)/l2));return Math.hypot(px-(w.x0+t*dx),pz-(w.z0+t*dz))};
const xwP=(px,pz,w)=>{const dx=w.x1-w.x0,dz=w.z1-w.z0,L=Math.hypot(dx,dz)||1e-9,t=Math.max(0,Math.min(L,((px-w.x0)*dx+(pz-w.z0)*dz)/L));return {d:Math.hypot(px-(w.x0+dx*t/L),pz-(w.z0+dz*t/L)),s:t}};
const xwBlock=(x,z)=>{const f=flOf(FY);return XW.some(w=>{if((w.f||0)!==f||xwHD(w)<=.6)return false;const p=xwP(x,z,w);if(p.d>=(+w.t||.4)/2+.35)return false;return !(w.doors||[]).some(d=>Math.abs(p.s-d.o)<d.w/2-.35)})}; // samostatné stěny z editoru (dveřmi se projde, zamčené hlídá LOCKS)
