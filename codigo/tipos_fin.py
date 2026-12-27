"""Árboles de La Laguna: 1 palmera (forma en la foto, revisada a mano), 2 drago (OSM), 0 frondosa. Posición y color de la foto. Salida g/arb.json"""
import json,gzip,math,numpy as np
Z=json.load(open('/root/w/zp/laguna.json'));A=Z['arboles'];S=json.load(open('/root/w/g/tipos.json'));C=json.load(open('/root/w/g/cand.json'))
no=[10,23,42,52,53,62,68,69,71,81,82,83,91,94,96,97,100,106,111,115,116,117,120,126,130,131,132,133,139,142,144,145,148,151,153,154,159]
si=[i for i in range(160) if i not in no]+[160,162,163,164,166,169,173,174,175,178,179,180,181,182,183,184,188,189,190,192,195,196,197,199,202,204,206,207,208,209,212,213,214,215,217,219,220,221,222,223,224,226,227,228,229,230,231,232,233,237,239,241,242,253,254,256,260,262,266,267,270,271,272,273,274,275,276,277,281,282,283,286,287,288,290,291,292,293,299,300,301,305,306,308,313,316,
321,325,327,329,331,333,334,337,339,341,343,345,346,351,352,354,357,363,365,368,370,372,374,376,380,381,386,388,391,392,393,396,397,399,402,405,414,415,417,418,422,424,425,426,428,430,442,445,457,460,461,464,468,469,471,472,474,478,
493,495,498,499,500,501,504,508,515,516,522,533,540,543,544,548,549,553,554,555,559,561,566,567,578,583,586,588,591,592,595,600,605,606,608,610,611,617,622,623,624,625,627,629,630]
O=Z['origen'];K=6378137*math.pi/180;c0=math.cos(math.radians(O[1]))
T=[0]*len(A);P=[[a[0],a[1]] for a in A];fuera=set();pal=[]
for k in si:
    i,x,y=C[k]
    if all((x-a)**2+(y-b)**2>9 for a,b in pal):pal.append((x,y));T[i]=1;P[i]=[round(x,1),round(y,1)]
n1=len(pal)
def cerca(x,y,r):
    q=[(math.hypot(a[0]-x,a[1]-y),i) for i,a in enumerate(P)];return min(q) if min(q)[0]<r else (9,None)
extra=[]
for f in json.load(gzip.open('/root/w/g/osm.geojson.gz'))['features']:
    p=f['properties']
    if p.get('natural')!='tree':continue
    t=2 if 'Dracaena' in (p.get('species') or '')+(p.get('genus') or '') else 1 if p.get('species:es')=='Palmera' or 'Washingtonia' in str(p) else 0
    if not t:continue
    c=f['geometry']['coordinates'];x,y=(c[0]-O[0])*K*c0-Z['centro'][0],(c[1]-O[1])*K-Z['centro'][1]
    if max(abs(x),abs(y))>795:continue
    d,i=cerca(x,y,4)
    if i is None:extra.append([round(x,1),round(y,1),5. if t==2 else 7.,2.4 if t==2 else 3.4,t,None])
    elif T[i]!=1:T[i]=t
for i,a in enumerate(A): # copias de una misma palmera en la detección LiDAR
    if T[i]==0 and any((a[0]-x)**2+(a[1]-y)**2<7 for x,y in pal):fuera.add(i)
R=[]
for i,a in enumerate(A):
    if i in fuera:continue
    h,r=a[2],a[3]
    if T[i]==1:
        h=max([h]+[A[j][2] for j in fuera if (A[j][0]-P[i][0])**2+(A[j][1]-P[i][1])**2<7]);r=min(4.3,max(3.1,r*.8))
    R.append([P[i][0],P[i][1],round(h,1),round(r,1),T[i],S[i][3]])
R+=extra;json.dump(R,open('/root/w/g/arb.json','w'),separators=(',',':'))
from collections import Counter;print(len(A),len(R),Counter(r[4] for r in R),'fuera',len(fuera),'sin color',sum(r[5] is None for r in R));q=np.array([r[5] for r in R if r[5]]);print(np.percentile(q,[10,50,90],0))
