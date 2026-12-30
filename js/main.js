/* ---------- put the world together ---------- */
heroes={sirimal:person(HERO.sirimal),menika:person(HERO.menika),rider:person(HERO.menika)};arm(heroes.menika,'staff');sit(heroes.rider,true);
const fixed=(k,look,x,z,rot,s=1)=>{const a=spawn('npc',x,z,{look,rot,fixed:true,safe:true,always:true,vip:{disawe:'දිසාවට',guard:'මුරකාරයාට',amma:'අම්මාට'}[k]});a.p.g.scale.setScalar(s);return a};
disawe=fixed('disawe',{coat:0x1d1a22,cloth:0xf4ecda,hat:0x8c2f1b,beard:true,skin:0x68412a,sash:0xc89a3c},1.6,-13.6,0,1.08);
guard=fixed('guard',{coat:0x7a2e20,cloth:0xe9dcc0,skin:0x6d4229},3.2,46.4,0);arm(guard.p,'staff');
amma=fixed('amma',{woman:true,coat:0x9b4a32,cloth:0x9b4a32,skin:0x74492f,sash:0xd8b25a},25.6,-29,0);
tame=makeElephant(1);tame.g.position.set(44,0,-28);tame.g.rotation.y=-2.2;
horse={m:makeHorse(),x:5,z:68,y:0,rot:Math.PI/2,speed:0,open:true};
for(let i=0;i<(LITE?3:7);i++)carts.push({m:makeCart(),driver:(()=>{const p=person(LOOK.villager());sit(p,true);p.low.scale.y=.55;return p})(),x:9999,z:9999,path:[],i:0});
setHero('sirimal');

/* ---------- maps ---------- */
const W=(MAP.nx-1)*MAP.cell,HH=(MAP.nz-1)*MAP.cell,atlas=document.createElement('canvas');atlas.width=W/2;atlas.height=HH/2;
{const g=atlas.getContext('2d'),im=g.createImageData(W/2,HH/2);for(let j=0;j<HH/2;j++)for(let i=0;i<W/2;i++){const x=MAP.x0+i*2,z=MAP.z0+j*2,y=terrain(x,z),s=clamp((terrain(x+5,z+5)-y)*.09,-.4,.4),t=clamp((y/V+MAP.base-50)/1000,0,1),k=(j*(W/2)+i)*4;const c=[[150,160,96],[96,122,66],[112,104,74]],a=t<.5?0:1,f=t<.5?t*2:t*2-1;for(let q=0;q<3;q++)im.data[k+q]=(c[a][q]*(1-f)+c[a+1][q]*f)*(1-s);im.data[k+3]=255}g.putImageData(im,0,0);
 g.scale(.5,.5);g.translate(-MAP.x0,-MAP.z0);g.lineCap=g.lineJoin='round';const line=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()};for(const r of MAP.rivers)line(r,'#3f7f8c',12);for(const r of MAP.roads)line(r.p,'#3a2a1a',[0,8,10,12][r.k]);for(const r of MAP.roads)line(r.p,'#e6c48f',[0,5,7,9][r.k]);g.fillStyle='#8a4a30';for(const [x,z] of hutSpots)g.fillRect(x-4,z-3,8,6)}
const mg=$('#map').getContext('2d');let gps=[],gpsT=0;
const target=()=>way||goalAt;
function icon(g,x,z,s,c,ch){g.fillStyle=c;g.strokeStyle='#1b130c';g.lineWidth=s*.2;g.beginPath();g.arc(x,z,s,0,7);g.fill();g.stroke();if(ch){g.fillStyle='#1b130c';g.font=`bold ${s*1.4}px system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillText(ch,x,z)}}
function drawMap(){const g=mg,s=P.mount?.62:1.5,R=95;g.clearRect(0,0,190,190);g.save();g.beginPath();g.arc(R,R,R,0,7);g.clip();g.fillStyle='#46562f';g.fillRect(0,0,190,190);g.translate(R,R);g.rotate(yaw);g.scale(s,s);g.translate(-P.x,-P.z);g.drawImage(atlas,MAP.x0,MAP.z0,W,HH);
  if(Math.hypot(P.x,P.z)<190){g.fillStyle='#b5714f';for(const f of floors)if(Math.abs(f.x0)<60&&Math.abs(f.z0)<60)g.fillRect(f.x0,f.z0,f.x1-f.x0,f.z1-f.z0);g.fillStyle='#d9bd8a';g.fillRect(-7,-8,14,12);g.fillStyle='#2f6b75';g.fillRect(33,-40,8,7);g.fillStyle='#2a1a10';for(const b of houseSolids)g.fillRect(b.x0,b.z0,Math.max(.5,b.x1-b.x0),Math.max(.5,b.z1-b.z0))}
  g.strokeStyle='#2a1a10';g.lineWidth=1.5;g.beginPath();g.arc(KR.x,KR.z,24,0,7);g.stroke();g.strokeRect(BG.x-10,BG.z-9,20,14);
  if(gps.length){g.strokeStyle='#ffcf4a';g.lineWidth=5;g.globalAlpha=.85;g.beginPath();gps.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke();g.globalAlpha=1}
  for(const a of actors)if(!a.down&&(a.foe||a.kind==='rider'||a.kind==='ally'||a.kind==='cart'))icon(g,a.x,a.z,3.4/s,a.kind==='ally'||a.kind==='cart'?'#7fd0ff':a.law?'#5b8cff':'#ff5b45');if(horse.open&&!P.mount)icon(g,horse.x,horse.z,3.6/s,'#c98f5a');
  const t=target();if(t){const dx=t.x-P.x,dz=t.z-P.z,d=Math.hypot(dx,dz),k=Math.min(1,(R-9)/s/d);icon(g,P.x+dx*k,P.z+dz*k,5.5/s,way?'#e98bff':'#ffd257')}
  g.restore();g.save();g.translate(R,R);g.rotate(yaw-P.rot+Math.PI);g.fillStyle='#fff';g.strokeStyle='#2a1a10';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-9);g.lineTo(6,7);g.lineTo(0,3);g.lineTo(-6,7);g.closePath();g.fill();g.stroke();g.restore()}
function drawAtlas(){const c=$('#atlas canvas'),g=c.getContext('2d'),k=Math.min(innerWidth*.94/W,innerHeight*.8/HH),dpr=Math.min(2,devicePixelRatio);c.style.width=W*k+'px';c.style.height=HH*k+'px';c.width=W*k*dpr;c.height=HH*k*dpr;g.scale(k*dpr,k*dpr);g.translate(-MAP.x0,-MAP.z0);g.drawImage(atlas,MAP.x0,MAP.z0,W,HH);if(gps.length){g.strokeStyle='#ffcf4a';g.lineWidth=8;g.beginPath();gps.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()}
  g.textAlign='center';g.textBaseline='alphabetic';const f=Math.max(13/k,20),done=[];const lab=(t,x,z,col='#fff8e2')=>{g.font=`600 ${f}px "Noto Sans Sinhala","Iskoola Pota","Nirmala UI",sans-serif`;const w=g.measureText(t).width/2;for(const dy of[-8,f+6,-8-f,f*2+6]){const b=[x-w,z+dy-f,x+w,z+dy+4];if(done.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]))continue;done.push(b);g.lineWidth=f*.24;g.strokeStyle='#1b130ccc';g.strokeText(t,x,z+dy);g.fillStyle=col;g.fillText(t,x,z+dy);return}};
  icon(g,0,0,11,'#d9a441');lab('වලව්ව',0,0,'#ffd257');icon(g,KR.x,KR.z,11,'#d9a441');lab('ඇත්ගාල',KR.x,KR.z,'#ffd257');for(const v of villages){icon(g,v.x,v.z,5,v.seen?'#f3e3b8':'#8d8371');lab(v.si,v.x,v.z,v.seen?'#fff8e2':'#d3c7a6')}const t=target();if(t)icon(g,t.x,t.z,13,way?'#e98bff':'#ffd257','!');icon(g,P.x,P.z,12,'#fff')}
$('#atlas canvas').onclick=e=>{const r=e.target.getBoundingClientRect(),x=MAP.x0+(e.clientX-r.left)/r.width*W,z=MAP.z0+(e.clientY-r.top)/r.height*HH;way=way&&Math.hypot(way.x-x,way.z-z)<40?null:{x,z};gpsT=0;updateGps();drawAtlas()};
function updateGps(){const t=target();gps=t&&Math.hypot(t.x-P.x,t.z-P.z)>70?route(P.x,P.z,t.x,t.z):[];if(gps.length)gps.unshift([P.x,P.z])}
function journal(){$('#clues').replaceChildren(...(S.running&&S.mission===0?notes:[$('#goal span').textContent]).map(c=>{const li=document.createElement('li');li.textContent=c;return li}));const top=Math.max(S.mission,(saved()||{}).best||0);$('#chapters').replaceChildren(...MISSIONS.flatMap((m,i)=>{const b=document.createElement('button'),h=i===0||i===PART2?[document.createElement('p')]:[];if(h[0])h[0].textContent=i?'දෙවන කොටස: තුවක්කු මෙහෙයුම්':'පළමු කොටස: සන්නස';b.textContent=`${i<PART2?i+1:i-PART2+1}. ${m.name}`;b.onclick=()=>{$('#journal').hidden=true;S.busy=false;play(i)};return [...h,b]}))}

/* ---------- beacon over the goal ---------- */
const beacon=new THREE.Mesh(new THREE.CylinderGeometry(1,1,40,20,1,true),new THREE.MeshBasicMaterial({color:0xffb020,transparent:true,opacity:.13,side:2,depthWrite:false,fog:false,toneMapped:false,blending:THREE.AdditiveBlending}));beacon.visible=false;scene.add(beacon);

/* ---------- each frame ---------- */
let last=performance.now(),frameN=0,placeName='',cullT=0,hpEl=$('#hp i'),bossEl=$('#boss i');
function tick(dt){
  T+=dt;const paused=['#journal','#atlas','#court','#fail','#end','#dice','#choice'].some(s=>!$(s).hidden);
  pump();if(!paused){if(!S.over){updatePlayer(dt);updateActors(dt);law(dt)}updateMounts(dt);streetLife(dt);updateBits(dt);gunWorld(dt);findNear()}
  hour+=clamp(hourGoal-hour,-dt*.5,dt*.12);if(!S.running&&S.mission>=END)hourGoal=hour=(hour+dt*.02)%24;
  updateCamera(dt);const t=target(),bt=S.running||way||S.mission<END?t:null;beacon.visible=!!bt&&Math.hypot(bt.x-P.x,bt.z-P.z)>4&&!bt.p;if(beacon.visible){beacon.position.set(bt.x,groundY(bt.x,bt.z)+19,bt.z);const s=goalR&&!way?goalR*.6:1.2+Math.sin(T*3)*.1;beacon.scale.set(s,1,s)}
  if(way&&Math.hypot(way.x-P.x,way.z-P.z)<14){way=null;gpsT=0}
  gpsT-=dt;if(gpsT<=0){gpsT=1.2;updateGps()}
  const danger=foes().filter(a=>a.state==='chase'&&dist(a)<60).length+(actors.some(a=>a.kind==='rider'&&a.speed>2)?2:0);if(!paused){danger?drums(S.boss||danger>3?1:.7):calm(dt)}
  if(Math.random()<dt*(hour>18.8||hour<5.5?.8:.3))(hour>18.8||hour<5.5?cricket:bird)();
}
let lowShown=false;
function hud(dt){if(lowShown!==!!keys.KeyC){lowShown=!!keys.KeyC;const t=lowShown?'නැගිටින්න':'නැමෙන්න';$t('#low',t);$t('#lowkey',t);$('#low').classList.toggle('low',lowShown)}document.body.classList.toggle('busy',S.busy||S.cine||S.over||!!talking);hpEl.style.width=Math.max(0,P.hp)+'%';$('#stam i').style.width=P.stam*100+'%';$h('#stam',P.mount!=='horse');$('#hurt').style.opacity=Math.max(P.hp<30?.35:0,$('#hurt').style.opacity-dt*1.4);
  const h=Math.ceil(S.heat-.01);$t('#heat','●'.repeat(Math.max(0,h))+'○'.repeat(5-Math.max(0,h)));$h('#heatbox',h<=0);$t('#rs','රු. '+S.rupees);$h('#boss',!S.boss);if(S.boss)$t('#boss span',S.boss.name||''),bossEl.style.width=Math.max(0,S.boss.hp/S.boss.max*100)+'%';
  const tc=touchOn(),m=S.busy||S.over?'':blockT>0?(tc?'නැමී යන්න':'<kbd>C</kbd> ඔබාගෙන නැමී යන්න'):near?(tc?near.label:`<kbd>E</kbd> ${near.label}`):'',p=$('#prompt');if(p.dataset.m!==m){p.dataset.m=m;p.innerHTML=m;p.hidden=!m}
  if(toastT>0&&(toastT-=dt)<=0)$h('#toast',true);
  const t=target(),d=t?Math.hypot(t.x-P.x,t.z-P.z):0;$t('#far',t&&d>25?`${Math.round(d)} m`:'');
  if(frameN%30===0){let v=null,b=85;for(const q of villages){const e=Math.min(Math.hypot(q.x-P.x,q.z-P.z),Math.hypot(q.road[0]-P.x,q.road[1]-P.z)+15);if(e<b){b=e;v=q}}const n=Math.abs(P.x)<62&&Math.abs(P.z-5)<62?'මඩුවන්වෙල වලව්ව':v?v.si:'';if(n&&n!==placeName){$t('#place',n);$('#place').style.opacity=1;setTimeout(()=>$('#place').style.opacity=0,3500);if(v&&!v.seen){v.seen=true;S.rupees+=5;save()}}if(n)placeName=n}}
function frame3(now){requestAnimationFrame(frame3);const dt=Math.min(.05,(now-last)/1000);last=now;frameN++;
  if(S.intro){T+=dt;const q=tourAt;if(q){const a=(T-q.t)*.07+.6,y=terrain(q.x,q.z);camera.position.set(q.x+Math.sin(a)*q.R,Math.max(y+q.H,terrain(q.x+Math.sin(a)*q.R,q.z+Math.cos(a)*q.R)+9),q.z+Math.cos(a)*q.R);camera.lookAt(q.x,y+3,q.z);if(frameN%2===0)drawTour()}updateActors(0);updateMounts(0)}else if(S.started){for(let k=0;k<(window.SPEED||1);k++)tick(dt);hud(dt)}else{T+=dt;const t=T*.03;camera.position.set(Math.sin(t)*30-70,34,118);camera.lookAt(10,4,0);P.x=0;hour=17.3;P.z=55}
  if((cullT-=dt)<0){cullT=.4;cullForest(P.x,P.z)}if(frameN%2)showFolk(P.x,P.z,T);tune(now)
  light(P.x,P.z);const c=S.started?P:{x:0,z:25,y:0};const snap=84/(LITE?1024:2048)*8;sun.target.position.set(Math.round(c.x/snap)*snap,c.y,Math.round(c.z/snap)*snap);sun.position.copy(sun.target.position).addScaledVector(sunDir,95);sky.position.copy(camera.position);
  if(LITE){renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=frameN%2===0}dress(dt);WIND.value+=dt;moveGrass(S.started&&!S.intro?P.x:camera.position.x,S.started&&!S.intro?P.z:camera.position.z);renderer.render(scene,camera);if(S.started&&!S.intro&&frameN%(LITE?4:2)===0)drawMap()}

/* ---------- start ---------- */
const old=saved();if(old){S.rupees=old.r||0;for(const v of villages)if((old.v||[]).includes(v.n))v.seen=true}
// if the phone cannot keep up, give up detail step by step
let tuneN=0,tuneT=0,tuneLevel=0;
function tune(now){if(document.hidden||!S.started||S.intro){tuneT=0;return}if(!tuneT){tuneT=now;tuneN=0;return}tuneN++;if(now-tuneT<4000)return;const fps=tuneN*1000/(now-tuneT);tuneT=0;S.fps=Math.round(fps);if(fps<27&&tuneLevel<4){tuneLevel++;if(tuneLevel===1)TUNE.ratio=Math.min(TUNE.ratio,1);if(tuneLevel===2){sun.castShadow=false;TUNE.trees*=.75}if(tuneLevel===3){TUNE.ratio=.75;TUNE.tea=60;TUNE.folk=45}if(tuneLevel===4){TUNE.ratio=.6;TUNE.trees=120}resize()}}
view.addEventListener('webglcontextlost',e=>{e.preventDefault();$t('#fail h1','ග්‍රැෆික්ස් නැවතුණා');$t('#fail p','පිටුව නැවත පූරණය කරන්න. ඔබේ ප්‍රගතිය සුරැකී ඇත.');$('#fail').hidden=false;$('#retry').onclick=()=>location.reload()});
const go=async i=>{$('#start').hidden=true;$('#hud').hidden=false;document.body.classList.add('on');S.started=true;document.activeElement.blur();audioOn();fullscreen();arm(heroes.sirimal,i>0?'staff':null);if(i===0)await intro();if(i>=END){S.mission=END;reset();put(0,66,Math.PI/2);hour=hourGoal=8;free()}else play(i)};
$('#play').disabled=false;$('#play').onclick=()=>go(0);
if(old&&old.m>0){const free=old.m>=PART2;$('#cont').hidden=false;$('#cont').textContent=free?'නිදහසේ සැරිසරන්න':`දිගටම: ${MISSIONS[old.m].name}`;$('#cont').onclick=()=>go(free?END:old.m)}
{const n=old&&old.m2>=PART2&&old.m2<END?old.m2:PART2;$('#guns').textContent=n>PART2?`තුවක්කු මෙහෙයුම ${n-PART2+1}: ${MISSIONS[n].name}`:'තුවක්කු මෙහෙයුම් 10';$('#guns').onclick=()=>go(n)}
$('#more').onclick=()=>{$('#end').hidden=true;S.busy=false;play(PART2)};
$('#sub').onclick=()=>talking&&talking();
$('#retry').onclick=()=>{$('#fail').hidden=true;S.over=false;if(S.running)play(S.mission);else{reset();const v=villages.filter(v=>v.road).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];put(...v.road);S.rupees=Math.max(0,S.rupees-50);free()}};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{b.closest('.screen').hidden=true;S.busy=false});
$('#end [data-close]').onclick=()=>{$('#end').hidden=true;S.busy=false};
indexSolids();requestAnimationFrame(frame3);
$('#muter').onclick=()=>{press('KeyN',true);press('KeyN',false)};
$('#replay').onclick=async()=>{$('#journal').hidden=true;const p=[P.x,P.z,P.y],h=[hour,hourGoal];S.busy=false;if(P.mount)dismount();await intro();[P.x,P.z,P.y]=p;[hour,hourGoal]=h};
