function buildWalawwa(){
{const path=(x0,z0,x1,z1,y=.05)=>{const o=box(x0,-.1,z0,x1,y,z1,mat.sand,false,.3);o.castShadow=false};
 path(-2.2,15,2.2,62);path(-40,15.6,42,19,.055);path(28,-30,31,17,.06);path(-37.4,6,-34.6,17,.06);path(36.5,9.5,39.5,17,.06);path(-7,19,7,40,.045)}
floor(-20.3,-16.3,20.3,15.2,.15,mat.floor);box(-7,.0,-8,7,.17,4,mat.sand,false,.3).castShadow=false;
/* ---------- walawwa: rooms round one inner courtyard ---------- */
const Y=.15,door=(at,w=1.3,h=2.25)=>({at,w,h}),win=(at,w=1.3)=>({at,w,h:2.3,sill:.95});
wall(-20,12,20,12,{y:Y,open:[win(4),win(8),win(13),{at:20,w:1.7,h:1.42},win(27),win(32),win(36)]});
wall(-20,-16,20,-16,{y:Y,open:[win(5),win(14),win(20),win(26),win(35)]});
wall(-20,-16,-20,12,{y:Y,open:[win(5),win(12),win(17),win(24)]});
wall(20,-16,20,12,{y:Y,open:[win(5),win(12),win(17),win(24)]});
wall(-10,7,10,7,{y:Y,open:[door(3.2),{at:10,w:3.2,h:2.7},door(16.8)]});
wall(-10,-11,10,-11,{y:Y,open:[{at:10,w:2.6,h:2.5},win(4),win(16)]});
wall(-10,-16,-10,12,{y:Y,open:[door(7.5),door(14.5),door(20.8)]});
wall(10,-16,10,12,{y:Y,open:[door(7.5),door(14.5),door(20.8)]});
for(const x of[-4,4])wall(x,7,x,12,{y:Y});
for(const [a,b] of[[-20,-10],[10,20]])for(const z of[-6,3])wall(a,z,b,z,{y:Y});
{const R=[[-22,-18,22,15.9],[-13.7,-12.7,13.7,9.7],[-6.3,-7.3,6.3,3.3]];
 roofBetween(R[0],2.95,R[1],6.6);roofBetween(R[2],2.95,R[1],6.6);
 const c=corners(R[1],6.62);for(let i=0;i<4;i++)beam(c[i],c[(i+1)%4],.14,mat.roof);
 const o=corners(R[0],2.97),n=corners(R[1],6.62),q=corners(R[2],2.97);for(let i=0;i<4;i++){beam(o[i],n[i],.12,mat.roof);beam(q[i],n[i],.09,mat.roof);beam(o[i],o[(i+1)%4],.07,mat.dark);beam(q[i],q[(i+1)%4],.07,mat.dark)}
 const cy=3.75;for(const b of[[-20,-16,20,-8.9],[-20,4.9,20,14.2],[-20,-8.9,-7.9,4.9],[7.9,-8.9,20,4.9]])box(b[0],cy,b[1],b[2],cy+.1,b[3],mat.ceil)}
for(let x=-19;x<=19;x+=3.8)if(Math.abs(x)>.1)column(x,14.7);
for(const x of[-7,-3.5,3.5,7])for(const z of[-8,4])column(x,z);for(const x of[-7,7])for(const z of[-4,0])column(x,z);
box(-1.6,0,15.1,1.6,.08,15.8,mat.stone,false);
decal(mStar,0,9.4,3,Y);decal(mStar,0,-13.4,3,Y);decal(mStar,0,5.6,2,Y);
decal(mQueen,-17,-1.5,3.3,Y,Math.PI/2);decal(mPound,-13,-1.5,3.3,Y,Math.PI/2);decal(mGlass,-8.6,-1.5,2.4,Y,Math.PI/2);

/* furniture */
function chest(x,z,w=1.2,d=.6){box(x-w/2,Y,z-d/2,x+w/2,Y+.62,z+d/2,mat.dark);box(x-w/2-.02,Y+.4,z-d/2-.02,x+w/2+.02,Y+.45,z+d/2+.02,mat.brass,false)}
function bed(x,z){box(x-1,Y,z-1.1,x+1,Y+.45,z+1.1,mat.wood);box(x-.95,Y+.45,z-1.05,x+.95,Y+.6,z+1.05,mat.cloth,false);box(x-.7,Y+.6,z-1,x+.7,Y+.74,z-.6,mat.red,false);for(const i of[-1,1])for(const j of[-1.1,1.1])cyl(x+i,z+j,.05,Y,2.4,mat.dark,.05,false)}
table(-15,1.4,2.4,1);chair(-15.7,.4,0);chair(-14.3,.4,0);chest(-18.8,-5.3);chest(-12,-5.3);
table(15,-1.5,2.6,1.2);chair(15,-2.7,0);box(18.9,Y,-5,19.7,2.4,1.8,mat.wood);
for(let r=0;r<4;r++)for(let i=0;i<22;i++){const c=M({color:[0x7a2e20,0x324a3d,0x8c6a35,0x3b3550][Math.floor(rnd()*4)]}),h=rr(.28,.42),z=-4.8+i*.29;const o=mesh(new THREE.BoxGeometry(.3,h,.2),c,18.8,.35+r*.55+h/2,z);o.castShadow=false}
bed(-16,-13.6);chest(-12.4,-7);bed(16,8.6);chest(12.6,11.2);table(15,-11,4.6,1.4);for(const x of[13.6,15,16.4]){chair(x,-12.2,0);chair(x,-9.8,Math.PI)}
bed(-16,8.6);chest(-12.4,11.2);chest(-7,11.2);chest(7,11.2);
chair(0,-15,0,Y,1.35);table(-3,-15.2,1.6,.8);
{const t=tex(256,(g,s)=>{const gr=g.createRadialGradient(128,100,10,128,120,170);gr.addColorStop(0,'#7b5a35');gr.addColorStop(1,'#1d120b');g.fillStyle=gr;g.fillRect(0,0,s,s);g.fillStyle='#15100d';g.beginPath();g.ellipse(128,250,88,92,0,0,7);g.fill();g.fillStyle='#5b3a26';g.beginPath();g.ellipse(128,112,30,40,0,0,7);g.fill();g.fillStyle='#e6dfd0';g.beginPath();g.ellipse(128,142,20,15,0,0,7);g.fill();g.fillStyle='#8c2f1b';g.fillRect(84,62,88,18);g.fillStyle='#c89a3c';g.fillRect(84,76,88,5);g.fillRect(122,170,12,80)},false);
 box(3.2,1.45,-15.82,5.2,3.35,-15.7,mat.dark,false);mesh(new THREE.PlaneGeometry(1.6,1.6),M({map:t}),4.2,2.4,-15.68)}
// lamps
for(const [x,y,z,l] of[[0,3,9.4,1],[0,3,-13.4,1],[-15,3,-1.5,1],[15,3,-1.5,0],[38,3.4,4,1]]){beam([x,y+.75,z],[x,y,z],.012,mat.brass);const o=mesh(new THREE.SphereGeometry(.13,12,10),new THREE.MeshStandardMaterial({color:0xffcf80,emissive:0xffa040,emissiveIntensity:2}),x,y-.1,z);o.castShadow=false;if(l)lampSpots.push([x,y-.3,z])}
// courtyard pots
for(const x of[-5.4,5.4])for(const z of[-6.4,2.4]){cyl(x,z,.28,.15,.65,mat.red,.42);const b=mesh(new THREE.IcosahedronGeometry(.6,1),M({color:0x4f7a35,flatShading:true}),x,1.1,z);b.scale.y=1.2}

/* ---------- court house, pavilion, garden, well ---------- */
floor(31,-2,45,10,.2,mat.floor);
wall(31,10,45,10,{y:.2,h:3.4,open:[{at:7,w:2.4,h:2.5},win(2.8,2),win(11.2,2)]});wall(31,-2,45,-2,{y:.2,h:3.4});
wall(31,-2,31,10,{y:.2,h:3.4,open:[win(4,2),win(8.5,2)]});wall(45,-2,45,10,{y:.2,h:3.4,open:[win(8,2)]});
roofBetween([29.4,-3.6,46.6,11.6],3.1,[35,3.9,41,4.1],6.4);box(31,3.6,-2,45,3.7,10,mat.ceil);
table(38,0,3.4,1,1,.2);chair(38,-1.1,0,.2,1.25);
for(const z of[4,5.8,7.6])for(const x of[34.4,41.6])box(x-2,.2,z-.2,x+2,.65,z+.2,mat.wood);
for(let i=0;i<13;i++)cyl(42,-1.9+i*.24,.025,.2,3.6,mat.iron,.025,false);for(let i=0;i<13;i++)cyl(42+i*.24,1,.025,.2,3.6,mat.iron,.025,false);
solids.push({x0:41.95,x1:42.05,y0:.2,y1:3.6,z0:-2,z1:1,see:1},{x0:42,x1:45,y0:.2,y1:3.6,z0:.95,z1:1.05,see:1});

floor(-41,-3,-31,7,.3,mat.stone);decal(mLuck,-36,2,6,.3);
for(const x of[-40.3,-36,-31.7])for(const z of[-2.3,2,6.3])if(x!==-36||z!==2)if(!(x===-36&&z===6.3))column(x,z,3.3);
roofBetween([-42,-4,-30,8],3.2,[-36.4,1.6,-35.6,2.4],6.2);mesh(new THREE.ConeGeometry(.25,.9,10),mat.brass,-36,6.6,2);

for(const [z,o] of[[42,{at:56,w:2.4,h:1.5,bare:1}],[24,{at:56,w:3.6,h:2.6,bare:1}]]){
  wall(-56,z,56,z,{h:2,t:.5,open:[{at:56,w:6,h:2,bare:1}]});
  wall(-3,z,3,z,{h:3.4,t:.9,open:[{...o,at:3}]});box(-3.6,3.4,z-.7,3.6,3.6,z+.7,mat.stone,false);
  slope([-3.8,3.6,z-.9],[3.8,3.6,z-.9],[3.8,4.4,z],[-3.8,4.4,z]);slope([-3.8,3.6,z+.9],[3.8,3.6,z+.9],[3.8,4.4,z],[-3.8,4.4,z])}
wall(-56,60,56,60,{h:2.2,t:.5,open:[{at:56,w:4.6,h:2.2,bare:1}]});for(const x of[-2.7,2.7])box(x-.45,0,59.5,x+.45,3,60.5,mat.plaster);wall(-56,-50,56,-50,{h:2.2,t:.5});wall(-56,-50,-56,60,{h:2.2,t:.5});wall(56,-50,56,60,{h:2.2,t:.5});
// fountain stands beside the path so the way stays clear
for(const s of[1]){cyl(0,32,2.3,0,.55,mat.stone);cyl(0,32,2,.5,.57,mat.water,2,false);cyl(0,32,.3,0,1.6,mat.stone,.2,false);mesh(new THREE.CylinderGeometry(.9,.25,.35,18),mat.stone,0,1.7,32)}
const WX=28,WZ=-33;
{mesh(new THREE.TorusGeometry(1.15,.22,8,24),mat.stone,WX,.75,WZ).rotation.x=Math.PI/2;const w=mesh(new THREE.CylinderGeometry(1.25,1.35,.75,24,1,true),M({color:0x857c6c,side:2}),WX,.37,WZ);cyl(WX,WZ,1.05,.1,.3,mat.water,1.05,false);posts.push({x:WX,z:WZ,r:1.4});
 for(const x of[-1.3,1.3])cyl(WX+x,WZ,.07,0,2.3,mat.dark,.07,false);beam([WX-1.5,2.2,WZ],[WX+1.5,2.2,WZ],.07,mat.dark);beam([WX,2.2,WZ],[WX,1.1,WZ],.02,mat.cloth);cyl(WX,WZ,.16,.85,1.15,mat.wood,.2,false);
 box(33,0,-40,41,.35,-39.6,mat.stone);box(33,0,-33.4,41,.35,-33,mat.stone);box(33,0,-40,33.4,.35,-33,mat.stone);box(40.6,0,-40,41,.35,-33,mat.stone);box(33.4,-.1,-39.6,40.6,.16,-33.4,mat.water,false);solids.push({x0:33,x1:41,z0:-40,z1:-33,y0:0,y1:.6,see:1})}


/* ---------- trees ---------- */
const blobs=[],trunks=[];
const blob=(x,y,z,s,c)=>blobs.push([x,y,z,s,c]);
function tree(x,z,s=1,solid=true){const h=rr(3.5,6)*s;trunks.push([x,z,.24*s,h]);if(solid)posts.push({x,z,r:.35*s});const c=new THREE.Color().setHSL(rr(.22,.32),rr(.35,.5),rr(.2,.32));for(let i=0;i<5;i++)blob(x+rr(-1.5,1.5)*s,h+rr(-.5,1.8)*s,z+rr(-1.5,1.5)*s,rr(1.3,2.2)*s,c)}
function great(x,z,h,spread,c){cyl(x,z,1.25,0,h,mat.bark,.7);for(let i=0;i<9;i++){const a=i*.7,r=spread*.7;beam([x,h*.75,z],[x+Math.cos(a)*r,h+rr(.6,2.5),z+Math.sin(a)*r],.22,mat.bark);beam([x+Math.cos(a)*1.9,0,z+Math.sin(a)*1.9],[x,1.8,z],.25,mat.bark)}for(let i=0;i<46;i++){const a=rnd()*7,r=Math.sqrt(rnd())*spread;blob(x+Math.cos(a)*r,h+rr(.5,4.6)*(1-r/spread*.45),z+Math.sin(a)*r,rr(1.4,2.5),new THREE.Color(c).offsetHSL(rr(-.02,.02),0,rr(-.04,.04)))}}
great(13,51,5.5,7,0x5f8a3a);great(24,-37.5,6,8.5,0x3f6b34);
box(10.9,0,49.4,11.5,.5,52.6,mat.stone);
for(const [x,z] of[[-14,34],[-26,31],[-42,35],[16,34],[30,30],[45,36],[-20,50],[-38,52],[34,53],[47,46],[-30,-24],[-46,-12],[-48,-34],[-14,-34],[-28,-42],[4,-28],[10,-44],[50,-20],[50,20],[-50,18],[-8,-42]])tree(x,z,rr(.8,1.25));
function palm(x,z){const h=rr(7,10),l=rr(-1,1);beam([x,0,z],[x+l,h,z],.17,mat.bark);posts.push({x,z,r:.25});for(let i=0;i<11;i++){const g=new THREE.PlaneGeometry(.75,3.8,1,5),p=g.attributes.position;for(let k=0;k<p.count;k++){const t=(p.getY(k)+1.9)/3.8;p.setXYZ(k,p.getX(k)*(1-t*.8),Math.sin(t*2.6)*.9-t*1.5,t*3.5)}g.computeVertexNormals();const o=mesh(g,palmM,x+l,h,z);o.rotation.y=i*.571+rnd()*.2}}
const palmM=M({color:0x5c7f38,side:2});for(const p of[[-9,38],[9,38],[-9,27],[9,27],[-25,10],[-26,-9],[25,-11],[48,2],[-46,8],[25,22],[-22,21]])palm(...p);
{const d=new THREE.Object3D(),T=new THREE.InstancedMesh(new THREE.CylinderGeometry(.65,1,1,7),mat.bark,trunks.length);trunks.forEach(([x,z,r,h],i)=>{d.position.set(x,h/2,z);d.scale.set(r,h,r);d.updateMatrix();T.setMatrixAt(i,d.matrix)});
 const B=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),mat.leaf,blobs.length);blobs.forEach(([x,y,z,s,c],i)=>{d.position.set(x,y,z);d.rotation.set(rnd()*6,rnd()*6,0);d.scale.set(s,s*.78,s);d.updateMatrix();B.setMatrixAt(i,d.matrix);B.setColorAt(i,c)});
 for(const o of[T,B]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;scene.add(o)}
 const f=new THREE.InstancedMesh(new THREE.ConeGeometry(.05,.42,3),M({color:0x7b9445}),2600);let n=0;while(n<2600){const x=rr(-54,54),z=rr(-48,58);if(groundY(x,z)>0||Math.abs(x)<7.3&&z>14||z>15&&z<20||x>27&&x<42&&z>-41&&z<18)continue;d.position.set(x,.18,z);d.rotation.set(rr(-.3,.3),rnd()*6,rr(-.3,.3));d.scale.setScalar(rr(.6,1.3));d.updateMatrix();f.setMatrixAt(n++,d.matrix)}f.receiveShadow=true;scene.add(f);}


}
