"""Quita pasos de peatones repetidos o encimados en g/<zona>/marcas.json (OSM anota a veces un mismo paso en dos calles que se cruzan). Uso: limpia_pasos.py zona..."""
import json,math,sys
for z in sys.argv[1:]:
    f=f'/root/w/g/{z}/marcas.json';M=json.load(open(f));G=[];R=[];u=None
    for m in M:
        if m[2]!=3.6:R.append(m);u=None;continue
        if u and u[4]==m[4] and math.hypot(m[0]-u[0],m[1]-u[1])<1.15:G[-1].append(m)
        else:G.append([m])
        u=m
    G.sort(key=len,reverse=True);S=[]
    def toca(a,b): # bandas de 3,6 x 0,5 m: muestra del eje de una contra la otra
        if abs(a[0]-b[0])+abs(a[1]-b[1])>6:return False
        for s in(-1.8,-.9,0,.9,1.8):
            dx,dy=a[0]+s*math.cos(a[4])-b[0],a[1]+s*math.sin(a[4])-b[1];l=dx*math.cos(b[4])+dy*math.sin(b[4]);t=-dx*math.sin(b[4])+dy*math.cos(b[4])
            if abs(l)<2.3 and abs(t)<.75:return True
        return False
    for g in G:
        n=sum(any(toca(m,b) for h in S for b in h) for m in g)
        if n==0:S.append(g)
        elif n<=2 and len(g)-n>=3:S.append([m for m in g if not any(toca(m,b) for h in S for b in h)])
    # rayas de carril que pisan un paso
    P=[b for h in S for b in h];cel={}
    for b in P:cel.setdefault((int(b[0]//6),int(b[1]//6)),[]).append(b)
    def pisa(m):
        i,j=int(m[0]//6),int(m[1]//6);return any((m[0]-b[0])**2+(m[1]-b[1])**2<6 for a in(-1,0,1) for c in(-1,0,1) for b in cel.get((i+a,j+c),[]))
    R2=[m for m in R if m[2]!=2.0 or not pisa(m)]
    json.dump(R2+P,open(f,'w'),separators=(',',':'));print(z,'pasos',len(G),'->',len(S),'otras marcas',len(R),'->',len(R2))
