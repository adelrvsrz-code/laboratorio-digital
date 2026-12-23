# El espectro — notas de la exposición

Todo el espectro electromagnético, de 1 Hz a 10³⁰ Hz, como un dial que se recorre de lado a lado, con la atmósfera encima: la luz cae desde el espacio y cada frecuencia baja hasta la altitud a la que el aire la detiene. Un HTML autocontenido por idioma (~100 KB cada uno) generado a partir de los archivos `espectro-*`: en local, `dist/el-espectro.html` y `dist/the-spectrum.html`; publicados en <https://escalario.com/el-espectro/> y <https://escalario.com/en/the-spectrum/>. Versión 1, de noviembre de 2026; bilingüe desde diciembre de 2026: el español es el original y el inglés, «The spectrum», una adaptación.

## La idea que organiza todo

- **El espectro es uno solo.** Radio, luz y rayos gamma son lo mismo a distinta frecuencia; el eje horizontal es continuo y logarítmico (treinta órdenes de magnitud) y las bandas son solo tramos con nombre.
- **Casi nada llega al suelo.** La atmósfera deja dos ventanas anchas (la óptica y la de radio) y unas cuantas rendijas en el infrarrojo y las ondas milimétricas. Todo lo demás se queda arriba, y por eso hay telescopios en montañas, aviones, globos y satélites.
- **Cada cosa en su sitio.** Lo cotidiano (la FM, el wifi, el mando a distancia, una radiografía) y lo cósmico (la línea del hidrógeno, el fondo de microondas) comparten eje. Los observatorios se dibujan a su altitud real sobre el tramo que observan.

Elemento memorable: la lluvia de luz. Columnas de color que caen desde el espacio y se cortan a la altura del perfil de la atmósfera; al alejar del todo (tecla `0`) se ve la silueta completa, con las dos ventanas abiertas hasta el suelo.

## Archivos

| Archivo | Qué es |
|---|---|
| `espectro-data.js` | Bandas, perfil y causas de la atmósfera, categorías, niveles de certeza, catálogo, comparaciones de tamaño, recorrido. Sin texto |
| `espectro-textos.es.js`, `espectro-textos.en.js` | Todo lo que se lee, por idioma: interfaz, frases con datos, y el nombre y el texto de bandas, causas, categorías, niveles de certeza, comparaciones y fichas. Los que más se editan |
| `espectro-fis.js` | Física: conversiones entre frecuencia, longitud de onda y energía, ley de Wien, interpolación del perfil, color de cada frecuencia. Funciones puras, sin DOM |
| `espectro-app.js` | Formato, estado, dibujo, HUD, entrada, ficha, buscador, arranque |
| `espectro-styles.css`, `espectro-template.html` | Estilos (derivados de `escalas-styles.css`) y esqueleto con los marcadores `{{CSS}} {{BASE}} {{TEXTOS}} {{FIS}} {{DATA}} {{APP}}`, los del sitio (`{{LANG}}`, `{{SITIO}}`, `{{CABECERA}}`, `{{IDIOMA}}`, `{{ERRORES}}`, `{{NOTAS}}`), el del enlace con Por qué el cielo es azul (`{{EXPO:cielo}}`) y un `{{t:clave}}` por cada texto fijo |
| `espectro-build.js` | Ensamblado con `base/base-build.js`: un HTML por cada `espectro-textos.<idioma>.js` (`--sitio <dir>` para el despliegue, `--suelto [dir]` para probarlo sin enlace de idioma) |
| `espectro-check.js` | Comprobaciones sin navegador: plantilla, catálogo, tablas, física, y los textos de cada idioma (mismas claves y mismas cifras que el español) |
| `espectro-atm-gen.js` | Herramienta de desarrollo: calcula el tramo de rayos X y gamma del perfil, con la atmósfera de la base (`base/base-atm.js`). No entra en el HTML; `espectro-check.js` la usa para comparar |

`espectro-fis.js` se carga antes que los datos porque el catálogo usa sus conversores; sus funciones leen las tablas `ATMOS` y `BANDS` al llamarlas, no al cargar.

## Modelo de datos (`espectro-data.js`)

```js
{ id: 'radio-fm', f: [87.5e6, 108e6], c: 'com', z: 'conv', p: 1 }                       // espectro-data.js
'radio-fm': { n: 'Radio FM', d: 'Ondas de unos tres metros que ya no rebotan…' },        // fichas, en espectro-textos.es.js
'radio-fm': { n: 'FM radio', d: 'Waves about three metres long that no longer bounce…' } // fichas, en espectro-textos.en.js
```

| Campo | Significado |
|---|---|
| `id` | único, minúsculas, dígitos y guiones; es el enlace profundo (`#radio-fm`) y la clave de su texto en `T.fichas`. No se traduce: `#horno` abre el horno en cualquier idioma |
| `f` | frecuencia en hercios, o intervalo `[a, b]` en cualquier orden. Se escribe en la unidad natural de cada zona con los conversores: `_nm(1550)`, `_um(15)`, `_keV(511)`, `_m(_wien(310))`… |
| `c` | categoría: `com`, `cot`, `nat`, `med`, `obs` (colores en `CATS`, nombres en `T.cats`) |
| `z` | certeza: `ref` valor de referencia, `conv` convenio o banda asignada, `est` estimación, `rec` récord en movimiento (lista en `CERT`, nombre y explicación en `T.cert`) |
| `p` | prioridad del rótulo, 1 a 3: cuando no caben todos, se ven antes los de prioridad 1 |
| `sig` | opcional: cifras significativas con las que se muestra la frecuencia (por defecto 3); longitud de onda y energía usan las mismas, con un máximo de 5 |
| `alt`, `g` | solo observatorios: altitud en km o `'esp'` (en el espacio) y dibujo (`dish`, `dome`, `plane`, `balloon`, `sat`, `array`) |

En `T.fichas`, `n` es el nombre tal como se muestra y `d`, la descripción propia, de una a tres frases.

Añadir una ficha = añadir una línea aquí, su nombre y su texto en `fichas` de cada `espectro-textos.<idioma>.js`, y ejecutar `node espectro-check.js` y `node espectro-build.js`. Las fichas de `TOUR` no pueden quitarse sin actualizar esa lista (la comprobación lo avisa).

`BANDS` define cada banda por su frontera superior (`hasta`, en Hz); su nombre y su lema están en `T.bandas`. `SIZES` son los objetos con los que se compara la longitud de onda, de mayor a menor, cada uno con el `id` de su nombre en `T.tallas`; conviene que no haya más de media década entre dos consecutivos. `ATMOS.perfil` es la tabla de pares `[longitud de onda en m, altitud en km]` que dibuja la silueta, `ATMOS.causas` dice qué la detiene en cada tramo (`id`, con su nombre y su explicación en `T.causas`) y `ATMOS.marcas`, qué altitudes se rotulan (las que tienen nombre, en `T.marcas`).

## Textos (`espectro-textos.<idioma>.js`)

Cada archivo define `T`: `lang`, `ui` (textos fijos, los de la plantilla y los que pide la lógica), `f` (frases con datos, como funciones) y un grupo por cada tabla de los datos: `bandas`, `causas`, `marcas`, `cats`, `cert`, `tallas` y `fichas`. La lógica y la plantilla no llevan ningún texto, y `espectro-check.js` lo vigila: exige que cada grupo tenga justo los ids de los datos, las mismas claves en todos los idiomas, que cada frase reciba los mismos datos y que cada texto diga las mismas cifras que el español (con `base/base-cifras.js`, que también cuenta los números escritos con letra: «Sesenta y seis antenas» frente a «Sixty-six antennas»). Además, en una treintena de fichas la cifra que el texto cita (su frecuencia, su longitud de onda, su energía o su altitud) se vuelve a calcular a partir de los datos y se exige en los dos idiomas.

El nombre de una causa (`causas.<id>.n`) se escribe tal como va en el rótulo de la aguja: detrás de «rebota en» o de «se queda a unos 35 km ·». Las comparaciones (`tallas`) van detrás de «≈» y delante de «× n» o «÷ n». Las cifras de miles, los porcentajes y las unidades se teclean con espacio normal («20 200», «99 %», «40 m») y la aplicación lo cambia por uno sin salto (`prose`, de la base).

## Cómo funciona la aplicación (`espectro-app.js`)

- **Vista.** El estado es `c` (log₁₀ de la frecuencia bajo la aguja central) y `ppd` (píxeles por década). Arrastrar o la rueda mueven `c`; el pellizco, Ctrl + rueda y +/− cambian `ppd`, entre «cabe el espectro entero» y 1 600 px por década. Abrir una ficha centra la aguja sin tocar el zoom, salvo que su intervalo no quepa en pantalla: entonces se aleja lo justo.
- **Eje vertical.** Altitud comprimida con `asinh(km / 6)`, de 0 a 500 km, para que se distingan el suelo, una montaña de 5 km, un avión a 13, un globo a 40 y la órbita. No es lineal y la ayuda lo dice. Los satélites van en una franja «espacio» por encima, sin altitud.
- **Dibujo.** Todo en un único `canvas`, cada fotograma: franjas de color de 3 px desde debajo de la cabecera (con el borde superior fundido) hasta la altitud del perfil, columnas de trazos que caen (la lluvia), la línea del perfil, el eje de altitud, los observatorios, los rótulos del suelo, el dial con doble escala (frecuencia y longitud de onda) y la aguja con su etiqueta («se queda a unos 35 km · los electrones del aire»). Medido a 60 fps en el navegador sin cabeza. Con `prefers-reduced-motion` la lluvia queda quieta, el desplazamiento no se suaviza y solo se redibuja cuando algo cambia.
- **Perfil promediado.** Cada columna de 3 px abarca un tramo de frecuencias y pinta la media del perfil en ese tramo (`altBand`, sobre una tabla fina con sumas acumuladas). Así las líneas estrechas no parpadean al desplazar: de lejos se ven rebajadas y al acercar se afilan. La etiqueta de la aguja usa siempre el valor exacto, por lo que en una rendija estrecha (Lyman-alfa) el punto de la aguja puede quedar fuera de la línea dibujada.
- **Observatorios.** Se dibujan en tres pasadas (barras, dibujos y rótulos) para que ningún dibujo tape un nombre. Cada rótulo prueba a la derecha de su dibujo y, si choca con otro rótulo o con otro dibujo, a la izquierda; eligen sitio primero los de más prioridad. Los satélites comparten altura, así que sus barras van en dos carriles para no pisarse (Webb y Hubble se solapan entre 0,6 y 1,7 µm).
- **Rótulos.** Las fichas del suelo se reparten en dos filas (una en pantallas bajas) con un orden estable (prioridad y luego frecuencia) para que no bailen al desplazar; la que no cabe queda como punto sobre el dial, con tooltip. Los intervalos se ven como una barra sobre el dial; los observatorios, como una barra con topes a su altitud. Las barras también se pueden pulsar: si coinciden un punto y una barra gana el punto, y entre barras, la más estrecha. Los rótulos se dibujan de menor a mayor prioridad para que, si dos puntos se solapan (GPS cae casi en el centro de la telefonía móvil), el clic vaya al más importante.
- **Interfaz en DOM.** Cabecera, lectura inferior, ficha, buscador y ayuda. La zona activa (`#stage`) es un `div` transparente sobre el canvas; los clics se resuelven contra la lista de rectángulos `S.hits` que deja cada dibujo. Un toque sin arrastre abre la ficha de lo que hay debajo, mueve la aguja si cae en el dial o cierra la ficha si no hay nada; se atiende al levantar el dedo y, si abre la ficha, el visor anula el `mousedown` y el `click` que el navegador mandaría detrás (decisión del 16-12-2026).
- **Pantallas.** Tres disposiciones: escritorio, móvil vertical (`S.mob`, ancho ≤ 760) y pantalla baja (`S.low`, alto < 560, la del móvil apaisado), que pone la clase `low` en la raíz y encoge cabecera, pie y filas de rótulos. Probado a 1366×820, 2200×1200, 1533×734 a escala 125 %, 390×780, 320×568 y 844×390.
- **La cabecera se mide.** El dibujo empieza bajo la cabecera (`S.yTop`), y su alto ya no es fijo: lleva el enlace de idioma, que para quien llega con el navegador en el otro idioma es un aviso más alto, y en móviles estrechos el título puede ocupar dos líneas. `measure()` lee el alto de `.top` y un `ResizeObserver` la repite cuando cambia sin que cambie la ventana (al cerrar el aviso). Los mínimos son los 80 y 58 px de antes, así que un HTML suelto, sin enlace, queda igual. En pantalla baja el enlace va en la misma línea que el título para no quitarle alto al dibujo; en un móvil vertical de 375 × 548, con «Más exposiciones» al lado, en español ya no cabe en ella y baja a otra (13 px).
- **Pruebas con las fuentes reales.** Sin red, el navegador sin cabeza usa la tipografía de respaldo y los rótulos miden distinto: así se escaparon tres solapes que solo se vieron al abrir el build en un navegador con Syne e Instrument Sans (un satélite dibujado sobre el nombre de otro, la luz cortando en seco bajo el subtítulo y un rótulo de altitud tras la flecha). Desde entonces las capturas se hacen sirviendo en local las dos familias (paquetes `@fontsource/syne` y `@fontsource/instrument-sans`) en lugar de la hoja de Google Fonts.
- **Teclado y lectores de pantalla.** Flechas para pasar de ficha, Intro para abrir la que está bajo la aguja (con el foco en un botón o en un enlace, Intro hace lo suyo; hasta el 22-12-2026, en un enlace no), y el resto de atajos de la ayuda. Una tecla con Ctrl, Alt o Cmd es del navegador; hasta ese mismo día la cogía la exposición, y Ctrl + R saltaba a una ficha al azar en vez de recargar. En escritorio la ficha es una región `aria-live`; en móvil, donde las flechas no abren ficha, el nombre, la frecuencia y lo que hace la atmósfera se anuncian en una región oculta (`#live`). El catálogo completo es accesible desde el buscador.
- **Recorrido.** Quince fichas de `TOUR`; cada parada dura según lo que haya que leer (entre 7 y 15 segundos).
- **Formato.** Los números salen de `base/base-fmt.js` en el idioma de la página (`F = BASEFMT(T.lang)`): `fmt` es su `sig` (cifras significativas, signo decimal del idioma, espacio fino), y `sci` y `fmtFreq`, los suyos. `fmtLen` y `fmtEnergy` siguen aquí, con tablas propias que llegan a los attómetros y a los femtoelectronvoltios, igual que `fmtRange`, que reconoce la unidad por el espacio sin salto que lleva delante, y `sizeLike`, que compara con `≈`, `×` y `÷`. Por encima de 10¹⁵ Hz la frecuencia se da en notación científica: los prefijos PHz o EHz no los usa casi nadie. Entre 0,1 y 1 eV se escribe «0,8 eV», no «800 meV».
- **Estado.** La ficha abierta va en el hash (`#fibra`); la vista, en `localStorage` (`es:vista`) dentro de `try/catch`. Se guarda si ha cambiado, como mucho cada 0,8 s, y sin esperar al salir o al cambiar de pestaña (decisión del 23-12-2026).

## Decisiones y motivos

- Un dial que se desplaza, no el zoom de Escalas. La propuesta inicial era reutilizar aquel motor, pero allí cambiar de escala es avanzar; aquí lo que se recorre es un eje y el zoom solo decide cuánto eje se ve. Se reutilizan los estilos, la estructura de la ficha, el buscador y los formateadores.
- La atmósfera como protagonista en lugar de «una onda dibujada a escala». Una onda no puede dibujarse a escala a lo largo de treinta órdenes de magnitud; la altitud a la que se queda la luz sí cabe en pantalla y explica por qué existen los telescopios espaciales.
- Un criterio físico único para el perfil: la altitud a la que la atmósfera que queda por encima suma una profundidad óptica de 1. Es el de las figuras clásicas de aeronomía y permite calcular de verdad el tramo de rayos X y gamma.
- Frecuencia creciente hacia la derecha, como en un dial de radio. La longitud de onda va debajo en la segunda escala.
- Color real solo en el visible (aproximación propia por tramos); fuera, un color de la paleta del laboratorio por banda, fundido entre vecinas. La ayuda lo avisa.
- Fronteras entre bandas por longitud de onda redonda (1 m, 1 mm, 750 nm, 380 nm, 10 nm, 10 pm). Son un convenio y la ficha del tecnecio-99m lo cuenta: rayos X y gamma se distinguen por el origen, no por la energía.
- Los observatorios en tierra se dibujan a su altitud real aunque queden pegados al suelo con este eje: es el dato honesto, y ALMA a 5 km ya asoma por encima de parte del vapor de agua.
- Abrir una ficha no acerca el zoom. La primera versión ajustaba el zoom al intervalo y, con bandas estrechas como la FM o el wifi, saltaba al máximo y ahí se quedaba durante el resto del recorrido.
- El dibujo de la ficha lleva tantas ondas como el número de orden de su banda (una en la radio, siete en los rayos gamma): es cualitativo, pero ya no es el mismo adorno en todas.
- En móvil las flechas no abren ficha (taparía casi todo el cielo): solo centran, y el nombre queda resaltado.
- Los rótulos de altitud que caen detrás de la flecha izquierda se apartan a su derecha: la flecha es DOM y va centrada en vertical, así que según el alto de la ventana tapa uno u otro. En pantallas bajas, el rótulo que no cabe bajo el anterior se omite.
- Sin modo claro real, como en Escalas: la escena es un cielo nocturno. Los tokens existen; los colores del canvas van en el código.
- **Enlace a las notas del sitio.** El diálogo de ayuda acaba con el enlace a las notas del laboratorio que salen de esta exposición. No es texto de la exposición: lo pone el build en el marcador `{{NOTAS}}` de la plantilla a partir de `notas/notas-data.js` (opción `notas: 'espectro'` de `base-build.js`), en el idioma de la página, y queda vacío en un HTML suelto.
- **Bilingüe con el mecanismo común (diciembre de 2026).** Textos fuera de los datos y de la lógica, un HTML por idioma y enlace de cambio de idioma que conserva el hash, como en las demás exposiciones. La migración se hizo comparando el HTML español de antes con el nuevo en un navegador sin cabeza, en diecisiete casos (escritorio, móvil y apaisado; fichas, buscador y ayuda): mismos píxeles en escritorio y apaisado, y el mismo texto en todos salvo el espacio de los miles de las fichas, que antes era un espacio normal y ahora es fino y sin salto («20 200 kilómetros» ya no puede partirse entre dos líneas).
- **Título inglés: «The spectrum», en `/en/the-spectrum/`.** Traducción directa del original; decisión propia, pendiente de que el autor la confirme.
- **Los ids no se traducen.** Los de las fichas (`#horno`, `#fondo-cosmico`) y las letras de los atajos son los mismos en los dos idiomas: un enlace sigue valiendo al cambiar de idioma.
- **El inglés conserva los ejemplos del original.** Las fichas que hablan de España (la TDT, la telefonía móvil, los radares de AEMET, Yebes, Robledo de Chavela) lo dicen expresamente en inglés («In Spain…», «AEMET, Spain’s weather service») en lugar de cambiarse por equivalentes británicos, y las comparaciones de tamaño siguen siendo la península ibérica, Madrid–Valencia, Mallorca o la moneda de un euro: mismas cifras y mismas fuentes en los dos idiomas, y nada nuevo que contrastar.
- **Cabecera en móvil.** Los cuatro botones no se parten en dos filas: si falta sitio, cede el título (16 px; 15 por debajo de 380 px de ancho, donde «The spectrum» no cabía) y, en último caso, ocupa dos líneas. Los botones pasan de 36 a 34 px y el margen lateral de 18 a 12, como en La misma Luna. Antes, en 320 px, se partían a la vez el título y los botones.
- **Una ficha con fecha se escribe para después de la fecha.** La de Voyager 1 se redactó antes del 18 de noviembre de 2026 y decía «cruza esa marca»; desde diciembre dice «desde más de un día luz» y que ese día «pasó esa marca», que sigue siendo verdad cuando la sonda se aleje más. `espectro-check.js` recalcula el día luz en kilómetros (c × 86 400 s) y exige que la ficha lo diga.
- **El toque que abre la ficha anula lo que el navegador manda detrás** (16-12-2026). Es el arreglo de Órdenes de magnitud, con el mismo código y por el mismo motivo; su decisión de ese día en `escalas/escalas-NOTAS.md` lo cuenta entero, también por qué el toque no se atiende en un `click` del visor, como hacía Hace cuánto hasta ese día. Tuvo dos pasos: primero se descartó el `click` y después se anuló en su origen. Con el dedo, el navegador manda un `click` detrás del toque, y si el toque acaba de abrir la ficha bajo el dedo, el `click` cae en ella. Aquí también hace falta tener las animaciones quitadas en el sistema. Con ellas no cayó ninguno: 37 fichas abiertas en una rejilla de 30 px en un móvil de 390 × 664, y 123 con el procesador frenado seis veces. Sin ellas, 62 de 255 en el móvil, 76 de 404 en una tableta de 1180 × 820 y 61 de 139 en un móvil apaisado de 844 × 390 (diez fichas en foco; cuatro en el apaisado). En el móvil vertical y en la tableta ninguno dio en un botón; en el apaisado, 3 dieron en «cerrar», y la ficha se abría y se cerraba sola. Con el primer paso se descartan todos y las fichas siguen abiertas, también en la versión inglesa (17 de 60 en el móvil). Lo demás queda como estaba, punto por punto contra la versión anterior: con ratón, 680 puntos a 1366 × 820 (64 fichas abiertas en las dos), y con el dedo, 286 puntos a 390 × 664 (41 en las dos); lo único distinto es el botón de azar. Y el margen junto a los botones no cambia: con un dedo de 16 px de radio que cae en el visor a menos de 8 px de uno de los siete controles, llega al control el 93 % de 459 toques tal como estaba y con el descarte, y ninguno con el `click` en el visor. Con el segundo paso, el visor anula en el `touchend` lo que el navegador mandaría detrás del toque que abre la ficha, como en las otras tres exposiciones (el porqué, en la decisión 16 de `tiempo/tiempo-NOTAS.md`); el descarte se queda, por si un navegador no hace caso. Se abren las mismas fichas y detrás de ninguna llega un `click`: 255 en el móvil, 139 en el apaisado, 404 en la tableta y 60 en la versión inglesa. Lo demás sigue igual punto por punto, salvo el botón de azar (con ratón, 680 puntos y 64 fichas en las dos versiones; con el dedo, 286 puntos y 41 fichas con las animaciones puestas, 42 con ellas quitadas), y el margen junto a los botones es el mismo, el 93 % de 459. `espectro-check.js` vigila que las dos cosas sigan en su sitio. Probado solo con dedos emulados en Chromium sin cabeza; faltan un dedo de verdad, Safari y Firefox.
- **Enlace con Por qué el cielo es azul** (21-12-2026). La ayuda gana un párrafo: por la ventana de la luz visible pasa casi todo, pero no todo, y la parte que el aire desvía es el color del cielo, que tiene su propia exposición. Va en la ayuda, detrás de lo que dice qué indica la lluvia, porque matiza eso mismo: esta exposición enseña hasta dónde llega cada frecuencia y no cuánta luz se queda por el camino. La dirección no está en el texto ni en la plantilla: la pone el ensamblado en el marcador `{{EXPO:cielo}}` (opción `vecinas: ['cielo']` del build), en el idioma de la página, y aquella enlaza de vuelta. Con el mismo cambio, la atmósfera de referencia que llevaba dentro `espectro-atm-gen.js` (U.S. Standard Atmosphere 1976) pasó a `base/base-atm.js`, porque la necesita también la otra: la herramienta la carga de allí y el tramo que calcula sale idéntico, cifra a cifra, como exige `espectro-check.js`.
- **El buscador iguala los espacios** (22-12-2026). Una cifra se teclea con un espacio normal y el texto de la ficha lleva uno sin salto: «20 200» no encontraba el GPS en ninguno de los dos idiomas. `norm` los iguala y la comprobación lo exige de todas las fichas.
- **Una cifra y su unidad no se separan** (22-12-2026). Hasta ese día, «1,420406 GHz» podía dejar «GHz» en el renglón de abajo, y «2,4661 × 10¹⁵ Hz», partirse por el «×». La base pone ahora espacios que no se parten (el porqué, en las decisiones de `escalas/escalas-NOTAS.md`), y entonces las cifras más largas no cabían en la ficha: a 320 px de ancho, «1,420406 GHz» se salía 57 px. Las que tienen un trozo de más de nueve caracteres llevan la clase `l`: 25 px de cuerpo, o el 6,1 % del ancho de la ventana si es menos. Con eso caben las de las 53 fichas en los dos idiomas, medidas a siete anchos entre 320 y 1280 px.
- **La lectura de abajo enseña siempre su unidad** (22-12-2026). En los móviles va en un solo renglón y se quedaba con la mitad del ancho. Una potencia de diez no cabía: «6,04 × 10²⁹ Hz» perdía «Hz» por el borde de la ventana a 320 y a 360 px, en quince fichas de 53. Lleva también la clase `l`, que baja el cuerpo al 4,4 % del ancho.
- **Un arrastre rápido ya no se come el toque siguiente** (23-12-2026). Es el arreglo de todas las exposiciones, y está en la base (`base/base-toque.js`; README, «Arrastres rápidos»). Aquí pasaba en el dibujo y, si el arrastre iba de lado, en la ficha y en los resultados del buscador, que por eso cambian `touch-action: pan-y` por `pan-x pan-y`; el porqué, en la decisión de ese día de `escalas/escalas-NOTAS.md`.
- **Se vuelve a abrir donde se dejó** (23-12-2026). La vista solo se guardaba en los fotogramas que movían algo, y como mucho cada 0,8 s: lo que se movía después del último guardado no se guardaba nunca. Con el dedo o con el ratón, que llevan la aguja sin suavizado, un arrastre corto acaba antes de esos 0,8 s, y la exposición se abría otra vez casi donde estaba antes de él: de 3,4 décadas de arrastre en un móvil faltaban 3. Con la rueda y las teclas el movimiento se suaviza y daba tiempo, salvo con las animaciones quitadas en el sistema. Ahora el bucle mira en todos los fotogramas si la vista ha cambiado desde la última vez que se guardó, y al salir o cambiar de pestaña, cuando ya no hay más fotogramas, se guarda en el momento (`pagehide` y `visibilitychange`). No se guarda en cada movimiento porque escribir en `localStorage` detiene la página, y un arrastre trae decenas por segundo. Medido con 56 gestos (dedo, ratón, rueda y teclado; con animaciones y sin ellas; dejándola quieta y saliendo enseguida): antes no volvía a su sitio en tres de cada cuatro (depende de en qué momento cayera el último guardado) y ahora vuelve en todos, también al recargar, al cambiar de idioma, al volver desde la portada y cuando el navegador cierra la pestaña que ha quedado detrás. Con una ficha abierta manda su enlace, como hasta ahora: se vuelve a la ficha. `espectro-check.js` hace correr el bucle con un reloj de mentira y la abre otra vez con lo guardado. Órdenes de magnitud guardaba igual y lleva el mismo arreglo. Las otras que recuerdan su estado lo guardan medio segundo después del último cambio, así que vuelven bien salvo si se sale antes de ese medio segundo.

## Qué es dato y qué es esquema

**Constantes y conversiones.** Exactas (c y h del SI de 2019). `espectro-check.js` las contrasta con cuatro valores conocidos.

**Perfil de la atmósfera**, por tramos:

| Tramo | Cómo se obtiene | Fiabilidad |
|---|---|---|
| Rayos gamma y X, hasta 1,24 nm (≥ 1 keV) | Calculado por `espectro-atm-gen.js`: coeficientes de atenuación del aire del NIST (Hubbell y Seltzer, 1 keV–20 MeV), límite de creación de pares por encima (7/9 de la inversa de la longitud de radiación, 36,62 g/cm²) y presión de la U.S. Standard Atmosphere 1976 | ±1 km respecto al cálculo (lo comprueba `espectro-check.js`; desviación máxima actual: 0,8 km). Entre 20 MeV y 1 GeV, medio kilómetro más por la interpolación |
| Rayos X blandos y ultravioleta extremo, 1,24–110 nm | Estimado con secciones eficaces típicas de N₂, O₂ y O (10⁻¹⁸–10⁻¹⁷ cm²) y las columnas de la termosfera | ±20 km; además sube y baja con el ciclo solar |
| Ultravioleta lejano y medio, 110–310 nm | Estimado con secciones eficaces del oxígeno (continuo y bandas de Schumann-Runge, Lyman-alfa) y del ozono (banda de Hartley) y con una columna de ozono media de unas 300 unidades Dobson | ±10 km. Reproduce los rasgos de la curva clásica: unos 100–115 km en el continuo del oxígeno, la rendija de Lyman-alfa hacia 75 km, el mínimo de 30 km cerca de 200 nm y el máximo del ozono hacia 45 km |
| Infrarrojo, submilimétricas y milimétricas | Esquema: posiciones de bandas y ventanas conocidas (1,4, 1,9, 2,7, 4,3, 6,3 y 15 µm; ventanas de 8–13 µm, 350, 450 y 850 µm; líneas de 183, 119 y 60 GHz) y altitudes orientativas | Las posiciones son buenas; las altitudes dependen de la humedad y de la resolución con que se mire. Coherente con dos datos contrastados: SOFIA, a 12,5 km, tenía un 80 % de transmisión media entre 20 µm y 1,3 mm, y ALMA observa a 5 km en las ventanas de 350 y 450 µm |
| Radio larga | Esquema: la ionosfera refleja por debajo de un corte que oscila entre unos 3 y 15 MHz | El perfil la lleva al techo del gráfico porque, vista desde fuera, se refleja tanto más arriba cuanto menor es la frecuencia |

No se dibuja la banda del ozono de 9,6 µm: su profundidad óptica ronda 1 y con este criterio queda en el límite.

**Rayos gamma de muy alta energía.** La altitud indica dónde empieza la cascada, no dónde acaba; por eso MAGIC y LHAASO «ven» desde el suelo lo que según el perfil no llega.

**Catálogo.** Revisión de noviembre de 2026. Contrastado con fuentes oficiales o primarias y corregido donde hacía falta:

| Ficha | Resultado | Fuente |
|---|---|---|
| Voyager 1 | Pasó de un día luz (c × 86 400 s = 25 902 millones de km) el 18 de noviembre de 2026, a las 2:16 de California (10:16 UTC). Recontrastado en diciembre de 2026, ya ocurrido: la distancia a la Tierra baja unos meses cada año, pero no vuelve a quedar por debajo (mínimo de 173,31 ua a finales de abril de 2027; un día luz son 173,14 ua) | Comunicado de NASA/JPL del 19 de noviembre de 2026; efemérides de JPL Horizons (distancia geocéntrica cada diez días hasta julio de 2027) |
| Yebes, 40 m | 2–90 GHz (antes ponía 116) y 980 m de altitud | Observatorio de Yebes, IGN |
| Fotón récord | 2,5 PeV, publicado en 2024 (antes 1,4 PeV, de 2021) | Colaboración LHAASO, IHEP |
| Hubble | 115 nm–1,7 µm con los instrumentos en servicio; unos 480 km de altura | STScI |
| Gran Telescopio Canarias | 0,36–2,5 µm con los instrumentos en servicio; 2 267 m | GRANTECAN |
| SOFIA | Telescopio de 2,7 m (2,5 útiles); instrumentos infrarrojos de 4,5 a 612 µm; 12–14 km | Centro científico de SOFIA (IPAC) |
| MAGIC | 30 GeV–100 TeV (antes 50 GeV–50 TeV); 2 200 m | Colaboración MAGIC, MPP |
| ALMA | 66 antenas, 35–950 GHz, unos 5 000 m (sin cambios) | ESO |
| Mensajes a submarinos | 76 Hz, en servicio de 1989 a 2004; un cuarto de hora por código de tres letras, dato que las fuentes dan como «según se contó» | Wikipedia («Project ELF»), que cita la hoja informativa de la Marina de EE. UU. |
| Radar meteorológico | Red de AEMET en banda C, a 5,6 GHz; comparte banda con el wifi de 5 GHz | Presentaciones de AEMET publicadas por el MITECO |
| Escáner de aeropuerto | Dos familias: 24–30 GHz y 70–80 GHz | Rohde & Schwarz y Microwave Journal |
| Telefonía móvil y TDT | Móvil de 700 MHz a 3,8 GHz más la banda de 26 GHz; TDT en 470–694 MHz | Ministerio y CNMC |
| Lyman-alfa | Corregido el texto: en los cuásares más remotos acaba en el infrarrojo, no en el visible | Cálculo directo con el desplazamiento al rojo |
| Globos estratosféricos | Intervalo desde 30 keV, coherente con el perfil calculado a 40 km | Cálculo propio |
| Radiografía | Una de tórax, 0,1 mSv: unos diez días de fondo natural (sin cambios en la cifra; el texto decía «unos días») | RadiologyInfo (ACR y RSNA) |
| Fermi | De unos 20 MeV a más de 300 GeV; todo el cielo cada tres horas (sin cambios) | NASA, centro científico de Fermi |
| James Webb | 0,6–28,3 µm, a 1,5 millones de km, por debajo de 50 K (sin cambios) | NASA y STScI |

El resto de las cifras (DCF77, GPS, línea del hidrógeno, fondo cósmico, sodio, H-alfa, candela, lámpara germicida, litografía, cobre K-alfa, tecnecio, aniquilación, cobalto, Planck, Chandra) son valores de referencia estables y están escritos de memoria, sin contrastar una a una en esta revisión. La ficha de los rayos X del cobre dice que la doble hélice se descubrió «con rayos X desviados por fibras de ADN»: es cierto, y a propósito no afirma qué tubo se usó, porque no lo he podido confirmar.

Caducan con el tiempo y habrá que tocarlas: la altura de Hubble, que baja cada año; el récord de LHAASO; las bandas de telefonía.

## Límites conocidos

- La banda visible ocupa un tercio de década: hay que acercar para separar sus fichas.
- No se muestran la ionosfera ni la capa de ozono como capas dibujadas, solo su efecto sobre el perfil.
- La lluvia cae igual en todas las frecuencias: indica hasta dónde llega cada una, no cuánta luz hay. La ayuda lo dice.
- La ficha describe la atmósfera en el centro del intervalo; en intervalos anchos (telefonía móvil, terahercios) hay de todo.
- No hay filtro por categoría ni comparador.
- Sin red se usa la tipografía del sistema y el reparto de rótulos cambia ligeramente.
- Los rótulos del dial son más largos o más cortos según el idioma, así que el reparto en filas no es el mismo en español que en inglés: en los dos se resuelve midiendo.
- La versión inglesa y el enlace de idioma están probados en Chromium sin cabeza (1366×820, 844×390, 390×780, 390×664, 375×548, 360×640 y 320×568), no en Firefox, Safari ni dispositivos reales. El inglés no lo ha revisado todavía el autor.

## Ideas pendientes

- Sustituir el esquema del infrarrojo por un perfil derivado de un modelo de transmisión línea a línea, ejecutado fuera y guardado como tabla de referencia, igual que `luna-ref.json`.
- Siglas de la UIT (VLF, LF, MF, HF, VHF, UHF, SHF, EHF) junto al nombre de la banda: cada una es una década exacta y el público de telecomunicaciones las espera.
- Modo «la Tierra emite»: invertir la lluvia para la radiación que sale (las ventanas son las mismas, y la de 8–13 micras es por donde se enfría el planeta).
- Curvas de cuerpo negro superpuestas con un deslizador de temperatura: del fondo cósmico al Sol y a un disco de acreción.
- Capas dibujadas (troposfera, ozono, ionosfera) y nubes, que cierran la ventana óptica pero no la de radio.
- Enlace profundo a una posición del dial, además de a una ficha.
- Más fichas en los huecos: entre 100 Hz y 50 kHz, el infrarrojo medio, los rayos X blandos y los rayos gamma por encima de 100 TeV.
- Zoom anclado al puntero en lugar de a la aguja.
