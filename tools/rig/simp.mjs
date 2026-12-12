import {NodeIO} from '@gltf-transform/core';
import {weld,simplify,dedup,prune} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';
const io=new NodeIO();const doc=await io.read('src.glb');const r=doc.getRoot();
const tri=()=>r.listMeshes().reduce((a,m)=>a+m.listPrimitives().reduce((b,p)=>b+(p.getIndices()?p.getIndices().getCount()/3:0),0),0);
for(const n of r.listNodes()){const m=n.getMesh();if(m&&/^Object_7[0-4]$/.test(m.getName()||n.getName())){n.setMesh(null)}}
// mesh names: node names are Object_x, check by node
for(const n of r.listNodes())if(/^Object_7[0-4]$/.test(n.getName()))n.dispose();
await doc.transform(prune());
console.log('bez těla',tri());
await MeshoptSimplifier.ready;
const ratio=+process.argv[2]||.2;
await doc.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio,error:+process.argv[3]||.01}),dedup(),prune());
console.log('po zjednodušení',tri());
await io.write('simp.glb',doc);
