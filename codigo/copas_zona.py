"""Dónde se dibujan los árboles: se comprueba cada copa del LiDAR en la ortofoto. Las que caen sobre un tejado o sin verde no se dibujan; las demás se centran en la mancha verde.
Uso: copas_zona.py zona -> g/zona/arb.json (guarda el original en arb_lidar.json). El cálculo de calor sigue con los árboles medidos."""
import json,sys,math,os,shutil,numpy as np,base64,gzip
from PIL import Image,ImageDraw
import scipy.ndimage as nd
Image.MAX_IMAGE_PIXELS=None
z=sys.argv[1];G=f'/root/w/g/{z}/';o=G+'arb_lidar.json'
if not os.path.exists(o):shutil.copyfile(G+'arb.json',o)
A=json.load(open(o));Z=json.load(open(f'/root/w/zp/{z}.json'));F=np.asarray(Image.open(f'/root/w/out/{z}_orto.jpg').convert('RGB')).astype(np.int16);N=F.shape[0];S=N/1600
E=Z['edificios'];nv=sum(e[11] for e in E);V=np.frombuffer(gzip.decompress(base64.b64decode(Z['vx'])),'<i2').reshape(3,nv).astype(np.int64);V=((np.cumsum(V,1)+32768)%65536-32768)/10.
B=Image.new('L',(N,N));D=ImageDraw.Draw(B)
for e in E:
    for j,(s,L) in enumerate(e[15]):
        i=e[10]+s;D.polygon([((V[0,k]+800)*S,(800-V[1,k])*S) for k in range(i,i+L)],fill=1 if j==0 else 0)
B=nd.binary_erosion(np.asarray(B)>0,iterations=2)
r,g,b=F[...,0],F[...,1],F[...,2];su=F.sum(2)+1;v=((2*g-r-b)/su>.03)|((su<270)&(g>=r)&(g>=b-1)&((2*g-r-b)/su>.012));v=nd.binary_opening(v,iterations=1)&~B
ja=nd.binary_opening((r>g+7)&(b>g+11)&(b>=r-12)&(su<520),iterations=1)&~B  # jacarandas en flor
v=v|ja
O=[];ca=0;mv=0
for a in A:
    if a[4]:O.append(a);continue
    R=a[3]+1.2;x,y=(a[0]+800)*S,(800-a[1])*S;q=int(R*S)+1;x0,y0=max(0,int(x)-q),max(0,int(y)-q);W=v[y0:int(y)+q+1,x0:int(x)+q+1]
    if not W.size:O.append(a);continue
    yy,xx=np.mgrid[y0:y0+W.shape[0],x0:x0+W.shape[1]];m=W&((xx-x)**2+(yy-y)**2<(R*S)**2);ar=m.sum()/S/S
    if ar<max(1.2,.1*math.pi*a[3]**2):ca+=1;continue
    c=[round(float(xx[m].mean()/S-800),1),round(float(800-yy[m].mean()/S),1)];n=min(a[3],max(.9,math.sqrt(ar/math.pi)*1.12));mv+=n<a[3]*.8;t=F[yy[m],xx[m]];O.append(c+[a[2],round(n,1),0,[float(u) for u in np.median(t,0)]])
if z=='santacruz':
    for a in O:
        if math.hypot(a[0]+3.5,a[1]-100.5)<3.5:a[4]=2;print('drago',a) # se ve en la foto de la ficha 6294241
json.dump(O,open(G+'arb.json','w'),separators=(',',':'));print(z,len(A),'sin copa visible',ca,'más pequeñas',mv,flush=True)
