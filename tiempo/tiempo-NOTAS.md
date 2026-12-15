# Hace cuánto — notas de diseño

Novena exposición del laboratorio. Prefijo `tiempo-`, rutas `/hace-cuanto/` y `/en/how-long-ago/`. Versión 1, del 15 de diciembre de 2026.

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
- `HOY`: el día en que se cerró el catálogo. La aplicación cuenta «hace» desde el día en que se abre la página, si es posterior; la comprobación usa `HOY`.

## Cuentas (`tiempo-mat.js`)

- `aAnos` convierte cualquiera de las seis formas a años contados desde hoy. En millones y miles de años no se suma lo que va de la medida a hoy (es mucho menos que el margen); en `bp`, `b2k`, `ano` y `fecha`, sí. No hubo año cero: el 3300 a. C. es el −3299 de los astrónomos.
- `comprimir(t, origen, total)` es una regla de tres y devuelve **lo que falta para el final**, no la fecha. La fecha de un suceso reciente sería restar dos números casi iguales (el total menos unas milésimas de segundo); guardando lo que falta no se pierde ninguna cifra, y de ahí salen la posición en la tira y la frase «faltan 656 milisegundos». `partes` sí resta para dar mes, día y hora, pero ahí el error solo decide en qué segundo cae.
- `colocar` reparte rótulos en carriles por orden de preferencia; `limitar` mantiene la vista de la línea dentro de sus topes.

## Cómo funciona la aplicación (`tiempo-app.js`)

- Un único `canvas`. La interfaz (pestañas, fichas, botones, diálogos) es DOM.
- Sala 1: el estado es el centro `c` y el ancho `z` de la vista, los dos en log₁₀ de años. Arrastre, rueda, pellizco, botones y teclado. Una barra de menos de 3,5 px se dibuja como un trazo; una edad mínima, con una cola que se desvanece hacia lo antiguo. Los rótulos se colocan en carriles; el suceso elegido va primero y después por prioridad. Lo que no cabe queda como punto en la regla y aparece al acercarse.
- Sala 2: el estado es el principio `o`, la unidad `u` y la primera tira visible `n`. Cada suceso se rotula en la tira más fina en la que cabe.
- La disposición se decide midiendo: si al dibujo le falta alto, se retira por pasos lo menos necesario (`ap1` a `ap4`), y en pantallas bajas y anchas la cartela del recorrido va al lado.
- Enlace: `#linea&s=<suceso>&c=<centro>&z=<ancho>` y `#ano&o=<principio>&u=<ano|dia|hora>&n=<tira>&s=<suceso>`. Los ids no se traducen. El estado se guarda en `localStorage` (`tiempo:estado`), dentro de `try/catch`.

## Decisiones y motivos

1. **La fecha se guarda como la da la fuente.** Así la comprobación puede volver a teclearla y compararla, y la conversión (1950, 2000, el año cero) está en un solo sitio.
2. **El ancho es el margen, sin adornos.** No hay ancho mínimo «para que se vea»: un trazo fino es la información. La única concesión es que el trazo mide siempre al menos un par de píxeles.
3. **Cifras redondas.** Cuando la fuente da una cifra sin margen (el final del Cretácico, 66,0 Ma en la tabla de la ICS), el margen dibujado es medio paso de su última cifra, y la ficha lo dice. No se inventa un margen mejor.
4. **Edades mínimas.** La pintura de Célebes tiene «al menos» 51 200 años: la barra va del mínimo al valor central más su margen y se desvanece hacia lo antiguo. No se le pone un extremo antiguo que nadie ha medido.
5. **Intervalos sin centro.** Cuando la fuente da un intervalo (la Luna, la vida, el Gran Evento de Oxidación), no se marca valor central y los textos dicen «entre».
6. **La compresión con principio a elegir.** La idea de comprimir la historia en un año es antigua y conocida (la nota «La idea de comprimir no es nueva» lo dice). Lo propio aquí es que cualquier suceso puede ser el principio, que el margen se comprime con la fecha y que las tiras amplían el final. No se usa una espiral ni un reloj circular, ni el nombre de ninguna versión ajena.
7. **Solo entra lo que tiene fecha leída.** Se quedaron fuera sucesos importantes cuya datación no se pudo leer en su fuente (ver «Límites»). Es preferible un catálogo más corto a una cifra de memoria.
8. **Sin historia política.** Reinos, guerras y fronteras son otra exposición (carriles por región). Los sucesos de la historia escrita son, casi todos, de ciencia y técnica, que es el hilo del laboratorio.
9. **«Hace» se cuenta desde hoy.** La página usa la fecha del día. A partir de unos miles de años no cambia nada; en los sucesos recientes, la cifra crece sola con los años.
10. **El icono de la portada** es la propia idea: una regla con un trazo, una mancha y varios trazos apretados al final.

## Qué está contrastado y qué no

Contrastado el 15 de diciembre de 2026, leyendo la cifra en la fuente o en su resumen publicado. `tiempo-check.js` vuelve a teclear estas fechas.

| Suceso | Cifra | Fuente | Leído en |
|---|---|---|---|
| Big Bang | 13,787 ± 0,020 Ga (con BAO); 13,797 ± 0,023 sin ellas | Planck Collaboration, «Planck 2018 results. VI», tabla 2 | arXiv |
| Galaxias ya formadas | z = 14,32; «300 millones de años después del Big Bang» | Carniani y otros, *Nature*, 2024 | resumen |
| Sistema solar | 4 567,30 ± 0,16 Ma | Connelly y otros, *Science*, 2012 | nota de prensa que cita el artículo |
| Luna | 4,51 ± 0,01 Ga; estimaciones anteriores, 4,35 a 4,42 Ga | Barboni y otros, *Science Advances*, 2017 | artículo |
| Mineral más antiguo | 4 404 ± 8 Ma (Jack Hills) | Wilde y otros, *Nature*, 2001 | resumen |
| Roca más antigua, Cámbrico, extinciones, Triásico | 4 031 ± 3; 538,8 ± 0,6; 443,1 ± 0,9; 372,15 ± 0,46; 251,902 ± 0,024; 201,4 ± 0,2 Ma | Tabla Cronoestratigráfica Internacional, v2024/12 | PDF de stratigraphy.org |
| Vida | circón de 4,1 Ga, «potencialmente biogénico»; Dresser, 3,48 Ga | Bell y otros, *PNAS*, 2015; Djokic y otros, *Nature Communications*, 2017 | resúmenes |
| Oxígeno | comienzo entre 2 460 y 2 426 Ma | Gumsley y otros, *PNAS*, 2017 | resumen |
| Alga (*Bangiomorpha*) | 1,047 +0,013/−0,017 Ga | Gibson y otros, *Geology*, 2018 | resumen |
| Primeros seres grandes | 574,17 ± 0,66 Ma (Mistaken Point) | Matthews y otros, *GSA Bulletin*, 2021 | resumen |
| Primeros dinosaurios | 233,23 ± 0,73 Ma (formación Santa Maria) | Langer y otros, 2018 | resumen |
| Fin de los dinosaurios | 66,0 Ma, sin margen; impacto y límite, síncronos dentro de 32 000 años | ICS v2024/12; Renne y otros, *Science*, 2013 | PDF; resumen |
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
| Carbonífero (periodo) | 358,86 a 298,9 Ma | ICS v2024/12 | PDF |

**Sin contrastar** con una fuente primaria, y dicho en su ficha o aquí:

- Primeros cultivos, escritura, Eratóstenes e imprenta: estimaciones de uso general, con un margen orientativo. Su ficha lo dice.
- Las 19 fechas documentadas de la historia escrita (de 1492 a 2019) están puestas de memoria. Son fechas muy conocidas, pero no se han cotejado una a una.
- Que la roca de 4 031 Ma de la tabla de la ICS sea el gneis de Acasta, en Canadá.
- El nombre de la revista de Langer y otros (*Gondwana Research*), y los de las revistas en general cuando solo se leyó el resumen en un agregador.
- El año del calendario cósmico de Sagan (1977) y el detalle de los métodos que cuentan las fichas (uranio y plomo, termoluminiscencia, capas de hielo): son correctos hasta donde sé, no leídos para esta versión.
- La fecha de las primeras galaxias (13 490 Ma) es una resta propia, 13 787 − 297, a partir de «unos 300 millones de años después»; el margen de 20 Ma es el del Big Bang, y su nivel es «estimación».

**Márgenes que son de redondeo** y no de la fuente: fin de los dinosaurios (±0,05 Ma), primeras herramientas (±0,05 Ma), fuego (±0,05 Ma) y últimos mamuts (±500 años).

**Cálculo propio**, que `tiempo-check.js` repite: los porcentajes (0,0035 % y 11 %), los 620 millones de años de la mancha de la vida, los 167 millones de años de los dinosaurios y todas las fechas comprimidas de los textos.

## Límites conocidos

- Faltan sucesos importantes porque su datación no se pudo leer en una fuente: las primeras células con núcleo, las plantas en tierra firme (se cita a menudo unos 470 Ma), Lucy (3,18 Ma), la llegada a Australia (la fuente leída dice «alrededor de 65 000 años», sin margen en el resumen).
- La edad del universo depende del modelo cosmológico. El margen es el de dentro del modelo.
- Un margen simétrico se dibuja simétrico en años, que en la regla logarítmica no es exactamente simétrico en píxeles. Es lo correcto, pero en las barras muy anchas el valor central no queda en el medio.
- En la sala 2, con un principio reciente, los sucesos anteriores no aparecen: la lectura lo dice al elegirlos.
- Probado en Chromium sin cabeza (escritorio, móvil vertical y apaisado, 17 tamaños, dos idiomas, con y sin recorrido, cero errores de consola). **Sin probar** en dispositivos reales, Firefox ni Safari. El pellizco con dos dedos está escrito y no se ha probado con dedos de verdad.
- No tiene sonido.

## Cómo ampliar

- **Un suceso nuevo:** una línea en `SUCESOS` con la fecha como la da la fuente y su margen; su texto (`n`, `d`, `f`) en los dos idiomas; su fila en la tabla de arriba y, si está contrastado, en `FUENTE` o `INTERVALO` de `tiempo-check.js`. El nombre no pasa de 34 caracteres.
- **Un periodo nuevo:** una línea en `PERIODOS` y su nombre en `periodos`.
- **Otra unidad de compresión** (una semana, un siglo): `TOTAL` y `ESCALERA` en `tiempo-mat.js`, `UNIDADES`, el botón en la plantilla y sus frases.
- **Una parada del recorrido:** una línea en `RECORRIDO` y su texto; si cita cifras, van en `DEBE` de la comprobación.

## Ideas pendientes

- Una capa de «quién vivió a la vez» sería otra exposición (historia política).
- Poder comparar dos principios a la vez en la sala 2.
- Sucesos con dos dataciones enfrentadas dibujados como dos barras, y no como un intervalo.
