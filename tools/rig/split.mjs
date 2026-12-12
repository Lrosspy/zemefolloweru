import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {getBounds,prune,dedup,quantize,flatten} from '@gltf-transform/functions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const K=.4;
const base=await io.read('out/stone_pack.glb');const names=base.getRoot().listNodes().filter(n=>n.getParentNode()&&n.getParentNode().getName()==='RootNode').map(n=>n.getName());
const out={};const cnt={};
for(let i=0;i<names.length;i++){
  const doc=await io.read('out/stone_pack.glb');const r=doc.getRoot();
  const kids=r.listNodes().filter(n=>n.getParentNode()&&n.getParentNode().getName()==='RootNode');
  kids.forEach((n,j)=>{if(j!==i)n.dispose()});
  await doc.transform(prune());
  const sc=r.listScenes()[0];const b=getBounds(sc);
  // obal: nový kořen se zmenšením a posunem na střed a podlahu
  const wrap=doc.createNode('kamen').setScale([K,K,K]).setTranslation([-(b.min[0]+b.max[0])/2*K,-b.min[1]*K,-(b.min[2]+b.max[2])/2*K]);
  for(const c of sc.listChildren()){sc.removeChild(c);wrap.addChild(c)}sc.addChild(wrap);
  await doc.transform(dedup(),prune(),quantize());
  const base_=names[i].replace(/_\d+$/,'').toLowerCase();cnt[base_]=(cnt[base_]||0)+1;
  const id='kamen_'+({big:'velky',mid:'stredni',small:'maly',runic:'runovy'}[base_]||base_)+'_'+cnt[base_];
  await io.write('veci/'+id+'.glb',doc);
  const w=(b.max[0]-b.min[0])*K,d=(b.max[2]-b.min[2])*K,h=(b.max[1]-b.min[1])*K;out[id]=[w,d,h];
}
console.log(JSON.stringify(Object.fromEntries(Object.entries(out).map(([k,v])=>[k,v.map(x=>+x.toFixed(2))]))));
