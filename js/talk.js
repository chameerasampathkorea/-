/* conversations with villagers: the player asks, the villager answers.
   m_ lines are men, f_ lines women; the 1 or 2 is the voice, so one person always sounds the same. */
const TOPIC={};for(const k in LINES)if(k[1]==='_'&&'mf'.includes(k[0]))TOPIC[k]=LINES[k][0].endsWith('2')?2:1;
const heard=new Map();let heardN=0,askN=0;
const villageId=v=>v.n.toLowerCase().replace(/ /g,'');
/* what this person could talk about here, the most fitting first */
function topics(o){const s=o.look.woman?'f_':'m_',L=[],d=(x,z)=>Math.hypot(o.x-x,o.z-z),K=MAP.sites.kraal,put=(id,q)=>L.push([id,q]);
  if(d(0,5)<75)for(const i of[1,2,3,4])put(s+'walawwa'+i,'l1');
  if(d(DEN.x,DEN.z)<24)put(s+'den','g2');
  if(d(K.x,K.z)<60)put(s+'kraal','v3');
  const near=[...villages].sort((a,b)=>d(a.x,a.z)-d(b.x,b.z)),v=near[0],ask=()=>['v1','v2','v3'][askN%3];
  if(d(v.x,v.z)<130)put(s+villageId(v),ask());
  if(realHeight(o.x,o.z)>585)put(s+'tea','w1');
  if(o.job!==undefined)for(const g of[1,2])put(s+'work'+g+'abc'[o.job>>1],o.job%2||o.job===4?'w1':'w2');
  for(const w of near.slice(d(v.x,v.z)<130?1:0,9))put(s+villageId(w),'v3');
  for(let i=P.who==='menika'?3:1;i<=9;i++)put((o.look.woman?'w':'v')+i,i===1?'g1':i%2?'g2':'g3');
  return L}
function chat(o){const all=topics(o).filter(([id])=>!NOVOICE.has(id)&&(!o.voice||(TOPIC[id]||1)===o.voice));
  // something nobody has said yet, otherwise what was heard longest ago
  const pick=all.find(([id])=>!heard.has(id))||all.sort((a,b)=>heard.get(a[0])-heard.get(b[0]))[0];
  heard.set(pick[0],++heardN);o.voice=TOPIC[pick[0]]||1;askN++;
  const me=P.who==='menika'?'kq_':'sq_',l=[me+pick[1],pick[0]];if(askN%2===0)l.push(me+(askN%4?'t2':'t1'));bark(...l)}
