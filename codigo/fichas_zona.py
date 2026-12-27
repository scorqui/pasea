"""Añade a g/zona/calle.json las fachadas descritas hueco a hueco (calle Juan de Miranda). Las fichas se leyeron a ojo en las fotos del Catastro, que no se redistribuyen."""
import json,csv,math
GG='/root/w/g/santacruz/calle.json';J=json.load(open(GG));Z=json.load(open('/root/w/zp/santacruz.json'));E=Z['edificios'];F=J['fachadas']
POCO={'6394018CS7469S','6394001CS7469S','6294243CS7469S','6394028CS7469S'} # la foto puede ser de otra fachada o solo enseña la entrada
import sys;sys.argv=['x','santacruz'];src=open('/root/w/py/tejas_zona.py').read().split("im=Image.open")[0];exec(src)
def rell(f,n):
    if not f:return 'V'*n
    o=['.']*n
    for i,c in enumerate(f):o[min(n-1,int((i+.5)/len(f)*n))]=c
    return ''.join(o)
n_=0;cy={}
for r in csv.DictReader(open('/root/w/plantas/fichas_miranda.csv'),delimiter=';'):
    K_=sorted([k for k,v in F.items() if v.get('r')==r['ref']],key=lambda k:-E[int(k)][7]);assert K_,r['ref']
    for j,k in enumerate(K_):
        f=F[k];e=E[int(k)];v=int(r['plantas_vistas'] or 0)
        f.update(c=r['color_pared'],m=r['color_carpinteria'] or f.get('m'),t={'mixto':'teja'}.get(r['tejado'],r['tejado']),re=r['remate_muro'] or None,cm=r['color_muro'] or None,hm=float(r['alto_muro_m']) if r['alto_muro_m'] else None)
        if v>1:f['v']=v
        if r['color_balcon']:f['cb']=r['color_balcon']
        if r['color_teja']:f['ct']=r['color_teja']
        if r['ref'] in POCO:continue
        if j:f['b']=0;f.pop('h',None);continue
        P_=r['huecos'].split('/');n=max(map(len,P_));f['h']=[rell(p,n) for p in P_]
        x=V[0,e[10]:e[10]+e[11]].mean();y=V[1,e[10]:e[10]+e[11]].mean();f['d']=3.142 if x>3.6+(y-47)*.05 else 0;n_+=1;print(r['ref'],k,round(x),round(y),f['h'],f['d'],'alto',e[1],'plantas',v)
# v13.1: lo que solo cuentan las observaciones de cada ficha y la comparación con las fotos
EX={'6394022CS7469S':dict(h0='AAA'),'6394023CS7469S':dict(bp='#C99F82'),'6394025CS7469S':dict(bc=1,h2='WWWWW'),'6394027CS7469S':dict(bq=1),'6294235CS7469S':dict(bq=1),'6294239CS7469S':dict(bp='#F3F2F2'),'6294238CS7469S':dict(bp='#F3F2F2'),'6294236CS7469S':dict(re='balaustrada')}
for f in F.values():
    if f.get('h'):
        for q,v in EX.get(f['r'],{}).items():
            if q[0]=='h' and q[1:].isdigit():f['h'][int(q[1:])]=v
            else:f[q]=v
json.dump(J,open(GG,'w'),separators=(',',':'));print(n_)
