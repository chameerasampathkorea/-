"""Turns OpenStreetMap + public elevation tiles into js/map-data.js.  usage: build_map.py <folder with places.json, roads.json, t_x_y.png>"""
import json,math,sys,base64
import numpy as np
from PIL import Image
src=sys.argv[1]
LAT0,LON0=6.3892,80.7037           # the walawwa is the centre of the world
S=10                               # 1 game metre = 10 real metres
KX=111320*math.cos(math.radians(LAT0))/S; KZ=110574/S
X0,X1,Z0,Z1=-960,1760,-760,960     # game metres; x east, z south
xz=lambda la,lo:((lo-LON0)*KX,-(la-LAT0)*KZ)
tx0,ty0=2965,1973
big=np.zeros((4*256,3*256))
for i in range(3):
  for j in range(4):
    a=np.asarray(Image.open(f'{src}/t_{tx0+i}_{ty0+j}.png').convert('RGB')).astype(float)
    big[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
def elev(x,z):
  lo=LON0+x/KX; la=LAT0-z/KZ; r=math.radians(la)
  px=((lo+180)/360*4096-tx0)*256-.5; py=((1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*4096-ty0)*256-.5
  px=min(max(px,0),766.9);py=min(max(py,0),1022.9);i,j=int(px),int(py);f,g=px-i,py-j
  return (big[j,i]*(1-f)+big[j,i+1]*f)*(1-g)+(big[j+1,i]*(1-f)+big[j+1,i+1]*f)*g
C=10;nx=(X1-X0)//C+1;nz=(Z1-Z0)//C+1
H=np.array([[elev(X0+i*C,Z0+j*C) for i in range(nx)] for j in range(nz)])
for _ in range(2):
  p=np.pad(H,1,'edge');H=(p[1:-1,1:-1]*4+p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:])/8
base=elev(0,0)
print('elev real min/max',H.min(),H.max(),'walawwa',base,'grid',nx,nz)
def simp(P,e=1.2):
  if len(P)<3:return P
  (ax,az),(bx,bz)=P[0],P[-1];L=math.hypot(bx-ax,bz-az) or 1e-9
  d=[abs((bx-ax)*(az-z)-(ax-x)*(bz-az))/L if L>1e-6 else math.hypot(x-ax,z-az) for x,z in P]
  k=max(range(len(P)),key=lambda i:d[i])
  return P if False else (simp(P[:k+1],e)[:-1]+simp(P[k:],e) if d[k]>e else [P[0],P[-1]])
roads=[];rivers=[];water=[]
for e in json.load(open(f'{src}/roads.json',encoding='utf-8'))['elements']:
  g=e.get('geometry')
  if not g: continue
  P=[xz(q['lat'],q['lon']) for q in g];t=e['tags']
  inside=[X0+15<x<X1-15 and Z0+15<z<Z1-15 for x,z in P]
  run=[];runs=[]
  for p,ok in zip(P,inside):
    if ok: run.append(p)
    elif run: runs.append(run);run=[]
  if run: runs.append(run)
  for r in runs:
    if len(r)<2: continue
    if t.get('natural')=='water':
      if 'olonna' in (t.get('name:en') or t.get('name') or ''): water.append([[round(x,1),round(z,1)] for x,z in simp(r,.5)])
      continue
    q=[[round(x,1),round(z,1)] for x,z in simp(r)]
    if t.get('waterway'): rivers.append(q)
    else: roads.append({'k':{'trunk':3,'primary':3,'secondary':2}.get(t['highway'],1),'n':t.get('ref') or t.get('name:en') or t.get('name') or '','p':q})
SI={'Embilipitiya':'ඇඹිලිපිටිය','Sooriyakanda':'සූරියකන්ද','Ginnaliya':'ගින්නලිය','Urubokka':'ඌරුබොක්ක','Buluthota':'බුලුතොට','Panamure':'පනාමුර','Dapane':'දාපනේ','Dorapane':'දොරපනේ','Kempane':'කෙම්පනේ','Omalpe':'ඕමල්පේ','Walakada':'වලාකඩ','Kolonna':'කොලොන්න','Sankhapala':'සංඛපාල','Kolambage Ara':'කොළඹගේආර','Kumburugamuwa':'කුඹුරුගමුව','Dambemeda':'දඹේමැද','Wijeriya':'විජේරිය','Yakmadiththa':'යක්මැදිත්ත','Helaudakanda':'හෙළඋඩකන්ද','Henaggegoda':'හේනග්ගෙගොඩ','Hayes':'හේස්','Ullinduwawa':'උල්ලිඳුවාව','Boraluwage Aina':'බොරළුවගේඅයින','Kella':'කෙල්ල','Pupulaketiya':'පුපුලකැටිය','Buthkanda':'බූත්කන්ද','Ereporuwa':'එරෙපොරුව','Egodakanda':'එගොඩකන්ද','Iththekanda':'ඉත්තෑකන්ද','Waulpane':'වවුල්පනේ','Udawalawe':'උඩවලව'}
places=[]
for e in json.load(open(f'{src}/places.json',encoding='utf-8'))['elements']:
  t=e['tags'];c=e.get('center',e);n=t.get('name:en') or t.get('name')
  if t.get('place') not in('town','village','suburb','hamlet') or n not in SI: continue
  x,z=xz(c['lat'],c['lon'])
  if X0+40<x<X1-40 and Z0+40<z<Z1-40: places.append({'n':n,'si':SI[n],'x':round(x),'z':round(z)})
# --- fit the 1:10 roads to life-size buildings ---
def resample(P,d=6):
  out=[P[0]];acc=0
  for (ax,az),(bx,bz) in zip(P,P[1:]):
    L=math.hypot(bx-ax,bz-az);t=d-acc
    while t<=L: out.append((ax+(bx-ax)*t/L,az+(bz-az)*t/L));t+=d
    acc=(acc+L)%d
  out.append(P[-1]);return out
# round the walawwa compound instead of through it
def push(x,z,hx=70,hz=74,cz=6):
  q=max(abs(x)/hx,abs(z-cz)/hz)
  if q>=1 or q==0: return x,z
  return x/q,(z-cz)/q+cz
for r in roads:
  P=resample([tuple(p) for p in r['p']]);P=[push(*p) for p in P]
  for _ in range(3): P=[P[0]]+[((a[0]+2*b[0]+c[0])/4,(a[1]+2*b[1]+c[1])/4) for a,b,c in zip(P,P[1:],P[2:])]+[P[-1]] if len(P)>2 else P
  r['p']=[[round(x,1),round(z,1)] for x,z in P]
pts=np.array([p for r in roads for p in r['p']])
dist=lambda x,z:np.hypot(pts[:,0]-x,pts[:,1]-z).min()
def site(cx,cz,r,reach):
  best=None
  for x in range(int(cx-reach),int(cx+reach)+1,6):
    for z in range(int(cz-reach),int(cz+reach)+1,6):
      d=dist(x,z)
      if d<r or d>r+26: continue
      hs=[elev(x+r*math.cos(a),z+r*math.sin(a)) for a in np.arange(0,6.28,.6)]
      c=max(hs)-min(hs)+.12*math.hypot(x-cx,z-cz)
      if best is None or c<best[0]: best=(c,x,z)
  c,x,z=best;i=np.hypot(pts[:,0]-x,pts[:,1]-z).argmin()
  return {'x':x,'z':z,'r':r,'road':[float(v) for v in pts[i]]}
sites={'kraal':site(759,504,46,130),'bungalow':site(-755,-548,38,130)}
i=np.hypot(pts[:,0],pts[:,1]-66).argmin()
roads.append({'k':2,'n':'spur','p':[[round(a,1),round(b,1)] for a,b in resample([(0,62),(0,73),(66,73),tuple(float(v) for v in pts[i])])]})
for q in sites.values(): print('site',q)
print('gate spur to',pts[i])
h=np.round((H-base)*10).astype('<i2')
out={'x0':X0,'z0':Z0,'cell':C,'nx':nx,'nz':nz,'base':round(base),'roads':roads,'rivers':rivers,'water':water,'places':places,'sites':sites}
open('js/map-data.js','w',encoding='utf-8').write('// Generated by tools/build_map.py. Map data (c) OpenStreetMap contributors (ODbL); elevation: Terrain Tiles on AWS.\nconst MAP='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\nMAP.h="'+base64.b64encode(h.tobytes()).decode()+'";\n')
print(len(roads),'roads',sum(len(r['p']) for r in roads),'pts',len(rivers),'rivers',len(water),'tanks')
print(len(places),'places')
