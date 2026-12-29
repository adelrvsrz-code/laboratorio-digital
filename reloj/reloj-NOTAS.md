# El reloj que adelanta — notas de la exposición

Un reloj en tierra y otro idéntico en un satélite no marchan a la par: la velocidad atrasa el de órbita y la altura lo adelanta. En un satélite GPS gana la altura, 38,6 microsegundos al día, y la segunda sala calcula qué le pasaría a una posición si nadie lo descontara. Un HTML autocontenido por idioma (unos 143 KB cada uno) generado a partir de los archivos `reloj-*` y de la base compartida (`base/`). Versión 1, de diciembre de 2026. Es la tercera exposición que nace bilingüe y la primera de relatividad.

| Idioma | En local | Ruta pública (cuando se despliegue) |
|---|---|---|
| Español (original) | `dist/el-reloj-que-adelanta.html` | <https://escalario.com/el-reloj-que-adelanta/> |
| Inglés | `dist/the-clock-that-runs-fast.html` | <https://escalario.com/en/the-clock-that-runs-fast/> |

Tiene una nota asociada en la sección de notas, «Por qué los relojes del GPS adelantan 38 microsegundos al día» (`gps` en `notas/notas-data.js`): calcula sus cifras con `reloj-fis.js` y `reloj-data.js`, enlaza a cinco estados de la exposición y esta la enlaza desde el diálogo «Fuera de la pantalla». Su tabla de rigor está en `notas/notas-NOTAS.md`.

## La idea que organiza todo

- **Dos efectos de signo contrario.** Un reloj que se mueve marcha más despacio (relatividad especial) y uno que está más arriba en un campo gravitatorio marcha más deprisa (relatividad general). En órbita circular los dos dependen solo de la altura, y la suma cambia de signo a 3 167 km: por debajo gana la velocidad (la Estación Espacial atrasa) y por encima, la altura (los satélites de navegación adelantan).
- **Una cifra que se puede seguir hasta sus constantes.** Los 38,6 microsegundos al día de un satélite GPS salen de tres números: la velocidad de la luz, el GM de la Tierra y el potencial de la gravedad en el geoide. La comprobación los recalcula y los compara con el valor con el que trabaja el sistema.
- **La consecuencia, contada sin exagerar.** Lo que se repite en todas partes («sin relatividad el GPS fallaría 11 km al día») es el error que acumula en un día la distancia medida a cada satélite. Un receptor de verdad no lleva reloj atómico: calcula la hora con un satélite más, y un adelanto igual en todos acabaría en su reloj, no en el mapa. La sala 2 enseña las dos cosas con un interruptor.

Elemento memorable: los dos relojes que se separan mientras el satélite da vueltas, y los tres arcos que dejan de cruzarse donde estás. Todo es propio: dibujo, textos y código. Las fórmulas son de dominio común y las cifras llevan su fuente abajo.

## Archivos

| Archivo | Qué es |
|---|---|
| `reloj-data.js` | Órbitas con nombre, límites de los mandos, gráfica, tiempos con nombre, satélites del corte, notas y recorrido. Sin texto |
| `reloj-fis.js` | Física: constantes, órbitas circulares, ritmo de un reloj, excentricidad, Sagnac y el cálculo de la posición en un corte plano. Funciones puras, sin DOM |
| `reloj-textos.es.js`, `reloj-textos.en.js` | Todo lo que se lee, un archivo por idioma con las mismas claves |
| `reloj-app.js` | Estado, medidas, dibujo de las dos salas, controles, recorrido, enlace, entrada, arranque. Sin texto visible |
| `reloj-styles.css`, `reloj-template.html` | Estilos (derivados de `doce-styles.css`) y esqueleto con los marcadores `{{CSS}} {{BASE}} {{TEXTOS}} {{FIS}} {{DATA}} {{APP}}`, `{{LANG}} {{SITIO}} {{CABECERA}} {{IDIOMA}} {{ERRORES}} {{NOTAS}}` y `{{t:clave}}` |
| `reloj-build.js`, `reloj-check.js` | Ensamblado (un HTML por idioma, con `base/base-build.js`) y comprobaciones sin navegador |
| `reloj-pruebas.js` | Lo que las pruebas en el navegador (`base/base-pruebas.js`) tienen que saber de esta exposición, y siete pruebas propias |

De la base usa `base-fmt.js` (con tres formateadores nuevos: `fmtMicro`, microsegundos con signo y decimales fijos; `fmtSpeed`, km/s; `fmtHM`, horas y minutos), `base-idioma.js` y `base-idioma.css`.

## Modelo de datos (`reloj-data.js`)

- `ORBITAS`: las órbitas con nombre, de la más baja a la más alta. Las de navegación se definen por el ciclo con el que se repite su recorrido sobre el suelo, tal como lo publica cada sistema (`vueltas` vueltas cada `dias` días sidéreos): el periodo es esa fracción exacta del día sidéreo y de él sale el radio; la Estación Espacial, por su altura (`h`, en km); el equilibrio (`cruce`), por la física. Ninguna altura de un sistema de navegación está tecleada.
- `ALTURA`, `GRAFICA`, `SIM`: el mando de la sala 1 (200 a 37 000 km sobre el ecuador), lo que abarca la gráfica y cuánto dura un día del dibujo (40 s).
- `SISTEMA`, `TIEMPO`, `TIEMPOS`, `RECEPTORES`, `SATELITES`, `MOVIL`, `LUPA`: la sala 2. El tiempo sin corregir va de 1 s a un año en escala logarítmica; los tres satélites del corte se dan por su ángulo desde la vertical del receptor y su sentido de giro.
- `NOTAS`: id, nivel de certeza (`calc`, `ref`, `med`, `est`, `mod`) y las cifras que su texto debe decir. `RECORRIDO`: once paradas; las de la sala 1 fijan la órbita y las de la sala 2, el tiempo y el receptor.

## Textos (`reloj-textos.<idioma>.js`)

Mismo mecanismo que Suma de ondas y Por qué doce notas: `ui` (textos fijos), `f` (frases con datos, funciones), `orbitas`, `tiempos`, `cert`, `notas` y `pasos`. Las cifras de las frases llegan ya escritas por la base. Vocabulario: en español un reloj «adelanta» o «atrasa»; en inglés, «gains» o «loses», y un reloj que va por delante es «fast». La comprobación exige las mismas claves y las mismas cifras en los dos idiomas, y que cada texto diga las cifras que salen de la física (tabla `DEBE`).

Una precaución de redacción: los textos dicen que el reloj marcha más deprisa «cuanto más arriba está», no «cuanto más débil es la gravedad». Lo que cuenta es el potencial, no la fuerza; que a 20 184 km la Tierra tire 17 veces menos es un dato que acompaña, no la causa.

## Física (`reloj-fis.js`)

El ritmo de un reloj a distancia r del centro de la Tierra y velocidad v (medida sin girar con ella), respecto a uno en reposo sobre el geoide, se aparta de 1 en

    LG − GM/(r·c²) − v²/(2·c²)

a primer orden en 1/c² (Ashby 2003, ecuaciones 27 a 36). En órbita circular, v² = GM/a y queda LG − 3·GM/(2·a·c²). `ritmoEn` devuelve las dos partes por separado: `grav` (LG − GM/(r·c²), lo que adelanta por estar más arriba, contado desde el reloj de tierra) y `vel`.

| Función | Qué hace | Cómo se comprueba |
|---|---|---|
| `velocidad`, `periodo`, `radioDe` | Órbita circular | v²·a = GM, tercera ley de Kepler, inversa una de otra |
| `ritmoEn`, `ritmo` | Ritmo de un reloj, en sus dos partes | Fórmula cerrada; GPS contra 4,4647 × 10⁻¹⁰ (Ashby, IS-GPS-200) y contra la frecuencia de fábrica, 10,2299999954326 MHz (IS-GPS-200) |
| `CRUCE`, `LEJOS` | Radio en el que el ritmo es cero; ritmo muy lejos de la Tierra | Cambio de signo; a ≈ 9 545 km (Ashby) |
| `LG` | Constante de definición de la UAI | Contra GM/(R·c²)·(1 + J2/2) + (ωR)²/(2c²): coincide en una millonésima |
| `excentrica` | Vaivén del reloj en una órbita ovalada: 2·√(GM·a)·e/c² | Integrando el ritmo a lo largo de una órbita de Kepler (e = 0,01, 0,02 y 0,3): el ritmo medio es el de la circular y la desviación es −`excentrica`·sen E; 23 ns para e = 0,01 (Ashby); constante F de IS-GPS-200 |
| `sagnac` | 2·ω·A/c² | 207,4 ns alrededor del ecuador (Ashby) |
| `medir`, `fijar` | La sala 2: qué mide el receptor y qué posición calcula | Con los relojes en hora acierta, también empezando lejos; con todos los satélites girando en el mismo sentido la solución es un giro exacto, y `fijar` la da con 2 µm de margen |

## La sala 2 es un modelo

Un corte plano: el centro de la Tierra en el origen, el receptor en lo alto y tres satélites en la órbita de GPS, a −45°, 15° y 52° de su vertical (33°, 70° y 26° sobre el horizonte). Tres satélites y tres incógnitas (dos de posición y el reloj) hacen el papel de los cuatro y cuatro del espacio.

- Los relojes de los satélites van `dt` adelantados. La señal lleva una hora de emisión `dt` posterior a la real, así que cada distancia medida sale c·`dt` corta. Además el receptor busca en las efemérides dónde estaba el satélite a la hora que dice la señal, y lo cree donde estará `dt` después (unos centímetros más allá: 3,87 km/s por 38,6 µs son 15 cm).
- **Reloj perfecto**: el receptor se fía de su propio reloj y ajusta solo la posición, por mínimos cuadrados (Gauss-Newton). Los tres arcos no se cruzan en un punto y la solución cae dentro del triángulo que forman: a 1,4 veces c·`dt`, casi todo hacia arriba porque todos los satélites quedan encima.
- **Receptor real**: ajusta también su reloj, que suma lo mismo a las tres distancias. El adelanto común desaparece de la posición y aparece en la hora. Lo que queda (6 cm tras un día) viene solo de creer los satélites un poco desplazados, y depende de sus sentidos de giro: por eso no giran todos igual.
- Del modelo valen el sentido y el orden de magnitud. El factor 1,4 y los 6 cm son de esta geometría, no del GPS; por eso se dan con dos cifras y con «unos», y su nota lleva el nivel «modelo».

## Cómo funciona la aplicación (`reloj-app.js`)

- **Estado**: `S.h` (altura en km), `S.pausa`, `S.t` (segundos sin corregir), `S.rx` (receptor) y la vista. `derivar()` calcula todo lo demás (`D`). Los relojes que corren (`R`) no son estado: no van al enlace. Mientras dura el recorrido, `S.mio` guarda lo que había, con los relojes.
- **Dibujo**: un único `canvas`. Sala 1: los relojes (`dibRelojes`), la Tierra y la órbita a escala vistas desde el polo (`dibOrbita`) y la gráfica (`dibGrafica`). Sala 2: el corte a escala (`dibCorte`) y la lupa (`dibLupa`). Solo se redibuja cada fotograma mientras los relojes corren.
- **La gráfica** coloca sus rótulos por orden de importancia (cifras de la órbita elegida, su nombre, nombres de las curvas, nombres de las órbitas) y el que pisaría a otro no se escribe. Un rótulo sobre una curva que sube se apoya en su extremo derecho, y uno debajo, en el izquierdo.
- **La lupa** elige su escala sola (1, 1,5, 2, 3, 5 o 7,5 por una potencia de diez) para que quepan el error y los cruces de los arcos; nunca baja de 8 m, para que el círculo del móvil (4,9 m) se vea. Los arcos se trazan por puntos alrededor del receptor, porque un arco de 20 000 km de radio dibujado con la primitiva del `canvas` a 45 píxeles por metro pierde precisión.
- **Los relojes** corren a un día cada 40 s. El de tierra marca días y horas; el de órbita, lo mismo más lo que lleva de adelanto o de atraso, que se integra fotograma a fotograma con el ritmo de la altura de ese momento. Con `prefers-reduced-motion` no corre nada y se enseña lo que marcan al cabo de un día. Cada uno lleva una nota en pequeño: el de tierra, a qué paso va el dibujo («un día cada 40 s» o, si no cabe, «1 d = 40 s») o que está en pausa; el de órbita, que su diferencia es lo acumulado. Van en dos filas si caben con su nota durante las tres primeras semanas del dibujo (`filasRel`); si no, cada uno en dos renglones.
- **Lectura y voz.** `lectura()` devuelve las frases de la escena, con el titular lo primero, y `ajustarLectura()` escribe las que caben enteras. Lo que no cabe y lo que solo dice el dibujo (`soloDibujo()`) va detrás, en un párrafo escondido a la vista (`#lec-mas`), sin repetir nada. `decir()` se ocupa de la región viva: la vacía cuando algo cambia, dice la lectura entera cuando se asienta (0,7 s) y la vacía otra vez a los cinco segundos.
- **Enlace**: `#relojes&h=400`, `#posicion&t=3600&rx=real`. Solo se escribe lo que no vale lo de siempre y solo lo de la sala que se ve; lo de las dos va en `localStorage` (`reloj:estado`) y con la entrada del historial, que no se comparte. La altura, en kilómetros enteros (`alturaDe`), y el tiempo, en segundos con tres decimales como mucho (`tiempoDe`): lo que se lee como una órbita o un tiempo con nombre es el suyo, exacto. Lo que se sale va al extremo, lo que no existe no cuenta y la dirección se corrige en el acto (`corregirHash`), sin guardar nada.
- **Teclado**: 1 y 2, salas; ↑ ↓, el mando principal de la sala; ← →, la órbita o el tiempo con nombre de al lado; espacio, parar o reanudar los relojes (sala 1) o cambio de receptor (sala 2); 0, poner en hora; r, i, ?, Esc.
- **Apriete por pasos** y cartela al lado del dibujo en el móvil tumbado: lo mismo que en Por qué doce notas. La cartela de lado lleva un tope de alto (`max-height`) desde el 11 de diciembre de 2026: sin él, ajustada a su texto, pisaba el pie en móviles tumbados pequeños (a 640 × 360, en las paradas 6, 7, 10 y 11 en inglés). Lo cuenta `doce-NOTAS.md`; comprobado en las once paradas, en doce tamaños bajos y en los dos idiomas.

## Decisiones y motivos

- **Dos salas: la causa y la consecuencia.** La primera se entiende sola y es la que queda en la memoria; la segunda es la que pone la cifra en su sitio.
- **El matiz del receptor real, con interruptor.** Aprobado por el autor con el plan (11 de diciembre de 2026). Decir «11 km de error de posición al día» sin más habría sido repetir una simplificación; quitar la cifra habría sido perder el elemento memorable. Se enseñan las dos cosas y la nota «Los 11 km de los libros» dice de quién es la cifra y qué mide.
- **El reloj de referencia está en el geoide.** Todos los relojes al nivel del mar marchan igual (la nota «Al nivel del mar» lo cuenta), así que «un reloj en tierra» no necesita latitud. Por eso se usa LG y no el potencial en un punto.
- **Órbitas circulares y alturas sobre el ecuador.** Con órbitas circulares los dos efectos dependen de un solo número y caben en una gráfica. La excentricidad va a una nota, con su cifra.
- **Las órbitas de navegación salen de su ciclo.** GPS da 2 vueltas por día sidéreo; GLONASS, 17 cada 8; Galileo, 17 cada 10; BeiDou, 13 cada 7. Así la comprobación puede recalcular sus alturas y no hay que elegir entre las varias cifras redondeadas que circulan. Los cuatro ciclos son los que publica cada sistema (contrastados el 11 de diciembre de 2026). La órbita que sale es de Kepler y queda 1 o 2 km por encima de la real (ver «Por qué las alturas no son exactamente las oficiales»). Se deja así por dos motivos: es la que usa Ashby para GPS (26 561,75 km) y con ella sale la cifra con la que trabaja el sistema, 4,4647 × 10⁻¹⁰, mientras que con el semieje de referencia de GPS saldría 4,4645; y la diferencia no cambia ningún decimal de los que se enseñan.
- **Colores con significado fijo.** Azul, lo que se gana por la altura; naranja, lo que se pierde por la velocidad; blanco, la suma. El acento de cada sala (amarillo y cian) es el del laboratorio.
- **El tiempo de la sala 2 llega a un año.** A esa escala la «lupa» abarca la Tierra entera y el receptor de reloj perfecto se sitúa en el espacio; el real sigue acertando a unos metros. Es el contraste más claro entre los dos.
- **Dos cifras para lo que sale del modelo** («unos 16 km», «unos 6 cm») y un decimal para los microsegundos al día.
- **El dibujo de la sala 1 no es interactivo fuera de la altura.** Arrastrar el satélite o la gráfica cambia la altura, que es lo único que hay que cambiar.
- **Sin sonido.** No hay nada que oír que sea verdad a esta escala.
- **Lo que no entra**: relatividad especial por sí sola (reloj de luz, gemelos, diagramas de Minkowski), ionosfera, ruido del receptor, geometría real de la constelación, órbitas inclinadas.
- **Los controles de la casa, desde la base** (24-12-2026). Los iconos de la cabecera llevan su nombre debajo, todo lo que se pulsa responde en 44 × 44 px sin dibujarse más grande y la opción elegida de un conmutador va en el acento, con letra oscura. Es lo que estrenó Suma de ondas; está en `base/base-controles.css` y la comprobación de la base lo exige (README, «Estilos»). Aquí las filas se han separado hasta dejar 44 px entre sus centros, y las pastillas más cortas («1 s») se ensanchan a 38 px, que con los 6 de hueco hacen 44. Al dibujo le cuesta hasta 24 px de alto en 390 × 664, 3 en 844 × 390 y 6 en 1280 × 800. En el último paso del apriete (`ap4`), el de las pantallas más bajas, las filas se vuelven a juntar y las zonas bajan de 44. La lectura se vuelve a medir también cuando es ella la que hace apretar la interfaz: si no, en una pantalla pequeña podía quedarse cortada a media frase.
- **El titular de la lectura** (24-12-2026). La lectura va lo primero del pie, pegada al dibujo, y empieza por un titular: una frase con la cifra de la escena, más grande y en blanco. Detrás, más tenue, el detalle. Antes la cifra iba dentro de un párrafo gris, debajo de los mandos. Es lo que estrenaron Suma de ondas, El árbol que no cabe y Por qué doce notas (`.lectura b`, en `base/base-controles.css`). En la sala 1 es lo que el reloj adelanta o atrasa al día, con el nombre de la órbita si lo tiene; en la 2, lo corta que sale cada distancia o, con un receptor real, el error de la posición. Al dibujo no le cuesta nada.
- **Una sola pintada a la vez** (26-12-2026). Las pestañas de las salas y los conmutadores cambiaban de color con un fundido de 0,2 s, y mientras duraba había dos pintadas. Ahora el cambio es inmediato, como en El mapa que miente. La comprobación de la base lo exige (README, «Estilos»).
- **El nombre de una sala también la abre** (26-12-2026). `#los-relojes` y `#the-clocks` llevan a `#relojes`, y la dirección lo dice en el acto. Los enlaces de siempre no cambian. Lo hace la base con el nombre que lleve cada pestaña (README, «Estado y enlaces»).

### Revisión de diseño del 27 de diciembre de 2026

El autor pasó un informe de diseño con diez puntos y una lista de calcos del inglés. Se comprobó cada uno en la página publicada antes de tocarla: ocho se cumplían, el del tacto pedía medirlo y el de las unidades pegadas, no. Lo que se decidió:

- **El recorrido devuelve lo que había.** Al cerrarlo, a la mitad o al final, se quedaba puesta la escena de su última parada, y era también lo que se guardaba para otra visita. Ahora se apunta al empezar la sala, la altura, el tiempo, el receptor, la pausa y lo que marcaban los relojes del dibujo (`S.mio`), y todo vuelve al cerrarlo, se cierre como se cierre; mientras dura, no se guarda nada. Las paradas empiezan con los relojes en hora. Una pestaña, una tecla de sala o un enlace lo cierran y van adonde se pide; antes seguía abierto, con la cartela de otra escena. Los mandos de la sala de cada parada sí se pueden tocar sin cerrarlo, como en las demás exposiciones: están para probar lo que la parada cuenta. Al abrirlo, el foco entra en «Siguiente», y al cerrarlo vuelve a su botón.
- **Lo que se oye es lo que se ve.** La región oculta decía la lectura nada más abrir la página, la dejaba escrita, con lo que la página tenía dos, y guardaba siete décimas la de la escena anterior. Ahora se vacía con el cambio, dice la lectura entera cuando la escena se asienta y se vuelve a vaciar a los cinco segundos, como en las demás exposiciones ya revisadas. Las dos cifras que van junto a los mandos, que un navegador trata como regiones vivas, llevan `aria-hidden`: el mando ya las dice.
- **Lo que solo dice el dibujo se encuentra sin verlo.** La descripción del dibujo promete que todo lo que muestra está también en la lectura, y no era verdad: ni a qué paso corre, ni a qué altura se cambia de atrasar a adelantar, ni lo más que adelantaría un reloj muy lejos, ni el círculo del móvil, ni que la hora de un receptor perfecto es exacta. Ahora va detrás de la lectura, en `#lec-mas`.
- **La pista, solo en la escena de partida.** «Arrastra el satélite para cambiar su altura» salía también al volver a la sala 2, donde no hay ninguno que arrastrar, con cualquier enlace y con una dirección que no existe. Ahora sale solo cuando se abre la página sin enlace y lo que se ve es la escena de siempre, y se va con el primer cambio de altura, también con el mando, las fichas o el teclado. En los móviles tapaba «GPS» o los números de la gráfica: la base la corre al hueco más cercano (`base/base-pista.js`) y, donde no lo hay, no sale (320 × 568 y 375 × 548).
- **La dirección dice lo que se ve.** `#xyz-invalido` y `#relojes&h=99999` abrían otra cosa y se quedaban escritas. Ahora una altura o un tiempo que se salen van al extremo (`h=99999` es `h=37000`), lo que no existe no cuenta, y la dirección se corrige en el acto, al llegar y con la página abierta. Con una sala que no existe se queda lo que se estaba viendo o, al abrir la página, lo de la última vez. Un enlace que sí vale cierra la ventana o el recorrido que hubiera delante, que hablarían de otra escena.
- **Cada dirección, lo de su sala; la memoria, lo de las dos.** La de la sala 2 llevaba la altura de la 1, y al revés. Ahora lleva solo lo de la que se ve, y lo de la otra, si viene, no cuenta. Al recargar, al volver atrás y al volver otro día, las dos están como se dejaron. Los enlaces de las notas pasan por la misma regla (`notas/notas-data.js`).
- **La altura de una órbita con nombre es la suya.** `#relojes&h=20184` enseñaba las cifras de GPS sin marcarlo ni nombrarlo: su órbita está a 20 183,6 km y solo valía lo que cayera a menos de dos metros. Y con una altura fuera de rango sí salía GPS, porque es la de partida. Ahora los kilómetros son enteros en todas partes, y el que se lee como el de una órbita con nombre es esa órbita, exacta. La dirección del equilibrio pasa de `h=3167.372` a `h=3167`, también en la nota asociada; la antigua sigue valiendo.
- **Lo elegido va relleno en las cuatro filas.** Las salas y el receptor ya iban así; las órbitas y los tiempos, con un contorno y casi el mismo fondo que las demás (1,26:1). Ahora van rellenas (13,6:1 en amarillo y 12,7:1 en cian), y la elegida se ve entera aunque su fila se desplace. Los nombres de las órbitas empiezan con mayúscula también en las fichas.
- **«Pausa» es una acción, y dice la que toca.** Era a la vez botón e interruptor: con los relojes parados se quedaba en «Pausa», relleno. Ahora pasa a «Seguir», con su icono, sin rellenarse y sin que la fila se mueva.
- **Lo de cada día y lo acumulado, cada cosa con su nombre.** Al pasar de GPS a la Estación Espacial, la gráfica decía −24,6 µs y el reloj del dibujo seguía, por ejemplo, en +7,3 µs, sin decir que lo primero es lo de cada día y lo segundo, lo que lleva desde que se puso en hora. Ahora la cifra de la suma lleva «al día», y la del reloj, «acumulado». Se podía poner en hora solo al cambiar de órbita, como hace el recorrido; no se ha hecho, porque ver cómo el adelanto se deshace es parte de lo que enseña la sala, y para empezar de cero hay un botón.
- **A qué paso corre el dibujo se lee junto al reloj**, «un día cada 40 s», y no solo en la ayuda. Para que quepa, en las pantallas intermedias cada reloj va en dos renglones en vez de en una fila.
- **La tipografía que llega tarde.** Un peso de letra que solo usa el dibujo se pide al escribir con él y llega cuando ya está pintado. Aquí se notaba: al pasar de la sala 2 a la 1 sin animación, los rótulos se quedaban con la letra del sistema, en el ordenador y en el móvil. Ahora, cuando llega (`loadingdone`), se vuelve a medir y a pintar.
- **Los iconos de la cabecera, fuera de la cartela.** En un móvil tumbado de menos de 560 px de ancho la cartela del recorrido va en el sitio de las herramientas, y en la parada 8 los tres iconos asomaban detrás de sus botones. En la sala 2 se retiran, como en el último paso del apriete.
- **El inglés**, releído entero y solo: cambian 36 de sus 152 textos. De la lista del informe: *a clock far from the Earth* (era *far away from the Earth*), *Orbits* (*Named orbits*), *Balance point* (*balance*), *It blames the error on its own clock, so its time is 38.6 microseconds fast* (*It blames it all on its own clock and gives the time…*) y *puts you 6 cm off* (*places you 6 cm away*). Fuera de ella, entre otros, *a phone’s accuracy*, *The 1977 test*, *At sea level, all clocks agree*, *almost all of it upwards* y *One orbit every 11 h 58 min at 3.87 km/s, 20 184 km up*. Las cifras son las mismas.
- **Oída con un lector de pantalla de verdad**, Orca 46.1, el de Linux, con Chromium, la publicada y la nueva (cómo se hace, en la decisión 62 de `primos/primos-NOTAS.md`). La publicada hablaba sola al abrirse, y cada vez que cambiaba la altura o el tiempo decía además la cifra de al lado del mando. La nueva calla al abrirse y con una dirección que no existe, y cada cambio lo dice una vez y entero (en la sala 2, desde el arreglo del punto siguiente). Al recorrerla con las flechas se encuentra la lectura, detrás el párrafo escondido, de una vez, y al final la región, vacía. La cartela del recorrido se sigue oyendo a trozos: está hecha como en las demás, y aquí no se ha tocado.
- **La región que habla lleva `aria-atomic="false"`.** La revisión se publicó sin él, y con Orca la sala 2 enmudecía: desde que se llegaba a los botones del receptor con la región ya vacía, ni lo que cambiaban ellos se oía, ocho veces de ocho, ni los tiempos, hasta pasar a la otra sala. Al oírla antes de publicar no se notó porque entre una orden y la siguiente no pasaban los cinco segundos que la región tarda en vaciarse. Orca se guarda si un nodo tiene texto, y para leer la región entera se fía de eso; con el atributo lee lo que acaba de entrar en ella, y lo dice siempre. Como se escribe siempre desde vacía, lo que se oye es lo mismo. Lo vio primero la revisión de Dónde se forjó cada elemento, con otro botón. La comprobación lo exige.
- **Lo que no se cambió.** El informe leía «35 786km» y «6cm» en el texto accesible y en la ficha inglesa. El espacio está en los dos idiomas, en la lectura, en el valor del mando y en el dibujo: es el que no deja separar la cifra de su unidad al final de un renglón (U+00A0), y lo más probable es que lo quitara la herramienta con la que se leyó. Con Orca se oye «35 786 km above the equator». Y el tacto, que el informe daba por no comprobado, ya estaba: medido punto por punto, con el ratón y con el dedo, todo responde en 44 × 44 px a 390 × 664, 360 × 640 y 768 × 1024. Donde no llega, en «Límites conocidos».

Cómo se probó todo esto, en «Pruebas de la revisión».

### La misma dirección, lo mismo que en una visita nueva (29 de diciembre de 2026)

Donde al dibujo le falta alto, la interfaz se aprieta por pasos, y nada la aflojaba después: una escena podía verse más apretada que la misma recién abierta. Se vio ese día en Por qué el cielo es azul y en El censo de tu cuerpo, y el autor dijo que sí a llevar el arreglo a las quince que tenían el mismo código. Lo lleva la base (`base/base-apriete.js`): se mide de cero con cada cambio y, con algo en la mano o en marcha, al soltarlo o al pararse. Cómo y por qué, en «Apretar y aflojar», en el README.

- **Qué se quedaba apretado.** De 1 344 cambios al azar, a catorce tamaños y en los dos idiomas, 6 dejaban la página más apretada que recién abierta, en el móvil más pequeño (320 × 480), sin que cambiara nada de lo que se lee. Ahora, ninguno.
- **Parar los relojes también mide.** La pausa no pasa por `recalc`: lo pide ella (`pausar`).

## Qué es exacto y qué no

| Dato | Nivel | Fuente | Contrastado |
|---|---|---|---|
| c = 299 792 458 m/s | Exacto | Definición del metro | — |
| GM = 3,986004418 × 10¹⁴ m³/s²; R = 6 378 137 m; ω = 7,2921151467 × 10⁻⁵ rad/s | Referencia | WGS 84; son los que usa Ashby (2003) | Sí, con Ashby (2003) |
| LG = 6,969290134 × 10⁻¹⁰ | Referencia (constante de definición) | UAI, resolución B1.9 (2000); Ashby da el mismo valor como Φ₀/c² | Sí, con Ashby (2003), y contra sus componentes |
| GPS: +45,8 − 7,2 = +38,6 µs/día; 4,4647 × 10⁻¹⁰ | Cálculo | Ashby, *Living Reviews in Relativity* 6, 1 (2003); IS-GPS-200N (2022), 3.3.1.1 | Sí, los dos |
| 10,23 MHz y 10,2299999954326 MHz de fábrica | Referencia | IS-GPS-200N, 3.3.1.1 | Sí |
| 11,6 km al día (c por 38,6 µs); «más de 11 km» | Cálculo; la cita, referencia | Ashby, *Physics Today*, mayo de 2002 | Sí |
| NTS-2, 1977: unos 20 días, +442,5 medido, +446,5 predicho (partes en 10¹²) | Medida | Ashby (2003), sección 5 | Sí |
| Equilibrio a 3 167 km (a ≈ 9 545 km) | Cálculo | Ashby (2003) | Sí |
| Excentricidad 0,01: 22,9 ns, 6,9 m | Cálculo | Ashby (2003) da 23 ns. En *Physics Today* (2002) aparece 28 ns; el cálculo y Ashby (2003) coinciden y es lo que se usa | Sí |
| Constante F = −4,442807633 × 10⁻¹⁰ s/√m (aquí se usa su valor absoluto) | Referencia | IS-GPS-200N, 20.3.3.3.3.1, leído en el aviso de cambio PCN-IS-200N-RFC544 (2026), que reproduce el párrafo con F, μ = 3,986005 × 10¹⁴ m³/s² y c. Lo mismo, con la fórmula F = −2·√μ/c², en la especificación de la señal SPS (2.ª edición, 1995), 2.5.5.2, y en la nota técnica 1385 del NIST (Ashby y Weiss, 1999), que cita esa sección | Sí (11 de diciembre de 2026). El PDF entero de IS-GPS-200N no se deja leer hasta esa página desde aquí. La comprobación reproduce la constante con ese GM, que es el de 1984 |
| Sagnac: 207,4 ns alrededor del ecuador; 67 ms de viaje y 31 m de giro | Cálculo | Ashby (2003) para los 207,4 ns | Sí; lo demás es aritmética |
| GPS: 2 vueltas por día sidéreo; semieje de 26 561,8 km | Referencia | GPS.gov, «Space Segment»: «Each satellite circles the Earth twice a day», a unos 20 200 km. Ashby (2003): a₀ = 2,656175 × 10⁷ m, que es la órbita de Kepler de medio día sidéreo. IS-GPS-200N, 30.3.3.1.3: semieje de referencia de 26 559 710 m, 2 km menos | Sí (11 de diciembre de 2026) |
| GLONASS: 17 vueltas cada 8 días sidéreos | Referencia | Documento de interfaz de GLONASS, edición 5.1 (2008), 5.2: periodo de 11 h 15 min 44 s; el recorrido se repite cada 17 periodos, 7 d 23 h 27 min 28 s; 19 100 km de altura nominal | Sí (11 de diciembre de 2026). Aquí salen 19 132 km; con el periodo del documento, 19 130 |
| BeiDou, órbita media: 13 vueltas cada 7 días sidéreos | Referencia | BDS-OS-PS-1.0 (2013), 4.1: 21 528 km de altura y «13 rotations within 7 days»; la altura, también en su documento de interfaz 2.0 (2013), 3.1 | Sí (11 de diciembre de 2026). Aquí salen 21 529 km. El documento no dice «sidéreos»; con días solares saldrían 21 580 km |
| Galileo: 17 vueltas cada 10 días sidéreos | Referencia | Galileo OS SDD, versión 1.3 (2023), 1.6.1: «approximately 10 sidereal days (corresponding to 17 orbital revolutions)»; tabla 1: semieje de 29 599 801 m, que son 23 222 km de altura | Sí (11 de diciembre de 2026). Aquí salen 23 223 km |
| Estación Espacial a unos 400 km | Estimación | NASA: «an average altitude of approximately 250 miles» | Sí (11 de diciembre de 2026) |
| Un móvil acierta en 4,9 m a cielo abierto | Referencia | GPS.gov, «GPS Accuracy», que cita al ION | Sí (11 de diciembre de 2026) |
| Hafele y Keating, octubre de 1971: cuatro relojes de cesio en vuelos comerciales, comparados con los del Observatorio Naval, en Washington; −59 ± 10 y +273 ± 7 ns medidos; −40 ± 23 y +275 ± 21 predichos | Medida | *Science* 177, 166–168 (lo predicho) y 168–170 (lo medido), 14 de julio de 1972 | Sí (11 de diciembre de 2026), con los resúmenes de los dos artículos, leídos en su ficha bibliográfica (Scilit); los nombres de pila, en la nota de la Marina de EE. UU. por los 50 años (2021) |
| Reloj óptico subido 33 cm, 2010 | Medida | Chou y otros, *Science* 329, 1630 (2010); nota de prensa del NIST | Sí, la nota del NIST (11 de diciembre de 2026) |
| Cambio de ritmo dentro de una nube de un milímetro, 2022 | Medida | Bothwell y otros, *Nature* 602, 420 (2022), JILA | Sí, el resumen |
| Sala 2: 1,4 veces c·dt con reloj perfecto; 6 cm con receptor real tras un día | Modelo | `reloj-fis.js` | La comprobación exige el orden de magnitud y la dirección, no la cifra |

Lo que afirman los textos con palabras y no con cifras también está en la comprobación: que por debajo del equilibrio se atrasa y por encima se adelanta, que en un minuto el error de cada distancia supera el círculo del móvil, que con reloj perfecto el error es casi todo vertical, que el receptor real carga el adelanto a su reloj.

**Por qué las alturas no son exactamente las oficiales.** `ORBITAS` guarda el ciclo de cada sistema, y de él sale una órbita de Kepler cuyo periodo es esa fracción exacta del día sidéreo. La de verdad va algo más baja y su ciclo dura algo menos, porque el plano de la órbita gira despacio (sobre todo por el achatamiento de la Tierra) y el recorrido sobre el suelo se repite respecto a ese plano, no respecto a las estrellas.

| Sistema | Semieje y altura aquí | Publicado | Diferencia |
|---|---|---|---|
| GLONASS | 25 509,6 km; 19 132 km | Periodo de 11 h 15 min 44 s, que da 25 508,0 km; altura nominal, 19 100 km | 1,6 km |
| GPS | 26 561,8 km; 20 184 km | Semieje de referencia, 26 559,71 km | 2,1 km |
| BeiDou | 27 907,0 km; 21 529 km | 21 528 km de altura | 0,9 km |
| Galileo | 29 601,3 km; 23 223 km | Semieje de 29 599,801 km | 1,5 km |

El documento de GLONASS da la duración de su ciclo: 8 días sidéreos menos 65 s. Con los semiejes y la altura publicados, los ciclos de GPS, BeiDou y Galileo salen 10, 28 y 66 s más cortos que sus días sidéreos. En el ritmo del reloj la diferencia no pasa de 0,002 µs al día (0,03 con los 19 100 km nominales de GLONASS, que es una cifra redonda): el decimal que enseña la exposición no cambia. `reloj-check.js` lo exige con estos datos tecleados allí, y comprueba que el giro del plano explica lo que falta: el que publica GPS (−2,6 × 10⁻⁹ semicírculos por segundo, IS-GPS-200N, 30.3.3.1.3) da 9,7 s de sus 10, y el que sale del achatamiento con la inclinación de GLONASS (64,8°), 63 s de sus 65.

**Hafele y Keating, antes del análisis final.** Las cifras de la nota son las de los dos artículos de *Science*. El informe previo de Hafele (reunión PTTI, noviembre de 1971) daba, con la media simple de los cuatro relojes, −54 ns hacia el este y +160 hacia el oeste, con desviaciones típicas de 46 y 78 ns, y las mismas predicciones, −40 y +275; avisaba de que el análisis no estaba terminado. Los márgenes de ±10 y ±7 son del análisis definitivo. Está leído de un escaneado con reconocimiento de caracteres: las medias cuadran con las cuatro lecturas de su tabla.

Lo que la exposición calla porque no cabe: el potencial del Sol y de la Luna casi se anula para relojes que caen con la Tierra (Ashby lo discute); el achatamiento cambia el ritmo de un satélite en la decimotercera cifra; el reloj de un satélite real, además, deriva por su cuenta y el sistema lo corrige en el mensaje de navegación.

## Límites conocidos

- Probada en Chromium sin cabeza, no en dispositivos reales ni en Firefox o Safari. Barrido de 15 anchos por 9 altos (de 320 × 360 a 1920 × 1080), en los dos idiomas, las dos salas y con el recorrido abierto y cerrado: sin errores de consola ni desbordes. Por debajo de 480 × 430, con el recorrido abierto, el dibujo se queda sin sitio, como en Por qué doce notas.
- **Toque con el dedo** (16-12-2026). Se buscó aquí el fallo que tenía Hace cuánto: un toque abre una ventana al levantar el dedo, y el `click` que el navegador manda después cae en ella. No lo tiene: en la sala 1 el dedo mueve la altura del reloj al ponerlo y al arrastrar, y al levantarlo solo se suelta; en la sala 2 el dibujo no responde al dedo, y las ventanas (notas, ayuda) se abren con el `click` de su botón. Medido con dedos emulados en Chromium sin cabeza, un toque en cada punto de una rejilla, con la página recargada cada vez que un toque pulsa un control: 1 802 toques en un móvil vertical (390 × 664, las dos salas), en apaisado (844 × 390), en una tableta (1180 × 820, la sala 1) y en la versión inglesa, y ninguno abre nada al levantar el dedo. Sin probar con un dedo de verdad.
- «Sin corregir» es una suposición doble: que los relojes no salen ajustados de fábrica y que nadie lo arregla después. El sistema real podría absorber un ritmo constante en las correcciones de reloj que emite cada satélite; la exposición no entra en eso.
- La sala 2 no tiene ruido, ni ionosfera, ni la geometría de una constelación real, y su receptor no se mueve.
- En la sala 1 las órbitas son circulares y están en el plano del ecuador; el punto blanco gira con la Tierra pero la altura se cuenta siempre desde el radio ecuatorial.
- Las alturas de las órbitas de navegación son las de una órbita de Kepler: 1 o 2 km más que las que salen de lo que publica cada sistema, y 32 km más que los 19 100 km nominales de GLONASS. No cambia ningún decimal del ritmo.
- El reloj de la Estación Espacial depende de su altura, que cambia: la cifra es una estimación y la nota lo dice.
- Los relojes del dibujo se ponen en hora solos al cambiar de órbita en el recorrido; fuera de él, cambiar la altura sigue sumando al ritmo nuevo sobre lo ya acumulado, y la cifra lo dice.
- **Los relojes del dibujo no caben en todas partes.** Faltan en los móviles bajos (320 × 568, 360 × 560, 375 × 548), en los tumbados de unos 340 px de alto o menos y, con el recorrido abierto, en muchos móviles de pie. Con ellos se van «un día cada 40 s» y «acumulado»; el «al día» de la gráfica, no. A qué paso corre está también en la ayuda y en `#lec-mas`.
- **Los 44 px, en dos casos no** (ya era así antes de la revisión). A 320 × 568 con el recorrido abierto, el mando del tiempo responde en 37 px de alto, porque el último paso del apriete junta las filas. Y en un móvil tumbado (844 × 390, 640 × 331), también con el recorrido, la zona de los iconos de la cabecera baja más de 12 px sobre el dibujo.
- En los móviles tumbados más bajos (480 × 320, 533 × 320), con el recorrido abierto, se pisan algunos números del eje de la gráfica y, en la sala 2, la hora del receptor con lo que se aparta la posición.
- Con un lector de pantalla se ha oído solo con Orca, en Linux: faltan NVDA, JAWS, VoiceOver y TalkBack. El inglés no lo ha leído una persona nativa.
- Los estilos se copian de `doce-styles.css`: sigue pendiente extraer a la base lo que comparten.

## Cómo ampliar

- **Otra órbita con nombre**: una entrada en `ORBITAS` (en su sitio por altura), su nombre en `orbitas` de los dos archivos de textos y su id en `GRAFICA.rotulos`.
- **Otra nota**: entrada en `NOTAS` con sus cifras, texto en los dos idiomas y, si sale de la física, su línea `exige` en `reloj-check.js`.
- **Otra parada**: entrada en `RECORRIDO`, texto en los dos idiomas y su fila en `DEBE` si cita cifras.

## Pruebas de la revisión del 27 de diciembre de 2026

En Chromium sin cabeza, con las tipografías reales servidas en local.

- **Los diez puntos del informe**, uno a uno, en la página publicada y en la nueva, en los dos idiomas.
- **Siete pruebas propias** (`reloj-pruebas.js`), que desde ahora pasa GitHub en cada PR: lo que se oye; lo que se encuentra sin ver la pantalla; la dirección, el historial y la memoria; el recorrido, cerrado de ocho maneras; la pista; lo elegido y la pausa; y a qué paso van los relojes y qué es lo acumulado. La página publicada no pasa ninguna.
- **La comprobación sin navegador** mira además que cada enlace que escribe la página se lea igual al volver, en todas las posiciones de los dos mandos, y los que admiten las notas.
- **Las pruebas, probadas.** La página, estropeada a propósito de 74 maneras, una cada vez, y las fuentes, de 23. Las que al principio pasaron limpias dijeron qué faltaba por mirar.
- **Barrido** antes y después: 44 escenas, con las once paradas y con los relojes entre una hora y 30 días, en 40 tamaños, de 320 × 480 a 2560 × 1300, y en los dos idiomas (7 040 pantallas). En español el dibujo no pierde ni un píxel de alto. En inglés, una frase más larga le cuesta un renglón en una veintena de escenas y, a 820 × 1106, «Reset the clocks» pasa a otra fila, que son 45 px. Los rótulos que se pisan son los de antes, en los móviles tumbados más bajos («Límites conocidos»).
- **Tipografías tardías**: ocho casos, retrasando cada peso. La publicada falla en dos; la nueva, en ninguno.
- **Con Orca**, la publicada y la nueva, con las mismas órdenes, en español, y la nueva también en inglés, para las unidades. Y los botones del receptor, los tiempos y el mando, con 6,4 s entre una orden y otra para que la región se vacíe: la de antes de la revisión lo decía todo; la de la revisión callaba en la sala 2, y con `aria-atomic="false"` lo vuelve a decir todo.
- **Las pruebas del navegador que pasa GitHub**, en los dos idiomas, sin problemas. Las demás exposiciones no cambian: ensamblado el sitio entero con lo publicado y con esto, de los 175 archivos solo son distintos las dos páginas de esta y las dos de su nota. `reloj-fis.js`, que carga El gemelo que vuelve más joven, no se ha tocado.

Los guiones con que se hicieron no están en el repositorio.

## Ideas pendientes

- El modelo de la sala 2 en tres dimensiones, con cuatro satélites y una constelación real; la dilución de precisión.
- Órbitas ovaladas en la sala 1, con el vaivén de la nota a la vista.
- Lo que vería la estación de control: los satélites descolocándose en su propio mapa.
- Otros relojes: un avión (Hafele y Keating), la Luna, una sonda.
- Relatividad especial sola, como exposición aparte: hecha, es «El gemelo que vuelve más joven» (`gemelos-*`), que carga `reloj-fis.js` para las velocidades de las dos órbitas. Falta enlazar una con otra.
