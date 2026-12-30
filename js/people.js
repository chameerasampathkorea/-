/* ---------- people ---------- */
function person({cloth=0xf1ead9,coat=0xf1ead9,skin=0x7d5033,hat=null,bun=true,beard=false,woman=false,sash=0x8c2f1b}={}){
  const g=new THREE.Group(),low=new THREE.Group(),up=new THREE.Group();up.position.y=.92;g.add(low,up);scene.add(g);
  const mc=M({color:cloth}),mk=M({color:coat}),ms=M({color:skin}),hair=M({color:beard?0xd8d2c4:0x17110d});
  const add=(geo,m,x,y,z,p)=>mesh(geo,m,x,y,z,p);
  add(new THREE.CylinderGeometry(.19,.25,.8,14),mc,0,.52,0,low);
  const feet=[-.1,.1].map(x=>{const f=new THREE.Group();f.position.set(x,.5,0);low.add(f);add(new THREE.CapsuleGeometry(.055,.28,3,8),ms,0,-.28,0,f);add(new THREE.BoxGeometry(.1,.06,.24),ms,0,-.46,.05,f);return f});
  add(new THREE.CylinderGeometry(.215,.2,.09,14),M({color:sash}),0,0,0,up);
  const t=add(new THREE.CapsuleGeometry(.19,.27,5,14),mk,0,.26,0,up);t.scale.z=.72;
  add(new THREE.CylinderGeometry(.06,.07,.12,10),ms,0,.55,0,up);
  const head=new THREE.Group();head.position.y=.72;up.add(head);
  const sk=add(new THREE.SphereGeometry(.135,18,14),ms,0,0,0,head);sk.scale.set(.92,1.15,1);
  const h=add(new THREE.SphereGeometry(.142,16,10,0,7,0,1.5),hair,0,.03,-.015,head);h.scale.y=1.05;
  if(bun)add(new THREE.SphereGeometry(.07,10,8),hair,0,-.02,-.16,head);
  for(const x of[-.05,.05])add(new THREE.SphereGeometry(.014,6,6),mat.iron,x,.02,.125,head);
  add(new THREE.ConeGeometry(.022,.05,6),ms,0,-.02,.145,head);
  if(beard){const b=add(new THREE.SphereGeometry(.1,12,10),hair,0,-.12,.06,head);b.scale.set(.85,.8,.7)}
  if(hat){const k=add(new THREE.CylinderGeometry(.23,.15,.12,4),M({color:hat}),0,.19,0,head);k.rotation.y=Math.PI/4;add(new THREE.SphereGeometry(.04,8,8),mat.brass,0,.28,0,head)}
  const arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.23,.42,0);a.rotation.z=s*.12;up.add(a);add(new THREE.CapsuleGeometry(.055,.26,4,8),mk,0,-.16,0,a);const f=new THREE.Group();f.position.y=-.32;a.add(f);add(new THREE.CapsuleGeometry(.042,.22,4,8),ms,0,-.13,0,f);return a});
  if(woman){low.children[0].scale.set(1.12,1,1.12);mesh(new THREE.TorusGeometry(.2,.035,6,16),mk,0,.03,0,up).rotation.x=Math.PI/2;mesh(new THREE.SphereGeometry(.09,10,8),hair,0,.05,-.17,head)}
  compact(g);return {g,up,low,feet,arms,head,phase:0,bow:0};
}
function pose(p,speed,bow,dt,t){p.phase+=speed*dt*2.6;const s=Math.min(speed/3,1.25)*Math.sin(p.phase);p.feet[0].rotation.x=s*.55;p.feet[1].rotation.x=-s*.55;p.arms[0].rotation.x=-s*.6;p.arms[1].rotation.x=s*.6;p.bow+=(bow-p.bow)*Math.min(1,dt*10);p.up.rotation.x=p.bow*1.05+Math.min(speed,6)*.018;p.up.position.y=.92-p.bow*.17+Math.sin(t*1.8)*.004+Math.abs(Math.cos(p.phase))*.025*Math.min(speed,3)/3;p.low.scale.y=1-p.bow*.16;p.head.rotation.x=-p.bow*.6}

function makeElephant(tusk=1,dark=false){
const ele=new THREE.Group();scene.add(ele);const eM=M({color:dark?0x57504c:0x6e6660}),eS=(r,x,y,z,sx,sy,sz,p=ele)=>{const o=mesh(new THREE.SphereGeometry(r,20,14),eM,x,y,z,p);o.scale.set(sx,sy,sz);return o};
eS(1,0,1.95,0,.95,1,1.45);const legs=[];for(const x of[-.5,.5])for(const z of[-.85,.85]){const l=new THREE.Group();l.position.set(x,1.5,z);ele.add(l);mesh(new THREE.CylinderGeometry(.24,.29,1.5,12),eM,0,-.75,0,l);legs.push(l)}
const eHead=new THREE.Group();eHead.position.set(0,2.4,1.5);ele.add(eHead);eS(.62,0,0,.1,.9,1.1,.95,eHead);
const ears=[-1,1].map(s=>{const e=new THREE.Group();e.position.set(s*.45,.1,-.05);eHead.add(e);eS(.5,s*.25,-.15,0,.75,1,.12,e);mesh(new THREE.ConeGeometry(.055*tusk,.6*tusk,8),mat.cloth,s*.24,-.42-.2*tusk,.45+.12*tusk,eHead).rotation.x=2.2-.25*(tusk-1);mesh(new THREE.SphereGeometry(.04,8,8),mat.iron,s*.42,.12,.5,eHead);return e});
const trunk=[];{let p=eHead;for(let i=0;i<7;i++){const s=new THREE.Group();s.position.set(0,i?-.27:-.15,i?0:.58);p.add(s);mesh(new THREE.CylinderGeometry(.2-i*.02,.185-i*.02,.31,10),eM,0,-.13,0,s);trunk.push(s);p=s}}
return beast('elephant',{g:ele,head:eHead,ears,trunk,legs,phase:0},[ele,eHead,...ears,...trunk,...legs],dark?0xd8d0cc:0xffffff,tusk);
}
/* gives a person a staff, musket or torch in the right hand */
function arm(p,kind){const h=p.arms[1].children[1];if(p.tool)p.tool.removeFromParent();p.tool=null;p.kind=kind;if(!kind)return;const g=new THREE.Group();g.position.y=-.27;h.add(g);p.tool=g;
  if(kind==='staff')mesh(new THREE.CylinderGeometry(.022,.026,1.75,7),mat.wood,0,0,.35,g).rotation.x=Math.PI/2;
  if(kind==='gun'){const c=(a,b,l,m,y,z)=>mesh(new THREE.CylinderGeometry(a,b,l,8),m,0,y,z,g).rotation.x=Math.PI/2;c(.011,.014,.78,mat.iron,.045,.56);c(.021,.026,.62,mat.wood,.02,.44);mesh(new THREE.BoxGeometry(.036,.05,.24),mat.iron,0,.035,.05,g);const s=mesh(new THREE.BoxGeometry(.042,.115,.36),mat.wood,0,-.045,-.25,g);s.rotation.x=.2;mesh(new THREE.BoxGeometry(.04,.055,.2),mat.wood,0,-.01,-.02,g);mesh(new THREE.BoxGeometry(.026,.05,.08),mat.iron,0,-.015,.1,g);const b=mesh(new THREE.SphereGeometry(.014,8,6),mat.iron,.05,.03,-.03,g);b.castShadow=false;mesh(new THREE.BoxGeometry(.006,.03,.012),mat.iron,0,.075,.92,g)}
  if(kind==='torch'){mesh(new THREE.CylinderGeometry(.025,.02,.8,7),mat.dark,0,0,.2,g).rotation.x=1.2;mesh(new THREE.ConeGeometry(.09,.28,7),flame,0,.2,.6,g)}}
function makeHorse(color=0x6b3f22){
  const g=new THREE.Group();scene.add(g);const m=M({color}),dk=M({color:0x1c1310});const S=(r,x,y,z,a,b,c,p=g,q=m)=>{const o=mesh(new THREE.SphereGeometry(r,16,12),q,x,y,z,p);o.scale.set(a,b,c);return o};
  S(.42,0,1.25,-.05,.8,.92,1.75);S(.36,0,1.28,.5,.82,1.05,.9);S(.38,0,1.3,-.55,.88,1,.9);
  const neck=new THREE.Group();neck.position.set(0,1.45,.68);g.add(neck);const n=mesh(new THREE.CylinderGeometry(.13,.23,.85,10),m,0,.32,.2,neck);n.rotation.x=.6;S(.17,0,.72,.52,.75,.85,1.15,neck);const mz=mesh(new THREE.CylinderGeometry(.075,.12,.4,10),m,0,.6,.74,neck);mz.rotation.x=1.95;for(const s of[-1,1])mesh(new THREE.ConeGeometry(.045,.16,6),m,s*.08,.92,.46,neck);const mane=mesh(new THREE.BoxGeometry(.05,.75,.16),dk,0,.42,.05,neck);mane.rotation.x=.6;
  const tail=mesh(new THREE.ConeGeometry(.1,.9,7),dk,0,1.05,-.98,g);tail.rotation.x=2.9;
  const legs=[];for(const z of[.55,-.62])for(const x of[-.19,.19]){const l=new THREE.Group();l.position.set(x,1.05,z);g.add(l);mesh(new THREE.CylinderGeometry(.09,.065,.55,8),m,0,-.25,0,l);const k=new THREE.Group();k.position.y=-.5;l.add(k);mesh(new THREE.CylinderGeometry(.055,.045,.5,8),m,0,-.24,0,k);mesh(new THREE.CylinderGeometry(.06,.075,.09,8),dk,0,-.5,0,k);l.knee=k;legs.push(l)}
  mesh(new THREE.BoxGeometry(.6,.08,.7),mat.red,0,1.64,-.05,g);
  return beast('horse',{g,legs,neck,tail:{rotation:{}},phase:rnd()*6},[g,neck,...legs,...legs.map(l=>l.knee)],color);
}
function poseHorse(h,sp,dt){h.phase+=dt*(sp>.3?3+sp*.85:0);const a=Math.min(1,sp/7),gal=sp>8;h.legs.forEach((l,i)=>{const p=h.phase+(gal?[0,.5,2.6,3.1][i]:[0,Math.PI,Math.PI,0][i]);l.rotation.x=Math.sin(p)*.75*a;l.knee.rotation.x=Math.max(0,Math.cos(p))*1.1*a});h.neck.rotation.x=Math.sin(h.phase+1)*.09*a;h.tail.rotation.x=2.9-a*.7;h.bob=Math.abs(Math.sin(h.phase))*.1*a}
function poseElephant(e,sp,dt,t){e.phase+=dt*(sp*.75);const a=Math.min(1,sp/3);e.legs.forEach((l,i)=>l.rotation.x=Math.sin(e.phase+[0,Math.PI,Math.PI*.5,Math.PI*1.5][i])*.42*a);e.ears.forEach((q,i)=>q.rotation.y=(i?-1:1)*(.35+Math.sin(t*1.7+sp)*.3));e.trunk.forEach((s,i)=>s.rotation.x=(i?.05:-.25)+Math.sin(t*.9-i*.5)*.09-(e.charge||0)*.28);e.head.rotation.y=Math.sin(t*.4)*.12*(1-a)}
function sit(p,on,f=1){p.low.scale.y=on?.55:1;p.feet.forEach((q,i)=>q.rotation.z=on?(i?.5:-.5):0);p.sitting=on}
function makeCart(){const g=new THREE.Group();scene.add(g);const b=(w,h,d,x,y,z,m=mat.wood)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,g);b(1.5,.12,2.4,0,.95,0);const c=mesh(new THREE.CylinderGeometry(.95,.95,2.3,14,1,true,-Math.PI/2,Math.PI),thatch,0,1.05,0,g);c.rotation.set(Math.PI/2,Math.PI,0,'XYZ');c.material=thatch;
  const wheels=[-1,1].map(s=>{const w=new THREE.Group();w.position.set(s*.88,.75,0);g.add(w);mesh(new THREE.TorusGeometry(.7,.055,6,20),mat.dark,0,0,0,w).rotation.y=Math.PI/2;for(let i=0;i<4;i++)mesh(new THREE.BoxGeometry(.05,1.36,.06),mat.wood,0,0,0,w).rotation.x=i*Math.PI/4;return w});b(.1,.1,2.2,0,.95,2);
  const m=M({color:0xd8cbb4}),ox=new THREE.Group();ox.position.z=2.6;g.add(ox);const e=(r,x,y,z,a,c,d)=>{const o=mesh(new THREE.SphereGeometry(r,12,10),m,x,y,z,ox);o.scale.set(a,c,d)};e(.42,0,1,0,.8,.9,1.6);e(.2,0,1.42,.35,.8,1,1);e(.22,0,1.15,.85,.75,.9,1.2);for(const s of[-1,1]){mesh(new THREE.ConeGeometry(.04,.4,6),mat.dark,s*.13,1.45,.8,ox).rotation.z=-s*.3}const legs=[];for(const x of[-.2,.2])for(const z of[-.45,.45]){const l=new THREE.Group();l.position.set(x,.8,z);ox.add(l);mesh(new THREE.CylinderGeometry(.08,.06,.8,7),m,0,-.4,0,l);legs.push(l)}
  compact(g);return {g,wheels,legs,phase:0}}

/* a smooth animal: its skeleton is the very joints the game already moves */
const HIDE={};
function beast(name,o,joints,color,tusk){const D=BEASTS[name];for(const j of joints)for(const m of [...j.children])if(m.isMesh){m.geometry.dispose();j.remove(m)}
  const H=HIDE[name]||(HIDE[name]={g:geoOf({...D,p:D.p}),c:unpack(D.c,Uint8Array),t:unpack(D.t,Uint8Array)}),base=H.g,key=name+color;if(!HIDE[key]){const g=HIDE[key]=new THREE.BufferGeometry();for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);if(!H.big){H.big=1;base.attributes.position.array.forEach((v,i,a)=>a[i]=v*3)}g.setIndex(base.index);
    const C=new THREE.Color(color),q=new THREE.Color(),A=new Float32Array(H.c.length);for(let i=0;i<H.t.length;i++){q.setRGB(H.c[i*3]/255,H.c[i*3+1]/255,H.c[i*3+2]/255,THREE.SRGBColorSpace);if(!H.t[i])q.multiply(C);q.toArray(A,i*3)}g.setAttribute('color',new THREE.BufferAttribute(A,3));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.4,0),3.2)}
  const inv=D.bones.map(b=>new THREE.Matrix4().makeTranslation(-b[2][0],-b[2][1],-b[2][2])),m=new THREE.SkinnedMesh(HIDE[key],figM);m.castShadow=m.receiveShadow=true;m.userData.live=1;m.frustumCulled=false;o.g.add(m);m.bind(new THREE.Skeleton(joints,inv),new THREE.Matrix4());
  const add=(geo,c,x,y,z,p)=>{const e=new THREE.Mesh(geo,M({color:c,roughness:.35}));e.position.set(x,y,z);e.castShadow=true;p.add(e);return e};
  if(name==='elephant'){for(const s of[-1,1]){add(new THREE.SphereGeometry(.045,10,8),0x1a100b,s*.375,.06,.36,o.head);const L=.55*tusk,P=new THREE.CatmullRomCurve3([[0,.12,-.12],[.02*s,-.10*tusk,.06],[.05*s,-.30*tusk,.24*tusk],[.02*s,-.36*tusk,.56*tusk]].map(v=>new THREE.Vector3(...v))),t=new THREE.TubeGeometry(P,12,1,8),a=t.attributes.position,c=new THREE.Vector3();for(let i=0;i<=12;i++){P.getPointAt(i/12,c);const r=.052*Math.sqrt(tusk)*(1-.82*(i/12)**1.7);for(let k=0;k<=8;k++){const j=i*9+k;a.setXYZ(j,c.x+(a.getX(j)-c.x)*r,c.y+(a.getY(j)-c.y)*r,c.z+(a.getZ(j)-c.z)*r)}}t.computeVertexNormals();add(t,0xe9dfc6,s*.2,-.42,.52,o.head)}}
  else for(const s of[-1,1])add(new THREE.SphereGeometry(.017,8,6),0x120a06,s*.093,.62,.625,o.neck);
  return o}
{const plainPerson=person;person=L=>{const p=plainPerson(L);p.look=L||{};return p}}
