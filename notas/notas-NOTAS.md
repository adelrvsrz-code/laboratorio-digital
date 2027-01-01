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

- **Páginas estáticas, sin JavaScript propio.** Una nota es para leer. Todo el HTML se compone al ensamblar; en el navegador solo corre lo de la base: el aviso de idioma y lo que añade al correo del aviso de errores la dirección de la página (el aviso va al final del pie y funciona sin ello; ver «Aviso de errores» en el README). Cumple lo del laboratorio: un HTML autocontenido, que abre desde el disco, sin más dependencia que Google Fonts.
- **Las cifras se calculan con el código de la exposición.** `notas-data.js` declara qué archivos de la exposición necesita (`fuentes`) y calcula con ellos cada cifra; los textos son funciones de esas cifras, ya escritas en el idioma por `base-fmt.js`. Así una nota no puede decir otra cosa que su exposición, y si las matemáticas cambian, la nota cambia con ellas. Lo que no se calcula (un año, un nombre) sí se teclea, y va a la tabla de fuentes de este archivo.
- **La comprobación recalcula por otro camino.** `notas-check.js` tiene, por nota, los valores esperados obtenidos sin pasar por el código de la exposición (`SABIDO`). Una nota con cifras y sin esa entrada no pasa.
- **Niveles de certeza a la vista.** En un texto corrido no cabe una etiqueta junto a cada número, así que cada nota acaba con la tabla «Las cifras de esta nota»: cifra, qué es y nivel (los mismos cinco de las exposiciones).
- **Figuras SVG generadas, no dibujadas a mano.** `notas-figuras.js` las dibuja con las mismas funciones que calculan las cifras. No llevan texto propio: los rótulos llegan de los textos del idioma, y cada figura tiene su texto alternativo.
- **Un solo módulo de composición, `notas-lib.js`.** Lo usan el build, la comprobación, `base-build.js` (el enlace de una exposición a sus notas) y `portada/portada-lib.js` (el bloque de notas de la portada). No escribe en disco: devuelve texto.
- **Rutas con slug por idioma** (`/notas/<slug>/`, `/en/notes/<slug>/`), como las exposiciones. Un slug no se cambia una vez publicado: es la dirección que se comparte.
- **Feed Atom por idioma**, con título, fecha y descripción de cada nota, no el texto entero: las figuras son SVG con estilos de la página y un lector de feeds no las pintaría bien.
- **Autoría.** Los datos estructurados y el feed firman con el nombre del laboratorio, no con el de una persona.
- **Bilingüe siempre.** Una nota se escribe en los dos idiomas aunque su exposición esté solo en español; la versión inglesa enlaza entonces a la exposición española y lo avisa (`cta.soloEs`). Decisión del autor, 11 de diciembre de 2026. Desde que La misma Luna y El espectro tienen versión inglesa ninguna nota está en ese caso; el mecanismo se queda para la próxima exposición que nazca en un solo idioma.
- **El enlace desde la exposición** va en su diálogo de información o de ayuda. La plantilla de la exposición lleva el marcador `{{NOTAS}}` y su build, la opción `notas` con su id. Lo tienen todas las exposiciones.
- **Una nota por exposición antes de la segunda de ninguna.** Las cinco primeras reparten la atención y prueban el mecanismo con matemáticas muy distintas (cents, efemérides, atenuación, plegado, cosmología).
- **Un enlace puede calcularse.** `enlaces` puede ser una función de lo que da la exposición: la nota de la Luna abre la exposición en el instante que ella misma calcula (el paso por el meridiano), no en uno tecleado. `EXPOS.<id>.vale` dice si un hash es un estado que la exposición entiende, y la comprobación lo exige de cada enlace y de que el texto los use todos.
- **Formatos de cifra en un solo sitio** (`FORMATOS` en `notas-lib.js`): número, porcentaje, cents, cantidades, años y años luz con su palabra de escala, fecha en millones de años, año del calendario (sin separador de miles) y hora local en una zona. Los títulos pasan también por el formato de miles.
- **En inglés, los miles de millones de años se dicen *billion*.** Desde el 26 de diciembre de 2026, también en las tres notas que daban esas fechas en millones: `hongos`, `fechas` y `atomos`. El formato `ma` escribe cada una en el escalón de su idioma, con los decimales de su fuente y, si es el extremo de un intervalo, con los mismos que el otro: «4.56730», «4.10 and 3.48». La palabra la pone el texto. Las marcas de la figura `ramas` van en ese mismo escalón. La comprobación vuelve a teclear las quince fechas, lee las marcas con la palabra de su eje y falla si un texto en inglés da en millones lo que son miles de millones. En español no cambia nada.
- **Herramientas de desarrollo como fuente.** `EXPOS.<id>.modulos` carga módulos de Node de la exposición: la nota de los rayos X calcula con `espectro-atm-gen.js`, no con una copia.
- **El cálculo que la exposición no tiene vive en `notas-data.js`.** Órdenes de magnitud solo guarda el tamaño del universo observable; la nota integra el modelo cosmológico (`COSMO`, `simpson`) y enseña al lado la cifra de la exposición, con la diferencia explicada.
- **La comprobación admite tres clases de valor sabido:** exacto, con tolerancia, o una función que mira si la cifra cuadra con las demás (para lo que no se puede recalcular sin repetir el código, como unas efemérides).
- **Un título con una palabra muy larga se encoge en los móviles estrechos.** «Microsegundos», a 31 píxeles y con la tipografía de los títulos, no cabe en una pantalla de 390 de ancho. `notas-lib.js` pone la clase `largo` al título que tiene una palabra de 12 letras o más, y solo ese baja de tamaño por debajo de 430 píxeles; los demás títulos no cambian. Como último recurso, un título puede partir una palabra antes que salirse de la página.
- **Los colores de una figura pueden venir de la exposición.** La figura del cuerpo pinta cada fragua con el color que tiene en `elementos-data.js` (`FRAGUAS`), no con una clase de `notas-styles.css`: así la nota y la exposición no pueden desacordarse. Lo que va escrito encima de un tramo de color usa la clase `f-sobre`, oscura.
- **Un enlace puede llevar una coma, y dos puntos.** La nota del mapa abre la exposición con Groenlandia ya en el ecuador, y ese estado es un par de coordenadas (`c=22,2`). La comprobación admitía en un hash letras, cifras y `. = & -`; desde esa nota admite también la coma, que en la parte de una dirección que va tras la almohadilla no necesita escaparse. El par no se teclea: sale de la parada del recorrido de la exposición que hace lo mismo. La del Mediterráneo abre las mareas a una hora (`t=2026-12-24T02:00`), y por ella se admiten los dos puntos.
- **Las cifras de una dirección no son cifras del texto.** Al comparar un idioma con otro, la comprobación quita antes las direcciones de los enlaces: un DOI o la fecha de un documento no dicen nada al lector. Las que encabezan cada fila de la tabla del final sí lo son, y desde el 26 de diciembre de 2026 también se comparan.
- **Una figura con costas las aligera.** La figura de los dos mapas dibuja las siluetas de la exposición con sus mismas funciones, pero no escribe un punto que caiga a menos de tres cuartos de píxel del anterior ni las islas que no llegan a píxel y medio: la página pasaría de 100 KB y no se vería la diferencia. Es un dibujo; las cifras se calculan con la silueta entera.
- **El «2» de CO₂ se teclea y sale como subíndice.** Las tipografías no traen el carácter «₂»: `conSubindices` (`base-sitio.js`) lo cambia por un `<sub>` al componer la página, también en los títulos y en la portada. En la pestaña del navegador, en el feed y en los datos estructurados se queda el carácter, que ahí se ve bien. Dentro de un SVG no se puede: un rótulo de figura no lo lleva.
- **Marcado mínimo en los textos:** `_énfasis_`, `[enlace](#clave)` a la exposición y `[enlace](https://…)`. No hay un intérprete de Markdown: sería una dependencia o un trozo de código mayor que lo que ahorra.

## Rigor: qué es exacto y qué no, por nota

### Por qué el universo mide 93 000 millones de años luz (`universo`, de Órdenes de magnitud)

| Dato | Nivel | Fuente |
|---|---|---|
| Constante de Hubble 67,4 km/s/Mpc; densidad de materia 31,5 %; universo plano | Referencia; la constante, en debate | Planck 2018 (A&A 641, A6, 2020), contrastado con el resumen del artículo |
| Edad, 13 800 millones de años | Referencia | Cálculo propio con esos parámetros (`COSMO` y `simpson` en `notas-data.js`): 13 791 millones. La tabla 2 de Planck 2018 da 13 797 ± 23 millones |
| Radio 46 100 y diámetro 92 300 millones de años luz | Estimación: depende del modelo | Cálculo propio: horizonte de partículas de un ΛCDM plano con radiación (fotones a 2,7255 K y tres neutrinos sin masa) |
| 93 000 millones de años luz | Estimación | El diámetro que usa la exposición (`OBJECTS`, 8,8 × 10²⁶ m); la nota explica por qué no coincide con el calculado |
| Fondo cósmico: 41,4 millones de años luz al emitirse, 45 200 millones hoy, factor 1 091 | Estimación | Cálculo propio con z = 1 090, redondeo del z* = 1 089,92 ± 0,25 de la tabla 2 de Planck 2018 (columna TT,TE,EE+lowE+lensing), contrastado el 11 de diciembre de 2026 |
| Distancia de Hubble 14 500 millones de años luz; el borde se aleja a 3,2 veces la velocidad de la luz | Estimación | Cálculo propio (c/H₀ y radio/distancia de Hubble). La idea, en Davis y Lineweaver (2004), arXiv:astro-ph/0310808, contrastado el resumen |

`notas-check.js` repite las integrales con otra variable (ln a) y otra regla (punto medio) y exige que coincidan en dos millonésimas. La frase «de lo que hay más allá, y de si se acaba, no se sabe nada» es deliberadamente tajante: hay cotas observacionales a la curvatura, pero no una medida del tamaño total.

### Por qué la Luna se ve del revés desde el hemisferio sur (`luna-sur`, de La misma Luna)

| Dato | Nivel | Fuente |
|---|---|---|
| Cuarto creciente del 15 de marzo de 2027; pasos por el meridiano a las 19:24 (Madrid) y 18:52 (Ciudad del Cabo); puesta en Quito a las 00:51 | Estimación (un par de minutos) | Cálculo con `luna-astro.js` (`caso` en `notas-data.js`). Contrastado el 11 de diciembre de 2026 con el U.S. Naval Observatory (aa.usno.navy.mil): cuarto creciente a las 16:25 UT (aquí, 16:24:50) y las tres horas locales, idénticas al minuto |
| Alturas de 77° y 28°; norte lunar a 3° y a 183° de la vertical; giro de 180° | Estimación (menos de un grado) | Mismo cálculo |
| Latitud del punto sublunar, 27,6°; tope, 28,7° | Estimación; referencia | Cálculo; el tope es el de la exposición, medido con sus propias series y con la efeméride DE421 del JPL. Hasta el 24 de diciembre de 2026 decía 28,6, que es la suma de la oblicuidad y la inclinación medias |
| Mares del dibujo | Esquema | Posiciones aproximadas de seis mares, tecleadas en la figura; no es una fotografía ni un mapa |

`notas-check.js` compara las tres horas con las del USNO, tecleadas allí, con un minuto de margen. Las alturas y la orientación del disco se contrastaron el 23 de diciembre de 2026 con la efeméride DE421 del JPL: iguales a la centésima de grado. La comprobación no la lleva, y las mira con geometría de bolsillo (altura en el meridiano a partir de la latitud, la declinación y la paralaje; norte lunar cerca de la vertical o cabeza abajo) y con márgenes anchos, que detectan un error de signo o de ciudad, no uno de décimas de grado. El botón final abre las dos ciudades en un mismo instante, y allí el giro que marca la exposición no es 180° (unos 158°), porque cada una tiene la Luna en otro punto de su recorrido; el texto del botón lo avisa.

### Por qué los telescopios de rayos X tienen que estar en el espacio (`rayos-x`, de El espectro)

| Dato | Nivel | Fuente |
|---|---|---|
| Los rayos X de 1 y 10 keV se quedan a 101 y 61 km; los de 30 keV bajan a 40 km | Referencia, ± 1 km | `espectro-atm-gen.js`, la herramienta de la exposición: coeficientes de atenuación del aire del NIST y U.S. Standard Atmosphere 1976 (ver `espectro-NOTAS.md`) |
| 2,3 mm y 1,6 m de aire a nivel del mar | Referencia | Los mismos coeficientes y una densidad de 1,225 kg/m³ |
| 1,03 kg de aire por cm², 10,3 m de agua; 76 % por encima de 2,3 km y 0,3 % por encima de 40 km | Convenio (atmósfera estándar) | Misma herramienta |
| Aerobee, 18 de junio de 1962, 350 s, Scorpius X-1; Uhuru, 1970 | Referencia | NASA Goddard, Imagine the Universe!, contrastado |
| Chandra: 23 de julio de 1999, apogeo de unos 140 000 km | Referencia | Weisskopf y otros (2000), arXiv:astro-ph/0004127, contrastado. Es la órbita inicial; hoy ha cambiado algo |

`notas-check.js` repite el cálculo con tres coeficientes del NIST y siete presiones de la atmósfera estándar tecleados allí, interpolando en logaritmo. Esos valores **están tecleados de memoria y no se han vuelto a contrastar con las tablas**; coinciden con la herramienta de la exposición, que sí parte de las tablas, en menos de 1 km. La figura dibuja el perfil de la exposición (`FIS.atmAlt`), que por debajo de 1 keV es una estimación, y su pie lo dice.

### Por qué las ruedas giran hacia atrás en los vídeos (`ruedas`, de Suma de ondas)

| Dato | Nivel | Fuente |
|---|---|---|
| Neumático 205/55 R16: 63 cm de diámetro y 1,99 m de contorno | Estimación | Aritmética con las medidas nominales (`RUEDA`, en `ondas-data.js`: la rueda de la sala 3 de la exposición, que la nota lee de allí); el radio de rodadura real es algo menor |
| Con 5 radios y 24 fotogramas por segundo: atrás a 31 km/h, parada a 34 y a 69, adelante a 38; fiel hasta 17 km/h | Estimación (hereda la del neumático) | `MAT.aparente` de `ondas-mat.js`, la misma función de plegado de la exposición |
| 24 fotogramas por segundo; 44 100 muestras por segundo; 20 000 Hz | Convenio, convenio, estimación | Las de `ondas-NOTAS.md` |
| Más de dos muestras por ciclo | Exacto | Teorema del muestreo: C. E. Shannon, *Proc. IRE* 37, n.º 1, 10–21 (enero de 1949), teorema 1. Cita contrastada el 11 de diciembre de 2026 con la reimpresión de *Proc. IEEE* 86 (1998) |

El ejemplo supone una llanta con cinco radios iguales y un obturador muy rápido; con el desenfoque de movimiento de una cámara real el efecto se ve peor, y con obturador rodante la rueda además se deforma. La nota no entra en eso.

Revisada el 28 de diciembre de 2026, al abrirse la sala 3 de la exposición («Las aspas»), que hace la misma cuenta con la misma rueda. La nota ya no lleva una rueda propia: lee `RUEDA` de `ondas-data.js` y el contorno, de `MAT.contorno`, así que no puede decir una cifra y la sala otra. Sus enlaces cambian con ello: «expo» abre la sala, que arranca en el ejemplo de la nota (31 km/h, girando al revés); «quieta», la casilla del mando que da la primera parada (`aspas&v=34.3`; antes llevaba a un tono de la sala 2); «borron», el mismo ejemplo con fotos largas; «limite» y el nuevo «tono» siguen en la sala 2, con la onda. `notas-check.js` mira que la sala se abra con esa rueda, esa cámara y esa velocidad, que «quieta» dé la parada exacta y que «borron» caiga donde los radios ya no se distinguen; y `vale`, en `EXPOS.ondas`, que la velocidad de un enlace a la sala 3 sea una casilla de su mando. El texto dice ahora «el sitio del de delante», como la sala, donde decía «del anterior».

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

### Por qué los relojes del GPS adelantan 38 microsegundos al día (`gps`, de El reloj que adelanta)

| Dato | Nivel | Fuente |
|---|---|---|
| +45,8 por la altura, −7,2 por la velocidad, +38,6 microsegundos al día; 446,5 partes en un billón | Referencia | Cálculo con `reloj-fis.js` para una órbita circular de medio día sidéreo. Coincide con el 4,4647 × 10⁻¹⁰ de IS-GPS-200N y de Ashby (2003), contrastados (ver `reloj-NOTAS.md`) |
| 20 184 km y 3,87 km/s; dos vueltas por cada giro de la Tierra | Referencia | Mismo cálculo. «Por cada giro de la Tierra» es el día sidéreo |
| Estación Espacial, a 400 km: −24,6 microsegundos al día | Estimación | Cálculo; la altura es la que da la NASA, redondeada, y cambia |
| Equilibrio a 3 167 km | Referencia | Cálculo: 3GM/(2c²·LG) menos el radio ecuatorial |
| Un segundo cada 71 años | Referencia | Aritmética: el inverso del ritmo, en años julianos |
| NTS-2, 1977: primer reloj de cesio en órbita, corrector apagado, unos 20 días, +442,5 medido y +446,5 predicho; había quien dudaba | Referencia | Ashby (2003), sección 5. Contrastado otra vez el 11 de diciembre de 2026, con la cita literal |
| 10,22999999543 MHz en vez de 10,23 | Convenio (norma) | IS-GPS-200N, 3.3.1.1; la nota lo calcula como 10,23 MHz por (1 − ritmo) y da lo mismo |
| 11,6 km al día; «más de 11 km» | Referencia | c por el adelanto de un día. La frase, de Ashby (*Physics Today*, mayo de 2002) |
| 4,9 m de un móvil; superados en 37 segundos | Referencia | GPS.gov, «GPS Accuracy» (el dato es de `reloj-data.js`); la división es de la nota |
| 16 km con reloj perfecto y 6 cm con receptor real, tras un día | Estimación: resultado de un modelo | `FIS.medir` y `FIS.fijar` con los tres satélites del corte plano de la exposición, con las mismas llamadas que hace ella. Vale el orden de magnitud |
| Excentricidad 0,01: 22,9 nanosegundos y 6,9 m; la corrige el receptor | Referencia | Cálculo; Ashby (2003) da «about 23 ns» y dice «this correction must be made by the receiver», contrastado el 11 de diciembre de 2026 |
| Las estaciones de tierra tienen relojes atómicos; el GPS reparte la hora | Referencia | Observatorio Naval de EE. UU., «Global Positioning System Overview»: la hora del GPS es un reloj «de papel» que «consists of all operational Monitor Station and satellite frequency standards», y va referida al reloj patrón del Observatorio. Que esos patrones son relojes atómicos lo dice Navipedia (ESA), «GPS Ground Segment»: estaciones «equipped with atomic clocks standards». Ashby (2003): relojes atómicos «in satellites and on the ground» y «world-wide position and time determination». Contrastado el 11 de diciembre de 2026 |
| La luz recorre unos 30 cm en un nanosegundo | Exacto, redondeado | 29,98 cm |

`notas-check.js` escribe las fórmulas otra vez con las constantes tecleadas allí y saca la velocidad del contorno y el periodo; donde hay valor publicado usa ese (la proporción 4,4647 × 10⁻¹⁰, la frecuencia de fábrica y los 23 ns), así que la suma, las partes en un billón, los kilómetros al día y los segundos se comparan con la cifra de la especificación y no con la propia. Los dos errores de posición no tienen otro camino: se acotan con el error de cada distancia (más que él y menos que 2,1 veces él con reloj perfecto; menos de una milésima con receptor real), igual que en `reloj-check.js`.

Tres frases son interpretación y no dato: que la solución de 1977 «fue prudente», que para las estaciones de tierra el adelanto «no tiene dónde esconderse» y que la hora del GPS «se iría con él». Las tres valen bajo el supuesto de la exposición, que nadie descuenta el adelanto; el sistema real podría absorber un ritmo constante en las correcciones de reloj que emite cada satélite, y la nota no entra en eso. «No van», al principio del segundo párrafo, habla de los relojes sin corregir.

### De dónde vienen los átomos de tu cuerpo (`atomos`, de Dónde se forjó cada elemento)

| Dato | Nivel | Fuente |
|---|---|---|
| Hombre de referencia de 1975, de 70 kg: 43 kg de oxígeno, 16 de carbono, 7 de hidrógeno y 1,8 de nitrógeno, que suman el 97 %; 4,2 g de hierro; 12 elementos | Convenio | ICRP 23 (1975), leída en la copia de KnowledgeDoor (ver `elementos-NOTAS.md`). Es la receta `cuerpo` de `elementos-data.js`: sus 12 elementos suman 70,08 kg. Los que el cuerpo lleva en trazas no están. Decía «adulto» hasta el cotejo de diciembre de 2026; desde 2002 la comisión usa un hombre de 73 kg y una mujer de 60 |
| Por peso: 76 % de estrellas grandes (53 kg), 13 % de pequeñas, 10 % del Big Bang y 0,6 % de enanas blancas | Estimación: hereda la del reparto | `MAT.masas`, `MAT.reparto` y `MAT.cuenta` de `elementos-mat.js`, con las mismas llamadas que hace la sala 2 de la exposición (`caso` en `notas-data.js`) |
| Contando átomos: 62 %, 31 %, 7 % y 0,1 % | Referencia el 62 %, que solo depende de la composición y de que el hidrógeno es del Big Bang; estimación los otros tres | El mismo cálculo, con `MAT.atomos` |
| Carbono a medias; nitrógeno, 75 % de estrellas pequeñas; hierro, 60 % de enanas blancas (2,5 de los 4,2 g) | Estimación: un modelo | Kobayashi, Karakas y Lugaro (2020): 49, 74 y 60 %, leídos en la revisión de Kobayashi (arXiv 2302.07255) y redondeados al 5 %. Del artículo original se han contrastado el 11 de diciembre de 2026 el título y la referencia (ADS) y la frase de su introducción «roughly half of the light elements such as C, N and F are produced by low- and intermediate-mass stars» (arXiv 2008.04660v1); el 24 de diciembre de 2026, en su apartado 3.5, también las cifras por elemento, que son las mismas |
| 65 % y 87 % | Estimación | La parte de las estrellas grandes en el peso con todo el carbono cargado a las pequeñas o a las grandes. No es un intervalo de confianza: son los dos extremos de un solo elemento, y el nitrógeno, el calcio, el azufre y el hierro se dejan como están |
| Yodo: 95 % de capturas rápidas | Estimación; dónde ocurren, en debate | Prantzos et al. (2020), tabla 4: fracción r de 0,968, redondeada al 5 % por la exposición |
| Las capturas rápidas se vieron en 2017 y en 2025 se publicó otra huella, en un magnetar; esas estrellas pondrían entre el 1 y el 10 %, como mínimo | Observación la primera; la segunda, de un solo equipo; el tanto por ciento, estimación | Watson et al. (2019), Nature 574, 497, vía la nota eso1917; Patel et al. (2025), ApJL 984, L29 (arXiv 2501.09181), leído el 24 de diciembre de 2026. Añadido en el cotejo: el artículo solo contaba los choques. El yodo es del segundo pico, donde el magnetar sí hace bastante, así que aquí no hace falta el aviso que la exposición da para el oro |
| Un átomo de oxígeno pesa 16 veces lo que uno de hidrógeno | Referencia, redondeada | Masas atómicas de `elementos-data.js`: 15,999 / 1,008 = 15,9 |
| Edad del universo, unos 13 800 millones de años | Referencia | Planck 2018, como en la nota del universo |
| El sistema solar se formó hace 4 567 millones de años | Referencia | Connelly et al. (2012), *Science* 338, 651: 4 567,30 ± 0,16 millones de años para los sólidos más antiguos de los meteoritos. Contrastado el 11 de diciembre de 2026 con la nota de prensa de la AAAS y con la cita de Wikipedia; el artículo no se ha abierto (science.org no se alcanza desde aquí) |
| Estrellas grandes: más de unas ocho veces la masa del Sol | Estimación | La frontera habitual entre las estrellas que acaban en enana blanca y las que se hunden y estallan; es la que usa la exposición. Sin fuente contrastada |

`notas-check.js` rehace la cuenta sin las funciones ni los datos de la exposición: teclea otra vez los gramos, las masas atómicas y los porcentajes del modelo (49, 74, 39, 29 y 60 %, y 0,968 para el yodo), los redondea a veinteavos y suma. Es otro camino para la aritmética y para el redondeo, no para los datos: un error al copiar la fuente repetido en los dos sitios no lo vería.

Tres frases simplifican a sabiendas. «Salvo trazas, ninguno de esos átomos se formó en la Tierra» y «todo lo demás, salvo trazas, salió de estrellas anteriores al sistema solar» dejan fuera el carbono-14, que se forma en el aire y es más o menos un átomo de cada billón de los de carbono, y los núcleos que nacen de una desintegración radiactiva; «estrellas» incluye ahí las enanas blancas que estallan. «El cuerpo es en buena parte agua» no da cifra: el adulto de referencia lleva unos 42 litros, dato de memoria y sin contrastar. La nota no dice que el hidrógeno no haya pasado nunca por una estrella, sino que ninguna lo fabricó. «Que somos polvo de estrellas vale para el peso» es una lectura, no un dato.

### Por qué el gemelo que viaja vuelve más joven (`gemelos`, de El gemelo que vuelve más joven)

| Dato | Nivel | Fuente |
|---|---|---|
| Viaje a 0,8 veces la velocidad de la luz hasta una estrella a 4 años luz y vuelta: 10 años en casa y 6 a bordo; 5 y 3 por trayecto; factor 1,667 | Resultado exacto | `REL.viaje` de `gemelos-fis.js` con la velocidad y la distancia de partida de la exposición (`caso` en `notas-data.js`). La media vuelta es instantánea y la nota lo dice |
| El «ahora» de la nave en casa: año 1,8 antes de la media vuelta y 8,2 después; 6,4 entre uno y otro | Resultado exacto | El mismo cálculo. No es algo que nadie vea, y la nota lo dice |
| Un destello cada 3 años al alejarse y 3 por año al acercarse; la luz de la media vuelta llega a casa el año 9; casa recibe 6 destellos y la nave, 10 | Resultado exacto | El mismo cálculo; el recuento de destellos, contando el del reencuentro, es el de la capa «luz» de la exposición |
| La nave que vuelve, vista desde la que va: 0,976 veces la velocidad de la luz | Resultado exacto | Suma relativista de las dos velocidades |
| Muones del CERN, 1977: factor 29,33; 64,4 microsegundos frente a 2,2 en reposo; medidos 64,419 y 64,368 | Referencia | Bailey y otros, *Nature* 268, 301 (1977), y Particle Data Group (2025), contrastados para la exposición (ver `gemelos-NOTAS.md`). El 64,4 de la nota es el cálculo, factor por vida media en reposo (64,44), que redondeado coincide con las dos medidas |
| Anillo de 14 m de diámetro; 10¹⁸ veces la gravedad | Referencia el diámetro; estimación la aceleración | Farley, «Muons, gravity and time», arXiv:1508.02339 (2015), leído el 13 de diciembre de 2026: «a ring magnet 14 m diameter». La aceleración es cálculo propio, γ²v²/r: 1,1 × 10¹⁸ g, que `gemelos-check.js` acota |
| Media vuelta a 1 g: 2,1 años de a bordo y 2,6 de casa | Referencia | `REL.giro` con g = 9,80665 m/s²: 2(c/g)·ln k a bordo y (c/g)(k − 1/k) en casa. Cálculo propio a partir de constantes exactas |
| «Con la estrella el doble de lejos, la diferencia sería el doble» | Resultado exacto | La diferencia es 2d/v · (1 − 1/factor), proporcional a la distancia |

No se ha contrastado nada nuevo para esta nota salvo el título del artículo de Farley, que en un borrador estaba mal: todo lo demás estaba ya en la exposición y en `gemelos-NOTAS.md`.

`notas-check.js` rehace las cifras del viaje sin las funciones de la exposición y por otro camino, el del factor Doppler: k = √((1 + v)/(1 − v)), el tiempo de a bordo como 2k/(k² + 1) del de casa, la nave que vuelve como (k⁴ − 1)/(k⁴ + 1), y el «ahora» de la nave por el convenio del radar, la media entre cuando sale un destello y cuando vuelve su eco. La vida de los muones se compara con las dos medidas, no con el cálculo. Las dos cifras de la media vuelta a 1 g se escriben otra vez con las constantes tecleadas allí, pero la fórmula es la misma: es otro camino para la aritmética, no para la física, que `gemelos-check.js` sí integra paso a paso.

Tres frases son interpretación y no dato: que los años de en medio son «un cambio de contabilidad», que la aceleración «señala» al gemelo viajero pero «no es lo que frena su reloj», y que «nadie ve nada imposible». La segunda es la lectura habitual de la medida del CERN (la llamada hipótesis del reloj) y vale hasta donde llega esa medida. La nota no explica la versión de los tres relojes, sin aceleración ninguna, que sí está en la exposición.

### Por qué el sistema solar está mejor fechado que nuestra especie (`fechas`, de Hace cuánto)

| Dato | Nivel | Fuente |
|---|---|---|
| Sistema solar: 4 567,3 millones de años, con un margen de 160 000 años | Referencia | Connelly y otros, *Science*, 2012, leído el 15 de diciembre de 2026 para la exposición (ver `tiempo-NOTAS.md`) |
| Entre 1,1 y 1,4 millones de años más, y un 0,03 % | En debate | Desch y otros, *Icarus*, 2023 (4 568,36 ± 0,20), y Piralla y otros, *Icarus*, 2023 (4 568,7), leídos el 23 de diciembre. Desde el 24, la tabla de cifras de la nota lo cuenta. No cambia la comparación: aun con esa duda dentro, el margen es unas 350 veces más estrecho que el de nuestra especie |
| Nuestra especie: 315 000 años, con un margen de 34 000 años; otra datación algo menor y compatible | Referencia | Richter y otros, *Nature*, 2017: 315 ± 34 ka por termoluminiscencia y 286 ± 32 ka por series de uranio y resonancia de espín, leído ese día |
| 0,0035 % y 11 %; unas 3 100 veces | Resultado exacto | División de cada margen por su fecha; la proporción, redondeada a dos cifras |
| Vida: entre 4 100 y 3 480 millones de años; 620 de ancho | En debate | Bell y otros, *PNAS*, 2015, y Djokic y otros, *Nature Communications*, 2017, leídos ese día |
| Pintura: al menos 51 200 años | Referencia | Oktaviana y otros, *Nature*, 2024: 53,5 ± 2,3 ka como mínimo, leído ese día |
| Año comprimido: 437 años por segundo; 2 de septiembre, con 6 minutos de margen; 31 de diciembre a las 23:47, a 12 minutos del final, con 78 segundos de margen | Resultado exacto | Regla de tres (`TMP.comprimir` y `TMP.partes`) con 13 787 millones de años (Planck 2018) |

Sin contrastar para esta nota: lo que cuenta de los métodos (dos clases de uranio que dan dos clases de plomo; la dosis de radiación acumulada desde que la piedra se calentó; que el carbono 14 no llega tan atrás). Es conocimiento general, correcto hasta donde sé, y la nota no da cifras de ello. La comparación «más de lo que ha pasado desde que empezó el Cámbrico» se apoya en la fecha del catálogo (538,8 millones de años).

`notas-check.js` vuelve a teclear las dataciones y rehace el año comprimido contando días desde su comienzo, no segundos hasta su final, que es como lo cuenta la exposición. La nota no tiene figura.

### Por qué un champiñón es más pariente tuyo que de un roble (`hongos`, de Todos somos primos)

| Dato | Nivel | Fuente |
|---|---|---|
| Antepasado común de animales y hongos: hace entre 1 707 y 1 125 millones de años | Estimación | Betts y otros, *Nature Ecology & Evolution*, 2018, leído el 15 de diciembre de 2026 para la exposición (ver `primos-NOTAS.md`) |
| 582 millones de años de ancho | Resultado exacto | Resta de los dos extremos |
| Antepasado común de los seres vivos con núcleo: entre 2 386 y 1 958 millones de años; otros tres estudios, entre 1 954 y 1 601, entre 1 930 y 1 840 y entre 1 842 y 1 210 | En debate | Strassert y otros (2021), Parfrey y otros (2011), Mahendrarajah y otros (2023) y Betts y otros (2018), leídos ese día para la exposición |
| Antepasado común con un tiburón: entre 465 y 438 millones de años | Estimación | Irisarri y otros, *Nature Ecology & Evolution*, 2017, leído ese día |
| Cuatro proteínas dan la misma rama; un tramo de 12 aminoácidos en una de ellas, que falta en plantas, en los demás seres con núcleo comparados y en bacterias | Referencia | Baldauf y Palmer, *PNAS* 90, 11558–11562 (1993), leído ese día en su resumen (PMC48023): actina, las dos tubulinas y el factor de elongación 1 alfa, que es la del tramo |
| Un único flagelo trasero como rasgo de los opistocontos | Referencia | Tikhonenkov y otros, *BMC Biology*, 2020 (PMC7147346), leído ese día: «A single, posterior flagellum is the defining characteristic of opisthokonts» |
| Los cuerpos de muchas células, por separado en animales y en hongos | Referencia | Medina y otros, *International Journal of Astrobiology* 2 (3), 2003, leído ese día: la multicelularidad apareció dos veces en los opistocontos |

Sin contrastar para esta nota, y correcto hasta donde sé: que así nadan los espermatozoides y las esporas de los hongos que aún las tienen nadadoras, y que los hongos que hacen setas perdieron el flagelo; que los cuerpos de muchas células aparecieron aparte también en las plantas; que un hongo no fabrica su alimento; y que aquel antepasado era una sola célula, que se deduce de lo anterior. «Después se han comparado genomas enteros y la rama se mantiene» se apoya en que los cuatro estudios fechados que se leyeron para la exposición la recuperan, no en una revisión leída para la nota.

`notas-check.js` vuelve a teclear las trece cifras y comprueba además cuatro cosas que el texto afirma sin dar la cuenta: que en el trío del humano, el champiñón y el roble el que queda fuera es el roble, y sin depender de una rama en debate; que el extremo reciente del estudio dibujado queda por encima de los extremos antiguos de los otros tres (por eso «no todos esos márgenes se tocan»); que el último de ellos cubre más de cuatro quintos del margen del champiñón y el humano («se solapa casi entero»), y que los 465 millones de años del tiburón caben en los 582 del margen.

Dos frases son interpretación y no dato: que «el orden es lo firme y las fechas no», y que lo que se solapa «es la duda sobre cada fecha, no el orden». La segunda es cierta en el estudio que fecha los dos antepasados sobre un mismo árbol, y la nota lo dice así.

La figura (`ramas`) es nueva: tres ramas y dos manchas sobre una regla uniforme de 0 a 2 500 millones de años. En la exposición la regla es logarítmica; aquí se quiso que el margen de 582 millones de años se viera con su tamaño de verdad al lado de las ramas.

### Por qué no tienes un billón de antepasados (`billon`, de El árbol que no cabe)

| Dato | Nivel | Fuente |
|---|---|---|
| 1,1 billones de puestos en la generación 40; 536 870 912 en la 29; 1 024 y 1,05 millones en la 10 y la 20 | Resultado exacto | 2 elevado al número de la generación |
| 30 años por generación y nacer en 2000; mando de 25 a 35 | Convenio | El de la exposición. Tremblay y Vézina, *American Journal of Human Genetics*, 2000, leído el 16 de diciembre de 2026 para la exposición: 28,9 años por las madres y 34,5 por los padres en Saguenay |
| Entre 320 y 350 millones de personas hacia 1130; 220 millones en el año 800 | Estimación | Tabla histórica de la Oficina del Censo de Estados Unidos (revisada el 4-12-2025), leída entera dos veces ese día. Lo de 1130 se interpola entre 1100 (301–320) y 1200 (360–450); la del año 800 es la más baja de las dos que da (220–224) |
| 117 000 millones de nacidos hasta 2022; más puestos desde la generación 37 | Estimación | Kaneda y Haub, Population Reference Bureau, 2022, leído ese día: 117 020 448 575 |
| 62 puestos y 32 personas; 32 y 18 en la quinta generación; Fernando I, 5 veces; padres tío y sobrina | Referencia | Recuento propio sobre los padres que da Wikidata, cotejados con la Wikipedia en inglés (ver `abuelos-NOTAS.md`) |
| log₂ n y 1,77 · log₂ n | Resultado exacto, de un modelo | Chang, *Advances in Applied Probability*, 1999, leído ese día en una versión de 1998 |
| Generaciones 7 y 14; 80 antepasados de todos y 20 de nadie | Estimación | La tirada de entrada del pueblo de 100 de la exposición |
| 1415 a. C. y 5353 a. C.; 55 d. C. y 2158 a. C.; Tasmania, aislada hace entre 9 000 y 12 000 años | Estimación | Rohde, Olson y Chang, *Nature*, 2004, leído ese día y otra vez el 24 de diciembre, que es cuando se cambió el aviso: lo de «muy tentativas» lo dicen de otras dos fechas |
| 2 257 europeos; millones de puestos en común en 1 000 años, y de personas distintas, miles como poco | Estimación | Ralph y Coop, *PLoS Biology*, 2013, leído dos veces ese día, la segunda para esta nota: «individuals from opposite ends of Europe are still expected to share millions of common genealogical ancestors». Y otra el 24 de diciembre: cuentan caminos del árbol, y «these must still represent at least thousands of distinct individuals» |
| 436 de 1 024; 475 con la cuenta aproximada | Estimación | El modelo de herencia de la exposición, y Coop (gcbias.org, 2013), leído ese día |
| 22 pares, unos 67 cortes por generación, unos 2 700 trozos desde la generación 40 | Estimación | Los mapas de Bhérer, Campbell y Auton (2017): 26,06 morgans en los hombres y 40,87 en las mujeres; 44 + 66,93 × 39, con dos cifras |
| Carlomagno, coronado emperador en el año 800 | Referencia | Fecha histórica. Cotejada solo en una fuente secundaria (History.com: el 25 de diciembre de 800) |

El apartado de Carlomagno es una inferencia y la nota lo dice así. Ningún estudio leído lo nombra: Ralph y Coop no hablan de él ni de ninguna persona. Lo que sí escriben es que sus resultados muestran que «all Europeans are genealogically related over very short time periods» y que dan apoyo a los modelos que predicen una ascendencia común cercana de todos los humanos, que son los de Chang y de Rohde. La inferencia no sale de los millones, que son puestos, sino de esta otra frase suya, que desde el 24 de diciembre está en la nota: «so long as populations have mixed sufficiently, by 1,000 years ago everyone (who left descendants) would be an ancestor of every present-day European». La nota no afirma que la descendencia de Carlomagno haya llegado hasta hoy: la frase es condicional. Y no da ninguna probabilidad.

Sin contrastar para esta nota, y correcto hasta donde sé: que Joseph Chang es estadístico; que «colapso del árbol» (*pedigree collapse*) es el nombre que le dan los genealogistas. Son cuenta propia: los 8 puestos y 6 bisabuelos del hijo de dos primos hermanos, y que log₂ n es la generación en la que el árbol de cualquiera tiene tantos puestos como gente hay en el pueblo (2 elevado a g igual a n). «De casi todos tus antepasados de entonces no llevas nada» se apoya en que los trozos que llegan de la generación 40 son unos 2 700 y en que, en una población que se mezcla, los antepasados de hace 40 generaciones son casi todos los que entonces dejaron descendencia, o sea millones de personas. Eso sale de los modelos, no de la medida de Ralph y Coop.

`notas-check.js` vuelve a teclear las 47 cifras y comprueba además lo que el texto afirma sin dar la cuenta: que la generación 28 cabe y la 29 no; que los puestos pasan de los nacidos justo en la 37; que la generación 40 cae en el año 800 y es la primera con más de un billón de puestos; que el hijo de dos primos hermanos tiene 6 bisabuelos; que log₂ 100 redondea a la generación 7, la misma en que el árbol de un vecino deja de caber en el pueblo; que en los datos de la exposición los padres de Carlos II son tío y sobrina, y que el enlace del emperador Fernando I lleva a un puesto suyo.

No lleva figura: el dibujo de esta nota es la sala 1 de la exposición, y el botón abre en ella la generación 40.

### Por qué el cielo no es violeta (`violeta`, de Por qué el cielo es azul)

Todas sus cifras salen de la cuenta de la exposición y cambian con ella: ninguna está tecleada en el texto.

| Dato | Nivel | Fuente |
|---|---|---|
| El azul de 450 nm se desvía 6 veces más que el rojo de 700 nm (6,07); el violeta de 400 nm, 1,6 veces más que ese azul y casi 10 veces más que el rojo; 5,86 con la regla de la cuarta potencia | Referencia | Secciones eficaces de Bodhaine, Wood, Dutton y Slusser, *Journal of Atmospheric and Oceanic Technology*, 1999. Su tabla 3 se releyó el 21 de diciembre de 2026 (con una herramienta que resume) y la fórmula de la exposición la reproduce al 0,003 % |
| De la luz desviada con el Sol en el cenit, el 39 % de la energía entre 380 y 450 nm y el 19 % entre 450 y 490 nm; máximo hacia los 400 nm | Estimación | Cuenta de la exposición con el espectro solar de referencia TSIS-1 HSRS (ver `cielo-NOTAS.md`). Dónde acaba el violeta es un convenio, el de `TONOS` |
| Ese violeta pone el 1,3 % del brillo | Estimación | La misma cuenta, pesada con la curva de luminosidad del observador de la CIE de 1931 |
| Los conos S tienen el máximo hacia los 440 nm y a 400 nm responden 18 veces menos (17,65) | Referencia | Fundamentales de conos de la CIE (2006), por unidad de energía. El máximo sale de las bandas de 5 nm de la exposición, redondeado a 10 nm; lo de 400 nm es la fila de la tabla, tecleada (0,05665002 del máximo), porque ahí la curva se dobla cada 5 nm y una media de banda no dice lo que vale en un punto. La comprobación la coteja con la banda de 395 a 400 nm, que es la media de esa fila y la anterior |
| Un azul de 476 nm con tanto blanco que pone el 16 % del brillo; pureza del 40 %; 476 nm también con un Sol plano | Estimación | Cuenta de la exposición. El blanco es la luz del Sol antes de entrar en el aire; «pone el 16 % del brillo» es la pureza colorimétrica y el 40 %, la de excitación (ver la decisión 3 de `cielo-NOTAS.md`) |
| 474 nm para un cielo ideal y 476 nm para uno medido | Referencia | Smith, *American Journal of Physics*, 2005, leído dos veces ese día con una herramienta que resume |
| El Sol del horizonte cruza 38 veces más aire | Estimación | Cuenta de la exposición con la atmósfera estándar de 1976 y el aire curvando los rayos: 38,1. La fórmula de Kasten y Young (1989), tecleada en la comprobación, da 37,92; su artículo no se ha leído en su fuente |
| Lo que llega derecho del Sol del horizonte equivale a un naranja de 593 nm | Estimación | Cuenta de la exposición: solo aire limpio, sin polvo ni bruma, que en un día de verdad quitan más luz y cambian el tono |

Lo que la nota afirma sin dar cifra y de dónde sale. Que el Sol «da menos luz violeta que azul»: es así por nanómetro en la tabla del Sol, y la comprobación lo vigila. Que con un Sol plano el tono es el mismo: 476,1 nm en los dos casos. Que el ozono, dentro de lo visible, absorbe sobre todo el amarillo y el naranja: es su banda de Chappuis, con el máximo hacia los 600 nm en la tabla. Que con el Sol alto apenas cambia el color del cielo: en el modelo, el cenit con el Sol a 60° pasa de 476,9 nm con una pureza del 37,8 % a 477,1 nm con el 36,6 % al quitarlo. Que pinta mucho cuando el Sol se ha puesto: con el Sol 4° bajo el horizonte, el cenit pasa de 475 a 580 nm. Todo eso es del modelo de la exposición, con sus límites (una sola desviación, aire limpio).

Dos frases son mías y no de una fuente. «Como lo son las nubes»: que las gotas de una nube, mucho mayores que la longitud de onda, desvían todos los colores casi por igual es física conocida, pero no se ha contrastado para esta nota y la exposición no lo calcula. «Otro ojo, con otros conos, vería otro cielo» es una inferencia de la cuenta: la nota no dice qué vería ningún animal.

La nota no dice que la explicación de siempre sea falsa. Dice qué parte pone el aire (que la luz del cielo se cargue hacia las ondas cortas) y qué parte pone el ojo (que de esa luz salga un azul pálido). La idea es la del artículo de Smith, que se cita; el texto, el orden y las cifras son propios.

`notas-check.js` vuelve a hacer la cuenta sin las funciones de la exposición, de la que solo toma las tablas por bandas: lo que el aire desvía, con siete filas de la tabla 3 de Bodhaine y otros tecleadas otra vez y unidas con una ley de potencias; el color puro equivalente, cortando el contorno de los colores puros con la recta que sale del blanco; y el aire del horizonte, con la fórmula de Kasten y Young. Comprueba además que en la luz desviada hay más violeta que azul, también por nanómetro; que el tono cae entre los dos de Smith con menos de 4 nm de diferencia; y lo que se dice del ozono de día y con el Sol puesto, esto último con el modelo de la exposición, que ahí no se rehace.

No lleva figura: el dibujo de esta nota es la sala 1 de la exposición, y cada enlace del texto la abre en el estado del que habla (el Sol plano, el aire gris, la puesta de sol) o lleva a la hora azul de la sala 2.

### Por qué Groenlandia parece tan grande como África (`groenlandia`, de El mapa que miente)

Las cifras de las dos piezas y las del casquete salen de la geometría de la exposición y cambian con ella. Van tecleados en el texto los años (1569, 1772, 2018, 1775, 1827), la votación de las Naciones Unidas con su fecha y lo que está achatada la Tierra.

| Dato | Nivel | Fuente |
|---|---|---|
| África mide 14 veces lo que Groenlandia (13,98): 30 283 585 km² frente a 2 166 086 km² | Referencia | Anuario demográfico de las Naciones Unidas de 2024, tabla 3, leída el 22 de diciembre de 2026 con una herramienta que resume. Groenlandia es una fila. África es la suma de las filas de sus países y territorios (28 405 585 km²) más Sudán, que el anuario deja en blanco y se toma del Banco Mundial (1 878 000 km²). `mapa-check.js` teclea las filas y repite la suma |
| Mercator multiplica la superficie de Groenlandia por 16,4 (16,38) y la de África por 1,12 (1,115); llevada a 2° N, Groenlandia queda en × 1,01 | Estimación | Cuenta de la exposición, siguiendo el contorno de las siluetas de Natural Earth a escala 1:50 millones sobre una Tierra esférica (ver `mapa-NOTAS.md`). Con el elipsoide o con otra costa no se ha calculado |
| En el mapa de Mercator, Groenlandia ocupa un 5 % más que África (5,04 %) | Estimación | La superficie de referencia de cada una por lo que el mapa la agranda |
| Groenlandia va de los 60° a los 84° de latitud (59,82° y 83,60°) | Referencia | Los extremos de su silueta de Natural Earth, redondeados al grado. No se han cotejado con otra fuente |
| A 60°, la superficie se multiplica por 4; a 80°, por 33 (33,16) | Exacto | El inverso del cuadrado del coseno de la latitud |
| Los mapas de internet se cortan a 85,05° | Convenio | atan(senh π): la latitud a la que el mapa de Mercator queda cuadrado. Que Google Maps usa Mercator y lo corta hacia los 85° para que el mapa sea cuadrado lo dice su documentación, leída ese día. Que lo usen «casi todos» los mapas de internet viene de una fuente secundaria (Wikipedia, «Web Mercator projection») |
| Casquete de 3 000 km: borde de 18 161 km frente a los 18 850 km del círculo plano; faltan 689 km; hay que estirarlo un 3,79 % o dejar vacío el 3,7 %. Con medio mundo queda vacío el 36 %; con 10 km faltan 2,58 cm | Exacto | Fórmulas cerradas sobre una esfera de 6 371,0088 km de radio. Exacto para esa esfera: la Tierra está achatada un 0,3 % |
| 164 votos a favor, 1 en contra y 6 abstenciones, el 4 de septiembre de 2026 | Referencia | Nota de prensa GA/12779 de las Naciones Unidas, leída con una herramienta que resume. El texto de la resolución no se ha leído, y la nota lo dice |
| Mercator presentó su mapa en 1569; Lambert, el suyo en 1772 | Referencia | Snyder y Voxland, *An Album of Map Projections* (Servicio Geológico de Estados Unidos, Professional Paper 1453, 1989), leído el 22 de diciembre de 2026 en la copia de la Universidad Estatal de Pensilvania, con una herramienta que resume. En la ficha del cilíndrico de Lambert el año sale ilegible en esa copia; el 1772 se lee en otra ficha del mismo álbum, la del Mercator transverso, que Lambert presentó el mismo año |
| Equal Earth es de 2018 | Referencia | La ficha del artículo de Šavrič, Patterson y Jenny en la Universidad de Monash (*International Journal of Geographical Information Science*, 33 (3), 454–465: el volumen es de 2019) y Wikipedia, que lo fecha el 7 de agosto de 2018. El artículo no se ha leído: sus coeficientes se cotejan con PROJ |
| Euler lo demostró en 1775 y Gauss explicó por qué en 1827 | Referencia | De segunda mano, y la nota lo dice. Lo de Euler, por Papadopoulos (arXiv 2009.01348, 2020), que avisa de que ya se deducía de la geometría esférica de los griegos. Hasta el 24 de diciembre la nota daba a Gauss la demostración (ver `mapa-NOTAS.md`) |

Lo que la nota afirma sin dar cifra y de dónde sale. Que el mapa de Mercator se hizo «para los marinos» y que en él un rumbo fijo es una recta: el álbum de Snyder y Voxland dice que se presentó «para uso en la navegación», y el manual de Snyder (1987), que en él todas las líneas de rumbo constante salen rectas. Que Groenlandia, llevada al ecuador, «cabe entera dentro de África»: la comprobación gira sus vértices y mira que caen todos dentro de la silueta de África. Que entre los dos extremos del mando «no se conserva ni lo uno ni lo otro»: es el marcador de la exposición (`ENTRE`). Que una esfera no se puede poner plana «por pequeño que sea el trozo»: el resultado de Euler vale para cualquier parte de la esfera, y el teorema de Gauss habla de cada punto.

Tres frases son mías y no de una fuente. «Tiene su lógica: como conserva los ángulos, una calle se ve con su forma lo mismo en Quito que en Oslo»: es una consecuencia de que el mapa conserve los ángulos, no el motivo documentado de quienes lo eligieron. «Para comparar países no sirve» es un juicio; el álbum de Snyder y Voxland dice que se usa a menudo, de forma inapropiada, como mapa del mundo. Y «todos los mapas del mundo mienten, y cada uno elige en qué» es la tesis de la exposición.

`notas-check.js` vuelve a hacer la cuenta sin la geometría de la exposición, de la que solo toma las siluetas: las descifra, las recorre por franjas de latitud de cinco milésimas de grado y suma lo que ocupa cada franja en el mapa y en la esfera. Para llevar Groenlandia al ecuador parte sus lados y gira cada punto con cuatro giros escritos allí. Las dos cuentas de Groenlandia difieren en la quinta cifra (16,3789 la de la exposición, 16,3782 la de la comprobación) porque la exposición parte los lados de una silueta cada grado y une los puntos con rectas en su propio plano; con trozos veinte veces menores coinciden hasta la séptima. El casquete se rehace con sus fórmulas, y el de 10 km, con la serie de a − sen a.

Las dos figuras se dibujan con los mapas de la exposición. La primera lleva los dos mapas a la misma escala y con el ecuador a la misma altura: lo que se compara es cuánto sitio ocupa cada pieza. La segunda dibuja los gajos como los pinta la sala 3 al cortar.

Cada enlace abre la exposición donde se ve la cifra que cita la frase. El de las dos salidas del casquete («cortarlo en gajos y dejar huecos, o estirarle el borde un 3,79 %») abre la sala 3 en el modo de estirar, que es donde se lee ese 3,79 %; el modo de cortar está en el botón de al lado. Una prueba de navegador pulsa los ocho enlaces en los dos idiomas y lo mira.

### Por qué una molécula de CO₂ dura 4 años en el aire y el exceso, miles (`cuatro`, de Cuánto tarda en irse el CO₂)

Las cifras salen de los datos y de las cuentas de la exposición y cambian con ella. Van tecleados en el texto los años y las citas de los informes del IPCC, lo que dicen los tres artículos de la discusión, la mitad del carbono 14 a los 10 años y el margen de la mitad del exceso (de 15 a 143 años): los tres últimos los vigila la comprobación.

| Dato | Nivel | Fuente |
|---|---|---|
| En el aire hay 904 000 millones de toneladas de carbono; cada año bajan 130 000 millones a las plantas y 80 000 millones al mar; de ahí, 4,3 años | Estimación | Global Carbon Budget 2026, manuscrito en discusión (essd-2026-895), figura 2 y apartado 3.5.1, leído el 22 de diciembre de 2026. La cantidad es la de 2025; los dos flujos, los del intercambio natural, para los que el pie de la figura cita el sexto informe del IPCC (2021). Hasta el 24 de diciembre la nota decía que eran medias de 2016–2025, y no lo son. Por qué no se los atribuye al IPCC, en `co2-NOTAS.md`, «Lo que no cuadra». Al publicarse pueden cambiar |
| De lo que baja se quedan 5 500 millones, el 2,6 %: 3,0 en el mar y 2,5 en la tierra | Estimación | El mismo manuscrito: 3,0 ± 0,6 y 2,5 ± 0,8 GtC al año (en el cuerpo, ± 0,7 la tierra) |
| El IPCC dice «unos 4 años» | Referencia | Glosario del quinto informe, grupo I (2013), en *lifetime*: «turnover time is only about 4 years» |
| En 1964 había 1,9 veces el carbono 14 de antes (1,88); a los 20 años quedaba el 27 % de lo que sobraba, y a los 10, la mitad (49,5 %) | Referencia | Graven y otros (2017), tabla S1, hemisferio norte. «Antes» es 1950 |
| A los 20 años, 28 granos de más y 8 de los que se soltaron, de 47 | Estimación | El exceso, de los archivos de Joos y otros (2013), sobre el aire de 2010; las moléculas, de Jeltsch-Thömmes y Joos (2020), tabla 2, un modelo sobre el aire de antes de la industria. Son dos aires distintos, y la tabla de la nota lo dice |
| La mitad del exceso, a los 45 años; el 41 % a los 100 y el 25 % a los 1 000 | Estimación | Joos y otros (2013): media de 15 modelos (9 a los 1 000 años) y dos desviaciones típicas |
| Entre el 2 y el 7 % a los 100 000 años | Estimación | Archer (2005), Jeltsch-Thömmes y Joos (2020) y Kaufhold y otros (2025). Cómo se leen los coeficientes del tercero está en `co2-NOTAS.md`, decisión 8 |
| Entre 50 y 200 años, en 1990; sin un solo tiempo, en 2001 | Referencia | IPCC, primer informe, grupo I, tabla 1.1; tercer informe, grupo I, nota al pie de la tabla 1 |
| Un artículo de 2017: 4 años y 4,3 % | Referencia | Harde, *Global and Planetary Change* 152, 19–26. Leído solo en su resumen, citado por otros |
| Ocho investigadores: «un malentendido fundamental del ciclo del carbono» | Referencia | Köhler y otros siete, en la misma revista (2018), pp. 67–71, leído ese día con una herramienta que resume; la cita es literal: «to conflate residence time and adjustment time is a fundamental misunderstanding of the carbon cycle» |
| Un artículo de 2023: el segundo tiempo nunca es mayor que el primero ni pasa de unos 5 años | Referencia | Stallinga, *Entropy* 25 (2), 384, leído ese día con una herramienta que resume. No se ha encontrado una respuesta publicada, y la nota no dice que la haya |

La nota nombra las revistas y no a los autores en el texto; los nombres están en las fuentes. No dice que el artículo de 2017 se retirara, porque no se retiró: la revista publicó la respuesta y un editorial sobre cómo se había revisado.

Lo que afirma sin dar cifra: que las plantas y el mar devuelven casi todo lo que recogen es la resta de las dos primeras filas; que al mar le cuesta porque se gasta el carbonato es la sala 3 de la exposición; que el agua del fondo tarda siglos en salir a la superficie es conocimiento general. El hotel es una comparación mía: en él todos los huéspedes se quedan lo mismo y en el aire no.

`notas-check.js` no usa ni las tablas ni las cuentas de la exposición: teclea las cifras de cada artículo, rehace las sumas de exponenciales y busca la mitad paso a paso. El exceso lo compara con el ajuste de la tabla 5 de Joos y otros solo entre los 15 y los 100 años, donde no se aparta un punto de la media de los modelos; antes se aparta hasta 2,2. Mira también que los puntos del carbono 14 vayan primero por encima de la curva de las moléculas y al final por debajo, que es lo que dicen la figura y la tabla.

### Por qué tu cuerpo no se renueva entero cada siete años (`siete`, de El censo de tu cuerpo)

Las cifras salen de los datos y de las cuentas de la exposición y cambian con ella. Van tecleados en el texto los 37 y 38 años de las dos personas del músculo, las dos y las cinco de las neuronas, los años (1964, 1854 y 2005), los 7 a 10 años de Frisén, los 80 días, el casi 40 % del corazón y la familia del ejemplo (80 años y 40 de media). De esos, la comprobación solo mira que sean los mismos en los dos idiomas; los de las neuronas y el músculo los vigila la de la exposición, en sus fichas. Cómo se ha leído cada fuente está en `cuerpo/cuerpo-NOTAS.md`.

| Dato | Nivel | Fuente |
|---|---|---|
| De hace siete años quedan el 1,6 % de las células y el 50 % de su peso (de 1,4 a 3,8 y de 41 a 63) | Estimación | El modelo de la exposición. El margen no es un error estadístico: es el cuerpo entero con todas las duraciones más cortas o con todas las más largas |
| Quedan el 6 % a los 120 días y el 26 % a los 80; pesando, el 78 % a los 80 | Estimación | El mismo modelo |
| 30 billones de células; 84 de cada 100, glóbulos rojos; el músculo y la grasa, el 0,2 % de las células y el 71 % de su peso | Estimación | Sender, Fuchs y Milo (2016), con su hoja de cálculo. Su texto dice un 75 % del peso; con su hoja sale el 71,5 |
| Glóbulos rojos, 106 días; plaquetas, menos de diez; epidermis, 39; forro del intestino, 3,5 | Estimación | Khera y otros (2015); Wessels y otros (1985), 224 horas; Weinstein y otros (1984); Darwich y otros (2014) |
| Músculo, 15,1 años de media, en dos personas; grasa, un 8 % al año | Estimación | Spalding y otros (2005) y (2008): 8,35 ± 6,6 % al año |
| Hígado, menos de tres años de media | Estimación | Heinke y otros (2022) |
| Las células del músculo del corazón se cambian un 0,5 % al año en la vida adulta y casi un 40 % en toda una vida | Estimación | Derks y otros (2024), que es como el grupo de Bergmann resume hoy sus trabajos de 2009 y 2015. Hasta el 24 de diciembre la nota decía «a los 50 años el 55 %», de 2009 |
| Neuronas de la corteza: del año de nacer en dos personas, y sin rastro de las bombas en las otras cinco | Referencia | Bhardwaj y otros (2006), en su tabla: solo en quien nació después de las pruebas nucleares se puede leer el año |
| El carbono 14 del aire casi se dobló hacia 1964 | Referencia | Graven y otros (2017): 1,88 veces el de 1950, en el hemisferio norte |
| La mitad del agua, en 7 días | Referencia | Yamada y otros (2022): un 9,9 % al día de los 18 a los 40 años; ln 2 / 0,099 |
| La frase, en 1854: «a perfectly new body once in every seven years, or even less» | Referencia | *Household Words*, 23 de diciembre de 1854, pág. 456. No se ha buscado si hay otra más antigua, y la nota dice «ya decía», no «por primera vez» |
| De 7 a 10 años de media, según Frisén | Estimación | CORDIS, 12 de agosto de 2005. No está en el artículo de ese año |
| Un cuerpo nuevo cada 80 días | Referencia | *Scientific American*, abril de 2021, leídas las dos frases que se usan |

Lo que afirma sin dar cifra: que en 80 días se fabrican casi tantas células como hay, y que la mayoría son de la sangre, lo exige la comprobación; que una célula cambia sus piezas mientras vive y que el ADN de una que ya no se divide no se toca es lo que supone el método de Spalding y otros. La familia del recién nacido y su abuela es una comparación mía.

`notas-check.js` no usa ni los datos ni las cuentas de la exposición: teclea el censo y las duraciones de cada estudio, suma por tandas lo que queda de lo que vive un plazo y saca el recambio del músculo siguiendo su edad media paso a paso. Coincide con la exposición en una décima de punto en once momentos, contando y pesando.

### Cuándo empieza un imperio (`imperio`, de Mientras tanto)

Los años, quién da cada uno y las cuentas de la segunda figura salen de los datos de la exposición y cambian con ella. Van tecleados en el texto 1468, 1586 y 1945, los mil kilómetros de Cuzco al alto Loa y los cuatro que mandaban en 1603; la comprobación vuelve a medir la distancia y a mirar que los cuatro reinaran todo ese año. De dónde sale cada fecha está en `mientras/mientras-NOTAS.md`.

| Dato | Nivel | Fuente |
|---|---|---|
| 1600, 1603 y 1615, el principio del sogunato Tokugawa | Referencia | Los hechos: Universidad de Columbia, «Japón se unifica», y Nippon.com para el castillo de Osaka. Que cada institución empiece en uno: las líneas de tiempo de Columbia (1600), Larousse (1603) y la cronología del museo Met (1615) |
| De 261 principios y finales de estados, en 115 las fuentes no coinciden | Exacto | Cuenta propia sobre las lecturas de la exposición, en los lugares que enseña al entrar. Dos páginas de una misma casa son una fuente |
| Cuando no coinciden, la mitad se separa 50 años o más antes del año 1000, y 1 desde 1500 | Estimación | La misma cuenta. Con otras fuentes saldrían otros números |
| Safávidas, 1722 y 1736; Vijayanagar, 1565 y 1646; Malí, hasta 1645 | Referencia | Las fichas de la exposición |
| Los songhai le quitan a Malí casi todas sus tierras en 1468 | Referencia | World History Encyclopedia, cronología del Imperio de Malí. Una sola fuente, y de divulgación |
| Kublai proclama la dinastía Yuan en 1271 y acaba con los Song en 1279 | Referencia | Museo Nacional de Arte Asiático, Smithsonian |
| 1438, de una crónica de 1586 que Rowe prefirió en 1945 | En debate | Ogburn, *Radiocarbon* 54, 2012: Rowe dio preferencia a Miguel Cabello Balboa |
| Los incas, en el alto Loa entre 1401 y 1437 | En debate | Murphy y otros, *Radiocarbon* 66, 2024: intervalo del 95 %, con la mediana en 1420. Fecha la llegada a esa comarca, y no el principio del imperio |
| 476 y 1453, las dos caídas de Roma | Convenio | Las fichas de la exposición; cómo se llamaban a sí mismos los bizantinos, en el museo Met |

Lo que afirma sin dar cifra: que la fecha de un principio depende de qué se cuente es la lectura propia de esos 115 casos, y no de un estudio. Se han repasado uno a uno los cuatro que desde 1500 siguen separándose diez años o más; los demás, solo por programa.

`notas-check.js` no usa ni el lector de fechas ni las cuentas de la exposición: parte de `mientras-lecturas.js`, que es la segunda copia de las lecturas, y decide por su cuenta qué dos fuentes no coinciden, la distancia a la que llega la mitad y cuáles quedan. Si una lectura nueva cambia los nombres que la nota da, falla.

La segunda figura pone la distancia en escala logarítmica, porque va de 1 a 800 años. Las rayas marcan la mitad de los que no coinciden, y no la de todos: 146 de los 261 coinciden y no están dibujados, y el pie lo dice.

Desde el 24 de diciembre de 2026 la exposición tiene más lugares de los que enseña al entrar (los de la reserva, que se ponen en la lista de lugares), y la nota cuenta solo los de partida (`DEFECTO`): lo dice en su segundo párrafo y en la tabla de cifras, y por eso lleva `cambio`. Con Inglaterra y Corea dentro, sus cifras eran otras, y desde 1500 quedaba un quinto caso, el final de la dinastía Joseon (1897 o 1910), que el texto no nombra: la comprobación fallaba. Se podía reescribir con los quince; se ha preferido que un lugar que entra en la reserva no le cambie las cifras a una nota publicada, y revisarla cuando se decida qué lugares se ven de partida. `notas-check.js` hace el mismo recorte por su cuenta. Sus enlaces a la exposición no dicen qué lugares se ven, y un enlace así abre los de partida, que son los que la nota cuenta, lo abra quien lo abra (decisión 57 de `mientras-NOTAS.md`; antes abría los que tuviera elegidos cada visitante); la validación de los enlaces a «Mientras tanto» (`vale`, en `notas-data.js`) admite ya los que lo digan (`l=`, con `MTT.pide` y escrito como lo escribe la página).

El 25 de diciembre de 2026 el autor decidió cuáles se ven de partida: catorce, los trece de antes y Etiopía (decisiones 85 y 89 de `mientras-NOTAS.md`). La nota se revisó entonces, como había quedado dicho. Sus cifras salen de los datos y cambiaron solas: los principios y finales son 261, y eran 253; en 115 las fuentes no dan el mismo año, y eran 114. El caso que se suma es anterior al año 1000 (son 69, y eran 68), la mitad se sigue separando 50 años o más antes del año 1000 y 1 desde 1500, y los cuatro casos modernos que el texto nombra son los mismos, así que del texto no hubo que tocar nada. Sí su botón, que decía «Trece lugares en el mismo año» en palabras: dice catorce, y `notas-check.js` exige desde ahora que ese número sea el de los lugares de partida de la exposición. Esta sección llevaba las cifras de una versión anterior (252 y 113, cuando la nota publicada decía ya 253 y 114) y se ha puesto al día.

### Por qué el Mediterráneo casi no tiene mareas (`mediterraneo`, de Dos mareas al día)

Las mareas de los puertos y las cuentas de todo el mar salen de los datos de la exposición y cambian con ella. Los relojes de los mareógrafos, las condiciones de los datos y qué es una marea «de un día» están en `mareas/mareas-NOTAS.md`. Van tecleados en el texto el Estrecho (14 km), los embalses, la superficie del mar, los vaivenes del Adriático, la marea de Gabes, los años de Alicante, el centímetro por hectopascal y lo de Julio César.

| Dato | Nivel | Fuente |
|---|---|---|
| El 24 de diciembre de 2026: Cádiz, 3,16 m; Tarifa, 1,30; Málaga, 65 cm; Alicante, 20 cm; Venecia, 1,15 m | Estimación | Las ondas de TICON-4 y, en Alicante, las del atlas EOT20. Es la marea que ponen la Luna y el Sol, sin viento ni presión |
| Por el Estrecho entran de 42 a 51 km³ en cada marea | Estimación | Cuenta propia: el caudal máximo de la onda de la Luna, repartido como media onda. 2,96 millones de m³ por segundo, en García Lafuente y otros (2000, tabla 6); 3,6, en Bryden, Candela y Kinder (1994), que **no se ha leído**: lo citan los anteriores |
| Con esa agua, el Mediterráneo sube unos 2 cm; para un metro harían falta 2 500 km³ | Estimación | 2,5 millones de km², en el informe 1/2002 de la Agencia Europea de Medio Ambiente. No es la suma de las celdas de la exposición, que da 2,97 porque las de la orilla cuentan enteras |
| El Estrecho, 14 km en lo más angosto | Referencia | Sánchez Garrido y otros (2011) |
| En los embalses de la España peninsular caben 56 km³ | Referencia | Nota del MITECO del 18 de agosto de 2026: 56 043 hm³ |
| De Gibraltar al Líbano, 3 700 km | Referencia | Distancia en línea recta entre las dos puntas, a centenas |
| Un Mediterráneo cerrado se inclinaría unos 15 cm en cada punta | Estimación | Cuenta propia: lo que sube el mar del dibujo en cada celda, menos su media, con lo que cede el suelo (0,693). Salen 15,9 en el oeste, 13,9 en el este y 0,2 en medio |
| En 8 de cada 10 partes, la Luna mueve el mar menos de 20 cm | Estimación | EOT20: 82,1 % en las celdas de la exposición y 82,3 con el atlas sin resumir |
| El Adriático va y viene en unas 22 horas, o en unas 11 | Referencia | Ursella, Kovačević y Gačić (2014), que lo toman de Cushman-Roisin y otros (2001) |
| Gabes, casi 2 m | Referencia | Bouzaiene y otros (2025) |
| La mayor marea de Alicante en 2027, 19 cm | Estimación | Las ondas del atlas |
| Un hectopascal, un centímetro | Estimación | Apuntes de geodesia del IGN, apartado 6.6 |
| El cero de las alturas, de 1870 a 1874 | Convenio | Folleto de la estación de Alicante, del IGN: el mar, el clima y el tren |
| La marea que sorprendió a los de Julio César, en luna llena | Referencia | _La guerra de las Galias_, 4.29, en la edición comentada del Dickinson College |

Lo que afirma sin dar cifra: que la marea del océano no entra porque el Estrecho es estrecho lo explican Arabelos y otros (2011); que el Adriático va casi al compás de las mareas que llegan a su boca es la explicación corriente, y aquí solo se comparan los periodos. La taza de café es mía.

`notas-check.js` vuelve a calcular las mareas con otras fórmulas para la Luna, el Sol y el nodo (las de Pugh, 1987), y mira las curvas de cinco en cinco minutos. El Mediterráneo lo encuentra él solo, yendo de celda en celda desde las Baleares sin salir por el Estrecho ni por los Dardanelos, y cierra ese mar con una Luna que da la vuelta sobre el ecuador. También mira lo que dicen las figuras: que las pleamares de Cádiz, Tarifa y Málaga casi coinciden, y que la onda de la Luna solo pasa de 40 cm junto a Venecia, en Gabes y a la salida del Estrecho.

En el mapa de la segunda figura, el color cambia poco a poco de una celda a la siguiente. Cuatro celdas quedan a caballo de una tierra estrecha (dos en Calabria, una en Sicilia y una en el cabo Bon) y juntan dos mares que suben y bajan casi al revés: su media sale mucho menor que la marea de cualquiera de los dos. No cuentan para el dibujo (`A_CABALLO`, en `notas-figuras.js`), y ahí se pone la media de las celdas de al lado. Los enlaces de la nota abren la exposición a las tres de la madrugada, hora de España, recién pasada la pleamar de Cádiz: a esa hora el Atlántico está en cian junto al Estrecho y el Mediterráneo, casi sin color, que es lo que la nota pide mirar. A las seis, con el mar de Cádiz en su nivel medio, los dos lados se veían oscuros.

Para abrir el atlas, `notas-lib.js` le da a la exposición la función `atob` del navegador, que Node también tiene.

### Por qué la calefacción reseca el aire (`calefaccion`, de Relativa a qué)

Todas las cifras salen de las funciones y de los datos de la exposición y cambian con ellos: el aire de la calle es su ejemplo de la calefacción; la habitación y el cristal, su ejemplo del cristal frío, y la caja, la de su primera sala al abrirla. Van tecleados en el texto las temperaturas de la lista (0, 10, 20, 30 y 40 °C), los 30 y los 40 °C de la caja, la atmósfera de presión y el «alrededor de un 0,1 %» que separa la cuenta del programa de referencia. El salón de 50 metros cúbicos es de la nota (`SALON`, en su `caso`). Qué fórmulas son, qué se ha leído de cada fuente y qué no, está en `humedad/humedad-NOTAS.md`.

| Dato | Nivel | Fuente |
|---|---|---|
| 4,9, 9,4, 17,4, 30,5 y 51,3 g de vapor por metro cúbico con agua de sobra, a 0, 10, 20, 30 y 40 °C | Referencia | Cálculo con la presión de vapor de IAPWS-IF97 (ecuación 30), el factor del aire de Greenspan (1976) a una atmósfera y el vapor como gas ideal. CoolProp 8.2.0 da alrededor de un 0,1 % más |
| Con cada diez grados se multiplica por entre 1,7 y 1,9 | Referencia | La misma cuenta, de una marca de la gráfica a la siguiente: 1,94 de 0 a 10 °C y 1,68 de 30 a 40 °C |
| Del 100 % a 0 °C al 26 % a 20 °C; el aire se dilata un 7 % y pasa de 4,9 a 4,5 g por metro cúbico | Referencia | Cálculo a presión constante sobre un ejemplo. En una caja rígida saldría un 28 %, y la nota no lo dice: habla del aire de una casa |
| El aire añade menos de un 0,5 % | Referencia | El ajuste de Greenspan a los cálculos de Hyland, de 0 a 40 °C: lo más, un 0,47 %, a 40 °C |
| La caja: a 10 °C, 9,4 g en el aire y 10,6 g en el plato; el plato se acaba a 22,4 °C; después, 66 % a 30 °C y 39 % a 40 °C | Referencia | Cálculo, con la caja siempre en equilibrio |
| Aire a 20 °C y al 50 %: 8,7 g por metro cúbico y punto de rocío a 9,3 °C; a 5 °C deja 2,2 g | Referencia | Cálculo sobre un ejemplo. Los gramos que deja son los de cada metro cúbico de partida |
| Entre el 26 % y el 50 %, algo más de 4 g por metro cúbico (4,14): 207 g en un salón de 50 metros cúbicos | Estimación | Cálculo sobre un ejemplo: el tamaño del salón es de la nota |
| Cada grano de las figuras, 0,1 g | Convenio | El grano de la exposición (`GRANO`) |

Lo que afirma sin dar cifra: que el 100 % es el equilibrio entre el agua que sale del charco y la que vuelve, y que el aire «solo comparte el sitio», es la explicación corriente (NPL; Fraser, «Bad Clouds») y la definición de la guía de la OMM. Que el aire de una casa se renueva y recibe agua de las duchas y de las cazuelas se dice sin cifra, y no se ha leído en ninguna fuente: es para avisar de que el ejemplo no es una casa. El vaso de agua es mío.

`notas-check.js` no llama a las funciones de la exposición para esto: lleva tecleado lo que da CoolProp 8.2.0 para cada cifra (`HUMEDAD`), con una holgura declarada para cada una, que es lo que la cuenta de la página se aparta de ese programa. Lo que añade el aire se acota: más que el 0,413 % que da el programa a 20 °C y menos que el 0,5 % que dice el texto. También mira que cada enlace lleve a lo que dice su frase: que `#caja&t=22.5` sea la casilla del mando más cercana al final del plato que da ese programa, que `#aire&t1=20&h1=50&t2=9.5` sea la de su punto de rocío, que las dos salas se abran con el aire y la caja de la nota, y que las marcas de la gráfica sigan yendo de diez en diez grados, que es lo que el texto teclea.

La primera figura reparte los granos con la misma sucesión que la exposición, y la segunda caja es mayor en lo que el aire se dilata (su lado crece con la raíz de 1,07), para que los mismos granos quepan más sueltos. La flecha entre las dos está dibujada: ninguna de las dos tipografías trae ese signo. En la segunda figura, la línea del aire no es plana del todo porque a cada metro cúbico le toca algo menos al dilatarse, y el pie lo dice.

### ¿Se podrían ver hoy los dinosaurios desde otra galaxia? (`dinosaurios`, de Qué verían hoy de nosotros)

Todas las cifras salen de las funciones y de los datos de la exposición y cambian con ellos. El caso es la exposición como se abre: el cúmulo de Fornax, algo del largo de un tiranosaurio y el espejo justo. La fecha del fin de los dinosaurios es la de «Hace cuánto» y el largo del tiranosaurio, el de «Órdenes de magnitud», que la exposición lee de sus archivos al ensamblar; la nota los toma por el mismo camino (`mirada-partes.js`). «Hoy» es el día de la fecha de la nota. En el texto no va tecleada ninguna cifra, salvo los años de las fuentes y el «1» de dos marcas de la figura.

| Dato | Nivel | Fuente |
|---|---|---|
| El fin de los dinosaurios, hace 66,052 millones de años, con un margen de 43 000 años; su luz va hoy por unos 66 millones de años luz (66,2) | Referencia | Sprain y otros (2018), como lo da «Hace cuánto». Por dónde va su luz sale del universo de referencia de la base (`base-cosmos.js`), y coincide con astropy |
| El cúmulo de Fornax, a 65,2 ± 4,7 millones de años luz; la Tierra que llega hoy allí es la de hace entre 60,5 y 69,9 millones de años | Referencia | Blakeslee y otros (2009): 20,0 megapársecs, con dos márgenes, de 0,3 y de 1,4, que la exposición suma en cuadratura (1,43). Los años de viaje se toman iguales a los años luz: a esa distancia difieren un 0,2 %, mucho menos que el margen. Los dos extremos son la resta y la suma de las dos cifras que la nota tiene al lado, ya redondeadas (65,2 − 4,7 y 65,2 + 4,7), para que sumen como se leen; la cuenta sin redondear da 60,56 y 69,90 |
| El margen de la distancia es 109 veces el de la fecha | Referencia | Cociente de los dos anteriores: 4,67 millones de años luz entre 43 000 años |
| Un espejo separa un ángulo de 1,22 veces la longitud de onda partida por su diámetro | Resultado exacto | El criterio de Rayleigh: el primer cero de la función de Bessel J₁ entre π, 1,2197 |
| Desde Fornax, con luz de 550 nm: el Hubble (2,4 m) separa 18 años luz y el ELT (39 m), 1,1 | Referencia | Cálculo con esa fórmula. Los espejos, de la NASA y de ESO. Con el margen de la distancia, 18 ± 1 y 1,1 ± 0,1, y la nota dice «unos 18» |
| Para separar 10 m, un espejo de 4,4 ± 0,3 años luz: la distancia partida por 14,9 millones | Referencia | La misma cuenta, al revés, para un espejo entero y sin atmósfera delante. El margen es el de la distancia. La entrada dice «unos 4» |
| Para puntos a 0,5 m, unos 88 años luz; para ver redonda la Tierra, 32 millones de km | Referencia | La misma cuenta. Con el margen de la distancia, 88 ± 6 y 32 ± 2 |
| De aquí a Próxima Centauri, 4,25 años luz | Referencia | Paralaje de Gaia EDR3 (época 2016,0), traída al día de la nota con la velocidad de Kervella y otros (2017) |
| La Tierra devuelve al espacio el 29,4 % de la luz del Sol | Referencia | Albedo de Bond de la hoja de datos de la Tierra de la NASA (NSSDCA) |
| A la distancia de Fornax, un fotón por metro cuadrado cada 640 000 años; al espejo del Hubble, uno cada 140 000 años; al de 4,4 años luz, 67 trillones por segundo | Estimación | Orden de magnitud, con dos cifras: la luz que la Tierra devuelve, contada en fotones de la energía media de un cuerpo negro a 5 772 K y repartida por igual en todas direcciones |

Lo que afirma sin dar cifra: que un asteroide cayó en lo que hoy es Yucatán y se extinguieron los dinosaurios que no eran aves, como lo dice la ficha de «Hace cuánto»; que la luz se abre al pasar por un espejo y emborrona más cuanto menor es, que es óptica de libro de texto; que el Sol, sus planetas y la estrella más cercana serían un solo punto para el Hubble, porque caben en los 18 años luz que separa, y que una óptica mejor no rebaja la cuenta, que vale para un espejo entero. Lo que se hace de verdad, juntar la luz de espejos separados, lo cuenta la exposición en su nota «Un espejo de años luz», y esta nota no.

`notas-check.js` lleva tecleado lo que dan astropy 8.0.3 y scipy para cada cifra (`REF_MIRADA`), con una holgura de una millonésima: la constante de Rayleigh, el año luz y el pársec, la distancia de hoy a la luz que salió hace 66,052 millones de años (con el universo de Planck 2018) y las mismas fórmulas escritas otra vez. Lo que la nota toma tal cual de los datos va tecleado sin holgura. También mira que cada enlace lleve a lo que dice su frase: que «expo» y «luz» abran las salas como se abren y que la exposición siga abriéndose en Fornax, con algo del largo de un tiranosaurio y el espejo justo; que `#espejo&d=0.38` sea la casilla del espejo de 2,4 m, y que desde el sitio del último enlace (`#punto&lugar=trappist`) la exposición diga que se notarían el oxígeno y un radar. Que los dos extremos de Fornax sean, con sus decimales, la resta y la suma de la distancia y del margen que la nota da al lado, y que ninguno se aparte de la cuenta sin redondear más de una décima. Y que la figura tenga los seis renglones que dice su texto y los años de las fuentes sean los que citan las exposiciones.

En la figura, el punto del espejo que separa 10 m y el aro de la distancia a la estrella más cercana caen a menos de un punto de pantalla uno de otro: es lo que la nota quiere enseñar. La escala es logarítmica y el pie lo dice.

### Por qué no atraviesas la mesa si los átomos están casi vacíos (`mesa`, de Vacío para quién)

Todas las cifras salen de las funciones, de los datos y de la tabla de las nubes de la exposición, y cambian con ellos. El caso es la sala 1 como se abre, diez centímetros de plomo, y la sala 2 con el hidrógeno, el sodio y el hierro. El diámetro de la Tierra es el de «Órdenes de magnitud» y la distancia a Próxima, la de «Qué verían hoy de nosotros», que la exposición lee de sus archivos al ensamblar.

| Dato | Nivel | Fuente |
|---|---|---|
| A un neutrino del Sol le toca algo 1 vez de cada 610 000 billones en 10 cm de plomo; camino medio, 6,4 años luz; con 12 742 km de plomo, 1 de cada 4 800 millones; un muro de 4,2465 años luz deja pasar 52 de cada 100 | Estimación | Cálculo con la fórmula del choque con un núcleo entero, que a esta energía nadie ha medido, más el choque con electrones, medido por Borexino (2019). Sin margen: la nota dice que es un cálculo y que con solo lo medido serían unos 500 años luz |
| En 2026, CONUS+ contó 1 565 choques con un núcleo entero, con un margen de 155, donde la fórmula esperaba 1 701, con un margen de 198; con neutrinos del Sol, indicios de 2024; el núcleo de plomo saldría con menos de 2 eV | Referencia | CONUS+ (arXiv:2610.37318), XENONnT y PandaX-4T (2024), leídos sus resúmenes. Los 2 eV son 2E²/M con 0,423 MeV: cuenta de la exposición |
| 2 de cada 100 neutrones lentos cruzan 10 cm de plomo; camino medio, 2,7 cm | Referencia | Secciones eficaces de la tabla de Sears (1992), en el NIST |
| Rayos X de 60 keV, 0,18 mm de camino medio en plomo; electrones de 1 MeV, 0,69 mm como mucho; alfas de 5,5 MeV, 16 µm | Referencia | Tablas del NIST: atenuación de rayos X, ESTAR y ASTAR |
| La lámina de oro de unos 400 nm, unos 1 600 átomos de grosor: 1 de cada 20 000, desviada 90 grados de media (1909); con la fórmula, 1 de cada 31 000 | Referencia | Rutherford (1911), que cita la medida de Geiger y Marsden; la segunda cifra es su fórmula con un solo choque |
| 99,9999999999996 % hueco; el protón llena 4 partes de cada 1 000 billones | Exacto | Cuenta con el radio de Bohr y el radio de carga del protón (CODATA 2022). Lo que se discute es qué significa |
| El borde del hidrógeno, 152 pm; fuera queda un 7 % de la nube | Convenio | El de Rahm, Hoffmann y Ashcroft (2016): 0,001 electrones por radio de Bohr al cubo, sobre la solución exacta |
| El hierro, de 236 a 37 pm sin exclusión: 6,4 veces más estrecho y con 260 veces menos sitio; el sodio, 2 y 8 electrones en sus dos primeros pisos | Estimación | Con exclusión, cuenta de campo medio cotejada con las energías de referencia del NIST; sin ella, un modelo de la exposición. Las veces salen de los dos bordes como se dicen |

Lo que afirma sin dar cifra: que la solidez de la materia necesita el principio de exclusión, como lo cuenta Lieb (2004) de la demostración de Dyson y Lenard (1967); que el hidrógeno y el helio no cambian al quitarlo, porque sus electrones caben en el primer piso; y que la mano no atraviesa la mesa porque las nubes de sus átomos no se dejan meter una en otra.

`notas-check.js` lleva tecleado lo que da un programa independiente para cada cifra (`MESA`), y mira además los enlaces de la nota y que su figura lleve sus cinco puntos y sus rótulos.

La figura, «caminos», pone en una escala logarítmica, de una milésima de milímetro a un año luz y más, lo que recorre cada cosa en plomo antes de tocar algo o de pararse.

### ¿A qué velocidad te mueves sentado en el sofá? (`quieto`, de Sin moverte del sofá)

Todas las cifras salen de las funciones y de los datos de la exposición, y cambian con ellos. El caso es Madrid, los días de 2027 en que se va más deprisa y más despacio respecto a cada referencia, y la segunda sala como se abre, con una vuelta de dos horas y con la que deja sin peso en el ecuador.

| Dato | Nivel | Fuente |
|---|---|---|
| Madrid gira a 1 277 km/h alrededor del eje de la Tierra; el ecuador, a 1 674 | Estimación | Cálculo con el elipsoide WGS 84 (radio, achatamiento y giro leídos en su hoja de parámetros) y una vuelta sidérea |
| La Tierra va a 29,78 km/s de media alrededor del Sol, con 30,29 de máxima y 29,29 de mínima; la luz de las estrellas llega inclinada unos 20,5 segundos de arco | Referencia | Hoja de datos de la Tierra de la NASA; la exposición lo calcula día a día y redondea a lo mismo. La inclinación es v/c con la media. Que Bradley lo anunció en 1729 viene de una fuente secundaria (MacTutor) |
| El Sol gira en la galaxia a 247 km/s, con un margen de 4, medido con 147 regiones | Referencia | Reid y otros (2019), leído |
| El Sol va a 369,82 km/s respecto al fondo, con un margen de 0,11; el cielo se ve un 0,12 % más caliente hacia delante; 1,36 millones de cuásares dan más del doble, con 4,9 sigmas | En debate | Planck 2018 I, tabla 3, leído; Secrest y otros (2021), leído su resumen. La nota dice «si eso se debe a que nos movemos» |
| La galaxia va a 562 km/s respecto al fondo, con un margen de 4; 150 grados con el giro del Sol; unos 214 en contra y unos 125 de través; 562 y 247 suman 809 como números y 370 como flechas | Estimación | La resta de las dos anteriores, como vectores. La tabla de Planck da 565 ± 5 con otro giro del Sol; con sus datos, la misma cuenta da 565,5. El margen es el del giro del Sol, por arriba |
| De 341 a 400 km/s respecto al fondo a lo largo de 2027, 59 más; de 234 a 263 respecto a la galaxia | Estimación | Cálculo con la órbita de la Tierra, cotejada con astropy. Sin la hora: el giro pone o quita hasta 0,47 km/s |
| El giro quita el 0,35 % del peso en el ecuador y el 0,20 % en Madrid; el Sol tira con el 0,06 %, y su marea es 1 parte de cada 19 millones | Estimación | Cálculo con el WGS 84 y la constante del Sol |
| El Sistema Solar cambia de velocidad 7,33 km/s cada millón de años, con un margen de 0,51: 1 parte de cada 42 000 millones del peso | Referencia | Klioner y otros (Gaia EDR3, 2021), leído. El margen es el del azar |
| Con una vuelta cada 1 h 24 min no se pesaría en el ecuador; con 2 h, el giro quitaría el 29 % del peso en Madrid | Estimación | Un modelo de la exposición: una Tierra rígida, con la forma y la gravedad de hoy. La nota lo dice |

Lo que afirma sin dar cifra: que no hay una referencia quieta «de verdad»; que Madrid gira más deprisa que un avión de pasajeros; que lo que cae contigo no te empuja; y que 1 h 24 min es lo que tardaría un satélite a ras de suelo.

`notas-check.js` lleva tecleado lo que da un programa independiente para cada cifra (`QUIETO`), y mira además los enlaces de la nota, los meses en que cae cada extremo y que su figura lleve sus cinco flechas y sus rótulos.

La figura, «suma», pone las dos flechas grandes a la misma escala dos veces: una detrás de otra en línea recta, como si fueran números, y de punta a cola en el plano que las contiene, con la flecha que cierra el triángulo. Las fuentes se citan por su revista y su año, que van de memoria de los listados de arXiv donde se leyeron.

### ¿De qué tamaño sería la Tierra si fuera un agujero negro? (`moneda`, de Cuánto hay que apretar)

Todas las cifras salen de las funciones y de los datos de la exposición, y cambian con ellos. El caso es la masa de la Tierra en cuatro tamaños (el suyo, 1,5 veces su horizonte, 9/8 y dentro) y en uno de ejemplo, que es una casilla corriente del mando, entre 9/8 y 1,5 (`MONEDA.u` dice cuál); y, de lo que existe, PSR J0740+6620 y M87*.

| Dato | Nivel | Fuente |
|---|---|---|
| El horizonte de una bola con la masa de la Tierra mide 1,77 cm de ancho, y su radio, 8,87 mm; la Tierra mide 12 742 km, 718 millones de veces más; la moneda de un euro, 2,325 cm; el horizonte del Sol, 5,91 km, y el de la Luna, 0,218 mm | Referencia | Cálculo, 2GM/c², con la constante de la Tierra de «El reloj que adelanta», la del Sol de la resolución B3 de 2015 de la Unión Astronómica Internacional (leída en el resumen de Prša y otros, 2016) y la de la Luna de «Dos mareas al día»; los tamaños de la Tierra y de la moneda, de «Órdenes de magnitud» |
| De la luz de una linterna escapan 36 de cada 100 partes a 9/8 del horizonte (2,00 cm), 58 con 2,17 cm y toda desde 1,5 veces (2,66 cm) | Exacto | La solución de una bola que no gira con vacío fuera, con el cono de Synge (1966; sin leer: la fórmula, de Baines y Visser, 2023, leído, y cotejada con un programa independiente). La linterna reparte su luz por igual en todo el cielo: la nota lo dice |
| A 9/8 del horizonte, la velocidad para irse es el 94,3 % de la de la luz, una báscula marcaría 1,22 trillones de veces lo que en la Tierra y un reloj iría 3 veces más lento | Exacto | La misma solución. Que ninguna bola de fluido se sostiene por debajo es de Buchdahl (1959; sin leer: por los resúmenes de Heinzle, 2007, y de Andréasson, 2008). El peso se compara con el de una Tierra redonda y sin giro |
| De la Tierra, a su tamaño, hay que irse a 11,2 km/s; un reloj en su suelo atrasa 60,1 microsegundos al día, y 60,2 con su forma y su giro | Referencia | Cálculo con la misma constante; los 60,2 son la cifra de «El reloj que adelanta», con la constante de su reloj de referencia |
| PSR J0740+6620: entre 2,006 y 2,139 soles y entre 22,8 y 27,4 km de ancho, entre 1,81 y 2,31 veces su horizonte | Estimación | Riley y otros (2021), leído su resumen: 2,072 soles (+0,067 y −0,066) y 12,39 km de radio (+1,30 y −0,98). Los extremos son los de las cuatro esquinas de masa y radio; como los dos salen del mismo ajuste, el intervalo de verdad es algo más estrecho, y la nota lo dice |
| El horizonte de M87* mide entre 229 y 284 veces la distancia de la Tierra al Sol, con 6 500 millones de soles y un margen de 700; su densidad media es menor que la del aire | Estimación | Event Horizon Telescope (2019), leído su resumen: 6 500 ± 700 millones de soles. El ancho es el de un horizonte que no gira. La densidad media es un convenio, y la nota lo dice |
| Lo que cruza un horizonte con la masa de la Tierra llega al centro en 46,5 picosegundos como mucho | Referencia | Cálculo: π·GM/c³, el mayor tiempo propio posible |

Lo que afirma sin dar cifra: que los 9 mm que suelen darse son el radio; que de lejos no cambiaría nada y la Luna seguiría en su órbita; que a 1,5 veces el horizonte un rayo lanzado de lado da vueltas; que quien estuviera por debajo vería el cielo entero dentro de un círculo sobre su cabeza; que los agujeros negros de verdad salen de estrellas grandes o del centro de las galaxias; y que en el centro la teoría deja de valer.

`notas-check.js` lleva tecleado lo que da un programa independiente para cada cifra (`MONEDA`), con la fórmula del cono escrita otra vez, y mira además los nueve enlaces de la nota (que el del ejemplo sea una casilla corriente del mando entre 9/8 y 1,5), que el horizonte cabe en la moneda, que la luz sale toda hasta 1,5 veces y ninguna en el horizonte, que PSR J0740+6620 es lo más apretado con suelo de los once objetos, que M87* es menos denso que el aire en sus dos extremos, que los años que la nota teclea son los de los textos de la exposición y que la figura lleva sus cuatro puntos y sus diez rótulos.

La figura, «escapa», es la curva de la parte de la luz que escapa según el ancho de la bola, del horizonte a algo más de 1,5 veces, con cuatro puntos: el horizonte (ninguna), 9/8 (36 de cada 100), el ejemplo (58) y 1,5 veces (toda). La moneda se da con los decimales de su catálogo (2,325 cm), mientras que el rótulo de la exposición la redondea a tres cifras (2,33 cm). Las fuentes se citan por su revista y su año, que van de memoria de los listados de arXiv donde se leyeron.

## Cómo escribir una nota nueva

1. En `notas-data.js`, una entrada al principio de `NOTAS` (van de la más reciente a la más antigua): `id`, `expo`, `fecha`, `slug` en cada idioma, `enlaces` (al menos `expo`, el del botón final), `figuras` y `cifras`. Si la exposición no declara aún `fuentes` y `da` en `EXPOS`, se añaden: son sus archivos de matemáticas y datos, y los nombres que definen.
2. En `notas-textos.es.js` y `notas-textos.en.js`, la entrada de la nota con las mismas claves. Las cifras calculadas se escriben como `${c.clave}`; los miles, el «%» y las unidades tecleados, con espacio normal.
3. Si lleva figuras nuevas, una función por figura en `notas-figuras.js` y sus clases de color en `notas-styles.css`.
4. En `notas-check.js`, la entrada de `SABIDO` con cada cifra calculada por otro camino. Si no hay otro camino, una función que la acote con las demás, y se dice en la tabla de rigor.
5. Si es la primera nota de su exposición: el marcador `{{NOTAS}}` en la plantilla de la exposición (y su estilo) y `notas: '<id>'` en su build.
6. `node notas/notas-check.js`; ensamblar el sitio entero en `_site` y generar las imágenes de las páginas nuevas con `node base/base-compartir-gen.js _site <ruta…>`.
7. Probar en navegador los dos idiomas, cada enlace a la exposición y el enlace de vuelta; añadir la nota a la tabla del README y su tabla de rigor a este archivo.

Al revisar una nota ya publicada se le pone `cambio` con la fecha: va al mapa del sitio, al feed y a los datos estructurados. Si solo se ha revisado un idioma, `cambio: { en: '2026-12-24' }`: la página del otro no dice que ha cambiado. Así están las nueve que el 24 de diciembre de 2026 solo cambiaron en inglés, cuando se releyeron los 18 artículos sin el español delante (README, «Texto»).

## Límites conocidos

- Probadas en Chrome sin cabeza (escritorio, móvil vertical y apaisado). En Firefox y Safari no se han visto.
- El feed no se ha pasado por un validador externo; `notas-check.js` solo mira que esté bien formado en lo básico.
- La portada y las notas definen los mismos tokens por separado; no hay todavía una hoja de estilos de la base.
- La nota de la Luna habla de una fecha concreta (15 de marzo de 2027): no caduca, pero pasada la fecha conviene cambiar los tiempos verbales o el ejemplo.
- El índice no pagina ni agrupa por exposición: con pocas notas no hace falta.
- La nota del GPS da dos errores de posición que salen del modelo plano de su exposición; lo dice en el texto y en la tabla, pero quien solo lea la cifra puede tomarla por más de lo que es.
- La nota de los átomos da un reparto por fraguas que hereda la incertidumbre de un modelo. Lo dice, y da los dos casos extremos del carbono, pero la entrada, que es también el texto de la imagen para compartir, da el 76 % sin ese matiz.
- La figura de la nota del champiñón lleva el tiempo en una regla uniforme y la exposición, en una logarítmica: una misma mancha no mide lo mismo en una y en otra, y el pie de la figura no lo avisa.
- La figura de la nota de los gemelos lleva el tiempo hacia arriba siempre; el diagrama de la exposición lo lleva hacia la derecha en pantallas anchas. El pie de la figura dice hacia dónde va el tiempo.
- La nota del cielo da dos porcentajes que dependen de un convenio que la tabla del final dice y la entrada no: dónde acaba el violeta y empieza el azul (450 nm). Y su azul de 476 nm sale de un modelo de aire limpio: el cielo de un día concreto, con bruma, es más pálido.
- La nota del mapa dice «el mapa de siempre» y «casi todos» los mapas de internet: lo primero es una manera de hablar y lo segundo viene de una fuente secundaria. Su primera figura enseña Equal Earth con las dos piezas en su sitio, lejos del meridiano central; allí ese mapa, además de aplastar, inclina, y el pie solo dice que aplasta.
- La nota del Mediterráneo habla de un día concreto (24 de diciembre de 2026) y de un año (2027): pasados, conviene cambiar el ejemplo. Su segunda figura sale de celdas de un grado, que en el Adriático son 80 km de lado a lado: la marea de Venecia es la de su mareógrafo, no la del mapa.
- La nota del CO₂ se apoya en un presupuesto de carbono que aún es un manuscrito en discusión, y cita por su resumen el artículo de 2017 que critica. Las dos cosas están en sus fuentes; el texto no las repite.
- La nota de los imperios cuenta desacuerdos entre las fuentes que se leyeron, que son las que se dejaban leer: con las de un especialista en cada lugar habría otros. Lo que no depende de cuáles sean es lo que afirma, que muchos son de definición y que se estrechan al acercarse a hoy.
- La nota de la mesa da por cálculo lo de los neutrinos, que no tiene medida ni margen a esa energía, y un átomo sin exclusión que es un modelo de algo que no se puede probar. Las dos cosas van dichas en el texto y en su tabla.
- La nota del sofá da cifras de 2027 (los días de cada extremo) y no cuenta la hora; si todo el dipolo del fondo es movimiento está en debate, y lo dice. Su fecha, 31 de diciembre de 2026.
