# Dos mareas al día — notas de diseño

Decimoséptima exposición del laboratorio. Prefijo `mareas-`, rutas `/dos-mareas-al-dia/` y `/en/two-tides-a-day/`. Versión 1, del 23 de diciembre de 2026. Las mareas estaban entre las ideas pendientes desde las primeras instrucciones del proyecto. El autor pidió el plan y, de los tres alcances que se le propusieron, eligió «Tres salas». El título, el prefijo, las rutas y el título de la nota asociada iban en el plan y no los objetó; quedan fijados cuando él fusione el PR. Lo que cambió al construirla está en «Cambios respecto al plan».

## La idea que organiza todo

El dibujo de los libros, la Tierra con dos bultos de agua, tiene una parte de verdad y otra que no. La verdad es que hay dos, y el de detrás sale solo en cuanto se deja caer a la Tierra. Lo que no es verdad es que el mar esté donde dice: de los cien puertos de la lista, solo quince tienen la pleamar a menos de una hora del paso de la Luna. La exposición hace las dos cosas. Primero explica el dibujo hasta el final y después lo pone sobre el mapa, al lado del mar de verdad.

El elemento memorable es **el mar entero en movimiento, con un interruptor**. Un mapa del mundo con el mar en cian donde está por encima de su nivel medio y en naranja donde está por debajo, y la Luna pasando sobre él. Un botón lo cambia del mar del dibujo al de verdad, y nada más cambia: ni la hora, ni la Luna, ni los colores.

Tres salas:

1. **Caer.** La Tierra empieza clavada, con un solo bulto. Al soltarla, cae hacia la Luna con todo su mar: 1 935 m en tres horas el centro, 2 001 el agua de delante y 1 872 la de detrás. Vista desde la propia Tierra, eso son dos bultos.
2. **La Luna y el Sol.** El mar del dibujo, estirado por ambos, y un mes de mareas de verdad en el puerto que se elija, con las fases de la Luna. De ahí salen las mareas vivas y las muertas, y el puerto donde la marea se apaga.
3. **El mar.** El mapa. «El dibujo» y «El mar de verdad» son el interruptor; «Dónde coinciden» pinta de verde el mar en el que la pleamar llega con la Luna. Debajo, la curva de uno de cien puertos.

La conclusión es doble, y las dos mitades importan: el dibujo no dice cuándo sube el mar en tu playa (acierta en 16 de cada 100 partes del mar, lo mismo que al azar); y, aun así, el ritmo lo pone la Luna. El recorrido acaba en la segunda a propósito: el riesgo de esta exposición es que alguien salga pensando que la Luna no pinta nada.

## Archivos

- `mareas-data.js`: lo que la exposición elige enseñar: las maneras de mirar, los topes de cada mando, los cien puertos con su huso, las fichas, las notas y el recorrido. Sin texto.
- `mareas-mat.js` (`MAREA`): las cuentas: la caída, el mar del dibujo, las ondas, las pleamares y los pasos de la Luna. Funciones puras, sin DOM ni texto. Usa `luna/luna-astro.js`.
- `mareas-mapa.js` (`MAPA`): el mar entero: despliega el atlas, lo mueve, lo colorea y lo proyecta. También puro.
- `mareas-mar.js` (`MAR`, `ATLAS`) y `mareas-puertos.js` (`QUIEN`, `MEDIDOS`): datos de otros, resumidos. No se editan a mano.
- `mareas-mar-gen.py` y `mareas-puertos-gen.js`: las herramientas que los escriben. No entran en el HTML.
- `mareas-textos.es.js` y `mareas-textos.en.js`: todo lo que se lee.
- `mareas-app.js`: estado, medida, dibujo en un `canvas`, arrastre, controles, lectura, fichas, recorrido, enlace y memoria.
- `mareas-styles.css`, `mareas-template.html`, `mareas-build.js`, `mareas-check.js`.

La posición de la Luna y del Sol y las costas son las de «La misma Luna» (`luna-astro.js`, `luna-mapa.js`): el ensamblado las lee de sus archivos. No hay imágenes ni sonido.

## Modelo de datos (`mareas-data.js`)

- `VISTAS` y `MODOS`: las tres salas, y las maneras de mirar la primera (`clavada`, `suelta`, `tierra`) y la tercera (`dibujo`, `real`, `acierto`).
- `CAIDA` y `LEJOS`: cuántos minutos se deja caer, y a cuántos kilómetros está la Luna. Va de lo más cerca a lo más lejos que llega en la primera mitad de este siglo (356 448 km el 25 de noviembre de 2034 y 406 706 el 14 de marzo de 2002). La comprobación los vuelve a buscar.
- `HUSOS`: los puertos, por trozo de la lista y por huso horario. De ahí sale `PUERTOS`. El huso es el nombre que usa el navegador (`Europe/Madrid`), que ya sabe cuándo cambia la hora cada país.
- `TOPES`: hasta dónde llega el eje de la curva de un puerto. Es el primero en el que cabe la suma de todas sus ondas, y nunca baja de medio metro, para que una marea de nada se vea como lo que es.
- `ANOS`: el calendario va de 2000 a 2050.
- `INICIAL`: con qué se empieza. La hora es la de ahora mismo.
- `CERTEZAS`, `FICHAS`, `NOTAS`, `RECORRIDO`: los cinco niveles, las cinco fichas, las doce notas y las once paradas.

Un puerto con mareógrafo es `{ lat, lon, de, a, g, o }`: quién lo midió, desde qué año y hasta cuál, el nombre del registro y sus ondas, cada una como `M2,1031,731` (milímetros y décimas de grado de retraso respecto a Greenwich). Uno del atlas lleva, en vez de quién y cuándo, a cuántos kilómetros está el punto de mar del que sale.

## Las cuentas (`mareas-mat.js`)

**Caer.** Una gota a *x* km del centro de la Tierra hacia la Luna cae ½·*g*·*t*², con el tirón que la Luna hace justo donde está la gota. En unas horas ese tirón casi no cambia, y por eso basta la cuenta de siempre. Lo que ve la sala son restas: cuánto cae cada gota de más o de menos que el centro.

| La Luna, a | Horas | La Tierra cae | El agua de delante le saca | La de detrás se queda atrás |
|---|---|---|---|---|
| 356 400 km | 3 | 2 251 m | 82,7 m | 78,4 m |
| 384 400 km | 1 | 215 m | 7,3 m | 7,0 m |
| 384 400 km | 2 | 860 m | 29,2 m | 27,8 m |
| 384 400 km | 3 | 1 935 m | 65,8 m | 62,6 m |
| 406 700 km | 3 | 1 729 m | 55,5 m | 52,9 m |

Son gotas sueltas, y la lectura lo dice: el agua del mar pesa, y lo que de verdad la mueve la Luna en el dibujo es medio metro.

**Clavada.** Si algo sujetara la Tierra, el agua notaría el tirón entero de la Luna y se amontonaría hasta que su peso lo aguantara: 21,5 m a cada lado con la Luna a su distancia media (25,0 en lo más cerca y 19,2 en lo más lejos). Se cuenta un tirón igual para toda el agua. Con el de cada sitio saldrían 21,9 delante y 21,1 detrás, y esa diferencia es justo la marea de verdad, que se explica después.

**El mar del dibujo** es la marea de equilibrio: la que tendría un mar que cubriera la Tierra y se pusiera en su sitio al momento. La Luna lo mueve 53,5 cm de pleamar a bajamar y el Sol 24,6, a sus distancias medias.

**Las ondas.** La marea de un puerto es una suma de ondas. Cada una lleva el paso de un movimiento de la Luna o del Sol, que se sabe con exactitud; cuánto mide y con cuánto retraso llega lo dice quien lo ha medido allí. `ONDA` lleva 22 y `MEZCLA`, otras 13 que nacen al frotarse la marea con un fondo poco hondo. Las correcciones por el nodo de la órbita de la Luna, que se balancea en 18,6 años, son las de Schureman (1958), y se toman una vez cada diez días.

**Las pleamares y las bajamares** se buscan cada diez minutos y se afinan con una parábola. Una subida que no llega a un dedo (2 cm, o el 2 % de lo que se mueve ese puerto) no cuenta: es una arruga, no una marea.

**La marea de un día** es lo más que va de una pleamar a la bajamar vecina, entre las que tocan ese día, de medianoche a medianoche en ese puerto. Es la cifra que dan la sala 2, los textos y la nota.

**Una o dos al día.** La proporción entre las ondas de una al día y las de dos, (K1 + O1)/(M2 + S2), es el «número de forma». Por debajo de 0,25, dos parecidas; hasta 1,5, dos desiguales; hasta 3, una o dos; por encima, casi siempre una. De los cien puertos, 51, 34, 9 y 6.

**Cuánto va con la Luna** es el retraso de su onda mayor, contado desde que ella pasa por encima de ese sitio o por el lado contrario. Aquí va al minuto; la página lo redondea a cinco.

| Puerto | 24-12-2026 | 17-12-2026 | La pleamar llega | Forma |
|---|---|---|---|---|
| Cádiz | 3,16 m | 1,54 m | 1 h 33 min después | 0,10 |
| Santander | 3,88 m | 1,96 m | 3 h después | 0,08 |
| Las Palmas | 2,32 m | 1,13 m | 6 min antes | 0,11 |
| Tarifa | 1,30 m | 0,58 m | 1 h 3 min después | 0,05 |
| Málaga | 0,65 m | 0,29 m | 1 h 28 min después | 0,19 |
| Alicante | 0,20 m | 0,09 m | muchos días hay una sola | 1,64 |
| Venecia | 1,15 m | 0,59 m | 2 h 31 min antes | 0,61 |
| Saint-Malo | 10,46 m | 5,20 m | 5 h 59 min después | 0,03 |
| Avonmouth | 11,74 m | 6,98 m | 5 h 41 min antes | 0,02 |
| Tasiujaq | 13,45 m | 8,28 m | 3 h 23 min antes | 0,04 |
| Balboa | 5,11 m | 2,90 m | 3 h 5 min después | 0,07 |
| Colón | 0,52 m | 0,27 m | muchos días hay una sola | 1,72 |
| Port Adelaide | 2,40 m | 1,46 m | 3 h 50 min después | 0,41 |
| Hon Dau | 4,05 m | 1,98 m | casi siempre hay una sola | 14,5 |

## El mar entero (`mareas-mapa.js`)

El atlas va en celdas de un grado, con las ocho ondas mayores en pasos de 5 mm: 44 515 celdas, 130 kB comprimidos y 177 en el archivo. Cada valor se predice con sus vecinos ya conocidos, y se guarda solo lo que falla la predicción, con un codificador aritmético como el de LZMA. Se despliega en un cuarto de segundo, con la página ya pintada.

- **La proyección es la Equal Earth**, que conserva las superficies: en un mapa donde se cuenta qué parte del mar acierta, un trozo tiene que verse tan grande como es. Se centra en el meridiano 11° E: el borde cae en el estrecho de Bering, y no parte ni Siberia ni Alaska.
- **La raya amarilla** es la pleamar de ese momento: donde el mar deja de subir y empieza a bajar. En el mar de verdad solo se dibuja a tres celdas o más de cualquier costa y donde la marea levanta 3 cm.
- **Los puntos sin marea** se buscan dando la vuelta a cada celda: hay uno donde la hora de la pleamar recorre las doce. Con el atlas resumido salen doce en mar abierto.
- **Lo verde** es el mar donde la pleamar de la onda de la Luna llega a menos de una hora de su paso, por encima o por el lado contrario.

| | Atlas sin resumir | Celdas de un grado |
|---|---|---|
| La pleamar llega con la Luna | 16,2 % del mar | 16,3 % |
| Con las horas al azar | 16,1 % | 16,1 % |
| Entre 30° N y 30° S | 5,4 % | 5,5 % |
| Una sola marea al día | 2,9 % | 3,0 % |

La cuenta del azar es 2 h de cada 12 h 25 min. Que el mar de verdad salga clavado en ella no es una ley, es lo que hay. Con media hora de margen da 8,1 % en los dos casos; con dos horas, el mar de verdad se queda en 29 y el azar da 32.

## Las tablas y sus condiciones

### El atlas

`mareas-mar-gen.py` lee EOT20 (Hart-Davis y otros, 2021), hecho en la Universidad Técnica de Múnich con lo que midieron once misiones de satélites entre 1992 y 2019. Más allá de 66° de latitud, el propio atlas rellena con otro modelo, FES2014. Se publica en [SEANOE](https://doi.org/10.17882/79489) con licencia CC BY 4.0. Hacen falta ocho archivos, uno por onda, de 133 megas cada uno:

```
python3 mareas/mareas-mar-gen.py <carpeta>             # compara con lo que hay, sin escribir
python3 mareas/mareas-mar-gen.py <carpeta> --escribe   # lo escribe
python3 mareas/mareas-mar-gen.py <carpeta> --cuentas   # las cifras de la tabla de arriba, con el atlas sin resumir
```

Los que se usaron, bajados el 23 de diciembre de 2026, tienen estas huellas SHA-256:

- `M2_ocean_eot20.nc`: `58b9e8f3aa2c8401029253eece38231a1c2ec0392da80aa2d8e23cbbac4622e3`
- `S2_ocean_eot20.nc`: `92633210cfb76ad2cc46a0e18e9f659be1f07f4b7f63765c28ca83cce7ceced1`
- `N2_ocean_eot20.nc`: `91cec128cf5bd91972ec97fd9041883e38d42d43ee92d76626d351ea6c97fc0e`
- `K2_ocean_eot20.nc`: `3fdc60aa21f82b8a93415fecef678bb5ec2c9f8125512068c0423d459875ffd4`
- `K1_ocean_eot20.nc`: `70d0fad8a5681721fd63791e8e1ff3011ee626d299d74b73329d2fc8f4d51708`
- `O1_ocean_eot20.nc`: `e0af8240abd704f7300ef1d093902d5186614f71999f4c1492e6ddc2909ea45a`
- `P1_ocean_eot20.nc`: `5b5ac32a20d1718566cf6a855c50c7466e6953c8164fe23d1fb8c2daee7454b4`
- `Q1_ocean_eot20.nc`: `80fc9ae965964432bb4006d5fae05e08cfee77b6bea5ef22c38a1f0c1dccaaf8`

Antes de usarlo se comparó con 3 331 mareógrafos de TICON-4, para saber cuánto se le puede pedir.

### Los puertos

`mareas-puertos-gen.js` lee [TICON-4](https://doi.org/10.17882/109129) (Hart-Davis, Dettmering y Seitz, 2025), que reúne las ondas de 4 838 mareógrafos, también con licencia CC BY 4.0. Es un solo archivo, `TICON_4.csv`, de 47 MB, con esta huella: `cea4a8d11cea3d7a5db02d3b75662c32a1459c262c4427b0eb28bb4fca5de366`.

```
node mareas/mareas-puertos-gen.js <TICON_4.csv>             # compara, sin escribir
node mareas/mareas-puertos-gen.js <TICON_4.csv> --escribe   # lo escribe
```

Entran 92, y de cada uno las ondas de una al día o más deprisa que llegan a 4 mm: entre 3 y 32. Las lentas (de medio mes, de un mes, de un año) se quedan fuera, porque en ellas mandan el calor, el viento y la presión y no la Luna. La ficha de cada puerto dice quién lo midió y en qué años.

Los otros ocho salen del punto de mar más cercano del atlas, y la página lo dice debajo de su curva, en la lectura y en la ficha:

- **Bilbao, Gijón, Huelva, Valencia y Barcelona**, por las condiciones. TICON-4 toma sus registros del servicio europeo CMEMS. TICON-4 se publica entero con CC BY 4.0, pero la base de datos de Neaps reparte esos con CC BY-NC. En la duda, no entran.
- **Alicante, Hong Kong y San Felipe**, por el reloj.

### Los relojes

Un registro con el reloj cambiado no se nota mirándolo: la curva es la de siempre, a otra hora. Se nota al compararlo con otra medida, porque todas las ondas grandes se van el mismo rato. Se comparó cada mareógrafo con el atlas sin resumir y salieron cinco que no se usan:

| Registro | Cuánto se va | Qué se hizo |
|---|---|---|
| `vigo-208a` | 62 min antes | Se usa el del Instituto Español de Oceanografía |
| `hong_kong-329` | de 42 a 54 min antes | Del atlas |
| `alicante_i` | de 66 a 103 min antes | Del atlas |
| `ijmuiden…-rws` | de 28 a 38 min después | Se usa el histórico de Rijkswaterstaat |
| `san_felipe-307a` | de 38 a 59 min después | Del atlas |

San Felipe es el que más cuesta ver, porque está en lo hondo de un golfo, donde la marea llega tarde de todas maneras. Lo aclararon dos trabajos del CICESE: García-Silva y Marinone (2000) dan 164,5 cm y 64,9° para la onda de la Luna en San Felipe, y Lino Pérez (2004), 66,1° en Puertecitos y 54,6° en la Roca San Jorge, referidos al meridiano 105° O. El atlas da 65° en San Felipe con esa referencia; el registro, 93°.

El aspecto de un reloj cambiado lo tiene también, sin culpa, un puerto del fondo de una bahía. Por eso, los que se separan más de 25 minutos de su celda del atlas se cotejaron uno a uno con otra fuente que diera la hora. Otra copia del mismo registro no vale, y muchas webs de mareas se hacen con TICON-4.

| Puerto | Minutos frente a la celda | Con qué se cotejó |
|---|---|---|
| Vancouver | 317 | Cherry Point, de la NOAA, al otro lado de la frontera: 9 min con Tsawwassen, que es de la red de Vancouver |
| Seattle | 234 | Predicciones de la NOAA (en la comprobación) |
| Melbourne | 204 | Otros cuatro mareógrafos de su bahía, y su misma red en mar abierto: Lorne y Portland, a menos de 7 min del atlas |
| Puerto Madryn | −166 | Tabla de Meteoconsult: las pleamares, a menos de 5 min |
| Southampton | 128 | Portsmouth, a 6 min |
| Pensacola | 103 | Predicciones de la NOAA |
| Auckland | −83 | Atlas sin resumir: 5 min |
| Estocolmo | 79 | Es una onda de 1 cm: no da para más |
| Honolulú | 77 | Predicciones de la NOAA |
| Wellington | −65 | Atlas sin resumir: 7 min |
| Puerto Montt | 55 | Atlas sin resumir: coincide |
| Tasiujaq | 53 | Easton (1972), una campaña en Leaf Basin: 10 min |
| Avonmouth | 49 | Atlas sin resumir: 2 min |
| Cuxhaven | 46 | Tabla de Meteoconsult: 12 min como mucho |
| Hon Dau | 43 | Atlas sin resumir: 7 min |
| Buenos Aires | −43 | Tabla de Meteoconsult: de 12 a 20 min |
| Yakarta | −42 | Atlas sin resumir: 2 min |
| San Francisco | 37 | Predicciones de la NOAA |
| Miami | −32 | Atlas sin resumir: 4 min |
| Tarifa | −32 | Ceuta, de otra red, se va lo mismo del atlas |
| Papeete | −32 | Tabla de Meteoconsult: 17 min como mucho |
| Brest | −32 | Atlas sin resumir: 6 min |
| IJmuiden | −27 | Atlas sin resumir: menos de 10 min |

De los 92, el desfase común a todas sus ondas frente al atlas sin resumir es de 4 minutos en el de en medio y no llega a 10 en 70. Estos minutos están tecleados en `mareas-check.js` (`APARTE`). Si uno cambia, o si aparece otro, la comprobación avisa y hay que volver a buscarle una fuente.

## Cómo funciona la aplicación (`mareas-app.js`)

- **Un `canvas` y tres disposiciones**, las del laboratorio: en filas, en columna y baja. Si al dibujo le falta alto, la interfaz se aprieta por pasos (`APRIETO`, con los mínimos de cada sala). Lo que se dibuja sigue a lo que dice el estado (`S`) desde donde esté (`V`).
- **La sala 1** son 72 gotas y una cuenta. La vista de fuera y la de la Tierra son la misma escena a dos escalas: en la primera se ve caer todo, y en la segunda, lo que unas gotas les sacan a otras. La Tierra y la Luna van a escala entre sí; lo que las separa, no.
- **La Tierra de la sala 2** gira cada día, y con los días pasando deprisa no se vería nada: se dibuja siempre a la misma hora del reloj.
- **La curva del mes** se dibuja una vez en un lienzo aparte. Encima va lo que se mueve.
- **El mapa** calcula el mar en celdas y lo pinta en un lienzo de 1 000 px de ancho como mucho, que se estira. La tierra va en otro, y lo verde, en otro.
- **La curva del día** es como el papel de un mareógrafo: la hora elegida se queda en medio y la curva pasa.
- **La hora de cada puerto.** Todo va por dentro en hora universal. Al escribir se le suma lo que el huso de ese puerto va por delante, que lo sabe el navegador.
- **La lectura** va frase a frase, de más a menos necesaria. Donde falta sitio se le quitan frases enteras y, si no cabe ni la primera, se pone otra más corta (decisión 35); quien usa un lector de pantalla la oye completa (`decir`), cuando el cambio se asienta. La frase que da una cifra principal dice de dónde sale; la siguiente, que la desarrolla, no lo repite. Mientras el mar anda no dice la altura, que cambia sin parar. Su alto crece si hace falta y no encoge hasta la siguiente medida: si no, el dibujo saltaría al arrastrar un mando; y el de la caída se mide antes de empezarla, con todo lo que vaya a decir (`medirAntes`).
- **El panel de un puerto** lleva su título, unas cifras si hay sitio y su curva. Pide 137 px de alto (131 en la disposición baja). Donde no caben, se queda el dibujo solo.
- **Lo que anda solo**, la caída y el mes, da sus cifras a pasos, los mismos en el dibujo, en la lectura y en la ficha: la caída, de cinco en cinco minutos (`enPasos`), y el mes, las del mediodía de cada día (`alDia`). Y la lectura se mide antes con todo lo que va a decir (`medirAntes`), también al cambiar de mes o de puerto y al volver a medir la interfaz.
- **El titular de la sala 1**, «Una sola marea al día» o «Dos mareas al día», busca su sitio midiendo (`sitioTitular`): al empezar, con lo que lo matiza debajo; en columna, si no, en dos renglones encima de la Luna; y, si tampoco, al pie, enfrente de la escala. Donde no cabe en ninguno no se escribe.
- **El toque.** El visor atiende el dedo al levantarlo y anula lo que el navegador manda detrás, como en las demás exposiciones. Del arrastre se ocupa la base (decisión 29).
- **Los enlaces.** `#caer&v=tierra&h=60&d=356400`; `#luna-y-sol&p=port-adelaide&t=2027-05-14`; `#mar&p=cadiz&t=2026-12-24T05:00&v=dibujo`. Las horas, en hora universal; un día sin hora vale por su mediodía. Lo que vale lo de siempre no se escribe, y sin `t` es la hora de ahora mismo. Todo se valida contra los catálogos, sin prototipo. En vez de la sala se puede pedir una de sus maneras de mirar, por su identificador o por el nombre que se lee: `#suelta`, `#released` y `#desde-la-tierra` valen (`leer`, y `partes` en el build). Una dirección a medias, o que no es de aquí, pasa en el acto a decir lo que se ve (`corregirHash`). La dirección se escribe medio segundo después de que quien visita cambie algo, y no antes: lo que la página hace por su cuenta no la escribe (decisión 36).
- **La memoria** guarda la sala, el puerto y la manera de mirar, pero no la hora: al volver, el mar es el de ese momento. Se guarda con el primer cambio de quien visita: abrir la página o un enlace, sin tocar nada, no cambia lo guardado, y el recorrido tampoco.
- **El teclado.** `1`, `2` y `3`, las salas; las flechas, los minutos de caída, los días o la hora, y con mayúsculas, a saltos; espacio, soltar la Tierra o que pase el tiempo; `d`, del dibujo al mar de verdad; `a`, dónde coinciden; `p`, la lista de puertos; `n`, ahora; `r`, el recorrido; `i`, las notas. Re Pág y Av Pág cambian de día o de mes y, en el recorrido, de parada.
- **Las tipografías que llegan tarde.** Se vuelve a medir y a pintar en `document.fonts.ready` y en cada `loadingdone`.

## Decisiones y motivos

1. **Se empieza con la Tierra clavada.** Es el error que casi todo el mundo trae: un solo bulto, hacia la Luna. En vez de corregirlo con palabras, la sala lo dibuja, dice qué saldría de él (una sola marea al día, de 43 m) y pone al lado el botón que lo arregla.
2. **Caer, y no girar.** El segundo bulto se explica a menudo con la fuerza centrífuga. No hace falta, y tomada al pie de la letra lleva a error: si la Tierra cayera derecha hacia la Luna, sin dar vueltas, habría los mismos dos bultos. Lo cuenta una nota.
3. **Gotas sueltas, y dicho.** 65,8 m no es lo que sube el mar. Es lo que una gota le saca a la Tierra en tres horas, y se dice en la lectura y en la ficha. Lo que sí sale de ahí es lo que importa: que son dos bultos, casi iguales, y para dónde van.
4. **La Luna, solo a las distancias que alcanza.** El mando va de 356 400 a 406 700 km. Podría acercarse más y saldría un dibujo más vistoso, pero sería otra Luna.
5. **En la sala 2 solo se arrastra la Luna.** El plan decía «la Luna y el Sol». El Sol tarda un año en dar la vuelta, y arrastrarlo un poco cambiaría la fecha en semanas. Con la Luna basta: cada vuelta es un mes, y pasa por las cuatro fases.
6. **La cifra del dibujo, con el ángulo que se ve.** `recorrido` toma el ángulo entre la Luna y el Sol visto desde encima del polo, que es el del dibujo. El de verdad, contando lo que se apartan del ecuador, cambia algo: en la parada de Port Adelaide, 45 cm en vez de 47. Las que citan los textos, 93 y 25, son las mismas de las dos maneras, y la comprobación lo exige.
7. **La marea de un día, con una sola definición.** Las webs dan la de las próximas horas, la del día siguiente o la media. Aquí siempre es la mayor de las que tocan ese día en ese puerto. Así se puede ir al calendario y encontrar la cifra de un texto.
8. **La altura, desde el nivel medio.** Las tablas oficiales la cuentan desde cerca de la bajamar más baja, para que quien navega sepa cuánta agua tiene debajo. Aquí se compara el mar con su sitio de siempre, y así sale también en el mapa.
9. **«No sirve para navegar», siempre debajo de la curva.** No se quita aunque falte sitio: se acorta. Está además en la lectura, en la ayuda y en la primera de las notas.
10. **Dieciséis de cada cien, junto al azar.** Sola, la cifra parece poco, pero no se sabe comparada con qué. Al lado de las 16 que saldrían repartiendo las horas a suertes dice algo más fuerte: donde el dibujo acierta, acierta por casualidad.
11. **Una hora de margen.** Es una elección, y se dice. Con otro margen cambian las dos cifras a la vez, la del mar y la del azar.
12. **El mismo mapa y la misma escala de color para los dos mares.** Del metro en adelante el color ya no cambia. Si cada uno llevara la suya, el del dibujo parecería tan movido como el de verdad.
13. **Cian, por encima; naranja, por debajo.** El amarillo es lo que se señala: la raya de la pleamar, sus horas y el Sol. El verde solo sale en «Dónde coinciden». Ningún color va solo: hay una curva, una altura con su signo o una leyenda.
14. **El atlas, para el mapa; los mareógrafos, para los puertos.** El atlas es menos fino junto a la costa, y los mareógrafos no saben nada de mar adentro. Donde un puerto sale del atlas, se dice.
15. **Cien puertos.** Dieciocho españoles y veinticuatro de la América que habla español, que son los que buscará quien lee en español. El resto, repartidos por los demás mares. Están los que cuentan algo (Colón y Balboa, Port Adelaide, Hon Dau, Tasiujaq) y los que se van a buscar.
16. **Los puertos se eligen por su nombre.** El nombre es la lista: se pulsa y se abre. En el mapa, un toque elige el más cercano, sin que haya que atinar.
17. **La hora es la de ese puerto.** Es la que daría su tabla de mareas. Los enlaces van en hora universal para que valgan igual desde cualquier sitio.
18. **El recorrido va a días de verdad.** La luna llena del 24 de diciembre de 2026, el cuarto de una semana antes y el 15 de mayo de 2027 en Port Adelaide. Las cifras de sus textos son las que se ven en la curva, y la comprobación las recalcula.
19. **Port Adelaide, para las mareas muertas.** Donde el Sol mueve el mar tanto como la Luna, las muertas no son la mitad: casi no hay. Es la prueba más clara de que el Sol también cuenta.
20. **Panamá.** Dos orillas a 56 km con la misma Luna encima y diez veces más marea en una que en otra. No hace falta explicar nada más.
21. **Acaba en el ritmo.** La última parada dice qué pone la Luna, y la comprobación exige que siga siendo la última.
22. **Niveles de certeza propios.** `med` (sale de medidas publicadas), `cal` (cuenta exacta), `mod` (modelo), `doc` (leído en su fuente) y `convenio` (una elección declarada).
23. **El atlas es «modelo» y no «medido».** Está hecho con medidas, pero lo que da en cada punto es el resultado de ajustarlas, y más allá de 66° es directamente otro modelo.
24. **Enlaza con tres vecinas, y ellas con esta.** «La misma Luna», por la fase de esa noche; «Suma de ondas», porque una marea es eso, y «El mapa que miente», por qué el mapa tiene esa forma, que se abre ya en la Equal Earth. Las tres enlazan de vuelta desde su ayuda.
25. **«La Coruña» en español y «A Coruña» en inglés.** El español de la página escribe los nombres en español.
26. **En inglés.** *Bulge* para el bulto, *the drawing* para el dibujo de los libros, *the textbook sea* para su mar, *the real sea*, *spring and neap tides*, *high tide* y *tide gauge*. «Clavada» es *pinned* y «suelta», *released* (hasta el 26 de diciembre de 2026, *loose*, que también es «floja»). A los puntos sin marea no se les pone nombre técnico en ningún idioma: la leyenda dice «aquí la Luna no mueve el mar» y *the Moon doesn’t move the sea here*.
27. **La fase, la del calendario.** En la sala 2 se elige un día y no una hora, así que el 24 de diciembre de 2026 es de luna llena entero, en la hora de cada puerto, aunque la luna llena sea a las 2:28. «La misma Luna» llama llena a la que está a menos de medio día del instante exacto: con esa cuenta, aquí el mismo día salía «luna menguante» desde el mediodía, y la lectura decía que el Sol «ni ayuda ni estorba» en plena marea viva.
28. **Arrastrar por el mapa no elige un puerto.** Este mapa no se mueve, pero hay quien lo intenta, y al hacerlo le cambiaba el puerto por el más cercano a donde había puesto el dedo. Ahora, si el dedo se mueve más de 12 px, no cuenta como toque.
29. **Un arrastre rápido no se come el toque siguiente.** Con `touch-action: none` la página no se desplaza, pero Chromium sigue tomando un arrastre rápido por un impulso, cree que el toque que viene detrás es para frenarlo y se lo calla: el botón no responde a la primera. Se vio aquí, y la exposición salió con la cura puesta en el visor. Pero les pasaba a todas, y aquí también en los mandos deslizantes, a los que esa cura no llegaba. Desde el mismo 23 de diciembre de 2026 es cosa de la base, que la pone en todas (`base/base-toque.js`; README, «Arrastres rápidos»). Lo que dura depende de lo rápido que vaya el dedo: si recorre 260 px en 200 ms, se pierde cualquier toque del medio segundo siguiente; en 100 ms, del segundo siguiente; en 60, de casi los dos siguientes.
30. **Un nombre no se corta.** El título del panel cabe siempre entero en un renglón. Si le falta ancho, cede antes lo que se sabe por otro lado: deja de decir dónde está el puerto, después el día de la semana o el mes con todas sus letras, y solo al final encoge la letra del nombre.
31. **En los móviles más pequeños se van antes los botones que la curva.** Con el recorrido abierto y sin sitio se retiran la cabecera y los botones de mirar de otra manera, que cada parada ya pone. La curva es lo que la parada está contando.
32. **Cada día dice si el Sol ayuda o estorba.** Fuera de la luna llena, la nueva y los cuartos, la lectura de la sala 2 decía siempre que el Sol «ni ayuda ni estorba del todo», también la víspera de la luna llena, con la marea del dibujo casi en lo más alto. Ahora la compara con la que haría la Luna sola, en los centímetros que se leen, y dice las dos. El Sol ayuda mientras está a menos de unos 50° de la línea de la Luna: algo más de la mitad del mes.
33. **Los nombres bajo los iconos.** Desde el 24 de diciembre de 2026 los iconos de la cabecera llevan su nombre debajo, como en Suma de ondas. Las zonas de 44 px ya las tenía; ahora salen, como los nombres, de `base/base-controles.css`, que la comprobación de la base exige (README, «Estilos»). La opción elegida de un conmutador sigue en blanco (`--elegido`), que aquí el acento es el de la sala que se ve. Al dibujo le cuesta 5 px de alto en 390 × 664, y nada en los demás tamaños.
34. **El enlace es el de la escena que se ve, también con el mar en marcha.** Mientras algo se movía no se escribía el enlace, para no hacerlo a cada instante: quien pasaba del puerto de Brest al de Papeete sin parar el mar compartía el de Brest. Ahora se escribe en cuanto cambia algo que no sea la hora que corre (`escena` y `toca`, en `mareas-app.js`), y la altura de la caída se guarda en los pasos de su mando.
35. **Al cambiar de manera de mirar se vuelve a medir.** Cada una tiene una lectura de distinto largo, y en un móvil pequeño la interfaz se quedaba apretada como para la anterior: al pasar de «El mar de verdad» a «El dibujo» o a «Dónde coinciden», la frase no cabía en el hueco de la otra y no se ponía nada. Desde el 24 de diciembre de 2026 `ponMar()` mide de nuevo, como ya hacía `ponCaer()` en la sala 1. Y también cuando el atlas acaba de desplegarse, un momento después de abrir la página: la primera frase de «Dónde coinciden» lleva una cifra que sale de él, y quien abría su enlace con las letras ya descargadas no la leía. Para lo que cambia sin volver a medir (el puerto, la hora y el día del mes) la primera frase tiene una versión breve (`lecAlturaC` y `lecDibujoC`): deja fuera el nombre del puerto, que es el título del panel, y si el mar sube o baja, que se ve en la curva.
36. **La dirección no se escribe sola.** En una primera visita, medio segundo después de abrirse, la dirección pasaba a ser «#caer» sin que nadie tocara nada, y esa sala quedaba guardada. Lo hacía el arranque: el atlas se despliega con la página ya pintada y después se vuelve a medir (decisión 35), y eso contaba como un cambio. También contaba la hora de ahora mismo cuando pasa a la siguiente, que se mira cada cinco segundos. Desde el 25 de diciembre de 2026, lo que la página hace por su cuenta ni escribe la dirección ni toca lo que estuviera esperando para guardarse (`sinGuardar`, en `mareas-app.js`); un cambio de quien visita la escribe como siempre. Con ello cambian dos cosas más, que venían de lo mismo: quien vuelve y se encuentra la escena donde la dejó tiene la dirección limpia hasta que toca algo, y un enlace no sustituye lo guardado («#luna-y-sol&p=cadiz» pasaba a ser «#luna-y-sol», porque Cádiz es el puerto de siempre, y borraba el puerto que uno tuviera guardado; un enlace ya corto, en cambio, no tocaba lo guardado). Ese día se decidió también que un enlace se quedara escrito como llegara; al día siguiente, con la revisión de diseño, pasó a decir lo que se ve, igual que en las demás, y sigue sin tocar lo guardado. Es lo que hacen las demás: de las otras diecisiete exposiciones, dieciséis dejan la dirección limpia en una primera visita (todas menos «La misma Luna», que escribe su lugar), y las doce que tienen salas y recuerdan la suya la dejan limpia al volver. Salió por una prueba que fallaba a ratos: la de entrada compara dos primeras visitas, y según lo deprisa que fuera la máquina una leía la dirección antes de que se escribiera y otra después (a velocidad normal se escribía entre 25 y 60 ms después de leerla; con el procesador frenado al doble, antes). Se descartó tocar la prueba y dejar la página: la prueba tenía razón en que dos primeras visitas deben acabar igual, y la dirección de quien no ha tocado nada es la limpia. Y se descartó escribir la dirección al llegar cuando la escena viene de la memoria, que conservaría lo de antes para quien vuelve: sería la única exposición que lo hiciera, y es una regla para todas o para ninguna (ver «Límites conocidos»).
37. **Una sola pintada a la vez.** Las pestañas de las salas y los conmutadores cambiaban de color con un fundido de 0,2 s, y mientras duraba había dos pintadas. Desde el 26 de diciembre de 2026 el cambio es inmediato, como en El mapa que miente. La comprobación de la base lo exige (README, «Estilos»).
38. **El nombre de una sala también la abre.** Desde el 26 de diciembre de 2026, `#la-luna-y-el-sol` y `#moon-and-sun` llevan a `#luna-y-sol`, y la dirección lo dice en el acto. Los enlaces de siempre no cambian. Lo hace la base con el nombre que lleve cada pestaña (README, «Estado y enlaces»).

### Revisión de diseño del 26 de diciembre de 2026

El autor pasó un informe de diseño con ocho puntos, hecho sin poder pulsar nada. Se comprobó cada uno en la página publicada antes de tocarla, y además lo que el informe dejaba sin comprobar: el recorrido, los mandos recién pulsados y las fichas abiertas. Lo que se decidió:

- **La certeza va en la misma frase que la cifra.** La lectura de las salas 1 y 2 daba las cifras a secas, y que las mareas de un puerto son una cuenta solo se leía debajo de su curva. Ahora lo dice la frase que da la principal, que no se corta: «según la cuenta», si sale de la caída o de las ondas de un mareógrafo; «según los satélites», si sale del atlas, y «en el dibujo», si es del mar de los libros. También en las versiones breves y en lo que se oye. La comprobación lo exige frase a frase (`DE`). Las cifras de la frase siguiente no lo repiten: los 21,5 m de cada lado, que van en condicional, y la mayor y la menor del mes. Y la sala 2 dice además que no sirve para navegar.
- **La Tierra clavada, en condicional.** «Si algo clavara la Tierra, la Luna se llevaría el agua hacia su lado…». En presente, algo que no pasa parecía un hecho.
- **La marea de Cádiz no es la del dibujo.** La sala 2 decía «En Cádiz, ese día, es de 3,37 m» detrás de la marea del dibujo, y el informe leyó que la del dibujo era de 3,37 m. Ahora dice «En Cádiz, según la cuenta, la marea de ese día es de 3,37 m».
- **Una marea o dos, en grande.** Es lo que hay que llevarse de la sala 1, y con la Tierra clavada solo lo decía la segunda frase de la lectura, que en un móvil pequeño se quitaba. Ahora va en la primera, que no se quita nunca, y además lo dice el dibujo, siempre en el mismo sitio, para que al soltarla lo que cambie sea la cifra: «Una sola marea al día» y «Dos mareas al día». Donde cabe, debajo va lo que lo matiza: «de 43 m, según la cuenta, si algo clavara la Tierra». El segundo sale poco a poco, según los bultos se van viendo. Se cuenta de antemano con todo lo que se mueven la Tierra y el agua, para que no aparezca y desaparezca al llevar un mando. En un móvil bajo (un iPhone SE con las barras de Safari, 375 × 553) no cabía: allí el nombre de la Luna pasa a debajo de ella y la Tierra se aparta unos píxeles. Solo falta a 320 px de ancho y, en inglés, en algún móvil bajo con el aviso de idioma puesto: allí queda la lectura. Las cifras de delante y de detrás pasan de 17 a 22 px, y en el móvil, de 15 a 18.
- **Ninguna cifra tapa la Luna ni se sale.** Al hacerlas más grandes se midió la caída entera, y no solo las escenas de los enlaces. En la publicada, con la Luna en lo más cerca, «+83 m» se metía en ella en una tableta de pie, y «2 334 m», en los móviles tumbados; y en una ventana de 700 px de ancho la cifra de detrás se salía por el borde. No estaba en el informe. Ahora se guarda el sitio de cada una (`disponerCaer`).
- **Soltarla dos veces no deshace nada.** Donde estaba «Soltar la Tierra» queda otro mando: según la pantalla, el de parar, el de la caída, el de la Luna o «Clavada». Una segunda pulsación paraba la caída, movía uno de esos mandos o volvía a dejarla clavada. Lo que se toca en ellos durante las seis décimas de segundo siguientes no cuenta (`siNo`).
- **El pie no se mueve mientras cae.** La lectura cambia sin parar, y el pie se medía con la del principio, que es corta: al soltarla bajaba y, con la Tierra ya cayendo, volvía a subir, y con él el dibujo (33 px a 375 × 664, al segundo y medio; 18 px a 540 × 900, a los tres segundos). Ahora se mide antes de echarla a andar con todo lo que vaya a decir (`medirAntes`), y no solo con lo del final: lo más largo no es «en 3 h», sino algo como «en 2 h 55 min». Para que eso se pueda saber de antemano, el tiempo que lleva cayendo se dice como lo da su mando, de cinco en cinco minutos (`enPasos`); y al pararla se queda en uno de esos momentos, que es el que cabe en un enlace.
- **Lo que se oye es lo que se ve.** La región oculta hablaba al abrir la página, guardaba 0,7 s la frase de la sala anterior y se quedaba con la última. Ahora se borra con el primer cambio, dice la lectura entera cuando la escena se asienta y se vacía a los cinco segundos (lo mismo que en Todos somos primos, La misma Luna y El espectro). Con la Tierra cayendo o el mar en marcha espera a que paren. Lo que nadie ha pedido (la escena con la que se abre, el atlas al desplegarse, la hora de ahora mismo al pasar) no se dice.
- **Oída con un lector de pantalla de verdad**, Orca 46.1, el de Linux, con Chromium y en español (cómo se hace, en la decisión 62 de `primos/primos-NOTAS.md`). Al cambiar de sala con su pestaña, al soltar la Tierra, con una flecha en un mando y al cerrar el recorrido se oye una sola frase, la de lo que se ve, y al llegar con una dirección que no existe, ninguna. Así salió lo que ninguna prueba miraba: la cifra que hay junto a cada mando se anunciaba también, detrás de la del propio mando y, mientras la Tierra cae, 28 veces («1 min», «7 min», «13 min»…). El navegador trata ese elemento, un `<output>`, como una región viva. Ahora lleva `aria-hidden`, porque el mando ya dice su valor, y una prueba mira que no hable nadie más. Lo que sigue oyéndose a trozos es la cartela del recorrido (el número, el título, el texto y, al abrirla, sus botones), y no siempre en su orden: está hecha como en las demás, y aquí no se ha tocado.
- **Un enlace que no existe se corrige.** `#xyz` dejaba lo que hubiera y la dirección sin tocar. Ahora la dirección pasa a decir lo que se ve, al llegar y en caliente, sin guardar nada para otra visita. A un enlace a medias le pone lo de siempre. Uno que sí vale cierra la ventana abierta y el recorrido; uno que no existe no cierra nada. Y el nombre de una manera de mirar la abre, en los dos idiomas: `#suelta` y `#released` llevan a `#caer&v=suelta`, y `#donde-coinciden`, a `#mar&v=acierto`.
- **El recorrido devuelve lo que había.** La sala, el puerto, la hora, la distancia de la Luna y la manera de mirar vuelven al cerrarlo, se cierre como se cierre. Con una pestaña, una tecla de sala o un enlace se cierra y va adonde se pide; antes se quedaba abierto, con la cartela de otra escena. Lo guardado para otra visita no cambia mientras dura.
- **La pista es de la escena de partida.** Había una en cada una de las otras dos salas, y ninguna en la primera, que es donde hay que hacer algo para entenderla. En un móvil tapaban rótulos del dibujo, y al salir de la sala su texto se quedaba en la página. Ahora hay una sola, «Suelta la Tierra y mira qué hace el agua», junto a su botón, en la primera visita y sin enlace. Se va, y del todo, con el primer cambio. Donde no cabe entre la escala y el titular no sale. Que la Luna se arrastra y el mapa se toca lo cuenta la ayuda.
- **Una ficha abierta se puede leer.** Con el mar en marcha se escribía entera en cada fotograma: no dejaba seleccionar nada ni leerla con un lector de pantalla. Ahora solo se escribe lo que cambia (`htm`).
- **Lo que se puede pulsar no parece apagado.** La letra de lo que no está elegido pasa de 7,8:1 a 12,4:1 sobre el fondo, y el contorno de «De dónde sale», de 1,3:1 a 3,8:1. En el dibujo el naranja decía dos cosas, el agua por debajo de su nivel y la chincheta: la chincheta es ahora blanca, como la opción elegida.
- **El inglés**, releído entero y solo. *Released*, *Sources*, *50 m, on a hugely exaggerated scale*, *The Moon would pull the water round to its own side*, *between low tide and high tide in the drawing*, *The calculation puts the sea at Cádiz…*, *at right angles to the Moon*, *At full moon*.
- **Lo que no se cambió.** Los botones responden en 44 × 44 px, aunque se dibujen de 30 o de 27: 1 526 medidas en ocho tamaños, desde el centro de su rectángulo, de 22,75 px por encima a 21,75 por debajo. El aspa del aviso de idioma se llama *Dismiss* en la página en español porque el aviso entero le habla a quien lee en inglés, y lo dice con su `lang`. El mando de la Luna sí da su unidad a un lector de pantalla («384 400 km», en `aria-valuetext`). «362 400 km» lleva en inglés el mismo separador que en español, un espacio fino que la letra de la página dibujaba de poco más de un píxel; se ensanchó al día siguiente, en todas las exposiciones (README, «Tipografía»). Los identificadores de los enlaces no se traducen: `#moon-and-sun` lleva a `#luna-y-sol` a propósito (README, «Estado y enlaces»).

Cómo se probó todo esto, en «Pruebas hechas».

### Tras su validación, el 27 de diciembre de 2026

Con la revisión publicada, el autor pasó otro informe: ningún punto falla, y quedan tres detalles. Se miraron en la página publicada, y lo mismo en las tres salas.

- **Lo que anda dice lo mismo en todas partes.** El informe leyó «25 min» a la vista y «30 min» en el texto accesible. El mando, su valor y la lectura dicen el mismo tiempo en los 313 fotogramas de una caída: la diferencia es de leer lo uno un momento después que lo otro. Pero al mirarlo salió un fallo de al lado, que metió la revisión del 26: la lectura iba ya de cinco en cinco minutos y las cifras del dibujo, no. A la vez se leía «27 m» en el dibujo y «37 m» en el pie. En la sala 2, con el mes en marcha, pasaba desde el principio: la lectura cambia una vez al día, y las cifras del dibujo, en cada fotograma, hasta 13 cm distintas. Ahora van al mismo paso el dibujo, el pie y la ficha: en la caída, el de su mando (`enPasos`), y en el mes, las cifras del mediodía de cada día (`alDia`). Lo dibujado se sigue moviendo sin pasos.
- **El pie tampoco se mueve con el mes en marcha.** Se medía con lo del primer día, y en algunos móviles le hacía falta un renglón más a mitad del mes: a 390 × 664, al segundo día, y el dibujo perdía 18 px. Le pasaba también a una caída que se abre parada en un enlace y se echa a andar. Ahora los dos se miden en el mismo sitio (`medirAntes`): al echarlos a andar, al cambiar de puerto o de mes y cada vez que la interfaz se vuelve a medir. Al empezar un mes sí puede crecer, a la vez que cambia la curva entera: en dos años seguidos lo hace una vez en 8 de los 200 casos mirados. Medir también los meses que vienen costaría calcularlos, unos 24 ms cada uno y 150 con el procesador seis veces más lento, por un renglón que casi nunca hace falta.
- **La unidad del mando.** El informe insiste en que el de la Luna da «384400», sin unidad. Oído con Orca en escalario.com, dice «La Luna, a… 384 400 km», y con las flechas, «384 900 km». La cifra de al lado está oculta para él (`aria-hidden`), así que no la toma de ella. El árbol de accesibilidad que enseñan las herramientas del navegador da el valor en crudo de cualquier mando deslizante, sin lo que diga su `aria-valuetext`. No se ha cambiado nada.
- **El inglés de la ayuda y de la ficha.** Quedaban calcos del español: *change room*, *go back to right now*, *Returns every*, *How often each one returns is set by the Moon and the Sun*, *two a day, much alike*. Ahora, *switch rooms*, *go back to the present moment*, *Repeats every*, *The Moon and the Sun set how often each wave repeats*, *two a day, roughly equal*. Y otras trece frases que se les parecían, releídas solas: las gotas sueltas son *separate drops*, y la pleamar *comes every 12 h 25 min*. *Change room* estaba también en la ayuda de «El mapa que miente», «Cuánto tarda en irse el CO₂», «El censo de tu cuerpo» y «Cuánto margen tiene una encuesta».

### La misma dirección, lo mismo que en una visita nueva (29 de diciembre de 2026)

Donde al dibujo le falta alto, la interfaz se aprieta por pasos, y nada la aflojaba después: una escena podía verse más apretada que la misma recién abierta. Se vio ese día en Por qué el cielo es azul y en El censo de tu cuerpo, y el autor dijo que sí a llevar el arreglo a las quince que tenían el mismo código. Lo lleva la base (`base/base-apriete.js`): se mide de cero con cada cambio y, con algo en la mano o en marcha, al soltarlo o al pararse. Cómo y por qué, en «Apretar y aflojar», en el README.

- **Qué se quedaba apretado.** De 2 016 cambios al azar, a catorce tamaños y en los dos idiomas, 13 dejaban la página distinta de recién abierta, en móviles y tabletas: el pie se quedaba con el alto de la lectura más larga que hubiera tenido. Ahora, ninguno.
- **La caída no se queda en blanco.** En móviles pequeños (360 × 560, 375 × 548 y 320 × 480), con la caída en cero minutos la lectura es corta, y el tope de renglones de los últimos pasos del apriete no dejaba crecer a la que viene detrás: al echarla a andar se quedaba en blanco de principio a fin. Publicada, pasaba al llegar por un enlace (`#caer&v=tierra&h=0`) o al girar el móvil con la caída en cero; midiendo de cero al soltar el mando, habría pasado también al llevarlo a cero. La caída no tiene frase breve, así que, salvo en las pantallas bajas, el tope cede ante la primera frase (`ajustarLectura`), que es lo que ya pasaba al medir con ella puesta: en 2 516 escenas medidas de cero, a diecisiete tamaños, nada cambia. Lo cazó el paseo al azar de las pruebas de la casa (`cabe`), que ahora para el tiempo cada veinte cambios.
- **Sin que nadie toque nada, el dibujo no cambia de tamaño.** La hora de ahora mismo corre sola y no pide medir. Y cuando la caída llega sola al final, el pie se queda como iba, con sitio para lo más largo que ha dicho («en 2 h 55 min»), hasta el cambio siguiente (`S.llego`): midiendo ahí, el dibujo daba al acabar un salto de 18 px a 375 × 664, y de 14 a 1 180 × 800 en inglés. Lo cazó en GitHub la prueba propia «el pie no se mueve mientras la Tierra cae», que mira hasta el final. Al pararla quien visita, sí se mide.

### Cambios respecto al plan

- **El mar del mapa es otro, y mejor.** El plan usaba un modelo de la NOAA (STOFS-2D-Global), del que se habían ajustado las ocho ondas con 48 horas de datos. Ahora es EOT20, que las trae hechas con 27 años de satélites. El contraste pasó de 213 mareógrafos a 3 331, y los datos, de unos 270 kB a 177.
- **16 de cada 100, y no 15.** Sale del atlas nuevo: 16,3, y 16,1 al azar. 
- **Cien puertos en vez de 55**, y 18 españoles en vez de 13. Salen de TICON-4 directamente, con todas sus ondas de 4 mm o más, y no con las ocho del mapa.
- **«Dónde coinciden» es nueva.** El plan solo daba la cifra. Verla en el mapa enseña además que lo verde son franjas sueltas, no un océano.
- **Solo se arrastra la Luna** (decisión 5).
- **Las cifras de las mareas son de un día**, no de dos: Cádiz, 3,16 m y no 3,4; Balboa, 5,11 y no 5,6; Colón, 52 cm y no 58; Alicante, 20 cm y no 17; de una orilla a otra de Panamá, 56 km y no 57. Port Adelaide se queda en 52 cm el 15 de mayo, y no en 27 el 14, con la definición de arriba.
- **Las vivas y las muertas del dibujo, en sus fechas**: 93 y 25 cm. El plan daba 78 y 29, con la Luna y el Sol a sus distancias medias.
- **La profundidad media del mar, 3 682 m** y no 3 700.
- **No se usan** tres datos del plan: cuántos mareógrafos tienen una sola marea al día (dependía de cuáles se contaran; se queda la parte del mar, 3 de cada 100), qué porcentaje de pleamares de Tahití cae cerca del mediodía o la medianoche, y que la luna llena del 24 de diciembre sea la que más tira de 2026 y 2027.

## Zona de los controles

Todo lo que se pulsa responde en 44 × 44 px, con el ratón y con el dedo, sin dibujarse más grande: lo que falta lo pone un `::after` transparente (el de `base/base-controles.css`). A cambio, los centros de dos filas de controles están a 44 px o más, para que sus zonas no se pisen. Las casillas de los mandos (`input[type=range]`) miden 44 px de alto y se lo descuentan con el margen. Donde el rótulo de un mando no cabe se esconde recortándolo y no con `display:none`: así sigue siendo su nombre para un lector de pantalla.

Se ha medido por toda la anchura y todo el alto de cada control en 17 tamaños, de 320 × 568 a 1 920 × 1 080, con ratón y con dedo, en las tres salas, el recorrido, las notas, la ayuda y las fichas. Todos llegan.

En la disposición baja los mandos de una sala van en una línea con sus botones. Con 660 px de ancho o menos se retira el de la distancia de la Luna, que no cabe junto al de la caída.

## Qué está contrastado y qué no

El 23 de diciembre de 2026 se cotejó con su fuente cada cifra que dicen los textos, y también a qué se refiere. Los datos, el artículo de EOT20 y su ficha se bajaron enteros. Lo demás se leyó con una herramienta que abre la página o el PDF y contesta con citas cortas, y a la que se le pidió cada cifra con su frase.

| Cifra o hecho | Fuente | Dónde se ha leído |
|---|---|---|
| Once misiones, de 1992 a 2019, y FES2014 más allá de 66° | Hart-Davis y otros, [_ESSD_ 13, 2021](https://doi.org/10.5194/essd-13-3869-2021) | El artículo y la [ficha de los datos](https://www.seanoe.org/data/00683/79489/) |
| Las ondas de 92 puertos, quién las midió y en qué años | [TICON-4](https://doi.org/10.17882/109129), 2025 | El archivo |
| Las masas de la Tierra, la Luna y el Sol | JPL, DE440 (Park y otros, 2021) | Su [tabla de parámetros](https://ssd.jpl.nasa.gov/astro_par.html) |
| 111 estudiantes: 71,2 % un bulto, 23,4 ninguno y 5,4 los dos | Armario, Oliva y Jiménez-Tenorio, _IJSME_ 20, 2022, [10.1007/s10763-021-10209-7](https://doi.org/10.1007/s10763-021-10209-7) | El artículo |
| Galileo: el agua que se balancea, una marea al día, Kepler y el título del libro | Graney, [2024](https://arxiv.org/pdf/2409.11331), y [Museo Galileo](https://brunelleschi.imss.fi.it/itineraries/itinerary/TheBeginningOfNewAge.html) | El artículo y la página |
| 1678, Davenport, y la explicación de Newton | Wakefield, _Halley’s Quest_, 2005, [capítulo 10](https://www.nationalacademies.org/read/10751/chapter/11) | El capítulo. **No** la carta de Davenport ni los _Principia_ |
| «Dodge tide» en Australia del Sur | [Bureau of Meteorology](https://www.bom.gov.au/oceanography/projects/ntc/dodge/dodge.shtml) | La página |
| La profundidad media, 3 682 m | Charette y Smith, [_Oceanography_ 23, 2010](https://tos.org/oceanography/assets/docs/23-2_charette.pdf) | El artículo |
| 16 m en la cuenca de Minas, y que allí y en Ungava están las más altas | [Servicio Hidrográfico de Canadá](https://tides.gc.ca/en/about-tides-and-currents) | La página |
| La bahía de Fundy se balancea en unas 13 horas | El mismo servicio canadiense. En el modelo de Karsten y otros ([2008](https://www.math.mun.ca/rhaynes/karsten_etal.pdf)), 12,85 h | La página y el artículo |
| La máquina de Thomson: 1872 y 1873, diez ondas | Woodworth, _Hist. Geo Space Sci._ 11, 2020 | El artículo |
| La fuerza centrífuga no hace falta | Matsuda, Isaka y Boffin, [2015](https://arxiv.org/abs/1506.04085) | El artículo. Y, al revés, la explicación corriente en una [página de la NOAA](https://tidesandcurrents.noaa.gov/restles3.html) |
| Un hectopascal, un centímetro | [SMHI](https://smhi.se/en/theme/air-pressure-and-sea-level-1.12266), y la cuenta | La página |
| Lo que cede el suelo: *h* = 0,6078 | La norma del IERS, en [Navipedia](https://gssc.esa.int/navipedia/index.php/Solid_Tides) | La página |
| Las alturas de España, desde Alicante | Instituto Geográfico Nacional | [Su documento](https://datos-geodesia.ign.es/Documentos/GDS-Teoria-Geodesia.pdf) y el folleto de Alicante |
| Las tablas oficiales, del Instituto Hidrográfico de la Marina | Su [memoria de 2022](https://publicaciones.defensa.gob.es/media/downloadable/files/links/m/e/memoria_ihm_2022.pdf) | La memoria: el «Anuario de Mareas» |
| Seis puertos, dos días cada uno | [NOAA](https://tidesandcurrents.noaa.gov), predicciones oficiales | Sus tablas; solo para comprobar |
| Las velocidades de las ondas | NOAA y Schureman (1958) | La lista de la NOAA |

Lo demás son cuentas de la página, y `mareas-check.js` las repite por otro camino: 448 y 190 m/s, los 20 km de agua que harían falta, 179 veces, 21,5 m, una parte de cada 9 millones, 56 km y las mareas de cada fecha.

**Cuánto se parece a lo que mide otro.** Las curvas de Boston, San Francisco, Honolulú, Pensacola, Seattle y Nueva York se llevan con las predicciones de la NOAA 14 minutos y 7 cm como mucho. Los 92 mareógrafos y su celda del atlas se llevan 7 minutos en la mitad de los casos.

**Lo que el cotejo cambió.**

- *Los relojes.* El plan no contaba con ellos. Son cinco, y uno era el de Alicante, el puerto con el que termina el recorrido.
- *San Felipe* llegó a darse por bueno. Se le apuntó que está en lo hondo de un golfo y se siguió. Al escribir esta tabla hubo que decir con qué se había cotejado, y no era con nada. De ahí la regla: cada excepción lleva su fuente.
- *Newton y Tonkín.* La explicación de dos ondas que llegan por caminos distintos es de Newton; los datos, de Davenport, y quien los ordenó fue Halley. El texto nombra a los dos primeros.
- *La bahía de Fundy.* La comprobación decía que Karsten y otros le dan 13,3 horas, y no es así: les salen 12,85. Las «unas 13» del texto son las del servicio canadiense, y valen.

**Lo que no cuadra o no se sabe.**

- *Las series del nodo* que usa la comprobación como segunda opinión (Doodson y Warburg, 1941) no se leyeron en el original. Coinciden con las de Schureman a tres milésimas.
- *La marea más alta del mundo* se la disputan las bahías de Fundy y de Ungava. El servicio canadiense no da un ganador, y aquí tampoco.
- *Puerto Madryn* solo se ha podido cotejar con una tabla, y con las bajamares se lleva hasta 13 minutos.
- *Estocolmo* tiene una onda de 1 cm. La hora que se le da es la de su registro, y no significa gran cosa.
- *Puerto Montt.* La tabla de Meteoconsult va una hora justa antes que la curva de aquí. Escribe la hora de Chile sin la de verano: el atlas da la razón a la curva.

## Límites conocidos

- **No se ha probado en dispositivos reales, ni en Firefox ni en Safari.** Solo en Chromium sin cabeza, con ratón, teclado y dedos emulados. Con un lector de pantalla, solo con Orca, en Linux, en español y, los mandos, también en inglés; con NVDA, JAWS, VoiceOver y TalkBack, no.
- **No es una predicción.** Faltan el viento, la presión, las crecidas de los ríos y la subida del nivel del mar. Las ondas de medio año y de un año tampoco están: en algunos puertos son un decímetro.
- **Las ondas cambian con los años** cuando cambia el puerto: un dique, un dragado. Las de aquí son las de los años que dice cada ficha. Algunas son viejas: las de Buenos Aires acaban en 1961, las de Arrecife en 1973 y las de Miami en 1974, y las de Hon Dau son de un solo año, 1960.
- **Los puertos del atlas son menos finos.** Entre 4 y 10 km los separan del punto del que salen. Aun así aciertan: frente a los mareógrafos que no se usan, la diferencia típica es de 1 a 2 cm en Bilbao, Gijón y Huelva, y de medio centímetro en Alicante, Valencia y Barcelona, donde la marea entera es de un par de decímetros.
- **El mapa va en celdas de un grado.** Las rías, los estuarios y los mares estrechos (el Rojo, el Adriático, el Báltico) salen gruesos o no salen. Las horas de un puerto no se leen en el mapa, sino en su curva.
- **Más allá de 66°**, el Ártico y el borde de la Antártida son los de un modelo.
- **Diez puertos están en islas que no salen en las costas** que se dibujan (Mallorca, Lanzarote, Gran Canaria, Tenerife, San Miguel, Zanzíbar, Oahu, Baltra, Pascua y Tahití): son más pequeñas que el detalle del mapa. El puerto es un punto en el mar.
- **En la sala 1, la distancia a la Luna no va a escala.** Tendría que estar a 30 Tierras. Lo dice la ficha.
- **Quien vuelve tiene la dirección limpia hasta que toca algo** (decisión 36). La página se abre donde la dejó, pero si copia la dirección sin tocar nada comparte la escena de entrada, no la suya. Pasa igual en las otras doce exposiciones con salas que recuerdan la suya.
- **En 320 × 480 no cabe el panel del puerto**, con su curva: queda el dibujo solo. En 640 × 300 el texto de dos paradas, tres en inglés, no cabe entero en su cartela y se desplaza dentro de ella.

## Cómo ampliar

- **Otro puerto con mareógrafo.** Buscarlo en TICON-4, añadirlo a `ELEGIDOS` y a `HUSOS`, y poner su nombre en los dos textos. La comprobación lo compara con el atlas: si avisa, no hay que añadirlo a `APARTE` sin haber encontrado otra fuente que dé la hora. Hay que volver a contar `TOTALES` desde el archivo original, sin usar la herramienta.
- **Otro puerto del atlas.** Una línea en `PUERTOS`, en `mareas-mar-gen.py`, y lo mismo.
- **Más historias.** `historias`, en los textos: salen en la ficha de su puerto. Las cifras, en `DEBE`.
- **Otra parada.** `RECORRIDO` y sus textos en `pasos`. La última tiene que seguir siendo la del ritmo.
- **Otro idioma.** Un `mareas-textos.<idioma>.js` con las mismas claves; la comprobación exige las mismas cifras. Hay que decirle también cómo se dice en ese idioma que no sirve para navegar (`DICE`).

## Pruebas hechas

Todas el 23 de diciembre de 2026, en Chromium sin cabeza, con las tipografías reales servidas en local.

- `node mareas/mareas-check.js`, sin problemas: las cuentas contra las mismas hechas de otra manera, seis puertos contra las predicciones de la NOAA, cada mareógrafo contra su celda del atlas, los datos, la plantilla, los enlaces, el manejo del toque y los textos, con cada cifra vuelta a calcular o a teclear y la misma en los dos idiomas (486 textos).
- **La comprobación, comprobada.** 218 errores metidos a propósito, uno a uno, en los datos, las cuentas, el mapa, la lógica, los textos, la plantilla, los estilos y el ensamblado. A la primera se le escaparon 25; ahora los caza todos.
- **Barrido.** 3 526 pantallas, en los dos idiomas, de 320 × 480 a 2 560 × 1 300, con las once paradas del recorrido, y otras tantas con el aviso de idioma puesto: ningún rótulo pisado, cortado ni fuera de la pantalla, ningún control encima de otro ni fuera del margen, y ningún error de consola. Lo único que avisa está en los límites.
- **Los cien puertos**, uno a uno, en ocho tamaños, en las salas 2 y 3 y en los dos idiomas (6 400 pantallas). El barrido solo pasa por unos cuantos, y un nombre largo se corta donde los demás caben.
- **Manejo.** Unas 760 comprobaciones entre los dos idiomas: teclado, recorrido, dedo con radio, ratón, el mar en marcha, movimiento reducido, enlaces buenos y rotos, y la hora de cada puerto vista desde tres husos y en los días de 23 y de 25 horas.
- **Lo que se ve es lo que hay.** Se toca la página al azar, se copia el enlace y se abre en otra: 120 veces, y lo que se ve es lo mismo, salvo en seis, en las que el pie cae a otra fracción de píxel y cambia el borde de un botón. Y 288 veces se le pidió que volviera a pintar lo que ya estaba quieto: igual. Así salieron el mar Caspio, que se quedaba con el color del dibujo, y el rótulo de un puerto, que no se iba con el ratón.
- **Tipografías.** Con cada peso de letra llegando casi un segundo tarde, uno cada vez, el dibujo acaba igual que si hubieran llegado todos a tiempo (98 casos).
- **Zona de toque.** Unas 6 500 zonas, en 17 tamaños, con ratón y con dedo: todas de 44 px o más.
- **Fluidez**, sin tarjeta gráfica. A 1 366 × 768, el mar entero pide unos 8 ms por fotograma y las otras salas, 2: va a 60 por segundo. Imitando un móvil, a 390 × 664 y con el procesador a un cuarto, se queda en unos 15 en las tres salas, aunque sus cuentas no cuestan lo mismo: ahí lo que tarda es pintar sin tarjeta.
- **El sitio entero**, ensamblado como en el despliegue y recorrido de la nota a la exposición, a las tres vecinas y vuelta, en los dos idiomas.
- **La dirección que se escribía sola** (25 de diciembre de 2026; decisión 36):
  - **La causa, medida.** La página abierta como la abre la prueba de entrada, con el procesador sin frenar y frenado hasta seis veces: cuándo escribe su dirección y cuándo la lee la prueba. Antes, en 17 visitas: sin frenar y hasta frenado una vez y media, la prueba la leía entre 25 y 125 ms antes de que se escribiera; frenado al doble o más, después. Ahora, en 16 visitas y a todas las velocidades, no se escribe.
  - **Una prueba nueva en el navegador** (`mareas-pruebas.js`, de las que GitHub pasa en cada PR): una primera visita no escribe su dirección al arrancar ni al pasar la hora de ahora mismo a la siguiente. Vista fallar en la publicada y con cada mitad del arreglo quitada, y pasar con el arreglo.
  - **La comprobación, vista fallar**: diez errores a propósito en lo nuevo, uno cada vez, y los ve todos.
  - **Cada manera de llegar**, en la publicada y con el arreglo, en los dos idiomas: una primera visita, quien vuelve, un enlace ya corto, uno con valores de más y un enlace para quien tenía algo guardado. Cambia lo que dice la decisión 36 y nada más: la sala y lo que se lee son los mismos, y tras tocar algo, también la dirección y lo guardado.
  - **Las demás exposiciones**, para saber qué hacen: las otras diecisiete en una primera visita, y las trece con salas al volver, con las cifras de la decisión 36.
  - **Las pruebas del navegador de la exposición** (entrada, enlaces, volver donde se dejó, voz, nombres, zona de toque y lo que cabe), tres veces seguidas: sin problemas.
  - **Sobre una copia limpia**: las 185 órdenes que pasa GitHub al publicar, sin fallos; del sitio entero (175 archivos) solo cambian las dos páginas de la exposición; y las pruebas del navegador que GitHub pasa en cada PR, repartidas en cuatro partes como allí, sin problemas.
  - **Sin probar**: en dispositivos reales, en Safari ni en Firefox.

- **La revisión de diseño** (26 de diciembre de 2026):
  - **Antes y después, punto por punto.** Los mismos guiones en la página publicada y en la nueva: cada cambio de la voz, con su hora; 27 enlaces, buenos y malos, en una pestaña nueva y con la página abierta; el recorrido, cerrado de cada manera; la segunda pulsación, y las ventanas abiertas al llegar otro enlace.
  - **Ocho pruebas nuevas en el navegador** (`mareas-pruebas.js`; con las dos que había, diez): la voz, los enlaces, el recorrido, la pista, la segunda pulsación, el pie mientras cae, «una marea o dos, en grande» y la ficha abierta. Se vieron fallar estropeando la página de 62 maneras, una cada vez; y las comprobaciones sin navegador, de 25. A la primera se escaparon varias, y dos de ellas llevaron a fallos de verdad: la cifra que se metía en la Luna y el pie que crecía a mitad de la caída.
  - **Barrido.** 7 224 pantallas, en 43 tamaños y en los dos idiomas, con las once paradas del recorrido, con el aviso de idioma y sin él: ningún rótulo pisado, cortado ni fuera, ningún control encima de otro y ningún error de consola.
  - **La caída entera**, en 120 momentos, 20 tamaños y los dos idiomas (4 800 dibujos): ninguna cifra a menos de 9 px del borde ni de 8 de la Luna. En la publicada, una se salía 11 px por el borde y otra se metía 5 en la Luna.
  - **El pie, mientras cae**, fotograma a fotograma en 56 tamaños por idioma: no se mueve en ninguno.
  - **El alto del dibujo**, antes y después, en nueve escenas, siete tamaños y los dos idiomas: en 86 de las 126 queda igual, en 22 gana hasta 19 px y en 18 pierde, hasta 28 en un móvil (la sala 2 a 344 × 740: de 439 a 411) y hasta 39 en una tableta de pie (de 689 a 650). A 390 × 664 y en español no cambia ninguna.
  - **Con el ordenador muy cargado**, la prueba de la segunda pulsación fallaba porque pulsaba tarde, no porque la página lo hiciera mal. Ahora la página apunta a qué hora le llega cada pulsación, y el intento en que la segunda llega tarde no cuenta y se repite. Pasa con doce procesos ocupando las cuatro CPU.
  - **Con Orca**, la publicada y la nueva, con las mismas órdenes.
  - **Las pruebas del navegador de la exposición**, en los dos idiomas: sin problemas. Las demás exposiciones no cambian: ensamblado el sitio entero con lo publicado y con esto, de los 175 archivos solo son distintas las dos páginas de esta.
  - **Sin probar**: en dispositivos reales, en Safari, en Firefox ni con otro lector de pantalla.

- **Tras la validación** (27 de diciembre de 2026):
  - **Lo que dicen el dibujo y el pie**, fotograma a fotograma, en la publicada y en la nueva: en la caída, la cifra de la Tierra; en el mes, la marea del dibujo, distinta en 182 fotogramas de 210 y ahora en ninguno.
  - **El pie con el mes en marcha**, día a día durante dos años seguidos, en 20 tamaños, cinco puertos y los dos idiomas (200 casos): en la publicada crece 36 veces a mitad de un mes; ahora, ninguna. Y la caída que se echa a andar desde un enlace, en esos tamaños y con cinco enlaces (200 casos): en la publicada crece ya en marcha en 15; ahora, en ninguno.
  - **Una prueba nueva en el navegador**, «lo que anda dice lo mismo en el dibujo y en el pie». La publicada la falla, y la nueva, estropeada de doce maneras, una cada vez. La primera versión de la prueba dejaba pasar una: empezaba a mirar en el sexto fotograma.
  - **Los mandos, con Orca**, en la publicada y en los dos idiomas.
  - **Los textos nuevos en inglés**, en nueve tamaños: caben como los de antes.
  - **Las pruebas del navegador de la exposición**, en los dos idiomas: sin problemas. Del sitio entero solo cambian las dos páginas de la exposición y, por *switch rooms*, las inglesas de otras cuatro.

Los guiones con que se hicieron no están en el repositorio.

## Ideas pendientes

- Una prueba en dispositivos reales, en Firefox y en Safari, y con otros lectores de pantalla.
- **Las corrientes.** El mismo atlas no las lleva, pero hay otros que sí. Son lo que de verdad nota quien navega por el Estrecho.
- **El mar en otro tiempo.** Con la Luna más cerca, o con los continentes de hace 300 millones de años, la marea era otra. Hay modelos publicados; habría que leer sus condiciones.
- **La curva del año entero**, para ver los equinoccios. Hoy se llega mes a mes.
- **Sonido.** Una marea acelerada diez millones de veces es un acorde, y el laboratorio ya sabe sintetizarlo en «Suma de ondas».
