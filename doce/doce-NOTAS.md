# Por qué doce notas — notas de la exposición

Una cuerda con un puente enseña de dónde salen los intervalos, una cadena de quintas puras enseña que nunca vuelve al principio y un teclado de doce notas enseña dónde esconde cada afinación el hueco que queda. Con sonido: todo lo que se oye se ve a la vez. Un HTML autocontenido por idioma (unos 165 KB cada uno) generado a partir de los archivos `doce-*` y de la base compartida (`base/`). Versión 1, de diciembre de 2026; revisada el 23, antes de un vídeo corto que cuenta la sala 2 (ver «Retoques antes del vídeo»). Es la segunda exposición que nace bilingüe y la primera en la que el sonido es el contenido y no un acompañamiento.

| Idioma | En local | Ruta pública (cuando se despliegue) |
|---|---|---|
| Español (original) | `dist/por-que-doce-notas.html` | <https://escalario.com/por-que-doce-notas/> |
| Inglés | `dist/why-twelve-notes.html` | <https://escalario.com/en/why-twelve-notes/> |

## La idea que organiza todo

- **Los intervalos salen de los armónicos.** Dos notas se funden cuando sus armónicos caen unos sobre otros, y eso pasa con razones sencillas: 2:1, 3:2, 4:3, 5:4. Si casi caen, la suma sube y baja: el batido. Con un solo armónico por nota casi no queda nada que pueda chocar.
- **Las quintas puras no cierran.** Apilando quintas 3:2 salen las notas: con 5, la escala pentatónica; con 7, las teclas blancas; con 12 se vuelve casi al principio, pero sobran 23,46 cents, la coma pitagórica. Una potencia de tres nunca es una potencia de dos.
- **Una afinación es una manera de repartir el hueco.** Dejarlo entero en una quinta (pitagórica), repartirlo entre las doce (temperamento igual) o estrechar las quintas más de la cuenta para salvar las terceras (mesotónico). Ninguna sale gratis.
- **El sonido es la prueba.** Dos cents no se distinguen oyendo una nota tras otra, pero se cuentan cuando suenan a la vez. Por eso las notas se sostienen y el batido se dibuja al compás de lo que suena.

Elemento memorable: la estrella de doce quintas que no cierra, con el principio y el final a 23,46 cents y una lupa encima. El círculo de quintas y el monocordio son ideas de dominio común; el dibujo, los textos y el código son propios.

## Archivos

| Archivo | Qué es |
|---|---|
| `doce-data.js` | Altura de referencia, nombres de las notas, intervalos, límites de los controles, afinaciones con nombre, umbrales del batido, sonido, notas y recorrido. Sin texto |
| `doce-mat.js` | Matemáticas: cents, cadena de quintas, la octava en partes iguales, afinaciones de doce notas, parejas de armónicos, batidos y cuenta de fases. Funciones puras, sin DOM |
| `doce-son.js` | El grafo de Web Audio, aparte de la aplicación para poder medirlo. No toca el DOM ni lee los datos |
| `doce-textos.es.js`, `doce-textos.en.js` | Todo lo que se lee, un archivo por idioma con las mismas claves |
| `doce-app.js` | Estado, medidas, dibujo, barras, teclado, controles, sonido, recorrido, enlace, entrada, arranque. Sin texto visible |
| `doce-styles.css`, `doce-template.html` | Estilos (derivados de `ondas-styles.css`) y esqueleto con los marcadores `{{CSS}} {{BASE}} {{TEXTOS}} {{MAT}} {{SON}} {{DATA}} {{APP}}`, `{{LANG}} {{SITIO}} {{CABECERA}} {{IDIOMA}} {{ERRORES}}` y `{{t:clave}}` |
| `doce-build.js`, `doce-check.js` | Ensamblado (un HTML por idioma, con `base/base-build.js`) y comprobaciones sin navegador |

`doce-mat.js` y `doce-son.js` se cargan antes que los datos y no los leen: reciben lo que necesitan como argumentos. Esta exposición añadió a la base `fmtHz` y `fmtCents` (`base/base-fmt.js`), con sus casos en `base/base-check.js`.

## Modelo de datos (`doce-data.js`)

| Constante | Significado |
|---|---|
| `VISTAS` | `cuerda` (sala 1), `quintas` y `partes` (los dos pasos de la sala 2) y `teclado` (sala 3); son también el enlace (`#teclado`) |
| `ALIAS` | nombres que ya circulan y tienen que abrir una vista aunque su pestaña deje de llamarse así: `#reparto` es `#teclado`. Los que hoy se leen en las pestañas los entiende la base (`base-salas.js`). La página escribe siempre el de `VISTAS` |
| `LA`, `REF` | el la de 440 Hz y las tres alturas que salen de él por semitonos iguales: la cuerda entera de la sala 1 (la₃, 220 Hz), el fa del que parte la cadena de la sala 2 (fa₃, 174,6 Hz) y el do del teclado de la sala 3 (do₄, 261,6 Hz) |
| `TECLAS`, `NEGRAS` | las doce teclas, escritas como en la cadena de mi♭ a sol♯ (una letra de `CDEFGAB` y, si hace falta, `#` o `b`), y cuáles son negras |
| `CADENA` | las notas a las que llevan 0, 1, 2… 12 quintas puras desde fa; la número 12 es mi♯, que «debería» ser fa |
| `INTERVALOS` | intervalos con nombre de la sala 1: razón pura `n:d` y semitonos iguales `s` de su versión temperada |
| `CUERDA` | el puente, en cents de la cuerda corta sobre la entera: límites, paso, intervalo inicial y `cerca`, la distancia a un intervalo puro por debajo de la cual la lectura dice cuánto falta |
| `PARCIALES`, `VOCES` | armónicos de cada nota (de 1 a 12; 8 de partida) y qué cuerdas suenan en la sala 1 |
| `QUINTAS` | sala 2: de 1 a 53 quintas o partes; `rotulos`, barras con número; `tope`, cents que llenan una barra en cada paso; `anillo`, lo que se encoge el radio en cada vuelta de doce quintas; `lupa`, cents que abarca a cada lado |
| `TECLADO` | sala 3: límites y paso de lo que se aparta de la pura cada una de las once quintas (de −7,5 a +1 cents), afinación, tecla y modo iniciales |
| `AFINACIONES` | las que tienen nombre, como posiciones de ese mando: la quinta se estrecha una `parte` de una `coma` (`pit`, pitagórica; `sin`, sintónica); parte 0, nada |
| `BATIDO` | veces por segundo: por debajo de `quieto` (0,03) dos armónicos «coinciden»; hasta `lento` (4) se le llama lento al decirlo llano; hasta `corte` (15) el batido se cuenta; hasta `aspero` (60) se da por aspereza |
| `TIRA` | la tira que dibuja el batido: batidos que caben y duración mínima y máxima |
| `SONIDO` | `volumen`, duración de una escala entera y de cada una de sus notas |
| `NOTAS` | «fuera de la pantalla»: `id`, nivel de certeza `z` (`mat`, `ref`, `conv`, `est`, `deb`) y `cifras`, las que su texto debe decir en cualquier idioma |
| `RECORRIDO` | paradas del recorrido: `id`, `vista` y lo que fijen de ella (`iv`, `tipo`, `P`, `voz`; `n`, `oye`; `af`, `k`, `modo`) |

Añadir un intervalo = una línea en `INTERVALOS` y su nombre en `intervalos` de cada archivo de textos. Añadir una afinación regular (una cadena de once quintas iguales) = una línea en `AFINACIONES` y su nombre en `afinaciones`. Añadir una nota o una parada = una línea en `NOTAS` o `RECORRIDO` y su texto, con el mismo `id`, en los dos idiomas; si el texto cita cifras calculables, su línea en la tabla `DEBE` de `doce-check.js`. Después, `node doce-check.js` y `node doce-build.js`.

## Textos (`doce-textos.<idioma>.js`)

Mismo mecanismo que Órdenes de magnitud y Suma de ondas. Cada archivo define `T`: `lang`; `ui` (textos fijos de la plantilla y de la lógica); `f` (frases con datos, como funciones; las cifras les llegan ya formateadas por `base-fmt.js`); `solfa` (el nombre de las siete notas: do, re, mi… en español y C, D, E… en inglés; el sostenido y el bemol los añade la lógica); `intervalos`; `afinaciones`; `cert` (`[nombre, qué significa]` de cada nivel de certeza); `notas` y `pasos` (`n`, título, y `d`, texto). En inglés, «sala» es *room*, «corta» y «larga» son *narrow* y *wide*, y «batido», *beating* o *beat*.

`doce-check.js` exige las mismas claves en los dos idiomas, que cada frase reciba los mismos datos, que cada par de textos diga las mismas cifras (también las frases, que se prueban con argumentos de ejemplo) y que los textos que citan un dato lo digan de verdad: las notas, sus `cifras` (y las que salen de las matemáticas se recalculan); la ayuda, los 8 armónicos, el margen de 1 a 12, los 440 Hz, las 11 quintas del mando y los 15 batidos por segundo; cada parada, las cifras de su configuración calculadas de nuevo (los 660 y 659,3 Hz, el batido cada 1,3 segundos, los 8,7 por segundo, los pasos de 203,9 y 90,2 cents, los 23,46, los 35,7 y 41,1 del lobo…). Si se cambia un dato y no su texto, falla.

Ojo al escribir: la comprobación cuenta como cifras los números con letra («dos», «doce», «once», *two*, *twelve*…), así que tienen que aparecer en los dos idiomas o en ninguno. «Ambas» y *both* no cuentan.

Una frase que puede no caber lleva detrás otra más corta que dice lo mismo: `cuerdaPura` y `cuerdaPuraCorta`, `repartidos` y `repartoCorto`, `afPura`, `afPuraCorta` y `afPuraMinima`, `lateCorto` y `lateMinimo`… `doce-app.js` pone la más larga que cabe entera. La comprobación exige que la corta sea más corta y que no diga ninguna cifra que la larga no diga. Tres trozos comunes, `veces`, `cada` y `unas`, evitan el «1 veces por segundo».

Los cents llevan dos decimales por debajo de 30 y uno por encima («23,46 cents», «35,7 cents», «702,0 cents»): los huecos pequeños son el asunto de la exposición y los intervalos enteros no necesitan más.

## Matemáticas (`doce-mat.js`)

Un intervalo se mide en cents: 1 200 por octava.

- `cents(r)` y `razon(c)`, de razón de frecuencias a cents y al revés; `plegar(c)` lleva un intervalo a una sola octava y `cerca(c)` da su distancia con signo al punto de partida.
- Constantes: `QUINTA` (3:2, 701,96 cents), `TERCERA` (5:4, 386,31), `COMA_PIT` (doce quintas menos siete octavas, 23,46) y `COMA_SIN` (81:80, 21,51: lo que cuatro quintas puras se pasan de dos octavas y una tercera pura).
- Cadena de quintas: `punto(k)`, dónde cae la nota a la que llevan `k` quintas; `hueco(n)`, a qué distancia del principio cae la quinta número `n`; `escala(n)` y `pasos(n)`, las `n` primeras notas ordenadas y los tamaños de sus pasos.
- `octavas(n)`, las octavas que más se acercan a `n` quintas puras; `cuenta(n)`, el hueco repartido entre ellas (23,46 ÷ 12 = 1,96), con los decimales con que se escribe para que la división le salga a quien la repita: 15, 23, 24 y 48 quintas necesitan uno más en el hueco (46,92 ÷ 24, y no 46,9 ÷ 24). `decimales(c)`, dos por debajo de 30 cents y uno por encima.
- `records(max, f)`, los `n` en los que `|f(n)|` mejora a todos los anteriores, y `convergentes(x, cuantos)`, las fracciones que mejor aproximan `x`.
- Partes iguales: `mejor(n, c)`, el número de pasos de una octava en `n` partes que más se acerca al intervalo `c`, y su error.
- Doce notas: `afinacion(q)` da los cents de cada tecla sobre el do cuando las once quintas de la cadena de mi♭ a sol♯ miden `q`; `intervalo(af, k, s)`, lo que hay de una tecla a la que está `s` teclas más arriba; `lobo(q)`, la quinta que cierra el círculo: 8 400 − 11·q.
- Armónicos y batidos: `timbre(P)` (el armónico `k` vale 1/k); `pares(frecs, amps, corte)`, las parejas de armónicos de dos notas distintas que caen a menos de `corte` hercios, de la más fuerte a la más débil; `nivel(par, dfase)`, la amplitud de la pareja sumada según el desfase.
- `fases(n)`: la fase de `n` notas cuya frecuencia solo cambia a saltos en instantes conocidos. La usan el sonido y el dibujo.

Lo que mide `doce-check.js`:

| Comprobación | Resultado |
|---|---|
| Las comas, con enteros exactos | 3¹² = 531 441 y 2¹⁹ = 524 288; `hueco(12)` es la coma pitagórica y `hueco(53)`, 3⁵³/2⁸⁴; la sintónica es cuatro quintas menos dos octavas y una tercera |
| Los mejores cierres de la cadena contra la fracción continua de log₂(3/2) | 1, 2, 5, 12, 41 y 53: los denominadores de 1/1, 1/2, 3/5, 7/12, 24/41 y 31/53 |
| Los pasos de la escala de `n` notas, de 1 a 53 | suman la octava, nunca tienen más de tres tamaños y con 2, 3, 5, 7, 12, 17, 29, 41 y 53 notas, solo dos |
| La octava en partes iguales | mejoran la quinta de todas las anteriores 1, 2, 3, 5, 7, 12, 29, 41 y 53 partes. La de 29 mejora a la de 12 por poco: se pasa 1,49 cents donde la de 12 se queda 1,96 corta |
| Afinaciones de doce notas, con cinco valores del mando | once quintas iguales y un lobo que suman siete octavas; cada tercera mayor sale de cuatro quintas |
| Las tres con nombre | pitagórica: lobo una coma pitagórica corto y terceras una coma sintónica largas; igual: semitonos de 100 cents y sin lobo; mesotónico: 8 terceras puras, la de do entre ellas, y las otras 4 una diesis (128:125, 41,06 cents) largas |
| `pares` contra una búsqueda exhaustiva; `nivel` en fase y en contrafase; `fases` contra una integración paso a paso | coinciden |
| Batidos predichos contra el sonido sintetizado | ver abajo |
| La cuenta de 1 a 53 quintas | las octavas, lo que sobra o falta y la división, tal como se escriben, contra una cuenta aparte; con 12: 7 octavas, 23,46 y 1,96 |
| La interfaz, sin navegador | el enlace, la memoria y «Empezar de nuevo», ejecutados: cada vista guarda y devuelve lo suyo; lo que se anuncia al lector de pantalla, una vez y no dos; las zonas de 44 px de cada botón, la letra de 12 px como poco, los pasos del apriete iguales en la lógica y en los estilos, el sonido y su aviso en el mismo grupo |

**El batido, medido.** La comprobación no se fía de la fórmula: sintetiza las dos notas sumando sus armónicos, aísla los que baten, saca la envolvente y cuenta. Batidos por segundo predichos y medidos: quinta temperada sobre 220 Hz, 0,745 y 0,746; tercera temperada, 8,731 y 8,731; el principio y el final de doce quintas, 2,382 y 2,382; la quinta y la tercera del do mayor igual, 0,886 y 0,886, y 10,382 y 10,382.

**El grafo de audio, medido.** Aparte, en el navegador sin cabeza y fuera del repositorio, se ha hecho pasar el `SON.motor` de verdad por un contexto de audio sin altavoz (`OfflineAudioContext`) y se ha medido lo que sale. En seis casos, dos de ellos con un cambio de nota a mitad, el batido medido es el predicho (0,7449; 8,7305; 2,3823; 0,884 frente a 0,886; 10,3824) y la envolvente va con la fase que usa el dibujo: parecido entre 0,995 y 0,999. El pico de la señal es 0,38 con dos notas, 0,46 con tres y 0,52 con cuatro notas de doce armónicos: no satura. Mientras suena una escala, las notas sostenidas callan y después vuelven a su volumen.

## Cómo funciona la aplicación (`doce-app.js`)

- **Estado.** Sala 1: `c`, cents de la cuerda corta sobre la entera; `tipo`, la versión (pura o temperada) que ponen los botones de intervalo; `P`, armónicos; `voz`, qué cuerdas suenan. Sala 2: `n`, quintas apiladas o partes; `oye`, el intervalo que suena en «partes iguales». Sala 3: `d`, cents que se aparta de la pura cada una de las once quintas; `k`, tecla; `modo`, qué suena con ella (nota, quinta, tercera o acorde). De ahí se deducen (`derivar`) las notas que se comparan, las que suenan y las parejas de armónicos que baten.
- **Sala 1, la cuerda.** Arriba, la cuerda entera y la del puente, que vibra del puente al extremo derecho: llevar el mando a la derecha es acortar y subir. Bajo la segunda, las marcas de los intervalos puros. En medio, el peine: los armónicos de las dos notas sobre el mismo eje de frecuencias, los de la entera hacia arriba y los de la corta hacia abajo, con un punto donde una pareja coincide o bate. Abajo, si cabe, la tira del batido. El puente se arrastra sobre el dibujo (décimas de cent) o con su mando (cents enteros).
- **Sala 2, quintas puras.** El círculo es una octava. Cada trazo es una quinta, y cada vuelta de doce se dibuja en un anillo algo menor para que se distingan. En naranja, el hueco entre el principio y la última nota. La lupa amplía 60 cents a cada lado del principio y marca, con su número de quintas, las notas de la cadena que caen ahí. Suenan el principio y el final a la vez, y «Oír la escala» toca las notas ordenadas.
- **Sala 2, partes iguales.** La octava en `n` trozos idénticos; dos marcas señalan dónde caerían la quinta y la tercera puras y cuánto se desvía el paso más cercano. La lupa amplía los alrededores del intervalo que se oye.
- **Sala 3, el reparto.** Las doce notas, por quintas. El anillo de fuera son las doce quintas y el de dentro, la tercera mayor de cada nota: blanca y fina si es pura, azul si es corta, naranja si es larga y más gruesa cuanto más se desvía. El triángulo une las notas del acorde, con el mismo código en sus lados. Dos tiras: el batido de la quinta y el de la tercera.
- **La tira del batido.** Dibuja la amplitud de la pareja de armónicos más fuerte de las que baten durante los próximos segundos; lo que suena ahora está a la izquierda. Si los armónicos coinciden, una banda lisa; si van a más de 15 por segundo, «demasiado rápido para contarlo».
- **Dibujo.** Un único `canvas`, con trazos. Se redibuja cuando algo cambia y, mientras algo se mueve (las cuerdas, una escala o un batido), en cada fotograma. Medido a 60 fps en el navegador sin cabeza en las cuatro vistas, con 53 quintas y con 12 armónicos, en escritorio y en móvil.
- **Barras y teclado.** Son DOM. En la sala 2, una barra por cada número de quintas o de partes, de 1 a 53: en «quintas puras», su altura es lo que le falta a esa cadena para cerrar; en «partes iguales», llena es el error de la quinta y hueca, el de la tercera. Las que mejoran a todas las anteriores van teñidas. En la sala 3, un teclado de una octava; las teclas del acorde llevan una marca. Unas y otras son una sola parada del tabulador y se recorren con las flechas.
- **La lectura.** Lo primero del pie, pegada al dibujo. Un titular, con lo principal de la escena, y debajo el detalle, en frases sueltas ordenadas por importancia. En la sala 2 el titular es la cuenta: «12 quintas puras no caben en 7 octavas: sobran 23,46 cents» y, en «partes iguales», «12 quintas iguales sí caben en 7 octavas: 23,46 ÷ 12 = 1,96 cents menos cada una». El sitio lo fija `doce-styles.css`, renglón a renglón, para que el dibujo no cambie de alto al mover un mando; `ajustar` pone de cada texto la versión más larga que cabe entera y, del detalle, quita frases enteras, empezando por la menos importante.
- **«Empezar de nuevo».** Junto a la lectura, en las tres salas. Deja la sala como la abre su enlace a secas, y no toca ni las otras dos ni el sonido: `PROPIO` dice qué parte del estado es de cada vista. Si no hay nada que deshacer se ve atenuado, y sigue teniendo su foco.
- **Sonido.** El botón, qué suena y «Oír la escala» van juntos, con un renglón al lado. Apagado, dice «Apagado. Empieza con poco volumen; mejor con auriculares»; encendido, lo que se está oyendo, en llano: «Se oye una pulsación lenta, unas 2,4 veces por segundo». `doce-son.js`: hasta cuatro notas sostenidas, cada una un oscilador con una onda periódica propia (armónicos de amplitud 1/k, sin normalizar, para que quitar armónicos también se note en el volumen) y una ganancia; el volumen de cada nota se divide por la raíz del número de notas. El contexto de audio no se crea hasta el primer gesto que pide sonido. Cambiar de control cambia las notas sin cortar; esconder la pestaña lo calla.
- **El dibujo va con el sonido.** Los osciladores arrancan a la vez, con fase cero y parados, y su frecuencia solo cambia a saltos en instantes que se apuntan. Así se sabe en qué punto del ciclo va cada nota (`MAT.fases`) y la tira dibuja el batido que está sonando, no uno parecido; se descuenta lo que el navegador dice que tarda el sonido en salir. Sin sonido, la tira corre con un reloj propio.
- **Recorrido.** Quince paradas: cinco en la sala 1, seis en la 2 y cuatro en la 3. Cada una fija la vista y lo que haga falta. La cartela ocupa su sitio encima del dibujo, que se encoge, y no lo tapa; en la disposición baja se pone a su derecha. Si el sonido está encendido, sigue sonando de parada en parada. Al abrirlo, el foco va a «Siguiente», y al cerrarlo vuelve a su botón, y vuelve lo que había en las tres salas (ver «Cierre del barrido»).
- **Enlace y memoria.** El estado es una cadena: la vista y, tras `&`, lo que no vale lo de siempre (`#teclado&d=-5.377&k=8`). Cada sala se abre también con el nombre de su pestaña: la 3, con `#reparto`. `c`, puente; `tp`, versión; `p`, armónicos; `v`, cuerdas; `n`, quintas o partes; `o`, intervalo que suena; `d`, cents de cada quinta; `k`, tecla; `m`, modo. En el hash, con medio segundo de retraso, va solo lo de la vista abierta (`PROPIO`). Lo de todas se guarda en `localStorage` (`doce:estado`), dentro de `try/catch`, y con la entrada del historial, que no se comparte: al recargar o al volver atrás no se pierde nada. Un valor redondeado que era uno con nombre vuelve a ser el exacto. De un enlace mal formado se ignora la parte que no vale, y la dirección pasa a decir lo que se ve. El enlace de idioma conserva el hash.
- **Teclado.** `1` `2` `3` `4`, vistas; flechas arriba y abajo, el control principal de la sala; izquierda y derecha, armónicos, quintas, partes o tecla; espacio o `s`, sonido; `e`, oír la escala; `r`, recorrido (y `Av Pág` y `Re Pág` para sus paradas); `i`, notas; `?`, ayuda; `Esc`, cerrar. Con el foco en un deslizador, las flechas son suyas. Todo lo que hace el arrastre del puente lo hace su mando.
- **Lectores de pantalla.** La escena es una imagen con descripción; cada barra y cada tecla dice lo suyo; la lectura, que cuenta con palabras lo mismo que el dibujo, se anuncia entera, también lo que no ha cabido, en una región oculta, cuando el cambio se asienta. A los cinco segundos la región se vacía, para que quien recorra la página no la encuentre repetida. Al abrir la página no dice nada. Lo que no cabe en la lectura va detrás de ella, en un párrafo que no se ve (`#lec-mas`), y así quien la recorre no pierde ninguna frase.
- **Movimiento reducido.** Las cuerdas no vibran y la tira del batido no corre: queda dibujada desde el instante cero. El sonido no cambia.
- **Pantallas.** Las tres disposiciones de Suma de ondas: en filas (ancho > 760 px), en columna (ancho ≤ 760) y baja (apaisada y de menos de 560 px de alto, clase `low`), que manda sobre la de columna. La cuenta es la misma en `measure` y en las consultas de medios de `doce-styles.css`.
- **La disposición baja** (el móvil tumbado) no lleva título; las herramientas van junto a las salas, y la lectura, a lo ancho: el titular y, a su lado, el detalle. Por debajo de 900 px de ancho, de las salas que no se están viendo queda solo el número, y por debajo de 760 el botón del sonido se queda en su icono: así cada cosa cabe en su fila. Con el recorrido abierto se retiran las salas y la lectura y, si el ancho llega a 560 px, la cartela se pone a la derecha, en una columna que va de las herramientas al pie, y el dibujo se queda con el resto del ancho; si el texto no cabe, se desplaza dentro de la cartela.
- **Apriete por pasos.** Como en Suma de ondas: colocada la disposición, `measure` mira cuánto alto le queda al dibujo y, si es poco, añade las clases `ap1` a `ap6`, una a una (`APRIETO`). `ap1` (menos de 345 px) y `ap2` (menos de 241) acortan en la sala 2 el detalle de la lectura y las barras; `ap3` (menos de 200) junta márgenes, baja el teclado y quita el subtítulo; `ap4` (menos de 175) baja más las barras y quita el detalle en las otras salas; `ap5` (menos de 146) lo quita en todas; `ap6` (menos de 140) quita los controles secundarios (los marcados `.sec`: intervalos, armónicos y versión, qué suena, oír la escala, afinaciones con nombre), que no dejan a ninguna sala sin manejo. El titular, el botón del sonido y su aviso no se quitan nunca. Con el recorrido abierto, los mismos pasos retiran antes lo que la cartela suple: la lectura, los controles secundarios y, al final, la cabecera.
- **Las salas, con el recorrido abierto.** Se retiran siempre en columna y en la disposición baja, y en un ordenador solo si en alguna parada no fueran a caber. Se decide una vez, al abrirlo o al cambiar de tamaño, y no en cada parada: si no, «Siguiente» cambiaría de sitio al pasar de una sala a otra. Ahora solo se mueve lo que crece el texto de la parada, un renglón o dos, salvo en ventanas de unos 900 × 700.
- **Lo que se pulsa.** Responde en 44 × 44 px, con el ratón y con el dedo, sin dibujarse más grande: un `::after` transparente pone la zona que falta y las filas de controles se separan lo justo para que dos zonas no se pisen. En el móvil tumbado, la de «Empezar de nuevo» crece hacia el dibujo. No llegan las barras de la sala 2, que van a 6,9 px una de otra en un móvil de 390 (para eso está el mando, y arrastrar sobre ellas), ni las teclas del piano, que tienen la forma que tienen.
- **Letra que llega tarde.** Se mide y se pinta otra vez en `document.fonts.ready` y en cada `loadingdone`, como dice el README. En esta exposición el fallo no llegó a verse: los pesos del dibujo los usa también la interfaz.
- **Márgenes seguros.** La cabecera y el pie cuentan con `env(safe-area-inset-left)` y `-right`, y el dibujo toma sus márgenes de los de la cabecera.
- **Tamaños probados.** Con Syne e Instrument Sans servidas en local. El 23 de diciembre de 2026, un barrido de 42 tamaños (de 320 × 568 a 2 560 × 1 300, de pie y tumbados) por 52 estados (las cuatro vistas con distintos valores y las quince paradas), en los dos idiomas, mira que ningún rótulo del dibujo ni ningún control se pise con otro, se salga o se corte; aparte, con el sonido puesto y con el aviso de idioma. Limpio en todos menos en los dos más pequeños (ver «Límites conocidos») y salvo el texto de la cartela, que en móviles tumbados de 568 × 320 a 915 × 332 se desplaza en algunas paradas. La versión anterior tenía en ese mismo barrido unos cincuenta rótulos pisados o cortados. Con las tipografías bloqueadas, y por tanto con la letra del sistema, ningún titular se corta en los 15 tamaños mirados. En diciembre, antes, se habían probado 306 tamaños (18 anchos por 17 altos) en cuatro vistas y tres paradas.

## Decisiones y motivos

- **Tres salas y un hilo.** De dónde salen los intervalos, por qué no cierran y cómo se reparte el hueco. Cada sala contesta la pregunta que deja la anterior, y el recorrido las cose.
- **Enlace a las notas del sitio.** El diálogo «Fuera de la pantalla» lleva, tras su frase de entrada, el enlace a las notas del laboratorio que salen de esta exposición. No es texto de la exposición: lo pone el build en el marcador `{{NOTAS}}` de la plantilla a partir de `notas/notas-data.js` (opción `notas: 'doce'` de `doce-build.js`), y queda vacío en un HTML suelto.
- **La cadena empieza en fa.** Con 5 quintas sale una escala pentatónica (fa, do, sol, re, la); con 7, las teclas blancas; con 12, las doce, y la siguiente es mi♯, que en un piano es la misma tecla que el fa. Empezando en do, las siete primeras notas llevarían un fa♯.
- **Alturas graves a propósito.** La cuerda es el la de 220 Hz, no el de 440: a esa altura la quinta temperada bate una vez cada 1,3 segundos y se puede contar; una octava más arriba iría al doble.
- **Notas sostenidas, no pulsadas.** Una cuerda de verdad se apaga en un par de segundos y el batido lento no llega a oírse. La cuerda del dibujo es un modelo; el sonido es el de sus armónicos, mantenido.
- **Timbre 1/k con ocho armónicos.** Suena a cuerda frotada sin pretender ser ninguna, y deja oír las parejas 3–2 (la quinta) y 5–4 (la tercera). En la sala 1 se puede bajar a uno, y ese es el experimento que demuestra que el batido está en los armónicos.
- **El batido se calcula, se sintetiza y se mide.** Es la afirmación central, así que no se deja en una fórmula: la comprobación sintetiza las notas y cuenta, y la prueba en navegador mide el grafo de audio real.
- **Los cambios de nota, en el borde de un bloque de audio.** Chrome aplica un cambio de frecuencia programado desde el principio del bloque de 128 muestras en el que cae, no en su instante exacto. Con el cambio en mitad de un bloque, la fase que llevaba la cuenta se desviaba de la real y el dibujo dejaba de ir con el sonido (parecido de 0,57 en la medida). Programándolo justo en el borde los dos criterios coinciden, y vale para cualquier navegador.
- **Los osciladores arrancan de cero cada vez que se enciende el sonido.** Así la cuenta de fases no arrastra el redondeo de minutos de funcionamiento.
- **15 y 60 batidos por segundo.** Son los límites entre «se cuenta», «aspereza» y «ya son dos notas». Aproximados: cambian con la altura y con quien escucha, y la ayuda lo dice. Por debajo de 0,03 (uno cada medio minuto) dos armónicos se dan por coincidentes.
- **Una pareja por tira.** Dos notas pueden tener varias parejas de armónicos batiendo a la vez (3–2 y 6–4 en la quinta). La tira dibuja la más fuerte, que es la que domina lo que se oye, y la lectura nombra esa.
- **La sala 2 tiene dos pasos, como en Suma de ondas.** «Quintas puras» y «Partes iguales» comparten círculo, barras y mando, y la segunda es la respuesta a la primera.
- **Hasta 53.** Es el siguiente número, después del 12 y del 41, en el que la cadena casi cierra, y el de la división que acierta a la vez con la quinta y con la tercera.
- **Barras en DOM.** Por el teclado y los lectores de pantalla, como en Suma de ondas.
- **La sala 3 es una sola cadena de quintas iguales con un mando.** Las tres afinaciones con nombre son tres posiciones del mismo mando, y entre ellas hay un continuo: se ve que el temperamento igual es el punto en el que el lobo desaparece. Las afinaciones con quintas desiguales quedan fuera (ver «Ideas pendientes»).
- **El lobo, de sol♯ a mi♭.** Es donde lo dejaba la costumbre: la cadena va de mi♭ a sol♯.
- **Círculo de quintas, no cromático.** En la sala 3 las notas van por quintas porque lo que se enseña son las quintas, y así las terceras puras del mesotónico quedan seguidas.
- **Azul corta, naranja larga.** Mismo código en los dos anillos, en la lupa y en los rótulos; el grosor dice cuánto. El naranja es además el color de todo lo que bate.
- **Qué suena en la sala 3 se elige.** Nota, quinta, tercera o acorde: el acorde es lo musical, pero con tres notas baten varias parejas y cuesta contar; por separado se oye cada una.
- **«Corta» y «larga» en vez de «baja» y «alta».** Son los adjetivos de un intervalo, no de una nota.
- **Nombres de las notas por idioma.** Do, re, mi en español y C, D, E en inglés, con ♯ y ♭ en los dos.
- **Cents con dos decimales por debajo de 30.** La diferencia entre 1,96 y 2 es parte de lo que se cuenta; en los intervalos grandes sobraría.
- **`fmtHz` y `fmtCents` en la base.** `fmtFreq` pasa a kHz y redondea a cifras significativas, que es lo que quiere El espectro; aquí hacen falta hercios con decimales fijos (660,0 y 659,3). El cent se escribe igual en los dos idiomas.
- **El enlace lleva el estado de las tres salas.** Quien comparte una sala comparte también cómo dejó las otras; cuesta unos caracteres y evita sorpresas al cambiar de sala.
- **La primera parada de la sala 2 devuelve los ocho armónicos.** La anterior deja la sala 1 con uno solo, y quien volviera a ella se la encontraría casi muda.
- **La cartela, de lado en un móvil tumbado.** Encima del dibujo le dejaba 60 px. Lo encontró el barrido de tamaños. De lado, el dibujo conserva todo el alto.
- **La cartela de lado lleva un tope de alto.** Ajustada a su texto, en Chrome la caja no se encogía hasta el hueco que hay (su alto mínimo es el del texto entero) y, con las paradas de texto más largo, pisaba el pie hasta 40 px en pantallas de 560 a 667 px de ancho y de 320 a 375 de alto. Lo encontró el 11 de diciembre de 2026 el barrido de Dónde se forjó cada elemento, que mira ese solape y el de aquí no. Con el tope (`max-height`) el texto se desplaza dentro de la cartela, que era la intención. Comprobado en las quince paradas, en doce tamaños bajos y en los dos idiomas.
- **«La quinta de un piano» es un atajo.** Las paradas de la sala 1 llaman así a la del temperamento igual, que todavía no se ha presentado, porque es donde el visitante la ha oído. La ayuda dice que un piano real se afina con las octavas algo abiertas.
- **La cuenta, en el titular.** Es lo que la sala 2 quiere decir y no estaba escrito: que doce quintas no caben en siete octavas, cuánto sobra y cuánto le toca a cada una. Antes la lectura empezaba por «Tras 12 quintas puras caes 23,46 cents por encima de donde empezaste», que da la cifra sin decir por encima de qué. Va para cualquier número de quintas, y no solo para 12: con 5 «no llegan a 3 octavas: faltan 90,2 cents», y al repartirlos son más, y no menos, en cada quinta.
- **La división sale a mano.** Quien repite 23,46 ÷ 12 con una calculadora encuentra 1,955, que es 1,96. Con 24 quintas, 46,9 ÷ 24 daría 1,95 y la página dice 1,96: ahí el hueco se escribe con un decimal más. Son cuatro casos de 53 y la comprobación los mira todos.
- **«Caben» y «sí caben».** «Partes iguales» es la respuesta a «quintas puras», así que su titular contesta con las mismas palabras y la misma cuenta.
- **`#reparto` es otro nombre de `#teclado`, y no al revés.** El enlace que ya estaba por ahí sigue valiendo y la página sigue escribiendo el suyo. Un hash que no existe conserva la sala en la que se está, como antes.
- **El sonido, junto a lo que suena.** El botón estaba en la cabecera, lejos de «Oír la escala». Ahora está en el pie, con el selector de lo que suena en cada sala y con un renglón que dice en qué estado está. El aviso de volumen va donde se mira al ir a pulsarlo, y se quita solo: cuando suena, ese renglón cuenta lo que se oye.
- **La pulsación, dicha llano.** «Batido» es una palabra del oficio. La lectura la sigue usando, con sus armónicos y sus hercios; junto al botón se dice lo mismo como lo diría quien lo oye. Por debajo de una por segundo se dice cada cuántos segundos; hasta cuatro, lenta; por encima, rápida. Si la pareja más fuerte va demasiado rápido y otra más débil se puede contar, se dice que late débilmente.
- **«En esta sala:», delante de los modos.** «Quintas puras» y «Partes iguales» se tomaban por otras dos salas.
- **Nombres bajo los iconos de la cabecera**, como en Suma de ondas y El árbol que no cabe: «Recorrido», «Notas» y «Ayuda». El nombre completo, que es el que oye un lector de pantalla, contiene el que se ve. En pantallas de 350 px o menos y con el móvil tumbado no caben.
- **Nada por debajo de 12 px**, ni en la interfaz ni en el dibujo, que tenía rótulos de 10,5 a 11,5. En una pantalla grande las letras del dibujo crecen hasta un 30 %.
- **El recorrido, sin lectura cuando falta alto.** La cartela ya dice la cifra, y en un móvil el dibujo hace más falta que repetirla.
- **Sin modo claro real**, como en el resto del laboratorio. Los tokens existen; los colores del `canvas` van en el código (verde en la sala 1, cian en la 2, violeta en la 3 y naranja para lo que bate o se pasa).
- **Una sola pintada a la vez** (26-12-2026). Las pestañas de las salas y los conmutadores cambiaban de color con un fundido de 0,2 s, y mientras duraba había dos pintadas. Ahora el cambio es inmediato, como en El mapa que miente. La comprobación de la base lo exige (README, «Estilos»).
- **El nombre de cualquier sala la abre** (26-12-2026). Lo que ya hacía `#reparto` vale para las tres y en los dos idiomas: `#el-reparto` y `#sharing-it-out` llevan a `#teclado`, y la dirección lo dice en el acto. Lo hace la base con el nombre que lleve cada pestaña (README, «Estado y enlaces»). `#reparto` sigue además en los datos, porque está en vídeos publicados y tiene que abrir la sala 3 aunque su pestaña cambie de nombre.
- **El acorde, con sus dos ritmos enteros a 320 px** (30-12-2026). Con el acorde, el renglón de lo que se oye dice dos ritmos y, en español, la frase corta no cabía en los móviles más estrechos: de las 1 175 que salen con todas las teclas y en todos los pasos del mando, 66 perdían el final («Tercera: cada 2,7», sin decir de qué). Hay una tercera, que escribe los segundos con su símbolo («cada 2,7 s», `lateMinimo`), y se pone solo donde no cabe la otra. Lo mira una prueba propia, «lo que se oye, entero», que las recorre todas.

### Cierre del barrido (27 de diciembre de 2026)

Las pruebas de la base miran desde este día, en todas las exposiciones, lo que la revisión de diseño había ido corrigiendo de una en una (README, «Pruebas en el navegador»). Esta no había pasado esa revisión, y fallaba en lo que sigue:

- **El recorrido devuelve lo que había.** Al cerrarlo, a la mitad o al final, se quedaba puesta la escena de la última parada, y era también lo que se guardaba para otra visita. Ahora se apunta al abrirlo lo de todas las vistas (`S.mio`), y vuelve al cerrarlo, se cierre como se cierre; mientras dura, no se guarda nada. Una pestaña, un paso de la sala 2, una tecla o un enlace lo cierran y van adonde se pide; antes seguía abierto, con la cartela de otra escena. El sonido no se toca: si estaba encendido, sigue.
- **Cada vista escribe en la dirección solo lo suyo.** `#teclado&d=-5.377&k=8&c=503&n=16` llevaba el puente de la sala 1 y las quintas de la 2, y a quien abría el enlace le cambiaba esas salas sin que nada se lo dijera. Los enlaces de antes, con lo de todas, se siguen leyendo enteros. Qué es de cada vista ya lo decía `PROPIO`, que usa «Empezar de nuevo».
- **La dirección se corrige al llegar.** `#cuerda&c=99999` abría la quinta de siempre y se quedaba escrita. Ahora lo que falta o no vale lo pone la escena de partida, y la dirección lo dice en el acto. Con una sala que no existe se queda lo que se estaba viendo o, al abrir la página, lo de la última vez. Un enlace que sí vale cierra la ventana o el recorrido que hubiera delante, que hablarían de otra escena.
- **Lo que se oye, una vez.** La región decía la lectura nada más abrir la página; ahora calla. Era además el único sitio donde estaba lo que no cabe en la lectura, y se vacía a los cinco segundos: va ahora en el párrafo escondido que hay detrás. Las cuatro cifras que van junto a los mandos, que un navegador trata como regiones vivas, llevan `aria-hidden`: el mando ya las dice, y se oían dos veces.
- **La pista se va con el primer cambio**, sea cual sea: tocar un intervalo o un mando no la quitaba. Con una dirección que no existe ya no sale. Y no tapa los números de los armónicos: la base la corre al hueco más cercano (`base/base-pista.js`) y, donde no lo hay, no sale (320 × 568 y 375 × 548).

**Comprobado con las pruebas de la base**, en los dos idiomas y sin problemas. La página de antes no las pasa: 49 avisos solo en español, 33 de la dirección, 13 del recorrido, 2 de la pista y 1 de la voz.

### Retoques antes del vídeo (23 de diciembre de 2026)

El autor pasó una revisión de la página publicada, hecha antes de grabar un vídeo corto que cuenta la sala 2: cuatro puntos imprescindibles y seis para después. Se contrastaron uno a uno y se aplicaron todos menos uno. Lo que no era como decía la revisión:

- **La sala 3 sí tenía enlace**, `#teclado`. Lo que no había era manera de adivinarlo: se probaron `#reparto`, `#el-reparto` y `#temperamento`, y la pestaña dice «El reparto».
- **«Dismiss» no estaba en la página en español.** Es el nombre accesible del aspa del aviso que ofrece la versión inglesa, y ese aviso va entero en el idioma que ofrece, marcado como tal. Lo ve quien tiene el navegador en inglés. No se ha tocado.
- **Las pestañas de las salas no llegaban a 44 px**: medían 36. Lo que mide 44 es la caja que las rodea.

Lo que no había podido mirar la revisión: el interior de la sala 3, la página a 390 px, el foco del teclado y el sonido. Los cuatro se han mirado, y el sonido se ha grabado de la propia página al pulsar los botones: el principio y el final de doce quintas laten 2,38 veces por segundo, la quinta de doce partes, 0,59, y las trece notas de cada escala caen en su sitio.

Lo que le cuesta al dibujo, en píxeles de alto (antes y después):

| Pantalla | La cuerda | Quintas puras | Partes iguales | El reparto |
|---|---|---|---|---|
| 1 920 × 953 | 644, 622 | 607, 563 | 601, 560 | 609, 585 |
| 1 366 × 768 | 459, 437 | 422, 378 | 416, 375 | 424, 400 |
| 390 × 844 | 453, 425 | 436, 372 | 431, 370 | 423, 397 |
| 390 × 664 | 273, 245 | 256, 249 | 251, 247 | 243, 217 |
| 844 × 390 | 230, 210 | 227, 216 | 221, 213 | 225, 198 |

A cambio, a 390 × 664 «partes iguales» gana la lupa, que antes no cabía. Con el recorrido abierto, el dibujo de un móvil de pie se queda como estaba o gana: a 390 × 844, de 269 a 322 en la parada de las doce quintas.

### La misma dirección, lo mismo que en una visita nueva (29 de diciembre de 2026)

Donde al dibujo le falta alto, la interfaz se aprieta por pasos, y nada la aflojaba después: una escena podía verse más apretada que la misma recién abierta. Se vio ese día en Por qué el cielo es azul y en El censo de tu cuerpo, y el autor dijo que sí a llevar el arreglo a las quince que tenían el mismo código. Lo lleva la base (`base/base-apriete.js`): se mide de cero con cada cambio y, con algo en la mano o en marcha, al soltarlo o al pararse. Cómo y por qué, en «Apretar y aflojar», en el README.

- **Aquí no se vio fallar**, en 2 016 cambios al azar de la página publicada, a catorce tamaños y en los dos idiomas; en la nueva, tampoco. Se pone igual, para que una frase nueva o un tamaño que nadie ha mirado no lo traigan sin que se note.
- **«Sonido» también mide.** Cambia lo que dicen la lectura y la línea de lo que se oye, y no pasa por `recalc`: lo pide él (`sonar`).

## Qué es exacto y qué no

- **Exacto.** Las razones, los cents, las comas, los pasos de las escalas, los errores de las partes iguales, los intervalos de cada afinación y la frecuencia de cada batido, para notas cuyos armónicos son múltiplos exactos de su frecuencia.
- **Una cuerda ideal.** Las cuerdas de verdad son rígidas y sus armónicos salen algo altos; por eso un piano se afina con las octavas un poco abiertas y sus batidos no son exactamente los de aquí. La ayuda lo dice.
- **Consonancia.** Que dos notas suenen bien juntas cuando sus armónicos coinciden es un modelo que explica mucho, no una ley. Tiene su nota, marcada «en debate».
- **«Casi desaparece».** Con un solo armónico por nota la exposición dice que el batido casi desaparece, no que desaparezca: dos tonos puros algo desafinados de un intervalo consonante siguen dando una sensación débil de batido (Plomp, 1967), que este modelo no dibuja.
- **Los umbrales** de 15 y 60 batidos por segundo son aproximados (ver «Decisiones»).
- **El sonido** es sintetizado. La frecuencia de cada oscilador es la calculada redondeada a precisión simple, y el dibujo usa esa misma. Lo que sale por el altavoz depende del aparato: los más pequeños apenas dan los 220 Hz, aunque sí sus armónicos.
- **Las afinaciones históricas** se presentan en su forma de libro: once quintas iguales y un lobo. En la práctica hubo muchas variantes.

**Cifras de las notas.** Contrastadas en diciembre de 2026 con una búsqueda en la web; se indica cuándo la fuente es secundaria.

| Nota | Dato | Fuente |
|---|---|---|
| La coma pitagórica | 531 441/524 288; 23,46 cents | Cálculo propio, que `doce-check.js` repite con enteros exactos |
| El cent | 1 200 por octava. Ellis lo usa en «On the Musical Scales of Various Nations», leído el 25 de marzo de 1885, *Journal of the Society of Arts* 33, n.º 1688, pp. 485–527 | El propio artículo (copia digital del Instituto Max Planck de Historia de la Ciencia; ficha de IMSLP). Ellis ya había definido el cent un año antes, en «Tonometrical Observations on some existing Non-harmonic Musical Scales», *Proc. Royal Society* 37 (1884): por eso el texto dice «lo usó en 1885» y no «lo inventó» |
| El la de 440 | ISO 16:1975, *Acoustics — Standard tuning frequency (Standard musical pitch)*: 440 Hz | Catálogo de ISO (ficha de la norma, que consta como vigente). No se cita la conferencia de 1939: no se ha contrastado |
| Pitágoras | No dejó nada escrito; las razones 2:1, 3:2 y 4:3 aparecen en un fragmento de Filolao, nacido unos cien años después | *Stanford Encyclopedia of Philosophy* («Pythagoras», «Philolaus»), que avisa de que el hallazgo «probably antedates» a Filolao |
| Mesotónico | Pietro Aaron, *Thoscanello de la musica* (Venecia, 1523), libro II, cap. 41: afina primero la tercera de do a mi «sonora y justa» y después estrecha las quintas | Wikipedia («Quarter-comma meantone», «Pietro Aron»); Encyclopaedia Britannica («Tuning and temperament»); M. Lindley, «An historical survey of meantone temperaments to 1620». Lindley discute que la descripción de Aaron sea un cuarto de coma estricto: por eso el texto dice «una manera de afinar» y deja el cuarto de coma para Salinas |
| Mesotónico | Francisco de Salinas, *De musica libri septem* (Salamanca, 1577), lo describe con exactitud, igual que Zarlino en 1571 | Wikipedia («Quarter-comma meantone»). Fuente secundaria |
| Mesotónico | 5,38 cents por quinta; 8 terceras puras; lobo 35,7 cents largo; las otras terceras, 41,1 | Cálculo propio, que `doce-check.js` repite |
| La raíz duodécima de dos | 1,059463 | Cálculo propio |
| La raíz duodécima de dos | Zhu Zaiyu, príncipe de la dinastía Ming, la calcula en un tratado de 1584 (*Lü xue xin shuo*) | A. Rehding, «Fine-Tuning a Global History of Music Theory», *Music Theory Spectrum* (2022); Wikipedia («Equal temperament», «Twelfth root of two»), que citan a Kuttner (1975). Alguna fuente adelanta una primera exposición a 1580; el texto se queda con el tratado de 1584 |
| La raíz duodécima de dos | Simon Stevin, manuscrito *Vande Spiegheling der Singconst*, de fecha incierta entre 1585 y 1608, publicado por Bierens de Haan en 1884 | Wikipedia («Equal temperament», «12 equal temperament»), que citan a Kuttner (1975). Fuente secundaria |
| Bach | Portada de 1722; preludios y fugas en las 24 tonalidades; qué afinación tenía en mente sigue en discusión | Wikipedia («The Well-Tempered Clavier»); Y. Tomita (Queen's University Belfast); *The Juilliard Journal* |
| Cincuenta y tres | 53 quintas ≈ 31 octavas; 3,62 cents | Cálculo propio, que `doce-check.js` repite (3⁵³/2⁸⁴) |
| Cincuenta y tres | Jing Fang (78–37 a. e. c.); Nicholas Mercator (hacia 1620–1687) | Wikipedia («53 equal temperament»). Fuente secundaria |
| Cincuenta y tres | Armonio enarmónico de Bosanquet: octava en 53 partes iguales, 84 teclas por octava, construido en 1872–1873 por T. A. Jennings | Science Museum Group, ficha del objeto 1876-473. Lo diseñó Bosanquet, lo construyó Jennings y lo donó el propio Bosanquet: por eso «hizo construir» |
| Consonancia | Helmholtz, *Die Lehre von den Tonempfindungen* (1863); Plomp y Levelt, *J. Acoust. Soc. Am.* 38 (1965), 548–560 | Referencias de los propios artículos |
| Consonancia | McDermott, Lehr y Oxenham, *Current Biology* 20 (2010), 1035–1041; McDermott y otros, *Nature* 535 (2016), 547–550 (los tsimane, en la Amazonia boliviana) | Resúmenes de los artículos |
| Consonancia | 235 440 respuestas de personas de Estados Unidos y de Corea del Sur: gusta que el conjunto se parezca a los armónicos de una nota, disgustan los batidos rápidos y gustan los lentos, y todo depende del timbre | Marjieh y otros, *Nature Communications* 15, 1482 (2024). Con sonidos normales, en la sexta mayor y en la octava se prefiere quedarse un poco al lado de la pura. La sala 1 enseña cuándo no choca nada, que no es lo mismo que cuándo gusta más |
| Consonancia | A los tsimane las consonancias también se les funden en un solo sonido, aunque no les agraden más. Los textos no lo cuentan | McPherson y otros, *Nature Communications* 11, 2786 (2020) |
| Umbral | Unos 3 cents en los agudos y más de 10 en los graves para distinguir dos notas seguidas; algunos músicos entrenados, menos de 2 | M. N. Kunchur, *Applied Acoustics* 211 (2023), arXiv 2307.00084, tabla 1, con tonos puros y volumen medio: 3 cents a 2 000 Hz, 6 o 7 a 500 y 17 a 250. Con tonos complejos, algo menos. Es una estimación y así va marcada. Hasta el 24 de diciembre de 2026 decía «entre unos 3 y unos 10», que se quedaba corto por los dos lados |
| Otras tradiciones | 22 śrutis; 24 cuartos de tono en la teoría árabe moderna; 53 comas por octava en la teoría turca | Encyclopaedia Britannica («Shruti»); Wikipedia («Arab tone system», «Turkish makam»). La nota dice que son teorías y que la práctica es otra cosa |
| Ayuda | Un piano se afina con las octavas algo abiertas porque sus cuerdas son rígidas | Wikipedia («Stretched tuning», «Inharmonicity»); Jaatinen y Pätynen, *J. Acoust. Soc. Am.* (2022) |
| Ayuda | Los batidos se cuentan hasta unas 15 veces por segundo; más rápido se oyen como aspereza | Demostraciones auditivas de la Acoustical Society of America (entre 10 y 15); Helmholtz sitúa la aspereza máxima entre 30 y 40. Estimación |

## Límites conocidos

- Probada en Chrome sin cabeza (escritorio y móvil emulado, con ratón, tacto y teclado). En Firefox y en Safari no se ha visto. El código evita lo que alguno de los dos no tiene o tuvo tarde y los deslizadores llevan sus reglas `-moz-`, pero falta la prueba.
- **Toque con el dedo** (16-12-2026). Se buscó aquí el fallo que tenía Hace cuánto: un toque abre una ventana al levantar el dedo, y el `click` que el navegador manda después cae en ella. No lo tiene: todo lo que hace el dedo en el dibujo lo hace al ponerlo y al arrastrar, al levantarlo solo se suelta lo que se arrastraba, y las ventanas (notas, ayuda) se abren con el `click` de su botón. Medido con dedos emulados en Chromium sin cabeza, un toque en cada punto de una rejilla, con la página recargada cada vez que un toque pulsa un control: 2 954 toques en un móvil vertical (390 × 664, las cuatro salas), en apaisado (844 × 390), en una tableta (1180 × 820, dos salas) y en la versión inglesa, y ninguno abre nada al levantar el dedo. Sin probar con un dedo de verdad.
- El sonido se ha medido, no escuchado: la comprobación y las pruebas en navegador, la última el 23 de diciembre de 2026 grabando lo que sale de la página, dicen qué frecuencias suenan, a qué volumen y con qué batido, pero nadie lo ha oído todavía por un altavoz. Falta una pasada de oído, sobre todo para el volumen y para la aspereza del lobo.
- La alineación al bloque de audio se ha medido en Chrome. En otros navegadores el dibujo podría ir algo desfasado del sonido si miden de otra manera el instante de un cambio, y también donde el navegador no informa de su latencia de salida (con auriculares Bluetooth, décimas de segundo). El batido que suena es el correcto en cualquier caso; lo que puede desplazarse es su dibujo.
- En el iPhone, el interruptor de silencio calla también este sonido.
- Los altavoces de un móvil apenas dan las notas más graves; se oyen por sus armónicos.
- Suenan como mucho cuatro notas, y la tira dibuja una pareja de armónicos por cada dos notas.
- En la sala 3 solo caben afinaciones regulares: once quintas iguales y un lobo.
- El mando del puente va de cent en cent; las décimas solo se alcanzan arrastrando.
- En pantallas bajas (el móvil tumbado) la lectura pierde parte del detalle, las salas que no se ven quedan en su número y, con el recorrido abierto, el texto de la cartela puede necesitar desplazarse, cosa que con teclado no se puede hacer.
- La cartela de lado se ajusta a su texto en Chrome; en un navegador que no aplique `align-self` a las cajas con posición fija ocupará toda la columna, con hueco debajo del texto.
- En ventanas pequeñas que no son un móvil (hasta 540 px de ancho y 430 de alto), con el recorrido abierto al dibujo le quedan menos de 100 px.
- Los márgenes para pantallas con muesca están escritos pero no probados en un aparato con muesca.
- Mientras se mueve un control la interfaz no se afloja, como en Suma de ondas; al soltarlo, sí, desde el 29 de diciembre de 2026.
- En móvil la fila de intervalos se desplaza de lado, sin indicio de que hay más.
- Sin red se usa la tipografía del sistema.
- No hay botón para copiar el enlace. «Empezar de nuevo» no se puede deshacer.
- Las barras de la sala 2 y las teclas del piano no llegan a 44 px (ver «Lo que se pulsa»).
- En 320 × 454, que ya no tiene ningún móvil en venta, los mandos y las lecturas caben, pero al dibujo le falta alto: el pie corta el círculo de la sala 2 y, con el recorrido abierto, el de casi todas las paradas. En 320 × 480 y 480 × 320 se quedan bajo el pie uno o dos rótulos (la quinta de «partes iguales» y, tumbado, do♯ y fa♯ de «El reparto»). Las pruebas de la casa no lo ven, porque no miran lo que pinta el lienzo. A 320 × 568 sale todo entero.

## Ideas pendientes

- Entonación justa y deriva de la coma: una progresión de acordes afinados puros que acaba un poco más baja que al empezar.
- Buenos temperamentos (Werckmeister, Vallotti): quintas desiguales, sin lobo y con un color distinto en cada tonalidad. Pide editar las quintas una a una.
- El piano de verdad: armónicos algo altos, octavas abiertas y la curva de afinación que sale de ahí.
- La curva de disonancia de dos notas con sus armónicos, dibujada bajo la cuerda de la sala 1, con sus valles en las razones sencillas.
- Otras divisiones con sonido: 19, 31 y 53 partes como teclados que se pueden tocar; los 22 śrutis; los cuartos de tono.
- Una melodía o una cadencia corta que se pueda oír en cada afinación.
- Afinar de oído: una nota fija y otra que se mueve hasta que el batido para.
- Micrófono: medir la quinta de un instrumento real. Queda fuera mientras el laboratorio no pida permisos.
- Guardar en el repositorio las pruebas de navegador (interacción, medida del audio y barrido de tamaños), que hoy se escriben para cada exposición.
