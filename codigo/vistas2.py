"""Vistas de comprobación: mirando a un paso de peatones, a un grupo de palmeras y a un comercio, sin meterse en una copa ni en un edificio."""
import json,numpy as np,math
from PIL import Image
o={};rng=np.random.default_rng(5)
for z in json.load(open('/root/w/app11/zonas.json')):
    i=z['id'];g=f'/root/w/g/{i}/';C=np.asarray(Image.open(g+'suelo_clases.webp').convert('RGB'));A=json.load(open(g+'arb.json'));X=np.array([[a[0],a[1],a[3]] for a in A]);pa=np.array([a[:2] for a in A if a[4]==1])
    M=json.load(open(g+'marcas.json'));P=np.array([m for m in M if m[2]==3.6]);t=open(f'/root/w/out/v11/zonas/{i}.js').read();a=t.index('"tiendas":')+10;T=np.array(json.loads(t[a:t.index(']]',a)+2]))
    px=lambda x,y:C[min(3199,max(0,int((800-y)*2))),min(3199,max(0,int((x+800)*2)))]
    libre=lambda x,y,m=2.5:(np.hypot(X[:,0]-x,X[:,1]-y)-X[:,2]).min()>m
    def ve(x,y,u,v):
        n=int(math.hypot(u-x,v-y)*2);return all(px(x+(u-x)*k/n,y+(v-y)*k/n)[2]>128 and libre(x+(u-x)*k/n,y+(v-y)*k/n,.3) for k in range(0,n,4))
    def cerca(Q,dm,alto):
        mejor=None
        for q in rng.permutation(len(Q))[:120]:
            u,v=Q[q][:2]
            if math.hypot(u,v)>500:continue
            for a in np.arange(0,6.28,.35):
                x,y=u+dm*math.cos(a),v+dm*math.sin(a)
                if px(x,y)[0]>140 and libre(x,y) and px(x,y)[2]>128:
                    s=(np.hypot(Q[:,0]-u,Q[:,1]-v)<18).sum()+(np.hypot(T[:,0]-u,T[:,1]-v)<25).sum()*.5
                    if mejor is None or s>mejor[0]:mejor=(s,x,y,u,v)
        if not mejor:return None
        _,x,y,u,v=mejor;return[float(x),1.7,-float(y),float(u),alto,-float(v)]
    V=[['paso']+cerca(P,13,1.2)]
    for n,Q,d,h in(('palm',pa,17,3.5),('tienda',T,14,3)):
        r=cerca(Q,d,h)
        if r:V.append([n]+r)
    v=z['vista'];V.append(['aerea',v[2],v[3],v[4],v[0],0,v[1]]);x,y=V[0][1],V[0][3];V.append(['alto',x-60,70,y+75,x,0,y]);o[i]=V
json.dump(o,open('/tmp/vistas.json','w'));print({k:len(v) for k,v in o.items()})
