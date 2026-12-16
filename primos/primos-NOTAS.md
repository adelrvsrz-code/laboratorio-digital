# Todos somos primos — notas de diseño

Décima exposición del laboratorio. Prefijo `primos-`, rutas `/todos-somos-primos/` y `/en/we-are-all-cousins/`. Versión 1, del 15 de diciembre de 2026. La idea la trajo el autor; el plan (dos salas, sin árbol completo, unas decenas de especies elegidas, la red como una sola parada) lo aprobó ese mismo día. Lo que cambió al construirla está en «Cambios respecto al plan». El 16 de diciembre, con la exposición todavía sin publicar, el autor pidió dos cambios: poder añadir más seres vivos en la sala 1, cada uno desde su pariente más cercano, y pasar la pregunta de la sala 2 encima del dibujo (decisiones 21 y 22).

## La idea que organiza todo

Dos seres vivos cualesquiera tienen un último antepasado común, y lo que se sabe de él es una fecha con un margen. La exposición dibuja eso. Cada ser vivo es una línea que sale de hoy y retrocede por una regla logarítmica en millones de años, la misma de «Hace cuánto»; donde dos líneas se juntan vivió el antepasado, y ahí va una mancha que ocupa, a escala, el intervalo entero que publica el estudio del que sale la fecha. Entre mamíferos la mancha es un punto; en el fondo del árbol ocupa media pantalla. El elemento memorable es el viaje: se pulsa «Viajar» y una cabeza recorre las dos líneas desde hoy hacia atrás, con un contador en cada una que dice cuántos seres vivos del catálogo se le han unido ya, hasta que las dos se encuentran en la mancha. Se entra con dos y se pueden añadir hasta seis: la línea de cada uno se junta con la de su pariente más cercano entre los que ya están, y lo que queda dibujado es el árbol pequeño de esos seres vivos y de ninguno más.

La sala 2 hace una pregunta: de tres seres vivos, cuáles dos son parientes más cercanos, es decir, cuáles comparten un antepasado que el tercero no tiene. El aspecto engaña (delfín, tiburón e hipopótamo), y la respuesta se dibuja con las mismas líneas y manchas. La pregunta y sus tres respuestas van encima del dibujo, que es donde mira y toca quien llega.

No hay árbol completo ni se puede navegar por él: solo se ven los linajes de los seres vivos elegidos, seis como mucho, y quién se les une por el camino. El árbol existe, pero en los datos.

## Archivos

- `primos-data.js`: la regla, los grupos, los 46 seres vivos, cuántos admite a la vez la sala 1, los 18 estudios, los 45 cruces con su fecha, la red, los tríos preparados, el recorrido y las notas. Sin texto.
- `primos-mat.js` (`PRI`): el árbol (antepasado común de dos y de tres, el árbol pequeño de unos cuantos, linajes, quién se une por el camino, coherencia de fechas) y la regla (topes, encuadre, reparto de rótulos). Funciones puras, sin datos propios.
- `primos-iconos.js`: los catorce iconos que dibujan a un ser vivo mientras no tiene imagen.
- `primos-textos.es.js` y `primos-textos.en.js`: todo lo que se lee.
- `primos-app.js`: estado, medida, dibujo en un `canvas`, controles, selector, ficha, camino, recorrido, enlace y memoria.
- `primos-partes.js`: lo que el ensamblado genera y no es un archivo fuente: los sucesos de «Hace cuánto» que caen en la regla y las imágenes.
- `primos-styles.css`, `primos-template.html`, `primos-build.js`, `primos-check.js`.
- `primos-mamiferos.js`: herramienta de desarrollo que vuelve a sacar las trece fechas de mamíferos del árbol publicado. No entra en el HTML ni en el despliegue.
- `primos-IMAGENES.md` y `primos-imagenes-prompts.csv`: la guía de las imágenes que faltan y los prompts del primer lote. Las imágenes propias irán en `primos-imagenes/`.

## Modelo de datos (`primos-data.js`)

- `SERES`: 46, cada uno con su `id` (que es también el enlace y no se traduce), su nombre científico, su grupo (`g`) y el icono que lo dibuja mientras no tenga imagen. Los siete `GRUPOS` solo ordenan el selector y dan el tinte de cada línea; no son ramas del árbol («invertebrados» no lo es).
- `CRUCES`: 45, uno menos que seres vivos, porque el catálogo es un árbol binario con raíz. Cada cruce es un antepasado común: `h` son las dos ramas que junta (un ser vivo u otro cruce), `z` su nivel de certeza y `e` la estimación que se dibuja, **como la publica su fuente**: el estudio (`f`), el intervalo `r` (de lo más antiguo a lo más reciente, en millones de años) y el valor central `v` si el estudio lo da. `o` son otras estimaciones leídas; `fos`, la edad mínima que el estudio toma de los fósiles para ese cruce; `dt`, que está en debate que ese grupo sea una rama entera.
- `FUENTES`: los 18 estudios, con primer autor, revista, año y la clase de intervalo que publican (`ic`, el de credibilidad de su análisis; `comp`, el que abarca todos los análisis del estudio). `d`, si lo lleva, son los decimales con que ese estudio escribe sus fechas, para enseñarlas igual («48,10», «514,0»; decisión 24).
- `CERTEZAS`: tres niveles, `est`, `cota` y `deb` (decisión 5).
- `TOPE`: cuántos seres vivos admite a la vez la sala 1, seis (decisión 21).
- `RED`: lo que el árbol no dibuja, la entrada de la mitocondria, con su cota y la fecha del cloroplasto.
- `TRIOS`, `INICIO`, `RECORRIDO` y `NOTAS`: los tríos que la sala 2 propone antes de sortear, lo que se ve al entrar, las seis paradas del recorrido y las ocho notas del cuaderno.
- `EJE`: la regla, de 1 a 4 600 millones de años, y sus topes.

**La regla del catálogo.** A lo largo de cualquier linaje, ni el centro ni ninguno de los dos extremos de un cruce pueden ser más recientes que los del cruce anterior. `primos-check.js` lo vigila en los 45. Es lo que obliga a elegir las fuentes con cuidado: dos estudios buenos pueden dar, para dos cruces vecinos, fechas que no se pueden dibujar juntas.

## Cuentas (`primos-mat.js`)

- `arbol(seres, cruces)` comprueba que sea un árbol binario con una sola raíz que alcanza a todos y devuelve las preguntas que se le pueden hacer: `comun(a, b)`, el antepasado común más reciente; `linaje(id)`, los cruces por los que pasa hasta la raíz; `camino(desde, hasta)`, quién se une por el camino; `trio(a, b, c)`, cuáles dos son parientes más cercanos, con el cruce de los dos, el de los tres y si la respuesta es `firme`; `inducido(ids)`, el árbol pequeño de unos cuantos seres vivos (abajo); `incoherencias()`, lo que incumple la regla del catálogo.
- **El árbol pequeño** (`inducido`). Sus cruces son los antepasados comunes de todas las parejas de los elegidos: uno menos que seres vivos. Salen del más reciente al más antiguo, y cada uno dice las dos ramas que junta (`de`: un ser vivo u otro cruce del árbol pequeño, primero la rama que lleva al que se eligió antes), el cruce en el que se une a su vez (`en`) y si es `firme`: si entre él y ese cruce hay en el catálogo algún grupo que no esté en debate. Devuelve además el orden de las filas (`filas`), que deja juntos a los que se juntan antes, de modo que ninguna línea cruza a otra, y pone en la primera al primero que se eligió.
- `centro`, `viejo` y `joven` dicen dónde se coloca una estimación y hasta dónde llega. Si el estudio no da valor central, el cruce se coloca en el centro del intervalo y esa cifra no se enseña.
- `limitar`, `encuadre` y `colocar` son las de la regla: los topes de la ventana, la ventana que enseña lo que pasa entre dos fechas y el reparto de rótulos en carriles.
- La comprobación las mide contra un árbol de cinco hojas de solución conocida y, en el catálogo entero, contra la fuerza bruta: los 1 035 pares y los 15 180 tríos posibles. El árbol pequeño se mide en el de cinco hojas, con el resultado escrito a mano, y en el catálogo, en 4 000 grupos de dos a seis sacados con un generador de semilla fija y en todos los tríos, donde además debe decir lo mismo que `trio`.

## Cómo funciona la aplicación (`primos-app.js`)

- Un único `canvas`, que se redibuja solo cuando algo cambia, durante un cambio de encuadre y durante el viaje. La interfaz (pestañas, seres vivos elegidos, respuestas, lectura, diálogos) es DOM.
- **El dibujo.** Hoy queda a la derecha, con la columna de los seres vivos; lo antiguo, a la izquierda. Cada ser vivo tiene su fila y su línea; al llegar a un cruce las dos ramas se curvan y se juntan. La mancha de un cruce va de su extremo antiguo a su extremo reciente; si es más estrecha que alta, es un círculo. El valor central, cuando el estudio lo da, es un punto claro dentro. Las otras estimaciones se dibujan debajo, como sombras. Los afluentes (quien se une a un linaje antes del encuentro) son trazos cortos que entran en la rama, y más allá del último cruce el tronco sigue hasta el origen con quienes se le unen. Con más de dos seres vivos se dibuja el árbol pequeño de `inducido`: las filas se reparten el alto (si quedan a menos de 26 px, los nombres se escriben más pequeños), cada cruce va a media altura entre sus dos ramas y el tronco sale del más antiguo.
- **Los rótulos** (la fecha de cada cruce, los nombres de quien se une, los sucesos de «Hace cuánto») se escriben solo si caben en el dibujo y no pisan a otro: cada uno apunta la caja que ocupa. El nombre de cada ser vivo va sobre su línea; si ahí lo cruzaría su propia rama o tocaría al de la fila de encima, va debajo. La fecha de un cruce prueba, por este orden, la boca que abren sus dos ramas, la izquierda sobre el tronco, debajo de la mancha, encima y a su izquierda, y se queda en el primer sitio donde no la cruza ninguna rama ni tapa otra mancha (entre dos cruces de fechas casi iguales la rama baja de una mancha a la otra sin avanzar, y también cuenta). Lo que no cabe no se escribe; la lectura, la ficha y el camino lo dicen todo.
- **El viaje.** `S.p` va de 0 (hoy) a 1 (algo más allá de la mancha). Dura 3,2 s, se puede parar y arrastrar con un deslizador, y con movimiento reducido no se anima: avanza por cuartos. La lectura dice cuánto se ha retrocedido y cuántos seres vivos se han unido. Al añadir un ser vivo el viaje se repite, a la mitad de duración; al quitar uno, no.
- **La regla.** El estado es el centro `c` y el ancho `z` de la ventana, en décadas. Arrastre, rueda, pellizco, botones y teclado. Con botones y teclado el cambio es suave y parte de adonde ya se iba, para que varias pulsaciones seguidas sumen; el tope de «acercar» y «alejar» se mira en el destino.
- **Sala 2.** La pregunta y las tres respuestas van en la cabecera, sobre el dibujo (decisión 22); con el recorrido abierto se retiran, que la cartela ya lo cuenta. Tres líneas que se pierden hacia lo antiguo hasta que se responde; después, los dos parientes quedan en filas contiguas y se dibujan sus dos cruces. La respuesta no se puede cambiar: para volver a jugar, otro trío.
- **Selector** con buscador, que sirve para cambiar un ser vivo por otro (se toca su ficha del pie o su fila en el dibujo), para añadir uno («Añadir», junto a los elegidos, hasta `TOPE`) y, con más de dos, para quitar el que se tocó; **ficha** de cada cruce (de quién es antepasado, cuándo vivió y qué clase de intervalo es, fuente, otras estimaciones, fósiles, qué se debate del orden de las ramas y un enlace a esa época en «Hace cuánto») y **camino** (la lista de quién se une a cada linaje, con la fecha de cada cruce; con más de dos va por tramos: desde cada ser vivo hasta su primer cruce, los encuentros de las ramas ya juntas y el tronco).
- **Un toque en el dibujo** (una fila, una mancha) se atiende en el `click`, no al levantar el dedo (decisión 23).
- **La disposición se decide midiendo.** Tres disposiciones (en filas; en columna, hasta 760 px de ancho; baja, con menos de 560 px de alto y más ancha que alta) y, si al dibujo le falta alto, cuatro pasos que retiran lo menos necesario (`ap1` a `ap4`), con un mínimo distinto por sala. En la disposición baja la cartela del recorrido va al lado del dibujo. En la sala 1 el mínimo crece con cada ser vivo que pasa de dos (`POR_FILA`), y la fila de los elegidos, que ya no cabe, se desplaza de lado, con un degradado en el borde por el que sigue. Donde la lectura tiene las líneas contadas se pone la más larga que cabe sin cortar una frase (decisión 25).
- **Enlace**: `#encuentro&a=<ser>&b=<ser>`, con `c` a `f` para los que se añadan, y `#trio&a=<ser>&b=<ser>&c=<ser>`. Los ids no se traducen. Un enlace de la sala 1 vale si valen sus dos primeros; de los demás, el que no exista o esté repetido se ignora. La respuesta del trío no va en el enlace: quien lo recibe, juega. El estado se guarda en `localStorage` (`primos:estado`), dentro de `try/catch`. Lo que trae un enlace se valida contra el catálogo y lo que no vale se ignora; los seres vivos se buscan en un mapa sin prototipo, para que `a=constructor` no pase por uno.
- **Teclado**: `1` y `2` cambian de sala; flechas a los lados, mover la regla; arriba y abajo, o `+` y `−`, acercar y alejar; `t`, volver a encuadrar; `v`, viajar; `a`, otros al azar; Intro, la ficha del antepasado (con más de dos, el de todos); `c`, el camino; `r`, el recorrido (Av Pág y Re Pág, sus paradas); `i`, el cuaderno; `?`, la ayuda; Esc cierra. Añadir y quitar no tienen tecla: son botones, y se llega a ellos con el tabulador.
- **Imágenes.** Llegan al final del HTML, cada una en su `<script>`; la página arranca con los iconos y cambia cada uno por su imagen. Un navegador que no abra AVIF se queda con los iconos.

## Decisiones y motivos

1. **La fecha se guarda como la publica el estudio**, con su intervalo y sin retocar. No se promedian estudios ni se lleva nada a un nivel de confianza común. Así la comprobación puede volver a teclearla y compararla.
2. **La mancha es el intervalo, a escala.** No hay ancho mínimo «para que se vea» más allá del círculo que marca dónde está. Si el estudio no destaca un valor central, la mancha no señala ningún momento: no se dibuja el punto claro y los textos dicen «entre».
3. **Cada cruce, de un estudio concreto.** No se usan las cifras de TimeTree. Sus condiciones (leídas en timetree.org/about) permiten el uso personal para investigación y docencia y prohíben redistribuir sus datos, también transformados. El plan lo dejaba «solo para contrastar»; no se ha contrastado con él en esta versión.
4. **Los trece cruces entre mamíferos salen de un solo árbol fechado** (Álvarez-Carretero y otros, 2022; 4 705 especies), calculados para las catorce especies del catálogo con `primos-mamiferos.js`. Mezclar estudios dentro de los mamíferos, donde los cruces están muy juntos, rompía la regla del catálogo. La consecuencia que más se nota: humanos y chimpancés quedan en 9,07 millones de años (9,84 a 8,18), más atrás de lo que suele citarse. La otra estimación leída (Kuderna y otros, 2023: 9,0 a 6,9) se dibuja como sombra, sale en la ficha y la cuenta la primera parada del recorrido.
5. **Tres niveles de certeza, y ninguno es «valor de referencia».** Ninguna de estas fechas es una medida directa. *Estimación*: la de un estudio, con su intervalo. *Cota*: el estudio no fecha ese cruce y solo se sabe que cae entre otros dos suyos; el intervalo va del extremo antiguo del anterior al extremo reciente del siguiente. *En debate*: otros estudios dan fechas que no encajan con la dibujada, o la fecha depende de dónde se ponga la raíz. La comprobación exige que un cruce en debate enseñe otra estimación (o dependa de la raíz) y que uno que no lo está no tenga otra que no solape con la suya.
6. **Tres cotas.** La ameba, el kelp y la arquea se unen al árbol en cruces que los estudios leídos no fechan. Antes que dejarlos fuera o darles una fecha de memoria, llevan el hueco entre los dos cruces vecinos que su estudio sí fecha (1 842 a 1 125, 2 386 a 1 807 y 3 950 a 2 190 millones de años). La mancha es enorme y la ficha dice por qué.
7. **El orden de las ramas también se marca.** Tres grupos llevan `dt`: que carnívoros y ungulados formen una rama sin los murciélagos, que vertebrados y estrellas de mar formen una, y que plantas y algas rojas formen otra. Un trío cuya respuesta depende solo de grupos así no es `firme`: la sala 2 no lo sortea (son 175 de 15 180) y, si se elige a mano, la lectura dice que ese parentesco está en debate.
8. **El origen de todo, del estudio que fecha también lo de debajo.** El último antepasado común universal lleva la fecha de Mahendrarajah y otros (2023), que fechan además el de las bacterias y los cruces de las arqueas: así el fondo del árbol es coherente. Las de Betts y otros (2018) y Moody y otros (2024) salen en la ficha y como sombra, y el recorrido cita la de Moody. Los tres equipos comparten autores: no son tres medidas independientes. El extremo antiguo no lo dan los genes, sino una calibración: que no pudo ser anterior al choque que formó la Luna.
9. **El antepasado de los eucariotas, en debate**, con cuatro estimaciones leídas que van de 2 386 a 1 210 millones de años. Se dibuja la de Strassert y otros (2021), que fecha también el cruce de plantas y algas rojas.
10. **Los dos cruces de las ballenas, en debate.** Otro estudio (McGowen y otros, 2020) da 53,92 y 36,72 millones de años, fuera del intervalo dibujado. Solo se leyeron sus medias, sin intervalo, y así se enseñan.
11. **La red, en una sola parada.** El árbol dibuja la herencia de padres a hijos; la mitocondria es otra herencia, y se dibuja como un hilo de puntos que sale del lado de las bacterias y entra en el linaje del humano. Solo en la última parada del recorrido. Su fecha es una cota compuesta aquí con dos fechas del mismo estudio (Mahendrarajah y otros): después de que su linaje se separase del de las bacterias de las que salió (extremo antiguo, 2 580) y antes del último antepasado común de los eucariotas, que ya la tenía (extremo reciente, 1 840). El cloroplasto y el paso de genes entre linajes quedan en el texto.
12. **Solo seres vivos de hoy, y 46.** Elegidos para que estén las ramas grandes y haya parejas que sorprendan. Entre dos de ellos solo aparecen los cruces con otros del catálogo; la nota «46 de varios millones» lo dice.
13. **Nombres llanos.** Cada cruce tiene un nombre (`n`) y, si junta ramas enteras, quiénes descienden de él dicho llano (`g`): «plantas con semilla y helechos» antes que «eufilofitas». El nombre técnico se usa donde no hay otro (opistocontos, amniotas).
14. **El recorrido enseña tres tríos ya resueltos.** El plan los contaba como parejas enfrentadas (ballena e hipopótamo frente a delfín y tiburón). Dibujados como trío se ve de una vez lo que se quiere contar, y el visitante aprende a leer la sala 2 antes de jugar.
15. **La regla y sus sucesos son los de «Hace cuánto», sin copiarlos.** El ensamblado lee los archivos de `tiempo/` y pone en la regla los 19 sucesos que caen entre 1 y 4 600 millones de años, con las fechas y los nombres de allí. La ficha de cada cruce enlaza con esa época en la otra exposición, y siete sucesos de allí enlazan con una pareja de aquí. Para eso la base aprendió a enlazar una exposición con otra (`{{EXPO:id}}` y `vecinas` en `base-build.js`): la dirección cambia según se ensamble para el sitio, para `dist/` o suelta.
16. **Las imágenes llegan por lotes.** La exposición funciona sin ellas: cada ser vivo tiene un icono de su tipo. Nueve usan ya la imagen que tenían en «Órdenes de magnitud» (y la mitocondria, la suya); las otras 37 se generarán en cinco lotes (`primos-IMAGENES.md`). La ayuda dice que son ilustraciones generadas con una IA.
17. **Citas sin enlace.** La ficha da primer autor, revista y año, y el cuaderno lista los 18 estudios. La referencia completa y dónde se leyó cada cifra están aquí.
18. **Lo que se ve al entrar** es el humano y el champiñón: es la pareja de la nota asociada y la que más extraña.
19. **El icono de la portada** es la propia idea: tres seres vivos, sus líneas que se juntan en dos manchas y la regla debajo.
20. **Título y rutas**, los del plan aprobado: «Todos somos primos» / «We are all cousins», `/todos-somos-primos/` y `/en/we-are-all-cousins/`.
21. **Hasta seis seres vivos en la sala 1, y el árbol pequeño de esos seis.** Lo pidió el autor el 16 de diciembre: poder añadir más y que la línea nueva salga de la del pariente más cercano. Cada uno que se añade se junta con su pariente más cercano entre los que ya están, en el antepasado común de los dos, y queda dibujado el árbol de los elegidos. Sigue sin haber árbol completo, que el plan excluía: son seis como mucho y se eligen uno a uno. El tope es seis porque en un móvil tumbado de 568×320 seis filas quedan a 17 px, lo justo para leer los nombres, y porque con seis ya hay fechas que no caben junto a su mancha en un móvil. Con más de dos, la lectura dice cuáles son los dos más cercanos, cuándo vivió su antepasado y cuándo el de todos; Intro y «Ficha» abren el antepasado de todos; «Al azar» y el recorrido vuelven a dos. Se añade con un botón junto a los elegidos y se quita desde el selector, tocando al que se quiere quitar: una equis en cada uno no cabía en un móvil. Al añadir uno el viaje se repite más deprisa, porque lo que se quiere ver es dónde entra la línea nueva.
22. **La pregunta de la sala 2, encima del dibujo.** También lo pidió el autor: quien llega sin fijarse toca el dibujo para ver qué pasa, y la pregunta estaba debajo. Ahora la pregunta y sus tres respuestas van en la cabecera, bajo las pestañas, y el pie se queda con los tres seres vivos, la lectura y las fichas. En el móvil tumbado el pie de la sala 2 cabe así en una fila.
23. **El toque se atiende en el `click`.** En una pantalla táctil el navegador manda el `click` después de levantar el dedo. La primera versión abría la ventana (el selector, la ficha) al levantar el dedo, y el `click` que llegaba después caía en la ventana recién abierta: con el dedo fuera de su caja la cerraba, y dentro pulsaba lo que hubiera debajo. Ahora, al levantar el dedo solo se apunta que fue un toque sin arrastre, y se atiende en el `click`. Salió al probar con dedos emulados las filas de la sala 1. El mismo fallo estaba en «Hace cuánto», ya publicada, en el segundo toque que abre la ficha de un suceso, y se corrige allí en el mismo cambio (`tiempo-NOTAS.md`).
24. **Las fechas, con los decimales de su estudio.** «48,10–44,26» perdía el cero final y quedaba «48,1–44,26», porque el número se escribía como lo guarda JavaScript. Cada estudio lleva ahora en `FUENTES` cuántos decimales escribe (`d`), y la comprobación exige que ninguna fecha suya tenga más. Los dos decimales de Álvarez-Carretero y otros son los del redondeo hecho aquí al sacar las fechas de su árbol.
25. **La lectura no se corta a media frase.** Donde tiene las líneas contadas (los pasos `ap2` y `ap3` y la disposición baja) la aplicación prueba de más larga a más corta y pone la primera que cabe entera. Con tres seres vivos o más son tres frases: quiénes son los más cercanos, cuándo vivieron los antepasados y, si lo hay, el aviso de debate. Lo primero que se quita son las fechas, que ya llevan los rótulos del dibujo; el aviso de debate no se quita, porque no está a la vista en ningún otro sitio. A quien no ve el dibujo se le dice siempre entera.

### Cambios respecto al plan

Decididos al construir, sin confirmar por el autor:

- **46 seres vivos y no 47.** El pingüino pasa a avestruz: la fecha del cruce de la gallina con un pingüino no salía en ningún texto leído, y la del avestruz sí (es el antepasado de todas las aves de hoy). El paramecio se queda fuera: su cruce con el kelp no se leyó en ninguna fuente.
- **El nivel «cota»** (decisión 6), que el plan no tenía.
- **Los mamíferos, de un solo árbol** (decisión 4), y con él la fecha de humanos y chimpancés.
- **La fecha principal del origen**, la de Mahendrarajah y otros (decisión 8).
- **Los dos cruces de las ballenas, en debate** (decisión 10).
- **El cruce de champiñón y levadura, sin margen**: el estudio leído da una cifra (649 millones de años) y la ficha lo dice.
- **Roble y arroz**, de Zeng y otros (2014), que fechan justo esa separación; la de Morris y otros queda de segunda estimación.
- **Tres paradas del recorrido como tríos** (decisión 14).
- **El arroz lleva la imagen del grano** de «Órdenes de magnitud», así que los lotes nuevos suman 37 imágenes y no 39.
- **Los enlaces desde «Hace cuánto»**: siete sucesos llevan a una pareja de aquí (`PRIMOS` en `tiempo-data.js`).

Pedidos por el autor el 16 de diciembre, con el PR abierto: **hasta seis seres vivos en la sala 1**, donde el plan ponía dos selectores (decisión 21), y **la pregunta de la sala 2 encima del dibujo** (decisión 22). El tope de seis, cómo se añade y se quita, qué dice la lectura con más de dos y lo demás de las decisiones 21 a 25 se decidió al construir, sin confirmar.

## Qué está contrastado y qué no

Leído el 15 de diciembre de 2026 en la fuente que dice cada fila. `primos-check.js` vuelve a teclear las 45 fechas (`FUENTE` y `COTA`), las diez estimaciones de más (`OTRAS`), las diez edades mínimas de fósiles (`FOSIL`) y las cifras de la red.

| Cruces | Fecha, en millones de años | Estudio | Leído en |
|---|---|---|---|
| Los 13 entre mamíferos | humano y chimpancé 9,07 (9,84–8,18); con el ratón 69,81 (71,37–68,33); perro y foca 46,18 (48,10–44,26); con el gato 51,73 (53,72–49,72); ballena y delfín 33,58 (35,76–31,39); con el hipopótamo 48,13 (48,98–47,66); carnívoros y ungulados 66,66 (67,65–65,18); con el murciélago 70,06 (71,80–68,24); boreoeuterios 75,14 (77,44–73,18); elefante y manatí 56,76 (62,59–52,70); placentarios 80,29 (83,33–77,63); con el canguro 141,84 (166,22–123,28); con el ornitorrinco 202,34 (250,79–164,88) | Álvarez-Carretero y otros, «A species-level timeline of mammal evolution integrating phylogenomic data», *Nature*, 2022 | el árbol fechado de su depósito (figshare, doi:10.6084/m9.figshare.14885691), con `primos-mamiferos.js`: media e intervalo del 95 % de cada nodo. En el artículo (copia del repositorio de UCL) se leyeron además los de placentarios y carnívoros, que coinciden |
| Aves (gallina y avestruz) | 72,72 (79,45–66,96) | Prum y otros, *Nature*, 2015 | suplemento del artículo |
| Aves y cocodrilos; reptiles y aves | 248,3 (252,8–247); 271 (285,2–259) | Jones y otros, *BMC Evolutionary Biology*, 13:208, 2013 | tabla 2 y texto, en la página de la revista |
| Con las tortugas | 257,4 (267,9–248,3), intervalo de credibilidad del 95 % | Wang y otros, *Nature Genetics*, 2013 | artículo (PMC4000948) |
| Los 5 de vertebrados con mandíbula | amniotas 317 (330–299); con la rana 346 (351–333); con el celacanto 427 (444–413); con el atún 449 (462–431); con el tiburón 458 (465–438) | Irisarri y otros, *Nature Ecology & Evolution*, 2017 | artículo (PMC5584656) |
| 8 entre animales | deuteróstomos 662,3–587,2; pulpo y caracol 550,3–538,3; insectos y crustáceos 522,8–514,0; con la araña 560,7–530,8; protóstomos 653,1–578,1; bilaterales 688,3–595,7; con la medusa 746,2–625,9; animales 833,5–649,8 | dos Reis y otros, *Current Biology*, 2015 | tabla 1 del artículo (PMC4651906): el intervalo es el que abarca los del 95 % de todos sus análisis, sin valor central |
| Hormiga y abeja | 162 (192–136) | Peters y otros, «Evolutionary history of the Hymenoptera», *Current Biology*, 2017 | artículo, en la copia del repositorio de la Universidad de Milán: es el antepasado de las hormigas y los apoideos, no el de todos los insectos con aguijón (224–160, media 190) |
| Artrópodos y tardígrados | 616–562 | Howard y otros, «The Ediacaran origin of Ecdysozoa», *Journal of the Geological Society*, 2022 | artículo, en la copia del repositorio de la Universidad de Barcelona: intervalo conjunto de todos sus análisis |
| Champiñón y levadura | 649, sin margen | Lutzoni y otros, *Nature Communications*, 2018 | texto del artículo (PMC6303338) |
| Animales y hongos; con la ameba (cota) | 1 707–1 125; 1 842–1 125 | Betts y otros, *Nature Ecology & Evolution*, 2018 | artículo (PMC6152910) |
| Roble y arroz | 191–154 | Zeng y otros, *Nature Communications*, 2014 | texto del artículo (PMC4200517): es el comienzo de la diversificación de las mesangiospermas, y en su árbol las monocotiledóneas son su primera rama |
| 3 entre plantas | con la secuoya 365,0–330,9; con el helecho 437,6–402,2; con el musgo 514,8–473,5 | Morris y otros, «The timescale of early land plant evolution», *PNAS*, 2018 | tabla 3 del artículo (PMC5877938), columna de los briófitos como una sola rama; intervalos del 95 % |
| Plantas y algas rojas; con el kelp (cota); eucariotas | 2 137–1 807; 2 386–1 807; 2 386–1 958 | Strassert y otros, *Nature Communications*, 2021 | artículo (PMC7994803) |
| Con la arquea (cota); bacterias; el origen | 3 950–2 190; 4 490–4 050; 4 520–4 320 | Mahendrarajah y otros, *Nature Communications*, 2023 | artículo (PMC10656485) |

**Otras estimaciones** (se dibujan como sombra y salen en la ficha):

| Cruce | Fecha | Estudio | Leído en |
|---|---|---|---|
| Humano y chimpancé | 9,0–6,9 | Kuderna y otros, *Science*, 2023 | su preprint en bioRxiv |
| Ballena y delfín; con el hipopótamo | 36,72; 53,92 (medias) | McGowen y otros, *Systematic Biology*, 2020 | texto del artículo (PMC7164366); los intervalos están en su suplemento, sin leer |
| Roble y arroz | 180,4–139,5 | Morris y otros, 2018 | tabla 3 |
| Plantas y algas rojas | 1 667–1 118 | Betts y otros, 2018 | artículo |
| Eucariotas | 1 954–1 601; 1 930–1 840; 1 842–1 210 | Parfrey y otros, *PNAS*, 2011 (PMC3158185); Mahendrarajah y otros, 2023; Betts y otros, 2018 | artículos |
| El origen | 4 519–4 477; 4 330–4 090 | Betts y otros, 2018; Moody y otros, *Nature Ecology & Evolution*, 2024 (PMC11383801) | artículos |

**Edades mínimas de fósiles** (la calibración que el estudio pone a ese cruce): 247 y 255 millones de años para los dos cruces de Jones y otros; 515,5 (deuteróstomos), 534 (pulpo y caracol), 514 (los dos de artrópodos) y 552,85 (protóstomos, bilaterales, con la medusa y animales) en la tabla 1 de dos Reis y otros.

**La red.** De Mahendrarajah y otros: el linaje de la mitocondria se separa de las bacterias de las que salió hace entre 2 580 y 2 120 millones de años; el antepasado común de los eucariotas, 1 930–1 840; el linaje del cloroplasto se separa de las cianobacterias libres, 2 140–1 730. De Betts y otros, la mitocondria entre 2 053 y 1 210.

**La raíz de las bacterias** (entre las dos grandes ramas a las que pertenecen *E. coli* y la cianobacteria): Coleman y otros, 2021, leído en su preprint.

**Lo que cambió al cotejar para estas notas:** el cruce de la abeja y la hormiga se llamaba «Abejas, avispas y hormigas: los insectos con aguijón». La fecha era la correcta, pero es la del antepasado de hormigas y apoideos; el de todos los insectos con aguijón es anterior. Ahora se llama «Hormigas y abejas» y su ficha dice que otras avispas se separaron antes.

**Cálculo propio**, que `primos-check.js` repite: las tres cotas y la de la mitocondria; «casi diez veces» (458 entre 48,13); los 13 cruces de un árbol y los 32 de otros 13 estudios; qué pareja sale en cada trío que cuentan los textos.

**Sin contrastar** con una fuente, o contrastado a medias:

- **El nombre de cada cruce es el del grupo que fecha el estudio**, y la fecha vale para la pareja del catálogo si sus dos ramas son las dos primeras de ese grupo en el árbol del estudio. En los mamíferos se ha calculado con las especies del catálogo. En el resto se ha dado por bueno con lo que dice cada artículo, sin ver el árbol entero: en particular en «insectos y crustáceos», «bilaterales», «animales» (vale si las esponjas son la primera rama; la ficha lo dice), «plantas y algas rojas» y la segunda estimación de roble y arroz.
- **Qué clase de intervalo es cada uno.** Está leído en Álvarez-Carretero, Wang, Morris, dos Reis, Howard y Peters. El de Zeng y otros se anotó al leerlo como el que abarca sus análisis, y el de Irisarri y otros y el de Strassert y otros, igual; no se han vuelto a comprobar. En los demás se ha tomado por el de credibilidad de su análisis, sin comprobar el nivel.
- **La cota de la mitocondria según Betts y otros** se ha tomado como equivalente a la compuesta aquí; no se ha comprobado cómo la definen.
- **Lo que dicen las fichas y las notas más allá de las fechas** es correcto hasta donde sé, no leído para esta versión: qué animales hay en cada grupo, que los insectos salieron de dentro de los crustáceos, que el kelp heredó su cloroplasto de un alga roja, que los eucariotas salieron de dentro de las arqueas según la mayoría de los análisis recientes, que LUCA ya usaba el código genético, el debate sobre si la primera rama de los animales son las esponjas o los ctenóforos, los tres grupos marcados como rama en debate, la posición de los tardígrados y cómo funciona un reloj molecular.
- **Kuderna y Coleman** se leyeron en su preprint, no en el artículo publicado.
- **Con cuántos decimales escribe cada estudio** (`d`): un decimal en lo leído de dos Reis, Morris y Kuderna («514,0», «365,0», «9,0»), que es como se anotó entonces. En Jones y otros no se anotó si la tabla escribe «247,0» y «259,0»: se enseñan «247» y «259».

## Límites conocidos

- **No es el árbol de la vida**: son 46 seres vivos de hoy. Entre dos de ellos solo se ven los cruces con otros del catálogo, y el contador del viaje cuenta seres vivos del catálogo, no especies. Los linajes extinguidos no salen, ni los virus.
- **Las fechas son de 14 estudios distintos**, cada uno con su método y sus fósiles. Son coherentes a lo largo de cada linaje porque se eligieron así, no porque sean una única medida. Los intervalos tampoco son todos de la misma clase (el de un análisis, el que abarca varios, una cota, una cifra sola): la ficha dice cuál es cada uno.
- **Donde el estudio no da valor central**, el cruce se coloca en el centro de su intervalo en millones de años, que en la regla logarítmica no cae en el medio de la mancha. Esa cifra no se enseña.
- **Humanos y chimpancés** quedan más atrás de lo habitual (decisión 4).
- **La red** solo dibuja la mitocondria.
- **Nueve de 46 seres vivos tienen imagen**; el resto, un icono de su tipo, que es el mismo para todos los de ese tipo (catorce iconos). Las diez imágenes que hay van al tamaño de «Órdenes de magnitud» (512 px), mayor del que aquí hace falta: ocupan 200 KB (150 KB antes de pasarlas a base64) de los 367 KB de cada página.
- **En pantallas pequeñas** (320×568, un móvil tumbado) la lectura tiene dos o tres líneas y, con tres seres vivos o más, se queda sin las fechas antes que cortarse (decisión 25): las llevan los rótulos del dibujo, la ficha y el camino. En un móvil tumbado de 568×320 la cartela del recorrido va al lado y se desplaza.
- **Con cinco o seis seres vivos en un móvil** no todas las fechas caben junto a su mancha: se escriben las que encuentran sitio. Con humano, champiñón, roble, chimpancé, gato y *E. coli* en 390×664, los dos cruces más antiguos se quedan sin fecha en el dibujo; la lectura da la del antepasado de todos, y el camino y las fichas, todas.
- **Quitar un ser vivo** pide dos toques (tocarlo y «Quitar»), y con solo dos no se puede quitar ninguno: se cambia.
- **La ficha de un cruce con mucho texto** no cabe entera en un móvil: se desplaza.
- Probado en Chromium sin cabeza, con las tipografías reales: 11 tamaños (de 320×568 a 1280×800, vertical y apaisado) por 10 estados (las dos salas, el trío respondido, tres paradas del recorrido, el fondo del árbol y la sala 1 con cuatro, cinco y seis seres vivos) en los dos idiomas, sin errores de consola; teclado, ratón (rueda, arrastre, clic en una mancha y en una fila), toques y pellizco con dedos emulados; añadir, cambiar y quitar con ratón, teclado y dedos, y el tope de seis; la lectura, sin cortar, en seis tamaños; veintiún enlaces buenos y rotos, memoria, enlace de idioma y movimiento reducido; el enlace de ida y vuelta con «Hace cuánto» en las siete parejas. **Sin probar** en dispositivos reales, Firefox ni Safari, ni el toque y el pellizco con dedos de verdad.
- No tiene sonido.

## Cómo ampliar

- **Un ser vivo nuevo** añade exactamente un cruce: una línea en `SERES` y otra en `CRUCES`, que parte una rama que ya existe (el cruce nuevo ocupa su sitio en la `h` del cruce de encima). La fecha, como la da su estudio, y vuelta a teclear en `FUENTE` (o `COTA`) de `primos-check.js`; el estudio, en `FUENTES` si es nuevo; su fila en la tabla de arriba. Textos en los dos idiomas: el nombre del ser vivo (22 caracteres como mucho, en minúscula) y el del cruce (`n`, y `g` si junta ramas enteras). La regla del catálogo puede obligar a cambiar de estudio: la comprobación dice qué fecha no encaja.
- **Otra estimación de un cruce:** en su `o` y en `OTRAS`. Si no solapa con la dibujada, el cruce pasa a «en debate».
- **Un trío preparado:** una línea en `TRIOS`; la comprobación exige que sea firme.
- **Más seres vivos a la vez en la sala 1:** `TOPE`, en `primos-data.js` (la comprobación admite de 3 a 10, y el enlace tiene letras hasta la `j`). La ayuda dice el número con letra y la comprobación avisa si no coincide. Hay que repetir el barrido de tamaños: el alto que pide cada fila de más está en `POR_FILA` (`primos-app.js`).
- **Una parada del recorrido:** una línea en `RECORRIDO` y su texto; las cifras que cite, en `DEBE`.
- **Una imagen:** el archivo `primos-imagenes/<id>.avif`. El ensamblado la prefiere a la de «Órdenes de magnitud» y la comprobación exige que sea de un ser vivo del catálogo. La guía es `primos-IMAGENES.md`.
- **Las fechas de mamíferos**, si cambia una especie: `node primos-mamiferos.js` con los tres árboles del depósito (la cabecera del archivo dice cuáles y de dónde se bajan).

## Ideas pendientes

- El enlace al estudio (su DOI) en la ficha de cada cruce.
- Que tocar a quien se une por el camino (un afluente) lo añada a la sala 1.
- Reducir las diez imágenes heredadas al tamaño que aquí hace falta.
- El hilo del cloroplasto, como el de la mitocondria.
- Más seres vivos donde el árbol queda ralo: un ave que no sea la gallina ni el avestruz, una serpiente, un pez pulmonado, un ctenóforo, un paramecio.
- Contrastar las fechas con una segunda síntesis independiente cuando haya una que permita citar sus datos.
