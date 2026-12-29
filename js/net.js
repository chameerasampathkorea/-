/* weak signal: save the game on the phone and fetch voices before they are needed */
const NET={have:new Set(),queue:[],on:false,all:false};
const canSave=location.protocol.startsWith('http')&&'serviceWorker'in navigator&&'caches'in window;
const voicesOf=i=>MISSIONS[i]?[...new Set([...MISSIONS[i].play.toString().matchAll(/'([a-z]\d+)'/g)].map(m=>m[1]))].filter(k=>LINES[k]&&!NOVOICE.has(k)):[];
/* put these first in the line */
function want(ids){if(!canSave)return;ids=ids.filter(k=>!NET.have.has(k));NET.queue=[...ids,...NET.queue.filter(k=>!ids.includes(k))];pull()}
async function pull(){if(NET.on||!NET.ready)return;NET.on=true;
  while(NET.queue.length){const k=NET.queue[0];try{const r=await fetch('audio/'+k+'.mp3',{priority:'low'});if(!r.ok)throw r.status;await r.arrayBuffer();NET.have.add(k);NET.queue=NET.queue.filter(q=>q!==k)}
    catch{await new Promise(r=>{const t=setTimeout(r,15000);addEventListener('online',()=>{clearTimeout(t);r()},{once:true})})}}
  while(!NET.looks){try{for(const n of LOOKS){const r=await fetch(`js/m-${n}.js?v=${VER}`,{priority:'low'});if(!r.ok)throw r.status;await r.arrayBuffer()}NET.looks=true}catch{await new Promise(r=>setTimeout(r,15000))}}
  if(NET.queue.length){NET.on=false;return pull()}
  NET.on=false;if(NET.all&&!NET.told){NET.told=true;offlineNote();if(S.started&&!NET.before)toast('මුළු ගේම් එකම සුරැකුණා. දැන් සිග්නල් නැතත් සෙල්ලම් කරන්න පුළුවන්')}}
const offlineNote=()=>{const e=$('#offline');if(e){e.hidden=false}};
async function saveGame(m){if(!canSave)return;try{
    await navigator.serviceWorker.register('sw.js?v='+VER);await navigator.serviceWorker.ready;
    if(!navigator.serviceWorker.controller)await new Promise(r=>{navigator.serviceWorker.addEventListener('controllerchange',r,{once:true});setTimeout(r,8000)});
    if(!navigator.serviceWorker.controller)return;
    navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{});
    const c=await caches.open('voices-1');for(const q of await c.keys())NET.have.add(q.url.split('/').pop().replace('.mp3',''));
  }catch(e){console.warn('not saved',e);return}
  NET.ready=true;const all=Object.keys(LINES).filter(k=>!NOVOICE.has(k));NET.before=all.every(k=>NET.have.has(k));
  if(!m)want(TOUR.map(t=>t[0]));NET.queue.push(...voicesOf(m).filter(k=>!NET.have.has(k)));
  // with the phone's data saver on, only what the next missions need
  if(!(navigator.connection&&navigator.connection.saveData)){NET.all=true;NET.queue=[...new Set([...NET.queue,...all.filter(k=>!NET.have.has(k))])]}
  pull()}
