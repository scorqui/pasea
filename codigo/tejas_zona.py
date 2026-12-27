"""Tejados de teja: qué casas la tienen, de qué color y cuánto suben, con la ortofoto y la superficie LiDAR de 0,5 m.
Uso: tejas_zona.py zona -> añade "tejas" a g/zona/calle.json: [edificio, x, y, largo, ancho, giro, alero, subida, color]. Solo cambia el dibujo; el cálculo no lo usa."""
import json,sys,base64,math,glob,numpy as np,rasterio
from rasterio.merge import merge
from pyproj import Transformer
from PIL import Image,ImageDraw
from shapely.geometry import Polygon
import colorsys
Image.MAX_IMAGE_PIXELS=None
z=sys.argv[1];G=f'/root/w/g/{z}/';C=json.load(open(f'/root/w/py/{z}.json'));Z=json.load(open(f'/root/w/zp/{z}.json'));O=Z['origen'];CX,CY=Z['centro'];K=6378137*math.pi/180;c0=math.cos(math.radians(O[1]));R=800
E=Z['edificios'];nv=sum(e[11] for e in E)
def dec(s):
    import gzip,zlib
    b=base64.b64decode(s)
    if b[:2]==b'\x1f\x8b':b=gzip.decompress(b)
    elif len(b)!=nv*6:
        try:b=zlib.decompress(b)
        except Exception:b=zlib.decompress(b,-15)
    return b
V=np.frombuffer(dec(Z['vx']),'<i2').reshape(3,nv).astype(np.int64);V=np.cumsum(V,axis=1)
V=((V+32768)%65536-32768)/10.
print(z,'rango',V.min(1),V.max(1))
im=Image.open(f'/root/w/out/{z}_orto.jpg').convert('RGB');S=im.size[0]/1600;F=np.asarray(im)
tr=Transformer.from_crs(4326,4083,always_xy=True);A,t=merge([rasterio.open(f) for f in sorted(glob.glob(C['wd']+'MDS_*.tif'))]);A=A[0].astype(np.float32);A[A==0]=np.nan;A*=.1
def alt(x,y):
    e,n=tr.transform(O[0]+(x+CX)/(K*c0),O[1]+(y+CY)/K);c=((e-t.c)/t.a).astype(int);r=((t.f-n)/-t.e).astype(int);ok=(c>=0)&(r>=0)&(r<A.shape[0])&(c<A.shape[1]);o=np.full(x.shape,np.nan);o[ok]=A[r[ok],c[ok]];return o
J=json.load(open(G+'calle.json'));fa={int(k):v for k,v in J['fachadas'].items()};T=[];cand=0
for k,e in enumerate(E):
    if not 25<e[7]<900 or not e[15]:continue
    s,L=e[15][0];o=e[10]+s;q=[(V[0,i],V[1,i]) for i in range(o,o+L)]
    if len(q)<4:continue
    p=Polygon(q).buffer(0)
    if p.is_empty or p.geom_type!='Polygon' or len(e[15])>1:continue
    m=p.minimum_rotated_rectangle
    if m.geom_type!='Polygon' or p.area/m.area<(.68 if 'teja' in fa.get(k,{}).get('t','') else .8):continue
    x0,y0,x1,y1=p.bounds;w=max(3,int((x1-x0)*S)+2);h=max(3,int((y1-y0)*S)+2);M=Image.new('L',(w,h));ImageDraw.Draw(M).polygon([((x-x0)*S,(y1-y)*S) for x,y in p.buffer(-.4).exterior.coords] if p.buffer(-.4).geom_type=='Polygon' and not p.buffer(-.4).is_empty else [((x-x0)*S,(y1-y)*S) for x,y in q],fill=1)
    M=np.asarray(M)>0;a,b=int((x0+R)*S),int((R-y1)*S)
    if a<0 or b<0 or a+w>F.shape[1] or b+h>F.shape[0] or M.sum()<30:continue
    c=F[b:b+h,a:a+w][M].astype(float);r_,g_,b_=c.T;lu=c.mean(1);roj=(r_-b_>28)&(r_-g_>12)&(r_>g_)&(lu>45);fr=roj.mean()
    fo=fa.get(k,{}).get('t','');forz='teja' in fo
    if fo and not forz:continue
    if fr<.5 and not forz:continue
    cand+=1
    # la altura decide: un tejado sube hacia dentro, una azotea pintada de rojo es llana
    gx,gy=np.meshgrid(np.arange(x0,x1,.5),np.arange(y0,y1,.5));I=Image.new('L',(gx.shape[1],gx.shape[0]));ImageDraw.Draw(I).polygon([((x-x0)*2,(y-y0)*2) for x,y in q],fill=1);I=np.asarray(I)>0
    zz=alt(gx[I],gy[I]);zz=zz[np.isfinite(zz)]
    if len(zz)<20:continue
    P=np.array([[X,Y] for X,Y in zip(gx[I],gy[I])]);H=alt(P[:,0],P[:,1]);ok=np.isfinite(H);P=P[ok];H=H[ok]
    from shapely import points,distance
    d=distance(p.exterior,points(P));bo=(d>.4)&(d<1.6);ce=d>max(1.6,np.quantile(d,.75))
    if bo.sum()<6 or ce.sum()<4:continue
    al=np.median(H[bo]);su=np.quantile(H[ce],.7)-al;n=min(su,3.2)
    co=np.polyfit(np.minimum(d,4),H,1)[0] if len(H)>20 else 0
    if not forz and (su<.45 or co<.08):continue
    n=float(np.clip(su,.7,3.));c4=np.array(m.exterior.coords)[:4];l1=np.linalg.norm(c4[1]-c4[0]);l2=np.linalg.norm(c4[2]-c4[1]);v=(c4[1]-c4[0]) if l1>=l2 else (c4[2]-c4[1]);LA,AN=max(l1,l2),min(l1,l2)
    n=min(n,AN/2*.7);cm=np.median(c[roj],0) if roj.sum()>10 else np.array([165,105,80]);T.append([k,round(float(c4[:,0].mean()),1),round(float(c4[:,1].mean()),1),round(float(LA),1),round(float(AN),1),round(math.atan2(v[1],v[0]),3),round(float(al),1),round(n,1),'#%02x%02x%02x'%tuple(int(v) for v in cm)])
J['tejas']=T;json.dump(J,open(G+'calle.json','w'),separators=(',',':'));print(z,'rojizas',cand,'con teja',len(T),'de',len(E));print(T[:4])
