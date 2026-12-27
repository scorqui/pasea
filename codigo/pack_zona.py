import os,sys,json,gzip,base64,math
z=sys.argv[1];g=f'/root/w/g/{z}/';b=lambda f,m:'data:'+m+';base64,'+base64.b64encode(open(f,'rb').read()).decode()
Z=json.load(open(f'/root/w/zp/{z}.json'));O=Z['origen'];K=6378137*math.pi/180;c0=math.cos(math.radians(O[1]));T=[]
for f in (json.load(gzip.open(g+'osm.geojson.gz'))['features'] if os.path.exists(g+'osm.geojson.gz') else []):
    p=f['properties']
    if f['geometry']['type']=='Point' and (p.get('shop') or p.get('amenity') in('restaurant','cafe','bar','fast_food','bank','pharmacy','pub','ice_cream')):
        c=f['geometry']['coordinates'];T.append([round((c[0]-O[0])*K*c0-Z['centro'][0],1),round((c[1]-O[1])*K-Z['centro'][1],1)])
fino=dict(clases=b(g+'suelo_clases.webp','image/webp'),tonos=json.load(open(g+'tonos.json')),marcas=json.load(open(g+'marcas.json')),arb=json.load(open(g+'arb.json')),tiendas=T,vias=json.load(open(g+'vias.json')) if os.path.exists(g+'vias.json') else [],calle=json.load(open(g+'calle.json')) if os.path.exists(g+'calle.json') else None,provisional=not os.path.exists(g+'osm.geojson.gz'))
import os;os.makedirs('/root/w/out/v11/zonas',exist_ok=True)
Z['arboles']=Z['arboles']
open(f'/root/w/out/v11/zonas/{z}.js','w').write(f'__pasea("{z}",'+'{datos:'+json.dumps(Z,separators=(',',':'),ensure_ascii=False)+',entorno:'+open(f'/root/w/zp/{z}_entorno.json').read()+',fino:'+json.dumps(fino,separators=(',',':'))+',orto:"'+b(g+'suelo_foto.webp','image/webp')+'"})')
print(z,len(T),'locales',round(os.path.getsize(f'/root/w/out/v11/zonas/{z}.js')/1e6,1),'MB')
