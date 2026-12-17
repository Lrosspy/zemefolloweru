// Dračí jeskyně: kostry + animace pro 4 modely (17. 12. 2026)
const T=THREE,D2R=Math.PI/180,X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1);
const GC=(a,i,k)=>k==0?a.getX(i):k==1?a.getY(i):k==2?a.getZ(i):a.getW(i);
const load=f=>new Promise((r,j)=>new T.GLTFLoader().load(f,r,undefined,j));
// model s kostrou: aktuální póza → nová klidová póza; síť ve světových souřadnicích, výška 16, nohy y=0, kouká do +Z
async function bake(f,o={}){
  const gl=await load(f),sc=gl.scene;const w=new T.Group();w.add(sc);if(o.ry)sc.rotation.y=o.ry;
  if(o.pose){const c=gl.animations.find(a=>a.name.includes(o.pose));if(c){const mx=new T.AnimationMixer(sc);mx.clipAction(c).play();mx.update(0)}}
  w.updateMatrixWorld(true);
  const sms=[];sc.traverse(x=>{if(x.isSkinnedMesh&&x.visible)sms.push(x)});
  const skel=sms[0].skeleton;
  // skinované pozice ve světě
  const res=[],bb=new T.Box3(),v=new T.Vector3(),n=new T.Vector3(),M=new T.Matrix4(),A=new T.Matrix4(),N3=new T.Matrix3();
  for(const sm of sms){sm.skeleton.update();const g=sm.geometry,P=g.attributes.position,NR=g.attributes.normal,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
    const bm=sm.skeleton.boneMatrices,cnt=P.count,pos=new Float32Array(cnt*3),nor=new Float32Array(cnt*3);
    for(let i=0;i<cnt;i++){M.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);
      for(let k=0;k<4;k++){const wt=GC(sw,i,k);if(!wt)continue;A.fromArray(bm,GC(si,i,k)*16);for(let e=0;e<16;e++)M.elements[e]+=A.elements[e]*wt}
      M.multiply(sm.bindMatrix);M.premultiply(sm.bindMatrixInverse);M.premultiply(sm.matrixWorld);
      v.fromBufferAttribute(P,i).applyMatrix4(M);pos.set([v.x,v.y,v.z],i*3);bb.expandByPoint(v);
      if(NR){N3.getNormalMatrix(M);n.fromBufferAttribute(NR,i).applyMatrix3(N3).normalize();nor.set([n.x,n.y,n.z],i*3)}}
    res.push({sm,pos,nor})}
  const k=16/(bb.max.y-bb.min.y),off=new T.Vector3(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);
  // kosti: novou hierarchii ve světových souřadnicích (bez škálování), jen rotace z původní pózy
  const old=skel.bones,B={},nb=[];
  for(const b of old){const nbn=new T.Bone();nbn.name=b.name.replace(/[^A-Za-z0-9_]/g,'_');B[nbn.name]=nbn;nb.push(nbn)}
  const wp=new T.Vector3(),wq=new T.Quaternion(),ws=new T.Vector3();
  const W={};old.forEach((b,i)=>{b.matrixWorld.decompose(wp,wq,ws);W[i]={p:wp.clone().add(off.clone().divideScalar(k)).multiplyScalar(k),q:wq.clone()}});
  // posun: pozice ve světě = (p+off/k)*k  → (p*k+off)
  old.forEach((b,i)=>{b.matrixWorld.decompose(wp,wq,ws);W[i].p=wp.clone().multiplyScalar(k).add(off)});
  const root=new T.Group();root.name='Model';
  old.forEach((b,i)=>{let pa=b.parent;while(pa&&old.indexOf(pa)<0)pa=pa.parent;let pi=pa?old.indexOf(pa):-1;if(o.par&&o.par[nb[i].name])pi=nb.findIndex(x=>x.name===o.par[nb[i].name]);const me=nb[i];
    if(pi<0){me.position.copy(W[i].p);me.quaternion.copy(W[i].q);root.add(me)}
    else{const pq=W[pi].q.clone().invert();me.position.copy(W[i].p).sub(W[pi].p).applyQuaternion(pq);me.quaternion.copy(pq.multiply(W[i].q));nb[pi].add(me)}});
  root.updateMatrixWorld(true);const skeleton=new T.Skeleton(nb);
  for(const r of res){const g=new T.BufferGeometry(),src=r.sm.geometry;
    for(let i=0;i<r.pos.length;i+=3){r.pos[i]=r.pos[i]*k+off.x;r.pos[i+1]=r.pos[i+1]*k+off.y;r.pos[i+2]=r.pos[i+2]*k+off.z}
    g.setAttribute('position',new T.BufferAttribute(r.pos,3));if(src.attributes.normal)g.setAttribute('normal',new T.BufferAttribute(r.nor,3));
    if(src.attributes.uv)g.setAttribute('uv',src.attributes.uv);g.setAttribute('skinIndex',src.attributes.skinIndex);g.setAttribute('skinWeight',src.attributes.skinWeight);
    if(src.index)g.setIndex(src.index);
    if(r.sm.matrixWorld.determinant()<0&&src.index){const ix=Array.from(src.index.array);for(let t=0;t<ix.length;t+=3){const q=ix[t+1];ix[t+1]=ix[t+2];ix[t+2]=q}g.setIndex(ix)}
    // skinIndex ukazuje do původní kostry sm.skeleton – předělat na indexy společné kostry
    if(r.sm.skeleton!==skel){const map=r.sm.skeleton.bones.map(b=>old.indexOf(b));const s2=g.attributes.skinIndex.clone();for(let i=0;i<s2.count;i++)s2.setXYZW(i,...[0,1,2,3].map(c=>Math.max(0,map[GC(s2,i,c)])));g.setAttribute('skinIndex',s2)}
    const m=new T.SkinnedMesh(g,r.sm.material);m.name=r.sm.name;root.add(m);m.bind(skeleton,new T.Matrix4())}
  root.updateMatrixWorld(true);
  return {out:root,B,bones:nb,clipsSrc:gl.animations};
}
// animace: rotace kolem světových os (vztažené ke klidové poloze), posun ve světě
function clipMaker(B){
  const rest={},pwq={};for(const n in B){const b=B[n];rest[n]={q:b.quaternion.clone(),p:b.position.clone()};pwq[n]=b.parent?b.parent.getWorldQuaternion(new T.Quaternion()):new T.Quaternion()}
  const qa=new T.Quaternion(),qt=new T.Quaternion();
  const localQ=(n,rots)=>{qt.identity();for(const [ax,deg] of rots)qt.premultiply(qa.setFromAxisAngle(ax,deg*D2R));const P=pwq[n],Pi=P.clone().invert();return Pi.multiply(qt).multiply(P).multiply(rest[n].q)};
  const localP=(n,dw)=>rest[n].p.clone().add(dw.clone().applyQuaternion(pwq[n].clone().invert()));
  return (name,dur,pose)=>{const FPS=30,N=Math.round(dur*FPS)+1,times=[...Array(N).keys()].map(i=>i/(N-1)*dur),qs={},ps={};
    times.forEach(t=>{const P=pose(t/dur);for(const n in P.r||{}){if(!B[n])continue;(qs[n]=qs[n]||[]).push(...localQ(n,P.r[n]).toArray())}
      for(const n in P.q||{}){if(!B[n])continue;const Pp=pwq[n],q=Pp.clone().invert().multiply(P.q[n]).multiply(Pp).multiply(rest[n].q);(qs[n]=qs[n]||[]).push(...q.toArray())}
      for(const n in P.p||{}){if(!B[n])continue;(ps[n]=ps[n]||[]).push(...localP(n,P.p[n]).toArray())}});
    const tr=[];for(const n in qs)tr.push(new T.QuaternionKeyframeTrack(B[n].name+'.quaternion',times,qs[n]));for(const n in ps)tr.push(new T.VectorKeyframeTrack(B[n].name+'.position',times,ps[n]));
    return new T.AnimationClip(name,dur,tr)}}
const S=Math.sin,C=Math.cos,TAU=Math.PI*2,ease=x=>x<0?0:x>1?1:x*x*(3-2*x),bump=(k,a,b,c)=>k<a?0:k<b?ease((k-a)/(b-a)):1-ease((k-b)/(c-b));
// ruka mířením: směry nadloktí/předloktí ve světě → světové delta rotace
function armQ(rUA,rFA,dUA,dFA){const v=x=>new T.Vector3(...x).normalize();const qu=new T.Quaternion().setFromUnitVectors(v(rUA),v(dUA));
  const loc=v(dFA).applyQuaternion(qu.clone().invert());const qf=new T.Quaternion().setFromUnitVectors(v(rFA),loc);return [qu,qf]}
const mixv=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
window.DR={armQ,mixv,bake,clipMaker,load,X,Y,Z,S,C,TAU,ease,bump};
// model bez kostry: klouby ručně, váhy podle vzdálenosti k úsečkám (2 sousední kosti)
DR.rigJ=async function(f,cfg){const gl=await load(f),sc=gl.scene;if(cfg.ry)sc.rotation.y=cfg.ry;sc.updateMatrixWorld(true);
  let bb=new T.Box3().setFromObject(sc);const k=16/(bb.max.y-bb.min.y);const w=new T.Group();w.add(sc);w.scale.setScalar(k);w.updateMatrixWorld(true);bb=new T.Box3().setFromObject(w);
  w.position.set(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);w.updateMatrixWorld(true);
  const B={},W={},bones=[];for(const [n,p,pos] of cfg.joints){const b=new T.Bone();b.name=n;B[n]=b;W[n]=new T.Vector3(...pos);bones.push(b);if(p){b.position.copy(W[n]).sub(W[p]);B[p].add(b)}else b.position.copy(W[n])}
  const kids={};for(const [n,p] of cfg.joints)if(p)(kids[p]=kids[p]||[]).push(n);
  const seg=cfg.joints.filter(j=>j[1]&&!cfg.noSeg?.includes(j[0])).map(([n])=>({i:bones.indexOf(B[n]),n,a:W[n],b:cfg.tips[n]?new T.Vector3(...cfg.tips[n]):(kids[n]?W[kids[n][0]]:W[n].clone().add(new T.Vector3(0,.3,0)))}));
  const par={};for(const [n,p] of cfg.joints)par[n]=p;const adj=(a,b)=>par[a]===b||par[b]===a||(par[a]&&par[a]===par[b]);
  const _l=new T.Line3(),_p=new T.Vector3(),dist=(v,s)=>{_l.set(s.a,s.b);_l.closestPointToPoint(v,true,_p);return _p.distanceTo(v)};
  const groups=new Map(),v=new T.Vector3();
  w.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);const n=g.attributes.position.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);
    for(let i=0;i<n;i++){v.fromBufferAttribute(g.attributes.position,i);const ds=seg.map(s=>[dist(v,s)*(cfg.bias?.[s.n]||1),s]).sort((a,b)=>a[0]-b[0]);
      const a=ds[0],b=ds.slice(1).find(d=>adj(d[1].n,a[1].n));const w1=1/Math.pow(a[0]+.15,4),w2=b?1/Math.pow(b[0]+.15,4):0;
      si[i*4]=a[1].i;sw[i*4]=w1/(w1+w2);si[i*4+1]=b?b[1].i:a[1].i;sw[i*4+1]=w2/(w1+w2)}
    const ng=new T.BufferGeometry();for(const nm of['position','normal','uv'])if(g.attributes[nm])ng.setAttribute(nm,g.attributes[nm]);if(g.index)ng.setIndex(g.index);
    ng.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));ng.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));
    const m=Array.isArray(o.material)?o.material[0]:o.material;if(!groups.has(m))groups.set(m,[]);groups.get(m).push(ng)});
  const out=new T.Group();out.name='Model';out.add(B[cfg.joints[0][0]]);out.updateMatrixWorld(true);const skel=new T.Skeleton(bones);
  for(const [m,gs] of groups)for(const g of gs){const sm=new T.SkinnedMesh(g,m);out.add(sm);sm.bind(skel,new T.Matrix4())}
  out.updateMatrixWorld(true);return {out,B,bones,clips:[]}};
