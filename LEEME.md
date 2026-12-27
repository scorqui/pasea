# Pasea tu clima, versión 13.1: trece zonas de siete islas (27-12-2026)

Idea y prototipo, versiones 1 a 7: Francisco J. Armas Castellano. Versiones 8 a 13.1: grupo PENSARes (ULL).
Las versiones 10.2, 11, 12 y 13 se conservan aparte, completas.

## Cómo se abre
Descomprime la carpeta y abre `index.html` con doble clic. No usa internet, salvo el botón que abre Google Street View en otra pestaña.
Hay un archivo por zona. Cada uno funciona solo. Para saltar de una zona a otra tienen que estar en la misma carpeta y con estos nombres.

| Zona | Archivo | Palmeras reconocidas | Muros de jardín, km |
|---|---|---|---|
| Valverde | `valverde.html` | 70 | 1,4 |
| Los Llanos de Aridane | `losllanos.html` | 79 | 3,6 |
| Santa Cruz de La Palma | `santacruzpalma.html` | 154 | 3,3 |
| San Sebastián de La Gomera | `sansebastian.html` | 196 | 2,3 |
| Los Cristianos | `cristianos.html` | 389 | 2,0 |
| La Laguna | `laguna.html` | 330 | 4,1 |
| La Cuesta | `cuesta.html` | 207 | 9,1 |
| Santa Cruz, Duggi y La Salle | `santacruz.html` | 303 | 6,1 |
| Santa Cruz, Meridiano y Cabo Llanos | `meridiano.html` | 304 | 2,3 |
| Vecindario | `vecindario.html` | 170 | 5,6 |
| Schamann | `schamann.html` | 304 | 6,6 |
| Puerto del Rosario | `puertorosario.html` | 187 | 10,6 |
| Arrecife | `arrecife.html` | 277 | 8,8 |

Las palmeras son mínimos: puede faltar alguna.

## Qué cambia respecto a la 13
- Santa Cruz (Duggi y La Salle): cada árbol se dibuja donde la ortofoto enseña su copa y con ese tamaño. De los 6.129 dibujados antes, 403 no tienen copa visible en ella y ya no se dibujan (algún árbol sin hojas o en sombra puede faltar). El cálculo de sombra y de calor sigue usando los árboles medidos por el LiDAR, así que en esos puntos el mapa puede marcar sombra donde no se ve árbol.
- Juan de Miranda: balcones de madera abiertos y con su ancho, con peto de obra donde lo hay; galería acristalada en 6394025, planta baja abierta en 6394022, balaustrada en 6294236 y drago en 6294241. Las medidas de los balcones son aproximadas. La carpintería lleva su color.
- Todas las zonas: las fachadas y los muros en sombra ya no se oscurecen de más.

## Qué cambió en la 13 respecto a la 12
- Tejados de teja en 1.874 edificios de las trece zonas, con su color y su subida. Se reconocen por el color de la ortofoto y la pendiente del LiDAR, y se dibujan a cuatro aguas. Solo se detectan los de planta sencilla, así que faltan casas.
- Calle Juan de Miranda: 14 fachadas descritas hueco a hueco (puertas, ventanas, balcones, muro y verja) y 4 solo con color, porque la foto no enseña bien su fachada a esta calle. Lo que tapa un muro o un árbol es supuesto.
- «Anotar fachada», al pasear: se pulsa un edificio y se eligen colores, plantas, tejado y el tipo de cada hueco. Se ve al momento, se guarda en el aparato y se descarga como archivo para incorporarlo a la siguiente versión.

## Qué cambió en la 12 respecto a la 11
- Seis zonas nuevas: Puerto del Rosario, Los Llanos, Santa Cruz de La Palma, San Sebastián de La Gomera, Valverde y Meridiano.
- «Pasear aquí» empieza en el punto marcado. Si se marca un edificio o el mar, empieza en la calle más cercana.
- Número de plantas de cada edificio según el Catastro, cuando da una altura de planta posible.
- Muros, verjas y setos delante de las casas, medidos en la superficie LiDAR de 0,5 m. Alguno puede ser un coche aparcado.
- Calle Juan de Miranda (Santa Cruz): color, plantas, balcones y muros de 18 edificios leídos en las fotos de fachada del Catastro, casi todas de julio de 2015. Las fotos no se incluyen ni se pueden redistribuir. Los colores muy oscuros se han aclarado algo, porque la foto ya lleva su sombra.
- Botón «Ver la calle real en Street View»: solo enlaza. No se ha copiado ni calcado nada de Google.
- Ortofoto en WebP, algo más suave, para que cada zona pese entre 16 y 25 MB.

## Qué es real
- Suelo: ortofoto urbana de GRAFCAN a 25 cm, con las sombras de las calles aclaradas. «Acceso libre. Prohibido el uso comercial y la descarga masiva de información.»
- Edificios, alturas, año, uso y plantas: Dirección General del Catastro, transformados.
- Posición y altura de los árboles: modelos LiDAR.
- Pasos de peatones, stops, carriles y locales: © colaboradores de OpenStreetMap (ODbL).

## Qué es verosímil, no real
- Ventanas, puertas, balcones y colores de fachada en todas las calles salvo Juan de Miranda. En Juan de Miranda, la posición exacta de ventanas y balcones también es aproximada.
- La forma de los árboles que no son palmeras ni dragos.
- Los tejados de teja de planta complicada siguen casi planos.
- De cerca, la textura de asfalto, losas y bordillos.

## Clima
Seis zonas tienen un clima menos seguro, porque su estación está lejos, a otra altitud o le faltan datos; cada una lo explica en su apartado de método. De las nuevas:
- Puerto del Rosario: C249I, aeropuerto, a 6,2 km.
- Los Llanos: C117Z, Tijarafe, a 733 m, unos 390 m más alta que la zona. Es probable que Los Llanos sea más cálido.
- San Sebastián: C329Z. Valverde: C928I, desde el 19-6-2020. Meridiano: C449C.
- Santa Cruz de La Palma: C139E, aeropuerto, ventoso y quizá con noches más cálidas.

Sin validar con medidas a pie de calle.

## Cálculos
No cambian. En las siete zonas anteriores, los mapas de calor son idénticos a los de la 10.2 (en la 13.1 se ha vuelto a comprobar Santa Cruz, Duggi y La Salle; el código de cálculo no se ha tocado).

## Comprobado
- El paseo empieza en el punto marcado en las trece zonas (comprobado en la versión 12).
- «Anotar fachada»: guardar, volver a dibujar y conservar la nota al recargar.
- Índice, orden, enlaces, selector y vista de móvil. Probada solo en Chrome. No se ha medido la fluidez en un equipo real.

## Rehacer
`codigo/`: por zona, `prep.sh` (datos), `calle_zona.py` (plantas, muros y fachadas), `fichas_zona.py` (Juan de Miranda), `tejas_zona.py` (tejados), `copas_zona.py` (sitio de los árboles, por ahora solo en Santa Cruz), `todo_zona.sh` (suelo, pasos, árboles, imagen y paquete); `palm_cand.py` y `palm_clas.py` para las palmeras; `monta11.sh` monta el índice y los HTML. `calle_zona.py` necesita la tabla de plantas del Catastro, que está en el corpus y no se incluye aquí.
