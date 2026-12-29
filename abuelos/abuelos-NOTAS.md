# El árbol que no cabe — notas de diseño

Undécima exposición del laboratorio. Prefijo `abuelos-`, rutas `/el-arbol-que-no-cabe/` y `/en/the-tree-that-doesnt-fit/`. Versión 1, del 16 de diciembre de 2026; revisada el 23, antes de un vídeo que promete la cuenta de la sala 1 (ver «Retoques antes del vídeo»). La idea la trajo el autor (una cuenta de antepasados que supera a la población); el plan, con tres salas, lo aprobó ese mismo día. El título, las rutas, el prefijo y el título de la nota asociada se le propusieron con el plan y no los objetó; siguen sin confirmar expresamente. Lo que cambió al construirla está en «Cambios respecto al plan».

## La idea que organiza todo

Cada persona tiene un padre y una madre, así que su árbol genealógico tiene 2 puestos en la primera generación, 4 en la segunda y 2 elevado a g en la generación g. La cuenta es exacta y no admite excepciones. Lo que la exposición enseña es dónde deja de poder leerse como una cuenta de personas: unos siglos atrás, el árbol tiene más puestos que gente había en el mundo. El elemento memorable es ese cruce, dibujado: una recta (los puestos, en un eje de potencias de diez) que sube hasta atravesar una banda (la población del mundo, entre la estimación más baja y la más alta).

De ahí salen tres salas, y cada una responde a la pregunta que deja la anterior:

1. **La cuenta.** Aritmética frente a estimaciones. Con lo de entrada (nacer en 2000 y 30 años por generación), la generación 28 aún cabe y la 29, hacia 1130, ya no: 536 870 912 puestos y entre 320 y 350 millones de personas. Desde la 37 hay más puestos que personas han nacido en toda la historia.
2. **El pueblo.** Si no caben, es que la misma persona ocupa muchos puestos. Primero se ve en un árbol que consta, el de Carlos II de España: 62 puestos hasta la generación 5 y 32 personas. Después, en un modelo: un pueblo cerrado en el que se sigue a una persona, a dos, o a todas a la vez, hasta que cada cual es antepasado de todos los de hoy o de nadie.
3. **La herencia.** Estar en el árbol no es estar en el genoma: de los 1 024 antepasados de la generación 10, dejan algún trozo de ADN unos 436 de media. Una rejilla enseña cuáles.

La palabra que sostiene todo es **puesto** (en inglés, *place*): lo que se dobla son los puestos, no las personas. Ningún texto dice «tienes un billón de antepasados».

## Archivos

- `abuelos-data.js`: lo de entrada y los límites de cada mando, la tabla de población, los nacidos, lo que dura una generación en tres estudios, las fechas del modelo del mundo, el árbol de Carlos II, el pueblo, las constantes de Chang, los mapas genéticos, la media de antepasados con ADN, las notas y el recorrido. Sin texto.
- `abuelos-mat.js` (`ABU`): la cuenta, la población en un año cualquiera, el cruce, el azar con semilla, el pueblo y sus linajes, el árbol de verdad puesto a puesto, la herencia (una tirada, la cuenta aproximada y la media exacta), la rejilla y el reparto de rótulos. Funciones puras, sin DOM ni datos propios.
- `abuelos-textos.es.js` y `abuelos-textos.en.js`: todo lo que se lee.
- `abuelos-app.js`: estado, medida, dibujo en un `canvas`, controles, lectura, recorrido y enlace.
- `abuelos-partes.js`: lo que el ensamblado genera y no es un archivo fuente: los sucesos de «Hace cuánto» que caen en el eje de la sala 1.
- `abuelos-styles.css`, `abuelos-template.html`, `abuelos-build.js`, `abuelos-check.js`.

No hay imágenes ni sonido.

## Modelo de datos (`abuelos-data.js`)

- `VISTAS`: `cuenta`, `pueblo` y `herencia`. Son también el principio del enlace.
- `NACE`, `ANOS`, `G`: el año en que nace quien hace de raíz (de 1940 a 2020, de diez en diez; de entrada, 2000), los años por generación (de 25 a 35; de entrada, 30) y la generación elegida (de 1 a 250; de entrada, 29). `G.def` tiene que ser la primera generación que no cabe con lo de entrada: la comprobación lo exige.
- `EJE` e `Y`: lo que abarca el eje del tiempo (1 500 años al entrar, 8 600 como mucho, 400 como poco) y el de las cantidades (de 10⁰ a 10¹³, fijo).
- `CENSO`: la tabla histórica de la Oficina del Censo de Estados Unidos, 39 filas, de 10 000 a. C. a 1950, **como la publica**: en millones, con la estimación más baja y la más alta de cada año. `ONU` y `ONU_1950`: la serie de Naciones Unidas (revisión de 2024) desde 1955, en personas.
- `NACIDOS`: cuántas personas han nacido, hasta qué año se cuentan y desde cuándo.
- `DURA`: lo que dura una generación en tres estudios (Quebec, Islandia y la media de 250 000 años). Solo se enseña en una nota: justifica el convenio de los 30 años y el margen del mando.
- `MUNDO` y `MUNDO_TOPE`: las cuatro fechas de la simulación de Rohde, Olson y Chang, en dos juegos de supuestos, y el tope de su población simulada.
- `REAL`: los antepasados de Carlos II hasta la quinta generación, 33 personas contándolo a él, cada una con sus años y con su padre y su madre. Los de la quinta generación no llevan padres: ahí acaba el dibujo.
- `PUEBLO` y `CHANG`: tamaños (50, 100 y 200), alcances (`todo`, `barrio` y `calle`: la fracción del corro en la que se busca pareja), generaciones que se simulan (40), la tirada de entrada, y las constantes del artículo de Chang con sus decimales.
- `MAPA`: la longitud genética de cada autosoma, en centimorgans, en hombres y en mujeres. `HERENCIA`: de la generación 1 a la 16; de entrada, la 10. `COOP`: los números redondos de la cuenta aproximada. `MEDIA`: cuántos antepasados de cada generación dejan ADN de media en el modelo de aquí; va ya calculada (decisión 16).
- `FUENTES`, `EUROPA`, `CITAS`: los años de publicación que dicen los textos, los 2 257 europeos y los 1 000 años de Ralph y Coop, y cuántas parejas del árbol de Carlos II tienen cita en la Wikipedia en inglés.
- `CERTEZAS`: cinco niveles, `mat`, `doc`, `med`, `est` y `mod` (decisión 23). `NOTAS`: las diez del cuaderno, con su nivel. `RECORRIDO`: trece paradas.

## Cuentas (`abuelos-mat.js`)

- `puestos(g)` y `exacto(g)`: 2 elevado a g, como número (exacto en coma flotante: es una potencia de dos) y con todos sus dígitos.
- `ano(nace, anos, g)` y `astro`: el año en que cae una generación, en la cuenta de los astrónomos, que tiene año cero.
- `tabla(censo, onu)` y `poblacion(tabla, y)`: las dos fuentes en una sola lista, y la población en un año cualquiera. Entre dos años de la tabla se interpola en línea recta sobre el logaritmo (crecimiento a ritmo constante), la estimación baja por un lado y la alta por otro. Fuera de la tabla no hay dato.
- `veredicto` y `cruce`: si los puestos caben incluso en la estimación más baja, no caben ni en la más alta o depende de cuál se crea; y entre qué generaciones deja de caber el árbol (`caben`, la última que cabe seguro; `nocaben`, la primera que seguro que no).
- `azar(semilla)`: generador con semilla (mulberry32). Una tirada es un número, se puede enlazar y sale igual en cualquier navegador.
- `pueblo(n, alcance, G, semilla)`: n personas por generación, puestas en corro, las de sitio par mujeres y las de impar hombres. Cada una saca a su madre y a su padre al azar, por separado, de entre los que están a su alcance. Con todo el pueblo al alcance es el modelo de Chang con dos sexos.
- `antepasados`, `comunes`, `linajes`: los antepasados de una persona de hoy generación a generación; lo que comparten dos (la primera generación con un antepasado común y aquella desde la que son los mismos); y, para el pueblo entero, de cuántos de hoy es antepasada cada persona, con `T` (la primera generación en la que alguien lo es de todos) y `U` (la primera en la que cada cual lo es de todos o de nadie).
- `chang()`: las constantes de la teoría, recalculadas: la fracción que no deja descendencia sale de la raíz de una ecuación, y de ella el 1,77; no son números tecleados.
- `arbol(real)`: un árbol genealógico puesto a puesto, con los puestos y las personas distintas de cada generación y las veces que aparece cada una.
- `herencia(mapa, K, semilla)`: una tirada de qué antepasados dejan ADN. Los antepasados de la generación k se numeran con el camino que lleva a ellos, un bit por generación. Cada meiosis pone los cortes al azar y sin que se estorben (un proceso de Poisson con la media que da el mapa para ese sexo).
- `aprox(k, pares, cruces)`: la cuenta aproximada de Coop. `esperados(mapa, k)`: la media exacta del modelo de aquí, sin tirar ningún dado (el comentario del archivo explica el método).
- `celda` y `deCelda`: dónde va cada antepasado en la rejilla, de modo que cada mitad es la familia de uno de los padres, cada cuarto la de un abuelo, y así.
- `repartir`: rótulos en carriles, por orden de preferencia; el que no cabe no se escribe.

## Cómo funciona la aplicación (`abuelos-app.js`)

- **Estado.** `S` lleva lo que el visitante ha elegido en las tres salas; `Q`, lo que se deduce de ello y cuesta calcular (el pueblo, sus linajes, la tirada de la herencia), que solo se rehace cuando cambia aquello de lo que depende.
- **Dibujo.** Un único `canvas` a pantalla completa, repintado solo cuando algo cambia. Hay animación en dos sitios: el eje de la sala 1 cuando cambia de amplitud y las filas del pueblo cuando se encienden al seguir a una persona. Con `prefers-reduced-motion`, las dos se quitan y el resultado aparece hecho. En la sala 1 los rótulos se escriben por orden de preferencia (tú, las fechas de las barras, las cifras del eje, el cruce, la banda, los puestos, los nacidos, la escala y la leyenda de las barras): cada uno prueba varios sitios y se queda en el primero en que cabe sin pisar nada.
- **Disposición.** Tres disposiciones (en filas, en columna para pantallas estrechas y baja para el móvil tumbado) y, dentro de cada una, cinco pasos de aprieto (`ap1` a `ap5`) que retiran lo menos necesario cuando al dibujo le quedan menos píxeles de los que pide su sala (`MINIMO`). Se decide midiendo, con la lectura más larga puesta. El último junta las filas de controles más de lo que piden sus zonas de 44 px, y solo salta en pantallas muy bajas. En la disposición baja la cartela del recorrido va al lado del dibujo.
- **Lectura.** Pegada al dibujo, dice lo que se está viendo con sus cifras. Son tres textos que se leen seguidos como una frase (decisión 28): la entrada, el titular y el detalle, `{ a, t, d }`, cada uno con versiones de más larga a más corta. De cada uno se pone, midiendo, la más larga que cabe entera. Las tres primeras, seguidas, son lo que se anuncia a quien no ve el dibujo (decisión 32).
- **Enlace.** `#sala&clave=valor…`, plano. Sala 1: `g`, `a`, `n` y `z` (los años del eje, o `lejos`). Sala 2: `m=pueblo`, `k` (un puesto del árbol de verdad), `t`, `d` y `s` (tamaño, alcance y tirada), `p` y `q` (las personas elegidas). Sala 3: `h`, `r` y `x` (generación, tirada y antepasado). Cada valor se valida contra sus límites, con mapas sin prototipo; lo que no vale, y lo que sea de otra sala, no cuenta: queda lo de entrada, y la dirección pasa a decirlo (decisión 44). El enlace no se traduce. Cada sala escribe solo lo suyo (decisión 36).
- **Sin memoria.** El estado va en la dirección y en ningún otro sitio: sin hash se abre siempre la escena de entrada (decisión 31).
- **Teclado.** `1`, `2` y `3`, las salas. Flechas a los lados: en la sala 1, la generación (a la izquierda, la más antigua, como en el dibujo); en el árbol de verdad, el puesto de al lado; en el pueblo, la persona de al lado; en la sala 3, la generación. Flechas arriba y abajo: en la sala 1, acercar y alejar; en el árbol de verdad, a los padres o al hijo; en el pueblo, de una persona elegida a la otra; en la sala 3, de un antepasado con ADN al siguiente. `+` y `−`, acercar y alejar el eje de la sala 1. `m`, alejar del todo o volver (sala 1) y cambiar entre el árbol de verdad y el pueblo (sala 2). `t`, otra tirada. `r`, el recorrido; AvPág y RePág, sus paradas. `i`, las notas. `?` o `h`, la ayuda. Escape cierra lo abierto o suelta lo elegido.
- **Toque.** Decisión 20.

## Decisiones y motivos

1. **Tres salas con un solo hilo.** La cuenta deja una pregunta (¿quién ocupa los puestos?), el pueblo la responde y deja otra (¿y todos esos me dejaron algo?), y la herencia la cierra. Cada sala tiene una clase distinta de verdad: una cuenta exacta contra estimaciones, un documento y un modelo, y otro modelo. Los textos lo dicen en cada una.
2. **«Puestos», no «antepasados».** Decir que alguien tiene un billón de antepasados es el error que la exposición deshace. La cuenta dobla puestos, y la palabra obliga a preguntar quién los ocupa.
3. **La población es una banda, no una línea.** La tabla da para cada año la estimación más baja y la más alta de varios autores, y se dibujan las dos sin promediar. Por eso el veredicto tiene tres estados: cabe, depende de la estimación y no cabe. El cruce se da como «entre la 28 y la 29», no como un número.
4. **Lo de entrada es un convenio y se dice.** Nacer en 2000 y 30 años por generación. Los dos se pueden mover, y moverlos cambia las fechas pero no el resultado: en las 99 combinaciones del mando la primera generación que no cabe es la 29, y la última que cabe seguro, la 28 (en 84) o la 27 (en 15).
5. **El eje de las cantidades no se mueve.** De 10⁰ a 10¹³, siempre. Así la recta de los puestos es la misma recta se mire lo que se mire, y lo único que cambia al alejarse es cuánto tiempo se ve. Más allá de 10¹³ la recta sale del dibujo y la cifra la da la lectura.
6. **Las fechas, a la decena.** Nadie sabe en qué año cae la generación 29; «hacia 1130» dice lo que se sabe. Lo reciente (menos de 200 años) sí lleva su año.
7. **El mando de la generación va al revés.** Lo antiguo queda a la izquierda en el dibujo, y el mando hace lo mismo (`dir="rtl"`, con sus flechas atendidas a mano para que todos los navegadores hagan igual). Como los otros dos mandos van al derecho, sin más parecía un error: sus dos cabos lo dicen, «más atrás» y «tus padres».
8. **Los sucesos de «Hace cuánto» se leen, no se copian.** `abuelos-partes.js` los toma de los archivos de `tiempo-*` al ensamblar, con sus cuentas, y marca en el eje los 24 que caen dentro. Se rotulan los que caben, por su preferencia de allí. El enlace a «Hace cuánto» lleva a la fecha de la generación elegida, y su dirección la pone el ensamblado.
9. **Las fechas del modelo del mundo solo aparecen al alejarse.** Son de otra clase (salen de un modelo) y de otra escala (milenios). Van como dos barras, una por juego de supuestos, con un punto lleno en el antepasado común y uno hueco donde cada cual lo es de todos o de nadie, y una leyenda si cabe.
10. **La raya de los nacidos.** Es una estimación gruesa, pero sirve de techo que no depende de ninguna fecha: desde la generación 37 hay más puestos que personas han existido.
11. **La sala 2 abre con un árbol que consta.** Primero lo documentado y después lo simulado, para que el modelo no parezca un truco. Carlos II porque su árbol está escrito, es corto de contar (62 puestos, 32 personas) y el plegado se ve en cinco generaciones. Cada casilla es un puesto; el color marca a quien aparece más de una vez.
12. **El pueblo es el modelo de Chang con dos sexos y con distancia.** Con todo el pueblo al alcance es el modelo publicado; el mando «Buscan pareja en» lo aleja de él a propósito, para enseñar que la distancia retrasa el resultado y no lo impide. Los alcances son todo el pueblo, un quinto y un décimo del corro.
13. **Una sola vista del pueblo.** Con una persona elegida se ven sus antepasados; con dos, lo que comparten; con ninguna («Soltar»), de cuántos de hoy es antepasada cada persona. No hay un modo aparte para «todos o nadie»: es lo que queda al soltar.
14. **El azar lleva semilla.** Cada tirada es un número que va en el enlace, así que lo que ve un visitante lo puede enseñar a otro, y los textos del recorrido pueden citar cifras de la tirada de entrada, que la comprobación recalcula.
15. **La rejilla de la herencia.** Los 2 elevado a k antepasados de una generación, cada uno en una casilla, encendida según lo que dejó. Cada mitad de la rejilla es la familia de uno de los padres. Llega a la generación 16 (65 536 casillas), que es donde la casilla sigue midiendo algo en un móvil y la cuenta sigue siendo instantánea.
16. **La media, exacta y ya calculada.** Cuántos antepasados dejan ADN de media no se saca de muchas tiradas sino de una cuenta exacta (`esperados`). En un teléfono tardaría unas décimas de segundo, así que va en los datos (`MEDIA`) y la comprobación la repite y la compara, además, con 300 tiradas.
17. **Se da el 436 de aquí junto al 475 de Coop.** No miden lo mismo: la cuenta de Coop usa números redondos (22 pares y 33 cortes) y reparte los trozos al azar; la de aquí usa el mapa de cada sexo y sigue cada cromosoma. Decir solo una de las dos sería esconder que la cifra depende del modelo.
18. **El enlace es plano y desconfiado.** Una clave por cosa, cada valor contra sus límites, y los mapas sin prototipo (`a=constructor` no es nada). Un enlace roto abre lo de entrada, sin errores.
19. **La lectura no se corta.** De cada frase hay versiones de más larga a más corta y se pone la más larga que cabe. Lo que avisa de que algo es un modelo o una estimación está en todas.
20. **El toque se atiende al levantar el dedo.** Un toque en el dibujo que elige algo (una generación, una persona, un antepasado) se atiende en el `pointerup`. El visor anula después los eventos de ratón que el navegador fabrica para ese toque (`preventDefault()` en su `touchend`) y, por si llegan, descarta en captura el `click` que no cae en él. No hay ningún `click` escuchado en el visor, que ocupa toda la ventana: lo tendría, el navegador dejaría de corregir los toques que caen junto a un botón. Es la forma del laboratorio desde el 16 de diciembre de 2026; la comprobación la vigila.
21. **El enlace a «Hace cuánto» cambia de sitio.** En pantallas anchas va con las acciones; en el móvil, junto al selector de la vista, para no quitarle una fila al dibujo.
22. **Trece paradas.** El recorrido cuenta el hilo entero: tres en la sala 1, siete en la 2 (dos del árbol de verdad, cuatro del pueblo y una del mundo) y tres en la 3. Las cifras que dice son las de la tirada de entrada.
23. **Niveles de certeza propios.** `mat` (cuenta exacta), `doc` (consta en documentos), `med` (medida publicada), `est` (estimación) y `mod` (resultado de un modelo, que vale lo que valgan sus supuestos). Hacía falta distinguir un modelo de una estimación: la mitad de la exposición es modelo. La nota de lo que no ha entrado no lleva nivel.
24. **No se calcula la probabilidad de descender de nadie.** Ni de Carlomagno ni de otro. Lo que se sabe (un modelo y una medida en genomas) lo cuenta la nota asociada, y lo cuenta como inferencia.
25. **Sin geografía.** Los techos por regiones (tus antepasados no estaban repartidos por todo el planeta) adelantarían el cruce, pero no hay una tabla de población por regiones que se pueda dibujar con honestidad. La nota «Lo que no ha entrado» lo dice.
26. **En inglés.** *Places* para los puestos, *draw* para la tirada, BC y AD para las fechas, y *pedigree collapse*, que es el nombre que tiene. *Villager* para el vecino del pueblo, que *neighbour* es solo el de al lado.
27. **Color.** El acento es un azul (`#5fb3ff`). En el pueblo, azul para los antepasados de una persona, rosa para los de la otra y blanco para los que comparten; en la herencia, un tono por antepasado.
28. **El titular es la cifra de la escena.** La lectura va lo primero del pie, pegada al dibujo, y la cifra manda: 24 px en el ordenador, 20 en el móvil (18 si es muy bajo) y 17 con el móvil tumbado, en seminegrita y del color más claro. Encima, de qué se habla («Generación 29, hacia el año 1130:»); debajo, o al lado si hay ancho, con qué se compara. Antes era una sola frase gris de 13,5 px al final del pie, y la cifra que da sentido a la sala pesaba lo mismo que el resto. Se hizo igual en las tres salas. Al acortarse, el titular puede perder «en tu árbol» y nunca su cifra, y lo último que pierde el detalle es si caben o no.
29. **Lo que se pulsa responde en 44 px, sin dibujarse más grande.** Como en «Suma de ondas»: la zona de más es un `::after` transparente que ni se ve ni ocupa (en los enlaces de la cabecera, un `::before` que crece sobre todo hacia el título, que no se pulsa), los mandos miden 44 px de alto con márgenes negativos y entre los centros de dos filas de controles hay 44 px o más. Al dibujo le cuesta alto en el móvil (ver «Retoques antes del vídeo»); dibujar los controles a ese tamaño le costaría bastante más. Un control nuevo tiene que entrar en la lista de `abuelos-styles.css`: la comprobación lo exige.
30. **Lo elegido se marca igual en todas partes.** La opción activa de un conmutador lleva el azul del acento y la letra oscura, como la pestaña de la sala que se ve. Antes era un blanco al 14 %, y con dos opciones no se sabía cuál era la elegida sin compararlas.
31. **La dirección limpia abre siempre la misma escena: el cruce.** Hasta el 23 de diciembre la última vista se guardaba en `localStorage`, como en las demás exposiciones, y quien volvía a la dirección sin hash encontraba la generación que había dejado. Para quien llega de un vídeo que promete el cruce, eso es otra página. Ahora el estado va solo en el hash: recargar conserva lo que se veía y la dirección limpia no depende de lo que se haya visto antes. Lo que guardó la versión anterior no se lee.
32. **Se anuncia lo que se ve.** La región para lectores de pantalla se borra en el acto al cambiar la escena, dice la lectura entera cuando el cambio se asienta (0,7 s) y se vacía a los 5 s. Antes conservaba la frase anterior mientras esperaba a la nueva, así que durante ese rato decía cifras que ya no estaban en pantalla. Al abrir la página, nada (decisión 45).
33. **«Fino», una tipografía de un solo carácter.** El espacio fino de los miles (U+202F) no está en Syne ni en Instrument Sans, así que cada sistema lo tomaba de otra tipografía, con el ancho que tuviera ahí: en algunos, «536 870 912» se leía de un tirón. Una que solo tiene ese espacio lo resuelve: va incrustada, la primera en las listas de la página y del dibujo, y con `unicode-range`, para que no decida nada más. La estrenó esta exposición, con 0,16 em. Desde el 27 de diciembre de 2026 es de la base (`base/base-fino.css`), la llevan todas las páginas del sitio y mide 0,2 em: con 0,16, en los rótulos de 12 px, aún quedaba justo.
34. **El cruce lleva su rótulo, y la escala, su porqué.** La primera generación que no cabe ni con la estimación más alta lleva un aro y «aquí deja de caber», se mire la generación que se mire. Y junto a las primeras cifras del eje, «escala logarítmica: ×10 en cada raya, por eso doblar se ve recto». Donde no cabe, lo dice la ayuda.
35. **«Empezar de nuevo», no «Deshacer».** En la sala 1 hay cuatro cosas que mover y una sola escena a la que volver. El botón aparece en cuanto algo cambia y tiene su sitio guardado mientras tanto, para que la lectura no se mueva; en el recorrido no sale. El botón Atrás del navegador no deshace: la página cambia la dirección sin apilar entradas (`replaceState`), para que Atrás lleve a la página de la que se viene.
36. **Cada sala escribe en la dirección solo lo suyo.** Antes se juntaban los parámetros de las tres (`#herencia&g=40&z=lejos&m=pueblo&k=36`). Lo que se ha tocado en las otras salas se conserva mientras la página está abierta, pero no viaja en el enlace. Los enlaces antiguos abren su sala igual; lo que traigan de las otras ya no cuenta (decisión 44).
37. **Nombres bajo los iconos de la cabecera.** «Recorrido», «Notas» y «Ayuda», como en «Suma de ondas». El nombre accesible contiene el que se ve («Notas: fuera de la pantalla»). Con el móvil tumbado y por debajo de 360 px de ancho no caben, y queda el icono.
38. **Lo que cambia no mueve lo demás.** El detalle de la lectura ocupa siempre las mismas líneas, las llene o no, para que el dibujo no cambie de alto al pasar de una generación a otra; en pantallas anchas va al lado del titular, que tiene un ancho fijo. La pista de entrada sale en la parte baja del dibujo, lejos del cruce. Ahí tapaba «tú», la nota de la escala y algún número: desde el 27 de diciembre la base la corre al hueco más cercano (`base/base-pista.js`) y, en los móviles donde no lo hay, no sale (320 × 568, 360 × 640, 375 × 548, 390 × 664 y, tumbado, 640 × 331). Y en el recorrido, el paso que quita la cabecera aguanta 14 px más (`CON_CARTELA`): si no, «Siguiente» se iba de debajo del dedo entre una parada y otra.
39. **Ningún texto por debajo de 12 px.** Los rótulos del dibujo iban de 9,5 a 11,5 px y los de los mandos, en un gris con menos contraste; ahora todos parten de 12 y de un gris más claro (`--tenue`). En el árbol de verdad, una leyenda al final de la fila más lejana dice qué es cada tono: cuántas veces aparece esa persona, de ×2 a ×5.
40. **Las filas del árbol de verdad ceden antes de quedarse sin nombres.** Cada fila pide un alto cómodo, se arregla con menos y no baja de lo que ocupa su rótulo. Si los nombres de pie no caben, se parten en dos líneas donde la casilla es ancha; si ni así, pierden el nombre las filas más lejanas. Una casilla baja se acierta también en el rótulo de su fila.
41. **Una sola pintada a la vez.** Las pestañas de las salas y los conmutadores cambiaban de color con un fundido de 0,2 s, y mientras duraba había dos pintadas. Desde el 26 de diciembre de 2026 el cambio es inmediato, como en El mapa que miente. La comprobación de la base lo exige (README, «Estilos»).
42. **El nombre de una sala también la abre.** Desde el 26 de diciembre de 2026, `#la-herencia` y `#the-inheritance` llevan a `#herencia`, y la dirección lo dice en el acto. Los enlaces de siempre no cambian. Lo hace la base con el nombre que lleve cada pestaña (README, «Estado y enlaces»).

### Cierre del barrido (27 de diciembre de 2026)

Las pruebas de la base miran desde este día, en todas las exposiciones, lo que la revisión de diseño había ido corrigiendo de una en una (README, «Pruebas en el navegador»). Esta no había pasado esa revisión, y fallaba en lo que sigue:

43. **El recorrido devuelve lo que había.** Al cerrarlo, a la mitad o al final, se quedaba puesta la escena de la última parada, y en las otras salas, lo que las paradas hubieran tocado. Ahora se apunta al abrirlo lo de las tres (`S.mio`), y vuelve al cerrarlo, se cierre como se cierre. Una pestaña, una tecla de sala o un enlace lo cierran y van adonde se pide; antes seguía abierto, con la cartela de otra escena. Los mandos de la sala de la parada se pueden tocar sin cerrarlo, como en las demás, y al cerrarlo eso también se deshace. Al abrirlo, el foco entra en «Siguiente», y al cerrarlo vuelve a su botón.
44. **La dirección dice lo que se ve, también al llegar.** `#cuenta&g=999` abría la generación 29 y se quedaba escrita. Ahora se corrige en el acto, al abrir la página y con ella abierta: lo que falta o no vale lo pone la escena de partida, y lo que un enlace traiga de otra sala no cuenta, de modo que `#herencia&g=40&m=pueblo` es `#herencia`. Con una sala que no existe se queda lo que se estaba viendo. Un enlace que sí vale cierra la ventana o el recorrido que hubiera delante, que hablarían de otra escena.
45. **Al abrir la página no se dice nada**, que la lectura ya está escrita. Y las cuatro cifras que van junto a los mandos, que un navegador trata como regiones vivas, llevan `aria-hidden`: el mando ya las dice, y se oían dos veces.
46. **La pista, solo en la escena de partida.** Con un enlace se veía irse, con una dirección que no existe salía, y tocar un mando no la quitaba. Ahora sale solo al abrir la página sin enlace, y se va con el primer cambio, sea cual sea, o a los doce segundos.

**Comprobado con las pruebas de la base**, en los dos idiomas y sin problemas. La página de antes no las pasa: 26 avisos solo en español, 16 de la dirección, 7 del recorrido, 2 de la pista y 1 de la voz.

### Cambios respecto al plan

- **Los alcances del pueblo.** El plan hablaba de un alcance corto sin fijarlo. Con uno menor que un décimo del corro, algunos tamaños no llegaban a «todos o nadie» en las 40 generaciones simuladas. Quedaron todo, un quinto y un décimo.
- **«Otra tirada es un hermano», fuera.** En la sala 3 una tirada rehace la herencia entera desde la generación 16, no solo la última meiosis, así que dos tiradas no son dos hermanos. La frase se quitó en vez de complicar el modelo.
- **«Soltar» en lugar de un modo.** El plan separaba «seguir a una persona» de «todos o nadie»; es una sola vista (decisión 13).
- **Trece paradas en vez de unas diez.**
- **El enlace a «Hace cuánto» es uno, no uno por parada.** Lleva siempre a la fecha de la generación elegida.
- **Lo que pierde el móvil tumbado.** En la sala 1, el mando del año de nacimiento por debajo de 1 000 px de ancho y el de los años por generación por debajo de 640; en la sala 2, los rótulos de los mandos, y los modos llevan su nombre corto. Lo demás sigue al alcance con el teclado y con el enlace.
- **El enlace de vuelta desde «Hace cuánto»** es una sola pastilla con la frase entera («Tu árbol, 18 generaciones atrás: 262 144 puestos») en las fichas de la imprenta, la primera pirámide y la escritura. Desde «Todos somos primos» es una línea al final de su ayuda.
- **Un enlace más, desde el 23 de diciembre de 2026.** La ayuda acaba con una línea que lleva a «Cuánto margen tiene una encuesta», otro sorteo con semilla. Es una pastilla, y no un enlace suelto en el texto, para que tenga su zona de toque. Ella enlaza con la herencia de aquí (`#herencia`).

### Retoques antes del vídeo (23 de diciembre de 2026)

El autor pasó un brief de once puntos antes de publicar un vídeo corto sobre la cuenta de la sala 1. Cada uno se contrastó con la página publicada, y se aplicaron los once. Lo que no era como decía el brief:

- **La escena de entrada no era cosa del azar.** Doce primeras visitas limpias dieron siempre la generación 29. La 11 que salía al recargar era la última que se había tocado: la página la llevaba en el hash y en `localStorage` (decisión 31).
- **El mando de la generación iba al revés a propósito** (decisión 7). No se ha enderezado: se ha rotulado.
- **Los miles usaban el mismo signo en el dibujo y en el texto.** Lo que cambiaba era su ancho, que dependía del equipo (decisión 33).
- **La generación 40 no dice «entre 220 y 260 millones» ni «unas 4 000 veces».** Dice «unos 220 millones de personas» y «4 900 puestos por cada persona»: en el año 800 la tabla da de 220 a 224 millones. Las cifras no se han tocado; se le avisó para el guion.
- **La versión anterior en la primera carga** es la caché de GitHub Pages (`max-age=600`): diez minutos, y no hay nada que versionar.

Lo que le cuesta al dibujo, en la sala 1, en píxeles de alto (antes y después): 689 y 672 a 1 920 × 959; 498 y 481 a 1 366 × 768; 403 y 332 a 412 × 732; 317 y 264 a 390 × 664; 276 y 243 a 360 × 640; 216 y 225 a 375 × 553; 204 y 203 a 844 × 340. En los móviles verticales es lo que piden las filas separadas a 44 px. En las otras dos salas pierde menos: a 390 × 664, de 419 a 396 en el árbol y de 315 a 308 en el pueblo. La rejilla de la herencia pasaba ahí de 224 a 192 px de lado, porque la casilla se redondeaba a píxeles enteros de la página; ahora se redondea a los de la pantalla y se queda en 208.

### Segundo cotejo (24 de diciembre de 2026)

Todas las cifras coinciden con su fuente. Cambiaron tres frases que le hacían decir algo que no dice:

- **Los «millones de antepasados» que comparten dos europeos son puestos.** Es la decisión 2, y aquí se había escapado: la nota copiaba bien el resumen de Ralph y Coop, pero al final del artículo cuentan cada camino hacia atrás y aseguran, de personas distintas, miles como poco.
- **Las fechas del modelo del mundo ya no son «muy tentativas».** Sus autores lo dicen de otras dos. La nota da ahora los dos avisos que sí hacen de estas, y la parada dice «fechas de un modelo».
- **La media de 26,9 años lleva su discusión al lado.** Ninguna cuenta de la página la usa.

### Tras una lectura de fuera (25 de diciembre de 2026)

- **Los cromosomas pintados «representan» los tuyos.** La parada decía «son los tuyos», y la misma página avisa de que cada tirada es un reparto posible, no el tuyo. Cambia en los dos idiomas (*stand for yours*). La parada se midió en seis tamaños al lado de la publicada: en español la cartela gana un renglón en un móvil de 320 × 568, en inglés queda igual en los seis, y nada rebosa donde no rebosaba ya.
- **En inglés, *runs* donde se habla de repetir la simulación.** La nota del modelo dice «over 200 runs of this exhibit». El botón sigue siendo *Another draw*, y una tirada, *draw*: es el azar de un reparto, y así se entiende.

### La misma dirección, lo mismo que en una visita nueva (29 de diciembre de 2026)

Donde al dibujo le falta alto, la interfaz se aprieta por pasos, y nada la aflojaba después: una escena podía verse más apretada que la misma recién abierta. Se vio ese día en Por qué el cielo es azul y en El censo de tu cuerpo, y el autor dijo que sí a llevar el arreglo a las quince que tenían el mismo código. Lo lleva la base (`base/base-apriete.js`): se mide de cero con cada cambio y, con algo en la mano o en marcha, al soltarlo o al pararse. Cómo y por qué, en «Apretar y aflojar», en el README.

- **Aquí no se vio fallar**, en 2 016 cambios al azar de la página publicada, a catorce tamaños y en los dos idiomas; en la nueva, tampoco. Se pone igual, para que una frase nueva o un tamaño que nadie ha mirado no lo traigan sin que se note.

## Qué está contrastado y qué no

Leído el 16 de diciembre de 2026, salvo que se diga otra cosa.

| Qué | Fuente | Cómo se leyó |
| --- | --- | --- |
| Población del mundo hasta 1950, 39 filas | Oficina del Censo de Estados Unidos, «Historical Estimates of World Population» (revisada el 4-12-2025) | Las 39 filas, dos veces: al teclearlas y otra vez, enteras, contra el archivo de datos. Coinciden |
| Población desde 1955, 15 filas, y la de 1950 | Naciones Unidas, *World Population Prospects 2024* | En Our World in Data, no en el archivo de Naciones Unidas |
| 117 020 448 575 nacidos hasta 2022, desde el 190 000 a. C., «semicientífica» | Kaneda y Haub, Population Reference Bureau (2022) | En su página |
| 31,7 años por generación; 28,9 y 34,5 | Tremblay y Vézina, *American Journal of Human Genetics* (2000) | En el artículo |
| 28,12–28,72 y 31,13–31,93 años | Helgason y otros, *American Journal of Human Genetics* (2003) | En el artículo |
| 26,9 ± 3,4 años en 250 000 años | Wang y otros, *Science Advances* (2023) | En el artículo. Está discutido: [Ragsdale y Thornton](https://pmc.ncbi.nlm.nih.gov/articles/PMC10404577), *Molecular Biology and Evolution* (2023), lo atribuyen sobre todo a ruido y sesgos de los datos de entrada; los autores [contestaron](https://www.biorxiv.org/content/10.1101/2023.07.20.549788.full.pdf) y lo mantienen. La nota lo dice |
| log₂ n; 1,77 · log₂ n; 0,20319 | Chang, *Advances in Applied Probability* (1999) | En una versión de 1998 del artículo y en el resumen de la revista. `chang()` recalcula las constantes |
| 1415 a. C. y 5353 a. C.; 55 d. C. y 2158 a. C.; tope de 55 millones | Rohde, Olson y Chang, *Nature* (2004) | En el artículo, tablas incluidas. Su prueba de un solo nodo con 1 000 personas (10,8 y 20,8 generaciones) cuadra con la simulación de aquí (10,55 y 21,00 en 40 tiradas). Lo de «muy tentativas» (*extremely tentative*) lo dicen de otras dos fechas, hacia el 300 y el 3000 a. C., de un modelo de diez nodos. De estas, que la del antepasado común no se puede precisar; y que, si Tasmania quedó aislada hace entre 9 000 y 12 000 años, la de «todos o nadie» es anterior a eso |
| 2 257 europeos; millones de antepasados comunes en 1 000 años | Ralph y Coop, *PLoS Biology* (2013) | En el artículo, tres veces. No nombra a Carlomagno ni a ninguna persona. Los millones son caminos hacia atrás, es decir, puestos: «these must still represent at least thousands of distinct individuals» («Numbers of common ancestors», al final) |
| 22 pares y 33 cortes; 475 de 1 024 | Coop, gcbias.org (2013) | En su página. `aprox()` da 474,8 |
| Padres y fechas de 33 personas | Wikidata y el árbol de antepasados de Carlos II de la Wikipedia en inglés | Persona a persona. No se han leído las obras que la Wikipedia cita (Wurzbach, la *Neue Deutsche Biographie*, la Britannica de 1911) |
| Longitud genética de los 22 autosomas, por sexo | Bhérer, Campbell y Auton, *Nature Communications* (2017) | En los mapas que depositaron con el artículo: la última posición de cada uno |
| Carlomagno, coronado emperador el 25 de diciembre de 800 (solo en la nota asociada) | Fecha histórica | En una fuente secundaria (History.com), no en una primaria |

Lo que la comprobación recalcula: las potencias de dos (301, exactas), la tabla de población entera, el cruce con lo de entrada y con las 99 combinaciones del mando, el pueblo (200 tiradas de 100 personas: 6,92 y 14,20 generaciones de media y un 20,1 % sin descendencia, frente a 6,64, 11,76 y 20,3 % de la teoría; la diferencia en la segunda es la de un pueblo pequeño con dos sexos), el árbol de Carlos II contado por otro camino (por generación: 2 y 2, 4 y 4, 8 y 8, 16 y 14, 32 y 18), la herencia (300 tiradas en la generación 10: 436,9 ± 0,8 frente a 436,08 de la cuenta exacta) y cada cifra de los textos, en los dos idiomas.

**Lo que no está contrastado, o lo está a medias:**

- Las segundas copias que usa la comprobación están tecleadas a partir del archivo de datos, no de una segunda lectura de cada fuente. La excepción es la tabla de población, que se volvió a leer entera. Si un dato se tecleó mal la primera vez, la comprobación no lo ve.
- Fenner (2005), que suele citarse para los años por generación, no se ha leído y no se usa.
- Álvarez, Ceballos y Quinteiro (2009), con el coeficiente de consanguinidad de Carlos II, se leyó y no se usa: la consanguinidad y sus efectos quedan fuera.
- El año de nacimiento de Cristina de Dinamarca varía según la obra (1521 o 1522). Aquí va 1521, el de Wikidata. No entra en ninguna cuenta.

## Límites conocidos

- **Los mapas genéticos.** El artículo de Bhérer, Campbell y Auton es CC BY 4.0. El repositorio donde depositaron los mapas no indica licencia. Aquí solo entran 44 números (la longitud total de cada autosoma en cada sexo), con su cita; los mapas no están en el repositorio. Pendiente de que el autor lo dé por bueno.
- **El modelo de herencia simplifica.** Los cortes caen al azar y sin estorbarse, y en los mismos sitios en hombres y en mujeres (ellas hacen más, pero aquí repartidos igual). Los de verdad se estorban y tienen sitios preferidos distintos según el sexo. Faltan los cromosomas sexuales y el ADN mitocondrial. Y el árbol de la sala 3 no se pliega: sus 2 elevado a k antepasados son todos distintos, cosa que más allá de unas pocas generaciones no es verdad (es lo que enseñan las otras dos salas). Para la generación 10 la diferencia es pequeña; para la 16, la rejilla ya es más un dibujo de la cuenta que de una familia.
- **El pueblo no es un pueblo.** Tamaño fijo, generaciones que no se solapan, parejas al azar dentro del alcance, nadie llega ni se va. Sirve para ver el mecanismo, no para fechar nada.
- **La banda cuenta a todos los vivos.** También a los niños y a quienes no tuvieron hijos, y de todo el planeta. Los que podían ocupar un puesto de un árbol concreto eran menos, así que el árbol dejó de caber antes de lo que dice la sala 1. Cuánto antes no se sabe decir.
- **Entre dos fechas de la tabla se supone un crecimiento constante.** Entre 1100 y 1200 es una interpolación, no un dato.
- **A 320 × 568 con el recorrido abierto**, en la parada 10 al dibujo le quedan 151 px de alto. Se lee, pero justo.
- **En los móviles verticales más bajos** (375 × 553, 360 × 560) la sala 1 se queda sin el mando del año de nacimiento. Sigue en el enlace (`n`).
- **Las zonas de 44 px** se cumplen en los 27 tamaños medidos menos en los de 320 px de ancho: ahí los botones de «Vecinos» responden en 42 y 43 px de ancho, y donde las filas se juntan (320 × 460, y 320 × 568 al final del recorrido) algún mando se queda en 38 px de alto, y en 31 en el más bajo.
- **Sin probar:** dispositivos reales, Firefox, Safari y dedos de verdad. Todo lo táctil se ha probado con dedos emulados en Chromium. Lo que se anuncia, leyendo la región; oído, solo con Orca, el lector de pantalla de Linux, y solo el último mando de cada sala (27-12-2026): lo dice una vez y entero. Faltan NVDA, JAWS, VoiceOver y TalkBack.

## Cómo ampliar

- **Otro árbol de verdad.** `REAL` admite cualquier árbol con el mismo formato (cada persona con su padre y su madre, hasta la generación `gen`). `ABU.arbol` lo cuenta y la sala lo dibuja; hacen falta sus nombres en los dos archivos de textos y, si el recorrido lo cita, sus cifras.
- **Otro tamaño u otro alcance del pueblo.** Se añaden a `PUEBLO`. La comprobación exige que con cada combinación y la tirada de entrada se llegue a «todos o nadie» dentro de las generaciones simuladas: si no llega, o se alarga `gen` o ese alcance no vale.
- **Poner al día la población.** Las filas de `CENSO` y `ONU`, tal como las da la fuente. Si cambia el cruce con lo de entrada, la comprobación avisa: hay que cambiar `G.def`, la parada del recorrido y los textos que lo citan.
- **Una parada más.** En `RECORRIDO`, con su texto en los dos idiomas. Las cifras que diga tienen que salir del estado que fija, porque la comprobación las recalcula.
- **Un suceso más en el eje.** No se añade aquí: se añade en «Hace cuánto» y aparece solo al ensamblar.
- **Otro idioma.** Un `abuelos-textos.<idioma>.js` con las mismas claves y las mismas cifras; `base-cifras.js` tiene que conocer el idioma.

## Pruebas hechas

- `node abuelos/abuelos-check.js`, sin problemas. Se ha probado a estropear el código a propósito, de 21 maneras al construir la exposición (un límite, un signo, un texto, un id, la forma del toque) y de 42 más al revisarla (lo que se guarda, lo que escribe cada sala, lo que se anuncia, las zonas, los tamaños de letra, las versiones de una frase), y la comprobación las notó todas.

**Con los retoques, el 23 de diciembre de 2026**, en Chromium sin ventana y con las tipografías reales servidas en local:

- Barrido de 39 tamaños (de 320 × 480 a 1 920 × 1 080) por 28 estados en los dos idiomas: 2 184 páginas. Ningún error de consola, ninguna frase cortada y nada fuera de la pantalla ni pisado.
- Los rótulos del dibujo, comparados uno a uno con los de la versión anterior en 22 tamaños. Con la letra más grande caben menos años en el eje, los números de los cromosomas van de dos en dos y en algunos tamaños falta algún suceso de «Hace cuánto». Los que explican el dibujo siguen todos en los estados de entrada; en los móviles más pequeños, con el eje movido, falta a veces uno, y lo dice la lectura.
- Las zonas de los controles, medidas con `elementFromPoint` por toda su anchura en 27 tamaños y trece estados (las tres salas, el recorrido, las notas y la ayuda), con ratón en español y con dedo en inglés; lo que no llega está en «Límites conocidos». Y pulsar en el borde de cada zona pulsa el control.
- Manejo: 209 comprobaciones por idioma. Teclado, ratón, las trece paradas, los diálogos, los enlaces (también los rotos y los de la versión anterior), la dirección limpia después de haber movido cosas, «Empezar de nuevo», el cambio de idioma con el estado puesto, el movimiento reducido y los dedos emulados a 390 × 664 y 844 × 340, con arrastre y pellizco.
- Los tres enlaces del vídeo (`#cuenta&g=29`, `#cuenta&g=40` y `#pueblo`) abren su escena, con sus cifras. Doce visitas a la dirección limpia, iguales.
- Lo que se anuncia, en nueve cambios seguidos: la región está vacía hasta que dice lo que se ve.
- «Siguiente» no cambia de sitio de una parada a otra a 375 × 667, a 390 × 664 ni con el móvil tumbado. En los demás tamaños cambia tantas veces como antes; una más, en la última parada, a 430 × 739.

**Al construirla, el 16 de diciembre de 2026**: el toque junto a los controles, con un dedo de 16 px de radio a 390 × 664 y en las tres salas (11 305 toques). Con el dedo en el fondo, a menos de 8 px de un control de la cabecera, el navegador corregía el toque y lo llevaba a ese control en el 90 % de los casos y a su vecino en casi todos los demás; con el dedo encima llegaba en 4 306 de 4 309. Repetido por encima el 23 (3 707 toques, también con el móvil tumbado): ningún toque dado en un botón o en un enlace se va al dibujo.

Los scripts de esas pruebas están fuera del repositorio, en la carpeta compartida del proyecto (`abuelos-pruebas/` y `abuelos-revision/`), cada una con su `LEEME.md`.

## Ideas pendientes

- Los techos por regiones, si aparece una tabla de población histórica por regiones cuyas condiciones dejen usarla.
- Un segundo árbol de verdad que no sea de reyes, si se encuentra uno bien documentado y publicable.
- Los linajes de una sola rama (el de las madres y el de los padres), que tienen sus propias fechas y serían otra sala o, mejor, otra exposición.
