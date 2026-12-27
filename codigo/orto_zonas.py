"""Ortofoto urbana de GRAFCAN a 25 cm: 4 peticiones por zona, de una en una. Uso: orto_zonas.py zona [zona...]"""
import json,io,subprocess,sys,math,os
from PIL import Image
K=6378137*math.pi/180
for z in sys.argv[1:]:
    os.makedirs(f'/root/w/g/{z}',exist_ok=True);f=f'/root/w/g/{z}/foto25.png'
    if os.path.exists(f):continue
    d=json.load(open(f'/root/w/zp/{z}.json'));O=d['origen'];q=math.cos(math.radians(O[1]));(cx,cy),R=d['centro'],800;im=Image.new('RGB',(6400,6400))
    for i in(0,1):
        for j in(0,1):
            x0,y0=-R+i*R,-R+(1-j)*R;b=[O[0]+(cx+x0)/(K*q),O[1]+(cy+y0)/K,O[0]+(cx+x0+R)/(K*q),O[1]+(cy+y0+R)/K]
            u=f"{d['wms']}?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=OU&STYLES=&SRS=EPSG:4326&BBOX={','.join(map(str,b))}&WIDTH=3200&HEIGHT=3200&FORMAT=image/jpeg"
            im.paste(Image.open(io.BytesIO(subprocess.run(['curl','-s','-m','100',u],capture_output=True).stdout)).convert('RGB'),(i*3200,j*3200))
    im.save(f,compress_level=1);print(z,flush=True)
