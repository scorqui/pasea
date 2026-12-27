"""Lo que hace que una calle se parezca a la real, con datos: plantas del Catastro por edificio, fachadas descritas a partir de fotos y muros de jardín medidos.
Uso: calle_zona.py zona -> g/zona/calle.json. Los muros salen de la superficie LiDAR de 0,5 m: primer resalte de 0,7 a 3 m entre la acera y la casa."""
import json,sys,csv,math,gzip,glob,os,numpy as np,rasterio
from rasterio.merge import merge
from pyproj import Transformer
from PIL import Image,ImageDraw
import scipy.ndimage as nd
from shapely.geometry import Polygon,Point
from shapely.strtree import STRtree
z=sys.argv[1];G=f'/root/w/g/{z}/';C=json.load(open(f'/root/w/py/{z}.json'));Z=json.load(open(f'/root/w/zp/{z}.json'));O=Z['origen'];CX,CY=Z['centro'];K=6378137*math.pi/180;c0=math.cos(math.radians(O[1]));R=800
xy=lambda a,b:((a-O[0])*K*c0-CX,(b-O[1])*K-CY)
B=[]
for b in json.load(open(C['datos']+'edificios.json'))['edificios']:
    r=b[1];cx=sum(r[::2])/(len(r)//2);cy=sum(r[1::2])/(len(r)//2)
    if abs(cx-CX)<R-6 and abs(cy-CY)<R-6:B.append(b)
for x_,y_,r_,alt_ in C.get('une',[]):
    from shapely.geometry import MultiPoint
    I_=[b for b in B if math.hypot(sum(b[1][::2])/(len(b[1])//2)-CX-x_,sum(b[1][1::2])/(len(b[1])//2)-CY-y_)<r_ and b[2]==alt_];h_=MultiPoint([(b[1][i],b[1][i+1]) for b in I_ for i in range(0,len(b[1]),2)]).convex_hull;b=list(I_[0]);b[1]=[v for q_ in list(h_.exterior.coords)[:-1] for v in q_];b[13]=None;B=[q_ for q_ in B if q_ not in I_]+[b]
pol=lambda b:Polygon([(b[1][i]-CX,b[1][i+1]-CY) for i in range(0,len(b[1]),2)],[[(q_[i]-CX,q_[i+1]-CY) for i in range(0,len(q_),2)] for q_ in (b[13] or []) if len(q_)>=6]).buffer(0)
# los edificios sin geometría válida se descartaron al preparar la zona: se emparejan en orden
L_=B;B=[];j_=0
for e in Z['edificios']:
    while j_<len(L_):
        b=L_[j_];j_+=1
        if [b[3] or 0,b[4],b[5],b[6],b[8]]==[e[2],e[3],e[4],e[5],e[6]] and abs(pol(b).area-e[7])<max(4,.06*e[7]):B.append(b);break
assert len(B)==len(Z['edificios']),(len(B),len(Z['edificios']))
P=[Polygon([(b[1][i]-CX,b[1][i+1]-CY) for i in range(0,len(b[1]),2)]).buffer(0) for b in B];T=STRtree(P)
def cerca(x,y,d=9):
    p=Point(x,y);I=[(P[i].distance(p),i) for i in T.query(p.buffer(d))];return [int(i) for q,i in sorted(I) if q<d]
pl=[0]*len(Z['edificios']);dd=[99]*len(pl);n=0
for f in csv.DictReader(open(f'/root/w/plantas/plantas_{z}.csv')):
    v=int(float(f['plantas_predominante'] or 0) or float(f['plantas_sobre'] or 0));a=float(f['huella_m2'] or 0)
    if not v:continue
    x,y=xy(float(f['lon']),float(f['lat']));r=max(6,math.sqrt(a/math.pi)*1.1)
    for i in cerca(x,y,r):
        d=P[i].centroid.distance(Point(x,y))/r
        if d<1.2 and d<dd[i] and P[i].area<a*1.35+15:pl[i]=v;dd[i]=d
print(z,'plantas en',sum(v>0 for v in pl),'de',len(pl))
fa={}
if z in('santacruz',):
    for f in csv.DictReader(open('/root/w/plantas/fachadas_miranda.csv')):
        x,y=xy(float(f['lon']),float(f['lat']));I=cerca(x,y,5)
        if not I:print('sin edificio',f['refcat']);continue
        b=f['balcones'].lower();o=dict(c=f['color_pared'],m=f['color_carpinteria'] or None,z=f['color_zocalo'] or None,b=0 if b in('','no') else 3 if 'madera' in b else 2 if 'reja' in b else 1,v=int(f['plantas_visibles'] or 0),t=f['cubierta'],r=f['refcat'])
        fa[I[0]]=o
    # los demás cuerpos de la misma casa llevan el mismo color
    for i,o in list(fa.items()):
        for j in cerca(P[i].centroid.x,P[i].centroid.y,9):
            if j not in fa and P[j].distance(P[i])<.3 and B[j][4]==B[i][4]:fa[j]=dict(o)
    print(len(fa),'cuerpos con fachada descrita')
# ---------- muros
q=.5;N=3200;tr=Transformer.from_crs(4326,4083,always_xy=True);fs=[rasterio.open(f) for f in sorted(glob.glob(C['wd']+'MDS_*.tif'))];A,t=merge(fs);A=A[0].astype(np.float32);A[A==0]=np.nan;A*=.1
def alt(x,y):
    x,y=np.asarray(x,float),np.asarray(y,float);e,n=tr.transform(O[0]+(x+CX)/(K*c0),O[1]+(y+CY)/K);c=((e-t.c)/t.a).astype(int);r=((t.f-n)/-t.e).astype(int);ok=(c>=0)&(r>=0)&(r<A.shape[0])&(c<A.shape[1]);o=np.full(x.shape,np.nan);o[ok]=A[r[ok],c[ok]];return o
I=Image.new('L',(N,N));d=ImageDraw.Draw(I)
for p in P:
    for g in getattr(p,'geoms',[p]):
        if g.is_empty:continue
        d.polygon([((x+R)/q-.5,(R-y)/q-.5) for x,y in g.exterior.coords],fill=1)
esb=np.array(I)>0;S=np.asarray(Image.open(G+'suelo_clases.webp').convert('RGB'));cal=S[...,0]>128;pea=S[...,1]>128
foto=np.asarray(Image.open(f'/root/w/out/{z}_orto.jpg').resize((N,N))).astype(float);ver=nd.uniform_filter(((2*foto[...,1]-foto[...,0]-foto[...,2])/(foto.sum(2)+1)>.035).astype(np.float32),3)
en=lambda M,x,y:M[np.clip(((R-np.asarray(y))/q).astype(int),0,N-1),np.clip(((np.asarray(x)+R)/q).astype(int),0,N-1)]
W=[];usa={}
for f in json.load(gzip.open(G+'osm.geojson.gz'))['features']:
    p=f['properties'];h=p.get('highway')
    if f['geometry']['type']!='LineString' or h not in('residential','tertiary','secondary','primary','unclassified','living_street') or p.get('tunnel') in('yes','building_passage') or p.get('bridge')=='yes':continue
    L=[xy(*c) for c in f['geometry']['coordinates']];X=[];s=.5
    for (x0,y0),(x1,y1) in zip(L,L[1:]):
        l=math.hypot(x1-x0,y1-y0)
        if l<.01:continue
        while s<l:X.append((x0+(x1-x0)*s/l,y0+(y1-y0)*s/l,(x1-x0)/l,(y1-y0)/l));s+=1.
        s-=l
    X=[u for u in X if max(abs(u[0]),abs(u[1]))<R-20]
    if len(X)<6:continue
    X=np.array(X);D=np.arange(0,17,.25)
    for lado in(1,-1):
        nx,ny=-X[:,3]*lado,X[:,2]*lado;x=X[:,0,None]+nx[:,None]*D;y=X[:,1,None]+ny[:,None]*D;c=en(cal,x,y);e=en(esb,x,y);pe=en(pea,x,y);a=alt(x,y);g=en(ver,x,y);m=np.full(len(X),np.nan);H=m.copy();V=m.copy()
        for i in range(len(X)):
            w=np.where(~c[i])[0]
            if not len(w) or D[w[0]]>8 or D[w[0]]<1:continue
            b=w[0];ed=np.where(e[i])[0]
            if not len(ed) or ed[0]-b<10:continue # sin casa detrás, o casa pegada a la acera
            z0=np.nanmin(a[i,b+1:b+6]) if np.isfinite(a[i,b+1:b+6]).any() else np.nan
            if z0!=z0:continue
            fin=min(ed[0]-3,b+30);k=b+1
            while k<fin:
                u=a[i,k]-z0
                if u>=.65:
                    f_=k
                    while f_<ed[0] and a[i,f_]-z0>=.5:f_+=1
                    # un coche: entre 1,2 y 3 m de ancho, menos de 2,3 m de alto y otra vez suelo detrás
                    if 5<=f_-k<=12 and np.nanmax(a[i,k:f_])-z0<2.3 and f_+2<ed[0] and np.nanmedian(a[i,f_:f_+5])-z0<.45:k=f_+1;continue
                    if pe[i,k] or k<b+3:break
                    v=np.nanmax(a[i,k:k+3])-z0
                    if v<3.2 and D[k]-D[b]>.8:m[i]=D[k];H[i]=v;V[i]=g[i,k:k+5].mean()
                    break
                k+=1
        if np.isfinite(m).sum()<4:continue
        # se queda lo que es continuo a lo largo de la calle
        M=np.array([np.nanmedian(m[max(0,i-4):i+5]) if np.isfinite(m[max(0,i-4):i+5]).sum()>=4 else np.nan for i in range(len(m))]);ok=np.isfinite(m)&(np.abs(m-M)<.8)
        # delante de las casas descritas con foto, casi todas con muro, se completa la línea donde el LiDAR no lo resuelve
        if fa and ok.sum()>6:
            J=np.where(ok)[0]
            for i in range(len(m)):
                if ok[i] or np.abs(J-i).min()>28:continue
                q_=cerca(X[i,0]+nx[i]*(np.interp(i,J,m[J])+6),X[i,1]+ny[i]*(np.interp(i,J,m[J])+6),7)
                if q_ and q_[0] in fa:m[i]=np.interp(i,J,m[J]);H[i]=1.8;V[i]=float((i//9)%2);ok[i]=True
        i=0;q_=None
        while i<len(m):
            if not ok[i]:i+=1;continue
            j=i;u=i
            while u+1<len(m) and u-j<5:
                u+=1
                if ok[u] and abs(m[u]-m[j])<.9:j=u
            if j-i>=(3 if fa and q_ and q_[0] in fa else 6):
                for a0 in range(i,j,4):
                    a1=min(j,a0+4)
                    if a1-a0<1:break
                    J=[t_ for t_ in range(a0,a1+1) if ok[t_]]
                    if len(J)<2:continue
                    dm=[np.nanmedian([m[t_] for t_ in range(max(i,k-2),min(j,k+2)+1) if ok[t_]]) if any(ok[max(i,k-2):min(j,k+2)+1]) else np.nan for k in(a0,a1)]
                    if any(v!=v for v in dm):continue
                    p0,p1=[(X[k,0]+nx[k]*v,X[k,1]+ny[k]*v) for k,v in zip((a0,a1),dm)];cel=(round((p0[0]+p1[0])/4),round((p0[1]+p1[1])/4))
                    if cel in usa or en(cal,[p0[0],p1[0]],[p0[1],p1[1]]).any() or math.hypot(p1[0]-p0[0],p1[1]-p0[1])>8:continue
                    usa[cel]=1;cx,cy=(p0[0]+p1[0])/2+nx[a0]*7,(p0[1]+p1[1])/2+ny[a0]*7;q_=cerca(cx,cy,12)
                    W.append([round(float(v),1) for v in(*p0,*p1,np.median([H[k] for k in J]))]+[int(np.median([V[k] for k in J])>.45),q_[0] if q_ else -1])
            i=j+1
print(len(W),'tramos de muro;',round(sum(math.hypot(w[2]-w[0],w[3]-w[1]) for w in W)),'m')
json.dump(dict(plantas=pl,fachadas=fa,muros=W),open(G+'calle.json','w'),separators=(',',':'))
