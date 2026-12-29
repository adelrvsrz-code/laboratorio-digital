# El gemelo que vuelve más joven — notas de diseño

Octava exposición del laboratorio (prefijo `gemelos-`). Relatividad especial sola y exacta: continúa «El reloj que adelanta», que la usa de primer orden y mezclada con la general. Dos salas: un reloj de luz que se ve pasar, con un mando de velocidad que va de un ciclista a un protón del LHC, y un viaje de ida y vuelta en un diagrama de espacio-tiempo que cambia de punto de vista.

## La idea que organiza todo

Un reloj que se mueve marcha más despacio, y eso solo choca cuando se pregunta «¿más despacio que cuál, si desde el otro el que se mueve soy yo?». La exposición contesta en dos pasos.

- **Sala 1, «El reloj de luz».** De dónde sale el factor: un destello entre dos espejos, visto pasar, recorre un zigzag más largo, y la luz no va más deprisa para compensar. El mando recorre veinte órdenes de magnitud de γ − 1 y la gráfica enseña qué velocidad hace falta para cada uno: la línea de verdad se pega a la velocidad de la luz y la fórmula corta de los satélites la cruza.
- **Sala 2, «Ida y vuelta».** Por qué no es una contradicción: en un diagrama con el tiempo y la distancia a la misma escala, el punto de vista deforma el dibujo entero pero no el número de cumpleaños de cada línea. La de casa es recta desde todos; la de la nave tiene una esquina desde todos.

El elemento memorable es el cambio de punto de vista de la sala 2: se pulsa «nave, a la ida» y el triángulo se inclina y se estira sin que se mueva un solo punto de su línea.

## Archivos

- `gemelos-data.js`: lo que la exposición elige enseñar, sin texto.
- `gemelos-fis.js` (`REL`): la física, funciones puras. En el HTML va detrás de `../reloj/reloj-fis.js` (`FIS`), que se carga tal cual y del que solo se usan `velocidad`, `radioDe`, `RE` y `DIA_SID` para las velocidades del satélite GPS y de la Estación.
- `gemelos-textos.es.js`, `gemelos-textos.en.js`: todo lo que se lee.
- `gemelos-app.js`, `gemelos-styles.css`, `gemelos-template.html`, `gemelos-build.js`, `gemelos-check.js`.
- `base/base-fmt.js` ganó con esta exposición `fmtVel` (m/s o km/s), `fmtC` («0,8 c») y `fmtTimeSym` (un tiempo con símbolo: «+1 fs», «1,2 µs»), con sus casos en `base/base-check.js`.

## Modelo de datos (`gemelos-data.js`)

- `VELOCIDADES`: las velocidades con nombre, cada una como la publica su fuente (m/s, millas por hora, una órbita, v/c, el factor, o energía y masa). El estado de cada una lo deducen igual `gemelos-app.js` y `gemelos-check.js`. `medido` dice si a esa velocidad se ha medido lo que atrasa un reloj: `true` si lo medido es lo que da la fórmula, `false` si es otra cosa y hay que decir cuál (los muones de la atmósfera, que se frenan al bajar). Las demás no lo llevan.
- `VEL`: el mando de la sala 1, lineal en log₁₀(γ − 1), de 10⁻¹⁶ a 10⁴. `LENTO`: el γ − 1 por debajo del cual la lectura habla de lo que el reloj atrasa al día y por encima, de lo que dura su segundo.
- `GRAFICA`, `RELOJ`: el dibujo de la sala 1.
- `V`, `D`, `DESDE`, `CAPAS`, `MARCAS`, `CAMBIO`: la sala 2.
- `MUON`, `ANILLO`, `MONTE`: lo medido que citan las notas; la comprobación hace con ello sus cuentas.
- `NOTAS`: id, nivel de certeza y `cifras`, las que el texto debe decir en cualquier idioma.
- `RECORRIDO`: cada parada fija la sala y su estado. `foco: 'relojes'` marca las paradas de la sala 1 que hablan de los relojes y no de la gráfica: cuando no caben los dos dibujos, se queda el suyo.

## Textos (`gemelos-textos.<idioma>.js`)

Grupos: `ui`, `f` (frases con datos), `velocidades`, `medido` (qué se midió a las velocidades que lo tienen en los datos), `desde`, `cert`, `notas`, `pasos`. Dos avisos propios de esta exposición, que la comprobación vigila:

- Los números escritos con letra cuentan como cifras («dos», «two»): se escriben igual en los dos idiomas o se evitan.
- En la sala 2 el tiempo corre hacia arriba en las pantallas altas y hacia la derecha en las anchas. Ningún texto que se lea junto al diagrama dice «arriba», «abajo», «horizontal» ni «vertical»: habla de «una dirección» y «la otra», de la línea blanca y de la de color.

## Física (`gemelos-fis.js`)

- **El estado de una velocidad es g1 = γ − 1**, no v/c. A 10 m/s, γ − 1 vale 6 × 10⁻¹⁶ y se pierde al restar de 1 en doble precisión; junto a c pasa lo mismo con 1 − v/c. De g1 salen sin restas que cancelen: β = √(g1·(2 + g1))/γ, lo que falta para c, 1/(γ²·(1 + β)), y lo que el reloj deja de marcar, g1/γ. `g1DeBeta` hace el camino inverso con β²/(q·(1 + q)), q = √((1 − β)(1 + β)).
- `lento`, `betaLenta`: la fórmula de primer orden, v²/(2c²), y la velocidad que pediría para un γ − 1 dado. Es la de `reloj-fis.js`; la comprobación exige que coincidan.
- `zigzag`: el reloj de luz, con el teorema de Pitágoras.
- `boost`, `suma`, `rapidez`, `intervalo`, `propio`: el cambio de punto de vista. Un suceso es `[t, x]` en años y años luz.
- `viaje`, `enNave`, `marcas`, `ahora`, `destellos`: la ida y vuelta, contada desde casa. El dibujo lo pasa a cualquier punto de vista con `boost`.
- `giro`, `centripeta`: una media vuelta con aceleración constante y la aceleración de algo que da vueltas, para dos notas.

## Cómo funciona la aplicación (`gemelos-app.js`)

Mismo esqueleto que `reloj-app.js`: estado `S`, lo deducido `Q`, medida con apriete por pasos, un `canvas`, interfaz en DOM, recorrido, enlace y memoria.

- **Sala 1.** Dos relojes (`dibLuz`) y la gráfica (`dibGrafica`). En pantalla ancha, los relojes a la izquierda, uno encima de otro; en una franja baja, uno al lado del otro, el quieto en una columna estrecha. El reloj que pasa cruza su calle y vuelve a entrar; su zigzag es el camino ya recorrido, de rebote en rebote. La gráfica es también un mando: se arrastra, y cerca de una velocidad con nombre se queda en ella.
- **Sala 2.** `dibDiagrama` calcula todo desde casa y aplica `REL.boost` con la rapidez del fotograma. Al cambiar de punto de vista se interpola la rapidez, que es lo que se suma al encadenar cambios: todos los fotogramas intermedios son puntos de vista de verdad. La escala se ajusta para que quepa el viaje entero y los rótulos de las dos cuentas prueban varios sitios hasta no pisarse.
- **Lectura.** `lectura()` la da por partes: el titular (`t`; `t0`, el mismo donde no cabe entero), si su cifra está calculada o también medida (`z`), lo que dice la opción elegida (`d`), lo que solo sale si no añade un renglón (`mas`) y lo que solo dice el dibujo (`dibujo`). `ajustarLectura()` pone lo que cabe, midiendo, y lo demás va a `#lec-mas`, un párrafo escondido a la vista. `decir()` la manda a la región viva.
- **Enlace.** `#luz&vel=gps`, `#luz&w=-3.25` (log₁₀(γ − 1)), `#viaje&v=0.6&d=8&desde=ida&capa=ahora`. La dirección lleva solo lo de la sala que se ve; lo de las dos se guarda en `localStorage` (`gemelos:estado`) y en `history.state`. Una velocidad se pide por su id o por el nombre que se lee, también sola: `#satelite-gps` es `#luz&vel=gps`.
- **Teclado.** 1 y 2, salas; ↑ ↓, la velocidad; ← →, la velocidad con nombre de al lado o, en la sala 2, la distancia; espacio, pausa o siguiente punto de vista; c, la capa; 0, relojes a cero; r, i, ?, Esc; AvPág y RePág en el recorrido.
- **Sin movimiento** (`prefers-reduced-motion`): los relojes no corren y enseñan lo que marcan tras cien tics del quieto; el punto de vista cambia de golpe.

## Decisiones y motivos

Las tomó quien construyó la exposición; el autor aprobó el enfoque («Los gemelos», 13 de diciembre de 2026) y el plan, no cada una de ellas.

1. **Título, prefijo y rutas**: «El gemelo que vuelve más joven» / «The twin who comes back younger», `gemelos-`, `/el-gemelo-que-vuelve-mas-joven/` y `/en/the-twin-who-comes-back-younger/`. Propuestos, sin confirmar por el autor. El título dice el resultado, como «El reloj que adelanta».
2. **Física propia y exacta.** `reloj-fis.js` no sirve a 0,8 c. De él solo salen las dos órbitas, para que la cifra del satélite sea la misma en las dos exposiciones (7,2 µs al día).
3. **El mando es γ − 1 en escala logarítmica**, no la velocidad: con la velocidad, todo lo interesante cabría en el último milímetro del mando. Así un ciclista y un protón del LHC están en el mismo eje, y la gráfica puede enseñar la velocidad como resultado.
4. **La línea naranja es «la fórmula de los satélites».** Une esta exposición con la anterior sin escribir una fórmula: coincide con la de verdad hasta muy cerca del techo y luego lo cruza. La pastilla naranja dice la velocidad imposible que pediría.
5. **El reloj de luz se dibuja enorme y lento** (un tic cada 1,2 s). Uno de verdad con esos espejos tendría el tamaño de la órbita de la Luna; la ayuda lo dice. Las proporciones sí son las reales, incluido el estrechamiento de los espejos del que pasa (la contracción, que tiene su nota).
6. **Por debajo de lo que el dibujo distingue se dice**: «a esta velocidad el dibujo no lo distingue». El efecto está en las cifras y en la gráfica, no en un zigzag falseado.
7. **Tiempo y distancia a la misma escala, luz a 45°.** Es lo que hace legible el cambio de punto de vista. La orientación la decide la pantalla (tiempo hacia la derecha si el hueco es ancho, hacia arriba si es alto o en un móvil vertical) y por eso los textos no nombran direcciones.
8. **Tres puntos de vista con nombre**, no un mando continuo: casa, la nave a la ida, la nave a la vuelta. Son los tres que tienen a alguien quieto.
9. **Un punto por cumpleaños.** Contar puntos es la demostración: no hace falta creerse una cifra. Si no caben de año en año van de 2, 5, 10… y el dibujo lo dice.
10. **Capas en vez de todo a la vez.** «El ahora» (líneas de simultaneidad de la nave y, en naranja, los años de casa que se salta al dar la vuelta) y «destellos» (lo que cada uno ve) contestan a dos preguntas distintas y se pisan si se dibujan juntas.
11. **La media vuelta es instantánea** y se dice. La nota «Una esquina imposible» da lo que tardaría a 1 g, y «No es la aceleración» explica por qué no cambia el argumento, con los muones del CERN y la versión de los tres relojes.
12. **El recorrido acaba en un experimento hecho** (el anillo de muones del CERN), para que la paradoja no quede como juego mental.
13. **Los muones de Frisch y Smith: «unos 30»**, cálculo propio con los datos de la nota (563 por hora arriba, 1 917 m a 0,995 c, vida media de 2,2 µs: 30,2). La fuente secundaria consultada dice que el artículo da 27; no se ha podido leer el artículo, y la exposición da la cifra que la comprobación sabe reproducir. Desde el cotejo (decisión 16), la nota dice también que al bajar pierden velocidad.
14. **Apriete por sala.** La sala 1 necesita alto para dos dibujos y la 2, para un diagrama que no se puede achatar: cada una tiene su lista de mínimos. Con el recorrido abierto y poco alto, la sala 2 retira sus dos mandos (la parada ya fija el viaje) y deja el punto de vista y la capa.
15. **Sin sonido.** Nada de lo que se afirma se oye.
16. **El cotejo con las fuentes: el LHC, en pasado, y los muones que frenan al bajar.** El 23 de diciembre de 2026 se releyeron 7 de los 10 datos que dependen de una fuente externa y se rehicieron aparte las cuentas. Ninguna cifra estaba mal copiada. El autor aprobó las dos correcciones el 24.
    - **El LHC ya no está en marcha.** La nota decía «cada protón lleva 6,8 TeV». Las últimas vueltas fueron el 27 de junio de 2026 y la parada larga empezó el 29; el CERN espera volver a mediados de 2030. Ahora va en pasado y con sus años, «entre 2022 y 2026», que seguirá siendo verdad cuando vuelva. La parada «El techo» dice «a pleno rendimiento» y se queda en presente, porque habla de lo que le pasa a un protón con esa energía.
    - **Los muones de la montaña.** A 0,995 c el factor es 10, y es el de arriba. Abajo llegan ya a unos 0,989 c, porque el aire los frena, y el factor medio que midieron Frisch y Smith fue 8,8 ± 0,8, frente a los 8,4 ± 2 que calcularon. La nota da el medido, con su margen, y la comprobación mira que con él salgan los 412 que contaron. El mando y la lectura no cambian: su velocidad con nombre es la de arriba.
17. **Los controles de la casa, desde la base.** Desde el 24 de diciembre de 2026 los iconos de la cabecera llevan su nombre debajo, todo lo que se pulsa responde en 44 × 44 px sin dibujarse más grande y la opción elegida de un conmutador va en el acento, con letra oscura. Es lo que estrenó Suma de ondas; está en `base/base-controles.css` y la comprobación de la base lo exige (README, «Estilos»). Aquí las filas se han separado hasta dejar 44 px entre sus centros. Al dibujo le cuesta 25 px de alto en la sala 1 y 35 en la 2 (que tiene una fila más) en 390 × 664, de 3 a 8 en 844 × 390 y de 6 a 21 en 1280 × 800. En el último paso del apriete (`ap4`), el de las pantallas más bajas, las filas se vuelven a juntar y las zonas bajan de 44. La lectura se vuelve a medir también cuando es ella la que hace apretar la interfaz: si no, en una pantalla pequeña podía quedarse cortada a media frase.
18. **El titular de la lectura.** Desde el 24 de diciembre de 2026 la lectura va lo primero del pie, pegada al dibujo, y empieza por un titular: una frase con la cifra de la escena, más grande y en blanco. Detrás, más tenue, el detalle. Antes la cifra iba dentro de un párrafo gris, debajo de los mandos. Es lo que estrenaron Suma de ondas, El árbol que no cabe y Por qué doce notas (`.lectura b`, en `base/base-controles.css`). En la sala 1 es lo que atrasa al día el reloj que pasa o, cerca de la velocidad de la luz, lo que dura cada uno de sus segundos; en la 2, los años que pasan en casa y a bordo. En la sala 2, lo que dice la opción elegida va antes que el trayecto, que ya lo dicen los mandos. Al dibujo le cuesta 1 px en el móvil tumbado, y nada en los demás tamaños.
19. **Una velocidad inventada no es una velocidad.** Hasta el 24 de diciembre de 2026, `#luz&vel=constructor` decía «Cada segundo del reloj que pasa dura NaN millones de años»: esa palabra está en cualquier mapa de JavaScript, y el de las velocidades (`WDE`) la daba por buena. Ahora ese mapa no tiene prototipo y se abre la de siempre. Los enlaces buenos no cambian. Lo vigila la prueba de enlaces (`base/base-pruebas.js`).
20. **Una sola pintada a la vez.** Las pestañas de las salas y los conmutadores cambiaban de color con un fundido de 0,2 s, y mientras duraba había dos pintadas. Desde el 26 de diciembre de 2026 el cambio es inmediato, como en El mapa que miente. La comprobación de la base lo exige (README, «Estilos»).
21. **El nombre de una sala también la abre.** `#viaje` no se adivina: en la pestaña se lee «Ida y vuelta». Desde el 26 de diciembre de 2026, `#ida-y-vuelta` y `#out-and-back` llevan a `#viaje`, y `#el-reloj-de-luz`, a `#luz`; la dirección lo dice en el acto y los enlaces de siempre no cambian. Lo hace la base con el nombre que lleve cada pestaña (README, «Estado y enlaces»).

### Revisión de diseño del 27 de diciembre de 2026

El autor pasó un informe de diseño con diez puntos y una lista de calcos del inglés. Se comprobó cada uno en la página publicada antes de tocarla. Se cumplían todos menos dos a medias: de los bocadillos que tapan, el del recorrido no tapaba nada, y la zona táctil solo fallaba en una fila. Lo que se decidió:

- **El recorrido devuelve lo que había.** Al cerrarlo, a la mitad o al final, se quedaba puesta la escena de su última parada, y la velocidad, el viaje y la pausa de quien miraba se perdían. Ahora todo eso se aparta al empezar (`S.mio`), lo de las dos salas y la cuenta de los relojes, y vuelve al cerrarlo, se cierre como se cierre. Por eso no avisa de que vaya a cambiar nada. Una pestaña, una tecla de sala o un enlace lo cierran y van adonde se pide. Lo guardado para otra visita no cambia mientras dura.
- **Lo que se oye es lo que se ve.** La región oculta decía la lectura nada más abrir la página, la dejaba escrita y guardaba siete décimas la de la escena anterior. Ahora se vacía con el cambio, dice la lectura entera cuando la escena se asienta y se vuelve a vaciar a los cinco segundos, como en las demás que ya han pasado esta revisión. Mientras se arrastra la gráfica calla, y al soltar dice dónde se ha quedado. Las cifras que van junto a los mandos, que un navegador trata como regiones vivas, llevan `aria-hidden`: el mando ya las dice.
- **Cambiar de punto de vista se dice siempre.** Con «el ahora» o «destellos» puestos, la lectura solo hablaba de ellos, y al pasar de casa a la nave no cambiaba ni una palabra. Ahora lo del punto de vista va también, y donde no cabe, en el párrafo escondido.
- **Lo que solo dice el dibujo se encuentra sin verlo.** La descripción del dibujo promete que todo lo que muestra está también en la lectura, y no era verdad: faltaban la velocidad imposible que pediría la fórmula de los satélites (la pastilla naranja), cada cuánto va un punto y cuántos hay en cada línea, que es lo que demuestra la sala 2. Ahora va detrás de la lectura, en `#lec-mas`, con lo que la pantalla haya tenido que recortar y sin repetir nada.
- **Cada cifra dice si está calculada o medida.** Solo lo decían las notas. Ahora va detrás del titular, con él siempre: «Calculado» o «Calculado y medido». Lo segundo, solo donde un experimento ha medido eso mismo a esa velocidad: el reloj óptico (2010), los iones de litio (2014) y el anillo del CERN (1977), y donde cabe se lee con qué margen. El muon de la atmósfera, no: a 0,995 c el factor es 10, y lo que se midió, de media, 8,8 ± 0,8, porque al bajar pierde velocidad. Lo dice la lectura. El satélite GPS y los demás tampoco, porque la exposición no trae de ellos ninguna medida de lo que pone la velocidad sola. En la sala 2, «Calculado» y «A esta velocidad solo hemos lanzado partículas». La comprobación lleva la lista tecleada aparte (`MEDIDAS`).
- **«Solo cumpleaños», «con el ahora», «con destellos».** Se elige uno de los tres, y con los nombres de antes («cumpleaños», «el ahora», «destellos») parecían tres cosas que se suman. Se ha cambiado el nombre y no la forma: la pastilla rellena es lo elegido en todas las exposiciones, y cómo se dice eso a un lector de pantalla (`aria-pressed` dentro de un grupo con nombre) también es de la casa. Si algún día pasan a ser botones de opción, que sea en todas.
- **«Pausa» pasa a «Seguir».** Con los relojes parados, el botón seguía diciendo «Pausa», encendido. Ahora dice lo que va a hacer, con su icono, y mide lo mismo. «Reanudar» no cabe en la fila de las pestañas a 390 px.
- **La dirección dice lo que se ve.** `#luz&w=99` se quedaba escrita hasta que se tocaba algo, y una sala que no existe abría la 1 sin decirlo. Ahora lo que se sale va al extremo (`w=99` es `w=4`), lo que no existe no cuenta y la dirección se corrige en el acto, al llegar y en caliente, sin guardar nada. Con una sala que no existe se queda lo que se estaba viendo o, al abrir la página, lo de la última vez. Un enlace que sí vale cierra la ventana o el recorrido que hubiera, que hablarían de otra escena.
- **Cada dirección, lo de su sala; la memoria, lo de las dos.** El enlace de la sala 1 llevaba el viaje de la 2, y al revés: quien lo abría se lo encontraba puesto al cambiar de sala, sin haberlo elegido. Ahora lleva solo lo de la sala que se ve, y lo de la otra, si viene, no cuenta. Lo de las dos se guarda en la memoria del navegador y con la entrada del historial, que no se comparte: al recargar, al volver atrás y al volver otro día todo sigue como se dejó. Los enlaces de las notas pasan por la misma regla (`notas/notas-data.js`).
- **Se escribe al acabar el gesto.** La dirección iba medio segundo por detrás: copiarla nada más soltar daba la de antes, y recargar perdía el último cambio. Ahora se escribe al soltar, y una velocidad elegida arrastrando tiene los mismos tres decimales que lleva la dirección, para que el enlace abra justo la cifra que se veía.
- **El nombre de una velocidad también la abre**, en los dos idiomas: `#luz&vel=satelite-gps` o, sola, `#satelite-gps` y `#gps-satellite`. La dirección pasa en el acto a la de siempre, que no cambia.
- **La pista no tapa nada, y solo sale en la partida.** «Arrastra la gráfica para cambiar la velocidad» caía en mitad de la gráfica, encima de «la de verdad», de «con la fórmula de los satélites» y de la Estación Espacial en un ordenador, y de la nave, de su «0,8 c» y de la velocidad de la luz en un móvil. Y salía con cualquier enlace. Ahora busca hueco donde no toque ni la curva ni un rótulo, en un renglón o en dos, y donde no lo hay no sale («Límites conocidos»). Y desde el cierre del barrido, ese mismo día, se va con cualquier cambio: al elegir una ficha de velocidad seguía puesta.
- **Ningún rótulo tapado ni tachado.** El barrido sacó cuatro que ya estaban en la publicada: «luz», debajo de «a bordo: 6 años» en casi todos los móviles, con la nave a la ida; la línea de la velocidad de la luz, por encima de «con la fórmula de los satélites» o de «iones de litio» en algunos; la línea naranja, por encima de su propio nombre; y en los móviles más bajos, «en casa: 10 años» encima del primer número de «6,4 años». Las líneas cuentan ahora como sitio ocupado, y cada rótulo prueba más sitios o no se escribe.
- **La partida habla de los gemelos.** Se abre con dos relojes, y quién viaja no salía hasta la sala 2. La escena no se toca; la lectura, donde cabe, acaba en «En la sala 2, lleva a un gemelo».
- **La tipografía que llega tarde.** Un peso de letra que solo usa el dibujo se pide al escribir con él y llega cuando ya está pintado. Aquí se notaba: con el movimiento reducido, al pasar de la sala 2 a la 1 y en el recorrido, los rótulos de la gráfica se quedaban con la letra del sistema, aun con todas las letras a su hora. Ahora, cuando llega (`loadingdone`), se vuelve a medir y a pintar.
- **Oída con un lector de pantalla de verdad**, Orca 46.1, el de Linux, con Chromium y en español, la publicada y la nueva (cómo se hace, en la decisión 62 de `primos/primos-NOTAS.md`). La publicada hablaba sola al abrirse, decía dos veces la velocidad al moverla y al cerrar el recorrido no decía nada. La nueva calla al abrirse y con una dirección que no existe, y cada cambio lo dice una vez y entero. La cartela del recorrido se sigue oyendo a trozos: está hecha como en las demás, y aquí no se ha tocado.
- **La región que habla lleva `aria-atomic="false"`** (cierre del barrido, del mismo día). La revisión se publicó sin él, y Orca callaba lo que venía detrás de pulsar «con destellos», que es el último mando antes de la región. Lo llevan ya todas las exposiciones, y lo exige la comprobación de la base (el porqué, en `reloj/reloj-NOTAS.md`). Oídos otra vez el último mando de cada sala, como lo primero que se pulsa: los dos se dicen.
- **El inglés**, releído entero y solo: cambian 30 de sus 155 textos, y hay 15 nuevos. Los puntos de vista son *home*, *outbound ship* y *returning ship*; las opciones, *birthdays only*, *with “now” lines* y *with flashes*, bajo *What the diagram shows*; el eje, *extra time per second*; las dos líneas, *exact formula* y *satellite formula* (en una frase, *By the satellite formula*); la distancia, *Distance* (era *Star at*), y el botón, *Reset clocks*. Y fuera de la lista del informe: *lithium ion* en singular, *one dot per year*, *numbers* donde ponía *sums*, y «now» siempre entre comillas.
- **Lo que no se cambió.** La cartela del recorrido no tapa ningún reloj, rótulo ni mando en ninguna de sus diez paradas, en diez tamaños. Todo lo que se pulsa respondía ya en 44 px, salvo los puntos de vista en la octava parada a 320 × 568, que respondían en 40 y ahora en 44. «Correcciones satélites», que el informe da por tapado, no está en la página. La escena de partida y las direcciones de siempre siguen igual.

Cómo se probó todo esto, en «Pruebas hechas».

### Enlace con «Qué verían hoy de nosotros» (29 de diciembre de 2026)

Aquella exposición enlaza con esta desde su ayuda, y el autor dio el sí al camino de vuelta ese día. Dónde va y qué dice lo eligió quien lo construyó.

- **La ayuda acaba con un enlace a la otra exposición.** Lo que cada gemelo ve del otro es luz que salió antes (los destellos de la sala 2), y de eso va aquella: de qué Tierra llega hoy a cada distancia. Va en la ayuda, detrás de lo que es exacto y lo que no, y no en el dibujo ni en el pie: ninguna escena de aquí es un lugar de allí, así que el enlace lleva a su escena de partida, sin hash. Dice «Lo que cada gemelo ve del otro es luz que salió antes. Qué Tierra llega hoy a cada distancia, y qué haría falta para verla, está en otra exposición: Qué verían hoy de nosotros». El nombre es el que la otra se da a sí misma en cada idioma, y la comprobación lo exige. La dirección la pone el ensamblado (`{{EXPO:mirada}}` en la plantilla y `vecinas` en el build).
- **La página ya no se lleva los enlaces de la ayuda.** Al arrancar reescribe los párrafos de la ayuda para poner en las cifras el espacio de los miles y el del tanto por ciento (`prose`), y lo hace con `textContent`: un párrafo con un enlace se quedaba en texto corrido, y el enlace desaparecía sin que nada lo avisara. El párrafo del enlace lleva la clase `lee` y la reescritura se lo salta, como en «Qué verían hoy de nosotros»; no tiene cifras. La comprobación exige que la excepción siga en el código, y una prueba propia abre la ayuda en un navegador y sigue el enlace.

### La misma dirección, lo mismo que en una visita nueva (29 de diciembre de 2026)

Donde al dibujo le falta alto, la interfaz se aprieta por pasos, y nada la aflojaba después: una escena podía verse más apretada que la misma recién abierta. Se vio ese día en Por qué el cielo es azul y en El censo de tu cuerpo, y el autor dijo que sí a llevar el arreglo a las quince que tenían el mismo código. Lo lleva la base (`base/base-apriete.js`): se mide de cero con cada cambio y, con algo en la mano o en marcha, al soltarlo o al pararse. Cómo y por qué, en «Apretar y aflojar», en el README.

- **Qué se quedaba apretado.** De 1 344 cambios al azar, a catorce tamaños y en los dos idiomas, 28 dejaban la página más apretada que recién abierta, en móviles pequeños (360 × 560 y 375 × 548) y en una ventana baja (900 × 560). A 375 × 548, al volver a «Reloj óptico» desde otra velocidad, a la lectura le faltaba «La medida es de 2010». Ahora, ninguno.
- **Parar los relojes también mide.** La pausa no pasa por `recalc`: lo pide ella (`pausar`).

## Qué es exacto y qué no

Contrastado el 13 de diciembre de 2026 salvo donde se dice.

| Dato | Nivel | Fuente | Contrastado |
|---|---|---|---|
| c = 299 792 458 m/s; g = 9,80665 m/s²; año juliano; milla | Exacto | Definiciones (CGPM, UAI) | — |
| Factor a 0,6 c y 0,8 c (1,25 y 1,667); 3 tics por cada 5 | Exacto | Fórmula; `gemelos-check.js` lo mide con ternas pitagóricas | — |
| Viaje a 0,8 c y 4 años luz: 10 y 6 años; 2,4 años luz; Doppler 3; ahora en 1,8 y 8,2; destellos 6 y 10 | Exacto | Fórmula; la comprobación lo repite desde cuatro puntos de vista | — |
| Satélite GPS: 3,87 km/s, 7,2 µs al día, un tic de cada 12 000 millones | Cálculo | La órbita de «El reloj que adelanta» (ver sus NOTAS) | Sí, allí |
| Las dos fórmulas coinciden hasta la décima cifra en el satélite y se separan un 1 % a 0,115 c | Cálculo propio | — | La comprobación lo exige |
| Relojes ópticos, 2010: «menos de 10 m/s» | Medida | Chou, Hume, Rosenband y Wineland, *Science* 329, 1630 (2010) | Sí, el resumen del artículo y la nota del NIST |
| Parker Solar Probe: 430 000 millas por hora (192 km/s) el 24-12-2024, lo más rápido hecho por el ser humano | Referencia | NASA | Sí |
| 17,8 ms al día a esa velocidad | Cálculo propio | — | La comprobación lo repite |
| Iones de litio a 0,338 c en el anillo ESR de Darmstadt; ± 2,3 × 10⁻⁹ | Medida | Botermann y otros, *Physical Review Letters* 113, 120405 (2014); arXiv:1409.7951 | Sí, en arXiv |
| Vida media del muon: 2,1969811(22) µs | Medida | Particle Data Group, revisión de 2025 | Sí |
| Anillo del CERN, 1977: γ = 29,33; 64,419(58) y 64,368(29) µs; acuerdo de 2 × 10⁻³ | Medida | Bailey y otros, *Nature* 268, 301 (1977) | Sí, el resumen, en el registro del CERN |
| El imán del anillo, 14 m de diámetro | Referencia | F. J. M. Farley, «Muons, gravity and time», arXiv:1508.02339 (2015) | Sí |
| 10¹⁸ g en el anillo | Cálculo propio | γ²v²/r con r = 7 m: 1,1 × 10¹⁸ g | La comprobación lo acota |
| Frisch y Smith, 1963: monte Washington, 1 917 m; 0,995 c; 563 y 412 muones por hora; factor medio, 8,8 ± 0,8 | Medida | *American Journal of Physics* 31, 342 (1963) | **No**: leído en [Wikipedia](https://en.wikipedia.org/wiki/Experimental_testing_of_time_dilation); el artículo no se ha podido leer |
| «Habrían llegado unos 30» | Cálculo propio | 563·exp(−t/τ), con t = 1 917 m a 0,995 c | La comprobación lo repite; la fuente secundaria atribuye 27 al artículo |
| LHC: 6,8 TeV por protón, de 2022 a 2026 | Referencia | CERN (home.cern), energía de los haces desde 2022; el final, en el [CERN Courier](https://cerncourier.com/a/the-lhc-completes-its-third-run/) y en la [página de la parada larga](https://home.cern/science/long-shutdown-3/) | Sí |
| Masa del protón: 0,93827208816 GeV | Referencia | CODATA 2018 | Sí, contra el de 2022 ([arXiv:2409.03787](https://arxiv.org/abs/2409.03787)), que da 0,93827208943(29): cambia la novena cifra, y nada de lo que se enseña |
| Factor 7 250; le faltan 2,85 m/s; un segundo dura 2 horas; 120 veces c con la fórmula corta | Cálculo | Con los dos datos anteriores | La comprobación lo repite |
| Media vuelta a 1 g desde 0,8 c: 2,1 años de a bordo y 2,6 de casa | Cálculo propio | Aceleración propia constante | La comprobación lo integra paso a paso |
| Michelson y Morley, 1887; el metro, 1983 | Referencia | Hechos documentados | **No**, de memoria |
| Avión a 250 m/s; Estación Espacial a 400 km | Estimación | Valores típicos; la altura de la Estación cambia | — |

## Límites conocidos

- **Sin probar en dispositivos reales, ni en Firefox ni en Safari.** Probada en Chromium sin cabeza: 1366×820, 1024×768, 390×780, 390×664 y 844×390, los dos idiomas, las dos salas, el recorrido entero, teclado, arrastre, enlaces y movimiento reducido, con cero errores de consola, y un barrido de 756 combinaciones de tamaño y estado. El autor puede probar en Android; iPhone e iOS quedan pendientes.
- **Toque con el dedo** (16-12-2026). Se buscó aquí el fallo que tenía Hace cuánto: un toque abre una ventana al levantar el dedo, y el `click` que el navegador manda después cae en ella. No lo tiene: en la sala 1 el dedo mueve la velocidad al ponerlo y al arrastrar, y al levantarlo solo se suelta; en la sala 2 el dibujo no responde al dedo, y las ventanas (notas, ayuda) se abren con el `click` de su botón. Medido con dedos emulados en Chromium sin cabeza, un toque en cada punto de una rejilla, con la página recargada cada vez que un toque pulsa un control: 1 802 toques en un móvil vertical (390 × 664, las dos salas), en apaisado (844 × 390), en una tableta (1180 × 820, la sala 2) y en la versión inglesa, y ninguno abre nada al levantar el dedo. Sin probar con un dedo de verdad.
- En el barrido, con el recorrido abierto no cabe todo por debajo de unos 360×560 (o de 640×360 en apaisado): la cartela pisa el pie. Les pasa igual a las exposiciones anteriores.
- En un móvil apaisado, los puntos de vista de la nave dejan el diagrama pequeño: el viaje mide casi lo mismo de largo que de ancho y el hueco es una franja.
- La velocidad fluida (fps) no se ha medido; el dibujo son líneas y puntos en un `canvas`.
- No hay enlace entre esta exposición y «El reloj que adelanta»: se nombran una a otra en los textos. La base ya sabe enlazar dos exposiciones (`{{EXPO:id}}`, que es como se enlaza esta con «Qué verían hoy de nosotros»).
- **Con un lector de pantalla, solo con Orca**, en Linux y en español (27-12-2026): faltan NVDA, JAWS, VoiceOver y TalkBack.
- **La pista no sale en algunos móviles**, donde no hay hueco para ella sin tapar nada: en español, a 320 × 568, 360 × 640, 360 × 740, 375 × 667, 390 × 844, 393 × 852 y 412 × 732, y en los más bajos tumbados; en inglés, que es más corta, en menos. El mando de la velocidad está a la vista, y la ayuda lo cuenta.
- **En las pantallas más bajas quedan rótulos que se tocan con el recorrido abierto**: a 568 × 320, «6,4 años» con «en casa: 10 años» y la cifra del muon del CERN con la «c» del eje; a 320 × 480, además, el diagrama queda en parte debajo del pie en las paradas 7 a 9. Ya era así.
- El viaje es ideal (sin aceleración) y de una sola dimensión. La relatividad general no aparece.

## Cómo ampliar

- **Otra velocidad con nombre**: una entrada en `VELOCIDADES`, en su sitio por orden, como la dé su fuente; su nombre en `velocidades` de los dos idiomas; su turno en `GRAFICA.rotulos`; si a esa velocidad se ha medido algo, `medido` en los datos, la frase que lo cuenta en `medido` de los dos idiomas y su línea en `MEDIDAS` de la comprobación; si lleva nota, la nota y su fila en la tabla de arriba.
- **Otra nota**: entrada en `NOTAS` con sus `cifras`; texto en los dos idiomas; en `gemelos-check.js`, su línea `exige(...)` si alguna cifra sale de la física.
- **Otra parada**: entrada en `RECORRIDO` y texto en `pasos`; si cita cifras, su línea en `DEBE`.
- **Otra capa en la sala 2**: id en `CAPAS`, botón en la plantilla, su rama en `dibDiagrama` y en `lectura`, y su texto.
- **Otro enlace en la ayuda**: su párrafo lleva la clase `lee`, para que la página no lo reescriba; la exposición enlazada va en `vecinas`, en `gemelos-build.js`, y su nombre, en los textos de los dos idiomas.
- Siempre: `node --check`, `node gemelos/gemelos-check.js`, `node base/base-check.js` si se toca la base, build, y navegador.

## Pruebas hechas

Las de la revisión de diseño, del 27 de diciembre de 2026, en Chromium sin cabeza y con las tipografías reales servidas en local. Las anteriores están en «Límites conocidos» y en las decisiones.

- **Los diez puntos del informe**, uno a uno, en la página publicada y en la nueva, en los dos idiomas.
- **Nueve pruebas propias** (`gemelos-pruebas.js`), que desde ahora pasa GitHub en cada PR: lo que se oye; lo que se encuentra sin ver la pantalla; si cada cifra dice que está medida; la dirección, el historial y la memoria; la dirección al soltar; el recorrido, cerrado de todas las maneras; el botón de la pausa; la pista y los rótulos de la gráfica, y los rótulos del viaje.
- **Las pruebas, probadas.** La página, estropeada a propósito de 98 maneras, una cada vez, y las fuentes, de 30: todas se ven. Las que al principio pasaron limpias dijeron qué faltaba por mirar.
- **Barrido.** 3 024 pantallas, en 42 tamaños y en los dos idiomas, con las diez paradas del recorrido: ningún error de consola y nada pisado, cortado ni fuera de la pantalla salvo lo que dicen los «Límites conocidos».
- **Zona de 44 px**, por todo el ancho y el alto de cada control, en cinco tamaños, de 320 × 568 a 1280 × 800, con ratón y con dedo.
- **Tipografía tardía.** Ocho escenas con el movimiento reducido, con cada peso de letra retrasado: la nueva queda siempre igual que con todas las letras cargadas; la publicada, en cuatro no.
- **Con Orca**, la publicada y la nueva, con las mismas órdenes, y la nueva recorrida con las flechas en las dos salas.
- **El enlace con «Qué verían hoy de nosotros»** (29-12-2026). Una prueba propia más, la décima: abre la ayuda en un ordenador y en un móvil, en los dos idiomas, mira que el enlace esté, se vea, cierre su párrafo y sea lo último antes del aviso de errores, y lo sigue: se llega a la otra exposición, en el mismo idioma, y se llama como dice el enlace. Estropeado a propósito de cinco maneras, una cada vez (la lista, en `mirada/mirada-NOTAS.md`), las cinco se ven. No se ha oído con un lector de pantalla.

Los guiones con que se hicieron no están en el repositorio.

## Ideas pendientes

- El enlace de ida y vuelta con «El reloj que adelanta» (con `{{EXPO:id}}` y `vecinas`, como el de «Qué verían hoy de nosotros»).
- La media vuelta con aceleración, dibujada: la esquina redondeada y el «ahora» barriendo en vez de saltar.
- El reloj de luz visto desde el que pasa: el mismo dibujo con los papeles cambiados.
- Las hipérbolas de tiempo propio constante en el diagrama, para ver por dónde se mueven los cumpleaños al cambiar de punto de vista.
- Los muones de la atmósfera como sala propia, y un viaje a 1 g con dos calendarios: los otros dos enfoques que se propusieron.
- Extraer a `base/` el recorrido y el apriete por pasos, que ya van copiados cuatro veces. (Cuándo se vuelve a medir de cero ya está, en `base/base-apriete.js`.)
