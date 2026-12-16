# Hace cuánto — notas de diseño

Novena exposición del laboratorio. Prefijo `tiempo-`, rutas `/hace-cuanto/` y `/en/how-long-ago/`. Versión 1, del 15 de diciembre de 2026, con una revisión general hecha ese mismo día, antes de publicarla: se cotejaron las 50 fechas y se probaron enlaces, teclado, puntero y tamaños de pantalla. De esa revisión sale también que el fin de los dinosaurios lleve su datación directa (decisión 13).

## La idea que organiza todo

Una fecha antigua no es un punto: es un valor con un margen, un intervalo o un «al menos». La exposición dibuja eso. En la sala 1, una línea logarítmica del Big Bang a hoy, cada suceso es una barra que va de su fecha más antigua posible a la más reciente. Como la regla es logarítmica, el ancho de la barra es el margen en proporción a la edad: el nacimiento del sistema solar (0,0035 %) es un trazo y las primeras huellas de vida (4 100 a 3 480 millones de años) son una mancha. Ese es el elemento memorable: «cada suceso ocupa el ancho de su duda».

La sala 2 deshace el truco del logaritmo: una regla uniforme, con todo comprimido en un año, un día o una hora, y el principio a elegir entre los sucesos del catálogo. Como en una regla uniforme casi todo se aprieta al final, se dibuja en tiras: la unidad entera y, debajo, el último día, su última hora, su último minuto y su último segundo, cada tira ampliando el final de la anterior.

## Archivos

- `tiempo-data.js`: reinos, sucesos, periodos, principios que se ofrecen, notas y recorrido. Sin texto.
- `tiempo-mat.js` (`TMP`): fechas a años contados desde hoy, compresión, tiras, reparto de rótulos y topes de la vista. Funciones puras.
- `tiempo-textos.es.js` y `tiempo-textos.en.js`: todo lo que se lee.
- `tiempo-app.js`: estado, medida, dibujo de las dos salas en un `canvas`, controles, ficha, buscador, recorrido, enlace y memoria.
- `tiempo-styles.css`, `tiempo-template.html`, `tiempo-build.js`, `tiempo-check.js`.

## Modelo de datos (`tiempo-data.js`)

- `SUCESOS`: cada uno da su fecha **como la publica su fuente**, en una de seis formas: `ma` (millones de años), `ka` (miles), `bp` (años antes de 1950), `b2k` (años antes de 2000), `ano` (año del calendario; negativo, antes de Cristo) o `fecha` (`[año, mes, día]`). El valor es un número con su margen (`e`, o `mas` y `menos` si no es simétrico) o un par `[más antiguo, más reciente]` cuando la fuente da un intervalo. `min` marca una edad mínima; `red`, una cifra redonda sin margen publicado. `z` es el nivel de certeza y `prio` (1 a 5) decide qué rótulos se ponen antes.
- `REINOS`: cinco tramos con nombre y tinte. `tiempo-check.js` exige que el reino declarado de cada suceso sea el de su fecha.
- `PERIODOS`: lo que duró algo (de un suceso a otro, o hasta hoy); se dibujan en la sala 2 como un tramo sobre la tira.
- `ORIGENES`: los principios que se ofrecen en la sala 2. Cualquier otro suceso puede serlo desde su ficha («Empezar aquí») y entonces se añade a la fila.
- `PRIMOS`: los sucesos cuya ficha enlaza con «Todos somos primos», y con qué pareja de seres vivos de allí (decisión 15).
- `ABUELOS`: los sucesos cuya ficha enlaza con «El árbol que no cabe», y con qué generación de allí (decisión 17).
- `HOY`: el día en que se cerró el catálogo. La aplicación cuenta «hace» desde el día en que se abre la página, si es posterior; la comprobación usa `HOY` y repite las cuentas de los textos diez años después (decisión 9).

## Cuentas (`tiempo-mat.js`)

- `aAnos` convierte cualquiera de las seis formas a años contados desde hoy. En millones y miles de años no se suma lo que va de la medida a hoy (es mucho menos que el margen); en `bp`, `b2k`, `ano` y `fecha`, sí. No hubo año cero: el 3300 a. C. es el −3299 de los astrónomos.
- `comprimir(t, origen, total)` es una regla de tres y devuelve **lo que falta para el final**, no la fecha. La fecha de un suceso reciente sería restar dos números casi iguales (el total menos unas milésimas de segundo); guardando lo que falta no se pierde ninguna cifra, y de ahí salen la posición en la tira y la frase «faltan 656 milisegundos». `partes` sí resta para dar mes, día y hora, pero ahí el error solo decide en qué segundo cae.
- `colocar` reparte rótulos en carriles por orden de preferencia; `limitar` mantiene la vista de la línea dentro de sus topes.

## Cómo funciona la aplicación (`tiempo-app.js`)

- Un único `canvas`. La interfaz (pestañas, fichas, botones, diálogos) es DOM.
- Sala 1: el estado es el centro `c` y el ancho `z` de la vista, los dos en log₁₀ de años. Arrastre, rueda, pellizco, botones y teclado. Una barra de menos de 3,5 px se dibuja como un trazo; una edad mínima, con una cola que se desvanece hacia lo antiguo. Los rótulos se colocan en carriles; el suceso elegido va primero y después por prioridad. Lo que no cabe queda como punto en la regla y aparece al acercarse. La guía de cada rótulo señala el valor central que da la fuente y no el medio de la barra, que en una regla logarítmica no coinciden; si la fuente da un intervalo, sin valor central, señala el medio.
- Sala 2: el estado es el principio `o`, la unidad `u` y la primera tira visible `n`. Cada suceso se rotula en la tira más fina en la que cabe.
- Un toque sin arrastre elige el suceso que hay debajo, y si ya estaba elegido abre su ficha. Se atiende al levantar el dedo, y el visor anula el `mousedown` y el `click` que el navegador mandaría detrás (decisión 16).
- La disposición se decide midiendo: si al dibujo le falta alto, se retira por pasos lo menos necesario (`ap1` a `ap4`), y en pantallas bajas y anchas la cartela del recorrido va al lado.
- Enlace: `#linea&s=<suceso>&c=<centro>&z=<ancho>` y `#ano&o=<principio>&u=<ano|dia|hora>&n=<tira>&s=<suceso>`. Los ids no se traducen. El estado se guarda en `localStorage` (`tiempo:estado`), dentro de `try/catch`. Lo que trae un enlace se valida contra el catálogo y lo que no vale se ignora. Los mapas por id (`DE` y el que devuelve `leer`) no tienen prototipo: con un objeto corriente, un enlace con `s=constructor` u `o=toString` pasaba por un suceso y la página se quedaba en blanco.

## Decisiones y motivos

1. **La fecha se guarda como la da la fuente.** Así la comprobación puede volver a teclearla y compararla, y la conversión (1950, 2000, el año cero) está en un solo sitio.
2. **El ancho es el margen, sin adornos.** No hay ancho mínimo «para que se vea»: un trazo fino es la información. La única concesión es que el trazo mide siempre al menos un par de píxeles.
3. **Cifras redondas.** Cuando la fuente da una cifra sin margen (las primeras herramientas de piedra, 3,3 Ma), el margen dibujado es medio paso de su última cifra. La lectura y la ficha lo llaman por su nombre («cifra redonda (50 000 años de redondeo a cada lado)»), sin porcentaje, y la lectura de la sala 2 no lo da comprimido como da los márgenes medidos: se dibuja, pero no es un margen de la fuente. No se inventa un margen mejor. La cifra lleva los decimales con los que la escribe su fuente (`dec`), y la comprobación los vuelve a teclear (`REDONDA`), porque de ellos depende el margen: con un decimal más, el redondeo es diez veces menor. Si hay una datación directa con su margen, se dibuja esa y no la cifra redonda (decisión 13).
4. **Edades mínimas.** La pintura de Célebes tiene «al menos» 51 200 años: la barra va del mínimo al valor central más su margen y se desvanece hacia lo antiguo. No se le pone un extremo antiguo que nadie ha medido.
5. **Intervalos sin centro.** Cuando la fuente da un intervalo (la Luna, la vida, el Gran Evento de Oxidación), no se marca valor central y los textos dicen «entre».
6. **La compresión con principio a elegir.** La idea de comprimir la historia en un año es antigua y conocida (la nota «La idea de comprimir no es nueva» lo dice). Lo propio aquí es que cualquier suceso puede ser el principio, que el margen se comprime con la fecha y que las tiras amplían el final. No se usa una espiral ni un reloj circular, ni el nombre de ninguna versión ajena.
7. **Solo entra lo que tiene fecha leída.** Se quedaron fuera sucesos importantes cuya datación no se pudo leer en su fuente (ver «Límites»). Es preferible un catálogo más corto a una cifra de memoria.
8. **Sin historia política.** Reinos, guerras y fronteras son otra exposición (carriles por región). Los sucesos de la historia escrita son, casi todos, de ciencia y técnica, que es el hilo del laboratorio.
9. **«Hace» se cuenta desde hoy, y los textos fijos tienen que aguantarlo.** La página usa la fecha del día. A partir de unos miles de años no cambia nada; en los sucesos recientes, la cifra crece sola con los años. Los textos del recorrido y de las notas, en cambio, no se recalculan, y lo que digan de un suceso reciente caduca: en el año que empieza con nuestra especie, la llegada a la Luna se adelanta 100 segundos por cada año que pasa, y habría dejado de caer a las 22:24 el 1 de febrero de 2027. Por eso el recorrido dice «pasadas las diez de la noche», sin minutos. La comprobación repite las cuentas de esos textos diez años después de `HOY` y falla si alguna cambia.
10. **El icono de la portada** es la propia idea: una regla con un trazo, una mancha y varios trazos apretados al final.
11. **Un intervalo que comprimido cabe en un instante se dice como un instante.** En el año que empieza con el Big Bang, los dos extremos de la primera pirámide caen en el mismo segundo: la ficha da ese momento y lo que falta para el final (10,7 segundos), en vez de un «entre» con la misma hora dos veces. Con un solo momento, la ficha dice siempre lo que falta, que es lo que distingue a los sucesos del último segundo.
12. **Una estimación también lleva de dónde sale.** Los primeros cultivos, la escritura, Eratóstenes y la imprenta no tienen una datación con su margen, pero su ficha dice en qué se apoya cada una (tabla de abajo), y el intervalo de la escritura es el que da la CDLI para el periodo Uruk IV, no uno de memoria.
13. **El fin de los dinosaurios lleva su datación directa, no la cifra de la tabla.** La tabla de la ICS da 66,00 Ma, sin margen. Dibujada con su redondeo, la barra iría de 66,005 a 65,995 Ma y dejaría fuera la mejor medida del límite, 66,052 Ma (Sprain y otros, 2018), que queda 52 000 años más atrás: sería más estrecha que lo que de verdad se sabe. Se dibuja la datación directa, como medida, con el margen que incluye los errores sistemáticos del método (43 000 años) y no solo el analítico (8 000 años, que queda en el comentario de los datos): en esta línea conviven fechas de relojes distintos, y para compararlas cuenta también lo que se duda de cada reloj. La cifra de la tabla se dice en la ficha, y la nota «Cifras redondas» cuenta por qué no se dibuja; el ejemplo de esa nota pasa a ser el de las primeras herramientas. Lo decidió el autor el 15 de diciembre de 2026, a propuesta de la revisión; la primera versión dibujaba la cifra de la tabla. La comprobación guarda la cifra de la tabla (`TABLA_KPG`), exige que la ficha y la nota la escriban con sus dos decimales, que son los que dicen cuánto redondea, y falla si la datación dibujada llega a tocar ese redondeo, porque entonces la nota dejaría de ser cierta.
14. **Título y rutas.** «Hace cuánto» / «How long ago», `/hace-cuanto/` y `/en/how-long-ago/`, y el título de la nota asociada («Por qué el sistema solar está mejor fechado que nuestra especie» / «Why the solar system is better dated than our own species»): propuestos al construirla y dados por buenos por el autor el 15 de diciembre de 2026.
15. **Siete sucesos enlazan con «Todos somos primos».** La ficha de la vida, el alga más antigua, los primeros seres grandes, el Cámbrico, los primeros dinosaurios, su final y los primeros homininos lleva un botón que abre en la otra exposición una pareja cuyo antepasado común tiene que ver con el suceso: el humano y una bacteria, un alga roja y un roble, un pulpo y una hormiga, un pulpo y un caracol, una gallina y un cocodrilo, el humano y un ratón, el humano y un chimpancé. No se afirma que el suceso y el antepasado sean lo mismo, solo que caen en la misma zona de la regla: la comprobación exige que la pareja exista allí, que el enlace valga y que el antepasado no sea posterior al suceso (se compara con su extremo antiguo). La dirección la pone el ensamblado (`{{EXPO:primos}}` en la plantilla y `vecinas` en el build), y el viaje de vuelta existe: cada ficha de allí enlaza con su época aquí. La elección de las siete parejas es de quien la construyó; el autor no la ha visto todavía. Añadido el 15 de diciembre de 2026, con la décima exposición.
16. **El toque se atiende al levantar el dedo, y el visor anula lo que el navegador manda detrás.** En una pantalla táctil, detrás de cada toque el navegador manda un `mousedown` y un `click` al mismo punto. La versión publicada el 15 de diciembre de 2026 abría la ficha al levantar el dedo, y ese `click` caía en la ficha recién abierta: con el dedo fuera de su caja la cerraba, y dentro pulsaba el botón que quedara debajo («Empezar aquí» cambia el principio de la sala 2). Con dedos emulados en 390×664, tocando dos veces cada punto de una rejilla en las dos salas, de 57 fichas que se abrían 16 se cerraban solas y en todas caía un clic dentro. Salió al construir «Todos somos primos», que tenía el mismo fallo. Ha tenido dos arreglos, los dos del 16 de diciembre de 2026.
    - **El primero: atender el toque en un `click` del visor**, y al levantar el dedo solo apuntar que fue un toque sin arrastre. Se hizo sin que el autor lo pidiera. Quitaba el fallo, pero costaba algo que entonces no se midió. El visor ocupa toda la ventana, por debajo de la cabecera y del pie, y Chromium corrige el toque que cae junto a un botón (lo manda al botón) solo mientras lo que hay bajo el dedo no responda al `click`. Con un dedo de 16 px de radio que cae en el visor a menos de 8 px de un control, el toque no llegaba al control ninguna vez: ni al entrar, ni con un suceso elegido, ni en la sala 2 (446 toques en cada caso). Salió al buscar el fallo en las demás exposiciones (`escalas/escalas-NOTAS.md`, decisión del 16-12-2026), y el autor eligió ese día pasar esta y «Todos somos primos» a la forma de aquellas.
    - **El de ahora.** El toque vuelve a atenderse al levantar el dedo. El visor, que ya lo ha atendido, anula lo que el navegador iba a mandar detrás (`preventDefault()` en el `touchend`). Por si un navegador no hace caso, un `click` en fase de captura descarta el que llegue en los 0,7 s siguientes, sin otro toque entre medias, si no cae en el visor. Y como el `mousedown` anulado era el que quitaba el foco de donde estuviera, lo quita el visor antes de atender el toque (`blur()`): la ficha, al cerrarse, deja el foco donde lo dejaba.
    - **Por qué no basta con descartar el `click`**, que es lo que hacían «Órdenes de magnitud» y «El espectro». Se midió con la anulación quitada, en 390×664. Las 336 fichas siguen abiertas y sus 336 `click` se descartan, pero el `mousedown` llega antes y hace lo suyo: en 331 el foco pasa del botón de cerrar a la ventana, y en las otras 5, en las que el dedo queda sobre el botón de cerrar, el botón se queda resaltado como con el ratón encima. Además, aquí el primer toque también cambia lo que hay bajo el dedo: al elegir un suceso el pie crece, y en 5 de 336 el `click` cae en él, una vez sobre un botón de «Empieza en», que se queda con el foco. Descartar también el `mousedown` arregla el foco y no el resalte. Con el `touchend` anulado no llega ninguno de los dos.
    - **Qué se midió.** Chromium sin cabeza con pantalla táctil y las tipografías reales, punto por punto contra la versión publicada: un toque en un suceso a la vista, que lo elige, y otro en el mismo suceso, que abre su ficha, en las dos salas. Son 1 340 fichas: 336 en 390×664, 179 en 844×390, 356 en 1180×820 y 197 en la versión inglesa, con las animaciones quitadas, y 272 en 390×664 con ellas. Todas siguen abiertas, cada toque acaba igual que en la publicada (suceso elegido, ficha, lectura y foco) y detrás de ninguno llega un `mousedown` ni un `click`. Con ratón, 381 puntos a 1366×820, también iguales. Lo único que cambia es de menos de un píxel: el `click` traía la posición del dedo en píxeles enteros y el `pointerup` la trae con decimales, así que el toque que roza el borde de un rótulo puede caer ahora del otro lado (en una rejilla de 450 toques sin radio en la sala 1, con las filas a 0,39 px de un píxel entero, 9 eligen ahora el suceso que antes rozaban y los otros 441 acaban igual; en la sala 2, los 465 acaban igual). Junto a los controles, con el dedo de 16 px, el toque llega ahora al control en el 90 % de los 446 casos de cada uno de los tres estados. Esa misma ayuda tiene un coste, que está en los límites de más abajo: el segundo toque que cae en el pie recién crecido pulsa ahora el botón que tiene al lado. `tiempo-check.js` vigila que el arreglo siga en su sitio. Sin errores de consola. **Sin probar** con un dedo de verdad, ni en Safari ni en Firefox: que anular el `touchend` se lleve el `mousedown` y el `click` es lo medido en Chromium, y para un navegador que no lo haga queda el descarte.
17. **Tres sucesos enlazan con «El árbol que no cabe».** La ficha de la imprenta, la de la primera pirámide y la de la escritura llevan una pastilla que dice cuántos puestos tenía entonces el árbol genealógico de quien lee («Tu árbol, 18 generaciones atrás: 262 144 puestos») y abre esa generación en la otra exposición. La generación es la que cae más cerca del suceso con lo de entrada de allí (nacer en 2000 y 30 años por generación): la 18, la 155 y la 176. `tiempo-check.js` exige que cada una caiga a menos de media generación de su suceso y que el enlace valga allí. Es una sola pastilla con la frase entera, que puede ocupar dos líneas, y no una frase con un botón debajo: así la ficha solo crece una fila. La cifra de los puestos se calcula aquí (2 elevado a la generación), con el formato de la base.

## Qué está contrastado y qué no

Contrastado el 15 de diciembre de 2026, leyendo la cifra en la fuente o en su resumen publicado. `tiempo-check.js` vuelve a teclear estas fechas (`FUENTE`, `INTERVALO`, `REDONDA`) y la cifra de la tabla para el final del Cretácico (`TABLA_KPG`).

| Suceso | Cifra | Fuente | Leído en |
|---|---|---|---|
| Big Bang | 13,787 ± 0,020 Ga (con BAO); 13,797 ± 0,023 sin ellas | Planck Collaboration, «Planck 2018 results. VI», tabla 2 | arXiv |
| Galaxias ya formadas | z = 14,32; «300 millones de años después del Big Bang» | Carniani y otros, *Nature*, 2024 | resumen |
| Sistema solar | 4 567,30 ± 0,16 Ma | Connelly y otros, *Science*, 2012 | nota de prensa que cita el artículo; es también la base del Hádico en la tabla de la ICS |
| Luna | 4,51 ± 0,01 Ga; estimaciones anteriores, 4,35 a 4,42 Ga | Barboni y otros, *Science Advances*, 2017 | artículo |
| Mineral más antiguo | 4 404 ± 8 Ma (Jack Hills) | Wilde y otros, *Nature*, 2001 | resumen |
| Roca más antigua, Cámbrico, extinciones, Triásico | 4 031 ± 3; 538,8 ± 0,6; 443,1 ± 0,9; 372,15 ± 0,46; 251,902 ± 0,024; 201,4 ± 0,2 Ma | Tabla Cronoestratigráfica Internacional, v2026/06 | PDF de stratigraphy.org y su registro de cambios |
| La roca de 4 031 Ma | el Hádico acaba en 4 031 ± 3 Ma, la edad de las primeras rocas bien fechadas del complejo de Acasta, en Canadá | Halla y otros, *Episodes*, 2024 | artículo |
| Vida | circón de 4,1 Ga, «potencialmente biogénico»; Dresser, 3,48 Ga | Bell y otros, *PNAS*, 2015; Djokic y otros, *Nature Communications*, 2017 | resúmenes |
| Oxígeno | comienzo entre 2 460 y 2 426 Ma | Gumsley y otros, *PNAS*, 2017 | resumen |
| Alga (*Bangiomorpha*) | 1,047 +0,013/−0,017 Ga | Gibson y otros, *Geology*, 2018 | resumen |
| Primeros seres grandes | 574,17 ± 0,66 Ma (Mistaken Point) | Matthews y otros, *GSA Bulletin*, 133, 2021 | resumen |
| Primeros dinosaurios | 233,23 ± 0,73 Ma (formación Santa Maria) | Langer y otros, *Gondwana Research*, 57, 2018 | resumen |
| Fin de los dinosaurios | 66,052 ± 0,008 Ma, y ± 0,043 con los errores sistemáticos (los dos, de 1σ): la edad de la ceniza del carbón IrZ, que queda a 1 cm por encima de la arcilla del impacto, en la región de Hell Creek (Montana). Impacto y límite, síncronos dentro de 32 000 años. En la tabla, 66,00 Ma, sin margen | Sprain y otros, *GSA Bulletin*, 130, 2018; Renne y otros, *Science*, 2013; ICS v2026/06 | artículo, en su copia de eScholarship (los primeros 100 000 caracteres); resumen; PDF |
| Primeros homininos | 6,8 a 7,2 Ma | Lebatard y otros, *PNAS*, 2008 | resumen |
| Primeras herramientas | 3,3 Ma (Lomekwi 3) | Harmand y otros, *Nature*, 2015 | revisión de Lewis y Harmand, 2016 |
| Género *Homo* | 2,80 a 2,75 Ma | Villmoare y otros, *Science*, 2015 | resumen |
| Fuego | ≈ 1,0 Ma (Wonderwerk) | Berna y otros, *PNAS*, 2012 | resumen |
| Nuestra especie | 315 ± 34 ka (286 ± 32 ka por otro método) | Richter y otros, *Nature*, 2017 | resumen |
| Pintura | mínimo 53,5 ± 2,3 ka: «al menos 51 200 años» | Oktaviana y otros, *Nature*, 2024 | artículo |
| Últimos neandertales | 41 030 a 39 260 cal BP (95,4 %) | Higham y otros, *Nature*, 2014 | resumen |
| Fin de la glaciación | 11 700 años b2k, error de cuenta máximo de 99 años | Walker y otros, *Journal of Quaternary Science*, 2009 | resumen |
| Primera pirámide | el reinado de Zoser empieza entre 2691 y 2625 a. C. | Bronk Ramsey y otros, *Science*, 2010 | resumen |
| Últimos mamuts | «hace unos 4 000 años» | Dehasque y otros, *Quaternary Science Reviews*, 2021 | resumen |
| Carbonífero (periodo) | 358,86 a 298,9 Ma | ICS v2026/06 | PDF |

**La tabla de la ICS.** La vigente es la v2026/06; respecto de la v2024/12 solo cambian tres pisos del Triásico y del Pérmico que aquí no se usan, y todas las cifras de arriba se leyeron en ella. El final del Cretácico es 66,00 Ma desde la v2024/12 (su registro de cambios: «66.00 Ma (was: 66.0 Ma)»); la primera versión de esta exposición decía 66,0 y citaba la v2024/12. Esa cifra ya no se dibuja (decisión 13): la citan la ficha y la nota «Cifras redondas».

**Las cuatro estimaciones.** No son dataciones con su margen, pero su ficha dice en qué se apoya cada una:

| Suceso | Lo que se dibuja | En qué se apoya | Fuente |
|---|---|---|---|
| Primeros cultivos | entre 11 500 y 10 000 años | cultivo de cereales silvestres hacia 11,5 ka cal BP; cereales domésticos entre 10,7 y 10,2 ka en el sur de Siria, y de 400 a 1 000 años después en otras zonas. El intervalo es propio: del primer cultivo a los cereales domésticos | Arranz-Otaegui y otros, *PNAS*, 113, 2016 |
| La escritura | 3350 a 3200 a. C. | periodo Uruk IV, «ca. 3350-3200 BC», el de las tablillas más antiguas de Uruk | Cuneiform Digital Library Initiative (CDLI) |
| Eratóstenes | 240 a. C. ± 20 | fecha convencional, «ca. 240 B.C.»; su tratado se perdió y lo cuentan Cleomedes, Teón de Esmirna y Estrabón. El margen es orientativo | APS News; MacTutor |
| Imprenta | 1455 ± 1 | «around 1455» y «ca. 1454-55»; la carta de Piccolomini que habla de los pliegos es del 12 de marzo de 1455 | Morgan Library; Biblioteca de la Universidad de Princeton |

**Las 19 fechas documentadas**, cotejadas una a una (`FECHA` en la comprobación). Su ficha no lleva fuente; es esta:

| Suceso | Fecha | Leído en |
|---|---|---|
| Colón llega a América | 12 de octubre de 1492 | su diario de a bordo, en la edición del King's College de Londres |
| Copérnico | 1543 | Biblioteca del Congreso de EE. UU. |
| Galileo | 1610 | Biblioteca del Congreso de EE. UU. |
| Los «Principia» | 5 de julio de 1687 | APS News |
| Máquina de vapor de Watt | 1769 (la patente) | Science Museum Group |
| Primera vacuna | 14 de mayo de 1796 | *Journal of the Royal Society of Medicine*, 2018 (PMC6047259) |
| «El origen de las especies» | 24 de noviembre de 1859 | Darwin Online |
| Tabla periódica | 1869 | *Philosophical Transactions of the Royal Society A*, 2020 (PMC7435142) |
| Primer vuelo a motor | 17 de diciembre de 1903 | Servicio de Parques Nacionales de EE. UU. (NPS) |
| Relatividad general | 25 de noviembre de 1915 | Einstein Papers Project, Caltech |
| Penicilina | 1928 | PBS |
| Prueba Trinity | 16 de julio de 1945 | NPS |
| Doble hélice | 25 de abril de 1953 | Biblioteca Nacional de Medicina de EE. UU. (NLM) |
| Sputnik | 4 de octubre de 1957 | NASA |
| Llegada a la Luna | 20 de julio de 1969 | NASA |
| La web | 1989 (la propuesta) | W3C |
| Genoma humano | 2003 | genome.gov |
| Ondas gravitacionales | 14 de septiembre de 2015 | Abbott y otros, *Physical Review Letters*, 2016 (arXiv:1602.03837) |
| Imagen de un agujero negro | 10 de abril de 2019 | Event Horizon Telescope, *The Astrophysical Journal Letters*, 2019 |

**Afirmaciones de los textos que cambiaron al cotejarlas:**

- La ficha de Colón decía que su viaje acabó con miles de años sin contacto. Los nórdicos estaban en Terranova en 1021 (Kuitems y otros, *Nature*, vol. 601, leído en el artículo): ahora dice que otros habían cruzado antes y que desde ese viaje las dos orillas ya no pierden el contacto.
- La nota de la vida comparaba los 620 millones de años de la mancha con «lo que llevan los animales en la Tierra», una edad que está en debate y no está en el catálogo. Ahora los compara con el comienzo del Cámbrico (538,8 Ma), que sí está. La nota asociada del sitio decía lo mismo y cambió igual.
- El recorrido decía que entre el Big Bang y la imagen del agujero negro hay 50 sucesos «en medio»: son 50 contando los dos.

**Sin contrastar** con una fuente primaria, y dicho en su ficha o aquí:

- El detalle de los métodos que cuentan las fichas (uranio y plomo, termoluminiscencia, capas de hielo): son correctos hasta donde sé, no leídos para esta versión.
- Casi todas las dataciones se leyeron en el resumen del artículo o en una página institucional, no en el cuerpo del artículo: la columna «Leído en» lo dice.
- La fecha de las primeras galaxias (13 490 Ma) es una resta propia, 13 787 − 297, a partir de «unos 300 millones de años después»; el margen de 20 Ma es el del Big Bang, y su nivel es «estimación».
- El calendario cósmico de Sagan es de *Los dragones del Edén* (1977): comprobado en fuentes secundarias, no en el libro.

**Márgenes que son de redondeo** y no de la fuente: primeras herramientas (±0,05 Ma), fuego (±0,05 Ma) y últimos mamuts (±500 años). La lectura y la ficha los llaman «de redondeo».

**Cálculo propio**, que `tiempo-check.js` repite: los porcentajes (0,0035 %, 0,065 % y 11 %), los 620 millones de años de la mancha de la vida, los 167 millones de años de los dinosaurios y todas las fechas comprimidas de los textos.

## Límites conocidos

- Faltan sucesos importantes porque su datación no se pudo leer en una fuente: las primeras células con núcleo, las plantas en tierra firme (se cita a menudo unos 470 Ma), Lucy (3,18 Ma), la llegada a Australia (la fuente leída dice «alrededor de 65 000 años», sin margen en el resumen).
- La edad del universo depende del modelo cosmológico. El margen es el de dentro del modelo.
- **Los márgenes son los que publica cada fuente, y no todos son del mismo nivel de confianza.** El del fin de los dinosaurios es de una desviación típica (1σ; lo dicen los métodos de Sprain y otros), los de la edad del universo son del 68 % y el intervalo de los últimos neandertales es del 95,4 %. El nivel de los demás no se ha comprobado uno a uno. La exposición no los lleva a un nivel común: dibuja el que da la fuente.
- «Hace N años» redondea al entero más cercano: la imagen del agujero negro (10 de abril de 2019) está «hace 8 años» en diciembre de 2026, con siete años y ocho meses cumplidos. Es una medida redondeada, no un aniversario, y la fecha va al lado.
- Las horas de la sala 2 se dicen como en un reloj, sin redondear: nuestra especie cae a las 23:47 (son las 23:47:59) y a la vez «faltan 12 minutos».
- Un margen simétrico se dibuja simétrico en años, que en la regla logarítmica no es exactamente simétrico en píxeles. Es lo correcto, pero en las barras muy anchas el valor central no queda en el medio.
- En la sala 2, con un principio reciente, los sucesos anteriores no aparecen: la lectura lo dice al elegirlos.
- Probado en Chromium sin cabeza, con las tipografías reales: 29 tamaños (de 320×480 a 2560×1440, móvil vertical y apaisado) por las dos salas y las 11 paradas del recorrido, en los dos idiomas y con el aviso de idioma a la vista; todas las teclas, el ratón (rueda, arrastre, clic), las 50 fichas, la memoria, el enlace de idioma, movimiento reducido y enlaces mal formados; el pellizco, el arrastre y el toque con dedos emulados. Cero errores de consola. En 320×480 y 568×320, con un suceso elegido en la sala 2, al dibujo le quedan 147 px de alto: se usa, con una sola tira. **Sin probar** en dispositivos reales, Firefox ni Safari, ni el pellizco con dedos de verdad.
- **El segundo toque no siempre abre la ficha, y junto al pie puede pulsar un botón.** Al elegir un suceso su rótulo pasa a la primera fila y los demás se recolocan, y el pie crece con los botones del suceso: lo que queda bajo el dedo ya no es lo que se tocó. Medido con dedos emulados en 390×664, dos toques en el mismo punto con un dedo de 16 px de radio y cada punto desde la página recién cargada. En la sala 1, con la línea entera a la vista, de 275 puntos en los que el primer toque elige un suceso, el segundo abre su ficha en 36, elige otro en 184, lo suelta en 42 y cae en el pie, que ha crecido, en 13. En la sala 2, de 64: la abre en 21, elige otro en 8, lo suelta en 29 y cae en el pie en 6. El botón «Ficha» del pie la abre siempre. Los que caen en el pie son los que cambian con la decisión 16, y a peor. Con el toque atendido en un `click` del visor no hacían nada, salvo 2 de la sala 2 que daban de lleno en un botón de «Empieza en». Ahora el navegador vuelve a corregir el toque que cae junto a un botón, y los manda al más cercano: los 13 de la sala 1 pulsan uno de «Ir a un tramo», que cambia la vista, y los 6 de la sala 2 uno de «Empieza en», que cambia el principio del año. Es la misma ayuda que hace valer el toque que cae junto a un botón, aplicada a un botón que acaba de aparecer bajo el dedo. Lo de fondo sigue sin resolver: que el segundo toque en el mismo sitio abra la ficha aunque lo de debajo haya cambiado. Medido el 16 de diciembre de 2026.
- En un móvil, la ficha de un suceso con mucho texto no cabe entera: hay que desplazarla para llegar a sus botones. Con el enlace a «Todos somos primos», siete fichas tienen una fila más, y con el de «El árbol que no cabe», otras tres (en 390×664 les faltan entre 21 y 43 px para caber sin desplazarlas).
- El enlace con «Todos somos primos» se ha probado en Chromium sin cabeza, en los dos idiomas: aparece en los siete sucesos, no en los demás, y cada uno abre su pareja. Las fechas de aquellos antepasados son de allí y tienen sus propias fuentes (`primos-NOTAS.md`).
- El enlace con «El árbol que no cabe» se ha probado en Chromium sin cabeza, en los dos idiomas: aparece en los tres sucesos, no en los demás, y cada uno abre su generación.
- No tiene sonido.

## Cómo ampliar

- **Un enlace nuevo con «Todos somos primos»:** una línea en `PRIMOS`, con el id del suceso y el enlace de la pareja (`encuentro&a=<ser>&b=<ser>`).
- **Un enlace nuevo con «El árbol que no cabe»:** una línea en `ABUELOS`, con el id del suceso y la generación de allí que cae más cerca (el suceso tiene que caer dentro de las 250 generaciones de aquella exposición).
- **Un suceso nuevo:** una línea en `SUCESOS` con la fecha como la da la fuente y su margen; su texto (`n`, `d`, `f`) en los dos idiomas; su fila en la tabla de arriba y, en `tiempo-check.js`, su fecha vuelta a teclear: en `FUENTE` (valor y margen), `INTERVALO`, `REDONDA` (una cifra sin margen, con los decimales de la fuente) o `FECHA` (una fecha documentada; la comprobación exige que estén todas). El nombre no pasa de 34 caracteres.
- **Un periodo nuevo:** una línea en `PERIODOS` y su nombre en `periodos`.
- **Otra unidad de compresión** (una semana, un siglo): `TOTAL` y `ESCALERA` en `tiempo-mat.js`, `UNIDADES`, el botón en la plantilla y sus frases.
- **Una parada del recorrido:** una línea en `RECORRIDO` y su texto; si cita cifras, van en `DEBE` de la comprobación. Si la cifra es de un suceso reciente comprimido (una hora con minutos), va también en `fijas`, que comprueba que seguirá siendo verdad dentro de diez años.

## Ideas pendientes

- Una capa de «quién vivió a la vez» sería otra exposición (historia política).
- Poder comparar dos principios a la vez en la sala 2.
- Sucesos con dos dataciones enfrentadas dibujados como dos barras, y no como un intervalo.
