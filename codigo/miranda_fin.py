"""Juan de Miranda, retoques finales (v13.2). Se ejecuta después de fichas_zona.py, tejas_zona.py y copas_zona.py."""
import json,math
P='/root/w/g/santacruz/';J=json.load(open(P+'calle.json'));F=J['fachadas']
EX={'2499':dict(hs=[['V','B'],['.','V']]),'2498':dict(hs=[['.','V'],['.','B']],h=['.V','VB'],d=3.142,b=1),
'2500':dict(hs=[['AA','BB'],['A','L']],bc=1),'2501':dict(hs=[['VP','MM','MM'],['.','.','.']]),
'2502':dict(hs=[['A','.'],['.','M'],['V','L']]),'2503':dict(h=['VVVVV','.M.M.','WWWWW'],hs=[['VVV','MMM','WWWWW']],bc=1),
'2168':dict(hs=[['.','.'],['P','V'],['V','N']]),'2161':dict(c='#5A6064',os=1)}
for k,v in EX.items():F[k].update(v)
J['tejas']=[t for t in J['tejas'] if t[0]!=2160]+[[2160,-18.3,159.6,14.2,6.6,1.6,93.2,1.1,'#B98A68'],[2160,-11.8,157.6,8.0,5.6,-.09,93.7,.9,'#B98A68']]
json.dump(J,open(P+'calle.json','w'),separators=(',',':'))
A=json.load(open(P+'arb.json'))
AB=[(-4.9,162.1),(-6.8,152.9),(16.5,151.6),(.9,144.7),(15.8,126.9),(-.7,123),(-1.5,122.1),(20.2,106.5),(15.9,104.9),(14.2,80.8)] # las fotos enseñan ahí arbustos o setos: copa abierta
n=0
for a in A:
    if any(math.hypot(a[0]-x,a[1]-y)<.3 for x,y in AB):a[4]=3;n+=1
    if math.hypot(a[0]-5.6,a[1]-176.8)<.3:a[4]=1;n+=1 # palmera de la foto de 6394027
print('árboles',n);json.dump(A,open(P+'arb.json','w'),separators=(',',':'))
