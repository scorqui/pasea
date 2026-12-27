import json,re
p='/root/w/app11/zonas.json';Z={z['id']:z for z in json.load(open(p))}
n=lambda i,nombre,corto,vista,lugar:Z.__setitem__(i,dict(id=i,nombre=nombre,corto=corto,vista=vista,lugar=lugar))
n('valverde','Valverde','Valverde',[0,0,330,430,560],'Valverde, El Hierro')
n('losllanos','Los Llanos de Aridane centro','Los Llanos',[60,-120,-120,430,560],'Los Llanos de Aridane, La Palma')
n('santacruzpalma','Santa Cruz de La Palma centro','S. C. de La Palma',[60,20,560,400,480],'Santa Cruz de La Palma, La Palma')
n('sansebastian','San Sebastián de La Gomera','San Sebastián',[-60,40,160,400,760],'San Sebastián de La Gomera, La Gomera')
n('meridiano','Santa Cruz: Meridiano y Cabo Llanos','Meridiano',[-40,-60,260,430,620],'Meridiano y Cabo Llanos, Santa Cruz de Tenerife')
n('puertorosario','Puerto del Rosario centro','Puerto del Rosario',[180,220,420,430,900],'Puerto del Rosario, Fuerteventura')
O=['valverde','losllanos','santacruzpalma','sansebastian','cristianos','laguna','cuesta','santacruz','meridiano','vecindario','schamann','puertorosario','arrecife']
open(p,'w').write('[\n'+',\n'.join(json.dumps(Z[i],ensure_ascii=False) for i in O)+']\n')
def ed(p,L):
    s=open(p).read()
    for a,b in L:
        if s.count(a)!=1:print('OJO',p[-16:],s.count(a),a[:60])
        s=s.replace(a,b)
    open(p,'w').write(s)
ed('/root/w/app11/portada.html',[('Siete zonas urbanas de Canarias en 3D','Trece zonas urbanas de las siete islas en 3D')])
ed('/root/w/app11/plantilla.html',[
 ('siete zonas de La Laguna, Santa Cruz, Arona, Las Palmas, Santa Lucía y Arrecife','trece zonas urbanas de las siete islas Canarias'),
 ('Al pulsar una zona se abre. Tres zonas tienen un clima menos seguro:','Al pulsar una zona se abre. Seis zonas tienen un clima menos seguro:'),
 ('<li>En Los Cristianos, el viento medido solo llega a enero de 2020.</li>','<li>En Los Cristianos, el viento medido solo llega a enero de 2020.</li><li>Los Llanos no tiene estación. Se usa la de Tijarafe, unos 390 m más alta, porque su verano se parece más al de la ciudad que el de la estación de Tazacorte.</li><li>Santa Cruz de La Palma usa el aeropuerto, a 6 km. Es un sitio ventoso y sus noches pueden ser algo más cálidas que las de la ciudad.</li><li>Valverde tiene estación propia, pero solo desde junio de 2020.</li>'),
 ('Las ventanas, puertas, balcones y colores de las fachadas se inventan a partir de la altura, el año y el uso del Catastro.','Las ventanas, puertas, balcones y colores de las fachadas se inventan a partir de la altura, el año y el uso del Catastro. La excepción es la calle Juan de Miranda, en Santa Cruz: colores, plantas y balcones salen de las fotos de fachada del Catastro, casi todas de 2015.'),
 ('Palmeras: reconocidas una a una en la foto.','Plantas de cada edificio: las que más superficie ocupan según el Catastro, cuando encajan con la altura medida. Muros y setos de jardín: su sitio y su altura salen de la superficie LiDAR de 0,5 m; el material es un dibujo y algún coche aparcado puede haberse colado. Palmeras: reconocidas una a una en la foto.'),
 ('Versiones 8 a 11','Versiones 8 a 12'),('Las fachadas, sus colores, los balcones y la forma de los árboles son verosímiles, no reales.','Las fachadas, sus colores, los balcones y la forma de los árboles son verosímiles, no reales. El botón de Street View, en el paseo, abre la calle de verdad.')])
s=open('/root/w/app11/plantilla.html').read();print([m.group(0) for m in re.finditer(r'.{20}versi[oó]n 11.{10}',s)]);s=s.replace('versión 11','versión 12');open('/root/w/app11/plantilla.html','w').write(s)
