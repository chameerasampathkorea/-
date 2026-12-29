/* ---------- leaves, bark, grass and ground pictures, all drawn here ----------
   Uses its own dice, so the seeded world (houses, trees, people) stays exactly where it was. */
let seedN=77;const rn=()=>(seedN=(seedN*16807)%2147483647)/2147483647,rb=(a,b)=>a+(b-a)*rn();
/* soft repeating noise, 0..1 */
const GN=new Float32Array(65536).map(()=>rn());
function tileNoise(s,cells,oct=4){const o=new Float32Array(s*s);let amp=1,tot=0;for(let k=0;k<oct;k++,cells*=2,amp*=.5){tot+=amp;const f=cells/s;for(let y=0;y<s;y++){const v=y*f,j=v|0,g=v-j,t=g*g*(3-2*g),a0=(j%cells)*256+k*37,a1=((j+1)%cells)*256+k*37;for(let x=0;x<s;x++){const u=x*f,i=u|0,h=u-i,r=h*h*(3-2*h),i0=i%cells,i1=(i+1)%cells;
  const p=GN[(a0+i0)&65535],q=GN[(a0+i1)&65535],m=GN[(a1+i0)&65535],n=GN[(a1+i1)&65535];o[y*s+x]+=amp*((p+(q-p)*r)*(1-t)+(m+(n-m)*r)*t)}}}for(let i=0;i<o.length;i++)o[i]/=tot;return o}
const canvasOf=(s,draw)=>{const c=document.createElement('canvas');c.width=c.height=s;draw(c.getContext('2d',{willReadFrequently:true}),s);return c};
const step01=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function pixels(g,s,f){const d=g.createImageData(s,s);for(let y=0,i=0;y<s;y++)for(let x=0;x<s;x++,i++){const c=f(i,x,y);d.data[i*4]=c[0];d.data[i*4+1]=c[1];d.data[i*4+2]=c[2];d.data[i*4+3]=255}g.putImageData(d,0,0)}
const blend=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
{const Z=LITE?512:1024,swap=(t,c)=>{t.image=c;t.needsUpdate=true},wrapDots=(g,s,n,f)=>{for(let i=0;i<n;i++){const x=rn()*s,y=rn()*s;for(const a of[0,-s])for(const b of[0,-s]){const X=x+a,Y=y+b;if(X>-40&&Y>-40)f(g,X,Y,i)}}};
  const a=tileNoise(Z,5,5),b=tileNoise(Z,17,4),c=tileNoise(Z,64,3);
  swap(tGrass,canvasOf(Z,(g,s)=>{pixels(g,s,i=>{const k=.72+.56*c[i];return blend(blend([98,116,50],[134,138,68],step01(.38,.66,a[i])),[136,112,74],step01(.60,.76,b[i])*.65).map(v=>v*k)});
    for(let i=0;i<s*9;i++){const x=rn()*s,y=rn()*s,h=rb(.006,.022)*s;g.strokeStyle=['#53672a','#8fa04c','#a9a562','#6c8238','#3f5422'][i%5];g.globalAlpha=rb(.35,.8);g.lineWidth=s/700;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+rb(-2,2),y-h*.6,x+rb(-.008,.008)*s,y-h);g.stroke()}g.globalAlpha=1}));
  swap(tSand,canvasOf(Z,(g,s)=>{pixels(g,s,i=>{const k=.80+.40*c[i];return blend(blend([196,158,110],[166,124,80],step01(.35,.7,a[i])),[214,182,136],step01(.55,.78,b[i])*.7).map(v=>v*k)});
    wrapDots(g,s,s*1.3,(g,x,y,i)=>{const r=(1+(i%7)*.45)*s/900;g.globalAlpha=.55;g.fillStyle='#5a4028';g.beginPath();g.ellipse(x+r*.4,y+r*.5,r*1.1,r*.8,0,0,7);g.fill();g.globalAlpha=.9;g.fillStyle=['#b99a72','#8d7152','#d2b88f','#9c8468'][i%4];g.beginPath();g.ellipse(x,y,r,r*.75,i,0,7);g.fill()});g.globalAlpha=1}));
  swap(tPlaster,canvasOf(Z,(g,s)=>{pixels(g,s,i=>{const k=.93+.12*c[i];return blend(blend([236,226,204],[214,200,172],step01(.40,.72,a[i])*.8),[182,164,132],step01(.62,.80,b[i])*.55).map(v=>v*k)});
    g.strokeStyle='#8a7758';for(let i=0;i<9;i++){let x=rn()*s,y=rn()*s;g.globalAlpha=.28;g.lineWidth=s/900;g.beginPath();g.moveTo(x,y);for(let k=0;k<9;k++){x+=rb(-.02,.02)*s;y+=rb(.002,.03)*s;g.lineTo(x,y)}g.stroke()}g.globalAlpha=1}));
  const over=(t,col,amt)=>{const o=t.image;swap(t,canvasOf(o.width,(g,s)=>{g.drawImage(o,0,0);const n=tileNoise(s,6,5),m=tileNoise(s,40,3),d=g.getImageData(0,0,s,s);for(let i=0;i<s*s;i++){const k=.78+.44*m[i],w=step01(.52,.74,n[i])*amt;for(let q=0;q<3;q++)d.data[i*4+q]=(d.data[i*4+q]*(1-w)+col[q]*w)*k}g.putImageData(d,0,0)}))};
  over(tRoof,[62,58,40],.62);over(tWood,[40,26,16],.4);over(tFloor,[96,62,46],.4);
  const texOf=(c,r)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r,r);t.anisotropy=4;return t};
  mat.stone.map=texOf(canvasOf(256,(g,s)=>{const n=tileNoise(s,6,5),m=tileNoise(s,32,3);pixels(g,s,i=>blend([236,230,218],[150,152,128],step01(.4,.72,n[i])).map(v=>v*(.7+.6*m[i])))}),2);mat.stone.color.set(0xa39b8c);
  mat.bark.map=texOf(canvasOf(256,(g,s)=>{const m=tileNoise(s,40,3);pixels(g,s,i=>[200,186,168].map(v=>v*(.7+.5*m[i])));for(let i=0;i<150;i++){const x=rn()*s,y=rn()*s;g.strokeStyle=i%3?'#3a2c20':'#d8c8ae';g.globalAlpha=.45;g.lineWidth=rb(1,4);g.beginPath();g.moveTo(x,y);g.lineTo(x+rb(-6,6),y+rb(20,70));g.stroke()}g.globalAlpha=1}),2);mat.bark.color.set(0x8a6c4f);
  if(!LITE)for(const [m,s] of[['plaster',1.2],['sand',2.2],['roof',5],['floor',2],['wood',1.5],['stone',3],['bark',5],['dark',1.5]]){mat[m].bumpMap=mat[m].map;mat[m].bumpScale=s}}
/* one large picture: leafy branch, coconut leaf, bark and solid leaves */
const LEAFTEX=(()=>{const Z=LITE?512:1024,H=Z/2,c=canvasOf(Z,g=>{
    const leaf=(x,y,a,l,w,col)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.3,-w,l*.75,-w*.8,l,0);g.bezierCurveTo(l*.75,w*.8,l*.3,w,0,0);g.fill();g.strokeStyle='rgba(255,255,220,.35)';g.lineWidth=Z/900;g.beginPath();g.moveTo(0,0);g.lineTo(l*.95,0);g.stroke();g.restore()};
    const green=k=>{const v=k+rb(-26,26);return `rgb(${v*.93|0},${v|0},${v*.70|0})`};
    g.fillStyle='#8a8a62';g.fillRect(H,H,H,H);g.save();g.beginPath();g.rect(H,H,H,H);g.clip();for(let i=0;i<520;i++)leaf(H+rn()*H,H+rn()*H,rn()*6.3,H*rb(.07,.13),H*.026,green(90+i*.24));g.restore();
    g.save();g.beginPath();g.rect(3,3,H-6,H-6);g.clip();g.strokeStyle='#6d5a40';g.lineWidth=Z/200;for(let i=0;i<9;i++){const a=rn()*6.3;g.beginPath();g.moveTo(H/2,H/2);g.lineTo(H/2+Math.cos(a)*H*.36,H/2+Math.sin(a)*H*.36);g.stroke()}
    for(let i=0;i<150;i++){const a=rn()*6.3,r=Math.sqrt(rn())*H*.37;leaf(H/2+Math.cos(a)*r,H/2+Math.sin(a)*r,a+rb(-.9,.9),H*rb(.09,.15),H*.031,green(112+i*.85))}g.restore();
    g.save();g.beginPath();g.rect(H+3,3,H-6,H-6);g.clip();const X=H*1.5;for(let i=0;i<58;i++){const t=i/57,y=H*(.98-.95*t),l=H*.47*Math.sin(Math.min(1,.28+t*1.15)*Math.PI*.93)*(1-.25*t);for(const s of[-1,1])leaf(X,y,s<0?Math.PI+.62:-.62,Math.max(l,H*.05),H*.0125,green(165+rb(-20,30)))}g.strokeStyle='#b9b06a';g.lineWidth=Z/130;g.beginPath();g.moveTo(X,H);g.lineTo(X,H*.03);g.stroke();g.restore();
    const n=tileNoise(H,8,4),m=tileNoise(H,40,2),d=g.createImageData(H,H);for(let i=0;i<H*H;i++){const v=(.55+.6*n[(i%H>>2)*4+((i/H|0)*H)]*.6+.35*m[i])*190;d.data[i*4]=v;d.data[i*4+1]=v*.92;d.data[i*4+2]=v*.8;d.data[i*4+3]=255}g.putImageData(d,0,H);for(let i=0;i<14;i++){g.fillStyle='rgba(50,38,28,.35)';g.fillRect(0,H+(i+rn()*.5)*H/14,H,H*.012)}});
  // colour the empty pixels like leaves, so far trees get no dark rim
  const d=c.getContext('2d').getImageData(0,0,Z,Z);for(let i=0;i<Z*Z;i++)if(d.data[i*4+3]<40){d.data[i*4]=128;d.data[i*4+1]=138;d.data[i*4+2]=96}
  const t=new THREE.DataTexture(new Uint8Array(d.data.buffer),Z,Z,THREE.RGBAFormat);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=LITE?1:4;t.needsUpdate=true;return t})();
const WIND={value:0};
/* leaves are lit as part of a round crown, and move a little in the wind */
function leafy(m,sway=.05){m.onBeforeCompile=s=>{s.uniforms.wind=WIND;s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
    s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    {vec3 o=vec3(0.);
    #ifdef USE_INSTANCING
    o=instanceMatrix[3].xyz;
    #endif
    float k=${sway.toFixed(3)}*max(position.y,0.);transformed.x+=sin(wind*1.3+o.x*.4+position.y*.6+position.z)*k*.35;transformed.z+=cos(wind*1.1+o.z*.4+position.x*1.3)*k*.3;}`)};m.customProgramCacheKey=()=>'leafy'+sway;return m}
const leafM=o=>leafy(M({map:LEAFTEX,alphaTest:.42,side:2,...o}),.03);
/* uv corners in LEAFTEX: x, y from the top, width, height */
const ZONE={branch:[0,0,.5,.5],frond:[.5,0,.5,.5],bark:[.01,.51,.48,.48],full:[.52,.52,.46,.46]};
const zoned=(g,z)=>{const u=g.attributes.uv,q=ZONE[z];for(let i=0;i<u.count;i++)u.setXY(i,q[0]+q[2]*Math.abs(((u.getX(i)+1e-6)%1.00001)),q[1]+q[3]*(1-Math.abs((u.getY(i)+1e-6)%1.00001)));return g};
/* a ball of leaf cards round a dark heart. Returned as parts for mergeGeo */
function crownParts(cx,cy,cz,rx,ry,rz,n,size,shade=1){const L=[],white=new THREE.Color(shade,shade,shade),dark=new THREE.Color(.50*shade,.54*shade,.46*shade),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
  const ico=zoned(new THREE.IcosahedronGeometry(1,0),'full');L.push([ico,m.clone().compose(new THREE.Vector3(cx,cy,cz),q.clone(),new THREE.Vector3(rx*.74,ry*.74,rz*.74)),dark]);
  for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.4+rn()*.6,d=new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r),g=zoned(new THREE.PlaneGeometry(1,1),'branch'),s=size*rb(.8,1.2);
    q.setFromUnitVectors(new THREE.Vector3(0,0,1),d.clone().add(new THREE.Vector3(rb(-.7,.7),rb(-.5,.7),rb(-.7,.7))).normalize());const M4=m.clone().compose(new THREE.Vector3(cx+d.x*rx*.80,cy+d.y*ry*.80,cz+d.z*rz*.80),q.clone().multiply(new THREE.Quaternion().setFromEuler(e.set(0,0,rn()*6))),new THREE.Vector3(s,s,s));
    const N=g.attributes.normal,back=new THREE.Matrix3().getNormalMatrix(M4).invert(),v=d.clone().add(new THREE.Vector3(0,.35,0)).normalize().applyMatrix3(back).normalize();for(let k=0;k<4;k++)N.setXYZ(k,v.x,v.y,v.z);const c=white.clone().multiplyScalar(.72+.28*(d.y*.5+.5));L.push([g,M4,c])}return L}
/* one drooping coconut leaf, growing along +z from the origin */
function frond(len=3.6,wide=1.5,seg=5,lift=.8){const g=zoned(new THREE.PlaneGeometry(1,1,2,seg),'frond'),p=g.attributes.position,n=g.attributes.normal;for(let k=0;k<p.count;k++){const t=p.getY(k)+.5,x=p.getX(k);p.setXYZ(k,x*wide,Math.sin(t*2.3)*lift-t*t*len*.42-Math.abs(x)*.55*wide*.6,t*len*.92);n.setXYZ(k,x*.5,.9,.25)}return g}
/* grass that follows the player */
const GRASS={R:LITE?15:27,n:LITE?520:1900,x:1e9,z:1e9};
const grassTex=(()=>{const c=canvasOf(256,(g,s)=>{for(let i=0;i<64;i++){const x=s*rb(.12,.88),h=s*rb(.45,.97),b=(x-s/2)*rb(.1,.6)+rb(-20,20),v=rb(120,225);g.fillStyle=`rgb(${v*.86|0},${v|0},${v*.5|0})`;g.beginPath();g.moveTo(x-s*.011,s);g.quadraticCurveTo(x+b*.3,s-h*.6,x+b,s-h);g.quadraticCurveTo(x+b*.3+s*.016,s-h*.55,x+s*.013,s);g.fill()}});const d=c.getContext('2d').getImageData(0,0,256,256);for(let i=0;i<65536;i++)if(d.data[i*4+3]<40){d.data[i*4]=140;d.data[i*4+1]=160;d.data[i*4+2]=80}const f=new Uint8Array(262144);for(let y=0;y<256;y++)f.set(new Uint8Array(d.data.buffer,(255-y)*1024,1024),y*1024);const t=new THREE.DataTexture(f,256,256,THREE.RGBAFormat);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
const tuftGeo=(()=>{const g=mergeGeo([0,1.05,2.1].map(a=>[new THREE.PlaneGeometry(1,.62),new THREE.Matrix4().makeRotationY(a).setPosition(0,.28,0)])),n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);return g})();
const grassM=leafy(M({map:grassTex,alphaTest:.4,side:2,color:0xa4ae6c}),.22);
function moveGrass(x,z){if(!GRASS.m){const m=GRASS.m=new THREE.InstancedMesh(tuftGeo,grassM,GRASS.n);m.frustumCulled=false;m.receiveShadow=!LITE;scene.add(m)}
  if(Math.hypot(x-GRASS.x,z-GRASS.z)<2.5)return;GRASS.x=x;GRASS.z=z;const {R,n,m}=GRASS,c=2*R/Math.sqrt(n),d=GRASS.o||(GRASS.o=new THREE.Object3D()),h=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)};let k=0;
  for(let i=Math.floor((x-R)/c);i<=Math.floor((x+R)/c)&&k<n;i++)for(let j=Math.floor((z-R)/c);j<=Math.floor((z+R)/c)&&k<n;j++){const u=h(i,j),v=h(j+9.1,i),X=(i+u)*c,Z=(j+v)*c,D=Math.hypot(X-x,Z-z);if(D>R||Math.abs(X)<67&&Math.abs(Z-5)<66||roadDist(X,Z)<5.2||h(Math.floor(X/9),Math.floor(Z/9))<.22)continue;const y=terrain(X,Z);if(groundY(X,Z)>y+.02)continue;
    const s=(.45+.6*h(i+.5,j))*step01(R,R*.7,D);d.position.set(X,y-.03,Z);d.rotation.set(0,u*6.3,0);d.scale.set(s*1.25,s,s*1.25);d.updateMatrix();m.setMatrixAt(k++,d.matrix)}
  m.count=k;m.instanceMatrix.needsUpdate=true}
/* ground pictures repeat; a second, larger look at the same picture hides it */
const breakTile=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec3 b=texture2D(map,vMapUv*.137+.31).rgb,c=texture2D(map,vMapUv*.031).rgb;diffuseColor.rgb*=clamp(.50+(b.g+c.g)*1.35,.6,1.5);}')};return m};
