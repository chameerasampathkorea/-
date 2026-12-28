/* phone and tablet controls: left thumb walks, right thumb looks, buttons act as keys */
function fullscreen(){if(!touchOn())return;const e=document.documentElement,f=e.requestFullscreen||e.webkitRequestFullscreen;try{const p=f&&f.call(e,{navigationUI:'hide'});p&&p.then&&p.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch{}}
if(window.TOUCH)document.body.classList.add('touch');
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')document.body.classList.add('touch')},true);
const press=(c,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:c}));
for(const b of document.querySelectorAll('#pad [data-k]')){const c=b.dataset.k,hold=b.dataset.hold!==undefined;let on=false;
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId)}catch{}
    if(c==='KeyC'){on=!keys.KeyC;press(c,on)}else{on=true;press(c,true);if(!hold)press(c,false)}b.classList.add('on')});
  const end=()=>{if(c!=='KeyC'){if(hold&&on)press(c,false);b.classList.remove('on')}on=false};
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);b.addEventListener('lostpointercapture',end)}
$('#prompt').addEventListener('pointerdown',e=>{if(!touchOn())return;e.preventDefault();e.stopPropagation();press('KeyE',true);press('KeyE',false)});
// the stick appears wherever the left thumb lands
let look=null;const knob=$('#knob'),base=$('#stick'),RAD=52;
const rest=()=>{stick.id=null;stick.x=stick.y=0;base.style.left=base.style.top='';base.classList.remove('live');knob.style.transform=''};
view.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!S.started||S.busy||S.over)return;e.preventDefault();try{view.setPointerCapture(e.pointerId)}catch{}
  if(e.clientX<innerWidth*.42&&stick.id===null){stick.id=e.pointerId;stick.ox=e.clientX;stick.oy=e.clientY;stick.x=stick.y=0;base.style.left=e.clientX-60+'px';base.style.top=e.clientY-60+'px';base.classList.add('live')}
  else if(!look)look={id:e.pointerId,x:e.clientX,y:e.clientY}});
view.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')return;
  if(e.pointerId===stick.id){let x=(e.clientX-stick.ox)/RAD,y=(e.clientY-stick.oy)/RAD;const L=Math.hypot(x,y);if(L>1){x/=L;y/=L}stick.x=x;stick.y=y;knob.style.transform=`translate(${x*RAD}px,${y*RAD}px)`}
  else if(look&&e.pointerId===look.id){yaw-=(e.clientX-look.x)*.0062;pitch=clamp(pitch+(e.clientY-look.y)*.0045,-.5,1.05);look.x=e.clientX;look.y=e.clientY}});
const lift=e=>{if(e.pointerId===stick.id)rest();if(look&&e.pointerId===look.id)look=null};
for(const t of['pointerup','pointercancel','lostpointercapture'])view.addEventListener(t,lift);
addEventListener('blur',()=>{rest();look=null;$('#pad [data-k=KeyC]').classList.remove('on')});
for(const t of['gesturestart','dblclick'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
