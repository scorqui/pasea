import sys,json,os,base64
A,ZJ,O,JS,RES=sys.argv[1:];lee=lambda p:open(p).read()
js=lee(JS).replace('</script','<\\/script');P=lee(A+'/plantilla.html');C=lee(A+'/portada.html');Z=json.load(open(A+'/zonas.json'));R=lee(RES)
Zm=[dict(z,mini='data:image/jpeg;base64,'+base64.b64encode(open(f"{A}/miniaturas/{z['id']}.jpg",'rb').read()).decode() if os.path.exists(f"{A}/miniaturas/{z['id']}.jpg") else '') for z in Z]
def pag(zonas,suelta='',port=''):
    h=P
    for k,v in(('__SUELTA__',suelta),('__PORTADA__',''),('__ZONAS__',json.dumps(zonas,ensure_ascii=False)),('__RESUMEN__',R),('__APP__',js)):h=h.replace(k,v,1)
    # la portada va detrás de los datos que lee y antes de la aplicación
    return h.replace('<script type="module">',port+'<script type="module">',1)
os.makedirs(O+'/sitio',exist_ok=True);os.makedirs(O+'/descarga',exist_ok=True)
open(O+'/sitio/index.html','w').write(pag(Zm,'','<script>window.__sitio=1</script>'+C.replace('__AYUDA__','Al elegir una zona se cargan unos 20 MB.')))
meta=P[P.index('<meta name="claude:search"'):];meta=meta[:meta.index('>')+1]
open(O+'/descarga/index.html','w').write('<!DOCTYPE html>\n<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pasea tu clima: índice de zonas</title>'+meta+'<style>html,body{margin:0;height:100%}[hidden]{display:none!important}</style></head><body><script type="application/json" id="zonas">'+json.dumps(Zm,ensure_ascii=False)+'</script><script type="application/json" id="resumen">'+R+'</script>'+C.replace('__AYUDA__','Cada zona es un archivo de esta misma carpeta y también se puede abrir o enviar suelta.')+'</body></html>')
fin='</body></html>'
for z in Z:
    f=f"{ZJ}/{z['id']}.js"
    if not os.path.exists(f):print('falta',z['id']);continue
    t=lee(f);assert '</script' not in t.lower() and '<!--' not in t
    h=pag(Z,f' data-zona="{z["id"]}"').replace('<title>Pasea tu clima</title>',f'<title>Pasea tu clima: {z["corto"]}</title>',1);i=h.index('<script type="module">')
    s=f"{O}/descarga/{z['id']}.html";open(s,'w').write(h[:i]+f'<script type="text/plain" id="z-{z["id"]}">{t}</script>\n'+h[i:]);print(z['id'],round(os.path.getsize(s)/1e6,1),'MB')
