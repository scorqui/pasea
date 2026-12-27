"""Nombres de calle: ejes con nombre de OpenStreetMap (ODbL) unidos por nombre -> g/zona/vias.json [[nombre,[x,y,x,y...]],...] en metros de la zona."""
import json,gzip,math,sys
from shapely.geometry import LineString,MultiLineString,box
from shapely.ops import linemerge
for z in sys.argv[1:]:
    Z=json.load(open(f'/root/w/zp/{z}.json'));O=Z['origen'];K=6378137*math.pi/180;c0=math.cos(math.radians(O[1]));S={}
    for f in json.load(gzip.open(f'/root/w/g/{z}/osm.geojson.gz'))['features']:
        p=f['properties'];g=f['geometry']
        if not(p.get('highway') and p.get('name')) or p['highway'] in('proposed','construction','bus_stop','elevator','platform') or p.get('tunnel') in('yes','building_passage'):continue
        for c in ([g['coordinates']] if g['type']=='LineString' else g['coordinates'] if g['type']=='MultiLineString' else []):
            q=[((a[0]-O[0])*K*c0-Z['centro'][0],(a[1]-O[1])*K-Z['centro'][1]) for a in c]
            if len(q)>1:S.setdefault(p['name'].strip(),[]).append(LineString(q))
    B=box(-798,-798,798,798);R=[]
    for n,L in sorted(S.items()):
        m=linemerge(MultiLineString(L)) if len(L)>1 else L[0]
        for l in getattr(m,'geoms',[m]):
            l=l.intersection(B)
            for q in getattr(l,'geoms',[l]):
                if q.geom_type=='LineString' and q.length>12:R.append([n,[round(v,1) for a in q.simplify(.4).coords for v in a]])
    json.dump(R,open(f'/root/w/g/{z}/vias.json','w'),separators=(',',':'),ensure_ascii=False);print(z,len(S),'nombres',len(R),'tramos',round(len(json.dumps(R))/1e3),'kB',max(map(len,S),default=0))
