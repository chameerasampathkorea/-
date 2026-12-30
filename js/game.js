/* ---------- state ---------- */
const S={started:false,busy:true,cine:false,mission:0,running:false,heat:0,calm:0,rupees:0,over:false,shake:0,locked:false};
const P={x:0,z:55,y:0,rot:Math.PI,speed:0,hp:100,since:9,bow:false,who:'sirimal',mount:null,atk:0,combo:0,struck:false,dodge:0,dx:0,dz:0,stone:0,charge:0,stam:1};
const NAMES={sirimal:'සිරිමල්',menika:'මැණිකා',disawe:'මඩුවන්වෙල දිසාව',guard:'මුරකාරයා',amma:'කුඹුක ළඟ අම්මා',subaris:'සුබේරිස්',grayson:'ග්‍රේසන්',thug:'මැරයා',narrator:'කතන්දරකාරයා',nona:'සෙලෙස්තිනා නෝනා',bandit:'වල් බණ්ඩා',villager:'ගම්වැසියා',villagerf:'ගම්වැසි කාන්තාව',villager2:'ගම්වැසියා',villagerf2:'ගම්වැසි කාන්තාව'};
const keys={};let yaw=0,pitch=.2,first=false,drag=false,camD=4,near=null,blockT=0,T=0;
const $h=(s,v)=>{const e=$(s);if(e.hidden!==v)e.hidden=v},$t=(s,v)=>{const e=$(s);if(e.textContent!==v)e.textContent=v};
const stick={x:0,y:0,id:null};
let hero,heroes,disawe,guard,amma,horse,tame,tusker=null;
const LOOK={thug:()=>({coat:[0x4a3a30,0x5a4632,0x39424a][Math.floor(Math.random()*3)],cloth:0x7d6a50,sash:0x2b2622,skin:0x6a432b}),guard:()=>({coat:0x3d4a35,cloth:0xb9a985,sash:0x1f1b18,hat:0x2f3a29}),cop:()=>({coat:0x24355a,cloth:0x24355a,sash:0xc89a3c,hat:0x8c2f1b,bun:false}),villager:()=>({coat:[0xf1ead9,0xc56a4a,0x5f7f8c,0xd8b25a,0x8c5a7a][Math.floor(Math.random()*5)],cloth:[0xf1ead9,0x7a5a3c,0x9b4a32,0x47604a][Math.floor(Math.random()*4)]})};

/* ---------- people who move and fight ---------- */
const actors=[];
function spawn(kind,x,z,o={}){
  const look=o.look||(LOOK[kind]||LOOK.villager)(),p=o.model||person(look),foe=['thug','guard','cop'].includes(kind);
  const a={kind,p,x,z,y:groundY(x,z),rot:o.rot||0,speed:0,hp:o.hp||(kind==='cop'?70:60),foe,state:o.state||(foe?'chase':'idle'),cool:rnd(),t:0,down:0,sus:0,dmg:9,gun:!!o.gun,run:o.run||4.3,patrol:o.patrol,pi:0,home:[x,z,o.rot||0],group:o.group||0,...o};
  a.max=a.hp;if(foe||kind==='ally')arm(p,o.gun?'gun':o.torch?'torch':'staff');
  if(o.mounted){a.horse=makeHorse([0x2c1c14,0x7a4a28,0x9a8468][Math.floor(rnd()*3)]);sit(p,true)}
  p.g.position.set(x,a.y,z);actors.push(a);return a;
}
function remove(a){scene.remove(a.p.g);if(!a.fixed)free3(a.p.g);if(a.horse)scene.remove(a.horse.g);if(a.cone)scene.remove(a.cone);if(a.extra)scene.remove(a.extra);const i=actors.indexOf(a);if(i>=0)actors.splice(i,1)}
const foes=()=>actors.filter(a=>a.foe&&!a.down),dist=(a,b=P)=>Math.hypot(a.x-b.x,a.z-b.z),turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*Math.min(1,k);
// if something ends up inside a wall or post, slide it out by the shortest way
function unstick(a,h,r){for(let k=0;k<3;k++){const s=hitAt(a.x,a.z,a.y,h,r);if(!s)return;if(s.r!==undefined){const d=Math.hypot(a.x-s.x,a.z-s.z)||.01,q=(s.r+r+.02)/d;a.x=s.x+(a.x-s.x)*q;a.z=s.z+(a.z-s.z)*q}else{const o=[[s.x0-r-.02-a.x,0],[s.x1+r+.02-a.x,0],[0,s.z0-r-.02-a.z],[0,s.z1+r+.02-a.z]].sort((p,q)=>Math.abs(p[0]+p[1])-Math.abs(q[0]+q[1]))[0];a.x+=o[0];a.z+=o[1]}}}
function step(a,dx,dz,h=1.7,r=.3){const L=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(L/.15));let ok=false;for(let i=0;i<n;i++){const X=a.x+dx/n,Z=a.z+dz/n;if(!hitAt(X,a.z,a.y,h,r)){a.x=X;ok=ok||Math.abs(dx)>L*.3}if(!hitAt(a.x,Z,a.y,h,r)){a.z=Z;ok=ok||Math.abs(dz)>L*.3}}a.x=clamp(a.x,MAP.x0+12,MAP.x0+(MAP.nx-1)*MAP.cell-12);a.z=clamp(a.z,MAP.z0+12,MAP.z0+(MAP.nz-1)*MAP.cell-12);return ok}
function hurt(a,d,fx=0,fz=0){if(a.down||a.safe)return;a.hp-=d;a.stun=.35;a.wind=0;a.kx=fx*5;a.kz=fz*5;sfx.hit();spark(a.x,a.y+(a.horse?2.3:1.2),a.z);if(a.state==='patrol'||a.state==='idle')alertAll(a.group);if(a.kind==='villager'){a.state='flee';crime(1)}if(a.kind==='cop')crime(.6);
  if(a.hp<=0){if(a.undying){a.hp=1;return}a.down=.01;a.state='down';if(a.horse){sit(a.p,false);a.horse.free=true;const h=a.horse;a.horse=null;setTimeout(()=>scene.remove(h.g),900)}if(a.cone)a.cone.visible=false}}
function alertAll(g){for(const a of actors)if(a.foe&&a.group===g&&!a.down&&(a.state==='patrol'||a.state==='idle')){a.state='chase';a.cool=.4+rnd()}}
function strikePlayer(d,a){if(P.dodge>0||S.cine||S.over)return;const f=a?Math.abs(Math.atan2(Math.sin(Math.atan2(a.x-P.x,a.z-P.z)-P.rot),Math.cos(Math.atan2(a.x-P.x,a.z-P.z)-P.rot)))<1.7:false;if(keys.KeyQ&&!P.gun&&!P.mount&&f&&!a.gun){sfx.block();d*=.12;a.stun=.45}else sfx.hurt();P.hp-=d*(P.mount==='ele'?.15:1);P.since=0;S.shake=.25;$('#hurt').style.opacity=.55;if(P.hp<=0)fail('ඔබ බිම වැටුණා')}
const sparks=[];const sparkG=new THREE.IcosahedronGeometry(.06,0),dustM=new THREE.MeshBasicMaterial({color:0xe8d2a0,transparent:true});
function spark(x,y,z,n=7,s=1){for(let i=0;i<n;i++){const o=new THREE.Mesh(sparkG,dustM);o.position.set(x,y,z);o.scale.setScalar(s*(1+Math.random()));o.v=new THREE.Vector3((Math.random()-.5)*5,Math.random()*4,(Math.random()-.5)*5).multiplyScalar(Math.sqrt(s));o.life=.5;scene.add(o);sparks.push(o)}}
function clear(ax,ay,az,bx,by,bz){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.6);for(let i=1;i<n;i++){const t=i/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t,z=az+(bz-az)*t;if(y<terrain(x,z))return false;const c=cells.get(ck(x,z));if(c)for(const s of c)if(s.r===undefined&&!s.see&&!s.dead&&x>s.x0&&x<s.x1&&y>s.y0&&y<s.y1&&z>s.z0&&z<s.z1)return false}return true}
const coneM=new THREE.MeshBasicMaterial({color:0xffc04a,transparent:true,opacity:.2,depthWrite:false,side:2}),VIEW=13,HALF=.6;
// heading from a to a point, going round the kraal wall instead of into it
function heading(a,tx,tz){const w=Math.atan2(tx-a.x,tz-a.z),ax=a.x-KR.x,az=a.z-KR.z,r=Math.hypot(ax,az),bx=tx-KR.x,bz=tz-KR.z;if(r>60||r<24.6||Math.hypot(bx,bz)<24.6)return w;const L=Math.hypot(bx-ax,bz-az)||1,t=clamp(-(ax*(bx-ax)+az*(bz-az))/(L*L),0,1);if(Math.hypot(ax+(bx-ax)*t,az+(bz-az)*t)>25.4)return w;
  const s=Math.sign(ax*bz-az*bx)||1,o=(27.5-r)*.25;return Math.atan2(-az/r*s+ax/r*o,ax/r*s+az/r*o)}
function thinkFoe(a,dt){
  if(a.stun>0){a.stun-=dt;if(!a.post)step(a,(a.kx||0)*dt,(a.kz||0)*dt);a.kx*=.9;a.kz*=.9;a.speed=0;return}
  let tx=P.x,tz=P.z,tgt=null,d=dist(a);for(const b of actors)if((b.kind==='ally'||b.kind==='cart')&&!b.down&&dist(a,b)<d*(b.kind==='cart'?1.4:.8)){tgt=b;d=dist(a,b);tx=b.x;tz=b.z}
  if(a.state==='patrol'){
    const w=a.patrol[a.pi],q=Math.hypot(w[0]-a.x,w[1]-a.z);if(a.wait>0){a.wait-=dt;a.speed=0;a.rot+=Math.sin(T*1.3)*dt*.7}else if(q<.6){a.pi=(a.pi+1)%a.patrol.length;a.wait=1.2+rnd()*1.5}else{a.speed=1.5;a.rot=turn(a.rot,Math.atan2(w[0]-a.x,w[1]-a.z),dt*4);if(!step(a,(w[0]-a.x)/q*1.5*dt,(w[1]-a.z)/q*1.5*dt)){a.pi=(a.pi+1)%a.patrol.length}}
    if(!a.cone){const n=12,A=[0,0,0],X=[];for(let i=0;i<=n;i++){const t=-HALF+i/n*2*HALF;A.push(Math.sin(t)*VIEW,0,Math.cos(t)*VIEW);if(i)X.push(0,i,i+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setIndex(X);a.cone=new THREE.Mesh(g,coneM.clone());scene.add(a.cone)}
    const off=Math.abs(Math.atan2(Math.sin(Math.atan2(P.x-a.x,P.z-a.z)-a.rot),Math.cos(Math.atan2(P.x-a.x,P.z-a.z)-a.rot))),range=VIEW*(S.dim??1)*(P.bow?.55:P.speed>4?1.25:1),dp=dist(a);
    const sees=!S.cine&&(dp<range&&off<HALF&&clear(a.x,a.y+1.6,a.z,P.x,P.y+(P.bow?.9:1.5),P.z)||dp<1.8);a.sus=clamp(a.sus+(sees?dt*(2.6-dp/range*1.7)*(P.who==='sirimal'?.8:1):-dt*.4),0,1);if(sees)a.rot=turn(a.rot,Math.atan2(P.x-a.x,P.z-a.z),dt*2);
    a.cone.position.set(a.x,a.y+.09,a.z);a.cone.rotation.y=a.rot;a.cone.material.color.setHSL(.12*(1-a.sus),1,.55);a.cone.material.opacity=.16+.3*a.sus;if(a.sus>=1){alertAll(a.group);if(a.onSee)a.onSee()}return}
  if(a.cone)a.cone.visible=false;if(a.state==='idle'){a.speed=0;if(a.see&&dist(a)<a.see&&clear(a.x,a.y+1.6,a.z,P.x,P.y+1.4,P.z))alertAll(a.group);return}
  if(a.leave){a.speed=5;const w=Math.atan2(a.x-P.x,a.z-P.z);a.rot=turn(a.rot,w,dt*5);step(a,Math.sin(w)*5*dt,Math.cos(w)*5*dt);if(dist(a)>60)remove(a);return}
  const reach=a.horse?3:tgt||!P.mount?2:2.9,want=heading(a,tx,tz);a.rot=turn(a.rot,want,dt*(a.horse?2.6:8));a.cool-=dt;
  const ty=tgt?tgt.y+1.1:P.y+(P.mount?2.2:P.bow?.7:1.35);
  if(a.gun){if(a.aim>0){a.aim-=dt;a.speed=0;if(a.aim<=0){foeShot(a,tx,ty,tz,tgt,tgt?.5:clamp(.18+P.speed*.06+(P.bow?.15:0),.18,.82));a.cool=(a.rate||2.4)+Math.random()*1.6}return}
    if(d<(a.range||26)&&a.cool<0&&T>shotGap&&clear(a.x,a.y+1.5,a.z,tx,ty,tz)){a.aim=a.aimT||1.15;shotGap=T+.8;return}if(a.post){a.speed=0;return}if(d>8&&d<18&&!a.horse&&clear(a.x,a.y+1.5,a.z,tx,ty,tz)){a.speed=0;return}}
  else if(a.wind>0){a.wind-=dt;a.speed*=.8;if(a.wind<=0){sfx.swing();a.swing=.25;if(d<reach+.45)tgt?hurt(tgt,a.dmg,Math.sin(a.rot),Math.cos(a.rot)):strikePlayer(a.dmg,a);a.cool=.9+Math.random()*1.2}return}
  else if(d<reach){if(a.cool<=0)a.wind=a.windup||.5;a.speed=0;if(!a.horse)return}
  const top=a.horse?clamp(12.6+(d-10)*.1,6,13.8):a.run*(a.gun&&d<8&&clear(a.x,a.y+1.5,a.z,tx,ty,tz)?-.7:1);a.speed+=(top-a.speed)*Math.min(1,dt*(a.horse?1.4:6));let dx=Math.sin(a.rot),dz=Math.cos(a.rot);
  if(!a.horse)for(const b of actors)if(b!==a&&!b.down){const q=dist(a,b);if(q<1.5&&q>.01){dx+=(a.x-b.x)/q*.9;dz+=(a.z-b.z)/q*.9}}
  if(a.side>0){a.side-=dt;const s=a.sgn;[dx,dz]=[dx*.2+dz*s,dz*.2-dx*s]}
  if(!step(a,dx*a.speed*dt,dz*a.speed*dt,a.horse?2.4:1.12,a.horse?.6:.3)&&!(a.side>0)){unstick(a,1.7,.3);if(!(T-a.blockAt<5)){a.blk=0;a.sgn=Math.random()<.5?1:-1}a.blockAt=T;a.blk++;if(a.blk>6){a.blk=1;a.sgn*=-1}a.side=.6+.45*a.blk;if(a.horse)a.speed=3}
}
function thinkAlly(a,dt){
  if(a.stun>0){a.stun-=dt;return}let e=null,b=a.gun?34:13;for(const f of foes()){const d=dist(a,f);if(d<b&&f.state!=='patrol'){b=d;e=f}}a.cool-=dt;a.hp=Math.min(a.max,a.hp+dt*4);
  const tx=e?e.x:a.gun?P.x-Math.sin(P.rot)*.5+Math.cos(P.rot)*2.6:P.x-Math.sin(P.rot)*2,tz=e?e.z:a.gun?P.z-Math.cos(P.rot)*.5-Math.sin(P.rot)*2.6:P.z-Math.cos(P.rot)*2,d=Math.hypot(tx-a.x,tz-a.z),w=heading(a,tx,tz);
  if(e&&a.gun&&d>2.4&&clear(a.x,a.y+1.5,a.z,e.x,e.y+1.2,e.z)){a.rot=turn(a.rot,w,dt*9);a.speed=0;if(a.cool<=0){a.cool=1.7;sfx.bang();trail(a.x+Math.sin(w),a.y+1.45,a.z+Math.cos(w),e.x,e.y+1.2,e.z);if(Math.random()<.6)hurt(e,22,Math.sin(w),Math.cos(w))}return}
  if(e&&d<1.9){a.rot=turn(a.rot,w,dt*9);a.speed=0;if(a.cool<=0){a.swing=.3;sfx.swing();hurt(e,14,Math.sin(w),Math.cos(w));a.cool=1.1}return}
  if(!e&&d<1.6){a.speed=0;return}if(!e&&d>45){a.x=P.x-Math.sin(P.rot)*3;a.z=P.z-Math.cos(P.rot)*3}
  a.speed=e?5.2:Math.min(6.4,d*1.6);a.rot=turn(a.rot,w,dt*9);let dx=Math.sin(w),dz=Math.cos(w);if(a.side>0){a.side-=dt;[dx,dz]=[dz*a.sgn,-dx*a.sgn]}if(!step(a,dx*a.speed*dt,dz*a.speed*dt,1.12)&&!(a.side>0)){a.side=.7;a.sgn=Math.random()<.5?1:-1}
}
function thinkVillager(a,dt){if(a.chatT>0&&barking&&a.state!=='flee'){a.chatT-=dt;a.speed=0;a.rot=turn(a.rot,Math.atan2(P.x-a.x,P.z-a.z),dt*6);return}if(a.state==='flee'){a.speed=5;const w=Math.atan2(a.x-P.x,a.z-P.z);a.rot=turn(a.rot,w,dt*6);step(a,Math.sin(a.rot)*5*dt,Math.cos(a.rot)*5*dt);return}
  if(!a.path)return;const w=a.path[a.pi];if(!w){a.path.reverse();a.pi=1;return}const X=w[0]+a.off,Z=w[1]+a.off*.5,d=Math.hypot(X-a.x,Z-a.z);if(d<1){a.pi++;return}if(dist(a)<2.4&&!P.mount){a.speed=0;a.rot=turn(a.rot,Math.atan2(P.x-a.x,P.z-a.z),dt*5);return}a.speed=1.25;a.rot=turn(a.rot,Math.atan2(X-a.x,Z-a.z),dt*4);step(a,(X-a.x)/d*1.25*dt,(Z-a.z)/d*1.25*dt)}
/* a rider who follows the roads (the chase) */
function thinkRider(a,dt){if(a.gun&&!a.safe){a.cool-=dt;if(a.cool<0&&dist(a)<32&&T>shotGap){a.cool=3+Math.random()*2;shotGap=T+.8;foeShot(a,P.x,P.y+2,P.z,null,.62)}}const w=a.path[a.pi];if(!w){a.arrived=true;a.speed=0;return}const d=Math.hypot(w[0]-a.x,w[1]-a.z);if(d<5){a.pi++;return}const q=dist(a);let top=clamp(14.6-(q-22)*.09,8.6,16);if(a.stun>0){a.stun-=dt;top*=.75}a.speed+=(top-a.speed)*Math.min(1,dt*1.3);a.rot=turn(a.rot,Math.atan2(w[0]-a.x,w[1]-a.z),dt*4.5);a.x+=Math.sin(a.rot)*a.speed*dt;a.z+=Math.cos(a.rot)*a.speed*dt}
/* a gambler who runs from the raid but never far */
function thinkRunner(a,dt){if(a.stun>0){a.stun-=dt;a.speed=0;return}const d=dist(a),h=Math.hypot(a.x-DEN.x,a.z-DEN.z);if(d>17){a.speed=0;return}a.turnT=(a.turnT||0)-dt;if(a.turnT<0){a.turnT=.5+Math.random()*.8;a.wob=(Math.random()-.5)*1.6}const w=(h>38&&d>5?Math.atan2(DEN.x-a.x,DEN.z-a.z):Math.atan2(a.x-P.x,a.z-P.z)+a.wob);a.rot=turn(a.rot,w,dt*7);a.speed=4.7;if(!step(a,Math.sin(a.rot)*4.7*dt,Math.cos(a.rot)*4.7*dt,1.12)){unstick(a,1.7,.3);a.rot+=2;a.wob=2}}
function updateActors(dt){for(const a of [...actors]){const d=dist(a);if(a.move){if(!a.down)a.move(dt);continue}if(a.down){a.down+=dt;a.p.g.rotation.x=-Math.min(1,a.down*3)*1.45;a.p.g.position.set(a.x,groundY(a.x,a.z)+.18,a.z);if(a.down>(a.gun&&!a.looted?16:7)&&!a.keep)remove(a);continue}
    a.p.g.visible=d<(LITE?110:190)||!!a.horse;if(d>420&&!a.path&&!a.always)continue;
    if(!S.cine||a.kind==='rider'){if(a.foe)thinkFoe(a,dt);else if(a.kind==='ally')thinkAlly(a,dt);else if(a.kind==='rider')thinkRider(a,dt);else if(a.kind==='villager')thinkVillager(a,dt);else if(a.kind==='runner')thinkRunner(a,dt);else a.speed=0}else a.speed=0;
    if(!actors.includes(a))continue;const gy=groundY(a.x,a.z);a.y+=(gy-a.y)*Math.min(1,dt*14);if(a.kind==='npc'){const w=d<7?Math.atan2(P.x-a.x,P.z-a.z):a.home[2];a.rot=turn(a.rot,w,dt*4)}
    if(a.horse){poseHorse(a.horse,a.speed,dt);a.horse.g.position.set(a.x,a.y+a.horse.bob,a.z);a.horse.g.rotation.y=a.rot;pose(a.p,0,.12,dt,T);a.p.low.scale.y=.55;a.p.g.position.set(a.x,a.y+a.horse.bob+1.02,a.z)}else{pose(a.p,Math.abs(a.speed),0,dt,T+a.home[0]);a.p.g.position.set(a.x,a.y,a.z)}
    a.p.g.rotation.set(0,a.rot,0);const R=a.p.arms[1];if(a.wind>0)R.rotation.x=-2.7;else if(a.swing>0){a.swing-=dt;R.rotation.x=-2.7+(1-a.swing/.25)*2.4}else if(a.hands)R.rotation.x=a.p.arms[0].rotation.x=-2.8;else if(a.aim>0||a.gun&&(a.state==='chase'||a.kind==='ally'||a.kind==='rider')){R.rotation.set(-1.32,0,-.28);a.p.arms[0].rotation.set(-1.38,0,.62)}else if(a.p.kind==='torch')R.rotation.x=-1.1;if(a.p.kind==='gun')level(a.p)}}

/* ---------- the law ---------- */
function crime(n){if(S.noLaw)return;S.heat=Math.min(5,S.heat+n);S.calm=0}
let copT=0;
function law(dt){const h=Math.ceil(S.heat-.01);if(h<=0){for(const a of actors)if(a.law&&!a.leave&&!a.down)a.leave=true;return}
  const cops=actors.filter(a=>a.law&&!a.down),close=cops.some(a=>dist(a)<42&&!a.leave);S.calm=close?0:S.calm+dt;if(S.calm>13){S.heat=Math.max(0,S.heat-1);S.calm=6;if(!S.heat)toast('ඔබ බේරුණා')}
  copT-=dt;if(copT<0&&S.calm<4&&cops.length<Math.min(7,1+h*1.3)&&!S.noLaw){copT=2.6;const pts=nodes.filter(n=>{const d=Math.hypot(n.x-P.x,n.z-P.z);return d>45&&d<85});let q=pts[Math.floor(Math.random()*pts.length)];if(!q){const a=Math.random()*7;q={x:P.x+Math.cos(a)*55,z:P.z+Math.sin(a)*55}}if(!hitAt(q.x,q.z,groundY(q.x,q.z),2.4,.6)){const a=spawn('cop',q.x,q.z,{gun:h>=3&&Math.random()<.5,mounted:!!P.mount||h>=4,run:5});a.law=true}}
  for(const a of cops)if(dist(a)>190)remove(a)}

/* ---------- life on the roads ---------- */
const carts=[];let lifeT=0;
function streetLife(dt){lifeT-=dt;const v=actors.filter(a=>a.ped);for(const a of v)if(dist(a)>170)remove(a);
  if(lifeT<0){lifeT=.45;const night=hour>19.5||hour<5;if(v.length<(night?(LITE?3:6):(LITE?9:20))&&!S.quiet){const c=nodes.map((n,i)=>[n,i]).filter(([n])=>{const d=Math.hypot(n.x-P.x,n.z-P.z);return d>38&&d<130&&villages.some(q=>Math.hypot(q.x-n.x,q.z-n.z)<110)});const q=c[Math.floor(Math.random()*c.length)];if(q){const path=[];let i=q[1],pr=-1;for(let k=0;k<12;k++){path.push([nodes[i].x,nodes[i].z]);const e=nodes[i].e.filter(j=>j!==pr);if(!e.length)break;pr=i;i=e[Math.floor(Math.random()*e.length)]}if(path.length>2){const a=spawn('villager',path[0][0]+2,path[0][1]+1,{hp:30,path,walker:true,look:{...LOOK.villager(),woman:Math.random()<.5},off:(Math.random()<.5?-1:1)*2.3});a.ped=true}}}}
  for(const c of carts){let w=c.path[c.i];if(!w||Math.hypot(c.x-P.x,c.z-P.z)>260){const s=nodes.map((n,i)=>[n,i]).filter(([n])=>{const d=Math.hypot(n.x-P.x,n.z-P.z);return d>(S.t0?110:20)&&d<230});if(!s.length)continue;let [n,i]=s[Math.floor(Math.random()*s.length)],pr=-1;c.x=n.x;c.z=n.z;c.path=[];c.i=1;for(let k=0;k<70;k++){c.path.push([nodes[i].x,nodes[i].z]);const e=nodes[i].e.filter(j=>j!==pr);if(!e.length)break;pr=i;i=e[Math.floor(Math.random()*e.length)]}w=c.path[1];if(!w)continue}
    const d=Math.hypot(w[0]-c.x,w[1]-c.z);if(d<1.5){c.i++;continue}const stop=!P.mount&&dist(c)<4||P.mount&&dist(c)<3.2,sp=stop?0:1.9;c.rot=turn(c.rot||0,Math.atan2(w[0]-c.x,w[1]-c.z),dt*1.5);c.x+=Math.sin(c.rot)*sp*dt;c.z+=Math.cos(c.rot)*sp*dt;const y=terrain(c.x,c.z),f=terrain(c.x+Math.sin(c.rot)*2,c.z+Math.cos(c.rot)*2);c.m.g.position.set(c.x,y+.05,c.z);c.m.g.rotation.set(-Math.atan2(f-y,2),c.rot,0,'YXZ');c.m.phase+=sp*dt;c.m.wheels.forEach(q=>q.rotation.x=c.m.phase/.75);c.m.legs.forEach((l,i)=>l.rotation.x=Math.sin(c.m.phase*2.4+(i%3?0:3.14))*.4*(sp?1:0));c.driver.g.position.set(c.x+Math.sin(c.rot)*1.15,y+.62,c.z+Math.cos(c.rot)*1.15);c.driver.g.rotation.y=c.rot}
}

/* ---------- things that break ---------- */
const crates=[];
function barricade(x,z,rot){const g=new THREE.Group();g.position.set(x,terrain(x,z),z);g.rotation.y=rot;scene.add(g);for(let i=0;i<4;i++){mesh(new THREE.BoxGeometry(1.1,.9,.9),mat.wood,-2.1+i*1.4,.45,0,g);if(i<3)mesh(new THREE.BoxGeometry(1,.8,.8),mat.dark,-1.4+i*1.4,1.3,.05,g)}const p={x,z,r:2.6};posts.push(p);const c={x,z,g,p};crates.push(c);indexSolids();return c}
function smash(c){if(c.broken)return;c.broken=true;c.p.dead=true;sfx.smash();S.shake=.35;spark(c.x,terrain(c.x,c.z)+1,c.z,26,3);scene.remove(c.g);S.smashed=(S.smashed||0)+1}

/* ---------- controls ---------- */
addEventListener('keydown',e=>{if(e.repeat&&!e.code.startsWith('Arrow'))return;if(e.code==='KeyC'){if(S.started&&!S.busy&&!S.over&&!P.mount)keys.KeyC=!keys.KeyC;return}keys[e.code]=true;if(!S.started)return;if(e.code.startsWith('Arrow')||['Space','Tab'].includes(e.code))e.preventDefault();
  if(talking){if(['KeyE','Enter','Space'].includes(e.code)){e.preventDefault();talking()}return}
  if(!$('#court').hidden){const n=+e.key;if(n>=1&&n<=3)$('#cards').children[n-1].click();return}
  if(e.code==='KeyJ')return toggle('#journal');if(e.code==='KeyM')return toggle('#atlas');if(e.code==='Escape'){for(const s of['#journal','#atlas'])if(!$(s).hidden)toggle(s);return}
  if(e.code==='KeyN'){mute=!mute;if(voice)voice.muted=mute;toast(mute?'ශබ්දය වසා ඇත':'ශබ්දය ඇත')}
  if(S.busy||S.over)return;
  if(e.code==='KeyV')first=!first;if(e.code==='KeyX')draw(!P.gun);if(e.code==='KeyR'&&P.gun)reload();if(e.code==='KeyF')attack();if(e.code==='KeyG')throwStone();if(e.code==='KeyT')swap();if(e.code==='KeyH')whistle();if(e.code==='Space')dodge();if(e.code==='KeyE'){if(near)near.go();else if(P.mount==='horse')dismount()}});
addEventListener('keyup',e=>{if(e.code!=='KeyC')keys[e.code]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
const view=$('#view');view.addEventListener('contextmenu',e=>e.preventDefault());
view.addEventListener('pointerdown',e=>{if(!S.started||e.pointerType==='touch'||S.busy)return;if(document.pointerLockElement){if(P.gun){if(e.button===2)keys.KeyQ=true;else{keys.Fire=true;fire()}}else e.button===2?throwStone():attack();return}drag=true;try{view.requestPointerLock()?.catch?.(()=>{})}catch{}});addEventListener('pointerup',e=>{drag=false;if(e.pointerType==='touch')return;if(e.button===2&&P.gun)keys.KeyQ=false;if(e.button===0)keys.Fire=false});
addEventListener('pointermove',e=>{if(!S.started||e.pointerType==='touch'||!(drag||document.pointerLockElement))return;const k=P.gun&&keys.KeyQ?.55:1;yaw-=e.movementX*.0030*k;pitch=clamp(pitch+e.movementY*.0025*k,-.5,1.05)});
function toggle(s){const e=$(s);if(e.hidden){if(S.busy)return;S.busy=true;e.hidden=false;document.exitPointerLock?.();if(s==='#atlas')drawAtlas();else journal()}else{e.hidden=true;S.busy=false}}

/* ---------- what the player can do ---------- */
function trample(){if(P.charge<=0){P.charge=1.5;sfx.trumpet();S.shake=.3;for(const a of [...actors])if(a.foe&&!a.down&&dist(a)<5)hurt(a,120,(a.x-P.x)/3,(a.z-P.z)/3)}}
function attack(){if(S.busy||S.cine)return;if(P.gun)return fire();if(P.atk>0||P.dodge>0)return;if(P.mount==='ele')return trample();P.atk=P.who==='menika'?.34:.42;P.struck=false;P.combo=(P.combo+1)%3;sfx.swing();
  let b=null,q=P.mount?4.4:3.6;for(const a of actors)if(!a.down&&(a.foe||a.kind==='rider')){const d=dist(a);if(d<q){q=d;b=a}}P.vip=null;if(b){P.aimAt=Math.atan2(b.x-P.x,b.z-P.z);if(!P.mount)P.rot=P.aimAt}else{P.aimAt=null;if(!foes().some(a=>dist(a)<25))for(const a of actors)if(a.vip&&!a.down&&dist(a)<2.5&&Math.abs(Math.atan2(Math.sin(Math.atan2(a.x-P.x,a.z-P.z)-P.rot),Math.cos(Math.atan2(a.x-P.x,a.z-P.z)-P.rot)))<.95)P.vip=a}}
const insult=a=>fail(`ඔබ ${a.vip} පහර දුන්නා`,'දිසාවගේ විශ්වාසය නැතිවුණා. වැදගත් අයට පහර දෙන්න එපා.');
function landBlow(){if(P.vip){sfx.hit();insult(P.vip);P.vip=null;return}
  for(const f of folk)if(!f.gone&&Math.hypot(f.x-P.x,f.z-P.z)<2.2&&P.aimAt==null){const w=Math.atan2(f.x-P.x,f.z-P.z);if(Math.abs(Math.atan2(Math.sin(w-P.rot),Math.cos(w-P.rot)))<.9){f.gone=true;scene.remove(f.m);const a=spawn('villager',f.x,f.z,{hp:30,look:f.look,rot:f.rot});a.ped=true;setTimeout(()=>{f.gone=false;scene.add(f.m)},60000)}}
  const r=P.mount?3.7:2.35,dir=P.aimAt??P.rot,dmg=(P.who==='menika'?34:22)*(P.combo===2?1.35:1);let any=false;for(const a of [...actors]){if(a.down||a.kind==='ally'||a.kind==='npc')continue;const d=dist(a),w=Math.atan2(a.x-P.x,a.z-P.z);if(d<r&&(P.mount&&P.aimAt!=null||Math.abs(Math.atan2(Math.sin(w-dir),Math.cos(w-dir)))<1.05)){hurt(a,dmg,Math.sin(w),Math.cos(w));any=true}}if(any)S.shake=Math.max(S.shake,.1)}
const stones=[];
function throwStone(){if(P.gun)return reload();if(S.busy||S.cine||P.stone>0||P.mount==='ele')return;P.stone=.75;sfx.swing();let b=null,q=.6;const fw=yaw+Math.PI;for(const a of actors)if(!a.down&&(a.foe||a.kind==='rider')){const d=dist(a),w=Math.atan2(a.x-P.x,a.z-P.z),o=Math.abs(Math.atan2(Math.sin(w-fw),Math.cos(w-fw)));if(d<38&&o<q){q=o;b=a}}
  const o=mesh(new THREE.IcosahedronGeometry(.07,0),mat.stone,P.x,P.y+(P.mount?2.4:1.5),P.z);o.hit=b;const y=P.y+(P.mount?2.4:1.5);if(b){const t=dist(b)/30,v=b.speed||0;o.v=new THREE.Vector3((b.x+Math.sin(b.rot)*v*t-P.x)/t,((b.y+(b.horse?2.2:1.3))-y)/t+4.9*t,(b.z+Math.cos(b.rot)*v*t-P.z)/t)}else o.v=new THREE.Vector3(Math.sin(fw)*28,5-pitch*10,Math.cos(fw)*28);o.life=2;stones.push(o)}
function dodge(){if(P.mount==='ele'&&!S.cine&&!S.busy)return trample();if(P.mount||P.dodge>0||S.cine)return;P.dodge=.38;const m=moveDir();P.dx=m?m[0]:-Math.sin(P.rot);P.dz=m?m[1]:-Math.cos(P.rot)}
function setHero(w){if(P.gun&&P.who!==w){arm(hero,'staff');arm(heroes[w],'gun')}P.who=w;for(const k in heroes)heroes[k].g.visible=false;hero=heroes[w];$t('#who',NAMES[w])}
function swap(){if(S.locked)return toast('දැන් මාරු වෙන්න බැහැ');setHero(P.who==='sirimal'?'menika':'sirimal');for(const a of actors)if(a.kind==='ally'){scene.remove(a.p.g);a.p=allyModel(P.who==='sirimal'?'menika':'sirimal');a.name=a.name}spark(P.x,P.y+1,P.z,6);toast(P.who==='menika'?'මැණිකා: සටනේදී වේගවත්, බලවත්':'සිරිමල්: සැඟවී යාමේ දක්ෂයා')}
const allyModel=w=>{const p=person(w==='menika'?HERO.menika:HERO.sirimal);arm(p,'staff');return p};
const HERO={sirimal:{sash:0x2f4f6b},menika:{coat:0x9c2f3f,cloth:0x3b2f55,sash:0xd8b25a,skin:0x74492f}};
function whistle(){if(P.mount)return;if(!horse.open)return toast('දැන් අශ්වයා ළඟ නැහැ');sfx.whistle();if(dist(horse)>14){const n=nodes.filter(n=>{const d=Math.hypot(n.x-P.x,n.z-P.z);return d<60&&d>5}).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];if(n&&Math.hypot(n.x-P.x,n.z-P.z)<dist(horse)){horse.x=n.x;horse.z=n.z}}horse.come=true}
function mount(k){keys.KeyC=false;P.mount=k;P.speed=0;P.charge=0;const m=k==='horse'?horse:tusker;P.x=m.x;P.z=m.z;P.rot=m.rot;sit(hero,true);horse.come=false;pitch=Math.max(pitch,.2)}
function dismount(){const m=P.mount==='horse'?horse:tusker;sit(hero,false);P.mount=null;P.speed=0;for(const s of[1.2,-1.2,2,-2]){const x=m.x+Math.cos(m.rot)*s,z=m.z-Math.sin(m.rot)*s;if(!hitAt(x,z,groundY(x,z),1.7,.3)){P.x=x;P.z=z;break}}}
function moveDir(){if(stick.id!==null&&!S.busy&&!S.cine){const L=Math.hypot(stick.x,stick.y);if(L<.18)return null;const f=-stick.y/L,r=stick.x/L,s=Math.sin(yaw),c=Math.cos(yaw);return [-s*f+c*r,-c*f-s*r]}const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),L=Math.hypot(f,r);if(!L||S.busy||S.cine)return null;const s=Math.sin(yaw),c=Math.cos(yaw);return [(-s*f+c*r)/L,(-c*f-s*r)/L]}
function updatePlayer(dt){
  if(!S.busy)yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*dt*2;const m=S.over?null:moveDir(),run=keys.ShiftLeft||keys.ShiftRight||stick.id!==null&&Math.hypot(stick.x,stick.y)>.88;P.since+=dt;if(P.since>5&&P.hp>0)P.hp=Math.min(100,P.hp+dt*7);P.stone-=dt;
  if(P.mount){const h=P.mount==='horse',b=h?horse:tusker,want=m?Math.atan2(m[0],m[1]):P.rot;let d=Math.atan2(Math.sin(want-P.rot),Math.cos(want-P.rot));if(P.charge>0)P.charge-=dt;
    if(run&&m&&h)P.stam=Math.max(0,P.stam-dt*.06);else P.stam=Math.min(1,P.stam+dt*.16);const top=m?(h?(run&&P.stam>.02?17:11.5):P.charge>0?13:run?8:6)*(Math.abs(d)>1.5?.35:1):P.charge>0?11:0;P.speed+=(top-P.speed)*Math.min(1,dt*(top>P.speed?1.5:2.6));P.rot+=clamp(d,-1,1)*Math.min(1,dt*(h?3.6-P.speed*.08:2.2))*(m?1:0);
    const dx=Math.sin(P.rot)*P.speed*dt,dz=Math.cos(P.rot)*P.speed*dt,q={x:P.x,z:P.z,y:P.y};if(!h||P.speed>6)for(const c of crates)if(!c.broken&&Math.hypot(c.x-P.x-Math.sin(P.rot)*2,c.z-P.z-Math.cos(P.rot)*2)<(h?0:4.4))smash(c);
    if(!h&&m&&breakKraal(P.x+Math.sin(P.rot)*1.7,P.z+Math.cos(P.rot)*1.7,2.2)){sfx.smash();S.shake=.35;P.speed*=.75}unstick(q,h?2.5:3.4,h?.62:1.15);if(P.speed>.05&&!step(q,dx,dz,h?2.5:3.4,h?.62:1.15)){if(P.speed>7){S.shake=.2;sfx.hit()}P.speed*=.4}P.x=q.x;P.z=q.z;
    if(P.speed>(h?8:3))for(const a of [...actors])if(!a.down&&!a.horse&&a.kind!=='ally'&&a.kind!=='npc'&&!(a.bump>T)&&Math.hypot(a.x-P.x-Math.sin(P.rot)*1.2,a.z-P.z-Math.cos(P.rot)*1.2)<(h?1.2:2.1)){a.bump=T+1.2;hurt(a,h?26:120,Math.sin(P.rot)*2,Math.cos(P.rot)*2)}
    const gy=groundY(P.x,P.z);P.y+=(gy-P.y)*Math.min(1,dt*13);const f=terrain(P.x+Math.sin(P.rot),P.z+Math.cos(P.rot)),k=terrain(P.x-Math.sin(P.rot),P.z-Math.cos(P.rot));b.tilt=turn(b.tilt||0,-Math.atan2(f-k,2)*.8,dt*8);b.x=P.x;b.z=P.z;b.y=P.y;b.rot=P.rot;b.speed=P.speed;
    hero.g.position.set(P.x-Math.sin(P.rot)*(h?0:.1),P.y+(h?1.02+(b.m.bob||0):2.62*b.m.g.scale.x-.05),P.z-Math.cos(P.rot)*(h?0:.1));hero.g.rotation.set(0,P.rot,0);pose(hero,0,P.speed>9?.3:.08,dt,T);hero.low.scale.y=.55;hero.arms[0].rotation.x=-.8;
    if(h&&P.speed>1){b.hoof=(b.hoof||0)+dt*(1.6+P.speed*.28);if(b.hoof>1){b.hoof=0;sfx.hoof(1);if(P.speed>11)spark(P.x-Math.sin(P.rot),P.y+.1,P.z-Math.cos(P.rot),1,1.5)}}else if(!h&&P.speed>1){b.hoof=(b.hoof||0)+dt*P.speed*.35;if(b.hoof>1){b.hoof=0;tone(62,0,.2,.22,'sine',34);S.shake=Math.max(S.shake,.05)}}}
  else{
    const low=!!keys.KeyC&&!S.busy;P.bow=low||!!hitAt(P.x,P.z,P.y,1.72,.28)&&!hitAt(P.x,P.z,P.y,1.12,.28);const h=P.bow?1.12:1.72;unstick(P,h,.28);
    if(P.dodge>0){P.dodge-=dt;step(P,P.dx*9*dt,P.dz*9*dt,h,.28)}
    const top=m?(P.bow?2:keys.KeyQ?1.6:run?6.6:3.6)*(P.atk>0?.3:1):0;P.speed+=(top-P.speed)*Math.min(1,dt*10);
    if(m&&P.dodge<=0){if(P.atk<=0&&!(P.gun&&P.face>0))P.rot=turn(P.rot,Math.atan2(m[0],m[1]),dt*12);if(!step(P,m[0]*P.speed*dt,m[1]*P.speed*dt,h,.28)){if(!P.bow&&hitAt(P.x+m[0]*.35,P.z+m[1]*.35,P.y,1.72,.28)&&!hitAt(P.x+m[0]*.35,P.z+m[1]*.35,P.y,1.12,.28))blockT=.4;P.speed*=.5}}
    P.y+=(groundY(P.x,P.z)-P.y)*Math.min(1,dt*13);const ph=hero.phase;hero.g.position.set(P.x,P.y,P.z);hero.g.rotation.set(P.dodge>0?Math.sin(P.dodge/.38*Math.PI)*.5:0,P.rot,0);pose(hero,P.speed,P.bow?1:0,dt,T);if(Math.floor(ph/Math.PI)!==Math.floor(hero.phase/Math.PI)&&P.speed>1)sfx.step()}
  blockT-=dt;const R=hero.arms[1].rotation,L=hero.arms[0].rotation;hero.up.rotation.y=0;if(P.atk>0){const full=P.who==='menika'?.34:.42;P.atk-=dt;const k=1-Math.max(0,P.atk)/full;if(k>.4&&!P.struck){P.struck=true;landBlow()}if(P.combo===1){R.x=-1.4;hero.up.rotation.y=1.2-k*2.4}else{R.x=-2.9+k*2.7;hero.up.rotation.y=.3-k*.6}if(P.mount&&P.aimAt!=null)hero.up.rotation.y=clamp(Math.atan2(Math.sin(P.aimAt-P.rot),Math.cos(P.aimAt-P.rot)),-1.7,1.7)}else if(P.gun){}else if(keys.KeyQ&&!P.mount&&!S.busy){R.x=-1.5;L.x=-1.5;hero.arms[1].children[1].rotation.x=0}else if(P.stone>.5)L.x=-2.6;gunTick(dt);if(hero.kind==='gun')level(hero);
}
function updateMounts(dt){const h=horse;if(P.mount!=='horse'){h.speed=0;if(h.come&&horse.open){const d=dist(h);if(d>3.5){const w=Math.atan2(P.x-h.x,P.z-h.z);h.rot=turn(h.rot,w,dt*5);h.speed=Math.min(12,d*1.2);const q={x:h.x,z:h.z,y:h.y};if(!step(q,Math.sin(h.rot)*h.speed*dt,Math.cos(h.rot)*h.speed*dt,2.4,.5))h.come=d>7&&(h.stuck=(h.stuck||0)+dt)<2;h.x=q.x;h.z=q.z}else{h.come=false;h.stuck=0}}h.y=groundY(h.x,h.z)}
  poseHorse(h.m,h.speed,dt);h.m.g.position.set(h.x,h.y+(h.m.bob||0),h.z);h.m.g.rotation.set(h.tilt||0,h.rot,0,'YXZ');
  if(tusker){const e=tusker;if(P.mount!=='ele'){e.speed=e.walk?3:0;if(e.walk){e.x+=Math.sin(e.rot)*3*dt;e.z+=Math.cos(e.rot)*3*dt}e.y=groundY(e.x,e.z)}e.m.charge=P.mount==='ele'?Math.max(0,P.charge):0;poseElephant(e.m,e.speed,dt,T);e.m.g.position.set(e.x,e.y,e.z);e.m.g.rotation.set(e.tilt||0,e.rot,0,'YXZ')}
  poseElephant(tame,0,dt,T);
  heroes.rider.g.visible=false;const pill=S.prisoner||heroes.rider;pill.g.visible=!!(P.mount&&(S.pillion||S.prisoner));if(pill.g.visible){const o=P.mount==='horse'?.42:.75;pill.g.position.copy(hero.g.position);pill.g.position.x-=Math.sin(P.rot)*o;pill.g.position.z-=Math.cos(P.rot)*o;pill.g.rotation.y=P.rot;pose(pill,0,.1,dt,T);pill.low.scale.y=.55;if(S.prisoner)pill.arms.forEach(a=>a.rotation.x=-1.1)}}
function updateCamera(dt){const big=P.mount==='ele'?1:0,eye=P.y+(P.mount?(big?4.3:2.6):1.6-hero.bow*.55),cp=Math.cos(pitch),sx=Math.sin(yaw)*cp,sz=Math.cos(yaw)*cp,sy=Math.sin(pitch),aim=P.gun&&keys.KeyQ&&!S.busy?1:0,want=P.mount?(big?10:6.6+P.speed*.1)-aim*2:P.gun?aim?1.9:3.4:4.3;P.sh+=((P.gun&&!S.cine?big?1.5:P.mount?1:.62:0)-P.sh)*Math.min(1,dt*7);let sh=P.sh;const rx=Math.cos(yaw),rz=-Math.sin(yaw);while(sh>.05&&camBlocked(P.x+rx*(sh+.15),eye,P.z+rz*(sh+.15)))sh-=.1;const bx0=P.x+rx*sh,bz0=P.z+rz*sh;
  if(first&&!P.mount)camD=0;else{let d=0;while(d<want&&!camBlocked(bx0+sx*(d+.15),eye+sy*(d+.15),bz0+sz*(d+.15)))d+=.15;camD+=(d-camD)*(d<camD?1:Math.min(1,dt*5))}
  hero.g.visible=camD>.75;S.shake=Math.max(0,S.shake-dt);const q=S.shake*.35;camera.position.set((camD<.75?P.x:bx0)+sx*camD+rr(-q,q),eye+sy*camD+(camD<.75?0:.05)+rr(-q,q),(camD<.75?P.z:bz0)+sz*camD+rr(-q,q));camera.lookAt(camera.position.x-sx,camera.position.y-sy,camera.position.z-sz);const f=aim?P.mount?48:38:62+(P.mount==='horse'?clamp(P.speed-9,0,8)*1.3:0);if(Math.abs(camera.fov-f)>.1){camera.fov+=(f-camera.fov)*Math.min(1,dt*(P.gun?10:3));camera.updateProjectionMatrix()}}
function updateBits(dt){for(let i=sparks.length-1;i>=0;i--){const o=sparks[i];o.life-=dt;o.v.y-=9*dt;o.position.addScaledVector(o.v,dt);if(o.life<0){scene.remove(o);sparks.splice(i,1)}}
  for(let i=stones.length-1;i>=0;i--){const o=stones[i];o.life-=dt;o.v.y-=9.8*dt;o.position.addScaledVector(o.v,dt);let gone=o.life<0||o.position.y<terrain(o.position.x,o.position.z);for(const a of actors)if(a.vip&&!foes().some(q=>dist(q)<40)&&Math.hypot(a.x-o.position.x,a.z-o.position.z)<.7&&Math.abs(o.position.y-a.y-1.2)<1.1){gone=true;insult(a);break}if(!gone)for(const a of actors)if(!a.down&&(a.foe||a.kind==='rider'||a.kind==='villager')&&Math.hypot(a.x-o.position.x,a.z-o.position.z)<(a.horse?1.2:.7)&&Math.abs(o.position.y-a.y-1.4)<1.5){hurt(a,20,o.v.x/30,o.v.z/30);gone=true;break}if(gone){scene.remove(o);stones.splice(i,1)}}
}
