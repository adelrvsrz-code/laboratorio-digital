# Cuánto tarda en irse el CO₂ — notas de diseño

Decimocuarta exposición del laboratorio. Prefijo `co2-`, rutas `/cuanto-tarda-en-irse-el-co2/` y `/en/how-long-co2-stays/`. Versión 1, del 22 de diciembre de 2026. La idea y el título son del autor, que la trajo ese día entre cinco. Pidió el plan y, de los tres alcances que se le propusieron, eligió «Tres salas». El prefijo, las rutas y la nota asociada iban en el plan y no los objetó; siguen sin confirmar expresamente. Lo que cambió al construirla está en «Cambios respecto al plan».

## La idea que organiza todo

¿Cuánto tarda en irse el CO₂ que se suelta? Hay quien dice cuatro años, quien dice cien y quien dice miles. No es que unos acierten y otros no: contestan a preguntas distintas. Una molécula cualquiera pasa en el aire unos cuatro años; el exceso, miles.

El elemento memorable son **cien granos sobre un horizonte**. Son el CO₂ que se suelta de una vez. Se mueve el tiempo, de un día a cien mil años, y los granos van dejando el aire y cayendo bajo la línea, al mar y a la tierra. Los que están ahí según casi todos los modelos van llenos; los que dependen del modelo, huecos. Debajo, o al lado, la gráfica de lo que queda.

Tres salas, y cada una responde a lo que deja la anterior:

1. **El pulso.** Los cien granos y el tiempo. A los 45 años se ha ido la mitad; a los cien quedan 41; a los mil, 25; a los cien mil, entre 2 y 7. Se puede poner delante lo que uno quiera soltar: un depósito de gasolina, lo que emite el mundo en un año o el pulso de los estudios.
2. **La molécula.** ¿Y lo de los cuatro años? También es verdad. El aire entero, con un grano por cada parte por millón, y los que has soltado tú en naranja. Veinte años después, de los 47 tuyos quedan unos 8, pero de más sigue habiendo 28 ± 7: por cada uno que bajó al mar o a las plantas subió casi siempre otro. Encima, si se quiere, la prueba medida: el carbono 14 de las bombas nucleares.
3. **El mar.** ¿Y por qué no se lo lleva todo el mar? Los mismos cien granos según lo que el mar haga con ellos: solo disolverlos (se quedan unos 70), reaccionar (unos 17) o, además, reponer con caliza lo que gasta (unos 6). Un mando cambia el CO₂ que ya había, y se ve que cuanto más hay, más se queda.

Las dos palabras que sostienen todo son **el exceso** (lo que hay de más en el aire) y **los tuyos** (las moléculas que se soltaron). La última parada del recorrido junta las cinco respuestas: una molécula, la mitad, tres cuartas partes, nueve de cada diez y todo.

Ningún texto dice que esta sea la primera exposición de esto: no se ha buscado si hay otras.

## Archivos

- `co2-data.js`: lo que la exposición elige enseñar: las salas, los momentos del mando, el eje, el ritmo, lo que se suelta, los aires con nombre, los estudios largos, la sala 2, el mar de la sala 3, las notas y el recorrido. Sin texto.
- `co2-tablas.js` (`TABLAS`): el resumen de dos series publicadas por otros. Lo escribe `co2-tablas-gen.js`; no se edita a mano. Su cabecera dice de dónde sale y viaja dentro del HTML.
- `co2-tablas-gen.js`: herramienta de desarrollo. Lee cinco archivos que no están en el repositorio y escribe `co2-tablas.js`. Con los mismos archivos escribe siempre lo mismo, letra por letra. Más, en «Las tablas y sus condiciones».
- `co2-fis.js` (`CO2`): las cuentas. Funciones puras, sin DOM ni texto.
- `co2-partes.js`: lo que el ensamblado genera: los sucesos de «Hace cuánto» de hace menos de 100 000 años, leídos de sus archivos. Lo usan el build y la comprobación.
- `co2-textos.es.js` y `co2-textos.en.js`: todo lo que se lee.
- `co2-app.js`: estado, medida, dibujo en un `canvas`, arrastre, controles, lectura, recorrido, enlace y memoria.
- `co2-styles.css`, `co2-template.html`, `co2-build.js`, `co2-check.js`.
- `co2-pruebas.js`: su ficha para las pruebas en el navegador (`base/base-pruebas.js`), con trece pruebas propias.

No hay imágenes ni sonido.

## Modelo de datos (`co2-data.js` y `co2-tablas.js`)

- `TIEMPOS`: los 147 momentos por los que pasa el mando de la sala 1: el día mismo, los primeros años y, desde ahí, los mismos 33 números redondos en cada década, hasta los 100 000. `FECHAS` son los seis que llevan ficha.
- `EJE`: hasta dónde llega el tiempo (`max`), qué parte del ancho ocupa el primer año (`cero`) y el año en que cambian los estudios (`cambio`).
- `RITMO`: lo que tarda el tiempo en pasar solo.
- `CANTIDADES`: el depósito, el mundo en un año y el pulso de los estudios, en kg de CO₂.
- `AIRES`: las cuatro concentraciones con nombre, en ppm: 280 (antes de la industria), 389 (2010, el aire de los modelos), 426 (2025) y 560 (el doble que antes).
- `ESTUDIOS`: cinco pulsos de tres estudios, los que llegan a los 100 000 años. O una suma de exponenciales (`c`, con el factor `k` que la pasa a parte de lo emitido) o tres fechas (`puntos`).
- `MOLECULA`: el aire y el pulso de la sala 2, la curva de las moléculas marcadas, la semilla y los dos años del carbono 14 que se comparan. `INTERCAMBIO`: lo que pasa cada año del aire a la tierra y al mar, y lo que hay en el aire.
- `MAR`: la temperatura, la salinidad, la alcalinidad y la masa del mar de la cuenta, y los topes y los pasos del mando.
- `RESPUESTAS`: las cinco que se marcan en la gráfica, con el orden en que se escriben si no caben todas. Cuándo ocurre cada una no se teclea: lo calcula `co2-app.js` con las curvas.
- `NOTAS`: trece, cada una con su nivel de certeza y las cifras que su texto debe decir en cualquier idioma. `RECORRIDO`: quince paradas.
- `TABLAS`: 31 fechas, de 1 a 1 000 años, diez por década, y en cada una la media de los modelos y dos desviaciones típicas de lo que hay en el aire, en el mar y en la tierra, y cuántos modelos hay detrás; lo mismo, solo el aire, para el pulso sobre el aire de antes de la industria; y el carbono 14 del hemisferio norte, de 1950 a 2015.

## Las cuentas (`co2-fis.js`)

**Las curvas.** Los estudios publican lo que queda como una suma de exponenciales, a₀ + Σ aᵢ·exp(−t/τᵢ), o como una tabla. Las tablas de la exposición se leen con una recta entre dos fechas vecinas en el logaritmo del tiempo y, antes del primer año, con una recta desde el día en que se suelta, cuando está todo en el aire.

**Los estudios largos.** Cada uno da su curva y la exposición enseña la banda del que menos deja al que más. Uno de ellos, el de Potsdam, publica sus coeficientes como fracciones de la concentración máxima, no de lo emitido: `k` los convierte (decisión 8).

**Cien granos** (`CO2.granos`). Hasta los 1 000 años el aire lleva los que dice la media, redondeada; los demás se reparten entre el mar y la tierra en la proporción de sus medias. En cada sitio, los llenos son los que quedan aun quitándole el margen, y los huecos, el resto. Después de los 1 000 años, los llenos son los del estudio que menos deja; los huecos, los que faltan hasta el que más, y lo que no está en el aire queda sin repartir.

**Los que hay de más** (sala 2, `deMas`, `duda` y `seguros`, en `co2-app.js`). Son los 47 del pulso por la parte que dice la media de los modelos, y su margen, los 47 por la desviación de ese momento: 28 ± 7 a los veinte años. Van huecos tantos como dice el margen y llenos los demás, como en la sala 1.

**La química del mar** (`CO2.mar`). Un mar homogéneo con el aire encima. Con p ppm, el gas disuelto es K₀·p, y el pH es el que hace que la alcalinidad salga la que es: bicarbonato, dos veces el carbonato, borato y agua. Se busca por bisección en el pH. De ahí, todo el carbono que hay en el mar y lo que hace falta haber soltado para que el aire y el mar estén, ya en equilibrio, con p ppm. Soltar E GtC sobre un aire de p es buscar la p nueva con la que la suma cuadra. Las constantes son las que recoge la guía de Dickson, Sabine y Christian (2007): Weiss (1974), Lueker y otros (2000), Dickson (1990), Millero (1995) y Uppström (1974).

- *Solo disolver:* el gas se reparte entre el aire y el agua según K₀, sin más. Sale lo mismo se parta de donde se parta: 70.
- *Reaccionar:* lo de arriba. 17 sobre 280 ppm, 25 sobre 389, 27 sobre 426, 35 sobre 560 y 51 sobre 1 000.
- *Con la caliza:* se disuelve la que haga falta para que el carbonato vuelva a su valor de antes de la industria. Con el carbonato fijo, el pH sale de lo que hay en el aire, y de ahí la alcalinidad que falta; la caliza es la mitad. Trae su propio carbono, que no cuenta como emitido. De 6 a 7, según el aire.

Es una cuenta de equilibrio: no dice cuánto tarda, ni cuenta la tierra ni el calentamiento. Los textos lo dicen.

## Cómo funciona la aplicación (`co2-app.js`)

El estado son la sala, el momento y la cantidad de la sala 1, los años y las dos marcas de la 2, y el aire de partida y el modo de la 3. De él se deriva todo. Lo que se dibuja va detrás del estado: en cada fotograma recorre una parte del camino que le falta, partiendo de donde está, así que varias pulsaciones seguidas suman. Con `prefers-reduced-motion` llega de una vez. Cuando nada cambia, no se pinta.

Cada grano tiene su sitio. Cuando el reparto cambia, solo se mueven los que sobran en un lado, los últimos que llegaron, hacia los que faltan en otro: así se ve caer a cada uno y no se baraja el montón. Cada vez que se mide la ventana van a sus casillas: si el pie ha cambiado de alto, la rejilla puede tener otras columnas.

Tres disposiciones. **Ancha:** en la sala 1, un bloque de granos en cada fecha con ficha y otro, el vivo, donde está el tiempo, todos sobre el mismo eje que la gráfica de debajo. **De un bloque:** los granos del momento que se mira, con su cifra al lado, y la gráfica junto a ellos o debajo, según el hueco. **Baja** (un móvil tumbado): lo mismo, con la cabecera y el pie al mínimo. Cuál toca se decide midiendo el hueco que dejan la cabecera y el pie, no por el ancho de la ventana; si al dibujo le falta alto, la interfaz se aprieta en cuatro pasos (`APRIETO`).

El enlace lleva lo de la sala que se ve, y de eso, solo lo que no es de entrada: `#pulso&t=1000&q=mundo`, `#molecula&y=40&c=1`, `#mar&ppm=560&modo=caliza`. Se escribe medio segundo después del último cambio. Lo de las tres salas va en la memoria del navegador y con la entrada del historial, que no se comparten.

## Decisiones y motivos

1. **Tres salas con un solo hilo.** Qué pasa, por qué otros dan una cifra tan distinta y por qué no se va todo. La sala 1 se entiende en tres segundos y vale sola.
2. **Granos y no una curva.** Un 41 % ± 13 no se ve; cuarenta y un granos, de los que trece podrían no estar, sí. La gráfica está, pero acompaña: es el mando.
3. **Un grano hueco es una duda.** Lleno es que está en ese sitio aun quitándole el margen a la media; hueco, que depende del modelo. Los que podrían faltar por arriba (la media más el margen) no se dibujan, porque serían más de cien: los dice la cifra, con su «±». Lo cuenta la nota «Qué es un grano». Desde el 27 de diciembre de 2026 va igual en la sala 2: con «28 ± 7», siete de los que hay de más van huecos.
4. **Las tres medias no suman cien, y no se disimula.** Salen de conjuntos de modelos algo distintos: suman de 97,6 a 101,5 según la fecha. El aire lleva los granos que dice su media, porque es la cifra de la exposición; el resto se reparte entre el mar y la tierra en proporción. Por eso a los cien años el dibujo pone 34 granos en el mar y 25 en la tierra y la lectura dice 33 y 24. La lectura da siempre la cifra del estudio.
5. **El eje es logarítmico desde el primer año.** De un año a cien mil hay cinco décadas, y con un eje lineal los primeros mil años serían la centésima parte del ancho. El día en que se suelta no cabe en un logaritmo: lo que va de él al primer año ocupa el 5 % del ancho, en línea recta.
6. **El escalón de los mil años no se alisa.** Los modelos de Joos y otros acaban ahí, y los tres estudios que siguen sueltan su pulso sobre el aire de antes de la industria, donde se va antes. La cifra pasa de 25 a entre 14 y 19 de un año al siguiente, sin que ese año ocurra nada. Unir los dos tramos con una curva suave sería inventarla. En su lugar, la gráfica cambia de trama en la raya de los mil años, dice de quién es cada tramo y lleva una línea de puntos con los mismos modelos de Joos sobre el aire de antes de la industria, que cae dentro de la banda de los otros. A los 1 000 años la comparación es limpia: son los mismos nueve modelos sobre un aire y sobre el otro. Hay una parada del recorrido y una nota solo para eso, y la sala 3 enseña por qué importa tanto el aire de partida.
7. **Después de los mil años no hay valor central.** Son cinco pulsos de tres estudios, y hacer su media no significaría nada. Se enseña la banda, del que menos deja al que más, rayada para que no se confunda con el margen de los modelos, y la cifra es «6–11». Tampoco se reparte lo que no está en el aire: esos estudios no lo publican de la misma manera, y los granos van en gris, «sin repartir».
8. **Qué estudios largos entran.** Los que llegan a los 100 000 años y publican su curva o su tabla: Archer (2005), Jeltsch-Thömmes y Joos (2020) y Kaufhold y otros (2025), con pulsos de 300 a 1 000 GtC. Con los de 5 000 queda más, y la nota lo dice.
   - *Los coeficientes de Kaufhold y otros no son lo que dice su ecuación.* La ecuación 5 los multiplica por el exceso máximo de CO₂, y el pie de la tabla E2 los llama «fracción de las emisiones», que en un pulso es lo mismo. Leídos así, quedarían un 5 o un 7 % a los 10 000 años y un 2 o un 3 % a los 100 000, y su propio texto dice «aproximadamente el 10 %» y «4,3 % de media (de 4,0 a 4,4)». Las curvas casan con el texto si lo que multiplican es la concentración máxima entera que da la misma tabla (516 y 752 ppm): 10,7 % a los 10 000 años y 4,5 % a los 100 000. La exposición lo hace así (`k`). Empezó siendo una lectura nuestra y desde el 24 de diciembre de 2026 está comprobada con la misma tabla. En los experimentos que emiten poco a poco (REF y noLAND) la curva arranca en el máximo, así que la suma de los coeficientes tiene que devolver lo que ha subido el aire sobre los 280 ppm de partida. Por el máximo la devuelve, a menos del 5 % en los doce casos: 80, 181 y 448 ppm donde son 83, 185 y 442, con 500, 1 000 y 2 000 GtC. Por la subida, que es lo que dice la ecuación, darían 18, 72 y 274. `co2-check.js` repite la cuenta. No se ha preguntado a los autores.
   - *Lord y otros (2016) no entra.* Su licencia, CC BY-NC-ND, no deja adaptar sus datos.
9. **La cantidad no cambia la parte.** Lo que queda de un depósito y lo que queda del pulso de los estudios es la misma fracción: con pulsos de hasta 100 GtC casi no depende del tamaño. En uno de los modelos de Joos y otros, el efecto acumulado en cien años de un pulso diminuto es solo un 1,2 % mayor por tonelada que el de uno de 100 GtC. Por eso se puede empezar por un depósito, que es algo que se ha soltado de verdad, y seguir viendo la curva de los modelos.
10. **El depósito es lo que sale por el tubo de escape.** 50 litros a 8,887 kg por galón son 117 kg. No cuenta extraer, refinar ni transportar la gasolina. Las toneladas del mundo son las de 2025, con el cambio de uso del suelo. Las partes de esas cantidades se escriben con dos cifras: no se saben con más.
11. **En la sala 2, un grano es una ppm.** Los 389 que había en 2010 y los 47 de un pulso de 100 GtC. Así se ve que lo que se añade es poco comparado con lo que había, y cada grano baja o sube como uno más. Las dos cuentas van juntas, en el dibujo y en la gráfica: las de más, con su margen, y los tuyos, con «unos».
12. **Los tuyos salen de un experimento con carbono 14.** Jeltsch-Thömmes y Joos (2020) añaden solo carbono 14, que no cambia la cantidad de CO₂, y dan la curva de lo que queda. De lo que se ha leído, es lo que mejor contesta a «cuántas de esas moléculas siguen ahí». Está hecha sobre el aire de antes de la industria, y la nota lo dice. Es un solo modelo y no trae margen: por eso esa cifra lleva un «unos», y no un «±».
13. **Dónde cae cada grano naranja es azar con semilla.** Siempre la misma, y siempre entre los granos que no van a faltar en ningún momento, para que un naranja no desaparezca porque se ha ido su casilla.
14. **El carbono 14 de las bombas va como medida, no como confirmación exacta.** Se dibuja lo que sobraba respecto a 1950, con el máximo, el de 1964, como 100 %. No es la curva de los tuyos: baja más despacio al principio, porque la estratosfera seguía soltando el suyo, y acaba por debajo, porque el CO₂ de los combustibles fósiles, que no lleva carbono 14, lo diluye. Las dos cosas están en la nota, y las dos curvas se cruzan hacia los 40 años. Lo que enseña es que las moléculas se cambian en pocos años mientras el CO₂ del aire no deja de subir.
15. **La química se calcula en la página.** No es la salida de un modelo del clima: es una cuenta que cualquiera puede repetir, y por eso lleva su propio nivel de certeza. Que dé 25 sobre el aire de 2010, lo mismo que los modelos a los mil años, es en parte casualidad: no cuenta la tierra, que en los modelos se lleva 16, ni el calentamiento, que hace que al mar le quepa menos. La lectura compara las dos cifras solo donde los modelos han hecho la cuenta (280 y 389 ppm) y dice qué cuentan de más.
16. **El mando va por el CO₂ que ya había.** En el plan iba por lo ya emitido. Pero esa cifra solo se convierte en ppm cuando el mar entero se ha puesto al día, y habría que explicarlo antes de poder usarlo. Las ppm son lo que se mide.
17. **El mando se queda en los aires con nombre.** Pasa cerca de 280, 389, 426 o 560 y se queda en él, para que sea fácil volver. Con el teclado no hay imán: con el foco en el mando, una pulsación lo devolvería siempre al mismo sitio.
18. **Verde, azul y naranja llevan rótulo.** Ámbar es el aire; azul, el mar; verde, la tierra; gris, lo que no se reparte, y naranja, los tuyos; en la sala 2, blanco es lo que hay de más, y hueco, lo dudoso. Con algunas maneras de ver el color, el verde y el azul, o el naranja y el verde, se confunden: ningún color va solo.
19. **El «2» de CO₂ es un subíndice de verdad.** Ni Syne ni Instrument Sans traen el carácter «₂», y el navegador lo tomaría de otra tipografía. En los textos se teclea «CO₂»; la aplicación escribe un `<sub>`, y las notas, la portada y las imágenes para compartir, también (`conSubindices`, en `base-sitio.js`). En el lienzo no hay subíndices, así que ningún texto del dibujo lo lleva: la comprobación lo vigila.
20. **La lectura no se corta a media frase.** Va de lo más necesario a lo menos. Donde tiene tope de alto se le quitan frases enteras, las últimas; y si no cabe ni la primera, se pone otra más corta (decisión 31). Quien usa un lector de pantalla la oye siempre entera, y solo cuando el cambio se ha asentado; y si recorre la página, encuentra detrás de ella lo que aquí no ha cabido y lo que solo dice el dibujo.
21. **El tiempo pasa solo si se le pide.** De cero a cien mil años tarda 18 segundos, a un ritmo por década, que es como lo dibuja el eje. Con movimiento reducido va de fecha en fecha y se para en cada una.
22. **Los textos no dicen dónde está una parte del dibujo.** La gráfica va junto a los granos o debajo de ellos según la pantalla. La comprobación rechaza «a la derecha», «la gráfica de abajo» y sus parientes en los dos idiomas.
23. **Lo que pasó hace ese tiempo.** La sala 1 mira hacia delante; «Hace cuánto», hacia atrás. Cuando el momento coincide, a menos de un 7 % o dentro de su intervalo, con un suceso de aquella, lo dice («Hace unos 100 años: La penicilina») y lo enlaza: 10 000 años hacia delante son lo que nos separa de los primeros cultivos. Los sucesos no se copian: se leen al ensamblar. Y «Hace cuánto» enlaza de vuelta desde cuatro de los suyos.
24. **No se nombra a nadie en la discusión.** Hay artículos que confunden los cuatro años de una molécula con lo que dura el exceso, y respuestas publicadas. La exposición explica la confusión sin decir de quién es. La nota asociada sí la nombra, con sus fuentes, porque allí se puede leer lo que contesta cada uno.
25. **Una parada del recorrido solo toca su sala, y al cerrarlo vuelve todo.** De las otras deja lo que hubiera, y al terminar, o al salir a la mitad, vuelve también lo de la suya. Al cambiar de sala, el dibujo aparece ya en su sitio; dentro de una misma sala va de una parada a otra pasando por en medio.
26. **El enlace es plano y desconfiado.** Una clave por cosa, cada valor contra su catálogo o sus límites, y los mapas sin prototipo (`q=constructor` no es una cantidad). Un momento que no es del mando se lleva al más cercano, y lo que se sale, al extremo. Lo que no vale abre lo de entrada, sin errores, y la dirección dice lo que se ve.
27. **El toque se atiende al apoyar el dedo en la gráfica y al levantarlo en los granos.** En la gráfica, el dedo lleva el tiempo desde que se posa. En los bloques, arrastrar hace lo mismo y un toque va a la fecha que haya debajo. El visor anula después lo que el navegador fabrica para ese toque, como en las demás exposiciones.
28. **Niveles de certeza propios.** `mod` (lo que calculan modelos publicados; donde son varios, con su margen), `calc` (una cuenta que hace esta página y la comprobación repite), `med` (una medida), `est` (una estimación con margen), `ref` (el valor que da su fuente) y `convenio` (una elección declarada). Lo que pasa después de soltar el CO₂ no se puede medir: casi todo es `mod`, y la ayuda lo dice.
29. **En inglés.** *Release* para soltar, *extra* para de más, *yours* para los tuyos, *the excess* para el exceso, *limestone* para la caliza, *land* para la tierra. El pulso se suelta *into the air of 2010* y una curva es *with pre-industrial air*: *on the air* es «en antena». *Exhibit*, como en el resto del laboratorio. Desde el 27 de diciembre de 2026: *a typical molecule* para una molécula cualquiera, *share still in the air* para lo que queda en el aire, *starting level* para el aire de partida, *uncertain* para lo dudoso, y las tres maneras del mar, *only dissolves*, *also reacts* y *with limestone*.
30. **Los controles de la casa, desde la base.** Desde el 24 de diciembre de 2026 los iconos de la cabecera llevan su nombre debajo y todo lo que se pulsa responde en 44 × 44 px sin dibujarse más grande. Es lo que estrenó Suma de ondas; está en `base/base-controles.css` y la comprobación de la base lo exige (README, «Estilos»). Aquí las filas se han separado hasta dejar 44 px entre sus centros; el botón de poner en marcha guarda 3 px más con su mando, y el enlace a «Hace cuánto» tiene su propia zona. Al dibujo le cuesta entre 18 y 29 px de alto en 390 × 664, entre 13 y 23 en 844 × 390 y entre 6 y 12 en 1280 × 800. En el último paso del apriete (`ap4`), el de las pantallas más bajas, las filas se vuelven a juntar y las zonas bajan de 44. La lectura se vuelve a medir también cuando es ella la que hace apretar la interfaz: si no, en una pantalla pequeña podía quedarse cortada a media frase. Y la de «con la caliza», que son tres renglones de una sola frase, tiene una versión breve (`lecCalizaBreve`) para cuando le quedan dos: sin ella se quedaba en blanco a 360 × 640, y antes de esto ya le pasaba en los móviles más bajos y en muchos tumbados. Donde el rótulo de un mando no cabe se esconde recortándolo y no con `display:none`: así sigue siendo su nombre para un lector de pantalla.
31. **La lectura del pulso, también en un móvil tumbado.** Allí comparte renglón con el enlace a «Hace cuánto» y le quedan entre 300 y 480 px. En español no cabía ni la primera frase en 70 de los 74 momentos que tiene el mando (a 640 × 360), y se quedaba en blanco; en inglés, en 42. Desde el 24 de diciembre de 2026 tiene su versión breve, como la de la caliza (`lecAireBreve`, `lecLargoBreve` y `lec.dia0`), con el mismo margen o el mismo intervalo que la larga: «Tras 130 años, en el aire 39 ± 13 de cada 100.» Desde el 27 las hay para las tres salas, y más de una donde hace falta (`lecAireMinima`, `lecLargoMinima` y `lecCalizaMinima`): «En el aire, 39 ± 13 de cada 100.» El momento lo dice el mando, que está justo encima. Y el enlace ocupa lo que mide: tenía de tope el 46 % del ancho, y con los sucesos de nombre más largo el texto se salía de la pantalla. Si no caben los dos, se acorta la lectura; y si no cabe ni la más corta, falta el enlace. Desde 568 px de ancho caben siempre.
32. **Una sola pestaña pintada.** Las pestañas de las salas cambiaban de color con un fundido de 0,2 s, y mientras duraba había dos pintadas. Desde el 26 de diciembre de 2026 el cambio es inmediato, como en El mapa que miente. La comprobación de la base lo exige (README, «Estilos»).
33. **El nombre de una sala también la abre.** Desde el 26 de diciembre de 2026, `#la-molécula` y `#the-molecule` llevan a `#molecula`, y la dirección lo dice en el acto. Los enlaces de siempre no cambian. Lo hace la base con el nombre que lleve cada pestaña (README, «Estado y enlaces»).

### Revisión de diseño del 27 de diciembre de 2026

El autor pasó un informe de diseño con diez puntos y una lista de calcos del inglés. Se comprobó cada uno en la página publicada antes de tocarla: ocho se cumplían, enteros o en parte, y dos no. Lo que se decidió:

- **El recorrido devuelve lo que había.** Al cerrarlo, a la mitad o al final, se quedaba puesta la escena de su última parada. Ahora se apunta al empezar lo de las tres salas (`S.mio`), y vuelve al cerrarlo, se cierre como se cierre. Una pestaña, una tecla de sala o un enlace lo cierran y van adonde se pide. Lo guardado para otra visita no cambia mientras dura. Y las paradas de la sala 1 sueltan siempre el depósito, que es de lo que hablan: con «el mundo en un año» elegido, la primera decía 117 kg y la lectura, 42 800 millones de toneladas.
- **Lo que se oye es lo que se ve.** La región oculta decía la lectura nada más abrir la página y la dejaba escrita, detrás de la del pie: quien recorría la página la encontraba dos veces. Ahora se vacía con el cambio, dice la lectura entera cuando la escena se asienta y se vuelve a vaciar a los cinco segundos, como en las exposiciones ya revisadas. Mientras el tiempo pasa solo o se arrastra, calla, y al pararse dice dónde se ha quedado. Las dos cifras que van junto a los mandos, que un navegador trata como regiones vivas, llevan `aria-hidden`: el mando ya las dice.
- **Lo que solo dice el dibujo se encuentra sin verlo.** La descripción del dibujo promete que todo lo que muestra está también en el texto, y no era verdad: ni lo que quedaba en las fechas ya pasadas, ni las cinco respuestas que marca la gráfica, ni qué es un grano, ni cuántos bajan cada año, ni las otras dos maneras de contar el mar. Ahora va detrás de la lectura, en un párrafo escondido a la vista (`#lec-mas`, `soloDibujo`), junto con lo que la lectura no diga porque no cabe, y sin repetir nada.
- **La dirección dice lo que se ve.** `#pulso&t=999999` abría los 100 000 años, y `#pulso&t=abc&q=inventado`, la escena de siempre, y las dos se quedaban escritas; con una sala inventada, también. Ahora lo que se sale va al extremo, lo que no existe no cuenta, y la dirección se corrige en el acto, al llegar y en caliente, sin guardar nada. Con una sala que no existe se queda lo que se estaba viendo o, al abrir la página, lo de la última vez. Un enlace que sí vale cierra la ventana o el recorrido que hubiera, que hablarían de otra escena.
- **Cada dirección, lo de su sala; la memoria, lo de las tres.** El enlace copiado en la sala 1 llevaba también los años de la 2 y el aire de la 3, si se habían tocado. Ahora lleva solo lo de la sala que se ve, y lo de las otras, si viene, no cuenta. Lo de las tres se guarda en la memoria del navegador y con la entrada del historial: al recargar, al volver atrás y al volver otro día todo sigue como se dejó. Al cambiar de idioma, que se hace con un enlace, sigue lo de la sala que se ve, y las otras se abren como de partida. Los enlaces de las notas pasan por la misma regla (`notas/notas-data.js`).
- **Los que hay de más, con su margen.** La sala 2 decía «28 de más» a secas; el margen estaba solo en la banda de la gráfica. Es el mismo de la sala 1, el de los modelos, y ahora va con la cifra en la lectura y en el dibujo, y en siete granos huecos. Los tuyos van con «unos»: salen de un solo modelo, que no da margen, y ponerles uno habría sido inventarlo.
- **Lo que hace el mar, con «unos» y diciendo quién lo calcula.** En la sala 3 el informe pedía un margen, y no lo hay: es una cuenta de esta página. La cifra lleva un «unos», la lectura y el título de la gráfica dicen que lo calcula la página, y al lado va lo que dan otros con el suyo: los modelos a los mil años (15 ± 5 con 280 ppm, 25 ± 9 con 389), también con las ppm que ellos no han calculado, y con la caliza, los estudios largos a los diez mil (entre 6 y 11). La ayuda decía «cada cifra lleva su margen»; ahora dice cuándo lo lleva y cuándo no.
- **Lo elegido, relleno.** La fecha, la cantidad, el aire y el modo elegidos llevaban un contorno de color y casi el mismo fondo que los demás (1,25:1). Ahora van rellenos con el color de su sala (de 8,7:1 a 13,6:1). Los dos interruptores de la sala 2, que se ponen y se quitan, siguen con su luz: así no se confunden con una elección entre varias.
- **El botón ▶ dice lo que hace, donde no parte la fila.** «dejar pasar el tiempo» y, en marcha, «parar el tiempo», de 860 a 976 px de ancho y desde 1 126. Entre medias, el rótulo pasaba las fichas a otra fila y se lo quitaba al dibujo; en el móvil se lo quitaría al mando. Los dos rótulos ocupan el mismo sitio, para que el botón no cambie de ancho al pulsarlo.
- **La pista, solo en la escena de partida.** Volvía al recargar y al cambiar de idioma con lo que pide ya hecho, y con cualquier enlace se veía casi un segundo. Ahora sale solo sin enlace y sin nada guardado, y al irse no deja su texto en la página. Desde el cierre del barrido, ese mismo día, se va con cualquier cambio: al elegir cuánto se suelta seguía puesta. Y ya no tapa «hasta quince modelos» ni «tres estudios» en el móvil: la base la corre al hueco más cercano (`base/base-pista.js`).
- **Ninguna lectura en blanco, y el enlace a «Hace cuánto», entero.** Tumbado, a 568 × 320, la lectura se quedaba en blanco en 22 de 80 escenas, y el nombre de tres de los 28 sucesos se salía de la pantalla. Ahora hay versiones más cortas y el enlace mide lo que su texto (decisión 31). «Hace ese tiempo:», que en inglés era un calco, dice ahora cuánto: «Hace unos 100 años:».
- **Los granos, en su casilla.** En un móvil tumbado pequeño y con movimiento reducido, si el pie cambiaba de alto después de que los granos hubieran llegado, la rejilla pasaba a tener otras columnas y ellos se quedaban donde estaban, encima del texto. Se vio en 3 de 900 escenas. Ahora, al medir, van a la suya.
- **La tipografía que llega tarde.** Un peso de letra que solo usa el dibujo se pide al escribir con él y llega cuando ya está pintado. Ahora, cuando llega (`loadingdone`), se vuelve a medir y a pintar.
- **Oída con un lector de pantalla de verdad**, Orca 46.1, el de Linux, con Chromium y en español, la publicada y la nueva (cómo se hace, en la decisión 62 de `primos/primos-NOTAS.md`). La publicada hablaba sola al abrirse, decía dos veces los años al mover el mando, con ▶ en marcha soltaba veinticuatro cifras en cuatro segundos y al cerrar el recorrido no decía nada. La nueva calla al abrirse y con una dirección que no existe, y cada cambio lo dice una vez y entero. Al recorrerla con las flechas se encuentra la lectura, detrás el párrafo escondido, de una vez, y al final la región, vacía. La cartela del recorrido se sigue oyendo a trozos: está hecha como en las demás, y aquí no se ha tocado.
- **El inglés**, releído entero y solo: cambian 83 de los 224 textos que había, con todos los calcos de la lista que estaban en la página. Lo que más se repite está en la decisión 29. Además, *plus or minus* donde ponía *give or take*, *the pulse used in studies*, *highlight yours*, *carbonate remaining in the sea* y las lecturas de la sala 3, reescritas enteras.
- **Lo que no se cambió.** `#molecula` sí reproduce la partida: en una primera visita, «carbono 14 medido» está apagado también en la sala 2. Lo enciende la décima parada del recorrido y, como este no devolvía lo que había, se quedaba encendido. Las pestañas y los botones del pie ya respondían en 44 px o más, de 22,75 por encima del centro a 21,75 por debajo, con el ratón y con el dedo: el informe midió justo en ese borde. La página se abre en la sala 1 con un perfil limpio, y no en la 2. «En 2025» ya salía pulsado al entrar en la sala 3. Y la cifra clave destacada solo faltaba en la sala 2, donde ahora está. Cuatro frases que cita no están en la página: «el dibujo enseña la banda de la duda» (y su inglés), «The address keeps the state», «the grains are a way of counting» y «14 give or take», que era *give or take 14*.

Cómo se probó todo esto, en «Pruebas hechas».

**Tras su validación**, el mismo día. Quien hizo el informe la dio por buena y añadió una cosa: en la sala 2 la cifra del año que se mira no destacaba frente a la de partida. Era verdad en el ordenador: «47 de más, en 2010» y «28 ± 7 de más, en 2030» iban a la vez, con el mismo cuerpo y el mismo blanco. Ahora la de partida, que no cambia, va más apagada (`cabeza`), y se ve primero la que responde al mando.

### La misma dirección, lo mismo que en una visita nueva (29 de diciembre de 2026)

Ese día se compararon las diecinueve exposiciones que había con ellas mismas: cada escena, tras llegar a ella por varios caminos, contra la misma recién abierta. El autor dio el sí a arreglar lo que salió; cómo se arregla cada cosa lo eligió quien lo hizo. Aquí salió una.

- **El enlace escondido se vacía.** El enlace al suceso de «Hace cuánto» se esconde donde no hay ninguno (`.hito.nada`), pero sigue ocupando su sitio, y guardaba el texto y la dirección del suceso anterior. A 1280 × 800, el día cero visto después de los cien años tenía el pie 4 px más alto que recién abierto (161 y 157), y en inglés dos rótulos del dibujo perdían su segundo renglón. Ahora, sin suceso, el enlace se queda sin texto y con la dirección con que nace.
- **La interfaz se afloja.** Donde al dibujo le falta alto se aprieta por pasos, y nada la aflojaba después. Ese mismo día el autor dijo que sí a llevar a todas el arreglo de Por qué el cielo es azul y El censo de tu cuerpo, que ahora lleva la base (`base/base-apriete.js`; cómo y por qué, en «Apretar y aflojar», en el README). Aquí, de 2 016 cambios al azar a catorce tamaños, nueve quedaban más apretados que recién abiertos, casi todos en un móvil de 412 × 732: en «El mar», al llegar a 400 ppm, faltaba la última frase, la del carbonato. Ahora, ninguno. Con el tiempo corriendo solo se aprieta, y se mide al pararlo.
- **Comprobado** con ese caso, en la página publicada y en la nueva: las 23 cajas del pie miden lo mismo que en una visita nueva. Una prueba propia más, «el enlace escondido no guarda el suceso anterior» (son trece), que falla sin el arreglo.

### Cambios respecto al plan

- **La banda larga es más alta a los 10 000 años: de 6 a 11, no de 5 a 10.** El plan leía los coeficientes de Kaufhold y otros como fracción de lo emitido (decisión 8). A los 1 000 años pasa de «6–19» a 14–19; a los 100 000 sigue siendo de 2 a 7.
- **La química da 17 y 27, no 18 y 28.** El prototipo usaba un mar de 3,5 °C con números redondos; la exposición, las medias publicadas (3,6 °C, salinidad 34,73, alcalinidad 2 364 µmol/kg) y la masa que sale del volumen medido. De paso, la constante de la ecuación del agua es la de la escala total de pH (148,9652); el prototipo llevaba la de otra escala (148,9802). Eso último no cambia ninguna cifra que se enseñe.
- **La mitad del exceso se va entre los 15 y los 143 años**, no entre los 15 y los 151: el plan unía con rectas tres fechas; ahora hay 31.
- **En la tierra, a los cien años, 24 ± 23 y no 23 ± 20.** Es lo que dan los archivos que acompañan al artículo; el artículo dice lo otro (ver «Qué está contrastado y qué no»).
- **El mando de la sala 3 va en ppm** (decisión 16).
- **Los granos son siempre cien** (decisión 4). En el plan, a los cien años eran 97.
- **El título de la nota asociada** dice «4 años», con cifra: con letra pasaba de los 70 caracteres que se permiten.
- **Cuatro sucesos de «Hace cuánto» enlazan de vuelta.** El plan prometía el enlace, sin decir cuántos.

## Qué está contrastado y qué no

Leído en su fuente:

| Cifra o hecho | Fuente | Cómo se usa |
|---|---|---|
| Lo que queda en el aire, en el mar y en la tierra de 100 GtC, de 1 a 1 000 años, con dos desviaciones típicas | Los archivos que acompañan a Joos y otros, *Atmospheric Chemistry and Physics* 13, 2793 (2013) | `co2-tablas.js`; la comprobación lo compara con las cifras del texto (apartados 4.1 y 4.4) y con el ajuste de la tabla 5 |
| Quince modelos, y nueve llegan a los 1 000 años | Los mismos archivos, contando las columnas con dato | Uno de ellos está dos veces, con dos versiones: cuenta una |
| Lo mismo sobre el aire de antes de la industria: 15 ± 5 a los 1 000 años | Los mismos archivos (IRF_PI100): diez de los quince modelos, y nueve a los 1 000 años | La línea de puntos y la nota del escalón |
| El CO₂ no se descompone en el aire: se reparte | El mismo artículo, apartado 2.1 | La primera parada |
| Las curvas largas | Jeltsch-Thömmes y Joos, *Climate of the Past* 16, 423 (2020), tabla 2; Kaufhold y otros, *Biogeosciences* 22, 2767 (2025), tabla E2; Archer, *Journal of Geophysical Research* 110, C09S05 (2005), tabla 1 | Tecleadas dos veces: en los datos y en la comprobación |
| Qué parte de unas moléculas marcadas sigue en el aire | Jeltsch-Thömmes y Joos (2020), tabla 2, columna Δ¹⁴C only | La curva de los tuyos |
| Los tiempos de la caliza (5 312 años) y de los silicatos (68 521) | El mismo artículo; en su texto los atribuye a esos dos procesos | «Unos 5 000» y «unos 69 000» |
| 904 GtC en el aire y 425,6 ppm, en 2025, y 11,7 ± 0,9 GtC emitidas (42,8 ± 3,2 GtCO₂) | Global Carbon Budget 2026, manuscrito en discusión en *Earth System Science Data* (essd-2026-895) | El aire de hoy y lo que emite el mundo |
| 130 y 80 GtC al año del aire a la tierra y al mar | El mismo manuscrito, figura 2. Son las flechas del fondo, el intercambio natural; su pie las toma del capítulo 5 del sexto informe del IPCC (Canadell y otros, 2021). La media de 2016 a 2025 es la de las otras flechas, las de las emisiones y los sumideros | 904 entre 210 son 4,3 años. Ver «Lo que no cuadra» |
| Un «turnover time» de unos 4 años | Glosario del IPCC, quinto informe, grupo I | La nota de los cuatro años |
| Entre 50 y 200 años, en 1990 | IPCC, primer informe, grupo I, capítulo 1, tabla 1.1 | La nota de los cien años |
| No se le puede dar un solo tiempo, en 2001 | IPCC, tercer informe, grupo I, apartado C.1, nota al pie de la tabla 1 | La misma nota |
| El carbono 14 del aire, hemisferio norte, 1950–2015 | Graven y otros, *Geoscientific Model Development* 10, 4405 (2017), tabla S1 | La comprobación teclea seis años |
| 8,887 kg de CO₂ por galón de gasolina | Agencia de medio ambiente de Estados Unidos (EPA) | 117 kg por 50 litros |
| Temperatura, salinidad y alcalinidad medias del mar | Sarmiento y Gruber, *Ocean Biogeochemical Dynamics* (2006), tabla 8.2.4 | El mar de la sala 3 |
| 1,3324 × 10⁹ km³ de agua | Charette y Smith, *Oceanography* 23 (2), 112 (2010) | A 1 036 kg/m³, 1,38 × 10²¹ kg |
| Las constantes del carbonato y sus valores de comprobación | Dickson, Sabine y Christian, *Guide to Best Practices for Ocean CO₂ Measurements* (2007), capítulo 5 | `CO2.constantes`; los originales (Weiss, Lueker, Dickson, Millero, Uppström) no se han leído |

Comprobado contra un programa de referencia: la química coincide con PyCO2SYS 1.8.3 hasta 5 partes en 100 000 en seis casos: dos aguas y tres aires. Los valores están tecleados en la comprobación.

**Lo que no cuadra, y queda dicho:**

- *La tierra a los cien años.* El artículo de Joos y otros dice 23 ± 20 de cada 100; los archivos que lo acompañan dan 24,4 ± 22,6. No es un redondeo y no se explica en ninguno de los dos sitios. La exposición enseña lo de los archivos, que es de donde sale todo lo demás. Las otras ocho cifras del texto coinciden.
- *El ajuste de la tabla 5.* La curva que publica el artículo no pasa por todos los puntos de la media: se aparta hasta 2,2 puntos en los primeros años y da 23,5 a los 1 000 donde la media es 24,7. Por eso la exposición lee la tabla y no la curva.
- *Siete centésimas que suben.* La media del aire baja hasta 24,65 a los 794 años y vale 24,72 a los 1 000. Entre una fecha y otra se acaban dos modelos, que eran de los que menos dejaban, y uno de los otros nueve sube un poco. A la precisión con que se enseña no se nota.
- *Los 130 de las plantas.* El Global Carbon Project los da citando al IPCC, pero el IPCC no parece decir 130. La figura 5.12 de su sexto informe, según la copia que publica una revisión (PMC10702919, figura 1), da a la fotosíntesis 142 GtC al año (113 de antes de la industria y 29 de más) y a lo que entra en el mar, 79,5. El original no se ha podido abrir. Con esas cifras saldrían 4,1 años: «unos 4» no se mueve. Por eso los textos dicen que el Global Carbon Project cita ese informe, y no que la cifra sea suya. Y las hay más altas: Lai y otros (*Nature*, 2024) sacan 157 ± 8,5 del sulfuro de carbonilo que absorben las plantas y recuerdan que con satélites salen de 120 a 140; con 157 serían 3,8 años.
- *Kaufhold y otros* escriben una cosa en su ecuación y otra en su tabla: decisión 8.
- *La tierra en el presupuesto de 2026.* Los sumideros de la última década llevan un margen de ± 0,8 en el resumen y de ± 0,7 en el cuerpo. No se usan aquí.

De segunda mano, o sin leer entero:

- **Archer (2005)** se ha leído en una copia alojada en la web del Parlamento de Minnesota, no en la revista.
- **El presupuesto de 2026** es un manuscrito en discusión, abierto el 10 de noviembre de 2026: sus cifras pueden cambiar al publicarse.
- **«Es cosa de siglos» que el agua del fondo salga a la superficie** es conocimiento general. Los artículos leídos lo dicen a su manera («from years to many centuries» para el paso al mar profundo, en Jeltsch-Thömmes y Joos).
- **«Hecha de conchas diminutas»**, de la caliza del fondo, también es conocimiento general, sin una fuente propia.

Lo que calcula la exposición y repite la comprobación por otro camino: la mitad del exceso a los 44,6 años (de 15,2 a 143,0 con el margen); la décima parte entre los 4 218 y los 14 482, según el estudio; 98,9 ppm que bajan cada año; 28 de más y 8 tuyos a los veinte años; el carbono 14, × 1,88 en 1964, y a los diez y a los veinte años el 49,5 y el 27,2 % de lo que sobraba; 70, 17, 27 y 7 en la sala 3, y el carbonato que queda, 72 % con 426 ppm y 58 % con 560. El balance de masa del mar cierra a 5 × 10⁻⁸ GtC, también con la caliza.

## Las tablas y sus condiciones

`co2-tablas.js` es un resumen de datos de otros. Lo escribe `co2-tablas-gen.js` con cinco archivos que no están en el repositorio:

- **IRF_PD100 e IRF_PI100**, de Fortunat Joos y otros, en https://climatehomes.unibe.ch/~joos/IRF_Intercomparison/results.html. Son las series año a año de cada modelo, con su media y su desviación. Hacen falta `IRF_PD100_SMOOTHED_CO2.dat`, `…_FASCUM.dat`, `…_FABCUM.dat` e `IRF_PI100_SMOOTHED_CO2.dat`. La página pide que se cite el artículo y no declara licencia. El artículo es CC BY 3.0. Del archivo entran solo la media y la desviación en 31 fechas, no las series de los modelos.
- **TableS1.csv**, del suplemento de Graven y otros (2017): https://gmd.copernicus.org/articles/10/4405/2017/gmd-10-4405-2017-supplement.zip. El artículo es CC BY 4.0. Entran los 66 valores del hemisferio norte.

La fila de los archivos de Berna que dice «19.5» es la media del año número veinte, y aquí es «a los 20 años», que es como cuenta el artículo: leída así, sus cifras coinciden. Una ppm son 2,123 GtC, la cifra que usa el artículo; en las cuentas propias, 2,124, la del Global Carbon Project.

De los otros estudios entran cifras sueltas de sus tablas, citadas. Jeltsch-Thömmes y Joos (2020) y Kaufhold y otros (2025) son CC BY 4.0. De Archer (2005) se toman seis números.

Para repetirlo: bajar y descomprimir los archivos en una carpeta y lanzar `node co2/co2-tablas-gen.js <carpeta>`, que compara, o con `--escribe`, que escribe. `node co2/co2-check.js <carpeta>` hace la misma comparación. Sin la carpeta, la comprobación vigila los datos con una huella (`HUELLA`).

## Límites conocidos

- **No se ha probado en dispositivos reales, ni en Firefox ni en Safari.** Solo en Chromium sin cabeza, con ratón, teclado y dedos emulados.
- **Los modelos no son independientes ni son la verdad.** El margen dice cuánto se parecen entre sí, no cuánto aciertan. La nota lo dice con esas palabras.
- **Se suelta un solo pulso.** De verdad se emite un año detrás de otro. Sumar un pulso por año desde 1850 con la misma curva da 480 ppm en 2025, y se han medido 427: la curva no vale para eso, porque la parte que queda depende del aire sobre el que se suelta. Se probó en el plan y no se hizo sala.
- **La curva de los tuyos y la del exceso no parten del mismo aire.** La primera está hecha sobre el de antes de la industria y la segunda sobre el de 2010. Cuánto cambiaría la primera con el de ahora no se ha encontrado publicado.
- **Con el margen, a los 20 años el exceso de la sala 2 va de 21 a 35 granos.** Los siete que podrían no estar van huecos; los siete que podrían estar además no se dibujan, y los dicen la cifra y la banda de la gráfica.
- **Los tuyos y lo que hace el mar van sin margen.** Los primeros salen de un solo modelo, y lo segundo, de una cuenta de la página. «Unos» dice que no son exactos, no cuánto pueden fallar.
- **La cuenta del mar supone que hay toda la caliza que haga falta.** Es mucha: con 426 ppm, unas 1 300 GtC, y con el mando a 1 000 ppm, casi 4 000. No se ha contrastado cuánta hay al alcance del agua. La nota de la caliza dice que es un supuesto.
- **El mar de la cuenta es uno solo, a 3,6 °C.** El de verdad tiene aguas calientes y frías, y las del fondo van con siglos de retraso.
- **Por debajo de 568 px de ancho, tumbado, el enlace a «Hace cuánto» falta en algunos momentos** (a 480 px, en cerca de la mitad): ahí no cabe junto a la lectura más corta.
- **A 568 × 320, en la sala 3, la gráfica se queda sin el nombre de una o dos de sus tres curvas**, que es lo que cuesta que la lectura ya no esté en blanco. La elegida lo lleva casi siempre, y las tres están en sus botones.
- **En una pantalla de 320 × 480 con el recorrido abierto** al dibujo le quedan 126 px y se ven solo los granos, sin la gráfica.
- **No se dice cuánto calienta.** Es la pregunta siguiente, y queda fuera a propósito: la nota «Lo que queda fuera» lo dice.

## Cómo ampliar

- **Otra cantidad.** Una entrada en `CANTIDADES`, en kg de CO₂, con su fuente, y sus dos textos en `cantidades`. Que no pase de 100 GtC, o la parte que queda ya no será la misma.
- **Otro estudio largo.** Una entrada en `ESTUDIOS` con su curva o sus fechas, y sus coeficientes tecleados otra vez en `co2-check.js`. Antes, mirar si están normalizados por lo emitido o por el máximo. Cambian la banda y, con ella, los textos que la citan; la comprobación dice cuáles.
- **Otro aire con nombre.** `AIRES`, y su nombre en `aires`. Tiene que estar a más de ocho ppm de los demás, para que el imán de uno no llegue a otro.
- **Otra parada.** `RECORRIDO` y sus textos en `pasos`; si dice una cifra, su cuenta en `DEBE`, en la comprobación.
- **Otro idioma.** Un `co2-textos.<idioma>.js` con las mismas claves; la comprobación exige las mismas cifras.

## Pruebas hechas

Todas el 22 de diciembre de 2026, en Chromium sin cabeza, con las tipografías reales servidas en local.

- `node co2/co2-check.js`, sin problemas: las tablas contra las cifras y los ajustes del artículo (y, con los archivos, letra por letra), los estudios largos contra sus tablas, el reparto en cien granos en los 147 momentos, las constantes contra la guía, la química contra PyCO2SYS y contra el balance de masa, el carbono 14, los datos, la plantilla, el manejo del toque, los enlaces y los textos, con cada cifra recalculada y la misma en los dos idiomas (246 textos).
- **La comprobación, comprobada.** Veinte errores metidos a propósito, uno a uno, en los datos, las cuentas, los textos y la plantilla: los caza todos.
- **Barrido.** 39 tamaños por 35 estados en los dos idiomas, 2 730 pantallas: ningún rótulo pisado, cortado ni fuera de la pantalla, y ningún error de consola. De 320 × 480 a 2 560 × 1 300, con el móvil vertical (390 × 664), nueve tumbados y las tabletas de pie. El único aviso es el hueco de 126 px a 320 × 480 en español, en tres paradas del recorrido. El grano más pequeño tiene 1,5 px de radio.
- **Manejo.** Teclado y movimiento reducido, 76 comprobaciones; dedos emulados y enlaces, también los rotos, 74; el tiempo que pasa solo, 11. Sin fallos.
- **Fluidez.** Lo que la página calcula y dibuja por fotograma mientras pasa el tiempo: en la sala 1 a 1 366 × 768, 2,2 ms de mediana y 6,0 en el percentil 95; en la 2, 2,0 y 3,4; en un móvil a triple densidad, 1,2 y 3,3.
- **El enlace con «Hace cuánto»**, en los dos sentidos y en los dos idiomas: la comprobación mira que aquella entienda los 28 sucesos que caben en el eje, y los cuatro que vuelven se han seguido en el navegador.

Las de la revisión de diseño, del 27 de diciembre de 2026, igual:

- **Los diez puntos del informe**, uno a uno, en la página publicada y en la nueva, en los dos idiomas.
- **Once pruebas propias nuevas** (`co2-pruebas.js`), que desde ahora pasa GitHub en cada PR: lo que se oye; lo que se encuentra sin ver la pantalla, igual en cinco pantallas; la lectura, en 80 escenas de cuatro móviles; el enlace al suceso de hace ese tiempo, en todos los momentos del mando; la dirección, el historial y la memoria; el recorrido, cerrado de ocho maneras; cada cifra con su margen o su «unos», en doce pantallas; los granos en su casilla; las fichas; el botón ▶, y la pista. La página publicada no pasa ninguna.
- **Las pruebas, probadas.** La página, estropeada a propósito de 86 maneras, una cada vez, y las fuentes, de 37. Las que al principio pasaron limpias dijeron qué faltaba por mirar. Queda una, escribir «arriba» en un texto que no habla de la gráfica: la regla que lo vigila solo busca unas cuantas frases.
- **Barrido.** 3 024 pantallas, en 42 tamaños y en los dos idiomas, con las quince paradas del recorrido: ningún rótulo pisado, cortado, fuera ni encima de un grano, ninguna lectura en blanco (había nueve) y ningún error de consola.
- **Con Orca**, la publicada y la nueva, con las mismas órdenes, y las dos recorridas con las flechas.
- **Las pruebas del navegador que pasa GitHub**, en los dos idiomas, sin problemas; y la comprobación, con 314 textos. Las demás exposiciones no cambian: ensamblado el sitio entero con lo publicado y con esto, solo son distintas las dos páginas de esta.

Los guiones con que se hicieron no están en el repositorio.

## Ideas pendientes

- **Cuánto calienta y durante cuánto tiempo.** Los mismos modelos lo dan (el artículo trae la respuesta de la temperatura): sería una sala o la nota siguiente.
- **Otros gases.** El metano dura mucho menos y calienta mucho más mientras está. Es otra manera de contar lo de los cien años.
- **El desgaste del mar en el mapa.** Dónde ha entrado el CO₂ que falta en el aire. Hay datos abiertos (GLODAP), con sus condiciones por leer.
