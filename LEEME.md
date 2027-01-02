# Pasea tu clima, versión 27: treinta y nueve zonas de siete islas (2-1-2027)

Idea y prototipo, versiones 1 a 7: Francisco J. Armas Castellano. Versiones 8 a 27: grupo PENSARes (ULL).
Las versiones anteriores se conservan aparte, completas.

## Cómo se abre
Descomprime la carpeta y abre `index.html` con doble clic. No usa internet, salvo el botón que abre Google Street View en otra pestaña.
Hay un archivo por zona. Cada uno funciona solo. Para saltar de una zona a otra tienen que estar en la misma carpeta y con estos nombres. `zonas_lista.js` es la lista de zonas: al añadir otra basta con cambiar ese archivo.

| Zona | Archivo | | Palmeras reconocidas | Muros de jardín, km |
|---|---|---|---|---|
| Breña Alta: San Pedro | `sanpedro.html` | rehecha | 457 | 2,5 |
| Breña Alta: Buenavista de Arriba | `buenavista.html` | rehecha | 91 | 0,1 |
| Breña Alta: Bajamar | `bajamar.html` | rehecha | 96 | 0,6 |
| Breña Alta: San Isidro | `sanisidro.html` | rehecha | 76 | 0,5 |
| Güímar centro | `guimar.html` | como en la 26 | 146 | 3,6 |
| Arafo centro | `arafo.html` | como en la 26 | 53 | 2,4 |
| Candelaria centro | `candelaria.html` | como en la 26 | 91 | 4,5 |
| Icod de los Vinos centro | `icod.html` | rehecha | 311 | 3,5 |
| Güímar: Puertito de Güímar | `puertito.html` | como en la 26 | 45 | 2,8 |
| San Bartolomé de Tirajana: San Fernando | `sanfernando.html` | como en la 26 | 173 | 7,5 |
| Valverde | `valverde.html` | rehecha | 69 | 1,4 |
| Los Llanos de Aridane centro | `losllanos.html` | rehecha | 79 | 3,7 |
| Santa Cruz de La Palma centro | `santacruzpalma.html` | rehecha | 154 | 3,4 |
| San Sebastián de La Gomera | `sansebastian.html` | rehecha | 191 | 2,2 |
| Arona: Los Cristianos | `cristianos.html` | rehecha | 388 | 2,5 |
| Puerto de la Cruz centro | `puertocruz.html` | como en la 26 | 535 | 4,1 |
| La Orotava centro | `orotava.html` | como en la 26 | 287 | 7,0 |
| La Laguna centro | `laguna.html` | como en la 26 | 330 | 4,1 |
| La Laguna: Taco | `taco.html` | como en la 26 | 192 | 6,0 |
| La Laguna: La Cuesta | `cuesta.html` | como en la 26 | 207 | 8,8 |
| Santa Cruz: Ofra y Las Delicias | `ofra.html` | como en la 26 | 391 | 8,5 |
| Santa Cruz: Añaza | `anaza.html` | como en la 26 | 240 | 3,6 |
| Santa Cruz: Meridiano y Cabo Llanos | `meridiano.html` | como en la 26 | 304 | 2,5 |
| Santa Cruz: Duggi y La Salle | `santacruz.html` | como en la 26 | 303 | 6,1 |
| Santa Cruz: El Toscal | `toscal.html` | como en la 26 | 228 | 4,3 |
| San Bartolomé de Tirajana: Playa del Inglés | `maspalomas.html` | como en la 26 | 330 | 8,0 |
| Arucas centro | `arucas.html` | como en la 26 | 370 | 2,4 |
| Santa Lucía: Vecindario | `vecindario.html` | como en la 26 | 170 | 5,6 |
| Las Palmas: Alcaravaneras, Puerto y Guanarteme | `alcaravaneras.html` | como en la 26 | 143 | 5,2 |
| Las Palmas: Schamann | `schamann.html` | como en la 26 | 303 | 6,8 |
| Las Palmas: La Isleta | `isleta.html` | como en la 26 | 75 | 5,0 |
| Las Palmas: Risco de San Nicolás, Triana y Vegueta | `risco.html` | como en la 26 | 280 | 3,6 |
| Telde y Las Palmas: Jinámar | `jinamar.html` | como en la 26 | 283 | 1,8 |
| Telde: San Juan y San Gregorio | `telde.html` | como en la 26 | 307 | 3,4 |
| La Oliva: Corralejo | `corralejo.html` | como en la 26 | 31 | 3,2 |
| Puerto del Rosario centro | `puertorosario.html` | como en la 26 | 186 | 10,9 |
| Yaiza: Playa Blanca | `playablanca.html` | como en la 26 | 421 | 4,0 |
| Arrecife centro | `arrecife.html` | como en la 26 | 277 | 8,7 |
| Teguise: Costa Teguise | `costateguise.html` | como en la 26 | 876 | 3,7 |

## Dónde hace falta sombra primero
`sombra/index.html`: diez tramos de calle por zona, según los trayectos a pie al centro de salud, al colegio y, en Tenerife, a guagua y tranvía. En cada tramo se prueban árboles, toldos, pérgolas o pavimento claro y se ve cuánto baja el calor. El mapa tiene un control de hora, de 8 a 20 h. Son treinta y seis zonas: Bajamar, San Isidro y Buenavista de Arriba no están, porque casi nadie llega a pie al centro de salud.

## Qué cambia respecto a la 26
Solo cambian diez zonas, las que tienen los puntos LiDAR originales (PNOA, tercera cobertura, vuelo de noviembre y diciembre de 2023): Valverde, Los Llanos de Aridane, Santa Cruz de La Palma, San Pedro, Buenavista de Arriba, Bajamar, San Isidro, San Sebastián de La Gomera, Los Cristianos e Icod de los Vinos. Las otras 29 son las de la 26.
- Añadido lo que los puntos clasifican como edificio y no estaba dibujado: 1.516 cuerpos (137.108 m²) y 316 edificios ensanchados (8.870 m²). Se miraron uno a uno 2.040 sitios; los que eran cultivo, plaza, muro o vehículo no se dibujan.
- Quitadas 197 franjas de la versión 26 que los puntos dan como suelo o vegetación (3.118 m²), y corregida la altura de 267, que eran más bajas.
- Quitados 67 cuerpos que no son edificio: pistas, plazas, piscinas y aparcamientos (9.423 m²). Salen de mirar 1.378 dudosos; casi todos eran edificios. También 11 repetidos.
- Sombra, calor y rutas de esas diez zonas, calculados otra vez. El método no cambia.

## Lo que sigue faltando
- En esas diez zonas, alrededor del 1,0 % de lo construido (entre el 0,7 y el 1,4 %, con un 95 % de confianza): 120 cuadros nuevos de 40 m al azar, mirados con la foto y el LiDAR a la vez. Es una estimación a ojo y puede quedarse corta: en la versión 26, una mirada igual dio un 1,3 % y los puntos encontraron bastante más.
- Lo añadido ahora era entre el 3,4 % (sin los bordes) y el 5,8 % (con ellos) de lo construido en las diez zonas. El 5,4 % que daba la versión 26 para las 39 era, por tanto, una cifra razonable.
- En las otras 29 zonas no hay puntos originales y no se ha corregido nada: es probable que falte una proporción parecida, y que sobre alrededor de una de cada diez franjas.
- Lo que se sabe de lo añadido: de 120 al azar, 5 eran falsos y se han quitado, y 6 quedan en duda.
- Hay patios con techo ligero, toldos fijos y depósitos dibujados como edificio, porque los puntos los dan como tal.

## Comprobado en la 27
- Las diez zonas corregidas abren sin errores en Chrome, y también el índice (en ordenador y en móvil) y el salto de una zona a otra. Las otras 29 llevan los datos de la 26, con el número de versión nuevo.
- 150 trayectos al azar en cada una de las diez zonas: todos encuentran camino, salvo 16 en Buenavista, igual que en la 26. Once rozan un edificio entre 8 y 10 m (siete en un mismo punto de Icod). Ninguno tiene un escalón brusco.
- Una ruta completa en cada una de las diez zonas en el navegador, con horas de salida y recorrido, sin errores.
- Frente a la versión 26, el calor medio de la calle a las 14 h cambia 0,02 °C como mucho y la sombra, 0,31 puntos como mucho (las dos, en Los Cristianos).
- Los colores y ventanas de muchas fachadas de esas diez zonas cambian respecto a la 26: son genéricos y se sortean al construir cada zona.
- «Sombra primero»: las 36 zonas y las 13 horas se abren sin errores.

## Qué cambió en la 26 respecto a la 25
- Dibujadas 12.855 franjas y anexos que faltaban junto a edificios ya dibujados, en las 39 zonas (283.236 m²). Las que tienen la misma altura que el edificio lo ensanchan o cierran un patio que está cubierto; 1.313 tienen otra altura y son cuerpos aparte.
- Sombra, calor y rutas de las 39 zonas, calculados otra vez. El método no cambia.

## Lo que faltaba en la 26
- Alrededor del 5,4 % de la superficie construida (entre el 4,8 y el 6,0 %, con un 95 % de confianza): 240 cuadros de 40 m al azar en las 39 zonas, mirados enteros sobre la foto. En esos mismos cuadros, sin las franjas nuevas, sería el 6,7 % (entre el 6,0 y el 7,4 %).
- Las cifras de las versiones 24 y 25 (del 7,6 al 11 %) salen de otros sorteos y de otra mirada: no hay que restarlas de esta.
- Superficie estimada a ojo, en una sola revisión. Parte de la diferencia es de la foto, que inclina los tejados altos.

## Las franjas de la versión 26
- Cómo se eligen: sitios pegados a un edificio donde el LiDAR mide altura y la foto parece tejado (unos 115.000), y una regla que aprende de las que se han mirado a ojo. No se han mirado todas: unas 1.700, entre ellas casi todas las de 60 m² o más.
- Cuántas sobran: de 200 al azar entre las no miradas, 14 no eran tejado o eran dudosas (7 %, entre el 4 y el 11 %). Esas 14 se han quitado. Entre las demás quedarán errores parecidos: patios, aceras o terrazas tomados por tejado.
- No se han tocado las iglesias con forma propia, diecinueve de las veinte casas de Juan de Miranda descritas a mano ni el eje de las calles.
- Unas cien franjas están contadas dos veces, porque caen donde se pisan dos zonas (San Fernando con Playa del Inglés, y Buenavista con San Pedro).
- El contorno es aproximado: el LiDAR es de 1 m y difumina los bordes.
- Lista completa: tablas/CAN_pasea_edificios_corregidos_39zonas_v8_20270102.

## Comprobado en la 26
- Las 39 zonas abren sin errores en Chrome, y también el índice (en ordenador y en móvil) y el salto de una zona a otra.
- 150 trayectos al azar en cada una de las 39 zonas: todos encuentran camino, salvo 16 en Buenavista, igual que en la versión 24. Diecinueve rozan un edificio entre 8 y 21 m (siete en un mismo punto de Icod). Trece tienen un escalón brusco de 1,6 a 2,1 m: diez en dos puntos vecinos de Schamann, uno en La Cuesta y dos en el Risco.
- Una ruta completa en cada zona en el navegador, con horas de salida y recorrido, sin errores, y 152 rutas al azar en doce zonas que se ven enteras en pantalla.
- Frente a la versión 25, el calor medio de la calle a las 14 h cambia menos de 0,01 °C y la sombra, 0,11 puntos como mucho (Puerto del Rosario). Los residentes de una zona cambian un 1,7 % como mucho (Jinámar), porque se reparten por los edificios y hay edificios más anchos en el borde del cuadrado.
- Los colores y ventanas de muchas fachadas cambian respecto a la 25: son genéricos y se sortean al construir cada zona.
- «Sombra primero»: las 36 zonas y las 13 horas se abren sin errores.

## Qué cambió en la 25 respecto a la 24
- Más edificios en las veintinueve zonas anteriores a la versión 22: 2.228 tejados más (114.049 m²). Entre ellos, un colegio entero en Vecindario y la parte central de un edificio grande de Puerto del Rosario.
- Sombra, calor y rutas de esas zonas, calculados otra vez con los edificios nuevos. El método no cambia.
- Las otras diez zonas son las de la versión 24.

## Lo que faltaba en la 25 en esas veintinueve zonas
- Alrededor del 7,6 % de la superficie construida (entre el 6,2 y el 9,1 %, con un 95 % de confianza): 240 cuadros de 40 m al azar, mirados enteros sobre la foto. Con las otras diez zonas la cifra es del 10 al 11 % (más abajo).
- Casi todo son franjas y anexos junto a edificios que ya están dibujados, no edificios enteros. En los edificios altos, parte de esa diferencia es de la foto, que inclina los tejados: la cifra puede ser algo alta.
- Superficie estimada a ojo, en una sola revisión.

## Edificios de la versión 25
- Cada tejado añadido se ha mirado sobre la foto, y los que caían en una calle o eran oscuros, dos veces (en esa segunda revisión se quitaron 34). Se descartaron laderas, contenedores, barcos, piscinas, pistas y árboles.
- 155 llevan una altura supuesta de 2,6 m (11.307 m²), porque el LiDAR no los separa del terreno. La columna altura_es dice cuáles.
- El contorno es aproximado. No se dibujan los invernaderos de cultivo.
- Lista completa: tablas/CAN_pasea_edificios_corregidos_39zonas_v7_20270101.

## Comprobado en la 25
- Las 39 zonas abren sin errores en Chrome, y también el índice (en ordenador y en móvil) y el salto de una zona a otra.
- 150 trayectos al azar en cada una de las veintinueve zonas rehechas: todos encuentran camino. Nueve rozan un edificio entre 8 y 21 m (dos en el Risco y uno en Los Llanos, Los Cristianos, La Orotava, Taco, Arucas, Puerto del Rosario y Meridiano). Doce tienen un escalón brusco de 1,6 a 2,1 m: diez en dos puntos vecinos de Schamann, uno en La Cuesta y uno en el Risco. Salvo el de Taco, ya pasaban en la versión 24.
- Una ruta completa en cada una de esas zonas en el navegador, con horas de salida y recorrido, sin errores, y 152 rutas al azar en doce zonas que se ven enteras en pantalla.
- «Sombra primero»: las 36 zonas y las 13 horas se abren sin errores.

## Qué cambió en la 24 respecto a la 23
- Tres zonas nuevas, pedidas por Serafin el 1-1-2027: Puertito de Güímar, San Fernando de Maspalomas e Icod de los Vinos.
- Más edificios en las siete zonas de la versión 22 (Breña Alta, Candelaria, Arafo y Güímar): 819 tejados más (35.136 m²).
- Las otras veintinueve zonas no cambian. El método de cálculo del calor tampoco.

## CORRECCIÓN: falta más de lo que decíamos
- Las versiones anteriores decían que faltaba por dibujar el 1,5, el 2,5 o el 1,6 % de lo construido. Esas cifras eran demasiado bajas: solo se buscaba donde el LiDAR medía altura, y allí no salen las casas bajas ni las pegadas a una ladera. No hay que citarlas.
- Medido de otra forma (cuadros de 40 m al azar, mirados enteros sobre la foto), en las siete zonas falta alrededor del 10,2 % de la superficie construida (entre el 8,5 y el 12,1 %, con un 95 % de confianza), ya con los tejados añadidos. Son 240 cuadros.
- En las tres zonas nuevas falta alrededor del 11,4 % (entre el 9,0 y el 14,2 %). Son 180 cuadros.
- La cuenta incluye los bordes de edificios dibujados algo corridos, no solo edificios enteros. La superficie se ha estimado a ojo, en una sola revisión.
- Las otras veintinueve zonas se midieron después, para la versión 25 (arriba).

## Edificios de la versión 24
- En las tres zonas nuevas se han añadido 547 tejados (51.407 m²) al dibujo del Catastro, se han quitado 51 cuerpos que en la foto no son un edificio (11.774 m²) y se ha corregido la altura de 59.
- 194 de los tejados añadidos (9.064 m²) llevan una altura supuesta de 2,6 m: se ven en la foto, pero el LiDAR no los separa del terreno. La columna altura_es dice cuáles.
- El contorno de lo añadido sale de la foto y del LiDAR de 1 m, y es aproximado. A veces un solo cuerpo cubre una hilera de casas.
- No se dibujan los invernaderos de cultivo del Puertito, que ocupan una parte grande del cuadrado y dan sombra dentro. Tampoco caravanas, contenedores ni depósitos.
- Lista completa: tablas/CAN_pasea_edificios_corregidos_39zonas_v6_20270101.

## Las tres zonas nuevas
- Puertito de Güímar usa la estación de Güímar (C439J, 115 m), a 2,8 km, ajustada a la costa. San Fernando usa Maspalomas (C639M), a 1,4 km. Icod no tiene estación cercana: mezcla Puerto de la Cruz (57 %) y La Victoria (43 %), con ajuste. El clima de Icod es el menos seguro de los tres.
- San Fernando y Playa del Inglés comparten el 38 % del cuadrado: no hay que sumar residentes ni edificios de las dos.
- El centro de salud de San Fernando está en El Tablero, unos 500 m fuera del cuadrado. El consultorio del Puertito está puesto en el centro de su calle; el edificio exacto no está confirmado.
- Viajes de guagua por parada: solo Icod y el Puertito. En Gran Canaria no están publicados.
- En el Puertito, la foto acaba mar adentro en un rectángulo negro; se ha rellenado con el mar de al lado. Es solo aspecto.
- Nueve iglesias más con su forma: 129 en total. Lista: tablas/CAN_pasea_iglesias_v2_20270101.

## Comprobado en la 24
- Las 39 zonas abren sin errores en Chrome, y también el índice (en ordenador y en móvil) y el salto de una zona a otra.
- 150 trayectos al azar en cada una de las diez zonas nuevas o rehechas: sin saltos de altura. Diez rozan un edificio en 8 o 9 m (siete en un mismo punto de Icod, dos en Buenavista y uno en Arafo). En Buenavista, 16 no encuentran camino dentro del cuadrado.
- Una ruta completa por zona en el navegador, con horas de salida y recorrido, sin errores, y 85 rutas al azar que se ven enteras en pantalla (en Bajamar no cayó ninguna en la red de calles).
- «Sombra primero»: las 36 zonas y las 13 horas se abren sin errores.
- Los tejados añadidos se han mirado uno a uno sobre la foto.

## Qué cambió en la 23 respecto a la 22
- Buenavista de Arriba se ha movido unos 900 m hacia el suroeste, ladera arriba: 550 m de altitud media (entre 382 y 810). El cuadrado anterior, a 438 m, se conserva en la versión 22.
- Corregidos los edificios de las siete zonas que entraron en la 22: Breña Alta, Candelaria, Arafo y Güímar.
- 120 iglesias y ermitas, en 32 zonas, se dibujan con la forma que mide el LiDAR: naves, cúpulas y torres. Antes salían como bloques de viviendas, con ventanas y balcones.
- El método de cálculo del calor no cambia. En las veintinueve zonas anteriores tampoco cambian los datos: solo se ven distintas las iglesias.

## Edificios de las siete zonas
- Qué fallaba: el Catastro dibuja con cero plantas bancos, jardineras, piscinas y patios, y la app los levantaba como casetas (así estaba la plaza de San Pedro). Otros contornos eran más grandes que el edificio, o el edificio ya no era ese.
- Quitados 101 cuerpos (6.424 m²), 29 en San Pedro y 29 en Buenavista; recortados 12; redibujados 7; añadidos 69 (5.945 m²), casi todos en el cuadrado nuevo de Buenavista; altura corregida en 9.
- (Cifra demasiado baja, ver la corrección de arriba.) Lo que falta, con una muestra nueva al azar de 280 sitios: alrededor del 1,6 % de la superficie construida (entre el 1,0 y el 2,4 %, con un 95 % de confianza). En la versión 22 dio 2,5 % (1,7 a 3,4): los dos márgenes se solapan, así que la mejora no está demostrada.
- Lo que sobra: tras la primera ronda, 7 de 210 cuerpos al azar no eran un edificio en la foto (3,3 %; entre el 1,4 y el 6,7 %) y otros 8 eran dudosos; casi todos pequeños y tres de ellos en Buenavista. Después se miraron los 477 cuerpos de Buenavista y 465 sospechosos de las otras seis, y se quitaron los que no eran edificio. No se ha vuelto a medir. Seguirá habiendo casetas y muros mal dibujados.
- La superficie se ha estimado a ojo. En las laderas el LiDAR confunde casas y bancales, y la altura de algunas casas sale baja.
- Lista completa: tablas/CAN_pasea_edificios_corregidos_39zonas_v6_20270101.

## Iglesias
- Salen de los lugares de culto de OpenStreetMap que tienen edificio propio reconocible. No están todas. Lista: tablas/CAN_pasea_iglesias_v2_20270101.
- La forma sale de la superficie LiDAR de 0,5 m, por eso los bordes son algo irregulares y las torres quedan como cajas. Los muros son lisos y claros, sin puertas ni ventanas, porque no están medidos.
- Es solo aspecto: la sombra y el calor ya usaban esas alturas.

## Clima y altitud de Breña Alta
- Altitud media: San Pedro, 345 m; Buenavista de Arriba, 550 m; San Isidro, 536 m; Bajamar, unos 110 m en la parte de tierra. Buenavista es la que llega más arriba, pero de media queda casi igual que San Isidro.
- No hay estación con datos diarios en el municipio. San Pedro, Buenavista y San Isidro usan San Andrés y Sauces (C148F, 362 m), a unos 16 km, ajustada por altitud. Cuanto más lejos de esos 362 m, menos segura: Buenavista y San Isidro son las más dudosas.
- En Buenavista, 1 de cada 6 rutas al azar no encuentra camino, porque el camino real sale del cuadrado.
- Buenavista tiene menos de 700 residentes en el cuadrado, y solo 6 de 139 mayores llegan a pie al centro de salud en menos de 30 minutos: no entra en «Sombra primero».

## Comprobado en la 23
- Las 36 zonas abren sin errores en Chrome, y también el índice (en ordenador y en móvil) y el salto de una zona a otra.
- 150 trayectos al azar en cada una de las siete zonas: sin saltos de altura. Tres rozan un edificio en 8 o 9 m (uno en Arafo y dos en Buenavista). En Buenavista, 16 no encuentran camino dentro del cuadrado.
- Una ruta completa por zona en el navegador, con horas de salida y recorrido, sin errores, y 61 rutas al azar que se ven enteras en pantalla.
- En Bajamar las rutas solo cubren la franja de la costa.
- Las 120 iglesias se han visto una a una en imagen; varias quedaron fuera porque el LiDAR no las dibujaba bien.

## Qué cambió en la 22 respecto a la 21
- Siete zonas nuevas, pedidas por Serafin el 31-12-2026. En Breña Alta (La Palma): San Pedro, Buenavista de Arriba, Bajamar y San Isidro. En Tenerife: Candelaria, Arafo y Güímar.
- Las veintinueve zonas anteriores no cambian de datos ni de cálculo; solo llevan la corrección de abajo y enlazan a las nuevas.
- Corregido un fallo que venía de la versión 15: al dibujar algunas rutas largas la vista se iba fuera del mapa y la pantalla quedaba en azul. En las seis zonas anteriores probadas pasaba en 21 de 69 rutas al azar. Ahora, 417 rutas al azar en 35 zonas se ven enteras (en Bajamar se probó una). La ruta y sus tiempos ya eran correctos.
- El método de cálculo del calor no cambia.

## Edificios de las siete zonas nuevas
- Revisados antes de publicar: 1.707 sitios donde el LiDAR mide altura y no había nada dibujado, 493 cuerpos sospechosos y, al azar, 560 sitios vacíos y 210 cuerpos, todos sobre la ortofoto. Añadidos 767 (137.796 m²) y quitados 93.
- (Cifra demasiado baja, ver la corrección de arriba.) Lo que faltaba tras las dos primeras rondas, con una muestra al azar de 280 sitios: alrededor del 2,5 % de la superficie construida (entre el 1,7 y el 3,4 %, con un 95 % de confianza). Es más que en las veintinueve anteriores (1,5 %), porque hay más casas sueltas, cuartos de aperos y laderas. Después se dibujaron los más claros de esa muestra; no se ha vuelto a medir.
- Lo que sobra: de 210 cuerpos al azar, 2 no son un edificio en la foto (1,0 %; entre el 0,1 y el 3,4 %) y otros 5 son dudosos. Los dos se quitaron.
- La superficie se ha estimado a ojo. En las laderas el LiDAR confunde casas y bancales, y la altura de algunas casas sale baja.
- En Candelaria y Arafo se han dibujado como edificio tres cubiertas claras que pueden ser invernaderos.
- No se dibujan contenedores, camiones, depósitos ni pantalanes de los puertos.

## Clima de las siete zonas nuevas
- Breña Alta no tiene estación con datos diarios. San Pedro, Buenavista y San Isidro usan San Andrés y Sauces (C148F, 362 m), a unos 16 km, ajustada por altitud. Bajamar mezcla esa estación (23 %) y el aeropuerto (C139E, 33 m). Son estimaciones; la menos segura es San Isidro.
- Candelaria: Güímar (C439J, 115 m). Arafo: C438N (463 m, término de Candelaria); los días pueden salir alrededor de 1 °C más cálidos que los reales. Güímar: media de las dos según la altitud (53 y 47 %).

## Altitud y situación en Breña Alta
- San Pedro, 345 m de media; Buenavista de Arriba, 438 m (cuadrado de la versión 22); Bajamar, unos 110 m en la parte de tierra; San Isidro, 536 m. San Isidro queda más alta que Buenavista.

## Otros límites de las siete zonas
- Las palmeras se han reconocido de forma automática y no se han revisado una a una.
- Paradas de guagua: solo en Tenerife. La parada 7029, Candelaria (T), tiene 1.223 viajes al día con la misma parada de subida y de bajada [VERIFICAR].
- El Puertito de Güímar está a unos 4 km del centro: desde la versión 24 tiene su propio cuadrado.
- Los datos sociales son de residentes.

## Comprobado en las siete nuevas
- Las siete abren sin errores en Chrome, y también el índice y el salto desde una zona anterior a una nueva.
- 150 trayectos al azar por zona: todos con camino y sin saltos de altura. En Arafo, uno roza un edificio (9 m).
- Una ruta completa por zona en el navegador, con horas de salida y recorrido, sin errores.
- El paseo empieza en el punto marcado en todas.
- En Bajamar las rutas solo cubren la franja de la costa. La urbanización de la ladera queda aparte: dentro del recuadro solo se une con la playa por una vía rápida, que no se usa a pie.

## Qué cambió en la 21 respecto a la 20
- Añadidos 1.376 edificios o partes (198.211 m²) que faltaban. Se han buscado en todo lo que el LiDAR mide con altura de edificio y no estaba dibujado (34.932 sitios); un clasificador los ordenó y se miraron 2.800 sobre la ortofoto. El contorno sale del LiDAR de 1 m y es aproximado.
- El Edificio Central de la Universidad, en La Laguna, tiene fachada, portada y escalinata dibujadas a mano a partir de fotos de la propia universidad, que no se incluyen. Las medidas son aproximadas.
- Botón «Avisar de un error» en la ficha de cada edificio y de cada punto de la calle. El aviso se queda en el aparato hasta que se copia o se descarga. Lleva el punto y la zona, sin datos de la persona.
- (Cifra demasiado baja, ver la corrección de arriba.) Lo que sigue faltando, medido con otra muestra al azar de 280 sitios de esta versión: alrededor del 1,5 % de la superficie construida (entre el 1,0 y el 2,0 %, con un 95 % de confianza). El 1,1 % son cuerpos enteros y el 0,4 %, bordes de edificios ya dibujados. Muchos son casetas y anexos de menos de 60 m²; también hay casas pegadas a una ladera, que el LiDAR junta con el terreno. La superficie se ha estimado a ojo. En la versión 20 la misma prueba dio el 1,8 % (1,2 a 2,4): con muestras de este tamaño no se puede asegurar cuánto ha bajado.
- La sobra de edificios no se ha vuelto a medir: el 1,4 % de abajo es de la versión 20.
- Rehechos sombra, calor, árboles y red a pie. El método de cálculo no cambia.
- Zonas, antes y después: están en la carpeta de la versión 21.

## Qué cambió en la 20 respecto a la 19
- Quitados 1.001 cuerpos (56.347 m²) que eran jardín, árboles, piscina, patio o suelo. El Catastro los incluye en la ficha del edificio, casi siempre con cero plantas, y se dibujaban como un bloque. De ellos, 705 salieron de mirar en la foto 3.894 cuerpos sospechosos y de repasar 211 de los añadidos, entre ellos varios árboles que la versión 19 había dibujado por error como edificio. Ejemplo: la glorieta del edificio central de la ULL, en La Laguna.
- Corregida la altura de 1.386 cuerpos bajos o pequeños que se dibujaban con la altura del edificio entero.
- Añadidos 589 edificios o partes (121.770 m²) que faltaban, elegidos al mirar 1.262 sitios sobre la ortofoto. La búsqueda de la versión 19 los había dejado fuera.
- La escalinata del edificio central de la ULL se dibuja como escalera, con el contorno del Catastro adaptado y las cotas del LiDAR. El número de peldaños es aproximado.
- Rehechos sombra, calor, árboles, fachadas y red a pie. El método de cálculo no cambia. La escalinata se ve, pero no cuenta como obstáculo en el cálculo.
- Error que queda, medido con 420 edificios al azar de la versión entregada, mirados uno a uno en la ortofoto: 6 no son un edificio en la foto (1,4 %; el valor real está entre el 0,5 y el 3,1 %, con un 95 % de confianza) y otros 4 son dudosos. En cuatro de los seis, el LiDAR sí mide un cuerpo alto: pueden ser derribos u obras entre los dos vuelos. Las muestras de las pasadas anteriores dieron 2,4 % (6 de 252), 1,8 % (6 de 336) y 1,4 % (6 de 420).
- En la misma muestra, la altura dibujada está a menos de 2 m del LiDAR en 398 de 420 y a menos de 4 m en 414. No es una prueba independiente: las alturas salen de ese mismo LiDAR.

## Lo que puede seguir mal en los edificios
- Siguen faltando casetas, anexos y alguna casa pegada a una ladera (ver arriba), y edificios en la franja de 15 m del borde de cada zona.
- En diez sitios el LiDAR mide un edificio y la foto enseña un solar. Se dejan como en la foto: no sabemos cuál es más reciente.
- Los desplazamientos del Catastro solo se corrigen en edificios sueltos o manzanas completas y a partir de unos 3 m. El LiDAR está corrido entre 1 y 2 m respecto al Catastro, así que algún bloque recolocado en la 19 puede estar movido de más en esa medida.
- Donde el LiDAR no da altura, se ponen 3,2 m por planta del Catastro.
- Ventanas, balcones y colores de fachada son genéricos, salvo en las calles trabajadas con foto y en el Edificio Central de la ULL.
- Otras escalinatas, rampas y porches no se dibujan.
- Puentes, pasos inferiores y carreteras hundidas (Jinámar, Meridiano, La Laguna) tienen el nivel del suelo aproximado.
- No se dibujan invernaderos (Arucas, Vecindario), contenedores ni las tuberías de la refinería.

## Qué cambió en la 19 respecto a la 18
- Edificios corregidos en las 29 zonas. Al dividir cada edificio en cuerpos, la parte baja pegada a una torre se tomaba por un patio y se borraba, así que algunas casas salían planas. Era un fallo del proceso, no del LiDAR.
- Añadidos 2.516 cuerpos de edificio (511.010 m²): 1.749 con el contorno del Catastro y 767 con el borde medido en el LiDAR.
- Quitados 169 que en realidad eran aparcamiento, patio o solar, y recortados 219, donde el LiDAR mide suelo. En total, 134.238 m². Donde dos zonas se solapan, un edificio puede contarse dos veces.
- Recolocados 269 edificios o grupos de casas que el Catastro sitúa entre 3 y 7 m fuera de su sitio, sobre todo en La Cuesta y Puerto de la Cruz. Van ahora donde los mide el LiDAR.
- Se han rehecho con ello sombra, calor, árboles, fachadas y red a pie. El método de cálculo no cambia.
- Comprobado: las 29 zonas abren sin errores en Chrome, y 150 trayectos al azar por zona tienen todos camino. Quedan cinco roces con edificios y dos sitios con salto de altura (La Cuesta y Schamann).
- Lista completa con coordenadas: tablas/CAN_pasea_edificios_corregidos_39zonas_v6_20270101. Resultados por zona, antes y después: están en la carpeta de la versión 19.

## Qué cambió en la 18 respecto a la 17
- Solo el aspecto: logo de Pensares, colores, letras y cabecera de los portales del grupo, en el índice y en las 29 zonas. El índice tiene tema claro y oscuro.
- No cambian los datos, el cálculo del calor ni las rutas. Todas las zonas dicen ya «versión 18».
- La sombra calculada se ha comparado con la de las fotos aéreas: ver `contraste_sombra_ortofoto_v1`.
- Comprobado: las 29 zonas abren sin errores en Chrome con el diseño nuevo; el índice, en ordenador y móvil.

## Qué cambió en la 17 respecto a la 16
- Cuatro zonas nuevas, pedidas por Serafin el 29-12-2026: Alcaravaneras, Puerto y Guanarteme, y La Isleta, en Las Palmas; Ofra y Las Delicias, y El Toscal, en Santa Cruz.
- Las veinticinco zonas anteriores no cambiaron de datos.

## Límites de las cuatro zonas nuevas
- Las palmeras se han reconocido de forma automática (probabilidad mayor de 0,6) y no se han revisado una a una.
- Se han quitado a mano o por color y forma los barcos, grúas, contenedores, pistas cubiertas y focos que el LiDAR tomaba por árboles. Pueden quedar otros.
- Ofra comparte el 14 % de su recuadro con La Cuesta y el 4 % con Duggi. El Toscal comparte el 4,5 % con Duggi.
- Los datos sociales son de residentes: en Las Canteras y el Puerto falta la población flotante.

## Clima de las cuatro zonas nuevas
- Alcaravaneras y La Isleta: C659M, Plaza de la Feria (15 m), a 2,7 y 4,2 km. No hay estación con datos diarios en el Puerto de La Luz. De junio a septiembre la máxima de la estación es 1,5 °C más alta que la referencia a 1 km (1990-2019), así que pueden salir algo más calurosas de lo real, sobre todo cerca de Las Canteras. En La Isleta el viento real puede ser mayor.
- El Toscal: C449C, Santa Cruz (35 m), a 1,2 km.
- Ofra: media de Santa Cruz (73 %) y Los Rodeos (27 %) según la altitud, como La Cuesta. Es una estimación.

## Comprobado en las cuatro nuevas
- 150 trayectos al azar por zona: todos con camino, sin saltos de altura y sin cruzar edificios. Una ruta completa por zona en el navegador, con horas de salida y recorrido, sin errores.
- El paseo empieza en el punto marcado: 29 puntos por zona, ninguno fuera de sitio.
- La portada, el filtro por isla, el selector y el salto desde un archivo de la versión 16 a una zona nueva. Probado solo en Chrome.

## Tablas
Carpeta tablas/: zonas (CAN_pasea_tu_clima_39zonas_v27_20270102) edificios corregidos (CAN_pasea_edificios_corregidos_39zonas_v6_20270101) e iglesias (CAN_pasea_iglesias_v2_20270101), en xlsx, csv, parquet y gpkg. Las de la versión 17 quedan superadas.

## Rehacer la corrección de edificios
`codigo/correccion_edificios/`: `busca.py` y `filtra.py` (candidatos), `decide.py` y `segunda.py` (lo decidido a ojo), `corrige.py` (aplica), `tercera.py`, `cuarta.py` y `quinta.py` (correcciones de la 20), `escal.py` (escalinata), `rehace.sh` (cada zona), `audita.py` y `muestra.py` (comprobación); de la 21, `falta21.py`, `clas21.py`, `etq.py` y `sexta.py` (lo que faltaba), `queda2.py` (lo que queda), `rehace21.sh`, `tabla21.py`. Necesita los contornos del Catastro, que están en el corpus.

## Rehacer lo de la versión 27
`codigo/correccion_edificios/`: `ma27.py` (sitios que ven los puntos), `no27.txt` y `quita27.txt` (descartados y quitados a ojo), `diez27.py` (dibujo), `n41.py` y `mide41.py` (lo que falta), `una27.sh`, `entrega27.sh`.

## Rehacer lo de la versión 26
`codigo/correccion_edificios/`: `fs26.py` (candidatas), `rasg26.py`, `cla26c.py` (regla), `diez26.py` (dibujo), `ve28.py` (mirarlas), `no26.txt` (quitadas a ojo), `n39.py`, `mide39.py` (lo que falta), `una26.sh`, `entrega26.sh`.

## Rehacer lo de la versión 25
`codigo/correccion_edificios/`: `rf25.py`, `fil2_29.py`, `fil3_29.py`, `gran29.py`, `sel29.py`, `pz29.py`, `seg29.py`, `sm29.py` (y los `30`), `manp.py`, `quince.py` (lo añadido), `n29.py`, `mide29.py` (lo que falta), `una25.sh`, `entrega25.sh`.

## Rehacer lo de la versión 24
`codigo/correccion_edificios/`: `onceava.py` (siete zonas), `trece.py` y `doce.py` (tres nuevas), `gran.py` y `catorce.py` (naves e hileras), `n25.py`, `n27.py`, `mide27.py` (lo que falta), `base24.sh`, `post24.sh`, `entrega24.sh`. `codigo/zonas_v24/`: datos y clima de las tres zonas.

## Rehacer lo de la versión 23
`codigo/correccion_edificios/`: `cero23.py`, `bv23.py`, `nov_ops.py`, `novena.py`, `chico.py`, `decima.py` (edificios), `n23.py`, `sob23.py`, `queda23.py` (error), `todo23.sh`, `entrega23.sh`. `codigo/iglesias/`: `cand.py`, `sel.json` (las elegidas), `malla.py`, `pack23.py`.

## Rehacer las siete zonas de la versión 22
`codigo/zonas_v22/`: `baja7.py`, `centros7.py`, `centros7b.py`, `une7.py`, `lid7.py` y `orto7.py` (datos), `coloca7.py` (recortes del Mac), `clima7.py` y `config_12.py` (clima y configuración). `codigo/correccion_edificios/`: `aud7.sh`, `clas22.py`, `septima.py`, `ronda22.py`, `octava.py` (edificios), `queda22b.py` (error), `todo22.sh` y `entrega22.sh`.

## Rehacer las cuatro zonas de la versión 17
`codigo/`: `centros4.py`, `centros4b.py`, `lid4.py` y `orto4.py` (datos), `coloca4.py` (recortes del Mac), `config_12.py` (clima y configuración), `zona12.sh` (cada zona), `fin12.sh` (pruebas y paquete), `monta11.sh` (índice y HTML). `calle_zona.py` necesita la tabla de plantas del Catastro, que está en el corpus y no se incluye aquí.

## Qué cambió en la 16 respecto a la 15.1
- Doce zonas nuevas, pedidas por Serafin el 29-12-2026. Barrios vulnerables: Jinámar, Risco de San Nicolás, Taco y Añaza. Ciudades: Telde, Arucas, La Orotava y Puerto de la Cruz. Zonas turísticas: Playa del Inglés, Corralejo, Costa Teguise y Playa Blanca.
- La portada se puede filtrar por isla.
- Las trece zonas anteriores tienen los mismos datos y los mismos cálculos.

## Límites de las doce zonas de la versión 16
- Las palmeras se han reconocido de forma automática (probabilidad mayor de 0,6; en validación cruzada acierta el 89 % y encuentra el 86 %) y no se han revisado una a una.
- Se han quitado a mano o por color y forma invernaderos, pistas cubiertas, torres eléctricas, focos, escolleras y obras que el LiDAR tomaba por árboles. Pueden quedar otros. Los edificios en obras o posteriores al Catastro usado no están.
- En Risco y en Arucas quedan tres rutas de 1.800 con un roce de 11 m con un edificio.
- El Risco se solapa en un 29 % con Schamann. Jinámar une datos de Telde y de Las Palmas.
- Los datos sociales son de residentes: en las zonas turísticas falta la población flotante.

## Clima de las doce zonas de la versión 16
- Risco: C659M, Plaza de la Feria. Puerto de la Cruz: C459Z, hasta el 1-7-2026. Playa del Inglés: C639M. Playa Blanca: C019V.
- Jinámar: C649R, Melenara, en la costa, a 6 km. Añaza: C449C, Santa Cruz, a 6 km. Arucas: C669B, a 3 km y unos 160 m más baja.
- Taco (Santa Cruz y Los Rodeos), Telde (Melenara y Doramas) y La Orotava (Puerto de la Cruz y La Victoria): media de dos estaciones según la altitud, como La Cuesta. Es una estimación.
- Corralejo: C019V, Playa Blanca, a 14 km, al otro lado del estrecho. Costa Teguise: C029O, aeropuerto, a 11 km; los días de más calor puede salir más cálida que la real.

## Comprobado en las doce zonas de la versión 16
- 150 trayectos al azar por zona: todos con camino y ninguno con saltos de altura. Una ruta completa por zona en el navegador, con 14 horas de salida y recorrido, sin errores.
- El paseo empieza en el punto marcado: 30 clics por zona.
- Probado solo en Chrome.

## Qué cambió en la 15.1 respecto a la 15
- Las rutas ya no saltan entre un puente y la calle de debajo: a un puente solo se entra por sus extremos y a su altura.
- Las rutas ya no atraviesan edificios. Donde el eje de la vía en el mapa roza una casa, se va por el lado libre; pueden quedar roces de unos metros donde mapa y edificio no casan.
- «El más rápido» nunca sale más lento que «el más fresco».
- Subidas, bajadas y minutos usan el perfil del camino suavizado en 12 m, porque el relieve de 2 m mete escalones que no están en la calle.
- El botón «En el mapa» ya no se apaga al pulsarlo dos veces.
- Comprobado con 150 trayectos al azar en cada zona (pruebas/r7_.mjs). El cálculo del calor no cambia.

## Qué cambió en la 15 respecto a la 14.2: rutas de A a B
- Pestaña «Ruta»: se marcan salida y llegada en el mapa, o se escribe una calle o un lugar. Salen el camino más rápido y el más fresco, con minutos, metros, sombra, calor sentido a lo largo del recorrido y calor acumulado (grados de UTCI por encima de 26 °C, sumados minuto a minuto). Se eligen el paso y el rodeo máximo.
- «Comparar horas de salida»: el mismo trayecto de 8 a 21 h, con la mejor y la peor hora.
- «Dónde falta sombra»: los tramos seguidos al sol que más calor suman. Si se ponen árboles o toldos, la ruta se vuelve a calcular y enseña el antes y el después.
- «Recorrerlo»: la cámara sigue el camino, acelerada, con el calor de la hora a la que se pasa por cada punto.
- La red sale de las calzadas y aceras de la cartografía y de las vías de OpenStreetMap (ODbL), en celdas de 2 m. No usa autopistas, túneles ni accesos privados, y prefiere aceras y pasos. Donde no hay acera cartografiada, el borde de la calle hace de acera.
- Límites: solo dentro de cada zona de 1,6 km; no cuenta semáforos, obras ni accesibilidad; en puentes y viaductos el nivel es aproximado; hay sendas sueltas que no conectan con el resto y no se usan. Valores de modelo, sin validar en la calle.
- Contraste en Santa Cruz: en 40 trayectos al azar, la distancia es, en la mediana, un 9 % menor que por los ejes de OpenStreetMap, porque se puede cruzar y acortar por las esquinas.

## Qué cambió en la 14.2 respecto a la 14.1
- Árboles: en las once zonas que faltaban se dibujan donde la ortofoto enseña su copa. De 52.318 árboles de esas zonas, 3.874 no tienen copa visible y ya no se dibujan (en la muestra revisada a ojo eran casi todos tejados, coches, farolas o muros). Alguno en sombra o sin hojas puede faltar, y quedan algunos falsos sobre cubiertas o pistas verdes. En Puerto del Rosario solo cambian 5. El cálculo sigue con los medidos por el LiDAR.
- Azoteas planas: cada parte queda a un solo nivel y los saltos son paredes verticales, en vez de rampas onduladas. El contorno de esos saltos es aproximado y puede verse quebrado. Los tejados de teja, las casas antiguas y las naves grandes no cambian.

## Qué cambió en la 14.1 respecto a la 14
- «Pasear desde lo alto»: la cámara ya no sube ni baja a saltos. En 10.000 fotogramas simulados por zona (7.200 en Santa Cruz de La Palma), el mayor cambio de altura es de 23 cm por fotograma. A cambio, algún edificio alto puede tapar un momento el punto; la marca se sigue viendo.
- A pie, los nombres pintados en el suelo se repiten más.

## Qué cambió en la 14 respecto a la 13.2
- «Pasear desde lo alto»: el mismo recorrido con la cámara detrás y por encima de las casas. Se ve sobre todo lo que sale de datos: planta y altura de cada edificio, ortofoto en los tejados, árboles y suelo. «Más cerca», «Más lejos», la rueda del ratón o arrastrar cambian la distancia. «Bajar a la calle» pasa al paseo a pie en el mismo punto. La temperatura es la de la calle, no la de la cámara.
- Nombres de calle de OpenStreetMap: rótulos pequeños desde lo alto y en el mapa cercano; a pie, pintados en el suelo y junto a la temperatura, con el cruce más próximo. Se ocultan con un botón. Donde OpenStreetMap no tiene nombre no se pone nada. Sin contrastar con el callejero municipal.
- Inicio del paseo: si se marca el mar, empieza en la calle más cercana a menos de 200 m; si no hay, avisa. Al cerrar la ficha del punto ya no se pierde la marca.
- Fachadas de las trece zonas: composiciones que se repiten por columnas (balcones, balcones metidos, ventanas anchas y galerías), barandillas completas y menos paredes ciegas. SON VEROSÍMILES, no copiadas de la realidad: solo Juan de Miranda está leída en fotos.
- Meridiano: los árboles se dibujan donde la ortofoto enseña su copa. De 5.263, 367 no tienen copa visible y no se dibujan. El cálculo sigue con los medidos por el LiDAR.

## Qué cambió en la 13.2 respecto a la 13.1
- Juan de Miranda, última ronda: fachadas con varios cuerpos descritas cuerpo a cuerpo; galería de lado a lado y balcón corrido en 6394025; ventana ancha en 6394022 y 6394024; balcón metido en 6294242; los dos balcones de 6394021; teja en 6294236; aleros más anchos y con canto; persianas del color de la carpintería; salmón menos anaranjado.
- Diez árboles delante de esas casas se dibujan con la copa abierta, porque las fotos enseñan ahí arbustos o setos, y uno pasa a palmera. Su sitio y su altura siguen siendo los del LiDAR.

### Lo que sigue siendo aproximado en Juan de Miranda
- La posición y el tamaño exactos de ventanas, puertas y balcones, y el vuelo de los aleros.
- Lo que tapan muros, setos o árboles en las fotos: casi todas las plantas bajas.
- Las fotos son casi todas de julio de 2015: puede haber cambios.
- Cuatro casas (6394018, 6394001, 6294243 y 6394028) solo tienen color.
- No se dibujan la piedra de muros y esquinas, los portones, los toldos ni los torreones retranqueados.
- La forma de los árboles y el suelo de los jardines, que se ve borroso de cerca.
- El tejado de 6294236 son dos cubiertas a cuatro aguas puestas a mano, con subida supuesta.

## Qué cambió en la 13.1 respecto a la 13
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

## Clima de las trece primeras zonas
Seis zonas tienen un clima menos seguro, porque su estación está lejos, a otra altitud o le faltan datos; cada una lo explica en su apartado de método. De las nuevas:
- Puerto del Rosario: C249I, aeropuerto, a 6,2 km.
- Los Llanos: C117Z, Tijarafe, a 733 m, unos 390 m más alta que la zona. Es probable que Los Llanos sea más cálido.
- San Sebastián: C329Z. Valverde: C928I, desde el 19-6-2020. Meridiano: C449C.
- Santa Cruz de La Palma: C139E, aeropuerto, ventoso y quizá con noches más cálidas.

Sin validar con medidas a pie de calle.

## Cálculos
No cambian. En las siete zonas anteriores, los mapas de calor son idénticos a los de la 10.2 (en la 15 se ha comprobado que las trece zonas dan lo mismo que la 13.2).

## Comprobado
- Rutas: 40 trayectos al azar por zona, todos con camino, y una ruta completa por zona en el navegador (dibujo, 14 horas de salida y recorrido), sin errores.
- El paseo empieza en el punto marcado: 30 clics por zona sobre el mapa, a pie y desde lo alto. Todos los puntos de calle o suelo, a menos de 0,5 m; los de edificio o mar, en la calle más cercana.
- «Anotar fachada»: guardar, volver a dibujar y conservar la nota al recargar.
- Índice, orden, enlaces, selector y vista de móvil. Probada solo en Chrome. No se ha medido la fluidez en un equipo real.

## Rehacer
`codigo/`: por zona, `prep.sh` (datos), `calle_zona.py` (plantas, muros y fachadas), `fichas_zona.py` (Juan de Miranda), `tejas_zona.py` (tejados), `copas_zona.py` (sitio de los árboles), `vias_zona.py` (nombres de calle), `red_zona.py` (red a pie) y, al final, `miranda_fin.py` (retoques de Juan de Miranda), `todo_zona.sh` (suelo, pasos, árboles, imagen y paquete); `palm_cand.py` y `palm_clas.py` para las palmeras; `monta11.sh` monta el índice y los HTML. `calle_zona.py` necesita la tabla de plantas del Catastro, que está en el corpus y no se incluye aquí.
