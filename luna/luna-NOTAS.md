# La misma Luna — notas de la exposición

Simulador de por qué la misma fase de la Luna se ve girada de forma distinta según el lugar. A un lado, la Tierra vista desde la Luna con un observador que se arrastra; al otro, el cielo de ese observador. Un HTML autocontenido por idioma (~205 KB cada uno) generado a partir de los archivos `luna-*`: en local, `dist/la-misma-luna.html` y `dist/the-same-moon.html`; publicados en <https://escalario.com/la-misma-luna/> y <https://escalario.com/en/the-same-moon/>. Bilingüe desde diciembre de 2026: el español es el original y el inglés, «The same Moon», una adaptación.

## La idea que organiza todo

- **La fase es global.** En un instante dado, todo el que tiene la Luna sobre el horizonte ve la misma fracción iluminada (el paralaje la cambia menos de un punto porcentual).
- **El giro es local.** Lo que cambia de un lugar a otro es el ángulo del disco respecto a la vertical del observador.
- **La regla del punto sublunar.** El punto sublunar es el lugar que tiene la Luna en el cénit. La *distancia* de un lugar a ese punto fija la altura de la Luna (90° menos la distancia); el *rumbo* con el que se llega al lugar desde ese punto es el ángulo que aparece girado el norte celeste en su cielo. Comprobado con el cálculo completo en 26 lugares: coinciden a menos de 0,5°, y la diferencia es el paralaje.
- De ahí salen los matices que la exposición enseña: la «inversión entre hemisferios» de 180° solo se da cuando dos observadores quedan a lados opuestos del punto sublunar; la frontera no es el ecuador sino la latitud de ese punto (nunca más de unos 28,7° norte o sur, así que la franja en que depende del día pasa unos cinco grados de los trópicos); y para un mismo lugar la Luna gira a lo largo de la noche.

Elemento memorable: la Tierra vista desde la Luna sembrada de lunas pequeñas, cada una dibujada como se ve desde ese punto. Forman un molinillo alrededor del punto sublunar y, al arrastrar al observador, su Luna grande gira sin cambiar de fase.

## Archivos

| Archivo | Qué es |
|---|---|
| `luna-data.js` | Lugares, catálogo para dibujar la Luna, tramos de las fases, pasos del recorrido y palabras que valen en un enlace. Sin texto |
| `luna-textos.es.js`, `luna-textos.en.js` | Todo lo que se lee, por idioma: interfaz, frases con datos, nombres de lugares, fases y rumbos, y el recorrido. Los que más se editan |
| `luna-mapa.js` | Costas de la Tierra. Generado, no se edita a mano |
| `luna-astro.js` | Astronomía: funciones puras, sin DOM |
| `luna-render.js` | Rasterizadores puros: máscara de tierra, mapa lunar, disco lunar, globo terrestre |
| `luna-app.js` | Estado, disposición, dibujo, HUD, entrada, recorrido, enlace profundo |
| `luna-styles.css`, `luna-template.html` | Estilos y esqueleto con los marcadores `{{CSS}} {{BASE}} {{TEXTOS}} {{DATA}} {{MAPA}} {{ASTRO}} {{RENDER}} {{APP}}`, los del sitio (`{{LANG}}`, `{{SITIO}}`, `{{CABECERA}}`, `{{IDIOMA}}`, `{{ERRORES}}`, `{{NOTAS}}`, `{{EXPO:mareas}}`) y un `{{t:clave}}` por cada texto fijo |
| `luna-build.js` | Ensamblado con `base/base-build.js`: un HTML por cada `luna-textos.<idioma>.js` (`--sitio <dir>` para el despliegue, `--suelto [dir]` para probarlo sin enlace de idioma) |
| `luna-check.js` | Comprobaciones sin navegador: datos, mapa, astronomía contra la tabla de referencia, y los textos de cada idioma (mismas claves y mismas cifras que el español) |
| `luna-pruebas.js` | Su ficha para las pruebas en el navegador (`base/base-pruebas.js`), con once propias: la pista, los enlaces, el recorrido, el margen, la comparación, la voz, la lista de lugares, los rótulos, los interruptores, lo que se recuerda y la parada en la dirección |
| `luna-ref.json` | Tabla de referencia para las comprobaciones. Generada |
| `luna-mapa-gen.js`, `luna-ref-gen.js` | Generadores de los dos archivos anteriores. Solo para desarrollo |

## Modelo de datos (`luna-data.js`)

```js
{ id: 'madrid', lat: 40.42, lon: -3.70, tz: 'Europe/Madrid' }
```

| Campo | Significado |
|---|---|
| `id` | único, solo minúsculas y dígitos (sin guiones: el guion separa partes del enlace); es el enlace profundo (`#madrid`) y la clave de su nombre en `T.lugares`. No se traduce: `#londres` abre Londres en cualquier idioma |
| `lat`, `lon` | grados, norte y este positivos, redondeados a la centésima |
| `tz` | zona horaria IANA; la hora oficial la calcula el navegador con `Intl` |

El primer lugar del array es el inicial. Añadir un lugar = añadir una línea aquí, su nombre en `lugares` de cada `luna-textos.<idioma>.js`, y ejecutar `node luna-check.js` y `node luna-build.js`. `madrid` y `elcabo` no pueden quitarse: los usa el último paso del recorrido.

`MOON` es el catálogo con el que se dibuja la cara visible: `seas` (casquetes `[latitud, longitud, radio, brillo]` cuya unión suave forma los mares), `floors` (cráteres de fondo oscuro), `spots` (manchas brillantes), `rays` (sistemas de rayos) y `labels` (los tres accidentes que se rotulan, por `id`; su nombre está en `T.luna`). Es un dibujo esquemático propio: los centros de mares, lagos y bahías son los de la nomenclatura de la UAI; radios y brillos están ajustados a ojo. Los cráteres están colocados con coordenadas redondeadas al grado y pendientes de contrastar una a una con el Gazetteer.

`PHASES` reparte la elongación en las ocho fases (`[hasta, id]`) y `JUMPS` son los cuatro botones que saltan a una fase; los nombres están en `T.fases`.

`TOUR` son los pasos del recorrido: `id`, `go` (el nombre de la acción de `GO` en `luna-app.js` que prepara la escena) y `demo` si el paso tiene una animación que se puede repetir. El título, el texto y el rótulo de ese botón están en `T.pasos`. Los textos no hablan de «izquierda» y «derecha» porque en pantallas estrechas los discos van uno sobre otro.

`PALABRAS` son los nombres de los botones, en los dos idiomas, que valen como enlace (`#comparar`, `#datos`, `#recorrido`), y lo que abre cada uno. Un lugar no puede llamarse como una de ellas; lo vigila `luna-check.js`.

## Textos (`luna-textos.<idioma>.js`)

Cada archivo define `T`: `lang`, `locale` (con qué convenio escribe `Intl` las fechas y las horas: `es-ES`, `en-GB`), `ui` (textos fijos, los de la plantilla y los que pide la lógica), `f` (frases con datos, como funciones, porque el orden de las palabras cambia con el idioma), `lugares`, `breves` (el nombre corto de un lugar, si lo tiene: «Las Palmas»), `luna`, `fases`, `rumbos`, `cielo` y `pasos`. La lógica y la plantilla no llevan ningún texto, y `luna-check.js` lo vigila: exige las mismas claves en todos los idiomas, que cada frase reciba los mismos datos y que cada texto diga las mismas cifras que el español (con `base/base-cifras.js`, que también cuenta los números escritos con letra). Además, las cifras que salen de la lógica o de las tolerancias (los 2° y 10° de las flechas, los 10″ y la décima de grado de la ayuda, los años de la tabla de referencia, los 28,6° del último paso) se comparan con su origen.

Las frases que dan una lista son versiones de la misma, de la más larga a la más corta, y la aplicación pone la más larga que cabe entera: en el pie, `iluminadaPie` y `relojLocal` (ver «El pie no corta sus textos» en las decisiones); bajo los cielos, `capAltura` y `capSale`, y bajo el globo, `capTierra`, `capBorde`, `capDetras` y `capLosdos` (ver «Ningún rótulo se corta ni pisa a otro»). `luna-check.js` exige que cada versión sea más corta que la anterior, que todos los idiomas den el mismo número de versiones y que cada una diga las mismas cifras que la del español; y que los cuatro textos del pie solo se escriban en `putPie`, que es lo que pone la combinación medida.

## Astronomía (`luna-astro.js`)

- `frame(ms)` devuelve el estado geocéntrico en un instante: vectores del Sol y la Luna en un sistema fijo a la Tierra (x hacia Greenwich, z hacia el polo norte), puntos sublunar y subsolar, elongación, fracción iluminada, ejes de la Luna y libración, y la base de la vista «la Tierra desde la Luna» (norte celeste arriba, este a la derecha).
- `observe(frame, lat, lon)` devuelve lo que ve un observador: altura y rumbo de la Luna y del Sol (geométricos y con refracción) y tres ángulos «de reloj», medidos desde el cénit en sentido horario: `limb` (lado iluminado), `north` (norte de la Luna) y `cnorth` (norte celeste).
- `margen(frame)` devuelve cuánto se aparta, como mucho, la parte iluminada que ve un lugar de la que da `frame`, que es la que se ve desde el centro de la Tierra. Un lugar con la Luna en el horizonte la mira desde un lado, con un ángulo de fase que cambia lo que mide el radio de la Tierra visto desde la Luna: la cuenta es llevar la fase ese ángulo a un lado y al otro.
- `toView` y `fromView` pasan de lugar a posición en el disco y al revés; `nextRise`, `nextSet`, `nextTransit` y `phaseTime` buscan sucesos; `bearing` y `slerp` son geometría de la esfera.

Todo se calcula con vectores: el giro del disco sale de proyectar cénit, polo y Sol sobre el plano perpendicular a la visual, sin fórmulas de ángulo paraláctico. Incluye ΔT (polinomios de Espenak y Meeus), nutación abreviada, paralaje sobre el elipsoide WGS84 y refracción estándar (Sæmundsson). No incluye las libraciones físicas (menos de 0,04°), la altitud del observador ni el achatamiento del disco junto al horizonte.

Error máximo medido por `luna-check.js` frente a astronomy-engine 2.1.19 en 120 instantes y lugares entre 1950 y 2075:

| Magnitud | Error máximo | Tolerancia de la comprobación |
|---|---|---|
| Posición de la Luna | 9,0″ | 15″ |
| Posición del Sol | 32,7″ | 60″ |
| Altura y rumbo de la Luna | 9,2″ | 15″ |
| Giro del disco (los tres ángulos) | 0,044° | 0,1° |
| Parte iluminada | 0,008 puntos | 0,01 puntos |
| Libración | 0,060° | 0,1° |
| Salida y puesta (latitudes menores de 62°) | 47 s | 90 s |
| Paso por el meridiano | 0,8 s | 20 s |
| Instante de luna nueva y llena | 68 s | 120 s |

La parte iluminada cambia de un lugar a otro mucho más de lo que falla el cálculo: hasta 0,86 puntos en los siete años que recorre la comprobación, cerca de los cuartos y con la Luna en el perigeo, y casi nada con luna llena o nueva. `margen` se comprueba mirando la Luna desde una rejilla de lugares cada 4°, en 30 instantes: ninguno se aparta más de lo que dice, y la cuenta da de más 0,002 puntos como mucho.

Frente a la efeméride DE421 del JPL, que no se había usado para comprobarla, con 400 instantes al azar entre 1950 y 2049, la posición de la Luna se aparta 11,3″ en el peor caso hasta 2026; de 2027 en adelante, hasta 16″, pero por no saber cuánto se frenará la Tierra, no por las series (cotejo del 23 de diciembre de 2026).

Son cifras de cálculo contra cálculo. Frente al cielo real hay que añadir la refracción de cada noche y el horizonte de cada sitio: un par de minutos en salidas y puestas.

## Dibujo (`luna-render.js`)

- `landMask` convierte las costas en una máscara equirrectangular con un relleno por líneas de barrido propio (no usa canvas, así que también corre en Node).
- `moonMapJob` genera el mapa de brillo de la Luna a partir de `MOON`: unión suave de casquetes, orillas deformadas con ruido, rayos. Tarda unos 0,8 s a 1 024 px de ancho en un portátil, así que trabaja por tandas de pocos milisegundos; hasta que termina, la Luna se ve lisa.
- `moonDisc` pinta la Luna como esfera: ley de Lommel-Seeliger (la luna llena se ve plana, sin oscurecerse hacia el borde), terminador gradual y luz cenicienta. `luna-check.js` comprueba que la fracción de disco que ilumina coincide con la calculada.
- `earthDisc` pinta la Tierra vista desde la Luna píxel a píxel: tierra, mar, hielo y la transición del día a la noche.

## Cómo funciona la aplicación (`luna-app.js`)

- **Estado.** `S.t` (instante), `S.live` (sigue al reloj real), `S.obs` (uno o dos observadores con latitud, longitud y ciudad opcional), más conmutadores de interfaz.
- **Mapas de bits.** La Tierra y la Luna se rasterizan fuera de pantalla y se dibujan con `drawImage`. La Tierra solo se repinta cuando cambia el instante, y a media resolución mientras el tiempo corre; al parar, a resolución completa. Arrastrar al observador no repinta nada: solo gira el mapa de bits de la Luna.
- **Lunas pequeñas.** Son un dibujo vectorial plano de la fase, pre-rasterizado, con una marca en el norte de la Luna. La rejilla está fija en el disco (anillos a altura constante de la Luna), no en la geografía: el patrón no cambia cuando la Tierra rota, son los lugares los que lo atraviesan.
- **Cielo del observador.** La Luna se compone en modo `screen` sobre un color plano que depende de la altura del Sol, así que de día la parte oscura se funde con el azul. Su tamaño sigue al diámetro aparente real. El horizonte se dibuja a escala del disco lunar: solo aparece durante la salida y la puesta.
- **Regla de tiempo.** Una cinta que se desliza bajo una marca fija, con barras para el Sol y la Luna sobre el horizonte del observador. Va en un segundo canvas pequeño dentro del pie.
- **Entrada.** Arrastre y toque sobre el globo, flechas, rueda, regla arrastrable y con teclado, botones de hora y día, reproducción a una hora por segundo.
- **Formato.** Los números salen de `base/base-fmt.js` en el idioma de la página (`FMT = BASEFMT(T.lang)`; se llama `FMT` y no `F` porque aquí `F` es el estado de un instante): `fmt` es su `fixed`. La parte iluminada la escribe solo `luzDe`, siempre con su margen, y `luna-check.js` no deja que se forme un porcentaje en otro sitio. `fmtDeg`, `fmtLat`, `fmtLon`, `fmtKm` y `clockOf` se apoyan en ellos y en los textos, y las fechas, en `Intl` con `T.locale`.
- **Tinte.** `--tint` sigue al cielo del observador activo: violeta de noche, naranja en el crepúsculo, ámbar de día.
- **Disposición.** `measure` coloca el globo y los cielos en lo que dejan la cabecera, el pie y el panel. Uno al lado del otro donde hay ancho y uno encima del otro en el móvil de pie; con el panel abierto en el móvil de pie, o donde no caben uno encima del otro (`pila`), también al lado, y en el móvil tumbado el panel es una columna a la derecha (`.lado`). Donde falta alto, los rótulos pierden la hora (`.tight`) y, en lo más bajo, también la altura de la Luna (`.minimo`).
- **Rótulos.** `pies` escribe los de los cielos y el del globo, y `drawGlobe`, los que van dibujados; unos y otros, midiendo. `G.tope` es hasta dónde puede llegar un nombre del globo: más allá está el cielo.
- **Voz.** `resumen` dice lo que se ve entero, `settle` la llama cuando la escena se asienta y `decir` lo pone en la región viva; `callar` la borra con cualquier cambio y a los cinco segundos. De la escena con la que se abre la página no dice nada, que ya está escrita (desde el 27-12-2026).

### Enlace profundo

Solo letras, dígitos y guiones: `lugar[-vs-lugar][-tAAAAMMDDhhmm][-sinlunas][-datos | -pasoN]`.

- El lugar es el `id` de una ciudad o unas coordenadas: `n4042w00370` es 40,42° N, 3,70° O.
- `-vs-` añade el segundo observador.
- La `t` lleva el instante en tiempo universal; sin ella, el instante es «ahora». Lo dice la ayuda.
- `-sinlunas` quita las lunas pequeñas del globo; sin ella están puestas.
- `-datos` abre los datos del instante y `-pasoN`, el recorrido en ese paso. Con el recorrido abierto, la dirección lleva `-pasoN` mientras el instante es el que puso la parada (decisión del 29 de diciembre de 2026).
- `#comparar`, `#datos` y `#recorrido` (o `#compare`, `#data`, `#tour`), solos, hacen lo que su botón sobre lo que haya.

Ejemplos: `#madrid`, `#sidney-t202611130930`, `#madrid-vs-elcabo-t202611141456`. Un enlace dice una escena entera: no hereda nada de la que hubiera, y lo que no dice es lo de la escena de partida. Lo que no existe no cuenta (un mes 13, una parada 9, un lugar inventado), y la dirección pasa a decir lo que se ve. Los que ya circulaban valen igual.

El último lugar y si las lunas pequeñas están puestas se guardan en `localStorage` (`lml:v1`), y solo cuando los cambia quien visita: ni lo que trae un enlace ni lo de una parada del recorrido. Con la dirección sola se vuelve a ellos.

## Decisiones y motivos

- **Cámara fija en la Luna.** El globo no se puede girar libremente: siempre muestra la cara de la Tierra que ve la Luna. Así el disco contiene justo los lugares que tienen la Luna en el cielo, el centro es el punto sublunar y la causa del giro queda a la vista. Con un globo libre, mover al observador y ver girar la Luna sería una correlación sin explicación. La contrapartida es que un lugar de la otra cara no se puede señalar: se marca en el borde como «al otro lado» y se ofrece ir al instante en que allí sale la Luna.
- **Efemérides reales en lugar de una geometría de juguete.** Lo que se ve se puede comprobar saliendo a la calle. Cuesta unas 250 líneas y una tabla de 120 términos.
- **Comprobación contra un oráculo que no se distribuye.** `luna-ref.json` se generó con astronomy-engine; `luna-check.js` solo lee la tabla y no necesita instalar nada. El laboratorio sigue sin dependencias.
- **Costas de Natural Earth.** Son datos geográficos de dominio público, no una ilustración. Sin costas, mover un punto por una esfera muda no dice nada.
- **Luna dibujada, no fotografiada.** Coherente con los iconos esquemáticos de Órdenes de magnitud y sin material ajeno. Los mares están en su sitio, que es lo que hace falta para ver que el disco gira y no se refleja. En el cotejo del 23 de diciembre de 2026, 43 de los 47 mares y cráteres tenían el centro a menos de 2° del que da la lista de la UAI; los otros cuatro (el mar Austral, a 9°, y los de las Lluvias, la Fecundidad y Smyth, a unos 3°) se apartan porque la lista ha cambiado algunos centros. Se quedan como están: es un esquema, y así lo dice la ayuda.
- **Tierra rasterizada por píxel en lugar de polígonos proyectados.** Recortar polígonos esféricos contra el limbo falla cuando el antípoda del centro cae dentro de un continente. Con una máscara y un bucle por píxel no hay casos especiales, y de paso salen gratis el día, la noche y el crepúsculo.
- **Lunas pequeñas vectoriales.** La primera versión reducía el mapa de bits grande: a 12 px un creciente fino desaparecía. El dibujo plano se lee a cualquier fase salvo en luna llena, donde solo queda la marca del norte.
- **Refracción y horas de salida dentro de la v1.** El plan las dejaba fuera, pero hacen falta para resolver el caso «la Luna no está a la vista»: decir cuándo sale y saltar allí.
- **Dos relojes, uno por contexto.** El reloj grande y la regla usan la hora del dispositivo, que es la referencia del visitante. El pie de cada cielo usa la hora del lugar: oficial si es una ciudad, solar media si es un punto cualquiera, porque sin dependencias no hay forma de saber la zona horaria de unas coordenadas.
- **Comparar es siempre en el mismo instante.** Si uno de los dos no tiene la Luna a la vista, se dice. Es la respuesta honesta a «Galicia y Australia»: están a 162° de arco y casi nunca la miran a la vez.
- **El último paso del recorrido busca su instante.** Elige el momento en que el punto sublunar cae sobre el círculo máximo que une Madrid y Ciudad del Cabo: quedan a lados opuestos y el giro es de 180° exactos. Con el paso por el meridiano a secas salían 146°.
- **Segundo canvas para la regla.** El degradado del pie quedaría por encima del canvas de la escena y la apagaría. La escena, que es lo que se anima, sigue en un único canvas.
- **Sin Three.js.** Una esfera en proyección ortográfica son tres productos escalares por píxel.
- **Enlaces solo con letras, dígitos y guiones.** Es lo que el visor de artefactos de Claude deja pasar entre su enlace y `location.hash`; así los enlaces de prueba funcionan igual que los públicos.
- **Sin modo claro real.** Como en Órdenes de magnitud, la escena es oscura por naturaleza; los tokens existen para cumplir con el visor.
- **Enlace a las notas del sitio.** El diálogo de ayuda acaba con el enlace a las notas del laboratorio que salen de esta exposición. No es texto de la exposición: lo pone el build en el marcador `{{NOTAS}}` de la plantilla a partir de `notas/notas-data.js` (opción `notas: 'luna'` de `base-build.js`), en el idioma de la página, y queda vacío en un HTML suelto.
- **Enlace con «Dos mareas al día»**, desde el 23 de diciembre de 2026. Es una línea en la ayuda (`ayuda.mareas`): las fases también se notan en el mar, porque con luna llena y con luna nueva la marea sube y baja más. Lleva a la sala que lo cuenta (`#luna-y-sol`); la dirección la pone el ensamblado (`{{EXPO:mareas}}`). Dice «en la mayoría de las costas» porque donde solo hay una marea al día lo que cuenta es cuánto se aparta la Luna del ecuador, no su fase. Ella enlaza aquí sin elegir lugar.
- **Bilingüe con el mecanismo común (diciembre de 2026).** Textos fuera de los datos y de la lógica, un HTML por idioma y enlace de cambio de idioma que conserva el hash, como en las demás exposiciones. La migración se hizo comparando el HTML español de antes con el nuevo en un navegador sin cabeza: mismo texto y mismos píxeles en doce casos (escritorio, móvil y apaisado; fichas, recorrido y diálogos) antes de tocar la disposición.
- **Título inglés: «The same Moon», en `/en/the-same-moon/`.** Traducción directa del original; decisión propia, pendiente de que el autor la confirme.
- **Los ids no se traducen.** Los de los lugares (`#sidney`, `#elcabo`), `-vs-`, `-pasoN` y las letras de los atajos de teclado (`l`, `c`, `d`, `r`) son los mismos en los dos idiomas: un enlace sigue valiendo al cambiar de idioma y la ayuda no tiene dos juegos de teclas.
- **Nombres en inglés.** Los lugares llevan su exónimo inglés cuando lo tienen (London, Cape Town, Mexico City) y el mar rotulado, su nombre latino de la UAI (Mare Crisium), que es el que usa la bibliografía en inglés; en español se queda «Mar de las Crisis».
- **Fechas con `Intl` y el convenio de cada idioma** (`es-ES`: «sáb 14 nov»; `en-GB`: «Sat 14 Nov»), sin tablas propias de días y meses.
- **El pie no corta sus textos (diciembre de 2026).** El pie cortaba con puntos suspensivos el nombre de la fase y el porcentaje cuando no cabían junto al reloj: en un móvil, siempre que la fecha llevaba el año («Cu… cre…»: en 390 px «Cuarto creciente» necesitaba 77 px y tenía 39), que es como lo abre el enlace del reel publicado en Facebook, y según la fase y el día también sin él (en español, «Gibosa menguante» un domingo de mayo, de 320 a 390 px; en inglés, «89.7% illumina…» el 21 de diciembre de 2026); y, con la frase larga del porcentaje, entre 761 y 1000 px de ancho. En el barrido de tamaños descrito en los límites, en 138 de 280 casos en español y en 142 en inglés. Ahora lo decide `fitPie`, en `luna-app.js`, midiendo. De lo que puede no caber hay versiones, de la más larga a la más corta: el porcentaje con «en todo el planeta» o sin él, el reloj del visitante con «tu hora local» o sin él (las dos frases son listas en los textos) y la fecha con el día de la semana o sin él. De todas las combinaciones con las que ningún texto se corta va la que deja el pie más bajo, porque el alto que gana el pie se lo quitan los discos, y de las que quedan a menos de 4 px de esa, la que más dice: lo primero que se quita es el día de la semana, luego «en todo el planeta» y luego «tu hora local». El nombre de la fase puede ir en dos líneas en cualquier ancho y el reloj también, la fecha en una y la hora en otra (diciendo lo mismo, mejor en una), sin partir ninguna palabra; si ni así cabe el reloj al lado de la fase, baja a una fila propia, debajo (`.readout.apilado`; en el barrido, solo en 280 y 290 px). Se mide con las cifras cambiadas por ceros: las dos tipografías tienen cifras tabulares y el cero es de las más anchas (en Syne el 7 es algo más estrecho; las demás, iguales), así que lo decidido vale mientras solo cambian las cifras y con el tiempo corriendo no se mide en cada fotograma, solo cuando cambia una palabra (el día de la semana, el mes, «horas» por «días») o el ancho. Sustituye al umbral fijo de 760 px que elegía la frase del porcentaje y al nombre en dos líneas solo en móvil, que cubrían los casos que se habían probado y no la fecha con año. Lo que cambia a la vista: en un móvil vertical, con la fecha de hoy el reloj pierde el día de la semana cuando así cabe el nombre de la fase en una línea («21 dic · 11:00»), y con la fecha de otro año va en dos líneas («vie 15 ene 2027» y debajo «23:00»); la frase larga del porcentaje sale también en la disposición de móvil cuando cabe (según la fase y la fecha, a partir de entre 370 y 530 px de ancho); y donde antes se cortaba algo, el pie puede quedar más alto y los discos algo más pequeños (17 px más de pie en 844 × 390 con dos lugares, que es lo que más crece en el barrido).
- **Cabecera en pantallas pequeñas.** Hasta el 24-12-2026 los seis botones iban al lado del título, en dos filas; ahora van en la suya (ver «Los controles de la casa, desde la base»). En 380 px de ancho o menos el título encoge para que los enlaces quepan a su lado, y con menos de 480 px de alto se retira el subtítulo. De paso se corrigieron dos defectos que ya estaban: en ventanas de 800 a 900 px de ancho la hora se salía por la derecha (la columna del reloj ya no baja de lo que ocupa), y el pie de un disco pequeño cortaba su rótulo aunque hubiera sitio a los lados.
- **Un arrastre rápido ya no se come el toque siguiente** (23-12-2026). Es el arreglo de todas las exposiciones, y está en la base (`base/base-toque.js`; README, «Arrastres rápidos»). Aquí pasaba en el globo, en la regla y, si el arrastre iba de lado, en el panel de datos y en la lista de lugares, que por eso cambian `touch-action: pan-y` por `pan-x pan-y`; el porqué, en la decisión de ese día de `escalas/escalas-NOTAS.md`.
- **La lista de lugares pasa a dos renglones cuando no cabe en uno** (23-12-2026). Cada fila lleva el nombre y, a la derecha, la hora y la altura de la Luna, y la más larga pide unos 390 px. En un móvil en vertical la ventana deja entre 244 y 354, así que la hora y la altura salían cortadas por la derecha en las 29 filas y no había manera de verlas. Ahora `fitPlaces`, en `luna-app.js`, mide la lista al abrirla, al cambiar la ventana de tamaño y cuando acaban de llegar las letras: si alguna fila no cabe, todas ponen el nombre arriba y la hora y la altura debajo. Todas y no solo las largas, para que se puedan comparar de un vistazo; y midiendo y no con un ancho fijo, porque la fila más larga cambia con el idioma y con la hora («bajo el horizonte» ocupa más que «77°, sur»). Las filas pasan de 42 a 48 px, y en 390 × 664 se ven siete y media donde antes ocho y media. Tumbado y en un ordenador sigue en un renglón. De paso, en las pantallas bajas ya no se desplazan dos cosas, la lista y su ventana: con la lista en su final, la última fila quedaba hasta 14 px debajo del borde. Ahora la lista encoge lo justo (35 px como mucho) y es lo único que se desplaza. Medido en los dos idiomas de 280 a 900 px de ancho, de 10 en 10, a cuatro horas distintas (504 medidas): nada cortado, salido ni pisado. También girando el móvil con la lista abierta, con las letras llegando tarde y tocando el nombre o la hora. Las listas de Órdenes de magnitud y El espectro no lo tenían: parten el renglón.
- **El cotejo con una efeméride ajena: el tope es 28,7° y la franja pasa de los trópicos** (24-12-2026). El 23 de diciembre se midió la exposición contra la DE421 del JPL, que no se había usado para comprobarla. Las horas, las alturas y los giros coinciden; fallaban dos cosas de la misma frase, la de la última parada del recorrido, que estaban también en el artículo de la Luna del revés. El autor aprobó los cambios el 24.
  - **28,7° y no 28,6°.** 28,6 es la suma de dos medias: 23,44° de oblicuidad y 5,14° de inclinación de la órbita. Pero la órbita se balancea, y en los años en que la Luna más se aleja del ecuador (uno de cada 18 o 19) la propia exposición pone el punto sublunar entre 28,72° y 28,73°. La DE421 da entre 28,71° y 28,73°. `luna-check.js` ya no suma las dos medias: busca el máximo en esos años.
  - **«Entre los trópicos, y hasta unos cinco grados más allá».** Los trópicos acaban a 23,4° y la franja en que la Luna se ve de una manera o de la otra llega a 28,7°. Una ciudad de la lista está en medio: Las Palmas, a 28,1° norte, tuvo la Luna al norte del cénit en 37 pasos por el meridiano entre 2024 y 2026.
- **Los controles de la casa, desde la base** (24-12-2026). Los iconos de la cabecera llevan su nombre debajo y todo lo que se pulsa responde en 44 × 44 px sin dibujarse más grande. Es lo que estrenó Suma de ondas; está en `base/base-controles.css` y la comprobación de la base lo exige (README, «Estilos»). Con seis iconos con nombre no queda sitio para el título a su lado: en el móvil de pie van en una fila propia, debajo de él (clase `dos` en la cabecera). Hasta 350 px de ancho, esa fila baja 6 px más desde el 26-12-2026, para que las zonas de los iconos no lleguen a las de los enlaces: a 320 × 568, «Lugar» respondía en 38 px y «Más exposiciones», en 41. Los botones del tiempo pasan en el móvil de 42 a 44 px de ancho. Al dibujo le cuesta 15 px de alto en 390 × 664, y nada en el móvil tumbado ni en escritorio. Con el recorrido abierto, los botones del tiempo y la regla quedan en parte bajo la cartela, como antes. El botón que sale sobre un cielo sin Luna («Ir a cuando sale») y las filas de la lista de lugares responden también en 44 px.
- **Un lugar inventado no es un lugar** (24-12-2026). Con `#constructor` el rótulo del cielo decía «function Object() { [native code] }» en vez de una ciudad: esa palabra está en cualquier mapa de JavaScript, y el de las ciudades (`byId`) la daba por buena. Ahora ese mapa no tiene prototipo y se abre el lugar de siempre. Los enlaces buenos no cambian. Lo vigila la prueba de enlaces (`base/base-pruebas.js`).

### Revisión de diseño del 26 de diciembre de 2026

El autor pasó un informe de diseño con trece puntos y notas sobre el inglés. Se comprobó cada uno en la página publicada antes de tocar nada. Lo que se decidió:

- **El porcentaje va con su margen, siempre.** «90,4 ± 0,6 % iluminada», en el pie, en «Datos», en la lista de lugares y en lo que se oye. El margen no es el error del cálculo, que es de una centésima de punto y no se vería: es lo que cambia la cifra de un lugar a otro, que es de lo que habla la frase («en todo el planeta»). Se calcula para cada instante (`margen`, en `luna-astro.js`) y se redondea hacia arriba. «Datos» dice en una línea qué es el ±, y la ayuda, por qué. Donde el pie se queda con la frase corta, el margen no es lo que se quita.
- **Al comparar se dicen los dos cielos y el giro.** Lo que se oye y «Datos» describían solo el último que se había movido. Ahora la frase empieza por la fase, que es la misma, sigue con el giro y acaba con cada cielo; y «Datos» pone el giro arriba y cada dato en dos columnas, la de A y la de B. La regla del punto sublunar da los dos rumbos y su diferencia, que es el giro salvo por el paralaje.
- **Lo que se oye es lo que se ve.** La región viva se borra con el primer cambio, se escribe cuando la escena se asienta y se vacía a los cinco segundos, para que quien recorra la página con un lector de pantalla no la encuentre repetida (lo mismo que en Todos somos primos). Lo que solo se decía allí, hacia dónde queda el lado iluminado, está ahora en el rótulo de cada cielo, oculto a la vista: en el dibujo se ve. En el cénit no hay rumbo ni lado, y la frase dice «Luna en el cénit», como el rótulo.
- **Oída con un lector de pantalla de verdad**, Orca 46.1, el de Linux, con Chromium y en español (cómo se hace, en la decisión 62 de `primos/primos-NOTAS.md`). Al llegar un enlace con la página abierta, al pulsar dos veces seguidas «+1 h» y al comparar se oye una sola frase, entera y sin nada de lo anterior. Al recorrer la página con las flechas se oyen los rótulos, el porcentaje con su «±», si «Lunas» y «Comparar» están puestos, y «Datos» con la letra de cada cielo delante. Así salió un fallo: lo oculto a la vista se leía palabra a palabra («Lado», «iluminado», «hacia»…), porque en una caja de un píxel de ancho cada palabra es un renglón. `.sr` lleva ahora `white-space:nowrap`, y una prueba lo mira.
- **El recorrido devuelve lo que había.** Cada parada pone su escena, y al cerrarlo, se cierre como se cierre, vuelven los lugares, el instante, las lunas pequeñas y el B elegido, y desde el 27-12-2026 también los datos, si estaban abiertos: comparten panel con él, y se perdían. Lo guardado para otra visita no cambia mientras dura.
- **Un enlace dice una escena entera** (ver «Enlace profundo»). Con el de una parada que no existe, el panel se abría vacío. Un instante imposible (el mes 13, el 30 de febrero) pasaba a otro que sí existe; ahora no cuenta, y se abre el de ahora. La latitud sigue acabando en 89,5°, porque en el polo no hay rumbos, y tanto la dirección como el rótulo dicen 89,5°.
- **Un interruptor no parece una pestaña.** «Lunas» y «Comparar» se ponen y se quitan, y pueden estar puestos a la vez que un panel está abierto: con los tres rellenos parecían tres pestañas elegidas. Ahora los dos llevan una luz, que se enciende, y relleno solo va el botón del panel abierto.
- **Manda la fase.** Es el mensaje, y la fecha iba en letra más grande. El nombre de la fase pasa a la letra grande (hasta 27 px) y el porcentaje, a la tinta clara de 14; la fecha y la hora, que cambian con los botones de al lado, van en 17.
- **La lista de lugares dice qué se cambia.** El lugar puesto va el primero, marcado y con «actual». Al comparar, arriba se elige cuál de los dos se cambia, y el del otro cielo no se puede repetir.
- **La pista es de la escena de partida.** Sale en la primera visita y sin enlace, y se va con el primer cambio. Dice que la Luna no se ve solo mientras es verdad: antes la frase se elegía al arrancar y se quedaba. En un móvil de pie tapaba «La Tierra vista desde la Luna» y, en una tableta, el título y tres botones de la cabecera: desde el 27 de diciembre la base la corre al hueco más cercano (`base/base-pista.js`).
- **Ningún rótulo se corta ni pisa a otro.** Es lo que el barrido del pie dejó anotado. De cada texto hay versiones, de la más larga a la más corta, y se pone, midiendo, la más larga que cabe. El nombre de un lugar acaba, si hace falta, en su letra; la hora se quita antes que la altura de la Luna, y las dos se quitan a la vez en los dos cielos, para que se puedan comparar. En el globo, el nombre de un observador busca sitio al lado de su punto y no pasa de donde empieza el cielo; los de las ciudades se escriben después y solo donde quedan libres. El botón «Ir a cuando sale» tampoco pasa del ancho de su cielo ni baja hasta el rótulo: donde no cabe entero dice «Cuando sale», y para un lector de pantalla se sigue llamando igual.
- **Con un panel abierto, el dibujo sigue entero.** En el móvil de pie el panel tapaba el globo, y en el tumbado los discos se metían en el pie. Ahora, de pie, el globo y el cielo van uno al lado del otro por encima del panel (en 390 × 664 pasan de 50 px de radio, con el globo medio tapado, a 78 y enteros), y tumbado, el panel es una columna a la derecha. Si el texto de una parada no cabe se desplaza él, y los botones se quedan a la vista.
- **«Madrid, al otro lado».** Decía «detrás», y no se sabía de qué. Bajo el globo, donde hay sitio, se lee además «Madrid está al otro lado de la Tierra: desde allí la Luna no se ve».
- **Volver a comparar trae el B que se eligió.** El que pone la página cuando no se ha elegido ninguno, en cambio, se vuelve a calcular: depende de la hora.
- **«Dentro de 1 día y 16 h».** Decía «dentro de 2 días». Hasta diez días se dan también las horas.
- **La letra que llega tarde.** Se vuelve a medir y a pintar en cada `loadingdone` de `document.fonts` (README, «Letra que llega tarde»). Es por prevención: retrasando cada peso, uno cada vez, siete escenas acaban iguales, y en la versión anterior también.
- **El inglés.** *Moon grid*, *Data*, *Moon 46° above the horizon*, *16:51 solar time*, *The Earth as seen from the Moon*, *timeline*, *Let time pass*, *truncated series*, *on the far side*.
- **Lo que no se cambió.** Los botones del tiempo responden de 22 px por encima de su centro a 21 por debajo, medido desde el rectángulo del botón, con el ratón y con el dedo; los que se quedaban cortos, en 36 px, eran los de «Ir a una fase», y ya llegan a 44. *Solar time* es el término de la astronomía. «Las Palmas de Gran Canaria» se llama igual en inglés. *Spotted a mistake in a number…* es un aviso común a las dieciocho exposiciones y es inglés natural.

Medido en 21 tamaños de pantalla, de 320 × 568 a 1920 × 1080, por 14 escenas, en los dos idiomas: en la versión publicada había algo cortado, pisado o tapado en 175 de las 294 en español, y en la nueva, en ninguna de las 588. El botón «Ir a cuando sale», mirado aparte en esos tamaños, tapaba un rótulo, el otro cielo o el globo en 93 de 210 casos en español; ahora, en ninguno de 420. Las diez pruebas propias se probaron estropeando la página de 79 maneras, una cada vez: las notan todas.

### La misma dirección, lo mismo que en una visita nueva (29 de diciembre de 2026)

Ese día se compararon las diecinueve exposiciones que había con ellas mismas: cada escena, tras llegar a ella por varios caminos, contra la misma recién abierta. El autor dio el sí a arreglar lo que salió; cómo se arregla cada cosa lo eligió quien lo hizo. Aquí salió una.

- **La dirección dice la parada mientras el instante es el suyo.** Con el recorrido abierto, la dirección llevaba siempre `-pasoN`. Pero una parada, al abrirse, pone su instante: la 1 pone el reloj en hora, la 4 recorre una noche y la 5 busca el momento en que Madrid y Ciudad del Cabo ven la Luna girada media vuelta. Si en la parada 5 se pulsaba «Ahora», quedaba `#madrid-vs-elcabo-paso5`, que abierta de nuevo volvía al instante de la parada y no al de ahora; con «+1 h» o «−1 h» en las paradas 1, 4 y 5 pasaba lo mismo. Ahora la dirección dice la parada mientras el instante es el que ella puso (`enParada`, con el minuto, que es lo que la dirección escribe). Si quien visita lo cambia, queda la dirección de lo que se ve, sin la parada; al pasar a otra parada o repetir la demostración, la vuelve a decir. Las paradas 2 y 3 no tocan el instante y la dicen siempre.
- **El botón de la demostración escribe la dirección al empezar**, como ya hacía la parada al abrirse: antes se quedaba la anterior hasta que la animación acababa.
- **Lo que queda.** Quien abre la dirección que queda tras cambiar el instante ve la misma escena, sin el recorrido abierto. El lugar y las lunas pequeñas no entran en la regla: si se cambian durante una parada, la dirección la sigue diciendo y, abierta, pone la escena de la parada. Y la dirección con que acaba la parada 4, abierta de nuevo, enseña la noche siguiente cuando la Luna pasa más de doce horas y media sobre el horizonte, porque la noche se busca desde trece horas antes del instante (visto con la del 24 al 25 de diciembre de 2026 en Madrid): es anterior a este cambio y no se ha tocado.
- **Comprobado** en las cinco paradas, en la página publicada y en la nueva: tras «Ahora», «+1 h» o «−1 h», la dirección que queda, abierta de nuevo, enseña el mismo reloj. Una prueba propia más, «la dirección dice la parada mientras el instante es el suyo» (son once), que falla sin el arreglo.

### De pie y muy baja, al lado (30 de diciembre de 2026)

En una pantalla de pie muy baja (320 × 454), el globo y el cielo no caben uno encima del otro ni con el radio más pequeño, 40 px: el globo y «La Tierra vista desde la Luna» caían sobre la fase y la hora. Lo encontró la prueba `cabe`, pasada a ese tamaño, que no es de los que mira siempre. El autor dijo que sí a arreglarlo; cómo, lo eligió quien lo hizo.

- **Van al lado, como ya iban con un panel abierto.** `measure` calcula el radio que les queda uno encima del otro (`pila`) y, si no llega a 40 px, los pone uno al lado del otro: a 320 × 454 salen enteros y con 64 px de radio.
- **Solo cambia donde no cabían.** De pie, por debajo de unos 515 px de alto (algo más con el aviso de idioma puesto), y en ventanas de unos 480 de alto que no son un móvil tumbado. A 320 × 568, 375 × 548 y 390 × 664, con el aviso y sin él, los discos están donde estaban, al píxel.
- **Comprobado** con el detector de «los rótulos, enteros y sin pisarse» en la página publicada y en la nueva: 1 448 casos, de 320 × 440 a 1280 × 800, con un cielo y con dos, con un panel abierto, con el aviso de idioma y en los dos idiomas. Cambia la disposición en 282, y en 215 de ellos la publicada tenía algo pisado o tapado; en la nueva, ninguno. Esa prueba propia mira ya también 320 × 454, y con la página publicada falla.
- **Lo que queda.** El pie gana a veces un renglón, y en una franja de unos 18 px de alto (de 520 a 537 a 320 px de ancho; de 513 a 531 a 375) la disposición depende de eso. Avanzando una semana hora a hora, cambia una o dos veces. Es el alto justo en el que la publicada empezaba a pisarse, y no es el de ningún móvil de los que se prueban.

## Límites conocidos

- Los eclipses no se representan y el Sol no se dibuja en el cielo del observador.
- Alturas y horas suponen horizonte despejado al nivel del mar y refracción estándar.
- Fechas entre 1900 y 2100.
- La rejilla de lunas pequeñas usa la fase geocéntrica; la de cada observador difiere menos de un punto porcentual.
- La libración se calcula y se aplica al dibujo, pero no se explica.
- La hora oficial de las ciudades depende de la base de zonas horarias del navegador.
- En pantallas apaisadas muy bajas (móvil tumbado) los discos quedan pequeños.
- **Pie y tamaños de pantalla** (21-12-2026). Probado en Chromium sin cabeza, con las tipografías reales servidas en local y en los dos idiomas: 20 tamaños (de 280 × 653 a 1920 × 1080: móvil vertical y tumbado, tableta, portátil y escritorio, uno con zoom de 1,25) por 14 estados (hoy, un día de mayo de 2027, el enlace del reel, las fases de nombre más largo, 1900, 2099, dos lugares, dos pasos del recorrido y el panel de datos), y de 10 en 10 px de 280 a 1440 px de ancho con diez estados (2 340 medidas). Ningún texto del pie cortado y ningún error de consola. Con el tiempo corriendo 20 s (unas 20 horas de la exposición) en 390 × 664, en los dos idiomas, en 320 × 568 y en 1366 × 768, nada cortado en ningún momento; el pie se mide dos veces en cada caso, la más larga en 5 ms. Las pruebas no están en el repositorio. Sin probar en Firefox, Safari ni dispositivos reales.
- **Lo que ese barrido encontró fuera del pie**, los rótulos de los cielos cortados o debajo del pie y del panel, se arregló el 26 de diciembre de 2026 (ver «Ningún rótulo se corta ni pisa a otro»). A cambio, en los móviles tumbados más bajos (568 × 320) los rótulos se quedan en el nombre y, con un panel abierto, los discos, en 28 px de radio, o en 20 los de dos cielos.
- Lo que se oye está comprobado con Orca, en Linux y con Chromium; con NVDA, JAWS, VoiceOver y TalkBack, no. Tampoco se ha visto en un móvil de verdad ni en Safari o Firefox.
- La versión inglesa y el enlace de idioma están probados en Chromium sin cabeza (1366×820, 1024×700, 844×390, 780×600, 390×780, 390×664, 375×548 y 320×568), no en Firefox, Safari ni dispositivos reales. El inglés no lo ha revisado todavía el autor.
- **Toque con el dedo** (16-12-2026). Se buscó aquí el fallo que tenía Hace cuánto: un toque abre una ventana al levantar el dedo, y el `click` que el navegador manda después cae en ella. No lo tiene: al levantar el dedo sin arrastre lo único que pasa es que el observador se queda en la ciudad más cercana, si la hay a menos de 16 px, y las ventanas (lugares, ayuda) se abren con el `click` de su botón. Medido con dedos emulados en Chromium sin cabeza, un toque en cada punto de una rejilla, con la página recargada cada vez que un toque pulsa un control: 2 668 toques en un móvil vertical (390 × 664, en tres estados: un lugar, dos y una parada del recorrido), en apaisado (844 × 390), en una tableta (1180 × 820, con un lugar y con dos) y en la versión inglesa, y ninguno abre nada al levantar el dedo. Sin probar con un dedo de verdad.
- Hasta que el mapa lunar termina de generarse (menos de un segundo en un portátil, más en un móvil modesto), la Luna se ve sin relieve.

## Ideas pendientes

- «Usar mi ubicación» con la geolocalización del navegador, siempre a petición.
- Comparar dos lugares cada uno en su propio anochecer, con instantes distintos.
- Marcas de las fases principales en la regla.
- El Sol en el cielo del observador y, con él, los eclipses.
- Textura fotográfica opcional (las de la NASA son de dominio público).
- Explicar la libración: por qué a lo largo del mes se ve algo más de media Luna.

## Regenerar los archivos derivados

```
node luna-mapa-gen.js ruta/ne_110m_land.geojson 0.12     # costas: Natural Earth 1:110m, tolerancia en grados
npm install astronomy-engine && node luna-ref-gen.js 120   # tabla de referencia
```

Ninguno de los dos pasos hace falta para ensamblar o desplegar.
