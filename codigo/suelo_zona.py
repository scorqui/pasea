#!/usr/bin/env python3
"""Suelo fino de una zona (uso: suelo_zona.py zona): ortofoto de 25 cm con las sombras de las calles aclaradas, distancias a bordillo y a zona peatonal,
y marcas viales a partir de OpenStreetMap. Salida en g/: suelo_foto.jpg, suelo_clases.webp, marcas.json, tonos.json"""
import sys,json,gzip,base64,math,numpy as np,scipy.ndimage as nd
from PIL import Image,ImageDraw
z=sys.argv[1];G=f'/root/w/g/{z}/';Z=json.load(open(f'/root/w/zp/{z}.json'));O=Z['origen'];CX,CY=Z['centro'];R=800;q=.5;N=3200;K=6378137*math.pi/180;c0=math.cos(math.radians(O[1]))
import os;HAY=os.path.exists(G+'osm.geojson.gz');F=json.load(gzip.open(G+'osm.geojson.gz'))['features'] if HAY else [];xy=lambda p:((p[0]-O[0])*K*c0-CX,(p[1]-O[1])*K-CY)
px=lambda P:[((x+R)/q-.5,(R-y)/q-.5) for x,y in P]
dec=lambda k:np.frombuffer(gzip.decompress(base64.b64decode(Z[k])),np.uint8).reshape(1600,1600)
hc=dec('hc');up=lambda a,n:np.repeat(np.repeat(a,n,0),n,1)
# edificios
I=Image.new('L',(N,N));d=ImageDraw.Draw(I)
for b in json.load(open(json.load(open(f'/root/w/py/{z}.json'))['datos'].rstrip('/')+'/edificios.json'))['edificios']:
    r=b[1]
    if abs(r[0]-CX)>R+60 or abs(r[1]-CY)>R+60:continue
    f=lambda r:px([(r[i]-CX,r[i+1]-CY) for i in range(0,len(r),2)])
    d.polygon(f(r),fill=1)
    for h in b[13] or []:d.polygon(f(h),fill=0)
esb=np.array(I)>0;de=nd.distance_transform_edt(~esb)*q
SEM={'motorway':3.6,'motorway_link':3.4,'primary':3.3,'primary_link':3.3,'secondary':3.2,'tertiary':3.1,'tertiary_link':3.1,'residential':2.9,'unclassified':2.9,'living_street':2.8,'service':2.}
V=[];num=lambda s:float(''.join(c for c in str(s).split(';')[0] if c in '0123456789.') or 0)
for f in F:
    p=f['properties'];h=p.get('highway')
    if f['geometry']['type']!='LineString' or h not in SEM or p.get('tunnel') in('yes','building_passage') or p.get('area')=='yes':continue
    uni=p.get('oneway')=='yes' or 'motorway' in h or p.get('junction')=='roundabout';lan=int(num(p.get('lanes'))) or (1 if uni or h=='service' else 2)
    an=num(p.get('width')) or lan*SEM[h]+(1.9 if h in('residential','tertiary','unclassified') and uni else 0 if h!='service' else 1)
    V.append((h,uni,lan,min(an,16)/2,[xy(c) for c in f['geometry']['coordinates']],p))
def raya(L):
    I=Image.new('L',(N*2,N*2));d=ImageDraw.Draw(I)
    for P,w in L:
        t=[(2*a,2*b) for a,b in px(P)];w=2*w/q;d.line(t,fill=1,width=max(1,round(2*w)),joint='curve')
        for a,b in t:d.ellipse((a-w,b-w,a+w,b+w),fill=1)
    return np.array(I)[::2,::2]>0
cal=raya([(v[4],v[3]) for v in V if v[0]!='service'])|raya([(v[4],v[3]) for v in V if v[0]=='service'])
mar=up(dec('cls'),2)==7;cal&=(de>1.1)&~mar
if not HAY: # provisional: polígonos de calzada del gemelo
    def pol(cs):
        I=Image.new('L',(N,N));d=ImageDraw.Draw(I)
        for p in json.load(open(json.load(open(f'/root/w/py/{z}.json'))['datos'].rstrip('/')+'/osm3d.json'))['poligonos']:
            if p[0] in cs:
                for k,r in enumerate(p[1:]):
                    if isinstance(r,list) and len(r)>5:
                        for r in (r if isinstance(r[0],list) else [r]):d.polygon(px([(r[i]-CX,r[i+1]-CY) for i in range(0,len(r),2)]),fill=int(k==0))
        return np.array(I)>0
    PCAL,PPEA=pol({0}),pol({1,2});cal=PCAL&(de>1.1)&~mar;print('SIN OSM: provisional')
cal=nd.binary_opening(nd.binary_closing(cal,iterations=2),iterations=2)
# peatonal: polígonos y ejes peatonales hasta las fachadas
I=Image.new('L',(N,N));d=ImageDraw.Draw(I);PL=[]
for f in F:
    p=f['properties'];g=f['geometry'];h=p.get('highway')
    pol=g['coordinates'][:1] if g['type']=='Polygon' else [c[0] for c in g['coordinates']] if g['type']=='MultiPolygon' else []
    if h in('pedestrian','footway') or p.get('place')=='square':
        for r in pol:d.polygon(px([xy(c) for c in r]),fill=1)
    if g['type']=='LineString':
        if h=='pedestrian':
            if len(g['coordinates'])>3 and g['coordinates'][0]==g['coordinates'][-1]:d.polygon(px([xy(c) for c in g['coordinates']]),fill=1)
            else:PL.append(([xy(c) for c in g['coordinates']],4.2))
        elif h in('footway','steps') and p.get('footway')!='crossing' and p.get('surface') not in('ground','dirt','grass'):PL.append(([xy(c) for c in g['coordinates']],1.1))
pea=((np.array(I)>0)|raya(PL)|(PPEA if not HAY else False))&~cal&(de>0)&~mar
foto=np.asarray(Image.open(G+'foto25.png').convert('RGB'));
# en Puerto del Rosario el vuelo trae los tonos oscuros verdosos: se lleva el asfalto a gris neutro sin tocar los claros
if z=='puertorosario':foto=np.stack([np.clip(np.arange(256)*k+b,0,255).round().astype(np.uint8)[foto[...,i]] for i,(k,b) in enumerate(((.86,23.8),(1.16,-28.),(1.05,-9.)))],-1)
f5=np.asarray(Image.fromarray(foto).resize((N,N),Image.BOX)).astype(np.float32);lu=f5@np.array([.3,.59,.11],np.float32)
verde=nd.uniform_filter(((f5[...,1]>f5[...,0]*1.05)&(f5[...,1]>f5[...,2]*1.04)&(lu>42)).astype(np.float32),5)>.5
HC=up(hc,2)>0
dc=nd.distance_transform_edt(~(cal&(raya([(v[4],v[3]) for v in V if v[0]!='service']) if HAY else cal)))*q;ace=(~cal)&(~pea)&(dc<3.4)&(de>0)&~mar&~(verde&~HC);ace=nd.binary_opening(ace,iterations=1)
pea&=~(verde&~HC&(raya([(P,1.1) for P,w in PL if w<2])==0))
sd=lambda m:np.where(m,nd.distance_transform_edt(m)-.5,-(nd.distance_transform_edt(~m)-.5))*q
g8=lambda s,k=.8:np.clip(128+nd.gaussian_filter(s,k)*30,0,255).round().astype(np.uint8)
C=np.dstack([g8(sd(cal),2.6),g8(sd(pea),1.2),g8(sd(nd.binary_closing(ace|cal|pea|esb,iterations=2)))]);C[HC&~(cal|pea|ace)]=C[HC&~(cal|pea|ace)]
Image.fromarray(C).save(G+'suelo_clases.webp',lossless=True,quality=80,method=4)
# sombras de la foto, a 25 cm
via=cal|ace|pea;v4=up(via,2);noh=~up(HC,2);L=(foto@np.array([.3,.59,.11])).astype(np.float32);sel=v4&noh
q6=np.percentile(L[sel],60);u=q6*.6;S=sel&(L<u);sol=sel&(L>q6*.8)&(L<q6*1.2)
ton={}
for n,m in(('asfalto',cal),('acera',ace),('peatonal',pea)):
    m4=up(m,2)&noh;l=L[m4];a,b=np.percentile(l[l>u*1.3],[35,75]);k=m4&(L>=a)&(L<=b);ton[n]=foto[k].mean(0).round(1).tolist()
ns=foto[S].mean(0);lo=ns@[.3,.59,.11];e=nd.uniform_filter(S.astype(np.float32),21)
r=np.where(v4,np.clip((e-.2)/.35,0,1)*np.clip((u*1.3-L)/(u*.3),0,1),0)[...,None].astype(np.float32);gl=np.clip(np.sqrt((L+4)/(lo+4)),.6,1.5)[...,None]
tono=np.where(up(cal,2)[...,None],ton['asfalto'],np.where(up(pea,2)[...,None],ton['peatonal'],ton['acera'])).astype(np.float32)
# en jardines y patios, donde no hay un tono de referencia, se sube la luz de la propia foto
ab=(~v4)&(~up(esb,2))&noh;Sb=ab&(L<u);eb=nd.uniform_filter(Sb.astype(np.float32),21);rb=np.where(ab,np.clip((eb-.2)/.35,0,1)*np.clip((u*1.3-L)/(u*.3),0,1),0)[...,None].astype(np.float32)
gana=np.minimum(3.2,.72*q6/np.maximum(nd.gaussian_filter(L,6),12))[...,None];gris=L[...,None]
foto=foto*(1-rb)+np.clip(gris+(foto-gris)*.7,0,255)*np.maximum(1,gana)*rb
out=np.clip(foto*(1-r)+tono*gl*r,0,255).astype(np.uint8);Image.fromarray(out).save(G+'suelo_foto.jpg',quality=62,progressive=True,optimize=True)
json.dump(ton,open(G+'tonos.json','w'));print(ton)
# marcas viales: [x,y,largo,ancho,ángulo] con el largo en la dirección del ángulo
M=[];ej=[];nodo={}
for v in V:
    for i,c in enumerate(v[4]):nodo.setdefault((round(c[0],2),round(c[1],2)),[]).append((v,i))
def direc(v,i):
    P=v[4];a=P[max(0,i-1)];b=P[min(len(P)-1,i+1)];return math.atan2(b[1]-a[1],b[0]-a[0])
def libre(x,y,g):
    i=int((x+R)/q);j=int((R-y)/q);return 0<=i<N and 0<=j<N and g[j,i]
def ancho(x,y,a): # distancia a cada borde de la calzada
    o=[]
    for s in(1,-1):
        t=0
        while t<9 and libre(x-math.sin(a)*s*t,y+math.cos(a)*s*t,cal):t+=.25
        o.append(t)
    return o
pasos=[];nz=0
for f in F:
    p=f['properties'];h=p.get('highway')
    if f['geometry']['type']!='Point' or h not in('crossing','stop','give_way'):continue
    x,y=xy(f['geometry']['coordinates']);k=nodo.get((round(x,2),round(y,2)))
    if not k or max(abs(x),abs(y))>R-3:continue
    v,i=max(k,key=lambda t:t[0][3]);a=direc(v,i);iz,de_=ancho(x,y,a)
    if iz+de_<2.5:continue
    if h=='crossing':
        pasos.append((x,y))
        if p.get('crossing:markings')=='no' or p.get('crossing')=='unmarked' or v[0]=='service' and not p.get('crossing:markings'):continue
        nz+=1;t=-de_+.45
        while t<iz-.3:M.append([x-math.sin(a)*t,y+math.cos(a)*t,3.6,.5,a]);t+=1.
    else:
        t0,t1=(-de_,iz) if v[1] else((-de_,0) if (p.get('direction') or 'forward')=='forward' else (0,iz));m=(t0+t1)/2;M.append([x-math.sin(a)*m,y+math.cos(a)*m,.4,max(.5,t1-t0-.4),a])
for h,uni,lan,w,P,p in V:
    if h=='service' or (uni and lan<2) or (not uni and h=='residential' and lan<2) or w<2.6:continue
    off=[-w+(i+1)*2*w/lan for i in range(lan-1)];s=1.5
    for (x0,y0),(x1,y1) in zip(P,P[1:]):
        l=math.hypot(x1-x0,y1-y0)
        if l<.01:continue
        a=math.atan2(y1-y0,x1-x0)
        while s<l:
            for o in off:
                x=x0+(x1-x0)*s/l-math.sin(a)*o;y=y0+(y1-y0)*s/l+math.cos(a)*o
                if max(abs(x),abs(y))<R-3 and all((x-c)**2+(y-d)**2>30 for c,d in pasos) and libre(x,y,cal) and min(ancho(x,y,a))>1.6:M.append([x,y,2.,.11,a])
            s+=5.5
        s-=l
json.dump([[round(m[0],2),round(m[1],2),round(m[2],2),round(m[3],2),round(m[4],3)] for m in M],open(G+'marcas.json','w'),separators=(',',':'));print(nz,'pasos',len(M),'marcas')
# control
c=Image.fromarray(out).resize((N,N)).convert('RGB');a=np.asarray(c).astype(float);
for m,k in((cal,(60,90,255)),(ace,(255,200,60)),(pea,(255,80,200))):a[m]=a[m]*.65+np.array(k)*.35
c=Image.fromarray(a.astype(np.uint8));d=ImageDraw.Draw(c)
for x,y,l,w,t in M:
    s,k=math.sin(t),math.cos(t);d.polygon(px([(x+k*u*l/2-s*v*w/2,y+s*u*l/2+k*v*w/2) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]),fill=(255,255,255))
c.save(G+'control.png');b=Image.new('RGB',(1640,820));b.paste(c.crop((1500,1500,1910,1910)).resize((820,820)),(0,0));b.paste(Image.fromarray(np.clip(foto,0,255).astype(np.uint8)).crop((3000,3000,3820,3820)),(820,0));b.save(G+'ctl.png')
