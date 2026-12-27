"""Clasificador de palmeras entrenado con las revisadas a mano en La Laguna. Uso: palm_clas.py zona... -> g/zona/cand.json [arbol,x,y,prob] y mosaicos"""
import json,sys,re,numpy as np
from PIL import Image,ImageDraw
import scipy.ndimage as nd
src=open('/root/w/py/tipos_fin.py').read();ns={};i=src.index('no=[');j=src.index("O=Z['origen']");exec(src[i:j],ns);si=set(ns['si'])
th=np.arange(64)/64*2*np.pi;ra=np.linspace(1.5,17,16);PX=np.outer(ra,np.cos(th));PY=np.outer(ra,np.sin(th))
def carga(z):return np.asarray(Image.open(f'/root/w/g/{z}/foto25.png')).astype(np.float32)
def rasgos(im,x,y):
    F=[]
    cx,cy=(x+800)*4-.5,(800-y)*4-.5
    P=np.stack([nd.map_coordinates(im[...,c],[cy+PY,cx+PX],order=1,mode='nearest') for c in range(3)])
    L=.3*P[0]+.59*P[1]+.11*P[2];m=L.mean()+5;N=(L-m)/m;f=np.abs(np.fft.rfft(N,axis=1))[:,1:29]/64
    f=np.stack([f[:,a:b].sum(1) for a,b in((0,2),(2,5),(5,9),(9,14),(14,20),(20,28))],1)
    dr=np.abs(np.diff(N,axis=0)).mean(1);dt=np.abs(np.diff(N,axis=1)).mean(1)
    ex=(P[1]-P[0])/(L+10);ey=(P[1]-P[2])/(L+10)
    F=np.r_[np.log(f+.01).ravel(),np.log(dr+.01),np.log(dt+.01),(np.log(dt[1:]+.01)-np.log(dr+.01)),N.mean(1),ex.mean(1),ey.mean(1),ex.std(1),np.log(m)]
    return F
im=carga('laguna');C=json.load(open('/root/w/g/cand.json'))[:640];X=np.array([rasgos(im,x,y) for _,x,y in C]);Y=np.array([k in si for k in range(640)],float)
# segunda tanda revisada a mano: Santa Cruz y Los Cristianos
import os
if not os.path.exists('/root/w/g/extra.npz'):
    L={'santacruz':(range(640),[k for k in range(320) if k not in {72,77,179,183,190,193,194,195,196,199,202,203,204,205,206,207,213,214,221,222,223,233,234,236,237,238,239,240,242,243,245,248,250,251,252,253,254,257,259,260,261,263,265,266,267,268,269,270,272,273,274,275,276,277,278,279,280,281,282,283,285,287,288,289,291,292,293,294,295,296,299,300,301,302,303,304,305,307,308,309,311,312,313,314,315,316,317,318}]+[321,325,328,329,333,335,345,347,348,349,357,359,362,368,374,376,379,384,388,392,396,399,403,404,409,423,427,448,451,478,480,488,501,508,531,537,542,547,571,587,600,606,623,635])}
    po=[320,321,325,326,329,331,332,333,334,336,337,338,340,342,343,345,346,348,352,353,355,357,359,361,366,367,368,371,373,374,379,385,388,389,397,399,401,406,416,422,424,427,428,430,433,434,435,437,442,445,446,450,452,454,466,469,472,480,482,484,493,494,498,499,500,507,510,511,513,515,516,522,524,526,527,528,534,535,545,546,553,558,565,566,567,570,572,573,574,575,577,578,587,591,607,608,610,611,612,617,622,635]
    ne=[327,328,339,349,351,363,364,365,369,370,376,380,383,386,387,391,395,400,403,404,407,408,409,410,411,412,413,417,426,438,439,443,444,447,451,453,461,463,464,465,473,474,475,476,477,478,485,486,487,488,489,490,491,501,502,503,504,505,506,508,514,520,521,523,525,531,532,537,538,539,540,543,544,550,554,555,561,562,563,568,579,585,586,589,590,592,593,594,595,596,597,598,604,605,606,609,613,614,615,616,624,625,628,630,631,634,636]
    L['cristianos']=(sorted(po+ne),po);A_,B_=[],[]
    for z,(t,p) in L.items():
        q=json.load(open(f'/root/w/g/{z}/cand.json'));I_=carga(z);p=set(p)
        for k in t:A_.append(rasgos(I_,q[k][1],q[k][2]));B_.append(k in p)
    np.savez('/root/w/g/extra.npz',X=np.array(A_),Y=np.array(B_,float))
q=np.load('/root/w/g/extra.npz');X=np.r_[X,q['X']];Y=np.r_[Y,q['Y']];NT=len(Y);del im
mu,sd=X.mean(0),X.std(0)+1e-6;f=lambda X:np.c_[(X-mu)/sd,np.ones(len(X))]
def ajusta(X,Y,l=12.):
    w=np.zeros(X.shape[1])
    for _ in range(25):
        p=1/(1+np.exp(-X@w));g=X.T@(p-Y)+l*w;H=(X.T*(p*(1-p)))@X+l*np.eye(len(w));w-=np.linalg.solve(H,g)
    return w
fo=np.arange(NT)%5;pv=np.zeros(NT)
for k in range(5):pv[fo==k]=1/(1+np.exp(-f(X[fo==k])@ajusta(f(X[fo!=k]),Y[fo!=k])))
print('validación cruzada: acierto',((pv>.5)==Y).mean().round(3),'precisión',Y[pv>.5].mean().round(3),'recuerdo',(pv[Y>0]>.5).mean().round(3),'n',int(Y.sum()))
w=ajusta(f(X),Y)
for z in sys.argv[1:]:
    im=carga(z);A=json.load(open(f'/root/w/zp/{z}.json'))['arboles'];S=json.load(open(f'/root/w/g/{z}/tipos.json'));B=[]
    for i in sorted([i for i,s in enumerate(S) if s[0]>.05 and A[i][2]>2.5],key=lambda i:-S[i][0]):
        x,y=A[i][0]+S[i][1],A[i][1]+S[i][2]
        if all((x-b[1])**2+(y-b[2])**2>9 for b in B):B.append([i,x,y])
    P=1/(1+np.exp(-f(np.array([rasgos(im,b[1],b[2]) for b in B]))@w));B=sorted([b+[round(float(p),3)] for b,p in zip(B,P)],key=lambda b:-b[3]);json.dump(B,open(f'/root/w/g/{z}/cand.json','w'))
    print(z,len(B),'candidatas; >.5:',(P>.5).sum(),'>.2:',(P>.2).sum())
    V=[(k,b) for k,b in enumerate(B) if b[3]>.35][:640];I=Image.fromarray(im.astype(np.uint8))
    for h in range(0,len(V),320):
        o=Image.new('RGB',(20*80,16*80));d=ImageDraw.Draw(o)
        for q,(k,b) in enumerate(V[h:h+320]):
            X_,Y_=(b[1]+800)*4,(800-b[2])*4;p=(q%20*80,q//20*80);o.paste(I.crop((int(X_-19),int(Y_-19),int(X_+19),int(Y_+19))).resize((79,79),3),p);d.rectangle((p[0],p[1],p[0]+20,p[1]+10),fill=(0,0,0));d.text((p[0]+1,p[1]-1),str(k),fill=(255,255,0) if b[3]>.5 else (255,120,120))
        o.save(f'/root/w/g/{z}/rev{h//320}.png')
