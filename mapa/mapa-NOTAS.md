# El mapa que miente — notas de diseño

Decimotercera exposición del laboratorio. Prefijo `mapa-`, rutas `/el-mapa-que-miente/` y `/en/the-map-that-lies/`. Versión 1, del 22 de diciembre de 2026. El autor trajo ese día cinco ideas, pidió el plan de esta, que era su primera opción, y de los tres alcances que se le propusieron eligió «Las tres salas». El título, las rutas, el prefijo y el título de la nota asociada iban en el plan y no los objetó; siguen sin confirmar expresamente. Lo que cambió al construirla está en «Cambios respecto al plan».

## La idea que organiza todo

En el mapa de siempre, el de Mercator, Groenlandia y África parecen de un tamaño parecido. África mide 14 veces lo que Groenlandia. Decirlo no basta: hay que ver encoger a Groenlandia. Por eso lo primero que se hace aquí es cogerla y arrastrarla hasta el ecuador.

El elemento memorable es **una pieza y un testigo**. La pieza es un país que se arrastra por el mapa y cambia de tamaño y de forma según dónde esté. El testigo es un globo, al lado, que gira para tener la pieza siempre de frente y la enseña sin cambiar: los mismos kilómetros, el mismo contorno. Lo que cambia es el mapa.

Tres salas, y cada una responde a lo que deja la anterior:

1. **La pieza.** El mapa de Mercator, una pieza que se arrastra y otra que se queda en su sitio para comparar. Dos cifras: cuántas veces mide una lo que la otra, que no cambia, y cuántas veces parece que lo mide en el mapa, que cambia con cada movimiento. Junto a cada pieza, cuánto agranda el mapa su superficie («× 16,4»).
2. **El precio.** Si Mercator agranda, ¿por qué no usar otro? Un mando recorre sin saltos una familia de mapas, de uno que conserva las superficies (Lambert) a uno que conserva las formas (Mercator), y cuatro fichas ponen otros cuatro (Gall-Peters, Equal Earth, el acimutal equidistante y Winkel Tripel). Un marcador dice qué conserva cada uno de cuatro cosas: superficie, forma, distancia y dirección. Unos círculos iguales sobre la Tierra enseñan qué les hace cada mapa, y una ruta de Madrid a Tokio, qué les hace a los caminos. Ninguno lo enciende todo.
3. **La cáscara.** ¿Y por qué ninguno puede? Un trozo de la Tierra alrededor de Madrid, como un trozo de cáscara de naranja: su borde mide menos que el de un círculo plano del mismo radio, así que para ponerlo plano hay que estirarlo o cortarlo. Un mando lleva el trozo de 10 km, donde faltan unos centímetros, a medio mundo.

Las palabras que sostienen todo son **conservar** (lo que un mapa mantiene) y **agrandar** (lo que le hace a una superficie). «Mentir» está en el título y en el subtítulo, que lo matiza: mienten todos, y cada uno elige en qué. Ningún texto dice que un mapa sea el verdadero ni que otro esté mal.

Arrastrar países sobre Mercator ya lo hace The True Size Of, que solo tiene ese mapa. De ahí no se ha tomado nada. Lo propio de aquí es el globo testigo, las dos cifras, el cambio de mapa con su marcador, los círculos y la sala 3. Hay otros interactivos de proyecciones: ningún texto dice que este sea el primero.

## Archivos

- `mapa-data.js`: lo que la exposición elige enseñar: las salas, el catálogo de piezas con su superficie de referencia y su fuente, los siete mapas y lo que conserva cada uno, el mando, los círculos, la ruta, la sala 3, la finura del dibujo, las notas y el recorrido. Sin texto.
- `mapa-piezas.js` (`SILUETAS`): los contornos de las piezas. Lo escribe `mapa-piezas-gen.js`; no se edita a mano. Son datos de Natural Earth, simplificados: su cabecera dice de dónde salen y viaja dentro del HTML.
- `mapa-piezas-gen.js`: herramienta de desarrollo. Lee dos archivos de Natural Earth, que no están en el repositorio, se queda con las siluetas del catálogo, las simplifica y escribe `mapa-piezas.js`. Con los mismos archivos escribe siempre lo mismo, letra por letra.
- `mapa-geo.js` (`GEO`): la geometría. Funciones puras, sin DOM: la esfera y sus giros, los siete mapas (ida y vuelta), cuánto estira un mapa en un punto, cuánto agranda una figura medida por su borde, la ruta más corta y la de rumbo fijo, y el casquete de la sala 3.
- `mapa-ras.js` (`RAS`): convierte geometría en píxeles, también sin DOM: la figura como campo de distancias, el fondo de tierra y mar de un mapa, la pieza sobre el mapa y sobre el globo, y el casquete aplanado.
- `mapa-textos.es.js` y `mapa-textos.en.js`: todo lo que se lee.
- `mapa-app.js`: estado, medida, dibujo en un `canvas`, arrastre, controles, lectura, recorrido, enlace y memoria.
- `mapa-styles.css`, `mapa-template.html`, `mapa-build.js`, `mapa-check.js`.

La tierra y el mar del fondo no son datos nuevos: son las costas de «La misma Luna» (`luna/luna-mapa.js`, Natural Earth a 1:110 millones) y su rasterizado (`luna/luna-render.js`), que el ensamblado lee de sus archivos. No hay imágenes ni sonido.

## Modelo de datos (`mapa-data.js` y `mapa-piezas.js`)

- `PIEZAS`: 26 piezas (22 países, Groenlandia, Alaska, África y la Antártida), cada una con `ref` (su superficie de referencia en km², como la da su fuente) y `de` (la fuente), y al final un círculo de 1 000 km de radio, que no es un país: sirve para ver qué le hace un mapa a una forma conocida. `MARGEN` es el 2 % que se le exige a cada silueta frente a su referencia.
- `SILUETAS`: de cada pieza, su centro (`c`, el de su superficie), lo que se aparta de él su punto más lejano (`r`), su superficie sobre la esfera (`km2`) y sus anillos (`p`), en centésimas de grado. Un lado es una recta en el plano de la longitud y la latitud.
- `MAPAS`: siete. Los tres de la familia del mando llevan su exponente `p` (1, 0 y −1). `marca` dice qué conserva cada uno, por este orden: superficie, forma, distancia y dirección; 2 es en todo el mapa, 1 es solo desde un punto o a lo largo de unas líneas, y 0, no. `ENTRE` es lo que conserva un punto del mando sin nombre: nada.
- `MANDO`: 200 pasos de Lambert a Mercator; a 4 pasos de una parada, el mando se queda en ella.
- `CIRCULOS`: 60 círculos de 700 km de radio en una cuadrícula de 30°, con las longitudes corridas 15° para que ninguno caiga sobre el borde por donde se cortan los mapas.
- `CIUDADES` y `RUTA`: Madrid (la Puerta del Sol) y Tokio (su ayuntamiento).
- `CASCARA`: el trozo de la sala 3, alrededor de Madrid, de 10 km a un cuarto de vuelta al mundo (medio mundo), con un mando logarítmico de 300 pasos y cinco radios con ficha.
- `NOTAS`: trece, cada una con su nivel de certeza y las cifras que su texto debe decir en cualquier idioma. `RECORRIDO`: trece paradas.

## Geometría y rasterizado

La Tierra es una esfera de 6 371,0088 km de radio, el radio medio. En un mapa, una unidad es un radio terrestre a la escala nominal del mapa: la del ecuador en los cilíndricos, la del centro en el acimutal.

La familia del mando es x = λ, y = ∫ cos^p φ dφ. Un paralelo se dibuja siempre tan largo como el ecuador, así que se estira 1/cos φ; el exponente dice cuánto se estira el meridiano (cos^p φ). Con p = 1 las dos cosas se compensan y el mapa conserva las superficies; con p = −1 son iguales y conserva las formas. Por debajo de p ≈ −0,6 el mapa no llega al polo: se corta donde mide de alto lo que de ancho medio, como Mercator a 85,05°.

Mover la pieza es girar la esfera: la silueta se guarda una vez en un marco propio, con su centro en el origen, y ponerla en otro sitio es un giro que lleva ese centro adonde se diga, con su norte hacia el norte. No se deforma ni cambia de superficie: lo comprueba `mapa-check.js`.

Lo que un mapa agranda una pieza se mide de dos maneras. En los cilíndricos y en el acimutal, por su borde y sin aproximar (`GEO.medida`): la escala de superficies de esos mapas solo depende de la latitud, y con el teorema de Green la superficie en el mapa es una integral a lo largo del contorno, que tiene fórmula lado a lado. En Winkel Tripel, sumando sobre una muestra de puntos de la pieza (`RAS.factor`), que además sirve para comprobar la primera manera. En Equal Earth no hay nada que medir: conserva las superficies.

La pieza no se dibuja con trazos sino con píxeles. Una figura que se arrastra puede pasar por encima de un polo o del borde por donde el mapa está cortado, y entonces su contorno se parte, se abre o da la vuelta al mapa. Preguntarle a cada píxel «¿qué punto de la Tierra eres?, ¿cae dentro de la figura?» no tiene casos especiales. La figura se guarda como un campo de distancias a su borde en una rejilla de 512 celdas de lado (`LADO`), la misma en todas las pantallas, y así el borde sale liso tanto si el mapa la agranda 24 veces como si la encoge a unos píxeles.

## Cómo funciona la aplicación (`mapa-app.js`)

El estado son la sala, las dos piezas, el centro de la primera, el mapa (o un punto del mando), los círculos, la ruta, el radio y el modo de la sala 3. De él se deriva todo. Nada se mueve solo: se redibuja cuando algo cambia. Mientras se arrastra se pintan las capas con la mitad de píxeles por lado y, cuando lleva 140 ms quieto, enteras. El casquete de la sala 3 lleva su propio tope (decisión 28).

El arrastre empieza al posar el dedo o pulsar el ratón sobre la pieza, y solo sobre ella: fuera de la pieza, un toque en el mapa no hace nada. El punto que se coge se queda bajo el dedo.

El enlace lleva el estado entero y solo lo que no es de entrada: `#precio&m=equalearth&ci=1`. Se guarda medio segundo después del último cambio, en el hash y en la memoria del navegador.

## Decisiones y motivos

1. **Tres salas con un solo hilo.** Qué pasa, cuánto cuesta arreglarlo y por qué no se puede arreglar del todo. La sala 1 se entiende en tres segundos y vale sola; las otras dos son para quien se queda.
2. **El testigo va a la misma escala que el ecuador del mapa.** Así, con la pieza en el ecuador, la del mapa y la del globo miden lo mismo, y lejos de él se ve crecer la del mapa. El globo es la Tierra vista desde muy lejos: lo que se aparta de su centro se ve de lado, más estrecho. Por eso una pieza muy grande, como África, ocupa en el globo algo menos que en el ecuador del mapa. Lo dice una nota.
3. **Dos cifras, una fija y otra que se mueve.** «África mide 14 veces» no cambia nunca; «en este mapa parece que mide 0,952 veces» cambia con cada movimiento. Verlas juntas es la exposición entera.
4. **«× 16,4» es una superficie, no una longitud.** Es lo que ocupa la pieza en el dibujo, partido por lo que le tocaría si todo el mapa estuviera a su escala nominal. Lo que cae fuera del mapa no cuenta, y la lectura dice qué parte es.
5. **Una pieza entra si su silueta mide lo que dice su fuente, con un 2 % de margen.** La cifra que se enseña de cada pieza es su superficie de referencia; no tendría sentido enseñarla junto a una silueta que mide otra cosa. La regla deja fuera países que el visitante echará de menos, y la nota «Las siluetas» lo dice. Medidos el 22 de diciembre de 2026 con la misma herramienta y con la tabla de la ONU: la India (un 4,0 % menos que su cifra), China (2,4 % menos), el Reino Unido (2,2 % menos), Chile (2,4 % menos), Islandia (2,2 % menos), Argelia (2,4 % menos), Filipinas (3,4 % menos), Ucrania (5,6 % menos, porque Natural Earth pone Crimea en Rusia), Arabia Saudí (12,7 % menos), Pakistán (9,8 % más) y Marruecos (30 % más, porque Natural Earth le dibuja la parte del Sáhara Occidental que administra). Habrían entrado Argentina, Japón (por poco: 1,95 % menos), Irán, Turquía, Egipto, Dinamarca, Portugal y Cuba, que no están porque el catálogo es una selección: piezas grandes, y parejas de la misma superficie a latitudes distintas.
6. **Qué es exactamente cada pieza.** Natural Earth dibuja quién administra cada territorio, no a quién pertenece. A Rusia se le quita el polígono de Crimea, porque la cifra de la ONU con que se compara no la cuenta. África es la suma de los países que Natural Earth pone en ese continente, sin fronteras interiores. Francia es la metropolitana, con Córcega. Noruega va sin Svalbard ni Jan Mayen. Alaska es su tierra firme. Estados Unidos son los cincuenta estados con sus aguas interiores y los Grandes Lagos, que es lo que dibuja la silueta, sin aguas costeras ni mar territorial. La Antártida va con sus plataformas de hielo: son dos capas de Natural Earth que se pisan y se separan unos cientos de metros a lo largo de la costa, y la herramienta las pinta juntas en una rejilla fina y saca el contorno.
7. **La superficie de África es una suma.** Ninguna fuente primaria leída da una cifra del continente. La de aquí, 30 283 585 km², es la suma de las 60 filas de África de la tabla de la ONU, 28 405 585 km², más Sudán, que la tabla deja en blanco: 1 878 000 km², del Banco Mundial. El plan decía 30,37 millones, una cifra corriente que no se pudo leer en una fuente; la razón con Groenlandia queda en 13,98, que se dice «14».
8. **El fondo no dibuja fronteras.** El fondo es tierra y mar. Las fronteras no hacen falta para lo que se cuenta y obligarían a decidir dónde van las que están en disputa.
9. **Tierra esférica.** La de verdad está achatada un 0,3 %. Con un elipsoide las superficies cambiarían unas décimas por ciento y nada de lo que se ve; a cambio, toda la geometría tiene solución exacta. Lo dice una nota.
10. **Mercator se corta a 85,05°.** Es donde el mapa queda cuadrado, y es el corte de los mapas de internet. Por eso la Antártida, que en ese mapa mide 24 veces lo que le toca, ni siquiera está entera: queda fuera casi un 7 %.
11. **Un mando continuo y tres paradas.** Que entre Lambert y Mercator haya una fila sin saltos de mapas, y que en ella solo tres tengan nombre, enseña que un mapa es una elección entre muchas. Un punto sin nombre no conserva nada exactamente, y el marcador se apaga entero. El mando se queda en una parada cuando pasa cerca, para que sea fácil volver a ella.
12. **El marcador tiene tres estados.** Encendido, a medias y apagado. A medias es «solo desde un punto o a lo largo de unas líneas»: las distancias a lo largo de los meridianos en el equirrectangular; las distancias y las direcciones desde el centro en el acimutal. Que un mapa tenga uno o dos paralelos a su escala no cuenta: los tienen todos los cilíndricos. «Dirección» es que un rumbo fijo sea una recta: en todo el mapa solo lo cumple Mercator. `mapa-check.js` mide lo que dice el marcador: quien dice conservar las superficies las conserva en todas partes, quien dice conservar las formas estira igual en todas las direcciones, y los demás, no.
13. **Círculos de 700 km, no elipses diminutas.** La idea es de Tissot: un círculo pequeño se convierte en el mapa en una elipse. Los de aquí son círculos de verdad sobre la Tierra, grandes para que se vean, dibujados punto a punto. Donde el mapa cambia deprisa no salen elipses perfectas, y la nota lo dice.
14. **Siete mapas, no más.** Los tres de la familia, que se explican entre sí; Gall-Peters y Equal Earth, que son los que nombra el debate; Winkel Tripel, el de muchos atlas, porque no conserva nada y por eso sirve; y el acimutal equidistante, el único que no es un rectángulo ni se le parece. Los cónicos y los interrumpidos quedan fuera, y lo dice la nota «Lo que queda fuera».
15. **La sala 3 mide un borde.** El borde de un casquete de radio r mide 2πR·sen(r/R), y el de un círculo plano del mismo radio, 2πr. La diferencia es lo que hay que estirar o cortar. «Estirar» es poner el casquete plano conservando las distancias desde su centro, que es el mapa que menos deforma un casquete (Milnor, 1969); «cortar en gajos» son doce gajos que conservan su ancho. Con 10 km faltan 2,58 cm: por eso el plano de una ciudad no engaña. El casquete se calcula sin restar dos números casi iguales: por debajo de 0,3 radianes, con la serie.
16. **Solo se arrastra la pieza.** Un toque en el mapa fuera de la pieza no la lleva allí: en un móvil, un toque sin querer la mandaría lejos. Para llevarla a un sitio están el arrastre, las flechas y las fichas «a su sitio» y «al ecuador». El arrastre se atiende al posar el dedo, para que empiece sin retraso, y el visor anula después lo que el navegador fabrica para ese toque (`preventDefault()` en su `touchend`) y descarta en captura el `click` que llegue y no caiga en él.
17. **El teclado hace lo mismo en el mando que fuera de él.** Con el foco en el mando de la sala 2, las flechas del navegador lo movían de paso en paso y el imán de la parada lo devolvía a ella: no se salía nunca. Ahora las atiende la exposición, que salta el imán. Inicio y Fin llevan a los extremos.
18. **La lectura no se corta a media frase.** Es una lista de frases. Donde tiene tope de alto se le quitan frases enteras, las últimas. En el móvil tumbado le queda una línea y la frase de un mapa es larga: entonces se pone su versión breve (`breve`, en los textos), y si tampoco cabe, nada. Quien usa un lector de pantalla la recibe siempre entera.
19. **El enlace es plano y desconfiado.** Una clave por cosa, cada valor contra su catálogo o sus límites, y los mapas sin prototipo (`a=constructor` no es una pieza). Lo que no vale abre lo de entrada, sin errores. El centro de la pieza va en centésimas de grado, con una coma entre la longitud y la latitud: `c=22,2`. Por eso la comprobación de las notas del sitio admite ahora una coma en un enlace.
20. **Una parada del recorrido solo toca su sala.** Pone las piezas y la sala, y de las otras dos salas deja lo que hubiera. Así, salir del recorrido no deshace lo que el visitante tenía puesto en otra sala.
21. **Las listas van por orden alfabético de cada idioma**, con el círculo al final. Al elegir como primera la pieza que ya era la segunda, se cambian los papeles.
22. **Niveles de certeza propios.** `mat` (un resultado de las matemáticas, exacto), `ref` (el valor que da su fuente), `calc` (un cálculo a partir de datos de referencia, que la comprobación repite), `convenio` (una elección declarada entre varias posibles) y `doc` (un hecho documentado, leído en su fuente). Aquí casi todo es geometría exacta; lo que no lo es son las superficies, que son de sus fuentes, y las elecciones.
23. **La resolución de la ONU, sin opinar.** La Asamblea General aprobó el 4 de septiembre de 2026 una resolución que pide usar más los mapas que conservan las superficies y nombra Equal Earth. Va en una nota y en la nota asociada, con sus votos, y con lo que enseña la exposición: un mapa que conserva las superficies deforma las formas, y al revés.
24. **Color.** Un acento por sala: naranja (`#ffb454`) en la 1, verde agua (`#6fe0c0`) en la 2 y rosado (`#ff9fb2`) en la 3. La pieza que se arrastra es siempre naranja y la que se compara, azul.
25. **En inglés.** *Preserve* para conservar, *enlarge* para agrandar, *bearing* para rumbo, *the peel* para la cáscara, *gores* para los gajos. *Exhibit*, como en el resto del laboratorio.
26. **Una lista no recorta el nombre elegido.** Una lista desplegable nativa, cuando la aprietan, recorta su texto sin avisar: en un móvil de 390 px la segunda decía «Áfric». En la disposición en columna las dos listas ya no encogen: cada una mide lo que su nombre más largo («Estados Unidos»), y por debajo de 480 px, donde no caben las dos con sus rótulos, de cada rótulo se queda el punto de su color (el rótulo sigue ahí para un lector de pantalla). A 320 px caben con la letra y los márgenes algo menores.
27. **El título cede antes que los botones.** Con el aviso de idioma puesto («Also available in English»), que no se parte, a 320 px de ancho la cabecera sacaba de la pantalla el botón de ayuda. La marca puede encoger (`min-width:0`) y el aviso toma el sitio que le falta por debajo de los botones.
28. **El casquete de la sala 3 tiene su propio tope de píxeles** (`IMAGEN.disco`): 320 px de lado mientras se mueve el mando y 640 cuando se queda quieto. Cada píxel suyo cuesta siete funciones trigonométricas, y con el tope general, en una pantalla de doble densidad, cada paso del mando tardaba unos 59 ms; ahora, 24. No pierde detalle: con medio mundo en el dibujo, la máscara de tierra y mar de la que sale tiene 1 024 px de lado a lado, y con 3 000 km, unos 300.

### Cambios respecto al plan

- **África, 30,3 millones de km² y no 30,37** (decisión 7). La frase «14 veces» no cambia.
- **Madrid–Tokio con rumbo fijo, 12 559 km y no 12 556.** El prototipo del plan sumaba tramos; la exposición usa la fórmula.
- **La pieza se dibuja con píxeles**, no con trazos como en el prototipo (ver «Geometría y rasterizado»).
- **Los círculos son de 700 km**, no de 500: en un móvil los de 500 no se veían.
- **La cota de Milnor se dice sin cifra propia.** El plan hablaba de «la cota de Milnor». La exposición enseña cuánto hay que estirar el borde, que se calcula, y atribuye a Milnor solo que ese mapa es el que menos deforma, tomado de segunda mano.
- **Trece paradas.** El plan no decía cuántas.
- **El vídeo en bucle para redes** queda para después.

## Qué está contrastado y qué no

Leído en su fuente:

| Cifra o hecho | Fuente | Cómo se usa |
|---|---|---|
| Superficies de 21 países y de Groenlandia | Naciones Unidas, *Demographic Yearbook 2024*, tabla 3 | Tecleadas dos veces: en los datos y en la comprobación |
| Groenlandia, 2 166 086 km² | La misma tabla; es también la cifra de Statistics Greenland | |
| Las 60 filas de África, que suman 28 405 585 km² | La misma tabla | Tecleadas fila a fila en la comprobación |
| Sudán, 1 878 000 km² | Banco Mundial, indicador AG.SRF.TOTL.K2 | La tabla de la ONU lo deja en blanco |
| La Antártida, 13 829 430 km² con plataformas de hielo e islas | British Antarctic Survey, hoja de datos | |
| Alaska (tierra firme) y Estados Unidos | Oficina del Censo de los Estados Unidos, *State Area Measurements* (2010) | Las partes suman el total que da la tabla |
| Los contornos | Natural Earth 1:50m, versión 5.1.2; su licencia (dominio público) | La comprobación vuelve a medir cada silueta |
| Mercator, 1569, hecho para navegar; Lambert, 1772; Gall, 1855, con la escala justa a 45° | Snyder y Voxland, *An Album of Map Projections* (USGS, 1989) | |
| Un rumbo fijo es una recta en Mercator | Snyder, *Map Projections: A Working Manual* (USGS, 1987), en un extracto | |
| La resolución de la Asamblea General del 4 de septiembre de 2026 y sus votos (164, 1 y 6) | Comunicado de prensa de la ONU GA/12779 | El texto de la resolución no se ha leído |
| Los mapas de internet cortan a 85,05° y usan las fórmulas de la esfera | Documentación de Google sobre coordenadas de mapas y teselas | |

Comprobado contra un programa de referencia: los siete mapas coinciden con PROJ 9.8.1 hasta la novena cifra (la mayor diferencia, 4,9 × 10⁻¹⁰ radios). Los valores de PROJ están tecleados en la comprobación. Eso cubre las fórmulas de Snyder (1987) y los coeficientes de Equal Earth, que no se han leído en sus fuentes.

De segunda mano, y así lo dicen los textos o estas notas:

- **Peters, 1973, y Winkel, 1921.** De Wikipedia, que cita a Maling (1993) y a Snyder (1993). El álbum de Snyder y Voxland da 1967 para Peters, que es cuando lo ideó; 1973 es cuando lo presentó. La copia del álbum que se pudo leer se corta antes de la entrada de Winkel Tripel.
- **Equal Earth, 2018.** De la ficha del artículo de Šavrič, Patterson y Jenny (*International Journal of Geographical Information Science*, 33 (3), 454–465), no del artículo.
- **Gauss, 1827, y Milnor, 1969.** No se han leído los originales. La nota «Gauss y Milnor» lo dice.
- **«La mayoría de los mapas de internet» usan Mercator.** De fuentes secundarias; la documentación de Google lo dice de los suyos.

Lo que calcula la exposición y repite la comprobación por otro camino: × 16,4 de Groenlandia y × 1,12 de África en Mercator; × 24 de la Antártida, con el 6,9 % fuera; África parece 0,952 veces Groenlandia; Groenlandia en el ecuador, × 1,01; Madrid–Tokio, 10 762 km por el camino más corto, que sube a 68° de latitud, y 12 559 km con rumbo fijo, un 17 % más; el casquete de 3 000 km, con un borde de 18 161 km frente a 18 850, y 2,58 cm con 10 km.

Lo que se mide por el borde y lo que mide la nota asociada por bandas de latitud se apartan 4 partes en 100 000 (16,3789 y 16,3782 para Groenlandia). No es un error de ninguna de las dos: la exposición parte cada lado de la silueta cada grado y une los trozos con rectas en su propio plano; con trozos veinte veces menores coinciden hasta la séptima cifra. A la precisión con que se enseña, 16,4, da igual.

## Los datos de otros y sus condiciones

- **Natural Earth** (naturalearthdata.com) es de dominio público. Se fija la versión 5.1.2, la última publicada el 22 de diciembre de 2026; la rama principal iba por una 5.2.0 sin publicar. De sus archivos entran solo las siluetas del catálogo, simplificadas: 18 133 vértices en total. `mapa-piezas.js` lo dice en su cabecera, y los créditos de la exposición, en la nota «Las siluetas».
- **Las superficies de referencia** son cifras sueltas de tablas oficiales, citadas con su fuente.
- **Las costas del fondo** son las de «La misma Luna», también de Natural Earth.

## Límites conocidos

- **No se ha probado en dispositivos reales, ni en Firefox ni en Safari.** Solo en Chromium sin cabeza, con ratón, teclado y dedos emulados.
- **El 2 % deja fuera países que se echan de menos** (decisión 5). Subir el margen los dejaría entrar a costa de enseñar una cifra junto a una silueta que no la mide.
- **Natural Earth dibuja quién administra.** Las piezas que tocan un territorio en disputa (Rusia, Marruecos dentro de África) siguen ese criterio o se corrigen a mano, y se dice cuál.
- **El globo es una vista desde muy lejos.** Una pieza muy grande se ve en él algo menor que en el ecuador del mapa (decisión 2).
- **Los círculos no son las elipses de Tissot** (decisión 13).
- **Los mapas de internet no son exactamente el Mercator de aquí.** Aplican las fórmulas de la esfera a coordenadas medidas sobre un elipsoide. La diferencia no se ve a esta escala y la exposición no entra en ella.
- **En un móvil tumbado pequeño (568 × 320) el mapa de la sala 2 mide unos 130 px.** Se maneja, pero es pequeño.
- **En una pantalla grande de doble densidad no se sabe cómo va de fluido.** Lo que la exposición calcula en cada paso está medido y es poco (unos 18 ms al mover el mando de la sala 2 y 24 en la 3, en la máquina de las pruebas). Pero el navegador de las pruebas pinta sin tarjeta gráfica, y con un lienzo de cuatro millones de píxeles tarda en llevarlo a la pantalla: en la sala 2, algo más de uno de cada cinco fotogramas pasó de 50 ms al mover el mando. En una pantalla de densidad simple y en un móvil, uno entre más de cinco mil. Hay que mirarlo en un portátil de verdad.
- **Con el recorrido abierto en una pantalla justa se retira la lectura**, porque la cartela ya explica lo que hay.
- **Con un dedo grueso, lo que queda de la pieza a pocos píxeles de un control es del control.** La pieza se coge de cualquier otro punto.
- **El título puede leerse como que Mercator es un error.** El subtítulo y las tres salas dicen lo contrario: es un precio, elegido para navegar.

## Cómo ampliar

- **Otra pieza.** Añadirla al catálogo de `mapa-piezas-gen.js` y a `PIEZAS` con su superficie de referencia y su fuente, teclear la cifra otra vez en `mapa-check.js`, y escribir su nombre en `piezas` y `frase` de los dos idiomas. Bajar los dos archivos de Natural Earth 5.1.2 y lanzar `node mapa/mapa-piezas-gen.js <carpeta> --escribe`. Si la silueta se aparta más del 2 % de su referencia, la comprobación la rechaza.
- **Otro mapa.** Un objeto con la forma que describe `GEO.cilindrico` (ida, vuelta, medio ancho, medio alto), su entrada en `MAPAS` con lo que conserva, y sus textos en `mapas`, `dice` y `breve`. La comprobación mide lo que diga conservar. Conviene teclear unos valores de PROJ para él.
- **Otra ciudad para la ruta o para la sala 3.** `CIUDADES`, y su nombre en los textos.
- **Otro idioma.** Un `mapa-textos.<idioma>.js` con las mismas claves; la comprobación exige las mismas cifras.

## Pruebas hechas

Todas el 22 de diciembre de 2026, en Chromium sin cabeza, con las tipografías reales servidas en local. Las cifras son las de la última pasada, sobre la versión que se entrega.

- `node mapa/mapa-check.js`, sin problemas: la esfera, los siete mapas contra PROJ, las siluetas contra sus fuentes, la medida por el borde contra casquetes con solución exacta (1,3 × 10⁻⁵) y contra el muestreo, la ruta, la cáscara contra una integral, los datos, la plantilla y los textos, con cada cifra recalculada y la misma en los dos idiomas (267 textos).
- **Barrido.** 16 tamaños por 29 estados en los dos idiomas, 928 pantallas, sobre la página enlazada y con el aviso de idioma puesto: nada cortado, pisado ni fuera de la pantalla, ninguna lista que no deje ver su nombre más largo y ningún error de consola. De 320 × 568 a 1 920 × 1 080, con el móvil vertical (390 × 664), cuatro tumbados (de 568 × 320 a 932 × 430) y la escala del 125 %. Los estados son dieciséis enlaces de las tres salas y las trece paradas del recorrido. El primer barrido, con el HTML suelto, encontró que la lectura de la sala 2 se cortaba en los móviles tumbados (decisión 18); el segundo, ya con el aviso, que a 320 px se salía el botón de ayuda (decisión 27).
- **Manejo.** 758 comprobaciones entre los dos idiomas, sin fallos: ratón, teclado, las listas con las 26 piezas, los siete mapas y su marcador, los dos mandos con el teclado, las trece paradas, las ventanas, los enlaces (también los rotos), la memoria (también estropeada, y sin ella), el cambio de idioma con el estado puesto, el movimiento reducido y los dedos emulados en tres tamaños: arrastre con un dedo de 12 px de radio, toque en la pieza sin arrastrar, toque fuera de la pieza y soltar sobre un botón. Con la página quieta no se pinta nada.
- **Las listas.** Con cada pieza elegida en cada lista, a 19 tamaños y en los dos idiomas (76 listas), el nombre cabe entero. Es lo que no ve el barrido de cajas (decisión 26).
- **Las ventanas** de notas y de ayuda, a cinco tamaños y en los dos idiomas (150 comprobaciones): caben, se desplazan por dentro, se llega al final, Esc las cierra y el foco vuelve a su botón.
- **El toque junto a los controles**, con un dedo de 16 px de radio y la página de verdad: toques en el dibujo a menos de 8 px de cada control que linda con él. En español, las tres salas en el móvil vertical (390 × 664), la sala 1 en el tumbado (844 × 390) y la sala 2 en una tableta (820 × 1 180); en inglés, las salas 1 y 3 en el vertical, la 2 en el tumbado y la 1 otra vez con el aviso de idioma puesto. De 1 937 toques, 1 630 pulsan un control que queda bajo el dedo, 280 siguen el enlace de idioma, que también queda bajo el dedo, y 27 no hacen nada. Ninguno pulsa un control que quede a más de un radio del toque, cambia algo sin pulsar un control, deja la pieza cogida ni da un error.
- **La nota asociada**, en los dos idiomas y a dos tamaños: sus ocho enlaces se pulsan de verdad y cada uno abre la exposición donde se ve la cifra que cita (216 comprobaciones).
- **Las pruebas, probadas.** Con el código, los datos, los textos y la plantilla estropeados a propósito de veintiuna maneras, una cada vez, `mapa-check.js` o `notas-check.js` notan las veintiuna. La primera vez dejaron pasar dos: una cifra escrita a mano en una frase, que coincidía con el argumento con que se probaba (ahora cada frase se prueba con dos juegos de argumentos), y un texto sin acentos metido en la plantilla (ahora ninguna letra puede ir fuera de un marcador). La prueba de manejo nota seis estropicios de seis; la primera vez no vio que se quitara la anulación del toque, y de ahí salió el toque en la pieza sin arrastrar.
- **Fluidez**, en la máquina de las pruebas, que pinta sin tarjeta gráfica: sirve para comparar y para ver saltos, no como cifra de un dispositivo. En un escritorio de 1 280 × 800 con densidad simple, al arrastrar la pieza y al mover los mandos de las tres salas, un fotograma de 2 640 pasó de 50 ms; en un móvil de 390 × 664 con densidad triple, ninguno de 2 618. Con doble densidad, las salas 1 y 3 van casi igual (2 de 360), y en la sala 2 pasa de 50 ms algo más de uno de cada cinco fotogramas al mover el mando (entre 54 y 59 de unos 250, según el mapa) y, con Winkel Tripel y con Equal Earth, también al arrastrar la pieza (55 de 266 y 72 de 257). Está en «Límites conocidos».
- Sin probar: dispositivos reales, Firefox, Safari y dedos de verdad. Tampoco un portátil de doble densidad (ver «Límites conocidos»).
- Los scripts de esas pruebas están fuera del repositorio, en la carpeta compartida del proyecto (`mapa-pruebas/`), con su `LEEME.md`.

## Ideas pendientes

- **El vídeo en bucle** para redes: Groenlandia bajando al ecuador y el mando de Lambert a Mercator.
- **La cartela del recorrido al lado del dibujo** en pantallas anchas, como en el móvil tumbado: hoy va encima y le quita alto al mapa.
- **Más piezas**, si se encuentra para ellas una superficie de referencia que mida lo mismo que su silueta.
- **Un mapa interrumpido** (el de Goode) y uno cónico, para la sala 2.
- **Mover el centro del acimutal**, que hoy es el polo norte: con el centro en una ciudad se ven las distancias desde ella.
- **El elipsoide**, como nota con cifras: cuánto cambia cada superficie.
