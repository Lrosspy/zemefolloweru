const info=(r,names)=>{r.out.updateMatrixWorld(true);const o={};for(const n of names){const b=r.B[n];if(b){const p=b.getWorldPosition(new THREE.Vector3());o[n]=p.toArray().map(v=>+v.toFixed(1))}}return o};
window.ANIMS={
 bojP:async()=>{const r=await DR.bake('bojovnik.glb');r.clips=[];r.info=JSON.stringify(info(r,Object.keys(r.B).filter(n=>/root_x|spine|neck|head|shoulder_|arm_stretch_|forearm_stretch_|hand_|thigh_stretch|leg_stretch|foot_|toes/.test(n)&&!/dupli|index|middle|pinky|ring|thumb/.test(n))));return r},
 bojT:async()=>{const r=await DR.bake('bojovnik.glb');r.clips=r.clipsSrc;r.info=r.clipsSrc.map(c=>c.name+c.duration).join();return r},
 drakP:async()=>{const r=await DR.bake('drak.glb',{ry:Math.PI});r.clips=[];r.info=JSON.stringify(info(r,Object.keys(r.B).filter(n=>/^(Origin|pelvis|spine\d|chest|neck\d|head|jaw|upperWing|lowerWing|wingHand|shoulder|upperArm|forearm|hand|Hip|thigh|lowerLeg|ankle|foot|tail(1|5|10|14))[._]/.test(n)&&!/end/.test(n))));return r},
};
ANIMS.drakH=async()=>{const r=await DR.bake('drak.glb',{ry:Math.PI});r.clips=[];r.out.updateMatrixWorld(true);const L=[];
 for(const b of r.bones){if(/end|Toe|pointer|thumb|middle|ring|pinky|lip|jowl|tongue|Eye|eyelid|horn|sternum|tail([2-46-9]|1[0-3])_/.test(b.name)&&!/wing/.test(b.name))continue;const p=b.getWorldPosition(new THREE.Vector3());L.push(b.name+'<'+(b.parent.name||'-')+' '+p.toArray().map(v=>v.toFixed(0)).join(','))}r.info=L.join('\n');return r};
ANIMS.grid=async(f,ry,mx)=>{const T=THREE,gl=await DR.load(f||window.GF),sc=gl.scene;if(window.GRY)sc.rotation.y=window.GRY;sc.updateMatrixWorld(true);
 let bb=new T.Box3().setFromObject(sc);const k=16/(bb.max.y-bb.min.y);const w=new T.Group();w.add(sc);w.scale.set(window.GMX?-k:k,k,k);w.updateMatrixWorld(true);bb=new T.Box3().setFromObject(w);
 w.position.set(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);const out=new T.Group();out.add(w);
 const pts=[];for(let i=-8;i<=8;i++){pts.push(new T.Vector3(i,0,0),new T.Vector3(i,16,0),new T.Vector3(0,0,i),new T.Vector3(0,16,i))}for(let y=0;y<=16;y++){pts.push(new T.Vector3(-8,y,0),new T.Vector3(8,y,0),new T.Vector3(0,y,-8),new T.Vector3(0,y,8))}
 const ls=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xffff00,depthTest:false,transparent:true,opacity:.5}));ls.renderOrder=5;out.add(ls);
 bb=new T.Box3().setFromObject(w);return {out,bones:[],clips:[],info:JSON.stringify([bb.min,bb.max])}};
ANIMS.boj=async()=>{const r=await DR.bake('bojovnik.glb');const {X,Y,Z,S,C,TAU,ease,armQ,mixv:M}=DR;const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const N={hip:'root_x_03',s1:'spine_01_x_04',s2:'spine_02_x_05',s3:'spine_03_x_06',nk:'neck_x_011',hd:'head_x_012',uaL:'arm_stretch_l_014',faL:'forearm_stretch_l_00',uaR:'arm_stretch_r_038',faR:'forearm_stretch_r_040',
  thL:'thigh_stretch_l_062',shL:'leg_stretch_l_063',ftL:'foot_l_064',thR:'thigh_stretch_r_068',shR:'leg_stretch_r_069',ftR:'foot_r_070',wL:'shoulder_dupli_001_l_074',wR:'shoulder_dupli_001_r_084'};
 const B={};for(const k in N)B[k]=r.B[N[k]];const mk=DR.clipMaker(B);
 const RU=[2.4,.6,-.2],RF=[1.5,.1,1],fl=a=>[-a[0],a[1],a[2]];
 const HANG=[[.3,-1,.1],[.15,-.6,.8]],GUARD=[[.45,-.7,.5],[-.25,.55,.8]],PUNCH=[[.1,.08,1],[-.05,.05,1]],BACK=[[.45,-.45,-.75],[-.05,.55,.85]],UP=[[.35,1,.05],[-.05,1,-.35]],SMASH=[[.15,-.25,1],[0,-.7,.7]];
 const arm=(o,aL,aR)=>{const [a,b]=armQ(RU,RF,aL[0],aL[1]),[c,d]=armQ(fl(RU),fl(RF),fl(aR[0]),fl(aR[1]));o.q={uaL:a,faL:b,uaR:c,faR:d};return o};
 const mix=(A,Bb,k)=>[M(A[0],Bb[0],k),M(A[1],Bb[1],k)];
 const pose=(o={})=>({s1:[[X,o.b1||0],[Y,o.t1||0]],s2:[[X,o.b2||0],[Y,o.t2||0]],s3:[[X,o.b3||0],[Y,o.t3||0]],hd:[[X,o.hd||0]],
  thL:[[X,-(o.tL||0)],[Z,-3]],shL:[[X,o.kL||0]],ftL:[[X,o.fL||0]],thR:[[X,-(o.tR||0)],[Z,3]],shR:[[X,o.kR||0]],ftR:[[X,o.fR||0]],
  wL:[[Z,o.w||0]],wR:[[Z,-(o.w||0)]],hip:[[X,o.hx||0],[Y,o.hy||0]]});
 const clips=[];
 clips.push(mk('Idle',2.4,k=>{const b=S(k*TAU);const g=mix(HANG,GUARD,.45+.05*b);return arm({r:pose({b2:3+2*b,hd:-2*b,kL:8,kR:8,tL:5,tR:5,fL:-3,fR:-3,w:4*b}),p:{hip:V(0,-.25-.08*b,0)}},g,g)}));
 clips.push(mk('Walk',1.1,k=>{const a=k*TAU,s=S(a),kn=x=>Math.max(0,S(x+.9))*45+6;const g=mix(HANG,GUARD,.3);
  const sw=(A,z)=>[[A[0][0],A[0][1],A[0][2]+z],[A[1][0],A[1][1],A[1][2]+z*.5]];
  return arm({r:pose({tL:28*s,tR:-28*s,kL:kn(a),kR:kn(a+Math.PI),fL:-8*s,fR:8*s,b2:8,t2:6*s,hy:-5*s,w:6*S(2*a)}),p:{hip:V(0,-.4-.25*Math.abs(C(a)),0)}},sw(g,-.5*s),sw(g,.5*s))}));
 // Attack: levá přímá pěst (nápřah 0–40 %, úder 40–55 %, návrat)
 clips.push(mk('Attack',1.1,k=>{const w=ease(k/.4),h=ease((k-.4)/.13),bk=ease((k-.62)/.38),up=w*(1-h),hit=h*(1-bk);
  const L=mix(mix(mix(HANG,GUARD,.45),BACK,up),PUNCH,hit),R=mix(mix(HANG,GUARD,.45),GUARD,up+hit);
  return arm({r:pose({t2:22*up-30*hit,t3:10*up-15*hit,b2:3+10*hit,tL:10*hit,kL:10+15*hit,kR:12,tR:-8*hit,w:10*up}),p:{hip:V(0,-.4-.4*hit,.9*hit)}},L,R)}));
 // Attack2: drtivý úder oběma pěstmi shora
 clips.push(mk('Attack2',1.3,k=>{const w=ease(k/.42),h=ease((k-.42)/.13),bk=ease((k-.65)/.35),up=w*(1-h),hit=h*(1-bk);
  const A=mix(mix(mix(HANG,GUARD,.45),UP,up),SMASH,hit);
  return arm({r:pose({b2:-10*up+25*hit,b3:-5*up+10*hit,hd:-8*up+6*hit,kL:8+25*hit,kR:8+25*hit,tL:12*hit,tR:12*hit,w:-12*up+20*hit}),p:{hip:V(0,-.3+.3*up-1.1*hit,.6*hit)}},A,A)}));
 clips.push(mk('Hit',.55,k=>{const h=k<.22?ease(k/.22):1-ease((k-.22)/.78);const g=mix(mix(HANG,GUARD,.45),UP,.3*h);return arm({r:pose({b2:-12*h,hd:-10*h,kL:8,kR:8}),p:{hip:V(0,-.25,-.6*h)}},g,g)}));
 clips.push(mk('Death',1.8,k=>{const kn=ease(k/.3),f=ease((k-.25)/.5);const g=mix(mix(HANG,GUARD,.45),[[.9,.2,-.2],[1,.1,0]],f);return arm({r:pose({kL:70*kn*(1-f)+10,kR:70*kn*(1-f)+10,tL:40*kn*(1-f),tR:40*kn*(1-f),b2:20*kn,hx:-85*f,w:-20*f}),p:{hip:V(0,-2.5*kn*(1-f)-5.2*f,-3*f)}},g,g)}));
 r.clips=clips;r.rest=r.bones.map(b=>[b,b.position.clone(),b.quaternion.clone()]);r.out.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(r.out);r.info=JSON.stringify({bb,chest:B.ch.getWorldPosition(V(0,0,0)),head:B.hd.getWorldPosition(V(0,0,0))});return r};
ANIMS.bojH=async()=>{const r=await DR.bake('bojovnik.glb');r.clips=[];const used=new Set();r.out.traverse(o=>{if(o.isSkinnedMesh){const a=o.geometry.attributes.skinIndex,w=o.geometry.attributes.skinWeight;for(let i=0;i<a.count;i++){if(w.getX(i)>.1)used.add(a.getX(i));if(w.getY(i)>.1)used.add(a.getY(i))}}});
 r.info=r.bones.filter(b=>!/index|middle|pinky|ring|thumb|breast/.test(b.name)).map(b=>(used.has(r.bones.indexOf(b))?'*':' ')+b.name+'<'+b.parent.name).join('\n');return r};
ANIMS.drak=async()=>{const r=await DR.bake('drak.glb',{ry:Math.PI,par:{wingHandL_08:'lowerWingL_085',wingHandR_0147:'lowerWingR_091',handL_0122:'forearmL_089',handR_0177:'forearmR_095',footL_0133:'ankleL_0116',footR_0188:'ankleR_0121'}});
 const {X,Y,Z,S,C,TAU,ease}=DR;const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const N={o:'Origin_04',pel:'pelvis_038',ch:'chest_043',n1:'neck1_044',n2:'neck2_045',n3:'neck3_046',n4:'neck4_047',n5:'neck5_048',hd:'head_049',jaw:'jaw_050',
  uwL:'upperWingL_084',lwL:'lowerWingL_085',whL:'wingHandL_08',uwR:'upperWingR_090',lwR:'lowerWingR_091',whR:'wingHandR_0147',
  thL:'thighL_0114',llL:'lowerLegL_0115',thR:'thighR_0118',llR:'lowerLegR_0119',uaL:'upperArmL_087',elL:'elbowL_088',uaR:'upperArmR_093',elR:'elbowR_094',s3:'spine3_040',s1:'spine1_042'};
 for(let i=1;i<=14;i++)N['t'+i]='tail'+i+'_0'+(98+i);
 const B={};for(const k in N){B[k]=r.B[N[k]];if(!B[k])console.log('chybí',N[k])}const mk=DR.clipMaker(B);
 const LIFT=13;
 // o: f=mávnutí (stupně), n=sklon krku, nk=natočení krku, jaw, tail=vlnění, roll
 const pose=(o={})=>{const sw=o.sweep??1;const R={uwL:[[Y,12*sw],[Z,o.wu||0]],lwL:[[Y,22*sw],[Z,o.wl||0]],whL:[[Y,28*sw],[Z,o.wh||0]],uwR:[[Y,-12*sw],[Z,-(o.wu||0)]],lwR:[[Y,-22*sw],[Z,-(o.wl||0)]],whR:[[Y,-28*sw],[Z,-(o.wh||0)]],
   thL:[[X,o.leg??70]],thR:[[X,o.leg??70]],llL:[[X,(o.leg2??35)]],llR:[[X,(o.leg2??35)]],uaL:[[X,o.arm??-50]],uaR:[[X,o.arm??-50]],elL:[[X,60]],elR:[[X,60]],
   n1:[[X,o.n1||0],[Y,o.y1||0]],n2:[[X,o.n2||0],[Y,o.y2||0]],n3:[[X,o.n3||0],[Y,o.y3||0]],n4:[[X,o.n4||0]],hd:[[X,o.hd||0]],jaw:[[X,o.jaw||0]],
   o:[[X,o.px||0],[Z,o.roll||0]]};
  for(let i=1;i<=14;i++)R['t'+i]=[[Y,(o.tw||0)*S((o.tph||0)-i*.45)],[X,(o.tx||0)]];return R};
 const flap=(ph,amp=1)=>({wu:(10+30*S(ph))*amp,wl:(12*S(ph-.9))*amp,wh:(10*S(ph-1.6))*amp});
 const clips=[];
 clips.push(mk('Idle',2.0,k=>{const a=k*TAU;return {r:pose({...flap(a),n1:-4+3*S(a),hd:4-3*S(a),jaw:4+3*S(a*2),tw:6,tph:a,tx:-1}),p:{o:V(0,LIFT-1.2*S(a+.6),0)}}}));
 clips.push(mk('Walk',1.6,k=>{const a=k*TAU*2;return {r:pose({...flap(a,1.1),px:6,n1:-6,hd:6,jaw:3,tw:9,tph:a*.5,tx:-1}),p:{o:V(0,LIFT-1.5*S(a+.6),0)}}}));
 // Attack: kousnutí dopředu a dolů (nápřah 0–40 %, kousnutí 40–55 %)
 clips.push(mk('Attack',1.4,k=>{const a=k*TAU,w=ease(k/.4),h=ease((k-.4)/.14),bk=ease((k-.62)/.38),up=w*(1-h),hit=h*(1-bk);const jaw=Math.max(0,ease((k-.25)/.2)-ease((k-.5)/.06));
  return {r:pose({...flap(a,.8),n1:-20*up+22*hit,n2:-8*up+12*hit,n3:-5*up+10*hit,hd:18*up-10*hit,jaw:4+38*jaw,px:-6*up+10*hit,tw:6,tph:a,tx:-1}),p:{o:V(0,LIFT-2*up-5*hit,-2*up+5*hit)}}}));
 // Attack2: boční chňapnutí (krk se rozmáchne do strany a švihne zpět)
 clips.push(mk('Attack2',1.4,k=>{const a=k*TAU,w=ease(k/.42),h=ease((k-.42)/.14),bk=ease((k-.62)/.38),up=w*(1-h),hit=h*(1-bk);const jaw=Math.max(0,ease((k-.3)/.15)-ease((k-.52)/.06));
  return {r:pose({...flap(a,.8),y1:-28*up+22*hit,y2:-15*up+12*hit,y3:-8*up+8*hit,n1:-6*up+18*hit,n2:8*hit,hd:-6*hit,jaw:4+40*jaw,roll:-6*up+8*hit,tw:10,tph:a,tx:-1}),p:{o:V(0,LIFT-4*hit,3*hit)}}}));
 clips.push(mk('Hit',.6,k=>{const h=k<.25?ease(k/.25):1-ease((k-.25)/.75);return {r:pose({...flap(1.2,1),n1:-15*h,hd:12*h,jaw:15*h,px:-8*h,tw:6,tx:-1}),p:{o:V(0,LIFT+1.5*h,-3*h)}}}));
 clips.push(mk('Death',2.0,k=>{const f=ease(k/.6),g=ease((k-.5)/.4);return {r:pose({wu:8-30*f,wl:-10*f,wh:-10*f,n1:15*f,n2:10*f,hd:-5*f,jaw:25*f,leg:70-60*f,leg2:35-35*f,arm:-50+50*f,roll:55*g,tw:4*(1-f),tx:-1+4*f}),p:{o:V(0,LIFT*(1-f)-4*f,0)}}}));
 r.clips=clips;r.rest=r.bones.map(b=>[b,b.position.clone(),b.quaternion.clone()]);r.out.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(r.out);r.info=JSON.stringify({bb,chest:B.ch.getWorldPosition(V(0,0,0)),head:B.hd.getWorldPosition(V(0,0,0))});return r};
ANIMS.pes=async()=>{const cx=.9;const r=await DR.rigJ('pes.glb',{ry:-.235,joints:[['root',null,[0,0,0]],['body','root',[cx,9,-2.5]],['chest','body',[cx,10,5.2]],['neck','chest',[cx,11,7.3]],
  ['hC','neck',[1,12.6,8.8]],['hL','neck',[4.2,11.6,8.4]],['hR','neck',[-2.8,11.8,8.4]],
  ['fL','chest',[3.3,7.2,6.3]],['fL2','fL',[3,3.8,6.6]],['fR','chest',[-1.5,7.2,6.3]],['fR2','fR',[-1.8,3.8,6.6]],
  ['bL','body',[3.8,8.6,-2.4]],['bL2','bL',[4.8,3.6,-4.4]],['bR','body',[-2,8.6,-2.4]],['bR2','bR',[-3.2,3.6,-4.4]],
  ['t1','body',[.5,11,-4.3]],['t2','t1',[-.3,6,-8]],['t3','t2',[-.6,7.5,-11]]],
  tips:{body:[cx,10,5.2],hC:[1,12.8,12.8],hL:[4.8,10.8,11.8],hR:[-4.6,11.4,11.8],fL2:[2.9,.2,7.4],fR2:[-2.3,.2,7.4],bL2:[5.2,.2,-2.8],bR2:[-3.6,.2,-3.2],t3:[-.8,10.5,-12.8],neck:[cx,11.8,8.4]}});
 const {X,Y,Z,S,C,TAU,ease}=DR;const V=(x,y,z)=>new THREE.Vector3(x,y,z);const mk=DR.clipMaker(r.B);
 const pose=(o={})=>{const H=(n,x,y)=>[[X,x||0],[Y,y||0]];return {body:[[X,o.bx||0],[Z,o.roll||0]],chest:[[X,o.cx||0]],neck:[[X,o.nx||0],[Y,o.ny||0]],
  hC:H(0,o.c,o.cy),hL:H(0,o.l,o.ly),hR:H(0,o.r,o.ry),fL:[[X,-(o.fL||0)]],fL2:[[X,o.fL2||0]],fR:[[X,-(o.fR||0)]],fR2:[[X,o.fR2||0]],bL:[[X,-(o.bL||0)]],bL2:[[X,o.bL2||0]],bR:[[X,-(o.bR||0)]],bR2:[[X,o.bR2||0]],
  t1:[[Y,o.tw||0],[X,o.tx||0]],t2:[[Y,(o.tw||0)*.8]],t3:[[Y,(o.tw||0)*.6]]}};
 const clips=[];
 clips.push(mk('Idle',2.2,k=>{const a=k*TAU,b=S(a);return {r:pose({cx:-1.5*b,c:3*S(a+1),l:4*S(a+2.5),ly:5*S(a),r:4*S(a+.4),ry:-5*S(a+1),tw:12*S(a*2),tx:-3}),p:{body:V(0,-.15*b,0)}}}));
 clips.push(mk('Walk',.9,k=>{const a=k*TAU,s=S(a),kn=x=>Math.max(0,S(x))*30;
  return {r:pose({fL:25*s,fR:-25*s,bL:-25*s,bR:25*s,fL2:-kn(a+Math.PI)*.0+kn(-a)*.6,fR2:kn(a)*.6,bL2:kn(a)*.9,bR2:kn(a+Math.PI)*.9,nx:3*S(2*a),c:-3*S(2*a),l:-4*S(2*a+.5),r:-4*S(2*a+1),tw:15*s,tx:-5,roll:2*s}),p:{body:V(0,-.25*Math.abs(C(a)),0)}}}));
 // Attack: prostřední hlava kousne dopředu, tělo se vrhne
 clips.push(mk('Attack',1.0,k=>{const w=ease(k/.4),h=ease((k-.4)/.12),bk=ease((k-.6)/.4),up=w*(1-h),hit=h*(1-bk);
  return {r:pose({bx:5*up-6*hit,cx:4*up-5*hit,nx:-14*up+16*hit,c:-18*up+30*hit,l:-6*up+10*hit,r:-6*up+10*hit,fL:-8*up+18*hit,fR:-8*up+18*hit,bL:6*up-10*hit,bR:6*up-10*hit,tw:0,tx:-8*up+4*hit}),p:{body:V(0,.3*up-.4*hit,-.8*up+1.8*hit)}}}));
 // Attack2: boční hlavy chňapnou jedna po druhé
 clips.push(mk('Attack2',1.1,k=>{const w=ease(k/.35),up=w*(1-ease((k-.4)/.1)),h1=Math.max(0,ease((k-.38)/.08)-ease((k-.55)/.12)),h2=Math.max(0,ease((k-.48)/.08)-ease((k-.68)/.15)),bk=ease((k-.7)/.3);
  return {r:pose({nx:-6*up+10*(h1+h2)*(1-bk),c:-8*up,l:-20*up+35*h1,ly:-15*h1,r:-20*up+35*h2,ry:15*h2,ny:-8*h1+8*h2,cx:3*up-3*(h1+h2),tx:-5,tw:10*up}),p:{body:V(0,.2*up-.3*(h1+h2),.9*(h1+h2))}}}));
 clips.push(mk('Hit',.5,k=>{const h=k<.25?ease(k/.25):1-ease((k-.25)/.75);return {r:pose({nx:-15*h,c:-12*h,l:-10*h,r:-10*h,bx:-4*h,tx:-10*h}),p:{body:V(0,0,-.8*h)}}}));
 clips.push(mk('Death',1.6,k=>{const f=ease(k/.55),g=ease((k-.3)/.5);return {r:pose({roll:80*g,fL:20*f,fR:20*f,bL:-15*f,bR:-15*f,nx:15*f,c:20*f,l:25*f,r:25*f,tw:0,tx:10*f}),p:{body:V(-1.5*g,-4*f,0)}}}));
 r.clips=clips;r.rest=r.bones.map(b=>[b,b.position.clone(),b.quaternion.clone()]);return r};
ANIMS.drakW=async()=>{const r=await ANIMS.drak();const cnt={};r.out.traverse(o=>{if(!o.isSkinnedMesh)return;const P=o.geometry.attributes.position,I=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight;
 for(let i=0;i<P.count;i++){const y=P.getY(i),x=P.getX(i),z=P.getZ(i);if(y<5&&x>1&&x<6&&z<-4&&z>-16){const n=o.skeleton.bones[I.getX(i)].name;cnt[n]=(cnt[n]||0)+1}}});
 const chain=[];let b=r.B['footL_0133'];while(b){chain.push(b.name);b=b.parent}r.info=JSON.stringify(cnt)+' | '+chain.join('<');return r};
