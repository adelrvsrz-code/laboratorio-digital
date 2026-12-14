# Órdenes de magnitud — guía de imágenes y prompts

Guía con la que se generaron con una IA de imagen las ilustraciones que sustituyen a parte de los iconos de la exposición. Dice qué objetos merecen imagen y cuáles no, fija un estilo común, da un prompt por imagen y explica en qué formato generarlas e incrustarlas. Las imágenes están ya en la exposición: «La integración» dice qué se hizo de lo que aquí se proponía y qué salió distinto.

- **106 objetos, 69 imágenes.** 48 tienen un aspecto que se puede fotografiar (grupo A); 21 admiten una imagen que es un modelo o una reconstrucción, y conviene decirlo (grupo B); 37 se quedan como están (grupo C).
- **Los prompts** están en inglés, completos y listos para pegar: en este documento («Los prompts») y en [`escalas-imagenes-prompts.csv`](escalas-imagenes-prompts.csv), con las columnas `id,nombre,prompt`.
- **Formato.** Se generan en PNG, cuadradas y de 1024 px de lado o algo más, sobre un fondo liso casi negro. Se incrustan a 512 px, con transparencia.
- **Peso.** La exposición pesaba 142 KB (44 KB por la red). Con las 63 imágenes de los diez primeros lotes en AVIF, el formato que eligió el autor, pesaba 1,65 MB (1,2 MB por la red, veintisiete veces más); con las 69 de ahora y los iconos que se dibujan con datos, 1,81 MB (1,26 MB por la red). Van al final del documento y la exposición arranca sin esperarlas: ver «La integración».
- **Piloto.** El autor generó cuatro con ChatGPT y se revisaron el 12 de diciembre de 2026. El estilo, el fondo y el recorte funcionan; la torre Eiffel salió ancha y la nebulosa de Orión con una estrella de menos, y a las dos se les ha corregido el prompt. Está en «Lo que enseñó el piloto».
- **Lote 2.** Nueve más, de un óvulo a un balón, revisadas el mismo día. Valen ocho; el tardígrado salió con cinco patas por lado, diez en vez de ocho, y se repitió en el lote 3. Salieron con más volumen que las del piloto, y el autor eligió seguir con ese aire: los bloques de estilo lo piden ya así. Está en «Lo que enseñó el lote 2».
- **Lote 3.** Once más, revisadas el mismo día: el tardígrado y el gato, repetidos, y nueve de una persona a la estación espacial. Valen diez, con el aire del lote 2. La secuoya salió con el tronco el doble de grueso de la cuenta y se repitió en el lote 4, con el grosor en cifras. Está en «Lo que enseñó el lote 3».
- **Lote 4.** Nueve más, revisadas el mismo día: la secuoya, repetida, y ocho lunas y planetas, de Plutón a Júpiter. Valen los ocho discos. La secuoya salió ya con sus proporciones, pero con el tronco asomando roto por encima de la copa, y se repite solo por la punta. Los discos pesan más de lo previsto. Está en «Lo que enseñó el lote 4».
- **Lote 5.** Nueve más, revisadas el mismo día: la secuoya y la torre Eiffel, repetidas, y siete de geografía y mundos pequeños, de la Gran Pirámide a Ceres. Valen siete, con la secuoya, que sale bien a la tercera, y la torre, ya en formato vertical. El Monte Olimpo, visto desde arriba, no se lee como un volcán, y el Everest salió cortado a plomo por los lados: los dos se repiten con el prompt cambiado. Con este lote, WebP se pasa del tope de peso propuesto y AVIF no. Está en «Lo que enseñó el lote 5».
- **Lote 6.** Nueve más, revisadas el mismo día: el Monte Olimpo y el Everest, repetidos, y siete de vida microscópica, de un coronavirus a un cabello. Es el primer lote de cosas que nadie ha visto con sus ojos, y cada imagen se ha comparado con lo que se ha medido del objeto. Valen cinco: el Monte Olimpo, ya en oblicuo, el bacteriófago, la mitocondria, el glóbulo rojo y el polen. El cabello parece un tronco y se repite. El Everest salió el doble de ancho que su cuadro y se repite otra vez. El coronavirus y la bacteria sirven como modelo, pero se repiten para ajustarlos a lo medido: él lleva más espículas, y más cortas, y ella, los flagelos y las fimbrias mucho más cortos, que es lo que le extrañó al autor al compararla con otras imágenes. Está en «Lo que enseñó el lote 6».
- **Lote 7.** Diez más, revisadas el mismo día: el cabello, el coronavirus, la bacteria y el Everest, repetidos, y seis de átomos y moléculas, del ADN a un rinovirus. El Everest llegó aparte, después de las otras nueve. Valen ocho. El cabello ya es un pelo, la bacteria lleva los flagelos largos y en un haz, y el Everest es por fin una sola pirámide: más ancha de lo pedido, pero cabe en su sitio. El ADN salió estirado y se encoge en vertical al incrustarlo, hasta la proporción medida. El rinovirus enseña siete vértices donde un icosaedro enseña seis, y se repite. El coronavirus se repite otra vez, y será el tercer intento: lleva las espículas que se han contado, pero las de la cara que mira al espectador apuntan hacia lo alto de la imagen en vez de hacia fuera, y dos nacen del mismo punto. Lo vio el autor: la primera revisión lo había dado por bueno. Las cuentas que se piden salen; las proporciones, no. Con las que valen, WebP queda en la raya del tope de peso y AVIF lo cumple con margen. Está en «Lo que enseñó el lote 7».
- **Lote 8.** Nueve más, revisadas el 13 de diciembre: el coronavirus y el rinovirus, repetidos, y los siete objetos difusos, de la nebulosa del Cangrejo al universo observable. Valen ocho. El coronavirus sale bien a la tercera: todas las espículas apuntan hacia fuera, la del centro se ve de punta y cada una tiene su pie, aunque siguen cortas. El rinovirus enseña sus seis estrellas. La nebulosa de Orión se repite: la nube salió bien, pero sus cuatro estrellas son cuatro puntos idénticos en las esquinas de un cuadrado perfecto. Lo vio el autor. Una cuenta que se pide sale, pero puede salir dibujada como una figura regular. Los objetos difusos pesan casi el doble de lo que se contaba: con ellos WebP se pasa por poco del tope de peso, y AVIF lo cumple. Está en «Lo que enseñó el lote 8».
- **Lote 9.** Ocho más, revisadas el 13 de diciembre: la nebulosa de Orión, repetida, y las siete estrellas, del Sol a Stephenson 2-18. La nebulosa sale bien a la tercera: sus cuatro estrellas son distintas y están descolocadas, más o menos como las del Trapecio de verdad. Valen también el Sol, Sirio, Rigel, Betelgeuse y Stephenson 2-18. Arturo y Aldebarán sirven como están, pero se repiten en un lote 10: se les pidió un moteado tenue y grueso, salió bien visible, y las simulaciones de convección dan para una gigante así un grano cuatro o cinco veces más fino. Se propuso repetirlas y el autor lo eligió ese mismo día. Con este lote están medidas las 69 imágenes, y WebP entra ya, por poco, en el tope de peso propuesto. Está en «Lo que enseñó el lote 9».
- **Lote 10.** Dos más, revisadas el mismo día: Arturo y Aldebarán, repetidas. Valen las dos, y con ellas valían las 63 que se habían propuesto: la serie estaba completa. Llevan un grano fino y parejo por todo el disco, sin manchas, que es lo que se pedía. Es el mismo grano del Sol, en torno al 1,3 % del diámetro: «very fine» y «fine» dieron el mismo. A Arturo le queda algo fino para lo que estiman las simulaciones, y a Aldebarán, entre dos y cuatro veces fino; la ficha lo dirá. Pesan el doble que las del lote 9, y WebP sigue dentro del tope de peso propuesto, con menos margen. Está en «Lo que enseñó el lote 10».
- **Lote 11.** Betelgeuse y Stephenson 2-18, repetidas el 13 de diciembre. En el sitio se veían desenfocadas: el prompt pedía «a soft, slightly fuzzy edge» y el generador desenfocó la imagen entera. Con «a sharp edge» salieron nítidas a la primera. Está en «Lo que enseñaron los lotes 11 y 12».
- **Lote 12.** Siete objetos que seguían con icono, revisados el mismo día. Valen cinco: el píxel, los dos agujeros negros y, ajustadas al contorno de verdad al incrustarlas, la península ibérica y Manhattan. El campo de fútbol salió estrecho y se dibuja por código. La nube de Oort salió hueca, que es lo que pedía el prompt y no lo que dicen los modelos, y se repitió en el lote 13. Está en «Lo que enseñaron los lotes 11 y 12».
- **Lote 13.** La nube de Oort, repetida el 14 de diciembre con el prompt corregido. Vale: una esfera de motas más poblada hacia el centro, con el contorno a la vista y el Sol en medio. Se queda corta frente a los modelos, y la ficha lo dice. Está en «Lo que enseñó el lote 13».

## Cómo dibuja la exposición un icono

Lo que sigue sale de `escalas-app.js` y `escalas-icons.js`, y es lo que condiciona las imágenes.

- **El cuadro es el tamaño.** Cada icono se dibuja en un cuadro de 100 × 100 unidades, y el cuadro entero representa el tamaño `s` del catálogo: una ballena de 27 m ocupa los 100 de ancho. Con una imagen pasa lo mismo: lo que mide el catálogo (la longitud, la altura, el diámetro) tiene que ir de borde a borde. Un generador no encuadra con esa precisión, así que se le pide el objeto entero con un margen parejo y el recorte exacto se hace después. Cada prompt va acompañado de qué dimensión es el cuadro.
- **Lo que sobresale es adorno.** Los anillos de Saturno o las fibras de un bacteriófago se salen del cuadro y no cuentan para la escala. La exposición deja un margen del 60 % a cada lado para dibujarlos.
- **El fondo es casi negro**: `#070b1c` (`#05081a` en el tema oscuro), con estrellas y las esquinas algo más oscuras. Lo oscuro desaparece: el gato gris del icono actual apenas se distingue. De ahí salen dos reglas de estilo: nada en el objeto tan oscuro como el fondo, y un filo de luz en el lado de sombra.
- **El resplandor lo pone el código.** El objeto en foco lleva detrás un halo del color de su categoría. Las imágenes no deben traer el suyo: se sumaría al otro y además impediría recortarlas.
- **Un mismo dibujo se ve a tamaños muy distintos:**

| Dónde | Lado del cuadro del objeto |
|---|---|
| En foco, en una ventana de escritorio de 1920 × 947 | 398 px (605 físicos en una pantalla de alta densidad) |
| En foco, en un móvil de 390 × 664 | 437 px físicos |
| En foco, en una tableta de 810 × 1080 | 907 px físicos |
| Al lado de otro más pequeño que está en foco | hasta 1,2 veces el alto de la ventana; más allá se vuelve una silueta tenue |
| Tope del rasterizado | 931 px (mapas de 2048 px para las 220 unidades que se dibujan) |
| Comparador | hasta 200 px |
| Ficha | 72 px |
| Lista del buscador | 30 px |
| Por debajo de 11 px | un punto de color; el icono no se dibuja |

Dos consecuencias: generar por encima de 1024 px no se aprovecha, y cada imagen tiene que reconocerse también a 30 px.

## Qué generar y qué no

La regla es la del laboratorio: nada finge ser lo que no es. Una imagen generada tiene aspecto de cosa vista, así que solo vale donde hay algo que ver.

| Grupo | Qué es | Cuántos |
|---|---|---|
| **A** | Tiene un aspecto que se puede fotografiar, con una cámara, un telescopio o un microscopio. | 48 |
| **B** | La imagen es un modelo, una reconstrucción o una imagen de concepto. Se puede generar, sabiendo lo que es. | 21 |
| **C** | No tiene aspecto, o lo que cuenta es una geometría exacta. Se queda como está. | 37 |

Dos fronteras ayudan a decidir:

- **Por debajo de unos 200 nanómetros no hay color.** Es más o menos la mitad de la longitud de onda de la luz violeta, y el límite de un microscopio óptico corriente: de algo más pequeño la luz no enseña la forma. Un virus, una proteína o el ADN se conocen por microscopía electrónica y por difracción de rayos X, que dan la forma pero no el color. Por eso todo lo que lleva imagen entre el ADN y el bacteriófago está en el grupo B: la forma es real y el color es convención. Las micrografías electrónicas de una bacteria o de un grano de polen, que están en el grupo A, también se colorean después.
- **Hay cosas que solo existen como mapa.** La Vía Láctea vista desde fuera, el universo observable como esfera o un tiranosaurio vivo no los ha fotografiado nadie, pero se pueden dibujar a partir de lo que se ha medido (grupo B). Una nube de Oort o un supercúmulo, ni eso (grupo C).

| Reino | Con referente real (A) | Modelo o reconstrucción (B) | Se queda (C) |
|---|---|---|---|
| Mundo cuántico | — | — | Longitud de Planck, Cuerda (hipotética), Quark, Electrón |
| Núcleos atómicos | — | — | Protón, Núcleo de carbono, Núcleo de uranio, Radiación gamma |
| Átomos y moléculas | — | Hélice de ADN, Hemoglobina, Anticuerpo, Transistor de un chip, Ribosoma, Rinovirus | Rayos X, Átomo de hidrógeno, Molécula de agua, Átomo de cesio, Fulereno C₆₀, Molécula de glucosa |
| Vida microscópica | Bacteria E. coli, Glóbulo rojo, Grano de polen, Píxel de un móvil, Cabello humano | Coronavirus, Bacteriófago, Mitocondria | Luz ultravioleta, Luz visible |
| Escala humana | Óvulo humano, Ácaro del polvo, Tardígrado, Grano de arena, Hormiga, Grano de arroz, Pelota de tenis, Teléfono móvil, Balón de fútbol, Gato doméstico, Ser humano, Coche, Elefante africano, Ballena azul, Airbus A380, Secuoya gigante, Estatua de la Libertad, Estación Espacial Internacional | Tiranosaurio rex | Moneda de 1 euro, Microondas, Onda de radio FM, Campo de fútbol |
| Geografía y mundos pequeños | Gran Pirámide de Guiza, Torre Eiffel, Asteroide Bennu, Burj Khalifa, Monte Everest, Isla de Manhattan, Fobos, Monte Olimpo (Marte), Ceres, Península ibérica | — | Onda de radio AM, Fosa de las Marianas, Gran Barrera de Coral |
| Lunas y planetas | Plutón, Luna, Mercurio, Ganímedes, Marte, Tierra, Neptuno, Saturno, Júpiter | — | Distancia Tierra–Luna |
| Estrellas | Sol | Sirio A, Sagitario A*, Arturo, Aldebarán, Rigel, Betelgeuse, Stephenson 2-18, M87* | Unidad astronómica, Sistema solar, Un día luz, Heliosfera |
| Vecindario estelar | Nebulosa del Cangrejo, Nebulosa de Orión | Nube de Oort | Un año luz, Distancia a Próxima Centauri, Burbuja Local |
| Galaxias | Gran Nube de Magallanes, Galaxia de Andrómeda | Vía Láctea | Brazo de Orión, Distancia a Andrómeda |
| Cosmos | Cúmulo de Virgo | Universo observable | Grupo Local, Vacío de Bootes, Supercúmulo de Laniakea, Gran Muralla de Hércules-Corona Boreal |

Para planetas, lunas y asteroides hay otra vía, que no propongo pero dejo apuntada: las fotografías de las sondas, que en general son de uso libre (sin contrastar caso por caso). Darían la geografía exacta, a cambio de romper la unidad de estilo y de dejar de ser ilustraciones propias.

Las siete estrellas son el caso dudoso. El Sol tiene retrato y de Betelgeuse hay imágenes borrosas; de las otras cinco no hay ninguna, y su icono actual ya dice lo que se sabe de ellas: tamaño y color. Las seis van en el grupo B por si el Sol nuevo las deja en evidencia, con una textura casi lisa para no inventar. Si no desentonan, lo mejor es no tocarlas. El lote 9 trajo las siete, y con el Sol nuevo al lado los iconos de las otras seis desentonan: se propone usar las siete imágenes, con el resplandor de ahora dibujado debajo y con lo que cada una tiene de supuesto dicho en su ficha (ver «Lo que enseñó el lote 9»). Arturo y Aldebarán se repitieron en el lote 10, con un grano fino en vez del moteado grueso (ver «Lo que enseñó el lote 10»).

## Guía de estilo

1. **Ilustración con volumen.** Formas limpias y redondeadas, sombreado suave y continuo, brillos discretos y poco detalle. Sin contorno, sin caricatura, sin grano fotográfico y sin desenfoque. Es el aire con el que ChatGPT dibujó el lote 2, y el que el autor eligió el 12 de diciembre de 2026 para toda la serie. Hasta ese día esta regla pedía una ilustración semiplana, que es el lenguaje de los iconos actuales, que seguirán al lado en 37 objetos; el generador no la daba de forma estable, y las imágenes con volumen no pesan más (ver «Lo que enseñó el lote 2»). El piloto y el lote 2 se generaron con el bloque de estilo anterior.
2. **Colores naturales, luminosos y algo saturados.** El objeto lleva su color (el elefante es gris, Marte es naranja), no el de su categoría: de eso ya se ocupan el halo y las etiquetas. La excepción es la figura humana, que sigue en ámbar.
3. **Nada tan oscuro como el fondo.** Los tonos más oscuros son colores profundos y saturados, nunca negro. Los cuerpos que de verdad son casi negros (Bennu, Fobos, Ceres) se aclaran a grises medios, que es lo que hacen las fotos de las sondas al exponer.
4. **Luz desde arriba a la izquierda**, como en las esferas actuales, y un filo de luz fría en el lado de sombra para que la silueta no se funda con el fondo. Los cuerpos con luz propia (el Sol, las estrellas) no llevan ni sombra ni filo.
5. **Un solo objeto, entero y centrado**, con un margen parejo de alrededor del 8 %. Ni suelo, ni sombra arrojada, ni reflejo, ni paisaje.
6. **Animales y vehículos, de perfil y mirando a la derecha**, que es el sentido en que crece la estantería. Edificios y figuras, de frente. Planetas y lunas, como disco completo y nunca en fase.
7. **Sin texto ni marcas.** Ni letras, ni cifras, ni flechas, ni logotipos, ni marcas de agua. Los rótulos los pone la exposición, y en dos idiomas.
8. **Legible en pequeño.** Si a 30 px no se sabe qué es, sobra detalle.
9. **Proporciones reales.** Sin agrandar cabezas ni acortar colas: lo que se enseña está a escala. Donde la silueta es estrecha, el prompt da la proporción en cifras, porque el generador tiende a ensancharla.
10. **Original.** Los prompts describen cada objeto a partir de lo que se sabe de él. No nombran artistas, estudios ni películas, ni piden «el estilo de» nadie.

## El prompt

Cada prompt tiene cinco partes, en este orden: el objeto, la composición, el estilo, el fondo y las exclusiones. El objeto va primero porque es lo único que cambia de verdad. Lo demás son bloques fijos, con tres variantes de estilo y de fondo:

Composición (igual en todas):

```text
Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture.
```

Composición en formato vertical, donde el generador lo admite (Torre Eiffel, Burj Khalifa, Isla de Manhattan):

```text
Composition: one single subject, complete and uncropped, centred in a tall portrait frame, with an empty margin of about 8% of the frame height above and below it; nothing else in the picture.
```

Composición en formato horizontal, donde el generador lo admite (Saturno):

```text
Composition: one single subject, complete and uncropped, centred in a wide landscape frame, with an empty margin of about 8% of the frame width to its left and to its right; nothing else in the picture.
```

Estilo S: objeto opaco, iluminado desde fuera (51 imágenes):

```text
Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.
```

Estilo E: cuerpo con luz propia, el Sol y las estrellas (8):

```text
Style: clean three-dimensional illustration for a science exhibition: a smooth rounded form with soft gradient shading and simplified detail; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours. The body shines with its own light: no shadow side and no highlights from an outside lamp. Level of detail: still recognisable when shrunk to a 32-pixel icon.
```

Estilo D: objeto difuso y luminoso, nebulosas y galaxias (10):

```text
Style: clean, semi-flat astronomical illustration for a science exhibition, with soft luminous shapes and smooth gradients rather than photographic detail; no photographic noise, no lens flare, no diffraction spikes on stars. Bright, slightly saturated colours. Level of detail: still recognisable when shrunk to a 32-pixel icon.
```

Fondo S:

```text
Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection.
```

Fondo E:

```text
Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust or reflection.
```

Fondo D:

```text
Background: pure black (#000000) filling the whole frame; the subject's light fades smoothly to black well before the edges of the frame, with no background stars, no other objects and no vignette.
```

Exclusiones (igual en todas):

```text
No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

Los bloques son idénticos en todas las imágenes de su variante, así que se pueden cambiar de una vez en el CSV con buscar y reemplazar.

### Según el generador

- **Con conversación** (ChatGPT, Gemini y parecidos). Se puede pegar el prompt entero cada vez, o dar los bloques comunes una sola vez al empezar («every image in this conversation must follow these rules») y después solo el primer párrafo de cada prompt. Lo segundo es más cómodo, pero el estilo se va soltando en las conversaciones largas: mejor una conversación por reino.
- **ChatGPT.** El prompt entero y, delante, una línea para que genere sin preguntar ni adornar: `Create a new, separate image. Square format (1:1). Follow the description below literally: add nothing that it does not mention, and do not ask me anything first.` El formato se puede elegir también en su menú. Donde la ficha pide otro formato, `Square format (1:1).` se cambia por `Tall portrait format (vertical).` o por `Wide landscape format (horizontal).`, y el bloque de composición, por el de ese formato. La imagen se baja con el botón de descarga, no con una captura de pantalla. Es el generador del piloto y de los lotes 2 a 8: devuelve PNG de 1254 × 1254 px en cuadrado, de 1774 × 887 en horizontal y de 1024 × 1536 en vertical, y a cada archivo le pone un nombre que describe la imagen. El aire de la serie lo consigue el párrafo de estilo: el lote 3 se hizo sin adjuntar nada y mantuvo el del lote 2. Si una imagen cambia de aire, se pide otra vez adjuntando una ya dada por buena y, delante del prompt, la línea `The attached picture is a style reference only. Match its kind of rendering, its lighting and its level of detail in the image described below. Do not draw its subject, do not edit it and do not reuse its colours.` Ese remedio está sin probar.
- **Midjourney.** El prompt entero y, al final, `--ar 1:1 --raw --no text, letters, watermark, logo, border, frame`. Para atar el estilo a una imagen de referencia, `--sref <URL>`; su peso se regula con `--sw`, de 0 a 1000, 100 por defecto.
- **Con prompt negativo aparte** (Stable Diffusion, Flux en algunas interfaces). Los «no…» del prompt pasan al campo negativo: `text, letters, numbers, labels, watermark, signature, logo, border, frame, outline, cartoon, film grain, depth of field, vignette, floor, cast shadow, reflection, background stars`.
- **Transparencia.** No conviene pedir «fondo transparente» en el prompt: casi todos los generadores pintan entonces un damero o un fondo blanco. En una comparativa de 26 modelos, tres devolvían un canal alfa y solo uno lo bastante limpio para recortar; los otros 23 pintaban el fondo. Hay opciones expresas (ChatGPT dice en su ayuda que sigue la instrucción de dejar el fondo transparente; la API de OpenAI admite `background: "transparent"`, en vista previa para `gpt-image-2`; según TechSpot, el 9 de diciembre de 2026, Nano Banana 3 de Google devuelve PNG transparentes), pero cambian de un mes a otro. Por eso los prompts piden un fondo liso y el recorte se hace después, igual para todas.

## Formato y tamaño

### Lo que se genera

- **Cuadrado, de 1024 px de lado o algo más.** Es lo que dan casi todos los generadores (ChatGPT, 1254). Más no se aprovecha: la exposición nunca dibuja el cuadro de un objeto a más de 931 px. Tres ganan con otro formato cuando el generador lo admite. Saturno, en horizontal, porque el cuadro es el globo y los anillos mandan en el ancho. Y las dos torres, en vertical, porque en un marco cuadrado el generador tiende a ensancharlas; esto último es una sospecha: en el piloto la torre Eiffel salió ancha en un marco cuadrado, y en vertical no se ha probado.
- **PNG.** Si el generador solo da JPEG o WebP, a la máxima calidad: la compresión ensucia el fondo liso y complica el recorte.
- **Fondo, el que pide el prompt.** Azul casi negro `#070b1c` en los objetos opacos; negro puro en nebulosas y galaxias. No hace falta que el color salga exacto, y en el piloto no salió (`#020517`, `#05081d`, `#050818`): basta con que sea liso, porque el recorte toma como fondo el color del marco de cada imagen.
- **Sin retocar.** Ni recortar, ni quitar el fondo, ni reescalar. El recorte lo hace una herramienta, igual para todas, y necesita el margen y el fondo tal como salen.
- **Nombre: `<id>.png`**, con el `id` del catálogo: `gato.png`, `nube-magallanes.png`. Vale también el nombre que pone el generador si describe la imagen, como hace ChatGPT («Saturno entre anillos dorados.png»): se renombran al recibirlas.

### Por qué fondo liso y no verde croma

El truco habitual es generar sobre verde y quitarlo. Aquí es mejor el color del propio sitio: lo que quede en el borde después de recortar será del color sobre el que se va a ver la imagen, y no se nota; un filo verde sobre azul casi negro sí. Para que el recorte funcione, el contorno del objeto no puede ser tan oscuro como el fondo, que es la regla 3 de la guía de estilo; lo oscuro de dentro no estorba, porque solo es fondo lo que está unido al exterior de la imagen. En los objetos difusos el fondo es negro puro y la transparencia sale del brillo: lo negro es transparente. En el piloto funcionó en las cuatro imágenes, con la celosía de la torre incluida.

### Lo que se incrusta

- La imagen recortada al objeto, con la dimensión que mide el catálogo ajustada al cuadro.
- **512 px en la dimensión que mide el catálogo**, que es el lado del cuadro. Cubre el foco sin ampliar en un escritorio corriente (398 px) y en los móviles (437). En una pantalla de alta densidad se amplía 1,2 veces, y en una tableta grande o en el vecino que se sale de la pantalla, hasta 1,8: en una ilustración de sombreado suave se tolera.
- Casi siempre esa dimensión es el lado mayor de la imagen recortada. En las que sobresalen del cuadro (el ADN y el cabello, más altos que anchos; el óvulo, por su corona; Saturno, por los anillos) la imagen incrustada mide más de 512 px, hasta donde dé el original: en un marco cuadrado, el globo de Saturno no pasa de unos 380 px.
- **El formato, AVIF de calidad 50.** Lo eligió el autor el 13 de diciembre de 2026 entre dos, medidos los dos (ver «Cuánto pesa»). El otro era WebP de calidad 75 con el canal alfa comprimido con pérdida (`alpha_quality` 70), que abren todos los navegadores desde 2020 (de memoria). AVIF pesa un 27 % menos con una fidelidad parecida, y lo abren Chrome desde 2020, Safari y Firefox desde 2023 y Edge desde enero de 2024; un navegador anterior se queda con el icono. A cuatro aumentos y sobre el fondo de la exposición, ninguno de los dos se distingue del original.
- **Los objetos difusos, sin canal alfa.** Se guardan sobre negro y la transparencia se rehace del brillo al cargarlos: en un objeto difuso casi todos los píxeles son semitransparentes, y el canal alfa pesa más que la imagen. Medido en los siete del lote 8: con canal alfa pesan cinco veces más en WebP y casi cuatro en AVIF.
- Como data URI dentro del HTML. En base64 ocupa un tercio más en el disco, pero servida con gzip, como hace GitHub Pages, viaja por la red con el tamaño del archivo original (medido: 1,003 veces).

### Cuánto pesa

Medido el 11 de diciembre de 2026 sobre los 106 iconos actuales, rasterizados y codificados en WebP de calidad 75 con transparencia (1 KB = 1 024 bytes):

| Lado | Mediana por icono | Media | Los 106 |
|---|---|---|---|
| 256 px | 4,4 KB | 6,5 KB | 0,68 MB |
| 384 px | 6,7 KB | 10,5 KB | 1,09 MB |
| 512 px | 9,2 KB | 15,0 KB | 1,56 MB |
| 768 px | 14,4 KB | 24,9 KB | 2,58 MB |

Es el suelo: lo que pesa una ilustración tan plana como las de ahora. Antes del piloto contaba con entre 15 y 30 KB por imagen generada. Era una estimación y se quedó corta para la codificación que proponía, WebP con el canal alfa sin pérdida.

Medido el 12 de diciembre de 2026 sobre las cuatro imágenes del piloto, recortadas y reducidas hasta dejar el cuadro en 512 px:

| Imagen | Píxeles | WebP 75, alfa sin pérdida | WebP 75, alfa 70 | AVIF 50 |
|---|---|---|---|---|
| Gato | 549 × 546 | 30,3 KB | 23,3 KB | 17,9 KB |
| Torre Eiffel | 284 × 512 | 35,1 KB | 22,8 KB | 16,9 KB |
| Saturno, con sus anillos | 1130 × 482 | 45,1 KB | 33,0 KB | 21,4 KB |
| Nebulosa de Orión | 512 × 483 | 123,8 KB | 68,8 KB | 31,9 KB |
| Nebulosa de Orión, sin canal alfa | 512 × 483 | 10,3 KB | no lleva | 8,0 KB |

Dos cosas pesan más de lo previsto, y las dos tienen arreglo. Comprimir con pérdida el canal alfa ahorra entre una cuarta parte y un tercio del archivo en los objetos opacos (un tercio en la torre, por la celosía), y no se nota. Y la nebulosa baja de 124 a 10 KB sin canal alfa. Reducir a 384 px ahorra menos que cualquiera de las dos cosas: 21, 23 y 30 KB en el gato, la torre y Saturno, con alfa sin pérdida.

Medido el mismo día sobre las nueve imágenes del lote 2, con el recorte nuevo (ver «Lo que enseñó el lote 2»):

| Imagen | Píxeles | WebP 75, alfa sin pérdida | WebP 75, alfa 70 | AVIF 50 |
|---|---|---|---|---|
| Óvulo humano, con su corona | 741 × 730 | 46,2 KB | 39,0 KB | 28,2 KB |
| Ácaro del polvo | 413 × 645 | 41,1 KB | 30,1 KB | 26,5 KB |
| Tardígrado | 512 × 234 | 18,0 KB | 13,9 KB | 12,2 KB |
| Grano de arena | 488 × 505 | 22,6 KB | 19,0 KB | 16,9 KB |
| Hormiga | 614 × 361 | 40,8 KB | 29,1 KB | 22,7 KB |
| Grano de arroz | 512 × 137 | 6,9 KB | 4,9 KB | 5,2 KB |
| Pelota de tenis | 508 × 516 | 43,6 KB | 35,0 KB | 29,2 KB |
| Teléfono móvil | 253 × 512 | 6,2 KB | 4,6 KB | 3,4 KB |
| Balón de fútbol | 503 × 521 | 20,2 KB | 16,6 KB | 15,5 KB |

La media de las nueve es de 21,3 KB en WebP con alfa 70 y de 17,8 en AVIF. Van de menos de 5 KB (el arroz y el teléfono, que son lisos) a 39 (el óvulo, que con la corona mide casi vez y media el cuadro). Son ilustraciones con volumen y, de media, no pesan más que el gato, que es plano. Con el recorte nuevo, las tres opacas del piloto pesan algo menos que en la tabla anterior: 20,9, 20,7 y 29,0 KB en WebP con alfa 70, y 17,3, 15,5 y 20,8 en AVIF.

Y sobre las once del lote 3 (ver «Lo que enseñó el lote 3»):

| Imagen | Píxeles | WebP 75, alfa sin pérdida | WebP 75, alfa 70 | AVIF 50 |
|---|---|---|---|---|
| Tardígrado, repetido | 512 × 200 | 15,3 KB | 11,5 KB | 10,1 KB |
| Gato, repetido | 524 × 527 | 39,2 KB | 30,6 KB | 22,3 KB |
| Ser humano | 179 × 512 | 17,7 KB | 12,6 KB | 9,3 KB |
| Coche | 512 × 209 | 20,9 KB | 16,2 KB | 10,6 KB |
| Elefante africano | 512 × 358 | 31,9 KB | 24,6 KB | 18,0 KB |
| Tiranosaurio rex | 512 × 226 | 18,7 KB | 14,1 KB | 10,9 KB |
| Ballena azul | 512 × 89 | 12,1 KB | 9,1 KB | 6,2 KB |
| Airbus A380 | 512 × 165 | 9,3 KB | 7,0 KB | 5,5 KB |
| Secuoya gigante | 167 × 512 | 30,9 KB | 22,9 KB | 16,8 KB |
| Estatua de la Libertad | 256 × 512 | 19,5 KB | 15,3 KB | 10,2 KB |
| Estación Espacial Internacional | 512 × 347 | 41,6 KB | 28,7 KB | 18,8 KB |

La media de las once es de 17,5 KB en WebP con alfa 70 y de 12,6 en AVIF: menos que la del lote 2, porque casi todas son alargadas y llenan poco su cuadro. El gato con volumen pesa 30,6 KB, y el plano del piloto, 20,9.

Y sobre las nueve del lote 4 (ver «Lo que enseñó el lote 4»):

| Imagen | Píxeles | WebP 75, alfa sin pérdida | WebP 75, alfa 70 | AVIF 50 |
|---|---|---|---|---|
| Secuoya gigante, segunda versión | 213 × 512 | 35,1 KB | 23,9 KB | 19,1 KB |
| Plutón | 512 × 512 | 37,5 KB | 33,5 KB | 25,0 KB |
| Luna | 513 × 511 | 32,0 KB | 28,6 KB | 23,5 KB |
| Mercurio | 513 × 511 | 49,8 KB | 46,0 KB | 32,0 KB |
| Ganímedes | 514 × 510 | 45,8 KB | 42,2 KB | 29,8 KB |
| Marte | 513 × 511 | 31,2 KB | 27,7 KB | 21,1 KB |
| Tierra | 512 × 512 | 64,0 KB | 60,3 KB | 35,1 KB |
| Neptuno | 512 × 512 | 14,3 KB | 10,9 KB | 9,5 KB |
| Júpiter | 514 × 510 | 31,9 KB | 28,3 KB | 20,6 KB |

Los ocho discos pesan de media 34,7 KB en WebP con alfa 70 y 24,6 en AVIF, bastante más que lo medido hasta entonces. Esta guía decía que los discos de planetas y lunas deberían pesar poco, y era al revés: llenan el cuadro entero (un disco ocupa el 79 % de su cuadrado, y un gato de perfil, menos de la mitad) y han salido con mucho detalle fino. La Tierra, con sus nubes, llega a 60 KB; Neptuno, que es liso, se queda en 11.

Y sobre las nueve del lote 5 (ver «Lo que enseñó el lote 5»):

| Imagen | Píxeles | WebP 75, alfa sin pérdida | WebP 75, alfa 70 | AVIF 50 |
|---|---|---|---|---|
| Secuoya gigante, tercera versión | 232 × 512 | 34,7 KB | 24,2 KB | 18,7 KB |
| Gran Pirámide de Guiza | 512 × 291 | 25,4 KB | 22,4 KB | 16,6 KB |
| Torre Eiffel, repetida | 231 × 512 | 27,0 KB | 19,2 KB | 14,0 KB |
| Burj Khalifa | 94 × 512 | 8,9 KB | 6,3 KB | 4,3 KB |
| Bennu | 512 × 471 | 57,9 KB | 51,1 KB | 35,0 KB |
| Everest | 819 × 555 | 109,6 KB | 100,5 KB | 61,7 KB |
| Fobos | 621 × 480 | 53,6 KB | 48,5 KB | 32,8 KB |
| Monte Olimpo | 510 × 514 | 42,5 KB | 37,7 KB | 27,0 KB |
| Ceres | 510 × 514 | 59,8 KB | 55,4 KB | 34,3 KB |

La media de las nueve es de 40,6 KB en WebP con alfa 70 y de 27,2 en AVIF, la más alta de todos los lotes. El Everest, que mide 1,6 veces su cuadro de ancho, pesa él solo 100 KB; sin él, las otras ocho dan 33,1 y 22,8. Los tres mundos pequeños (Bennu, Fobos y Ceres) pesan entre 48 y 55 KB en WebP, más que casi todos los discos del lote 4: llenan el cuadro y son todo pedruscos y cráteres. Las tres estructuras altas pesan poco: la torre calada, 19 KB, y el Burj, 6.

Y sobre las nueve del lote 6 (ver «Lo que enseñó el lote 6»):

| Imagen | Píxeles | WebP 75, alfa sin pérdida | WebP 75, alfa 70 | AVIF 50 |
|---|---|---|---|---|
| Monte Olimpo, en oblicuo | 512 × 203 | 14,4 KB | 11,3 KB | 9,8 KB |
| Everest, segunda versión | 1035 × 512 | 82,9 KB | 77,4 KB | 47,8 KB |
| Coronavirus | 654 × 645 | 64,5 KB | 53,0 KB | 41,9 KB |
| Bacteriófago | 419 × 691 | 33,5 KB | 23,5 KB | 18,8 KB |
| Mitocondria | 509 × 302 | 23,4 KB | 20,3 KB | 12,7 KB |
| Bacteria E. coli | 531 × 205 | 33,2 KB | 25,0 KB | 21,1 KB |
| Glóbulo rojo | 512 × 484 | 20,5 KB | 16,4 KB | 13,7 KB |
| Grano de polen | 511 × 513 | 55,8 KB | 48,5 KB | 32,5 KB |
| Cabello humano | 512 × 934 | 95,9 KB | 89,0 KB | 54,2 KB |

La media de las nueve es de 40,5 KB en WebP con alfa 70 y de 28,1 en AVIF, como la del lote 5. Otra vez la suben las imágenes que se salen de su cuadro: el Everest, el doble de ancho, pesa 77 KB, y el cabello, casi el doble de alto, 89. Las dos se repiten más pequeñas. Sin ellas, las otras siete dan 28,3 y 21,5. El Monte Olimpo en oblicuo pesa 11 KB, y visto desde arriba pesaba 38. El coronavirus y el polen, que llenan el cuadro de relieve fino, pasan de 48.

Y sobre las diez del lote 7 (ver «Lo que enseñó el lote 7»):

| Imagen | Píxeles | WebP 75, alfa sin pérdida | WebP 75, alfa 70 | AVIF 50 |
|---|---|---|---|---|
| Cabello humano, repetido | 512 × 944 | 57,5 KB | 51,7 KB | 36,1 KB |
| Coronavirus, repetido | 620 × 629 | 38,5 KB | 30,1 KB | 24,1 KB |
| Bacteria E. coli, repetida | 827 × 238 | 45,9 KB | 33,5 KB | 25,2 KB |
| Hélice de ADN, ya encogida | 512 × 870 | 43,3 KB | 32,2 KB | 25,0 KB |
| Hemoglobina | 513 × 511 | 29,3 KB | 24,5 KB | 18,5 KB |
| Anticuerpo | 512 × 502 | 23,8 KB | 18,2 KB | 15,3 KB |
| Transistor de un chip | 512 × 436 | 14,5 KB | 10,9 KB | 9,6 KB |
| Ribosoma | 556 × 531 | 27,2 KB | 21,9 KB | 17,1 KB |
| Rinovirus | 494 × 530 | 33,9 KB | 29,2 KB | 22,1 KB |
| Everest, tercera versión | 968 × 512 | 57,8 KB | 51,8 KB | 36,1 KB |

La media de las diez es de 30,4 KB en WebP con alfa 70 y de 22,9 en AVIF; sin el Everest, que llegó aparte, las otras nueve dan 28,0 y 21,5. Los seis modelos moleculares, que faltaban por medir, pesan menos que la media de la serie: 22,8 y 18,0. Tienen mucho borde, pero las superficies son lisas. El cabello nuevo pesa 52 KB donde el del lote 6 pesaba 89, aunque es igual de alto: ya no tiene corteza. El coronavirus, con menos espículas, pesa 30 donde pesaba 53, y la bacteria, con los flagelos largos, 34 donde pesaba 25. El Everest, que ya es una sola pirámide, pesa 52 KB: el del lote 6 pesaba 77, y el del lote 5, 100.

Y, el 13 de diciembre, sobre las nueve del lote 8 (ver «Lo que enseñó el lote 8»). Los dos virus:

| Imagen | Píxeles | WebP 75, alfa sin pérdida | WebP 75, alfa 70 | AVIF 50 |
|---|---|---|---|---|
| Coronavirus, tercera versión | 636 × 651 | 44,9 KB | 35,4 KB | 29,4 KB |
| Rinovirus, repetido | 510 × 514 | 27,4 KB | 23,1 KB | 17,5 KB |

Y los siete objetos difusos, con canal alfa y sin él:

| Imagen | Píxeles | WebP 75, alfa 70 | AVIF 50 | Sin canal alfa, WebP 75 | Sin canal alfa, AVIF 50 |
|---|---|---|---|---|---|
| Nebulosa del Cangrejo | 507 × 376 | 92,4 KB | 52,2 KB | 23,7 KB | 15,7 KB |
| Nebulosa de Orión | 526 × 436 | 66,5 KB | 31,9 KB | 10,1 KB | 7,7 KB |
| Gran Nube de Magallanes | 490 × 471 | 99,5 KB | 50,7 KB | 16,4 KB | 13,6 KB |
| Vía Láctea | 526 × 529 | 112,2 KB | 57,2 KB | 18,5 KB | 14,8 KB |
| Galaxia de Andrómeda | 520 × 173 | 40,4 KB | 21,5 KB | 6,9 KB | 5,4 KB |
| Cúmulo de Virgo | 512 × 519 | 125,3 KB | 69,6 KB | 15,3 KB | 13,6 KB |
| Universo observable | 517 × 517 | 151,7 KB | 84,8 KB | 41,2 KB | 26,2 KB |

Los dos virus pesan más o menos como la media de la serie: el coronavirus, 35 KB, donde el del lote 7 pesaba 30 y el del lote 6, 53. Los siete difusos pesan con canal alfa 98 KB de media en WebP y 53 en AVIF, y sin él, 18,9 y 13,9: cinco veces menos en WebP y casi cuatro en AVIF. Aun así son casi el doble de lo que pesaba sin canal alfa la nebulosa del piloto (10,3 y 8,0 KB), que era una mancha lisa: estos llevan filamentos, nudos y estrellas sueltas. Los dos de filamentos finos son los que más pesan, el universo observable, 41 KB, y el Cangrejo, 24, y también los que más pierden al quitar el canal alfa. Medida sobre el fondo de la exposición contra la imagen con su canal alfa sin pérdida, la fidelidad sin canal alfa va de 29,6 dB, en el Cangrejo, a 38,0, en Orión, en WebP 75; con canal alfa 70 va de 33,2 a 39,3. A tres aumentos se ve que los filamentos más finos pierden nitidez, más en AVIF 50 que en WebP 75; a su tamaño no se han comparado.

Y, el mismo día, sobre las ocho del lote 9 (ver «Lo que enseñó el lote 9»). Las siete estrellas:

| Imagen | Píxeles | WebP 75, alfa sin pérdida | WebP 75, alfa 70 | AVIF 50 |
|---|---|---|---|---|
| Sol | 512 × 512 | 29,7 KB | 26,3 KB | 19,8 KB |
| Sirio A | 509 × 515 | 12,5 KB | 9,0 KB | 7,6 KB |
| Arturo | 509 × 515 | 15,3 KB | 11,8 KB | 10,4 KB |
| Aldebarán | 509 × 515 | 14,3 KB | 10,8 KB | 8,8 KB |
| Rigel | 509 × 515 | 13,4 KB | 10,0 KB | 8,2 KB |
| Betelgeuse, con su franja borrosa | 543 × 542 | 24,4 KB | 15,8 KB | 7,4 KB |
| Stephenson 2-18, con su franja borrosa | 552 × 543 | 23,6 KB | 16,0 KB | 7,4 KB |

Pesan la mitad que la media de la serie: 14,3 KB en WebP con alfa 70 y 10,0 en AVIF. Son discos casi lisos; el Sol, que lleva grano y manchas, pesa el doble que los demás. La nebulosa de Orión nueva, de 506 × 430 px, pesa con canal alfa 58,7 KB en WebP y 27,2 en AVIF, y sin él, 6,2 y 4,6, con una fidelidad de 40,9 y 42,9 dB: la del lote 8 pesaba 10,1 y 7,7, porque sus filamentos eran más nítidos.

Y, el mismo día, sobre las dos del lote 10 (ver «Lo que enseñó el lote 10»), que sustituyen a las del lote 9:

| Imagen | Píxeles | WebP 75, alfa sin pérdida | WebP 75, alfa 70 | AVIF 50 |
|---|---|---|---|---|
| Arturo | 510 × 514 | 25,5 KB | 22,1 KB | 17,6 KB |
| Aldebarán | 511 × 513 | 29,1 KB | 25,7 KB | 17,9 KB |

Con el grano pesan el doble que las del lote 9, casi como el Sol. Las siete estrellas quedan en 17,8 KB de media en WebP con alfa 70 y en 12,3 en AVIF.

| | En el disco | Por la red |
|---|---|---|
| Antes de las imágenes | 142 KB | 44 KB |
| Con 63 imágenes en WebP con alfa 70 | 2,2 MB | 1,6 MB |
| Con 63 imágenes en AVIF | 1,6 MB | 1,2 MB |
| Como quedó, con las 63 en AVIF y el código que las dibuja | 1,65 MB | 1,2 MB |
| Con las 68, tras los lotes 11 y 12, y con los iconos que pasaron a dibujarse con datos | 1,76 MB | 1,23 MB |
| Con las 69, tras el lote 13 | 1,81 MB | 1,26 MB |

Las dos últimas filas no son una extrapolación: están medidas las 63 que valen, con Arturo y Aldebarán como salieron en el lote 10. Las 59 opacas suman 1,40 MB en WebP y 1,02 en AVIF, que son 25,5 y 18,7 KB de media, y las 10 difusas, sin canal alfa, 128 KB en WebP y 94 en AVIF, 18,3 y 13,4 de media. En total, 1,52 MB de archivos en WebP y 1,11 en AVIF; con las dos gigantes del lote 9, que eran casi lisas, eran 1,50 y 1,10. Hasta el lote 8 la cuenta ponía cada estrella con la media de las opacas, 26,6 y 19,6 KB, y pesan menos, 17,8 y 12,3: por eso WebP baja de 1,7 a 1,6 MB por la red. Hasta el lote 7 cada objeto difuso contaba con lo que pesaba sin canal alfa la nebulosa del piloto, 10,3 y 8,0 KB, y los de verdad pesan casi el doble. Hasta el lote 6 se usaba la media de todas las imágenes medidas, también las descartadas, y entre las descartadas están las tres que más pesan, que son los dos primeros Everest y el primer cabello. El base64 servido con gzip viaja casi con el peso del archivo también con imágenes de verdad: 1,02 veces en la copia de prueba con las cuatro del piloto.

Tope que propongo: 25 KB de media y 1,6 MB entre las 63. Con las 63 medidas, WebP con alfa 70 lo cumple por poco, con 24,7 KB de media y 1,52 MB, y AVIF, con margen: 18,1 KB y 1,11 MB, un 27 % menos. Con el lote 8 la extrapolación le daba a WebP 25,8 KB y 1,58 MB: se pasaba de la media y quedaba en la raya del total. Lo que sube la media son los discos del lote 4, los mundos pequeños del lote 5 y los difusos de filamentos finos; lo que la baja, las estrellas. Arturo y Aldebarán, repetidas con grano en el lote 10, pesan 22 y 26 KB donde las del lote 9 pesaban 12 y 11: se preveía, y a WebP le deja 0,3 KB de margen en la media. Para tener holgura con WebP habría que bajar la calidad a las que más pesan, que está sin probar; con AVIF no hace falta tocar nada. La comprobación de la exposición exige hoy la media, que con 63 imágenes acota también el total, y que ninguna pase de 45 KB (la mayor, el Everest, pesa 36,1).

## Cómo hacer la tanda

1. **Un piloto de cuatro**: `gato`, `eiffel`, `saturno` y `orion`. Son un animal de perfil, una estructura alta y calada, un globo con algo que sobresale y un objeto difuso sobre negro. Está hecho: ver «Lo que enseñó el piloto».
2. **Una sola herramienta.** Cada generador tiene su mano, y mezclar dos se nota. La del piloto y la de los lotes 2 a 10 fue ChatGPT. El bloque de estilo del principio dio un aire en el piloto y otro en el lote 2. Con el nuevo, que pide una ilustración con volumen, el lote 3 mantuvo el aire del lote 2 sin adjuntar ninguna imagen de referencia.
3. **Por lotes de menos de diez**, un reino o medio reino cada uno y cada lote en una conversación, empezando por donde más se nota: escala humana, lunas y planetas, geografía, vida microscópica, moléculas, nebulosas y galaxias y, al final, las estrellas. El primero, de un óvulo a un balón, está hecho: ver «Lo que enseñó el lote 2».
4. **Revisar cada imagen** antes de darla por buena:
   - el objeto entero, sin cortar y con margen;
   - el fondo liso: sin suelo, sin sombra, sin estrellas;
   - sin letras, cifras ni marcas;
   - lo que diga su «Comprobar»;
   - las proporciones, donde el prompt las da en cifras;
   - cuánto mide respecto a su cuadro, y cómo queda dentro de la exposición: una imagen el doble de ancha o de alta que la dimensión que mide el catálogo puede salirse de su sitio y tapar a los objetos de al lado. Depende de la forma: el Everest del lote 6, con dos picos y los lados a plomo, tapaba al de al lado, y el del lote 7, casi igual de ancho pero en pirámide, no;
   - en lo que nadie ha visto con sus ojos (un virus, una bacteria), al lado de lo que se ha medido de ese objeto: cuántas partes tiene, cuánto mide cada una y qué proporción guardan, también en lo que el prompt cambia a propósito;
   - en lo que tiene simetría (una cápside, una hélice), las cuentas que el prompt no da: cuántas partes iguales se ven a la vez y cómo están colocadas;
   - donde el prompt da una cuenta (cuatro estrellas, seis mesetas), que no haya salido como un dibujo regular si el objeto no lo es: las mismas distancias, el mismo tamaño y el mismo brillo en todas;
   - en los objetos difusos, el marco: que la luz se apague antes del borde y que no quede en el fondo ni un píxel suelto encendido, que descoloca el recorte;
   - en lo que tiene partes que salen de una superficie curva (espículas, espinas, pelos), hacia dónde apunta cada una: hacia fuera también en la cara que mira al espectador, donde se ven en escorzo, y la del centro, de punta; y que cada una nazca de su sitio;
   - si la imagen se repite, al lado de la anterior: lo que aquella tenía bien se puede haber perdido al cambiar el prompt;
   - las que se hicieron en una misma conversación, juntas: además del estilo se heredan el encuadre y el reparto de luces (en el lote 9, los cuatro discos lisos miden lo mismo y las dos supergigantes rojas tienen las mismas zonas claras y oscuras);
   - donde el prompt pide poco de algo («faint», «slightly», «a little»), cuánto ha salido: los adjetivos se exageran también cuando piden poco;
   - en una textura (un grano, un moteado), su tamaño medido, al lado del que tendría en el objeto: los adjetivos no lo gobiernan (en el lote 10, «very fine» y «fine» dieron el mismo grano, que es también el del Sol);
   - en el grupo A, al lado de una foto real: que no haya inventado nada;
   - que no se parezca a una imagen concreta y conocida;
   - reducida a 30 px, que se siga sabiendo qué es.
5. **Guardar el original** tal como sale, con su nombre, fuera del repositorio: cada uno pesa 1,3 MB en el piloto. Al repositorio entran las versiones reducidas.
6. **Pasarla a la exposición**: su fila en `escalas-imagenes-tabla.json` y `python3 escalas-imagenes-gen.py <carpeta de originales> <id>`, que escribe la imagen reducida y su geometría. Los pasos están en «Imágenes» de `escalas-NOTAS.md`.

## Lo que enseñó el piloto

El autor generó las cuatro imágenes del piloto con ChatGPT, con los prompts de esta guía y la línea de «Según el generador» delante; Saturno, en formato horizontal. Se revisaron el 12 de diciembre de 2026. Los prompts de la torre Eiffel y de la nebulosa de Orión que hay más abajo son ya los corregidos. El gato valía y se repitió por estilo en el lote 3 (ver «Lo que enseñó el lote 2»).

| Imagen | Lo que devolvió | Bien | Mal | Qué se hace |
|---|---|---|---|---|
| Gato | 1254 × 1254 px, fondo `#020517` | De perfil, mirando a la derecha y con la cola levantada; semiplano, con su filo de luz | La cola asoma 41 px por detrás de la grupa y los bigotes 26 por delante de la nariz: el cuadro son 986 de los 1057 px de ancho | Valía. Se repitió por estilo en el lote 3, desde que la serie sigue el aire del lote 2 |
| Torre Eiffel | 1254 × 1254 px, fondo `#05081d` | Limpia y legible; el fondo se ve a través de la celosía | La base mide 0,55 veces la altura y debería medir 0,38: es un 46 % más ancha. Las plataformas están al 28, al 48 y al 89 % de la altura, y las de verdad al 17, al 35 y al 84 % | Se repite, con las proporciones en cifras y en formato vertical |
| Saturno | 1774 × 887 px, fondo `#050818` | Globo de 710 px; anillos de 2,21 veces el globo (2,27 en la realidad), con su división oscura y la sombra del globo | El globo está menos achatado que el de verdad: un 6 % frente a un 9,8 % | Vale |
| Nebulosa de Orión | 1254 × 1254 px, fondo negro exacto | Corazón brillante, muesca oscura desde arriba a la izquierda, luz que se apaga antes del borde | Tres estrellas en el corazón en vez de las cuatro del Trapecio; nube redonda y arremolinada en vez de un abanico; más pictórica que semiplana | Vale para decidir el estilo. Se repite con el prompt corregido |

- **El fondo sale liso, pero no del color pedido.** En el marco de cada imagen el color varía menos de 2 niveles de media y 8 como mucho, sin viñeta ni degradado. En ninguna es `#070b1c`, y no importa: el recorte toma como fondo el color del marco de cada imagen.
- **El recorte funciona en las cuatro.** En los objetos opacos, por distancia de color al fondo: transparente por debajo de 14 niveles, opaco por encima de 44 y progresivo entre medias, con el color del borde limpio de fondo. En la nebulosa, la transparencia sale del brillo. Sobre los fondos de la exposición no queda filo ni cerco, y los huecos de la celosía y la división de los anillos quedan transparentes. Es un prototipo en Python (Pillow y numpy) que no está en el repositorio. El lote 2 obligó a cambiarlo: ver más abajo.
- **Dentro de la exposición**, en una copia de prueba con las cuatro imágenes y sin tocar el repositorio: se abren en Chromium sin errores de consola, a 1600 × 900 y a 390 × 664, y se reconocen en la ficha, a 72 px. Dos cosas solo se ven ahí. El halo del objeto en foco es un disco del color de la categoría, y detrás de la nebulosa se transparenta y la convierte en una bola: los objetos difusos tendrán que ir sin ese disco. Y los anillos de Saturno llegan justo al borde de lo que hoy se rasteriza alrededor del cuadro (1,1 veces el cuadro a cada lado del centro): con los 2,27 de verdad se cortarían un 3 %.
- **El generador se toma libertades con las proporciones** cuando la silueta es estrecha. Donde importa, el prompt las da en cifras: ya las llevaban la secuoya, la estatua, el teléfono y la pirámide, y ahora las lleva la torre Eiffel.
- **Las cuentas exactas son frágiles**: tres estrellas en vez de cuatro. Se pide «exactly four» y se comprueba.
- **El estilo difuso sale más pictórico de lo que pide el bloque**, y funciona. No se ha tocado.
- **Sin probar todavía**: un cuerpo con luz propia (el Sol), un modelo molecular, el formato vertical y una imagen que haya que voltear.

## Lo que enseñó el lote 2

El autor generó con ChatGPT las nueve imágenes del lote 2 (escala humana, de un óvulo a un balón), con los prompts de esta guía. Se revisaron el 12 de diciembre de 2026. Las nueve llegaron en PNG de 1254 × 1254 px, enteras y con margen (el menor, un 3,5 %, en las antenas de la hormiga), sobre un fondo liso de entre `#02051c` y `#05091d`. El prompt del tardígrado que hay más abajo es ya el corregido.

| Imagen | El cuadro, en píxeles del recorte | Bien | Mal | Qué se hace |
|---|---|---|---|---|
| Óvulo humano | La célula: 720 de 1042 de ancho | Sin núcleo y sin espermatozoides, con el corpúsculo polar arriba y una sola corona de células | Nada | Vale |
| Ácaro del polvo | De la boca al final del cuerpo: 823 de 1037 de alto | Ocho patas cortas, sin ojos ni antenas | Nada. Los pelos de atrás, 214 px, quedan fuera del cuadro | Vale |
| Tardígrado | El largo: 1151 | Cuerpo, hocico y garras | Cuatro patas bajo el cuerpo además de la de atrás: cinco por lado, diez en vez de ocho | Se repitió en el lote 3 y vale. El prompt dice ahora cuántas patas se ven |
| Grano de arena | La dimensión mayor, en diagonal: 936 | Irregular y translúcido | Nada | Vale |
| Hormiga | De la cabeza al final del abdomen: 934 de 1120 de ancho | Seis patas en el tórax, antenas acodadas, cintura con su nudo | Nada | Vale |
| Grano de arroz | El largo: 1061 | 3,75 veces más largo que ancho (se pedían 3,5), con su muesca | Nada | Vale |
| Pelota de tenis | El diámetro: 992 | Fieltro y una costura continua, sin marca | Nada | Vale |
| Teléfono móvil | El alto: 1113 | 2,03 veces más alto que ancho (se pedía el doble), sin iconos ni logotipo | Nada | Vale |
| Balón de fútbol | El diámetro: 1028, la media del ancho y el alto | Cada pentágono negro, rodeado de cinco hexágonos | Está dibujado un 3 % más alto que ancho (1010 × 1045) | Vale: no se aprecia |

- **El aire es otro que el del piloto.** Las nueve son ilustraciones con volumen, de sombreado continuo y brillos, y tres (el grano de arena, la pelota de tenis y el balón) son casi fotográficas, aunque el bloque de estilo con el que se generaron pedía una ilustración semiplana y decía «no 3D-render look». Son coherentes entre sí, y Saturno ya había salido así en el piloto; el gato y la torre Eiffel salieron planos. Con el mismo bloque de estilo, el aire no ha sido el mismo en el piloto que en el lote 2. Dentro de la exposición las nueve quedan bien, y no pesan más que las planas (ver «Cuánto pesa»). El autor eligió el 12 de diciembre de 2026 seguir con este aire. Desde entonces el bloque de estilo de los objetos opacos y el de los cuerpos con luz propia piden una ilustración con volumen, el gato del piloto se repitió en el lote 3 para que no desentonara, y se propuso empezar cada conversación adjuntando una imagen del lote 2 como referencia de estilo. No ha hecho falta (ver «Lo que enseñó el lote 3»).
- **Las cuentas siguen siendo frágiles**, ahora con patas. El prompt decía «cuatro pares, tres bajo el cuerpo y el cuarto atrás», y salieron cuatro bajo el cuerpo además de la de atrás. El corregido cuenta lo que se ve en la imagen («exactly four legs in the picture: three under the body and one at the rear»), no lo que tiene el animal.
- **Las proporciones dadas en cifras se cumplen de cerca**: el teléfono, a menos de un 2 %; el arroz, a un 7 %.
- **El recorte del piloto no valía para todo.** Daba por fondo cualquier píxel del color del marco, y aquí habría dejado transparente el marco del teléfono, que es de ese color exacto, y a medias los pentágonos del balón. Ahora es fondo lo que tiene ese color y además está unido al exterior de la imagen; lo oscuro encerrado dentro del objeto se queda opaco. Las imágenes con huecos de verdad lo dicen en una tabla (la celosía de la torre, el espacio entre el globo y los anillos, lo que encierran las patas de la hormiga), y en ellas también es fondo lo encerrado que tiene exactamente ese color.
- **Entre los pelos de la pelota de tenis** ChatGPT pinta manchas del color del fondo y otras más negras que el fondo. Sobre el halo del objeto en foco se veían como un cerco de motas oscuras. Ahora son fondo las regiones pequeñas (de menos de 400 px en el original) pegadas al exterior que no son más claras que el fondo en ningún canal, y la transparencia del borde se calcula con lo que cada píxel tiene del color del objeto que hay a su lado, no con su distancia al color del fondo. En la pelota quedan menos de 300 píxeles oscuros en todo el contorno, que a su tamaño en pantalla no se ven.
- **En las imágenes del piloto el recorte nuevo cambia poco.** La nebulosa sale idéntica. En Saturno cambia la transparencia del 1,5 % de los píxeles, la mitad porque partes oscuras de dentro pasan a ser opacas. En la torre, que se va a repetir, cambia la del 4,6 %.
- **Cada imagen necesita su cuadro**, no solo las que tienen algo que sobresale: en el óvulo, el ácaro, el grano de arena y la hormiga, el cuadro no es el lado mayor del recorte. Son tres números por imagen, el centro del cuadro y su lado en píxeles del recorte, que se miden una vez sobre la imagen definitiva. La tabla de arriba da el lado de cada una.
- **Dentro de la exposición**, en una copia de prueba con las trece imágenes y sin tocar el repositorio: se abren en Chromium sin errores de consola, a 1200 × 675, a 390 × 664 y a 664 × 390. El rótulo de cada objeto se coloca según el cuadro, así que se pinta encima de lo que sobresale por debajo: la corona del óvulo y los pelos del ácaro. Tendrá que bajar hasta donde acaba la imagen.
- **Quedaron sin probar**, además de lo que ya lo estaba: la referencia de estilo, el prompt corregido del tardígrado y los dos bloques de estilo nuevos. El tardígrado y el bloque de los objetos opacos se probaron en el lote 3.

## Lo que enseñó el lote 3

El autor generó con ChatGPT las once imágenes del lote 3: el tardígrado y el gato, que se repetían, y nueve de la escala humana, de una persona a la estación espacial. Es el primer lote hecho con el párrafo de estilo que pide una ilustración con volumen. Se revisaron el 12 de diciembre de 2026. Las once llegaron en PNG de 1254 × 1254 px, enteras, sobre un fondo liso de entre `#020519` y `#04081c`; el margen menor, un 1,3 %, está sobre la antorcha de la estatua, que sale entera. El prompt de la secuoya que hay más abajo es ya el corregido.

| Imagen | El cuadro, en píxeles del recorte | Bien | Mal | Qué se hace |
|---|---|---|---|---|
| Tardígrado, repetido | El largo: 1070 | Cuatro patas a la vista: tres bajo el cuerpo y la cuarta atrás | Nada | Vale |
| Gato, repetido | De la nariz a la grupa: 971 de 993 de ancho | Con volumen, como el lote 2; de perfil y con la cola levantada | Nada. Los bigotes asoman 19 px por delante de la nariz y la cola 3 por detrás de la grupa | Vale |
| Ser humano | El alto: 1104 | De frente, sin cara, sin ropa y de un solo color | Se pedía una figura neutra y tiene complexión de hombre: hombros anchos y pecho marcado | Vale: el autor la da por buena así |
| Coche | El largo: 1134 | De perfil exacto, cinco puertas, sin insignias ni matrícula | Es 2,55 veces más largo que alto, sin contar la antena. Un compacto anda por 2,8 o 2,9 (de memoria): está dibujado en torno a un 12 % más alto | Vale |
| Elefante africano | Del colmillo a la cola: 1146 | Orejas muy grandes, dos colmillos y el lomo hundido en el centro | Nada en el dibujo. El cuadro tiene una duda: ver más abajo | Vale |
| Tiranosaurio rex | Del hocico a la punta de la cola: 1185 | Cuerpo horizontal, cola en el aire, boca cerrada, dos dedos en cada mano, escamas | El lomo queda sobre la cadera a 0,38 veces el largo: 4,6 m en un animal de 12, y la ficha dice 4 | Vale: es un modelo, y la diferencia no se aprecia |
| Ballena azul | El largo: 1191 | Cuerpo largo y fino, surcos en la garganta, aleta dorsal pequeña y muy atrás | Nada | Vale |
| Airbus A380 | El largo: 1200 | Dos filas de ventanillas, dos motores a la vista, sin librea ni letras | Nada | Vale |
| Secuoya gigante | El alto: 1188 | Copa redondeada, punta rota y tronco desnudo en la mitad de abajo; 3,07 veces más alta que ancha, como se pedía | El tronco es el doble de grueso de la cuenta: en el suelo mide el 26,6 % de la altura y a un 22 % de la altura, el 12,9 %; en el General Sherman, el 13,2 % y el 6,3 %. El follaje, en pocas masas grandes | Se repite, con el grosor del tronco en cifras |
| Estatua de la Libertad | El alto: 1193 | Antorcha en la mano derecha de la estatua, siete rayos, tablilla sin letras; el pedestal con su base es el 48 % de la altura (se pedía la mitad) | Nada | Vale |
| Estación Espacial Internacional | El ancho: 1059 | Ocho alas solares en cuatro pares, dos en cada extremo de la viga; módulos y radiadores en el centro | Nada | Vale |

- **El aire se mantiene.** Las once tienen el volumen del lote 2, y el gato ya no desentona. El lote se hizo con el párrafo de estilo nuevo y sin adjuntar la imagen de referencia, así que el aire lo consigue el párrafo. La referencia deja de ser un paso y queda como remedio, sin probar, por si una imagen cambia de aire.
- **Las dos repetidas valen.** Decir cuántas patas se ven en la imagen, y no cuántas tiene el animal, funcionó a la primera.
- **Lo que se pide con adjetivos sale exagerado; lo que se pide con cifras, no.** De la secuoya, el prompt daba en cifras la altura frente al ancho de la copa, y se cumplió (3,07 veces, y se pedían 3). El tronco lo describía con palabras, «colossal» y «flaring out at the base», y salió el doble de grueso. El corregido quita los adjetivos y da el grosor en el suelo (un octavo de la altura), a un cuarto de la altura (un dieciseisavo) y el ancho de la copa (dos quintos), con las medidas que publica el parque del General Sherman, y pide el follaje menudo.
- **Donde no hay cifras, la proporción se va entre un 10 y un 15 %**: el coche y el tiranosaurio, los dos algo altos. No se repiten: dentro de la exposición no se aprecia.
- **El elefante y su cuadro.** Con la trompa colgando, del colmillo a la cola hay 1,55 veces la altura del lomo. Si esos 1146 px son los 6,5 m del catálogo, el lomo queda a 4,2 m, y un macho grande anda por los 3,2 a 4 m (de memoria). Lo probable es que los 6,5 m cuenten la trompa extendida; está sin contrastar. Se decide en la integración: el cuadro de una imagen puede ser mayor que la imagen.
- **El recorte no ha cambiado.** Cuatro imágenes van a la tabla con huecos de verdad: el gato (entre las patas de atrás), la estatua (entre el brazo y la corona), la secuoya (entre las ramas) y la estación (la viga y la raya central de cada ala). En el coche, lo que se ve entre los radios de las ruedas tiene el color del fondo y se queda opaco, como debe.
- **Dentro de la exposición**, en una copia de prueba con veinte imágenes (las diecinueve que valen y la secuoya) y sin tocar el repositorio: se abren en Chromium sin errores de consola, a 1200 × 675, a 390 × 664 y a 664 × 390.
- **La comprobación tropieza con una imagen.** `escalas-check.js` da por defectuoso un icono cuyo SVG contiene `NaN` o `undefined`, y el base64 de la imagen del elefante contiene `NaN` por casualidad. Con imágenes incrustadas, esa comprobación tiene que mirar el SVG sin los datos de la imagen.
- **Sin probar todavía**: los cuerpos con luz propia, los modelos moleculares, los objetos difusos con el prompt corregido, el formato vertical y una imagen que haya que voltear.

## Lo que enseñó el lote 4

El autor generó con ChatGPT las nueve imágenes del lote 4: la secuoya, que se repetía, y ocho lunas y planetas, de Plutón a Júpiter. Se revisaron el 12 de diciembre de 2026. Las nueve llegaron en PNG de 1254 × 1254 px, enteras y con margen (el menor, un 5,8 %, en la secuoya; en los discos, entre un 6,6 y un 10 %), sobre un fondo liso de entre `#030719` y `#050a1c`. El prompt de la secuoya que hay más abajo es ya el corregido por segunda vez.

| Imagen | El cuadro, en píxeles del recorte | Bien | Mal | Qué se hace |
|---|---|---|---|---|
| Secuoya gigante, segunda versión | El alto: 1106 | Las proporciones: el tronco mide en el suelo el 14,8 % de la altura y a un 22 % de la altura, el 6,5 % (en el General Sherman, el 13,2 y el 6,3 %); la copa, el 42 % (se pedían dos quintos), y empieza a media altura | El tronco no se estrecha dentro de la copa y acaba en un tocón astillado que asoma por encima: parece partido | Se repite solo por la punta |
| Plutón | El diámetro: 1044 | El corazón claro abajo a la derecha, la región oscura y rojiza abajo a la izquierda y el casquete amarillento arriba | Nada | Vale |
| Luna | El diámetro: 1041 | Mares oscuros a la izquierda y arriba, uno ovalado y suelto arriba a la derecha, el cráter con rayos abajo y otro menor a la izquierda del centro | Se reconoce como la Luna llena, pero no es un mapa: el contorno de los mares es aproximado | Vale como ilustración. «La misma Luna» dibuja un disco exacto, por si se prefiere |
| Mercurio | El diámetro: 1042 | Sin mares, con cráteres de rayos largos y la gran cuenca arriba a la izquierda | Nada | Vale |
| Ganímedes | El diámetro: 1042 | El óvalo oscuro arriba a la derecha, bandas claras con surcos, cráteres blancos y el casquete pálido | Nada | Vale |
| Marte | El diámetro: 1042 | Casquete arriba, el cañón justo bajo el ecuador y tres volcanes en fila a la izquierda, con un cuarto mayor encima | Nada | Vale |
| Tierra | El diámetro: 1061 | Las costas son las de verdad: África, Arabia, Madagascar, la península ibérica, Italia, las islas británicas y el saliente de Sudamérica | Nada | Vale |
| Neptuno | El diámetro: 1041 | Azul verdoso pálido, bandas apenas visibles, nubes finas y un óvalo oscuro pequeño | Nada | Vale |
| Júpiter | El diámetro: 1055, la media del ancho y el alto | Bandas con bordes revueltos y la Gran Mancha Roja bajo el ecuador, a la derecha del centro | Está achatado un 0,7 %, y el de verdad, un 6,5 % | Vale: no se aprecia |

- **La secuoya ya tiene sus proporciones.** Con el grosor en cifras, el tronco salió a menos de un 20 % de lo pedido en el suelo y a un 4 % a un cuarto de la altura. En el lote 3, con adjetivos, salió el doble de grueso.
- **Lo que el prompt dice, se dibuja, aunque sea un detalle.** El prompt pedía una punta «blunt and slightly broken» para que no saliera un abeto de Navidad, y salió un tocón astillado por encima de la copa. El corregido dice lo que se tiene que ver y lo que no: el tronco se sigue estrechando dentro de la copa, su punta queda escondida y el árbol acaba en una cúpula de follaje, sin madera rota a la vista.
- **Los ocho discos valen a la primera.** Cada uno tiene los rasgos que pedía su prompt y en su sitio, y la Tierra, las costas de verdad. Son redondos: el contorno se aparta menos de un 1 % de un círculo. Ninguno tiene resplandor por fuera del borde, y todos llevan la sombra suave abajo a la derecha.
- **Salen casi fotográficos**, con más detalle fino que las imágenes del lote 3. Entre sí son coherentes, y junto al Saturno del piloto no desentonan.
- **Pesan más de lo previsto** (ver «Cuánto pesa»): 34,7 KB de media en WebP y 24,6 en AVIF.
- **El recorte no ha cambiado.** Los ocho discos van a la tabla sin huecos, y el borde sale limpio, también la línea de atmósfera de la Tierra.
- **Dentro de la exposición**, en una copia de prueba con veintiocho imágenes (las veintisiete que valen y la secuoya) y sin tocar el repositorio: se abren en Chromium sin errores de consola, a 1200 × 675, a 390 × 664 y a 664 × 390. El base64 de Marte también contiene `NaN`, como el del elefante.
- **Sin probar todavía**: los cuerpos con luz propia, los modelos moleculares, los objetos difusos con el prompt corregido, el formato vertical y una imagen que haya que voltear.

## Lo que enseñó el lote 5

El autor generó con ChatGPT las nueve imágenes del lote 5: la secuoya y la torre Eiffel, que se repetían, y siete de geografía y mundos pequeños. Se revisaron el 12 de diciembre de 2026. Siete llegaron en PNG de 1254 × 1254 px, y la torre Eiffel y el Burj Khalifa, que se pedían en vertical, de 1024 × 1536. Todas, enteras y con margen (el menor, un 2,8 %, en la pirámide), sobre un fondo liso de entre `#01071d` y `#04081f`. Los prompts del Monte Olimpo y del Everest que hay más abajo son ya los corregidos.

| Imagen | El cuadro, en píxeles del recorte | Bien | Mal | Qué se hace |
|---|---|---|---|---|
| Secuoya gigante, tercera versión | El alto: 1130 | Acaba en una cúpula redondeada de follaje, sin tocón ni madera rota. El tronco mide en el suelo el 15,3 % de la altura y a un 22 % de la altura, el 7,3 % (en el General Sherman, el 13,2 y el 6,3 %) | La copa mide de ancho el 45 % de la altura (se pedían dos quintos) y empieza al 63 % de la altura, cuando se pedía a la mitad | Vale: el autor la da por buena |
| Gran Pirámide de Guiza | El lado de la base, que es el ancho: 1184 | Una sola cara y de frente, con sus hiladas, el contorno escalonado y la punta roma | Es 1,76 veces más ancha que alta, y se pedía 1,67: un 5 % más chata | Vale |
| Torre Eiffel, repetida | El alto: 1385 | Esbelta, con la celosía calada y sin luces. La base mide 0,45 veces la altura (en el piloto, 0,55), y las plataformas están al 23, al 40 y al 87 % de la altura (en el piloto, al 28, al 48 y al 89 %) | Sigue siendo un 19 % más ancha que la de verdad (0,38), y las dos primeras plataformas, algo altas (las de verdad, al 17 y al 35 %) | Vale: no se repite otra vez |
| Bennu | El diámetro por el ecuador, que es el ancho: 1156 | La forma de peonza, la superficie de pedruscos y el bloque grande abajo | Es muy oscuro: el lado en sombra tiene casi el color del fondo | Vale |
| Burj Khalifa | El alto: 1419 | Una aguja 5,5 veces más alta que ancha, con los retranqueos en escalera, sin rótulos ni luces | Nada | Vale |
| Everest | De la base a la cima: 734 de los 795 px de alto; lo demás es el penacho de nieve | La pirámide de roca con sus aristas, el pico vecino a la derecha y los glaciares al pie | Está cortado a plomo a izquierda y derecha, como un recorte rectangular. Mide 1,6 veces su cuadro de ancho, y lleva un penacho de nieve semitransparente | Se repite, con las laderas bajando hasta la base y sin penacho |
| Fobos | El diámetro medio: 945, que es el eje largo (1149 px) por 22,2 ÷ 27 | La forma de patata, el gran cráter en el extremo izquierdo y los surcos que salen de él | Nada | Vale |
| Monte Olimpo | El diámetro: 1110, la media del ancho y el alto | Hace lo que pedía el prompt: visto desde arriba, con la caldera de fosas solapadas y el escarpe alrededor | Dentro de la exposición no se lee como un volcán: parece un disco de roca suelto, como otro asteroide al lado de Ceres. La caldera mide a ojo un 19 % del diámetro, y la de verdad, entre un 11 y un 13 % | Se repite con otra vista: en oblicuo, desde la órbita |
| Ceres | El diámetro: 1109, la media del ancho y el alto | Un globo lleno de cráteres, con las manchas blancas un poco arriba y a la derecha del centro | Nada | Vale |

- **La secuoya vale a la tercera.** El prompt decía esta vez lo que no se tenía que ver (ni tronco desnudo, ni tocón, ni madera rota por encima de la copa), y no se ve. El tronco se ha quedado limpio hasta más arriba de lo pedido; el autor la da por buena y no se toca más.
- **El formato vertical funciona.** Con la línea `Tall portrait format (vertical).`, ChatGPT devuelve 1024 × 1536 px, y la torre y el Burj ocupan el 90 y el 92 % del alto: más píxeles de objeto que en cuadrado.
- **Las cifras acercan, pero no clavan, una proporción que el generador tiende a cambiar.** La torre Eiffel pasó de una base de 0,55 veces la altura a 0,45, y la de verdad mide 0,38. Dentro de la exposición se lee como la torre, y no se repite más. El Burj, que no tiene una silueta tan conocida, salió esbelto a la primera.
- **El Monte Olimpo no era un fallo del generador, sino de la vista que se le pedía.** Desde el cénit es un disco con un hoyo, y sin nada alrededor que dé la escala no se distingue de un mundo pequeño. De perfil y a escala sería una raya: 22 km de alto por 600 de ancho. El prompt nuevo lo pide en oblicuo desde la órbita, mirando desde el sur y desde lo alto, recortado por el escarpe, con el doble de ancho que de alto y la caldera de un octavo del ancho. El ancho no cambia con la inclinación, así que el cuadro sigue siendo el diámetro. El relieve queda exagerado, y la ficha lo tendrá que decir. El autor eligió esta vista el 12 de diciembre de 2026, frente a repetir la de arriba con la caldera más pequeña o dejar esta imagen.
- **El Everest: decir dónde acaba la montaña.** El prompt no decía cómo se cierra por los lados, y el generador cortó en vertical. El nuevo pide que las laderas bajen por los dos lados hasta un borde inferior recto. Tampoco decía nada del penacho de nieve de la cima, que salió por su cuenta y no se puede recortar como lo opaco; el nuevo lo excluye.
- **Una imagen mucho más ancha que su cuadro** se sale en la miniatura de la ficha y pisa el título: pasó con el Everest, cuyo cuadro es la altura. Va a la lista de la integración.
- **Los mundos pequeños pesan como los discos**, o más (ver «Cuánto pesa»). Con este lote, WebP se pasa del tope propuesto, y AVIF no.
- **El recorte tiene una opción nueva**, para una zona semitransparente dentro de una imagen opaca: un polígono dentro del cual la transparencia sale de cuánto se aparta cada píxel del fondo. Se hizo para ver el penacho del Everest sobre los fondos de la exposición sin que quedara una mancha oscura. Con el prompt nuevo no debería hacer falta.
- **Bennu, en el límite de lo oscuro.** El 13 % del objeto tiene casi el color del fondo y se queda opaco, como todo lo oscuro encerrado. Sobre los tres fondos de prueba (el de la exposición, el del halo del foco y uno claro) se ve entero y con el contorno limpio.
- **Dentro de la exposición**, en una copia de prueba con treinta y seis imágenes (las veintisiete que valían y las nueve del lote) y sin tocar el repositorio: se abren en Chromium sin errores de consola, a 1200 × 675, a 390 × 664 y a 664 × 390.
- **Sin probar todavía**: los cuerpos con luz propia, los modelos moleculares, los objetos difusos con el prompt corregido, la vista en oblicuo del Monte Olimpo y una imagen que haya que voltear.

## Lo que enseñó el lote 6

El autor generó con ChatGPT las nueve imágenes del lote 6: el Monte Olimpo y el Everest, que se repetían, y siete de vida microscópica. Se revisaron el 12 de diciembre de 2026. Las nueve llegaron en PNG de 1254 × 1254 px, sobre un fondo liso de entre `#020619` y `#05091c`. Están enteras, pero los dos montes llenan el ancho y se quedan con un 1 % de margen; el menor de las otras siete es de un 4 %. Los prompts del cabello, del Everest, del coronavirus y de la bacteria que hay más abajo son ya los corregidos.

De un virus o de una bacteria no hay una foto con la que comparar, así que cada imagen se ha comparado con lo que se ha medido del objeto: cuántas partes tiene, cuánto mide cada una y qué proporción guardan. Las fuentes están en «Qué está contrastado y qué no».

| Imagen | El cuadro, en píxeles del recorte | Bien | Mal | Qué se hace |
|---|---|---|---|---|
| Monte Olimpo, en oblicuo | El diámetro de la base, que es el ancho: 1228 | Se lee como un volcán muy ancho y muy bajo, con la caldera de fosas solapadas arriba y el escarpe alrededor. Es 2,5 veces más ancho que alto (se pedían 2) | La caldera mide a ojo un 18 % del ancho; se pedía un octavo, y la de verdad mide entre un 11 y un 13 % | Vale |
| Everest, segunda versión | De la base a la cima, que es el alto: 606 | Sin penacho, y las laderas bajan ya hacia la base por los dos lados | Con el pico vecino mide el doble de ancho que de alto: dentro de la exposición se sale del halo y tapa al Burj Khalifa. Los lados siguen cortados a plomo en el 25 y el 19 % de la altura | Se repite: una sola pirámide, una vez y un tercio más ancha que alta |
| Coronavirus | El diámetro de la envoltura, sin las espículas: 796, de los 1017 de ancho | Envoltura rugosa, espículas en maza con la cabeza de tres lóbulos, colores propios | Lleva unas cuarenta espículas a la vista (contadas a ojo), que serían unas setenta en toda la esfera, y cada una mide un 13 % del diámetro del cuerpo. En el SARS-CoV-2 se han contado 24 ± 9 por partícula, y miden unos 20 nm sobre una envoltura de 91: un 22 % | Sirve como modelo, pero se repite para ajustarlo: pocas espículas y más largas |
| Bacteriófago | De lo alto de la cabeza a lo bajo de la placa basal: 848, de los 1145 de alto | Cabeza alargada de caras triangulares, collar, cola estriada, placa hexagonal y seis fibras. La cola ocupa un 39 % de la longitud y la placa, un 11 % (en el T4, el 39,4 y el 11,5 %) | Cada fibra tiene dos articulaciones, y las de verdad, una sola rodilla. La cabeza es algo ancha (0,82 de su largo; la del T4, 0,74). Tiene un aire de tornillo con tuercas | Vale |
| Mitocondria | La longitud, que es el eje largo: 1134 (está inclinada 8°) | El corte deja ver la membrana interna plegada en crestas. Es 1,9 veces más larga que ancha | Nada | Vale |
| Bacteria E. coli | La longitud del cuerpo, sin la pelusa ni los flagelos: 1051 | El cuerpo es 3,5 veces más largo que ancho, lo pedido (medido en bacterias de verdad, 3,6 al microscopio electrónico y 2,8 en las que nadan). Cuatro flagelos, que es la media, y nacen de puntos distintos de los lados, como los de verdad | Los flagelos van recogidos y miden entre un tercio y algo más de la mitad del cuerpo (0,34, 0,37, 0,51 y 0,56 veces, trazados a mano sobre la imagen), porque así se pedían: los de verdad miden unas tres veces el cuerpo, y el haz que forman al nadar asoma por detrás otras tres (8,3 µm en bacterias de 2,5). Las fimbrias son un terciopelo de unos 0,04 µm, y las de verdad miden entre 0,2 y 2 µm | Se repite: flagelos algo más largos que el cuerpo, juntos en un haz por detrás, y fimbrias como pelos sueltos |
| Glóbulo rojo | El diámetro del disco, que es el eje largo: 991 | Disco bicóncavo con el hoyuelo, sin núcleo | Nada | Vale |
| Grano de polen | El diámetro con las espinas: 1024, la media del ancho y el alto | Espinas cónicas repartidas por igual y la superficie perforada entre ellas, como en el polen de la familia de las margaritas | Se ve un surco de polo a polo, sin poro. El de verdad tiene tres aberturas, cada una un surco con un poro; desde un lado se ve una | Vale |
| Cabello humano | El grosor, que es el ancho: 614 | Un solo tallo, cortado limpio | Parece un tronco. Las escamas son gruesas y levantadas, como corteza, cuando las de verdad miden media micra en un pelo de setenta. El corte tiene anillos como de madera, y el interior de un pelo no los tiene. Es 1,8 veces más alto que ancho (se pedían 1,5) y se sale de la pantalla por arriba y por abajo | Se repite: escamas finas y pegadas, sin anillos, y tan alto como ancho |

- **El Monte Olimpo en oblicuo funciona.** Dentro de la exposición se lee como un volcán y ya no como un disco de roca. Las dos cifras que daba el prompt salieron cerca, pero no clavadas: la caldera es una vez y media mayor de lo pedido, y el conjunto, más chato.
- **Al Everest le faltaba una cifra.** El prompt decía que las laderas llegaran a la base, y llegan casi del todo, pero no decía cuánto de ancha es la montaña. Con el pico vecino salió el doble de ancha que de alta, llenó el ancho de la imagen y los lados quedaron cortados otra vez, aunque menos. El prompt nuevo la pide desde el norte, por donde el Everest se ve como una pirámide sola, y con la proporción en cifras.
- **Lo que mide el catálogo no es siempre lo que más abulta.** Los 100 nm del coronavirus son la envoltura, y las espículas salen del cuadro, como la corona del óvulo. Lo mismo las fibras del bacteriófago, que bajan un 35 % más que la placa, y los flagelos y la pelusa de la bacteria. En este lote, en tres de las nueve el cuadro no es ni el ancho ni el alto del recorte.
- **Las cuentas, mejor de lo que se ve.** Se pedían unas treinta espículas en total, y hay unas cuarenta solo en la cara visible. El prompt nuevo cuenta las que se ven: unas quince, con las del contorno.
- **Un símil arrastra todo lo demás.** El prompt del cabello hablaba de tejas y de capas concéntricas, y salieron tejas gruesas y anillos de madera. El nuevo da las cifras (escamas muy finas, unas diez líneas de borde de abajo arriba, un núcleo de un quinto del ancho) y dice lo que no es: ni anillos, ni corteza, ni fibras sueltas.
- **El generador alarga lo alargado.** El cabello se pidió una vez y media más alto que ancho y salió 1,8 veces. Como su cuadro es el ancho, se sale por arriba y por abajo. El nuevo lo pide tan alto como ancho. Por lo mismo, el prompt del ADN, que está en el lote siguiente, pide ahora una sola vuelta de hélice en vez de una y cuarto.
- **Las proporciones medidas, cuando se piden en cifras, salen.** La bacteria es 3,5 veces más larga que ancha, que es lo pedido y lo que se mide. El bacteriófago, al que el prompt no daba cifras, salió con la cola y la placa del T4 casi exactas.
- **Comprobar contra el prompt no basta.** La revisión dio la bacteria por buena porque cumplía su prompt: el cuerpo, cuatro flagelos y la pelusa. El autor la comparó con otras imágenes de E. coli y no se parecía: en ellas los flagelos son largos y van por detrás. El fallo era del prompt, que pedía los flagelos recogidos para que la imagen cupiera en su cuadro. Con lo aprendido en este mismo lote ya no hace falta, porque el cuadro se mide sobre el cuerpo y lo demás puede sobresalir. El prompt nuevo pide cuatro flagelos algo más largos que el cuerpo, que nacen de los lados y se juntan en un haz por detrás, como cuando la bacteria nada, y fimbrias sueltas, de medio ancho del cuerpo. Siguen acortados, y la ficha lo tendrá que decir: a escala, con el haz asomando unos tres cuerpos por detrás, la imagen mediría unas cuatro veces su cuadro. En muchas ilustraciones los flagelos salen todos de un extremo; los de E. coli nacen repartidos por los lados. El cuerpo, en cambio, puede ser más rechoncho que el nuestro sin estar mal: va de 2,8 a 3,6 veces más largo que ancho según la bacteria y el microscopio.
- **El recorte no ha cambiado.** El coronavirus, el bacteriófago y la bacteria van a la tabla con `huecos`: entre dos espículas, entre las fibras y dentro de los rizos de los flagelos se ve el fondo. Entre los pelos de la bacteria quedan motas oscuras de uno a tres píxeles, que al tamaño de la exposición no se ven.
- **Pesan como las del lote 5** (ver «Cuánto pesa»): 40,5 KB de media en WebP y 28,1 en AVIF, por las dos que se salen de su cuadro.
- **Dos cifras del catálogo para mirar en la integración.** La mitocondria figura con 1 µm de longitud, y la fuente consultada, que es secundaria y una sola, da de 0,5 a 1 µm de diámetro y de 2 a 8 de largo: 1 µm es más bien su grosor. El bacteriófago figura con 200 nm, y un T4 mide unos 235 de la cabeza a la placa, sumando las medidas de sus partes. No se ha tocado nada: el encargo es no cambiar código todavía.
- **Dentro de la exposición**, en una copia de prueba con cuarenta y tres imágenes (las treinta y cuatro que valían y las nueve del lote) y sin tocar el repositorio: se abren en Chromium sin errores de consola, a 1200 × 675, a 390 × 664 y a 664 × 390. El rótulo se pinta encima de las espículas del coronavirus y de las fibras del bacteriófago, que es lo ya apuntado en «La integración». El base64 del glóbulo rojo y el del Everest también contienen `NaN`.
- **Sin probar todavía**: los cuerpos con luz propia, los modelos moleculares, los objetos difusos con el prompt corregido y una imagen que haya que voltear.

## Lo que enseñó el lote 7

El autor generó con ChatGPT las diez imágenes del lote 7: el cabello, el coronavirus, la bacteria y el Everest, que se repetían, y seis de átomos y moléculas, del ADN a un rinovirus. Nueve vinieron en un zip, y el Everest, aparte y algo después. Se revisaron el 12 de diciembre de 2026, y el coronavirus, dos veces: la segunda, porque el autor vio que las espículas no salían hacia fuera. Las diez llegaron en PNG de 1254 × 1254 px, sobre un fondo liso de entre `#02061a` y `#04091d`. Están enteras, y el margen menor es de un 3,7 %, en la punta del haz de flagelos de la bacteria. Los prompts del rinovirus y del coronavirus que hay más abajo son ya los corregidos.

Como en el lote 6, cada imagen se ha comparado con lo que se ha medido del objeto. Las fuentes están en «Qué está contrastado y qué no».

| Imagen | El cuadro, en píxeles del recorte | Bien | Mal | Qué se hace |
|---|---|---|---|---|
| Cabello humano, repetido | El grosor, que es el ancho: 592 | Ya es un pelo: un cilindro liso con once bordes de escama finos y ondulados, pegados al tallo, el corte limpio y sin anillos y una médula de un quinto del ancho. Hay un borde cada 12 µm; en un pelo de verdad, con láminas de 50 µm solapadas hasta cinco sextos, uno cada 8 µm o más | Es 1,84 veces más alto que ancho, y se pedía tan alto como ancho. El del lote 6 salió 1,82 veces más alto | Vale. Lo que sobresale del cuadro se resuelve en la integración |
| Coronavirus, repetido | El diámetro de la envoltura, sin las espículas: 826, de los 1000 de ancho | Dieciséis espículas a la vista, contando las once del contorno: se pedían unas quince, y en el SARS-CoV-2 se han contado 24 ± 9 por partícula. Cada una, una cabeza de tres lóbulos sobre un tallo. Las once del contorno salen hacia fuera: se apartan de la dirección radial 4° de mediana y 16° como mucho | Las cinco de la cara que mira al espectador apuntan todas hacia lo alto de la imagen, entre 58° y 93° (90° es derecho hacia arriba), estén donde estén en la esfera: cuatro de las cinco se apartan de la dirección radial entre 65° y 176°. Están dibujadas enteras, de 0,15 a 0,16 diámetros del pie a la punta, como las del contorno (de 0,13 a 0,15), cuando una espícula perpendicular a la membrana se vería allí en escorzo, de 0,05 a 0,12. Dos nacen del mismo punto, abajo a la derecha: a la escala de una partícula de 91 nm, sus pies distan 1,7 nm y cada tallo mide 2,9 de grueso; las dos parejas siguientes están a 19 y 20 nm. Y siguen cortas: lo que sobresalen las del contorno es un 11 % del diámetro de la envoltura, de un 7 a un 15 %; se pedía un 20 % y lo medido es un 22 %. Las del lote 6, medidas de la misma manera, un 13 % | Se repite: todas perpendiculares a la membrana, las de la cara en escorzo y la del centro de punta, y cada una con su pie |
| Bacteria E. coli, repetida | La longitud del cuerpo, sin las fimbrias ni los flagelos: 702, de los 1134 de ancho | El cuerpo es 3,1 veces más largo que ancho (medido, de 2,8 a 3,6). Cuatro flagelos finos y ondulados de 0,64, 0,67, 0,90 y 0,97 cuerpos de largo, trazados a mano sobre la imagen: dos nacen de los lados y dos del casquete de detrás, de puntos distintos, y se juntan en un haz que asoma 0,56 cuerpos por detrás. Las fimbrias son pelos sueltos | Los flagelos se pedían algo más largos que el cuerpo y son algo más cortos; los de verdad miden unas tres veces el cuerpo. Las fimbrias miden un quinto del ancho del cuerpo, entre 0,11 y 0,15 µm; se pedía la mitad del ancho, y las de verdad miden de 0,2 a 2 µm | Vale. La ficha dirá que los flagelos y las fimbrias están acortados |
| Hélice de ADN | El diámetro, que es el ancho: 514 | Dextrógira en los dos cruces, con una vuelta justa, dos cintas y peldaños planos | Es 2,09 veces más alta que ancha: se pedía 1,67 y lo medido es 1,7. Tiene unos doce peldaños por vuelta, y se pedían diez, que es lo medido. Los dos surcos son iguales, y se pedían uno ancho y otro estrecho | Vale, encogida en vertical al incrustarla hasta 1,7 veces (factor 0,81). La ficha dirá lo de los surcos y los peldaños |
| Hemoglobina | El diámetro: 1040, la media del ancho y el alto | Cuatro subunidades en dos colores, con las del mismo color en diagonal, como en la molécula, donde cada cadena alfa toca a las dos beta y no a la otra alfa. Cuatro discos, uno en cada subunidad | Los discos, que son los grupos hemo, están a flor de superficie, como se pedía. En la molécula cada uno va metido en un hueco de su cadena | Vale. La ficha lo dirá |
| Anticuerpo | La dimensión mayor de la Y, que es el ancho: 1010 | Una Y de tres lóbulos de tamaño parecido, con las puntas de los brazos de otro color | Los brazos se abren unos 115° y se pedían 60°. No está mal, porque la molécula es flexible: en una IgG3 se han medido 136° de media al microscopio electrónico. Los lóbulos son de 2,2 a 2,6 veces más largos que gruesos, y un brazo de verdad, 1,6 | Vale. La ficha dirá que los lóbulos están estilizados |
| Transistor de un chip | La dimensión mayor, que es el ancho: 1037 | Un solo dispositivo: la base, la aleta y la puerta, que la abraza por arriba y por los dos lados, con los extremos de la aleta más gruesos y más claros | La aleta es el doble de alta que gruesa, y una de verdad, unas seis veces y media: 7 nm por 46 en el proceso de 10 nm de Intel | Vale como esquema. La ficha lo dirá |
| Ribosoma | El diámetro del cuerpo, sin la hebra: 978, la media de su ancho y su alto, de los 1061 de ancho | Dos subunidades desiguales, la pequeña encima, y la hebra de ARN mensajero asomando un 7 y un 5 % por los lados | Nada | Vale |
| Rinovirus | El diámetro: 1035, la media del ancho y el alto | Sin envoltura ni espículas. Una meseta en estrella de cinco puntas en cada vértice, rodeada de un surco más oscuro, que es lo que tiene la cápside de verdad | Enseña siete estrellas, una en el centro y seis alrededor. Las estrellas son los vértices del icosaedro, que tiene doce: mirándolo desde uno se ven ese y los cinco que lo rodean, seis en total, y con seis alrededor de uno no hay icosaedro. Es un 7 % más alto que ancho | Se repite: exactamente seis estrellas, una en el centro y cinco alrededor |
| Everest, tercera versión | De la base a la cima, que es el alto: 548, de un recorte de 1036 × 548 | Una sola pirámide, sin pico vecino ni penacho, con la cima casi en el centro (a 0,52 del ancho) y las dos laderas enteras hasta una base recta, con una pendiente media de 46° y 48°. Sin cortes a plomo: 7 y 6 px en los lados, de 548 de alto. Bandas horizontales de roca y nieve y un corredor de nieve en el centro de la cara | Es 1,89 veces más ancho que alto, y se pedía 1,33. El del lote 6 salió 2,02 veces, y el del lote 5, 1,6 con los lados cortados | Vale. Dentro de la exposición cabe y no tapa a los objetos de al lado |

- **Las cuentas salen y las proporciones no.** Se pedían unas quince espículas a la vista y hay dieciséis; una vuelta de hélice, y hay una; cuatro flagelos, cuatro subunidades con sus cuatro discos, tres lóbulos: todo eso salió. En cambio, ninguna proporción salió como se pidió. Las espículas, de un quinto del diámetro, miden un 11 %. El cabello, tan alto como ancho, es 1,84 veces más alto, y pedirlo más corto no lo ha movido: se pidió 1,5 veces en el lote 6 y salió 1,82. La hélice mide 2,09 en vez de 1,67; las fimbrias, un quinto del ancho del cuerpo en vez de la mitad; los brazos del anticuerpo se abren 115° en vez de 60°; el cuerpo de la bacteria es 3,1 veces más largo que ancho en vez de 3,5, y el Everest, 1,89 veces más ancho que alto en vez de 1,33. Lo que el lote 3 decía de las cifras vale para las cuentas. Cuánto mide una parte respecto al todo lo sigue poniendo el generador.
- **Una proporción medida se puede corregir al incrustar.** La hélice salió con el sentido y la vuelta bien, y un 23 % más alta de la cuenta. Una hélice encogida a lo largo de su eje sigue siendo una hélice, con el paso más corto, así que en vez de repetirla se encoge en vertical por 0,81 al reducirla, hasta las 1,7 veces que mide la molécula. Es un número más junto a la imagen, el original no se toca y a la vista no se nota. Con el cabello no se ha hecho: un trozo de pelo puede ser de cualquier largo, no hay proporción medida a la que llevarlo y encogerlo solo serviría para que cupiera, que es cosa de la integración.
- **De las cuatro que se repetían valen tres.** El cabello ya no parece un tronco: sirvió dar las cuentas y decir lo que no es, ni anillos ni corteza. La bacteria tiene los flagelos largos, finos y en un haz por detrás, y las fimbrias sueltas, que es lo que el autor echaba de menos al compararla con otras imágenes. El Everest es por fin una sola pirámide con las dos laderas enteras. El coronavirus lleva las espículas que se han contado, pero se repite otra vez, por hacia dónde apuntan las de la cara y por dónde nacen dos de ellas.
- **Una palabra con dos lecturas sale con la que no era.** El prompt del coronavirus decía de las espículas que «most stand upright and a few lean to one side». Quería decir derechas sobre la membrana, y el generador entendió derechas en la imagen: las cinco de la cara que mira al espectador apuntan hacia lo alto del dibujo, como si estuvieran de pie en él, estén donde estén en la esfera. En el contorno no se nota, porque allí una espícula que sale hacia fuera se ve de perfil de todos modos. El prompt nuevo no usa esa palabra. Dice que cada espícula sale en ángulo recto de la membrana, en sentido contrario al centro de la esfera, y describe lo que se tiene que ver, que es lo que el generador dibuja: las del contorno, de perfil y enteras; las de la cara, más cortas cuanto más cerca del centro de la imagen, con la cabeza más lejos del centro que el pie; una en el centro, de punta, de la que solo se ve la cabeza de tres lóbulos, y cada una con su pie, sin que dos lo compartan. Pide además el tallo tan largo como ancha es la cabeza, para ver si así salen más largas: es un recurso, no una medida. Está sin probar.
- **Al reescribir un prompt se puede perder lo que ya salía bien.** En el lote 6 las espículas salían hacia fuera, con las del centro vistas de punta: aquel prompt decía que sobresalían «like a crown». Se reescribió para que fueran pocas y largas, y la frase nueva sobre su postura cambió la orientación. Una imagen que se repite se revisa al lado de la anterior, y no solo contra su prompt.
- **La revisión no lo vio, y el autor sí.** La primera revisión contó las espículas y midió cuánto sobresalen, que era lo que el prompt cambiaba, y dio la imagen por buena como modelo. El autor vio que las de la cara no parecían salir hacia fuera y que dos estaban muy juntas en la base. Medido después espícula a espícula, con el pie y la cabeza de cada una puestos a mano sobre la imagen, tenía razón en las dos cosas: están en la tabla. Es lo que pasó con la bacteria del lote 6: se comprobó lo que se había pedido y no lo que se ve. De ahí salen dos comprobaciones nuevas de «Cómo hacer la tanda»: hacia dónde apunta lo que sale de una superficie curva, y cada imagen repetida, al lado de la anterior. Con la primera se han vuelto a mirar el polen del lote 6, cuyas espinas salen hacia fuera y se ven en escorzo hacia el centro, y las fimbrias de la bacteria, que se abren hacia fuera: están bien.
- **Las espículas de verdad se inclinan, pero no así.** En el SARS-CoV-2 cada espícula va sobre un tallo articulado y se ladea en cualquier dirección, hasta unos 90°; por encima de unos 50° cada vez hay menos. Para verse como en la imagen, las cinco de la cara tendrían que estar ladeadas 70°, 79°, 90°, 106° y 115° como poco, tres de ellas en el tope o más allá, y todas hacia el mismo lado del dibujo. Y están repartidas al azar, más o menos una por cada 1 000 nm² de membrana: con ese reparto, la vecina más próxima queda a unos 16 nm de media, que es un cálculo para puntos al azar. Dos pies a 1,7 nm, con tallos de 2,9, son un solo pie. El modelo las dibuja todas derechas, sin ladear, y la ficha lo dirá.
- **El Everest vale aunque no dé su cifra.** Se pedía una vez y un tercio más ancho que alto y salió 1,89 veces, casi como el del lote 6. Pero aquel tenía dos picos y los lados a plomo, y tapaba al Burj Khalifa. Este es una sola pirámide, y como las laderas se apartan de las esquinas de la base, dentro de la exposición, a 1200 × 675, el Burj Khalifa queda libre, a unos 65 px de la ladera. Se sale del halo del foco, su esquina derecha queda debajo de la ficha cuando está abierta y, en un móvil en vertical, la base ocupa todo el ancho. Su ficha pedía comprobar que no pasara de una vez y media: era una cifra puesta a ojo, y lo que decide es verlo en su sitio. Repetirlo otra vez para acercarlo a 1,33 no tiene visos de salir: en tres intentos ha dado 1,6, 2,02 y 1,89.
- **Los modelos moleculares se leen a la primera.** Los seis salieron como modelos de superficie limpios, sin átomos ni cintas, con el aire de la serie, los colores pedidos y cada parte en su sitio. Cuatro valen tal como salieron; el ADN, con la proporción corregida, y el rinovirus se repite por una cuenta.
- **Lo que el prompt no cuenta lo decide el generador.** El prompt del rinovirus pedía una meseta en estrella en cada vértice, sin decir cuántas se ven, y salieron siete, colocadas como no las coloca un icosaedro. El nuevo dice desde dónde se mira y cuántas hay a la vista: seis, una en el centro y cinco alrededor, cerca del borde. Como las cuentas salen, debería bastar un intento.
- **Casi nada de esto se ve sin medir, y lo que se ve hay que mirarlo.** A simple vista las diez están bien. La estrella de más, las espículas a medio tamaño, la hélice estirada y los hemos a flor de superficie salen de poner cada imagen al lado de lo que se ha medido del objeto, también en lo que el prompt pedía a propósito. Lo de las espículas sí se ve, mirando la imagen entera y no solo lo que se iba a medir: lo vio el autor.
- **El cuadro no es el recorte en tres de las diez**: la envoltura del coronavirus, el cuerpo de la bacteria y el cuerpo del ribosoma sin la hebra. Los dos primeros se han medido como en el lote 6, y el ribosoma, como la bacteria. En el cabello y en el ADN el cuadro es el ancho, y la imagen mide de alto 1,84 y 1,7 veces su cuadro. En el Everest es el alto, y la imagen mide de ancho 1,89 veces su cuadro.
- **El recorte no ha cambiado.** El ADN y la bacteria van a la tabla con `huecos`: entre los peldaños y dentro de los rizos de los flagelos se ve el fondo.
- **Pesan menos que las de los lotes 5 y 6** (ver «Cuánto pesa»): 30,4 KB de media en WebP y 22,9 en AVIF, con el Everest, y los seis modelos moleculares, 22,8 y 18,0.
- **Tres cifras del catálogo para mirar en la integración.** El transistor figura con 20 nm de «tamaño aproximado». Es más o menos el largo de la puerta, que mide 18 nm en el proceso de 10 nm de Intel, mientras que cada transistor de una aleta ocupa unos 54 × 34 nm, lo que separa una puerta de la siguiente por lo que separa una aleta de la siguiente. El ribosoma figura con 25 nm, y el de E. coli mide 21. El anticuerpo figura con 12 nm de «diámetro», y su dimensión mayor, medida por dispersión de rayos X, va de 15 a 16 nm. El ADN (2 nm) y el rinovirus (30 nm) cuadran con lo consultado, y los 6 nm de la hemoglobina no se han contrastado. No se ha tocado nada: el encargo es no cambiar código todavía.
- **Dentro de la exposición**, en una copia de prueba con cuarenta y nueve imágenes (las treinta y nueve que valían, el Everest del lote 6 y las nueve del lote) y sin tocar el repositorio: se abren en Chromium sin errores de consola, a 1200 × 675, a 390 × 664 y a 664 × 390, y también en inglés. El cabello y el ADN caben en la pantalla, pero el rótulo se pinta encima de ellos y en un móvil llegan a los botones de arriba. La punta del haz de la bacteria roza a la mitocondria de al lado. El base64 del transistor, el del rinovirus y el del cabello también contienen `NaN`. Una segunda copia, con el Everest nuevo en lugar del del lote 6, se abre igual, sin errores de consola, a los tres tamaños y en inglés; el base64 del Everest nuevo no contiene `NaN`.
- **Sin probar todavía**: los cuerpos con luz propia, los objetos difusos con el prompt corregido y una imagen que haya que voltear.

## Lo que enseñó el lote 8

El autor generó con ChatGPT las nueve imágenes del lote 8: el coronavirus y el rinovirus, que se repetían, y los siete objetos difusos, de la nebulosa del Cangrejo al universo observable. Vinieron en un zip con diez archivos, porque el rinovirus estaba dos veces, idéntico byte a byte. Se revisaron el 13 de diciembre de 2026. Las nueve llegaron en PNG de 1254 × 1254 px: los dos virus, sobre un fondo liso de `#03081c` y `#04091c`, y los siete difusos, sobre negro, con el marco a 3 niveles de 255 como mucho. Están enteras: en los virus el margen menor es de un 5,8 %, y en los difusos, medido donde el brillo cae al 5 % del máximo, de un 3,0 %, en un extremo de Andrómeda. El prompt de la nebulosa de Orión que hay más abajo es ya el corregido.

Los dos virus se han comparado con lo que se ha medido de ellos y con su versión anterior. Los siete difusos son los primeros de su estilo desde el piloto, y cinco son del grupo A, que se revisa al lado de una foto real. Aquí no ha habido foto al lado: se han comparado con las cifras de las fuentes (tamaños, proporciones, magnitudes y posiciones) y, en lo demás, con el recuerdo de las fotografías. Las fuentes están en «Qué está contrastado y qué no».

| Imagen | El cuadro, en píxeles del recorte | Bien | Mal | Qué se hace |
|---|---|---|---|---|
| Coronavirus, tercera versión | El diámetro de la envoltura, sin las espículas: 805, de los 1000 de ancho | Diecisiete espículas a la vista: diez en el contorno, seis en la cara que mira al espectador y una en el centro, vista de punta, de la que solo se ve la cabeza de tres lóbulos. Todas salen hacia fuera: las del contorno se apartan de la dirección radial 6° de mediana y 11° como mucho, y las seis de la cara, 9° de mediana y 21° como mucho; en el lote 7, cuatro de las cinco de la cara se apartaban entre 65° y 176°. Las de la cara se ven en escorzo: miden de 0,10 a 0,12 diámetros del pie a la cabeza, y las del contorno, de 0,12 a 0,15. Cada una tiene su pie: los dos más próximos distan 19 nm a la escala de una partícula de 91 nm, con tallos de 3,3 nm de grueso | Siguen cortas: las del contorno sobresalen un 13 % del diámetro de la envoltura, de un 11 a un 15 %; se pedía un 20 % y lo medido es un 22 %. Las del lote 7 sobresalían un 11 %, y las del lote 6, un 13 %. Las de la cara están menos en escorzo de lo que les tocaría si salieran perpendiculares del todo: como si se ladearan entre 18° y 32°, que es algo que las de verdad hacen | Vale. La ficha dirá que las espículas están a poco más de la mitad de su tamaño |
| Rinovirus, repetido | El diámetro: 1093, la media del ancho y el alto | Seis estrellas a la vista, una en el centro y cinco alrededor, como en un icosaedro mirado desde un vértice. Las cinco de alrededor están cada 72° más o menos, de 67° a 77°, y cada una, rodeada de su surco. Sin envoltura ni espículas. Es tan ancho como alto (0,993) | Las cinco de alrededor quedan a 0,81 del radio, con los centros puestos a mano; en un icosaedro quedan a 0,89, más cerca del borde. No se nota | Vale |
| Nebulosa del Cangrejo | El eje mayor: 1148, medido a lo largo del eje, que está inclinado 16° | Un óvalo 1,42 veces más largo que ancho, y la de verdad mide 7 por 5 minutos de arco, 1,4 veces. Una maraña de filamentos finos en naranja y rojo con toques de verde, un resplandor azulado y liso dentro y una sola estrella blanca en el centro, donde está el púlsar | El eje largo se pedía horizontal. Se parece a las fotografías más conocidas en los colores, que son los que describe el prompt, y no en el dibujo de los filamentos (comparado de memoria) | Vale |
| Nebulosa de Orión | La dimensión mayor: 1117, medida a lo largo del eje mayor | La nube: un abanico abierto hacia abajo, 1,2 veces más ancho que alto, con el corazón brillante arriba, dos alas rosadas y asalmonadas, un velo malva entre ellas y la muesca oscura que entra desde arriba a la izquierda hasta el corazón. Cuatro estrellas, que es la cuenta que se pedía: en el piloto salieron tres | Las cuatro estrellas son idénticas y están en las esquinas de un cuadrado perfecto. Los cuatro lados miden entre 35,2 y 35,6 px, y las cuatro tienen el mismo pico de brillo (253 o 254 de 255), el mismo núcleo blanco, de 5 o 6 px, y el mismo resplandor, de 9 a 11 px a media altura. Son los únicos cuatro puntos blancos de la imagen. Las del Trapecio de verdad son de magnitud 5,1, 6,7, 6,7 y 7,9, y forman un cuadrilátero torcido de 21 por 16 segundos de arco, con lados de 8,7, 12,5, 13,3 y 19,3. Las dos alas son casi iguales, como las de una mariposa | Se repite, con las cuatro estrellas descritas una por una. Lo vio el autor |
| Gran Nube de Magallanes | La dimensión mayor: 1105, medida a lo largo del eje mayor, que está inclinado 25° | Una nube irregular de estrellas con una barra cálida que mide un tercio de la nube (0,35) y está algo descentrada, a 0,10 radios del centro. Grumos azules alrededor y varias nebulosas rosas; la mayor, encima del extremo izquierdo de la barra, que es donde está la Tarántula: justo al norte del extremo oriental | Los grumos azules de arriba forman un arco que parece un brazo, y se pedía que no hubiera brazos claros. No estorba | Vale |
| Vía Láctea | El diámetro del disco: 1073, la media del ancho y el alto | Una espiral barrada vista de frente, redonda (0,99), con la barra dorada, dos brazos que salen de sus extremos y, entre ellos, otros más finos: un anillo a media distancia del borde corta siete u ocho. Nubes azules, nudos rosas y vetas de polvo. No es la ilustración de la NASA que sale en todas partes, que tiene dos brazos gruesos y bien separados (comparado de memoria, sin tenerla al lado), y no lleva el Sol ni rótulos | Los dos brazos principales destacan poco sobre los demás, y se pedían claros | Vale. Es una reconstrucción, y la ficha lo dirá |
| Galaxia de Andrómeda | El eje mayor: 1180, medido a lo largo del eje, que está inclinado 6,5° | Un disco muy inclinado, con el núcleo dorado, brazos azulados muy enrollados, vetas de polvo y nudos rosas. Sola, sin sus galaxias satélite | Es 3,5 veces más larga que ancha, y se pedían unas tres. En los catálogos mide 178 por 63 minutos de arco, 2,8 veces, y un disco plano inclinado 77°, como está, daría 4,4: queda entre las dos. El eje largo se pedía horizontal. Las vetas de polvo la rodean entera, y se pedían en el lado cercano | Vale |
| Cúmulo de Virgo | El diámetro del enjambre: 1096, la media del ancho y el alto | Un enjambre redondo de galaxias, más apretado hacia el centro: casi todas, elípticas doradas, con algunas espirales azuladas y discos de canto. Una gigante redonda algo a la izquierda del centro, a 0,12 radios, y a su derecha una cadena de cuatro galaxias brillantes. Sin arcos de lente gravitatoria | Hay alrededor de un millar de galaxias, de 980 a 1 600 picos de brillo según el umbral, y se pedían unos cientos; el cúmulo tiene 1 277 catalogadas, así que no desentona. La gigante ocupa un 16 % del ancho del cúmulo, a media altura de su brillo: M87 mide en los catálogos unos 7 minutos de arco en un cúmulo de unos 10 grados, poco más de un 1 % | Vale. La ficha dirá que las galaxias van dibujadas mayores de lo que les toca |
| Universo observable | El diámetro de la esfera: 1117, la media del ancho y el alto | Una bola redonda (1117 × 1116 px) llena de una red de filamentos violetas con nudos brillantes y burbujas oscuras, igual de fina en toda la bola, con un borde pálido y fino y un punto amarillo en el centro | Nada | Vale. Es una imagen de concepto, y la ficha lo dirá |

- **Una cuenta sale, pero puede salir dibujada como una figura regular.** El prompt de la nebulosa pedía «exactly four tiny blue-white stars, close together at the four corners of a small trapezium», después de que en el piloto salieran tres. Salieron cuatro, y la cuenta es lo único que se cumplió: son cuatro puntos iguales en las esquinas de un cuadrado, como el cuatro de un dado, en mitad de la zona más brillante. Es lo primero que se ve, y lo vio el autor. Medido, no hay duda: los cuatro lados miden lo mismo, con menos de medio píxel de diferencia, y las cuatro estrellas tienen el mismo brillo, el mismo tamaño y el mismo resplandor. Se parece a lo que pasó con el rinovirus del lote 7, que salió con siete estrellas bien ordenadas, una en el centro y seis alrededor: en los dos casos el generador ordenó lo que contaba en una figura regular. De ahí sale una comprobación nueva de «Cómo hacer la tanda».
- **El Trapecio de verdad no es regular en nada.** Sus cuatro estrellas son de magnitud 5,13, 6,70, 6,72 y 7,90: la más brillante luce algo más de cuatro veces lo que las dos siguientes y unas trece veces lo que la más débil, y dos de ellas son además binarias eclipsantes, que se apagan de vez en cuando. Por sus coordenadas, forman un cuadrilátero de 21 segundos de arco de ancho por 16 de alto, con lados de 8,7, 12,5, 13,3 y 19,3. Con el norte arriba, la más brillante queda abajo; las dos medianas, a izquierda y derecha, y la más débil, pegada encima de la de la derecha. El prompt nuevo las describe así, una por una, que es lo que funcionó con las espículas del coronavirus: decir lo que se tiene que ver. Dice además lo que no deben formar (un cuadrado, un rectángulo, un rombo, una cruz o una fila) y que cada una es un punto de borde suave visto a través del gas, no un punto nítido delante de él. Está sin probar.
- **A escala, el Trapecio no se vería.** Mide unos 21 segundos de arco en una nube de más de un grado: 66 por 60 minutos de arco, según la fuente consultada, que en su tabla da 85 por 60. Es en torno a medio centésimo del ancho de la nube, unos dos píxeles con la nebulosa en foco. En la imagen del lote 8 el cuadrado mide un 3,2 %, seis veces más. Es una licencia necesaria, y la ficha la dirá. El prompt nuevo pide un grupo pequeño con las estrellas separadas, sin cifra, porque las proporciones no salen.
- **Un símil se dibuja al pie de la letra, otra vez.** El prompt comparaba la nube con «a bird with its wings spread», y salió con dos alas casi iguales, como una mariposa: el brillo de una mitad y el de la otra reflejada, con el eje por las estrellas, tienen una correlación de 0,88 (una medida que resultó no distinguir nada: ver «Lo que enseñó el lote 9», donde se compara el contorno de las dos alas). El prompt nuevo no lleva el pájaro y dice que las dos alas no son simétricas, una más larga y más deshilachada que la otra, sin decir cuál: cuál lo es en la nebulosa de verdad no se ha contrastado.
- **El coronavirus sale a la tercera.** El prompt del lote 7 decía «most stand upright», y las espículas de la cara salieron de pie en la imagen. El nuevo no usaba esa palabra y describía lo que se tiene que ver: las del contorno, de perfil; las de la cara, en escorzo, con la cabeza más lejos del centro que el pie; una en el centro, de punta, y cada una con su pie. Salió todo eso al primer intento. Se ha medido espícula a espícula, como en la segunda revisión del lote 7, y se ha puesto al lado de aquella imagen. Lo que no salió es la proporción: pedir el tallo tan largo como ancha es la cabeza no las alargó, y sobresalen un 13 % del diámetro donde se pedía un 20 %. En tres intentos han dado 13, 11 y 13 %. No se repite por eso, y la ficha dirá que están a poco más de la mitad de su tamaño.
- **El rinovirus, a la segunda.** Decir desde dónde se mira y cuántas estrellas hay a la vista bastó: seis, una en el centro y cinco alrededor. Están algo más cerca del centro que en un icosaedro, a 0,81 del radio en vez de 0,89, y no se nota. Al lado de la del lote 7 no ha perdido nada: cada estrella sigue rodeada de su surco, que es el cañón de la cápside de verdad, y ahora se ve mejor.
- **Los difusos salen a la primera, menos el que lleva una cuenta.** Los seis que valen tienen el mismo aire, más pictórico de lo que pide el bloque de estilo, sobre negro exacto y con la luz apagándose antes del borde. Lo que el prompt describía con su sitio ha salido en su sitio: la nebulosa rosa mayor de la Nube de Magallanes, encima del extremo izquierdo de la barra; la galaxia gigante de Virgo, con su cadena al lado; el punto amarillo, en el centro del universo observable, y la estrella, en el centro del Cangrejo. Las proporciones, otra vez, no del todo: Andrómeda es 3,5 veces más larga que ancha y se pedían unas tres, y los dos ejes largos que se pedían horizontales están inclinados 16° y 6,5°. Y «a few hundred» galaxias fueron alrededor de un millar: un número redondo no es una cuenta.
- **El borde de un objeto difuso es un convenio, y hay que decir cuál.** El cuadro de estos siete se ha medido donde el brillo cae al 5 % del máximo. En los cuatro en que el catálogo mide un eje mayor o una dimensión mayor (el Cangrejo, Orión, la Nube de Magallanes y Andrómeda), el lado del cuadro es lo que mide la nube a lo largo de su eje principal, que no siempre es el ancho de la imagen: está inclinado 16° en el Cangrejo, 25° en la Nube y 6,5° en Andrómeda. En los tres en que mide un diámetro (la Vía Láctea, Virgo y el universo), es la media del ancho y el alto. Con el umbral al 1 % o al 10 % del máximo, el tamaño cambia entre un 1 y un 4 %. En los difusos el cuadro nunca es el recorte: el recorte llega hasta donde queda algo de luz. En el coronavirus tampoco: el cuadro es la envoltura, y la imagen mide 1,24 veces su cuadro de ancho y 1,27 de alto.
- **El recorte ha cambiado en los difusos.** Un solo píxel de brillo 3, en una esquina del original de la nebulosa, llevaba su caja hasta el borde de la imagen. Ahora, en el estilo difuso, un píxel solo cuenta para la caja si tiene vecinos encendidos: cinco de los nueve de su entorno. Con la nebulosa del piloto la caja cambia 5 px de 1099; en las imágenes opacas no cambia nada. Los seis difusos nuevos van a la tabla del recorte con su estilo.
- **Los difusos pesan casi el doble de lo que se contaba** (ver «Cuánto pesa»): sin canal alfa, 18,9 KB de media en WebP y 13,9 en AVIF, donde la nebulosa del piloto pesaba 10,3 y 8,0. Con canal alfa serían 98 y 53. Con ellos la extrapolación en WebP sube a 1,7 MB por la red y se pasa por poco del tope propuesto; en AVIF se queda en 1,2 MB.
- **Una cifra del catálogo para mirar en la integración.** La nebulosa del Cangrejo figura con 11 años luz de «diámetro». Con los 7 por 5 minutos de arco y los 2 kpc del catálogo de restos de supernova consultado salen 13,3 por 9,5 años luz: los 11 son más bien la media de los dos ejes. Si el cuadro es el eje mayor, como ahora, la nebulosa se dibuja un 17 % más pequeña de la cuenta; si fuera la media de los dos ejes, a su tamaño. No se ha tocado nada: el encargo es no cambiar código todavía. Los 24 años luz de la nebulosa de Orión cuadran con sus 66 por 60 minutos de arco a 1 350 años luz, que dan 26 por 24.
- **Dentro de la exposición**, en una copia de prueba con cincuenta y seis imágenes (las cuarenta y siete que valían y las nueve del lote) y sin tocar el repositorio: se abren en Chromium sin errores de consola, a 1200 × 675, a 390 × 664 y a 664 × 390, y también en inglés. Detrás de los siete difusos se transparenta el disco del halo del foco, como pasó con la nebulosa del piloto: tendrán que ir sin él. En la copia van con su canal alfa; sin él no se han visto dentro de la exposición, solo comparados aparte. El rótulo del coronavirus se pinta encima de las espículas de abajo, como en el lote 7. El base64 de tres de las nuevas (la Nube de Magallanes, la Vía Láctea y el universo observable) también contiene `NaN`: con ellas son ocho, porque el del rinovirus nuevo no lo contiene.
- **Sin probar todavía**: los cuerpos con luz propia, que son las siete estrellas; el prompt nuevo de la nebulosa de Orión; los objetos difusos sin canal alfa dentro de la exposición, y una imagen que haya que voltear.

## Lo que enseñó el lote 9

El autor generó con ChatGPT las ocho imágenes del lote 9: la nebulosa de Orión, que se repetía por segunda vez, y las siete estrellas, que eran el lote dudoso. Vinieron en un zip y se revisaron el 13 de diciembre de 2026. Las ocho llegaron en PNG de 1254 × 1254 px: las siete estrellas, sobre un fondo liso de entre `#020517` y `#050919`, y la nebulosa, sobre negro, con el marco a 3 niveles de 255 como mucho. Están enteras: el margen menor es de un 4,1 % en la nebulosa, medido donde el brillo cae al 5 % del máximo; de un 5,9 % en el Sol, de un 9,0 % en los cuatro discos lisos y de un 7,2 % en el disco de Stephenson 2-18, sin contar su franja borrosa. Los prompts de Arturo y Aldebarán que hay más abajo son ya los corregidos.

La nebulosa se ha comparado con la del lote 8, con el Trapecio de verdad y con lo que dicen las fuentes de su forma. Las estrellas, con lo que se sabe de cada una, que es muy desigual: del Sol hay retratos; de Betelgeuse, imágenes borrosas, y de las otras cinco, el tamaño y el color. Tampoco aquí ha habido foto al lado. Las fuentes están en «Qué está contrastado y qué no».

| Imagen | El cuadro, en píxeles del recorte | Bien | Mal | Qué se hace |
|---|---|---|---|---|
| Nebulosa de Orión, tercera versión | La dimensión mayor: 1190, medida a lo largo del eje mayor, que está inclinado 22° | Cuatro estrellas distintas en un cuadrilátero torcido, como se pedía: la más brillante, abajo, con 140 px saturados y 27 px de ancho a media altura; a la derecha y a la izquierda, dos medianas, con 27 y 18 px saturados y 11 y 8 de ancho, y encima de la de la derecha, la más débil, sin píxeles saturados y de 3 px. Los cuatro lados son distintos: 29, 85, 77 y 138 px. Con la distancia entre las dos de los extremos como unidad, la de la izquierda cae en su sitio y la más brillante, a poco más de una décima del suyo. La nube, en abanico abierto hacia abajo, 1,2 veces más larga que ancha, con la muesca oscura que entra desde arriba a la izquierda hasta el corazón. Las alas ya no son iguales: la izquierda llega un 7 % más lejos, baja 78 px más y ocupa un 13 % más | La más débil está más pegada a su vecina que la de verdad, a 0,20 de la unidad en vez de a 0,42, y el grupo sale 2,1 veces más ancho que alto, donde el de verdad lo es 1,3. El contraste entre las estrellas va subido: la más brillante luce 5,7, 9,2 y 37 veces lo que las otras, y en el Trapecio, 4,3, 4,2 y 12,8. El grupo ocupa un 12 % del largo de la nube: unas veinte veces más de lo que le toca. Los colores son más pálidos que en el lote 8 y los filamentos, más blandos | Vale. La ficha dirá que las estrellas van unas veinte veces mayores |
| Sol | El diámetro del disco: 1090, la media del ancho y el alto; el círculo ajustado al borde mide 1085 | Redondo (0,998) y de borde nítido, de 13 px. El centro, amarillo claro, y el borde, naranja: a 0,9 radios el brillo es el 65 % del del centro. Grano fino por todo el disco. Tres grupos de manchas, cada uno con una mancha principal de núcleo oscuro y orla gris y dos pequeñas al lado, a 24° norte, 16° norte y 26° sur si el ecuador es la horizontal: en las dos bandas donde salen. La mancha mayor mide el 2,5 % del diámetro, unos 35 000 km, casi tres Tierras. Zonas algo más claras cerca del borde, que es donde se ven las fáculas. Sin llamas, rayos ni corona | El grano mide 14,5 px de una celda a la siguiente, el 1,3 % del diámetro: unos 18 500 km, más de diez veces la granulación de verdad, que a este tamaño mediría un píxel. Dos de los tres grupos están uno encima del otro, a la misma distancia del ecuador. El color es el del convenio: el Sol, visto desde el espacio, es blanco | Vale. La ficha dirá lo del color y lo del grano |
| Sirio A | El diámetro: 1015, la media del ancho y el alto | Liso: lo que varía el brillo dentro del disco, quitado el oscurecimiento del borde, no pasa del 0,5 %. Blanco en el centro y azul pálido en el borde (`#b1dffd` a 0,9 radios). Borde nítido, de 2,5 px | Es un 1,1 % más alto que ancho (1009 × 1021 px), como los otros tres discos lisos de su conversación | Vale |
| Arturo | El diámetro: 1012 | Redondo, salvo ese 1,1 %. Del amarillo anaranjado (`#fccb14`) al naranja (`#fd6e01`): a 0,9 radios, el 66 % del brillo del centro | El moteado, que se pedía «very faint, soft, coarse», se ve bien: un 4 % de variación. Y es grueso: 156 px de una mancha clara a la siguiente, el 15,5 % del diámetro, seis o siete a lo ancho. Las simulaciones dan para una gigante así celdas de entre el 1,7 y el 2,9 % del diámetro, de 35 a 60 a lo ancho | Sirve como imagen imaginada. Se repite con grano fino, por elección del autor |
| Aldebarán | El diámetro: 1012 | Del naranja (`#fda404`) al rojo anaranjado (`#f93601`): a 0,9 radios, el 53 % del brillo del centro | El mismo moteado, más marcado: un 6,5 % de variación y 173 px de una mancha a la siguiente, el 17 % del diámetro, seis a lo ancho. Las simulaciones dan celdas de entre el 2,5 y el 4,5 %, de 20 a 40 a lo ancho | Sirve como imagen imaginada. Se repite con grano fino, por elección del autor |
| Rigel | El diámetro: 1015 | Liso: un 1 % de variación como mucho. Casi blanco en el centro (`#f5fdfd`) y azul hacia el borde | El azul del borde (`#2ba2fd` a 0,9 radios) es mucho más vivo que el «clear blue» que se pedía y que el de la estrella, que es blanca azulada. Es el del icono de ahora. Un 1,1 % más alto que ancho | Vale. La ficha dirá que el azul va subido |
| Betelgeuse | El diámetro: 989, el del círculo ajustado a donde el disco cae a la mitad; con su franja borrosa la imagen mide 1,06 veces el cuadro | No es redonda del todo, como se pedía: el radio va de 0,97 a 1,03 veces su media. Pocas manchas enormes, claras y oscuras: de una clara a la siguiente hay medio diámetro. La mitad de abajo, más oscura | El borde es mucho más borroso que el «soft, slightly fuzzy edge» que se pedía: 48 px del 90 al 10 % del brillo, un 4,9 % del diámetro. Y «a little dimmer» fue bastante más: la mitad de abajo tiene el 79 % del brillo medio y la de arriba, el 121 %; el tercio de abajo, el 56 % | Vale. Se recorta con el borde difuso. La ficha dirá que así se la vio a finales de 2019 |
| Stephenson 2-18 | El diámetro: 1031, medido igual; con su franja, 1,07 veces el cuadro | Carmesí oscuro (`#b50301` en el centro), con el contorno abollado, de 0,96 a 1,06 veces el radio medio, y pocas manchas enormes | El borde, aún más borroso: 59 px, un 5,7 % del diámetro. Tiene el mismo reparto de luces que Betelgeuse, que se hizo justo antes en la misma conversación: lo más claro, arriba a la izquierda (1,5 veces el brillo medio; en Betelgeuse, 1,4), y lo más oscuro, abajo a la izquierda (0,6 y 0,7). No se le pidió | Vale. Se propone voltearla en horizontal al incrustarla |

- **La nebulosa de Orión sale a la tercera, con las estrellas descritas una por una.** El prompt decía dónde va cada una («the lowest of the four […] is clearly the brightest», «one at the left-hand end of the group and one at the right-hand end», «the fourth star, just above the right-hand one») y qué no debían formar. Salió eso: cuatro estrellas distintas en un cuadrilátero torcido, con los cuatro lados diferentes, donde en el lote 8 medían los cuatro entre 35,2 y 35,6 px. Puestas al lado de las de verdad, con la distancia entre las dos de los extremos como unidad, la de la izquierda cae en su sitio y la más brillante, a poco más de una décima. La más débil queda más pegada a su vecina que la de verdad y el grupo sale más aplastado. No se repite por eso: lo que se ve es un grupo desigual y descolocado, que es lo que es el Trapecio.
- **«Hardly more than a speck» fue una mota.** La más brillante luce 5,7 veces lo que la de la derecha, 9,2 lo que la de la izquierda y 37 lo que la más débil, medido como la luz que cada una suma sobre el gas de justo alrededor. En el Trapecio de verdad son 4,3, 4,2 y 12,8 veces. El orden es el bueno y el contraste va subido.
- **A escala, el Trapecio seguiría sin verse.** En la imagen el grupo ocupa un 12 % del largo de la nube, y el de verdad, en torno a medio centésimo: va unas veinte veces mayor. En el lote 8 medía un 3,2 %. Es la licencia que ya estaba prevista, y la ficha la dirá con su cifra.
- **Las dos alas ya no son iguales, y la medida del lote 8 no servía para saberlo.** Allí se dio como prueba de simetría que el brillo de una mitad y el de la otra reflejada tenían una correlación de 0,88. La imagen del lote 9, con el mismo método, da 0,87, y sus alas se ven distintas: las dos mitades de cualquier nube centrada son claras hacia el medio y oscuras hacia fuera, y eso solo ya da una correlación alta. Lo que sí distingue es el contorno, con el eje vertical por la estrella más brillante: hasta dónde llega cada ala, hasta dónde baja y cuánto ocupa. En el lote 8 las dos llegaban igual de lejos (0,99), bajaban hasta la misma fila y ocupaban casi lo mismo (1,05). En el lote 9 la izquierda llega un 7 % más lejos, baja 78 px más y ocupa un 13 % más. La conclusión del lote 8 era buena, y la cifra que la apoyaba, no.
- **Una medida corregida a la vista de su figura.** Al dibujar el cuadrilátero sobre las estrellas, las esquinas no caían encima de ellas. El centro de cada estrella se había calculado con toda la luz que sobresale del fondo en 22 px a la redonda, y el gas y la estrella vecina tiraban de él: el de la más débil salía 11 px corrido hacia su vecina. Ahora es el centro del núcleo, lo que pasa de la media altura. Las cifras de arriba son las corregidas; con las primeras, la más débil parecía aún más pegada (0,15 en vez de 0,20).
- **El Sol sale a la primera, con cada cosa donde se dijo.** Las manchas, en dos bandas a un lado y otro del ecuador, con su núcleo y su orla; las zonas claras, cerca del borde, y el borde, más oscuro y más naranja que el centro. Lo único que no puede salir es el tamaño del grano: la granulación de verdad mide entre 1 000 y 1 500 km, la milésima parte del diámetro, y en una imagen de 1254 px sería un píxel. El grano dibujado es más de diez veces mayor.
- **Los adjetivos se exageran también cuando piden poco.** «A very faint […] mottling» salió a la vista. «A soft, slightly fuzzy edge» fue un borde del 5 % del diámetro, que hace parecer desenfocadas a las dos supergigantes al lado de las otras cinco. «A little dimmer», la mitad de abajo de Betelgeuse a dos tercios del brillo de la de arriba. «Clear blue», un azul eléctrico. Lo que salió como se pedía es lo que se describió sin grados: «no spots, no grain» dio dos discos lisos, con un 1 % de variación como mucho, y las manchas del Sol están donde se dijo.
- **El moteado de las dos gigantes es lo único que se repite.** El prompt lo pedía grueso, y salió grueso: media docena de manchas a lo ancho del disco. Era una suposición hecha sin ninguna cifra delante. Con las cifras: el ajuste de Trampedach y otros a sus simulaciones de convección da para Arturo celdas de un millón de kilómetros, el 2,9 % del diámetro, y para Aldebarán, de 2,8 millones, el 4,5 %. Las dos están fuera de la rejilla de simulaciones, que acaba en gravedades mayores, así que es una extrapolación; llevada aún más lejos, hasta π¹ Gruis, la única gigante en la que se han visto las celdas, da unos 150 millones de kilómetros donde se han medido unos 120. La otra cifra de cada intervalo, 1,7 y 2,5 %, sale de suponer que la celda crece como la altura de escala de presión, que es lo que se suele hacer y que en π¹ Gruis se queda en la mitad. Dibujadas, las manchas miden el 15,5 y el 17 %: unas cinco y unas cuatro veces la cifra mayor. Y la imagen de Arturo reconstruida por interferometría en 2008, con una resolución de media estrella, no enseña manchas: las asimetrías de brillo, si las hay, no llegan al 0,17 %. Las imágenes sirven, porque la ficha dirá que son imaginadas, pero se pueden mejorar con poco: el prompt nuevo pide el grano fino que salió bien en el Sol y dice que, fuera de él, la superficie es pareja. Se propuso repetirlas y el autor lo eligió el 13 de diciembre de 2026: son el lote 10.
- **De menos gravedad, celdas mayores: la serie puede contarlo.** El Sol tiene unos dos millones de celdas, del orden de mil a lo ancho; una gigante como Arturo tendría unas decenas a lo ancho; en π¹ Gruis caben cuatro, y en las imágenes de Betelgeuse lo que se distingue son zonas claras y oscuras de media estrella. Con las dos gigantes repetidas, las siete estrellas dibujarían esa progresión: lisas las calientes, de las que no se sabe qué dibujar; con grano fino, el Sol y las dos gigantes, y con pocas manchas enormes, las dos supergigantes. Hoy el salto está entre el Sol y Arturo, donde no toca.
- **Lo que se hace en una misma conversación se parece, también en lo que no se pide.** Los cuatro discos lisos (Sirio, Arturo, Aldebarán y Rigel) miden lo mismo, entre 1006 y 1010 px de ancho por entre 1018 y 1021 de alto, con los mismos márgenes, y los cuatro son un 1,1 % más altos que anchos. Las dos supergigantes rojas tienen las mismas zonas claras y oscuras. Es la otra cara de la regla de «un lote, una conversación», que mantiene el estilo: se hereda también la composición. En los discos lisos no importa. En las supergigantes sí, porque salen una al lado de la otra: se arregla volteando una al incrustarla, que está probado en la copia de prueba, y queda apuntado como comprobación.
- **Los colores de las estrellas son un convenio, y van subidos.** Vista de verdad, una estrella es mucho más pálida: el Sol es blanco (`#fff5f2` en la tabla de colores de Mitchell Charity, según la reseña consultada), un cuerpo negro de entre 5 000 y 7 000 K es casi blanco y Betelgeuse es de un naranja rojizo. Las imágenes van del carmesí al azul eléctrico, como los iconos de ahora, y guardan el orden de las temperaturas: Rigel, azul; Sirio, blanco azulado; el Sol, amarillo; Arturo, naranja; Aldebarán y Betelgeuse, rojo anaranjado, y Stephenson 2-18, carmesí. Sirve para distinguirlas de un vistazo. Las fichas tendrán que decirlo.
- **Un disco borroso necesita otro recorte y otro cuadro.** El recorte de los objetos opacos dejaba opaca la franja borrosa de las dos supergigantes, que es casi del color del fondo: sobre cualquier fondo más claro que el azul marino quedaba como un cerco oscuro. Ahora el recorte tiene un modo para ellas (`borde_difuso`): de 0,8 radios hacia fuera, la transparencia de cada píxel es lo que se aparta del fondo, respecto de un nivel de referencia tomado del propio borde, y hacia dentro todo es opaco, también las manchas oscuras. Mirado sobre tres fondos, no deja cerco, ni rayas, ni agujeros. Los nueve recortes del lote 8, rehechos con el recorte de hoy, salen idénticos píxel a píxel. El cuadro tampoco puede ser el recorte, que llega hasta donde queda algo de luz: es el diámetro del círculo ajustado a donde el disco cae a la mitad de lo que se aparta del fondo, que es donde tendría el borde un disco nítido desenfocado.
- **El resplandor lo pone el código, y hace falta.** Sin él, en la copia de prueba, las estrellas parecen bolas pintadas o planetas. Con el resplandor del icono de ahora dibujado debajo de la imagen (el mismo degradado, con el radio en la misma proporción con el disco, y sin los rayos) se leen como estrellas. De paso crecen: el icono de ahora dibuja el disco con radio 46 en un cuadro de 100, un 8 % menor que su cuadro, y la imagen lo llena.
- **Las estrellas pesan poco, y con ellas la cuenta ya no es una extrapolación** (ver «Cuánto pesa»): 14,3 KB de media en WebP y 10,0 en AVIF, la mitad que la media de la serie. Las 63 suman 1,50 MB en WebP y 1,10 en AVIF, y por la red, 1,6 y 1,2 MB. WebP entra ya en el tope propuesto, por poco; AVIF sigue pesando un 27 % menos.
- **Dentro de la exposición**, en una copia de prueba con las 63 imágenes y sin tocar el repositorio: se abren en Chromium sin errores de consola. Se han hecho tres copias: con las imágenes solas, con el resplandor de ahora debajo de las siete estrellas y con Stephenson 2-18 volteada además. Las tres se han visto a 1200 × 675, y la última, también a 390 × 664, a 664 × 390 y en inglés. Detrás de la nebulosa se transparenta el disco del halo del foco, como en todos los difusos. El base64 de Sirio también contiene `NaN`: con las 63 son nueve las imágenes en las que la comprobación del SVG da un error que no lo es.
- **Sin probar todavía**: los prompts nuevos de Arturo y Aldebarán; los objetos difusos sin canal alfa dentro de la exposición, y todo en Firefox, en Safari y en dispositivos reales.

## Lo que enseñó el lote 10

El autor generó con ChatGPT las dos imágenes del lote 10, Arturo y Aldebarán, que se repetían por elección suya, y las subió sueltas el 13 de diciembre de 2026. Se revisaron ese día, enteras, al lado de las del lote 9 y del Sol. Llegaron en PNG de 1254 × 1254 px, sobre un fondo liso (`#060818` y `#050716`), enteras y con margen: el menor, un 7,5 % en Arturo y un 8,5 % en Aldebarán.

| Imagen | El cuadro, en píxeles del recorte | Bien | Mal | Qué se hace |
|---|---|---|---|---|
| Arturo, segunda versión | El diámetro: 1048,5, la media del ancho y el alto; el círculo ajustado al borde mide 1044 | Grano fino y parejo por todo el disco, sin manchas ni zonas grandes: lo que varía el brillo, quitado el oscurecimiento del borde, es un 5 %, y ninguna mitad ni cuadrante del disco se aparta de la media más de un 2 %. Hacia el borde las celdas se ven en escorzo, como en una esfera. Redondo (un 0,7 % más alto que ancho; en el lote 9, un 1,1 %) y de borde nítido. Del amarillo anaranjado (`#fdbb07`) al naranja (`#fa5d01` a 0,9 radios), donde el brillo es el 64 % del del centro: casi los colores del lote 9, `#fccb14` y `#fd6e01`, con un 66 % | El grano es el del Sol: entre 13 y 14,5 px de una celda a la siguiente, del 1,3 al 1,4 % del diámetro, de 72 a 80 celdas a lo ancho. Las simulaciones estiman entre 35 y 60: va algo fino | Vale. La ficha dirá que la superficie es imaginada y que el grano va algo más fino de lo que estiman los modelos |
| Aldebarán, segunda versión | El diámetro: 1017, la media del ancho y el alto; el círculo ajustado mide 1012,5 | El mismo grano parejo, algo más marcado: un 7,5 % de variación, con huecos rojizos entre las celdas. Redondo (un 0,4 % más alto que ancho) y de borde nítido. Del naranja (`#fd8801`) al rojo anaranjado (`#f73801` a 0,9 radios), con el 61 % del brillo del centro; en el lote 9, `#fda404`, `#f93601` y un 53 %. Se distingue de Arturo, que es más amarillo, como antes | El grano no es mayor que el del Sol ni que el de Arturo, y a ella se le pedía «fine» donde a Arturo «very fine»: entre 12 y 15 px, del 1,2 al 1,5 % del diámetro, de 66 a 86 celdas a lo ancho. Las simulaciones estiman entre 20 y 40: va entre dos y cuatro veces fino | Vale. La ficha dirá que la superficie es imaginada y que el grano va más fino de lo que estiman los modelos |

- **Salió lo que se describió.** El prompt pedía «a very fine grainy texture of convection cells over the whole surface» y decía qué no debía haber: «no spots, no blotches and no large lighter or darker patches». Salió eso, a la primera y en las dos: un grano parejo de borde a borde, apretado en escorzo junto al limbo, sin una sola mancha. Las del lote 9 tenían media docena de manchas a lo ancho. Es la lección del Sol y de las dos estrellas lisas: lo que se describe sin grados sale.
- **El generador tiene un solo grano fino.** A Arturo se le pidió «a very fine grainy texture» y a Aldebarán «a fine grainy texture», para que el de ella saliera algo mayor. Salieron iguales, e iguales al del Sol, que se hizo en otra conversación: entre 12 y 15 px de una celda a la siguiente en las tres imágenes, en torno al 1,3 % del diámetro, unas 75 celdas a lo ancho. Está medido de dos maneras, por el espectro de potencia y contando las celdas claras del centro del disco: coinciden en el tamaño y no en cuál de las tres lo tiene más fino, porque la diferencia entre ellas es menor que la que hay entre las dos medidas. El tamaño de una textura no se gobierna con adjetivos. Entre ese grano y el moteado del lote 9, que medía el 16 % del diámetro, hay un factor de doce, y lo que estiman los modelos para las dos gigantes cae en medio.
- **A Arturo le queda casi bien y a Aldebarán, fino.** Las simulaciones estiman para Arturo celdas de entre el 1,7 y el 2,9 % del diámetro, y para Aldebarán, de entre el 2,5 y el 4,5 %. El grano dibujado queda entre 1,2 y 2,3 veces por debajo en Arturo y entre 1,7 y 3,9 en Aldebarán; en el lote 9 las manchas medían cinco y cuatro veces la cifra mayor. Las cifras de los modelos son una extrapolación fuera de la rejilla de simulaciones, y entre las dos maneras de estimarlas hay casi un factor de dos.
- **No se repiten.** Las dos imágenes dicen lo que se sabe: una gigante naranja de superficie granulada, sin manchas a la vista. El error que queda es del orden de la incertidumbre de los modelos en Arturo y algo mayor en Aldebarán, y un tercer intento sería a ciegas, porque los adjetivos no mueven el tamaño del grano. A su tamaño apenas se notaría: a 1200 × 675 el disco en foco mide unos 280 px y cada celda, entre 3 y 4; con el grano de los modelos serían de 5 a 8 en Arturo y de 7 a 13 en Aldebarán. La ficha dirá que la superficie es imaginada y con qué grano va dibujada.
- **La serie cuenta la progresión, con un escalón de menos.** Lisas, Sirio y Rigel, de las que no se sabe qué dibujar; con grano fino, el Sol y las dos gigantes, y con pocas manchas enormes, las dos supergigantes. Lo que no cuenta es que el grano crece del Sol a Arturo y de Arturo a Aldebarán: las tres llevan el mismo. El del Sol de verdad no se puede dibujar, porque mediría un píxel.
- **El borde es nítido; la medida del lote 9 lo exagera en un disco con el limbo oscuro.** La anchura del borde, medida como entonces (del 90 al 10 % del nivel que hay a 0,85 radios), da 16 px en Arturo y 19 en Aldebarán, más que los 13 del Sol. No es que el borde sea más blando: esa medida cuenta también lo que se oscurece el limbo en los últimos píxeles. El escalón del disco al fondo ocupa entre 6 y 11 px en estas dos, en el Arturo del lote 9 y en el Sol.
- **Pesan el doble, como se preveía** (ver «Cuánto pesa»): 22,1 y 25,7 KB en WebP con alfa 70 y 17,6 y 17,9 en AVIF, donde las del lote 9 pesaban 11,8 y 10,8, y 10,4 y 8,8. Las 63 suman 1,52 MB en WebP y 1,11 en AVIF, y por la red, 1,6 y 1,2 MB. WebP sigue dentro del tope propuesto, con 24,7 KB de media donde el tope son 25; AVIF pesa un 27 % menos.
- **Dentro de la exposición**, en una copia de prueba con las 63 imágenes, el resplandor de ahora debajo de las siete estrellas y Stephenson 2-18 volteada, sin tocar el repositorio: se abren en Chromium sin errores de consola, a 1200 × 675, a 390 × 664, a 664 × 390 y en inglés. Las dos se leen como estrellas de superficie granulada y se distinguen entre sí por el color. El base64 del Aldebarán nuevo también contiene `NaN`: son ya diez las imágenes en las que la comprobación del SVG da un error que no lo es.
- **La serie está completa.** Valen las 63. La integración se hizo ese mismo día, en AVIF, en cuanto el autor eligió el formato: ver «La integración».
- **Sin probar todavía**: todo en Firefox, en Safari y en dispositivos reales. Los objetos difusos sin canal alfa se vieron dentro de la exposición al integrarlos.

## Lo que enseñaron los lotes 11 y 12

El autor repitió las dos supergigantes rojas (lote 11) y generó siete objetos que seguían con icono (lote 12) el 13 de diciembre de 2026, ya con las 63 primeras imágenes publicadas. Se revisaron ese día. Llegaron en PNG de 1254 × 1254 px, salvo Manhattan, de 1024 × 1536.

| Imagen | Qué se midió | Qué se hace |
|---|---|---|
| Betelgeuse, segunda versión | Disco de 1034 px de diámetro medio; el borde cae de la mitad del brillo a una décima en 1 px (en el lote 9, en 18 a 20); el contorno se aparta de un círculo un 3 % como mucho; el tercio de abajo, un 19 % más oscuro que el de arriba | Vale |
| Stephenson 2-18, segunda versión | Disco de 1049,5 px; el mismo borde de 1 px; más roja y más oscura que Betelgeuse, y con otro reparto de luces | Vale. Ya no se voltea |
| Píxel de un móvil | Una losa de 963 × 964 px, gris pizarra sobre el fondo, con tres barras: roja, verde y azul, en ese orden | Vale |
| Sagitario A* | Disco negro de 617 px, redondo a un 2,3 %; por dentro, medio nivel de 255 de media; el gas se apaga a 549 px del centro | Vale, con un disco negro pintado debajo |
| M87* | Disco negro de 605 px, redondo a un 2,8 %; el gas, once veces más brillante por abajo que por arriba | Vale, igual |
| Península ibérica | Superpuesta a la costa de Natural Earth, las dos siluetas coinciden en un 94,6 % (intersección entre unión); el oeste y el norte, a unos 10 km; la costa este, hasta 53 km metida | Vale, ajustada al contorno de verdad |
| Isla de Manhattan | Coinciden en un 85,8 %; cinco grados más tumbada y recta donde la isla se curva; Central Park, un 20 % largo y un 17 % ancho | Vale, colocada sobre el contorno de verdad; la ficha dice lo del parque |
| Campo de fútbol | 1,82 de largo por ancho, donde tocan 1,54; el círculo central, un 13 % grande | Se descarta: se dibuja por código con las medidas de la regla 1 |
| Nube de Oort | Una cáscara hueca de 568 px de radio, que es lo que pedía el prompt | Se repite con el prompt corregido |

- **«Soft» y «fuzzy» desenfocan la imagen entera, no lo que califican.** A las supergigantes se les pidió un borde «soft, slightly fuzzy» y manchas «soft-edged», y salieron borrosas de lado a lado. En la hoja de revisión, a 300 px, se dieron por buenas; en la exposición se dibujan a 430 y se notaba. Con «a complete disc with a sharp edge» y «the whole star is in focus» salen nítidas, con las mismas manchas grandes. Una imagen se revisa también al mayor tamaño al que se va a dibujar.
- **El recorte de borde borroso se ha quitado.** Era un camino aparte de la herramienta para esas dos imágenes (`borde_difuso`), y con él se va el volteo de Stephenson 2-18 (`volteada`), que existía para que no repitiera las luces de Betelgeuse: hechas en conversaciones distintas, ya no las repite.
- **Un mapa generado da el relieve, no la costa.** Las dos siluetas se parecen a las de verdad, y no lo son: al superponerlas, la costa dibujada se aparta decenas de kilómetros en la península y cientos de metros en Manhattan. Un prompt no lo arregla, porque el generador no da proporciones. Lo que se hace es llevar la imagen al contorno real al incrustarla: la silueta sale de un mapa y lo de dentro, de la ilustración. En la península, cada dirección desde el centro se estira o se encoge hasta un 10 %; en Manhattan, la imagen solo se coloca y se gira, porque deformarla ondulaba las avenidas. Lo que el dibujo no cubre junto a la costa (un 3 % de la península y un 10 % de la isla) se rellena con la propia imagen reflejada en su orilla. El autor vio las dos así y las dio por buenas.
- **Lo que el ajuste no arregla** va en la ficha: en la península, montes y ríos quedan en su sitio solo de forma aproximada; en Manhattan, las calles no son las reales y Central Park sigue grande.
- **Un agujero negro es un objeto difuso con un disco opaco.** En el estilo D la transparencia sale del brillo, y lo negro es transparente: el disco dejaría ver las estrellas del fondo. La imagen se guarda como las demás difusas y la exposición pinta debajo un disco negro del tamaño del cuadro, que es el horizonte de sucesos. La silueta que se vería de verdad es unas 2,6 veces mayor (√27/2, para un agujero negro sin giro), y la ficha lo dice.
- **Lo que son medidas se dibuja.** El generador hace un campo de fútbol verosímil y falso: la proporción y el círculo no son los del reglamento, y estirarlo al incrustar volvería óvalos los círculos. Por código sale exacto.
- **Un prompt puede pedir lo que no es.** El de la nube de Oort pedía una cáscara hueca, como suele ilustrarse, y eso salió. Los modelos la hacen muy concentrada hacia el centro (Duncan y otros, 1987: el 80 % de los cometas, entre 3 000 y 20 000 unidades astronómicas). El fallo fue de la descripción, no del generador: antes de escribir un prompt se contrasta lo que describe, igual que una cifra.
- **Pesan poco**: 3,7 KB el píxel, de 7,9 a 10,5 los agujeros negros, las supergigantes y Manhattan, y 26,2 la península. Las 68 suman 1,17 MB, 17,7 KB de media.
- **Dentro de la exposición**: Chromium sin cabeza a 1400 × 1000 y a 390 × 664, en español y en inglés, sin errores de consola. Sin probar en Firefox, en Safari ni en dispositivos reales.

## Lo que enseñó el lote 13

El autor repitió la nube de Oort con el prompt corregido y la subió el 14 de diciembre de 2026. Se revisó ese día, entera y contra lo que se pedía. Llegó en PNG de 1254 × 1254 px, sobre negro, entera y con un margen del 5 %.

| Imagen | El cuadro, en píxeles del original | Bien | Mal | Qué se hace |
|---|---|---|---|---|
| Nube de Oort, segunda versión | El diámetro: 1074, donde el brillo medio cae al 5 % del que tiene junto al centro; centro en (618,5, 618,6) | Una esfera de motas, sin cáscara ni hueco: el brillo baja sin parar del centro hacia fuera, de 244 niveles de 255 a 45 a nueve décimas del radio, cinco veces y media menos. Redonda: el contorno se aparta de un círculo un 1,5 % como mucho. Un único punto amarillo, de unos 10 px, a 4 px del centro del contorno | Se queda corta: la quinta parte interior del radio tiene el 10 % de la luz, y la mitad interior, el 49 %; en una bola uniforme serían el 6 y el 35 %, y según los modelos ahí dentro estaría al menos la mitad de los cometas. Junto al borde el brillo repunta un 16 % antes de caer, un asomo del cerco que se pedía evitar; no se ve a su tamaño. El borde cae en unos 40 px, más nítido que el «ragged edge» pedido | Vale. La ficha dice que el dibujo se queda corto |

- **Salió lo que se describió, y esta vez la descripción era la buena.** «Crowded most closely around the centre», «thin out steadily towards the outside» y «no shell, no bright rim and no empty hollow inside» dieron, a la primera, una bola más densa en el centro. La del lote 12, con un prompt que pedía una cáscara, era una cáscara.
- **El sentido sale; la proporción, no.** Pedir «más poblada hacia el centro» da un degradado suave, no la concentración de los modelos, que pondría casi todo en una mancha central y dejaría el contorno sin motas. La frase que pedía que el contorno siguiera viéndose tira en contra, y es la que hace que la imagen diga su tamaño. Entre las dos cosas, se queda con una esfera legible y la ficha da la cifra.
- **No se repite.** Un tercer intento sería a ciegas: los adjetivos no mueven una proporción (lección de los lotes 3 y 10).
- **El icono se ha corregido también.** Dibujaba un anillo de motas con un hueco en medio; ahora las reparte más juntas hacia el centro. Es lo que se ve si la imagen tarda o el navegador no abre AVIF.
- **Pesa 33,6 KB**, de las que más de la serie, por las motas: es grano fino de lado a lado. Las 69 suman 1,21 MB, 17,9 KB de media, dentro de los topes (45 por imagen y 25 de media).
- **Dentro de la exposición**: Chromium sin cabeza a 1400 × 1000 (español) y a 390 × 664 (inglés), sin errores de consola. Sin probar en Firefox, en Safari ni en dispositivos reales.

## Los prompts

Por reinos, de menor a mayor. Cada bloque es el prompt completo: el objeto, la composición con el estilo, y el fondo con las exclusiones.

### Átomos y moléculas

#### `adn` · Hélice de ADN · 2 nm · grupo B

- **El cuadro es:** diámetro de la doble hélice: el ancho de la imagen. El trozo es una vuelta entera, 1,7 veces más alto que ancho (3,4 nm de paso por 2 de diámetro). En el lote 7 salió 2,1 veces más alto que ancho: al incrustarla se encoge en vertical hasta 1,7 (factor 0,81).
- **Qué es la imagen:** modelo. La forma está medida (difracción de rayos X); los colores son convención. En la molécula los dos surcos que quedan entre las hebras son distintos, uno ancho y otro estrecho, y hay unos diez peldaños por vuelta: aquí los surcos salen iguales y los peldaños son doce.
- **Comprobar:** dextrógira: las hebras de delante suben de abajo a la izquierda a arriba a la derecha, como el trazo de una Z. Si sale al revés, basta voltear la imagen en horizontal. Una sola vuelta: con más, el trozo se sale del cuadro por arriba y por abajo, como el cabello. En el lote 7 salió dextrógira y con una vuelta justa, pero estirada (2,1 veces más alta que ancha), con unos doce peldaños por vuelta en vez de diez y con los dos surcos iguales.

```text
A short upright piece of a DNA double helix, as a clean molecular model: two smooth ribbon-like backbones, one sky blue and one rose pink, winding around a vertical axis as a right-handed helix (the strands at the front rise from lower left to upper right), joined by evenly spaced, flat, horizontal rungs in pale lavender, about ten rungs for each full turn; the gap between the two strands alternately wide and narrow (major and minor grooves). Exactly one full turn of the helix and no more, so that the piece is about one and two-thirds times as tall as it is wide, both ends cut cleanly.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `hemoglobina` · Hemoglobina · 6 nm · grupo B

- **El cuadro es:** diámetro del conjunto.
- **Qué es la imagen:** modelo de superficie. La estructura se conoce átomo a átomo (cristalografía). Los discos son los grupos hemo, donde se une el oxígeno: están dibujados a flor de superficie para que se vean, pero en la molécula cada uno va metido en un hueco de su subunidad. El rojo es un guiño: una molécula sola no tiene color, pero en cantidad es la que tiñe la sangre.
- **Comprobar:** cuatro subunidades en dos colores, con las del mismo color en diagonal, y cuatro discos, uno en cada una. En el lote 7 salió así a la primera.

```text
A haemoglobin protein molecule as a smooth, lumpy molecular-surface model: four rounded globular subunits packed tightly into one compact, roughly spherical cluster — two in warm red and two in a deeper coral-orange — each with a small flat pale-gold disc (its haem group) half-sunk into its surface. Gentle rounded bumps, no individual atoms, no ribbons.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `anticuerpo` · Anticuerpo · 12 nm · grupo B

- **El cuadro es:** dimensión mayor de la Y.
- **Qué es la imagen:** modelo de superficie. La Y es real (cristalografía y microscopía electrónica), pero la molécula es flexible y no está quieta en esa postura. Los tres lóbulos están estilizados: los de verdad son más rechonchos.
- **Comprobar:** tres lóbulos de tamaño parecido: un tallo y dos brazos. El ángulo entre los brazos importa poco, porque la molécula es flexible. En el lote 7 salieron abiertos unos 115°, cuando se pedían 60° (en una IgG3 se han medido 136° de media al microscopio electrónico), y los lóbulos, más alargados que los de verdad.

```text
An antibody (immunoglobulin G) as a smooth molecular-surface model: a Y-shaped protein built of lumpy rounded lobes, upright, with a vertical stem at the bottom and two arms spreading upwards and outwards at about sixty degrees to each other; the stem and the two arms are three lobes of about the same length and thickness; the stem and the inner half of each arm in mint green, the two arm tips in teal blue. Symmetrical, with gentle rounded bumps, no individual atoms, no ribbons.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `transistor` · Transistor de un chip · 20 nm · grupo B

- **El cuadro es:** dimensión mayor del dispositivo (el tamaño del catálogo es aproximado: en el proceso de 10 nm de Intel la puerta mide 18 nm de largo, y cada aleta, 7 de grueso por 46 de alto).
- **Qué es la imagen:** esquema. Solo se ve en cortes de microscopio electrónico, sin color, y la forma exacta cambia con cada generación de chips. La aleta de verdad es mucho más fina: unas seis veces más alta que gruesa.
- **Comprobar:** un solo transistor: ni un chip con patillas ni una placa. En el lote 7 salió así a la primera, con la puerta abrazando la aleta por tres lados; la aleta, el doble de alta que gruesa.

```text
One single nanoscale fin transistor (FinFET) from a computer chip, as a clean isometric technical illustration: a thin, upright, slab-like silicon fin in pale steel blue standing on a flat deep-blue base block, crossed at its middle by a saddle-shaped gate in warm amber that wraps over the top and down both sides of the fin; the two ends of the fin (source and drain) slightly thicker and lighter. Just this one device: no circuit board, no chip package, no pins, no wiring.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `ribosoma` · Ribosoma · 25 nm · grupo B

- **El cuadro es:** diámetro del cuerpo, sin la hebra, que asoma un poco del cuadro por los lados.
- **Qué es la imagen:** modelo de superficie. Forma conocida por criomicroscopía electrónica; colores convenidos.
- **Comprobar:** dos subunidades desiguales, la pequeña encima, y la hebra asomando poco por los dos lados. En el lote 7 salió así a la primera.

```text
A ribosome as a smooth, bumpy molecular-surface model: two unequal lumpy subunits fitted together — a larger rounded one in violet below and a smaller, flatter one in pink-magenta sitting on top — with a thin pale-blue strand of messenger RNA threading through the gap between them and emerging only a little way on each side. Compact, about as wide as it is tall, with gentle rounded bumps and no individual atoms.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `rinovirus` · Rinovirus · 30 nm · grupo B

- **El cuadro es:** diámetro.
- **Qué es la imagen:** modelo de superficie. Forma conocida casi átomo a átomo; color convenido.
- **Comprobar:** seis estrellas a la vista, una en el centro y cinco alrededor, cerca del borde: son los vértices del icosaedro, que tiene doce, y mirándolo desde uno se ven ese y los cinco que lo rodean. En el lote 7 salieron siete, una en el centro y seis alrededor, que es una disposición que un icosaedro no tiene. En el lote 8, seis, cada 72° más o menos y a 0,81 del radio, cuando en un icosaedro quedan a 0,89. Sin espículas: no es un coronavirus.

```text
A rhinovirus particle (a common-cold virus) as a molecular-surface model: a nearly spherical protein shell with icosahedral symmetry, no envelope and no spikes, seen straight down one of its five-fold corners. Its surface is a regular mosaic of rounded bumps, with a slightly raised five-pointed star-shaped plateau at each five-fold corner, each plateau ringed by a shallow circular groove. Exactly six of these stars are visible: one in the very centre of the picture and five more around it in a ring near the outline, evenly spaced like the corners of a regular pentagon and seen obliquely because they lie close to the edge. Six stars in all, not seven, and no star anywhere else. The particle is as wide as it is tall. Fresh green with paler green highlights and deep teal in the grooves.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

### Vida microscópica

#### `coronavirus` · Coronavirus · 100 nm · grupo B

- **El cuadro es:** diámetro de la envoltura, sin las espículas, que sobresalen del cuadro. Los 100 nm del catálogo son el cuerpo: en el SARS-CoV-2 mide 91 ± 11 nm hasta el exterior de la membrana, y cada espícula, unos 20 nm. La imagen que vale mide 1,24 veces su cuadro de ancho y 1,27 de alto.
- **Qué es la imagen:** modelo. La forma, el número de espículas y su tamaño se conocen por criotomografía electrónica (en el SARS-CoV-2, unas 25 por partícula, cada una de un quinto del diámetro de la envoltura). En el virus de verdad las espículas se inclinan sobre un tallo articulado; aquí salen todas derechas, y a poco más de la mitad de su tamaño: sobresalen un 13 % del diámetro de la envoltura, y lo medido es un 22 %. Los colores son inventados a propósito.
- **Comprobar:** que todas las espículas salgan hacia fuera, perpendiculares a la membrana: las del contorno, de perfil; las de la cara que mira al espectador, apuntándole, más cortas cuanto más cerca del centro, y la del centro, de punta, con solo la cabeza a la vista. Cada una con su pie, sin que dos nazcan del mismo punto. Pocas y largas: no más de unas veinte a la vista, cada una de un quinto del diámetro de la esfera. En el lote 6 salieron hacia fuera, pero unas cuarenta a la vista y cortas. En el lote 7, dieciséis, pero las cinco de la cara apuntan todas hacia arriba, como si estuvieran de pie en la imagen, dos nacen del mismo punto y siguen cortas (0,11 del diámetro, cuando se pedía 0,20). En el lote 8 salieron bien: diecisiete a la vista, todas hacia fuera, la del centro de punta y cada una con su pie; siguen cortas (0,13 del diámetro). Que no reproduzca la ilustración gris con espículas rojas de los CDC, la más copiada.

```text
A coronavirus particle as a clean model: a slightly irregular sphere with a softly pebbled membrane surface, from which only a few club-shaped spike proteins stand out, sparsely and unevenly scattered, with wide bare areas of membrane between them: about fifteen spikes visible in all, counting those on the outline. Each spike is a long, slender stalk ending in a wider three-lobed head; the stalk alone is as long as the head is wide, and the whole spike is about one-fifth as long as the sphere is wide. Every spike stands at a right angle to the membrane and points straight out, away from the centre of the sphere. So the spikes on the outline are seen from the side, at full length, pointing outwards all round the sphere, and the spikes on the side of the sphere that faces the viewer point towards the viewer: each of these looks shorter the nearer it is to the middle of the picture, with its head further from the middle than its foot. One spike stands near the middle of the picture and points directly at the viewer: all that shows of it is its three-lobed head, seen end-on, with the stalk hidden behind it. No spike points towards the top of the picture unless it stands at the top of the sphere. Every spike has its own foot on the membrane, well apart from the others: no two spikes share a foot, touch or cross. A few tiny pale dots on the membrane between them. Membrane in dusky teal blue, spikes in warm coral. Not the familiar grey ball densely covered with red spikes.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `fago` · Bacteriófago · 200 nm · grupo B

- **El cuadro es:** longitud, de la cabeza a la placa de la base: el alto de la imagen, sin contar lo que bajen las fibras.
- **Qué es la imagen:** modelo. Forma conocida por microscopía electrónica; colores convenidos.
- **Comprobar:** seis fibras. Que no parezca un módulo lunar con patas de metal.

```text
A T4-type bacteriophage, a virus that infects bacteria, standing upright as a clean model: at the top, an elongated icosahedral head with flat triangular facets; below it a short collar and a straight cylindrical tail with fine horizontal ridges; at the bottom a small hexagonal baseplate from which six long, thin, jointed fibres spread outwards and downwards like the legs of a spider. Head in periwinkle blue, tail in indigo, fibres in pale lavender. Taller than it is wide.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `mitocondria` · Mitocondria · 1 µm · grupo B

- **El cuadro es:** longitud: el ancho de la imagen.
- **Qué es la imagen:** modelo de libro de texto. El interior se conoce por microscopía electrónica y el color es añadido; en la célula viva las mitocondrias forman redes que se funden y se dividen.

```text
A mitochondrion as a textbook cutaway model: a smooth bean-shaped organelle lying horizontally, with the front of its outer membrane cut away to reveal the inner membrane folded into many deep, wavy, shelf-like folds (cristae) that fill the interior. Outer membrane in warm orange, inner folds in golden yellow, the space between them in deep rust.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `ecoli` · Bacteria E. coli · 2 µm · grupo A

- **El cuadro es:** longitud del cuerpo, sin los flagelos ni las fimbrias, que sobresalen del cuadro: el haz de flagelos, media longitud del cuerpo por detrás.
- **Qué es la imagen:** el color es añadido, como en cualquier micrografía electrónica. Los flagelos y las fimbrias están acortados: los flagelos de verdad miden unas tres veces el cuerpo.
- **Comprobar:** un solo bacilo, no una colonia. Los flagelos nacen de los lados, de puntos distintos, y no de un extremo, aunque se junten detrás; que no pasen de media longitud del cuerpo por detrás. Las fimbrias, como pelos sueltos y no como una pelusa. En el lote 6 salió con los flagelos recogidos y más cortos que el cuerpo, porque así se pedían, y con las fimbrias como un terciopelo; en el lote 7, bien: cuatro flagelos finos de entre 0,6 y 1 cuerpo de largo, dos que nacen de los lados y dos del casquete de detrás, un haz que asoma 0,56 cuerpos por detrás y las fimbrias como pelos sueltos, aunque de un quinto del ancho del cuerpo y no de la mitad.

```text
A single Escherichia coli bacterium lying horizontally, as if swimming towards the right: a plump rod-shaped cell with rounded ends, about three and a half times as long as it is wide. All over its surface stand straight, stiff, very fine hairs (fimbriae), sparse enough to tell one from another, each about half as long as the cell is wide. Four very thin, gently wavy, whip-like flagella sprout from four different points on the sides of the body, not from its end; they sweep back along the cell and come together behind its left end into one loose bundle that trails away to the left, reaching about half the length of the cell beyond that end. Each flagellum is a little longer than the cell itself and no thicker than one-twentieth of its width. Body in fresh leaf green with a paler green sheen along the top; hairs and flagella in pale mint.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `globulo` · Glóbulo rojo · 7,5 µm · grupo A

- **El cuadro es:** diámetro del disco: el ancho de la imagen.
- **Comprobar:** con el hoyuelo central y sin núcleo; que no salga una esfera.

```text
A single human red blood cell: a smooth biconcave disc, like a round cushion pressed in at the centre on both sides, with a thick rounded rim and a shallow central dimple, seen almost face-on and very slightly from above so that it reads as a disc rather than a ball. Rich red, with a soft lighter highlight on the upper-left part of the rim and a deeper crimson in the dimple.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `polen` · Grano de polen · 30 µm · grupo A

- **El cuadro es:** diámetro con las espinas.

```text
A single spherical pollen grain of the daisy family, as seen under an electron microscope: a ball covered evenly with short, stout, sharply pointed conical spines, the surface between them finely pitted, and one shallow furrow running from top to bottom. Golden yellow with amber shading and pale yellow spine tips.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `pixel` · Píxel de un móvil · 60 µm · grupo A

- **El cuadro es:** lado del cuadrado.
- **Comprobar:** tres barras y solo tres, en ese orden (roja, verde, azul), dentro de un único cuadrado, que tiene que ser gris oscuro y no negro, para que se distinga del fondo al recortarlo. Si dibuja una rejilla de muchos píxeles, se descarta.

```text
One single pixel of a phone screen, enormously magnified and seen exactly face-on: a flat square tile of dark slate grey with slightly rounded corners, holding three tall vertical bars side by side, each a rounded rectangle glowing with its own even, saturated light: red on the left, green in the middle and blue on the right. The three bars are the same size, are separated by narrow dark gaps and together almost fill the square. Nothing else: no neighbouring pixels, no grid of other dots, no glass reflections and no glow spilling outside the square.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean three-dimensional illustration for a science exhibition: a smooth rounded form with soft gradient shading and simplified detail; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours. The body shines with its own light: no shadow side and no highlights from an outside lamp. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `cabello` · Cabello humano · 70 µm · grupo A

- **El cuadro es:** grosor del pelo: el ancho de la imagen. El trozo se pide tan alto como ancho, pero las dos veces ha salido casi el doble de alto (1,82 veces en el lote 6 y 1,84 en el 7) y se sale del cuadro por arriba y por abajo: la integración tiene que contar con ello.
- **Comprobar:** que se lea como un pelo y no como un tronco: escamas finas y pegadas al tallo, sin anillos en el corte y con el contorno recto. En el lote 6 salió con escamas gruesas como corteza y anillos de madera en el corte; en el lote 7, bien: once bordes finos y ondulados, el corte limpio y sin anillos, y una médula de un quinto del ancho. Un solo pelo, sin piel ni folículo.

```text
A short, straight piece cut from a single human hair shaft, standing upright, greatly magnified as under an electron microscope: a smooth, even cylinder about as tall as it is wide. Its side is covered with extremely thin, flat cuticle scales that lie tight against the shaft and overlap one another, so that all that shows of them is a pattern of fine, irregular, slightly wavy edges running around the shaft, about ten of them from bottom to top; the steps between scales are barely raised, no scale lifts, curls or flakes away, and the outline of the cylinder stays almost perfectly straight. Both ends are cut cleanly and flat, and the top cut is tilted slightly towards the viewer to show the inside: a very thin outer rim, then a uniform, finely grained interior with no rings at all, and a small darker core at the centre, about one-fifth as wide as the hair. It is a hair, not a piece of wood: no growth rings, no bark, no peeling fibres. Warm chestnut brown with a soft satin sheen and golden highlights.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

### Escala humana

#### `ovulo` · Óvulo humano · 120 µm · grupo A

- **El cuadro es:** diámetro de la célula: la esfera granulosa de dentro. La envoltura transparente y la corona de células sobresalen del cuadro (el icono actual las mete dentro).
- **Comprobar:** sin espermatozoides alrededor: los generadores tienden a añadirlos. Sin núcleo: en el óvulo maduro no se ve, y sí un corpúsculo polar pequeño pegado a la célula (el icono actual dibuja un núcleo).

```text
A mature human egg cell (oocyte) as seen under a light microscope: a large, perfectly round cell with finely granular pale-gold cytoplasm and no visible nucleus, enclosed in a thick, clear, glassy shell, with a narrow gap between the cell and the shell in which sits one tiny round bead (the polar body), at the top; around the shell, a single loose ring of much smaller rounded follicle cells in soft pink. No sperm cells.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `acaro` · Ácaro del polvo · 300 µm · grupo A

- **El cuadro es:** longitud del cuerpo, de la boca al extremo trasero: el alto de la imagen.
- **Comprobar:** ocho patas, sin ojos ni antenas; que no parezca una garrapata ni una araña.

```text
A house dust mite seen from directly above, head end at the top: a plump, oval, slightly translucent cream-white body with fine fingerprint-like ridges on its skin, no eyes and no antennae, a small pointed mouthpart at the front, a few long hairs at the rear, and eight short, stout, bristly legs — two pairs angled forwards and two pairs angled backwards — that stay close to the body and hardly extend beyond its outline.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `tardigrado` · Tardígrado · 400 µm · grupo A

- **El cuadro es:** longitud, del hocico a las patas traseras: el ancho de la imagen.
- **Comprobar:** cuatro patas a la vista: tres bajo el cuerpo y la cuarta al final, hacia atrás. En el lote 2 salió con cuatro bajo el cuerpo además de la de atrás: cinco por lado, diez en vez de ocho. Si detrás de alguna asoma su pareja del otro lado, vale.

```text
A tardigrade (water bear) in exact side view, facing right: a plump, sausage-shaped, softly segmented body with wrinkled skin, and a blunt rounded head with a small tubular snout and one tiny dark eyespot. The animal has eight legs in four pairs, but in this exact side view each leg hides its partner, so only four legs are seen: three short stubby legs evenly spaced under the body, and the fourth at the very rear end, pointing backwards. Exactly four legs in the picture, not five: three under the body and one at the rear. Each leg ends in a tuft of tiny curved claws. Translucent lilac-violet with lighter highlights along the back.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `arena` · Grano de arena · 500 µm · grupo A

- **El cuadro es:** dimensión mayor del grano.

```text
A single grain of quartz beach sand, greatly magnified: an irregular, rounded, slightly angular pebble-like crystal with worn smooth faces, softened edges and a few shallow pits; translucent honey-amber with pale glassy highlights and a warm glow inside.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `hormiga` · Hormiga · 3 mm · grupo A

- **El cuadro es:** longitud del cuerpo, de la cabeza al final del abdomen: el ancho de la imagen, sin contar antenas ni patas.
- **Comprobar:** seis patas y las seis en el tórax; antenas acodadas.

```text
A worker ant in exact side view, facing right, standing on all six legs: three clearly separate body sections — a rounded head with small jaws and two elbowed antennae held up and slightly forwards, a slim humped thorax, then a narrow waist with one small upright node and a large oval abdomen — and six long, thin, jointed legs, all attached to the thorax. Warm reddish-brown body with amber highlights and slightly paler legs.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `arroz` · Grano de arroz · 7 mm · grupo A

- **El cuadro es:** longitud del grano: el ancho de la imagen.

```text
A single grain of polished white long-grain rice lying exactly horizontally: a slender elongated oval about three and a half times as long as it is wide, with softly rounded ends, a small notch at one end where the germ was, and a faint lengthwise ridge; translucent pearly white with a cool blue-grey shadow side.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `tenis` · Pelota de tenis · 6,7 cm · grupo A

- **El cuadro es:** diámetro.

```text
A tennis ball: a sphere covered in short, fuzzy, optic-yellow felt, with one smooth white seam curving across it in a continuous S-shaped line. No brand markings.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `movil` · Teléfono móvil · 15 cm · grupo A

- **El cuadro es:** altura del teléfono: el alto de la imagen.
- **Comprobar:** sin iconos ni hora en la pantalla, y sin logotipo.

```text
A generic modern smartphone standing upright, seen exactly from the front: a slim rectangle with rounded corners, about twice as tall as it is wide, with a thin dark-slate frame and a screen that fills almost the whole front, showing only a smooth abstract gradient from sky blue to violet; one small round camera hole at the top centre of the screen. An invented design: no brand, no icons, no interface elements.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `balon` · Balón de fútbol · 22 cm · grupo A

- **El cuadro es:** diámetro.
- **Comprobar:** cada pentágono negro, rodeado de cinco hexágonos blancos.

```text
A classic football (soccer ball) made of 32 stitched panels: black regular pentagons, each one completely surrounded by five white hexagons, with one black pentagon near the centre facing the viewer. No brand markings.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `gato` · Gato doméstico · 46 cm · grupo A

- **El cuadro es:** longitud sin cola, de la nariz a la grupa: el ancho de la imagen. Por eso la cola va levantada.
- **Comprobar:** la cola, hacia arriba y no hacia atrás. Si asoma un poco por detrás de la grupa, o los bigotes por delante de la nariz, no importa: al integrarla se mide de la nariz a la grupa.

```text
An adult domestic short-haired cat standing in exact side view, facing right, on all four legs, head up and alert, with its tail raised straight up and curling forwards at the tip, so that nothing extends behind its hindquarters. Natural proportions, not a cartoon. Ginger tabby coat with faint darker stripes, a cream chest and muzzle, and green eyes.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `humano` · Ser humano · 1,7 m · grupo A

- **El cuadro es:** altura, de los pies a la coronilla: el alto de la imagen.
- **Comprobar:** figura neutra: sin cara, sin ropa y sin rasgos de una persona concreta.

```text
A standing adult human figure seen exactly from the front, drawn as a smooth, simple, gender-neutral figure with no individual features: upright relaxed posture, feet slightly apart, arms hanging loosely a little away from the body, head facing forwards; natural adult proportions, about seven and a half heads tall; no face, no hair detail, no clothing details. The whole figure in one warm amber-gold colour, with a soft lighter gradient towards the upper left.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `coche` · Coche · 4,5 m · grupo A

- **El cuadro es:** longitud, de parachoques a parachoques: el ancho de la imagen.
- **Comprobar:** que no sea un modelo reconocible ni lleve insignias.

```text
A generic modern five-door family hatchback car in exact side view, facing right: a rounded aerodynamic body, two wheels with simple rims, blue-grey tinted windows, door lines and a small wing mirror. An invented design: no brand, no badges, no number plate. Bright red body with lighter highlights along the shoulder line.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `elefante` · Elefante africano · 6,5 m · grupo A

- **El cuadro es:** longitud, de la trompa y los colmillos a la cola: el ancho de la imagen.
- **Comprobar:** orejas muy grandes y lomo hundido: el asiático las tiene pequeñas y el lomo arqueado.

```text
An adult African bush elephant standing in exact side view, facing right: very large fan-shaped ears, a long trunk hanging down and curling slightly at the tip, two curved ivory tusks, a back that dips in the middle, thick column-like legs and a thin tail ending in a tuft. Warm medium-grey skin with lighter grey highlights and a few soft wrinkle lines.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `trex` · Tiranosaurio rex · 12 m · grupo B

- **El cuadro es:** longitud, del hocico a la punta de la cola: el ancho de la imagen.
- **Qué es la imagen:** reconstrucción. La forma sale de los esqueletos y las impresiones de piel que se conocen son de escamas; el color es inventado: nadie lo sabe.
- **Comprobar:** postura horizontal, cola en el aire y brazos de dos dedos. Ni la pose erguida de los libros antiguos ni el aspecto de las películas.

```text
A Tyrannosaurus rex in exact side view, facing right, in a modern scientific reconstruction: the body and tail held horizontal and balanced over two massive hind legs; the long, thick tail stretched straight out behind, well off the ground; a huge deep skull with the mouth closed; a thick muscular neck; and two very small arms, each with two clawed fingers, palms facing inwards. Scaly skin, no feathers. Olive green on the back fading to a pale sandy belly, with faint darker mottling.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `ballena` · Ballena azul · 27 m · grupo A

- **El cuadro es:** longitud, del morro a la cola: el ancho de la imagen.
- **Comprobar:** aleta dorsal muy pequeña y muy atrás.

```text
A blue whale in exact side view, facing right, swimming level: an extremely long, slender, streamlined body; a broad, flat head; long parallel throat grooves running along the underside from the chin to the middle of the body; a slim pointed flipper; a very small dorsal fin set far back, three-quarters of the way to the tail; and broad horizontal tail flukes. Mottled blue-grey skin, paler underneath. No water surface, no spout.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `a380` · Airbus A380 · 73 m · grupo A

- **El cuadro es:** longitud, del morro a la cola: el ancho de la imagen. De perfil y no desde arriba, porque la envergadura (80 m) es mayor que la longitud.
- **Comprobar:** dos filas de ventanillas de punta a punta; sin librea ni matrícula.

```text
A very large four-engine double-deck passenger airliner of the Airbus A380 type in exact side view, facing right, in level flight with the landing gear retracted: a tall, wide fuselage with two rows of windows, one above the other, running its full length; a short rounded nose; a low-mounted swept wing carrying two large engines on the visible side; and a tall swept tail fin. Plain white fuselage with light-grey shading and a pale blue-grey belly. No airline livery, no lettering, no logos.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `secuoya` · Secuoya gigante · 84 m · grupo A

- **El cuadro es:** altura, del suelo a la copa: el alto de la imagen.
- **Comprobar:** el tronco, fino para lo alto que es: en el suelo, un octavo de la altura; a un cuarto de altura, la mitad de eso. En el lote 3 salió el doble de grueso y en el lote 4, bien. La punta: una cúpula de follaje, sin tronco pelado asomando; en el lote 4 el tronco acababa en un tocón astillado por encima de la copa. Que no salga un abeto de Navidad.

```text
A mature giant sequoia, the whole tree from the ground to the top, with its true proportions: a very tall tree whose trunk looks slender at this distance. A straight, column-like trunk with thick, deeply furrowed, cinnamon-red bark, bare of branches for its lower half. At the ground, where the trunk flares out a little, it is only about one-eighth as wide as the tree is tall; a quarter of the way up it is about one-sixteenth as wide as the tree is tall, and from there it narrows very slowly up to the top. Above the bare half, an irregular, rounded crown of stout branches carrying many small, dense sprays of deep blue-green foliage, fine in texture, not a few large rounded clumps; the crown is about two-fifths as wide as the tree is tall, about seven times as wide as the trunk it surrounds. Inside the crown the trunk keeps narrowing and its tip stays hidden among the foliage: the tree is topped by a rounded dome of foliage, with no bare trunk, no stump and no broken or splintered wood sticking out above it. Not a pointed cone.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `libertad` · Estatua de la Libertad · 93 m · grupo A

- **El cuadro es:** altura, del suelo a la punta de la antorcha: el alto de la imagen.
- **Comprobar:** la antorcha, en la mano derecha de la estatua (a la izquierda de quien mira); el pedestal es la mitad de la altura; la tablilla, sin letras.

```text
The Statue of Liberty on its pedestal, seen exactly from the front: a robed female figure in weathered green copper, wearing a crown with seven rays, holding a torch with a gilded flame high in her raised right hand (on the viewer's left) and a blank tablet in the crook of her left arm; beneath her a tall, tapering, pale granite pedestal of classical design standing on a low, wide stone base. The pedestal with its base makes up about half of the total height.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `iss` · Estación Espacial Internacional · 109 m · grupo A

- **El cuadro es:** envergadura, el largo de la viga con sus paneles: el ancho de la imagen.
- **Comprobar:** ocho alas solares en cuatro pares, dos en cada extremo.

```text
The International Space Station, simplified and seen face-on: one long, straight, horizontal truss beam; near each end of it, two pairs of long rectangular solar-array wings (eight wings in all) set at right angles to the beam, in golden amber with a fine grid; at the centre, crossing the beam at right angles, a short stack of pale cylindrical modules joined end to end; and a few white rectangular radiator panels close to the centre. No Earth behind it, no spacecraft docked.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

### Geografía y mundos pequeños

#### `piramide` · Gran Pirámide de Guiza · 230 m · grupo A

- **El cuadro es:** lado de la base: el ancho de la imagen.
- **Comprobar:** una sola cara y de frente: en escorzo, la base aparente sería la diagonal y falsearía la escala.

```text
The Great Pyramid of Giza seen exactly face-on from ground level: one broad triangular face built of many horizontal courses of weathered sandy-yellow limestone blocks, which give its two slanting edges a finely stepped outline; the tip slightly blunted, because the capstone is missing. The base is about one and two-thirds times as wide as the pyramid is tall. Warm sand colours, a little lighter towards the left. No camels, no palm trees, no other pyramids.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `eiffel` · Torre Eiffel · 330 m · grupo A

- **El cuadro es:** altura con la antena: el alto de la imagen.
- **Formato:** mejor vertical que cuadrado, si el generador lo admite: en el prompt se cambia el bloque de composición por el de formato vertical.
- **Comprobar:** esbelta: la base mide 0,38 veces la altura (125 m de 330) y las plataformas están a 57, 115 y 276 m, a un sexto, un tercio y cinco sextos de la altura. En el piloto salió con la base a 0,55 veces la altura y las dos primeras plataformas demasiado arriba. Sin ninguna luz encendida: el alumbrado nocturno tiene derechos propios (ver «Derechos y originalidad»).

```text
The Eiffel Tower with none of its lighting switched on, seen exactly face-on, with its true proportions: tall and slender, about 2.6 times as tall as it is wide at the ground. Four splayed lattice legs, joined near the ground by broad low arches, lean inwards up to the first platform, which sits low, about one-sixth of the way up; the second platform is about one-third of the way up; above it the legs merge into one single slender shaft that goes on narrowing in a smooth curve and takes up almost two-thirds of the whole height, with the small third platform about five-sixths of the way up, topped by a small cabin and a slender antenna mast. The open wrought-iron lattice simplified into a clean pattern of crossed braces. Warm bronze-brown ironwork with lighter highlights on the left-hand edges. No lights of any kind on the tower: no illumination, no beacon, no sparkles.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `bennu` · Asteroide Bennu · 490 m · grupo A

- **El cuadro es:** diámetro por el ecuador: el ancho de la imagen.
- **Comprobar:** forma de peonza y superficie de pedruscos, sin grandes cráteres de borde limpio.

```text
The asteroid Bennu: a small rubble-pile asteroid shaped like a spinning top or a rough diamond, with a pronounced ridge bulging around its equator and blunt poles; its whole surface densely strewn with boulders and rocks of every size, with no smooth plains, and one especially large boulder jutting out near the bottom. A very dark body, rendered here in charcoal blue-grey with clear lighter grey highlights on the upper left so that every part stands out from a dark background.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `burj` · Burj Khalifa · 828 m · grupo A

- **El cuadro es:** altura hasta la punta de la aguja: el alto de la imagen.
- **Formato:** mejor vertical que cuadrado, si el generador lo admite: en el prompt se cambia el bloque de composición por el de formato vertical.
- **Comprobar:** esbelta como una aguja: si sale rechoncha, se repite. En el piloto, el generador ensanchó la torre Eiffel.

```text
A supertall, needle-like skyscraper of the Burj Khalifa type, seen from the side: an extremely slender tower, several times taller than it is wide at the ground, with a three-lobed, Y-shaped footprint whose wings step back one after another in a rising spiral of setbacks, so that it narrows gradually into a very long, thin spire; a glass-and-steel façade suggested by fine vertical lines. Pale silver-blue with brighter highlights on the left-hand edges. The tower alone: no neighbouring buildings, no signs, no logos, no lighting effects.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `everest` · Monte Everest · 8 849 m · grupo A

- **El cuadro es:** altura, de la base a la cima: el alto de la imagen. El cuadro es la altitud sobre el nivel del mar, no el desnivel que se ve desde el valle. La imagen que vale mide 1,89 veces su cuadro de ancho.
- **Comprobar:** una sola pirámide, con las dos laderas enteras hasta la base y margen a los lados. En el lote 5 salió cortado a plomo por los lados, y en el lote 6, con un pico vecino, el doble de ancho que de alto: se salía de su sitio y tapaba a los objetos de al lado. En el lote 7 salió una sola pirámide, sin cortes ni penacho, pero 1,89 veces más ancha que alta, cuando se pedía 1,33: vista dentro de la exposición, cabe y no tapa a los vecinos, y vale. Sin penacho de nieve en la cima.

```text
Mount Everest seen from the north, drawn as one single steep rock pyramid standing alone: a dark rocky summit from which two long ridges run down to the left and to the right, and between them a broad triangular face of dark rock crossed by pale horizontal bands and streaked with snow and ice, with a narrow snow gully running down its middle. The mountain is about one and a third times as wide at its base as it is tall. Its two flanks slope all the way down, with no vertical cut anywhere, to the two ends of a clean, straight, horizontal lower edge, so that the whole silhouette is a simple broad triangle with a slightly jagged outline, standing well inside the frame with empty background to its left and to its right. One peak only: no second summit, no neighbouring mountains, no mountain range. Slate blue-grey rock with lighter blue highlights and bright white snow. No plume of snow or cloud at the summit, no sky, no clouds, no foreground.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `manhattan` · Isla de Manhattan · 21,6 km · grupo A

- **El cuadro es:** largo de la isla, de la punta sur al extremo norte, medido a lo largo de su eje, que está inclinado.
- **Formato:** mejor vertical que cuadrado, si el generador lo admite: en el prompt se cambia el bloque de composición por el de formato vertical.
- **Comprobar:** solo la isla, sin agua ni orillas vecinas. El contorno se comprueba superponiéndolo al de verdad: si no coincide, se descarta y se dibuja con datos. Central Park, un único rectángulo verde hacia el centro; la punta sur, abajo a la izquierda.

```text
The island of Manhattan in New York, alone, seen from directly above as in a cloudless satellite image with north at the top, cut out exactly along its shoreline: no water around it and no other land (no New Jersey, no Brooklyn, no Queens, no Bronx, no other islands, no bridges). The island is long and narrow, about six times as long as it is wide, and tilted: it runs from its blunt southern tip at the lower left up to its narrow northern end at the upper right. Its surface is a dense grey and beige grid of city blocks, with the straight avenues running along the length of the island; a single long, narrow, dark green rectangle (Central Park) lies along the middle of the island, a little nearer the southern tip than the northern end; and many short piers line the western and southern shores like the teeth of a comb. Geographically correct, simplified.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `fobos` · Fobos · 22,2 km · grupo A

- **El cuadro es:** diámetro medio (22,2 km). El eje largo mide unos 27 km: al integrarla se escala para que el cuadro sea el diámetro medio.

```text
Phobos, the larger moon of Mars: a small, irregular, lumpy, potato-shaped body, a little longer than it is tall, heavily cratered, with one very large bowl-shaped crater with a raised rim at its left-hand end, and many long, shallow, roughly parallel grooves and chains of small pits running across the surface away from that crater. A dull, dark body, rendered here in warm mid-grey tones with clear lighter highlights on the upper left so that every part stands out from a dark background. No planet behind it.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `olympus` · Monte Olimpo (Marte) · 600 km · grupo A

- **El cuadro es:** diámetro de la base: el ancho de la imagen. En oblicuo y desde el sur: la inclinación no cambia el ancho. De perfil y a escala sería una raya (22 km de alto por 600 de ancho), y desde el cénit, como salió en el lote 5, parece un disco de roca suelto.
- **Qué es la imagen:** vista en perspectiva desde la órbita. El relieve está exagerado: a escala, el volcán mide 22 km de alto por 600 de ancho y de lado sería casi una raya.
- **Comprobar:** que se lea como un volcán muy ancho y muy bajo, con la caldera arriba y el escarpe alrededor: ni un cono empinado ni un disco de roca visto desde arriba. La caldera, un octavo del ancho.

```text
Olympus Mons, the giant shield volcano on Mars, seen obliquely from orbit, looking from the south and from high above, about 30 degrees above the horizon, and cut out along its base so that none of the surrounding plains is shown: an extremely broad, very low, gently domed lava shield, many times wider than it is high, with long, smooth, almost flat flanks marked by fine lava-flow textures running down from the top; on the summit, a caldera of several overlapping circular collapse pits, about one-eighth as wide as the whole volcano; and all around the base an abrupt cliff, low compared with the width of the volcano, which forms the clean lower outline of the image. Seen at this angle the whole volcano is about twice as wide as it is tall in the picture. Not a steep cone, and not a flat disc seen from directly above. Dusty ochre, tan and rust-orange tones.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `ceres` · Ceres · 940 km · grupo A

- **El cuadro es:** diámetro del disco.

```text
The dwarf planet Ceres: a dark, heavily cratered globe with craters of all sizes and no large dark plains, and one conspicuous crater a little above and to the right of centre that contains a tight cluster of brilliant white spots (salt deposits). Neutral grey, rendered here in mid-grey tones with a slight warm tint. Shown as a complete, perfectly round disc, fully lit from the front and slightly from the upper left (never a crescent), with soft shading towards the lower-right edge to suggest a sphere, and no glow or halo outside its edge.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `iberia` · Península ibérica · 1 100 km · grupo A

- **El cuadro es:** ancho de la península, de oeste a este.
- **Comprobar:** el contorno se comprueba superponiéndolo a la costa de Natural Earth: si no coincide, se descarta y se dibuja con datos. Sin mar, sin Francia, sin África y sin Baleares; sin fronteras ni ciudades.

```text
The Iberian Peninsula alone, seen from directly above as in a cloudless satellite image with north at the top, cut out exactly along its coastline and, in the north-east, along the crest of the Pyrenees: no sea around it and no other land (no France, no Africa, no Balearic Islands). Its true outline: a broad, roughly square block of land, a little wider than it is tall, with an almost straight northern coast; a squared-off north-western corner cut by narrow inlets (Galicia); a long, nearly straight western coast with one notch at the mouth of the Tagus near Lisbon, ending at the pointed south-western cape; a wide, shallow bay on the south-west side (the Gulf of Cadiz) leading to the southernmost point at the Strait of Gibraltar; a southern coast rising north-eastwards; a blunt cape on the east coast; and a small pointed delta (the Ebro) below the north-eastern corner. Its surface in natural colours: dark green along the northern and north-western strip, dry ochre and tan across the high central plateau, darker wrinkled mountain ranges (the Pyrenees along the north-eastern edge, the Cantabrian range along the north coast, a range across the centre, and the Sierra Nevada near the south-east coast), and paler green river valleys. No borders, no cities, no roads. Geographically correct, simplified.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

### Lunas y planetas

#### `pluton` · Plutón · 2 377 km · grupo A

- **El cuadro es:** diámetro del disco.
- **Comprobar:** el corazón claro, abajo a la derecha.

```text
The dwarf planet Pluto as imaged by a spacecraft flying past: a pale cream and tan icy globe with a very large, smooth, bright heart-shaped plain of ice in the lower right of the disc, a broad dark reddish-brown region along the lower left, a yellowish-tan polar area at the top, and scattered craters and rugged mountains around the edges of the heart. Shown as a complete, perfectly round disc, fully lit from the front and slightly from the upper left (never a crescent), with soft shading towards the lower-right edge to suggest a sphere, and no glow or halo outside its edge.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `luna` · Luna · 3 474 km · grupo A

- **El cuadro es:** diámetro del disco.
- **Comprobar:** comparar con una foto de la Luna llena: mares oscuros a la izquierda y arriba, cráter con rayos abajo. Si no convence, «La misma Luna» ya dibuja un disco lunar propio y exacto que se puede reutilizar.

```text
The full Moon as seen from Earth's northern hemisphere, north at the top: a pale grey globe with the familiar pattern of large, smooth, dark-grey lava plains — one big irregular dark expanse over much of the left side and a chain of rounded dark seas across the upper centre and upper right — and bright, heavily cratered highlands filling the lower part; one prominent bright crater near the bottom with long white rays spreading out from it, and a smaller bright rayed crater left of centre. Shown as a complete, perfectly round disc, fully lit from the front and slightly from the upper left (never a crescent), with soft shading towards the lower-right edge to suggest a sphere, and no glow or halo outside its edge.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `mercurio` · Mercurio · 4 879 km · grupo A

- **El cuadro es:** diámetro del disco.
- **Comprobar:** que se distinga de la Luna: sin mares oscuros y con cráteres de rayos largos.

```text
The planet Mercury: a rocky, airless, heavily cratered globe resembling the Moon but without large dark seas, in a fairly uniform warm grey-brown, with several bright young craters surrounded by long, fine, pale rays that stretch far across the surface, and one very large, shallow, ringed impact basin with slightly lighter tan plains inside it, towards the upper left. Shown as a complete, perfectly round disc, fully lit from the front and slightly from the upper left (never a crescent), with soft shading towards the lower-right edge to suggest a sphere, and no glow or halo outside its edge.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `ganimedes` · Ganímedes · 5 268 km · grupo A

- **El cuadro es:** diámetro del disco.

```text
Ganymede, the largest moon of Jupiter: an icy globe showing a patchwork of two kinds of terrain — large rounded regions of dark brownish grey, ancient and densely cratered, the biggest of them a broad dark oval in the upper right — separated by wide, lighter grey-tan bands and swathes marked with fine parallel grooves; plus a few brilliant white impact craters with short bright rays, and a pale frosty cap at the top. Shown as a complete, perfectly round disc, fully lit from the front and slightly from the upper left (never a crescent), with soft shading towards the lower-right edge to suggest a sphere, and no glow or halo outside its edge.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `marte` · Marte · 6 779 km · grupo A

- **El cuadro es:** diámetro del disco.
- **Comprobar:** casquete arriba, el gran cañón justo bajo el ecuador y tres volcanes en fila a la izquierda.

```text
The planet Mars: a rust-orange and ochre desert globe with irregular darker grey-brown markings; a small bright white ice cap at the north pole, at the top; an enormous canyon system running as a long, dark, horizontal scar just below the equator; and, near the left-hand edge, three large round volcanoes in a diagonal row. Only a very thin atmosphere: a few faint white clouds near the edge. Shown as a complete, perfectly round disc, fully lit from the front and slightly from the upper left (never a crescent), with soft shading towards the lower-right edge to suggest a sphere, and no glow or halo outside its edge.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `tierra` · Tierra · 12 742 km · grupo A

- **El cuadro es:** diámetro del disco.
- **Comprobar:** las costas tienen que ser las de verdad (África, la península ibérica): si las inventa, se descarta.

```text
Planet Earth seen from space, centred on West Africa and the eastern Atlantic: deep blue oceans; Africa large in the centre and right, with the tan Sahara across its northern part and green equatorial forest below it; the Iberian Peninsula and Europe at the upper centre; the eastern bulge of South America at the lower left; white swirling cloud systems scattered over the oceans; and a very thin pale-blue line of atmosphere just inside the edge. Continents simplified but geographically correct. Shown as a complete, perfectly round disc, fully lit from the front and slightly from the upper left (never a crescent), with soft shading towards the lower-right edge to suggest a sphere, and no glow or halo outside its edge.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `neptuno` · Neptuno · 49 240 km · grupo A

- **El cuadro es:** diámetro del disco.
- **Comprobar:** azul verdoso pálido, no azul marino: el azul intenso de las imágenes de la Voyager 2 es realce de contraste.

```text
The planet Neptune in its true colours: a smooth, soft, pale greenish-blue globe, only slightly bluer than Uranus, with very faint horizontal bands, a few thin, bright white wispy cloud streaks and, at most, one small faint dark oval storm below the centre. No rings visible. Not deep royal blue. Shown as a complete, perfectly round disc, fully lit from the front and slightly from the upper left (never a crescent), with soft shading towards the lower-right edge to suggest a sphere, and no glow or halo outside its edge.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `saturno` · Saturno · 120 540 km · grupo A

- **El cuadro es:** diámetro del globo, sin los anillos, que sobresalen: de borde a borde miden 2,27 veces el globo (el icono actual los dibuja más cortos).
- **Formato:** mejor horizontal que cuadrado, si el generador lo admite: en el prompt se cambia el bloque de composición por el de formato horizontal.
- **Comprobar:** los anillos, enteros dentro de la imagen y con su división oscura; el globo, algo achatado (un 10 % en la realidad). En un marco cuadrado el globo ocupa poco más de un tercio del ancho (unos 380 px de 1024): por eso va mejor apaisada. En el piloto, ChatGPT la devolvió de 1774 × 887 px, con el globo a 710 px, los anillos a 2,21 veces el globo y un achatamiento del 6 %.

```text
The planet Saturn with its rings: a slightly flattened, pale butterscotch-gold globe with soft, subtle horizontal bands in cream, tan and pale brown, encircled by a broad, flat, paper-thin ring system tilted towards the viewer by about twenty degrees, so that the rings form a wide ellipse passing in front of the lower half of the globe and behind its upper half; the rings in cream and pale tan, made of many fine concentric bands with one clear dark gap about three-quarters of the way out; the globe casts a shadow on the rings behind it. From edge to edge the rings are about 2.3 times as wide as the globe. The globe is lit from the upper left with soft shading towards the lower right, and there is no glow or halo around it.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `jupiter` · Júpiter · 139 820 km · grupo A

- **El cuadro es:** diámetro del disco.
- **Comprobar:** la Gran Mancha Roja, por debajo del ecuador.

```text
The planet Jupiter: a slightly flattened globe striped with alternating horizontal cloud bands — pale cream and white zones between darker reddish-brown and tan belts with wavy, turbulent edges and small swirls — and the Great Red Spot, a large brick-red oval storm, in the southern hemisphere, below the equator and to the right of centre; bluish-grey haze at both poles. Shown as a complete disc, fully lit from the front and slightly from the upper left, with soft shading towards the lower-right edge, and no glow or halo outside its edge.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, softly lit three-dimensional illustration for a science exhibition: smooth rounded forms with gentle shading and soft highlights, simplified detail and true-to-life proportions; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours chosen to read on a near-black background: the darkest tones are deep saturated colours, never black. Soft light from the upper left, with a thin, subtle, cool rim light along the shadow side so that the whole silhouette stands out. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust, floor, horizon, cast shadow or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

### Estrellas

#### `sol` · Sol · 1,39 millones de km · grupo A

- **El cuadro es:** diámetro del disco. El resplandor de alrededor lo sigue poniendo el código.
- **Qué es la imagen:** el amarillo anaranjado es el convenio con el que se dibuja: visto desde el espacio, el Sol es blanco. El grano de la superficie va más de diez veces mayor que la granulación de verdad, que a este tamaño mediría un píxel.
- **Comprobar:** disco limpio, sin llamas ni rayos, con el grano fino por toda la superficie y dos o tres grupos de manchas a un lado y otro del ecuador, lejos de los polos. En el lote 9 salió así a la primera.

```text
The visible surface of the Sun as a complete, perfectly round disc with a sharp edge: a brilliant yellow-white centre shading to deeper golden orange towards the edge (limb darkening); a very fine grainy texture of convection cells over the whole surface; two or three small groups of dark sunspots, each with a dark core and a lighter grey fringe, lying in two bands either side of the equator; and a few slightly brighter patches near the edge. No prominences. No face, no rays, no flames, no corona, no lens flare.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean three-dimensional illustration for a science exhibition: a smooth rounded form with soft gradient shading and simplified detail; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours. The body shines with its own light: no shadow side and no highlights from an outside lamp. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `sirio` · Sirio A · 2,38 millones de km · grupo B

- **El cuadro es:** diámetro del disco. El resplandor de alrededor lo sigue poniendo el código.
- **Qué es la imagen:** imaginada. Se conocen su tamaño y su color (por la temperatura), pero no hay imágenes que muestren detalles de su superficie: en un telescopio es un punto, y la interferometría da poco más que el diámetro. Por eso va lisa.
- **Comprobar:** lisa del todo, sin manchas ni grano. En el lote 9 salió así a la primera.

```text
The star Sirius A, a hot white star, shown as a complete, perfectly round disc with a sharp edge: a smooth, featureless, brilliant white surface with a faint blue tint, shading to pale sky blue towards the edge (limb darkening). No spots, no grain. No face, no rays, no flames, no corona, no lens flare.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean three-dimensional illustration for a science exhibition: a smooth rounded form with soft gradient shading and simplified detail; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours. The body shines with its own light: no shadow side and no highlights from an outside lamp. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `sgra` · Sagitario A* · 24 millones de km · grupo B

- **El cuadro es:** diámetro del disco negro, que se dibuja con el tamaño del horizonte de sucesos. El gas de alrededor sobresale.
- **Qué es la imagen:** ilustración. El disco negro tiene el tamaño del horizonte de sucesos, que es lo que mide el catálogo. Visto de verdad, la gravedad curva la luz y la silueta negra parecería unas 2,6 veces más ancha. La única imagen real, de 2022, es un anillo borroso de ondas de radio.
- **Comprobar:** el disco negro, redondo, liso y vacío, visto de frente; alrededor, un anillo fino y el gas, que se apaga hacia fuera. Si sale el agujero negro del cine, con el disco de gas cruzando por delante y doblado por arriba y por abajo, se descarta.

```text
A black hole seen face-on: in the centre, a perfectly round, perfectly black disc with a sharp edge and nothing at all inside it; tightly around it, a thin, brilliant ring of yellow-white light; and around that ring a broader band of glowing orange gas of uneven brightness, with three slightly brighter patches spaced around it, fading smoothly outwards into the black background. The black disc takes up a little more than half the width of the whole glow. No jet, no flat disc of gas crossing in front of the black disc, no arcs of light bent above and below it, no stars and no lens flare.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, semi-flat astronomical illustration for a science exhibition, with soft luminous shapes and smooth gradients rather than photographic detail; no photographic noise, no lens flare, no diffraction spikes on stars. Bright, slightly saturated colours. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: pure black (#000000) filling the whole frame; the subject's light fades smoothly to black well before the edges of the frame, with no background stars, no other objects and no vignette. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `arturo` · Arturo · 35,3 millones de km · grupo B

- **El cuadro es:** diámetro del disco. El resplandor de alrededor lo sigue poniendo el código.
- **Qué es la imagen:** imaginada. Se conocen su tamaño y su color (por la temperatura), pero no hay imágenes que muestren detalles de su superficie: en un telescopio es un punto, y la interferometría da poco más que el diámetro. El grano es el de la convección: según las simulaciones, en una gigante así las celdas medirían entre el 1,7 y el 2,9 % del diámetro; en la imagen van algo más finas, en torno al 1,3 %. Nadie las ha visto.
- **Comprobar:** grano fino y parejo por todo el disco, como el del Sol, sin manchas ni nubes grandes. En el lote 10 salió así, con el grano del Sol: en torno al 1,3 % del diámetro, unas 75 celdas a lo ancho, donde las simulaciones estiman entre 35 y 60. En el lote 9, con «a very faint, soft, coarse mottling», salió con media docena de manchas a lo ancho.

```text
The star Arcturus, an orange giant, shown as a complete, perfectly round disc with a sharp edge: a warm yellow-orange surface shading to deep orange towards the edge (limb darkening), with a very fine grainy texture of convection cells over the whole surface. Apart from that fine grain the surface is even: no spots, no blotches and no large lighter or darker patches. No face, no rays, no flames, no corona, no lens flare.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean three-dimensional illustration for a science exhibition: a smooth rounded form with soft gradient shading and simplified detail; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours. The body shines with its own light: no shadow side and no highlights from an outside lamp. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `aldebaran` · Aldebarán · 61,2 millones de km · grupo B

- **El cuadro es:** diámetro del disco. El resplandor de alrededor lo sigue poniendo el código.
- **Qué es la imagen:** imaginada. Se conocen su tamaño y su color (por la temperatura), pero no hay imágenes que muestren detalles de su superficie: en un telescopio es un punto, y la interferometría da poco más que el diámetro. El grano es el de la convección: según las simulaciones, en una gigante así las celdas medirían entre el 2,5 y el 4,5 % del diámetro; en la imagen van más finas, en torno al 1,3 %, como las del Sol. Nadie las ha visto.
- **Comprobar:** grano fino y parejo por todo el disco, sin manchas ni nubes grandes. En el lote 10 salió así, con el mismo grano que Arturo y que el Sol, aunque a ella se le pedía «fine» y no «very fine»: en torno al 1,3 % del diámetro, unas 75 celdas a lo ancho, donde las simulaciones estiman entre 20 y 40. En el lote 9, con «a very faint, soft, coarse mottling», salió con media docena de manchas a lo ancho.

```text
The star Aldebaran, an orange-red giant, shown as a complete, perfectly round disc with a sharp edge: an orange surface shading to red-orange towards the edge (limb darkening), with a fine grainy texture of convection cells over the whole surface. Apart from that fine grain the surface is even: no spots, no blotches and no large lighter or darker patches. No face, no rays, no flames, no corona, no lens flare.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean three-dimensional illustration for a science exhibition: a smooth rounded form with soft gradient shading and simplified detail; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours. The body shines with its own light: no shadow side and no highlights from an outside lamp. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `rigel` · Rigel · 110 millones de km · grupo B

- **El cuadro es:** diámetro del disco. El resplandor de alrededor lo sigue poniendo el código.
- **Qué es la imagen:** imaginada. Se conocen su tamaño y su color (por la temperatura), pero no hay imágenes que muestren detalles de su superficie: en un telescopio es un punto, y la interferometría da poco más que el diámetro. Por eso va lisa. El azul va más subido que el de la estrella, que es blanca azulada.
- **Comprobar:** lisa del todo, sin manchas ni grano. En el lote 9 salió así a la primera, con el borde de un azul mucho más vivo que el «clear blue» que se pedía.

```text
The star Rigel, a blue supergiant, shown as a complete, perfectly round disc with a sharp edge: a smooth, featureless, brilliant blue-white surface shading to clear blue towards the edge (limb darkening). No spots, no grain. No face, no rays, no flames, no corona, no lens flare.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean three-dimensional illustration for a science exhibition: a smooth rounded form with soft gradient shading and simplified detail; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours. The body shines with its own light: no shadow side and no highlights from an outside lamp. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `betelgeuse` · Betelgeuse · 7,35 UA · grupo B

- **El cuadro es:** diámetro medio del disco, que no es redondo del todo: el de un círculo con su misma superficie. El resplandor de alrededor lo sigue poniendo el código.
- **Qué es la imagen:** reconstrucción. Es de las pocas estrellas de las que hay imágenes que resuelven el disco: borrosas, con manchas enormes y un contorno que no es redondo del todo. El dibujo parte de ahí; el detalle es supuesto. La parte de abajo va más oscura, como se la vio a finales de 2019 y principios de 2020, cuando un velo de polvo le tapó el sur; antes y después, el disco era más parejo.
- **Comprobar:** el disco, enfocado, con el borde tan nítido como el de las otras estrellas: si sale borroso, se descarta. El contorno, casi redondo, con dos o tres abultamientos. Manchas grandes y desiguales, cuatro o cinco a lo ancho, y la parte de abajo algo más oscura; sin llamas, sin grietas negras y sin aspecto de lava. En el lote 9, con «a soft, slightly fuzzy edge» y manchas «soft-edged», salió desenfocada entera: el borde tardaba unos 19 px, de 1254, en caer de la mitad del brillo a una décima parte, y en las otras cinco estrellas tarda uno.

```text
The star Betelgeuse, a red supergiant, shown as a complete disc with a sharp edge. The disc is almost round but not a perfect circle: its outline bulges slightly in two or three places. An orange-red surface shading to deep red towards the edge (limb darkening), with a coarse mottling of giant convection cells over the whole surface: large, irregular, brighter orange-yellow patches, four or five of them across the disc, unequal in size and shape, with darker red areas between them. The lower part of the disc is a little dimmer than the rest. The whole star is in focus: its edge and its patches are clearly drawn, not blurred. No face, no rays, no flames, no corona, no lens flare.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean three-dimensional illustration for a science exhibition: a smooth rounded form with soft gradient shading and simplified detail; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours. The body shines with its own light: no shadow side and no highlights from an outside lamp. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `stephenson` · Stephenson 2-18 · 20,1 UA · grupo B

- **El cuadro es:** diámetro medio del disco, que no es redondo del todo: el de un círculo con su misma superficie. El resplandor de alrededor lo sigue poniendo el código.
- **Qué es la imagen:** imaginada. No hay ninguna imagen de su disco y hasta su tamaño es una estimación en discusión; se dibuja como las supergigantes rojas que sí se han resuelto.
- **Comprobar:** el disco, enfocado, con el borde tan nítido como el de las otras estrellas: si sale borroso, se descarta. El contorno, casi redondo, con dos o tres abultamientos. Manchas grandes y desiguales, tres o cuatro a lo ancho, más roja y más oscura que Betelgeuse; sin llamas, sin grietas negras y sin aspecto de lava. Que no repita el reparto de luces de Betelgeuse: en el lote 9, hecha justo después en la misma conversación, salió con el mismo, y desenfocada entera como ella.

```text
The star Stephenson 2-18, an extreme red supergiant, shown as a complete disc with a sharp edge. The disc is almost round but not a perfect circle: its outline bulges slightly in two or three places. A deep red surface shading to dark red towards the edge (limb darkening), with a coarse mottling of giant convection cells over the whole surface: large, irregular, brighter red-orange patches, three or four of them across the disc, unequal in size and shape, with darker crimson areas between them. The whole star is in focus: its edge and its patches are clearly drawn, not blurred. No face, no rays, no flames, no corona, no lens flare.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean three-dimensional illustration for a science exhibition: a smooth rounded form with soft gradient shading and simplified detail; no outlines, no cartoon exaggeration, no photographic grain and no depth-of-field blur. Bright, slightly saturated colours. The body shines with its own light: no shadow side and no highlights from an outside lamp. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: a single perfectly flat, uniform, near-black navy colour (#070b1c) filling the whole frame, with no gradient, vignette, glow, bloom, stars, dust or reflection. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `m87` · M87* · 254 UA · grupo B

- **El cuadro es:** diámetro del disco negro, que se dibuja con el tamaño del horizonte de sucesos. El gas de alrededor sobresale.
- **Qué es la imagen:** ilustración. El disco negro tiene el tamaño del horizonte de sucesos, que es lo que mide el catálogo. Visto de verdad, la gravedad curva la luz y la silueta negra parecería unas 2,6 veces más ancha. La imagen real, de 2019, es un anillo borroso de ondas de radio, más brillante por el sur.
- **Comprobar:** el disco negro, redondo, liso y vacío; el gas, más brillante por abajo, como el anillo de la imagen de 2019. Que no repita a Sagitario A*: una conversación nueva para cada uno. Si sale el agujero negro del cine, se descarta.

```text
A supermassive black hole seen almost face-on: in the centre, a perfectly round, perfectly black disc with a sharp edge and nothing at all inside it; tightly around it, a thin, brilliant ring of yellow-white light; and around that ring a broader band of glowing golden-orange gas that is clearly brighter and thicker along its lower side and fainter along its upper side, fading smoothly outwards into the black background. The black disc takes up a little more than half the width of the whole glow. No jet, no flat disc of gas crossing in front of the black disc, no arcs of light bent above and below it, no stars and no lens flare.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, semi-flat astronomical illustration for a science exhibition, with soft luminous shapes and smooth gradients rather than photographic detail; no photographic noise, no lens flare, no diffraction spikes on stars. Bright, slightly saturated colours. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: pure black (#000000) filling the whole frame; the subject's light fades smoothly to black well before the edges of the frame, with no background stars, no other objects and no vignette. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

### Vecindario estelar

#### `oort` · Nube de Oort · 3,17 años luz · grupo B

- **El cuadro es:** diámetro de la esfera. Es difusa, así que su borde es un convenio: donde el brillo cae al 5 % del máximo.
- **Qué es la imagen:** imaginada. Nadie ha observado la nube de Oort: se deduce de las órbitas de los cometas de período largo. Las motas van muchísimo mayores y más juntas de lo que les toca, para que se vean. Está más poblada hacia el centro, como dicen los modelos, pero el dibujo se queda corto: según ellos, al menos la mitad de los cometas estaría en la quinta parte interior del radio, y en la imagen esa parte tiene una décima parte de la luz.
- **Comprobar:** una esfera de motas, redonda, más poblada hacia el centro y cada vez más vacía hacia fuera, sin cáscara ni hueco; el contorno redondo se tiene que seguir viendo entero. Un único punto amarillo en el centro. Si sale una cáscara hueca, un disco, un anillo o una galaxia, se descarta. En el lote 13 salió así a la primera, con el centro cinco veces más brillante que la zona de fuera y un borde algo más nítido de lo pedido.

```text
The Oort cloud, pictured from far outside: an enormous, perfectly round ball of countless tiny, faint, blue-white specks of ice, like a spherical haze of fine dust. The specks are crowded most closely around the centre and thin out steadily towards the outside, so that the ball is brightest in its middle and grows fainter outwards: there is no shell, no bright rim and no empty hollow inside. Even near the outside there are still plenty of specks, so that the round outline of the ball, with its ragged edge, can be made out all the way round. At its exact centre there is one single, very small, bright yellow-white point of light (the Sun), clearly visible against the haze. It is a sphere: not a flat disc, not a ring, not a spiral and not a galaxy. No comet tails, no planets, no orbits drawn as lines and no other stars.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, semi-flat astronomical illustration for a science exhibition, with soft luminous shapes and smooth gradients rather than photographic detail; no photographic noise, no lens flare, no diffraction spikes on stars. Bright, slightly saturated colours. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: pure black (#000000) filling the whole frame; the subject's light fades smoothly to black well before the edges of the frame, with no background stars, no other objects and no vignette. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `cangrejo` · Nebulosa del Cangrejo · 11 años luz · grupo A

- **El cuadro es:** eje mayor de la nube. Es difusa, así que su borde es un convenio: donde el brillo cae al 5 % del máximo. En la imagen que vale el eje mayor está inclinado 16° y el cuadro se mide a lo largo de él.
- **Comprobar:** los colores son los de las fotografías de larga exposición con filtros; a ojo, por un telescopio, es una mancha gris. La del lote 8 mide 1,42 veces más de largo que de ancho, y la de verdad, 7 por 5 minutos de arco.

```text
The Crab Nebula, the expanding remains of a supernova: an oval cloud, somewhat longer than it is wide, with its long axis horizontal; a smooth, soft, pale blue-white glow filling its interior and, all over and around it, an intricate tangled web of thin bright filaments in orange and coral red with touches of green, like a cage of glowing threads; a ragged, uneven outline; and one tiny white star at the very centre.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, semi-flat astronomical illustration for a science exhibition, with soft luminous shapes and smooth gradients rather than photographic detail; no photographic noise, no lens flare, no diffraction spikes on stars. Bright, slightly saturated colours. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: pure black (#000000) filling the whole frame; the subject's light fades smoothly to black well before the edges of the frame, with no background stars, no other objects and no vignette. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `orion` · Nebulosa de Orión · 24 años luz · grupo A

- **El cuadro es:** dimensión mayor de la nube. Es difusa, así que su borde es un convenio: donde el brillo cae al 5 % del máximo.
- **Qué es la imagen:** los colores son los de las fotografías de larga exposición. Las cuatro estrellas van unas veinte veces mayores de lo que les toca, para que se vean: el Trapecio mide unos 21 segundos de arco en una nube de más de un grado, en torno a medio centésimo de su ancho, y en la imagen ocupa un 12 %.
- **Comprobar:** cuatro estrellas juntas en el corazón, las del Trapecio, desiguales y descolocadas: la más brillante, abajo; dos más débiles, a izquierda y derecha, y la más débil de todas, pegada encima de la de la derecha. Que no sean cuatro puntos iguales ni formen un cuadrado: en el lote 8 salieron así, idénticas y en las esquinas de un cuadrado perfecto; en el piloto, tres, y en el lote 9, a la tercera, bien. La nube, en abanico abierto hacia abajo, con una muesca oscura desde arriba a la izquierda y las dos alas distintas: en el piloto salió redonda y arremolinada; en el lote 8, bien de forma pero con las dos alas casi iguales, y en el lote 9, con un ala algo más larga y más baja que la otra.

```text
The Orion Nebula, a cloud of glowing gas where stars are forming. It is neither round nor a spiral: it is shaped like an open fan that widens downwards. The brightest part is a small, creamy pink-white hollow in the upper part of the cloud. In that hollow sits a small group of exactly four stars, close together but each clearly separate from the others; they are the only stars in the picture, and no two of them look alike. The lowest of the four, below and between the others, is clearly the brightest and the largest. Two others, one at the left-hand end of the group and one at the right-hand end, are both distinctly fainter and smaller, and the left-hand one sits slightly lower than the right-hand one. The fourth star, just above the right-hand one and very close to it, is the faintest of all, hardly more than a speck. The four are unevenly spaced, so that the gaps between neighbouring stars are all different, and the group is wider than it is tall. They do not sit at the corners of a square, a rectangle or a diamond, and they do not form a cross or a straight line. Each star is a small, soft-edged point of blue-white light with only a slight glow around it, seen through the bright gas rather than standing out sharply in front of it. From that bright heart two broad, curved wings of rose-pink and salmon gas sweep outwards and downwards, one to the lower left and one to the lower right, with folded ridges along their edges. The two wings are not mirror images of each other: one is longer and more ragged than the other. Between and below the wings the gas thins out into a faint veil of dusky mauve and violet. A dark lane of dust cuts a deep notch into the bright heart from the upper left. No whirlpool pattern and no concentric swirls.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, semi-flat astronomical illustration for a science exhibition, with soft luminous shapes and smooth gradients rather than photographic detail; no photographic noise, no lens flare, no diffraction spikes on stars. Bright, slightly saturated colours. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: pure black (#000000) filling the whole frame; the subject's light fades smoothly to black well before the edges of the frame, with no background stars, no other objects and no vignette. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

### Galaxias

#### `nube-magallanes` · Gran Nube de Magallanes · 31 710 años luz · grupo A

- **El cuadro es:** dimensión mayor. Es difusa, así que su borde es un convenio: donde el brillo cae al 5 % del máximo. En la imagen que vale el eje mayor está inclinado 25° y el cuadro se mide a lo largo de él.
- **Comprobar:** la barra, algo descentrada, y la nebulosa rosa mayor encima de su extremo izquierdo: es la Tarántula, que está justo al norte del extremo oriental de la barra, y con el norte arriba el este queda a la izquierda. En el lote 8 salió así.

```text
The Large Magellanic Cloud, an irregular dwarf galaxy: a soft, patchy, lopsided cloud of countless faint stars with no clear spiral arms, crossed by a thick, elongated, brighter bar of warm cream-yellow starlight slightly off-centre; loose ragged clumps of blue-white young stars around it; and a few small, bright pink glowing nebulae, the largest and brightest of them just above the left-hand end of the bar.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, semi-flat astronomical illustration for a science exhibition, with soft luminous shapes and smooth gradients rather than photographic detail; no photographic noise, no lens flare, no diffraction spikes on stars. Bright, slightly saturated colours. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: pure black (#000000) filling the whole frame; the subject's light fades smoothly to black well before the edges of the frame, with no background stars, no other objects and no vignette. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `via-lactea` · Vía Láctea · 105 700 años luz · grupo B

- **El cuadro es:** diámetro del disco. De frente, para que el cuadro sea el diámetro en las dos direcciones (el icono actual está inclinado).
- **Qué es la imagen:** reconstrucción. Estamos dentro y nadie la ha visto desde fuera. La barra y la forma espiral están medidas; cuántos brazos principales tiene sigue en discusión.
- **Comprobar:** que no reproduzca la ilustración de la NASA que sale en todas partes: vale cualquier espiral barrada. La del lote 8 tiene la barra, dos brazos que salen de sus extremos y, entre ellos, media docena más finos; no es aquella ilustración (comparado de memoria, sin tenerla al lado).

```text
A barred spiral galaxy like our own Milky Way, seen exactly face-on from above: a bright, elongated, cream-yellow central bar inside a small glowing bulge; two main spiral arms springing from the ends of the bar and winding around the disc, with a few fainter, patchier minor arms and spurs between them; the arms traced by blue-white star clouds, small pink knots of glowing gas and thin dark dust lanes along their inner edges; the disc fading smoothly at its rim. Perfectly circular overall.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, semi-flat astronomical illustration for a science exhibition, with soft luminous shapes and smooth gradients rather than photographic detail; no photographic noise, no lens flare, no diffraction spikes on stars. Bright, slightly saturated colours. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: pure black (#000000) filling the whole frame; the subject's light fades smoothly to black well before the edges of the frame, with no background stars, no other objects and no vignette. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `andromeda` · Galaxia de Andrómeda · 221 971 años luz · grupo A

- **El cuadro es:** eje mayor del disco. En la imagen que vale está inclinado 6,5° y el cuadro se mide a lo largo de él.
- **Comprobar:** la del lote 8 mide 3,5 veces más de largo que de ancho. En los catálogos mide 178 por 63 minutos de arco, 2,8 veces, y un disco plano inclinado 77°, como está, daría 4,4.

```text
The Andromeda Galaxy as seen through a telescope: a large spiral galaxy tilted steeply away from us, so that its disc appears as a long, slender ellipse about three times as long as it is wide, with its long axis horizontal; a small, bright, golden-yellow core; a broad disc of bluish-white spiral arms wound tightly around it; and several thin dark dust lanes curving along its near side. The galaxy alone, without its companion galaxies.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, semi-flat astronomical illustration for a science exhibition, with soft luminous shapes and smooth gradients rather than photographic detail; no photographic noise, no lens flare, no diffraction spikes on stars. Bright, slightly saturated colours. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: pure black (#000000) filling the whole frame; the subject's light fades smoothly to black well before the edges of the frame, with no background stars, no other objects and no vignette. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

### Cosmos

#### `virgo` · Cúmulo de Virgo · 7,19 millones de años luz · grupo A

- **El cuadro es:** diámetro del enjambre. El borde de un cúmulo es un convenio.
- **Qué es la imagen:** las galaxias van dibujadas mayores de lo que les toca, para que se vean: la gigante, que hace de M87, ocupa un 16 % del ancho del cúmulo, y M87 mide en los catálogos unos 7 minutos de arco en un cúmulo de unos 10 grados, poco más de un 1 %.
- **Comprobar:** sin arcos de lente gravitatoria, que son de cúmulos mucho más lejanos. En el lote 8 salieron alrededor de un millar de galaxias (se pedían unos cientos, y el cúmulo tiene 1 277 catalogadas), la gigante algo a la izquierda del centro y una cadena de cuatro a su derecha.

```text
The Virgo Cluster of galaxies: a loose, roughly round swarm of a few hundred tiny galaxies scattered through empty space, most crowded towards the centre and thinning outwards — mostly small, soft, golden-white elliptical smudges of different sizes, mixed with some tiny bluish spirals and thin edge-on discs lying at random angles; near the centre, one giant, round, softly glowing elliptical galaxy clearly larger than all the others, with a gently curving chain of a few bright galaxies beside it. No gravitational-lensing arcs.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, semi-flat astronomical illustration for a science exhibition, with soft luminous shapes and smooth gradients rather than photographic detail; no photographic noise, no lens flare, no diffraction spikes on stars. Bright, slightly saturated colours. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: pure black (#000000) filling the whole frame; the subject's light fades smoothly to black well before the edges of the frame, with no background stars, no other objects and no vignette. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

#### `universo` · Universo observable · 93 000 millones de años luz · grupo B

- **El cuadro es:** diámetro de la esfera.
- **Qué es la imagen:** imagen de concepto. Nadie puede mirar el universo observable desde fuera, y su borde no es una pared sino el límite de lo que la luz ha tenido tiempo de traer. La red de filamentos sí es real: sale de los cartografiados de galaxias y de las simulaciones.

```text
The observable universe pictured as a sphere seen from outside: a perfectly round ball filled with the cosmic web — a delicate three-dimensional foam of fine, glowing violet-blue filaments that meet in tiny bright knots and enclose large dark empty bubbles — the pattern equally fine everywhere and fading towards a soft, thin, pale edge; one tiny warm-yellow point of light at the exact centre.

Composition: one single subject, complete and uncropped, centred in a square 1:1 frame, with an even empty margin of about 8% of the frame on every side; nothing else in the picture. Style: clean, semi-flat astronomical illustration for a science exhibition, with soft luminous shapes and smooth gradients rather than photographic detail; no photographic noise, no lens flare, no diffraction spikes on stars. Bright, slightly saturated colours. Level of detail: still recognisable when shrunk to a 32-pixel icon.

Background: pure black (#000000) filling the whole frame; the subject's light fades smoothly to black well before the edges of the frame, with no background stars, no other objects and no vignette. No text, letters, numbers, labels, arrows, scale bars, watermarks, signatures, logos, brand marks, frames or borders.
```

## Lo que se queda como está

Son 37, en seis familias. Uno llevó prompt en el lote 12 y sigue sin imagen: el campo de fútbol, que se dibuja por código.

### Medidas, no cosas (7)

Longitud de Planck, Distancia Tierra–Luna, Unidad astronómica, Un día luz, Un año luz, Distancia a Próxima Centauri, Distancia a Andrómeda.

Una longitud o una distancia no tiene aspecto. Las distancias se dibujan como una cota entre dos extremos o como un rayo de luz que las recorre, y eso es exactamente lo que se mide. Desde el 13-12-2026 la cota va de borde a borde del cuadro y lleva en cada extremo su cuerpo, a su tamaño. La longitud de Planck lleva un esquema que no pretende ser un retrato; una imagen «bonita» de ella sería una invención.

### Ondas (7)

Radiación gamma, Rayos X, Luz ultravioleta, Luz visible, Microondas, Onda de radio FM, Onda de radio AM.

Lo que el catálogo mide es la longitud de onda, y el icono dibuja un ciclo que ocupa justo el cuadro. Cualquier otra imagen (una antena, un horno) sería un objeto de otro tamaño.

### Partículas y núcleos (6)

Cuerda (hipotética), Quark, Electrón, Protón, Núcleo de carbono, Núcleo de uranio.

Son, como poco, decenas de millones de veces más pequeños que la longitud de onda de la luz visible: no hay nada que fotografiar. La cuerda es una hipótesis; del quark y del electrón solo hay una cota de tamaño; el protón y los núcleos se conocen por cómo desvían otras partículas, no por su aspecto. Un render realista les daría una apariencia de cosa vista que no tienen; el icono actual se lee como lo que es, un esquema. Los dos núcleos se dibujan por código, con sus nucleones contados.

### Átomos y moléculas pequeñas (5)

Átomo de hidrógeno, Molécula de agua, Átomo de cesio, Fulereno C₆₀, Molécula de glucosa.

Son modelos, y lo que cuentan es geometría exacta: cuántos átomos, cuántas capas, qué ángulo. Un generador no cuenta: no garantiza los 60 átomos del C₆₀ ni los 55 electrones del cesio, y el código sí. Desde el 13-12-2026 el hidrógeno es una nube de probabilidad, y el agua, el fulereno y la glucosa se dibujan con cada átomo en sus coordenadas.

### Una moneda, un campo, una profundidad y un mapa (4)

Moneda de 1 euro, Campo de fútbol, Fosa de las Marianas, Gran Barrera de Coral.

La moneda lleva una cifra y un diseño que es de la Unión Europea (ver «Derechos y originalidad»): un generador inventa otra, y lo que cabe es una fotografía propia de la cara común. El campo de fútbol se probó en el lote 12 y salió un 16 % estrecho, con el círculo central grande: lo que cuenta de él son medidas, y se dibuja por código con las de la regla 1. La fosa es una profundidad y su icono, un corte con la escala y las zonas en su sitio. La Gran Barrera es un mapa: un generador inventa las costas, y se dibuja con los datos de Natural Earth.

### Estructuras que nadie ha visto enteras (8)

Sistema solar, Heliosfera, Burbuja Local, Brazo de Orión, Grupo Local, Vacío de Bootes, Supercúmulo de Laniakea, Gran Muralla de Hércules-Corona Boreal.

Las órbitas son líneas que no existen. La heliosfera es una burbuja magnética invisible cuya forma se sigue discutiendo. La Burbuja Local y el brazo de Orión se cartografían desde dentro. El Grupo Local se dibuja con datos, cada galaxia conocida en su sitio. El vacío de Bootes y Laniakea son mapas en tres dimensiones (Laniakea se define por cómo se mueven las galaxias, no por cómo se ve), y la Gran Muralla es una agrupación estadística que sigue en debate. Aquí un esquema de puntos dice la verdad y una imagen fotográfica mentiría.

## Derechos y originalidad

Esto no es asesoramiento legal; es lo que he podido contrastar y lo que no.

- **Parecidos.** Hay imágenes tan repetidas que un generador tiende a devolverlas: el coronavirus gris de espículas rojas de los CDC, la Vía Láctea de la NASA, el agujero negro del cine. Si una imagen se parece a una concreta y conocida, se descarta. Los prompts ya lo esquivan donde se puede (otros colores, otra vista).
- **Marcas.** El coche y el teléfono son diseños inventados; el avión va sin librea; el balón y la pelota, sin marca.
- **Torre Eiffel.** Según la sociedad que la gestiona, las imágenes de la torre de día son de dominio público, y lo que está protegido es su alumbrado (la iluminación dorada, los destellos, el faro). El prompt la pide sin ninguna luz encendida.
- **Moneda de 1 euro.** Los derechos del diseño de la cara común son de la Unión Europea, que permite reproducirla en formatos sin relieve, como un dibujo, si no perjudica la imagen del euro. El problema no es legal: un generador no la reproduce, inventa otra con las cifras y las estrellas deformes. Por eso se queda el icono actual, que es un esquema.
- **Burj Khalifa.** Emaar pide autorización previa para usar imágenes de sus edificios en publicidad, medios y campañas de marca. Su política no habla de un dibujo propio con fin divulgativo; el prompt pide una torre «del tipo de», sin rótulos ni luces.
- **Autoría y licencia.** `LICENSE-CONTENIDOS.md` decía que las ilustraciones son obra del autor y las publica con CC BY-SA 4.0. Con imágenes generadas había que comprobar que las condiciones del generador permiten publicarlas y darles otra licencia, y contar la autoría como es. Las condiciones de uso de OpenAI para Europa, actualizadas el 16 de enero de 2026, dicen que, entre OpenAI y quien usa el servicio y hasta donde la ley lo permita, lo generado es de quien lo usa, y que OpenAI le cede los derechos que pudiera tener; avisan de que otro usuario puede recibir un resultado parecido. La Oficina de Derechos de Autor de Estados Unidos concluyó en enero de 2025 que dar el prompt no basta para ser autor de la imagen; en España y en la Unión Europea no conozco un criterio asentado (sin contrastar). Desde la integración, `LICENSE-CONTENIDOS.md` dice qué imágenes son generadas, con qué herramienta y a partir de qué prompts, y las publica con la misma licencia en la medida en que haya derechos sobre ellas; en la exposición, la ficha de cada objeto dice que su imagen es generada.
- **El principio de originalidad.** Las instrucciones del proyecto dicen que las ilustraciones son propias. Con esta tanda hay que matizarlo: generadas a partir de descripciones propias. El README lo dice ya así; el texto de las instrucciones del proyecto no se ha tocado.

## La integración

Hecha el 13 de diciembre de 2026, el día en que el autor eligió el formato. Cómo funciona y por qué está en [`escalas-NOTAS.md`](escalas-NOTAS.md): «Imágenes», «Cómo funciona la aplicación», «Decisiones y motivos» y «Límites conocidos». Aquí queda qué se hizo de lo que esta guía proponía y qué salió distinto.

Como se proponía:

- **Una herramienta de desarrollo**, [`escalas-imagenes-gen.py`](escalas-imagenes-gen.py), lee los originales, quita el fondo, recorta al objeto, pone el cuadro en 512 px, codifica y escribe un AVIF por imagen en `escalas-imagenes/` y la geometría de todas en `escalas-imagenes.js`. Lo que necesita saber de cada original está en [`escalas-imagenes-tabla.json`](escalas-imagenes-tabla.json): el estilo, si tiene huecos, si el borde es difuso, el cuadro y, donde toca, el factor por el que se encoge en vertical (el ADN, 0,8128) o que va volteada (Stephenson 2-18). Las imágenes reducidas están en el repositorio; los originales, no.
- **El catálogo no cambia.** Un objeto con imagen la usa; uno sin ella sigue con su icono, y también el que la tiene si tarda en llegar o si el navegador no abre AVIF.
- **Las imágenes, al final del HTML**, y dibujadas directamente en el canvas, sin el tipo `image` de los iconos.
- **El resplandor de las estrellas**, por código y debajo de la imagen. **Los objetos difusos**, sin canal alfa y sin el disco del halo del foco: así se han visto ya dentro de la exposición.
- **El rótulo, debajo de la imagen** y no de su cuadro. La ficha, el buscador y el comparador encajan la imagen entera en su hueco, y el Everest ya no se sale de la ficha.
- **La comprobación** (`escalas-check.js`) exige que cada imagen sea de un objeto del catálogo, que su archivo sea un AVIF del tamaño que dice la tabla y que ninguna pase de 45 KB ni la media de 25; además lista las que sobresalen de su cuadro más de un 25 % del lado. El tropiezo con `NaN` desaparece solo: las imágenes no pasan por el SVG de los iconos.
- **Documentación**: las NOTAS, el README y `LICENSE-CONTENIDOS.md`, que dice de dónde salen las imágenes.

Distinto de lo propuesto:

- **La herramienta es de Python y no de JavaScript.** Es el prototipo con el que se revisaron los diez lotes, consolidado: reproduce al píxel los 63 recortes revisados. Codificar AVIF desde Node pedía una dependencia, y el canvas de Chromium no lo escribe. Necesita numpy y Pillow 11.3 o posterior; el ensamblado y el despliegue no la necesitan, porque las imágenes hechas están en el repositorio.
- **El arranque no enseña primero el icono.** La propuesta era arrancar con los iconos y cambiar cada uno por su imagen. Cuando las imágenes llegan enseguida, y desde el disco tardan unas décimas de segundo, el icono se veía un instante antes de cambiar. Durante los primeros 0,6 s, un objeto que espera imagen enseña un disco tenue de su color; pasado ese tiempo, lo que no haya llegado enseña su icono.
- **Los vecinos se separan por lo que ocupa la imagen**, no por su cuadro. Con las ranuras de antes, los anillos de Saturno pisaban a Neptuno y a Júpiter, y las laderas del Everest, a la fosa de las Marianas. Ya no hay que comprobar a cada tamaño de ventana que el Everest no tapa a sus vecinos.
- **Todas las fichas dicen que la imagen es generada**, no solo las del grupo B. Veintitrés dicen además qué es y en qué se aparta de lo que se sabe: las dieciocho del grupo B y cinco del A, que son la bacteria, el Monte Olimpo, el Sol, la nebulosa de Orión y el cúmulo de Virgo. La ayuda de la exposición lo dice de todas a la vez.
- **El peso tiene dos topes en la comprobación**, 45 KB por imagen y 25 de media; la suma no tiene uno propio.

Después, con los lotes 11 y 12 (ver «Lo que enseñaron los lotes 11 y 12»):

- **La herramienta lleva un mapa a su contorno de verdad.** Una fila de la tabla con `contorno` no se recorta por el color del fondo: su transparencia es la silueta real, que sale de [`escalas-imagenes-contornos.json`](escalas-imagenes-contornos.json) (lo escribe [`escalas-contornos-gen.py`](escalas-contornos-gen.py) con datos de Natural Earth y del Departamento de Urbanismo de Nueva York), y el cuadro es lo que mide el catálogo a la escala del ajuste. La comprobación exige que esa medida sea la del catálogo.
- **Un disco negro debajo de los agujeros negros**, que pinta la exposición: la fila lleva `disco_negro` en la tabla y `negro` en `escalas-imagenes.js`.
- **Fuera el recorte de borde borroso y el volteo**, que solo usaban las dos supergigantes del lote 9.

Lo que queda está en «Límites conocidos» de las NOTAS: verlas en Firefox, en Safari y en dispositivos reales; las imágenes que no caben en su sitio (el cabello y el ADN, con el rótulo pintado encima; el Everest y los anillos de Saturno, más anchos que la pantalla de un móvil); las seis cifras del catálogo que la revisión puso en duda, que no se han tocado, y el cuadro del elefante.

## Qué está contrastado y qué no

| Qué | Cómo | Certeza |
|---|---|---|
| Tamaños en pantalla y tope de 931 px | Calculados con las fórmulas de `escalas-app.js` | Exacto para esos tamaños de ventana |
| Peso de los iconos en WebP y AVIF | Medido aquí con Pillow 13 el 11-12-2026 | Medida |
| Peso de una ilustración de sombreado suave | Doce ilustraciones de otro estilo, ampliadas de 256 a 512 px | Orientativo |
| Peso de una imagen generada | Medido aquí con Pillow 13 el 12-12-2026 sobre las cuatro imágenes del piloto, las nueve del lote 2, las once del lote 3, las nueve de cada uno de los lotes 4, 5 y 6 y las diez del lote 7, y el 13-12-2026 sobre las nueve del lote 8, las ocho del lote 9 y las dos del lote 10 | Medida en ochenta imágenes; el total es la suma de las 69 que valen |
| Base64 con gzip pesa lo que el archivo | Medido aquí sobre los 106 iconos (1,003 veces) y sobre la copia de prueba con las cuatro imágenes del piloto (1,02) | Medida |
| Recorte del fondo liso | Prototipo en Python sobre las ochenta imágenes, revisado a la vista sobre los fondos de la exposición y sobre el color del halo del foco; en las dos de borde difuso, sobre tres fondos | Probado en ochenta imágenes |
| Lo que devuelve ChatGPT (tamaño, fondo, nombres) | Medido sobre las ochenta imágenes del piloto y de los lotes 2 a 10, 12 y 13-12-2026 | Medida; puede cambiar con el modelo |
| Referencia de estilo en ChatGPT | [Ayuda de ChatGPT](https://learn.chatgpt.com/docs/image-generation.md) y [un aviso en el foro de OpenAI](https://community.openai.com/t/reference-images-not-consistently-respected-during-chatgpt-image-generation/1407680) del 19-10-2026 | Consultado el 12-12-2026; sin probar aquí. El lote 3 mantuvo el aire del lote 2 sin ella |
| Las imágenes dentro de la exposición | Copia de prueba en Chromium, sin errores de consola: las del piloto, a 1600 × 900 y a 390 × 664; las de los lotes 2 a 10, a 1200 × 675, a 390 × 664 y a 664 × 390 | Sin probar en Firefox, en Safari ni en dispositivos reales |
| La integración, en el navegador | Chromium sin cabeza, con las tipografías servidas en local, el 13-12-2026: escritorio, móvil vertical y tumbado, en español y en inglés, con movimiento reducido, con la página servida despacio, con imágenes que no se pueden abrir y en un barrido de 28 tamaños de ventana; sin errores de consola | Probado en un solo navegador. Sin probar en Firefox, en Safari ni en dispositivos reales; en Safari queda además la duda de que dibuje en el canvas un AVIF que llega como data URI |
| Peso del HTML antes de las imágenes (142 KB, 44 KB con gzip) y con ellas (1,65 MB, 1,2 MB con gzip) | Medido aquí tras ensamblar, el 11 y el 13-12-2026 | Medida |
| Transparencia en los generadores | [Comparativa de img.ly](https://img.ly/ai-benchmarks/findings/transparency/) (de un proveedor, sin fecha), [ayuda de ChatGPT](https://help.openai.com/en/articles/11084440-images-chatgpt), [guía de OpenAI](https://developers.openai.com/api/docs/guides/tools-image-generation), [TechSpot sobre Nano Banana 3](https://www.techspot.com/news/114883-google-launches-nano-banana-3-layers-transparent-png.html) | Consultado el 11-12-2026; cambia deprisa |
| Parámetros de Midjourney | [Lista de parámetros](https://docs.midjourney.com/docs/parameter-list) y [referencia de estilo](https://docs.midjourney.com/docs/style-reference) | Consultado el 11-12-2026 |
| Color de Neptuno | [Irwin y otros, 2024](https://www.ox.ac.uk/news/2024-01-05-new-images-reveal-what-neptune-and-uranus-really-look-0), MNRAS | Dato de referencia |
| Patas del tardígrado | [Nirody y otros, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8536314), PNAS: cuatro pares, el cuarto orientado hacia atrás | Dato de referencia |
| Piel del tiranosaurio | [Bell y otros, 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5493735), Biology Letters | Dato de referencia; si tuvo plumas en alguna parte del cuerpo sigue en discusión |
| Proporciones de la secuoya | [Medidas del General Sherman](https://www.nps.gov/seki/learn/nature/sherman.htm), del Servicio de Parques Nacionales de EE. UU., en pies: 274,9 de altura, 36,5 de diámetro máximo en la base, 17,5 a 60 pies de altura y 14,0 a 180, la primera rama grande a 130 y 106,5 de copa (83,8, 11,1, 5,3, 4,3, 39,6 y 32,5 m) | Lo que publica el parque; consultado el 12-12-2026 en una copia guardada el 10-12-2026 |
| Proporciones de un coche compacto y altura de un elefante | — | De memoria |
| Caldera del Monte Olimpo | [Mapa geológico del USGS](https://pubs.usgs.gov/publication/sim3470) (SIM 3470, Mouginis-Mark, 2021): unos 65 × 80 km, de seis fosas de hundimiento solapadas, en un volcán de unos 600 km de ancho | Dato de referencia; consultado el 12-12-2026. Lo que mide en la imagen del lote 5 es a ojo |
| Proporciones de la Gran Pirámide, eje largo de Fobos (27 km) y altura del Monte Olimpo (22 km) | — | De memoria |
| Coronavirus: tamaño, número y postura de las espículas | [Ke y otros, 2020](https://pmc.ncbi.nlm.nih.gov/articles/7116492), Nature: partículas de SARS-CoV-2 de 91 ± 11 nm hasta el exterior de la membrana (179 medidas), con 24 ± 9 espículas cada una, repartidas al azar, más o menos una por cada 1 000 nm² de membrana; no están todas perpendiculares a la membrana: se inclinan hasta unos 90°, y por encima de unos 50° cada vez hay menos. [Turoňová y otros, 2020](https://pmc.ncbi.nlm.nih.gov/articles/7665311), Science: espículas en forma de maza de unos 20 nm, entre 20 y 40 por partícula, sobre un tallo con tres articulaciones, que en las simulaciones se doblan 16,5° ± 8,8°, 28,4° ± 10,2° y 23,0° ± 11,7° | Medidas por criotomografía electrónica; lo de las articulaciones, simulación de dinámica molecular; consultado el 12-12-2026. Son de un coronavirus concreto. Que con ese reparto la vecina más próxima quede a unos 16 nm de media es un cálculo para puntos al azar |
| Bacteriófago T4: medidas | [Yap y Rossmann, 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4275845), Future Microbiology: cabeza de 115 × 85 nm, cola de 92,5 × 24 nm con 23 anillos, placa basal hexagonal de 27 nm de alto y 52 de diámetro, y seis fibras largas de 145 nm con una rodilla | Dato de referencia; consultado el 12-12-2026 |
| Bacteria E. coli: proporciones y flagelos | Según BioNumbers: 0,49 ± 0,03 µm de diámetro por 1,78 ± 0,54 de largo al microscopio electrónico de barrido ([Yamada y otros, 2017](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=117344), Microscopy) y cuatro filamentos de media ([Berg, 2003](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=109340), Annual Review of Biochemistry). Flagelos de 5,6 a 7,3 µm de largo y unos 20 nm de grueso, en hélice de 2,5 µm de paso, juntos en un haz al nadar ([Turner, Ryu y Berg, 2000](https://pmc.ncbi.nlm.nih.gov/articles/PMC101988/), Journal of Bacteriology). En bacterias de la misma cepa, las que nadan miden 2,5 ± 0,6 µm de largo por 0,88 ± 0,09 de ancho y su haz asoma 8,3 ± 2,0 µm por detrás del cuerpo, y en las pegadas a un vidrio un filamento mide 7,1 ± 1,8 µm ([Darnton y otros, 2007](https://pmc.ncbi.nlm.nih.gov/articles/PMC1855780), Journal of Bacteriology, tablas 2 y 3): de ahí que un flagelo sea unas tres veces el cuerpo. Fimbrias: de 100 a 300 por célula, de 0,2 a 2 µm, según [BioNumbers](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=101473), que cita a Neidhardt y otros, 1990; de unos 7 nm de grueso, y no todas las células las llevan ([Bessaiah y otros, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8777976), Microorganisms) | Medidas y, para el número de filamentos, dato de referencia. Lo de BioNumbers, leído en una base de datos que cita la fuente; lo demás, en los artículos; consultado el 12-12-2026. Las proporciones cambian con la cepa, el cultivo y el microscopio |
| Cabello: escamas de la cutícula | Según [BioNumbers](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=114259), que cita a Wolfram, 2003, Journal of the American Academy of Dermatology: láminas planas de 0,5 µm de grueso y 50 de largo, solapadas hasta cinco sextos, con el borde libre hacia la punta | Dato de referencia, leído en una base de datos que cita la fuente; consultado el 12-12-2026 |
| Polen de la familia de las margaritas | [PalDat](https://www.paldat.org/pub/Helianthus_tuberosus/300406), ficha de *Helianthus tuberosus*: de 26 a 50 µm, esferoidal, con tres aberturas (colporos) y la superficie con espinas y perforada | Base de datos palinológica; consultado el 12-12-2026 |
| Glóbulo rojo y mitocondria: tamaños | Glóbulo rojo: unos 8 µm de diámetro por 2 de grueso, según [BioNumbers](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=100798), que cita a Rosen, 1967. Mitocondria: de 0,5 a 1 µm de diámetro y de 2 a 8 de largo, según [un curso de la Open University](https://www.open.edu/openlearn/science-maths-technology/a-tour-the-cell/content-section-4.10) | Fuentes secundarias; consultado el 12-12-2026 |
| Doble hélice de ADN: paso, diámetro y sentido | Dos textos de curso, [uno de bioquímica](https://ecampusontario.pressbooks.pub/bioc2580/chapter/the-dna-double-helix/) y [otro de genética](https://rotel.pressbooks.pub/genetics/chapter/geometry-of-the-double-helix/): dextrógira, de 2 nm de diámetro, con 0,34 nm entre un par de bases y el siguiente y unos diez pares por vuelta de 3,4 nm, y con un surco ancho y otro estrecho | Fuentes secundarias; consultado el 12-12-2026 |
| Hemoglobina: subunidades y grupos hemo | [PDBe](https://www.ebi.ac.uk/pdbe/articles/blood-protein) (Armstrong, 2020) y [PDB-101](https://pdb101.rcsb.org/motm/41) (Dutta y Goodsell, 2003): cuatro cadenas, dos alfa y dos beta; cada alfa toca a las dos beta y no a la otra alfa, y cada cadena lleva un grupo hemo metido dentro | Divulgación de los propios archivos de estructuras; consultado el 12-12-2026. Los 6 nm del catálogo, de memoria |
| Anticuerpo (IgG): tamaño y forma | [Lu y otros, 2007](https://pmc.ncbi.nlm.nih.gov/articles/PMC2084252), Biophysical Journal: por dispersión de rayos X, la dimensión mayor de una IgG4 es de 161 ± 8 Å; el modelo representa cada brazo como un elipsoide de 78,6 × 48,7 Å y el tallo como uno de 73,2 × 43,3; en una IgG3, el ángulo medio entre los brazos visto al microscopio electrónico es de 136°, y de unos 80° en el modelo que ajusta sus datos. [Blech y otros, 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6506711), Biophysical Journal: dimensión mayor de 147 Å | Medidas; consultado el 12-12-2026. La molécula es flexible y cambia de una subclase a otra |
| Transistor de aleta: medidas | [WikiChip Fuse](https://fuse.wikichip.org/news/525/iedm-2017-isscc-2018-intels-10nm-switching-to-cobalt-interconnects/3), sobre lo que Intel presentó de su proceso de 10 nm en el IEDM de 2017: aletas de 7 nm de grueso a media altura y 46 de alto, a 34 nm una de otra, y puertas de 18 nm de largo como mínimo, a 54 nm una de otra | Lo que presentó el fabricante, leído en prensa especializada; consultado el 12-12-2026. Es una generación de un fabricante |
| Ribosoma: tamaño | Según [BioNumbers](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=102320), que cita a Kaczanowska y Rydén-Aulin, 2007: el ribosoma de E. coli es una partícula de 21 nm, con una subunidad pequeña, de un ARN y 21 proteínas, y una grande, de dos ARN y 33 proteínas | Dato de referencia, leído en una base de datos que cita la fuente; consultado el 12-12-2026 |
| Rinovirus: cápside | [Dong y otros, 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5544331/), PNAS: cápside icosaédrica de unos 30 nm, con una meseta en estrella en cada vértice de orden cinco, rodeada por un cañón de unos 2,5 nm de hondo | Medida por criomicroscopía electrónica; consultado el 12-12-2026. Que de los doce vértices de un icosaedro se vean seis mirándolo desde uno es geometría, y que los cinco de alrededor queden a 0,894 del radio (el seno de 63,43°), también |
| Torre Eiffel, derechos | [Sociedad de explotación de la torre](https://www.toureiffel.paris/en/business/use-image-of-eiffel-tower) | Lo que declara la propia sociedad |
| Torre Eiffel, proporciones | [Cifras de la sociedad de explotación](https://www.toureiffel.paris/en/the-monument/key-figures), en pies: 1083 de altura, 410 de lado en el suelo y plantas a 187, 377 y 906 (330, 125, 57, 115 y 276 m) | Lo que declara la propia sociedad; consultado el 12-12-2026 |
| Moneda de euro | [Comisión Europea](https://economy-finance.ec.europa.eu/euro/euro-coins-and-notes/copyright-and-reproduction-rules-euro-coins-and-notes_en) | Fuente primaria |
| Burj Khalifa | [Política de uso de Emaar](https://www.emaar.com/en/emaar-asset-usage-policy/) | Fuente primaria; no habla de dibujos |
| Fallo de WebKit con imágenes dentro de un SVG | [Bug 39059](https://bugs.webkit.org/show_bug.cgi?id=39059) | Abierto el 11-12-2026; sin probar aquí en Safari |
| Autoría de imágenes generadas | [Oficina de Derechos de Autor de EE. UU.](https://www.copyright.gov/newsnet/2025/1060.html), 29-01-2025 | Solo Estados Unidos |
| Condiciones del generador | [Condiciones de uso de OpenAI para Europa](https://openai.com/policies/eu-terms-of-use/), actualizadas el 16-01-2026: entre OpenAI y quien usa el servicio, y hasta donde la ley lo permita, lo generado es de quien lo usa, y OpenAI le cede los derechos que pudiera tener; otro usuario puede recibir un resultado parecido | Consultado el 13-12-2026. Son las de las cuentas personales de Europa; las de un plan de empresa, sin mirar |
| Pillow y AVIF | Notas de las versiones [11.2.1](https://pillow.readthedocs.io/en/stable/releasenotes/11.2.1.html) (12-04-2025: lee y escribe AVIF solo si se compila con libavif) y [11.3.0](https://pillow.readthedocs.io/en/stable/releasenotes/11.3.0.html) (01-07-2025: lo traen ya sus paquetes, salvo en Windows ARM64 y en iOS) | Consultado el 13-12-2026. Aquí, con Pillow 13 |
| Límite de 200 nm para ver con luz | Límite de difracción | Valor de referencia, de memoria |
| Anillos de Saturno, 2,27 veces el globo | 136 770 km de radio exterior del anillo A ([nodo de anillos del PDS](https://pds-rings.seti.org/saturn/saturn_rings_table.html)) entre 60 268 km de radio ecuatorial ([hoja de datos de Saturno del NSSDC](https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html)) | Dato de referencia; consultado el 12-12-2026 |
| Achatamiento de Saturno, 9,8 % | 0,09796 en la misma hoja de datos del NSSDC | Dato de referencia |
| Achatamiento de Júpiter, 6,5 % | 0,06487 en la [hoja de datos de Júpiter del NSSDC](https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html) | Dato de referencia; consultado el 12-12-2026 en una copia guardada el 11-12-2026 |
| Sombra de un agujero negro, 2,6 veces el horizonte | √27 ÷ 2, para un agujero negro sin giro | Cálculo |
| Rasgos de cada objeto en los prompts (dónde está la mancha de Júpiter, cuántas alas solares tiene la estación) | Escritos a partir de datos de referencia conocidos | De memoria: por eso cada imagen del grupo A se revisa junto a una foto real |
| Navegadores que abren AVIF | [web-features](https://web-platform-dx.github.io/web-features-explorer/features/avif): Chrome 85 (agosto de 2020), Safari 16.4 (marzo de 2023), Firefox 113 (mayo de 2023) y Edge 121 (enero de 2024); «widely available» desde el 25-07-2026 | Consultado el 12-12-2026 |
| Navegadores que abren WebP | — | De memoria |
| Trapecio de Orión: brillo y posiciones | Magnitudes visuales de θ¹ Orionis A, B, C y D, de las fichas de Wikipedia de [A](https://en.wikipedia.org/wiki/Theta1_Orionis_A), [B](https://en.wikipedia.org/wiki/Theta1_Orionis_B), [C](https://en.wikipedia.org/wiki/Theta1_Orionis_C) y [D](https://en.wikipedia.org/wiki/Theta1_Orionis_D): 6,72, 7,90, 5,13 y 6,70, con A y B variables, que se apagan hasta la magnitud 7,65 y 8,65; [otra página](https://astropix.com/html/observing/trapezium.html) da 6,73, 7,96, 5,13 y 6,71. Posiciones, de las coordenadas de esas mismas fichas: respecto de A, B queda 4,3″ al este y 7,6″ al norte; C, 9,2″ al este y 8,5″ al sur, y D, 20,9″ al este y 2,2″ al sur. De ahí salen lados de 8,7″ (A-B), 12,5″ (A-C), 13,3″ (C-D) y 19,3″ (B-D); [Sky at Night](https://www.skyatnightmagazine.com/advice/trapezium-cluster) da 8,7″ para el más corto y 19,2″ para el más largo | Fuentes secundarias para las magnitudes y las coordenadas; los lados y las posiciones relativas son un cálculo a partir de ellas; consultado el 13-12-2026 |
| Nebulosa de Orión: tamaño y forma | [SEDS](https://seds.org/messier/m/m042.html): 66 por 60 minutos de arco en el texto y 85 por 60 en su tabla, a unos 1 350 años luz; una franja oscura, la «boca de pez», entra por el norte hasta el Trapecio y separa la nebulosa de M43, que queda al nordeste, y las zonas brillantes de los lados son las «alas» | Fuente secundaria, que da dos tamaños; consultado el 13-12-2026. Que con el norte arriba la franja entre desde arriba a la izquierda sale de ahí. Cuál de las dos alas es más larga no se ha contrastado, y los colores son los de las fotografías de larga exposición, de memoria |
| Nebulosa del Cangrejo | [Catálogo de restos de supernova de Green](https://www.mrao.cam.ac.uk/surveys/snrs-2009/snrs.G184.6-5.8.html), versión de 2009: 7 por 5 minutos de arco, a 2 kpc, con filamentos, emisión de sincrotrón difusa y, en el centro, el púlsar que la alimenta. [Nota de la ESA sobre la imagen del telescopio Webb](https://esawebb.org/images/weic2326e/): el interior lechoso es radiación de sincrotrón, y el punto blanco del centro, el púlsar | Catálogo de referencia y nota de una agencia; consultado el 13-12-2026 |
| Gran Nube de Magallanes | [Van der Marel, 2004](https://arxiv.org/pdf/astro-ph/0404192), revisión: una barra pronunciada y descentrada; en luz visible mandan la barra, las zonas de formación de estrellas y el polvo; inclinada entre 30° y 40°; 30 Doradus, la Tarántula, queda justo al norte del extremo oriental de la barra | Revisión científica; consultado el 13-12-2026 |
| Vía Láctea: barra y brazos | [Nota del JPL](https://www.jpl.nasa.gov/news/two-of-the-milky-ways-spiral-arms-go-missing/) del 3-6-2008 sobre los mapas infrarrojos del telescopio Spitzer: dos brazos principales, Escudo-Centauro y Perseo, unidos a los extremos de la barra, y dos menores, Sagitario y Norma | Nota de prensa de un resultado; consultado el 13-12-2026. Cuántos brazos principales tiene sigue en discusión |
| Galaxia de Andrómeda | Inclinada unos 77°, según la [NASA](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/); 178 por 63 minutos de arco, según [una ficha que cita catálogos](https://astropixels.com/galaxies/M31-01.html); 240 minutos de arco de diámetro y 12,5° entre el disco y la línea de visión, según [el atlas de Hodge](https://ned.ipac.caltech.edu/level5/ANDROMEDA_Atlas/Hodge_intro.html), de 1981 | Fuentes secundarias, que no dan el mismo tamaño: depende de hasta dónde se mida; consultado el 13-12-2026 |
| Cúmulo de Virgo | [Binggeli](https://ned.ipac.caltech.edu/level5/ESSAYS/Binggeli/binggeli.html): 1 277 miembros conocidos, 828 de ellos elípticas enanas, en unos 10° de cielo y a unos 20 Mpc (de 15 a 22); M87, elíptica gigante, se toma a menudo como centro. La [cadena de Markarian](https://en.wikipedia.org/wiki/Markarian%27s_Chain) son ocho galaxias del cúmulo en una línea curva. M87 mide 7,2 por 6,8 minutos de arco, según [Wikipedia](https://en.wikipedia.org/wiki/Messier_87) | Ensayo de un especialista y fuentes secundarias; consultado el 13-12-2026 |
| Trapecio de Orión en la imagen del lote 9 | Medido aquí (`orion9.py`): el centro de cada estrella es el de su núcleo, y su luz, lo que suma sobre el gas de justo alrededor | Medida sobre una imagen; la primera versión de la medida estaba sesgada y se corrigió |
| Sol: granulación, manchas y fáculas | [Física solar del centro Marshall de la NASA](https://solarscience.msfc.nasa.gov/feature1.shtml): gránulos de unos 1 000 km, que duran unos 20 minutos; supergránulos de unos 35 000 km; el centro de una mancha, a unos 3 700 K, y fáculas que se ven mejor cerca del borde. [La misma casa, sobre el ciclo](https://solarscience.msfc.nasa.gov/SunspotCycle.shtml) (Hathaway): las manchas se concentran en dos bandas de latitud, una a cada lado del ecuador, que nacen a latitudes medias y se acercan a él. Unos dos millones de celdas de unos 1 500 km, según [una nota de ESO](https://eso.org/public/news/eso1741/) | Divulgación de centros de investigación; consultado el 13-12-2026. Los grados de latitud de las bandas no los dan. La latitud de las manchas dibujadas supone que el ecuador es la horizontal |
| Celdas de convección de una estrella: tamaño | [Trampedach y otros, 2013](https://pdf.arxiv.org/pdf/1303.1780), ecuación 19: log(A/Mm) ≃ 1,3210 log Teff − 1,0970 log g + 0,0306, con g en unidades cgs, ajustada a 37 simulaciones con log g entre 2,20 y 4,74 y Teff entre unos 4 200 y 6 900 K; la celda mide de 9 a 13 alturas de escala de presión, más cuanto menor es la gravedad | Simulación; consultado el 13-12-2026. Para el Sol da 1 350 km. Para Arturo y Aldebarán es una extrapolación fuera de la rejilla: 2,9 y 4,5 % del diámetro. La otra cifra de cada intervalo (1,7 y 2,5 %) sale de llevar el tamaño del Sol con la altura de escala, que va como Teff/g. Son cálculos hechos aquí (`granulos9.py`) |
| Arturo y Aldebarán: parámetros e imágenes | Arturo: 4 286 ± 30 K, log g de 1,66 ± 0,05, 25,4 ± 0,2 radios solares y 1,08 ± 0,06 masas solares ([Ramírez y Allende Prieto, 2011](https://www.arxiv.org/abs/1109.4425), Astrophysical Journal). Su imagen por interferometría en el infrarrojo, con una resolución de unos 10 por 23 milisegundos de arco para un disco de 21, no da asimetrías de brillo por encima del 0,17 %, ni compañera ([Lacour y otros, 2008](https://ar5iv.arxiv.org/html/0804.0192)). Aldebarán: 3 900 K, 1,16 ± 0,07 masas solares y 44,2 ± 0,9 radios, de un diámetro angular de 20,58 ± 0,03 milisegundos de arco ([Farr y otros, 2018](https://www.arxiv.org/pdf/1802.09812), Astrophysical Journal Letters) | Medidas; consultado el 13-12-2026. El log g de Aldebarán, 1,21, está calculado aquí con su masa y su radio. Que no haya imágenes con detalles de la superficie de Aldebarán, de Sirio o de Rigel, de memoria |
| Celdas de una gigante, vistas | [Nota de ESO](https://eso.org/public/news/eso1741/) sobre Paladini y otros, Nature, 2017: en π¹ Gruis, de 1,5 masas solares y 350 veces el diámetro del Sol, celdas de unos 120 millones de km, alrededor de una cuarta parte del diámetro, por su poca gravedad | Nota de prensa de un resultado; consultado el 13-12-2026. Que el ajuste de arriba dé para ella unos 150 millones de km supone una temperatura de 3 200 K, de memoria; entre 3 000 y 3 400 K da de 140 a 165 |
| Betelgeuse: el gran oscurecimiento | [Nota de ESO](https://eso.org/public/news/eso2109/) del 16-6-2021 sobre Montargès y otros, Nature: en las imágenes del instrumento SPHERE del VLT, a finales de 2019 y principios de 2020 la superficie se ve bastante más oscura, sobre todo en el sur, por un velo de polvo formado después de que la estrella soltara una burbuja de gas y se enfriara parte de su superficie; en abril de 2020 había vuelto a su brillo | Nota de prensa de un resultado; consultado el 13-12-2026. Las cifras de Betelgeuse en `granulos9.py` (3 600 K y 17 masas solares), de memoria: no se usan en la guía |
| Color de las estrellas | [Plait, 2010](https://discovermagazine.com/the-sciences/a-hex-on-star-colors), sobre la tabla de colores de Mitchell Charity: poca saturación; el Sol, blanco (`#fff5f2`), y Betelgeuse, de un naranja rojizo. [Una página del JILA](https://jila.colorado.edu/%7Eajsh/colour/Tspectrum.html): un cuerpo negro de entre 5 000 y 7 000 K es casi blanco respecto del blanco D65 | Divulgación; consultado el 13-12-2026. La tabla original no se ha leído. Que Rigel sea blanca azulada y Sirio blanca, de memoria |
| Grano de Arturo y Aldebarán en el lote 10, y del Sol | Medido aquí de dos maneras: por el espectro de potencia del centro del disco (`moteado9.py`) y contando las celdas claras (`granos10.py`, con el brillo suavizado 2 px) | Medida sobre una imagen. Las dos dan entre 12 y 15 px en las tres imágenes y no coinciden en cuál lo tiene más fino; la cuenta de celdas cambia con el suavizado (de 12 a 18 px entre 1,5 y 3 px) |
