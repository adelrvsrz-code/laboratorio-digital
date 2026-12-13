# Órdenes de magnitud — notas de la exposición

Zoom continuo de 10⁻³⁵ a 10²⁷ metros con 106 objetos dibujados a escala entre sí: 63 con una ilustración y 43 con su icono. Un HTML autocontenido por idioma (1,65 MB cada uno y 1,2 MB por la red; sin las ilustraciones serían 168 KB) generado a partir de los archivos `escalas-*` y de la base compartida (`base/`):

| Idioma | En local | Publicado |
|---|---|---|
| Español (original) | `dist/ordenes-de-magnitud.html` | <https://escalario.com/ordenes-de-magnitud/> |
| Inglés | `dist/orders-of-magnitude.html` | <https://escalario.com/en/orders-of-magnitude/> |

## Modelo de datos (`escalas-data.js`)

El catálogo no lleva texto: solo lo que vale en cualquier idioma. Cada objeto es una línea del array `OBJECTS`:

```js
{ id: 'luna', s: 3.474e6, c: 'ast', i: ['planet', { c1: '#e5e7eb', c2: '#4b5563', craters: 9, seed: 3 }] }
```

| Campo | Significado |
|---|---|
| `id` | único, minúsculas y guiones; es el enlace profundo (`#luna`) y la clave de sus textos. No se traduce |
| `s` | tamaño en metros; es lo que define el orden y la escala en pantalla |
| `c` | categoría: `fis`, `qui`, `bio`, `hum`, `geo`, `ast`, `cos` (colores en `CATS`) |
| `k` | opcional: `'d'` distancia, `'w'` longitud de onda (cambia la frase de la luz y desactiva la comparación de volumen) |
| `i` | icono: `[nombre, opciones]` (ver abajo) |

El array no necesita estar ordenado: la aplicación ordena por `s` al arrancar. Dos objetos con tamaños casi iguales (Manhattan y Fobos) son intencionados y muestran lo útil que es la comparación.

`REALMS` son los once reinos, de menor a mayor: `[límite superior en log10(metros), id, tinte]`.

## Textos (`escalas-textos.<idioma>.js`)

Todo lo que se lee está en un archivo por idioma, con las mismas claves en todos: `escalas-textos.es.js`, que es el original, y `escalas-textos.en.js`, que es su adaptación al inglés (no una traducción palabra por palabra). Cada uno define un objeto `T`:

| Parte | Contenido |
|---|---|
| `lang` | código del idioma; decide también el formato de los números (`base/base-fmt.js`) |
| `ui` | textos fijos: los de la plantilla (marcador `{{t:clave}}`) y los que pide la lógica (`T.ui['clave']`) |
| `f` | frases con datos dentro, como funciones: `luzTarda(tiempo, k)`, `igual(a, b)`, `mayorVol(veces, volumen)`… |
| `cats` | nombre de cada categoría |
| `realms` | nombre y subtítulo de cada reino, por su `id` |
| `obj` | los textos de cada objeto, por su `id` |

```js
'luna': { n: 'Luna', sub: 'diámetro', d: 'Nuestro satélite: 3 474 kilómetros, algo más de la cuarta parte de la Tierra. Se aleja de nosotros 3,8 centímetros cada año.' },
```

| Campo | Significado |
|---|---|
| `n` | nombre tal como se muestra (sin artículo) |
| `sub` | qué mide el tamaño: «diámetro», «longitud», «altura», «distancia media», «cota superior», «longitud de onda»… |
| `d` | descripción propia, una o dos frases, con el dato más memorable |
| `lab` | solo si el icono lleva un rótulo que se traduce (hoy, «1 año» en el año luz) |
| `img` | solo en objetos con imagen, cuando hay algo que decir de ella: qué es (un modelo, una reconstrucción, algo imaginado) y en qué se aparta del objeto de verdad. La ficha la enseña bajo la descripción |

Añadir un objeto = una línea en `escalas-data.js` y otra en cada archivo de textos, con el mismo `id`; después, `node escalas-check.js` y `node escalas-build.js`. Con eso sale con su icono; para darle una imagen, ver «Imágenes». La comprobación falla si a un idioma le falta un objeto, un campo o una clave, si la plantilla o la lógica piden un texto que no existe, si queda texto dentro del catálogo o si un texto traducido no dice las mismas cifras que el original.

Añadir un texto de interfaz = una clave nueva en `ui` de cada idioma y su marcador en la plantilla. Si la frase lleva datos, va en `f` como función: el orden de las palabras cambia de un idioma a otro y no se puede montar a trozos.

Los números calculados no se escriben en los textos: los da la base en el formato del idioma. Las cifras que van dentro de una descripción sí se escriben a mano, con las convenciones del README: en español, «13 800 millones» y «3,8»; en inglés, «13.8 billion» y «3.8». Los miles se teclean con un espacio normal; al cargar, `prose` lo convierte en espacio fino sin salto para que la cifra no se parta entre dos líneas.

Cada texto debe decir las mismas cifras en todos los idiomas. `escalas-check.js` las extrae con `base/base-cifras.js`, que entiende el formato y la escala de cada idioma (20 000 billones = 20 quadrillion = 2 × 10¹⁶), los números con letra corrientes y las cantidades vagas («decenas de miles de millones» = «tens of billions»), y falla si no coinciden. Si una frase no admite una redacción paralela, se reescribe hasta que la admita.

## Idiomas

- **Rutas.** El español conserva la suya (`/ordenes-de-magnitud/`); el inglés va en `/en/orders-of-magnitude/`. Los `id` no se traducen: `#tierra` abre la Tierra en las dos versiones.
- **Ensamblado.** `node escalas-build.js` deja los dos HTML en `dist/`, enlazados entre sí; `--sitio <dir>` los pone en su ruta pública con dirección canónica y `hreflang` (inglés como `x-default`), que es lo que usa el despliegue; `--suelto [dir]` los ensambla sin enlace de idioma, para publicarlos como artefacto de prueba.
- **Enlace y aviso.** Bajo el subtítulo hay un enlace discreto a la otra versión («English», «Español») que conserva el hash, así que lleva a la misma ficha. No se redirige a nadie: si el idioma preferido del visitante no es el de la página, ese mismo enlace se muestra como aviso («Also available in English», «También en español») y se puede cerrar. Idioma preferido: el último elegido (`localStorage`, clave `lab:idioma`, común a todo el laboratorio) y, si no hay, español para quien lo declara en el navegador en cualquier posición (también catalán, gallego o euskera) e inglés para los demás. El mecanismo es de la base (`base-idioma.js`, `base-idioma.css`).
- **Añadir un idioma.** Un `escalas-textos.<idioma>.js` con las mismas claves; su configuración regional en `base-fmt.js` y sus casos en `base-check.js`; sus tablas de números en `base-cifras.js`; su nombre y sus textos de aviso en `base-build.js`; y su nombre de archivo y su ruta en `escalas-build.js`. Solo idiomas que el autor pueda revisar.
- **Convenciones del inglés.** Ortografía británica (metre, colour, centre, haemoglobin, caesium), punto decimal, miles con espacio fino como en español y escala corta. *Football* es el balón y *football pitch* el campo, como en el inglés británico.

## Iconos (`escalas-icons.js`)

Generadores que devuelven un SVG en un cuadro de 100×100 unidades. **El cuadro completo representa el tamaño `s`**: un objeto de 27 m de longitud debe ocupar los 100 de ancho. Lo que sobresale del cuadro (anillos, resplandores, flagelos) es decorativo y se dibuja gracias a un `viewBox` ampliado al rasterizar (`-60 -60 220 220`).

Tipos reutilizables con opciones: `planet` (gradiente, bandas, manchas, cráteres, anillo, casquete, `extra` con SVG libre), `star`, `blackhole`, `galaxy`, `irregular`, `nebula`, `atom`, `nucleus`, `molecule`, `cage`, `wave`, `particle`, `distance`, `beam`, `asteroid`, `image`. El resto son dibujos únicos (`whale`, `eiffel`, `tardigrade`…).

El icono de una estrella es además el resplandor de su imagen: `ICON.glow(spec)` da el degradado que la exposición pinta debajo (ver «Imágenes»).

El tipo `image` (`i: ['image', { src: 'data:image/webp;base64,…', round: true, fit: 'slice' }]`) mete una imagen dentro del SVG del icono. Sigue en el código y no lo usa ningún objeto. Las ilustraciones no van por ahí: un SVG con una imagen dentro, pintado después en el canvas, es justo el caso de un fallo que WebKit tiene abierto ([bug 39059](https://bugs.webkit.org/show_bug.cgi?id=39059)), por el que puede no dibujarla, y el cuadro ampliado del icono cortaría los anillos de Saturno a su tamaño.

## Imágenes (`escalas-imagenes*`)

63 objetos tienen, además de su icono, una ilustración. Las generó el autor con ChatGPT a partir de los prompts de `escalas-IMAGENES.md`, y cada una se revisó contra lo que se sabe del objeto; esa guía dice también qué 43 objetos se quedan con su icono y por qué. El icono no desaparece: se ve si la imagen tarda en llegar y es lo que queda si el navegador no abre el formato.

| Archivo | Qué es |
|---|---|
| `escalas-imagenes/<id>.avif` | La imagen de un objeto: recortada, sin fondo y con el cuadro (lo que mide el catálogo) a 512 px. AVIF de calidad 50; los siete objetos difusos, sin canal alfa y sobre negro. Las 63 suman 1,11 MB: 18,1 KB de media |
| `escalas-imagenes.js` | `IMAGENES`, una fila por imagen: `r`, el rectángulo que ocupa en unidades del icono; `px`, su tamaño en píxeles, y `brillo` en las que rehacen la transparencia al cargarse. Lo escribe la herramienta: no se edita a mano |
| `escalas-imagenes-tabla.json` | Lo que la herramienta necesita saber de cada original: de qué lote es, cuánto mide, su estilo, si tiene huecos, dónde está su cuadro y si se encoge o se voltea. Esto es lo que se edita |
| `escalas-imagenes-gen.py` | La herramienta de desarrollo: quita el fondo, recorta, pone el cuadro a 512 px, codifica y escribe los dos primeros. Su cabecera explica cada campo de la tabla y las reglas del recorte |

- **El cuadro.** Como en un icono, de 0 a 100 es lo que mide el catálogo y lo demás sobresale. El rectángulo de Saturno va de −60 a 161 de ancho, porque `s` es el diámetro del globo; el del cabello mide 184 de alto, porque `s` es su grosor. En la tabla, `cuadro` vale `'ancho'`, `'alto'` o `'media'` cuando es el recorte entero, medido por su ancho, por su alto o por la media de los dos (un disco), y tres números (centro y lado, en píxeles del original) cuando se midió sobre la imagen: el globo de Saturno, el cuerpo del ácaro sin los pelos, la envoltura del coronavirus sin las espículas o hasta dónde llega una nebulosa. Cómo se midió cada uno está en la guía, lote a lote.
- **Los originales no están en el repositorio.** Son los PNG que devolvió el generador (63 archivos de unos 1254 px, 99 MB), con el `id` por nombre. Los guarda el autor, y hay copia en los archivos del proyecto, en `escalas-imagenes/originales/`. La herramienta comprueba que cada uno mide lo que dice la tabla y, si no, se para: no es el mismo archivo.
- **Cambiar una imagen o añadir otra.** Dejar el original como `<id>.png` en la carpeta de originales, escribir o corregir su fila en la tabla y ejecutar `python3 escalas-imagenes-gen.py <carpeta de originales> <id>`, que hace esa imagen y su fila y deja las demás como estaban (con `--png <carpeta>` guarda además el recorte, para mirarlo). Después, `node escalas-check.js` y `node escalas-build.js`. Si de la imagen hay algo que decir, una nota `img` en cada archivo de textos. Para quitarle la imagen a un objeto: borrar su fila de la tabla y su archivo, y ejecutar la herramienta con cualquier otro `id`, que reescribe `escalas-imagenes.js` sin ella.
- **Qué necesita la herramienta.** Python 3 con numpy y Pillow 11.3 o posterior, que es el primero que escribe AVIF tal como se instala (el 11.2 lo hacía solo si se compilaba con libavif; notas de versión de Pillow, consultadas el 13-12-2026). Nada más en el laboratorio lo necesita: las imágenes reducidas están en el repositorio y el ensamblado solo las lee. Es la única herramienta que no es de Node: codificar AVIF desde Node pediría una dependencia, y el canvas de Chromium no lo escribe (probado).
- **Qué dice cada ficha.** Con la imagen a la vista, la ficha lleva una línea bajo la descripción. Si el objeto no tiene nota, es la frase común «Ilustración generada con IA; no es una fotografía.» (`ficha.imagen`); si la tiene, «Imagen generada con IA.» (`ficha.generada`) y, detrás, su nota `img`. Tienen nota 23: los modelos y las reconstrucciones (el ADN, la hemoglobina, el anticuerpo, el transistor, el ribosoma, los dos virus, el bacteriófago, la mitocondria, la bacteria y el tiranosaurio), el Monte Olimpo, las siete estrellas, la nebulosa de Orión, la Vía Láctea, el cúmulo de Virgo y el universo observable. La ayuda dice lo mismo de todas a la vez (`ayuda.imagenes`).
- **Qué comprueba `escalas-check.js`.** Que cada fila tiene su objeto en el catálogo, su fila en la tabla y su archivo; que el archivo es AVIF, mide lo que dice la fila y tiene el cuadro a 512 px; que lleva canal alfa, salvo los de `brillo`; que ninguna pesa más de 45 KB ni la media pasa de 25; que no sobra ningún archivo; que las imágenes de estrella están centradas en su cuadro, porque el resplandor se pinta ahí, y que las notas `img` son de objetos con imagen y dicen las mismas cifras en los dos idiomas. Además lista las que sobresalen de su cuadro más de un 25 % del lado, que hoy son siete: Saturno, la bacteria, el Everest, el cabello, el bacteriófago, el ADN y el ácaro.

## Cómo funciona la aplicación (`escalas-app.js`)

- **Escala.** El estado es `logS = log10(metros por píxel)`. El objeto «focal» es el que mide `fpx` píxeles (42 % de la altura de la ventana). `logFor(o)` devuelve el `logS` que centra un objeto.
- **Distribución «estantería».** Los objetos se ordenan por tamaño y se colocan de izquierda a derecha, cada uno en una ranura de ancho `clamp(d, 22, 1.15·H)` más un hueco; si su imagen sobresale del cuadro por los lados (los anillos de Saturno, los flagelos de la bacteria, las laderas del Everest), la ranura crece por ese lado lo que sobresalga, y así no pisa a sus vecinos. La cámara se centra en el rango continuo del objeto focal. Los tamaños en pantalla son siempre proporcionales a los reales; las posiciones horizontales no (evitan solapes y huecos vacíos). Los objetos mayores que la pantalla se dibujan como siluetas tenues («fantasmas») y los menores de 11 px como puntos de color con tooltip.
- **Dibujo.** Todo lo que se mueve va en un único `canvas`: estrellas con paralaje y los objetos. Cada icono SVG se convierte una vez en imagen (data URI) y se rasteriza bajo demanda en mapas de bits de tamaño potencia de dos (32–2048 px), con una cola de una rasterización grande por fotograma y una caché con tope de 96 MB. Mientras no existe el mapa, se pinta un disco tenue del color de la categoría.
- **Imágenes.** El build las pone al final del HTML, cada una en su `<script>`, que se la entrega a la exposición con `FOTO(id, base64)`: la página arranca sin esperarlas y cada objeto pasa a su imagen cuando llega. Van ordenadas por cercanía a la escala humana, que es donde se empieza. Se decodifican de una en una y solo cuando hacen falta (el visor, al ir a dibujarlas; la ficha, el buscador y el comparador, al enseñarlas). Se pintan en el canvas directamente, sin pasar por un SVG, y sus mapas reducidos van por la misma cola y la misma caché que los de los iconos, con el rectángulo que ocupa cada uno; el mayor es la imagen a su tamaño, que no se amplía al guardarla. La imagen aparece con un fundido de 0,4 s sobre lo que hubiera, el icono o el disco de espera (sin fundido con `prefers-reduced-motion`). Si no se puede abrir, el objeto se queda con su icono.
- **Lo que una imagen lleva de más.** Una estrella, debajo, el resplandor de su icono (el mismo degradado, sin los rayos). Un objeto difuso (nebulosas, galaxias, el universo) llega sin canal alfa y su transparencia se rehace del brillo, con la misma cuenta con la que la herramienta la quitó; además pierde el disco del halo del foco, que detrás de una nebulosa se transparentaba.
- **Etiquetas y HUD** son DOM: 106 elementos `.lbl` reposicionados por transform, el panel de ficha, la regla logarítmica (SVG estático con el marcador movido por transform), la lectura de escala y los diálogos. El rótulo de un objeto con imagen va debajo de la imagen, no de su cuadro; cuando no cabe debajo (el cabello, el ADN, casi todo en un móvil tumbado) se pinta encima con una sombra más densa (`.lbl.sobre`).
- **Ficha, buscador y comparador** enseñan la imagen entera encajada en el hueco del icono, no su cuadro: así el Everest o Saturno no se salen. En el comparador cuenta todo lo que ocupa cada imagen y el tamaño sale de medir el hueco con los nombres puestos. Pulsar sobre lo que sobresale del cuadro (un anillo, la punta del cabello) también abre la ficha.
- **Entrada.** Rueda y trackpad, arrastre horizontal, pellizco, teclado (flechas, +/−, Inicio/Fin, espacio, /, r, c, ?), regla arrastrable, puntos de la regla, buscador, filtros, comparador, recorrido automático con pausa en cada objeto.
- **Formato.** Viene de la base compartida (`base/base-fmt.js`), en el idioma del archivo de textos: `fmtLen` elige la unidad legible (am, fm, pm, nm, µm, mm, cm, m, km, millones de km, UA, años luz); `sci` da la notación científica con superíndices; `fmtTime` el tiempo que tarda la luz; `fmtCount`, `fmtTimes` y `fmtMult` las comparaciones con la escala del idioma (larga en español, corta en inglés). Ante una palabra de escala la cifra lleva como mucho tres significativas, y en español no se mezcla cifra con «mil»: «93 000 millones de años luz», «120 000 billones». `escalas-app.js` no contiene texto visible.
- **Lectura en pantallas estrechas.** Hasta 760 px de ancho el pie va en dos filas: arriba, el reino y los botones de zoom; abajo, la notación científica y la lectura de escala a todo el ancho. La lectura y la cifra de la ficha reciben una clase según su longitud (`m`, `l`) que reduce el cuerpo, y pueden partirse en dos líneas equilibradas; así ninguna se corta.
- **Reinos.** Once tramos de `log10(tamaño focal)` con nombre, subtítulo y tinte (`--tint`), que colorean la marca de agua y los acentos. Los tramos y los tintes están en `REALMS` (`escalas-data.js`); los nombres, en los textos.
- **Ensamblado.** `node escalas-build.js` (ver «Idiomas»). El build inserta los archivos y resuelve en la plantilla el idioma, los textos fijos, las direcciones de las otras versiones y el enlace de cambio de idioma. Las imágenes las monta el propio `escalas-build.js` y se las pasa a la base como una función (marcador `{{FOTOS}}`).

## Decisiones y motivos

- Canvas en lugar de SVG en DOM para los objetos: la primera versión usaba un elemento por objeto con `will-change`, filtro de resplandor y `backdrop-filter`; en el visor de artefactos de Claude aparecían mosaicos sin pintar. Con canvas y mapas de bits pre-rasterizados se mantiene a 60 fps y no hay capas que puedan quedarse a medias.
- Estantería en lugar de posiciones logarítmicas puras: con posiciones proporcionales al logaritmo del tamaño, los objetos de tamaño parecido (Júpiter y Saturno) se solapaban y las regiones vacías (del núcleo al átomo) dejaban la pantalla en blanco. La regla inferior sí es logarítmica y conserva la sensación de distancia.
- Un tamaño «focal» fijo del 42 % de la altura: deja ver el objeto siguiente como fantasma y dos o tres anteriores enteros.
- Fuentes Syne + Instrument Sans: una pareja con carácter y sin las tipografías de siempre; si las fuentes no cargan, el sistema de respaldo es suficiente.
- Sin modo claro real: una escena espacial es oscura por naturaleza; los tokens existen para cumplir con el visor y poder aclarar los paneles si hiciera falta.
- Textos fuera del catálogo y de la lógica, en un archivo por idioma. Es el primer paso del plan bilingüe (español original, inglés después). Con los dos idiomas en la misma línea del catálogo cada HTML cargaría con los dos; con un archivo por idioma el build elige uno y el resultado sigue siendo un único archivo en un único idioma. La contrapartida es que un objeto ya no es una sola línea: lo vigila `escalas-check.js`.
- El build resuelve los textos de la plantilla en lugar de rellenarlos al arrancar: el título, la descripción y el atributo `lang` quedan escritos en el HTML, que es lo que leen los buscadores y las vistas previas de enlaces, y no hay parpadeo de textos al cargar.
- Frases como funciones y formato en la base. Montar frases a trozos fija el orden de las palabras del español; y la escala larga o corta (billón frente a *billion*) no es un texto que se traduce sino una regla de formato, así que vive con los separadores y las unidades en `base-fmt.js` y se comprueba con casos en los dos idiomas (`base-check.js`).
- Inglés como adaptación con las mismas cifras, no como traducción literal. El riesgo de traducir una exposición sobre órdenes de magnitud está en la escala: «billones» no es *billions*. Por eso la regla no es de estilo sino de comprobación: cada par de textos debe dar las mismas cifras, y se probó además en el navegador, ficha por ficha (1 590 textos calculados y escritos, iguales en los dos idiomas).
- Aviso en lugar de redirección. Google desaconseja redirigir por el idioma del navegador porque puede dejar versiones sin ver a visitantes y buscadores, y aquí el riesgo sería perder de los resultados el original en español. Además, mucha gente lee español con el navegador en inglés, y un enlace compartido debe abrir lo que se envió. Por eso basta con que el navegador declare español en cualquier posición para no avisar.
- Un HTML por idioma generado en el build, no un selector en caliente: cada archivo sigue siendo único y autocontenido, y lleva su `lang`, su título y su descripción, que es lo que leen buscadores y vistas previas.
- «93 000 millones», no «93 mil millones». La Ortografía de la RAE solo admite mezclar cifra y palabra con sustantivos como millón o billón, no con «mil»; las descripciones ya lo hacían así y las cifras calculadas no. De paso, ante una palabra de escala la cifra se limita a tres significativas («120 000 billones» en vez de «120 208»): los tamaños del catálogo no dan para más.
- Miles sin salto al cargar, no en las fuentes. Un espacio fino sin salto escrito en el archivo es invisible y se pierde con facilidad; se teclea un espacio normal y `prose` lo convierte.
- Pie en dos filas en móvil. Con el reino, los botones y la lectura en una sola fila no cabían cifras como «12 742 km» a 390 px y la lectura se salía de la pantalla. Probado a 320, 360, 390, 414 y 430 px con los 106 objetos en los dos idiomas.
- La separación de textos se hizo sin cambio visible y se comprobó contra la versión anterior en el navegador: textos fijos, las 106 fichas, el buscador, 639 pares del comparador y 27 capturas idénticas píxel a píxel (escritorio, móvil y escritorio a escala 125 %), además de 750 000 valores de los formateadores. La única diferencia es un fallo corregido: con la cifra 1 se leía «1 millones» (Mitocondria ÷ Radiación gamma, o la lectura de escala al pasar por «1 millones de km»); ahora, «1 millón», «mil millones», «1 billón».
- Dos correcciones de contenido salidas de la adaptación al inglés. Los rayos X no «rebotan» en los huesos: los huesos los absorben más que el tejido blando, y eso es lo que se ve en una radiografía. Y los 59 días de Mercurio son lo que tarda en girar sobre sí mismo (1 407,6 h de rotación sidérea), no lo que dura allí un día: de un amanecer al siguiente pasan 176 (4 222,6 h); las dos cifras, de la ficha de Mercurio del NSSDC de la NASA. La ficha dice ahora que tarda 59 días en dar una vuelta sobre sí mismo, que es lo que significaba el 59. Mercurio se cambió en los dos idiomas; los rayos X, solo en español, porque el inglés ya decía *are stopped by bone*.
- **Ilustraciones en 63 objetos** (diciembre de 2026). El autor las generó con ChatGPT en diez lotes y eligió el estilo (realista, con volumen) y el formato; qué se pidió, qué salió y qué se repitió está en `escalas-IMAGENES.md`. Lo que sigue son las decisiones de la integración.
- AVIF, elegido por el autor frente a WebP con las 63 medidas: 1,11 MB frente a 1,52, un 27 % menos, con una fidelidad parecida. Lo abren Chrome desde 2020 (versión 85), Safari y Firefox desde 2023 (16.4 y 113) y Edge desde enero de 2024 (121), según web-features, consultado el 13-12-2026; un navegador anterior se queda con los iconos, que es como estaba la exposición.
- Las imágenes van al final del HTML, cada una en su `<script>`. Dentro del catálogo, la página no arrancaría hasta haber bajado 1,2 MB; en archivos aparte dejaría de ser un único HTML. Así arranca en cuanto llega el código, como antes, y se puede usar mientras llega el resto: servida a 150 KB/s, a los 1,2 s la página responde y a los 1,8 s las imágenes de la escala humana ya están; el archivo entero tarda 12 s, y quien entra por un enlace a un objeto lejano ve su icono hasta que le llega la imagen.
- Durante los primeros 0,6 s, un objeto que espera imagen enseña el disco de espera y no su icono. Abierta desde el disco, las imágenes llegan en ese rato (medido), y con una conexión rápida deberían: son 1,2 MB. Sin la espera, el icono se veía un instante antes de cambiar. Pasado ese tiempo, lo que no haya llegado enseña el icono. En la ficha, el buscador y el comparador el hueco se queda vacío mientras una imagen que ya ha llegado se decodifica.
- El cuadro a 512 px. Es lo que se midió y se acordó para el peso. En foco la imagen se ve a su tamaño o reducida en un escritorio corriente y en un móvil; ver el límite más abajo.
- Los objetos difusos, sin canal alfa: casi todos sus píxeles son semitransparentes y el canal pesa más que la imagen (medido: entre cuatro y cinco veces más con él). La transparencia es el canal más brillante por 1,15, y la misma cuenta está en la herramienta y en `escalas-app.js` (`GANANCIA`).
- Las estrellas, con el resplandor del icono debajo: sin él parecen bolas. Stephenson 2-18 va volteada en horizontal para que no repita el reparto de luces de Betelgeuse, que sale a su lado, y el ADN, encogido en vertical por 0,8128, hasta la proporción medida de la doble hélice.
- Los vecinos se separan por lo que ocupa la figura, no por su cuadro. Con las ranuras de siempre, los anillos de Saturno pisaban a Neptuno y a Júpiter y las laderas del Everest tapaban la fosa de las Marianas. La ranura crece solo por el lado por el que la imagen sobresale, y con la misma medida se decide si un objeto está en pantalla: antes un anillo podía aparecer de golpe al hacer zoom.
- Todas las fichas dicen que la imagen es una ilustración generada, y 23 dicen además qué es y en qué se aparta de lo que se sabe. Las imágenes de los planetas o de la Tierra pueden pasar por fotografías, y no lo son. Lo que se cuenta en cada nota salió de la revisión de cada lote: las espículas del coronavirus van derechas y al 13 % del diámetro donde se han medido inclinadas y al 22 %; el Monte Olimpo lleva el relieve exagerado; las cuatro estrellas del Trapecio de Orión, unas veinte veces mayores de lo que les toca; el grano de Arturo y de Aldebarán, más fino de lo que estiman las simulaciones; Betelgeuse va como se la vio en 2019-2020, y cinco superficies de estrella son imaginadas.
- La herramienta que hace las imágenes es de Python y no entra en el flujo de Node: es el prototipo con el que se revisaron los diez lotes, consolidado, y reproduce al píxel los 63 recortes revisados (y 62 de las 63 imágenes reducidas: la del grano de arena cambia un píxel de tamaño). Las imágenes hechas están en el repositorio, así que ni el ensamblado ni el despliegue la necesitan.
- **Enlace a las notas del sitio.** El diálogo de ayuda acaba con el enlace a las notas del laboratorio que salen de esta exposición. No es texto de la exposición: lo pone el build en el marcador `{{NOTAS}}` de la plantilla a partir de `notas/notas-data.js` (opción `notas: 'escalas'` de `escalas-build.js`), y queda vacío en un HTML suelto.
- **La fosa de las Marianas es un corte dibujado por código, no una imagen generada** (13-12-2026). El icono anterior dibujaba la profundidad en el 80 % del cuadro y no decía nada más. El de ahora pone la superficie en el borde de arriba del cuadro y el punto más hondo en el de abajo, marca la profundidad cada 2 km y pinta las cinco zonas del océano a su profundidad: 200, 1 000, 4 000 y 6 000 m (NOAA, «Layers of the Ocean», consultado el 13-12-2026). Una escala y unas franjas en su sitio son lo que un generador de imágenes no garantiza, y un infograma ajeno no se copia. La profundidad sale del catálogo (`m` en el icono, la misma cifra que `s`). Las medidas recientes del abismo Challenger van de 10 908 a 10 994 m, y los 10,9 km del catálogo son ese valor redondeado.

## Límites conocidos

- Los tamaños son valores de referencia redondeados; en partículas elementales es la cota superior experimental y en estrellas gigantes o estructuras cósmicas la estimación más citada (indicado en `sub`).
- **El perfil de la fosa de las Marianas es un esquema**, comprimido a lo ancho para que la fosa se vea: la de verdad es una hendidura mucho más ancha que honda (se suele dar una anchura media de unos 69 km, cifra sin contrastar con una fuente primaria), y el relieve de los lados no sale de una batimetría. La ficha lo dice. Las cifras de las marcas no se traducen ni cambian de formato con el idioma, porque son de una sola cifra o dos.
- Los iconos de animales y edificios son esquemáticos a propósito; hoy solo se ven mientras llega la imagen o si no se puede abrir.
- Al cargar, los objetos aparecen un instante como discos de color hasta que su imagen se decodifica o su icono se rasteriza.
- **Las imágenes solo se han probado en Chromium sin cabeza**: escritorio, móvil vertical y tumbado, los dos idiomas, movimiento reducido, carga lenta e imágenes que no se pueden abrir, sin errores de consola. Falta verlas en Firefox, en Safari y en dispositivos reales. En Safari hay además una duda concreta que no se ha podido comprobar: se dibujan en el canvas desde un data URI de AVIF, sin SVG de por medio.
- **El HTML pesa doce veces más**: 1,65 MB donde eran 143 KB, y por la red 1,2 MB donde eran 44 KB (medido el 13-12-2026, con gzip). El código y los textos son 168 KB; el resto, las imágenes.
- **Nitidez.** Las imágenes tienen el cuadro a 512 px y los iconos eran vectoriales. En foco, una imagen se ve reducida en un escritorio corriente y en un móvil, ampliada 1,3 veces en un portátil de doble densidad (1440 × 900) y casi al doble en una tableta grande en vertical. El objeto siguiente, que asoma mayor que el del foco, llega a verse ampliado entre tres y cuatro veces en una pantalla de doble densidad antes de desvanecerse, y ahí se ve blando. Con el cuadro a 768 px las 63 pesarían 2,06 MB en vez de 1,11 (medido el 13-12-2026): casi el doble.
- **Imágenes que no caben en su sitio.** El cabello (1,84 veces más alto que su cuadro) y el ADN (1,7) llevan el rótulo pintado encima, y en un móvil tumbado van de arriba abajo de la pantalla, por detrás del título y de los botones. En un móvil vertical, el Everest (1,89 veces más ancho que su cuadro) y los anillos de Saturno (2,2) se salen por los lados. Todo ello a escala: lo que manda es el cuadro.
- **Cifras del catálogo que la revisión de las imágenes puso en duda**, sin tocar: la mitocondria figura con 1 µm de «longitud», que es más bien su grosor; el bacteriófago, con 200 nm (un T4 mide unos 235); el transistor, con 20 nm, que es el largo de la puerta; el ribosoma, con 25 nm (el de E. coli, unos 21), y el anticuerpo, con 12 nm (de 15 a 16). La nebulosa del Cangrejo figura con 11 años luz de «diámetro», que es la media de sus dos ejes (13,3 × 9,5): con el cuadro puesto en el eje mayor, se dibuja un 17 % pequeña. Las fuentes de cada una están en `escalas-IMAGENES.md`.
- Otras cosas de las imágenes dichas en la guía y sin resolver: el cuadro del elefante es todo su ancho, del colmillo a la cola; Sirio y Rigel salieron un 1,1 % más altos que anchos, y Andrómeda, más alargada (3,5 de largo por ancho) de lo que dan los catálogos (2,8).
- Las fuentes de Google requieren red; sin ella se usa la tipografía del sistema.
- Los tamaños que se muestran en años luz salen de convertir un dato en metros y enseñan más cifras de las que tiene: la ficha de Andrómeda dice «221 971 años luz» junto a una descripción que dice «unos 220 000». Se arreglaría guardando esos tamaños como múltiplos del año luz.
- Las portadas del sitio (`site/`) son páginas escritas a mano, una por idioma: llevan el enlace a la otra versión, pero no el aviso.
- Las descripciones de las fichas no llevan registro de contraste con fuentes primarias. Contrastado hasta ahora: la rotación y el día de Mercurio (ficha del NSSDC de la NASA).

## Ideas pendientes

- Más objetos en los huecos grandes: entre 10⁻¹⁴ y 10⁻¹⁰ m (neutrino, escala electrodébil como cota), entre 10¹³ y 10¹⁵ m (cinturón de Kuiper, Voyager 1), más galaxias y cúmulos.
- Modo «cabe en»: arrastrar un objeto sobre otro y ver cuántas veces cabe.
- Compartir la vista actual con enlace (ya existe por objeto: `#id`).
- Ver las imágenes en Safari, Firefox y dispositivos reales (ver «Límites conocidos»).
- Retirar el tipo de icono `image`, que no usa ningún objeto.
- Si la falta de nitidez del objeto que asoma molesta: cuadro a 768 px en las imágenes, con el peso que se dice en «Límites conocidos».
- Dudas de contenido abiertas tras la revisión del inglés, sin aplicar: Andrómeda como «el objeto más lejano visible a simple vista» (con cielos muy oscuros también se ve M33, algo más lejana); el cañón de Marte que «cruzaría España» (Valles Marineris mide unos 4 000 km, casi cuatro veces el ancho de la Península); y el agua como «pequeño imán» (es un dipolo eléctrico).
