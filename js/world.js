/* The real country round the walawwa: 1 game metre = 10 real metres across, heights drawn 1.5x steeper */
const V=.15,GC=5;let G,GX,GZ,roadD;
const lampSpots=[],hutSpots=[],villages=[];
const noise=(x,z)=>{const h=(a,b)=>{let n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)},i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,s=f*f*(3-2*f),t=g*g*(3-2*g);return (h(i,j)*(1-s)+h(i+1,j)*s)*(1-t)+(h(i,j+1)*(1-s)+h(i+1,j+1)*s)*t};
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const resampled=(P,d)=>{const o=[];for(let i=0;i<P.length-1;i++){const [a,b]=P[i],[c,e]=P[i+1],n=Math.max(1,Math.ceil(Math.hypot(c-a,e-b)/d));for(let k=0;k<n;k++)o.push([a+(c-a)*k/n,b+(e-b)*k/n])}o.push(P[P.length-1]);return o};
function terrain(x,z){ // exactly the drawn triangles
  const u=clamp((x-MAP.x0)/GC,0,GX-1.001),v=clamp((z-MAP.z0)/GC,0,GZ-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*GX+i,a=G[k],b=G[k+1],c=G[k+GX],d=G[k+GX+1];
  return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g);
}
const roadDist=(x,z)=>roadD[clamp(Math.round((z-MAP.z0)/GC),0,GZ-1)*GX+clamp(Math.round((x-MAP.x0)/GC),0,GX-1)];
const realHeight=(x,z)=>MAP.base+terrain(x,z)/V*1;
const PADS=[{x:0,z:5,hx:66,hz:64,h:0}];
function buildLand(){
  const bin=atob(MAP.h),b=new Uint8Array(bin.length);for(let i=0;i<b.length;i++)b[i]=bin.charCodeAt(i);const raw=new Int16Array(b.buffer);
  GX=(MAP.nx-1)*2+1;GZ=(MAP.nz-1)*2+1;G=new Float32Array(GX*GZ);roadD=new Float32Array(GX*GZ).fill(99);
  const at=(i,j)=>raw[clamp(j,0,MAP.nz-1)*MAP.nx+clamp(i,0,MAP.nx-1)]*.1*V,cr=(a,b,c,d)=>(9*(b+c)-a-d)/16;
  for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const I=i>>1,J=j>>1;G[j*GX+i]=i&1?(j&1?(cr(at(I-1,J),at(I,J),at(I+1,J),at(I+2,J))+cr(at(I-1,J+1),at(I,J+1),at(I+1,J+1),at(I+2,J+1)))/2:cr(at(I-1,J),at(I,J),at(I+1,J),at(I+2,J))):(j&1?cr(at(I,J-1),at(I,J),at(I,J+1),at(I,J+2)):at(I,J))}
  // a flat enough spot beside the road at Kella for the gambling house
  {const v=MAP.places.find(p=>p.n==='Kella'),R=MAP.roads.flatMap(r=>r.p);let best=1e9;for(let x=v.x-90;x<=v.x+90;x+=6)for(let z=v.z-60;z<=v.z+90;z+=6){let d=1e9,q=null;for(const p of R){const e=Math.hypot(p[0]-x,p[1]-z);if(e<d){d=e;q=p}}if(d<27||d>42)continue;const h=[[14,0],[-14,0],[0,14],[0,-14]].map(o=>terrain(x+o[0],z+o[1])),c=Math.max(...h)-Math.min(...h)+Math.hypot(x-v.x,z-v.z)*.02+(q[1]<z?3:0);if(c<best){best=c;MAP.sites.den={x,z,r:13,road:[q[0],q[1]]}}}}
  for(const k of['kraal','bungalow','den']){const s=MAP.sites[k];s.y=terrain(s.x,s.z);PADS.push({x:s.x,z:s.z,hx:s.r+5,hz:s.r+5,h:s.y})}
  const each=(x0,z0,x1,z1,f)=>{for(let j=Math.max(0,Math.floor((z0-MAP.z0)/GC));j<=Math.min(GZ-1,Math.ceil((z1-MAP.z0)/GC));j++)for(let i=Math.max(0,Math.floor((x0-MAP.x0)/GC));i<=Math.min(GX-1,Math.ceil((x1-MAP.x0)/GC));i++)f(MAP.x0+i*GC,MAP.z0+j*GC,j*GX+i)};
  for(const p of PADS)each(p.x-p.hx-50,p.z-p.hz-50,p.x+p.hx+50,p.z+p.hz+50,(x,z,k)=>{const d=Math.hypot(Math.max(0,Math.abs(x-p.x)-p.hx),Math.max(0,Math.abs(z-p.z)-p.hz));G[k]=p.h+(G[k]-p.h)*smooth(0,48,d)});
  // rivers sink, then roads are levelled over the top
  const riverW=[];for(const r of MAP.rivers){const P=resampled(r,4),y=P.map(p=>terrain(...p));for(let q=0;q<4;q++)for(let i=1;i<y.length-1;i++)y[i]=(y[i-1]+y[i]*2+y[i+1])/4;riverW.push([P,y])}
  const rk=new Float32Array(GX*GZ).fill(99);
  for(const [P,y] of riverW)P.forEach(([x,z],n)=>each(x-16,z-16,x+16,z+16,(a,b,k)=>{const d=Math.hypot(a-x,b-z);if(d<rk[k]){rk[k]=d;G[k]=Math.min(G[k],y[n]-2.2+2.2*smooth(5,15,d))}}));
  const target=new Float32Array(GX*GZ);
  MAP.roads.forEach(r=>{const P=r.q=resampled(r.p,3),y=P.map(p=>terrain(...p));for(let q=0;q<14;q++)for(let i=1;i<y.length-1;i++)y[i]=(y[i-1]+y[i]*2+y[i+1])/4;P.forEach(([x,z],n)=>each(x-40,z-40,x+40,z+40,(a,b,k)=>{const d=Math.hypot(a-x,b-z);if(d<roadD[k]){roadD[k]=d;target[k]=y[n]}}))});
  for(let k=0;k<G.length;k++)if(roadD[k]<16)G[k]=target[k]+(G[k]-target[k])*smooth(6,16,roadD[k]);
  for(const p of PADS)each(p.x-p.hx,p.z-p.hz,p.x+p.hx,p.z+p.hz,(x,z,k)=>G[k]=p.h);
  // terrain in chunks
  const N=60,land=breakTile(M({map:tGrass,vertexColors:true,...(LITE?{}:{bumpMap:tGrass,bumpScale:3})})),C=new THREE.Color();
  for(let J=0;J<GZ-1;J+=N)for(let I=0;I<GX-1;I+=N){const w=Math.min(N,GX-1-I),d=Math.min(N,GZ-1-J),P=[],U=[],Q=[],K=[],X=[];
    for(let j=0;j<=d;j++)for(let i=0;i<=w;i++){const k=(J+j)*GX+I+i,x=MAP.x0+(I+i)*GC,z=MAP.z0+(J+j)*GC,y=G[k];P.push(x,y,z);U.push(x/6,z/6);
      const l=G[k-(I+i>0?1:0)],r=G[k+(I+i<GX-1?1:0)],u=G[k-(J+j>0?GX:0)],e=G[k+(J+j<GZ-1?GX:0)],n=new THREE.Vector3(l-r,2*GC,u-e).normalize();Q.push(n.x,n.y,n.z);
      const h=MAP.base+y/V,o=noise(x/70,z/70),t=smooth(520,760,h);C.setRGB(1.12-.32*t+.25*o,1.02-.06*t+.08*o,.86-.1*t);if(n.y<.86)C.lerp(new THREE.Color(.95,.78,.6),smooth(.86,.7,n.y));if(rk[k]<12)C.lerp(new THREE.Color(1.3,1.05,.7),.7);K.push(C.r,C.g,C.b)}
    for(let j=0;j<d;j++)for(let i=0;i<w;i++){const a=j*(w+1)+i,c=a+w+1;X.push(a,c,a+1,a+1,c,c+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(X);const m=new THREE.Mesh(g,land);m.receiveShadow=true;scene.add(m)}
  const ribbon=(P,w,m,yf,cross)=>{const A=[],U=[],X=[];let L=0;P.forEach(([x,z],i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],q=Math.hypot(dx,dz)||1;if(i)L+=Math.hypot(x-P[i-1][0],z-P[i-1][1]);for(let c=0;c<=cross;c++){const s=(c/cross-.5)*w,X1=x-dz/q*s,Z1=z+dx/q*s;A.push(X1,yf(X1,Z1,i),Z1);U.push(c/cross*w*.3,L*.3)}if(i)for(let c=0;c<cross;c++){const k=(i-1)*(cross+1)+c,n=k+cross+1;X.push(k,k+1,n,k+1,n+1,n)}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(X);g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.receiveShadow=true;scene.add(o)};
  const dirt=M({map:tSand,...(LITE?{}:{bumpMap:tSand,bumpScale:3}),color:0xd9a67c,side:2,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  for(const r of MAP.roads)ribbon(r.q,[0,3.8,5,6.6][r.k],dirt,(x,z)=>terrain(x,z)+.07,4);
  mat.water.side=2;for(const [P,y] of riverW)ribbon(P,17,mat.water,(x,z,i)=>y[i]-1.1,1);
}
/* ---------- forest, palms and tea, one instanced batch per 100 m square ---------- */
const chunks=[];
function buildForest(){
  const X=new THREE.Matrix4(),at=(x,y,z,sx=1,sy=sx,sz=sx,ry=0,rz=0)=>X.clone().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,rz)),new THREE.Vector3(sx,sy,sz));
  const tk=(h,r)=>zoned(new THREE.CylinderGeometry(r*.55,r,h,LITE?5:7,1,true),'bark'),bk=new THREE.Color(1.5,.86,1.25),gr=new THREE.Color(1,1,1),n=LITE?.72:1,N=a=>Math.round(a*n);
  const broad=mergeGeo([[tk(4.8,.3),at(0,2.4,0),bk],[tk(2.4,.13),at(.75,4.3,.3,1,1,1,-.4,-.75),bk],[tk(2.4,.13),at(-.7,4.4,-.4,1,1,1,-.5,.7),bk],...crownParts(0,5.8,0,2.5,1.9,2.5,N(17),2.35),...crownParts(1.6,4.8,.6,1.55,1.1,1.55,N(8),1.8,.92),...crownParts(-1.4,5,-.9,1.7,1.2,1.7,N(8),1.9,.95)]);
  const tall=mergeGeo([[tk(8.2,.27),at(0,4.1,0),bk],...crownParts(0,8.9,0,1.9,2.6,1.9,N(18),2.2),...crownParts(.7,6.7,.4,1.35,1.1,1.35,N(7),1.6,.9)]);
  const nut=new THREE.IcosahedronGeometry(.13,0),palm=mergeGeo([[tk(8.7,.21),at(0,4.35,0),bk],...Array.from({length:LITE?9:12},(_,i)=>[frond(3.7+.4*(i%3),1.55,LITE?4:5,1.2-.75*(i%3)),at(0,8.6,0,1,1,1,i*2.4),gr]),...[0,2,4].map(a=>[zoned(nut.clone(),'full'),at(Math.cos(a)*.2,8.4,Math.sin(a)*.2),new THREE.Color(.9,.6,.4)])]);
  const tea=mergeGeo(crownParts(0,.34,0,1.05,.52,.85,LITE?5:9,1.05,1.15));
  const T=[[broad,.4],[tall,.35],[palm,.25],[tea,0]],mt=leafM({vertexColors:true}),d=new THREE.Object3D(),col=new THREE.Color();
  for(let cz=MAP.z0;cz<MAP.z0+(MAP.nz-1)*MAP.cell;cz+=100)for(let cx=MAP.x0;cx<MAP.x0+(MAP.nx-1)*MAP.cell;cx+=100){
    const sets=[[],[],[],[]],free=(x,z,m)=>roadDist(x,z)>m&&!PADS.some(p=>Math.abs(x-p.x)<p.hx+3&&Math.abs(z-p.z)<p.hz+3)&&!hutSpots.some(h=>Math.abs(h[0]-x)<7&&Math.abs(h[1]-z)<7);
    const teaLand=noise(cx/160+9,cz/160)>.36&&realHeight(cx+50,cz+50)>560;
    if(teaLand)for(let z=cz;z<cz+100;z+=3.6)for(let x=cx;x<cx+100;x+=2.5){if((x-cx)%20<2.5||noise(x/45,z/45)<.3||!free(x,z,6))continue;sets[3].push([x+rr(-.2,.2),z,1,.9])}
    const n=teaLand?9:44;for(let i=0;i<n;i++){const x=cx+rnd()*100,z=cz+rnd()*100;if(!free(x,z,7.5))continue;const h=realHeight(x,z),town=villages.some(v=>Math.hypot(v.x-x,v.z-z)<75);if(!town&&noise(x/38,z/38)<.36)continue;const k=(h<230||town)&&rnd()<(town?.75:.4)?2:rnd()<.35?1:0,s=rr(.8,1.35);sets[k].push([x,z,s,rnd()]);posts.push({x,z,r:T[k][1]*s})}
    const c={x:cx+50,z:cz+50,m:[]};
    sets.forEach((list,k)=>{if(!list.length)return;const m=new THREE.InstancedMesh(T[k][0],mt,list.length);list.forEach(([x,z,s,q],i)=>{d.position.set(x,terrain(x,z)-.12,z);d.rotation.set(0,q*6.28,k<3?(q-.5)*.12:0);if(k===3)d.rotation.y=0;d.scale.setScalar(s);d.updateMatrix();m.setMatrixAt(i,d.matrix);k===3?col.setHSL(.27,.52,.27+.06*rnd()):col.setHSL(.2+.085*q,.46,k===2?.40:.30+.11*rnd());m.setColorAt(i,col)});m.computeBoundingSphere();m.receiveShadow=true;m.userData.k=k;scene.add(m);c.m.push(m)});
    if(c.m.length)chunks.push(c)}
}
function cullForest(x,z){for(const c of chunks){const d=Math.hypot(c.x-x,c.z-z);for(const m of c.m){m.visible=d<(m.userData.k===3?TUNE.tea:TUNE.trees);m.castShadow=d<(LITE?70:115)}}}
/* ---------- villages ---------- */
function sign(name,x,z,rot){const t=tex(512,(g,s)=>{g.fillStyle='#5a3820';g.fillRect(0,0,s,s);g.strokeStyle='#d9b26a';g.lineWidth=10;g.strokeRect(14,14,s-28,s*.36);g.fillStyle='#f3dfae';g.font='bold 78px "Noto Sans Sinhala","Iskoola Pota","Nirmala UI",sans-serif';g.textAlign='center';g.fillText(name,s/2,s*.27,s-60)},false);t.repeat.set(1,.4);t.offset.set(0,.6);
  const y=terrain(x,z),g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;scene.add(g);mesh(new THREE.BoxGeometry(2.6,1.04,.08),mat.dark,0,2,-.05,g);const p=mesh(new THREE.PlaneGeometry(2.5,1),M({map:t}),0,2,0,g),q=mesh(new THREE.PlaneGeometry(2.5,1),p.material,0,2,-.1,g);q.rotation.y=Math.PI;for(const X of[-1.1,1.1])mesh(new THREE.CylinderGeometry(.06,.06,2.4,6),mat.dark,X,1.2,-.05,g)}
let mudM,thatch;
function hut(x,z,big){const y=Math.min(terrain(x-3,z-3),terrain(x+3,z-3),terrain(x-3,z+3),terrain(x+3,z+3)),t=Math.max(terrain(x-3,z-3),terrain(x+3,z-3),terrain(x-3,z+3),terrain(x+3,z+3));O.set(x,t,z);const w=big?3.6:2.6,d=big?2.6:2;
  box(-w-.8,y-t-.4,-d-.8,w+.8,.12,d+1.4,mudM[2],false);solids.push({x0:x-w-.8,x1:x+w+.8,z0:z-d-.8,z1:z+d+1.4,y0:y-.4,y1:t+.12});floors.push({x0:x-w-.8,x1:x+w+.8,z0:z-d-.8,z1:z+d+1.4,y:t+.12});
  box(-w,.1,-d,w,2.5,d,mudM[big?1:0]);box(-.5,.1,d-.02,.5,2,d+.05,mat.dark,false);for(const s of[-1,1])box(s*w*.6-.35,1,d-.02,s*w*.6+.35,1.7,d+.04,mat.dark,false);for(const s of[-1,1])cyl(s*(w+.5),d+1.1,.07,.1,2.2,mat.dark,.07);
  roofMat=big?mat.roof:thatch;roofBetween([-w-1,-d-1,w+1,d+1.6],2.1,[-w*.55,0,w*.55,.3],big?4.6:4.3);roofMat=null;O.set(0,0,0);hutSpots.push([x,z])}
function buildVillages(){
  mudM=[M({map:tPlaster,color:0xc98d58}),M({map:tPlaster}),M({map:tSand,color:0xa9805c})];thatch=M({map:tex(256,(g,s)=>{g.fillStyle='#8f7443';g.fillRect(0,0,s,s);for(let i=0;i<900;i++){g.strokeStyle=['#c4a566','#5f4a28','#a98a50'][i%3];g.globalAlpha=.5;const x=rnd()*s,y=rnd()*s;g.beginPath();g.moveTo(x,y);g.lineTo(x+rr(-3,3),y+rr(14,40));g.stroke()}g.globalAlpha=1}),side:2});
  const all=MAP.roads.flatMap(r=>r.q.map((p,i)=>[p[0],p[1],r.q[Math.min(i+1,r.q.length-1)],r.q[Math.max(0,i-1)]]));
  for(const v of MAP.places){let P=all.filter(p=>Math.hypot(p[0]-v.x,p[1]-v.z)<95).sort((a,b)=>Math.hypot(a[0]-v.x,a[1]-v.z)-Math.hypot(b[0]-v.x,b[1]-v.z));
    const town=['Embilipitiya','Panamure','Kolonna','Sooriyakanda'].includes(v.n),max=town?13:7;villages.push(v);v.road=P[0]?[P[0][0],P[0][1]]:[v.x,v.z];v.seen=false;
    const ok=(x,z)=>roadDist(x,z)>(P.length?9:0)&&!hutSpots.some(h=>Math.hypot(h[0]-x,h[1]-z)<13)&&!PADS.some(p=>Math.abs(x-p.x)<p.hx+10&&Math.abs(z-p.z)<p.hz+10)&&Math.abs(terrain(x-4,z)-terrain(x+4,z))<3.2&&Math.abs(terrain(x,z-4)-terrain(x,z+4))<3.2;
    bake(()=>{let n=0;if(P.length)for(const [x,z,a,b] of P){if(n>=max)break;const dx=a[0]-b[0],dz=a[1]-b[1],q=Math.hypot(dx,dz)||1;for(const s of[-1,1]){const o=rr(11,15)*s,X=x-dz/q*o,Z=z+dx/q*o;if(n<max&&ok(X,Z)){hut(X,Z,town&&n%2===0);n++}}}
      else for(let i=0;i<60&&n<5;i++){const X=v.x+rr(-35,35),Z=v.z+rr(-35,35);if(ok(X,Z)){hut(X,Z,false);n++}}});
    if(P[0]){const [x,z,a,b]=P[0],dx=a[0]-b[0],dz=a[1]-b[1],q=Math.hypot(dx,dz)||1;sign(v.si,x-dz/q*5.5,z+dx/q*5.5,Math.atan2(dx,dz))}}
}
/* ---------- the elephant kraal at Panamure ---------- */
const KR={locks:[],gate:[],wall:[],rails:[]};
// the palisade is made of separate logs so an elephant can walk through it
function mendKraal(){const d=new THREE.Object3D();KR.wall.forEach((l,i)=>{l.p.dead=false;d.position.set(l.p.x,KR.y+l.h/2-.4,l.p.z);d.rotation.set(0,i,0);d.scale.set(1,l.h,1);d.updateMatrix();KR.wallM.setMatrixAt(i,d.matrix)});KR.rails.forEach((l,i)=>{l.dead=false;d.position.set(l.x,l.y,l.z);d.rotation.set(Math.PI/2,0,0);d.rotation.set(0,l.ry,0);d.scale.set(1,1,1);d.updateMatrix();KR.railM.setMatrixAt(i,d.matrix)});KR.wallM.instanceMatrix.needsUpdate=KR.railM.instanceMatrix.needsUpdate=true}
function breakKraal(x,z,rad){const none=new THREE.Matrix4().makeScale(0,0,0);let n=0;KR.wall.forEach((l,i)=>{if(!l.p.dead&&Math.hypot(l.p.x-x,l.p.z-z)<rad){l.p.dead=true;KR.wallM.setMatrixAt(i,none);spark(l.p.x,KR.y+1.5,l.p.z,5,3);n++}});if(!n)return 0;KR.rails.forEach((l,i)=>{if(!l.dead&&Math.hypot(l.x-x,l.z-z)<rad+1.2){l.dead=true;KR.railM.setMatrixAt(i,none)}});KR.wallM.instanceMatrix.needsUpdate=KR.railM.instanceMatrix.needsUpdate=true;return n}
function torch(x,y,z){const w=[O.x+x,O.y+y,O.z+z];beam([x,y-1.8,z],[x,y,z],.04,mat.dark);mesh(new THREE.ConeGeometry(.13,.4,7),flame,x,y+.2,z);lampSpots.push(w)}
const flame=new THREE.MeshStandardMaterial({color:0xffb050,emissive:0xff7a1c,emissiveIntensity:3});
function buildKraal(){const s=MAP.sites.kraal;O.set(s.x,s.y,s.z);KR.x=s.x;KR.z=s.z;const R=24,gA=Math.PI*.82; // gate faces the road
  bake(()=>{const n=132;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,g=Math.abs(Math.atan2(Math.sin(a-gA),Math.cos(a-gA)))<.17;if(g){KR.gate.push(a);continue}const r=R+rr(-.15,.15);const p={x:s.x+Math.cos(a)*r,z:s.z+Math.sin(a)*r,r:.42};posts.push(p);KR.wall.push({p,h:rr(3.7,4.5)})}
    for(const h of[1.1,2.5])for(let i=0;i<44;i++){const a=i/44*6.283,b=(i+1)/44*6.283,m=(a+b)/2;if(Math.abs(Math.atan2(Math.sin(m-gA),Math.cos(m-gA)))<.24)continue;KR.rails.push({x:s.x+Math.cos(m)*(R+.4),y:s.y+h,z:s.z+Math.sin(m)*(R+.4),ry:-m})}
    for(const [x,z] of[[-30,-22],[31,-20],[6,37]]){box(x-2.4,0,z-1.8,x+2.4,2.4,z+1.8,mudM[0]);roofMat=thatch;roofBetween([x-3.2,z-2.6,x+3.2,z+2.6],2.2,[x-1.4,z-.1,x+1.4,z+.1],4.1);roofMat=null}
    for(let i=0;i<8;i++){const a=i/8*6.283+.2;torch(Math.cos(a)*28,2.5,Math.sin(a)*28)}cyl(0,0,.45,0,2.4,mat.bark,.4);
    for(const [x,z] of[[-34,6],[-20,-34],[34,8],[22,33],[-12,36],[34,-34]]){box(x-1,0,z-.7,x+1,1.3,z+.7,mat.wood);box(x-.4,1.3,z-.5,x+.6,2,z+.5,mat.dark)}});
  KR.logs=KR.gate.map(a=>{const p={x:s.x+Math.cos(a)*R,z:s.z+Math.sin(a)*R,r:.3};posts.push(p);const o=mesh(new THREE.CylinderGeometry(.24,.3,4,10),mat.bark,Math.cos(a)*R,1.7,Math.sin(a)*R);o.userData.live=1;return {o,p}});
  for(const a of[.35,2.0,4.3]){const o=mesh(new THREE.BoxGeometry(.5,.6,.3),mat.brass,Math.cos(a)*(R+.6),1.3,Math.sin(a)*(R+.6));o.rotation.y=-a+Math.PI/2;KR.locks.push({o,x:s.x+Math.cos(a)*(R+1.3),z:s.z+Math.sin(a)*(R+1.3),open:false})}
  KR.y=s.y;KR.wallM=new THREE.InstancedMesh(new THREE.CylinderGeometry(.24,.3,1,10),mat.bark,KR.wall.length);KR.railM=new THREE.InstancedMesh(new THREE.BoxGeometry(.16,.18,2*Math.PI*(R+.4)/44+.12),mat.dark,KR.rails.length);for(const m of[KR.wallM,KR.railM]){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m)}mendKraal();
  KR.gx=s.x+Math.cos(gA)*(R+4);KR.gz=s.z+Math.sin(gA)*(R+4);O.set(0,0,0)}
/* ---------- the planter's bungalow above Sooriyakanda (invented) ---------- */
const BG={};
function buildBungalow(){const s=MAP.sites.bungalow;O.set(s.x,s.y,s.z);BG.x=s.x;BG.z=s.z;BG.y=s.y;
  bake(()=>{floor(-10.3,-9.3,10.3,5.2,.25,mat.wood);const y=.25,h=3.2,w={y,h},D=(at,wd=1.4)=>({at,w:wd,h:2.4}),W=at=>({at,w:1.5,h:2.3,sill:.9});
    wall(-10,2,10,2,{...w,open:[W(3),D(10,1.8),W(17)]});wall(-10,-9,10,-9,{...w,open:[W(4),D(9.6),W(16)]});wall(-10,-9,-10,2,{...w,open:[W(3),W(8)]});wall(10,-9,10,2,{...w,open:[W(3),W(8)]});wall(-3,-9,-3,2,{...w,open:[D(8)]});wall(3,-9,3,2,{...w,open:[D(3)]});
    for(let x=-9.6;x<=9.7;x+=3.84)if(Math.abs(x)>1)cyl(x,4.8,.13,.2,3.3,mat.cloth,.11);roofBetween([-11.6,-10.6,11.6,6.4],3.2,[-6,-2.2,6,-2],6.6);box(-10,3.5,-9,10,3.6,2,mat.ceil);
    table(6.6,-4,2.4,1.2,.78,y);chair(6.6,-5.2,0,y);box(8.9,y,-8.6,9.8,1.7,-7.4,mat.iron);BG.safe={x:s.x+8.6,z:s.z-6.6};box(5,y,-8.7,8,2.6,-8.3,mat.wood);table(-6.6,-3.5,3,1.4,.78,y);for(const x of[-7.6,-5.6])chair(x,-2.3,Math.PI,y);
    for(const p of[[-3.6,2.9,2],[6.5,2.9,-3.5],[-6.6,2.9,-3.5],[0,2.9,-5]]){lampSpots.push([s.x+p[0],s.y+p[1],s.z+p[2]]);mesh(new THREE.SphereGeometry(.12,8,8),flame,p[0],p[1]+.25,p[2])}
    // tea factory
    box(-34,0,-32,-16,8.5,-22,mudM[1]);for(let f=0;f<3;f++)for(let i=0;i<8;i++)box(-33+i*2.2,1+f*2.7,-22.02,-31.8+i*2.2,2.4+f*2.7,-21.95,mat.iron,false);roofBetween([-35,-33,-15,-21],8.4,[-34,-27.1,-16,-26.9],11);
    for(const [a,b,c,e] of[[-37,-37,37,-37],[-37,-37,-37,37],[37,-37,37,10]])wall(a,b,c,e,{h:1.7,t:.45,m:mat.stone,open:[]});wall(-37,37,18,37,{h:1.7,t:.45,m:mat.stone});
    for(const [x,z] of[[15,8],[-15,10],[18,-14],[-13,-14],[8,16],[-24,-14],[24,22]]){box(x-1,0,z-.7,x+1,1.25,z+.7,mat.wood);box(x-.5,1.25,z-.5,x+.5,1.9,z+.5,mat.dark)}
    for(const [x,z] of[[-4,9],[4,9],[16,-2],[-16,-2],[26,26]])torch(x,2.4,z)});
  BG.front={x:s.x+30,z:s.z+28};O.set(0,0,0)}
/* ---------- the gambling house at Kella (invented) ---------- */
const DEN={};
function buildDen(){const s=MAP.sites.den;O.set(s.x,s.y,s.z);Object.assign(DEN,{x:s.x,y:s.y,z:s.z,fx:s.x,fz:s.z+9});
  bake(()=>{floor(-7,-5,7,5,.15,mudM[2]);const w={y:.15,h:2.7,m:mudM[0]};wall(-7,-5,7,-5,w);wall(-7,-5,-7,5,{...w,open:[{at:5,w:1.6,h:2,sill:.8}]});wall(7,-5,7,5,{...w,open:[{at:5,w:1.6,h:2,sill:.8}]});for(const x of[-7,-2.4,2.4,7])cyl(x,5,.13,.1,2.9,mat.dark,.11);roofMat=thatch;roofBetween([-8.4,-6.4,8.4,6.6],2.7,[-4,0,4,.2],5.6);roofMat=null;
    for(const [x,z] of[[-4,-1],[4,-1],[0,-2.6]]){cyl(x,z,.12,.15,.85,mat.dark,.12,false);cyl(x,z,.85,.85,.93,mat.red,.85);box(x-.1,.93,z-.1,x,1.03,z,mat.cloth,false);box(x+.08,.93,z+.05,x+.18,1.03,z+.15,mat.cloth,false)}
    for(const [x,z] of[[-8.6,7],[8.6,7],[9.5,-4]]){box(x-.7,0,z-.6,x+.7,1,z+.6,mat.wood)}torch(-3,2.5,7.4);torch(3,2.5,7.4);for(const x of[-4,4]){lampSpots.push([s.x+x,s.y+2.2,s.z-1]);mesh(new THREE.SphereGeometry(.12,8,8),flame,x,2.4,-1)}});O.set(0,0,0)}
/* ---------- everyone else: people at work, one draw call each ---------- */
const folk=[];let folkG=[];
function makeFolk(){const SK=[0x7d5033,0x68412a,0x8a5c3c],CT=[0xf1ead9,0xc56a4a,0x5f7f8c,0xd8b25a,0x8c5a7a,0x4f7a55,0x9c2f3f],CL=[0xf1ead9,0x7a5a3c,0x9b4a32,0x47604a,0x3b2f55];
  for(let i=0;i<18;i++){const woman=i%2===1,k=i%6,p=person({woman,coat:CT[i%7],cloth:CL[i%5],skin:SK[i%3],sash:CL[(i+2)%5]}),A=p.arms;let pot=null;
    if(k===0){A[0].rotation.x=-1.1;A[1].rotation.x=-1.1;A[0].rotation.z=.5;A[1].rotation.z=-.5}                      // arms folded
    if(k===1){A[0].rotation.x=-2.9;pot=[new THREE.LatheGeometry([[0,0],[.1,.01],[.17,.09],[.19,.17],[.15,.26],[.07,.31],[.06,.35],[.1,.38]].map(q=>new THREE.Vector2(...q)),16),new THREE.Matrix4().setPosition(0,woman?1.55:1.71,.03),new THREE.Color(0xa5502c)]}      // water pot on the head
    if(k===2){A[1].rotation.x=-1.5;A[1].rotation.z=-.3}                                                               // pointing, talking
    if(k===3){p.up.rotation.x=.95;A[0].rotation.x=A[1].rotation.x=-1.2;pot=[new THREE.CylinderGeometry(.24,.17,.22,14),new THREE.Matrix4().setPosition(0,.13,.55),new THREE.Color(0xb08a4a)]} // bent over a basket
    if(k===4){p.low.scale.y=.45;p.up.position.y=.5;p.feet.forEach(f=>f.rotation.x=-1.3);A[0].rotation.x=A[1].rotation.x=-.8}        // sitting
    p.look={woman,coat:CT[i%7],cloth:CL[i%5],skin:SK[i%3],sash:CL[(i+2)%5]};if(k===4)p.low.scale.y=.45;scene.remove(p.g);p.g.position.set(0,0,0);let prop=null;if(pot){const g=mergeGeo([pot]);prop=g}folkG.push({g:standIn(p,woman,pot?[pot]:[]),pose:p,prop,sit:k===4,job:k,look:{woman,coat:CT[i%7],cloth:CL[i%5],skin:SK[i%3]}});free3(p.g)}
  const add=(x,z,rot,kind=Math.floor(rnd()*18))=>{if(hitAtBuild(x,z))return;const f=folkG[kind],m=new THREE.Mesh(f.g,figM),s=rr(.92,1.06);m.position.set(x,groundY(x,z),z);m.scale.setScalar(s);m.rotation.y=rot;m.castShadow=true;m.visible=false;scene.add(m);folk.push({m,x,z,rot,look:f.look,job:f.job,pose:f.pose,prop:f.prop?new THREE.Mesh(f.prop,figM):null,ph:rnd()*6});rnd()};
  const hitAtBuild=(x,z)=>solids.some(s=>x>s.x0-.3&&x<s.x1+.3&&z>s.z0-.3&&z<s.z1+.3&&s.y1>groundY(x,z)+.3);
  for(const [x,z] of hutSpots){add(x+rr(-1.5,1.5),z+rr(3.9,4.6),rr(-.6,.6));if(rnd()<.55){const X=x+rr(-5,5),Z=z+rr(6,8),r=rnd()*6;add(X,Z,r);add(X+Math.sin(r)*1.1,Z+Math.cos(r)*1.1,r+Math.PI)}}
  for(const [x,z,r,k] of[[-9,27,1,3],[12,29,-1,1],[-12,20,.5,0],[24,20,2,2],[25.2,20.6,-1.2,5],[-4,-6,0,4],[5,2,3,1],[15,-7.6,3,3],[-15,8.6-4.2,0,3],[31,-26,2,1],[30,-37,1,3],[-30,12,1.6,4],[-28.6,12.4,-1.5,2],[4,55,3.6,0],[-5,52,2.2,8],[-20,21,0,7],[34,17,3,11]])add(x,z,r,k);
  const D=MAP.sites.den;for(const [x,z,r] of[[-5.3,-1,1.57],[-4,-2.4,0],[-4,.5,3.14],[5.3,-1,-1.57],[4,.5,3.14],[-9,9,.6],[-7.8,10,-2.4],[10,9,-.6],[6,12,3],[-3,13,2.6]])add(D.x+x,D.z+z,r);
  const K=MAP.sites.kraal;for(let i=0;i<10;i++){const a=i*.63;add(K.x+Math.cos(a)*42,K.z+Math.sin(a)*42,Math.atan2(-Math.cos(a),-Math.sin(a)))}
  let n=0;for(let i=0;i<4000&&n<70;i++){const x=rr(MAP.x0+60,200),z=rr(MAP.z0+60,300),d=roadDist(x,z);if(d<8||d>26||noise(Math.floor((x-MAP.x0)/100)*100/160+MAP.x0/160+9,(Math.floor((z-MAP.z0)/100)*100+MAP.z0)/160)<=.36||realHeight(x,z)<590)continue;add(x,z,rnd()*6,[3,9,15,1][n%4]);n++}}
function showFolk(x,z,t){for(const f of folk){if(f.gone)continue;const d=Math.abs(f.x-x)+Math.abs(f.z-z),v=d<TUNE.folk*1.3&&Math.hypot(f.x-x,f.z-z)<TUNE.folk;f.m.visible=v;if(v){f.m.castShadow=d<30;f.m.rotation.y=f.rot+Math.sin(t*.5+f.ph)*.22;f.m.rotation.z=Math.sin(t*1.1+f.ph)*.018}}}
/* ---------- roads as a graph, for routes and riders ---------- */
const nodes=[];
function buildGraph(){const h=new Map(),k=(x,z)=>Math.floor(x/6)*4096+Math.floor(z/6);
  MAP.roads.forEach((r,ri)=>{let prev=-1;r.q.forEach(([x,z],i)=>{if(i%2&&i<r.q.length-1)return;const n=nodes.length;nodes.push({x,z,ri,e:[]});if(prev>=0){nodes[n].e.push(prev);nodes[prev].e.push(n)}prev=n;const c=k(x,z);(h.get(c)||h.set(c,[]).get(c)).push(n)})});
  nodes.forEach((n,i)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const m of h.get(k(n.x+a*6,n.z+b*6))||[])if(nodes[m].ri!==n.ri&&Math.hypot(nodes[m].x-n.x,nodes[m].z-n.z)<6.5&&!n.e.includes(m)){n.e.push(m);nodes[m].e.push(i)}})}
const nearNode=(x,z)=>{let b=0,d=1e9;nodes.forEach((n,i)=>{const q=(n.x-x)**2+(n.z-z)**2;if(q<d){d=q;b=i}});return b};
function route(ax,az,bx,bz){const s=nearNode(ax,az),t=nearNode(bx,bz),D=new Float32Array(nodes.length).fill(1e9),from=new Int32Array(nodes.length).fill(-1),hp=[[0,s]];D[s]=0;
  const up=v=>{hp.push(v);let i=hp.length-1;while(i){const p=(i-1)>>1;if(hp[p][0]<=hp[i][0])break;[hp[p],hp[i]]=[hp[i],hp[p]];i=p}},pop=()=>{const r=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=hp.length)break;if(c+1<hp.length&&hp[c+1][0]<hp[c][0])c++;if(hp[i][0]<=hp[c][0])break;[hp[c],hp[i]]=[hp[i],hp[c]];i=c}}return r};
  while(hp.length){const [d,i]=pop();if(i===t)break;if(d>D[i]+1e-3)continue;for(const j of nodes[i].e){const q=d+Math.hypot(nodes[j].x-nodes[i].x,nodes[j].z-nodes[i].z);if(q<D[j]-1e-3){D[j]=q;from[j]=i;up([q,j])}}}
  if(from[t]<0&&s!==t)return [];const o=[];for(let i=t;i>=0;i=from[i])o.push([nodes[i].x,nodes[i].z]);return o.reverse()}
/* ---------- sky and light by the hour ---------- */
const skyM=new THREE.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},s:{value:new THREE.Vector3()},n:{value:0},w:WIND},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 a,b,s;uniform float n,w;float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float h3(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec3 d=normalize(p);float h=clamp(d.y*1.7,0.,1.);float g=max(dot(d,normalize(s)),0.);vec3 c=mix(b,a,pow(h,.6))+mix(vec3(1.,.65,.3),vec3(.6,.7,1.),n)*(pow(g,mix(500.,1500.,n))*1.6+pow(g,9.)*.2*(1.-n*.7));if(d.y>.02){vec2 u=d.xz/(d.y+.22)*1.5+vec2(w*.006,w*.002);float q=vn(u)*.5+vn(u*2.1+3.)*.27+vn(u*4.3+7.)*.15+vn(u*8.7)*.08,k=smoothstep(.47,.74,q)*smoothstep(.02,.20,d.y)*mix(.85,.22,n);float l=.5+.5*smoothstep(.75,.45,q);c=mix(c,mix(b*1.02+vec3(.12),vec3(1.),.45*(1.-n))*mix(l,1.,.35)*mix(1.,.45,n),k);}c+=n*step(.9975,h3(floor(d*170.)))*step(.05,d.y)*.7;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
const sky=new THREE.Mesh(new THREE.SphereGeometry(1800,32,20),skyM);sky.frustumCulled=false;scene.add(sky);
const hemi=new THREE.HemisphereLight(0xdfe9ff,0x9a7a50,1.5);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d0,3);sun.castShadow=true;sun.shadow.mapSize.set(LITE?1024:2048,LITE?1024:2048);Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:1,far:190});sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;scene.add(sun,sun.target);
const sunDir=new THREE.Vector3(),pool=(LITE?[0,1]:[0,1,2,3]).map(()=>{const p=new THREE.PointLight(0xffa850,0,16,1.6);scene.add(p);return p});
// hour: zenith, horizon, fog, light, light strength, sky strength, night
const HOURS=[[0,0x0d1630,0x24345a,0x1c2947,0x9db8ff,1.15,.85,1],[5,0x1a2850,0x6a5a78,0x4c4d68,0xb0b8f0,1,.8,.8],[6.2,0x5a7fb8,0xf2b98a,0xd9b49a,0xffc490,2.3,1.1,0],[8,0x5b95cf,0xd6e4e2,0xc3d2c8,0xfff0d0,3.1,1.55,0],[15,0x5b95cf,0xd6e4e2,0xc3d2c8,0xfff0d0,3.1,1.55,0],[17.4,0x5478a8,0xf0b880,0xd8ac86,0xffb468,2.8,1.2,0],[18.5,0x34406f,0xe0784c,0xa86a58,0xff8a4a,1.9,.95,.15],[19.6,0x131d3e,0x3a3c64,0x2a3050,0x9db8ff,1.2,.85,.9],[24,0x0d1630,0x24345a,0x1c2947,0x9db8ff,1.15,.85,1]];
let hour=15,hourGoal=15;const cA=new THREE.Color(),cB=new THREE.Color();
function light(px,pz){let i=0;while(HOURS[i+1][0]<hour)i++;const a=HOURS[i],b=HOURS[i+1],t=clamp((hour-a[0])/(b[0]-a[0]),0,1),mix=(c,k)=>c.copy(cA.set(a[k]).lerp(cB.set(b[k]),t)),num=k=>a[k]+(b[k]-a[k])*t,night=num(7);
  const u=(hour-6)/12;if(night>.5)sunDir.set(.45,.8,.35);else sunDir.set(Math.cos(clamp(u,.05,.95)*Math.PI)*.95,Math.max(.2,Math.sin(clamp(u,.05,.95)*Math.PI)),.45);sunDir.normalize();
  mix(skyM.uniforms.a.value,1);mix(skyM.uniforms.b.value,2);skyM.uniforms.s.value.copy(sunDir);skyM.uniforms.n.value=night;mix(scene.fog.color,3);mix(sun.color,4);sun.intensity=num(5);hemi.intensity=num(6);
  const near=lampSpots.map(l=>[(l[0]-px)**2+(l[2]-pz)**2,l]).filter(l=>l[0]<2500).sort((a,b)=>a[0]-b[0]);pool.forEach((p,i)=>{const l=near[i];if(l){p.position.set(...l[1]);p.intensity=(10+22*night)*(1+.08*Math.sin(performance.now()*.013+i*2))}else p.intensity=0})}
