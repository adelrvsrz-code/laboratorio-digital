# El árbol que no cabe — notas de diseño

Undécima exposición del laboratorio. Prefijo `abuelos-`, rutas `/el-arbol-que-no-cabe/` y `/en/the-tree-that-doesnt-fit/`. Versión 1, del 16 de diciembre de 2026. La idea la trajo el autor (una cuenta de antepasados que supera a la población); el plan, con tres salas, lo aprobó ese mismo día. El título, las rutas, el prefijo y el título de la nota asociada se le propusieron con el plan y no los objetó; siguen sin confirmar expresamente. Lo que cambió al construirla está en «Cambios respecto al plan».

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
- `abuelos-app.js`: estado, medida, dibujo en un `canvas`, controles, lectura, recorrido, enlace y memoria.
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
- **Dibujo.** Un único `canvas` a pantalla completa, repintado solo cuando algo cambia. Hay animación en dos sitios: el eje de la sala 1 cuando cambia de amplitud y las filas del pueblo cuando se encienden al seguir a una persona. Con `prefers-reduced-motion`, las dos se quitan y el resultado aparece hecho.
- **Disposición.** Tres disposiciones (en filas, en columna para pantallas estrechas y baja para el móvil tumbado) y, dentro de cada una, cuatro pasos de aprieto (`ap1` a `ap4`) que retiran lo menos necesario cuando al dibujo le quedan menos píxeles de los que pide su sala. Se decide midiendo, con la lectura más larga puesta. En la disposición baja la cartela del recorrido va al lado del dibujo.
- **Lectura.** Bajo el dibujo, una frase dice lo que se está viendo con sus cifras. Cada caso la prepara de más larga a más corta y se pone, midiendo, la más larga que cabe entera.
- **Enlace.** `#sala&clave=valor…`, plano. Sala 1: `g`, `a`, `n` y `z` (los años del eje, o `lejos`). Sala 2: `m=pueblo`, `k` (un puesto del árbol de verdad), `t`, `d` y `s` (tamaño, alcance y tirada), `p` y `q` (las personas elegidas). Sala 3: `h`, `r` y `x` (generación, tirada y antepasado). Cada valor se valida contra sus límites, con mapas sin prototipo; lo que no vale se ignora y queda lo de entrada. El enlace no se traduce.
- **Memoria.** El estado se guarda en `localStorage` (`abuelos:estado`), dentro de `try/catch`; un enlace manda sobre lo guardado.
- **Teclado.** `1`, `2` y `3`, las salas. Flechas a los lados: en la sala 1, la generación (a la izquierda, la más antigua, como en el dibujo); en el árbol de verdad, el puesto de al lado; en el pueblo, la persona de al lado; en la sala 3, la generación. Flechas arriba y abajo: en la sala 1, acercar y alejar; en el árbol de verdad, a los padres o al hijo; en el pueblo, de una persona elegida a la otra; en la sala 3, de un antepasado con ADN al siguiente. `+` y `−`, acercar y alejar el eje de la sala 1. `m`, alejar del todo o volver (sala 1) y cambiar entre el árbol de verdad y el pueblo (sala 2). `t`, otra tirada. `r`, el recorrido; AvPág y RePág, sus paradas. `i`, las notas. `?` o `h`, la ayuda. Escape cierra lo abierto o suelta lo elegido.
- **Toque.** Decisión 20.

## Decisiones y motivos

1. **Tres salas con un solo hilo.** La cuenta deja una pregunta (¿quién ocupa los puestos?), el pueblo la responde y deja otra (¿y todos esos me dejaron algo?), y la herencia la cierra. Cada sala tiene una clase distinta de verdad: una cuenta exacta contra estimaciones, un documento y un modelo, y otro modelo. Los textos lo dicen en cada una.
2. **«Puestos», no «antepasados».** Decir que alguien tiene un billón de antepasados es el error que la exposición deshace. La cuenta dobla puestos, y la palabra obliga a preguntar quién los ocupa.
3. **La población es una banda, no una línea.** La tabla da para cada año la estimación más baja y la más alta de varios autores, y se dibujan las dos sin promediar. Por eso el veredicto tiene tres estados: cabe, depende de la estimación y no cabe. El cruce se da como «entre la 28 y la 29», no como un número.
4. **Lo de entrada es un convenio y se dice.** Nacer en 2000 y 30 años por generación. Los dos se pueden mover, y moverlos cambia las fechas pero no el resultado: en las 99 combinaciones del mando la primera generación que no cabe es la 29, y la última que cabe seguro, la 28 (en 84) o la 27 (en 15).
5. **El eje de las cantidades no se mueve.** De 10⁰ a 10¹³, siempre. Así la recta de los puestos es la misma recta se mire lo que se mire, y lo único que cambia al alejarse es cuánto tiempo se ve. Más allá de 10¹³ la recta sale del dibujo y la cifra la da la lectura.
6. **Las fechas, a la decena.** Nadie sabe en qué año cae la generación 29; «hacia 1130» dice lo que se sabe. Lo reciente (menos de 200 años) sí lleva su año.
7. **El mando de la generación va al revés.** Lo antiguo queda a la izquierda en el dibujo, y el mando hace lo mismo (`dir="rtl"`, con sus flechas atendidas a mano para que todos los navegadores hagan igual).
8. **Los sucesos de «Hace cuánto» se leen, no se copian.** `abuelos-partes.js` los toma de los archivos de `tiempo-*` al ensamblar, con sus cuentas, y marca en el eje los 24 que caen dentro. Se rotulan los que caben, por su preferencia de allí. El enlace a «Hace cuánto» lleva a la fecha de la generación elegida, y su dirección la pone el ensamblado.
9. **Las fechas del modelo del mundo solo aparecen al alejarse.** Son de otra clase (un modelo, y muy tentativo) y de otra escala (milenios). Van como dos barras, una por juego de supuestos, con un punto lleno en el antepasado común y uno hueco donde cada cual lo es de todos o de nadie, y una leyenda si cabe.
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
26. **En inglés.** *Places* para los puestos, *draw* para la tirada, BC y AD para las fechas, y *pedigree collapse*, que es el nombre que tiene.
27. **Color.** El acento es un azul (`#5fb3ff`). En el pueblo, azul para los antepasados de una persona, rosa para los de la otra y blanco para los que comparten; en la herencia, un tono por antepasado.

### Cambios respecto al plan

- **Los alcances del pueblo.** El plan hablaba de un alcance corto sin fijarlo. Con uno menor que un décimo del corro, algunos tamaños no llegaban a «todos o nadie» en las 40 generaciones simuladas. Quedaron todo, un quinto y un décimo.
- **«Otra tirada es un hermano», fuera.** En la sala 3 una tirada rehace la herencia entera desde la generación 16, no solo la última meiosis, así que dos tiradas no son dos hermanos. La frase se quitó en vez de complicar el modelo.
- **«Soltar» en lugar de un modo.** El plan separaba «seguir a una persona» de «todos o nadie»; es una sola vista (decisión 13).
- **Trece paradas en vez de unas diez.**
- **El enlace a «Hace cuánto» es uno, no uno por parada.** Lleva siempre a la fecha de la generación elegida.
- **Lo que pierde el móvil tumbado.** En la sala 1, el mando del año de nacimiento por debajo de 1 000 px de ancho y el de los años por generación por debajo de 640; en la sala 2, los rótulos de los mandos, y los modos llevan su nombre corto. Lo demás sigue al alcance con el teclado y con el enlace.
- **El enlace de vuelta desde «Hace cuánto»** es una sola pastilla con la frase entera («Tu árbol, 18 generaciones atrás: 262 144 puestos») en las fichas de la imprenta, la primera pirámide y la escritura. Desde «Todos somos primos» es una línea al final de su ayuda.
- **Un enlace más, desde el 23 de diciembre de 2026.** La ayuda acaba con una línea que lleva a «Cuánto margen tiene una encuesta», otro sorteo con semilla. Es una pastilla, y no un enlace suelto en el texto, para que tenga su zona de toque. Ella enlaza con la herencia de aquí (`#herencia`).

## Qué está contrastado y qué no

Leído el 16 de diciembre de 2026, salvo que se diga otra cosa.

| Qué | Fuente | Cómo se leyó |
| --- | --- | --- |
| Población del mundo hasta 1950, 39 filas | Oficina del Censo de Estados Unidos, «Historical Estimates of World Population» (revisada el 4-12-2025) | Las 39 filas, dos veces: al teclearlas y otra vez, enteras, contra el archivo de datos. Coinciden |
| Población desde 1955, 15 filas, y la de 1950 | Naciones Unidas, *World Population Prospects 2024* | En Our World in Data, no en el archivo de Naciones Unidas |
| 117 020 448 575 nacidos hasta 2022, desde el 190 000 a. C., «semicientífica» | Kaneda y Haub, Population Reference Bureau (2022) | En su página |
| 31,7 años por generación; 28,9 y 34,5 | Tremblay y Vézina, *American Journal of Human Genetics* (2000) | En el artículo |
| 28,12–28,72 y 31,13–31,93 años | Helgason y otros, *American Journal of Human Genetics* (2003) | En el artículo |
| 26,9 ± 3,4 años en 250 000 años | Wang y otros, *Science Advances* (2023) | En el artículo |
| log₂ n; 1,77 · log₂ n; 0,20319 | Chang, *Advances in Applied Probability* (1999) | En una versión de 1998 del artículo y en el resumen de la revista. `chang()` recalcula las constantes |
| 1415 a. C. y 5353 a. C.; 55 d. C. y 2158 a. C.; tope de 55 millones | Rohde, Olson y Chang, *Nature* (2004) | En el artículo, tablas incluidas. Su prueba de un solo nodo con 1 000 personas (10,8 y 20,8 generaciones) cuadra con la simulación de aquí (10,55 y 21,00 en 40 tiradas) |
| 2 257 europeos; millones de antepasados comunes en 1 000 años | Ralph y Coop, *PLoS Biology* (2013) | En el artículo, dos veces. No nombra a Carlomagno ni a ninguna persona |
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
- **A 320 × 568 con el recorrido abierto**, en la parada 10 al dibujo le quedan 159 px de alto. Se lee, pero justo.
- **Sin probar:** dispositivos reales, Firefox, Safari y dedos de verdad. Todo lo táctil se ha probado con dedos emulados en Chromium.

## Cómo ampliar

- **Otro árbol de verdad.** `REAL` admite cualquier árbol con el mismo formato (cada persona con su padre y su madre, hasta la generación `gen`). `ABU.arbol` lo cuenta y la sala lo dibuja; hacen falta sus nombres en los dos archivos de textos y, si el recorrido lo cita, sus cifras.
- **Otro tamaño u otro alcance del pueblo.** Se añaden a `PUEBLO`. La comprobación exige que con cada combinación y la tirada de entrada se llegue a «todos o nadie» dentro de las generaciones simuladas: si no llega, o se alarga `gen` o ese alcance no vale.
- **Poner al día la población.** Las filas de `CENSO` y `ONU`, tal como las da la fuente. Si cambia el cruce con lo de entrada, la comprobación avisa: hay que cambiar `G.def`, la parada del recorrido y los textos que lo citan.
- **Una parada más.** En `RECORRIDO`, con su texto en los dos idiomas. Las cifras que diga tienen que salir del estado que fija, porque la comprobación las recalcula.
- **Un suceso más en el eje.** No se añade aquí: se añade en «Hace cuánto» y aparece solo al ensamblar.
- **Otro idioma.** Un `abuelos-textos.<idioma>.js` con las mismas claves y las mismas cifras; `base-cifras.js` tiene que conocer el idioma.

## Pruebas hechas

- `node abuelos/abuelos-check.js`, sin problemas. Se probó a estropear el código de 21 maneras (un límite, un signo, un texto, un id, la forma del toque) y la comprobación notó las 21.
- Barrido de 13 tamaños por 21 estados en los dos idiomas (546 estados), con las tipografías reales servidas en local y el movimiento reducido: de 320 × 568 a 1 920 × 1 080, con el móvil vertical (390 × 664), cuatro tumbados (de 568 × 320 a 932 × 430) y la escala del 125 %. Ningún error de consola, nada cortado ni fuera de la pantalla; el único caso justo es el de «Límites conocidos».
- 374 comprobaciones de manejo en cada idioma: teclado, ratón, las trece paradas, los diálogos, los enlaces (también los rotos), la memoria (también cuando falla), el cambio de idioma con el estado puesto, el movimiento reducido y los dedos emulados, con arrastre y pellizco.
- El toque junto a los controles, con un dedo de 16 px de radio a 390 × 664 y en las tres salas (11 305 toques). Los controles que lindan con el dibujo son siete, los mismos en las tres: el enlace de idioma, los tres botones de arriba y las tres pestañas. Con el dedo en el fondo, a menos de 8 px de uno de ellos, el navegador corrige el toque y lo lleva a ese control en 414 de 461 casos (el 90 %), a un control vecino en 44 y lo deja en el fondo en 1. Con el dedo encima de un botón o de un enlace llega en 4 306 de 4 309 casos; los otros tres, en el borde de una esquina redondeada, van a su panel. Los cuatro mandos deslizantes responden al toque sin `click`. Los mandos de abajo lindan con su panel, no con el dibujo. Sin medir con el móvil tumbado.
- Los scripts de esas pruebas están fuera del repositorio, en la carpeta compartida del proyecto (`abuelos-pruebas/`), con su `LEEME.md`.

## Ideas pendientes

- Los techos por regiones, si aparece una tabla de población histórica por regiones cuyas condiciones dejen usarla.
- Un segundo árbol de verdad que no sea de reyes, si se encuentra uno bien documentado y publicable.
- Los linajes de una sola rama (el de las madres y el de los padres), que tienen sus propias fechas y serían otra sala o, mejor, otra exposición.
