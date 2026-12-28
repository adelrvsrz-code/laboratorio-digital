# Portada del laboratorio — decisiones y guía

La página de la raíz (`/` y `/en/`): una rejilla con una imagen por exposición. Este archivo recoge por qué está hecha así, cómo se añade una exposición y qué queda sin hacer.

## Objetivo

Que quien llega vea todo lo que hay sin recorrer una lista. La portada anterior ponía una exposición debajo de otra, con su icono y un párrafo, y con trece había que bajar dos pantallas y media en un escritorio y más de cinco en un móvil para ver la última. El autor lo señaló el 22 de diciembre de 2026 y pidió opciones «tipo rejillas» y, «en el futuro incluso», categorías. De tres maquetas (rejilla de iconos, rejilla con imágenes y lista por temas) eligió la rejilla con imágenes.

| Hasta el final de la última de las trece | 1897 × 942 | 1366 × 768 | 390 × 664 |
|---|---|---|---|
| Lista | 2,5 pantallas | 3,0 | 5,1 |
| Rejilla | 1,4 pantallas | 1,7 | 2,3 |
| Rejilla, ya con catorce o con quince | 1,7 pantallas | 2,1 | 2,6 |

## Decisiones

1. **La imagen es la exposición, no un dibujo de ella.** Cada una es una captura de la exposición ensamblada, abierta en una vista concreta y recortada (`portada-imagenes-gen.js`). No hay que dibujar nada nuevo, no puede prometer algo que dentro no esté y se rehace con una orden si la exposición cambia.
2. **Sin rótulos.** La herramienta quita los textos del lienzo antes de capturar. A este tamaño no se leerían, y así la misma imagen vale para los dos idiomas. La excepción es la tabla periódica: los símbolos de los elementos son los mismos en todos y sin ellos no se reconoce.
3. **La vista se elige con un enlace profundo**, el mismo hash que usan las notas, y `EXPOS.<id>.vale` (`notas-data.js`) dice si la exposición lo entiende. Cada recorte y su ventana están en `portada-data.js`: un dibujo de líneas se captura en una ventana pequeña, porque el trazo no encoge con ella y en la rejilla pesa más.
4. **La más reciente, primero y en grande.** La lista antigua iba de la primera a la última, y lo nuevo quedaba al final. En grande va siempre la primera de `LISTA`: no hay que elegir una «destacada».
5. **Una frase corta por exposición**, de 90 caracteres como mucho, que dice qué se hace o qué se encuentra. Los párrafos de la lista antigua no caben en una rejilla. En el móvil, con dos columnas, solo se lee la frase de la más reciente, así que el nombre tiene que bastarse solo.
6. **Imágenes en archivos aparte** (`site/portada/`), no incrustadas. La regla de un único HTML es de las exposiciones; aquí incrustarlas retrasaría el texto y obligaría a bajarlas otra vez a quien cambia de idioma. Pesan 280 KB en total, con quince. Cinco se piden al abrir y las demás llevan `loading="lazy"`; en la práctica Chromium las pide casi todas de entrada, porque la página es corta.
7. **La página se compone al ensamblar.** El nombre de cada exposición, su ruta y su color salen de donde ya estaban (`notas-textos`, `EXPOS`), y el pie es el de las notas. En el navegador no corre nada propio: solo lo de la base (el aviso de idioma, que la portada no tenía, y el del correo de errores) y la redirección de los enlaces antiguos.
8. **No se puede olvidar una exposición.** `portada-check.js` compara la lista con las carpetas del laboratorio y `portada-build.js --sitio`, con lo que hay ensamblado. Antes había que acordarse de añadir la entrada en dos archivos HTML.
9. **Cuatro columnas, luego tres y luego dos.** Tres por debajo de 1 100 px y dos por debajo de 760; las frases se quitan por debajo de 600. La grande ocupa dos columnas y dos filas, y en dos columnas, la primera fila entera.
10. **La cabecera se aprieta por pasos.** El nombre, qué es esto y el otro idioma van en una fila; por debajo de 1 100 px la entrada baja a la suya, y por debajo de 760, también el aviso de idioma. Sin eso, con el aviso puesto la entrada se quedaba en una columna de cinco líneas.
11. **Los iconos no se tiran** (`portada-iconos.js`). Ya no salen en la portada, pero son los de las imágenes que se comparten en redes, donde el icono grande funciona mejor que una captura.
12. **La imagen para compartir de la portada es una muestra de la rejilla** (`MUESTRA`, ocho imágenes), no todas. Así no hay que rehacerla con cada exposición nueva.
13. **`decoding="async"` no se usa.** Con él la imagen grande podía quedarse sin pintar un momento en la primera carga.
14. **El color de cada exposición** (`--tint`) solo se ve al pasar por encima o al llegar con el teclado, en el borde de su imagen, y en el rótulo de la más reciente. Quince colores a la vez, al lado de quince imágenes, serían ruido.
15. **La imagen grande puede llevar margen** (`margen`, en `portada-data.js`). Su hueco no tiene siempre la proporción de la imagen y la recorta: por arriba y por abajo en dos columnas, y por los lados en tres y en cuatro, según los renglones que ocupen los textos de las fichas vecinas (`CORTE` dice cuánto, medido). A una imagen que llena su marco no se le nota. A la de Relativa a qué, sí: sus dos cajas llegan casi al borde de la ventana y, en un escritorio y en español, a la primera le faltaba un lado. Con margen, la herramienta pone la captura más pequeña y centrada sobre su propio fondo, que tiene que ser liso, y se para si queda dibujo en lo que el hueco puede recortar. No se ha tocado la rejilla: que la imagen grande llene su hueco es lo que les conviene a las demás.

## El enlace desde las exposiciones

Hasta el 22 de diciembre de 2026 ninguna de las 26 páginas de exposición enlazaba con la portada: quien llegaba a una desde una red social no veía que hay más. Las notas sí la enlazaban.

- **«Más exposiciones», al lado del enlace de idioma.** Dice lo que hay al otro lado; el nombre del laboratorio, a quien no lo conoce, no le dice nada. Va en una línea que ya existía, así que no le quita sitio al dibujo.
- **Lo pone el ensamblado** (`enlaceIdioma()` en `base-sitio.js`, dentro del marcador `{{IDIOMA}}`): ninguna plantilla ha cambiado y una exposición nueva lo lleva sin hacer nada.
- **No lleva el hash**, a diferencia del de idioma: en la raíz, un hash redirige a Órdenes de magnitud.
- **Con el aviso de idioma a la vista**, va detrás de él, fuera del recuadro. Por debajo de 760 px de ancho no caben los dos y espera a que el aviso se cierre.
- **Donde no cabe en la línea, baja a otra.** Pasa en Órdenes de magnitud en español a 340 px de ancho o menos, y en El espectro a 320 px y, en español, también a 340 y a 375 × 548: la cabecera crece entre 13 y 25 px. El espectro la mide y ajusta el dibujo; en Órdenes de magnitud va por encima de él.
- **`base-sitio.js --sitio` lo exige.** Una página del sitio que no enlace con la portada de su idioma para el despliegue.
- **Con el móvil tumbado no sale en doce de las quince**, que en pantallas bajas esconden el título y todo lo que lleva debajo, también el enlace de idioma.

## Añadir una exposición

1. En `portada-data.js`, una entrada la primera de `LISTA`, con su vista, su ventana, su `recorte` (16 : 10) y su `grande` (1280 : 940). La que era la primera pierde su `grande`. En la rejilla, el hueco de la grande no siempre tiene esa proporción: en dos columnas se le recorta por arriba y por abajo, y en tres y en cuatro, por los lados (`CORTE`). Lo que haya que ver sin falta va en el centro; si el dibujo llega hasta el borde y no se puede enseñar cortado, la entrada lleva `margen` (decisión 15).
2. Su frase en `portada-textos.es.js` y en `portada-textos.en.js`. Si lleva una cifra, de dónde sale va en `CIFRAS` de `portada-check.js`.
3. Su icono en `portada-iconos.js`, para las imágenes de redes.
4. Ensamblar las exposiciones en `_site` y lanzar `node portada/portada-imagenes-gen.js _site`. Sin ids, rehace todas y borra la grande que ya no se usa.
5. `node portada/portada-check.js` dice qué falta. La exposición tiene que estar ya en `EXPOS` (`notas-data.js`) y con su nombre en `T.expos` (`notas-textos.<idioma>.js`).

Para verla en local: `node portada/portada-build.js` deja `dist/portada.html` y `dist/home.html`, enlazadas con las exposiciones de `dist/`.

## Temas, más adelante

El autor quiere poder agrupar por categorías más adelante. Con quince no hace falta: los grupos serían de dos a cuatro. La propuesta es un filtro encima de la misma rejilla cuando vuelva a hacerse larga; en la maqueta con veintidós, donde se probó, la última quedaba a 2,7 pantallas en un escritorio (1366 × 820) y a 3,7 en un móvil. Reparto propuesto, sin confirmar:

| Tema | Exposiciones |
|---|---|
| Universo | Órdenes de magnitud, Dónde se forjó cada elemento |
| Cielo y Tierra | La misma Luna, Por qué el cielo es azul, El mapa que miente, Cuánto tarda en irse el CO₂, Dos mareas al día, Relativa a qué |
| Luz y sonido | El espectro, Suma de ondas, Por qué doce notas |
| Tiempo | Hace cuánto, Mientras tanto, El reloj que adelanta, El gemelo que vuelve más joven |
| Vida y gente | Todos somos primos, El árbol que no cabe, El censo de tu cuerpo, Cuánto margen tiene una encuesta |

Lo que hay que saber para hacerlo: cada entrada de `LISTA` llevaría su tema, y los nombres irían en los textos. El filtro no puede guardarse en el hash de la raíz, que redirige a Órdenes de magnitud (`…/#tierra`, de cuando era la única exposición); tendría que ir en la consulta (`?tema=…`). Y al filtrar, la primera de lo que queda pasa a ser la grande o se quita el hueco grande: solo la más reciente tiene imagen de ese tamaño.

## Límites conocidos

- **No se ha probado en dispositivos reales, ni en Firefox ni en Safari.** Solo en Chromium sin cabeza.
- **Que las imágenes inviten más que los iconos no está medido.** Es criterio de diseño; la analítica no distingue desde qué ficha se entra.
- **Algunas imágenes dicen poco sin su nombre**, sobre todo la de El reloj que adelanta, la de El espectro y la de Hace cuánto. Son dibujos abstractos; de cada una se eligió la vista que mejor se reconoce.
- **Las de Órdenes de magnitud y Todos somos primos llevan ilustraciones generadas** (Saturno, y las cuatro figuras del árbol). Lo dicen la ficha y la ayuda de cada exposición, y `LICENSE-CONTENIDOS.md`; la portada, no.
- **Las imágenes no se rehacen solas** si una exposición cambia de aspecto, y nada avisa: hay que acordarse de lanzar la herramienta.
- **`CORTE` es una medida de hoy.** Lo que el hueco grande le quita a su imagen por los lados depende de los textos de las fichas que tiene al lado, que cambian con cada exposición nueva. Va con holgura (un 8 % donde se midió un 6,5 %), pero ninguna comprobación lo vuelve a medir: se repite con `hueco-grande.js` al añadir una exposición cuya imagen lleve margen.
- **El bloque de notas enseña solo los títulos** de las tres más recientes. Antes llevaba también la entrada de cada una.
- **Tiene menos texto que un buscador pueda leer**: 286 palabras en español, y la lista llevaba 769, porque cada exposición tenía su párrafo. No se sabe si influye en cómo se encuentra el sitio; las consultas que llegan a la portada se ven en Search Console. Si hiciera falta, los párrafos tienen mejor sitio en las propias exposiciones, que apenas tienen texto.
- La portada y las notas definen los mismos tokens por separado; no hay todavía una hoja de estilos de la base.

## Pruebas hechas

Todas el 22 de diciembre de 2026, en Chromium sin cabeza, con las tipografías reales servidas en local.

- `node portada/portada-check.js`: 780 comprobaciones, sin problemas; con la decimocuarta exposición, 833, y con la decimoquinta, 902.
- **La comprobación, probada.** Con los datos, los textos, la plantilla, el código y las imágenes estropeados a propósito de 81 maneras, una cada vez, se entera de las 81. La primera vez no vio una: «colored» en la versión inglesa, que no estaba en su lista de grafías americanas. Y al ensamblar el sitio se para si falta una exposición, si hay una que la rejilla no enseña o si falta una de las dos portadas.
- **Barrido** de 41 anchos, de 280 a 2 560 px, en los dos idiomas y con y sin el aviso: nada cortado, pisado ni fuera de la página.
- **Manejo** en los dos idiomas (94 pruebas): cada ficha abre la exposición que dice, en su idioma; todo se alcanza con el tabulador en el orden en que se lee, con el foco a la vista; el aviso de idioma sale, se cierra y no vuelve; los enlaces antiguos a la raíz siguen llegando a Órdenes de magnitud; sin JavaScript no falta nada; ninguna imagen mueve la página al cargar.
- **El enlace desde las exposiciones**, en las 26 páginas: con el ratón, con el teclado, con un dedo emulado, con el aviso puesto y después de cerrarlo (364 pruebas). Y comparadas con las de antes a 18 tamaños, con y sin aviso: de 936 combinaciones cambian seis, las que se dicen arriba, y en todas las que se ve se puede pulsar. Así salió que en El espectro la tecla Intro no seguía ningún enlace de la cabecera, tampoco el de idioma: abría la ficha. Está arreglado.
- **Con la decimocuarta exposición**, cinco tamaños en los dos idiomas (de 320 a 1 897 px de ancho): nada fuera de la página, ningún «₂» sin subíndice y ningún error de consola. El barrido entero y las pruebas de manejo no se han repetido: la plantilla y el código son los mismos.
- **Con la decimoquinta**, el 23 de diciembre de 2026, cuatro tamaños en español y dos en inglés (de 390 a 1 897 px de ancho), mirados uno a uno, y el paseo de la portada a la exposición, a su nota y vuelta, en los dos idiomas y en tamaño de escritorio y de móvil. Lo demás tampoco se ha repetido.
- **Con la decimoséptima**, el mismo día, cuatro tamaños (1366 × 768 y 390 × 664 en español, 820 × 900 y 390 × 664 en inglés): la imagen grande, su nombre y su frase se ven enteros sin bajar en los cuatro. En las imágenes para compartir, una palabra larga («Mediterranean») se metía en el icono: `base-compartir-gen.js` mide ahora también el ancho del título.
- **Con la decimoctava**, el mismo día, cinco tamaños (1366 × 768, 390 × 664 y 1897 × 942 en español, 820 × 900 y 390 × 664 en inglés): ninguna imagen sin cargar, nada fuera de la página y ningún error de consola. Y de la ficha a la exposición, a su nota y vuelta, en los dos idiomas, con ratón y con dedo.
- **Con la decimonovena**, el 28 de diciembre de 2026: la imagen grande, medida cada 2 px de ancho, de 300 a 2 600 px, y en los dos idiomas (2 302 medidas, `hueco-grande.js`). Su hueco le recorta hasta 84 px de 1280 por cada lado y 70 de 940 por arriba y por abajo, y al dibujo le quedan siempre 17 px de pantalla o más hasta el borde. Antes del margen, a la primera caja le faltaba el lado izquierdo en un escritorio y en español. Cinco tamaños mirados uno a uno (1366 × 768, 1224 × 800 y 390 × 664 en español, 1366 × 768 y 768 × 1024 en inglés). Lo nuevo de la herramienta y de la comprobación, estropeado a propósito de siete maneras: se enteran de las siete. El barrido entero y las pruebas de manejo no se han repetido: la plantilla y los estilos son los mismos.
- Los scripts están fuera del repositorio, en la carpeta compartida del proyecto (`portada/pruebas/`).
