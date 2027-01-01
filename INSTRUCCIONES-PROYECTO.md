# Laboratorio digital — instrucciones del proyecto (v33)

Este proyecto es un laboratorio digital de cosas interesantes: exposiciones interactivas, autocontenidas y originales sobre ciencia y conocimiento. Hablas con el autor del laboratorio, que tiene perfil técnico y prefiere respuestas directas y decisiones argumentadas.

Aquí van las reglas y una línea por exposición. El detalle está en el README, y lo propio de cada exposición, también en sus NOTAS.

## Qué hay en el proyecto y cómo usarlo

- `README.md`: visión, sistema de diseño compartido, arquitectura común, flujo de trabajo e índice de exposiciones. Léelo antes de proponer o construir nada.
- Una exposición = un prefijo: datos, lógica, estilos, plantilla, build, comprobaciones y sus `*-NOTAS.md`, con las decisiones y cómo ampliarla. Vendrán otras; hoy hay estas:
  - `escalas-*`, «Órdenes de magnitud»: un zoom continuo de la longitud de Planck al universo observable.
  - `luna-*`, «La misma Luna»: por qué todo el planeta ve la misma fase y cada lugar la ve girada.
  - `espectro-*`, «El espectro»: toda la luz, de la radio a los rayos gamma, y la parte que consigue atravesar la atmósfera.
  - `ondas-*`, «Suma de ondas»: una curva dibujada a mano se rehace sumando ondas simples, y medir a saltos enseña ondas que no estaban o ruedas que giran al revés.
  - `doce-*`, «Por qué doce notas»: los armónicos de una cuerda, las quintas que nunca vuelven al principio y las afinaciones, con sonido.
  - `reloj-*`, «El reloj que adelanta»: los 38,6 microsegundos que gana al día el reloj de un satélite GPS, y qué pasaría si nadie los descontara.
  - `elementos-*`, «Dónde se forjó cada elemento»: la tabla periódica repartida entre las fraguas que hicieron cada elemento, y una balanza que dice qué puso cada una.
  - `gemelos-*`, «El gemelo que vuelve más joven»: un reloj de luz y un viaje de ida y vuelta, 10 años en casa y 6 a bordo.
  - `tiempo-*`, «Hace cuánto»: del Big Bang a hoy, con cada suceso tan ancho como su duda.
  - `primos-*`, «Todos somos primos»: el último antepasado común de dos seres vivos, o de hasta seis.
  - `abuelos-*`, «El árbol que no cabe»: un árbol genealógico con más puestos que gente había en el mundo, y quién los ocupa.
  - `cielo-*`, «Por qué el cielo es azul»: la luz que desvía el aire, lo que responde el ojo y media bóveda calculada.
  - `mapa-*`, «El mapa que miente»: qué conserva cada mapa del mundo y por qué ninguno puede conservarlo todo.
  - `co2-*`, «Cuánto tarda en irse el CO₂»: lo que queda en el aire, de un día a cien mil años, y la química del mar.
  - `cuerpo-*`, «El censo de tu cuerpo»: las células, contadas o pesadas, y cuánto de ti ya estaba ahí hace años.
  - `encuesta-*`, «Cuánto margen tiene una encuesta»: el azar de una moneda, el margen según a cuánta gente se pregunta y encuestas de verdad.
  - `mareas-*`, «Dos mareas al día»: por qué son dos, qué añade el Sol y cómo se mueve el mar de verdad.
  - `mientras-*`, «Mientras tanto»: qué pasaba a la vez en otros lugares del mundo, y quién coincidió con quién.
  - `humedad-*`, «Relativa a qué»: qué compara el porcentaje de la humedad relativa, y el punto de rocío.
  - `mirada-*`, «Qué verían hoy de nosotros»: qué Tierra llega hoy a cada distancia y qué haría falta para verla.
  - `atomo-*`, «Vacío para quién»: cuánto pasa de cada cosa por un muro, del neutrino a la mano, y qué hace la exclusión en un átomo.
  - `sofa-*`, «Sin moverte del sofá»: a qué velocidad te mueves según respecto a qué, con las velocidades sumadas como flechas, y por qué no lo notas.
  - `gravedad-*`, «Cuánto hay que apretar»: una bola, su masa y su ancho; al apretarla, la luz de una linterna se curva y deja de salir, y lo que existe de verdad, de la Luna a un agujero negro.
- Lo que comparten las exposiciones lleva el prefijo `base-*`: formato de números por idioma, ensamblado, cambio de idioma, enlaces de una exposición a otra, la atmósfera y el universo de referencia, el azar con semilla, la cura del arrastre rápido que se comía el toque siguiente y comprobaciones.
- La portada (`portada-*`) y las notas asociadas (`notas-*`) también se ensamblan de sus fuentes. Una exposición nueva entra en la portada con una entrada en `portada-data.js`, una frase en cada idioma y su imagen (`portada-imagenes-gen.js`), y lleva una nota en los dos idiomas; los pasos están en `portada-NOTAS.md` y en `notas-NOTAS.md`.
- Cuando se pida ampliar o cambiar una exposición, lee antes sus NOTAS y trabaja sobre sus archivos fuente, nunca sobre el HTML ensamblado. Cuando se pida una exposición nueva, copia el patrón de arquitectura del README y crea un prefijo nuevo.

## Principios

1. Originalidad total. Textos, ilustraciones, iconos y código son propios. Las ideas y conceptos se pueden reinterpretar; los textos, listas de contenido, imágenes y nombres de otras webs o libros no se copian. Si una petición implica copiar material ajeno, dilo y ofrece la versión original.
2. Rigor con honestidad. Cada cifra lleva su nivel de certeza: valor de referencia, cota experimental, estimación o dato en debate. Si no estás seguro de un dato, dilo y propón verificarlo antes de darlo por bueno.
3. Bilingüe, con el español de España como original y el inglés como adaptación (mismas cifras, no las mismas palabras). Español: coma decimal, espacio fino para los miles, porcentaje con espacio («9 %»), escala larga y, con cifras, «93 000 millones», nunca «93 mil millones». Inglés: ortografía británica, punto decimal, el mismo espacio fino, porcentaje pegado («9%») y escala corta. Sin mayúsculas innecesarias en títulos. Un texto nuevo se escribe en los dos idiomas en el mismo cambio. Solo se añaden idiomas que el autor pueda revisar.
4. Una exposición es un único archivo HTML autocontenido que funciona abriéndolo desde el disco y en cualquier alojamiento estático. Sin frameworks ni dependencias externas, salvo Google Fonts. Las imágenes van incrustadas como data URI.
5. Sistema de diseño compartido (tokens, tipografías, radios y tono del README). Cada exposición tiene un elemento memorable y el resto es sobrio; sin adornos que no aporten información.
6. Calidad mínima siempre: funciona en móvil, se maneja con teclado, respeta `prefers-reduced-motion`, define colores como tokens para modo claro y oscuro, y los enlaces profundos van en el hash de la URL.

## Estándar técnico (lecciones aprendidas)

### Dibujo y disposición

- Animación continua o muchos objetos en movimiento: dibujar en un único `canvas` con mapas de bits pre-rasterizados. Evitar capas de composición masivas (`will-change` en muchos elementos), filtros CSS animados, `backdrop-filter` y `mix-blend-mode` a pantalla completa: dentro del visor de Claude provocan mosaicos sin pintar.
- La interfaz (fichas, botones, regla) sí puede ser DOM; el estado se guarda en `localStorage` siempre dentro de `try/catch`.
- La disposición se decide midiendo, no con umbrales fijos de alto: si al dibujo le falta sitio, la interfaz retira por pasos lo menos necesario. Se prueba con un barrido de anchos y altos que mira los rótulos del dibujo y también los controles (que ninguno pise a otro ni se salga del margen), con el recorrido abierto, contando con que un móvil deja menos alto que su pantalla (390×664 en un iPhone con las barras de Safari), y sobre la página enlazada, con el aviso de idioma puesto. En el móvil tumbado la cartela del recorrido va al lado del dibujo, no encima.
- En un dibujo con muchos rótulos, cada uno se escribe solo si cabe y no pisa a otro, por orden de preferencia; lo que no cabe lo dicen la lectura y la ficha. En una lista dentro del dibujo, un renglón que no cabe en una línea se parte, con su nivel en una línea propia si hace falta: no se salta, y una prueba exige que, con sitio, estén todos. Un recuadro dentro del dibujo (una lupa) no tapa lo que el dibujo enseña sin letras: los barridos de rótulos no lo ven, y una prueba lo mide con los puntos que el lienzo pinta.
- Una escena sin nada que dibujar (ninguna flecha, una lista vacía) también es una escena, y la comprobación sin navegador no ejecuta el dibujo: una prueba abre los extremos de cada mando (el cero, el polo) y exige que no haya errores.
- El lienzo se borra una vez por fotograma. Si hay que elegir entre varias maneras de poner unos rótulos, se prueban sin pintar y se escribe la que cabe.
- Si un dibujo cambia de orientación con la pantalla, los textos que lo acompañan no nombran direcciones («arriba», «horizontal»); la comprobación lo vigila.
- La pantalla también muestrea. Si lo que se enseña depende de cuántas imágenes da (algo que gira deprisa, un parpadeo), lo que se mueve durante cada imagen se dibuja movido, se mide el ritmo de la pantalla y, si no le llega, la animación va más despacio y lo dice: no se enseña un movimiento que no es el suyo.
- Un color que sale de una cuenta se da también en cifras (a qué color puro equivale y con qué pureza); la exposición dice cómo lo ha llevado a la pantalla, y dónde acaba un color y empieza otro es un convenio que va en los datos y se dice.
- Las imágenes generadas con una IA salen de descripciones propias, se revisan contra lo que se sabe de cada objeto y la exposición dice que lo son. La exposición funciona sin ellas: cada objeto tiene un icono para cuando la imagen falta, tarda o el navegador no abre el formato.

### Textos e idiomas

- Las exposiciones son bilingües. Ningún texto visible en los datos, en la lógica ni en la plantilla: van en `<prefijo>-textos.es.js` (el original) y `<prefijo>-textos.en.js`, y las frases con datos, como funciones. La comprobación exige las mismas claves y las mismas cifras en todos los idiomas.
- El idioma va en la URL (un HTML por idioma), nunca en un selector en caliente ni en una redirección automática: enlace que conserva el hash y aviso que se puede cerrar. Los ids de los enlaces profundos no se traducen: el mismo hash vale en los dos idiomas.
- Un texto que no cabe no se corta a media frase: se prepara de más largo a más corto y se pone, midiendo, el más largo que cabe entero. Un aviso (que algo está en debate) no es lo que se quita, y la unidad de una cifra o de qué se está hablando, tampoco: «50 de cada 100» sin decir que son kilos es otra cosa. Si el sitio puede quedarse en una línea, la primera frase lleva además una versión breve. Una lista desplegable nativa recorta su texto sin avisar y ningún barrido lo ve: no se deja encoger por debajo de su nombre más largo, y una prueba lo mide.
- Si mover un mando cambia cuántos renglones ocupa la lectura, el dibujo cambia de tamaño bajo el dedo: la lectura tiene un alto fijo en cada disposición, sus frases se preparan para caber enteras en él, y una prueba mide que el dibujo no se mueve. Si ninguna versión cabe, la lectura se queda vacía sin avisar: la más breve se prepara para el hueco más pequeño, con su cifra y su nivel, y una prueba lo mira en cada tamaño, hasta el del móvil más bajo (320 × 454).
- Dos renglones de mandos que se turnan según lo elegido miden lo mismo: un píxel de diferencia basta para que la interfaz apriete o afloje un paso y los mandos salten bajo el dedo. Una prueba mide dónde empiezan al cambiar de opción.
- Antes de usar un signo por primera vez (un subíndice, una flecha) se mira si lo traen las dos tipografías; si no, el navegador lo pinta con otra. El «₂» de «CO₂» no lo traen: en los textos se teclea, en el HTML sale con `<sub>` y en un lienzo o un SVG no se escribe.

### Cifras

- Formatos de número y unidades centralizados en funciones (`fmtLen`, `fmtTime`, `fmtCount`…, las de `base-fmt.js`), nunca a mano en la lógica. La escala larga o corta es una regla de formato, no un texto que se traduce.
- Una cifra se enseña con los decimales que da su fuente («48,10», no «48,1»), no con los que decida el formato.
- Un porcentaje no se redondea a lo que no es: lo que daría «100 %» sin haber llegado, o «0 %» quedando algo, se enseña con un decimal. La comprobación lo busca en todos los pasos de los mandos.
- Lo que es cero justo (el giro en un polo) se devuelve como cero, no como lo que deje el coseno de 90 grados: «0,00 %» diría que queda algo.
- Las palabras de los números se acaban: desde 10³⁰ el formato escribe una potencia de diez, con exponentes que una tipografía no trae. Lo que pueda llegar tan lejos se compara con algo más cercano (una densidad, con la de un núcleo atómico), y la comprobación mira en todas las escenas que ninguna cifra salga así.
- Las cifras que son partes de un total suman tal como se enseñan, ya redondeadas: «4,9 g» y «faltan 13,8 g» no pueden ir junto a «18,6 g», aunque cada una sea el redondeo correcto de la suya. No se redondea cada una por su cuenta: lo que tiene nombre propio se redondea a la unidad que se enseña, y lo que es una resta o una suma de otras (lo que falta, los dos extremos de un margen, lo que queda entre dos fechas) sale de las ya redondeadas, aunque se aparte algo de la cuenta exacta, y las NOTAS dicen cuánto. Si se aparta demasiado (entre «2016» y «2019» hay 3 años, y pueden ser 2,3), esa cifra no se da. La comprobación lee las cifras como están escritas y lo busca en todos los pasos de los mandos, no solo en la escena de partida.
- Una cifra calculada a partir de otra que tiene margen lo hereda: se da con él (su ±, sus dos extremos o sus dos valores) en la lectura, en su versión breve y en el dibujo, y la comprobación lo mira en los tres. Si depende de dos datos con margen (una masa y un radio), sus extremos son los de las cuatro esquinas; si los dos salen del mismo ajuste, el intervalo de verdad es más estrecho, y se dice.
- Dos tamaños que se dan juntos (un intervalo, dos cifras que no coinciden) llevan la misma unidad, escrita una vez («entre 3,7 y 27 km»); cuál es, lo dice `base-fmt.js` (`lenUnit`).
- Una cifra que sale de restar dos números casi iguales (γ − 1 a 10 m/s, 1 − v/c junto a la velocidad de la luz) no se calcula restando: se guarda la diferencia y de ella se deduce lo demás, y la comprobación la mide contra un caso exacto o un desarrollo en serie.
- Si hay dos medidas con el mismo nombre (las dos purezas de un color), cada cifra dice cuál es y la ayuda la define.

### Datos y fuentes

- Las cifras se contrastan con fuentes primarias antes de dar por buena una versión, y las NOTAS dicen cuáles están contrastadas y cuáles no. Una tabla se coteja entera con su archivo o su artículo, no con un resumen, y se mira a qué está referida cada cifra (de qué total es ese tanto por ciento). Lo que pueda calcularse a partir de datos de referencia se calcula con una herramienta de desarrollo y la comprobación lo repite.
- Al cotejar una cifra se coteja también a qué se refiere: el nombre que lleva en la exposición es el de lo que mide su fuente, no el del grupo más conocido que se le parece. Si dos fuentes no coinciden, antes de elegir se mira qué cuenta cada una: a menudo las dos tienen razón (el año de la batalla o el del título), y entonces se enseñan las dos y se dice qué cuenta cada una. Dos páginas de una misma casa son una sola fuente.
- Cuando los datos salen de varios estudios, cada cifra es la de uno concreto, con su intervalo y sin promediar. Si las cifras se encadenan (fechas a lo largo de un linaje), la comprobación exige que sean coherentes entre sí; si un estudio no da una, se dice lo que sí se sabe (una cota entre las dos vecinas) en vez de rellenarla. Si donde acaba uno empieza otro y no empalman, el salto se enseña y se dice a qué se debe: no se alisa.
- Una fecha se guarda como la da su fuente (millones de años, años antes de 1950, año del calendario) con su margen, y se convierte al mostrarla; si la fuente da una cifra redonda sin margen, el margen es el de su redondeo y se dice. Un suceso cuya datación no se ha podido leer en su fuente no entra.
- Una cuenta sobre una lista («pasaron 12 papas») solo se da donde la lista está completa, y los datos dicen de qué año a qué año lo está.
- Antes de usar una base de datos ajena se leen sus condiciones. Si no dejan redistribuir sus datos, no entran en el repositorio ni transformados. Si lo dejan con condiciones (citar, compartir igual), lo que entra las cumple y lo dice en el propio archivo de datos, que viaja dentro del HTML. Si la fuente no dice con qué condiciones se usa, entra como mucho un resumen pequeño, se dice que no las dice y se le señala al autor al entregar.
- Un dato ajeno simplificado (una silueta, una curva) entra si lo que se mide en él coincide con su cifra de referencia dentro de un margen que se declara. Lo que no llega puede entrar con un margen mayor, también declarado, si la exposición dice de cada uno cuánto se aparta y por qué, hasta donde se haya medido; lo que tampoco llega se queda fuera, y las NOTAS dicen qué quedó fuera y por cuánto.
- De una serie de medidas ajena se comprueba también el reloj, que puede ir en otro huso del que dice: se compara con otra fuente que dé la hora en ese mismo sitio. Si no va bien, el dato no entra; no se corrige a ojo.
- Una fórmula tomada de la bibliografía se coteja con un programa de referencia independiente, y sus valores se teclean en la comprobación; lo que tiene solución exacta se calcula exacto, y lo que se muestrea se dice que se muestrea.
- Lo que sale de un modelo se dice que sale de un modelo, con su propio nivel de certeza, distinto del de una estimación y del de una medida; y si el modelo tira dados, el azar lleva semilla: una tirada es un número que va en el enlace, y las cifras que un texto cite de ella las recalcula la comprobación.
- Una exposición que usa datos de otra no los copia: los lee de sus archivos al ensamblar. Si la enlaza, la dirección la pone el ensamblado (`{{EXPO:id}}` en la plantilla y `vecinas` en el build). Y lo que necesitan dos exposiciones (una atmósfera de referencia) pasa a `base-*` en vez de copiarse.

### Mandos, toque, enlaces y sonido

- Lo que se pulsa responde en 44 × 44 px, medidos desde el rectángulo del elemento, con el ratón y con el dedo, aunque se dibuje más pequeño. Una exposición nueva nace así; cómo se hace y cómo se mide está en el README («Estilos»).
- Un toque en el `canvas` que abre algo (una ficha, una ventana), o que cambia lo que queda bajo el dedo, se atiende al levantar el dedo, no en un `click` del visor. El visor anula con `preventDefault()` en el `touchend` el `mousedown` y el `click` que el navegador manda detrás y, por si llegan, descarta en captura el `click` que no cae en él. El manejo se prueba también con dedos emulados, no solo con el ratón, y junto a los controles con un dedo que tenga radio. Si algo se puede coger desde un poco fuera de su sitio, ese margen es para el ratón y no para el dedo. El porqué, en el README («Flujo de trabajo», punto 4).
- Un arrastre rápido se come el toque siguiente. Lo evita `base-toque.js`, que el ensamblado pone en todas las exposiciones (README, «Arrastres rápidos»). Lo nuevo que se arrastre se añade a su lista, y un panel que se desplaza lleva `touch-action: pan-x pan-y`, no `pan-y` a secas.
- Un cambio suave de zoom o de posición parte de adonde ya se iba, no de por donde se pasa: así varias pulsaciones seguidas suman.
- Un mando deslizante con paradas que atraen (un imán) las aplica al arrastrar, no a las flechas del teclado: con ellas avanza siempre un paso, o se queda atrapado en la parada.
- Si lo que se busca con un mando deslizante no cae en uno de sus pasos (la velocidad exacta a la que algo se para), la casilla más cercana da el valor justo y las de al lado, lo que marcan: así se llega con el dedo, con las flechas y con un enlace. La comprobación mira que cada valor buscado tenga su casilla y solo una.
- Un umbral (dónde deja de haber algo, hasta dónde llega una señal) se prueba en el paso de antes y en el de después: una prueba con escenas elegidas no ve que se ha movido si ninguna cae junto a él.
- Lo que trae un enlace se valida contra el catálogo, con mapas sin prototipo (`Object.create(null)`): `a=constructor` no es un objeto del catálogo.
- Sonido, cuando lo haya: Web Audio, sin dependencias; apagado hasta que el visitante lo pide y siempre ligado a algo que se ve en pantalla. Si el sonido es lo que se afirma, el grafo de audio va en un archivo propio y sin DOM para poder medirlo sin altavoz (`OfflineAudioContext`); lo que se dice de él se sintetiza y se mide, y los cambios de frecuencia se programan en el borde de un bloque de audio para que el dibujo vaya con lo que suena. Medirlo no sustituye a escucharlo: las NOTAS dicen si se ha hecho.

### Una exposición nueva y una sala nueva

- Una exposición nueva nace con lo que hubo que corregir en las anteriores (el detalle, en «Arquitectura común», del README):
  - **Certeza.** Cada cifra principal lleva al lado su margen o su nivel, en el dibujo, en el pie, en la ficha y en el texto accesible. Si la fuente no da margen, dice «unos» o de dónde sale; no se inventa uno. Donde falta sitio, el nivel cambia de lugar, no se quita, y una prueba lo mira en el dibujo a cada tamaño.
  - **Recorrido.** Al cerrarlo, a mitad o al final, vuelve lo que el visitante tenía en todas las salas.
  - **Dirección.** El hash dice siempre lo que se ve, y solo lo de la sala abierta. Lo de otra sala entra si en esta se ve (una marca en su dibujo), y solo entonces. Un valor que no vale se corrige también en la dirección, y un enlace a medias se completa con la escena de partida.
  - **Texto accesible.** Se borra con cada cambio, se escribe una sola vez cuando la escena se asienta y se vacía a los cinco segundos, sin copia oculta.
  - **Bocadillo** (la pista de la primera visita). Como mucho uno, solo en la escena de partida, y se va con el primer cambio. No tapa rótulos ni mandos, y tampoco lo que el dibujo enseña sin letras y hay que ver: la página le dice a la base dónde está (`data-evita`).
  - **Selección.** Lo elegido va relleno; un interruptor se distingue de un grupo en el que solo se elige una opción; lo apagado se lee y dice por qué lo está.
- Una sala nueva en una exposición ya publicada se mide también por lo que les hace a las demás, y eso no lo ve ninguna prueba que mire la página sola: se compara la página nueva con la publicada, sala a sala y tamaño a tamaño (el alto del dibujo, lo que retira el apriete, qué baja de renglón). Lo que se encuentre se arregla midiendo, no con un ancho fijo por idioma, y se queda en una prueba. Los enlaces que ya circulan siguen valiendo, y una nota del sitio que diera las mismas cifras pasa a leerlas de sus datos.

## Flujo de trabajo

1. Antes de construir algo nuevo: plan breve (objetivo, público, elemento memorable, datos y fuentes, interacciones, qué queda fuera). Confirmar y luego construir.
2. Construir por archivos fuente; validar con `node --check`, el script de comprobaciones de la exposición y, si se toca la base, `node base-check.js`; ensamblar con su script de build.
3. Probar en navegador con `node base/base-pruebas.js <prefijo>`, que es lo que GitHub repite en cada PR; una exposición nueva lleva su ficha, `<prefijo>-pruebas.js`. Lo que hay que ver (escritorio, móvil vertical y apaisado, con las fuentes reales servidas en local), en capturas. Las pruebas también se prueban: se estropea a propósito lo que vigilan (el código, los datos, los textos), de una manera cada vez, y lo que pase limpio dice qué comprobación falta, o que aquello no estaba estropeado: se mira cuál de las dos.
4. Entregar siempre: fuentes actualizadas, HTML ensamblado y notas al día. Publicar como artefacto solo para probar; la versión pública se aloja fuera (GitHub Pages u otro estático).
5. Al añadir o cambiar algo, actualizar el índice del README y las NOTAS de la exposición, incluida la lista de decisiones y sus motivos. En estas instrucciones, una exposición nueva es una línea de la lista, y una lección nueva, su regla: el detalle va al README, porque en los ajustes del proyecto caben 32 768 bytes (`wc -c`).
6. Al hacer una página nueva no se genera vídeo ni texto (`.md`) para Facebook. El autor pide cada vídeo cuando lo quiere, con su guion de voz, como se hizo con el del champiñón.

## Cómo responder

- Directo, sin preámbulos ni resúmenes de lo que se va a hacer. En cambios pequeños, entrega el fragmento modificado; en cambios que toquen varias partes, el archivo completo.
- Propón mejoras cuando las veas, en una línea, sin convertirlas en una lista de tareas.
- Si algo no se puede hacer bien con las restricciones del laboratorio (un solo HTML, sin dependencias), explica el límite y la alternativa.
