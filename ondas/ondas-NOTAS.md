# Suma de ondas — notas de la exposición

Una curva dibujada a mano se reconstruye sumando ondas simples, con una rueda por cada una, y después se mide a saltos para ver cuándo las muestras cuentan una onda que no estaba. Un HTML autocontenido por idioma (unos 130 KB cada uno) generado a partir de los archivos `ondas-*` y de la base compartida (`base/`). Versión 1, de diciembre de 2026; revisada el 22 y el 23 de diciembre, antes de grabar un tutorial en vídeo (ver «Retoques antes del tutorial» y «Segunda pasada»), y enlazada con él el 23 (ver «El tutorial en vídeo»). Es la primera exposición que nace bilingüe.

| Idioma | En local | Publicado |
|---|---|---|
| Español (original) | `dist/suma-de-ondas.html` | <https://escalario.com/suma-de-ondas/> |
| Inglés | `dist/sum-of-waves.html` | <https://escalario.com/en/sum-of-waves/> |

## La idea que organiza todo

- **Una curva y sus armónicos son lo mismo escrito de dos maneras.** El trazo son 1 024 puntos por ciclo y tiene 512 armónicos; con todos encendidos, la suma pasa por los 1 024 puntos sin error. Por eso se puede editar cualquiera de las dos caras: dibujar la curva mueve las barras, y mover una barra cambia la curva.
- **Cada armónico es una rueda.** Su radio es la amplitud, su giro inicial es la fase y da tantas vueltas por ciclo como su número. Puestas una sobre otra, la altura de la punta de la última es el valor de la suma en ese instante.
- **Medir a saltos tiene un límite.** Con menos de dos muestras por ciclo, por los mismos puntos pasa otra onda más lenta, y es la que se ve. Lo que no cabe no desaparece: se pliega sobre lo que sí cabe.
- **Quitar armónicos es filtrar.** El gesto de la sala 1 (quitar barras) es el remedio de la sala 2 (filtrar antes de medir).

Elemento memorable: la cadena de ruedas que dibuja el trazo del visitante. En la sala 2 la misma rueda, vista solo a destellos, parece girar al revés. Los epiciclos son una idea de dominio común; el dibujo, los textos y el código son propios.

## Archivos

| Archivo | Qué es |
|---|---|
| `ondas-data.js` | Formas de partida, trazo inicial, límites de los controles, sonido, constante de Gibbs, notas y recorrido. Sin texto |
| `ondas-mat.js` | Matemáticas: transformada, síntesis, energía, frecuencia aparente, plegado, muestreo y codificación del trazo. Funciones puras, sin DOM |
| `ondas-textos.es.js`, `ondas-textos.en.js` | Todo lo que se lee, un archivo por idioma con las mismas claves |
| `ondas-app.js` | Estado, medidas, dibujo, barras, controles, sonido, recorrido, enlace, entrada, arranque. Sin texto visible |
| `ondas-styles.css`, `ondas-template.html` | Estilos (derivados de `espectro-styles.css`) y esqueleto con los marcadores `{{CSS}} {{BASE}} {{TEXTOS}} {{MAT}} {{DATA}} {{APP}}`, `{{LANG}} {{SITIO}} {{CABECERA}} {{IDIOMA}} {{TUTORIAL}} {{ERRORES}} {{NOTAS}} {{EXPO:encuesta}} {{EXPO:mareas}}` y `{{t:clave}}` |
| `ondas-build.js`, `ondas-check.js` | Ensamblado (un HTML por idioma, con `base/base-build.js`) y comprobaciones sin navegador |

`ondas-mat.js` se carga antes que los datos y no los lee: recibe lo que necesita como argumentos.

## Modelo de datos (`ondas-data.js`)

| Constante | Significado |
|---|---|
| `N_PUNTOS` | puntos por ciclo del trazo (1 024, potencia de dos); hay la mitad de armónicos |
| `AMPLITUD` | altura de las formas de partida (0,8) en una pantalla que va de −1 a 1; deja sitio al pico de Gibbs |
| `CICLO` | segundos que tarda el cursor en recorrer la pantalla |
| `VISTAS` | `curva` (sala 1), `tono` y `muestras` (los dos pasos de la sala 2); son también el enlace (`#tono`) |
| `FORMAS` | formas de partida; cada una se define en `ondas-mat.js` (`FORMA`) y lleva su serie exacta en `ondas-check.js` |
| `TRAZO` | trazo inicial: pocos puntos `[fracción de ciclo, altura]` que `MAT.desdePuntos` une redondeando las esquinas |
| `PASOS_N`, `N_INICIAL` | escalones del deslizador de armónicos, de 1 a 512, y el de partida |
| `BARRAS` | barras visibles en pantalla ancha (32), mediana (16) y de móvil (12), y amplitud que llena una barra |
| `TONO` | sala 2, un tono: límites, paso y valor inicial de su frecuencia, en veces el ritmo de muestreo; `ventana`, intervalos entre muestras que caben en pantalla |
| `MUESTRAS` | sala 2, tu trazo: límites y valor inicial de las muestras por ciclo |
| `SONIDO` | `nota` (veces por segundo que se repite el ciclo al oírlo), `parciales` (armónicos que van al altavoz), `ritmo` (muestras por segundo del tono de la sala 2) y `volumen` |
| `GIBBS` | sobreimpulso junto a un salto, como fracción del salto: Si(π)/π − 1/2 = 0,0894899 |
| `NOTAS` | «fuera de la pantalla»: `id`, nivel de certeza `z` (`mat`, `ref`, `conv`, `est`) y `cifras`, las que su texto debe decir en cualquier idioma |
| `RECORRIDO` | paradas del recorrido: `id`, `vista` y lo que fijen de ella (`forma`, `n`, `r`, `m`, `filtro`) |

Añadir una forma = una función en `FORMA` (`ondas-mat.js`), su `id` en `FORMAS`, su serie en `ondas-check.js` y su nombre en `formas` de cada archivo de textos. Añadir una nota o una parada = una línea en `NOTAS` o `RECORRIDO` y su texto, con el mismo `id`, en los dos idiomas. Después, `node ondas-check.js` y `node ondas-build.js`.

## Textos (`ondas-textos.<idioma>.js`)

Mismo mecanismo que Órdenes de magnitud. Cada archivo define `T`: `lang`; `ui` (textos fijos de la plantilla y de la lógica); `f` (frases con datos, como funciones; las cifras les llegan ya formateadas por `base-fmt.js`); `formas`; `cert` (`[nombre, qué significa]` de cada nivel de certeza); `notas` y `pasos` (`n`, título, y `d`, texto). En inglés, «trazo» es *your curve* y «sala», *room*.

Las lecturas del pie van en pares `[conclusión, detalle]`: la conclusión se lee de titular y dice qué se ve; el detalle la explica y es lo que se retira cuando no cabe. Una lectura nueva empieza por la conclusión. Los rótulos de las barras van en pares `[largo, corto]`, y se pone el más largo que cabe.

`ondas-check.js` exige las mismas claves en los dos idiomas, que cada frase reciba los mismos datos, que cada par de textos diga las mismas cifras (también las frases, que se prueban con argumentos de ejemplo) y que los textos que citan un dato lo digan de verdad: las notas, sus `cifras`; la ayuda, los 220 Hz, las 2 000 muestras por segundo, los 96 parciales, los 128 puntos del enlace y el 9 %; las paradas, los números de su configuración (64 armónicos, 5 muestras por ciclo, armónicos 1 y 11 con 12 muestras…). Si se cambia un dato y no su texto, falla.

## Matemáticas (`ondas-mat.js`)

Un «espectro» es `{ n, media, A, F }`: la curva vale `media + Σ A[k]·sin(2π·k·x + F[k])` en la fracción de ciclo `x`.

- `analizar(y)` y `sintetizar(esp, on)`: transformada rápida de Fourier propia (radix 2) y su inversa; `on` dice qué armónicos se suman. `valor(esp, on, x, hasta)` evalúa la suma armónico a armónico en cualquier punto.
- `energia(esp, on)`: parte de la media de los cuadrados (sin el valor medio) que recogen los armónicos encendidos.
- `aparente(r)` y `sentido(r)`: frecuencia con la que se ve un tono de frecuencia `r` (en veces el ritmo de muestreo) y si la onda aparente avanza o retrocede. `plegar(k, m)`: armónico con el que se confunde el `k` con `m` muestras por ciclo. `tope(m)`: último armónico que `m` muestras distinguen, el mayor por debajo de `m/2`.
- `muestrear(esp, m, filtrar)`: las `m` muestras y el espectro de la única curva con armónicos hasta `m/2` que pasa por todas (lo que devolvería una reconstrucción ideal). Con `filtrar`, antes se quitan los armónicos desde `m/2`.
- `forma`, `desdePuntos`, `codificar` y `decodificar` (el trazo en el enlace: 128 puntos, 256 niveles, base64 para URL, 171 caracteres).

Lo que mide `ondas-check.js`:

| Comprobación | Resultado |
|---|---|
| Análisis y síntesis son inversos (trazo y las cinco formas) | error menor que 10⁻⁹ |
| Armónicos 1 a 15 de cada forma contra su serie exacta | error máximo del 0,006 % de la amplitud. No es cero porque la forma está muestreada: sus armónicos altos ya vienen plegados, que es justo lo que enseña la sala 2 |
| Energía contra la medida punto a punto (Parseval) | coinciden a 10⁻⁹ |
| `GIBBS` contra Si(π)/π − 1/2 por integración numérica | 0,0894899; el pico de la cuadrada con 64 armónicos sale al 8,82 % del salto (el límite es el 8,95 %) |
| Un tono y su frecuencia aparente dejan las mismas muestras | sí, en siete frecuencias |
| La curva reconstruida pasa por las muestras; con filtro es la suma truncada; sin él, cada armónico reconstruido es la suma de los que se pliegan en él | error menor que 10⁻⁹ con tres curvas y todas las muestras por ciclo de 4 a 64 |
| La forma rizada con 12 muestras | el armónico 1 pasa de 0,60 a 0,36, y con filtro vuelve a 0,60, como cuenta el recorrido |
| El trazo codificado se reconoce al leerlo | diferencia máxima de 0,02 sobre una altura de 2; las cadenas mal formadas se rechazan |

## Cómo funciona la aplicación (`ondas-app.js`)

- **Estado.** `forma` es la curva en pantalla: `trazo` (el del visitante, `S.mio`) o una de `FORMAS`. Elegir una forma no borra el trazo; dibujar o editar una barra sobre una forma la convierte en el trazo. `on` son los armónicos encendidos: el deslizador los enciende hasta su valor y cada barra se quita o se pone aparte, así que la lectura cuenta los encendidos, no la posición del deslizador.
- **Deshacer.** Antes de cada trazo y de cada barra cambiada se guarda la curva y qué armónicos estaban encendidos (hasta 40 pasos, `HIST`); el botón vuelve al anterior, y `Ctrl` + `Z` lo pulsa. Un trazo es lo que va de apretar a soltar: si se deshace a medias se va entero, y lo que se siga arrastrando ya no dibuja (`reponer`). «Empezar de nuevo» repone el trazo y los armónicos de partida, y también se deshace. No se guardan los deslizadores ni la forma elegida, que se vuelven a poner igual que se cambiaron, ni nada de ello al recargar.
- **Dos caras.** Dibujar cambia los puntos y se vuelve a analizar. Arrastrar una barra cambia una amplitud y se vuelve a sintetizar el trazo entero: la línea de trazos también se mueve.
- **Disposición.** Con sitio (ancho ≥ 900 px y hueco suficiente) las ruedas van a la izquierda y la curva a la derecha, unidas por una línea a la altura de la punta. Si no, las ruedas se dibujan detrás de la curva, a la misma escala, para que la punta siga a su altura. Detrás de la curva, el brazo de las ruedas va más fino y atenuado; al lado, un rótulo dice qué son. A los lados del ciclo asoman, atenuadas, las copias vecinas: así se ve el salto entre el final y el principio. El ciclo lleva un fondo tenue, que es donde se dibuja, y su rótulo lo dice («arrastra encima para dibujar el tuyo») hasta que el visitante dibuja; fuera de él, el puntero deja de ser un lápiz.
- **Dibujo.** Un único `canvas`, con trazos (no hay imágenes que rasterizar). Con el cursor en marcha se redibuja en cada fotograma; parado, solo cuando algo cambia. Medido a 60 fps con las 512 ruedas en el navegador sin cabeza. Se dibujan como mucho 40 circunferencias (las de radio mayor que 1,5 px); la cadena de radios sí va completa. En las formas con salto y de 9 armónicos en adelante se marca con puntos la altura a la que llega el pico, con su rótulo. Los rótulos usan un peso de letra (500) que no usa nada más en la página: el navegador no lo pide hasta que se escribe con él, así que cada vez que acaba de cargar una tipografía (`loadingdone`) se vuelve a medir y a pintar.
- **Barras.** Son DOM: un botón con `role="slider"` por armónico (32; 16 con menos de 700 px de ancho y 12 con menos de 480, para que un dedo acierte: miden unos 29 px). Un rótulo sobre el hueco que dejan las altas dice qué miden, qué significa llena y cuántas se ven; se elige midiendo para que no pise ni las primeras barras ni la marca del límite. Pulsar quita o pone; arrastrar fija la amplitud, y arrastrando de lado se «pinta» el espectro. Con teclado: flechas para cambiar de barra y de altura, espacio para quitar o poner. En «tu trazo» de la sala 2 son de lectura: hueca, el armónico del trazo; llena, el que cuentan las muestras; una marca señala el límite.
- **Sala 2, un tono.** La pantalla abarca 16 intervalos entre muestras. El radio gris gira con el tono; el de color salta a la posición de cada muestra y deja la estela de las tres anteriores. El deslizador es el propio eje de frecuencias, de 0 a 2 veces el ritmo: el aro es la frecuencia real; el punto, la aparente, que nunca pasa de la mitad; el arco dice adónde va a parar.
- **Sala 2, tu trazo.** Se mide el trazo completo (todos sus armónicos, con independencia de lo encendido en la sala 1). La lectura nombra el armónico más fuerte de los que no caben y con cuál se confunde.
- **Lectura.** Encabeza el pie: la conclusión, de titular (16 px; 15 en columna, 14 en pantallas bajas), y detrás o debajo, el detalle. Con más de 760 px de ancho se reservan dos renglones (uno en la sala 1 desde 1 216) para que el dibujo no se mueva cuando la frase crece. Mientras un dedo lleva un deslizador puede crecer, pero no encoge, por lo mismo. En la disposición baja tiene dos renglones como mucho, y si el detalle no cabe entero se retira (clase `sola`, que pone `encajar`).
- **Sonido.** Web Audio, un oscilador y una ganancia, creados al pulsar por primera vez. Los nombres de la leyenda, detrás de «Óyelo con poco volumen», son los botones: cada línea del dibujo se oye pulsando el suyo, y solo una a la vez. En la sala 1 y en «tu trazo» suena el ciclo repetido 220 veces por segundo como onda periódica con los mismos armónicos que se ven (los 96 primeros, sin normalizar, para que quitar armónicos también se note en el volumen). En «un tono» suena un seno a la frecuencia real o a la aparente, con un ritmo de 2 000 muestras por segundo. Cambiar de vista o esconder la pestaña lo calla.
- **Recorrido.** Doce paradas; cada una fija la vista y lo que haga falta. La cartela ocupa su sitio encima del dibujo, que se encoge, y no lo tapa. Cuando con ella no queda alto, la interfaz se aprieta por pasos (ver «Apriete por pasos»): primero se retiran las salas y las formas, porque la cartela ya lleva de una a otra y se avanza con sus botones; después, el cursor y la lectura; después, la leyenda, y al final la cabecera. Al abrirse, el foco va a «Siguiente», y al cerrarse vuelve al botón del recorrido y vuelve también lo que había (ver «Cierre del barrido»). Si el visitante ha dibujado, la primera parada le dice que su curva se guarda y dónde está; si no, no. Si el sonido está encendido, sigue sonando de parada en parada dentro de una vista.
- **Enlace y memoria.** El estado es una cadena: la vista y, tras `&`, lo que no vale lo de siempre (`#muestras&f=rizada&m=12&filtro=1`). `t` lleva el trazo del visitante. En el hash, con medio segundo de retraso, va solo lo de la vista abierta (`SUYO`), y el trazo, solo si es la forma en pantalla. Lo de todas se guarda en `localStorage` (`on:estado`), dentro de `try/catch`, y con la entrada del historial, que no se comparte: al recargar o al volver atrás no se pierde nada. De un enlace mal formado se ignora la parte que no vale, y la dirección pasa a decir lo que se ve. El enlace de idioma conserva el hash: la otra versión abre la misma vista con lo que hay en ella.
- **Teclado.** `1` `2` `3`, vistas; flechas arriba y abajo, el control principal de la vista; izquierda y derecha, el cursor; espacio, marcha o paro; `s`, oír la línea continua; `r`, recorrido (y `Av Pág` y `Re Pág` para sus paradas); `i`, notas; `?`, ayuda; `Esc`, cerrar. Con el foco en un deslizador, las flechas son suyas y el resto de atajos sigue valiendo. `Ctrl` + `Z` (`Cmd` + `Z` en un Mac) pulsa «Deshacer» cuando el botón está a la vista y hay algo que deshacer; en los demás casos se queda para el navegador, como cualquier otra combinación con `Ctrl`, `Alt` o `Cmd` (ver el README). Mantenerla pulsada no deshace más de una vez, porque no hay manera de rehacer. Dibujar a mano no se puede hacer con teclado: la alternativa es partir de una forma y editar las barras.
- **Lectores de pantalla.** La escena es una imagen con descripción, distinta en cada vista; cada barra se llama por su armónico y dice su amplitud y si está quitada; la lectura se anuncia en una región oculta cuando el cambio se asienta, y la región se vacía a los cinco segundos para que no quede escrita dos veces. Al abrir la página no dice nada. Donde el detalle de la lectura no cabe se esconde solo a la vista, y quien recorre la página lo encuentra. Los nombres que se ven bajo los iconos de la cabecera y el rótulo de las barras no se leen, porque repiten lo que ya dicen los controles. Las barras son una sola parada del tabulador y se recorren con las flechas.
- **Movimiento reducido.** El cursor empieza parado y se mueve con su deslizador o con las flechas; los destellos no laten y los botones no se animan. El botón del cursor lleva escrito lo que hará al pulsarlo («Mover» o «Pausar»).
- **Zona de los controles.** Lo que se pulsa responde en 44 × 44 px, con el ratón y con el dedo, aunque se dibuje más pequeño: la zona de más es un `::after` transparente (en los enlaces de la cabecera, un `::before`), que ni se ve ni ocupa, y los deslizadores miden 44 px de alto con márgenes negativos. Para que dos zonas no se pisen, los centros de dos filas de controles están a 44 px o más. Lo que linda por debajo con otros botones (los enlaces y el aviso de idioma, bajo el título) crece más hacia arriba, sobre el título, que no se pulsa. Medido con `elementFromPoint` en 25 tamaños, de 320×460 a 1897×942, en las tres vistas, el recorrido, la ayuda y las notas, con y sin el aviso de idioma; lo que no llega está en «Límites conocidos». Si se añade un control, hay que añadirlo a la lista de `ondas-styles.css` y mirar qué tiene encima y debajo.
- **Pantallas.** Tres disposiciones: en filas (ancho > 760 px); en columna (ancho ≤ 760), con cada control en su renglón; y baja (apaisada y de menos de 560 px de alto, el móvil tumbado, clase `low`), sin título, con las herramientas junto a las salas y sin sus nombres. La baja manda sobre la de columna: un móvil tumbado de 667×375 va en filas. La cuenta es la misma en `measure` (`ondas-app.js`) y en la consulta de medios de `ondas-styles.css`. «Deshacer» y «Empezar de nuevo» cambian de sitio según la vista y la disposición para no gastar una fila (`colocar`): en la sala 1, detrás del cursor; en la 2, detrás de las formas o, en columna, junto al filtro; en un móvil, «Empezar de nuevo» cierra la fila de formas.
- **Apriete por pasos.** Colocada la disposición, `measure` mira cuánto alto le queda al dibujo entre la cabecera y el pie y, si es poco, añade las clases `ap1` a `ap5`, una a una, hasta que quepa. `ap1` (con menos de 170 px; 200 en columna) junta márgenes, baja las barras y quita el subtítulo, y en una pantalla baja de 540 px de ancho o más deja la lectura en su conclusión y la pasa a la fila del cursor; `ap2` (menos de 150) quita el rótulo de las barras y las formas de «tu trazo» en la sala 2, que se eligen en la 1; `ap3` (menos de 125) junta las filas de controles, aunque algunas zonas se queden en unos 35 px; `ap4` (también 125) baja más las barras y el eje y deja de la lectura solo la conclusión; `ap5` (menos de 120; 125 en columna) quita la leyenda. Con el recorrido abierto, los mismos pasos retiran antes lo que la cartela suple (ver «Recorrido»). Se empieza de cero al cambiar de tamaño, de vista o de parada y cuando cambia el alto de la cabecera (al cerrar el aviso de idioma). Si solo crece o encoge la lectura mientras se mueve un control, se vuelve a medir para recolocar el dibujo, pero sin aflojar, para que la interfaz no baile. De esos cambios avisa un `ResizeObserver` puesto sobre la cabecera y el pie.
- **Tamaños probados.** Con Syne e Instrument Sans servidas en local. El 22 de diciembre de 2026, tras los retoques, y otra vez tras la segunda pasada, dos barridos en los dos idiomas: 325 tamaños (25 anchos de 320 a 1920 px por 13 altos de 320 a 1080) con cuatro estados, y 104 (13 por 8) con las doce paradas del recorrido; 5 096 casos en total. Miran cuánto alto le queda al dibujo, si alguna frase se corta y si algo se sale o se pisa. En vertical desde 320×460 y en apaisado desde 540×360, el dibujo nunca baja de 112 px y no hay ningún fallo. Con el móvil tumbado y las barras del navegador puestas (de 667×331 a 915×332) quedan al menos 121 px sin el recorrido y 107 con él. Capturas revisadas a 1366×820, 390×664 (un iPhone en Safari, con sus barras), 844×390, 844×340, 800×304, 750×340, 667×331, 568×320 y 320×568, y en inglés en cinco de ellos. La primera versión se había mirado también a 2200×1200, 1533×734 a escala 125 %, 1200×609 (el visor de Claude en un portátil), 1366×625, 1024×600, 761×560, 768×1024, 1024×768, 375×548 (un iPhone SE en Safari), 800×360 y 667×375.

## Decisiones y motivos

- **El trazo es una función de un ciclo, no un contorno.** Una altura por instante, que se repite. Es lo que hace falta para hablar después de muestras y de sonido; las figuras cerradas en 2D quedan fuera.
- **1 024 puntos y 512 armónicos, con deslizador hasta el final.** Que la suma completa sea exacta, y se pueda comprobar, es la afirmación central. Con un tope de 64 armónicos la exposición solo podría decir «se parece mucho».
- **Editar una barra cambia el trazo.** La alternativa (que la barra solo cambiara la suma) dejaría dos verdades en pantalla. Así curva y barras son siempre el mismo objeto.
- **Barras en DOM y a escala lineal.** En DOM, por el teclado y los lectores de pantalla. Lineal, porque la altura de la barra es el radio de su rueda y porque arrastrar debe dar la amplitud que se señala; los armónicos pequeños quedan en un hilo, y es verdad que son pequeños.
- **El deslizador enciende «hasta k» y las barras son excepciones.** Un único conjunto de armónicos encendidos, sin distinguir «cortados» de «silenciados»: lo que se ve lleno, suma.
- **Ruedas detrás de la curva cuando no caben al lado.** Reducirlas rompería la igualdad entre la altura de la punta y la de la curva, que es lo que les da sentido.
- **El cursor recorre una curva quieta.** Lo habitual es dejar la punta fija y hacer correr el dibujo; aquí el ciclo queda quieto para poder dibujar sobre él y ver sus copias vecinas.
- **Sonido en la leyenda.** Sin panel de sonido: se oye una línea pulsando su nombre. Apagado hasta que se pide, porque nadie espera que una página suene.
- **La onda aparente de un tono se toca como otro tono.** Las muestras de un seno son exactamente las de su frecuencia aparente, así que una reconstrucción ideal devolvería ese otro seno; no hace falta muestrear audio de verdad ni filtrar imágenes.
- **Ritmo de 2 000 muestras por segundo para oír la sala 2.** Con un ritmo real (8 000 o 44 100) el tono llegaría a frecuencias molestas o inaudibles; así todo queda entre 100 Hz y 4 kHz, y los agudos suenan más bajos.
- **La sala 2 mide el trazo entero.** Si midiera lo encendido en la sala 1, con pocos armónicos no pasaría nada y no se sabría por qué. El filtro es un control propio, y el texto dice que es el mismo gesto.
- **Una forma «rizada» para enseñar el plegado.** Al muestrear una cuadrada o una sierra, la curva que pasa por las muestras resulta incluso más limpia que la suma truncada: el plegado está en las barras, no a la vista. Con una onda lenta y un rizo rápido (armónicos 1 y 11) y 12 muestras, el rizo se convierte en una onda lenta que se resta de la de verdad, y eso sí se ve y se oye.
- **«9 %» con espacio.** El porcentaje se añadió a la base (`pct`): en español lleva un espacio sin salto normal, como el que separa una cifra de su unidad, y en inglés va pegado. El espacio fino de los miles, que entonces casi no se veía con Instrument Sans, dejaba «9%».
- **`fmtFreq` en la base.** Reproduce el formato de frecuencias de El espectro, para que su migración sea un cambio de nombre.
- **El aviso de Gibbs espera a los 9 armónicos.** Con menos, el pico aún no se distingue de la ondulación general y la frase se adelantaba a la parada del recorrido que lo presenta.
- **El trazo viaja en el enlace como 128 puntos.** 171 caracteres bastan para reconocer el dibujo, y el enlace sigue cabiendo en un mensaje.
- **Apretar midiendo, no por umbrales de alto.** La primera versión tenía dos umbrales fijos (pantalla baja con menos de 560 px de alto, vertical corta con menos de 640) y fallaba en tamaños corrientes que no estaban entre los de prueba: con el recorrido abierto, un iPhone en Safari (390×664) dejaba unos 30 px de dibujo, y un móvil tumbado de menos de 761 px de ancho mezclaba la disposición en columna con la baja. Lo encontró el barrido de tamaños. Medir el hueco y apretar por pasos no depende de lo largos que sean los textos ni del idioma, y cada pantalla conserva todo lo que le cabe.
- **Sin modo claro real**, como en el resto del laboratorio: la escena es una pantalla de osciloscopio. Los tokens existen; los colores del `canvas` van en el código (violeta en la sala 1, naranja en la 2).
- **Enlace a las notas del sitio.** El diálogo «Fuera de la pantalla» acaba con el enlace a las notas del laboratorio que salen de esta exposición. No es texto de la exposición: lo pone el build en el marcador `{{NOTAS}}` de la plantilla a partir de `notas/notas-data.js` (opción `notas: 'ondas'` de `ondas-build.js`), y queda vacío en un HTML suelto.
- **Enlace con «Cuánto margen tiene una encuesta»**, desde el 23 de diciembre de 2026. Es una línea en la ayuda: en la sala 2, de la curva solo se conocen unas cuantas muestras, y una encuesta hace eso mismo con un país. Ella enlaza con esa sala (`#muestras`).
- **Enlace con «Dos mareas al día»**, desde el 23 de diciembre de 2026. Otra línea en la ayuda, debajo de la anterior: la marea de un puerto es una suma de ondas con los ritmos de la Luna y del Sol. Lleva a su mapa (`#mar`), donde se ve la curva de cada puerto. Ella enlaza con la vista de la curva dibujada (`#curva`).
- **Una sola pintada a la vez**, desde el 26 de diciembre de 2026. Las pestañas de las salas y los conmutadores cambiaban de color con un fundido de 0,2 s, y mientras duraba había dos pintadas. Ahora el cambio es inmediato, como en El mapa que miente. La comprobación de la base lo exige (README, «Estilos»).
- **El nombre de una sala también la abre**, desde el 26 de diciembre de 2026. `#las-muestras` y `#the-samples` llevan a `#muestras`, y la dirección lo dice en el acto. Los enlaces de siempre no cambian. Lo hace la base con el nombre que lleve cada pestaña (README, «Estado y enlaces»).

### Retoques antes del tutorial (22 de diciembre de 2026)

El autor pasó un brief con nueve retoques para hacer antes de grabar un tutorial con la página en pantalla. Se probó al pie de la letra en una maqueta, se midió y se aplicó corregido. Lo que cambia respecto a la versión anterior y al brief, con sus motivos:

- **Los controles responden en 44 px, pero no se dibujan a 44 px.** Dibujarlos así le quitaba al dibujo del 24 al 45 % de su alto en un móvil de 390×664, y el dibujo es la exposición. Con la zona de más transparente pierde del 1 al 17 %, según lo larga que sea la lectura.
- **La lectura, de titular y con la conclusión por delante.** Es lo que la página quiere que se aprenda, e iba al final del pie, en gris, a 13,5 px y con la conclusión detrás de los datos. Además se cortaba en 1 158 de los 2 600 casos del barrido sin recorrido; ahora, en ninguno. En la disposición baja, si no cabe todo, se queda la conclusión.
- **Nombres bajo los iconos de la cabecera.** Un icono solo obliga a pulsarlo para saber qué es, y en un móvil no hay ratón que enseñe su nombre. Empezó como un ensayo; desde el 24 de diciembre de 2026 los llevan todas menos Mientras tanto. Con el móvil tumbado y por debajo de 360 px de ancho no caben y se retiran.
- **Doce barras en un móvil, no dieciséis.** Pasan de 21 a 29 px de ancho. No son ocho, que llegarían a 44, porque el armónico 11 es el que se pliega en la forma con rizo y tiene que verse.
- **«Cuántos se suman» y un rótulo encima de las barras.** El deslizador se llamaba «Armónicos», que no dice qué hace, y las barras no tenían título ni avisaban de que solo se ven las primeras. El nombre entero, «Cuántos armónicos se suman», no cabe en un móvil junto a su cifra: lo lee el lector de pantalla.
- **«Oír», una sola vez.** Va delante de las dos líneas de la leyenda, y no en cada botón, para que las dos sigan cabiendo en un renglón a 390 px. Desde el 24 de diciembre de 2026 dice también el aviso de volumen (ver «El aviso de volumen»).
- **Deshacer.** No existía, y dibujar sobre un trazo o mover una barra lo perdía para siempre. Iba solo con botón, por la regla de teclas del laboratorio; desde la segunda pasada, también con `Ctrl` + `Z`.
- **Que ahí se dibuja, lo dice el propio ciclo.** La pista del principio no sale con un enlace de estado, que es como se graba el tutorial y como llega quien recibe un enlace. El fondo tenue y la frase de debajo están en todos los casos, hasta que el visitante dibuja.
- **El aviso de que la curva se guarda, solo a quien ha dibujado.** A los demás les hablaría de algo que no han hecho.
- **El lector de pantalla sigue diciendo la amplitud de cada barra, no un porcentaje.** El brief pedía «58 %» en vez de «0,58». La amplitud no es una parte de un total (las de la cuadrada suman más de uno), y al lado de «el 93 % de la energía» un tanto por ciento se tomaría por la parte que pone ese armónico.
- **En columna se aprieta antes (200 px, no 170).** A 390×664, la forma con rizo quedaba justo en el umbral, y una palabra más en la lectura hacía saltar la interfaz.
- **La forma elegida queda a la vista.** En un móvil, un enlace a «triángulo» o a «seno con rizo» dejaba su botón fuera de la fila, y parecía que no había ninguna elegida.
- **El subtítulo, en un renglón en pantalla ancha.** Gana 18 px, que pagan el renglón de la lectura.
- **«El tono va a 1 veces el ritmo de muestreo».** Era el caso en que el tono parece parado; ahora la frase dice «justo al ritmo de muestreo» o «justo al doble».

### Segunda pasada (23 de diciembre de 2026)

Con los retoques publicados, el autor pasó un segundo brief, de cinco puntos. Antes de tocar nada se contrastó con la página publicada, en un navegador con ventana:

- **Los 44 px, también con el ratón.** Solo estaban con un puntero grueso (`any-pointer:coarse`): en un ordenador, las pestañas respondían en 34 a 36 px de alto, los botones en 30 a 36, los deslizadores en 28 y el × de cerrar en 32. Con el dedo se habían medido por el centro de cada control y en cuatro tamaños; medidos por toda su anchura y en más de veinte, quedaban huecos en las tabletas, con el móvil tumbado y en los móviles de menos de 376 px. Ahora la zona es la misma para cualquier puntero. Separar las filas para que quepa cuesta poco: sin el recorrido, en algo más de la mitad de los 2 112 casos del barrido que caen en los tamaños prometidos el dibujo no pierde alto, y en los demás pierde como mucho 21 px.
- **`Ctrl` + `Z`.** El brief decía que deshacía parte del trazo. En la página publicada no hacía nada, porque la tecla se le dejaba al navegador; quien dibuja la prueba, así que se ha puesto. Pulsa el propio botón, para que no haya dos maneras de deshacer. Es la única excepción a la regla de teclas del laboratorio, y `base-check.js` comprueba que se coja solo donde hay un botón de deshacer y se puede pulsar.
- **«Empezar de nuevo» vuelve a 6 armónicos, y no a 5.** Ya lo hacía: 6 es el número de partida (`N_INICIAL`) y 5, el de un enlace del tutorial. No se cambia, porque un enlace sin `n` quiere decir 6 y los ya compartidos pasarían a enseñar otra suma.
- **La pista «Dibuja aquí», solo en la sala 1.** Al pasar a la 2, o al abrirla con un enlace, tardaba medio segundo en desvanecerse. Ahora la retira la hoja de estilos, en el acto.
- **La caché no se toca.** A quien escribió el brief, la primera carga le dio la versión anterior. La página es un solo archivo y no hay nada que versionar: GitHub Pages manda guardarla diez minutos (`max-age=600`) y, pasado ese rato, el navegador pregunta si ha cambiado. Quien la abrió poco antes de un despliegue ve la anterior hasta entonces, o hasta que recarga.
- **Antes que quitar texto, juntar filas.** Con las filas más separadas, en un iPhone SE la lectura se quedaba en su conclusión en los estados largos. El apriete tiene por eso un paso más (`ap3`): primero cede la zona de los controles y después, si hace falta, el texto.
- **La cabecera estrecha.** Los tres iconos solo miden 44 px de ancho por debajo de 360 px si se quedan sin nombre. El aviso de idioma, por debajo de 390 px, dice solo «English →», y cabe a su lado (desde el 26-12-2026 lo hace la base). Antes encogía medio punto y, por debajo de 344 px, pasaba a la línea siguiente: a 320 × 568 le quitaba al dibujo 28 px más, hasta que se cerraba. Ese mismo día, «Más exposiciones» pasa a responder en 44 px también con el aviso puesto, en la tableta y en el ordenador: eran 25, porque entonces sale de la caja del enlace de idioma, que era la que llevaba la zona.
- **De paso, dos fallos que ya estaban.** Un clic en el borde de «Mover» se perdía, porque el botón encoge al apretarlo y su zona encogía con él. Y con movimiento reducido el deslizador del cursor nacía a veces en la mitad, con el cursor al principio.

### El tutorial en vídeo (23 de diciembre de 2026)

Publicado el tutorial en YouTube, el autor pidió enlazarlo desde la página en español. El enlace es de la base, para que lo pueda llevar cualquier otra exposición (ver «Tutoriales en vídeo» en el README); aquí se decide dónde va:

- **En ordenador y en tableta, detrás de «Más exposiciones»**, con el texto entero: «Ver el tutorial en vídeo (2:33)». Está con los demás enlaces que sacan de la página y lejos de los controles.
- **En un móvil, a la derecha de las pestañas**, con el texto corto: «Tutorial (2:33)», y solo «Tutorial» por debajo de 390 px. En la línea de los otros enlaces no cabe, y una línea más le quitaba 25 px al dibujo; ahí sobraba sitio, y la cabecera mide lo mismo que antes en todos los tamaños probados. De 444 a 760 px de ancho vuelve a la línea de los enlaces, porque junto a las pestañas van los dos pasos de la sala 2. Con el recorrido abierto, si las pestañas se retiran, se va con ellas.
- **También en la ayuda, lo primero.** Es donde mira quien se atasca, y el único sitio donde está con el móvil tumbado, que no tiene cabecera, y por debajo de 344 px de ancho, donde no cabe ni el corto.
- **Sin parámetros `utm_`**, aunque el brief los pedía: YouTube no se los enseña al dueño del canal. Las visitas que salen de aquí se ven en YouTube Studio, como tráfico externo de `escalario.com`.
- **Solo en español.** La versión inglesa no lo enlaza: el vídeo está en español. Cuando lo haya en inglés, es una línea en `ondas-build.js`.
- **La duración está escrita a mano** en `ondas-build.js` y es la que dio el autor. Si se cambia el vídeo por otro, hay que cambiar las dos cosas.
- **De paso, dos fallos.** En una tableta en vertical (de 761 a 830 px de ancho) el icono «Ayuda» bajaba a otra línea desde que los iconos llevan nombre, y le quitaba 20 px al dibujo: ahora los tres van siempre juntos y es el subtítulo el que se parte. Y con el cursor parado o con movimiento reducido, al pasar de «un tono» a otra vista en un móvil o en una tableta, el rótulo del ciclo podía quedarse escrito con la letra del sistema, porque la suya se pedía entonces y llegaba después de pintar.

### El aviso de volumen (24 de diciembre de 2026)

- **Donde se va a pulsar.** Por qué doce notas avisa del volumen junto a su botón de sonido, y aquí no se avisaba en ningún sitio. Ahora lo dice el rótulo de la leyenda: «Óyelo con poco volumen» o, en un móvil, «Óyelo bajito», en dos renglones cortos que no piden más alto que los botones. Está siempre, y no solo la primera vez, porque la página no sabe a qué volumen está el aparato. Ocupa más que «Oír», y en los móviles de hasta 400 px las dos líneas van más juntas: la fila cabe entera desde 360 px en los dos idiomas, hasta con 512 armónicos.
- **El consejo de los auriculares, donde cabe:** en la ayuda y en la descripción que un lector de pantalla da de los dos botones («Empieza con poco volumen; mejor con auriculares»).
- **De paso, dos mandos de la sala 2 y el cursor.** Con el recorrido abierto en un móvil vertical, la casilla «Filtrar antes de medir» se queda sola en el último renglón: su zona se salía de la pantalla y pisaba la del mando de encima. Ese renglón mide ahora 30 px, y al dibujo le cuesta 10 en las paradas 11 y 12. Y el cursor le dice a un lector de pantalla qué parte del ciclo lleva («43 %»), no un número de 0 a 1000.
- **De paso, el icono de las notas.** Se veía «Notas» y un lector de pantalla decía «Fuera de la pantalla»; ahora dice las dos cosas, como en las demás. La comprobación de la base exige que el nombre que se oye contenga el que se ve.

### Cierre del barrido (27 de diciembre de 2026)

Las pruebas de la base miran desde este día, en todas las exposiciones, lo que la revisión de diseño había ido corrigiendo de una en una (README, «Pruebas en el navegador»). Esta no había pasado esa revisión, y fallaba en lo que sigue:

- **El recorrido devuelve lo que había.** Al cerrarlo, a la mitad o al final, se quedaba puesta la escena de la última parada, y era también lo que se guardaba para otra visita. Ahora se apunta al abrirlo lo de las dos salas (`S.antes`): la forma o el trazo con sus armónicos, el tono, las muestras, el filtro, el cursor, la marcha y los pasos de «Deshacer». Todo vuelve al cerrarlo, se cierre como se cierre, y mientras dura no se guarda nada. Una pestaña, una tecla de sala o un enlace lo cierran y van adonde se pide; antes seguía abierto, con la cartela de otra escena.
- **Cada vista escribe en la dirección solo lo suyo.** `#curva&f=cuadrada&n=9&m=15` llevaba las muestras de la sala 2, y a quien abría el enlace le cambiaba esa sala sin que nada se lo dijera. Los enlaces de antes, con lo de todas, se siguen leyendo enteros.
- **La dirección se corrige al llegar.** `#muestras&m=999` abría la escena de siempre y se quedaba escrita. Ahora lo que falta o no vale lo pone la escena de partida, y la dirección lo dice en el acto. Con una sala que no existe se queda lo que se estaba viendo o, al abrir la página, lo de la última vez. Un enlace que sí vale cierra la ventana o el recorrido que hubiera delante. Y si trae otra curva mientras hay un trazo del visitante, «Deshacer» lo devuelve: un enlace no borra lo dibujado.
- **Lo que se oye, una vez.** La región decía la lectura nada más abrir la página y, si algo cambiaba antes de vaciarse, guardaba siete décimas la frase anterior. Ahora calla al abrir, se borra con el cambio y se vacía a los cinco segundos, como en las demás. Las cifras que van junto a los mandos de los armónicos y de las muestras, que un navegador trata como regiones vivas, llevan `aria-hidden`: el mando ya las dice.
- **La pista se va con el primer cambio**, sea cual sea: tocar una forma o un mando no la quitaba. Con una dirección que no existe ya no sale.

**Comprobado con las pruebas de la base**, en los dos idiomas y sin problemas. La página de antes no las pasa: 37 avisos solo en español, 14 de la dirección, 12 de la voz, 9 del recorrido y 2 de la pista.

## Qué es exacto y qué no

- **Exacto.** La descomposición y la suma (10⁻⁹), la energía, la frecuencia aparente, el plegado y la reconstrucción a partir de las muestras.
- **«Cualquier curva».** Vale para cualquier curva periódica razonable, y para todo lo que se dibuje aquí, que son 1 024 puntos. En un salto la suma converge, pero se pasa siempre un 9 % del salto (8,95 %); la exposición lo dice en la ayuda, en una nota y en el propio dibujo.
- **La línea del 9 %** es el límite teórico. Con pocos armónicos el pico la rebasa un poco, y con muchos (más de 256) cae entre dos puntos del trazo y no se ve entero.
- **La reconstrucción es la ideal:** la curva con armónicos hasta la mitad de las muestras que pasa por todas ellas. Un conversor real se acerca, no la iguala. Con un número par de muestras, el armónico que cae justo en la mitad solo se ve en parte; el filtro lo quita.
- **El sonido** lleva 96 armónicos, no 512, y lo ajusta además el navegador a lo que el altavoz admite.

**Cifras de las notas.** Contrastadas en diciembre de 2026:

| Nota | Dato | Fuente |
|---|---|---|
| Máquina de mareas | Diseñada por William Thomson y construida en 1872; suma diez componentes con poleas y manivelas; dibuja un año de mareas de un puerto en unas cuatro horas | Science Museum Group, ficha del objeto 1876-1129 |
| Fourier | Memoria leída en el Instituto el 21 de diciembre de 1807; objeciones de Lagrange y Laplace en 1808; *Théorie analytique de la chaleur*, 1822 | MacTutor (Universidad de St Andrews); Encyclopaedia Britannica |
| Gibbs | Wilbraham lo analizó en 1848 y pasó inadvertido; cartas de Gibbs en *Nature* 59, del 29 de diciembre de 1898 y del 27 de abril de 1899 | H. S. Carslaw, *Bull. Amer. Math. Soc.* 31 (1925); referencias de Hewitt y Hewitt (1979); edición de la correspondencia de Poincaré con Michelson |
| Gibbs | Un 9 % del salto | Cálculo propio, que `ondas-check.js` repite |
| Teorema del muestreo | Kotélnikov, 1933, y Shannon, «Communication in the presence of noise», *Proc. IRE* 37 (enero de 1949), cada uno por su lado; también Someya, en 1949. Nyquist, 1928, sin enunciarlo como muestreo | Reimpresión del artículo de Shannon; H. D. Lüke, «The origins of the sampling theorem» (1999); Ferreira y Higgins, *Notices of the AMS* (2011) |
| Teorema del muestreo | Ogura, 1920: «the first clear statement of the classical sampling theorem that the authors have ever met» (pág. 336). No lo demuestra: remite a un libro de Lindelöf («he only indicated where the method of proof could be found», en el resumen y en la pág. 321). Wikipedia le atribuye la primera demostración con esta misma revisión, que dice otra cosa | Butzer, Ferreira, Higgins, Saitoh, Schmeisser y Stens, «Interpolation and sampling: E. T. Whittaker, K. Ogura and their followers», [*J. Fourier Anal. Appl.* 17, 320–354 (2011)](https://doi.org/10.1007/s00041-010-9131-8), leído dos veces, el 24 de diciembre de 2026, con una herramienta que cita y resume. El artículo de Ogura (*Tôhoku Math. J.* 17, 1920) no se ha leído |
| Teorema del muestreo | Whittaker, 1915, estudió la fórmula de interpolación, no el muestreo, y la fórmula es anterior: Borel la usa ya en 1898. Hasta el 24 de diciembre de 2026 la nota decía que Whittaker había demostrado el teorema | Butzer, Ferreira, Higgins y otros, *J. Fourier Anal. Appl.* 17 (2011), que llama «not strictly valid» a esa atribución; Higgins, «Five short stories about the cardinal series», *Bull. Amer. Math. Soc.* 12 (1985), leído con una herramienta que resume |
| Disco compacto | 44 100 muestras por segundo y 16 bits; norma IEC 60908; la cifra exacta viene de los adaptadores que grababan audio digital en cinta de vídeo | Catálogo de la IEC; Wikipedia («Compact Disc Digital Audio», «44,100 Hz») |
| Oído | De unos 20 Hz a unos 20 kHz en jóvenes; en adultos, a menudo 15–17 kHz | Purves y otros, *Neuroscience*, 2.ª ed., «The audible spectrum» (NCBI Bookshelf) |
| Teléfono | 8 000 muestras por segundo | Recomendación UIT-T G.711, apartado 2 |
| Teléfono | Banda de 300 a 3 400 Hz | Wikipedia («G.711»). Fuente secundaria: la banda la fijan otras recomendaciones de la serie G, sin contrastar una a una |
| Cine | 24 fotogramas por segundo; las ruedas que parecen girar al revés son un efecto del muestreo | Wikipedia («Stroboscopic effect», «Wagon-wheel effect»). Fuente secundaria |

La nota de Fourier dice que Lagrange y Laplace «pusieron objeciones»: es lo que recogen las fuentes; a propósito no afirma que rechazaran la memoria ni por qué tardó el libro.

## Límites conocidos

- Las fases no se editan: una barra que sube desde cero entra con fase cero.
- Solo los 32 primeros armónicos tienen barra (16 con menos de 700 px de ancho y 12 en un móvil); el resto se enciende o se apaga con el deslizador. El rótulo de las barras lo dice, si cabe.
- El enlace guarda una copia del trazo, no el trazo, y no guarda barras quitadas más allá de la 32.
- Lo deshecho no se rehace, y la lista de pasos se pierde al recargar o al abrir la versión en el otro idioma.
- Las barras miden unos 29 px de ancho en un móvil, menos de los 44 que se recomiendan para un dedo: con ocho barras llegarían, pero harían falta más para ver el armónico 11, el del rizo. En las pantallas más bajas (320×460 siempre; 375×548, un iPhone SE en Safari, y 360×560 en los estados con más texto) las filas de controles se juntan y los deslizadores y las formas responden en 35 a 37 px de alto; a 320 px de ancho, el × del aviso de idioma puede quedarse en 28.
- El enlace al tutorial solo está en la ayuda con el móvil tumbado y por debajo de 344 px de ancho. De 444 a 760 px, mientras está puesto el aviso de idioma, el de la cabecera espera a que se cierre, igual que «Más exposiciones».
- La marca del límite y la lectura de «tu trazo» tratan aparte el armónico que cae justo en la mitad de las muestras; la frase de la lectura puede nombrarlo como destino de un plegado.
- En el iPhone, el interruptor de silencio calla también este sonido.
- En los móviles más pequeños (375×548, un iPhone SE en Safari) al dibujo le quedan entre 130 y 175 px de alto, «tu trazo» de la sala 2 no enseña las formas de partida (se eligen en la sala 1) y, en los estados con más texto, la lectura se queda en su conclusión. Por debajo de 460 px de alto en vertical, o de 540×360 en apaisado, el recorrido puede dejar menos de 100 px de dibujo: es lo que pasa en un Android pequeño tumbado con las barras del navegador (800×304), con 80 a 98 px.
- En pantallas bajas (el móvil tumbado) la lectura no pasa de dos renglones: si el detalle no cabe entero no sale, y con las barras del navegador puestas (844×340 en un iPhone) lo normal es leer solo la conclusión en las vistas del trazo y del tono.
- Mientras se mueve un control la interfaz no se afloja: si la lectura se acorta, el apriete se queda como estaba hasta que se cambia de vista o de tamaño.
- En móvil la fila de formas y la leyenda se desplazan de lado, sin más indicio que el botón cortado en el borde. La forma elegida siempre queda a la vista; «Empezar de nuevo», al final de la fila, no.
- Sin red se usa la tipografía del sistema.
- Probada en Chrome sin cabeza (escritorio y móvil emulado, con ratón, tacto y teclado). En Firefox y en Safari no se ha visto: el código evita lo que alguno de los dos no tiene o tuvo tarde (nada de `roundRect`, `:has()`, anidado CSS ni expresiones regulares con mirada atrás) y los deslizadores llevan sus reglas `-moz-`, pero falta la prueba. El sonido se ha comprobado en la interfaz de audio del navegador (qué onda y qué frecuencia se piden), no de oído.
- **Toque con el dedo** (16-12-2026). Se buscó aquí el fallo que tenía Hace cuánto: un toque abre una ventana al levantar el dedo, y el `click` que el navegador manda después cae en ella. No lo tiene: el dibujo empieza al poner el dedo y al levantarlo solo se suelta el lápiz; en las barras, un toque sin arrastre enciende o apaga su onda, y las ventanas (notas, ayuda) se abren con el `click` de su botón. Medido con dedos emulados en Chromium sin cabeza, un toque en cada punto de una rejilla, con la página recargada cada vez que un toque pulsa un control: 3 248 toques en un móvil vertical (390 × 664, las tres salas), en apaisado (844 × 390), en una tableta (1180 × 820, las tres salas) y en la versión inglesa, y ninguno abre nada al levantar el dedo. Repetido el 22-12-2026 con los botones y las zonas de 44 px nuevas, y el 23 tras la segunda pasada, en una rejilla más gruesa (un punto cada 30 px): 858 toques en el móvil vertical, en las tres salas, y 364 en apaisado, con el mismo resultado. Sin probar con un dedo de verdad.

## Ideas pendientes

- Botón para copiar el enlace del trazo.
- Girar una rueda para cambiar su fase, y ver que el sonido apenas cambia aunque la curva sí.
- Tercera sala: cuantización. Pocos bits, el ruido que añaden y por qué un poco de ruido previo ayuda.
- Oír el plegado con un trazo cuyo ritmo no sea múltiplo del de muestreo: los armónicos plegados dejan de ser armónicos y suena desafinado.
- Ritmos reales en la sala 2: el tono a 8 000 y a 44 100 muestras por segundo, con las notas del teléfono y del disco compacto al lado.
- Enseñar la máquina de mareas de Thomson como una cadena de diez ruedas con sus periodos reales.
- Señales que no se repiten: de la serie a la transformada, estirando el ciclo.
- Figuras cerradas en 2D con epiciclos, como exposición aparte.
