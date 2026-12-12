// Napojení všech dílů rytíře na jeho kostru + procedurální animace (Idle, Walk, Attack, Attack2, Hit, Death)
const D2R=Math.PI/180,X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1);
const norm=n=>n.replace(/_\d+$/,'');
async function build(){
  const gl=await new Promise(r=>new THREE.GLTFLoader().load('simp.glb',r));
  const root=gl.scene;root.updateMatrixWorld(true);
  let skel=null;root.traverse(o=>{if(o.isSkinnedMesh&&!skel)skel=o.skeleton});
  const bones=skel.bones,B={};bones.forEach(b=>B[norm(b.name)]=b);
  const wp=b=>b.getWorldPosition(new THREE.Vector3());
  // úsečky kostí (hlava → konec), pro přiřazení vrcholů
  const tailOf={spine:'spine001',spine001:'spine002',spine002:'spine003',spine003:'spine004',spine004:'spine005',spine005:'spine006',
    shoulderL:'upper_armL',upper_armL:'forearmL',forearmL:'handL',shoulderR:'upper_armR',upper_armR:'forearmR',forearmR:'handR',
    thighL:'shinL',shinL:'footL',footL:'toeL',thighR:'shinR',shinR:'footR',footR:'toeR'};
  const use=['spine','spine001','spine002','spine003','spine004','spine005','spine006','shoulderL','upper_armL','forearmL','handL','shoulderR','upper_armR','forearmR','handR','thighL','shinL','footL','toeL','thighR','shinR','footR','toeR'];
  const seg=use.map(n=>{const a=wp(B[n]);let b;
    if(tailOf[n])b=wp(B[tailOf[n]]);
    else if(n==='spine006')b=a.clone().add(new THREE.Vector3(0,2.3,0));
    else if(/hand/.test(n)){const f=wp(B[n.replace('hand','forearm')]);b=a.clone().add(a.clone().sub(f).multiplyScalar(.45))}
    else b=a.clone().add(new THREE.Vector3(0,-.3,1.4)); // prsty u nohou dopředu
    return {n,i:bones.indexOf(B[n]),a,b}});
  const ADJ={};for(const [p,c] of Object.entries(tailOf)){(ADJ[p]=ADJ[p]||[]).push(c);(ADJ[c]=ADJ[c]||[]).push(p)}
  for(const sd of['L','R']){ADJ['thigh'+sd].push('spine');ADJ.spine.push('thigh'+sd);ADJ['shoulder'+sd].push('spine003');ADJ.spine003.push('shoulder'+sd)}
  const _p=new THREE.Vector3(),_l=new THREE.Line3();
  const dist=(p,s)=>{_l.set(s.a,s.b);_l.closestPointToPoint(p,true,_p);return _p.distanceTo(p)};
  const nearest=(p,filter)=>{let best=null,bd=1e9;for(const s of seg){if(filter&&!filter(s.n))continue;const d=dist(p,s);if(d<bd){bd=d;best=s}}return best};
  // posbírej všechny sítě v klidové poloze ve světových souřadnicích
  const groups=new Map();const meshes=[];root.traverse(o=>{if(o.isMesh&&o.visible)meshes.push(o)});
  for(const o of meshes){
    let sword=false;for(let p=o;p;p=p.parent)if(/sword/i.test(p.name))sword=true;
    let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);
    const keep=['position','normal'];for(const k of Object.keys(g.attributes))if(!keep.includes(k))g.deleteAttribute(k);
    if(!g.attributes.normal)g.computeVertexNormals();
    if(!g.index){const n=g.attributes.position.count;g.setIndex([...Array(n).keys()])}
    const pos=g.attributes.position,n=pos.count,idx=g.index.array;
    const si=new Uint16Array(n*4),sw=new Float32Array(n*4);
    // ostrovy (souvislé kusy) přes sdílené indexy i stejné pozice
    const par=new Int32Array(n).map((_,i)=>i),f=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i},u=(a,b)=>{a=f(a);b=f(b);if(a!==b)par[a]=b};
    for(let t=0;t<idx.length;t+=3){u(idx[t],idx[t+1]);u(idx[t],idx[t+2])}
    const key=new Map();for(let i=0;i<n;i++){const k=Math.round(pos.getX(i)*200)+','+Math.round(pos.getY(i)*200)+','+Math.round(pos.getZ(i)*200);if(key.has(k))u(i,key.get(k));else key.set(k,i)}
    const isl=new Map();for(let i=0;i<n;i++){const r=f(i);if(!isl.has(r))isl.set(r,[]);isl.get(r).push(i)}
    const v=new THREE.Vector3(),drop=new Uint8Array(n);
    for(const ids of isl.values()){
      const bb=new THREE.Box3();for(const i of ids)bb.expandByPoint(v.fromBufferAttribute(pos,i));
      const c=bb.getCenter(new THREE.Vector3()),diag=bb.getSize(new THREE.Vector3()).length();
      if(c.x<-9||c.x>9||c.y<1||c.y>20||c.z<-6||c.z>9||diag>25){for(const i of ids)drop[i]=1;continue} // zbloudilé kusy mimo postavu pryč
      if(sword){const s=nearest(c,x=>/hand/.test(x));for(const i of ids){si[i*4]=s.i;sw[i*4]=1}continue}
      if(diag<2.6){const s=nearest(c);for(const i of ids){si[i*4]=s.i;sw[i*4]=1}continue} // pevný plát
      for(const i of ids){ // velký kus (látka, řetěz): plynulé váhy ze 2 nejbližších kostí
        v.fromBufferAttribute(pos,i);let ds=seg.map(s=>[dist(v,s),s.i,s.n]).sort((a,b)=>a[0]-b[0]);const nb=ADJ[ds[0][2]]||[];const sec=ds.slice(1).find(d=>nb.includes(d[2]));ds=[ds[0],sec||[1e9,ds[0][1]]];
        const w1=1/Math.pow(ds[0][0]+.05,4),w2=1/Math.pow(ds[1][0]+.05,4),W=w1+w2;
        si[i*4]=ds[0][1];sw[i*4]=w1/W;si[i*4+1]=ds[1][1];sw[i*4+1]=w2/W}
    }
    const ng=new THREE.BufferGeometry(),cp=at=>{const o=new Float32Array(at.count*3);for(let i=0;i<at.count;i++){o[i*3]=at.getX(i);o[i*3+1]=at.getY(i);o[i*3+2]=at.getZ(i)}return new THREE.BufferAttribute(o,3)};
    ng.setAttribute('position',cp(pos));ng.setAttribute('normal',cp(g.attributes.normal));{const keepT=[];for(let t=0;t<idx.length;t+=3)if(!drop[idx[t]]&&!drop[idx[t+1]]&&!drop[idx[t+2]])keepT.push(idx[t],idx[t+1],idx[t+2]);ng.setIndex(new THREE.BufferAttribute(Uint32Array.from(keepT),1))}
    ng.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));ng.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));g=ng;
    const m=Array.isArray(o.material)?o.material[0]:o.material;
    if(!groups.has(m))groups.set(m,[]);groups.get(m).push(g);
  }
  for(const o of meshes)o.parent.remove(o);
  const out=new THREE.Group();out.name='BruteKnight';
  const skelRoot=B['GLTF_created_0_rootJoint']||bones[0];
  // celý strom uzlů s kostmi nech, jen ho přidej pod nový kořen
  out.add(root);root.updateMatrixWorld(true);
  const skeleton=new THREE.Skeleton(bones);
  let k=0;for(const [m,gs] of groups){
    const g=THREE.BufferGeometryUtils.mergeBufferGeometries(gs,false);
    const sm=new THREE.SkinnedMesh(g,m);sm.name='Rytir_'+(k++);out.add(sm);sm.updateMatrixWorld(true);sm.bind(skeleton,new THREE.Matrix4())}
  out.updateMatrixWorld(true);
  return {out,B,bones};
}
// ---------- animace ----------
function makeClips(B,opt){opt=opt||{};
  const rest={},pwq={},pws={};
  for(const n in B){const b=B[n];rest[n]={q:b.quaternion.clone(),p:b.position.clone()};
    pwq[n]=b.parent?b.parent.getWorldQuaternion(new THREE.Quaternion()):new THREE.Quaternion();
    pws[n]=b.parent?b.parent.getWorldScale(new THREE.Vector3()).x:1}
  const restW={};for(const n in B)restW[n]=B[n].getWorldQuaternion(new THREE.Quaternion());
  const qa=new THREE.Quaternion(),qt=new THREE.Quaternion();
  // rotace kolem světových os (postava kouká do +Z, levá ruka = +X), vztažené ke klidové poloze rodiče
  const localQ=(n,rots)=>{qt.identity();for(const [ax,deg] of rots)qt.premultiply(qa.setFromAxisAngle(ax,deg*D2R));
    const P=pwq[n],Pi=P.clone().invert();return Pi.multiply(qt).multiply(P).multiply(rest[n].q)};
  const localP=(n,dw)=>{const d=dw.clone().applyQuaternion(pwq[n].clone().invert()).divideScalar(pws[n]);return rest[n].p.clone().add(d)};
  const FPS=30;
  function clip(name,dur,pose,loop){
    const N=Math.round(dur*FPS)+1,times=[...Array(N).keys()].map(i=>i/FPS*(dur/((N-1)/FPS)));
    const qs={},ps={};
    times.forEach((t,fi)=>{const P=pose(t/dur,t);const LQ={};for(const n in P.r||{}){if(!B[n])continue;LQ[n]=localQ(n,P.r[n])}
      if(P.aim&&B[P.aim.bone]){ // natoč zbraň v ruce na směr P.aim.dir (světové osy), přes dopřednou kinematiku
        for(const n in B)B[n].quaternion.copy(LQ[n]||rest[n].q);const rootB=B[Object.keys(B)[0]];let top=rootB;while(top.parent)top=top.parent;top.updateMatrixWorld(true);
        const hb=B[P.aim.bone],R=new THREE.Quaternion().setFromUnitVectors(P.aim.d0.clone().normalize(),P.aim.dir.clone().normalize());
        const want=R.multiply(restW[P.aim.bone]),pw=hb.parent.getWorldQuaternion(new THREE.Quaternion());LQ[P.aim.bone]=pw.invert().multiply(want);
        for(const n in B)B[n].quaternion.copy(rest[n].q)}
      for(const n in LQ)(qs[n]=qs[n]||[]).push(...LQ[n].toArray());
      for(const n in P.p||{}){if(!B[n])continue;(ps[n]=ps[n]||[]).push(...localP(n,P.p[n]).toArray())}});
    const tracks=[];for(const n in qs)tracks.push(new THREE.QuaternionKeyframeTrack(B[n].name+'.quaternion',times,qs[n]));
    for(const n in ps)tracks.push(new THREE.VectorKeyframeTrack(B[n].name+'.position',times,ps[n]));
    return new THREE.AnimationClip(name,dur,tracks);
  }
  const S=Math.sin,C=Math.cos,TAU=Math.PI*2,ease=x=>x<0?0:x>1?1:x*x*(3-2*x),lerp=(a,b,k)=>a+(b-a)*k;
  // klidový postoj: ruce níž u těla, předloktí trochu pokrčená, meč (levá ruka) vpředu
  const base=(o={})=>{const r={
    upper_armL:[[Z,-22+(o.aLz||0)],[X,(o.aLx||0)]],forearmL:[[X,-25+(o.fL||0)]],handL:[[X,o.hL||0]],
    upper_armR:[[Z,22+(o.aRz||0)],[X,(o.aRx||0)]],forearmR:[[X,-20+(o.fR||0)]],
    spine001:[[X,o.s1||0],[Y,o.tw1||0],[Z,o.rl||0]],spine003:[[X,o.s3||0],[Y,o.tw3||0]],spine006:[[X,o.hd||0],[Y,o.hy||0]],
    thighL:[[X,o.tL||0],[Z,-3]],shinL:[[X,o.kL||0]],footL:[[X,o.ftL||0]],thighR:[[X,o.tR||0],[Z,3]],shinR:[[X,o.kR||0]],footR:[[X,o.ftR||0]],
    spine:[[X,o.hx||0],[Y,o.hy0||0],[Z,o.hz||0]]};return r};
  const clips=[];
  // Idle 2,4 s: těžké oddechování, mírné pohupování
  clips.push(clip('Idle',2.4,k=>{const b=S(k*TAU);return {r:base({s1:2*b,s3:2.5*b,hd:-1.5*b,aLz:-2*b,aRz:2*b,fL:-3*b,fR:-3*b,kL:4+1.5*b,kR:4+1.5*b,tL:-3-1*b,tR:-3-1*b,ftL:-1,ftR:-1}),p:{spine:new THREE.Vector3(0,-.12-.06*(1-C(k*TAU))/2,0)}}},true));
  // Walk 1,1 s: těžký dusavý krok
  clips.push(clip('Walk',1.1,k=>{const a=k*TAU,sL=S(a),sR=-sL;
    const knee=x=>Math.max(0,S(x+.9))*48+6;
    return {r:base({tL:-26*sL,tR:-26*sR,kL:knee(a),kR:knee(a+Math.PI),ftL:-10*sL+(-.3*knee(a))+10,ftR:-10*sR+(-.3*knee(a+Math.PI))+10,
      aRx:18*sL,aLx:9*sR,fR:-10*Math.max(0,sL),s1:6,s3:3,tw1:7*sL,tw3:-4*sL,rl:3*S(a*1),hz:-4*sL,hy0:-6*sL,hd:-4}),
      p:{spine:new THREE.Vector3(0,-.35-.25*Math.abs(C(a)),0)}}},true));
  if(opt.spear){const d0=opt.spear,AIM=dir=>({bone:'handL',d0,dir});
    // Attack 1,1 s: bodnutí – stažení kopí k boku, výpad a bod čepelí dopředu (úder v 50 %)
    clips.push(clip('Attack',1.1,k=>{const w=ease(k/.4),th=ease((k-.42)/.12),back=ease((k-.6)/.4);const up=w*(1-th),hit=th*(1-back),aimK=Math.min(1,k/.25)*(1-back);
      const dir=new THREE.Vector3(lerp(d0.x,.1,aimK),lerp(d0.y,-.12,aimK),lerp(d0.z,1,aimK));
      return {r:base({aLx:28*up-70*hit,aLz:-6*up,fL:-65*up-10*hit,aRx:-20*up-40*hit,aRz:-10*up,fR:-40*up-30*hit,
        s1:-6*up+16*hit,s3:-4*up+10*hit,tw1:18*up-14*hit,tw3:8*up-6*hit,hd:-4*up+6*hit,
        tL:8*up-34*hit,kL:6+10*up+26*hit,ftL:-6*hit,tR:-6*up+22*hit,kR:6+8*up+14*hit,ftR:8*hit}),
        p:{spine:new THREE.Vector3(0,-.25*up-.7*hit,-.6*up+1.6*hit)},aim:AIM(dir)}},false));
    // Attack2 1,2 s: široký švih kopím zleva doprava (úder v 50 %)
    clips.push(clip('Attack2',1.2,k=>{const w=ease(k/.38),sw=ease((k-.4)/.16),back=ease((k-.62)/.38);const up=w*(1-sw),hit=sw*(1-back),aimK=Math.min(1,k/.3)*(1-back);
      const a=lerp(1.25,-1.1,ease((k-.36)/.26)),dir=new THREE.Vector3(Math.sin(a)*aimK+d0.x*(1-aimK),-.15*aimK+d0.y*(1-aimK),Math.cos(a)*aimK+d0.z*(1-aimK));
      return {r:base({aLz:40*up+20*hit,aLx:-20*up-55*hit,fL:-35*up-10*hit,aRx:-25*hit,aRz:-6*up,fR:-30*up-20*hit,
        tw1:34*up-40*hit,tw3:18*up-24*hit,s1:3*up+10*hit,hy:-8*up+12*hit,hy0:10*up-12*hit,
        tL:-6*up+10*hit,tR:8*up-16*hit,kL:6+10*hit,kR:6+12*up}),
        p:{spine:new THREE.Vector3(0,-.2-.35*hit,.3*hit)},aim:AIM(dir)}},false));
  }else{
  // Attack 1,2 s: nápřah nad hlavu a drtivý úder shora (úder v 50 %)
  clips.push(clip('Attack',1.2,k=>{const w=ease(k/.38),sm=ease((k-.4)/.12),back=ease((k-.62)/.38);
    const up=w*(1-sm),hit=sm*(1-back);
    return {r:base({aLx:-165*up-55*hit,aLz:30*up+10*hit,fL:-35*up+10*hit,hL:-20*up+25*hit,
      aRx:-40*up-20*hit,aRz:-10*up,fR:-30*up,
      s1:-10*up+22*hit,s3:-8*up+14*hit,tw1:14*up-6*hit,hd:-8*up+6*hit,
      tL:-12*hit,kL:8+18*hit,tR:10*hit,kR:8+10*hit+6*up,ftR:-6*hit}),
      p:{spine:new THREE.Vector3(0,-.15-.7*hit,.25*hit)}}},false));
  // Attack2 1,2 s: široký sek zboku přes celé tělo (úder v 50 %)
  clips.push(clip('Attack2',1.2,k=>{const w=ease(k/.38),sw=ease((k-.4)/.14),back=ease((k-.62)/.38);
    const up=w*(1-sw),hit=sw*(1-back);
    return {r:base({aLz:58*up+48*hit,aLx:28*up-62*hit,fL:-30*up+18*hit,hL:-30*up,
      aRz:-8*up+6*hit,aRx:-30*hit,fR:-25*hit,
      tw1:38*up-46*hit,tw3:22*up-28*hit,s1:4*up+12*hit,hy:-10*up+14*hit,
      tL:-8*up+6*hit,tR:8*up-14*hit,kL:6+12*hit,kR:6+12*up}),
      p:{spine:new THREE.Vector3(0,-.15-.4*hit,0)}}},false));
  }
  // Hit 0,55 s: zakolísání dozadu
  clips.push(clip('Hit',.55,k=>{const h=k<.22?ease(k/.22):1-ease((k-.22)/.78);
    return {r:base({s1:-16*h,s3:-10*h,hd:-14*h,aLz:6*h,aLx:12*h,aRz:-20*h,fL:-15*h,fR:-15*h,tL:6*h,kL:6+10*h,tR:-8*h,kR:6+14*h,tw1:-6*h}),
      p:{spine:new THREE.Vector3(0,-.2*h,-.35*h)}}},false));
  // Death 1,8 s: podlomí se kolena a rytíř se zřítí na záda
  clips.push(clip('Death',1.8,k=>{const kn=ease(k/.3),fall=ease((k-.25)/.5),bounce=k>.75?S((k-.75)/.25*Math.PI)*(1-(k-.75)/.25)*4:0;
    return {r:{...base({tL:-38*kn+20*fall,tR:-30*kn+24*fall,kL:70*kn-30*fall,kR:62*kn-28*fall,s1:18*kn-30*fall,s3:10*kn-10*fall,hd:10*kn-25*fall,
      aLz:55*fall,aRz:-50*fall,aLx:-20*kn+70*fall,fL:20*fall,fR:15*fall,hL:60*fall}),
      GLTF_created_0_rootJoint:[[X,-86*fall+bounce]]},
      p:{spine:new THREE.Vector3(0,-2.4*kn+1.2*fall,-.6*kn+.4*fall)}}},false));
  return clips;
}
window.RIG={build,makeClips};
