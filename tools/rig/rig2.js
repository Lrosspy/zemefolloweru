// Kostra pro modely bez kostry + napojení dílů. Model se srovná na výšku 16, nohy na y=0, kouká do +Z, zbraň v levé ruce (+X).
const MOD={
  valecnik:{f:'valecnik.glb',mx:1,cx:-.2,hips:6.9,chest:10.5,neck:12.4,head:13.2,top:16,
    L:{sh:[1.3,11.6],el:[2.6,10.2,.8],ha:[3.3,12.4,.9],hip:[.8,6.9],kn:[.9,3.6],ft:[1.4,.6]},R:{sh:[-2.3,11.6],el:[-2.7,9.5],ha:[-2.3,7.6,.5],hip:[-1.2,6.9],kn:[-2,3.7],ft:[-2.3,.6]},
    rule:i=>(i.bb.min.x>2.2&&i.bb.min.z>-.6&&(i.bb.max.y>10||i.bb.max.x<4.4))?'handL':(i.c.z<-.8&&i.h>6)?'spine':null,
    trule:{bone:'handL',test:v=>v.y<8?(v.z>.3&&v.x>2.3&&v.x<4.3):v.y<10?(v.z>-.3&&v.x>2.3&&v.x<5.6):(v.z>-1.3&&v.x>2.35&&!(v.y<11.6&&v.x<3.1))}},
  knight:{f:'a11e0032-bulky_knight.s.glb',cx:-1.3,hips:8.3,chest:11.5,neck:13.5,head:14.2,top:16,
    L:{sh:[1.4,12.5],el:[2.2,9.9],ha:[2.0,8.0],hip:[-.3,8.3],kn:[0,4.1],ft:[.3,.7]},R:{sh:[-4,12.5],el:[-4.9,9.7],ha:[-5.1,7.3],hip:[-2.4,8.3],kn:[-2.7,4.1],ft:[-3,.7]},
    rule:i=>(i.h>6||i.c.x>2.7)&&i.c.x>1?'handL':null},
  zombie:{f:'ca531e9d-zombie.glb',ry:-Math.PI/2,mx:1,cx:-2.9,hips:5.5,chest:10,neck:12.3,head:13,top:16,
    L:{sh:[-1.9,11.9],el:[1.1,8.9],ha:[2.7,8.3],hip:[-2,5.5],kn:[-1.8,3],ft:[-1.6,.8]},R:{sh:[-5.5,11.9],el:[-5.2,9.3],ha:[-2.6,8.3,1.5],hip:[-4.5,5.5],kn:[-4.8,3],ft:[-5.6,.8]},
    rule:i=>i.c.x>1.8?'handL':(i.c.z>1&&i.c.x<0&&i.c.y>4&&i.c.y<12&&i.d>3)?'handR':null},
  lancer:{f:'lancer60.glb',cx:-.4,hips:7.5,chest:10.5,neck:12.3,head:13,top:16,
    L:{sh:[.9,11.5],el:[1.2,9.7],ha:[1.3,7.9],hip:[.3,7.5],kn:[.4,4],ft:[.6,.5]},R:{sh:[-1.7,11.5],el:[-2,9.7],ha:[-2.2,7.9],hip:[-1,7.5],kn:[-1.1,4],ft:[-1.2,.5]},
    spear:[[-1,15.9,-4],[2.7,.3,1.8]],rule:i=>(i.c.z<-.6&&Math.abs(i.c.x+.3)<1.6&&i.c.y>6)?'spine003':null},
  reaper:{f:'chain_reaper_-_rusted_chain-scythe.s.glb',cx:-2.4,hips:7.9,chest:11,neck:13.4,head:14,top:16,
    L:{sh:[-.9,12.5],el:[-.2,9.9],ha:[.4,8.3],hip:[-1.6,7.9],kn:[-1.6,4],ft:[-1.6,.4]},R:{sh:[-4.2,12.5],el:[-4.4,9.5],ha:[-4,7.1],hip:[-3.2,7.9],kn:[-3.2,4],ft:[-3.2,.4]},
    rule:i=>i.c.x>.9&&i.c.y<9.5?'handL':null},
  elemental:{f:'273ba51a-lava_elemental.glb',cx:0,hips:5.9,chest:9,neck:11.5,head:12,top:16,
    L:{sh:[2.7,10.5],el:[3.8,7.5],ha:[4,5.3],hip:[1.3,5.9],kn:[1.4,2.7],ft:[1.5,.5]},R:{sh:[-2.7,10.5],el:[-3.8,7.5],ha:[-4,5.3],hip:[-1.3,5.9],kn:[-1.4,2.7],ft:[-1.5,.5]}},
  bust:{f:'the_bodyhighjacker.glb',cx:0,hips:2,chest:6,neck:8.5,head:10,top:16,noLegs:1,
    L:{sh:[3.3,7.7],el:[4.5,6.5,2],ha:[5,6,4]},R:{sh:[-3.3,7.7],el:[-4.5,6.5,2],ha:[-5,6,4]},
    rule:i=>i.c.y>8.5?'spine006':null}
};
async function build2(key){
  const C=MOD[key],T=THREE,V=(a,z)=>new T.Vector3(a[0],a[1],a[2]??z??0);
  const gl=await new Promise((r,j)=>new T.GLTFLoader().load(C.f,r,undefined,j));
  const sc=gl.scene;if(C.ry)sc.rotation.y=C.ry;sc.updateMatrixWorld(true);
  let bb=new T.Box3().setFromObject(sc);const k=16/(bb.max.y-bb.min.y);
  const w=new T.Group();w.add(sc);w.scale.set(C.mx?-k:k,k,k);w.updateMatrixWorld(true);bb=new T.Box3().setFromObject(w);
  w.position.set(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);w.updateMatrixWorld(true);
  // kosti
  const B={},mk=(n,p,par)=>{const b=new T.Bone();b.name=n;B[n]=b;const pw=par?par.userData.w:new T.Vector3();b.position.copy(p).sub(pw);b.userData.w=p.clone();(par||null)&&par.add(b);return b};
  const cx=C.cx,root=mk('GLTF_created_0_rootJoint',new T.Vector3(0,0,0));
  const hips=mk('spine',new T.Vector3(cx,C.hips,0),root);
  const s1=mk('spine001',new T.Vector3(cx,C.hips+(C.chest-C.hips)*.35,0),hips),s2=mk('spine002',new T.Vector3(cx,C.hips+(C.chest-C.hips)*.7,0),s1);
  const s3=mk('spine003',new T.Vector3(cx,C.chest,0),s2),s4=mk('spine004',new T.Vector3(cx,C.neck,0),s3),s5=mk('spine005',new T.Vector3(cx,(C.neck+C.head)/2,0),s4),s6=mk('spine006',new T.Vector3(cx,C.head,0),s5);
  for(const sd of['L','R']){const A=C[sd];
    const sh=mk('shoulder'+sd,new T.Vector3(cx+(A.sh[0]-cx)*.25,C.chest+(A.sh[1]-C.chest)*.6,0),s3);
    const ua=mk('upper_arm'+sd,V(A.sh),sh),fa=mk('forearm'+sd,V(A.el),ua);mk('hand'+sd,V(A.ha),fa);
    if(!C.noLegs){const th=mk('thigh'+sd,V(A.hip),hips),sn=mk('shin'+sd,V(A.kn),th),ft=mk('foot'+sd,new T.Vector3(A.ft[0],Math.max(.9,A.ft[1]+.5),-.3),sn);mk('toe'+sd,new T.Vector3(A.ft[0],.3,1.2),ft)}}
  const bones=Object.values(B);root.updateMatrixWorld(true);
  const wp=n=>B[n].userData.w;
  const tail={spine:'spine001',spine001:'spine002',spine002:'spine003',spine003:'spine004',spine004:'spine005',spine005:'spine006',
    shoulderL:'upper_armL',upper_armL:'forearmL',forearmL:'handL',shoulderR:'upper_armR',upper_armR:'forearmR',forearmR:'handR',
    thighL:'shinL',shinL:'footL',footL:'toeL',thighR:'shinR',shinR:'footR',footR:'toeR'};
  const seg=Object.keys(B).filter(n=>n!=='GLTF_created_0_rootJoint').map(n=>{const a=wp(n);let b;
    if(tail[n]&&B[tail[n]])b=wp(tail[n]);else if(n==='spine006')b=new T.Vector3(cx,C.top,0);
    else if(/hand/.test(n)){const f=wp(n.replace('hand','forearm'));b=a.clone().add(a.clone().sub(f).multiplyScalar(.5))}
    else if(/toe/.test(n))b=a.clone().add(new T.Vector3(0,0,1));else b=a.clone().add(new T.Vector3(0,-.5,0));
    return {n,i:bones.indexOf(B[n]),a,b}});
  const ADJ={};for(const [p,c] of Object.entries(tail)){if(!B[p]||!B[c])continue;(ADJ[p]=ADJ[p]||[]).push(c);(ADJ[c]=ADJ[c]||[]).push(p)}
  if(!C.noLegs)for(const sd of['L','R']){ADJ['thigh'+sd].push('spine');ADJ.spine.push('thigh'+sd)}
  for(const sd of['L','R']){ADJ['shoulder'+sd].push('spine003');ADJ.spine003.push('shoulder'+sd)}
  const _p=new T.Vector3(),_l=new T.Line3(),dist=(p,s)=>{_l.set(s.a,s.b);_l.closestPointToPoint(p,true,_p);return _p.distanceTo(p)};
  const segBy=n=>seg.find(s=>s.n===n),nearest=p=>{let best=null,bd=1e9;for(const s of seg){const d=dist(p,s);if(d<bd){bd=d;best=s}}return best};
  const groups=new Map(),meshes=[];w.traverse(o=>{if(o.isMesh&&o.visible)meshes.push(o)});
  const flip=new T.Matrix4().copy(w.matrixWorld).determinant()<0;
  for(const o of meshes){
    let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);
    if(!g.attributes.normal)g.computeVertexNormals();
    const n=g.attributes.position.count;let idx=g.index?Array.from(g.index.array):[...Array(n).keys()];
    if(flip)for(let t=0;t<idx.length;t+=3){const x=idx[t+1];idx[t+1]=idx[t+2];idx[t+2]=x}
    const pos=g.attributes.position,si=new Uint16Array(n*4),sw=new Float32Array(n*4);
    const par=new Int32Array(n).map((_,i)=>i),f=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i},u=(a,b)=>{a=f(a);b=f(b);if(a!==b)par[a]=b};
    for(let t=0;t<idx.length;t+=3){u(idx[t],idx[t+1]);u(idx[t],idx[t+2])}
    const key=new Map();if(!C.noMerge)for(let i=0;i<n;i++){const kk=Math.round(pos.getX(i)*50)+','+Math.round(pos.getY(i)*50)+','+Math.round(pos.getZ(i)*50);if(key.has(kk))u(i,key.get(kk));else key.set(kk,i)}
    const isl=new Map();for(let i=0;i<n;i++){const r=f(i);if(!isl.has(r))isl.set(r,[]);isl.get(r).push(i)}
    const v=new T.Vector3();
    for(const ids of isl.values()){
      const b=new T.Box3();for(const i of ids)b.expandByPoint(v.fromBufferAttribute(pos,i));
      const c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3()),info={c,h:s.y,d:s.length(),bb:b};
      (window.ISL=window.ISL||[]).push([o.name,ids.length,...c.toArray().map(v=>+v.toFixed(1)),...s.toArray().map(v=>+v.toFixed(1)),C.spear?(()=>{const L3=new T.Line3(V(C.spear[0]),V(C.spear[1]));let sm=0,mx=0;for(const i of ids){v.fromBufferAttribute(pos,i);L3.closestPointToPoint(v,true,_p);const dd=_p.distanceTo(v);sm+=dd;mx=Math.max(mx,dd)}return [+(sm/ids.length).toFixed(2),+mx.toFixed(2)]})():0]);
      let forced=C.rule&&C.rule(info);
      if(C.spear){const L3=new T.Line3(V(C.spear[0]),V(C.spear[1]));let near=0;for(const i of ids){v.fromBufferAttribute(pos,i);L3.closestPointToPoint(v,true,_p);if(_p.distanceTo(v)<.55)near++}
        if(near>=ids.length*.7||(c.x>1.25&&c.y<7.5))forced='handL'}
      if(forced&&B[forced]){const sg=segBy(forced);for(const i of ids){si[i*4]=sg.i;sw[i*4]=1}continue}
      if(info.d<2.2){const sg=nearest(c);for(const i of ids){si[i*4]=sg.i;sw[i*4]=1}continue}
      for(const i of ids){v.fromBufferAttribute(pos,i);const vr=C.vrule&&C.vrule(v);if(vr&&B[vr]){si[i*4]=segBy(vr).i;sw[i*4]=1;continue}let ds=seg.map(s=>[dist(v,s),s.i,s.n]).filter(d=>!/arm|hand/.test(d[2])||d[0]<.8).sort((a,b)=>a[0]-b[0]);if(!ds.length)ds=seg.map(s=>[dist(v,s),s.i,s.n]).sort((a,b)=>a[0]-b[0]);
        const nb=ADJ[ds[0][2]]||[],sec=ds.slice(1).find(d=>nb.includes(d[2]));
        const w1=1/Math.pow(ds[0][0]+.08,4),w2=sec?1/Math.pow(sec[0]+.08,4):0,W=w1+w2;
        si[i*4]=ds[0][1];sw[i*4]=w1/W;si[i*4+1]=sec?sec[1]:ds[0][1];sw[i*4+1]=w2/W}
    }
    // trule: trojúhelníky (podle těžiště) natvrdo k jedné kosti; sdílené vrcholy se zdvojí, aby se síť nenatahovala (meč přivařený k noze)
    let N=n,SI=si,SW=sw,src=null;
    if(C.trule){const dup=new Map(),extra=[],c=new T.Vector3(),p=new T.Vector3();const hb=bones.indexOf(B[C.trule.bone]);
      for(let t=0;t<idx.length;t+=3){c.set(0,0,0);for(let q=0;q<3;q++)c.add(p.fromBufferAttribute(pos,idx[t+q]));c.multiplyScalar(1/3);if(!C.trule.test(c))continue;
        for(let q=0;q<3;q++){const vi=idx[t+q];if(si[vi*4]===hb&&sw[vi*4]===1)continue;let d=dup.get(vi);if(d===undefined){d=n+extra.length;extra.push(vi);dup.set(vi,d)}idx[t+q]=d}}
      N=n+extra.length;src=i=>i<n?i:extra[i-n];SI=new Uint16Array(N*4);SW=new Float32Array(N*4);SI.set(si);SW.set(sw);for(let k=n;k<N;k++){SI[k*4]=hb;SW[k*4]=1}}
    const ng=new T.BufferGeometry();
    for(const nm of['position','normal','uv','color']){const at=g.attributes[nm];if(!at)continue;const isz=at.itemSize,o2=new Float32Array(N*isz);
      const G=['getX','getY','getZ','getW'];for(let i=0;i<N;i++){const j=src?src(i):i;for(let c2=0;c2<isz;c2++)o2[i*isz+c2]=at[G[c2]](j)}ng.setAttribute(nm,new T.BufferAttribute(o2,isz))}
    ng.setIndex(new T.BufferAttribute(Uint32Array.from(idx),1));
    ng.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));ng.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));
    const m=Array.isArray(o.material)?o.material[0]:o.material;
    if(!groups.has(m))groups.set(m,[]);groups.get(m).push(ng);
  }
  const out=new T.Group();out.name='Model_'+key;out.add(root);root.updateMatrixWorld(true);
  const skeleton=new T.Skeleton(bones);let q=0;
  for(const [m,gs] of groups){
    // sjednoť atributy ve skupině
    const names=['position','normal','uv','color'].filter(nm=>gs.some(g=>g.attributes[nm]));
    for(const g of gs)for(const nm of names)if(!g.attributes[nm]){const isz=nm==='uv'?2:nm==='color'?(gs.find(x=>x.attributes.color).attributes.color.itemSize):3;g.setAttribute(nm,new T.BufferAttribute(new Float32Array(g.attributes.position.count*isz).fill(nm==='color'?1:0),isz))}
    const g=T.BufferGeometryUtils.mergeBufferGeometries(gs,false);if(!g){console.warn('merge fail');continue}
    const sm=new T.SkinnedMesh(g,m);sm.name=key+'_'+(q++);out.add(sm);sm.updateMatrixWorld(true);sm.bind(skeleton,new T.Matrix4())}
  out.updateMatrixWorld(true);
  return {out,B,bones,segs:seg};
}
window.RIG2={build2,MOD};
