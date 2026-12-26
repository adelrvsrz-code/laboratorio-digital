# Dónde se forjó cada elemento — notas de la exposición

La tabla periódica, pintada con otra pregunta: no cómo se comporta cada elemento, sino dónde se hizo. Cada casilla se reparte entre seis fraguas (el Big Bang, los rayos cósmicos, las estrellas pequeñas al apagarse, las grandes al estallar, las enanas blancas que estallan y las capturas rápidas de neutrones), y una segunda sala pone en la balanza el sistema solar, la Tierra, el mar, el aire, un cuerpo humano o un anillo de oro para ver qué parte de cada uno puso cada fragua. Un HTML autocontenido por idioma (unos 122 KB cada uno) generado a partir de los archivos `elementos-*` y de la base compartida (`base/`). Versión 1, de diciembre de 2026. Es la cuarta exposición que nace bilingüe.

| Idioma | En local | Ruta pública (cuando se despliegue) |
|---|---|---|
| Español (original) | `dist/donde-se-forjo-cada-elemento.html` | <https://escalario.com/donde-se-forjo-cada-elemento/> |
| Inglés | `dist/where-each-element-was-forged.html` | <https://escalario.com/en/where-each-element-was-forged/> |

## La idea que organiza todo

- **Un mapa de procedencias.** La tabla es la de siempre, con sus 118 casillas en su sitio, pero el color no dice a qué familia pertenece un elemento sino de dónde vino. Casi ninguno viene de un solo sitio: la casilla se parte en franjas, una por fragua, con el ancho de su parte.
- **Seis fraguas, nombradas por lo que pasa en ellas.** Cinco tienen lugar conocido. La sexta se nombra por el proceso, «capturas rápidas de neutrones», porque el proceso es seguro y el lugar no: se vio en un choque de estrellas de neutrones en 2017, y sigue en debate si esos choques bastan o hacen falta también supernovas raras. El autor aprobó contarlo así con el plan (11 de diciembre de 2026).
- **La certeza es parte del mapa.** No hay una tabla oficial de orígenes: los repartos salen de modelos, y de un modelo a otro cambian. La capa «certeza» pinta la tabla en tres niveles (establecido, estimación, en debate) y cada reparto va redondeado al 5 % para no aparentar más de lo que se sabe.
- **La balanza cambia la pregunta.** Vista en la tabla, cada casilla vale lo mismo. Pesadas, el hidrógeno y el helio son el 98,5 % del sistema solar y todo lo demás cabe en una esquina; contados los átomos de un cuerpo, 62 de cada 100 son hidrógeno del Big Bang.

Elemento memorable: la tabla que se deshace y se recompone en un mosaico a escala cuando se pesa algo, con cada elemento viajando de su casilla a su tesela. Todo es propio: dibujo, textos y código. Los datos son de dominio común y llevan su fuente abajo.

## Archivos

| Archivo | Qué es |
|---|---|
| `elementos-data.js` | Fraguas, símbolos, masas atómicas, repartos tecleados de los ligeros, tabla de procesos de los pesados y su regla, elementos sin origen, niveles de certeza, abundancias del sistema solar, recetas de las cosas, notas y recorrido. Sin texto |
| `elementos-mat.js` | Cuentas: sitio de cada casilla, redondeo por resto mayor, reparto de un elemento, fórmulas, masas, átomos, cuenta por fraguas y mosaico. Funciones puras, sin DOM |
| `elementos-textos.es.js`, `elementos-textos.en.js` | Todo lo que se lee, un archivo por idioma con las mismas claves, incluidos los 118 nombres |
| `elementos-app.js` | Estado, medidas, dibujo de las dos salas, controles, ficha, recorrido, enlace, entrada, arranque. Sin texto visible |
| `elementos-styles.css`, `elementos-template.html` | Estilos (derivados de `reloj-styles.css`) y esqueleto con los marcadores `{{CSS}} {{BASE}} {{TEXTOS}} {{MAT}} {{DATA}} {{APP}}`, `{{LANG}} {{SITIO}} {{CABECERA}} {{IDIOMA}} {{ERRORES}} {{NOTAS}}` y `{{t:clave}}` |
| `elementos-build.js`, `elementos-check.js` | Ensamblado (un HTML por idioma, con `base/base-build.js`) y comprobaciones sin navegador |

```
node elementos/elementos-check.js          comprobaciones
node elementos/elementos-build.js          dist/, los dos idiomas enlazados entre sí
node elementos/elementos-build.js --sitio _site     en su ruta pública (lo usa el despliegue)
node elementos/elementos-build.js --suelto [dir]    sin enlace entre idiomas, para probarlos como artefacto
```

## Modelo de datos (`elementos-data.js`)

- `FRAGUAS`: las seis, en el orden en que se pintan las franjas de izquierda a derecha, con su color. `ACENTO`, el del laboratorio cuando no hay fragua elegida.
- `SIMBOLOS` (los 118, por número atómico) y `PESOS` (masa atómica de los 83 que tienen reparto).
- `LIGEROS`: el reparto, en tantos por ciento, del hidrógeno al germanio, tecleado. `HELIO.primordial`, la fracción de helio que dejó el Big Bang, de la que sale la parte del helio.
- `SRP`: para cada elemento del arsénico al uranio, la fracción que hicieron las capturas lentas (s), las rápidas (r) y el proceso p. `REGLA` dice a qué fragua va cada una y con qué paso se redondea.
- `SIN`: los 35 elementos sin reparto, en dos grupos: los que solo existen de paso en las cadenas del uranio y el torio (`cadena`) y los que hay que fabricar (`lab`).
- `NIVEL`: qué elementos son «establecido» y cuáles «en debate»; el resto, «estimación».
- `APUNTES`: qué apunte lleva la ficha de cada elemento (19 apuntes; uno, `zona`, lo comparten los diez elementos del galio al circonio).
- `SOLAR`: fracciones X, Y y Z de la nube de la que salió el Sol y abundancias de cada elemento, en la fotosfera y en los meteoritos. `VIDAS`: edad del sistema solar y periodos del uranio-238 y el torio-232.
- `COSAS`: lo que se pesa en la sala 2. Cada una lleva su receta, en masa o en moles, con elementos o con fórmulas (`H2O`, `SO4`); la del sistema solar sale de `SOLAR`. `origen` permite que un elemento tenga en una cosa un reparto distinto del de la tabla: solo lo usa el argón del aire.
- `NOTAS` (9, con las cifras que su texto debe decir) y `RECORRIDO` (13 paradas: ocho en la tabla, una en la capa de certeza y cuatro en la balanza).

## Textos (`elementos-textos.<idioma>.js`)

`ui` (interfaz y ayuda), `f` (frases con datos, como funciones), `fraguas` (nombre, nombre corto, «de…» y descripción), `niveles`, `sin`, `cosas`, `elementos` (los 118 nombres, en minúscula), `apuntes`, `cert`, `notas` y `pasos`. En español, los nombres son los de la RAE y la IUPAC en su forma más usada en España (zinc, kriptón, circonio, wolframio, teneso, oganesón). En inglés, los de la IUPAC con ortografía británica (aluminium, caesium) y `sulfur`, que es la grafía que la IUPAC y la Royal Society of Chemistry recomiendan también en el Reino Unido.

La comprobación exige las mismas claves y las mismas cifras en los dos idiomas (315 textos). Para que eso sea posible, las fracciones se dicen con palabras que `base-cifras.js` sabe leer igual en los dos («tres cuartas partes», «tres veces», «partes de 24») y se evitan las que no («el triple», «decenas de telescopios»).

## Cuentas (`elementos-mat.js`)

| Función | Qué hace | Qué mide la comprobación |
|---|---|---|
| `posicion(Z)` | Columna y fila de la casilla, con los lantánidos y los actínidos en dos filas aparte | Anclas (H, He, Fe, La, Lu, Og…) y el número de casillas de cada fila |
| `redondear(partes, paso)` | Reparte 100 en múltiplos del paso por el método del resto mayor | Casos a mano y 2 000 repartos al azar: suman 100 y ninguno se aleja un paso de su proporción |
| `reparto(símbolo, Z, datos)` | El reparto de un elemento: el tecleado o el que sale de `SRP` con `REGLA` | Que cada fila de `SRP` suma 1 y que el reparto no se aleja un paso de ella |
| `formula(s)` | `H2O` → dos de hidrógeno y uno de oxígeno | Casos, y error con lo que no sabe leer |
| `masas(cosa, datos)` | Fracción en masa de cada elemento | Recetas contra sus sumas publicadas; el sistema solar, contra X, Y y Z |
| `atomos(m, pesos)` | De masa a número de átomos | El agua: dos tercios de hidrógeno |
| `cuenta(partes, repartoDe)` | Qué parte de una cosa puso cada fragua | Que suma 1 y los casos de una sola fragua |
| `mosaico(items, x, y, w, h)` | Mosaico en el que cada tesela tiene un área proporcional a su parte y sale lo menos alargada posible | Áreas, que nada se sale ni se pisa, en las seis cosas, los dos modos y tres tamaños |

## De dónde sale el reparto

No hay una fuente que dé el reparto de los 83 elementos con las mismas reglas, así que se compone de tres:

- **Del hidrógeno al germanio**, tecleado en `LIGEROS`. La parte de las estrellas pequeñas en el carbono, el nitrógeno y el flúor, y la de las enanas blancas en el silicio, el azufre, el argón, el calcio y el hierro, son las del modelo de evolución química de la galaxia de Kobayashi, Karakas y Lugaro (2020), redondeadas al 5 %. El litio, el berilio y el boro siguen a Prantzos (2012). El helio sale de un cociente: el helio primordial entre el de la nube de la que salió el Sol. Lo demás va entero a las estrellas grandes, sin que la fuente dé un tanto por ciento: del oxígeno, el neón y el magnesio dice que los hacen sobre todo las supernovas de estrellas grandes, y del cobalto al germanio, sin el níquel, que los hacen en su mayor parte las hipernovas, que también lo son (apartado 3.5 de su artículo; la introducción, en cambio, mete el cobalto, el cobre y el zinc entre los que ponen a medias las enanas blancas). Del sodio, el aluminio, el fósforo, el cloro, el potasio, el escandio, el titanio y el vanadio no dice nada en ese apartado.
- **Del arsénico al uranio**, calculado. `SRP` copia la tabla 4 de Prantzos et al. (2020): qué fracción de cada elemento del sistema solar hicieron las capturas lentas, las rápidas y el proceso p. `REGLA` manda las capturas rápidas a su fragua, el proceso p a las estrellas grandes y las capturas lentas a las estrellas pequeñas, salvo del arsénico al rubidio, donde van a las grandes (el proceso s débil ocurre en ellas).
- **Redondeo al 5 %** por resto mayor, para que cada casilla sume 100.

Tres cosas de este reparto son decisiones y no datos, y las NOTAS de la exposición, la capa de certeza y los apuntes lo dicen:

- El corte entre el proceso s débil y el principal se ha puesto en el estroncio. Es una regla: en la naturaleza los dos se solapan. Por eso toda la franja del galio al circonio va «en debate».
- El galio y el germanio van enteros a las estrellas grandes, como en Kobayashi et al., y no con la tabla de Prantzos, que les deja un resto de capturas rápidas.
- El cromo, el manganeso y el níquel llevan el reparto del hierro. La fuente da el del hierro; para los otros tres es una suposición razonable y no una cifra suya: dice que las enanas blancas ponen «a large fraction» de los cuatro y solo pone número al hierro. Desde el cotejo de diciembre de 2026 lo avisa también la nota «De dónde sale el reparto», que antes daba a entender que todas las cifras hasta el germanio eran del modelo.

Como segunda opinión, la comprobación compara la tabla con la descomposición de Simmerer et al. (2004, tabla 10), hecha con otros modelos dieciséis años antes. La parte de las capturas rápidas cambia 0,05 de media y 0,37 como mucho (en el arsénico), y el proceso que domina cambia en cinco elementos: arsénico, kriptón, praseodimio, hafnio y tántalo. Es la medida de cuánto vale «estimación».

Niveles: «establecido» son los siete que vienen de una sola fragua sin discusión (H, Be, O, Ne, Mg, Th, U); «en debate», el litio, el flúor y los diez del galio al circonio; los otros 64, «estimación».

## Cómo funciona la aplicación (`elementos-app.js`)

- **Un solo canvas.** Cada elemento es un rectángulo con franjas; en la sala 1 está en su casilla y en la sala 2, en su tesela. Al cambiar de sala, de cosa o de modo, cada uno va de donde estaba a donde le toca en 0,8 s; con movimiento reducido aparece en su sitio. Mientras viajan solo se dibujan los elementos.
- **Estado**: la sala, el elemento y la fragua elegidos, la capa (origen o certeza), la cosa y el modo (masa o átomos). Va en el hash (`#tabla&e=Au&f=rap`, `#balanza&c=anillo&m=atomos`) y, igual, en `localStorage`.
- **Sala 1.** Elegir una fragua apaga las franjas de las demás. Elegir un elemento enseña su casilla en grande con su reparto; tocarlo otra vez, o el botón «Ficha», abre su ficha: nivel de certeza, reparto y apunte. La capa «certeza» pinta en claro lo establecido, en gris las estimaciones y rayado lo que está en debate.
- **Sala 2.** El mosaico es de los elementos que pasan de una parte en cien mil; debajo, una barra con la cuenta por fraguas. La lectura dice la cuenta entera y, con un elemento elegido, su parte (como tanto por ciento o, si es muy poco, como «1 de cada»).
- **Medidas.** La disposición se decide midiendo: baja (apaisada con poco alto), en columna (estrecha) y en filas, y cuatro pasos de aprieto que retiran lo menos necesario cuando al dibujo le falta alto. El panel de la sala 1 va encima de la tabla si sobra alto y, si no, en el hueco que la tabla deja sobre los metales de transición. La leyenda prueba varias disposiciones y se queda con la primera en la que cabe el rótulo más largo. En la disposición baja la cartela del recorrido va de lado y lleva un tope de alto: ajustada a su texto, la caja no se encoge sola hasta el hueco que hay (su alto mínimo es el del texto entero) y con las paradas de texto más largo pisaba el pie (a 600 × 360, la parada 6 en español); con el tope, el texto se desplaza dentro de ella.
- **Tipografías.** El lienzo solo se dibuja cuando algo cambia, así que tiene que enterarse de cuándo llega una tipografía: vuelve a medir y a dibujar con `fonts.ready` y, además, cada vez que termina de cargarse alguna (`loadingdone`). El peso 700 de los símbolos solo lo usa el lienzo y el navegador no lo pide hasta el primer dibujo; si para entonces las del DOM ya habían llegado (una pestaña abierta en segundo plano, que no dibuja hasta que se mira, o una grabación con reloj virtual), `fonts.ready` ya había pasado y la tabla se quedaba con los símbolos en la tipografía de reserva hasta el primer gesto. Se vio al grabar un vídeo: la tabla recién cargada y la tabla al volver de la balanza no salían iguales. Las franjas eran las mismas, píxel a píxel; cambiaba la letra. `elementos-check.js` vigila que la escucha siga ahí.
- **Teclado**: 1 y 2 cambian de sala; las flechas recorren la tabla o el mosaico; F y Mayús+F, la fragua; espacio, la capa o el modo; Intro, la ficha; 0 quita la selección; R, el recorrido; I, las notas; ? la ayuda.

## Decisiones y motivos

- **Dos salas: el mapa y la balanza.** Aprobadas por el autor con el plan. La primera responde a «de dónde viene esto»; la segunda, a «y de eso, cuánto hay», que es lo que la tabla sola no deja ver.
- **Fraguas y no procesos.** Los nombres dicen qué pasa («estrellas pequeñas al apagarse») y no cómo lo llaman los artículos (AGB, proceso s). Los procesos aparecen en las descripciones y en estas notas.
- **El oro, por su proceso.** Ver «La idea que organiza todo». La ficha del oro y la nota «El choque de 2017» cuentan qué se vio y qué se discute.
- **Las capturas rápidas se han visto en dos sitios** (cotejo de diciembre de 2026). La página solo contaba el choque de estrellas de neutrones. Patel et al. (2025) encuentran, en los datos de la fulguración de 2004 del magnetar SGR 1806-20, la luz que dejan unos núcleos pesados recién hechos. Ahora lo dicen la fragua, la ficha (el aviso sobre el lugar y el apunte del oro), la nota «El choque de 2017», la parada «El oro, a toda prisa» y el artículo de los átomos del cuerpo. El tanto por ciento, entre el 1 y el 10 % como mínimo, va solo en la nota y en el artículo, porque es de todo lo que hacen las capturas rápidas y no del oro: de oro sale poco en los dos cálculos que hay, el del mismo equipo y el de Qiumu et al. (2026). Se dice que es de un estudio porque es de uno. La casilla no cambia: el mapa dice qué pasó y no dónde, y el lugar sigue en debate.
- **La parada del oro no crece.** Con la frase nueva entera, la cartela ganaba dos líneas a 390 × 664 y no cabía a 664 × 390. Se ha aligerado el resto (el platino, que sigue en la fragua, y «la luz que dejaron era la de», que pasa a «su luz era la de») hasta dejarla como estaba: a los diez tamaños probados solo gana una línea a 320 × 568 en español, y a 360 × 640 y 768 × 1024 en inglés.
- **«La mayor parte» de lo que va del oxígeno al zinc**, y no «casi todo», como decían la fragua de las estrellas grandes y su parada: mandan en 18 de los 23 elementos; del cromo, el manganeso, el hierro y el níquel ponen más las enanas blancas, y el flúor va a medias. La comprobación lo cuenta.
- **Redondeo al 5 %.** Un reparto de «47 % y 53 %» diría una precisión que los modelos no tienen. La comparación con la segunda tabla lo confirma.
- **La certeza va rayada, no en un tono más.** Un rayado se distingue de un gris sin depender del color.
- **Colores.** Violeta para el Big Bang, verde para los rayos cósmicos, azul para las estrellas pequeñas, naranja para las grandes, cian para las enanas blancas y amarillo para las capturas rápidas. Ningún par de fraguas que coincidan a menudo en una casilla tiene tonos vecinos, y el texto de cada franja se escribe en oscuro sobre color vivo y en claro sobre color apagado.
- **El argón del aire lleva otro origen.** El del Sol lo hicieron las estrellas; el del aire es argón-40 que nace del potasio-40 de las rocas. Darle el reparto de la tabla habría sido un error con apariencia de dato, así que en el aire lleva el del potasio y una nota lo cuenta.
- **El helio a medias.** La parte que no es del Big Bang se reparte por igual entre estrellas grandes y pequeñas: es una aproximación y el apunte lo dice.
- **Cuerpo, por defecto.** La sala 2 se abre con el cuerpo humano porque es la pregunta que trae la gente. Es el hombre de referencia que la protección radiológica fijó en 1975, y así lo llaman la nota, la lectura y el artículo; decían «adulto», y no lo es: desde 2002 la misma comisión (publicación 89) usa dos, un hombre de 73 kg y una mujer de 60. Se sigue con el de 1975 porque es el que tiene la composición elemento a elemento en la fuente leída.
- **La ficha es un diálogo.** En un móvil el reparto y el apunte de un elemento no caben junto a la tabla sin encogerla.
- **Nota asociada.** «De dónde vienen los átomos de tu cuerpo» (`notas/`, id `atomos`) hace la cuenta del cuerpo con las mismas funciones que la sala 2 y la receta de `COSAS`, y enlaza a siete estados de la exposición. Si cambian `LIGEROS` o la receta, la nota cambia sola, y `notas-check.js`, que rehace la cuenta por su lado, avisa de que hay que revisarla.
- **Sin sonido** y sin animación continua: no hay nada que se mueva si el visitante no hace algo.
- **Lo que no entra**: isótopos uno a uno, la historia de la galaxia en el tiempo, abundancias en otras estrellas, novas y vientos como fraguas aparte, y el detalle de cada proceso nuclear.
- **Los controles de la casa, desde la base** (24-12-2026). Los iconos de la cabecera llevan su nombre debajo, todo lo que se pulsa responde en 44 × 44 px sin dibujarse más grande y la opción elegida de un conmutador va en el acento, con letra oscura. Es lo que estrenó Suma de ondas; está en `base/base-controles.css` y la comprobación de la base lo exige (README, «Estilos»). Aquí las filas se han separado hasta dejar 44 px entre sus centros. Al dibujo le cuesta 14 px de alto en 390 × 664, 2 en 844 × 390 y 6 en 1280 × 800. En el último paso del apriete (`ap4`), el de las pantallas más bajas, las filas se vuelven a juntar y las zonas bajan de 44. La lectura se vuelve a medir también cuando es ella la que hace apretar la interfaz: si no, en una pantalla pequeña podía quedarse cortada a media frase.
- **El titular de la lectura** (24-12-2026). La lectura va lo primero del pie, pegada al dibujo, y empieza por un titular: una frase con la cifra de la escena, más grande y en blanco. Detrás, más tenue, el detalle. Antes la cifra iba dentro de un párrafo gris, debajo de los mandos. Es lo que estrenaron Suma de ondas, El árbol que no cabe y Por qué doce notas (`.lectura b`, en `base/base-controles.css`). En la tabla es de dónde salió la mayor parte del elemento elegido («Oro (Au, 79): 95 % de capturas rápidas de neutrones.»), y en la balanza, qué fragua puso más; el resto va detrás. **Donde no cabe todo, lo que dice cuánto se sabe del reparto («Estimación.», «En debate.») entra antes que ninguna otra frase**, y la comprobación lo exige: iba al final, y en un móvil tumbado la lectura publicada se lo comía en 262 de 1 660 casos (83 elementos, diez tamaños y los dos idiomas); ahora, en ninguno. Al dibujo le cuesta 17 px de alto en 390 × 664, y nada en los demás tamaños.
- **El titular de los niveles de certeza, más corto donde no cabe** (24-12-2026). En un móvil tumbado la lectura tiene un renglón. En uno de 640 px, con una fragua elegida, «El origen está establecido en 7 elementos, es una estimación en 64 y sigue en debate en 12.» perdía el final, que es lo que sigue en debate. Allí se lee «Origen establecido en 7 elementos, estimado en 64 y en debate en 12.» (`lecCertezaBreve`). Donde cabe el largo no cambia.
- **Un valor inventado en el enlace no cuenta** (24-12-2026). `#tabla&e=constructor` dejaba la lectura en blanco, y `#balanza&f=constructor` decía «undefined: nada de la masa de tu cuerpo»: esa palabra está en cualquier mapa de JavaScript, y los de los elementos (`POR`) y las fraguas (`FR`) la daban por buena. Ahora no tienen prototipo. Los enlaces buenos no cambian. Lo vigila la prueba de enlaces (`base/base-pruebas.js`).
- **En inglés.** *Furnace* para la fragua, *scales* para la balanza y *whatever is being weighed* para «la cosa elegida», que *the chosen thing* no lo diría nadie. Los puntos de un porcentaje son *percentage points*.
- **Una sola pintada a la vez** (26-12-2026). Las pestañas de las salas y los conmutadores cambiaban de color con un fundido de 0,2 s, y mientras duraba había dos pintadas. Ahora el cambio es inmediato, como en El mapa que miente. El acento cambia también sin salir de la sala, con la fragua que se elige, y ahí la pestaña pasa igualmente de un color al otro de golpe. La comprobación de la base lo exige (README, «Estilos»).
- **El nombre de una sala también la abre** (26-12-2026). `#la-balanza` y `#the-scales` llevan a `#balanza`, y la dirección lo dice en el acto. Los enlaces de siempre no cambian. Lo hace la base con el nombre que lleve cada pestaña (README, «Estado y enlaces»).

## Qué es exacto y qué no

| Dato | Nivel | Fuente | Contrastado |
|---|---|---|---|
| Fracciones s, r y p del arsénico al uranio | Estimación (modelos) | Prantzos, Abia, Cristallo, Limongi y Chieffi (2020), MNRAS 491, 1832, tabla 4 (arXiv 1911.02545) | Sí, leída el 11 de diciembre de 2026. Dos celdas ilegibles se dedujeron de la suma de su fila (la p del erbio; la s del germanio, que no se usa) |
| Segunda tabla, solo para comparar | Estimación (modelos) | Simmerer et al. (2004), ApJ 617, 1091, tabla 10 (arXiv astro-ph/0410396) | Sí, mismo día |
| C 50 %, N 75 % y F 50 % de estrellas pequeñas; Si 20 %, S 30 %, Ar 35 %, Ca 40 % y Fe 60 % de enanas blancas | Estimación (un modelo) | Kobayashi, Karakas y Lugaro (2020), ApJ 900, 179, citado en la revisión de Kobayashi (arXiv 2302.07255): 49, 74, 51, 22, 29, 34, 39 y 60 % | Sí, en la revisión, mismo día; y el 24 de diciembre de 2026, en el propio artículo (arXiv 2008.04660, apartado 3.5): las ocho son las mismas |
| Cr, Mn y Ni con el reparto del hierro | Suposición, y la nota lo dice | Ninguna para esos tres: el artículo solo dice «a large fraction» | No procede |
| Li: 10 % del Big Bang, 20 % de rayos cósmicos, 70 % de estrellas pequeñas; Be, todo de rayos cósmicos; B, 75 % | En debate (Li), establecido (Be), estimación (B) | Prantzos (2012), A&A 542, A67 (arXiv 1203.5662): 12 % y unos 20 % para el litio; el boro-11 es el 80 % del boro y los rayos cósmicos hacen el 70 % de él | Sí, mismo día |
| Helio: 90 % del Big Bang | Cálculo | 0,245 (helio primordial) entre 0,2725 (el de la nube protosolar) | Los dos, sí. El 0,2725, en Asplund et al. El 0,245 ± 0,003 es el valor que recomienda la revisión de nucleosíntesis del Particle Data Group (2021), medido en regiones H II de galaxias pobres en metales; leído el 11 de diciembre de 2026 |
| Abundancias del sistema solar; X = 0,7121, Y = 0,2725, Z = 0,0154 | Referencia | Asplund, Amarsi y Grevesse (2021), A&A 653, A141, tablas 2 y 4 | Sí, mismo día. La comprobación rehace Y/X y Z/X de hoy con ellas |
| La Tierra entera | Estimación | McDonough, «Compositional model for the Earth's core» (2003), vía KnowledgeDoor | Sí, en la copia de KnowledgeDoor |
| El cuerpo: 70 kg, 7 de hidrógeno | Referencia (un hombre convenido, el de 1975) | ICRP 23, «Reference Man» (1975), vía KnowledgeDoor. La de hoy es la ICRP 89 (2002): 73 kg el hombre y 60 la mujer | Sí, en la copia de KnowledgeDoor, que cita a Bowen (1979) y a Emsley (1998) y no a la ICRP; que la tabla es la 110 de la publicación 23 lo dice BioNumbers (ficha 110328), leída el 23 de diciembre de 2026 |
| El mar | Referencia | Composición de referencia del agua de mar (Millero et al., 2008), con salinidad 35,165 04 g/kg | Sí, el 11 de diciembre de 2026, en la tabla que reproduce «Water Structure and Science» (London South Bank University): los quince valores y los 964,834 96 g de agua coinciden, y suman esa salinidad. El artículo de Millero et al. no se ha abierto |
| El aire seco: N₂ 78,084 %, O₂ 20,946 %, Ar 0,934 %, CO₂ 0,042 % | Referencia | NOAA, JetStream, «Introduction to the Atmosphere» (tabla sin vapor de agua); el CO₂ cambia cada año | Sí, mismo día: los cuatro valores |
| El anillo: 18 quilates, con plata y cobre a medias | Convención y suposición | Definición del quilate; la mezcla es una de las posibles y la nota lo dice | No procede |
| Masas atómicas | Referencia | IUPAC, valores abreviados (tabla de la CIAAW, ciaaw.org) | Sí, mismo día: las 83, comparadas con un guion. Una no coincidía y se corrigió: el circonio, de 91,224 a 91,222, que es su valor desde la revisión de 2024 |
| 83 elementos con origen y 35 sin él | Referencia | Elementos con algún isótopo estable o de vida muy larga | Cuenta propia; coincide con las tablas de isótopos |
| Uranio-238: queda la mitad; torio-232: se ha gastado una quinta parte | Cálculo | Periodos de 4 468 y 14 050 millones de años y 4 567 millones de años del sistema solar | La edad del sistema solar, sí: 4 567,30 ± 0,16 millones de años, de Connelly et al. (2012), *Science* 338, 651, vista en la nota de prensa de la AAAS. El periodo del uranio-238, sí: 4 468 ± 5 millones de años es el de la revisión crítica de Brookhaven (BNL-NCS-51320), el que usa la geocronología; la tabla de isótopos de Wikipedia da hoy 4 463 ± 3. Para el torio-232 esa tabla da 14 000 ± 100; el 14 050 de aquí es el valor clásico, y es el que da el libro de geocronología de P. Vermeesch (UCL, capítulo 5: 14,05 miles de millones de años), leído el 23 de diciembre de 2026. Las dos frases valen con cualquiera de ellos |
| Tecnecio: unos 4 millones de años; Merrill, 1952 | Observación | Merrill (1952), ApJ 116, 21 | Sí, en fuente secundaria (Wikipedia, «Technetium star»): el más duradero es el tecnecio-97, con 4,21 millones de años; la detección es de 1952 y la cita, esa. «Vive» y «dura» hablan del periodo de semidesintegración, no de la vida media |
| 17 de agosto de 2017, 130 millones de años luz, estroncio en 2019 | Observación | Abbott et al. (2017), PRL 119, 161101; Watson et al. (2019), Nature 574, 497 | Sí: el resumen de Abbott et al. (arXiv 1710.05832) da el 17 de agosto de 2017 y 40 (+8, −14) megapársecs, que son 130 millones de años luz; el estroncio y la fecha de 2019, en la nota de prensa eso1917 del ESO |
| La otra huella: la fulguración de 2004 de un magnetar, publicada en 2025; esas estrellas pondrían entre el 1 y el 10 %, como mínimo, de lo que hacen las capturas rápidas, y poco del oro | Observación e interpretación de un solo equipo; el tanto por ciento, estimación | Patel, Metzger, Cehula, Burns, Goldberg y Thompson (2025), ApJL 984, L29 (arXiv 2501.09181): «contributing at least ∼1–10% of the total Galactic abundances», con «the uncertainties are large». Del oro: Patel et al. (2025), arXiv 2501.17253, «moderate yields of third-peak r-process nuclei and more substantial yields of lighter r-nuclei»; y Qiumu et al. (2026), arXiv 2606.17997, con el tercer pico, que es el del oro, unas cien veces por debajo de los otros dos | Sí, los tres, el 24 de diciembre de 2026. La cuenta es para los núcleos de 90 o más nucleones |
| El Big Bang predice unas tres veces más litio, y la explicación de las estrellas va por delante | En debate | Revisión de nucleosíntesis del Particle Data Group (2021): la predicción es 3,1 veces lo que se mide. La de 2026: 3,3 veces, «remains an unresolved issue», y lo medido «strengthens the case for stellar depletion as the leading resolution» | Sí, mismo día; la de 2026, el 23 de diciembre de 2026 |
| Hierro: otros modelos dan «desde un tercio hasta el 70 %» | Estimación | Timmes, Woosley y Weaver (1995), ApJS 98, 617: las enanas blancas ponen «about one-third of solar iron»; Matteucci y Greggio (1986), como los cita arXiv 2306.12885: alrededor del 70 %; Kobayashi et al. (2020): 60 % y, en su introducción, «half of the iron-peak elements» | Sí, el 11 de diciembre de 2026: el resumen de Timmes et al. (arXiv astro-ph/9411003) y la cita del 70 %. El texto decía antes «entre la mitad y dos tercios», de memoria, y se quedaba corto por abajo: se ha cambiado |
| Nombres de los cuatro últimos elementos, 2016; un átomo de oganesón dura alrededor de una milésima de segundo | Referencia | IUPAC (2016); Oganessian et al. | Sí: la IUPAC aprobó los cuatro nombres el 28 de noviembre de 2016 (iupac.org). El oganesón-294, 0,7 ms según Wikipedia, que cita a Oganessian et al. |
| Edad del universo en el recorrido: 13 800 millones de años | Referencia | Planck 2018 | Contrastada para «Órdenes de magnitud» |

Lo que sale de una cuenta (la parte de cada fragua en cada cosa, los tantos por ciento de las fichas, «1 parte de cada 4 millones») lo recalcula `elementos-check.js` y exige que los textos lo digan igual en los dos idiomas.

## Límites conocidos

- Probada en Chromium sin cabeza, no en dispositivos reales ni en Firefox o Safari. Barrido de 13 anchos por 9 altos (de 320 × 360 a 1920 × 1080), en los dos idiomas, las dos salas, la capa de certeza, con un elemento elegido y con el recorrido abierto en tres paradas: sin errores de consola ni desbordes, y nada de la cabecera ni del pie se sale de la ventana. Además, capturas revisadas a ojo de 320 × 568 a 1366 × 820, en vertical y apaisado y con movimiento reducido. Por debajo de 400 × 400, con el recorrido abierto, al dibujo le quedan menos de 110 px de alto y se queda sin sitio, como en las otras exposiciones.
- En el móvil tumbado, con el recorrido abierto, el texto de la cartela puede necesitar desplazarse, cosa que con teclado no se puede hacer (igual que en Por qué doce notas y El reloj que adelanta).
- A 320 px de ancho la leyenda de las fraguas no cabe en el hueco de la tabla y no se dibuja: quedan los botones de abajo, que se desplazan de lado. Con el recorrido abierto a ese ancho las casillas van sin símbolo.
- El reparto es de un momento y un lugar: el sistema solar, hace 4 567 millones de años. En otra estrella, o hoy, sería otro.
- La balanza hereda la incertidumbre del reparto. En el cuerpo, el mar, el aire y la Tierra casi todo es de elementos de reparto firme (H, O) o de estimación razonable (C, N, Fe); en el anillo manda el oro, cuya fragua está clara y cuyo lugar no.
- La Tierra es un modelo de composición (nadie ha pesado el núcleo), y el cuerpo, un hombre convenido de 70 kg, el de 1975.
- Los estilos se copian de `reloj-styles.css`: sigue pendiente extraer a la base lo que comparten.

## Cómo ampliar

- **Otra cosa que pesar**: una entrada en `COSAS` con su receta (en masa o en moles), su nombre en `cosas` de los dos archivos de textos y su fila en las sumas de la comprobación. Si algún elemento tiene en ella un origen distinto, `origen`.
- **Otro apunte**: su id en `APUNTES` y su texto en los dos idiomas; si cita cifras, su fila en `DEBE`.
- **Otra nota u otra parada**: entrada en `NOTAS` o `RECORRIDO`, texto en los dos idiomas y, si sale de una cuenta, su línea `exige` o su fila en `DEBE`.
- **Otra tabla de repartos**: sustituir `SRP` o `LIGEROS` y mirar qué dice la comprobación; los textos que citan repartos (el hierro, el carbono, el helio) están atados a los datos.

## Ideas pendientes

- Una tercera capa con el proceso (s, r, p) en lugar de la fragua, para quien quiera el detalle.
- El tiempo: cómo ha ido cambiando el reparto a lo largo de la historia de la galaxia.
- Más cosas en la balanza: la corteza, un teléfono, la Luna, una estrella vieja.
- Isótopos: el caso del argón, generalizado.
- Icono de la exposición: la tabla en miniatura, con cada casilla del color de la fragua que más puso en ella. Se generó con un guion de un solo uso a partir de `elementos-data.js`; si cambia el reparto, hay que rehacerlo.
