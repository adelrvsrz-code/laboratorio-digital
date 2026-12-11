# Notas del laboratorio — decisiones y guía

Sección de textos cortos que salen de las exposiciones. Este archivo recoge por qué está hecha así, de dónde salen las cifras de cada nota y cómo escribir la siguiente.

## Objetivo

Que el sitio se encuentre y se comparta. Una exposición interactiva apenas tiene texto que un buscador pueda leer y no responde a ninguna pregunta concreta; una nota sí. La nota atrae la visita y la exposición es el destino: toda nota termina con un enlace al estado exacto de la exposición del que habla.

## Formato de una nota

- Entre 600 y 900 palabras. Título en forma de pregunta o de afirmación concreta, de 70 caracteres como mucho y sin punto final.
- La respuesta, en la entrada: dos frases, 200 caracteres como mucho, porque es también el texto de la imagen para compartir.
- Dos o tres apartados con título, una o dos figuras propias y un último párrafo que manda a la exposición.
- Un recuadro final con el botón a la exposición, la tabla de cifras con su nivel de certeza y las fuentes.
- Enlaces a la exposición dentro del texto cuando la frase habla de algo que allí se puede ver u oír.

## Decisiones

- **Páginas estáticas, sin JavaScript propio.** Una nota es para leer. Todo el HTML se compone al ensamblar; en el navegador solo corre el aviso de idioma de la base. Cumple lo del laboratorio: un HTML autocontenido, que abre desde el disco, sin más dependencia que Google Fonts.
- **Las cifras se calculan con el código de la exposición.** `notas-data.js` declara qué archivos de la exposición necesita (`fuentes`) y calcula con ellos cada cifra; los textos son funciones de esas cifras, ya escritas en el idioma por `base-fmt.js`. Así una nota no puede decir otra cosa que su exposición, y si las matemáticas cambian, la nota cambia con ellas. Lo que no se calcula (un año, un nombre) sí se teclea, y va a la tabla de fuentes de este archivo.
- **La comprobación recalcula por otro camino.** `notas-check.js` tiene, por nota, los valores esperados obtenidos sin pasar por el código de la exposición (`SABIDO`). Una nota con cifras y sin esa entrada no pasa.
- **Niveles de certeza a la vista.** En un texto corrido no cabe una etiqueta junto a cada número, así que cada nota acaba con la tabla «Las cifras de esta nota»: cifra, qué es y nivel (los mismos cinco de las exposiciones).
- **Figuras SVG generadas, no dibujadas a mano.** `notas-figuras.js` las dibuja con las mismas funciones que calculan las cifras. No llevan texto propio: los rótulos llegan de los textos del idioma, y cada figura tiene su texto alternativo.
- **Un solo módulo de composición, `notas-lib.js`.** Lo usan el build, la comprobación, `base-build.js` (el enlace de una exposición a sus notas) y `base-sitio.js` (el bloque de las portadas). No escribe en disco: devuelve texto.
- **Rutas con slug por idioma** (`/notas/<slug>/`, `/en/notes/<slug>/`), como las exposiciones. Un slug no se cambia una vez publicado: es la dirección que se comparte.
- **Feed Atom por idioma**, con título, fecha y descripción de cada nota, no el texto entero: las figuras son SVG con estilos de la página y un lector de feeds no las pintaría bien.
- **Autoría.** Los datos estructurados y el feed firman con el nombre del laboratorio, no con el de una persona.
- **Bilingüe siempre.** Una nota se escribe en los dos idiomas aunque su exposición esté solo en español; la versión inglesa enlaza entonces a la exposición española y lo avisa (`cta.soloEs`). Decisión del autor, 11 de diciembre de 2026.
- **El enlace desde la exposición** va en su diálogo de información, tras la frase que lo presenta. La plantilla de la exposición lleva el marcador opcional `{{NOTAS}}` y su build, la opción `notas` con su id. Hoy solo lo tiene Por qué doce notas; cada exposición lo gana cuando llega su nota.
- **Marcado mínimo en los textos:** `_énfasis_`, `[enlace](#clave)` a la exposición y `[enlace](https://…)`. No hay un intérprete de Markdown: sería una dependencia o un trozo de código mayor que lo que ahorra.

## Rigor: qué es exacto y qué no, por nota

### Por qué un piano nunca está del todo afinado (`piano`, de Por qué doce notas)

| Dato | Nivel | Fuente |
|---|---|---|
| Coma pitagórica, 23,46 cents, 531 441/524 288 | Exacto | Cálculo con `doce-mat.js`; `notas-check.js` lo repite con enteros exactos |
| Quinta temperada 1,96 cents corta; raíz duodécima de 2, 1,059463 | Exacto | Cálculo |
| Tercera mayor temperada 13,69 cents larga; pura, 386,3 cents | Exacto | Cálculo |
| Mesotónico de cuarto de coma: quintas 5,38 cents cortas, lobo 35,7 largo, 8 terceras puras | Exacto, para su forma de libro | Cálculo |
| Batidos sobre el do central (261,6 Hz): quinta, uno cada 1,1 s; tercera, unos 10 por segundo | Exacto para cuerdas ideales; estimación para un piano real | Cálculo. `doce-check.js` mide esos mismos batidos (0,886 y 10,382 por segundo) sobre el sonido sintetizado |
| La = 440 Hz | Convenio | ISO 16:1975 (contrastado en `doce-NOTAS.md`) |
| Mesotónico en los siglos XVI y XVII; Aaron, 1523; Salinas, 1577 | Referencia, por fuentes secundarias | Las de `doce-NOTAS.md`: Lindley, Encyclopaedia Britannica, Wikipedia |
| Un piano real se afina con las octavas algo abiertas | Referencia | Jaatinen y Pätynen, *J. Acoust. Soc. Am.* (2022), como en `doce-NOTAS.md` |

No se ha contrastado nada nuevo para esta nota: todas sus cifras y referencias estaban ya en la exposición y en `doce-NOTAS.md`. Dos frases son apreciaciones y no datos: que la quinta «suena tan áspera» y que al temblor de la tercera «estamos tan hechos que pasa por ser el sonido normal de un acorde». La primera frase del cuerpo evita decir que los intervalos puros «suenan bien»: por qué suena bien un intervalo sigue en debate (ver la nota «Por qué suena bien» de la exposición).

## Cómo escribir una nota nueva

1. En `notas-data.js`, una entrada al principio de `NOTAS` (van de la más reciente a la más antigua): `id`, `expo`, `fecha`, `slug` en cada idioma, `enlaces` (al menos `expo`, el del botón final), `figuras` y `cifras`. Si la exposición no declara aún `fuentes` y `da` en `EXPOS`, se añaden: son sus archivos de matemáticas y datos, y los nombres que definen.
2. En `notas-textos.es.js` y `notas-textos.en.js`, la entrada de la nota con las mismas claves. Las cifras calculadas se escriben como `${c.clave}`; los miles tecleados, con espacio normal.
3. Si lleva figuras nuevas, una función por figura en `notas-figuras.js` y sus clases de color en `notas-styles.css`.
4. En `notas-check.js`, la entrada de `SABIDO` con cada cifra calculada por otro camino.
5. Si es la primera nota de su exposición: el marcador `{{NOTAS}}` en la plantilla de la exposición (y su estilo) y `notas: '<id>'` en su build.
6. `node notas/notas-check.js`; ensamblar el sitio entero en `_site` y generar las imágenes de las páginas nuevas con `node base/base-compartir-gen.js _site <ruta…>`.
7. Probar en navegador los dos idiomas, cada enlace a la exposición y el enlace de vuelta; añadir la nota a la tabla del README y su tabla de rigor a este archivo.

Al revisar una nota ya publicada se le pone `cambio` con la fecha: va al mapa del sitio, al feed y a los datos estructurados.

## Límites conocidos

- Probadas en Chrome sin cabeza (escritorio, móvil vertical y apaisado). En Firefox y Safari no se han visto.
- El feed no se ha pasado por un validador externo; `notas-check.js` solo mira que esté bien formado en lo básico.
- Las portadas y las notas definen los mismos tokens por separado; no hay todavía una hoja de estilos de la base.
- El índice no pagina ni agrupa por exposición: con pocas notas no hace falta.
