/* keeps the game on the phone, so it opens and plays without a signal.
   The version comes from index.html (sw.js?v=...). Raise VOICES only when an existing voice file changes. */
const VER=new URL(location).searchParams.get('v'),CORE='game-'+VER,VOICES='voices-1';
const FILES=['lib/three.min','js/map-data','js/lines','js/novoice','js/core','js/nature','js/world','js/walawwa','js/people','js/audio','js/game','js/story','js/talk','js/net','js/far','js/beasts','js/real','js/guns','js/touch','js/build','js/main'];
const HOME=new URL('./index.html',location).href;
addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CORE);
  // the page itself must belong to the same version as the files
  const page=await fetch(HOME,{cache:'no-cache'});if(!page.ok||!(await page.clone().text()).includes(`VER='${VER}'`))throw new Error('version changed');
  await c.addAll([...FILES.map(f=>f+'.js?v='+VER),'manifest.json','icon.png']);await c.put(HOME,page);await skipWaiting()})()));
addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(/^(game|voices)-/.test(k)&&k!==CORE&&k!==VOICES)await caches.delete(k);await clients.claim()})()));
const busy=new Map();
/* one download per voice, whoever asks; iPhones ask for pieces of a sound, so pieces are cut from the saved file */
async function voice(req){const url=req.url.split('?')[0],c=await caches.open(VOICES);let r=await c.match(url);
  if(!r){if(!busy.has(url))busy.set(url,(async()=>{const q=await fetch(url);if(q.status===200)await c.put(url,q.clone());return q})().finally(()=>busy.delete(url)));r=(await busy.get(url)).clone()}
  const m=/bytes=(\d+)-(\d*)/.exec(req.headers.get('range')||'');if(!m||r.status!==200)return r;
  const b=await r.arrayBuffer(),a=+m[1],z=Math.min(m[2]?+m[2]:b.byteLength-1,b.byteLength-1);if(a>z)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${b.byteLength}`}});
  return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':z-a+1,'Content-Range':`bytes ${a}-${z}/${b.byteLength}`}})}
/* the newest page if the network answers within three seconds, else the saved one */
async function page(req){const saved=await (await caches.open(CORE)).match(HOME);if(!saved)return fetch(req);const net=fetch(req).then(r=>r.ok?r:saved.clone());
  return Promise.race([net.catch(()=>saved.clone()),new Promise(ok=>setTimeout(()=>ok(saved.clone()),3000))])}
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(e.request.mode==='navigate')return e.respondWith(page(e.request));
  if(/\/audio\/[\w-]+\.mp3$/.test(u.pathname))return e.respondWith(voice(e.request));
  // the detailed people (js/m-*.js) are big: kept when they first arrive, so they never hold up the rest
  e.respondWith((async()=>{const c=await caches.open(CORE),r=await c.match(e.request);if(r)return r;const q=await fetch(e.request);if(q.ok&&u.search==='?v='+VER&&/\/js\/m-\w+\.js$/.test(u.pathname))await c.put(e.request,q.clone());return q})())});
