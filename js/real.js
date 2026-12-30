/* ---------- detailed people ----------
   Every figure in the game is still a simple puppet, and all the poses move that puppet.
   The nearest ones wear a real skinned body: just before drawing, the puppet's joints are copied to its skeleton. */
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),QT=()=>new THREE.Quaternion(),DOWN=V3(0,-1,0);
const unpack=(s,T)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer)};
function skeleton(list){const H=list.map(b=>V3(...b[2])),B={},bones=list.map(([n,q],i)=>{const b=new THREE.Bone();b.name=n;B[n]=b;b.position.copy(H[i]);if(q>=0)b.position.sub(H[q]);return b});list.forEach(([,q],i)=>q>=0&&bones[q].add(bones[i]));
  return {H,B,bones,at:n=>H[list.findIndex(b=>b[0]===n)],sk:new THREE.Skeleton(bones,H.map(h=>new THREE.Matrix4().makeTranslation(-h.x,-h.y,-h.z)))}}
const geoOf=q=>{const g=new THREE.BufferGeometry(),f=(s,T,k)=>Float32Array.from(unpack(s,T),v=>v/k);g.setAttribute('position',new THREE.BufferAttribute(f(q.p,Int16Array,16000),3));g.setAttribute('normal',new THREE.BufferAttribute(f(q.n,Int8Array,127),3));if(q.u)g.setAttribute('uv',new THREE.BufferAttribute(unpack(q.u,Uint16Array),2,true));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(unpack(q.j,Uint8Array),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(unpack(q.w,Uint8Array),4,true));g.setIndex(new THREE.BufferAttribute(unpack(q.i,Uint16Array),1));return g};
/* cloth and skin colours of a villager, for each point of the body */
const SKIN0=new THREE.Color(0x7d5033),tintOf=(look,part)=>{const c=new THREE.Color(1,1,1);if(part===0){c.set(look.skin||0x7d5033);c.setRGB(c.r/SKIN0.r,c.g/SKIN0.g,c.b/SKIN0.b);c.lerp(new THREE.Color(1,1,1),.45)}else if(part===3||part===4)c.set(look.coat??0xf1ead9);else if(part===5)c.set(look.cloth??0xf1ead9);else if(part===6)c.set(look.sash??0x8c2f1b);if(part>2&&part<7)c.multiplyScalar(1.18);return c};
/* the skeleton of one person, and how it follows a puppet */
class Body{
  constructor(list){Object.assign(this,skeleton(list));const {at,B}=this,al=(a,b)=>QT().setFromUnitVectors(at(b).clone().sub(at(a)).normalize(),DOWN);
    this.side=['r','l'].map((s,i)=>({U:al('upperarm_'+s,'lowerarm_'+s),F:al('lowerarm_'+s,'hand_'+s),up:B['upperarm_'+s],lo:B['lowerarm_'+s],th:B['thigh_'+s],ca:B['calf_'+s],ft:B['foot_'+s],sg:i?1:-1,
      curl:['index','middle','ring','pinky'].flatMap(f=>[1,2,3].map(k=>B[`${f}_0${k}_${s}`])),ax:at('pinky_01_'+s).clone().sub(at('index_01_'+s)).normalize()}));
    this.root=new THREE.Group();this.root.add(this.bones[0]);this.grip=new THREE.Group();this.grip.position.copy(at('middle_01_l')).lerp(at('hand_l'),.35).sub(at('lowerarm_l'));this.grip.quaternion.copy(this.side[1].F).invert();B.lowerarm_l.add(this.grip);
    this.hip=B.pelvis.position.y;this.amp=0;this.ph=0;this.tt=0}
  sync(p){const {B,side,hip}=this,q1=QS[0],q2=QS[1],e=ES,dt=T-this.tt;if(dt>0){this.amp+=(clamp((p.phase-this.ph)/dt/2.6/3,0,1.25)-this.amp)*Math.min(1,dt*10);this.ph=p.phase;this.tt=T}
    const amp=this.amp,ls=p.low.scale.y,ground=ls<.5,ride=!ground&&ls<.7,b=ride||ground?0:p.bow||0,U=p.up.rotation,ph=p.phase;
    B.pelvis.position.y=ground?.15:ride?.93:hip-b*.13+Math.abs(Math.cos(ph))*.03*Math.min(amp,1)-.012*amp;
    for(const n of SPINE)B[n].rotation.set(U.x/3,U.y/3,0,'YXZ');B.pelvis.rotation.y=ride?0:Math.sin(ph)*.09*amp;
    B.neck_01.rotation.x=p.head.rotation.x*.4-U.x*.15;B.head.rotation.x=p.head.rotation.x*.6-U.x*.2;
    side.forEach((s,i)=>{const f=p.feet[i].rotation,sw=Math.cos(ph)*(i?1:-1),kn=ground?2.25:ride?1.15:.06+Math.max(0,sw)*amp*(.55+.45*Math.max(0,amp-.6))+b*.95,tx=ground?-1.5:ride?-.95:f.x*.8-b*.55-kn*.18;
      s.th.rotation.set(tx,0,s.sg*(ground?.75:ride?.42:-.075));s.ca.rotation.x=kn;s.ft.rotation.x=ground?.3:ride?.25:-(tx+kn)*.7;
      const a=p.arms[i],r=a.rotation,fr=a.children[1].rotation,hold=i&&p.kind;q1.setFromEuler(e.set(r.x,r.y,r.z+s.sg*.01));s.up.quaternion.copy(q1).multiply(s.U);
      q2.setFromEuler(e.set(fr.x-(.22+1.33*Math.max(0,amp-.7)+.12*Math.min(1,amp)+(hold?.35:0)),fr.y,fr.z));q1.multiply(q2).multiply(s.F);s.lo.quaternion.copy(s.up.quaternion).invert().multiply(q1);
      const c=hold?1.05:.16+.5*Math.max(0,amp-.6);for(const k of s.curl)k.quaternion.setFromAxisAngle(s.ax,s.sg*c)});
    if(p.kind==='gun')level(p,.57+1.33*Math.max(0,amp-.7)+.12*Math.min(1,amp));
    if(p.tool&&p.tool.parent!==this.grip){this.grip.add(p.tool);p.tool.position.set(0,0,0)}}
}
const QS=[QT(),QT()],ES=new THREE.Euler(),SPINE=['spine_01','spine_02','spine_03'];
/* a body with its picture, lent to whichever figure is near */
const SHAPES={};
function shape(n){if(SHAPES[n])return SHAPES[n];const D=MODELS[n],tl=new THREE.TextureLoader(),tex=(u,c)=>{const t=tl.load(u);if(c)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=LITE?2:8;return t},tint=n==='man'||n==='woman';
  const S=SHAPES[n]={bones:D.bones,tint,parts:D.parts.map(q=>{const o={map:tex(q.map,1),normalMap:tex(q.nmap),vertexColors:tint,side:q.name==='cloth'?THREE.DoubleSide:THREE.FrontSide};return {geo:geoOf(q),t:unpack(q.t,Uint8Array),m:LITE?new THREE.MeshLambertMaterial(o):new THREE.MeshStandardMaterial({...o,roughness:q.name==='skin'?.62:.88})}})};D.parts=null;return S}
class Wear extends Body{
  constructor(n){const S=shape(n);super(S.bones);this.name=n;this.meshes=S.parts.map(q=>{let g=q.geo;if(S.tint){g=new THREE.BufferGeometry();for(const k in q.geo.attributes)g.setAttribute(k,q.geo.attributes[k]);g.setIndex(q.geo.index);g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(q.t.length*3),3))}
      const m=new THREE.SkinnedMesh(g,q.m);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.userData.t=q.t;m.userData.live=1;this.root.add(m);m.bind(this.sk,new THREE.Matrix4());return m});this.tint=S.tint;
    const u=this.root.updateMatrixWorld;this.root.updateMatrixWorld=f=>{if(this.p)this.sync(this.p);u.call(this.root,f)}}
  put(o){this.owner=o;const p=this.p=o.p;this.ph=p.phase;this.amp=0;this.hidden=[];
    if(o.f){o.f.m.material=GONE;if(o.f.prop){o.f.m.add(o.f.prop)}}else p.g.traverse(m=>{if(!m.isMesh||!m.visible)return;for(let q=m;q;q=q.parent)if(q===p.tool)return;m.visible=false;this.hidden.push(m)});
    if(this.tint){const L=p.look||{};for(const m of this.meshes){const c=m.geometry.attributes.color,C=[0,1,2,3,4,5,6,7,8].map(k=>tintOf(L,k));m.userData.t.forEach((t,i)=>c.setXYZ(i,C[t].r,C[t].g,C[t].b));c.needsUpdate=true}
      if(this.cap){this.cap.removeFromParent();this.cap=null}if(L.hat){this.cap=capOf(L.hat);this.B.head.add(this.cap)}}
    (o.f?o.f.m:p.g).add(this.root);if(this.name==='sirimal'||this.name==='menika')for(const m of this.meshes)m.visible=true}
  drop(){const {p,owner:o}=this;if(p.tool&&p.tool.parent===this.grip){p.arms[1].children[1].add(p.tool);p.tool.position.set(0,-.27,0)}for(const m of this.hidden)m.visible=true;if(o.f){o.f.m.material=figM;o.f.prop&&o.f.prop.removeFromParent()}this.root.removeFromParent();this.owner=this.p=null}
}
const GONE=new THREE.MeshBasicMaterial({visible:false}),CAPS={};
/* a red cap for the police, a wound cloth for estate guards */
function capOf(c){if(!CAPS[c]){const red=c===0x8c2f1b,P=red?[[.112,0],[.114,.02],[.106,.075],[.1,.092],[.03,.1],[0,.1]]:[[.11,0],[.135,.018],[.14,.045],[.118,.07],[.07,.088],[0,.094]],m=M({color:c});
    const g=mergeGeo([[new THREE.LatheGeometry(P.map(q=>new THREE.Vector2(...q)),20),new THREE.Matrix4(),new THREE.Color(c)],[new THREE.TorusGeometry(.113,.009,6,20),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(0,.012,0),new THREE.Color(red?0x1a1614:c).multiplyScalar(red?1:.7)]]);CAPS[c]=g}
  const o=new THREE.Mesh(CAPS[c],figM);o.scale.set(.95,1.05,1.1);o.position.set(0,.085,.005);o.rotation.x=-.12;o.castShadow=true;return o}
const modelOf=L=>L===HERO.sirimal?'sirimal':L===HERO.menika?'menika':L.beard&&L.hat?'disawe':L.coat===0x7a1f4a?'dadu':L.woman?'woman':'man';
const wear=[],WEAR={n:LITE?7:24,r:LITE?16:32};let wearT=0;
/* lend the bodies to the nearest figures */
function dress(dt){if((wearT-=dt)>0)return;wearT=.2;const L=[],cx=camera.position.x,cz=camera.position.z,add=(p,x,z,o,first)=>{const n=modelOf(p.look||{});if(!MODELS[n])return;const d=Math.hypot(x-cx,z-cz),own=p.worn&&p.worn.p===p;if(first||d<WEAR.r*(own?1.15:1))L.push({p,n,d:first?0:d-(own?2:0),...o})};
  for(const k in heroes)if(heroes[k].g.visible)add(heroes[k],0,0,{},true);if(S.prisoner&&S.prisoner.g.visible)add(S.prisoner,0,0,{},true);
  for(const a of actors)if(a.p.g.visible)add(a.p,a.x,a.z,{});for(const c of carts)if(c.m.g.visible)add(c.driver,c.x,c.z,{});for(const f of folk)if(!f.gone&&f.m.visible)add(f.pose,f.x,f.z,{f});
  L.sort((a,b)=>a.d-b.d);L.length=Math.min(L.length,WEAR.n);const ok=new Set(L.map(o=>o.f||o.p));for(const w of wear)if(w.owner&&!ok.has(w.owner.f||w.owner.p))w.drop();
  const has=new Set(wear.filter(w=>w.owner).map(w=>w.owner.f||w.owner.p));let made=0;for(const o of L){if(has.has(o.f||o.p))continue;let w=wear.find(w=>!w.owner&&w.name===o.n);if(!w){if(made++&&S.started&&o.d>6)continue;w=new Wear(o.n);wear.push(w)}w.put(o);if(!o.f)o.p.worn=w}}
/* one still picture of a posed villager, for the crowd further away */
function standIn(p,woman,props){const D=FAR[woman?'woman':'man'],b=new Body(D.bones);b.sync(p);b.root.updateMatrixWorld(true);const mats=b.bones.map((q,i)=>q.matrixWorld.clone().multiply(b.sk.boneInverses[i])),v=V3(),o=V3(),n=V3(),L=p.look,parts=[];
  for(const q of D.parts){const g=q.g||(q.g=geoOf(q)),t=q.tt||(q.tt=unpack(q.t,Uint8Array)),c=q.cc||(q.cc=unpack(q.c,Uint8Array)),N=g.attributes.position.count,A=new Float32Array(N*3),B=new Float32Array(N*3),C=new Float32Array(N*3),P=g.attributes.position,Q=g.attributes.normal,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,col=new THREE.Color(),T9=[0,1,2,3,4,5,6,7,8].map(k=>tintOf(L,k));
    for(let i=0;i<N;i++){o.set(0,0,0);n.set(0,0,0);for(let k=0;k<4;k++){const w=sw[i*4+k]/255;if(!w)continue;const m=mats[si[i*4+k]];o.addScaledVector(v.fromBufferAttribute(P,i).applyMatrix4(m),w);n.addScaledVector(v.fromBufferAttribute(Q,i).transformDirection(m),w)}
      o.toArray(A,i*3);n.normalize().toArray(B,i*3);col.setRGB(c[i*3]/255,c[i*3+1]/255,c[i*3+2]/255,THREE.SRGBColorSpace).multiply(T9[t[i]]).toArray(C,i*3)}
    const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(A,3));r.setAttribute('normal',new THREE.BufferAttribute(B,3));r.setAttribute('color',new THREE.BufferAttribute(C,3));r.setIndex(g.index);parts.push([r,new THREE.Matrix4()])}
  return mergeGeo([...parts,...props])}
/* the big pictures arrive after the game has opened, so a weak signal never holds up the start */
const MODELS=self.MODELS=self.MODELS||{};
const LOOKS=['sirimal','man','woman','menika','disawe','dadu'];
async function loadLooks(){for(const n of LOOKS)for(let k=0;k<4&&!MODELS[n];k++)await new Promise(r=>{const s=document.createElement('script');s.src=`js/m-${n}.js?v=${VER}${k?'r'+k:''}`;s.onload=r;s.onerror=()=>setTimeout(r,[800,3000,9000,20000][k]);document.head.append(s)})}
