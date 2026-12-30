/* ---------- the player's rifle, things that can be shot, and the second part of the story ---------- */
Object.assign(P,{gun:false,mag:10,spare:50,reload:0,shotT:0,face:0,sh:0,dry:0});
const MAG=10,marks=[],PROPS=[],blasts=[];
/* smoke trails of bullets */
const trails=Array.from({length:5},()=>{const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(),V3()]),new THREE.LineBasicMaterial({color:0xffe6b0,transparent:true}));l.frustumCulled=false;l.visible=false;scene.add(l);l.t=0;return l});let trailN=0;
const flashG=new THREE.SphereGeometry(.09,8,6),flashM=new THREE.MeshBasicMaterial({color:0xffc860}),flash=new THREE.Mesh(flashG,flashM);flash.visible=false;scene.add(flash);
function trail(ax,ay,az,bx,by,bz){const l=trails[trailN++%5],p=l.geometry.attributes.position;p.setXYZ(0,ax,ay,az);p.setXYZ(1,bx,by,bz);p.needsUpdate=true;l.visible=true;l.t=.12;flash.position.set(ax,ay,az);flash.visible=true;flash.t=.05}
function gunUi(){const g=P.gun,b=document.body.classList;b.toggle('gun',g);b.toggle('armed',!!S.armed);const L=(s,t)=>{const e=$('#pad '+s);if(e)$t('#pad '+s,t)};L('.b1',g?'වෙඩි':'පහර');L('.b2',g?'පුරවන්න':'ගල්');L('.b3',g?'ඉලක්ක':'ආවරණ');L('.b6',g?'පොල්ල':'තුවක්කුව');$t('#ammo',`${P.mag} / ${P.spare}`)}
function draw(on){if(on&&!S.armed)return toast('දැන් තුවක්කුව ළඟ නැහැ');P.gun=on;P.reload=0;P.face=0;keys.KeyQ=keys.Fire=false;if(hero.kind!==(on?'gun':'staff'))arm(hero,on?'gun':'staff');gunUi()}
function armFor(on,drawn){S.armed=on;P.mag=MAG;P.spare=50;P.shotT=0;if(on&&drawn)draw(true);else{if(P.gun){P.gun=false;arm(hero,'staff')}gunUi()}}
function reload(){if(P.reload>0||P.mag>=MAG||P.spare<=0)return;P.reload=1.5;sfx.bolt();$('#aim').classList.add('load')}
const eyeY=()=>P.y+(P.mount?(P.mount==='ele'?4.6:2.5):P.bow?.85:1.5);
/* where a bullet can land on somebody: height, radius, damage */
const BODY=[[1.6,.17,130],[1.15,.36,45],[.55,.32,30]],RIDER=[[2.62,.18,130],[2.1,.42,45],[1.3,.7,30]];
function sight(assist){const C=camera.position,D=new THREE.Vector3();camera.getWorldDirection(D);let best=null,score=0;const my=eyeY(),test=(o,x,y,z,r,help,dmg)=>{const vx=x-C.x,vy=y-C.y,vz=z-C.z,L=Math.hypot(vx,vy,vz),along=vx*D.x+vy*D.y+vz*D.z;if(along<1||L>170)return;const a=Math.acos(clamp(along/L,-1,1))-Math.atan(r/L)-help;if(a>0||best&&a>=score)return;if(!clear(P.x,my,P.z,x,y,z))return;score=a;best={o,x,y,z,dmg}};
  for(const a of actors){if(a.down||a.kind==='ally'||a.kind==='cart')continue;const target=a.foe||a.kind==='rider';if(!target&&!a.vip&&a.kind!=='villager'&&a.kind!=='runner')continue;(a.horse?RIDER:BODY).forEach(([h,r,d],i)=>test(a,a.x,a.y+h*(a.p.g.scale.y||1),a.z,r,target&&i===1?assist:0,d))}
  for(const m of marks)test(m,m.x,m.y,m.z,m.r,assist*.8,1);return best}
function fire(){if(S.busy||S.cine||S.over||P.reload>0||P.shotT>0)return;if(P.mag<=0){if(P.spare>0)reload();else sfx.bolt();P.shotT=.3;return}
  P.mag--;P.shotT=.62;P.face=1.1;S.shake=Math.max(S.shake,.09);sfx.bang();setTimeout(()=>sfx.bolt(),260);const hit=sight(touchOn()?.10:.012),D=new THREE.Vector3();camera.getWorldDirection(D);let x,y,z;
  if(hit)({x,y,z}=hit);else{const C=camera.position;let t=4;for(;t<120;t+=.5){x=C.x+D.x*t;y=C.y+D.y*t;z=C.z+D.z*t;if(camBlocked(x,y,z))break}if(t<120)spark(x,y,z,4,1.2)}
  const w=yaw+Math.PI,gx=P.x+Math.sin(w)*.95,gz=P.z+Math.cos(w)*.95,gy=eyeY()-.08;trail(gx,gy,gz,x,y,z);pitch=clamp(pitch-(keys.KeyQ?.012:.022),-.5,1.05);
  if(!(S.thunder>0))for(const a of actors)if(a.foe&&!a.down&&dist(a)<48&&(a.state==='patrol'||a.state==='idle'))alertAll(a.group);
  if(hit){const a=hit.o;if(a.shot)a.shot();else if(a.vip&&a.kind!=='rider'&&!a.foe)insult(a);else{hurt(a,hit.dmg,D.x,D.z);if(!a.safe){const e=$('#aim');e.classList.remove('hit','head');void e.offsetWidth;e.classList.add('hit');if(hit.dmg>100)e.classList.add('head');P.hits=(P.hits||0)+1}}}
  if(P.mag<=0&&P.spare>0)setTimeout(()=>P.gun&&P.mag<=0&&reload(),380);gunUi()}
/* every frame: bolt, loading, picking up cartridges, how the rifle is held */
function gunTick(dt){P.shotT-=dt;P.face-=dt;if(P.reload>0&&(P.reload-=dt)<=0){const n=Math.min(MAG-P.mag,P.spare);P.mag+=n;P.spare-=n;sfx.bolt();$('#aim').classList.remove('load');gunUi()}
  if(S.armed){for(const a of actors)if(a.down&&a.gun&&!a.looted&&dist(a)<(P.mount?4:2.4)){a.looted=true;P.spare+=8;sfx.block();toast('උණ්ඩ +8');gunUi()}
    P.dry=P.mag+P.spare<=0?P.dry+dt:0;if(P.dry>4){P.spare+=10;P.dry=0;toast('තව උණ්ඩ 10ක් හම්බවුණා');gunUi()}}
  if(!P.gun)return;const aim=keys.KeyQ&&!S.busy;if(aim)P.face=Math.max(P.face,.25);
  // on a phone the sight leans towards the nearest enemy while aiming or shooting
  if(touchOn()&&(aim||keys.KeyF)&&!S.busy&&!S.cine){const C=camera.position;let b=null,q=.42;const D=new THREE.Vector3();camera.getWorldDirection(D);const see=(x,y,z)=>{const vx=x-C.x,vy=y-C.y,vz=z-C.z,L=Math.hypot(vx,vy,vz),a=Math.acos(clamp((vx*D.x+vy*D.y+vz*D.z)/L,-1,1));if(a<q&&L<95&&clear(P.x,eyeY(),P.z,x,y,z)){q=a;b=[vx/L,vy/L,vz/L]}};
    for(const a of actors)if(!a.down&&(a.foe||a.kind==='rider'&&!a.safe))see(a.x,a.y+(a.horse?2.1:1.2),a.z);for(const m of marks)see(m.x,m.y,m.z);if(b){yaw=turn(yaw,Math.atan2(-b[0],-b[2]),dt*7);pitch+=(Math.asin(-b[1])-pitch)*Math.min(1,dt*7)}}
  if((keys.Fire||keys.KeyF)&&P.shotT<=0)fire();
  const up=P.face>0&&P.reload<=0,A=hero.arms,w=yaw+Math.PI;if(P.face>0){if(P.mount)hero.up.rotation.y=clamp(Math.atan2(Math.sin(w-P.rot),Math.cos(w-P.rot)),-1.8,1.8);else P.rot=turn(P.rot,w,dt*18)}
  const k=P.reload>0?Math.sin(P.reload*9)*.18:0;A[1].rotation.set(up?-1.32+clamp(pitch,-.6,.6)*.8:-.75+k,0,up?-.28:-.35);A[0].rotation.set(up?-1.38+clamp(pitch,-.6,.6)*.8:-1.0-k,0,up?.62:.75);hero.aimP=up?pitch*.9:.35}
/* a gun always lies level in the hand, whatever the arm does */
function level(p,bend=0){if(p.kind==='gun'&&p.tool)p.tool.rotation.x=-(p.arms[1].rotation.x+p.arms[1].children[1].rotation.x-bend)+(p.aimP||0)}
/* one enemy bullet. Only one aims at a time, so there is always a moment to move */
let shotGap=0;
function foeShot(a,tx,ty,tz,tgt,miss){sfx.bang();const y=a.y+(a.horse?2.4:1.45);trail(a.x+Math.sin(a.rot),y,a.z+Math.cos(a.rot),tx+rr(-.4,.4),ty+rr(-.2,.3),tz+rr(-.4,.4));if(clear(a.x,a.y+1.5,a.z,tx,ty,tz)&&Math.random()>miss)tgt?hurt(tgt,a.bite||10):strikePlayer(a.bite||(S.mission>=8?9:15),a)}
/* moving things that are not people */
function gunWorld(dt){if(flash.visible&&(flash.t-=dt)<0)flash.visible=false;for(const l of trails)if(l.visible){l.t-=dt;l.material.opacity=Math.max(0,l.t/.12);if(l.t<0)l.visible=false}
  for(const m of [...marks])if(m.move)m.move(dt);for(let i=blasts.length-1;i>=0;i--){const b=blasts[i];b.t+=dt;b.o.scale.setScalar(1+b.t*16);b.o.material.opacity=Math.max(0,.75-b.t*1.9);if(b.t>.42){scene.remove(b.o);b.o.material.dispose();blasts.splice(i,1)}}
  if(S.storm){S.stormT-=dt;S.thunder=Math.max(0,(S.thunder||0)-dt);if(S.stormT<0){S.stormT=5.2+Math.random()*2;S.thunder=2.8;sfx.thunder()}renderer.toneMappingExposure=EXPO*(1+(S.thunder>2.45?1.5:0));$h('#storm',!(S.thunder>0))}}
const EXPO=renderer.toneMappingExposure;
sfx.bolt=()=>{hiss(0,.05,.22,2600);hiss(.13,.05,.2,1900)};sfx.pot=()=>{hiss(0,.14,.4,3200);tone(900,0,.08,.12,'triangle',420)};sfx.boom=()=>{hiss(0,1.3,1,260,.4);tone(58,0,1,.6,'triangle',24)};sfx.thunder=()=>{hiss(0,2.6,.9,170,.4);tone(46,0,2.2,.4,'triangle',26)};
/* ---------- things placed for one mission, cleared afterwards ---------- */
function place(g,o={}){scene.add(g);const p={g,...o};if(p.solid)solids.push(p.solid);if(p.post)posts.push(p.post);PROPS.push(p);return p}
function unplace(p){scene.remove(p.g);const drop=(L,q)=>{const i=q?L.indexOf(q):-1;if(i>=0)L.splice(i,1)};drop(solids,p.solid);drop(posts,p.post);drop(lampSpots,p.lamp);drop(marks,p.mark);drop(PROPS,p)}
function clearProps(){const n=PROPS.length;for(const p of [...PROPS])unplace(p);marks.length=0;if(n)indexSolids();S.storm=false;S.thunder=0;S.dim=1;renderer.toneMappingExposure=EXPO;$h('#storm',true)}
const grp=(x,z)=>{const g=new THREE.Group();g.position.set(x,terrain(x,z),z);return g},bx=(g,w,h,d,x,y,z,m=mat.wood)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,g);
/* crates to hide behind: crouch and no bullet reaches you */
function cover(x,z){const y=terrain(x,z),g=grp(x,z);bx(g,1,1.5,.9,-.55,.55,0);bx(g,1,1.5,.9,.55,.55,0);bx(g,2.2,.06,1,0,1.31,0,mat.dark);return place(g,{solid:{x0:x-1.1,x1:x+1.1,z0:z-.5,z1:z+.5,y0:y-.5,y1:y+1.34}})}
function boom(x,y,z,big=1){sfx.boom();S.shake=.5;spark(x,y+.6,z,LITE?16:30,4*big);const o=new THREE.Mesh(new THREE.SphereGeometry(.5*big,16,12),new THREE.MeshBasicMaterial({color:0xffa53c,transparent:true,opacity:.75,depthWrite:false}));o.position.set(x,y+.7,z);scene.add(o);blasts.push({o,t:0});
  for(const a of [...actors])if(!a.down&&(a.foe||a.kind==='rider')){const d=Math.hypot(a.x-x,a.z-z);if(d<6.5*big)hurt(a,170*(1-d/(9*big)),(a.x-x)/(d||1)*2,(a.z-z)/(d||1)*2)}
  const d=Math.hypot(P.x-x,P.z-z);if(d<5.5*big)strikePlayer(55*(1-d/(6.5*big)),null);for(const m of [...marks])if(m.keg&&Math.hypot(m.x-x,m.z-z)<5)setTimeout(()=>marks.includes(m)&&m.shot(),220)}
function keg(x,z){const g=grp(x,z),y=g.position.y;for(const [a,b] of[[0,0],[.62,.1],[.3,-.5]]){mesh(new THREE.CylinderGeometry(.28,.28,.85,12),mat.red,a,.42,b,g);for(const h of[.2,.64])mesh(new THREE.CylinderGeometry(.295,.295,.05,12),mat.iron,a,h,b,g)}
  const post={x:x+.3,z:z-.1,r:.6},p=place(g,{post}),m={x:x+.3,y:y+.5,z:z-.1,r:.6,keg:true,shot(){if(m.done)return;m.done=true;post.dead=true;scene.remove(g);marks.splice(marks.indexOf(m),1);boom(x,y,z)}};p.mark=m;marks.push(m);return m}
const POTG=new THREE.LatheGeometry([[0,0],[.1,.01],[.17,.09],[.19,.17],[.15,.26],[.07,.31],[.06,.35],[.1,.38]].map(q=>new THREE.Vector2(...q)),14),potM=M({color:0xa5502c,side:2});
function pot(x,y,z,move){const g=new THREE.Group();g.position.set(x,y,z);mesh(POTG,potM,0,0,0,g);const p=place(g),m={x,y:y+.18,z,r:.24,shot(){m.done=true;sfx.pot();spark(m.x,m.y,m.z,9,1.6);unplace(p)}};p.mark=m;if(move){m.t=0;m.move=dt=>{m.t+=dt;const [a,b]=move(m.t);m.x=x+a;m.y=y+b+.18;g.position.set(x+a,y+b,z)}}marks.push(m);return m}
function lantern(x,z){const g=grp(x,z),y=g.position.y;mesh(new THREE.CylinderGeometry(.05,.07,2.5,7),mat.dark,0,1.25,0,g);const f=mesh(new THREE.SphereGeometry(.17,10,8),flame,0,2.6,0,g);f.castShadow=false;const lamp=[x,y+2.6,z];lampSpots.push(lamp);const post={x,z,r:.12},p=place(g,{post,lamp}),m={x,y:y+2.6,z,r:.26,shot(){m.done=true;sfx.pot();spark(x,y+2.6,z,8);g.remove(f);lampSpots.splice(lampSpots.indexOf(lamp),1);marks.splice(marks.indexOf(m),1)}};p.mark=m;marks.push(m);return m}

/* ---------- finding room ---------- */
const vil=n=>MAP.places.find(v=>v.n===n);
function spot(x,z,r=.7){for(let k=0;k<60;k++){const a=k*2.4,d=Math.sqrt(k)*.9,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(!hitAt(X,Z,groundY(X,Z),1.7,r))return [X,Z]}return [x,z]}
/* open, flat ground near a village, away from huts and the road */
function field(v,r0=28,r1=75,half=13){let b=null,s=1e9;for(let i=0;i<260;i++){const a=i*2.4,d=r0+(r1-r0)*(i/260),x=v.road[0]+Math.cos(a)*d,z=v.road[1]+Math.sin(a)*d;let q=Math.abs(terrain(x+half,z)-terrain(x-half,z))+Math.abs(terrain(x,z+half)-terrain(x,z-half))+Math.abs(terrain(x+half,z+half)-terrain(x-half,z-half));if(roadDist(x,z)<half+3)q+=4;for(const h of hutSpots)if(Math.hypot(h[0]-x,h[1]-z)<half+6)q+=5;for(let X=-half;X<=half;X+=4)for(let Z=-half;Z<=half;Z+=4)if(hitAt(x+X,z+Z,terrain(x+X,z+Z),1.7,1.4))q+=.8;if(q<s){s=q;b={x,z}}}return b}
const along=(path,d)=>{for(let i=1;i<path.length;i++){const [a,b]=path[i-1],[x,z]=path[i],L=Math.hypot(x-a,z-b);if(d<=L||i===path.length-1){const t=Math.min(1,d/(L||1));return {x:a+(x-a)*t,z:b+(z-b)*t,rot:Math.atan2(x-a,z-b)}}d-=L}},lengthOf=p=>p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0);
const bandit=()=>({...LOOK.thug(),sash:0x8c2f1b,hat:[0x3a1f1a,0x2f3a29,0x4a3a22][Math.floor(Math.random()*3)]});
const foeAt=(x,z,o={})=>spawn('thug',...spot(x,z),{look:bandit(),...o});
const begin=async(h,x,z,rot,also)=>{S.locked=true;S.quiet=S.noLaw=true;S.pillion=false;setHero('sirimal');dropTusker();await fade(()=>{hour=hourGoal=h;const [a,b]=spot(x,z);put(a,b,rot);pitch=.06;horse.open=false;horse.x=a-Math.sin(rot)*7;horse.z=b-Math.cos(rot)*7;horse.rot=rot;also&&also()});armFor(true,true)};
const gunAlly=(x,z)=>spawn('ally',...spot(x,z),{hp:140,model:allyModel('menika'),undying:true,gun:true});
const ring=(c,r,a)=>[c.x+Math.cos(a)*r,c.z+Math.sin(a)*r],facing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);

const PART2=MISSIONS.length;
MISSIONS.push(
{name:'පළමු වෙඩිල්ල',pay:60,chain:true,at:()=>({x:0,z:58}),async play(){
  S.locked=true;setHero('sirimal');put(1.1,-11.9,Math.PI);yaw=.45;hour=hourGoal=9;await talk('d14','d15','s12');
  await begin(9,-24,40,Math.PI,()=>{for(let i=0;i<6;i++){const [x,z]=spot(-36+i*4.8,25.6+(i%2)*4),y=groundY(x,z);const g=new THREE.Group();g.position.set(x,y,z);mesh(new THREE.CylinderGeometry(.16,.2,1,8),mat.wood,0,.5,0,g);place(g);pot(x,y+1,z)}});
  bark('k12');const left=()=>marks.filter(m=>!m.done).length,show=t=>{const n=left();if(show.n!==n){show.n=n;goal(`${t} ${n}`)}return !n};
  goal('ඉලක්ක ගන්න {Aim}, වෙඩි තියන්න {Fire}. මුට්ටි 6 බිඳින්න');await until(()=>show('ඉලක්ක ගන්න {Aim}, වෙඩි තියන්න {Fire}. ඉතිරි මුට්ටි:'));sfx.chime();
  for(let i=0;i<4;i++){const y=groundY(-33+i*6,28);pot(-33+i*6,y+1.6,28,t=>[Math.sin(t*1.1+i)*2.6,Math.abs(Math.sin(t*1.5+i*.8))*2])}show.n=-1;await until(()=>show('දැන් මුට්ටි පනිනවා! ඉතිරි:'));sfx.chime();
  bark('k13');const a=gunAlly(-28,41);for(const [x,z,g] of[[-2,42,1],[2,42,0],[0,39,0],[4,40,1]])foeAt(x,z,{gun:!!g});goal('ඔත්තුකාරයන් පරදවන්න. තුවක්කුව මාරු කරන්න {X}');await clearFoes();sfx.chime();remove(a);
}},
{name:'ඇපකරුවෝ',pay:90,chain:true,at:()=>{const v=vil('Kolonna');return {x:v.road[0],z:v.road[1]}},async play(){
  const v=vil('Kolonna'),c={x:v.road[0],z:v.road[1]},H=[];for(const h of hutSpots.filter(h=>Math.hypot(h[0]-c.x,h[1]-c.z)<95).sort((a,b)=>Math.hypot(a[0]-c.x,a[1]-c.z)-Math.hypot(b[0]-c.x,b[1]-c.z)))if(H.length<3&&Math.hypot(h[0]-c.x,h[1]-c.z)>18&&H.every(q=>Math.hypot(q[0]-h[0],q[1]-h[1])>24))H.push(h);
  let men;await begin(16.4,c.x,c.z,0,()=>{men=H.map(([x,z],i)=>{const q=spawn('npc',...spot(x+1.6,z+5.6),{look:{...LOOK.villager(),woman:i===1},safe:true,hands:true});q.vip='ඇපකරුවෙකුට';foeAt(x-1,z+6.4,{state:'idle',see:26,group:20+i,gun:true});foeAt(x+3.6,z+6.6,{state:'idle',see:26,group:20+i});if(i)foeAt(x,z+9,{state:'idle',see:26,group:20+i,gun:i===2});q.i=i;return q});yaw=facing(c,men[0])+Math.PI});
  await talk('h1','k14');let n=0;const say=()=>goal(`ඇපකරුවන් බේරන්න. එයාලට වෙඩි වදින්න දෙන්න එපා! ${n} / ${men.length}`,men.filter(q=>q.hands).sort((a,b)=>dist(a)-dist(b))[0]||null);say();
  await Promise.all(men.map(async q=>{await until(()=>!foes().some(f=>f.group===20+q.i));await doOnce(q,0,3,'ලිහා දාන්න');q.hands=false;n++;sfx.chime();say();q.kind='villager';q.vip=null;q.state='flee'}));
  await talk('h2');bark('x3');for(let i=0;i<4;i++)foeAt(P.x+Math.cos(i*1.6)*30,P.z+Math.sin(i*1.6)*30,{gun:i%2===0});goal('පළිගන්න ආවා! පරදවන්න');await clearFoes();sfx.chime();
}},
{name:'හාල් කරත්තය',pay:110,chain:true,at:()=>{const v=vil('Kella');return {x:v.road[0],z:v.road[1]}},async play(){
  const a=vil('Kella').road,b=vil('Walakada').road,path=route(a[0],a[1],b[0],b[1]),len=Math.min(230,lengthOf(path)-4),s=along(path,6);let c;
  await begin(7.4,s.x+3,s.z+3,s.rot,()=>{c=spawn('cart',s.x,s.z,{hp:420,look:LOOK.villager(),always:true,keep:true,rot:s.rot,name:'හාල් කරත්තය'});sit(c.p,true);c.m=makeCart();c.extra=c.m.g;c.d=6;c.sp=0;
    c.move=dt=>{const stop=S.cine||c.wait||dist(c)>34||foes().some(f=>dist(f,c)<38);c.sp+=((stop?0:2.7)-c.sp)*Math.min(1,dt*3);c.d+=c.sp*dt;const q=along(path,c.d);c.x=q.x;c.z=q.z;c.rot=turn(c.rot,q.rot,dt*2);const y=terrain(c.x,c.z),f=terrain(c.x+Math.sin(c.rot)*2,c.z+Math.cos(c.rot)*2);c.y=y;c.m.g.position.set(c.x,y+.05,c.z);c.m.g.rotation.set(-Math.atan2(f-y,2),c.rot,0,'YXZ');c.m.phase+=c.sp*dt;c.m.wheels.forEach(w=>w.rotation.x=c.m.phase/.75);c.m.legs.forEach((l,i)=>l.rotation.x=Math.sin(c.m.phase*2.4+(i%3?0:3.14))*.4*Math.min(1,c.sp));pose(c.p,0,.1,dt,T);c.p.low.scale.y=.55;c.p.g.visible=true;c.p.g.position.set(c.x+Math.sin(c.rot)*1.15,y+.62,c.z+Math.cos(c.rot)*1.15);c.p.g.rotation.y=c.rot;const u=P.x-c.x,v=P.z-c.z,s=Math.sin(c.rot),o=Math.cos(c.rot),al=u*s+v*o,sd=u*o-v*s;if(!P.mount&&al>-1.5&&al<3.6&&Math.abs(sd)<1.25){const n=(sd<0?-1.25:1.25)-sd;step(P,o*n,-s*n,1.7,.28)}};c.wait=true;c.move(0)});
  await talk('h3','s13');c.wait=false;S.boss=c;const say=()=>goal('කරත්තය වලාකඩට යනකම් රකින්න. ළඟින්ම ඉන්න',c);say();
  const guard=until(()=>c.down).then(()=>fail('හාල් කරත්තය විනාශ වුණා'),()=>{});
  for(const [k,t] of[.2,.45,.7,.92].entries()){await until(()=>c.d>len*t);const q=along(path,c.d+24),side=k%2?1:-1;bark(k%2?'x3':'x1');for(let i=0;i<3+(k>1);i++)foeAt(q.x+Math.cos(q.rot)*side*(9+i*2),q.z-Math.sin(q.rot)*side*(9+i*2),{gun:i%2===1});if(k>1)foeAt(q.x-Math.cos(q.rot)*side*12,q.z+Math.sin(q.rot)*side*12,{gun:true});goal('කරත්තයට පහර දෙනවා! මැරයන් පරදවන්න',c);await clearFoes();sfx.chime();say()}
  await until(()=>c.d>=len);c.wait=true;S.boss=null;await talk('h4');
}},
{name:'වෙඩි බෙහෙත් ගබඩාව',pay:130,chain:true,at:()=>{const v=vil('Dapane');return {x:v.road[0],z:v.road[1]}},async play(){
  const f=field(vil('Dapane'),34,90,16),w=Math.atan2(vil('Dapane').road[1]-f.z,vil('Dapane').road[0]-f.x),st=ring(f,46,w);
  await begin(17.2,...st,facing({x:st[0],z:st[1]},f),()=>{for(let i=0;i<5;i++){const [x,z]=spot(...ring(f,i?12:0,i*1.571),1.4);keg(x,z);foeAt(x+1.8,z+1.6,{state:'idle',see:30,group:30,gun:i%2===0});if(i)foeAt(x-1.8,z+1.2,{state:'idle',see:30,group:30})}cover(...spot(...ring(f,40,w+.12),1.2));cover(...spot(...ring(f,33,w-.12),1.2));indexSolids()});
  await talk('k15','s14');const say=()=>goal(`වෙඩි බෙහෙත් පීප්ප වලට ඈතින් ඉඳන් වෙඩි තියන්න. ඉතිරි ${marks.length}`,marks[0]||null);let n=-1;await until(()=>{if(n!==marks.length){n=marks.length;say()}return !n});
  await pause(.6);bark('k23');const t1=T+16;let t=16,sh=0;const far=()=>Math.hypot(P.x-f.x,P.z-f.z);await until(()=>{t=t1-T;const q=Math.ceil(t);if(q!==sh){sh=q;goal(`ලොකු ගබඩාව ගිනි ගන්නවා! මීටර් 45ක් ඈතට දුවන්න: ${Math.max(0,q)}`,{x:st[0],z:st[1]})}return t<=0||far()>45});
  for(let i=0;i<4;i++){boom(f.x+rr(-9,9),terrain(f.x,f.z),f.z+rr(-9,9),2.2);await pause(.3)}for(const a of foes())a.leave=true;await pause(1.4);
}},
{name:'කඳු මුදුනේ වෙඩික්කාරයෝ',pay:150,chain:true,at:()=>{const v=vil('Iththekanda');return {x:v.road[0],z:v.road[1]}},async play(){
  const v=vil('Iththekanda'),f=field(v,10,60,9),hy=terrain(f.x,f.z)+1.5,pts=[];for(let i=0;i<900;i++){const a=i*2.4,d=42+(i%34),x=f.x+Math.cos(a)*d,z=f.z+Math.sin(a)*d,y=terrain(x,z);if(y>hy-.6&&y-hy<d*.34&&!hitAt(x,z,y,1.7,.8)&&[[0,0],[2,0],[-2,0],[0,2],[0,-2]].every(([p,q])=>clear(x,y+1.4,z,f.x+p,hy,f.z+q)))pts.push([x,z,y])}
  pts.sort((a,b)=>b[2]-a[2]);const S4=[];for(const p of pts)if(S4.length<4&&S4.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>16))S4.push(p);const o={x:S4[0][0],z:S4[0][1]},w=facing(f,o);
  let sn;await begin(8.2,f.x,f.z,w,()=>{for(const [i,p] of S4.entries()){const a=Math.atan2(p[0]-f.x,p[1]-f.z);if(!i||S4.slice(0,i).every(q=>Math.abs(Math.atan2(Math.sin(a-Math.atan2(q[0]-f.x,q[1]-f.z)),Math.cos(a-Math.atan2(q[0]-f.x,q[1]-f.z))))>.5))cover(f.x+Math.sin(a)*2.2,f.z+Math.cos(a)*2.2)}indexSolids();unstick(P,1.7,.3);
    sn=S4.map(p=>{const a=spawn('thug',p[0],p[1],{look:bandit(),gun:true,post:true,range:110,aimT:1.7,bite:12,rate:4.6});a.cool=2+rnd()*4;const g=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:0xfff2b0}));g.position.set(p[0],p[2]+1.75,p[1]);g.visible=false;const q=place(g);marks.push({x:0,y:-999,z:0,r:0,move(){g.visible=!a.down&&a.aim>0;if(g.visible)g.scale.setScalar(1+Math.sin(T*22)*.5)},shot(){}});return a});});
  bark('k16','s15');let n=-1,sent=false;await until(()=>{const L=sn.filter(a=>!a.down);if(L.length!==n){n=L.length;goal(`{C} නැමී මුවා වෙන්න. දිලිසෙන තැනට {Aim} වෙඩි තියන්න: ඉතිරි ${n}`,L[0]||null)}if(n<3&&!sent){sent=true;bark('x1');for(let i=0;i<3;i++)foeAt(f.x-Math.sin(w+(i-1)*.8)*34,f.z-Math.cos(w+(i-1)*.8)*34)}return !n});await clearFoes();sfx.chime();
}},
{name:'අශ්ව හමුදාව',pay:170,chain:true,at:()=>{const v=vil('Panamure');return {x:v.road[0],z:v.road[1]}},async play(){
  const a=vil('Panamure').road,b=vil('Embilipitiya').road,path=route(a[0],a[1],b[0],b[1]),s=along(path,4);let R;
  await begin(6.6,s.x,s.z,s.rot,()=>{horse.open=true;horse.x=s.x+2.5;horse.z=s.z+1;R=[0,1,2,3,4,5].map(i=>{const d=42+i*13,q=along(path,d),off=(i%3-1)*2.2;const y=spawn('rider',q.x,q.z,{look:bandit(),mounted:true,hp:70,always:true,gun:i%2===0,rot:q.rot,path:[]});let L=0;const P2=[];for(let k=1;k<path.length;k++){L+=Math.hypot(path[k][0]-path[k-1][0],path[k][1]-path[k-1][1]);if(L>d+6)P2.push([path[k][0]+off,path[k][1]+off*.5])}y.full=P2;y.path=[[q.x,q.z]];y.safe=true;arm(y.p,i%2?'staff':'gun');return y})});
  bark('k17');goal('අශ්වයා පිට නගින්න {E}',horse);await until(()=>P.mount==='horse');bark('s16');for(const y of R){y.path=y.full;y.pi=0;y.arrived=false;y.safe=false}let n=-1;
  await until(()=>{const L=R.filter(y=>!y.down);if(L.some(y=>y.arrived)){fail('අශ්ව හමුදාව ඇඹිලිපිටියට ළඟා වුණා');return false}const q=L.sort((x,y)=>dist(x)-dist(y))[0];if(L.length!==n){n=L.length;goal(`දුවන ගමන් වෙඩි තියන්න {Fire}. ඉතිරි අශ්වාරෝහකයෝ ${n}`,q)}else goalAt=q||null;return !n});sfx.chime();await pause(1.2);
}},
{name:'ගිගුරුම් රාත්‍රිය',pay:190,chain:true,at:()=>{const v=vil('Waulpane');return {x:v.road[0],z:v.road[1]}},async play(){
  const f=field(vil('Waulpane'),30,95,18),w=Math.atan2(vil('Waulpane').road[1]-f.z,vil('Waulpane').road[0]-f.x),st=ring(f,44,w),L=[];let box;
  await begin(22.5,...st,facing({x:st[0],z:st[1]},f),()=>{for(let i=0;i<5;i++)L.push(lantern(...spot(...ring(f,i?14:3,i*1.571+.5),.6)));const g=grp(f.x,f.z);bx(g,1.5,.8,.9,0,.4,0);bx(g,.4,.09,.3,0,.86,0,mat.red);place(g,{solid:{x0:f.x-.75,x1:f.x+.75,z0:f.z-.45,z1:f.z+.45,y0:g.position.y-.4,y1:g.position.y+.8}});box=g;
    for(let i=0;i<5;i++){const pt=[0,1,2].map(k=>spot(...ring(f,10+i*2.4,i*1.26+k*.8)));spawn('guard',...pt[0],{state:'patrol',patrol:[...pt,pt[1]],group:40,gun:i%2===0,look:bandit()})}for(const a of[.35,-.35])cover(...spot(...ring(f,30,w+a),1.2));indexSolids();S.storm=true;S.stormT=4;S.dim=1});
  await talk('k18','s17');let n=-1,loud=false;await until(()=>{const q=L.filter(m=>!m.done).length;S.dim=.45+.11*q;if(!loud&&foes().some(a=>a.group===40&&a.state==='chase')){loud=true;sfx.alarm();toast('ඔවුන් දැනගත්තා!')}if(q!==n){n=q;goal(`ගිගුරුම ඇහෙනකොට විතරක් පන්දම් වලට වෙඩි තියන්න. ඉතිරි ${n}`,L.find(m=>!m.done)||null)}return !n});
  sfx.chime();goal('අඳුරේ නැමී {C} ගොස් ගිණුම් පොත ගන්න',{x:f.x,z:f.z});await doOnce(f.x,f.z,2.6,'ගිණුම් පොත ගන්න');sfx.chime();bark('s18');const out={x:st[0],z:st[1]};goal('කඳවුරෙන් පිටවෙන්න',out,8);await until(()=>Math.hypot(P.x-out.x,P.z-out.z)<9||Math.hypot(P.x-f.x,P.z-f.z)>46);for(const a of foes())remove(a);sfx.chime();
}},
{name:'රාජාගේ පළිගැනීම',pay:210,chain:true,at:()=>{const v=vil('Sankhapala');return {x:v.road[0],z:v.road[1]}},async play(){
  const a=vil('Sankhapala').road,b=vil('Kumburugamuwa').road,path=route(a[0],a[1],b[0],b[1]),s=along(path,4),bars=[],end=along(path,190);
  await begin(16,s.x,s.z,s.rot,()=>{const e=along(path,12);tusker={m:makeElephant(1.9,true),x:e.x,z:e.z,rot:e.rot,walk:false,speed:0,y:0};tusker.m.g.scale.setScalar(1.25);
    for(let i=0;i<5;i++){const q=along(path,45+i*33);bars.push(barricade(q.x,q.z,q.rot));for(let k=0;k<2+(i>1);k++)foeAt(q.x+Math.sin(q.rot)*(4+k)+Math.cos(q.rot)*(k*4-3),q.z+Math.cos(q.rot)*(4+k)-Math.sin(q.rot)*(k*4-3),{state:'idle',see:34,group:50+i,gun:k===1||i===4})}});
  bark('k19');goal('රාජා පිට නගින්න {E}',tusker);await doOnce(tusker,0,5,'රාජා පිට නගින්න');mount('ele');sfx.trumpet();S.pillion=true;bark('k20');let n=-1;
  await until(()=>{const q=bars.filter(b=>!b.broken);if(q.length!==n){n=q.length;goal(`බාධක කඩන්න: රාජා පෙරට දක්කන්න. {Fire} වෙඩි, {Space} ඇත් ප්‍රහාරය. ඉතිරි ${n}`,q[0]||null)}return !n});goal('පාරේ කෙළවරට යන්න',end,10);await until(()=>Math.hypot(P.x-end.x,P.z-end.z)<16);
  for(const f of foes())f.leave=true;sfx.trumpet();sfx.chime();await pause(1.4);await fade(()=>{dismount();S.pillion=false;dropTusker()});
}},
{name:'ගිනි මැලය',pay:240,chain:true,at:()=>{const v=vil('Buthkanda');return {x:v.road[0],z:v.road[1]}},async play(){
  const f=field(vil('Buthkanda'),10,70,15);let c,m,wood=[];
  await begin(19.3,f.x+3,f.z+5,Math.PI,()=>{const g=grp(f.x,f.z);for(let i=0;i<7;i++){const l=mesh(new THREE.CylinderGeometry(.09,.12,2.3,7),mat.bark,Math.cos(i*.9)*.42,.75,Math.sin(i*.9)*.42,g);l.rotation.set(Math.sin(i*.9)*-.5,0,Math.cos(i*.9)*.5)}const fl=[0,1,2,3,4,5,6].map(i=>{const h=1.1+.35*((i*3)%4),o=mesh(new THREE.LatheGeometry([[0,0],[.24,.12],[.3,.32],[.22,.62],[.09,.88],[0,1.08]].map(q=>new THREE.Vector2(q[0]*(i?1:1.5),q[1]*h)),10),new THREE.MeshBasicMaterial({color:i%3===0?0xffd45a:i%3===1?0xff8a22:0xf0560f,transparent:true,opacity:.62,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending}),i?Math.cos(i*1.05)*.3:0,.45,i?Math.sin(i*1.05)*.3:0,g);o.castShadow=o.receiveShadow=false;return o});const lamp=[f.x,g.position.y+2.4,f.z];lampSpots.push(lamp);place(g,{post:{x:f.x,z:f.z,r:.9},lamp});
    c=spawn('cart',f.x,f.z,{hp:360,always:true,keep:true,name:'ගිනි මැලය'});c.p.g.visible=false;c.move=()=>{c.p.g.visible=false;const k=.35+.65*Math.max(0,c.hp/c.max);fl.forEach((o,i)=>{o.scale.set(k,k*(1+Math.sin(T*9+i*2)*.2),k);o.rotation.set(Math.sin(T*5+i)*.1,T*.7+i,Math.cos(T*6+i*2)*.1)})};
    for(let i=0;i<3;i++){const [x,z]=spot(...ring(f,11,i*2.1+.6),1);const q=grp(x,z);for(let k=0;k<6;k++)mesh(new THREE.CylinderGeometry(.11,.11,1.3,7),mat.bark,(k%3-1)*.25,.13+.22*(k/3|0),0,q).rotation.x=Math.PI/2;place(q);wood.push([x,z])}for(let i=0;i<4;i++)cover(...spot(...ring(f,7,i*1.571),1.2));indexSolids();m=gunAlly(f.x-3,f.z-3)});
  await talk('d16','k21');S.boss=c;const guard=until(()=>c.down).then(()=>fail('ගිනි මැලය නිවුණා'),()=>{});for(const [x,z] of wood)actions.push({x,z,r:2.4,label:'දර අරන් ගින්නට දාන්න',go(){if(T<(c.next||0))return toast('පොඩ්ඩක් ඉන්න');c.next=T+5;c.hp=Math.min(c.max,c.hp+70);sfx.chime();toast('ගින්න ලොකු වුණා')}});
  const t0=T,LEN=95;let wave=-1,sh=-1;await until(()=>{const e=T-t0,k=Math.floor(e/13);if(k!==wave&&e<LEN-8){wave=k;const a=k*2.3;for(let i=0;i<Math.min(5,3+(k>>1));i++)if(foes().length<(LITE?8:10))foeAt(...ring(f,36,a+(i-1)*.25),{gun:i%3===1});bark(k%2?'x1':'x3')}const q=Math.max(0,Math.ceil(LEN-e));if(q!==sh){sh=q;goal(`ගින්න රකින්න! දර ගොඩ වලින් දර දාන්න. තව තත්පර ${q}`)}return e>=LEN});
  S.boss=null;for(const a of foes())a.leave=true;sfx.chime();for(let i=0;i<8;i++){const a=spawn('villager',...spot(...ring(f,20+i,i*.5)),{hp:30,look:{...LOOK.villager(),woman:i%2===1},path:[ring(f,20,i*.5),ring(f,4,i*.78)],off:0});a.pi=1}await talk('h5');
}},
{name:'වල් බණ්ඩාගේ අවසානය',pay:400,at:()=>({x:KR.gx,z:KR.gz}),async play(){
  const k=MAP.sites.kraal,gate={x:KR.gx,z:KR.gz},w=facing(gate,k),st={x:KR.gx-Math.sin(w)*10,z:KR.gz-Math.cos(w)*10};let y;
  await begin(17.4,st.x,st.z,w,()=>{mendKraal();for(const g of KR.logs){g.p.dead=true;g.o.visible=false}for(const l of KR.locks)l.o.visible=false;for(let i=0;i<6;i++)cover(...spot(...ring(k,i%2?15:8,i*1.05+.4),1.3));for(let i=0;i<5;i++)keg(...spot(...ring(k,18,i*1.257+.9),1.4));indexSolids();
    y=foeAt(k.x-Math.cos(Math.atan2(gate.z-k.z,gate.x-k.x))*12,k.z-Math.sin(Math.atan2(gate.z-k.z,gate.x-k.x))*12,{state:'idle',group:60,gun:true,hp:760,dmg:16,run:4.9,bite:13,aimT:.8,rate:1.1,keep:true,look:{coat:0x1d1a22,cloth:0x4a1a16,sash:0xc89a3c,skin:0x5a3826,hat:0x1a1614}});y.name='වල් බණ්ඩා';y.p.g.scale.setScalar(1.14)});
  await talk('b1','k22');const a=gunAlly(st.x-3,st.z);for(let i=0;i<4;i++)foeAt(...ring(k,12,i*1.6),{group:60,gun:i%2===0});alertAll(60);S.boss=y;goal('වල් බණ්ඩා පරදවන්න. වෙඩි බෙහෙත් පීප්ප පාවිච්චි කරන්න!',y);let ph=0;
  await until(()=>{const h=y.hp/y.max;if(ph===0&&h<.66||ph===1&&h<.33){ph++;P.spare+=10;gunUi();bark('b2');for(let i=0;i<3+ph;i++)foeAt(...ring(k,20,i*1.3+ph),{gun:i%2===1})}return y.down});
  S.boss=null;for(const f of foes())f.leave=true;sfx.chime();await pause(1.4);y.down=0;y.foe=false;y.gun=false;y.kind='npc';y.safe=true;y.state='idle';y.hp=1;y.hands=true;arm(y.p,null);y.p.g.rotation.x=0;await talk('b3');
  const c=await choose('බණ්ඩාට මොකද කරන්නේ?','ඔහු තුවක්කුව බිම දැම්මා. ගම් දහයක මිනිස්සු බලාගෙන ඉන්නවා.',['දිසාවගේ නඩු ශාලාවට ගෙනියන්න','පළාතෙන් පිටුවහල් කරන්න']);S.exile=c===1;
  await fade(()=>{remove(y);remove(a);for(const f of foes())remove(f);put(1.1,-11.9,Math.PI);yaw=.45;hour=hourGoal=9});if(!c)await talk('d17');await talk('s19','d18');
  S.busy=true;document.exitPointerLock?.();endText('නිවුණු වෙඩි හඬ',c?'වල් බණ්ඩා පළාතෙන් පිටුවහල් කළා. ගම් දහයම රෑට දොර ඇරගෙන නිදාගන්නවා.':'වල් බණ්ඩා නඩු ශාලාවේ හිස නැමුවා. ගම් දහයම රෑට දොර ඇරගෙන නිදාගන්නවා.',`රුපියල් ${S.rupees+400} · ගම් ${villages.filter(v=>v.seen).length} / ${villages.length} සොයාගත්තා`,'වල් බණ්ඩා සහ තුවක්කු මෙහෙයුම් 10 සම්පූර්ණයෙන්ම නිර්මාණයක්.');
}});
END=MISSIONS.length;
function endText(h,p,s,n){$t('#end h1',h);$t('#endp',p);$t('#stats',s);$t('#endn',n);$h('#more',S.mission!==PART2-1);$('#end').hidden=false}
