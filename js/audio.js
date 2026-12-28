/* sounds made in code; spoken lines come from audio/*.mp3 */
let ac,mute=false,voice=null,noiseB;
function audioOn(){unlock();try{ac=ac||new (window.AudioContext||webkitAudioContext)();ac.resume();if(!noiseB){noiseB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}}catch{}}
function tone(f,t,d,v,type='sine',f2=f){if(!ac||mute)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f2,n+d);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.01);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d+.02)}
function hiss(t,d,v,f,q=1){if(!ac||mute)return;const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),n=ac.currentTime+t;s.buffer=noiseB;s.loop=true;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(b).connect(g).connect(ac.destination);s.start(n,Math.random()*.5);s.stop(n+d+.02)}
const sfx={chime:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.9,.07)),swing:()=>hiss(0,.16,.12,900,.8),hit:()=>{tone(170,0,.13,.3,'triangle',60);hiss(0,.09,.3,1500)},block:()=>{tone(620,0,.08,.14,'square',420);hiss(0,.05,.2,2600)},hurt:()=>{tone(120,0,.2,.3,'sawtooth',60)},bang:()=>{hiss(0,.5,.8,500,.4);tone(90,0,.3,.5,'triangle',30)},smash:()=>{hiss(0,.45,.6,420,.5);tone(80,0,.3,.4,'triangle',35)},hoof:v=>{tone(130,0,.06,.09*v,'triangle',55);hiss(0,.04,.05*v,700)},step:()=>tone(100,0,.07,.03,'triangle',55),trumpet:()=>{tone(330,0,.9,.13,'sawtooth',760);tone(338,.05,1,.1,'square',700)},whistle:()=>{tone(1500,0,.18,.08,'sine',2300);tone(2300,.2,.3,.08,'sine',1700)},alarm:()=>{for(let i=0;i<6;i++)tone(880,i*.28,.25,.12,'triangle',860)},fail:()=>{tone(220,0,1.2,.2,'triangle',70);tone(165,.2,1.4,.2,'triangle',55)}};
function bird(){const f=1900+Math.random()*1700,n=2+Math.random()*4;for(let i=0;i<n;i++)tone(f,i*.14,.09,.012,'sine',f*(1.1+Math.random()*.3))}
const cricket=()=>{for(let i=0;i<5;i++)tone(4200,i*.06,.04,.007)};
/* drums in the manner of a geta beraya: they come in with danger */
let beatT=0,beatN=0;const TAK=[1,0,2,2,1,0,2,0,1,2,0,2,1,2,2,2];
function drums(level){if(!ac||mute||level<=0)return;const now=ac.currentTime;if(beatT<now)beatT=now+.03;while(beatT<now+.2){const k=TAK[beatN++%16],t=beatT-now;if(k===1)tone(105,t,.22,.17*level,'sine',58);if(k===2){tone(330,t,.07,.055*level,'triangle',230);hiss(t,.04,.05*level,1900)}if(beatN%32===0)tone(62,t,.5,.2*level,'sine',40);beatT+=level>.7?.125:.165}}
let flute=0;const SCALE=[392,440,523,587,659,784];
function calm(dt){if(!ac||mute)return;flute-=dt;if(flute<0){flute=7+Math.random()*9;let t=0,i=Math.floor(Math.random()*4);for(let n=0;n<5;n++){const d=.4+Math.random()*.7;tone(SCALE[i],t,d*1.5,.022,'sine',SCALE[i]*1.002);t+=d;i=clamp(i+Math.floor(Math.random()*3)-1,0,5)}}}
// a moment of silence, played on the first tap, lets iPhones play every later line
const QUIET='data:audio/wav;base64,UklGRuQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YcAAAACA'+'gICA'.repeat(63)+'gIA=';
const player=new Audio();player.preload='auto';player.setAttribute('playsinline','');let sayN=0;
function unlock(){if(voice)return;const n=sayN;player.muted=false;player.src=QUIET;player.play().then(()=>{if(n===sayN){player.pause()}}).catch(()=>{})}
/* a voice that has not started in time, or gets stuck, never holds up the story: the words stay long enough to read */
let lateVoices=0,watchT=0;
function speak(id,onend){const n=++sayN;let done=false,quiet=false;clearInterval(watchT);
  const f=()=>{if(!done&&n===sayN){done=true;clearInterval(watchT);onend()}},read=1200+LINES[id][1].length*55,t0=performance.now();
  const silent=()=>{if(quiet||done||n!==sayN)return;quiet=true;clearInterval(watchT);setTimeout(f,Math.max(500,read-(performance.now()-t0)))};
  if(NOVOICE.has(id)){voice=null;player.pause();return silent()}
  voice=player;player.onended=f;player.onerror=silent;player.muted=mute;player.src='audio/'+id+'.mp3';player.play().catch(silent);
  let at=0,still=0;watchT=setInterval(()=>{if(n!==sayN||done)return clearInterval(watchT);if(document.hidden)return;const c=player.currentTime;if(c>at){at=c;still=0;lateVoices=0;return}
    still+=250;if(still>=(at?2500:lateVoices?1200:2500)){lateVoices++;player.onended=player.onerror=null;player.pause();silent()}},250)}
const hush=()=>{sayN++;clearInterval(watchT);player.pause();voice=null};
addEventListener('pointerdown',()=>{if(ac&&ac.state!=='running')ac.resume()});document.addEventListener('visibilitychange',()=>{if(document.hidden){player.pause();ac&&ac.suspend()}else{ac&&ac.resume();if(voice)player.play().catch(()=>{})}});
