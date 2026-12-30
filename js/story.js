/* ---------- telling the story ---------- */
// {F} in a text becomes the key on a computer and the button's name on a phone
const BTN={F:'පහර',G:'ගල්',Q:'ආවරණ',C:'නැමෙන්න',E:'(මැද බොත්තම)',J:'සටහන්',M:'සිතියම',H:'අශ්වයා',Space:'පනින්න',Shift:'(දණ්ඩ දුරට)',X:'තුවක්කුව',Fire:'වෙඩි',Aim:'ඉලක්ක'},KEYNAME={Fire:'(වම් ක්ලික්)',Aim:'(දකුණු ක්ලික්)'};
const touchOn=()=>document.body.classList.contains('touch'),kb=t=>t.replace(/\{(\w+)\}/g,(m,k)=>touchOn()?BTN[k][0]==='('?BTN[k]:`[${BTN[k]}]`:k==='E'||k==='C'||k==='H'||k==='M'||k==='J'||k==='X'?`(${k})`:KEYNAME[k]||k).replace(/(\S+) \[\1\]/g,'[$1]');
const CANCEL=Symbol('cancel');let run=0,waits=[],talking=null,barkQ=[],barking=false,goalAt=null,goalR=0,way=null,actions=[];
const alive=id=>{if(id!==run)throw CANCEL};
const until=f=>{const id=run;return new Promise((ok,no)=>waits.push({f,id,ok,no}))};
const pause=s=>{const t=T+s;return until(()=>T>t)};
function pump(){for(const w of [...waits]){if(w.id!==run){waits.splice(waits.indexOf(w),1);w.no(CANCEL)}else if(w.f()){waits.splice(waits.indexOf(w),1);w.ok()}}}
function subtitle(id){const l=LINES[id];$t('#sub b',NAMES[l[0]]);$t('#sub p',l[1])}
async function talk(...ids){const id=run;S.busy=S.cine=true;barkQ=[];barking=false;for(const k of ids){subtitle(k);$h('#sub',false);$h('#sub small',false);await new Promise(ok=>{const end=()=>{talking=null;hush();ok()};talking=end;speak(k,()=>setTimeout(()=>talking===end&&end(),350))});if(id!==run)break}$h('#sub',true);S.busy=S.cine=false;alive(id)}
function bark(...ids){barkQ.push(...ids);if(barking||talking)return;const go=()=>{const k=barkQ.shift();if(!k||talking){barking=false;if(!talking)$h('#sub',true);return}barking=true;subtitle(k);$h('#sub',false);$h('#sub small',true);speak(k,()=>setTimeout(go,250))};go()}
function goal(t,at=null,r=0){$t('#goal span',kb(t));$h('#goal',!t);goalAt=at;goalR=r;gpsT=0}
let toastT=0;function toast(t){$t('#toast',kb(t));$h('#toast',false);toastT=3}
async function card(a,b,sec=2.6){$t('#card small',a);$t('#card b',b);$h('#card',false);await pause(sec);$h('#card',true)}
async function fade(f){$('#fade').style.opacity=1;S.busy=true;await pause(.55);f();$('#fade').style.opacity=0;S.busy=false;await pause(.3)}
const reach=(at,r)=>until(()=>Math.hypot(P.x-(at.x??at[0]),P.z-(at.z??at[1]))<r);
function put(x,z,rot=0){if(P.mount)dismount();P.x=x;P.z=z;P.y=groundY(x,z);P.rot=rot;yaw=rot+Math.PI;pitch=.18}
const doOnce=(x,z,r,label)=>new Promise((ok,no)=>{const id=run,o=typeof x==='object'?x:{x,z},a={get x(){return o.x},get z(){return o.z},r,label,main:true,go(){actions.splice(actions.indexOf(a),1);id===run?ok():no(CANCEL)}};actions.push(a)});
function ally(w,x,z){const a=spawn('ally',x,z,{hp:140,model:allyModel(w),undying:true});return a}
const clearFoes=()=>until(()=>!foes().some(a=>!a.law));

/* the first mission keeps its three hidden leaves */
const LEAF={
 pav:{clue:'අශ්ව ලාඩම යට වාසනාව නිදි.',x:-36,z:2,y:.3,text:'ශ්‍රී වික්‍රම රාජසිංහ මහ රජතුමාගේ අණින්…',line:'s2'},
 queen:{clue:'මුහුද එහා රැජිනක් මත හැමෝම ඇවිදිනවා.',x:-17,z:-1.5,y:.15,text:'…දුර්ලභ සුදු මුවෙකු මාළිගයට තෑගි කළ නිසා…',line:'s1'},
 well:{clue:'මහ කුඹුක සෙවණේ, වතුර අඳුරු තැන බලන්න.',x:26.1,z:-32.4,y:0,text:'…මේ ගම්බිම් පරපුරටම පවරන ලදී.',line:'s3'}};
function makeLeaves(){const m=M({color:0xe2bf72,emissive:0x7a4b10,emissiveIntensity:.7});for(const k in LEAF){const l=LEAF[k],g=new THREE.Group();for(let i=0;i<3;i++)mesh(new THREE.BoxGeometry(.6,.012,.075),m,0,.03+i*.016,(i-1)*.05,g).rotation.y=(i-1)*.12;g.position.set(l.x,l.y+.1,l.z);g.visible=false;scene.add(g);l.o=g}}
const court=()=>new Promise((ok,no)=>{const id=run,O2=['pav','queen','well'];S.busy=true;document.exitPointerLock?.();$('#court').hidden=false;$t('#courtmsg','මුල සිට අගට, පුස්කොළ තුන නිවැරදි පිළිවෙළට තෝරන්න.');
  const open=()=>{if(id!==run){$('#court').hidden=true;return no(CANCEL)}let got=[];$('#cards').replaceChildren(...['queen','well','pav'].map(k=>{const b=document.createElement('button');b.textContent=LEAF[k].text;b.onclick=()=>{if(got.includes(k))return;got.push(k);b.className='on';b.textContent=got.length+'. '+LEAF[k].text;if(got.length<3)return;if(got.every((x,i)=>x===O2[i])){$('#court').hidden=true;S.busy=false;sfx.chime();ok()}else{$t('#courtmsg','පිළිවෙළ වැරදියි. අණ, හේතුව, පැවරීම: ඒ අනුව නැවත උත්සාහ කරන්න.');setTimeout(open,700)}};return b}))};open()});
let notes=[];
const LADY={woman:true,coat:0x7a1f4a,cloth:0xc79a3c,sash:0x1f1b18,skin:0x8a5c3c},JUDGE={coat:0x1d1a22,cloth:0xf4ecda,hat:0x8c2f1b,beard:true,skin:0x68412a,sash:0xc89a3c};
const dropTusker=()=>{if(tusker){scene.remove(tusker.m.g);tusker=null}},dropPrisoner=()=>{if(S.prisoner){scene.remove(S.prisoner.g);S.prisoner=null}};
const choose=(t,p,opts)=>new Promise((ok,no)=>{const id=run;S.busy=true;document.exitPointerLock?.();$t('#choice h1',t);$t('#choice p',p);$('#picks').replaceChildren(...opts.map((o,i)=>{const b=document.createElement('button');b.textContent=o;b.onclick=()=>{$('#choice').hidden=true;S.busy=false;id===run?ok(i):no(CANCEL)};return b}));$('#choice').hidden=false});
/* dice: the first throw is yours, after that the loaded dice decide */
const die=n=>{const s=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][n];return '<svg viewBox="0 0 30 30" width="84" height="84"><rect x="1" y="1" width="28" height="28" rx="5" fill="#f4ead2" stroke="#3a2417"/>'+s.map(i=>`<circle cx="${7+i%3*8}" cy="${7+(i/3|0)*8}" r="2.6" fill="#8c2f1b"/>`).join('')+'</svg>'};
const dice=()=>new Promise((ok,no)=>{const id=run;let r=0,purse=30;S.busy=true;document.exitPointerLock?.();const box=$('#dice'),pic=$('#dicepic'),b=[...box.querySelectorAll('button')];box.hidden=false;pic.innerHTML=die(3)+die(4);$t('#dicemsg','එකතුව ඔත්තේද, ඉරට්ටේද? ඔට්ටුව රු. 10. ඔබේ පසුම්බියේ රු. 30.');
  const throwIt=odd=>{b.forEach(x=>x.disabled=true);let k=0;const roll=setInterval(()=>{pic.innerHTML=die(1+Math.floor(Math.random()*6))+die(1+Math.floor(Math.random()*6));tone(300+Math.random()*300,0,.04,.05,'square');if(++k<10)return;clearInterval(roll);if(id!==run){box.hidden=true;return no(CANCEL)}
    const win=r===0,wantOdd=win?odd:!odd,p=wantOdd?[[6,5],[6,3],[4,3]][r]:[[6,2],[6,6],[6,4]][r];pic.innerHTML=die(p[0])+die(p[1]);purse+=win?10:-10*r*1;r++;win?sfx.chime():sfx.hurt();$t('#dicemsg',`එකතුව ${p[0]+p[1]}. ${win?'ඔබ දිනුවා!':'ඔබ පැරදුණා.'} පසුම්බියේ රු. ${purse}.`);b.forEach(x=>x.disabled=false);if(r===3){b.forEach(x=>x.disabled=true);setTimeout(()=>{box.hidden=true;b.forEach(x=>x.disabled=false);S.busy=false;id===run?ok():no(CANCEL)},1700)}},70)};
  b[0].onclick=()=>throwIt(true);b[1].onclick=()=>throwIt(false)});

const MISSIONS=[
{name:'සුදු මුවාගේ සන්නස',pay:50,chain:true,at:()=>({x:0,z:55}),async play(){
  hour=15;hourGoal=15;S.locked=true;setHero('sirimal');put(0,55,Math.PI);notes=['ගේට්ටුව ළඟ මුරකාරයා සමඟ කතා කරන්න'];
  goal('මුරකාරයා සමඟ කතා කරන්න {E}',guard);await doOnce(3.2,46.4,2.8,'මුරකාරයා සමඟ කතා කරන්න');await talk('g1','g2');
  goal('මිටි දොරටුවලින් නැමී {C} ගොස් දිසාව හමුවන්න',disawe);await doOnce(1.6,-13.6,3.2,'දිසාව සමඟ කතා කරන්න');await talk('d1','d2','d3','d4','d5');
  notes=Object.values(LEAF).map(l=>l.clue);for(const k in LEAF)LEAF[k].o.visible=true;let n=0;goal('ඉඟි අනුව පුස්කොළ තුන සොයන්න {J}');
  const am={x:25.6,z:-29,r:2.4,label:'අම්මා සමඟ කතා කරන්න',go(){talk('a1').catch(()=>{})}};actions.push(am);
  await Promise.all(Object.keys(LEAF).map(async k=>{const l=LEAF[k];await doOnce(l.x,l.z,2.7,'පුස්කොළය ගන්න');l.o.visible=false;n++;sfx.chime();hourGoal=15+n;goal(`පුස්කොළ ${n} / 3 {J}`);notes=notes.filter(x=>x!==l.clue);bark(l.line)}));
  actions=actions.filter(a=>a!==am);await pause(.3);goal('සන්නස නඩු ශාලාවට ගෙන යන්න',{x:38,z:1.5});await doOnce(38,1.4,2.2,'සන්නස මේසය මත තබන්න');await court();
}},
{name:'පෑන සහ පොල්ල',pay:60,chain:true,at:()=>({x:38,z:12}),async play(){
  hour=hourGoal=18.3;S.locked=true;setHero('sirimal');put(38,3,0);arm(heroes.sirimal,'staff');
  const z=spawn('npc',38,8.4,{look:{coat:0x5b4a63,cloth:0xe4d8bd,sash:0x1f1b18},rot:Math.PI});
  await talk('d6','z1','d7');z.kind='villager';z.state='flee';z.safe=true;setTimeout(()=>remove(z),2500);
  for(const [x,q] of[[34,16],[38,19],[42,16]])spawn('thug',x,q);const a=ally('menika',33,13);bark('k1','s4','k2');
  goal('මැරයන් පරදවන්න: {F} පහර, {Q} ආවරණය, {Space} මඟහැරීම');await clearFoes();
  await pause(1);for(const [x,q] of[[24,17],[50,17],[38,22],[30,20]])spawn('thug',x,q);bark('x1');goal('තව පිරිසක්! {G}: ගල් ගසන්න');await clearFoes();sfx.chime();remove(a);
}},
{name:'පනාමුරට හඹා යාම',pay:80,at:()=>({x:6,z:70}),async play(){
  hour=hourGoal=18.15;S.locked=true;horse.x=5;horse.z=68;horse.rot=Math.PI/2;S.pillion=true;S.quiet=true;
  if(Math.hypot(P.x-38,P.z-3)>40||P.mount)put(0,57,0);const y=spawn('rider',62,66,{look:{coat:0x5b4a63,cloth:0xe4d8bd,sash:0x1f1b18},mounted:true,hp:210,always:true,path:route(75,8,MAP.sites.kraal.road[0],MAP.sites.kraal.road[1])});y.speed=0;y.safe=true;const path=y.path;y.path=[[62,66]];y.pi=0;
  goal('ගේට්ටුව එළියේ අශ්වයා පිට නගින්න {E}',horse);bark('k3');await until(()=>P.mount==='horse');bark('s5','k4');y.path=[[66,60],[73,40],...path];y.pi=0;y.arrived=false;y.safe=false;
  goal('සුබේරිස් අල්ලන්න! ළං වී පහර දෙන්න {F} හෝ ගල් ගසන්න {G}. වේගය {Shift}',y);let far=0;
  await until(()=>{if(y.down)return true;far=dist(y)>230?far+1/60:0;if(far>8||y.arrived&&dist(y)>60){fail('සුබේරිස් බේරී ගියා');return false}if(y.arrived&&dist(y)<8)hurt(y,999);return false});
  y.keep=true;sfx.chime();goal('සුබේරිස් ළඟට යන්න',y);await until(()=>dist(y)<7&&P.speed<9);await talk('z2','z3','k5');remove(y);
}},
{name:'ඇත්ගාල',pay:120,at:()=>({x:KR.gx-8,z:KR.gz+8}),async play(){
  hour=hourGoal=21;S.locked=false;S.pillion=false;S.quiet=true;S.noLaw=true;const k=MAP.sites.kraal;mendKraal();for(const l of KR.locks){l.open=false;l.o.visible=true}for(const g of KR.logs){g.p.dead=false;g.o.visible=true}
  tusker=tusker||{m:makeElephant(1.9,true)};tusker.m.g.scale.setScalar(1.25);Object.assign(tusker,{x:k.x+2.5,z:k.z+3,rot:Math.PI*1.4,walk:false,speed:0});
  if(Math.hypot(P.x-KR.gx,P.z-KR.gz)>70)put(...k.road,Math.atan2(k.x-k.road[0],k.z-k.road[1]));bark('s6');
  const ring=(r,a,b)=>[a,(a+b)/2,b].map(q=>[k.x+Math.cos(q)*r,k.z+Math.sin(q)*r]);
  for(const [r,a,b,g] of[[30,-.2,1.5],[31,1.5,3.1],[30,3.2,4.9],[32,4.4,5.9],[40,.6,2.6,1]]){const pt=ring(r,a,b);spawn('guard',...pt[0],{state:'patrol',patrol:[...pt,pt[1]],torch:!g,gun:!!g,group:1})}
  goal('මුරකරුවන්ට නොපෙනී {C} අගුල් තුන අරින්න',KR.locks[0]);let n=0;
  await Promise.all(KR.locks.map(async l=>{await doOnce(l.x,l.z,2.4,'අගුල අරින්න');l.open=true;l.o.visible=false;n++;sfx.block();goal(`අගුල් ${n} / 3`,KR.locks.find(q=>!q.open)||null)}));
  sfx.trumpet();for(const g of KR.logs){g.p.dead=true;g.o.visible=false;spark(g.o.position.x,g.o.position.y,g.o.position.z,4,3)}sfx.smash();bark('k6');goal('රාජා පිට නගින්න',tusker);
  await doOnce(tusker.x,tusker.z,4.5,'රාජා පිට නගින්න');mount('ele');S.pillion=true;bark('s7');alertAll(1);
  const out=[KR.gx,KR.gz],r=route(...out,k.x-150,k.z-110),bars=[];const dest={x:k.x-115,z:k.z-180};
  for(const [t,o] of[[.3,0],[.55,6],[.8,-4]]){const x=out[0]+(dest.x-out[0])*t+o,z=out[1]+(dest.z-out[1])*t;bars.push(barricade(x,z,Math.atan2(dest.x-out[0],dest.z-out[1])));spawn('guard',x+4,z-5,{gun:t>.5,group:1});spawn('guard',x-4,z-5,{group:1})}
  goal('කැලයට යන්න! {F}: ප්‍රහාරය. බාධක කඩා දමන්න',dest,14);await until(()=>Math.hypot(P.x-dest.x,P.z-dest.z)<14);
  for(const a of foes())remove(a);await fade(()=>{dismount();S.pillion=false;for(const b of bars)if(!b.broken){b.broken=b.p.dead=true;scene.remove(b.g)}hour=hourGoal=5.6});tusker.walk=true;await talk('k7');horse.x=P.x+4;horse.z=P.z+3;S.noLaw=false;
}},
{name:'දාදු කඩය',pay:140,chain:true,at:()=>({x:DEN.fx,z:DEN.fz+4}),async play(){
  hour=hourGoal=18.9;S.locked=true;setHero('sirimal');S.noLaw=true;dropTusker();const D=(x,z)=>[DEN.x+x,DEN.z+z],R=MAP.sites.den.road;
  if(Math.hypot(P.x-DEN.x,P.z-DEN.z)>50)await fade(()=>{put(R[0],R[1],Math.atan2(DEN.x-R[0],DEN.z-R[1]));horse.x=R[0]+3;horse.z=R[1]+2});
  const lady=spawn('npc',...D(0,-3.9),{look:LADY,safe:true});lady.vip='සෙලෙස්තිනා නෝනාට';
  const men=[[-5.4,3],[5.4,3],[-9,5],[9,5]].map(([x,z])=>spawn('thug',...D(x,z),{state:'idle',group:5,rot:0}));
  const gam=[[-2.2,-1],[-2.6,1.4],[2.2,-.6],[2.8,1.6],[-1,3.2]].map(([x,z],i)=>spawn('npc',...D(x,z),{look:{...LOOK.villager(),woman:i%2===1},safe:true,rot:Math.PI}));
  await talk('g4');goal('දාදු නෝනා සමඟ කතා කරන්න {E}',lady);await doOnce(DEN.x,DEN.z-3.9,3.6,'දාදු නෝනා සමඟ කතා කරන්න');await talk('c1');await dice();await talk('c2','s11','c3');
  lady.vip=null;lady.kind='villager';lady.state='flee';const LX=setTimeout(()=>remove(lady),2600);const a=ally('menika',...D(-3,8));for(const q of gam)q.kind='npc';alertAll(5);spawn('thug',...D(11,9));spawn('thug',...D(-11,9));
  goal('මැරයන් පරදවන්න: {F} පහර, {Q} ආවරණය, {Space} මඟහැරීම');await clearFoes();sfx.chime();
  let n=0;const say=()=>goal(`සූදු කාරයන් අල්ලන්න. පහර දෙන්න එපා! ${n} / 5`,gam.find(q=>!q.hands)||null);say();
  await Promise.all(gam.map(async q=>{q.kind='runner';q.vip='නිරායුධ අයෙකුට';await doOnce(q,0,2.5,'අත්අඩංගුවට ගන්න');n++;q.kind='npc';q.hands=true;q.vip=null;q.speed=0;sfx.block();say()}));
  sfx.chime();toast('දාදු කඩය වැසුවා!');await pause(1.4);
}},
{name:'දාදු නෝනාගේ නඩුව',pay:200,at:()=>({x:DEN.fx,z:DEN.fz+4}),async play(){
  hour=hourGoal=18.7;S.locked=true;S.noLaw=true;setHero('sirimal');S.pillion=true;dropTusker();const R=MAP.sites.den.road,K=MAP.places.find(v=>v.n==='Ereporuwa');put(DEN.fx,DEN.fz+3,0);horse.x=DEN.fx+3;horse.z=DEN.fz+6;
  const y=spawn('rider',...[R[0],R[1]],{look:LADY,mounted:true,hp:999,always:true,path:[]});y.safe=true;const path=route(R[0],R[1],K.x,K.z);y.path=[[R[0],R[1]]];
  goal('අශ්වයා පිට නගින්න {E}',horse);bark('k11');await until(()=>P.mount==='horse');bark('c4');y.path=path;y.pi=1;y.arrived=false;let far=0,hold=0,shown=-1;
  await until(()=>{const d=dist(y);far=d>230?far+1/60:0;if(far>8||y.arrived&&d>60){fail('දාදු නෝනා බේරී ගියා');return false}hold=clamp(hold+(d<8?1/200:-1/500),0,1);const p=Math.floor(hold*10)*10;if(p!==shown){shown=p;goal(`නෝනා ළඟින්ම යන්න. පහර දෙන්න එපා! ${p}%`,y)}return hold>=1});
  sfx.chime();remove(y);S.pillion=false;S.prisoner=person(LADY);sit(S.prisoner,true);
  const gate={x:0,z:66};goal('නෝනාව දිසාවගේ උසාවියට ගෙන යන්න',gate,8);await until(()=>P.mount&&Math.hypot(P.x-gate.x,P.z-gate.z)<9);
  let lady,judge;await fade(()=>{put(38,5.2,Math.PI);dropPrisoner();hour=hourGoal=9;judge=spawn('npc',36.6,-1,{look:JUDGE,safe:true});judge.vip='දිසාවට';lady=spawn('npc',40,2.6,{look:LADY,safe:true,hands:true,rot:Math.PI});
    [[43,-1.2],[44.2,-.6],[43.4,.2],[44.3,-1.5]].forEach(([x,z],i)=>spawn('npc',x,z,{look:{...LOOK.villager(),woman:i%2===1},safe:true,rot:-1.2}));for(const [x,z] of[[33.4,4.9],[35,4.9],[41,4.9],[42.6,4.9],[34,6.7],[35.4,6.7],[41.4,6.7],[43,6.7],[33.6,8.7],[42.4,8.7]])spawn('npc',x,z,{look:{...LOOK.villager(),woman:rnd()<.5},safe:true,rot:Math.PI})});
  await talk('d11','c5','c6','d12');const c=await choose('ඔබේ තීරණය කුමක්ද?','සෙලෙස්තිනා නෝනා ගම්මුන්ගේ ඉඩම් සූදුවට ගත්තා. ඒත් ඇය ග්‍රේසන්ගේ රහස හෙළි කළා.',['හිර කුටියට යවන්න','සමාව දී වලව්වේ වැඩට ගන්න']);
  S.mercy=c===1;if(c===0){lady.x=43;lady.z=-.4;lady.hands=false}else lady.hands=false;await talk('d13');toast(c?'ඇය දැන් වලව්වේ කුස්සියේ වැඩ කරනවා':'ඇය හිර කුටියේ. ගම්මු සතුටින්');await pause(1.5);
}},
{name:'සූරියකන්දේ රාත්‍රිය',pay:220,at:()=>({x:BG.x+38,z:BG.z+19}),async play(){
  hour=20;hourGoal=20.5;S.locked=true;setHero('sirimal');S.quiet=true;S.noLaw=true;S.pillion=false;dropTusker();
  const b=MAP.sites.bungalow;await fade(()=>{put(b.road[0],b.road[1],Math.atan2(b.x-b.road[0],b.z-b.road[1]));horse.open=true;horse.x=b.road[0]+3;horse.z=b.road[1]+2});await talk('k8','s8');
  const at=(x,z)=>[b.x+x,b.z+z];for(const [p,g] of[[[at(-14,8),at(13,8)]],[[at(14,-12),at(-13,-12)]],[[at(22,28),at(22,-20)],1],[[at(-22,20),at(-20,-18)]],[[at(5,14),at(-6,22)]]])spawn('guard',...p[0],{state:'patrol',patrol:p,torch:!g,gun:!!g,group:2});
  goal('නොපෙනී බංගලාවට රිංගා යකඩ පෙට්ටිය අරින්න',BG.safe);await doOnce(BG.safe.x,BG.safe.z,2,'යකඩ පෙට්ටිය අරින්න');sfx.chime();await talk('s9','y1');sfx.alarm();alertAll(2);S.pillion=true;
  horse.x=b.x+20;horse.z=b.z+26;bark('k9');goal('අශ්වයා වෙත දුවන්න!',horse);await until(()=>P.mount==='horse');for(const a of foes())if(dist(a)>14)remove(a);
  S.noLaw=false;S.heat=3;const home={x:0,z:70};goal('සන්නස වලව්වට ගෙන යන්න. හඹා එන අය මඟහරින්න',home,12);
  await until(()=>Math.hypot(P.x-home.x,P.z-home.z)<12);S.heat=0;sfx.chime();S.pillion=false;
}},
{name:'හිස නමන දොරටුව',pay:300,at:()=>({x:0,z:64}),async play(){
  hour=17.6;hourGoal=18.6;S.locked=false;S.noLaw=true;S.quiet=true;S.heat=0;S.pillion=false;await fade(()=>{put(0,20,0);horse.x=6;horse.z=66});
  const a=ally(P.who==='sirimal'?'menika':'sirimal',2.5,20);await talk('g3','d8');goal('වලව්ව ආරක්ෂා කරන්න: පළමු රැල්ල');for(let i=0;i<4;i++)spawn('thug',-6+i*4,36+rnd()*3);await clearFoes();
  P.hp=100;await pause(1.2);bark('x3');goal('දෙවන රැල්ල: තුවක්කුකරුවන්ට ගල් ගසන්න {G}');for(let i=0;i<4;i++)spawn('guard',-7+i*4.5,37,{gun:i%2===0});spawn('thug',20,20);spawn('thug',-20,20);await clearFoes();
  P.hp=100;await pause(1);const y=spawn('thug',0,30,{look:{coat:0xe6dcc2,cloth:0xcabf9f,skin:0xd9a584,hat:0xefe6cf,bun:false,sash:0x4a3320},hp:420,dmg:17,run:4.7,windup:.62,keep:true});y.name='ග්‍රේසන්';y.p.g.scale.setScalar(1.12);spawn('thug',4,33);spawn('thug',-4,33);
  await talk('y2');goal('ග්‍රේසන් පරදවන්න',y);S.boss=y;await until(()=>y.down);S.boss=null;for(const f of foes())f.leave=true;sfx.chime();await pause(1.2);
  y.down=0;y.foe=false;y.kind='npc';y.state='idle';y.hp=1;y.p.g.rotation.x=0;await talk('k10','d9','d10','s10');remove(y);remove(a);
  S.busy=true;document.exitPointerLock?.();endText('හිස නමා ගියා','ග්‍රේසන් මිටි දොරටුවෙන් නැමී පිටව ගියා. ගම් විස්සක ඔප්පු ආපසු ලැබුණා. රාජා දැන් කැලේ නිදහසේ.',`රුපියල් ${S.rupees+300} · ගම් ${villages.filter(v=>v.seen).length} / ${villages.length} සොයාගත්තා`,'ඇත්ත තොරතුරු: පනාමුර ඇත්ගාල දිසාවගේ කාලයේ ආරම්භ වූ බව කියැවේ. අන්තිම ඇත්ගාල 1950 දී පැවති අතර එහිදී ඇතෙකු මිය යාම රටම කැළඹීමට හේතු විය.');
}}];
let END=MISSIONS.length;
async function play(i){want([...voicesOf(i),...voicesOf(i+1)]);run++;const id=run;reset();S.mission=i;S.running=true;S.over=false;save();armFor(i>=3);const m=MISSIONS[i];try{card(i<PART2?`මෙහෙයුම ${i+1}`:`තුවක්කු මෙහෙයුම ${i-PART2+1} / ${END-PART2}`,m.name).catch(()=>{});await m.play();alive(id);S.rupees+=m.pay;S.mission=i+1;S.running=false;save();$h('#card',true);
    if(i<END-1&&i!==PART2-1)await card('මෙහෙයුම සාර්ථකයි',`රු. ${m.pay}`,2.6);tidy();if(m.chain)play(i+1);else free()}catch(e){if(e!==CANCEL)throw e}}
function tidy(){clearProps();dropPrisoner();for(const s of['#court','#dice','#choice'])$(s).hidden=true;for(const a of [...actors])if(!a.fixed)remove(a);actions=[];S.locked=S.mission<2;horse.open=true;S.quiet=S.noLaw=S.pillion=false;S.boss=null;S.dim=1;for(const l of Object.values(LEAF))l.o.visible=false}
function reset(){keys.KeyC=false;$h('#card',true);if(P.mount)dismount();tidy();barkQ=[];barking=false;hush();talking=null;$h('#sub',true);P.hp=100;P.since=9;P.atk=0;P.dodge=0;S.heat=0;S.busy=S.cine=false;S.over=false;goal('')}
function free(){run++;S.running=false;const i=S.mission;if(!S.armed)armFor(true,false);S.locked=false;horse.open=true;heroes.sirimal.kind||arm(heroes.sirimal,'staff');hourGoal=i>=END?8:hourGoal;const m=MISSIONS[i];if(!m){goal('පළාතේ නිදහසේ සැරිසරන්න. සිතියම {M}');return}const p=m.at();goal(`ඊළඟ මෙහෙයුම: ${m.name}. අශ්වයා {H}`,p,5);const id=run;until(()=>Math.hypot(P.x-p.x,P.z-p.z)<(P.mount?9:5)&&S.heat<=0).then(()=>id===run&&play(i),()=>{})}
function fail(t,why=''){if(S.over||!S.started)return;$t('#fail p',why);S.over=true;S.busy=true;sfx.fail();document.exitPointerLock?.();$t('#fail h1',t);setTimeout(()=>{$('#fail').hidden=false;$('#retry').focus()},900)}
function save(){try{const o=saved()||{},two=S.mission>PART2||S.mission===PART2&&S.running;localStorage.setItem('walawwa2',JSON.stringify({m:two?o.m||0:S.mission,m2:two?S.mission:o.m2||0,r:S.rupees,v:villages.filter(v=>v.seen).map(v=>v.n)}))}catch{}}
function saved(){try{const n=JSON.parse(localStorage.getItem('walawwa2'));if(n)return n;const o=JSON.parse(localStorage.getItem('walawwa'));if(o&&o.m>=4)o.m+=2;return o}catch{return null}}

/* small things to look at round the house */
const SEE=[[41.2,1.6,1.5,'කුඩා රඳවා ගැනීමේ කුටියක්.'],[-36,2,2,'"GOOD LUCK 1905". පින්කම් සහ දානමාන පැවැත්වූ ආගමික මණ්ඩපය.'],[-17,-1.5,1.7,'වික්ටෝරියා රැජින. අමුත්තන්ට එය පාගන්නම සිදු වේ.'],[-13,-1.5,1.6,'ස්ටර්ලින් පවුම් ලකුණ. නෙදර්ලන්තයෙන් ගෙනා බිඳුණු ටයිල් වලින් හදලා.'],[4.2,-15,1.7,'දිසාවගේ සිතුවම. 1844 උපන්. මිනිස්සු ඔහුට "කළු කුමාරයා" කියනවා.'],[11,51,2.2,'දොරටුව අසල පැරණි බෝ ගස.'],[42.5,-29,2.6,'හීලෑ අලියෙක්. පනාමුර ඇත්ගාලෙන් ආවේ.']];
function findNear(){near=null;if(S.busy||S.over)return;let b=9;const all=[...actions];if(!P.mount){for(const [x,z,r,t] of SEE)all.push({x,z,r,label:'බලන්න',go:()=>toast(t)});if(horse.open)all.push({x:horse.x,z:horse.z,r:3.8,label:'අශ්වයා පිට නගින්න',go:()=>mount('horse')})}
  if(!P.mount&&!barking&&!actors.some(a=>a.kind==='runner'||a.foe&&!a.down&&a.state==='chase'&&dist(a)<30)){for(const a of actors)if(a.walker&&a.state!=='flee'&&!a.down&&dist(a)<2.6)all.push({x:a.x,z:a.z,r:2.6,label:'ගම්වැසියා සමඟ කතා කරන්න',go(){a.chatT=20;chat(a)}});for(const f of folk)if(!f.gone&&f.m.visible&&Math.abs(f.x-P.x)<2&&Math.abs(f.z-P.z)<2)all.push({x:f.x,z:f.z,r:1.9,label:'ගම්වැසියා සමඟ කතා කරන්න',go(){f.rot=Math.atan2(P.x-f.x,P.z-f.z);chat(f)}})}
  for(const o of all){if(P.mount&&!o.main)continue;const d=Math.hypot(o.x-P.x,o.z-P.z)/(o.r+(P.mount?2:0));if(d<1){const s=d*(o.main?.2:1);if(s<b){b=s;near=o}}}if(near&&P.mount){const n=near;near={label:n.label,go(){if(P.mount==='horse')dismount();n.go()}}}}

/* ---------- the introduction: fly over the country while the map shows where ---------- */
const TOUR=[['n1',60,-20,330,150,'කොලොන්න පළාත'],['n2',0,5,130,55,'මඩුවන්වෙල වලව්ව'],['n3',0,-6,58,24,'මහ දිසාව'],['n4',-131,-133,120,45,'කොලොන්න'],['n5',-755,-560,210,90,'සූරියකන්ද'],['n6','kraal',0,105,48,'පනාමුර ඇත්ගාල'],['n7',1640,600,190,80,'ඇඹිලිපිටිය'],['n8','den',0,62,24,'කෙල්ල'],['n9',0,55,75,26,'ඔබ මෙතන']];
let tourAt=null;
async function intro(){S.busy=true;S.intro=true;document.body.classList.add('intro');hour=hourGoal=8.5;let quit=false;$('#skip').onclick=()=>{quit=true;talking&&talking()};
  for(const [id,X,Z,R,H,name] of TOUR){if(quit)break;const s=typeof X==='string'?MAP.sites[X]:{x:X,z:Z};tourAt={x:s.x,z:s.z,R,H,name,t:T};if(id==='n8')hour=hourGoal=19;if(id==='n9')hour=hourGoal=15;P.x=s.x;P.z=s.z;P.y=groundY(s.x,s.z);cullForest(P.x,P.z);subtitle(id);$h('#sub',false);$h('#sub small',false);
    await new Promise(ok=>{const end=()=>{talking=null;hush();ok()};talking=end;speak(id,()=>setTimeout(()=>talking===end&&end(),600))})}
  $h('#sub',true);tourAt=null;S.intro=false;S.busy=false;document.body.classList.remove('intro')}
function drawTour(){const c=$('#tour'),g=c.getContext('2d'),k=c.width/W;g.setTransform(1,0,0,1,0,0);g.drawImage(atlas,0,0,c.width,c.height);const i=TOUR.findIndex(q=>q[5]===tourAt.name),pt=q=>{const s=typeof q[1]==='string'?MAP.sites[q[1]]:{x:q[1],z:q[2]};return [(s.x-MAP.x0)*k,(s.z-MAP.z0)*k]};
  const u=Math.max(1,c.width/(c.clientWidth||900));g.font='600 '+Math.round(15*u)+'px "Noto Sans Sinhala","Iskoola Pota","Nirmala UI",sans-serif';g.lineJoin='round';TOUR.forEach((q,j)=>{if(j>i||j===0||j===2||j===8&&i<8)return;const [x,y]=pt(q);g.fillStyle=j===i?'#ffcf4a':'#f3e3b8';g.strokeStyle='#1b130c';g.lineWidth=3;g.beginPath();g.arc(x,y,(j===i?6:4)*u,0,7);g.fill();g.stroke()});if(!i)return;
  const [x,y]=pt(TOUR[i]),a=(T-tourAt.t)*.9%1;g.strokeStyle=`rgba(255,207,74,${1-a})`;g.lineWidth=5;g.beginPath();g.arc(x,y,(6+a*22)*u,0,7);g.stroke();g.textAlign=x>c.width*.7?'right':x<c.width*.3?'left':'center';g.lineWidth=4*u;g.strokeStyle='#1b130c';const ty=y>c.height*.8?y-13*u:y+24*u;g.strokeText(tourAt.name,x,ty);g.fillStyle='#ffe28a';g.fillText(tourAt.name,x,ty)}
