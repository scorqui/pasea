#!/usr/bin/env python3
"""Prepara el paquete de datos de una zona para «Pasea tu clima» v8 (PENSARes).
Uso: python3 prepara_zona.py config.json salida.json
Lee los datos ya publicados del Gemelo Digital (edificios, LiDAR, MDT25, OSM, usos, indicadores por sección)
y, si están, los recortes del WD Elements (superficie 0,5 m y LiDAR 2023 clasificado)."""
import sys,json,gzip,base64,math,os,time
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from scipy.spatial import Delaunay
from numba import njit,prange
from pyproj import Transformer
from shapely.geometry import Polygon,Point,box
from shapely import contains_xy
cfg=json.load(open(sys.argv[1]));D=cfg['datos'];t0=time.time()
O=cfg['origen_lonlat'];CX,CY=cfg['centro'];R=cfg['radio'];P=float(cfg['paso']);W=H=int(2*R/P)
X0,Y1=CX-R,CY+R
x=X0+(np.arange(W)+.5)*P;y=Y1-(np.arange(H)+.5)*P;X,Y=np.meshgrid(x,y)
log=lambda *a:print(f'[{time.time()-t0:5.1f}s]',*a,flush=True)
T=json.load(open(D+'terreno.json'));TZ=np.fromfile(D+'terreno.bin','<i2').reshape(T['ny'],T['nx'])*T['escala']
def zT(a,b):return nd.map_coordinates(TZ,[(np.asarray(b)-T['n0'])/T['paso'],(np.asarray(a)-T['e0'])/T['paso']],order=1,mode='nearest')
c0=math.cos(math.radians(O[1]));K=6378137*math.pi/180 # misma proyección local que el gemelo
def lonlat(a,b):return O[0]+np.asarray(a)/(K*c0),O[1]+np.asarray(b)/K
ERR=(111320/K-1)*R*2 # diferencia con la constante de la v7
# ---------- edificios
E=json.load(open(D+'edificios.json'))['edificios'];U=json.load(open(D+'usos3d.json'))
def ring(r):return [(r[i],r[i+1]) for i in range(0,len(r),2)]
B=[]
vsec={}
for k,b in enumerate(E):
    vsec[b[0]]=vsec.get(b[0],0)+(b[3] or 0)
    r=b[1];cx=sum(r[::2])/(len(r)//2);cy=sum(r[1::2])/(len(r)//2)
    if abs(cx-CX)<R-6 and abs(cy-CY)<R-6:B.append((k,b))
for x_,y_,r_,alt_ in cfg.get('une',[]): # edificio que el gemelo trae partido y sin su cuerpo principal: contorno que abarca las partes
    from shapely.geometry import MultiPoint
    I_=[(k,b) for k,b in B if math.hypot(sum(b[1][::2])/(len(b[1])//2)-CX-x_,sum(b[1][1::2])/(len(b[1])//2)-CY-y_)<r_ and b[2]==alt_];h_=MultiPoint([(b[1][i],b[1][i+1]) for k,b in I_ for i in range(0,len(b[1]),2)]).convex_hull;k,b=I_[0];b=list(b);b[1]=[v for q_ in list(h_.exterior.coords)[:-1] for v in q_];b[13]=None;B=[q_ for q_ in B if q_ not in I_]+[(k,b)]
log(len(B),'edificios')
S=1 if P<=1 else 2
im=Image.new('I',(W*S,H*S),0);dr=ImageDraw.Draw(im);px=lambda p:[((a-X0)/P*S-.5,(Y1-c)/P*S-.5) for a,c in p]
for n,(k,b) in enumerate(B):
    dr.polygon(px(ring(b[1])),fill=n+1)
    for h in b[13] or []:dr.polygon(px(ring(h)),fill=0)
idb=np.array(im)[S//2::S,S//2::S] if S>1 else np.array(im)
esb=idb>0
# ---------- superficie
def lidar2():
    hh=np.full((H,W),np.nan);I=json.load(open(D+'lidar/indice.json'));Q=2.0
    a0,b0=math.floor(X0/1000),math.floor((Y1-2*R)/1000)
    na,nb=math.floor((X0+2*R-1)/1000)-a0+1,math.floor((Y1-1)/1000)-b0+1
    M=np.zeros((nb*500,na*500),np.uint8)
    for i in range(na):
        for j in range(nb):
            f=f'{D}lidar/t_{a0+i}_{b0+j}.png'
            if os.path.exists(f):M[(nb-1-j)*500:(nb-j)*500,i*500:(i+1)*500]=np.array(Image.open(f).convert('L'))
    v=M.astype(float);h=np.where(v<57,-20-2*(57-v),np.where(v<=217,(v-97)/2,60+2*(v-217)));h[M<2]=0
    top=(b0+nb)*1000
    return nd.map_coordinates(h,[(top-Y)/Q-.5,(X-a0*1000)/Q-.5],order=1)+zT(X,Y)
# ---------- cubierta del suelo
osm=json.load(open(D+'osm3d.json'));CAT=osm['meta']['categorias']
im=Image.new('L',(W,H),0);dr=ImageDraw.Draw(im);S=1;orden=['parque','calzada','acera','peatonal','agua','piscina'];cod={'parque':4,'calzada':1,'acera':2,'peatonal':2,'agua':5,'piscina':5}
bb=(X0,Y1-2*R,X0+2*R,Y1)
calle=Image.new('L',(W,H),0);dc=ImageDraw.Draw(calle)
def pinta(I,d,p,v):
    if len(p)==2:d.polygon(px(ring(p[1])),fill=v);return
    q=px(ring(p[1]));a=max(0,int(min(t[0] for t in q)));b=max(0,int(min(t[1] for t in q)));c=min(W,int(max(t[0] for t in q))+2);e=min(H,int(max(t[1] for t in q))+2)
    if c<=a or e<=b:return
    m=Image.new('L',(c-a,e-b),0);k=ImageDraw.Draw(m);f=lambda r:[(u-a,w-b) for u,w in px(ring(r))];k.polygon(f(p[1]),fill=1)
    for h_ in p[2:]:k.polygon(f(h_),fill=0)
    I.paste(v,(a,b),m.point(lambda t:255*t))
for c in orden:
    for p in osm['poligonos']:
        if CAT[p[0]]!=c:continue
        r=p[1]
        if max(r[::2])<bb[0] or min(r[::2])>bb[2] or max(r[1::2])<bb[1] or min(r[1::2])>bb[3]:continue
        pinta(im,dr,p,cod[c])
        if c in('calzada','acera','peatonal'):pinta(calle,dc,p,1)
cls=np.array(im);calle=np.array(calle)>0
orto=Image.open(cfg['orto']).convert('RGB');oa=np.asarray(orto.resize((W,H),Image.BOX)).astype(float)
g=(2*oa[...,1]-oa[...,0]-oa[...,2])/(oa.sum(2)+1);verde=nd.uniform_filter(g,max(1,int(3/P)))>.035
cls[(cls==0)&verde]=3;cls[esb]=9
# ---------- alturas
wd=cfg.get('wd');fuente='PNOA-LiDAR 2.ª cobertura, 2 m (IGN-CNIG, 2015-2017)'
if wd:
    import rasterio
    from rasterio.merge import merge
    tr=Transformer.from_crs(4326,4083,always_xy=True);UE,UN=tr.transform(*lonlat(X,Y))
    def lee(pat,esc,nodata=0,order=1):
        import glob
        fs=[rasterio.open(f) for f in sorted(glob.glob(wd+pat))];A,t=merge(fs);A=A[0].astype(np.float32);bad=A==nodata;A*=esc;A[bad]=np.nan
        if order==1 and bad.any():A=np.where(bad,np.nan,A)
        r=(t.f-UN)/-t.e-.5;c=(UE-t.c)/t.a-.5
        o=nd.map_coordinates(np.nan_to_num(A),[r,c],order=order,mode='nearest');m=nd.map_coordinates(bad.astype(np.float32),[r,c],order=order,mode='nearest')>.01
        o[m]=np.nan;return o
    dsm=lee('MDS_*.tif',.1);vegm=np.nan_to_num(lee('VEG.tif',.1,order=0))
    fuente=cfg['fuente_superficie'];m25=nd.gaussian_filter(nd.map_coordinates(TZ,[(Y-T['n0'])/T['paso'],(X-T['e0'])/T['paso']],order=3,mode='nearest'),6)
    # mar: superficie casi a cota 0 junto a terreno a cota 0, en manchas grandes
    dsm=np.where(np.isnan(dsm)&(m25<3),0,dsm);mar=(nd.median_filter(dsm,5)<cfg.get('cota_mar',.8))&(m25<3)&~esb&~calle
    mar=nd.binary_closing(np.pad(mar,8,mode='edge'),iterations=4)[8:-8,8:-8]&~esb&~calle;lb_,nb_=nd.label(mar);mar=(nd.sum(mar,lb_,range(nb_+1))>4000)[lb_]&mar;mar=nd.binary_fill_holes(mar)&~esb&~calle # los barcos cuentan como mar
    for a_,b_,c_,d_ in cfg.get('mar_extra',[]):mar|=(X-CX>a_)&(X-CX<c_)&(Y-CY>b_)&(Y-CY<d_)&(nd.median_filter(dsm,5)<3.5)&~esb&~calle
    cls[mar]=7
    # suelo: calles del OSM sin árbol encima (mínimos locales), y MDT25 corregido en el resto
    ok=(cls!=9)&(vegm<1)&~nd.binary_dilation(esb,iterations=1)
    d=dsm-m25;ok&=np.abs(d)<9
    low=nd.percentile_filter(np.where(ok,d,99),12,size=9);low[low>50]=np.nan
    firme=calle&ok&~np.isnan(low);otros=ok&~calle&~np.isnan(low)&(d-nd.minimum_filter(np.where(ok,d,99),15)<.5)
    v=np.nan_to_num(low)
    def rellena(w,sgs):
        ac=np.zeros_like(v);pe=np.zeros_like(v)
        for sg in sgs:
            a_=nd.gaussian_filter(w*v,sg,truncate=3);b_=nd.gaussian_filter(w,sg,truncate=3);c_=np.clip(b_/.08,0,1)*(1-pe);ac+=c_*a_/np.maximum(b_,1e-6);pe+=c_
        return ac/np.maximum(pe,1e-6)
    w=np.where(firme,1.,np.where(otros,.15,0));corr=rellena(w,(12,50))
    gy_,gx_=np.gradient(m25,P);cu=1+10*np.hypot(gx_,gy_) # en ladera se admite más desnivel
    for lim,li2,sgs in((1.,.8,(8,40)),(.5,.5,(5,14,40)),(.35,.35,(2.5,8,24,50))): # descarta coches, copas y aleros que quedan por encima del suelo
        w=np.where((v-corr>lim*cu)|(corr-v>li2*cu),0,w);corr=rellena(w,sgs)
    dtm=m25+corr;dtm=np.where(mar,0,dtm);dsm=np.where(mar,0,dsm)
else:
    dsm=lidar2();h=dsm-zT(X,Y)
    ab=np.where(esb,np.nan,h);n=int(26/P)|1
    low=nd.percentile_filter(np.where(esb,99,h),20,size=int(14/P)|1,)
    low=np.where(low>40,np.nan,low);m=np.isnan(low);i=nd.distance_transform_edt(m,return_distances=False,return_indices=True);low=low[tuple(i)]
    low=np.minimum(low,nd.percentile_filter(low,30,size=int(30/P)|1));dtm=nd.gaussian_filter(low,6/P)+zT(X,Y)
dtm=np.maximum(np.nan_to_num(dtm),0);dsm=np.where(np.isnan(dsm),dtm,dsm);h=np.clip(dsm-dtm,0,63)
log('superficie; cota',dtm.min().round(1),dtm.max().round(1))
# ---------- arbolado: lo que sobresale del suelo, fuera de los edificios y es vegetación
borde=nd.binary_dilation(esb,iterations=max(1,int(round(1/P))))
masc=nd.binary_dilation(verde,iterations=1)
if wd:masc|=nd.binary_dilation(vegm>1.8,iterations=1)
hv=nd.median_filter(h,3) if P<=1 else h
chm=np.where(~borde&(hv>2.5)&masc,hv,0)
if wd: # torres que asoman fuera de su huella y tendidos eléctricos: no son árboles
    Hb=nd.percentile_filter(np.where(esb,h,0),95,size=int(13/P)|1);junto=nd.binary_dilation(esb,iterations=int(6/P))
    chm[junto&(Hb>=12)&(hv>.5*Hb)&~verde]=0
    for x_,y_,r_,*q_ in cfg.get('no_arbol',[]):chm[(np.hypot(X-CX-x_,Y-CY-y_)<r_)&(chm>(q_[0] if q_ else 14))]=0 # focos y torres eléctricas vistos en la ortofoto
    H2=nd.maximum_filter(np.where(esb,h,0),size=int(29/P)|1);chm[(hv>24)&(H2>.65*hv)]=0
    la_,na_=nd.label(chm>24)
    if na_:q_=nd.mean(verde,la_,range(na_+1));chm[(la_>0)&(q_[la_]<.25)]=0
    if cfg.get('filtro_gris'): # zonas nuevas: lo alto sin verde en la foto y con tono claro es construcción, maquinaria o barco
        ver_=nd.uniform_filter((g>.035).astype(np.float32),9);lum_=nd.uniform_filter(oa.mean(2),5);lg_,ng_=nd.label(chm>6)
        if ng_:
            fv=nd.mean(ver_,lg_,range(ng_+1));fl=nd.mean(lum_,lg_,range(ng_+1));chm[(lg_>0)&(fv[lg_]<.12)&(fl[lg_]>62)]=0
        chm[(chm>8)&(ver_<.06)&(lum_>62)]=0
    alto=chm>18;chm[alto&~nd.binary_opening(alto,nd.iterate_structure(nd.generate_binary_structure(2,1),int(2/P)))]=0
ab=nd.binary_opening(chm>0,np.ones((3,3) if P<=1 else (2,2)));lab,n=nd.label(ab);sz=nd.sum(ab,lab,range(n+1));chm[(~ab)|(sz[lab]*P*P<4)]=0
sm=nd.gaussian_filter(chm,1.0/P)
rad=np.clip((1.2+.16*sm)/P,1,None);mx=np.zeros_like(ab)
for q in np.unique(np.round(rad).astype(int)):
    s=int(q);yy,xx=np.ogrid[-s:s+1,-s:s+1];mx|=(np.round(rad).astype(int)==s)&(sm==nd.maximum_filter(sm,footprint=(yy*yy+xx*xx<=s*s+.1)))
pk=np.argwhere(mx&(sm>1.5)&(chm>0))
tr_=[]
if len(pk):
    mk=np.zeros((H,W),int);mk[tuple(pk.T)]=np.arange(1,len(pk)+1)
    i=nd.distance_transform_edt(mk==0,return_distances=False,return_indices=True);own=mk[tuple(i)];own[chm<=0]=0
    A=nd.sum(chm>0,own,range(1,len(pk)+1))*P*P;Hm=nd.maximum(chm,own,range(1,len(pk)+1))
    for (r,c),a,hh in zip(pk,A,Hm):
        rr=min(max(1.,math.sqrt(a/math.pi)*1.12),.55*hh+1.2,9)
        tr_.append([round(float(X[r,c]-CX),1),round(float(Y[r,c]-CY),1),round(float(hh),1),round(rr,1)])
log(len(tr_),'árboles; copa',round(float((chm>0).mean()*100),1),'%')
# obstáculos para el sol: edificios (superficie medida) y copas
hb=np.where(esb,h,0)
for n in np.unique(idb[idb>0]):pass
alt=np.array([0]+[b[2] or 3 for k,b in B]);falta=esb&(h<1.5);hb[falta]=alt[idb[falta]]
obs=np.maximum(hb,chm);opaco=dtm+np.where(chm>hb,0,hb);copa=dtm+chm
# ---------- cielo visible
@njit(parallel=True,fastmath=True)
def svf(zg,zb,zc,P,na,dmax,tau):
    H,W=zg.shape;o=np.zeros((H,W),np.float32)
    ds=[];d=P
    while d<dmax:ds.append(d);d*=1.12 if d>8 else 1; d+=P*(d<=8)
    ds=np.array(ds)
    for j in prange(H):
        for i in range(W):
            z=zg[j,i]+1.1;s=0.
            for a in range(na):
                th=2*np.pi*(a+.5)/na;ux=np.sin(th);uy=-np.cos(th);mb=0.;mc=0.
                for d in ds:
                    c=int(i+ux*d/P+.5);r=int(j+uy*d/P+.5)
                    if c<0 or r<0 or c>=W or r>=H:break
                    t=(zb[r,c]-z)/d
                    if t>mb:mb=t
                    t=(zc[r,c]-z)/d
                    if t>mc:mc=t
                cb=1/(1+mb*mb);cc=1/(1+max(mb,mc)**2)
                s+=cc+(cb-cc)*tau
            o[j,i]=s/na
    return o
V=svf(dtm.astype(np.float32),opaco.astype(np.float32),copa.astype(np.float32),P,32,180.,.03);V[esb]=np.nan
log('SVF calles mediana',np.nanmedian(V[calle&~esb]).round(3))
# ---------- horizonte lejano (relieve a más de R)
hor=[];z0=float(np.median(dtm))
for a in range(72):
    th=math.radians(a*5);d=np.arange(R,9000,25.);xx=CX+np.sin(th)*d;yy=CY+np.cos(th)*d
    ok=(xx>T['e0'])&(xx<T['e0']+25*(T['nx']-1))&(yy>T['n0'])&(yy<T['n0']+25*(T['ny']-1))
    hor.append(round(max(0,math.degrees(math.atan(np.max((zT(xx[ok],yy[ok])-z0)/d[ok])))) if ok.any() else 0,1))
# ---------- secciones
DJ=json.load(open(D+'datos.json'));sec={s['CUSEC']:s for s in DJ['secciones']};nom=json.load(open(D+'nombres.json'))
t2=Transformer.from_crs(32628,4326,always_xy=True)
def loc(p):a=t2.transform(*p);return((a[0]-O[0])*K*c0,(a[1]-O[1])*K)
Z=box(*bb);SEC=[];G=[]
import collections
usa=collections.Counter(b[0] for k,b in B)
polis={k:Polygon([loc(p) for p in s['anillos'][0]]).buffer(0) for k,s in sec.items() if k[:5] in cfg['municipios']}
votos=collections.defaultdict(collections.Counter)
for k,b in B:
    r=b[1];p=Point(sum(r[::2])/(len(r)//2),sum(r[1::2])/(len(r)//2))
    for q,po in polis.items():
        if po.contains(p):votos[b[0]][q]+=1;break
mapa={i:v.most_common(1)[0][0] for i,v in votos.items()}
campos=cfg['campos_seccion'];cus=sorted(set(mapa.values()));si={c:i for i,c in enumerate(cus)}
secz=Image.new('L',(W,H),0);ds_=ImageDraw.Draw(secz)
for c in cus:
    s=sec[c];q=polis[c].intersection(Z);gs=[q] if q.geom_type=='Polygon' else list(getattr(q,'geoms',[]))
    d={k:(round(s[k],3) if isinstance(s.get(k),float) else s.get(k)) for k in campos};d['cusec']=c;d['zona']=(nom.get(c) or {}).get('zona');d['an']=[[round(v,0) for p in g_.exterior.coords for v in(p[0]-CX,p[1]-CY)] for g_ in gs if g_.geom_type=='Polygon']
    SEC.append(d)
    for g_ in gs:
        if g_.geom_type=='Polygon':ds_.polygon(px(list(g_.exterior.coords)),fill=si[c]+1)
secz=np.array(secz)
# percentil del índice dentro de Canarias
vals=np.sort([s['compuesto_geo_HIS_24'] for s in DJ['secciones'] if s.get('compuesto_geo_HIS_24') is not None])
for s in SEC:
    if s.get('compuesto_geo_HIS_24') is not None:s['pct_can']=round(float(np.searchsorted(vals,s['compuesto_geo_HIS_24'])/len(vals)*100))
# ---------- edificios con tejado medido
ED=[];VX=[];IX=[];nv=0;hs=nd.median_filter(np.where(esb,h,np.nan_to_num(h)),3 if P<=1 else 1)+0
top=dtm+np.where(falta,hb,hs)
paso=cfg.get('paso_tejado',2.0)
def dens(r,s):
    o=[]
    for (a,b),(c,d) in zip(r,r[1:]+r[:1]):
        n=max(1,int(math.hypot(c-a,d-b)/s));o+=[(a+(c-a)*i/n,b+(d-b)*i/n) for i in range(n)]
    return o
fila=lambda a,b:(np.clip(((Y1-np.asarray(b))/P).astype(int),0,H-1),np.clip(((np.asarray(a)-X0)/P).astype(int),0,W-1))
bot=0
for n,(k,b) in enumerate(B):
    r=ring(b[1]);r=r[:-1] if r[0]==r[-1] else r
    try:
        po=Polygon(r,[ring(q) for q in (b[13] or []) if len(q)>=6])
        if not po.is_valid:po=po.buffer(0)
        if po.geom_type!='Polygon' or po.area<4:continue
    except Exception:continue
    import shapely
    po=shapely.geometry.polygon.orient(po.simplify(.12))
    if po.geom_type!='Polygon' or po.is_empty:continue
    cel=idb==0
    x0,y0,x1,y1=po.bounds;j0,i0=fila([x0],[y1]);j1,i1=fila([x1],[y0]);sl=(slice(j0[0],j1[0]+1),slice(i0[0],i1[0]+1))
    m=idb[sl]==n+1;H0=b[2] or 3.
    if m.sum()*P*P>12:
        z=top[sl];zz=z[m];zg=float(np.percentile(dtm[sl][m],10));med=float(np.median(zz));fia=(med-zg)>1.8
    else:fia=False;zg=float(dtm[fila([po.centroid.x],[po.centroid.y])][0])
    anillos=[list(po.exterior.coords)[:-1]]+[list(q.coords)[:-1] for q in po.interiors]
    bor=[]
    segs=[]
    for a in anillos:
        d=dens([tuple(p) for p in a],3.);segs.append((len(bor),len(d)));bor+=d
    bor=np.array(bor)
    ins=np.zeros((0,2))
    if fia:
        gx,gy=np.meshgrid(np.arange(x0+paso/2,x1,paso),np.arange(y0+paso/2,y1,paso));q=np.c_[gx.ravel(),gy.ravel()]
        ii=po.buffer(-.9)
        if len(q) and not ii.is_empty:ins=q[contains_xy(ii,q[:,0],q[:,1])]
        me=nd.binary_erosion(m,iterations=max(1,int(1/P)));me=me if me.sum()>.35*m.sum() else m;sup=np.where(me,z,np.nan);mm=np.isnan(sup);idx=nd.distance_transform_edt(mm,return_distances=False,return_indices=True);sup=sup[tuple(idx)]
        lo,hi=np.percentile(zz,[3,97]);sup=np.clip(sup,lo,hi)
        if P<=1 and min(sup.shape)>5:sup=nd.gaussian_filter(nd.median_filter(sup,5,mode='nearest'),.6,mode='nearest')
        def zz_(p):
            u=np.clip((Y1-p[:,1])/P-.5-j0[0],0,sup.shape[0]-1);v=np.clip((p[:,0]-X0)/P-.5-i0[0],0,sup.shape[1]-1);return nd.map_coordinates(sup,[u,v],order=1,mode='nearest')
        zb=zz_(bor);zi=zz_(ins) if len(ins) else np.zeros(0)
        if np.percentile(zz,90)-np.percentile(zz,10)<.7: # cubierta plana: sin ruido
            zb[:]=med;zi=np.zeros(0);ins=np.zeros((0,2))
    else:zb=np.full(len(bor),zg+H0);zi=np.zeros(0);med=zg+H0
    pt=np.r_[bor,ins];zp=np.r_[zb,zi]
    try:tri=Delaunay(pt).simplices
    except Exception:continue
    ce=pt[tri].mean(1);tri=tri[contains_xy(po,ce[:,0],ce[:,1])]
    a2=(pt[tri[:,1],0]-pt[tri[:,0],0])*(pt[tri[:,2],1]-pt[tri[:,0],1])-(pt[tri[:,2],0]-pt[tri[:,0],0])*(pt[tri[:,1],1]-pt[tri[:,0],1])
    tri=np.where((a2<0)[:,None],tri[:,[0,2,1]],tri)
    if len(tri)==0:continue
    sc=mapa.get(b[0]);s=sec.get(sc) if sc else None;viv=b[3] or 0
    pob=(s['pob16_2024']*viv/vsec[b[0]]) if s and vsec[b[0]] and s.get('pob16_2024') else 0
    ED.append([si.get(sc,-1),round(med-zg,1),viv,b[4],b[5],b[6],b[8],round(po.area),round(pob,1),U['u'][k],nv,len(pt),len(IX)//3,len(tri),round(zg*10),[[s0,l] for s0,l in segs],U['n'].get(str(k),''),1 if fia else 0]);bot+=fia
    VX+=np.round(np.c_[(pt-[CX,CY])*10,zp*10]).astype(int).ravel().tolist();IX+=tri.ravel().tolist();nv+=len(pt)
log(len(ED),'edificios,',bot,'con cubierta medida;',nv,'vértices de tejado,',len(IX)//3,'triángulos')
# ---------- equipamientos
eq=[]
for (k,b),e in zip(B,B):
    u=U['u'][k];nn=U['n'].get(str(k))
    if u in 'esa' and nn and nn not in [q[2] for q in eq]:r=b[1];eq.append([round(sum(r[::2])/(len(r)//2)-CX),round(sum(r[1::2])/(len(r)//2)-CY),nn,u])
rot=osm.get('calles',{});rr=rot.get('rotulos',[]);CALLES=[[rot['nombres'][rr[q]].split(' (')[0],round(rr[q+1]-CX),round(rr[q+2]-CY)] for q in range(0,len(rr),4) if abs(rr[q+1]-CX)<R and abs(rr[q+2]-CY)<R]
z16=lambda a:base64.b64encode(gzip.compress(np.ascontiguousarray(a).tobytes(),9)).decode()
zd=lambda a:z16(np.diff(np.asarray(a),axis=-1,prepend=np.zeros_like(np.asarray(a)[...,:1]))) # diferencias: comprime mejor
P2=max(2,round(2/P)) if P<2 else 1
g2=nd.zoom(dtm,1,order=1)
pesos=calle&~esb&(cls!=5)&(cls!=7)
out=dict(id=cfg['id'],nombre=cfg['nombre'],lat=float(lonlat(CX,CY)[1]),lon=float(lonlat(CX,CY)[0]),origen=O,centro=[CX,CY],radio=R,P=P,W=W,H=H,z0=z0,horizonte=hor,fuente_superficie=fuente,
 suelo=zd(np.round(dtm*20).astype('<u2') if dtm.max()<3200 else np.round(dtm*10).astype('<u2')),esc_suelo=.05 if dtm.max()<3200 else .1,
 hb=z16(np.round(hb*4).astype(np.uint8)),hc=z16(np.round(np.where(chm>hb,chm,0)*4).astype(np.uint8)),cls=z16(cls.astype(np.uint8)),calle=z16(pesos.astype(np.uint8)),svf=zd(np.round(np.nan_to_num(V)*100).astype(np.uint8)),sec=z16(secz.astype(np.uint8)),
 arboles=tr_,secciones=SEC,edificios=ED,vx=zd(np.array(VX,'<i2').reshape(-1,3).T),ix=zd(np.array(IX,'<u2').reshape(-1,3).T),equip=eq,calles=CALLES,clima=cfg['clima'],bbox_ll=[*map(float,lonlat(X0,Y1-2*R)),*map(float,lonlat(X0+2*R,Y1))],wms=cfg.get('wms'))
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':'))
log('listo',round(os.path.getsize(sys.argv[2])/1e6,2),'MB; const. dif',round(ERR,2),'m')
# mapa de control
q=np.zeros((H,W,3),np.uint8);q[...]=np.clip(oa*.6,0,255);q[calle&~esb]=(230,220,180);q[chm>0]=(40,150,60);q[cls==7]=(30,70,140);q[esb]=(170,90,70);Image.fromarray(q).save(sys.argv[2].replace('.json','_control.png'))
Image.fromarray((np.nan_to_num(V)*255).astype(np.uint8)).save(sys.argv[2].replace('.json','_svf.png'))
