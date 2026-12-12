import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,compactPrimitive} from '@gltf-transform/functions';
import {MeshoptSimplifier as MS} from 'meshoptimizer';
const [,,src,dst,target]=process.argv;await MS.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(src);const r=doc.getRoot();
const prims=r.listMeshes().flatMap(m=>m.listPrimitives());
const tot=prims.reduce((a,p)=>a+(p.getIndices()?p.getIndices().getCount():p.getAttribute('POSITION').getCount())/3,0);
const ratio=Math.min(1,+target/tot);let out=0;
for(const p of prims){
  const pos=p.getAttribute('POSITION'),n=pos.getCount();let idx=p.getIndices()?Uint32Array.from(p.getIndices().getArray()):Uint32Array.from({length:n},(_,i)=>i);
  const P=new Float32Array(n*3),t=[0,0,0];for(let i=0;i<n;i++){pos.getElement(i,t);P.set(t,i*3)}
  // svař podle pozice (švy UV) – index ukazuje na první vrchol se stejnou pozicí
  const key=new Map(),remap=new Uint32Array(n);for(let i=0;i<n;i++){const k=Math.round(P[i*3]*1e4)+','+Math.round(P[i*3+1]*1e4)+','+Math.round(P[i*3+2]*1e4);if(!key.has(k))key.set(k,i);remap[i]=key.get(k)}
  const wi=idx.map(i=>remap[i]);
  const tgt=Math.max(3,Math.floor(idx.length*ratio/3)*3);
  let [res]=MS.simplify(wi,P,3,tgt,.05,[]);
  if(res.length>tgt*1.5)res=MS.simplifySloppy(wi,P,3,null,tgt,.05)[0]??res;
  const acc=doc.createAccessor().setType('SCALAR').setArray(Uint32Array.from(res)).setBuffer(r.listBuffers()[0]);
  p.setIndices(acc);out+=res.length/3;
}
await doc.transform(prune(),dedup());
for(const p of r.listMeshes().flatMap(m=>m.listPrimitives()))compactPrimitive(p);
await doc.transform(prune());
await io.write(dst,doc);console.log(src.split('/').pop().slice(0,25),tot,'->',out);
