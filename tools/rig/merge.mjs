// spojí všechny kusy do jedné sítě, svaří podle pozice (1e-3) a zjednoduší bez "sloppy" → žádné díry
import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptSimplifier as MS} from 'meshoptimizer';
const [,,src,dst,target]=process.argv;await MS.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(src);
const P=[],C=[],I=[];const key=new Map();let nv=0;const t=[0,0,0],c=[0,0,0,1];
for(const node of doc.getRoot().listNodes()){const m=node.getMesh();if(!m)continue;const M=node.getWorldMatrix();
 for(const p of m.listPrimitives()){const pos=p.getAttribute('POSITION'),col=p.getAttribute('COLOR_0'),idx=p.getIndices().getArray(),rm=new Uint32Array(pos.getCount());
  for(let i=0;i<pos.getCount();i++){pos.getElement(i,t);const x=M[0]*t[0]+M[4]*t[1]+M[8]*t[2]+M[12],y=M[1]*t[0]+M[5]*t[1]+M[9]*t[2]+M[13],z=M[2]*t[0]+M[6]*t[1]+M[10]*t[2]+M[14];
   const k=Math.round(x*1e3)+','+Math.round(y*1e3)+','+Math.round(z*1e3);let j=key.get(k);if(j===undefined){j=nv++;key.set(k,j);P.push(x,y,z);if(col){col.getElement(i,c);C.push(c[0],c[1],c[2],1)}else C.push(1,1,1,1)}rm[i]=j}
  for(let f=0;f<idx.length;f+=3){const a=rm[idx[f]],b=rm[idx[f+1]],d=rm[idx[f+2]];if(a!==b&&b!==d&&a!==d)I.push(a,b,d)}}}
const PF=new Float32Array(P);const CF=new Float32Array(nv*3);for(let i=0;i<nv;i++){CF[i*3]=C[i*4];CF[i*3+1]=C[i*4+1];CF[i*3+2]=C[i*4+2]}const LK=new Uint8Array(nv);let nl=0;for(let i=0;i<nv;i++)if(PF[i*3+2]>+(process.env.LZ||.72)&&PF[i*3+1]>.1){LK[i]=1;nl++}console.log("zamčeno (hlava)",nl);const W=+(process.env.W||.6);let [res]=MS.simplifyWithAttributes(Uint32Array.from(I),PF,3,CF,3,[W,W,W],LK,+target*3,1,[]);
// zahodí nepoužité vrcholy
const used=new Int32Array(nv).fill(-1),NP=[],NC=[];let k2=0;const out=new Uint32Array(res.length);
for(let i=0;i<res.length;i++){const v=res[i];if(used[v]<0){used[v]=k2++;NP.push(PF[v*3],PF[v*3+1],PF[v*3+2]);NC.push(C[v*4],C[v*4+1],C[v*4+2],1)}out[i]=used[v]}
const d=new Document();const buf=d.createBuffer();const mat=d.createMaterial('hyena').setBaseColorFactor([1,1,1,1]).setMetallicFactor(0).setRoughnessFactor(.85).setDoubleSided(true);
const prim=d.createPrimitive().setAttribute('POSITION',d.createAccessor().setType('VEC3').setArray(new Float32Array(NP)).setBuffer(buf)).setAttribute('COLOR_0',d.createAccessor().setType('VEC4').setArray(new Float32Array(NC)).setBuffer(buf)).setIndices(d.createAccessor().setType('SCALAR').setArray(out).setBuffer(buf)).setMaterial(mat);
const mesh=d.createMesh('hyena').addPrimitive(prim);const sc=d.createScene();sc.addChild(d.createNode('hyena').setMesh(mesh));d.getRoot().setDefaultScene(sc);
await io.write(dst,d);console.log('in',I.length/3,'->',res.length/3,'verts',k2);
