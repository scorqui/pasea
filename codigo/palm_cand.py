"""Candidatas a palmera por estructura radial y color de copa. Uso: palm_cand.py zona -> g/zona/tipos.json"""
import json,sys,numpy as np
from numba import njit,prange
import scipy.ndimage as nd
from PIL import Image
z=sys.argv[1];Z=json.load(open(f'/root/w/zp/{z}.json'));G=f'/root/w/g/{z}/';im=np.asarray(Image.open(G+'foto25.png')).astype(np.float32);A=Z['arboles']
g=np.pad(im@np.array([.3,.59,.11],np.float32),40,mode='reflect');gx=nd.gaussian_filter(g,.7,order=(0,1));gy=nd.gaussian_filter(g,.7,order=(1,0));gm=np.hypot(gx,gy)+1e-3
yy,xx=np.mgrid[-14:15,-14:15];rr=np.hypot(xx,yy);K=(rr>2.5)&(rr<=13.5);ux,uy=(xx[K]/rr[K]).astype(np.float32),(yy[K]/rr[K]).astype(np.float32);oy,ox=yy[K],xx[K];sect=((np.arctan2(uy,ux)+np.pi)/(2*np.pi)*8).astype(np.int64)%8;nk=np.bincount(sect,minlength=8).astype(np.float32)
v_=(im[...,1]>=im[...,0]*.98)&(im[...,1]>=im[...,2]*.98)&(im.sum(2)<540);ver=nd.uniform_filter(v_.astype(np.float32),25)
T=np.array([[t[0],t[1],t[2]] for t in A])
@njit(parallel=True,fastmath=True)
def corre(T,gx,gy,gm,ver):
    n=len(T);S=np.zeros((n,3))
    for q in prange(n):
        S[q,0]=-9.
        if T[q,2]<=2.5:continue
        cx=(T[q,0]+800)*4;cy=(800-T[q,1])*4
        for dy in range(-12,13,2):
            for dx in range(-12,13,2):
                j=int(cy+dy);i=int(cx+dx)
                if j<0 or i<0 or j>=6400 or i>=6400 or ver[j,i]<=.42:continue
                a=np.zeros(8);m=np.zeros(8)
                for k in range(len(ox)):
                    J=j+40+oy[k];I=i+40+ox[k];h=gm[J,I];w=min(h,25.);r=(gx[J,I]*ux[k]+gy[J,I]*uy[k])/h;a[sect[k]]+=w*(1-2*r*r);m[sect[k]]+=w
                e=np.sort(m/nk)
                if e[1]<=3.5 or e[7]>=4*e[1]:continue
                s=np.sort(a/m)[:5].mean()
                if s>S[q,0]:S[q,0]=s;S[q,1]=dx/4;S[q,2]=-dy/4
    return S
S=corre(T,gx,gy,gm,ver);R=[]
for t,s in zip(A,S):
    r=max(4,int(t[3]*2.8));y0,x0=int((800-t[1])*4),int((t[0]+800)*4);p=im[max(0,y0-r):y0+r,max(0,x0-r):x0+r].reshape(-1,3)
    v=p[(p[:,1]>=p[:,0]*.97)&(p[:,1]>p[:,2])&(p.sum(1)>90)&(p.sum(1)<480)] if len(p) else p
    R.append([round(float(s[0]),3),float(s[1]),float(s[2]),np.median(v,0).round().tolist() if len(v)>12 else None])
json.dump(R,open(G+'tipos.json','w'));print(z,(S[:,0]>.12).sum())
