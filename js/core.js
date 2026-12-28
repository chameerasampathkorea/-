/* ---------- phones get lighter settings; TUNE lowers them further if the picture is slow */
const LITE=!!window.TOUCH,TUNE={ratio:LITE?1.25:1.5,trees:LITE?230:470,tea:LITE?120:260,folk:LITE?70:130,shadow:true};
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};
/* ---------- basics ---------- */
let seed=1905;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const rr=(a,b)=>a+(b-a)*rnd(), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const renderer=new THREE.WebGLRenderer({canvas:$('#view'),antialias:!LITE,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,TUNE.ratio));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xcfd8c8,70,950);
const camera=new THREE.PerspectiveCamera(62,1,.1,2600);
const resize=()=>{renderer.setPixelRatio(Math.min(devicePixelRatio,TUNE.ratio));renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()};
addEventListener('resize',resize);resize();

/* ---------- painted textures ---------- */
function tex(size,draw,repeat=true){
  const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
function speckle(g,s,base,cols,n,r){g.fillStyle=base;g.fillRect(0,0,s,s);for(let i=0;i<n;i++){g.globalAlpha=rr(.08,.35);g.fillStyle=cols[i%cols.length];g.beginPath();g.ellipse(rnd()*s,rnd()*s,rr(1,r),rr(1,r),0,0,7);g.fill()}g.globalAlpha=1}
const tPlaster=tex(512,(g,s)=>speckle(g,s,'#ebe2cd',['#e0d4ba','#f6eedc','#dacdb2'],420,46));
const tGrass=tex(512,(g,s)=>{speckle(g,s,'#66803a',['#4d6a2c','#86994a','#8a8347'],700,22);for(let i=0;i<2600;i++){g.strokeStyle=['#4b6629','#8aa250','#718a3d'][i%3];g.globalAlpha=.6;const x=rnd()*s,y=rnd()*s;g.beginPath();g.moveTo(x,y);g.lineTo(x+rr(-3,3),y-rr(4,10));g.stroke()}g.globalAlpha=1});
const tSand=tex(512,(g,s)=>speckle(g,s,'#c9a878',['#a98553','#e0c69a','#8f6d44'],1800,5));
const tWood=tex(256,(g,s)=>{g.fillStyle='#6a4125';g.fillRect(0,0,s,s);for(let i=0;i<130;i++){g.strokeStyle=i%2?'#472a17':'#85562f';g.globalAlpha=.4;g.lineWidth=rr(.5,3);const x=rnd()*s;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rr(-8,8),80,x+rr(-8,8),170,x,s);g.stroke()}g.globalAlpha=1});
const tRoof=tex(512,(g,s)=>{g.fillStyle='#4e2317';g.fillRect(0,0,s,s);const w=s/8,h=s/8;for(let r=0;r<9;r++)for(let c=0;c<8;c++){const x=c*w,y=r*h,k=rr(-14,14);const gr=g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'#5a2819');gr.addColorStop(.5,`rgb(${176+k*2},${88+k},${54+k})`);gr.addColorStop(1,'#5a2819');g.fillStyle=gr;g.beginPath();g.roundRect(x+1,y-h*.3,w-2,h*1.22,[0,0,w/2,w/2]);g.fill()}});
const tFloor=tex(512,(g,s)=>{const n=8,w=s/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const k=rr(-10,10);g.fillStyle=`rgb(${156+k},${98+k},${74+k})`;g.fillRect(i*w,j*w,w,w);g.strokeStyle='#5f3323';g.lineWidth=3;g.strokeRect(i*w,j*w,w,w)}});
// A drawing broken into chipped-tile pieces, like the 1905 floors
function mosaic(draw){
  const N=72,small=document.createElement('canvas');small.width=small.height=N;
  const q=small.getContext('2d');q.scale(N/100,N/100);draw(q);
  const d=q.getImageData(0,0,N,N).data;
  return tex(1024,(g,s)=>{g.fillStyle='#8d8371';g.fillRect(0,0,s,s);const w=s/N;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,k=rr(-18,18);g.fillStyle=`rgb(${d[i]+k},${d[i+1]+k},${d[i+2]+k})`;
      const j=()=>rr(.04,.2)*w;g.beginPath();g.moveTo(x*w+j(),y*w+j());g.lineTo((x+1)*w-j(),y*w+j());g.lineTo((x+1)*w-j(),(y+1)*w-j());g.lineTo(x*w+j(),(y+1)*w-j());g.fill()}},false);
}
function frame(g,bg,line){g.fillStyle=line;g.fillRect(0,0,100,100);g.fillStyle='#efe5cc';g.fillRect(4,4,92,92);g.fillStyle=line;for(let i=0;i<12;i++){g.fillRect(6+i*7.6,5,4,4);g.fillRect(6+i*7.6,91,4,4);g.fillRect(5,6+i*7.6,4,4);g.fillRect(91,6+i*7.6,4,4)}g.fillStyle=bg;g.fillRect(11,11,78,78)}
const mQueen=mosaic(g=>{frame(g,'#2f6272','#9c3626');g.fillStyle='#f0d9b5';
  g.beginPath();g.moveTo(40,82);g.lineTo(42,66);g.quadraticCurveTo(34,64,35,57);g.lineTo(30,53);g.lineTo(36,44);g.quadraticCurveTo(38,33,52,33);g.quadraticCurveTo(68,36,65,54);g.lineTo(62,66);g.lineTo(68,82);g.fill();
  g.fillStyle='#4a2c1b';g.beginPath();g.ellipse(58,43,13,12,.3,0,7);g.fill();g.beginPath();g.arc(70,50,6,0,7);g.fill();
  g.fillStyle='#f4efe2';g.beginPath();g.moveTo(62,37);g.lineTo(80,80);g.lineTo(64,80);g.lineTo(58,40);g.fill();
  g.fillStyle='#e2b23e';g.beginPath();g.moveTo(42,34);g.lineTo(40,18);g.lineTo(47,26);g.lineTo(53,15);g.lineTo(59,26);g.lineTo(66,19);g.lineTo(64,35);g.fill();
  g.fillStyle='#33231a';g.fillRect(38,47,4,2.5);g.fillStyle='#9c3626';g.fillRect(36,58,4,2);g.fillStyle='#9c3626';g.fillRect(34,80,40,9)});
const mPound=mosaic(g=>{frame(g,'#d9c48f','#285a4d');g.fillStyle='#8c2f1b';g.font='bold 78px Georgia,serif';g.textAlign='center';g.fillText('£',50,77)});
const mGlass=mosaic(g=>{frame(g,'#c98f4a','#3b3a5a');g.fillStyle='#1f5a45';g.fillRect(42,40,16,42);g.fillRect(47,20,6,22);g.fillStyle='#efe5cc';g.fillRect(43,54,14,14);for(const x of[26,74]){g.fillStyle='#f3f0e6';g.beginPath();g.moveTo(x-9,44);g.lineTo(x+9,44);g.lineTo(x+2,64);g.lineTo(x-2,64);g.fill();g.fillRect(x-1.5,62,3,18);g.fillRect(x-7,79,14,3);g.fillStyle='#8c2f1b';g.fillRect(x-6,48,12,7)}});
const mLuck=mosaic(g=>{frame(g,'#ead9a8','#1f4a63');g.strokeStyle='#8c2f1b';g.lineWidth=9;g.beginPath();g.arc(50,48,17,Math.PI*.85,Math.PI*2.15);g.stroke();g.fillStyle='#8c2f1b';g.fillRect(28,55,10,8);g.fillRect(62,55,10,8);g.fillStyle='#1f4a63';g.font='bold 14px Arial';g.textAlign='center';g.fillText('GOOD LUCK',50,27,72);g.font='bold 20px Arial';g.fillText('1905',50,84)});
const mStar=mosaic(g=>{frame(g,'#efe5cc','#7d3a28');g.translate(50,50);for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.fillStyle=i%2?'#2f6272':'#c98f2c';g.beginPath();g.moveTo(0,0);g.lineTo(9,16);g.lineTo(0,36);g.lineTo(-9,16);g.fill()}});

const M=o=>{if(!LITE)return new THREE.MeshStandardMaterial({roughness:.9,...o});const {roughness,metalness,...q}=o;return new THREE.MeshLambertMaterial(q)};
const mat={plaster:M({map:tPlaster}),wood:M({map:tWood,roughness:.65}),dark:M({map:tWood,color:0x8a6a5a,roughness:.6}),roof:M({map:tRoof,side:2}),floor:M({map:tFloor,roughness:.6}),sand:M({map:tSand}),stone:M({color:0x928a7c}),water:M({color:0x3f6b66,roughness:.08,metalness:.35}),cloth:M({color:0xefe8d8}),red:M({color:0x8c2f1b}),brass:M({color:0xc89a3c,metalness:.7,roughness:.35}),iron:M({color:0x2b2826,metalness:.6,roughness:.5}),bark:M({color:0x6b5138}),leaf:M({color:0xffffff,flatShading:true}),ceil:M({map:tWood,color:0xb79a7e})};

/* ---------- building helpers. Every solid box also stops the player and the camera ---------- */
const solids=[],posts=[],floors=[];
const O=new THREE.Vector3();          // where the current building site stands; helpers add it
let roofMat=null;
function mesh(geo,m,x=0,y=0,z=0,parent=scene){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(parent===scene)o.position.add(O);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
function box(x0,y0,z0,x1,y1,z1,m,solid=true,uv=.5){
  const w=x1-x0,h=y1-y0,d=z1-z0;if(w<=.001||h<=.001||d<=.001)return;
  const g=new THREE.BoxGeometry(w,h,d),a=g.attributes.uv,U=[d,d,w,w,w,w],V=[h,h,d,d,h,h];
  for(let i=0;i<24;i++){const f=i>>2;a.setXY(i,a.getX(i)*U[f]*uv,a.getY(i)*V[f]*uv)}
  if(solid)solids.push({x0:x0+O.x,y0:y0+O.y,z0:z0+O.z,x1:x1+O.x,y1:y1+O.y,z1:z1+O.z});
  return mesh(g,m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
}
function cyl(x,z,r,y0,y1,m,r2=r,solid=true){if(solid)posts.push({x:x+O.x,z:z+O.z,r:Math.max(r,r2)});return mesh(new THREE.CylinderGeometry(r2,r,y1-y0,14),m,x,(y0+y1)/2,z)}
function floor(x0,z0,x1,z1,y,m){box(x0,-.4,z0,x1,y,z1,m,false);floors.push({x0:x0+O.x,z0:z0+O.z,x1:x1+O.x,z1:z1+O.z,y:y+O.y})}
const groundY=(x,z)=>{let y=terrain(x,z);for(const f of floors)if(x>f.x0&&x<f.x1&&z>f.z0&&z<f.z1&&f.y>y)y=f.y;return y};
// openings: at = distance from the start, w, h, sill (windows)
function wall(ax,az,bx,bz,{h=3.6,y=0,t=.35,m=mat.plaster,open=[]}={}){
  const alongX=az===bz,L=alongX?bx-ax:bz-az;
  const put=(a,b,y0,y1,mm=m,tt=t,s=true)=>alongX?box(ax+a,y0,az-tt/2,ax+b,y1,az+tt/2,mm,s):box(ax-tt/2,y0,az+a,ax+tt/2,y1,az+b,mm,s);
  let p=-t/2;
  for(const o of open.sort((a,b)=>a.at-b.at)){
    const a=o.at-o.w/2,b=o.at+o.w/2,sill=o.sill||0;
    put(p,a,y,y+h);put(a,b,y+o.h,y+h);if(sill)put(a,b,y-.02,y+sill);
    if(!o.bare){const T=t+.12,f=.1;put(a-f,a+.02,y+sill,y+o.h,mat.dark,T,false);put(b-.02,b+f,y+sill,y+o.h,mat.dark,T,false);put(a-f,b+f,y+o.h-.01,y+o.h+.13,mat.dark,T,false);
      if(sill){put(a-f,b+f,y+sill-.06,y+sill+.02,mat.dark,T,false);for(let i=1;i<6;i++){const c=a+(b-a)*i/6;put(c-.025,c+.025,y+sill,y+o.h,mat.dark,.05,false)}
        {const q=alongX?{x0:ax+a,x1:ax+b,z0:az-.05,z1:az+.05}:{x0:ax-.05,x1:ax+.05,z0:az+a,z1:az+b};solids.push({x0:q.x0+O.x,x1:q.x1+O.x,z0:q.z0+O.z,z1:q.z1+O.z,y0:O.y+y+sill,y1:O.y+y+o.h,see:1})}}}
    p=b;
  }
  put(p,L+t/2,y,y+h);
}
function slope(a,b,c,d){ // a-b eave, c-d upper edge above b..a
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),C=new THREE.Vector3(...c),D=new THREE.Vector3(...d);
  const u=B.clone().sub(A).normalize(),n=u.clone().cross(D.clone().sub(A)).normalize(),v=n.clone().cross(u);
  const pts=n.y>0?[A,B,C,A,C,D]:[A,C,B,A,D,C],g=new THREE.BufferGeometry(),P=[],UV=[];
  for(const p of pts){P.push(p.x,p.y,p.z);const q=p.clone().sub(A);UV.push(q.dot(u)*.4,q.dot(v)*.4)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.computeVertexNormals();
  return mesh(g,roofMat||mat.roof);
}
const corners=(r,y)=>[[r[0],y,r[1]],[r[2],y,r[1]],[r[2],y,r[3]],[r[0],y,r[3]]];
function roofBetween(outer,y0,inner,y1){const o=corners(outer,y0),i=corners(inner,y1);for(let k=0;k<4;k++){const n=(k+1)%4;slope(o[k],o[n],i[n],i[k])}}
function beam(a,b,r,m){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),o=mesh(new THREE.CylinderGeometry(r,r,A.distanceTo(B),8),m);o.position.copy(A).lerp(B,.5).add(O);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());return o}
function decal(t,x,z,s,y,rot=0){const o=mesh(new THREE.PlaneGeometry(s,s),M({map:t,roughness:.45,polygonOffset:true,polygonOffsetFactor:-1}),x,y+.012,z);o.rotation.set(-Math.PI/2,0,rot);o.castShadow=false;return o}


/* Everything fn builds is merged into one mesh per material, so a whole site costs a few draw calls */
function bake(fn){
  const from=scene.children.length;fn();
  const made=scene.children.slice(from).filter(o=>o.isMesh&&!o.isInstancedMesh&&!o.userData.live),by=new Map();
  for(const o of made){const k=o.material.uuid+(o.castShadow?1:0);(by.get(k)||by.set(k,[]).get(k)).push(o)}
  for(const list of by.values()){const g=mergeGeo(list.map(o=>{o.updateMatrix();return [o.geometry,o.matrix]}));const m=new THREE.Mesh(g,list[0].material);m.castShadow=list[0].castShadow;m.receiveShadow=true;for(const o of list)scene.remove(o);scene.add(m)}
}
function mergeGeo(list){
  const parts=list.map(([g,m,col])=>{const q=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(m);q.col=col;return q}),n=parts.reduce((a,g)=>a+g.attributes.position.count,0);
  const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),C=parts[0].col||parts[0].attributes.color?new Float32Array(n*3):null;let k=0;
  for(const g of parts){P.set(g.attributes.position.array,k*3);N.set(g.attributes.normal.array,k*3);if(g.attributes.uv)U.set(g.attributes.uv.array,k*2);const c=g.attributes.position.count;if(g.attributes.color)C.set(g.attributes.color.array,k*3);else if(C)for(let i=0;i<c;i++)C.set([g.col.r,g.col.g,g.col.b],(k+i)*3);k+=c}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));if(C)g.setAttribute('color',new THREE.BufferAttribute(C,3));return g;
}
/* spatial index, so thousands of trees cost nothing to walk between */
const CELL=8,cells=new Map(),ck=(x,z)=>Math.floor(x/CELL)*4096+Math.floor(z/CELL);
function indexSolids(){cells.clear();const add=(o,x0,x1,z0,z1)=>{for(let x=Math.floor((x0-1.2)/CELL);x<=Math.floor((x1+1.2)/CELL);x++)for(let z=Math.floor((z0-1.2)/CELL);z<=Math.floor((z1+1.2)/CELL);z++){const k=x*4096+z;(cells.get(k)||cells.set(k,[]).get(k)).push(o)}};
  for(const s of solids)add(s,s.x0,s.x1,s.z0,s.z1);for(const p of posts)add(p,p.x-p.r,p.x+p.r,p.z-p.r,p.z+p.r)}
function hitAt(x,z,y,h,rad){const c=cells.get(ck(x,z));if(!c)return null;for(const s of c){if(s.dead)continue;if(s.r!==undefined){if((x-s.x)**2+(z-s.z)**2<(s.r+rad)**2)return s}else if(s.y0<y+h&&s.y1>y+.28&&x>s.x0-rad&&x<s.x1+rad&&z>s.z0-rad&&z<s.z1+rad)return s}return null}
function camBlocked(x,y,z){const m=.14;if(y<terrain(x,z)+.25)return true;const c=cells.get(ck(x,z));if(c)for(const s of c)if(s.r===undefined&&!s.see&&!s.dead&&x>s.x0-m&&x<s.x1+m&&y>s.y0-m&&y<s.y1+m&&z>s.z0-m&&z<s.z1+m)return true;return false}

function column(x,z,top=3.1){cyl(x,z,.17,.1,top,mat.dark,.14);box(x-.26,.1,z-.26,x+.26,.45,z+.26,mat.stone,false);box(x-.24,top-.14,z-.24,x+.24,top,z+.24,mat.dark,false)}
function table(x,z,w,d,h=.78,y=.15){box(x-w/2,y+h-.07,z-d/2,x+w/2,y+h,z+d/2,mat.wood);for(const i of[-1,1])for(const j of[-1,1])box(x+i*(w/2-.1)-.04,y,z+j*(d/2-.1)-.04,x+i*(w/2-.1)+.04,y+h,z+j*(d/2-.1)+.04,mat.dark,false);solids.push({x0:x-w/2+O.x,x1:x+w/2+O.x,z0:z-d/2+O.z,z1:z+d/2+O.z,y0:y+O.y,y1:y+h+O.y,see:1})}
function chair(x,z,r,y=.15,big=1){const g=new THREE.Group();g.position.set(x+O.x,y+O.y,z+O.z);g.rotation.y=r;g.scale.setScalar(big);scene.add(g);const b=(w,h,d,X,YY,Z,m=mat.wood)=>mesh(new THREE.BoxGeometry(w,h,d),m,X,YY,Z,g);b(.52,.06,.5,0,.46,0);b(.52,.6,.05,0,.82,-.23);for(const i of[-.22,.22])for(const j of[-.2,.2])b(.05,.46,.05,i,.23,j,mat.dark);posts.push({x:x+O.x,z:z+O.z,r:.3*big})}

/* a moving figure keeps its joints but each joint becomes a single mesh */
const figM=M({vertexColors:true}),PLAIN=new Map();
const plain=m=>{if(!PLAIN.has(m))PLAIN.set(m,m===mat.wood?new THREE.Color(0x6a4125):m===mat.dark?new THREE.Color(0x3a2417):m===mat.bark?new THREE.Color(0x6b5138):m.map?new THREE.Color(0xa98a50):m.color.clone());return PLAIN.get(m)};
function compact(g){for(const c of [...g.children])if(!c.isMesh)compact(c);const l=g.children.filter(o=>o.isMesh&&!(o.material.emissiveIntensity>1));if(!l.length)return g;const geo=mergeGeo(l.map(o=>{o.updateMatrix();return [o.geometry,o.matrix,plain(o.material)]}));for(const o of l){g.remove(o);o.geometry.dispose()}const m=new THREE.Mesh(geo,figM);m.castShadow=m.receiveShadow=true;m.userData.live=1;g.children.unshift(m);m.parent=g;return g}
/* a figure frozen in its pose as one geometry */
function freeze(g){g.updateMatrixWorld(true);const l=[];g.traverse(o=>{if(o.isMesh)l.push([o.geometry,o.matrixWorld])});return mergeGeo(l)}
const free3=g=>g.traverse(o=>{if(o.isMesh&&o.material===figM)o.geometry.dispose()});
