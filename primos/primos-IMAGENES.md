# Todos somos primos — guía de imágenes y prompts

Guía para generar con una IA de imagen las ilustraciones de los seres vivos de la exposición. Es la continuación de la de «Órdenes de magnitud» ([`../escalas/escalas-IMAGENES.md`](../escalas/escalas-IMAGENES.md)): el mismo estilo, los mismos bloques fijos en el prompt y la misma forma de trabajar, por lotes pequeños que se revisan uno a uno. Aquí solo está lo que cambia.

- **70 seres vivos, los 70 con imagen.** Nueve son las que ya estaban hechas para «Órdenes de magnitud» (lote 0) y sesenta y una, las de los lotes 1 a 8. Los lotes 6 a 8 son los 24 seres vivos que entraron en el catálogo el 17 de diciembre de 2026.
- **La exposición funciona sin ellas.** Un ser vivo sin imagen lleva un icono de su tipo (`primos-iconos.js`), y el que la tiene lo usa también mientras la imagen llega o si el navegador no abre AVIF.
- **Los prompts** están en inglés, completos y listos para pegar, en [`primos-imagenes-prompts.csv`](primos-imagenes-prompts.csv), con las columnas `id,nombre,prompt`: los 61 de los lotes 1 a 8. El CSV sale de esta guía, que es la fuente: cada fila es el bloque del sujeto más los párrafos fijos, y no se edita a mano.
- **Estado:** lote 1, generado y revisado el 17 de diciembre de 2026. Valen ocho de las nueve y están en `primos-imagenes/`; el chimpancé se repite con el prompt corregido («Lote 1: la revisión»). Lote 2, generado y revisado el 18 de diciembre de 2026: valen las ocho, el ratón y el ornitorrinco en un segundo intento, con el prompt corregido, porque el autor pidió repetirlos ese día («Lote 2: la revisión»). Lote 3, generado y revisado el 18 de diciembre de 2026: valen seis de las ocho; la tortuga y el atún se repiten con el prompt corregido («Lote 3: la revisión»). Lote 4, generado y revisado el mismo día: valen cuatro de las seis; la araña y la levadura se repiten con el prompt corregido («Lote 4: la revisión»). Lote 5, también: valen cinco de las seis; el kelp se repite con el prompt corregido («Lote 5: la revisión»). Lote 6, el mismo día, con el chimpancé del lote 1 en su segundo intento: valen cinco de las nueve; el chimpancé, el gorila, el damán y el armadillo se repiten con el prompt corregido («Lote 6: la revisión»). Lote 7, también: valen cinco de las ocho; la ascidia, el anfioxo y el coral se repiten con el prompt corregido («Lote 7: la revisión»). Las doce que se repetían llegaron el 20 de diciembre de 2026: valen ocho, el chimpancé en su tercer intento y las otras siete en el segundo; la tortuga, el kelp, el damán y el armadillo se repiten otra vez con el prompt corregido («Las doce que se repiten: la revisión»). Lote 8, con los prompts repasados el 20 de diciembre con lo que enseñaron los lotes 6 y 7 (cambiaron cinco), generado y revisado el 21: valen seis de las ocho; la lombriz y la escolopendra se repiten con el prompt corregido («Lote 8: la revisión»). Las seis que se repetían llegaron también el 21: valen la tortuga y el damán, en su tercer intento, y la escolopendra, en el segundo; el kelp, el armadillo y la lombriz se repiten otra vez con el prompt corregido («Las seis que se repiten: la revisión»). Las tres que faltaban llegaron el 21 por la tarde: valen el armadillo, en su cuarto intento, y la lombriz, en el tercero, y el kelp, en el cuarto, entra con una nota, como eligió el autor el 22 («Las tres que faltaban: la revisión»). Con ellas, los 70 tienen imagen.

## Cómo usa la exposición una imagen

- **Es un retrato, no una medida.** En «Órdenes de magnitud» el cuadro de la imagen es el tamaño del objeto. Aquí cada ser vivo se dibuja entero dentro de un cuadro al final de su línea, del mismo lado para todos: una ballena y una bacteria ocupan lo mismo. Las proporciones entre unos y otros no cuentan; las de cada uno, sí.
- **Se ve pequeña.** El cuadro mide 58 px como mucho (36 en un móvil), y 30 px en el selector y en los botones de los seres vivos elegidos. Lo que no se reconozca a 30 px sobra. Un animal alargado ocupa una tira de su cuadro: el cocodrilo, 58 × 9 px en el dibujo y 30 × 5 en el selector, lo mismo que la ballena.
- **El fondo es el del sitio**, azul casi negro. Valen las dos reglas de siempre: nada en el sujeto tan oscuro como el fondo, y un filo de luz en el lado de sombra.
- **Hoy queda a la derecha del dibujo** y lo antiguo a la izquierda: los animales miran a la derecha, como en «Órdenes de magnitud».

## Los lotes

| Lote | Qué | Seres vivos |
|---|---|---|
| 0 | Las que ya había (hecho) | `humano`, `gato`, `elefante`, `ballena`, `hormiga`, `tardigrado`, `ecoli`, `secuoya`, `arroz` (el grano), y la `mitocondria` de la última parada |
| 1 | Los del recorrido (hecho; el `chimpance`, en un tercer intento) | `chimpance`, `hipopotamo`, `delfin`, `tiburon`, `gallina`, `cocodrilo`, `lagarto`, `champinon`, `roble` |
| 2 | Mamíferos y un ave (hecho; el `raton` y el `ornitorrinco`, en un segundo intento) | `raton`, `murcielago`, `perro`, `foca`, `manati`, `canguro`, `ornitorrinco`, `avestruz` |
| 3 | Vertebrados de agua y animales de mar (hecho; la `tortuga`, en un tercer intento, y el `atun`, en un segundo) | `tortuga`, `rana`, `celacanto`, `atun`, `estrella`, `pulpo`, `caracol`, `medusa` |
| 4 | Artrópodos, una esponja, un hongo y una planta (hecho; la `arana` y la `levadura`, en un segundo intento) | `abeja`, `cangrejo`, `arana`, `esponja`, `levadura`, `helecho` |
| 5 | Algas y microbios (hecho; el `kelp`, en un cuarto intento, con una nota) | `musgo`, `algaroja`, `kelp`, `ameba`, `ciano`, `arquea` |
| 6 | Mamíferos y aves (hecho; el `armadillo`, en un cuarto intento; el `daman`, en un tercero, y el `gorila`, en un segundo) | `gorila`, `hiena`, `vaca`, `daman`, `armadillo`, `gorrion`, `halcon`, `aguila` |
| 7 | Reptiles, anfibios, peces y animales de mar (hecho; la `ascidia`, el `anfioxo` y el `coral`, en un segundo intento) | `tuatara`, `serpiente`, `salamandra`, `pezpulmonado`, `lamprea`, `ascidia`, `anfioxo`, `coral` |
| 8 | Gusanos, un ciempiés, un hongo, dos plantas, un alga y una arquea (hecho; la `lombriz`, en un tercer intento, y la `escolopendra`, en un segundo) | `lombriz`, `nematodo`, `escolopendra`, `colmenilla`, `ginkgo`, `licopodio`, `lechuga`, `asgard` |

El orden es el de lo que más se ve: con el lote 1, las seis paradas del recorrido y lo que se ve al entrar quedan sin iconos. El lote 5 es el de lo que nadie ve a simple vista: sus imágenes serán modelos, y habrá que revisarlas contra lo que se ha medido de cada uno, como los virus y la bacteria de «Órdenes de magnitud».

Los lotes 6 a 8 son los 24 seres vivos que entraron en el catálogo el 17 de diciembre de 2026. Ninguno sale en el recorrido ni al entrar. En el lote 8, el nematodo y la arquea de Asgard son modelos, como la levadura del lote 4 y la ameba, la cianobacteria y la arquea del lote 5.

Cada imagen es de la especie que dice el catálogo (`sci` en `primos-data.js`), que es la que entra en las cuentas: el lagarto es un lagarto ocelado; el delfín, un mular; el tiburón, un tiburón blanco; el cocodrilo, del Nilo. La excepción es la arquea de Asgard: el catálogo pone el grupo cuya fecha se usa, las Hodarchaeales, y la imagen es un modelo de las arqueas de Asgard que se han cultivado y fotografiado, que son de otra rama: las dos son «Lokiarchaeota» (Wikipedia en inglés). La exposición lo dice en la ayuda y en la nota del cruce de las arqueas de Asgard con los eucariotas.

## Estilo y prompt

Los de «Órdenes de magnitud», sin cambios: la guía de estilo de aquella guía (ilustración con volumen, colores naturales, luz desde arriba a la izquierda, un solo sujeto entero y centrado, animales de perfil mirando a la derecha, sin texto) y sus bloques fijos de composición, estilo, fondo y exclusiones, copiados tal cual. De cada prompt solo cambia el principio, que describe al sujeto.

Lo que enseñaron aquellos lotes vale aquí: describir lo que se tiene que ver, sin adjetivos de grado; dar en cifras las proporciones que importan; decir las cuentas (dedos, aletas, hendiduras); y no nombrar nada que no se quiera ver dibujado.

## Formato

- **Lo que se genera:** como en «Órdenes de magnitud». PNG, cuadrado, de 1 024 px de lado o algo más, sobre el fondo liso que pide el prompt, sin retocar ni recortar. Nombre: `<id>.png`.
- **Lo que se incrusta:** la imagen recortada al sujeto, con transparencia, a **192 px** en su lado mayor y en AVIF de calidad 50, en `primos-imagenes/<id>.avif`. Con 192 px sobra: el lienzo se pinta a doble densidad como mucho (116 px para los 58 del dibujo) y el selector la enseña a 30 px (90 en una pantalla de triple densidad). Las ocho del lote 1 pesan entre 2,3 y 9,5 KB: 4,0 de media y 32,3 KB entre todas; las ocho del lote 2, entre 2,2 y 4,9 KB: 3,4 de media y 27,1 entre todas; las seis del lote 3, entre 3,9 y 8,1 KB: 5,5 de media y 32,9 entre todas; las cuatro del lote 4, entre 5,5 y 8,1 KB: 6,9 de media y 27,7 entre todas; las cinco del lote 5, entre 3,0 y 7,4 KB: 4,8 de media y 24,1 entre todas; las cinco del lote 6, entre 4,1 y 5,6 KB: 4,9 de media y 24,7 entre todas; las cinco del lote 7, entre 1,8 y 4,8 KB: 2,9 de media y 14,3 entre todas; las ocho que valieron de las doce repetidas, entre 1,6 y 14,7 KB: 5,6 de media y 44,5 entre todas; las seis del lote 8, entre 2,7 y 11,9 KB: 6,1 de media y 36,6 entre todas; las tres que valieron de las seis repetidas, entre 4,7 y 6,2 KB: 5,6 de media y 16,7 entre todas; y las tres que faltaban, entre 2,4 y 6,1 KB: 3,9 de media y 11,6 entre todas. El coral, con sus decenas de pólipos de tentáculos plumosos, es la que más pesa, y por él el tope de cada una pasó de 14 a 16 KB. A 192 px la compresión suaviza el detalle más fino (las escamas del cocodrilo); al tamaño al que se ven no se nota.
- **La herramienta** que recorta y reduce es [`primos-imagenes-gen.py`](primos-imagenes-gen.py). El recorte no es suyo: carga el de la herramienta de «Órdenes de magnitud» (`../escalas/escalas-imagenes-gen.py`), que quita el fondo liso y deja transparencia parcial solo en el filo. Lo que necesita saber de cada original está en [`primos-imagenes-tabla.json`](primos-imagenes-tabla.json): de qué lote es, lo que mide y si tiene huecos de verdad por los que se ve el fondo (los claros de la copa del roble, los que quedan entre las patas del ratón, entre las pinnas del helecho, entre los flagelos de la arquea, entre las patas del halcón, entre las ramas del coral, entre las hojas y los rabillos del ginkgo o entre los conos del licopodio). Los originales se guardan fuera del repositorio.

## Cómo se incorpora un lote

1. Revisar cada imagen (lista de abajo) antes de darla por buena. La que no vale no entra: se apunta por qué y se corrige su prompt.
2. Dejar los originales que valen en una carpeta, cada uno como `<id>.png`, y escribir su fila en `primos-imagenes-tabla.json`.
3. `python3 primos/primos-imagenes-gen.py <carpeta> [id …]`, que recorta, reduce y guarda cada una en `primos-imagenes/<id>.avif`. Con `--png <carpeta>` deja además el recorte a tamaño original, para mirarlo sobre un color chillón: ahí se ve si ha quedado fondo dentro o un cerco en el filo.
4. `node primos/primos-check.js`: exige que cada archivo de esa carpeta sea de un ser vivo del catálogo y tenga su fila en la tabla, que sea un AVIF con transparencia y 192 px de lado mayor, y que no pase del tope de peso (16 KB cada una, 7 de media); dice cuántos seres vivos tienen ya imagen.
5. `node primos/primos-build.js` y mirar la exposición: el ensamblado prefiere la imagen propia a la heredada.
6. Poner al día la cuenta en `primos-NOTAS.md` («Límites conocidos») y, aquí, el estado del lote y lo que haya enseñado.

## Qué revisar

Lo de «Cómo hacer la tanda» de la otra guía, y en particular:

- el sujeto entero, sin cortar, con margen y sobre fondo liso; sin suelo, sin agua, sin sombra;
- sin letras ni marcas;
- las cuentas: patas, dedos, aletas, hendiduras;
- al lado de una foto de la especie: que no haya inventado nada y que sea esa especie;
- que no se parezca a una imagen concreta y conocida;
- ampliada, las manos, los pies, la cara y las aletas, que es donde el generador pone lo que el prompt calla;
- reducida a 30 px, que se siga sabiendo qué es;
- las del mismo lote, juntas: que no hayan heredado todas la misma postura.

**Cuándo no vale.** Cuando el fallo se distingue en la imagen que se incrusta (192 px), cuando toca lo que la exposición cuenta de ese ser vivo o cuando es de anatomía: una cuenta equivocada (un dedo de más) o una proporción que no es la habitual de la especie, aunque a 192 px no se distingan. Así lo pidió el autor con el ratón y el ornitorrinco del lote 2, que la revisión había dado por buenos. El color, o una postura o un aire que caben en la especie, se apuntan en la revisión del lote y no obligan a repetirla. Las cuentas son de órganos y apéndices, con el sitio donde van (patas, dedos, ojos, antenas, alas, aletas, brazos, placas); los artejos de dentro de un apéndice (los de una antena o un tarso) se apuntan y no obligan a repetir: así se decidió en la revisión del lote 4, con las antenas de la abeja. Y lo que sale distinto de lo pedido se mide contra la especie, no contra el prompt: el alga roja del lote 5 salió redonda y no oval, y entra, porque hay láminas así. Las del lote 1 se revisaron antes: con este criterio no habrían entrado el cocodrilo, con cinco dedos en una pata de atrás cuando tiene cuatro, ni el hipopótamo, con la cola fina y en punta cuando es corta y aplanada. El kelp del lote 5 es la excepción: en su cuarto intento le queda, en algunas láminas, una raya que solo se ve ampliada, y entró así porque el autor lo eligió el 22 de diciembre, cuando se le propuso entre eso y repetirlo («Las tres que faltaban: la revisión»).

## Lote 1: los prompts

El principio de cada uno, que es lo que cambia; el prompt entero, con los bloques fijos, está en el CSV. Son los que se usaron; el del chimpancé, el del tercer intento, que valió el 20 de diciembre.

#### `chimpance` · Chimpancé (*Pan troglodytes*)

```text
An adult common chimpanzee walking on all fours in exact side view, facing right, in the knuckle-walking posture: long straight arms with the hands folded so that the knuckles rest on the ground, shorter bent legs, a sloping back that is higher at the shoulders than at the hips, and no tail. Each foot rests flat on the ground and is shaped like a hand, with four long toes and a big toe that sticks out from the inner side of the foot like a thumb, with a wide gap between the big toe and the other four. We see the chimpanzee's left side, so the two feet look different. The far foot, the right one, partly behind the near leg, shows us its inner side: its big toe points towards us and forwards, wide apart from the other four toes. The near foot, the left one, shows us its outer side: we see its four long toes from the side, and its big toe is on the far side of that foot, hidden behind it. The big toe is always on the inner side of each foot, the side towards the other foot. The head is carried low and forward, directly in front of the shoulders, so that no neck shows, and looks ahead. The face is bare and dark tan: a heavy brow ridge; a flat nose that does not stand out from the face, just two nostrils on the front of the muzzle; a broad, rounded muzzle that juts forward, with a long upper lip and a wide mouth; and large rounded ears that stand out from the head. Natural chimpanzee proportions, not a cartoon. Coarse coat in a dark warm brown with clearly lighter brown highlights along the back, the shoulders and the arms; bare hands and feet in dark tan.
```

Comprobar: sin cola; **los pies, con el dedo gordo separado de los otros cuatro, como un pulgar, y en el lado de dentro de cada pie: se ve en el pie de allá y queda escondido en el de este lado**; la nariz, plana, sin puente ni punta; los brazos, más largos que las piernas; el pelaje, que se distinga del fondo. Un chimpancé es casi negro: el prompt lo aclara a propósito, como se hizo con los asteroides.

Es el tercer prompt. El primero no decía nada de los pies, de la nariz ni del cuello, y el generador los puso de persona («Lote 1: la revisión»). Con el segundo, el dedo gordo salió separado, pero en el lado de fuera del pie de este lado, como si fuera un pie derecho («Lote 6: la revisión»). Este dice en qué lado de cada pie va y qué se ve de cada uno.

#### `hipopotamo` · Hipopótamo (*Hippopotamus amphibius*)

```text
An adult common hippopotamus standing on land in exact side view, facing right, with its mouth closed: a huge barrel-shaped body carried low, a very large head with a broad squared muzzle, small eyes, small rounded ears and nostrils set high on the head, short thick legs with four toes on each foot, and a short flattened tail. Smooth, almost hairless skin in a purplish grey-brown, with pink around the eyes, the ears and the mouth and along the belly. No water.
```

Comprobar: cuatro dedos en cada pata; la boca cerrada; fuera del agua.

#### `delfin` · Delfín mular (*Tursiops truncatus*)

```text
A common bottlenose dolphin in exact side view, facing right, swimming level: a robust, streamlined body; a short, stubby beak with a clear crease where it meets the rounded forehead; a tall, backward-curving dorsal fin in the middle of the back; a slim pointed flipper; and tail flukes that lie flat, horizontal, with a notch in the middle. No gill slits. Smooth skin, medium grey on the back, shading to pale grey on the flanks and to near-white on the belly. No water surface, no splash.
```

Comprobar: **la cola, horizontal**, y sin hendiduras branquiales. Con el tiburón al lado es lo que enseña la segunda parada del recorrido, que se parecen porque nadan y no porque sean parientes; la cola es lo que los delata en el dibujo, aunque la parada no la nombra.

#### `tiburon` · Tiburón blanco (*Carcharodon carcharias*)

```text
A great white shark in exact side view, facing right, swimming level, with its mouth closed: a heavy, torpedo-shaped body; a conical pointed snout; a round dark eye; five vertical gill slits just in front of the pectoral fin; a tall triangular first dorsal fin; a long sickle-shaped pectoral fin; a very small second dorsal fin and a very small anal fin close to the tail; and a tall, upright, crescent-shaped tail fin whose upper lobe is a little longer than the lower one. Slate blue-grey above and white below, with a sharp, uneven border between the two colours along the flank. No water surface.
```

Comprobar: **la cola, vertical**; cinco hendiduras; dos aletas dorsales, la segunda muy pequeña; la boca cerrada, que no parezca el cartel de una película.

#### `gallina` · Gallina (*Gallus gallus*)

```text
An adult hen standing in exact side view, facing right: a plump, rounded body, a small head with a small red upright comb and red wattles, a short yellowish beak, a short tail held up like a fan, and two bare yellow legs, each with three toes pointing forwards and one backwards. Natural proportions, not a cartoon. Warm reddish-brown plumage, with the feathers edged slightly lighter on the breast and darker on the tail.
```

Comprobar: una gallina y no un gallo (cresta pequeña, cola corta, sin espolones); tres dedos hacia delante y uno hacia atrás.

#### `cocodrilo` · Cocodrilo del Nilo (*Crocodylus niloticus*)

```text
An adult Nile crocodile in exact side view, facing right, standing low with its belly just off the ground and its mouth closed: a long, flattened body; a long, broad snout with teeth showing along the closed jaws; the eye and the nostril on the top of the head; four short legs splayed out at the sides; rows of raised bony scales along the back; and a long, powerful tail, flattened from side to side and carrying a crest of upright scales, stretched out straight behind in line with the body. Olive-green and bronze skin with darker bands on the flanks and the tail, and a pale yellowish belly.
```

Comprobar: los dientes a la vista con la boca cerrada, que es lo que distingue a un cocodrilo de un caimán; la cola, recta. Sale muy alargado y, en su cuadro, pequeño: es lo esperado.

#### `lagarto` · Lagarto ocelado (*Timon lepidus*)

```text
An adult ocellated lizard in exact side view, facing right, standing on its four legs with the body raised just off the ground and the head lifted: a robust body, a large broad head, strong legs with long slender toes, and a long tapering tail, about one and a half times as long as the head and body together, stretched out behind in a gentle curve. Bright green back and flanks finely speckled with black, a row of blue spots ringed with black along the flank, and a pale yellowish-green belly.
```

Comprobar: las manchas azules del costado; la cola, más larga que el cuerpo; que no sea una iguana (sin cresta ni papada). El prompt pide una cola de vez y media el cuerpo y en el animal llega al doble: la imagen que salió, casi el doble, se parece más al animal que al prompt.

#### `champinon` · Champiñón (*Agaricus bisporus*)

```text
A single fresh white cultivated mushroom standing upright, seen from the side and very slightly from below: a smooth, rounded, dome-shaped cap about twice as wide as the stem; a short, thick, cylindrical stem; the rim of the cap has pulled away from the stem, so that a narrow band of pale pinkish-brown gills shows underneath, and a thin ring of skin is left around the stem just below the cap. Creamy white cap and stem with warm ivory shading. No soil, no grass.
```

Comprobar: uno solo; sombrero y pie, que a 30 px es lo que dice «seta»; las láminas, rosadas o pardas, no blancas.

#### `roble` · Roble (*Quercus robur*)

```text
A mature oak tree in full summer leaf standing alone, the whole tree from the ground to the top: a short, stout trunk with furrowed grey-brown bark, bare for about the lowest fifth of the height of the tree, that divides into a few massive, crooked, spreading limbs; and a broad, rounded, domed crown about as wide as the whole tree is tall, made of many dense clusters of small leaves, with a few of the main limbs glimpsed through gaps in the foliage. Rich mid-green foliage with yellow-green highlights and deep green in the shadows. No grass, no roots spreading over the ground.
```

Comprobar: la copa, tan ancha como alto es el árbol; el tronco, corto; sin suelo. Al lado de la secuoya tiene que verse que es otro árbol.

## Lote 1: la revisión

Las nueve llegaron el 17 de diciembre de 2026, generadas con ChatGPT con los prompts de arriba (el del chimpancé, el primero): PNG de 1 254 px, fondo liso, sin letras, sin suelo ni sombra, cada una en su postura. Se miró cada una entera y ampliada por partes, reducida a los tamaños de la exposición y, ya recortada, sobre un color chillón.

| Imagen | ¿Vale? | Lo que se vio |
|---|---|---|
| `chimpance` | **No** | Los pies son de persona: el dedo gordo, alineado con los otros. En un chimpancé se separa del resto y sirve para agarrar, como un pulgar. La nariz tiene puente y punta, y la cabeza va erguida sobre un cuello a la vista. Lo demás está bien: nudillos en el suelo, brazos largos, sin cola. A 58 px no se distingue, pero es la pareja del humano en la primera parada del recorrido, y lo que está mal es justo lo que separa a los dos. Se repite con el prompt corregido. |
| `hipopotamo` | Sí | Cara aniñada: el ojo, grande, y la piel, lisa y más rosa que la de un adulto. La cola, fina y en punta, cuando es corta y aplanada. En cada pata se ven tres uñas, como en una foto de perfil; la cuarta queda detrás. A 192 px nada de eso se distingue. |
| `delfin` | Sí | La cola es horizontal, dibujada como en una guía de campo: girada lo justo para que se vean los dos lóbulos y la muesca. Sin hendiduras; pico corto, con su pliegue. |
| `tiburon` | Sí | Cinco hendiduras delante de la aleta pectoral; dos dorsales, la segunda mínima; la anal y la pélvica; la cola, vertical, con el lóbulo de arriba algo más largo; la boca, cerrada. |
| `gallina` | Sí | Cresta pequeña, sin espolones ni plumas de gallo en la cola; tres dedos hacia delante y uno hacia atrás en cada pata. |
| `cocodrilo` | Sí | Dientes de las dos mandíbulas a la vista con la boca cerrada; la cola, recta y con cresta. La pata de atrás tiene cinco dedos con uña, y la de un cocodrilo, cuatro, tres de ellos con uña. El amarillo con bandas negras es más de un joven que de un adulto. Mide 6,2 veces más de largo que de alto. |
| `lagarto` | Sí | Seis manchas azules iguales y en fila; en el animal son desiguales y están repartidas por el costado. Sin cresta ni papada; cinco dedos largos en cada pata. Mide 4,8 veces más de largo que de alto. |
| `champinon` | Sí | Uno solo, con las láminas rosadas y el anillo. El sombrero es 2,9 veces más ancho que el pie; el prompt pedía el doble. |
| `roble` | Sí | La copa, tan ancha como alto es el árbol (0,97), y el tronco, corto. Las hojas salen varias veces más grandes de lo que toca, lobuladas una a una; a 58 px se ve una copa redonda y no una secuoya. |

Lo que enseña el lote:

- **Lo que el prompt calla, el generador lo pone de lo más corriente**, y en un simio lo más corriente son los pies y la nariz de una persona. En los lotes que quedan hay que describir las manos, los pies y la cara de cada animal, no solo su postura.
- **Las cuentas que se piden salen** (cinco hendiduras, tres dedos y uno); **las que no se piden, no** (los dedos del cocodrilo).
- **«Adulto» no basta** para que no salga una cría: al hipopótamo le faltó decir cómo es el ojo de un adulto y su piel.
- **Un animal largo y bajo queda en una tira.** Si en un lote hay otro (la foca, el atún), pedirle una postura que gane alto solo si no cuesta que se lea peor.

## Lote 2: la revisión

Las ocho llegaron el 18 de diciembre de 2026, generadas con ChatGPT con los prompts de «Lotes 2 a 5: los prompts» (los del ratón y el ornitorrinco, los primeros): PNG de 1 254 px, fondo liso, sin letras, sin suelo ni sombra, cada una en la postura que se pidió. Se revisaron como las del lote 1, con lo cotejado al escribir los prompts al lado («Qué está contrastado y qué no»). La revisión dio por buenas las ocho, y el autor pidió ese día repetir dos: el ratón, por la cola corta, y el ornitorrinco, por los seis dedos. Los repitió con el prompt corregido y valen («El ratón y el ornitorrinco, otra vez»): están las ocho.

| Imagen | ¿Vale? | Lo que se vio |
|---|---|---|
| `raton` | **No** | Orejas grandes y redondas, ojo oscuro y saltón, bigotes finos y la cola fina, con anillos de escamas. Delante se ven cuatro dedos; detrás, cuatro, y el quinto queda tapado. La cola mide unos dos tercios de lo que miden la cabeza y el cuerpo, y el prompt pedía lo mismo: es el extremo corto de lo que da Animal Diversity Web (de 60 a 105 mm de cola frente a 65 a 95 de cabeza y cuerpo). El pelo, pardo claro y no pardo grisáceo, entra en lo que da la misma ficha. La revisión la dio por buena; el autor prefirió repetirla: la cola de un ratón suele ser tan larga como la cabeza y el cuerpo (el Museo Australiano da de 75 a 100 mm de cola frente a 60 a 100 de cuerpo, «más o menos tan larga como el cuerpo»). Se repite con el prompt corregido. |
| `murcielago` | Sí | De frente y con las alas abiertas: cuatro dedos larguísimos en cada ala, el pulgar libre con su uña, la membrana hasta el tobillo y la de la cola entre las patas, con la cola dentro. Orejas cortas, triangulares y de punta redonda; sin hoja en la nariz. El pelo sale castaño anaranjado, más rojizo que el de la especie (de pardo oscuro a castaño), y las membranas, más claras de lo pedido, lo que ayuda sobre el fondo. |
| `perro` | Sí | Se lee perro, con aire de dingo: orejas tiesas, hocico más oscuro, boca cerrada y cola baja. En cada pata se ven tres dedos apoyados; el cuarto queda detrás. |
| `foca` | Sí | Sin orejas por fuera, solo el agujero detrás del ojo; uñas oscuras en la aleta de delante (se ven cuatro de las cinco); las aletas de atrás, juntas y hacia atrás; moteada de manchas y anillos. El ojo queda algo más cerca del oído que de la punta del hocico. Levanta poco la cabeza y la cola: mide 2,8 veces más de largo que de alto. |
| `manati` | Sí | Tres uñas en la aleta; sin patas traseras; hocico cuadrado con cerdas y los orificios arriba; piel arrugada con pelos sueltos. La cola, una sola pala redonda, está dibujada de plano aunque el cuerpo esté de perfil, como en una guía de campo (lo mismo que la del delfín del lote 1). Mide 2,8 veces más de largo que de alto. |
| `canguro` | Sí | Un macho rojizo, de pie sobre los pies y la cola, con la mancha oscura del hocico y la raya blanca de la boca a la oreja. Entre los brazos queda un hueco por el que se ve el fondo, y se queda opaco: la opción de huecos lo quitaría, pero también el ojo y la nariz, que son casi del color del fondo. Es del color del fondo del sitio y en el selector mide menos de un píxel. |
| `ornitorrinco` | **No** | Pico blando y gris pizarra, con los dos orificios cerca de la punta; cola ancha, plana y con pelo; un espolón en el tobillo, así que es un macho. La pata de delante que se ve tiene seis dedos, uno de más, y las uñas asoman fuera de la membrana, como cuando anda por tierra (el prompt la pedía más allá de las uñas, como al nadar). A 192 px los dedos no se cuentan, y la revisión la dio por buena; el autor prefirió repetirla, por el dedo de más. Se repite con el prompt corregido. El hueco entre el espolón y la pata era de verdad y se quitaba con la opción de huecos. |
| `avestruz` | Sí | Una hembra parda grisácea, con plumas claras en las alas y la cola; el cuello largo y casi sin plumas; pestañas; dos dedos en cada pata, el grande con su uña gruesa. |

Lo que enseña el lote:

- **Pedir una cuenta no siempre basta.** El ornitorrinco pedía cinco dedos y sacó seis en una pata. Las demás cuentas salieron: las tres uñas del manatí, los dos dedos del avestruz, los cuatro del ala del murciélago. El prompt corregido dice la cuenta en una frase propia y de dos maneras.
- **Una proporción dicha con palabras sale de menos.** «Tan larga como la cabeza y el cuerpo» dio dos tercios. Aquí no se puede corregir al incrustar, como en «Órdenes de magnitud»: se pide algo más de lo que mide la especie, sin salir de lo que puede medir, y se dice de dos maneras.
- **Un fallo de anatomía se repite aunque a 192 px no se vea.** El autor lo pidió con el ratón y el ornitorrinco, y es ahora el criterio de «Qué revisar».
- **Levantar «un poco» la cabeza y la cola no gana alto.** La foca queda en 2,8 a 1, como el manatí, que va estirado. A 58 px se leen los dos.
- **Un hueco junto a algo oscuro no se quita con la opción de huecos**, que se lleva también lo que el animal tiene casi del color del fondo. Si es pequeño, se deja.

### El ratón y el ornitorrinco, otra vez

Llegaron el mismo día, media hora después de pedirlos, generados con los prompts corregidos: PNG de 1 254 px, fondo liso, sin letras, sin suelo ni sombra. Se revisaron igual, al lado de los descartados. Valen los dos.

| Imagen | ¿Vale? | Lo que se vio |
|---|---|---|
| `raton` | Sí | La cola, medida por su curva, es 1,18 veces lo que va de la punta del hocico a su base en línea recta (la descartada, 0,65), y el 54 % del largo entero: lo que pedía el prompt, y dentro de lo que mide la especie. Fina, rosada y con escamas finas. Orejas grandes y redondas, ojo oscuro y saltón, nariz rosa y bigotes. En cada pata se ven tres o cuatro dedos, ninguno de más. El pelo, pardo grisáceo, como se pidió. Con la cola mide 4,1 veces más de largo que de alto, y el cuerpo ocupa algo menos de la mitad del cuadro: a 30 px se sigue leyendo un ratón. Entre las patas de delante y entre las de atrás quedan dos huecos por los que se ve el fondo; la opción de huecos los quita sin tocar el ojo, así que la lleva. |
| `ornitorrinco` | Sí | Cinco dedos con su uña en las dos patas del lado que se ve; en las del otro lado se ven cuatro, y el quinto queda detrás. La membrana de delante, recogida y con las uñas libres, como al andar por tierra; la de atrás llega cerca de las uñas sin pasarlas. Un espolón en cada tobillo: un macho. Pico blando y gris pizarra, con los orificios cerca de la punta; sin orejas por fuera, con el oído detrás del ojo; cola ancha, plana y con pelo. El pelo sale pardo rojizo, más claro que el pardo oscuro que se pidió, y dentro de lo que da la fuente (de pardo oscuro a rojizo). Sin huecos: el espolón queda abierto. |

Lo que enseña: decir una cuenta en una frase propia y de dos maneras, y pedir de una proporción algo más de lo que se quiere sin salir de lo que mide la especie, funcionó a la primera.

## Lote 3: la revisión

Las ocho llegaron el 18 de diciembre de 2026, generadas con ChatGPT con los prompts de «Lotes 2 a 5: los prompts» (los de la tortuga y el atún, los primeros): PNG de 1 254 px, fondo liso, sin letras, sin suelo ni sombra, cada una en la postura que se pidió. Se revisaron como las del lote 2, ya con el criterio de «Qué revisar»: un fallo de anatomía se repite aunque a 192 px no se vea. Lo que decidía si la tortuga y el atún valían se cotejó, además, con los catálogos de la FAO de cada grupo («Qué está contrastado y qué no»). Valen seis; la tortuga y el atún se repiten con el prompt corregido.

| Imagen | ¿Vale? | Lo que se vio |
|---|---|---|
| `tortuga` | **No** | Aletas y no patas, con una uña en cada una de delante (las de atrás tampoco la tenían, y no se vio hasta el 20 de diciembre); cinco placas en el centro del caparazón y cuatro a cada lado; la cabeza, pequeña y de hocico corto. Pero le faltan las placas del borde: las de los lados llegan hasta el filo, y la tortuga verde tiene alrededor una fila de placas pequeñas, normalmente doce por lado. La cabeza está cubierta de placas pequeñas e iguales, en panal, sin el par de placas largas entre los ojos (las prefrontales), que la FAO da entre los rasgos que identifican a la especie; y en la punta del hocico tiene un solo orificio, en medio. El prompt no nombraba las placas del borde ni las de la cabeza. El caparazón sale ámbar y anaranjado, más vivo que el pardo oliva que se pidió. Se repite con el prompt corregido. |
| `rana` | Sí | Cuatro dedos libres en la mano que se ve (en la otra se ven tres) y cinco en el pie, unidos por la membrana casi hasta la punta. Tímpano grande detrás del ojo, pupila horizontal, piel lisa y un pliegue claro a cada lado del lomo. Sentada muy erguida, con los brazos estirados, una postura que cabe en la especie. El hueco entre los brazos y la tripa se abre por abajo: no hay huecos encerrados. |
| `celacanto` | Sí | Las dos pectorales, las dos pélvicas, la segunda dorsal y la anal salen de un lóbulo de carne con escamas; la primera dorsal, en abanico y sin lóbulo; la cola, de tres puntas, con el eje de escamas hasta el lóbulo del medio. Manchas blancas irregulares. Sale de un azul cobalto más vivo que el azul metálico oscuro de la especie. Tiene la boca algo abierta, con dientes pequeños, y lo de dentro es casi del color del fondo, así que el recorte lo quita: por ella se ve el fondo del sitio, que es de ese mismo color, en unos 9 × 2 px a 192 px y 3 × 1 en el dibujo. |
| `atun` | **No** | Ocho pínnulas amarillas arriba y ocho abajo; la cola, en media luna; las pectorales, cortas; la boca, cerrada; la segunda dorsal, roja y más alta que la primera; entre las dos dorsales, un hueco estrecho (11 px en el original, el 1 % del largo), como dice la FAO. Pero la primera dorsal tiene la forma al revés: empieza baja junto a la cabeza, sube hasta la mitad y baja después, y en los atunes las espinas de delante son mucho más altas que las de detrás, y la aleta queda con el borde hundido. El prompt no decía su forma. Los colores se apartan en tres cosas pequeñas: las pínnulas, sin el borde oscuro que se pidió; la anal, plateada y no amarilla; y la quilla del centro de la cola, sin el negro de los adultos. Se repite con el prompt corregido. |
| `estrella` | Sí | Cinco brazos casi iguales, anchos en la base y con la punta algo vuelta; una fila de espinas claras a lo largo de cada brazo y otras más pequeñas alrededor; naranja, con la punta de los brazos violeta. |
| `pulpo` | Sí | Ocho brazos, seguidos uno a uno desde el cuerpo hasta la punta: tres a cada lado y dos debajo. Dos filas de ventosas en cada brazo, a la vista en los que enroscan la punta; piel con verrugas, moteada de rojizo y ocre; sin aletas. Los dos ojos y el sifón, detrás del que se ve. Todos los huecos entre los brazos se abren hacia fuera. Es la que más pesa del lote, 8,1 KB, por los brazos: lejos del tope de 14. |
| `caracol` | Sí | Dos pares de tentáculos: los de arriba, largos y con el ojo en la punta; los de abajo, cortos. Concha de cuatro a cinco vueltas, enrollada hacia la derecha, como casi todos los de la especie; parda, con bandas rotas y motas amarillas, y el labio blanco y vuelto. |
| `medusa` | Sí | Cuatro anillos violetas en herradura, en cruz; un fleco de tentáculos cortos y finos en todo el borde; cuatro brazos de la boca, rizados, más cortos que el radio de la campana (unos 300 px frente a 540). La campana, blanca lechosa y translúcida: el recorte la deja opaca, con el fondo de detrás ya mezclado, y sobre el fondo del sitio se ve como en el original. |

Lo que enseña el lote:

- **Lo que el prompt calla puede quedarse fuera.** La línea de delante pide no añadir nada que la descripción no nombre, y a la tortuga le faltan las placas del borde, que el prompt no nombraba. Lo que es de la anatomía de un ser vivo y se ve en la postura pedida se describe, aunque parezca obvio.
- **Y lo que calla y tiene que estar sale de lo más corriente**, como en el lote 1: la cabeza de la tortuga, con placas en panal, y la primera dorsal del atún, con el perfil de una aleta cualquiera.
- **Las cuentas que se pidieron salieron todas**: las cinco y cuatro placas, los ocho brazos del pulpo, los cinco de la estrella, los cuatro y cinco dedos de la rana, los dos pares de tentáculos, los cuatro anillos y los cuatro brazos de la medusa, las ocho pínnulas.

## Lote 4: la revisión

Las seis llegaron el 18 de diciembre de 2026, generadas con ChatGPT con los prompts de «Lotes 2 a 5: los prompts» (los de la araña y la levadura, los primeros): PNG de 1 254 px, fondo liso, sin letras, sin suelo ni sombra. Se revisaron como las del lote 3. Lo que decidía si la araña y la levadura valían se cotejó, además, con otras fuentes («Qué está contrastado y qué no»). Valen cuatro; la araña y la levadura se repiten con el prompt corregido.

| Imagen | ¿Vale? | Lo que se vio |
|---|---|---|
| `abeja` | Sí | Seis patas, dos pares de alas (las de delante, mayores), dos antenas acodadas y mandíbulas cortas; el abdomen, con bandas y acabado en punta; polen en las dos patas de atrás. Las antenas tienen unos ocho artejos, y las de una obrera, doce (Snodgrass, 1910: la del macho tiene trece y la de la hembra, doce). Se apunta y no obliga a repetir: los artejos de dentro de un apéndice no cuentan («Qué revisar»). |
| `cangrejo` | Sí | Cinco dientes a cada lado del borde, contados en los dos; tres lóbulos entre los ojos, medidos por el perfil del borde (a ojo parecían más, porque las órbitas también ondulan); dos ojos con pedúnculo; dos pinzas iguales y cuatro pares de patas para andar, diez en total. Es 1,19 veces más ancho que largo; verde oliva moteado. |
| `arana` | **No** | Ocho patas con bandas, cuatro a cada lado; el abdomen, grande y redondo, con la cruz blanca; los pedipalpos delante; sin tela. Pero tiene cuatro ojos, en una fila curva en la punta de la cabeza, y las arañas de su familia tienen ocho, en dos filas: los cuatro del centro, juntos, y los de los lados, juntos entre sí y muy separados de ellos, de modo que desde arriba quedan en el borde de la cabeza. El prompt no nombraba los ojos. Se repite con el prompt corregido. |
| `esponja` | Sí | Maciza y abultada, 1,15 veces más ancha que alta; granitos repartidos por igual; arriba, tres ósculos con el borde levantado, de una décima del ancho. Gris pizarra, más parda abajo y canela por dentro. Contrasta poco con el fondo del sitio, pero se lee. |
| `levadura` | **No** | Una célula ovalada con su yema, unidas por un cuello estrecho, y tres cicatrices en anillo. La yema mide 0,46 del ancho de la madre, como pedía el prompt. Pero las cicatrices están repartidas por los lados, y en una célula diploide, como las de la levadura de panadería, cada yema sale de uno de los dos extremos, junto a la cicatriz de su nacimiento o a la de una yema anterior; en una haploide, junto a la anterior. El prompt no decía dónde van. Se repite con el prompt corregido. |
| `helecho` | Sí | Una sola fronda, con el pecíolo entero, pajizo en la base; la lámina, triangular y casi horizontal, con las pinnas de abajo mayores; pinnas, pínnulas y lóbulos: dividida tres veces. Lleva la opción de huecos: el fondo encerrado entre las pinnas (el 12,6 % de lo que quedaba opaco) sale limpio. Su «Comprobar» pedía que a 30 px dijera helecho y no palmera: a 30 y 36 px la silueta recuerda a una palmera, y a 58 px, en el dibujo, ya se lee helecho. Es un aire y no anatomía: se apunta y entra. |

Lo que enseña el lote:

- **Lo que el prompt calla sale de lo más corriente**, como en los lotes 1 y 3: los ojos de la araña, en una fila, y las cicatrices de la levadura, repartidas. Hay que describir también los ojos, y dónde va lo que se repite.
- **Antes de contar, medir.** A ojo, el cangrejo tenía cinco lóbulos entre los ojos; el perfil del borde da tres.
- **Las cuentas son de órganos y apéndices, no de artejos** («Qué revisar»): las antenas de la abeja entran con ocho.

## Lote 5: la revisión

Las seis llegaron el 18 de diciembre de 2026, diez minutos después que las del lote 4, generadas con ChatGPT con los prompts de «Lotes 2 a 5: los prompts» (el del kelp, el primero): PNG de 1 254 px, fondo liso, sin letras, sin suelo ni sombra. Tres son modelos de lo que no se ve a simple vista (la ameba, la espirulina y la arquea). Se revisaron como las del lote 4, y lo que no se ve a ojo se midió. Valen cinco; el kelp se repite con el prompt corregido.

| Imagen | ¿Vale? | Lo que se vio |
|---|---|---|
| `musgo` | Sí | Un cojín de tallitos apretados, con hojas pequeñas, estrechas y en punta, verdes con la punta amarilla; ocho cápsulas ovaladas e inclinadas, cada una con su cofia en punta, en lo alto de un pedúnculo fino y pardo rojizo que sale del cojín. Con su cápsula, los pedúnculos miden de 2,3 a 3,5 veces el alto del cojín; el prompt pedía unas tres. Al lado de los conos amarillos del licopodio no se confunden. |
| `algaroja` | Sí | Una sola lámina, fina y translúcida, rosa, más oscura y violácea hacia la base, con el borde ondulado y plegada sobre sí misma; sin nervios ni pie, sujeta por un disco diminuto. Sale tan ancha como alta (0,99), y el prompt la pedía más larga que ancha: entra, porque la ficha del nori de la FAO da láminas de contorno circular a lineal. |
| `kelp` | **No** | Un tallo fino y ondulado con seis láminas alternas, tres a cada lado, estrechas, arrugadas y con el borde dentado; una vejiga de gas en la base de cada una; pardo dorado, como se pidió. Pero las vejigas son bolas (1,1 veces más largas que anchas), y las del kelp gigante tienen forma de pera: es lo que quiere decir *pyrifera*, según la biología de la especie que publicó la FAO (North), y el programa de seguimiento del santuario marino de la bahía de Monterrey las da ovaladas y alargadas. El prompt las pedía redondas: el fallo es del prompt. Wikipedia da un flotador ovalado o redondo para la forma pequeña de la especie, y lo que se dibuja es una fronda de la grande. Además, cada lámina lleva una línea en medio, como el nervio de una hoja, que no sale en ninguna de las descripciones leídas. Se repite con el prompt corregido. |
| `ameba` | Sí | Seudópodos romos y de punta redonda, de largos distintos, y uno mucho mayor que los demás; crestas bajas en la superficie; detrás, el uroide, un racimo de bultos. Un solo núcleo en disco, gris azulado, de 0,09 del largo de la célula (el prompt pedía una décima, y la fuente da de 22 a 62 µm de núcleo para una célula de 220 a 760); una vacuola contráctil, la burbuja clara, y tres vacuolas con alimento; granulosa. |
| `ciano` | Sí | Un filamento de células cortas en fila, con los anillos entre ellas y las dos puntas romas, enrollado en una hélice abierta de cuatro vueltas; verde azulado. La hélice es levógira, como pedía el prompt y como es la de la especie. A ojo no se sabe, porque de lado una hélice se ve como una onda: se midió por la curvatura de los anillos, que se abomban hacia el extremo del tubo que queda más lejos. Así, los tramos que suben hacia la derecha van por delante, y una hélice que avanza hacia abajo a la derecha con esos tramos delante es levógira. |
| `arquea` | Sí | Un bastón liso de puntas redondas, algo curvado, unas cinco veces y media más largo que ancho; de un extremo sale un manojo de unos seis flagelos finos, retorcidos en una sola cola; dentro, tres vesículas de gas en huso. Rojo salmón, con los flagelos rosa pálido. Al lado de la E. coli, que lleva los flagelos repartidos por el cuerpo, se ve que es otra. Lleva la opción de huecos: quita el fondo que quedaba encerrado entre los flagelos. |

Lo que enseña el lote:

- **Lo que el prompt pide mal sale mal.** Las vejigas redondas del kelp las pedía el prompt. Una forma que pide el prompt se coteja con una fuente, como una cuenta.
- **Lo que sale distinto de lo pedido se mide contra la especie, no contra el prompt.** El alga salió redonda y no oval, y entra.
- **Lo que no se ve a ojo se mide.** La mano de una hélice no se ve de lado; la curvatura de los anillos la dice.

## Lote 6: la revisión

Las nueve llegaron el 18 de diciembre de 2026 en un zip: las ocho del lote, generadas con ChatGPT con los prompts de «Lotes 6 a 8: los prompts» (los del gorila, el damán y el armadillo, los primeros), y, delante, el chimpancé del lote 1 con su segundo prompt. PNG de 1 254 px, fondo liso, sin letras, sin suelo ni sombra. Se revisaron como las de los lotes anteriores, midiendo lo que decide. Valen cinco; el chimpancé, el gorila, el damán y el armadillo se repiten con el prompt corregido.

| Imagen | ¿Vale? | Lo que se vio |
|---|---|---|
| `chimpance` | **No** | El segundo intento arregla lo del primero: el dedo gordo se separa de los otros cuatro, como un pulgar; la nariz no sale del hocico (en el perfil, el labio pasa 26 px de ella, y en una persona la nariz pasa de los labios), y la cabeza va baja, sin cuello a la vista. Pero el dedo gordo sale en los dos pies del lado que se ve. Lo vemos por su lado izquierdo: el pie de este lado es el adelantado (su muslo tapa el del otro y apoya 17 px más abajo), y su dedo gordo va por dentro, en el lado de allá, escondido detrás del pie; aquí lo enseña hacia fuera, como si fuera un pie derecho. Las manos están bien: el pulgar solo se ve en la de allá. Se repite con el prompt corregido. |
| `gorila` | **No** | La cabeza, alta y en pico por detrás; la silla plateada, que llega a la grupa y a los muslos; los nudillos en el suelo; sin cola y sin cuello a la vista; el hocico, saliente, con la nariz ancha. Pero el dedo gordo de los dos pies va en fila con los otros cuatro, apenas separado, como el de una persona: el fallo del primer chimpancé. El del gorila se aparta de los otros como un pulgar (Zoo Nacional del Smithsonian). Y sale, como en el chimpancé, en los dos pies del lado que se ve. Este prompt pedía «a gap», y el del chimpancé, que salió, «a wide gap». En la cabeza lleva un gorro rojizo que no se pedía: es color y no obliga a repetir. Se repite con el prompt corregido. |
| `hiena` | Sí | Orejas redondas; manchas y no rayas; el lomo baja de la cruz a la grupa; la boca cerrada y el hocico oscuro; la cola, corta, con la punta negra y tupida. En cada pata se ven tres uñas y el cuarto dedo queda detrás, como en una foto de perfil. Entre las patas de delante queda un hueco pequeño por el que se ve el fondo, y se queda opaco: la opción de huecos lo quitaría, pero también la pupila, que es del color del fondo, como pasó con el canguro del lote 2. |
| `vaca` | Sí | Roja y de un solo color; la ubre, con sus cuatro pezones (cuatro glándulas con un pezón cada una); las pezuñas, partidas en dos, con los dos dedos accesorios detrás, más arriba; cuernos cortos, hacia fuera y hacia arriba; la cola, larga y fina, con su borla a la altura del corvejón; las orejas, hacia los lados; el hocico, rosado. |
| `daman` | **No** | Sin cola; las orejas, pequeñas y redondas; la mancha de otro color en el lomo; el cuerpo, compacto; cuatro dedos delante (se ven tres y el cuarto queda detrás) y tres detrás. Pero los tres dedos de cada pata de atrás llevan una uña corta, como los de delante. El de dentro lleva una garra larga y curva, que usa para asearse, y los demás, uñas redondas como pezuñas (Animal Diversity Web). En la pata de allá, que enseña su lado de dentro, se vería. El prompt no la pedía. Se repite con el prompt corregido. |
| `armadillo` | **No** | Nueve bandas entre los dos escudos, contadas por los surcos de un perfil de brillo; cuatro dedos con garra delante y cinco detrás; las orejas, de pie; el hocico, largo y estrecho; no se enrolla. Pero la cola es corta: medida por su curva, 368 px, y de su base a la punta del hocico hay 718 en línea recta, así que mide 0,51 de la cabeza y el cuerpo. En la especie, de media, es de dos tercios (Animal Diversity Web: unos 30 cm de cola en 75 de largo total) a cuatro quintos (*The Mammals of Texas*: 345 mm de cola en 760 de largo total). El prompt solo decía «long». La cola lleva unos 17 anillos, y la especie, de 12 a 15: como los artejos, se apunta y no obliga a repetir. Se repite con el prompt corregido. |
| `gorrion` | Sí | Un macho: píleo gris, la banda castaña que baja de detrás del ojo por el cuello, las mejillas gris claro, la franja oscura por el ojo, el babero (pardo muy oscuro, como se pidió por la regla del fondo) y una sola barra blanca en el ala; pico corto y cónico; tres dedos hacia delante y uno hacia atrás en cada pata. |
| `halcon` | Sí | La bigotera, ancha y oscura, que baja del ojo y destaca sobre la mejilla y la garganta blancas; la capucha; la cera y el anillo del ojo, amarillos; el diente del pico, en el borde de arriba; posado, la punta de las alas llega al final de la cola, como en la especie; patas amarillas con tres dedos hacia delante y uno hacia atrás; el pecho, barrado. Lleva la opción de huecos: entre las patas quedaba encerrado fondo (el 1,5 % de lo opaco) y sale limpio. |
| `aguila` | Sí | Las patas, emplumadas hasta los dedos; la nuca y la cabeza, doradas; la cera y los pies, amarillos; el pico, grande y ganchudo, gris con la punta oscura; tres dedos hacia delante y uno hacia atrás, con garras largas y oscuras. Al lado del halcón se ve que es otra ave: parda entera, sin bigotera y con el pico mayor. |

Lo que enseña el lote:

- **Lo que no se ve también tiene un lado.** El dedo gordo va por dentro de cada pie: en un animal de perfil se ve en el pie de allá y no en el de este lado. El segundo chimpancé y el gorila lo pusieron en los dos pies del lado que se ve. Un prompt que pide algo de un pie o de una pata tiene que decir de cuál, y qué se ve de cada uno.
- **Lo que el prompt pide a medias sale a medias.** «A gap» dio un dedo gordo en fila con los otros; «a wide gap», uno separado.
- **Lo que el prompt calla sale de lo más corriente**, como en los lotes 1, 3 y 4: la garra del damán no se pedía y salieron uñas; la cola del armadillo, sin una proporción, salió de la mitad.

## Lote 7: la revisión

Las ocho llegaron el 18 de diciembre de 2026, veinticuatro minutos después que las del lote 6, generadas con ChatGPT con los prompts de «Lotes 6 a 8: los prompts» (los de la ascidia, el anfioxo y el coral, los primeros): PNG de 1 254 px, fondo liso, sin letras, sin suelo ni sombra. El nombre que ChatGPT le puso al pez pulmonado («Lungfish corregido con cuatro filamentos libres») dice que se corrigió allí antes de bajarlo. Valen cinco; la ascidia, el anfioxo y el coral se repiten con el prompt corregido.

| Imagen | ¿Vale? | Lo que se vio |
|---|---|---|
| `tuatara` | Sí | La cresta de espinas blandas y claras por la nuca y el lomo, que sigue por la cola; la cabeza, grande, con el hocico romo; manchas blancas sueltas sobre verde oliva; la cola, más o menos tan larga como la cabeza y el cuerpo. Cinco dedos con uña en la pata de atrás de este lado; en la de delante se ven cuatro y el quinto queda detrás. Parece un lagarto, que es lo que la exposición cuenta de ella. |
| `serpiente` | Sí | Las dos rayas oscuras a lo largo del lomo, las de un adulto; la pupila, redonda; la cabeza, estrecha, poco más ancha que el cuello, con el hocico en punta y placas grandes encima; escamas lisas; el vientre, crema; sin patas. Enroscada en dos curvas abiertas, mide 1,16 veces más de ancho que de alto. |
| `salamandra` | Sí | La piel, lisa, brillante y sin escamas, con brillos de piel húmeda; las glándulas grandes detrás de los ojos, amarillas y con poros; cuatro dedos en la mano que se ve (el cuarto, detrás de los otros) y cinco en el pie, todos sin uñas; la cola, más corta que la cabeza y el cuerpo; pardo muy oscuro con manchas amarillas, como se pidió por la regla del fondo. |
| `pezpulmonado` | Sí | Dos parejas de aletas como hilos, una detrás de la cabeza y otra junto al ano, y las de delante, más largas; una sola aleta que sigue del lomo a la cola, la rodea por la punta y vuelve por debajo; cuerpo de anguila, manchado también en las aletas; el vientre, más claro. |
| `lamprea` | Sí | Siete agujeros redondos en fila detrás del ojo, contados uno a uno; la boca, un embudo redondo con dientes, que mira hacia delante y abajo; ninguna aleta par; dos dorsales en la mitad de atrás, la segunda unida a la cola por un pliegue bajo; moteada, con el vientre claro. Queda en una tira, 7,7 veces más larga que alta, la más fina de la exposición: 30 × 4 px en el selector. |
| `ascidia` | **No** | Derecha, con las dos aberturas, una en la punta y otra más abajo, de lado; translúcida, con los órganos a la vista; un pie pequeño. Pero los bordes de las dos aberturas son anillos lisos, y en la especie están divididos en lóbulos, ocho en la de la punta y seis en la del lado, con puntos naranjas o rojos entre ellos: MarLIN los da como rasgos para identificarla. Faltan también las cinco bandas de músculo que se ven a lo largo de cada lado (Naturalis, ascidias del mar del Norte). El prompt no nombraba ni los lóbulos ni las bandas. Mide unas cinco veces más de alto que de ancho; el prompt pedía unas cuatro. Se repite con el prompt corregido. |
| `anfioxo` | **No** | Agudo por los dos extremos, sin ojos ni cabeza marcada y sin aletas pares, con la aleta del lomo que rodea la cola y sigue por debajo, y los cirros bajo la boca; los bloques de músculo, en V y con la punta hacia delante, como en la especie. Pero son unos treinta (uno cada 36 px, medido por cómo se repite el brillo a lo largo del cuerpo), y la especie llega a 61 (Naturalis, zooplancton del mar del Norte). El prompt no decía cuántos. Se repite con el prompt corregido. |
| `coral` | **No** | Ramas rojas, lisas y gruesas; pólipos blancos y translúcidos de tentáculos plumosos (ocho en los que se dejan contar; en otros se tapan unos a otros). Pero la colonia es plana, como un abanico: todas las ramas van en el plano del dibujo, ninguna hacia delante ni hacia atrás y ninguna por delante de otra, y los pólipos salen casi solo de los bordes. La del coral rojo se ramifica en todas direcciones, con los pólipos por todos los lados de las ramas (FAO). El prompt lo pedía «in all directions», y no bastó. Se repite con el prompt corregido. |

Lo que enseña el lote:

- **Lo que lleva una cuenta se nombra con su cuenta**, también si son lóbulos o bloques. Sin ella salieron los bordes lisos de la ascidia y la mitad de los bloques del anfioxo.
- **«In all directions» no basta** para que una colonia no salga plana: hay que decir qué se ve cuando no lo es, ramas acortadas y unas por delante de otras.

## Las doce que se repiten: la revisión

Llegaron el 20 de diciembre de 2026 en un zip que se llamaba «Lote 8» y no lo era: las doce que se repetían, generadas con ChatGPT con sus prompts corregidos (el del chimpancé, el tercero; los demás, el segundo). PNG de 1 254 px, fondo liso, sin letras, sin suelo ni sombra. Se revisaron como las de los lotes anteriores, cada una al lado de su intento anterior y midiendo lo que decide. Valen ocho; la tortuga, el kelp, el damán y el armadillo se repiten otra vez con el prompt corregido.

| Imagen | ¿Vale? | Lo que se vio |
|---|---|---|
| `chimpance` | Sí | El dedo gordo, en el lado de dentro de cada pie. El pie de este lado es el de atrás (su muslo tapa la pierna de allá): se ven sus cuatro dedos de lado y el gordo queda escondido detrás. En el de allá, el adelantado, el dedo gordo apunta hacia nosotros y hacia delante, muy separado de los otros cuatro. En el perfil, el labio pasa unos 39 px de la nariz, que no sale del hocico; las orejas, grandes; sin cola; los nudillos en el suelo. Los dos puños son iguales y en ninguno se ve el pulgar, que queda recogido: es postura y no obliga a repetir. |
| `gorila` | Sí | Los pies, como los del chimpancé: en el de este lado, el de atrás, cuatro dedos de lado y el gordo escondido; en el de allá, el gordo, apartado como un pulgar. La cabeza, alta y en pico por detrás; la silla plateada, en la grupa y en el muslo; la nariz, ancha y plana; el hocico, saliente; los nudillos en el suelo. Vuelve el gorro rojizo, y el pelaje sale pardo grisáceo, como pedía el prompt: es color. Los puños, como los del chimpancé, sin pulgar a la vista. |
| `atun` | Sí | La primera dorsal, ahora más alta delante: sus espinas de delante son las más altas, y el borde baja deprisa y luego despacio. Entre las dos dorsales, un hueco estrecho; la segunda, más alta y pardo rojiza. Ocho pínnulas amarillas arriba y ocho abajo, contadas una a una; la aleta anal, amarillo oscuro; las pectorales, cortas, sin llegar al hueco; la quilla del pedúnculo y, apenas, las dos pequeñas de la base de la cola; la boca, cerrada. Las pínnulas salen sin el borde negro que se pedía: es color. |
| `arana` | Sí | Ocho ojos en dos filas de cuatro: los cuatro del centro, en un cuadrado de dos pares, y dos a cada lado, juntos y más apartados de los del centro de lo que estos lo están entre sí. Ocho patas, cuatro a cada lado, las dos primeras parejas hacia delante; la cruz blanca del abdomen, de manchas; el abdomen, grande y redondo; sin tela. |
| `levadura` | Sí | Las cicatrices, en los extremos de la célula: dos juntas en el del otro lado y una junto al cuello de la yema, como en una célula diploide. Una sola célula, 1,22 veces más larga que ancha, con su yema redonda unida por un cuello estrecho. La yema tiene 0,44 del ancho de la célula, algo menos de la mitad que pedía el prompt: es una yema joven. |
| `ascidia` | Sí | Los bordes de las aberturas, en lóbulos: ocho en la de la punta y seis en la del lado, contados por los puntos naranjas que van entre cada dos, y amarillos. Cinco bandas de músculo a lo largo del lado que se ve, contadas en un perfil de brillo a seis alturas; translúcida, con los órganos a la vista; derecha, con un pie pequeño e irregular y sin roca. |
| `anfioxo` | Sí | Los bloques de músculo, en V y con la punta hacia delante, uno cada 15 px (medido por cómo se repite el brillo a lo largo del cuerpo): unos sesenta entre los que se dejan contar, de detrás de la boca a cerca de la cola, donde el primero tenía treinta. Agudo por los dos extremos, sin ojos ni aletas pares, con la aleta del lomo que rodea la cola, y los cirros bajo la boca. |
| `coral` | Sí | Ahora es un arbusto: ramas que vienen hacia delante, acortadas, y otras que van hacia atrás, más oscuras y por detrás de las primeras. Pólipos por todos los lados de las ramas: en los bordes, en las puntas y en la cara que se ve, donde salen de frente, como estrellas de ocho brazos plumosos. Lleva la opción de huecos: entre las ramas quedaba encerrado fondo (el 5,4 % de lo opaco) y sale limpio, sin quitar nada del coral. Pesa 14,7 KB, la que más de la exposición, por sus decenas de pólipos: por ella el tope de cada imagen pasó de 14 a 16 KB. |
| `tortuga` | **No** | El borde y la cabeza, por lo que se repitió, están bien: una fila de placas pequeñas alrededor del caparazón, unas doce por lado y la de en medio junto al cuello, y las de los lados no llegan al filo; cinco placas en el centro y cuatro a cada lado; en la cabeza, placas grandes y, entre los ojos, el par largo de las prefrontales; dos orificios en la punta del hocico. Pero las aletas de atrás no tienen uña, y en la tortuga verde cada aleta lleva una uña visible, y las de atrás, tantas como las de delante (FAO, Márquez 1990; Servicio de Parques Nacionales de Estados Unidos). Al primer intento tampoco le salieron, y su revisión no lo vio. Y la de delante va en la punta de la aleta, cuando va en su borde de delante (FAO). El prompt solo pedía la de las aletas de delante. Se repite con el prompt corregido. |
| `kelp` | **No** | Las vejigas, por lo que se repitió, ya son alargadas: unas dos veces más largas que anchas, cada una en la base de su lámina y unida al tallo por un rabito corto. Seis láminas alternas, estrechas, arrugadas de un borde a otro y con el borde dentado; pardo dorado. Pero cada lámina sigue llevando una línea en medio, más fina que la primera vez, y en algunas salen de ella otras, como los nervios de una hoja. Ninguna de las descripciones leídas le da nervio al kelp gigante (North en la FAO, SIMoN, la clave de algas de la Universidad de New Hampshire), y en las algas pardas el nervio es lo que distingue a otros géneros, como *Alaria* (Museo Beaty de Biodiversidad). Y que el kelp no es una planta es lo que la exposición cuenta de él. Se repite con el prompt corregido. |
| `daman` | **No** | La garra de aseo ya sale, en la pata de atrás de allá, que enseña su lado de dentro: una uña, otra más pequeña y una garra larga y curva. Sin cola; las orejas, pequeñas y redondas; la mancha del lomo. Pero en la pata de atrás de este lado salen tres uñas como pezuñas y ninguna garra, cuando desde fuera solo se ven los dos dedos con uña y el de la garra queda detrás; y la pata de delante de allá tiene cinco dedos, contados uno a uno ampliada diez veces, cuando el damán tiene cuatro (la de este lado tiene cuatro). Se repite con el prompt corregido. |
| `armadillo` | **No** | Nueve bandas entre los dos escudos, contadas por los surcos de un perfil de brillo; cuatro dedos con garra delante y cinco detrás; las orejas, de pie; el hocico, largo y estrecho. Pero ahora la cola es algo larga: medida por su línea media, 553 px, y de su base a la punta del hocico hay 584 en línea recta, así que mide 0,95 de la cabeza y el cuerpo (de 0,92 a 0,97 según dónde se ponga la base), casi la mitad del largo entero. Es lo que pedía el prompt, «casi tan larga». En la especie es, de media, de dos tercios a cuatro quintos (*Animal Diversity Web*; *The Mammals of Texas*); el *Handbook of the Mammals of the World* da de 360 a 570 mm de cabeza y cuerpo y de 260 a 450 de cola, así que una cola casi tan larga como la cabeza y el cuerpo solo se da en los extremos. Con el cuerpo arqueado y la cabeza baja, la recta acorta la cabeza y el cuerpo: por una línea que sigue el lomo, marcada a ojo, la cola sale 0,89. Lo mismo pasaba en el primer intento, que medido igual da 0,51 en recta y 0,47 por el lomo. Se pasa poco: después del kelp, es la más discutible. La línea media se toma antes de que asome la pata de atrás, que en una primera medida se colaba y daba 1,05. La cola lleva unos 16 anillos (la especie, de 12 a 15): se apunta, como en el primero. Se repite con el prompt corregido. |

Lo que enseñan:

- **Lo que se pide de más sale de más.** La cola del armadillo, pedida «casi tan larga» como la cabeza y el cuerpo para que no saliera corta otra vez, salió así, más larga de lo que mide la especie. Pedir algo más de lo que se quiere funcionó con el ratón, pero ahí no se salía de lo que mide la especie; «casi tanto» estaba en su borde. El tercer prompt pide la cifra de la especie, sin exagerar.
- **Una cuenta que va de pasada no basta.** El damán decía sus dedos en una enumeración y salió con cinco en una pata de delante. Cada cuenta, en una frase propia y de dos maneras, como la de los ojos de la araña, que salió.
- **Lo que una palabra trae consigo vuelve aunque se describa lo contrario.** A una lámina el generador le pone el nervio de una hoja, y describir la superficie de un borde a otro no lo quitó. Hay que decir que no lo tiene, y por qué.
- **La revisión también se equivoca.** A la tortuga le faltaban las uñas de atrás desde el primer intento. Lo que lleva un apéndice se mira en todos, no solo en los que nombra el prompt. Y una medida se mira dibujada sobre la imagen antes de darla: la primera de la cola del armadillo se llevaba un trozo de la pata de atrás.

## Lote 8: la revisión

Las ocho llegaron el 21 de diciembre de 2026, pasada la medianoche, generadas con ChatGPT con los prompts de «Lotes 6 a 8: los prompts», ya con los cinco cambios del día 20: PNG de 1 254 px, fondo liso, sin letras, sin suelo ni sombra. Se revisaron como las de los lotes anteriores, midiendo lo que decide. Lo que va a lo largo de un cuerpo curvo se contó en el cuerpo enderezado: los anillos de la lombriz, en una tira que sigue su línea media, y las patas de la escolopendra, una a una y por el lado del cuerpo del que salen. Valen seis; la lombriz y la escolopendra se repiten con el prompt corregido.

| Imagen | ¿Vale? | Lo que se vio |
|---|---|---|
| `lombriz` | **No** | Los anillos, muchos y apretados: de 140 a 144, contados por sus surcos a lo largo del cuerpo enderezado (151 por cómo se repite el brillo), cada uno mucho más estrecho que el grueso del cuerpo. La parte de delante, más gruesa y redonda; sin patas ni ojos. Mide 25 veces más de largo que de grueso, más fina que las veinte que pedía el prompt, pero dentro de lo que mide la especie (de 110 a 200 mm de largo por 7 a 10 de grueso: de 11 a 29 veces); se apunta. Pero la banda, el clitelo, va sobre cuatro anillos, más anchos que los de fuera (13,5 px frente a 11), cuando en la especie va sobre seis, del 32 al 37 (Minnesota Seasons); y delante lleva de 22 a 26 anillos y no 31, así que empieza al 18 % del largo. De largo va bien, unas 0,9 veces el grueso del cuerpo, y si cierra o no por el vientre no se ve de lado. No es como los artejos de una antena (lote 4): los anillos que cubre el clitelo dicen dónde va y cuánto mide, y eso es de la especie. Se repite con el prompt corregido. |
| `nematodo` | Sí | Liso, sin anillos; la faringe, con sus dos bulbos; el intestino a lo largo del cuerpo y siete huevos, tres delante de la vulva y cuatro detrás; la vulva, al 48,5 % del largo (en la especie, hacia el 51 %, según Nemaplex); la cola, larga y en punta fina. Mide 14,6 veces más de largo que de grueso, lo mismo con tres umbrales para el borde: en lo grueso de lo que mide la especie (de 14 a 20) y algo menos que las dieciocho que pedía el prompt. Se apunta. |
| `escolopendra` | **No** | Las patas suman cuarenta y dos, las que se piden, y el último par es largo y va hacia atrás. Pero no van por parejas: del lado de fuera de la curva salen veintidós, una de más, y del de dentro, veinte, una de menos, contadas una a una como piezas sueltas del color de las patas y repartidas por el lado del cuerpo del que salen. La diferencia está en la curva: allí salen ocho del lado de fuera y seis del de dentro, y las de fuera van más juntas que los segmentos (cada 45 a 50 px a lo largo de la línea media, cuando los segmentos miden de 65 a 70), así que no van una por segmento. La especie lleva veintiún pares, uno en cada segmento. Lo demás va bien: dos antenas; cuatro ojos pequeños a cada lado de la cabeza, en grupos de dos por dos junto a la base de la antena; las uñas del veneno; las bandas; la cabeza, pardo rojiza. El nombre que ChatGPT le puso, «Ciempiés de cuarenta y dos patas», acierta con la suma y no con el reparto. Se repite con el prompt corregido. |
| `colmenilla` | Sí | El sombrero, 1,4 veces más alto que ancho (el prompt pedía vez y media); alvéolos irregulares y redondeados, más oscuros que las crestas que los separan; el sombrero, pegado al pie, sin hueco ni faldón; el pie, grueso, claro, arrugado y más ancho abajo. Al lado del champiñón se ve que es otra cosa. |
| `ginkgo` | Sí | Tres brotes cortos, con tres, cuatro y cuatro hojas; las hojas, en abanico, con la muesca del medio, más honda en unas que en otras, y los nervios que se abren desde el rabillo sin nervio central (mirado ampliado); rabillos largos y finos; sin semillas. Lleva la opción de huecos: entre las hojas y los rabillos quedaba encerrado fondo (el 11,9 % de lo opaco), y sale limpio, todo del azul del fondo, sin quitar nada de la planta. |
| `licopodio` | Sí | El tallo rastrero y cinco tallos erguidos que se bifurcan; las hojas, diminutas y en punta, acabadas en un pelo claro; dos tallos casi desnudos, con alguna escama suelta, que llevan dos conos cada uno, y cada cono, en su rabito corto. Lleva la opción de huecos, que quita el fondo encerrado entre los conos y nada más; las puntas de pelo quedan como unas quinientas islas diminutas, que no estorban. Pesa 11,9 KB, la que más después del coral. |
| `lechuga` | Sí | Una lámina fina y translúcida, rizada en los bordes, con los pliegues más claros y más oscuros donde se solapa; sin nervios ni pie; abajo, un disco de fijación pequeño, con la lámina que se estrecha un poco justo encima. El verde es muy intenso, casi fosforito: es color, y se apunta. |
| `asgard` | Sí | Una sola célula, redonda y lisa, con unas siete prolongaciones largas y finas que se ramifican, de cuatro a cinco veces el ancho de la célula, algunas con abultamientos; sin núcleo ni flagelo. Es lo que describen Imachi y otros (2020) y Rodrigues-Oliveira y otros (2023) de las dos que se han cultivado. Tiene aire de neurona, que el «Comprobar» pedía evitar, pero es la forma de estas arqueas: es aire, y entra. Es un modelo de las cultivadas, que son de otra rama que las Hodarchaeales del catálogo, y la exposición ahora lo dice, en la ayuda y en la nota del cruce de las arqueas de Asgard con los eucariotas. |

Lo que enseña el lote:

- **En una curva, el lado de fuera se lleva más.** La escolopendra, curvada, salió con las cuarenta y dos patas que se pedían, pero repartidas a lo largo de cada borde, y el de fuera, más largo, se llevó dos más que el de dentro. Decir cuántas van a cada lado no bastó. El segundo prompt la pone casi recta y dice que cada pata tiene su pareja enfrente, en el mismo segmento.
- **Una cuenta dentro de una pieza se cumple con piezas más anchas.** La banda de la lombriz salió del largo que se esperaba, pero partida en cuatro anillos y no en seis. El segundo prompt dice que sus anillos son tan estrechos como los demás, y cuántos lleva delante.
- **Lo que va a lo largo de un cuerpo curvo se cuenta enderezado.** Los anillos de la lombriz se contaron en una tira que sigue su línea media, y las patas de la escolopendra, proyectadas sobre un eje marcado a mano, porque la línea media automática se perdía entre las patas. A ojo, sobre la curva, ni la banda ni el reparto de las patas se cuentan bien.

## Las seis que se repiten: la revisión

Llegaron el 21 de diciembre de 2026 por la mañana, en un zip «Repetir»: las seis que se repetían, generadas con ChatGPT con sus prompts corregidos (los de la tortuga, el kelp, el damán y el armadillo, los terceros; los de la lombriz y la escolopendra, los segundos). PNG de 1 254 px, fondo liso, sin letras, sin suelo ni sombra. Se revisaron como las de los lotes anteriores, cada una al lado de su intento anterior y midiendo lo que decide. Valen tres, la tortuga, el damán y la escolopendra; el kelp, el armadillo y la lombriz se repiten otra vez con el prompt corregido.

| Imagen | ¿Vale? | Lo que se vio |
|---|---|---|
| `tortuga` | Sí | Una uña en cada una de las cuatro aletas, por lo que se repitió. En las de delante, en el borde de delante y lejos de la punta; en las de atrás, junto a la base, en el borde que queda hacia fuera: se apunta. En el borde del caparazón, doce placas pequeñas por lado y la de en medio junto al cuello, contadas una a una ampliadas; cinco placas en el centro y cuatro a cada lado; en la cabeza, placas grandes y, entre los ojos, el par largo de las prefrontales; dos orificios en la punta del hocico. |
| `daman` | Sí | Cuatro dedos en cada pata de delante, contados ampliada diez veces. En la de atrás de allá, que enseña su lado de dentro, la garra larga y curva delante de las dos uñas; en la de este lado, las dos uñas, una junto a otra, y detrás de la segunda un filo fino que puede ser el canto de la uña o el arranque del dedo escondido: se apunta. Sin cola; las orejas, pequeñas y redondas; el pelo, entrecano y más claro en el vientre; la mancha del lomo, pardo rojiza. |
| `escolopendra` | Sí | Casi recta, en diagonal, con la cabeza arriba a la derecha. Veintiuna patas de cada lado, contadas una a una como piezas sueltas del color de las patas y repartidas por el lado de una recta ajustada al cuerpo: veinte por lado a lo largo del cuerpo y el último par, largo y hacia atrás. Van por parejas: cada pata sale a 7 px como mucho de la de enfrente, medido a lo largo del cuerpo, cuando de una pata a la siguiente hay unos 50. Veinte segmentos con su banda y el último, oscuro, que lleva el último par: una pareja por segmento. Dos antenas; cuatro ojos a cada lado de la cabeza, en grupos de dos por dos. Las uñas del veneno no se ven: el prompt las pedía plegadas bajo la cabeza, y desde arriba quedan tapadas. La cabeza sale abombada y lisa: se apunta. |
| `kelp` | **No** | Las vejigas siguen bien: alargadas, unas dos veces más largas que anchas, cada una en la base de su lámina y unida al tallo por un rabito corto. Siete láminas alternas, con el borde dentado; pardo dorado. La línea en medio de las láminas, por la que se repitió, sale más tenue y más corta, y se pierde hacia el primer tercio. Pero las arrugas que pedía el prompt salen como una red de crestas finas por toda la lámina, y de cada vejiga salen unas líneas en abanico: ampliado, el conjunto vuelve a ser el de los nervios de una hoja, que el kelp gigante no tiene. Al tamaño de la exposición no se ve. Se repite con el prompt corregido. |
| `armadillo` | **No** | La cola, por la que se repitió, ya mide lo que la especie: por su línea media, 494 px, y de su base a la punta del hocico hay 614 en línea recta, así que es 0,80 de la cabeza y el cuerpo, las cuatro quintas partes que pedía el prompt; por el borde de arriba del cuerpo, que sube por el escudo de la cadera y baja por la cabeza (sin las orejas), 0,64. En la especie, de dos tercios a cuatro quintos. Lleva unos catorce anillos y la punta. Cuatro dedos con garra delante y cinco detrás; las orejas, de pie; el hocico, largo y estrecho. Pero entre los dos escudos hay ocho bandas, y no nueve, contadas por sus bordes de arriba ampliados cuatro veces y por los surcos de un perfil de brillo a tres alturas. En la especie se dan de ocho a once, pero lo habitual son nueve, que es lo que le da el nombre, el que lleva en la exposición. Los dos intentos anteriores, con la misma frase, tenían nueve. Se repite con el prompt corregido. |
| `lombriz` | **No** | Unas 18,5 veces más larga que gruesa (de 18,2 a 19,3 según dónde se mida el grueso), cerca de las veinte que pedía el prompt; de 122 a 132 anillos (la especie, de 120 a 170), contados por los surcos del cuerpo enderezado y por las muescas del contorno; los de la banda, ahora tan estrechos como los demás. Pero la banda va sobre siete anillos y no seis, y empieza otra vez al 18 % del largo, con unos veintidós anillos delante (de 21 a 25, según cómo se cuenten) y no 31. Los de delante salen algo más anchos que los de detrás, 13,4 px de media frente a 11,8, y por eso caben menos. Se repite con el prompt corregido. |

Lo que enseñan:

- **Una cuenta que salió puede no volver a salir.** Las nueve bandas del armadillo salieron en los dos primeros intentos con una frase de pasada, y en el tercero, con la misma frase, salieron ocho: el prompt ponía el peso en la cola. Lo que se cuenta va en una frase propia aunque ya haya salido.
- **Negar una cosa la debilita, pero lo que se pide en su lugar puede traerla de vuelta.** Decir que la lámina del kelp no tiene nervio, y por qué, la dejó en una línea tenue; pero las arrugas que se pedían salieron como una red de nervios. El cuarto prompt describe la superficie con algo que no se parece a un nervio: abultamientos sueltos.
- **Una posición dicha de una manera no mueve lo que el generador pone donde suele.** La banda de la lombriz volvió a salir al 18 % del largo, como en el primer intento, aunque el prompt pedía unos treinta anillos delante y «hacia un cuarto» del largo; delante, el generador puso los anillos que cabían, más anchos. El tercer prompt dice la posición de dos maneras y que todos los anillos son igual de estrechos.

## Las tres que faltaban: la revisión

Llegaron el 21 de diciembre de 2026 por la tarde, sueltas: las tres que se repetían otra vez, generadas con ChatGPT con sus prompts corregidos (los del kelp y el armadillo, los cuartos; el de la lombriz, el tercero). PNG de 1 254 px, fondo liso, sin letras, sin suelo ni sombra. Se revisaron como las anteriores, cada una al lado de su intento anterior y midiendo lo que decide. Valen el armadillo y la lombriz, y el kelp entra con una nota (decisión 40 de las NOTAS): con ellas, los 70 seres vivos tienen imagen.

| Imagen | ¿Vale? | Lo que se vio |
|---|---|---|
| `armadillo` | Sí | Nueve bandas entre los dos escudos, por lo que se repitió: un perfil de brillo a lo largo del lomo, a cuatro alturas, da diez surcos (de x = 672 a 894) y nueve bandas de unos 25 px, y ampliado cuatro veces se ve dónde empieza cada escudo. La cola, por su línea media, 505 px, y de su base a la punta del hocico hay 581 en línea recta: 0,87 de la cabeza y el cuerpo; por el borde de arriba del cuerpo, sin las orejas, 0,68. La recta acorta un cuerpo arqueado. En la especie, de media, de 0,67 a 0,83 (*Animal Diversity Web*; *The Mammals of Texas*: 345 mm de cola en 760 de largo total, el 45,4 %), y aquí la cola es el 46,5 % del largo entero. Cinco dedos en una pata de atrás y tres en la otra; en las de delante, tres y cuatro: lo que falta queda detrás, de perfil. Detrás de la muñeca de las dos de delante y del tobillo de una de atrás, una punta clara y pequeña, más corta que cualquier uña y por encima de la planta: no se cuenta como dedo (si lo fuera, una pata de delante tendría cinco) y se apunta. Unos diecisiete anillos en la cola (la especie, de 12 a 15): se apunta, como en los dos primeros intentos. Las orejas, de pie; el hocico, largo y estrecho; el caparazón, más dorado que gris: es color. |
| `lombriz` | Sí | Casi recta, en una curva suave, en diagonal y con la cabeza arriba a la izquierda. De 22 a 24 veces más larga que gruesa (la línea media mide 1 509 px y el grueso, de 60 a 67); de 129 a 141 anillos, según la altura del cuerpo a la que se cuenten (la especie, de 120 a 170). La banda, sobre seis anillos, por lo que se repitió: siete surcos, de s = 306 a 389 px, los mismos a tres alturas del cuerpo enderezado. Delante de ella, treinta anillos, contados uno a uno por sus surcos y mirados ampliados seis veces, por lo que también se repitió: la banda va sobre los anillos 31 a 36, y en la especie, sobre los 32 a 37. Empieza al 20 % del largo y no al cuarto que pedía el prompt, porque los anillos de delante salen algo más estrechos que los de detrás (10,3 px de media frente a 11,1); lo que la especie tiene fijo es el número del anillo, y lo que mide cada uno cambia cuando la lombriz se estira o se encoge. Los de la banda miden 13,8 px de media, y la banda, 1,4 veces el grueso: se apunta. Sin patas ni ojos. |
| `kelp` | Con una nota | Seis láminas alternas, con el borde dentado; las vejigas, unas dos veces más largas que anchas (de 1,9 a 2,0, por su contorno), cada una unida al tallo por un rabito corto; pardo dorado. La superficie, con abultamientos sueltos de un borde a otro, como pedía el prompt: la red de crestas del tercer intento y las líneas en abanico desde la vejiga ya no están. Queda, en algunas láminas, una raya fina y clara a lo largo del medio, sin relieve, que se ve ampliada dos veces o con el contraste estirado (de 11,5 a 19,1 niveles de gris por encima de lo de al lado, según el tramo, en la lámina de abajo a la izquierda) y no se ve a la mitad de tamaño, cuando la línea del segundo intento sí se veía así. Es el rastro del nervio que el kelp no tiene. Por el criterio de «Qué revisar», al pie de la letra, se repetiría; entra con esta nota, y así lo eligió el autor el 22 de diciembre, cuando se le propuso entre eso y repetirlo (decisión 40 de las NOTAS). |

Lo que enseñan:

- **Una cuenta pedida en una frase propia, de dos maneras y contada una a una, sale.** Las nueve bandas del armadillo, que el tercer intento había perdido con una frase de pasada.
- **Para cumplir una cuenta, el generador cambia antes el ancho de las piezas que su sitio.** La banda de la lombriz siguió hacia el 20 % del largo, como en los dos primeros intentos (el 18 %), pero ahora con treinta anillos delante, más estrechos. Cuando lo que importa es la cuenta, basta; la posición en el largo no se ha conseguido en tres prompts.
- **Lo que una palabra trae consigo se debilita con cada corrección, pero no se va del todo.** Cuatro prompts del kelp han ido quitando el nervio de sus láminas (una línea clara; una línea tenue y una red de nervios; una raya que solo se ve ampliada), y siempre ha quedado algo. Si hubiera que repetirlo, el paso siguiente sería no llamarlas *blades*.

## Lotes 2 a 5: los prompts

El principio de cada uno; el prompt entero, con los bloques fijos, está en el CSV. Se escribieron el 18 de diciembre de 2026 con lo que enseñaron el lote 1 y la revisión de los lotes 6 a 8: cada uno describe las manos, los pies y la cara; pide las cuentas que importan; pone un color oscuro donde el ser vivo es negro, por la regla del fondo, y aclara lo que es transparente para que se vea sobre él (las alas de la abeja, la campana de la medusa); y no lleva símiles que el generador pueda dibujar tal cual. Lo que decide si cada imagen vale, lo que dice su «Comprobar», se cotejó con una fuente antes de darlos por buenos («Qué está contrastado y qué no»).

Siete cambian el encuadre, y su «Comprobar» dice por qué: el murciélago se ve de frente y con las alas abiertas; la tortuga, la estrella, el cangrejo y la araña, desde arriba; la foca levanta la cabeza y la cola, y del kelp se dibuja un trozo, como del ginkgo una rama. En el lote 5, la ameba, la cianobacteria y la arquea son modelos; en el lote 4, la levadura también.

### Lote 2: mamíferos y un ave

Son los que se usaron; los del ratón y el ornitorrinco, los del segundo intento.

#### `raton` · Ratón doméstico (*Mus musculus*)

```text
An adult house mouse standing on all fours in exact side view, facing right: a small, slender body; a pointed snout with long, fine whiskers and a small pink nose; a dark, round, bulging eye; large, rounded, thin ears that stand up from the head; small pink hands and feet, with four fingers on each front foot and five toes on each hind foot; and a long, thin, almost hairless tail, covered with fine rings of scales and held out behind in a long, shallow curve. The tail is a little longer than the head and body together: the tail alone makes up more than half of the whole length of the mouse, from the tip of the nose to the tip of the tail. Natural mouse proportions, not a cartoon. Short, soft fur in a greyish brown on the back and the flanks, shading to a pale buff on the belly; ears, feet and tail in a pale pink.
```

Comprobar: **la cola, tan larga como la cabeza y el cuerpo juntos o algo más**, medida por su curva desde la base hasta la punta, frente a lo que va de la punta del hocico a la base de la cola; fina y con anillos de escamas; las orejas, grandes y redondas; cuatro dedos delante y cinco detrás. Que no parezca una rata (orejas más pequeñas, cola más gruesa) ni un ratón blanco de laboratorio: el del catálogo es la especie, y su color es este.

Es el segundo prompt. Con el primero, que pedía la cola «about as long as the head and body together», salió de dos tercios, y el autor pidió repetirlo («Lote 2: la revisión»). Este pide algo más, porque una proporción dicha con palabras sale de menos, y lo dice de dos maneras; si sale tal cual, sigue dentro de lo que mide la especie.

#### `murcielago` · Murciélago común (*Pipistrellus pipistrellus*)

```text
A common pipistrelle bat in flight, seen from the front, with its body upright in the centre, its head at the top looking straight ahead and both wings spread wide open to the sides: each wing is a thin, leathery membrane stretched between four very long, thin fingers, with a short free thumb ending in a small claw on the front edge of the wing, and the membrane reaches down to the ankle; a second membrane stretches between the two hind legs and encloses the tail. A small head with short, triangular ears with rounded tips, a small dark eye and a short, blunt snout. Natural proportions, not a cartoon. Fur in a warm chestnut brown on the body, paler underneath; face, ears and wing membranes in a deep, warm, dark brown, with the long finger bones standing out as fine ridges across each wing.
```

Comprobar: **las alas, una membrana entre cuatro dedos larguísimos, con el pulgar libre y su uña**; las orejas, cortas y triangulares, con la punta redonda (no las de un orejudo); sin hoja en la nariz; la membrana de la cola, entre las patas. De frente y con las alas abiertas a propósito: de perfil y plegado no se reconocería a 30 px. Es la excepción a que los animales miren a la derecha.

#### `perro` · Perro (*Canis familiaris*)

```text
An adult medium-sized, short-haired mixed-breed dog standing in exact side view, facing right, with its mouth closed: a lean, athletic body with a deep chest and a slightly tucked-up belly; a medium-length muzzle with a dark brown nose; upright, triangular ears; four toes with short blunt claws touching the ground on each foot; and a medium-length tail held low in a gentle curve. Natural proportions, not a cartoon. A short, smooth coat in a warm tan, paler cream on the throat, the chest, the belly and the inside of the legs, with a slightly darker muzzle.
```

Comprobar: que se lea «perro» y no lobo, zorro ni hiena; cuatro dedos apoyados en cada pata; la boca cerrada. Un mestizo a propósito: el perro del catálogo es la especie, no una raza. Al lado de la hiena tiene que verse por qué se parecen y en qué no: la exposición cuenta que la hiena no es de la rama del perro.

#### `foca` · Foca común (*Phoca vitulina*)

```text
An adult harbour seal resting on its belly in exact side view, facing right, with its head raised and its hind flippers lifted, so that the body forms a shallow curve: a plump, spindle-shaped body; a rounded head with a short, blunt muzzle, large dark eyes set halfway between the tip of the muzzle and the ear opening, long pale whiskers and two nostril slits at the tip of the muzzle; no external ears, just a small ear hole behind each eye; short front flippers held along the sides, each with five dark claws; and the hind flippers pointing straight backwards, held together and spread out. Natural proportions, not a cartoon. Short, sleek fur in a silvery grey, darker blue-grey on the back, covered all over with many small dark grey spots and rings. No water, no rock.
```

Comprobar: **sin orejas por fuera, solo un agujero**, que es lo que la separa de un león marino; las aletas de atrás, hacia atrás y no debajo del cuerpo; las uñas de las de delante; el pelaje, moteado. Levanta la cabeza y la cola, como hacen al descansar en la orilla, para ganar alto: estirada sería una tira, como el cocodrilo.

#### `manati` · Manatí del Caribe (*Trichechus manatus*)

```text
An adult West Indian manatee swimming level in exact side view, facing right: a large, rounded, torpedo-shaped body that narrows towards the tail; a small head with no visible neck; a broad, square muzzle with a large, fleshy upper lip covered with short, stiff bristles, and two nostrils on top of the muzzle; small eyes; no external ears; two short, flexible front flippers, each with three rounded nails at its tip; no hind legs; and a single broad, flat tail with a rounded outline, held horizontal. Natural proportions, not a cartoon. Thick, wrinkled, grey-brown skin with a few sparse fine hairs, slightly paler underneath. No water surface, no plants.
```

Comprobar: **la cola, una sola pala redonda y horizontal**, no la del delfín, con dos lóbulos y una muesca; las uñas en las aletas; sin patas traseras; el labio con cerdas. Al lado del elefante, que es su pariente, tiene que verse que no se parecen.

#### `canguro` · Canguro rojo (*Osphranter rufus*)

```text
An adult male red kangaroo standing upright at rest in exact side view, facing right, balanced on its hind feet and its tail: very long, narrow hind feet resting flat on the ground; powerful hind legs with large thighs; a long, thick, muscular tail that tapers to the tip and rests on the ground behind; short front legs held in front of the chest, each hand with five fingers ending in claws; a long head with a long muzzle and large, upright, pointed ears; and, on each side of the muzzle, a patch of very dark brown and white, with a broad white stripe that runs from the corner of the mouth towards the ear. Natural proportions, not a cartoon. Short, dense fur in a warm reddish brown on the back and the flanks, pale cream on the belly and the inside of the legs.
```

Comprobar: **las manchas oscuras y blancas del hocico y la raya blanca de la boca a la oreja**, que lo separan de los otros canguros; las patas de atrás, larguísimas, y la cola gruesa apoyada; un macho, rojizo (las hembras suelen ser gris azuladas).

#### `ornitorrinco` · Ornitorrinco (*Ornithorhynchus anatinus*)

```text
An adult platypus walking on land in exact side view, facing right: a long, low, streamlined body; a broad, flat, soft, leathery bill in a deep slate grey, with two small nostrils near its tip; small eyes and small ear openings in a groove just behind the bill, with no external ears; short legs held out to the sides; and a broad, flat tail covered with fur. Each of the four feet has five toes, and each toe ends in one claw: five claws on every foot. The front feet are broad and webbed, and, as when a platypus walks on land, the web is folded back so that the five claws stand free in front of it; the hind feet are only partly webbed and carry a small horny spur on the inside of the ankle. Natural proportions, not a cartoon. Dense, dark brown fur on the back, shading to a warm light brown on the belly. No water.
```

Comprobar: **cinco dedos en cada pata, cada uno con su uña**; el pico, blando y gris oscuro, no el pico duro y amarillo de un pato; la membrana de las patas de delante, recogida y con las uñas libres, como al andar por tierra; la cola, ancha, plana y con pelo; sin orejas por fuera. El espolón es de los machos: si sale, es un macho y vale.

Es el segundo prompt. Con el primero salieron seis dedos en una pata de delante, y el autor pidió repetirlo («Lote 2: la revisión»). Este dice la cuenta en una frase propia y de dos maneras, dedos y uñas, y pide la membrana como la lleva al andar por tierra: el primero la pedía más allá de las uñas, que es como la lleva al nadar.

#### `avestruz` · Avestruz (*Struthio camelus*)

```text
An adult female ostrich standing in exact side view, facing right: a large, rounded body; a very long, thin neck with almost no feathers; a small head with a large eye framed by long dark eyelashes and a short, broad, flat beak; small wings with soft, loose plumes folded against the body; and very long, strong, bare legs, each ending in a foot with only two toes: a large inner toe with a thick, blunt nail and a much smaller outer toe. Natural proportions, not a cartoon. Soft, loose body plumage in a greyish brown, with paler, whitish-grey plumes at the tips of the wings and the tail; neck, head and legs in a pale pinkish grey.
```

Comprobar: **dos dedos en cada pata**, uno mucho mayor y con uña: es la única ave con dos; el cuello, largo y casi sin plumas; una hembra, parda grisácea, porque el macho es negro y blanco y el negro no puede ir sobre el fondo. Al lado de la gallina, la otra rama de las aves.

### Lote 3: vertebrados de agua y animales de mar

Son los que se usaron; el del atún, el del segundo intento, que valió el 20 de diciembre, y el de la tortuga, el del tercero, que valió el 21.

#### `tortuga` · Tortuga verde (*Chelonia mydas*)

```text
An adult green sea turtle seen from directly above, swimming, with its head pointing to the right and its four flippers spread: a smooth, flattened, heart-shaped shell with no ridge, covered with large, smooth plates that do not overlap, five along the middle and four on each side of them; two long, flat, curved front flippers; two short, rounded hind flippers; and a small, rounded head with a short, blunt snout. Every flipper, front and hind, has a single small claw on its front edge, so there are four claws in all, one on each flipper: on each front flipper the claw sits partway along the front edge, well short of the tip, and on each hind flipper it sits on the front edge as well. All round the edge of the shell runs a row of small, narrow plates, twelve on each side and one more in the middle just behind the neck, so that the large plates on each side stop short of the edge. The top of the head is covered with a few large plates: between the eyes lies a single pair of long, narrow plates, side by side, and at the tip of the snout there are two small nostrils. Natural proportions, not a cartoon. Shell in an olive brown, mottled and streaked with dark brown and a little yellow ochre; head and flippers in a warm olive brown, each scale edged with a thin pale yellow line. No water surface, no sand.
```

Comprobar: **aletas y no patas**, que no sea una tortuga de tierra; **una uña en cada una de las cuatro aletas, también en las de atrás, en su borde de delante y no en la punta**; cinco placas en el centro del caparazón y cuatro a cada lado; **en el borde, una fila de placas pequeñas, doce por lado y una en medio junto al cuello**; **en la cabeza, pocas placas grandes y, entre los ojos, un solo par de placas largas**; dos orificios en la punta del hocico; la cabeza, pequeña y de hocico corto. Vista desde arriba a propósito: de perfil sería una tira y no se vería el caparazón.

Es el tercer prompt. El primero no nombraba las placas del borde ni las de la cabeza, y salió sin las del borde y con la cabeza cubierta de placas pequeñas en panal («Lote 3: la revisión»). El segundo las describía, de dos maneras cada una, y salieron; pero solo pedía la uña de las aletas de delante, y salió en la punta, y las de atrás, sin la suya, que ya faltaba en el primero («Las doce que se repiten: la revisión»). Este pide las cuatro, dice cuántas son en una frase propia y dónde va cada una.

#### `rana` · Rana común (*Pelophylax perezi*)

```text
An adult Perez's frog sitting in exact side view, facing right, on its folded hind legs with its front legs straight: smooth, moist skin; a pointed snout; a large, bulging golden eye with a horizontal dark pupil; behind the eye, a round, flat eardrum; a raised pale ridge of skin along each side of the back; slender front legs, each hand with four free fingers without webbing; and long, powerful hind legs folded under the body, each foot with five long toes joined by webbing almost to their tips. Natural proportions, not a cartoon. Green back, shading to olive brown on the flanks, with scattered dark olive-brown spots, darker bars across the hind legs and a whitish belly.
```

Comprobar: **cuatro dedos delante, sin membrana, y cinco detrás, unidos por ella**; el tímpano detrás del ojo; la pupila, horizontal; la piel, lisa: que no parezca un sapo.

#### `celacanto` · Celacanto (*Latimeria chalumnae*)

```text
An adult coelacanth swimming level in exact side view, facing right: a large, heavy, deep-bodied fish covered with large, thick, rough scales; a big head with a large eye and a wide mouth; a tall, fan-shaped first dorsal fin with stiff rays in the middle of the back; behind it, a second dorsal fin and, below the body, an anal fin, both set on fleshy, scaly lobes; a pair of pectoral fins behind the head and a pair of pelvic fins on the belly, all four set on thick, fleshy, scaly stalks; and a broad, symmetrical tail with an upper and a lower lobe and, between them, a small extra lobe that sticks out from the middle, so that the tail ends in three points. Natural proportions, not a cartoon. Deep metallic blue all over, with many irregular white spots scattered over the head and the body.
```

Comprobar: **las aletas sobre un pie de carne con escamas y la cola de tres puntas**: es lo que la exposición cuenta de él, que es más pariente de una rana que de un atún; azul con manchas blancas. Que no parezca un mero.

#### `atun` · Atún rojo (*Thunnus thynnus*)

```text
An adult Atlantic bluefin tuna swimming level in exact side view, facing right, with its mouth closed: a large, torpedo-shaped body, deepest in the middle and tapering to a very slender tail stalk; a long, pointed head with a small eye; two dorsal fins with a narrow gap between them, the second taller than the first; short pectoral fins that do not reach the gap between the dorsal fins; behind the second dorsal fin and behind the anal fin, a row of eight small yellow finlets edged with black, above and below; three keels on each side of the tail stalk; and a tall, crescent-shaped tail fin. The first dorsal fin is spiny and highest at its front end: its front spines are much taller than the ones behind them, so that its upper edge curves inwards, dropping steeply at first and then gently towards the back. Natural proportions, not a cartoon. Deep metallic blue on the back, silvery white on the lower flanks and the belly, with rows of faint pale dots on the lower flanks; first dorsal fin yellowish, second dorsal fin reddish brown, anal fin dusky yellow.
```

Comprobar: **las pínnulas amarillas en fila**, arriba y abajo; **la primera dorsal, más alta delante y con el borde hundido**, y un hueco estrecho entre las dos dorsales; la cola en media luna; las aletas pectorales, cortas; la boca cerrada. Mide unas cuatro veces más de largo que de alto: en su cuadro será una tira, es lo esperado.

Es el segundo prompt. El primero no decía la forma de la primera dorsal, y salió baja delante y más alta en medio («Lote 3: la revisión»). Este la dice de tres maneras: más alta delante, las espinas de delante mucho más altas que las de detrás y el borde hundido. Pide además el borde negro de las pínnulas, que el primero pedía gris oscuro y no salió, y la aleta anal amarillo oscuro, que salió plateada.

#### `estrella` · Estrella de mar común (*Asterias rubens*)

```text
An adult common starfish seen from directly above: a small central disc and five tapering arms, broad at the base and slightly turned up at the tips, all about the same length; the upper surface rough with small, blunt, pale spines, with a row of them along the middle of each arm. Natural proportions, not a cartoon. Warm orange, with the spines in pale cream and a slight violet tinge towards the tips of the arms. No sand, no rock, no water surface.
```

Comprobar: **cinco brazos iguales**; la fila de espinas del centro de cada brazo; naranja, que es su color más común. Desde arriba, que es como se reconoce: de lado sería una raya.

#### `pulpo` · Pulpo común (*Octopus vulgaris*)

```text
An adult common octopus seen from the side, its body facing right, hovering in place: a rounded, baggy body behind the eyes, about as large as the head; two large eyes on top of the head; and exactly eight thick arms of about the same length, curling loosely downwards and outwards around the body, each with two rows of round suckers along its underside, the suckers showing on the arms whose tips curl up. No fins, no shell. Natural proportions, not a cartoon. Warty, mottled skin in reddish brown and ochre, paler on the suckers.
```

Comprobar: **ocho brazos**, ni más ni menos; dos filas de ventosas en cada uno; sin aletas, que no sea un calamar; la piel, con verrugas.

#### `caracol` · Caracol de jardín (*Cornu aspersum*)

```text
An adult garden snail crawling in exact side view, facing right, with its body stretched out of the shell: a soft, moist body with wrinkled skin; on the head, two pairs of tentacles: an upper pair, long, with a small dark eye at the tip of each, and a lower pair, short; a rounded shell with four to five whorls, carried on the back, and a thick, whitish, turned-back lip around its opening. Natural proportions, not a cartoon. Shell in golden brown with irregular, broken dark brown bands and fine yellowish flecks; body in brownish grey, paler along the edge of the foot.
```

Comprobar: **dos pares de tentáculos, con los ojos en la punta de los de arriba**; la concha, parda, con bandas rotas y motas amarillas; el borde blanco y vuelto de la abertura. Que no parezca un caracol de mar.

#### `medusa` · Medusa luna (*Aurelia aurita*)

```text
A single adult moon jellyfish seen from the side and slightly from above, drifting: a wide, smooth, flattened, saucer-shaped bell, translucent milky white with a faint pale blue sheen; through the top of the bell, four horseshoe-shaped rings in pale violet, arranged in a cross around the centre; a fringe of many short, very fine tentacles all round the edge of the bell; and four short, frilly arms hanging down from the centre underneath, a little shorter than half the width of the bell. Natural proportions, not a cartoon. Bell translucent milky white, the four rings in pale violet, tentacles and arms in translucent white. No water surface.
```

Comprobar: **los cuatro anillos violetas en forma de herradura**, que dicen qué medusa es; el borde con tentáculos cortos y finos; los cuatro brazos de la boca, más cortos que el radio de la campana; que se vea sobre el fondo: transparente del todo, no se vería.

### Lote 4: artrópodos, una esponja, un hongo y una planta

Son los que se usaron; los de la araña y la levadura, los del segundo intento, que valieron el 20 de diciembre.

#### `abeja` · Abeja de la miel (*Apis mellifera*)

```text
A worker honey bee standing in exact side view, facing right: a head with a large compound eye, two elbowed antennae and short mouthparts; a rounded thorax covered with dense, fluffy hair; two pairs of wings held flat over the back, the front pair larger than the hind pair; six legs, three on each side, each hind leg with a flattened, slightly widened segment carrying a small ball of yellow pollen; and an oval abdomen with a pointed tip, marked with alternating bands of amber and dark brown. Natural proportions, not a cartoon. Thorax hair in a golden tan; wings translucent and slightly milky, with fine brown veins and a faint iridescent sheen, so that they show against the background; legs in dark brown.
```

Comprobar: **seis patas, cuatro alas y dos antenas acodadas**; el abdomen con bandas; el polen en la pata de atrás. Que no parezca una avispa (más peluda, menos cintura) ni una mosca (dos alas).

#### `cangrejo` · Cangrejo verde (*Carcinus maenas*)

```text
An adult European green shore crab seen from directly above, with its front facing right: a broad, smooth shell, wider than it is long, with five sharp teeth along each side of its front edge, behind the eyes, and three rounded lobes on the front edge between the two eyes; two eyes on short stalks; two strong claws of about equal size held in front; and four pairs of slender, pointed walking legs spread out to the sides. Natural proportions, not a cartoon. Shell and legs in a dark olive green mottled with yellowish green, the tips of the claws in brown. No sand, no rock, no water surface.
```

Comprobar: **cinco dientes a cada lado del borde y tres lóbulos entre los ojos**; diez patas: dos pinzas y cuatro pares para andar; verde. Desde arriba a propósito: es como se ven los dientes y se cuentan las patas. Al lado de la araña tiene que verse que él tiene diez patas y ella ocho.

#### `arana` · Araña de jardín (*Araneus diadematus*)

```text
An adult female European garden spider seen from directly above, with its head facing right: a small, flattened front body section, to which all the legs are attached, and behind it a large, round, swollen abdomen; exactly eight long, slightly hairy legs, four on each side, each banded in pale and dark brown, the two front pairs reaching forwards and the two back pairs backwards; on top of the abdomen, a pattern of white spots and short white streaks that together form a cross. At the front of the head there are eight small, dark, shiny eyes, eight in all: four in the middle, close together in two pairs, one pair behind the other, and two on each side, at the very edge of the head, touching each other and well apart from the middle four. Natural proportions, not a cartoon. Body in a warm orange-brown with darker brown mottling; the cross in bright white. No web.
```

Comprobar: **ocho patas**, ni más ni menos; **ocho ojos: cuatro juntos en el centro, en dos pares, y dos a cada lado, en el borde de la cabeza**; la cruz blanca del abdomen; el abdomen, grande y redondo; sin tela. Desde arriba a propósito: de perfil, la cruz no se ve.

Es el segundo prompt. El primero no nombraba los ojos, y salió con cuatro, en una fila («Lote 4: la revisión»). Este dice la cuenta en una frase propia y de dos maneras (ocho; cuatro en el centro y dos a cada lado) y dónde va cada uno, que es lo que se ve desde arriba.

#### `esponja` · Esponja de baño (*Spongia officinalis*)

```text
A single living bath sponge seen from the side: a rounded, lumpy, massive body, a little wider than it is tall, with a surface covered all over with tiny, evenly spaced conical bumps; on the top, a few large, round openings, each about a tenth as wide as the sponge, with a thin raised rim. Natural proportions, not a cartoon. Outer surface in a deep slate grey with a warm brown tint, paler and browner on the lower sides; inside the openings, a pale tan. No rock, no water surface.
```

Comprobar: **los agujeros grandes de arriba y la superficie con granitos**; oscura por fuera, como la viva, y no amarilla como la que se vende, que es su esqueleto. Que no parezca una piedra ni un coral.

#### `levadura` · Levadura de panadería (*Saccharomyces cerevisiae*)

```text
A scientific model of a single cell of baker's yeast, drawn as a clean illustration: a smooth, oval cell, slightly longer than it is wide, with a smaller round bud, about half its size, growing from one end and joined to it by a narrow neck; on the surface of the larger cell, three small, round, raised rings, the scars left by earlier buds, all of them at the two ends of the cell: two side by side at the far end, opposite the bud, and one at the end where the bud grows, just beside its neck. Natural proportions for this microbe, not a cartoon. Cell wall in a soft creamy ivory with a pearly sheen; the bud slightly paler.
```

Comprobar: **una sola célula con su yema**, unidas por un cuello; **las cicatrices de las yemas anteriores, en los extremos de la célula**: dos en el del otro lado y una junto al cuello. Es un modelo: no se ve a simple vista.

Es el segundo prompt. El primero no decía dónde van las cicatrices, y salieron repartidas por los lados («Lote 4: la revisión»). Este las pone en los dos extremos, que es de donde salen las yemas en una célula diploide, como las de la levadura de panadería (Chant y Pringle, 1995), y dice cuántas van en cada uno.

#### `helecho` · Helecho común (*Pteridium aquilinum*)

```text
A single whole frond of bracken fern standing upright, seen from the side and slightly from above: a tall, straight, smooth stalk, shown whole down to its lower end, carrying a broad, triangular blade held almost level; the blade is divided into side branches that alternate along the stalk and get shorter towards the tip; each branch is divided again into small leaflets, and each leaflet into narrow, rounded lobes, so that the blade is finely cut three times over. Natural proportions, not a cartoon. Bright fresh green blade, slightly darker on the upper surface, and a pale green to straw-coloured stalk. No ground, no roots, no flowers, no seeds.
```

Comprobar: **la hoja, triangular y dividida tres veces**; un solo tallo; sin flores ni semillas. A 30 px tiene que decir «helecho» y no «palmera».

### Lote 5: algas y microbios

Son los que se usaron; el del kelp, el del cuarto intento, que entró con una nota el 21 de diciembre.

#### `musgo` · Musgo (*Bryophyta*)

```text
A small cushion of moss seen from the side: many tiny, upright, leafy stems packed closely together into a low, rounded cushion, each stem densely covered with very small, narrow, pointed leaves arranged in spirals; from the top of the cushion rise several very thin, reddish-brown stalks, each about three times as tall as the cushion, carrying at its tip a small oval capsule that leans to one side, with a pointed cap on top. Natural proportions, not a cartoon. Leaves in a bright, fresh green with yellow-green tips; stalks in reddish brown; capsules in golden brown. No soil, no stones.
```

Comprobar: **las cápsulas en lo alto de tallitos finos**; las hojas, diminutas. Al lado del licopodio no tienen que parecerse: el musgo lleva cápsulas pardas y el licopodio, conos amarillos. La exposición cuenta que el licopodio parece un musgo y no lo es.

#### `algaroja` · Alga roja (*Pyropia*)

```text
A single blade of a living red seaweed of the genus Pyropia, seen from the side as if floating upright: a very thin, broad, translucent sheet, longer than it is wide, with an oval outline and a gently ruffled, wavy edge, with no veins, no midrib and no stalk, attached at the bottom by a tiny disc-shaped holdfast; where the sheet folds over itself it shows lighter and darker tones. Natural proportions, not a cartoon. Translucent rose pink to purplish red, darker and more purple towards the base and paler at the edges. Fresh and alive, not dried. No rock, no water surface.
```

Comprobar: **una lámina fina y translúcida, rosa o rojo violácea**; sin tallos ni nervios; viva, no la hoja seca y casi negra del sushi. Al lado de la lechuga de mar se parecen de forma y no de color, que es lo que los separa.

#### `kelp` · Kelp gigante (*Macrocystis pyrifera*)

```text
A short section of a frond of giant kelp, seen from the side as if floating upright: a long, thin, flexible, rounded stem, slightly wavy, from which long, narrow, flat blades grow at intervals, alternately on either side. Each blade is a thin, flat sheet with finely toothed edges, and its surface is uneven all over, with small, irregular, rounded bumps and shallow hollows scattered at random, the same in the middle as near the edges and the same near the bladder as near the tip. Unlike the leaf of a plant, a kelp blade has no midrib and no veins: nothing runs along its middle, nothing fans out from its base and nothing branches across it, only the scattered bumps. Each blade is joined to the stem by a single gas-filled bladder at its base, set in line with the blade: an elongated, oval bladder, clearly longer than it is wide, about twice as long as it is wide, joined to the stem by a very short, thin stalk at one end, with the blade growing from its other end, as wide as the bladder where it starts and widening from there. Natural proportions, not a cartoon. Translucent golden brown to olive brown, the bladders slightly lighter and glossy. No holdfast, no rock, no water surface.
```

Comprobar: **un globo de gas en la base de cada lámina, alargado y no redondo**; **las láminas, sin nervio ni líneas: ni una en medio, ni en abanico desde la vejiga, ni una red como la de los nervios de una hoja**, con abultamientos repartidos por igual de un borde a otro; pardo dorado y no verde, porque el kelp no es una planta, y eso cuenta la exposición. Es un trozo de una fronda, como del ginkgo una rama: entero mide decenas de metros.

Es el cuarto prompt. El primero pedía las vejigas redondas, y salieron bolas; las del kelp gigante tienen forma de pera, que es lo que quiere decir *pyrifera* («Lote 5: la revisión»). El segundo las pedía alargadas de tres maneras, y salieron; pero describir la superficie de las láminas de un borde a otro no quitó la línea en medio, como el nervio de una hoja, que ya tenía el primero («Las doce que se repiten: la revisión»). El tercero decía que no la tiene y por qué, y la línea salió más tenue y más corta; pero las arrugas que pedía salieron como una red de crestas, con unas líneas en abanico desde cada vejiga, y el conjunto vuelve a ser el de los nervios de una hoja («Las seis que se repiten: la revisión»). Este no pide arrugas sino abultamientos sueltos, y dice que nada sale de la base de la lámina. Con él se fue la red de nervios, pero en algunas láminas queda una raya fina a lo largo del medio, que solo se ve ampliada: entra con una nota («Las tres que faltaban: la revisión»).

#### `ameba` · Ameba (*Amoeba proteus*)

```text
A scientific model of a single Amoeba proteus, as seen through a microscope but drawn as a clean illustration, seen from above: one irregular, flowing cell with several blunt, rounded extensions of different lengths reaching out in different directions, one of them clearly larger than the others, and a few low ridges along its surface; at the rear end, a small, wrinkled, knobbly cluster; inside, a granular cytoplasm full of tiny grains, one flat, disc-shaped nucleus about a tenth as wide as the cell is long, one clear, round bubble near the edge and a few small round food bubbles. Natural proportions for this microbe, not a cartoon. Translucent, pale greyish-white cell with a faint bluish tint, the grains in pale amber and the nucleus in a slightly darker grey-blue.
```

Comprobar: **los seudópodos romos, uno mayor que los demás**; un núcleo en forma de disco, de una décima del largo de la célula; la vacuola contráctil, la burbuja clara; granulosa por dentro. Es un modelo: mide medio milímetro, apenas se ve a simple vista.

#### `ciano` · Espirulina (*Arthrospira platensis*)

```text
A scientific model of a single filament of the cyanobacterium Arthrospira platensis, as seen through a microscope but drawn as a clean illustration: a long, slender filament made of many short, cylindrical cells joined end to end in a single row, with the boundaries between them showing as fine rings along the filament, coiled into a loose, open, left-handed spiral of several turns; both ends blunt and rounded. Natural proportions for this microbe, not a cartoon. Bright blue-green, slightly translucent, with fine darker rings where the cells meet.
```

Comprobar: **un filamento de células en fila, enrollado en una espiral abierta**; verde azulado. Es un modelo: el filamento tiene unas diez micras de grosor.

#### `arquea` · Arquea de las salinas (*Halobacterium salinarum*)

```text
A scientific model of a single cell of the salt-loving archaeon Halobacterium salinarum, drawn as a clean illustration: a smooth, slender, rod-shaped cell with rounded ends, several times as long as it is wide, slightly flattened and gently curved; from one end, a bundle of five to ten very thin, wavy filaments twisted together into a single spiral tail; inside, seen through the slightly translucent cell wall, a few small, pale, spindle-shaped gas bubbles. Natural proportions for this microbe, not a cartoon. Cell in a warm salmon pink to red; the filaments in pale pink; the gas bubbles in pale pinkish white.
```

Comprobar: **un bastón con un manojo de flagelos en un extremo**; rojo o rosa, el color que da a las salinas; las vesículas de gas. Al lado de la E. coli heredada tiene que verse que es otra: ella lleva los flagelos repartidos por todo el cuerpo. Es un modelo: mide unas micras.

## Lotes 6 a 8: los prompts

El principio de cada uno; el prompt entero, con los bloques fijos, está en el CSV. Se escribieron con lo que enseñó el lote 1: cada uno describe las manos, los pies y la cara, pide las cuentas que importan (dedos, patas, aletas, agujeros) y pone un color oscuro donde el animal es negro (la salamandra, la bigotera del halcón, el babero del gorrión), por la regla del fondo. Tres cambian el encuadre, y su «Comprobar» dice por qué: la culebra va enroscada, la escolopendra se ve desde arriba y del ginkgo se dibuja una rama.

Se escribieron de memoria el 17 de diciembre de 2026 y el 18, antes de generarlos, se cotejó con una fuente lo que decide si cada imagen vale («Qué está contrastado y qué no»). Cambiaron trece:

- **Dos datos estaban mal.** El coral rojo no crece en un plano, como un abanico, sino que se ramifica hacia todos lados (FAO). El gorila no tiene el hocico poco saliente: sus mandíbulas sobresalen; además, su silla plateada llega a la grupa y a los muslos, y no lleva el gorro rojizo que pedía el prompt, que ninguna fuente leída describe.
- **Tres se precisaron.** Posado, al halcón peregrino la punta de las alas le llega al final de la cola, no casi; las manchas de la tuátara son blancas, y su cresta va por el cuello y el lomo, con una fila de placas en la cola; las aletas de delante del pez pulmonado son más largas que las de atrás.
- **Ocho llevaban un símil que el generador podría dibujar tal cual**, como enseñó «Órdenes de magnitud»: las patas del águila «como pantalones», la ascidia «como un jarrón», el anfioxo «como una lanza», la lombriz con una banda «como una silla de montar», la colmenilla «como un panal» (que además saldría regular), los conos del licopodio «como un tenedor», la lechuga de mar «como una hoja de lechuga» (y decía que tiene «dos células de grosor», que podría dibujar las células) y la hoja del ginkgo «como un abanico abierto». Al coral también se le quitó el suyo: sus pólipos ya no son «como una flor». La ascidia cambió además de color, al que da la fuente.

El 20 de diciembre, antes de generar el lote 8, se repasaron sus prompts con lo que enseñaron los lotes 6 y 7 («Lote 6: la revisión» y «Lote 7: la revisión»), y cambiaron cinco:

- **Lo que lleva una cuenta, con su cuenta.** La lombriz no decía cuántos anillos tiene (de 120 a 170) ni sobre cuántos va el clitelo (seis), y la escolopendra no nombraba los ojos, cuatro a cada lado de la cabeza. Ahora van en una frase propia y de dos maneras, y la escolopendra dice además cuántas patas lleva a cada lado.
- **Una proporción, dicha.** La lombriz, unas veinte veces más larga que gruesa, y el nematodo, unas dieciocho: en lo alto de lo que miden las especies, como se hizo con las colas del ratón y del armadillo.
- **Una cuenta estaba mal.** El ginkgo pedía de cuatro a seis hojas en cada grupo, y son de tres a cinco.
- **Lo que se ve y no se nombraba.** La vulva del nematodo, en medio del vientre, con los huevos a los dos lados; el rabito de cada cono del licopodio, y que el clitelo de la lombriz cubre el lomo y los costados y no el vientre, la forma de silla de su familia, dicha sin el símil que se quitó el 18.

### Lote 6: mamíferos y aves

Son los que se usaron; el del gorila, el del segundo intento, que valió el 20 de diciembre, el del damán, el del tercero, que valió el 21, y el del armadillo, el del cuarto, que valió ese mismo día.

#### `gorila` · Gorila occidental (*Gorilla gorilla*)

```text
An adult male western gorilla walking on all fours in exact side view, facing right, in the knuckle-walking posture: a massive chest and shoulders, long straight arms with the hands folded so that the knuckles rest on the ground, shorter bent legs, a back that slopes down from the high shoulders to the hips, and no tail. Each foot rests flat on the ground and is shaped like a hand, with four toes and a big toe that sticks out from the inner side of the foot like a thumb, with a wide gap between the big toe and the other four. We see the gorilla's left side, so the two feet look different. The far foot, the right one, partly behind the near leg, shows us its inner side: its big toe points towards us and forwards, wide apart from the other four toes. The near foot, the left one, shows us its outer side: we see its four toes from the side, and its big toe is on the far side of that foot, hidden behind it. The big toe is always on the inner side of each foot, the side towards the other foot. A large head carried low in front of the shoulders, so that no neck shows, with the top of the skull rising into a tall, rounded peak towards the back; a heavy, straight brow ridge; a broad, flat nose with large flared nostrils; below the nose, a broad, heavy muzzle with massive jaws that juts forward; and small ears set close to the head. Natural gorilla proportions, not a cartoon. Coat in a deep warm grey-brown with clearly lighter highlights on the shoulders and arms, and a broad silver-grey saddle across the lower back that extends onto the rump and the thighs; bare face, hands and feet in dark slate grey.
```

Comprobar: la cabeza, alta y en pico por detrás, y la silla plateada, que en el gorila occidental llega a la grupa y a los muslos (un macho adulto); los nudillos en el suelo; **el dedo gordo del pie, separado como un pulgar y en el lado de dentro de cada pie: se ve en el pie de allá y queda escondido en el de este lado**; la nariz, ancha y plana, con las ventanas grandes, y debajo el hocico, que sobresale; sin cuello a la vista; sin cola. Al lado del chimpancé tiene que verse que es otro: más macizo, con la cabeza en pico y las orejas pequeñas.

Es el segundo prompt. Con el primero, el dedo gordo salió en fila con los otros, como el de una persona, y en los dos pies del lado que se ve («Lote 6: la revisión»). Este pide la separación grande, como el del chimpancé, y dice en qué lado de cada pie va y qué se ve de cada uno.

#### `hiena` · Hiena manchada (*Crocuta crocuta*)

```text
An adult spotted hyena standing in exact side view, facing right, with its mouth closed: a back that slopes down from high, powerful shoulders to lower hindquarters; a thick neck; a large, broad head with a short, blunt, dark muzzle and strong jaws; round ears; four toes on each foot, with short blunt claws; and a short tail with a bushy dark tip. Natural proportions, not a cartoon. Short, coarse, sandy yellow-grey coat covered with irregular round dark brown spots on the body and the legs, a darker brown muzzle and lighter fur on the throat.
```

Comprobar: **las orejas, redondas** (las de la hiena rayada son puntiagudas); manchas y no rayas; el lomo, más bajo detrás que delante; cuatro dedos en cada pata; la boca cerrada. Que no parezca un perro ni un lobo.

#### `vaca` · Vaca (*Bos taurus*)

```text
An adult domestic cow standing in exact side view, facing right: a large, deep, rectangular body with a straight back and prominent hip bones; a long head with a broad muzzle, large eyes and ears that stick out to the sides; short horns that curve outwards and upwards; an udder with four teats between the hind legs; slim legs, each ending in a cloven hoof of two toes; and a long thin tail with a tuft of hair at the end, hanging down to the hocks. Natural proportions, not a cartoon. A smooth, uniform reddish-brown coat, a pale pinkish muzzle and greyish horns with darker tips.
```

Comprobar: **pezuñas partidas en dos**; la ubre (una vaca, no un toro); cuernos cortos; la cola con su borla. De un solo color: una frisona en blanco y negro rompería la regla de que nada sea tan oscuro como el fondo.

#### `daman` · Damán roquero (*Procavia capensis*)

```text
An adult rock hyrax standing on all fours in exact side view, facing right: a compact, rounded, stocky body with no visible tail; short legs; a short, rounded head with a blunt snout, a dark eye and small rounded ears that barely stand out from the fur; and rubbery dark soles. Each front foot has exactly four toes, four and never five, each ending in a short, flat, rounded nail like a tiny hoof. Each hind foot has exactly three toes, three in all: two of them end in short, flat, rounded nails like tiny hooves, and the inner one, on the side towards the other hind foot, ends instead in a long, curved claw. The two hind feet look different. The far hind foot shows us its inner side: in front we see its long, curved claw, clearly visible, with its two nailed toes behind it. The near hind foot shows us its outer side: we see only its two nailed toes, two small hooves side by side, and its clawed inner toe is hidden behind them. Natural proportions, not a cartoon. Dense, coarse fur in a grizzled grey-brown, paler buff on the throat and belly, with a small patch of darker brown hair in the middle of the back.
```

Comprobar: **sin cola**; las orejas, pequeñas y redondas (que no parezca un conejo); **cuatro dedos en cada pata de delante, nunca cinco, y tres en cada una de atrás**, con uñas planas como pezuñas, **salvo el dedo de dentro de cada pata de atrás, que lleva una garra larga y curva: se ve en la pata de allá, y en la de este lado solo se ven las dos uñas**; el cuerpo, compacto. Tiene que parecer lo que es, un animal que pasa por roedor sin serlo.

Es el tercer prompt. Con el primero, los tres dedos de cada pata de atrás salieron con uñas cortas, como los de delante, sin la garra del de dentro («Lote 6: la revisión»). Con el segundo, la garra salió en la pata de allá, pero la de este lado enseñaba tres uñas, y una pata de delante, cinco dedos («Las doce que se repiten: la revisión»): las cuentas iban de pasada, en una enumeración. Este dice cada una en una frase propia y de dos maneras, y qué se ve de cada pata de atrás.

#### `armadillo` · Armadillo de nueve bandas (*Dasypus novemcinctus*)

```text
An adult nine-banded armadillo walking in exact side view, facing right: a body covered by a bony shell made of a rounded shield over the shoulders, a rounded shield over the hips, and between them a row of narrow, movable bands that run across the back from side to side. There are exactly nine bands, nine in all, not eight and not ten: counting from the hip shield to the shoulder shield, one, two, three, four, five, six, seven, eight, nine, all about the same width; they are what gives the animal its name. A small head with a long, narrow, pointed snout and an armoured plate on top; tall, upright, oval ears; short legs with strong claws, four toes on each front foot and five on each hind foot; and a long, tapering tail covered with rings of bony plates, about fourteen rings from its base to its tip. The tail is long, but clearly shorter than the head and body together: measured along its curve, from where it leaves the shell to its tip, it is about four fifths of the straight distance from that point to the tip of the snout; put another way, the tail makes up a little less than half of the whole length of the animal, and the head and body a little more than half. Natural proportions, not a cartoon. Shell in a warm greyish tan with paler yellowish edges to the bands and plates, and sparse pale hairs on the pinkish-grey skin between them.
```

Comprobar: **nueve bandas** entre los dos escudos, ni ocho ni diez; **la cola, algo más corta que la cabeza y el cuerpo: unas cuatro quintas partes, medida por su curva** (en la especie, de dos tercios a cuatro quintos), y anillada; el hocico, largo y estrecho; las orejas, de pie. Que no se enrolle en una bola: eso lo hace otro armadillo, y este no puede.

Es el cuarto prompt. El primero solo decía que la cola es larga, y salió de la mitad de la cabeza y el cuerpo («Lote 6: la revisión»). El segundo la pedía casi tan larga como ellos, algo más de lo que mide la especie para que no volviera a salir corta, y salió así: 0,95 («Las doce que se repiten: la revisión»), más de lo que mide la especie. El tercero pedía lo que mide la especie, sin exagerar, de dos maneras, y salió: 0,80. Pero salieron ocho bandas y no nueve, cuando los dos primeros, con la misma frase, las tenían («Las seis que se repiten: la revisión»). Este deja la cola como estaba y dice las bandas en una frase propia y de dos maneras: cuántas son y contadas una a una. Con él salieron las nueve, y la cola siguió en lo que mide la especie («Las tres que faltaban: la revisión»).

#### `gorrion` · Gorrión común (*Passer domesticus*)

```text
An adult male house sparrow standing in exact side view, facing right: a small, plump body, a rounded head and a short, thick, cone-shaped beak; a grey crown, a broad chestnut-brown band that runs from behind the eye down the side of the neck, pale grey cheeks, and a very dark brown bib on the throat and upper breast; back and wings in warm brown streaked with darker brown and buff, with a single narrow white bar across each wing; plain pale grey underparts; a medium-length, square-ended brown tail; and two thin pinkish-brown legs, each with three toes pointing forwards and one backwards. Natural proportions, not a cartoon.
```

Comprobar: un macho (el babero oscuro y la banda castaña); el pico, corto y cónico; tres dedos hacia delante y uno hacia atrás; sin rama ni suelo.

#### `halcon` · Halcón peregrino (*Falco peregrinus*)

```text
An adult peregrine falcon standing upright in exact side view, facing right: a compact, powerful body; a rounded head with a short hooked beak that has a small tooth-like notch on the cutting edge of the upper bill, a yellow fleshy patch at the base of the beak and a yellow ring around the large dark eye; long, pointed wings folded along the body with their tips reaching the end of the tail; a medium-length tail; and strong yellow feet, each with three long toes pointing forwards and one backwards, ending in dark curved claws. Natural proportions, not a cartoon. Dark slate-grey hood over the head and the nape, and a broad dark slate-grey stripe that drops straight down from below the eye, standing out against the white of the rest of the cheek and of the throat; blue-grey back and wings; pale cream underparts finely barred with grey.
```

Comprobar: **la bigotera** oscura bajo el ojo; las alas, largas y en punta, con la punta al final de la cola; patas y cera amarillas; la cabeza, pequeña. Al lado del águila tiene que verse que es otra ave: más pequeña de cabeza y de pico.

#### `aguila` · Águila real (*Aquila chrysaetos*)

```text
An adult golden eagle standing upright in exact side view, facing right: a large, heavy body; a strong head with a deep, hooked beak, grey with a darker tip and a yellow fleshy patch at its base, and a fierce brow over the eye; broad, long wings folded along the body; legs covered with feathers all the way down to the toes; and big yellow feet, each with three toes pointing forwards and one backwards, ending in long, dark curved talons. Natural proportions, not a cartoon. Deep chocolate-brown plumage with lighter brown edges on the wing feathers, and golden-buff feathers on the back of the head and the nape.
```

Comprobar: **las patas, emplumadas hasta los dedos**, que es lo que distingue a un águila de este género; la nuca dorada; el pico, grande y ganchudo, con la base amarilla. Que no parezca un halcón ni un buitre.

### Lote 7: reptiles, anfibios, peces y animales de mar

Son los que se usaron; los de la ascidia, el anfioxo y el coral, los del segundo intento, que valieron el 20 de diciembre.

#### `tuatara` · Tuátara (*Sphenodon punctatus*)

```text
An adult tuatara standing on its four legs in exact side view, facing right, with the body raised just off the ground: a robust, lizard-like body; a large, broad head with a blunt snout and a large dark eye; a crest of soft, pale, triangular spines that runs along the back of the neck and down the middle of the back, and a row of small spiny plates along the top of the tail; strong legs, each foot with five toes ending in claws; and a thick tail, as long as the head and body together, tapering to a point. Natural proportions, not a cartoon. Olive-green to grey-green skin covered with small granular scales and scattered small white spots; the crest spines in pale cream.
```

Comprobar: **la cresta de espinas** del cuello y el lomo; la cabeza, grande; cinco dedos en cada pata. Tiene que parecer un lagarto, que es lo que cuenta la exposición: que lo parece y no lo es.

#### `serpiente` · Culebra de escalera (*Zamenis scalaris*)

```text
An adult ladder snake lying in two loose, wide S-shaped bends, seen from the side and slightly from above, with its head raised a little and facing right: a long, slender, smooth body that tapers into a thin pointed tail; a narrow head barely wider than the neck, with a pointed snout, a large eye with a round pupil and smooth, large scales on top of the head. Natural proportions, not a cartoon. Smooth, glossy scales in a warm yellowish brown, with two dark brown stripes that run in parallel along the whole length of the back, and a pale cream belly.
```

Comprobar: **las dos rayas** del lomo (las de un adulto: la escalera que le da nombre es de las crías); la pupila, redonda; la cabeza, estrecha, que no parezca una víbora; sin patas. Está enroscada a propósito: de perfil y estirada sería una raya en su cuadro.

#### `salamandra` · Salamandra común (*Salamandra salamandra*)

```text
An adult fire salamander walking in exact side view, facing right, with the body just off the ground: a stout body; a broad, rounded head with large dark bulging eyes and a large swollen gland behind each eye; four short sturdy legs, with four toes on each front foot and five on each hind foot, all without claws; and a thick, rounded tail a little shorter than the head and body together. Natural proportions, not a cartoon. Smooth, moist, shiny skin with no scales, in a very dark chocolate brown, boldly marked with irregular bright yellow blotches and stripes on the head, the back, the legs and the tail.
```

Comprobar: **la piel lisa, sin escamas**, que es lo que la separa de un lagarto; cuatro dedos delante y cinco detrás, sin uñas; las glándulas detrás de los ojos. El negro de la especie se pide marrón muy oscuro, por la regla del fondo.

#### `pezpulmonado` · Pez pulmonado africano (*Protopterus annectens*)

```text
An adult West African lungfish in exact side view, facing right, swimming level: a long, eel-like, rounded body; a blunt, rounded head with a small eye; two pairs of long, thin, thread-like fins, one pair just behind the head and one pair near the vent, the front pair longer than the rear pair; and a single continuous fin that runs along the back, around the pointed tip of the tail and along the underside. Natural proportions, not a cartoon. Smooth skin with small scales, olive-brown on the back and the flanks with scattered darker brown spots on the body and the fins, and a paler yellowish belly. No water surface.
```

Comprobar: **las dos parejas de aletas como hilos**, que una anguila no tiene; una sola aleta que rodea la cola; el cuerpo, de anguila.

#### `lamprea` · Lamprea marina (*Petromyzon marinus*)

```text
An adult sea lamprey in exact side view, facing right, swimming level: a long, eel-like, rounded body with no paired fins at all; a head with no jaws, ending in a round, funnel-shaped sucking mouth that faces forwards and down, rimmed with small teeth; a small eye; a row of seven small round gill openings behind the eye; and two low fins on the rear half of the back, the second one running into the small tail fin. Natural proportions, not a cartoon. Smooth, scaleless skin, mottled olive-brown and yellowish grey on the back and the flanks, with a pale belly. No water surface.
```

Comprobar: **siete agujeros** en fila detrás del ojo; la boca, un embudo redondo, sin mandíbulas; ninguna aleta par; dos aletas en el lomo, atrás. Que no parezca una anguila (que tiene mandíbulas y aletas pectorales).

#### `ascidia` · Ascidia (*Ciona intestinalis*)

```text
A single adult sea squirt of the species Ciona intestinalis standing upright, seen from the side: a soft, elongated, tube-shaped body, about four times as tall as it is wide, attached at its base by a small, irregular holdfast; at the top, two short tube-shaped openings: one at the very tip, pointing upwards, and the other a little lower on one side, pointing sideways and upwards. The rim of each opening is not smooth but divided into small rounded lobes: eight lobes around the opening at the tip, eight in all, and six lobes around the side opening, six in all. The body wall is thin and translucent, so that a faint pale shape of the internal organs shows through, and five narrow, slightly paler muscle bands run lengthwise down the side that faces us, from the openings towards the base. Natural proportions, not a cartoon. Translucent, pale greenish-yellow body; bright yellow rims on both openings, with a tiny orange-red dot between each pair of lobes. No rock.
```

Comprobar: **las dos aberturas**, una en la punta y otra más abajo, **con el borde en lóbulos: ocho en la de la punta y seis en la del lado**, amarillos y con un punto naranja o rojo entre cada dos; el cuerpo, translúcido, con las bandas de músculo a lo largo; derecha y sin roca. Es el adulto: la larva, que es la que nada como un renacuajo, no.

Es el segundo prompt. Con el primero, los bordes de las aberturas salieron lisos, sin lóbulos, y el prompt no los nombraba («Lote 7: la revisión»). Este dice cuántos tiene cada una, de dos maneras, y añade las bandas de músculo y los puntos de los bordes.

#### `anfioxo` · Anfioxo (*Branchiostoma lanceolatum*)

```text
An adult lancelet in exact side view, facing right: a small, slender, laterally flattened body, long and narrow and pointed at both ends, with no distinct head, no eyes, no jaws and no paired fins; a low fin ridge along the whole back that continues around the tail and along the rear underside; at the front end, a fringe of short, thin tentacles hanging below the mouth; along the body, a regular series of narrow V-shaped muscle blocks pointing forwards, clearly visible through the skin. There are about sixty of these muscle blocks, one behind the other, from just behind the mouth to near the tip of the tail: about sixty narrow V shapes in a tight row, each one much narrower than the body is deep. Natural proportions, not a cartoon. Translucent, pale pinkish-white body with a slight pearly sheen. No sand, no water surface.
```

Comprobar: **los bloques de músculo en forma de V** a lo largo del cuerpo, **unos sesenta**, estrechos y con la punta hacia delante; las dos puntas; sin ojos, sin cabeza marcada y sin aletas pares. Que no parezca un pez.

Es el segundo prompt. Con el primero salieron unos treinta bloques de músculo, la mitad de los que tiene la especie, que llega a 61 («Lote 7: la revisión»); el prompt no decía cuántos. Este lo dice en una frase propia y de dos maneras.

#### `coral` · Coral rojo (*Corallium rubrum*)

```text
A single small colony of precious red coral standing upright, seen from the side: a short, stiff, branching skeleton that rises from a small base and divides irregularly into several thick branches and shorter side branches. It is a bushy, three-dimensional colony, not a flat fan: its branches spread in every direction, some towards us and some away from us, so that several of them are seen shortened and some pass in front of others. Many tiny polyps open all over the branches, on every side of each branch: along its edges, at its tips and on the side that faces us, where they are seen from the front. Each polyp is a short translucent white cylinder crowned with exactly eight feathery tentacles spread out in a ring: eight, no more and no fewer. Natural proportions, not a cartoon. Branches in a deep, saturated coral red with a smooth surface, and the polyps in translucent white. No rock, no water surface.
```

Comprobar: **los pólipos blancos de ocho tentáculos plumosos**: es lo que dice que es un animal; **las ramas, rojas y abiertas hacia todos lados, no en abanico: unas hacia delante y otras hacia atrás, y alguna por delante de otra**; los pólipos, por todos los lados de las ramas; sin roca. Que no parezca una planta ni un coral de arrecife.

Es el segundo prompt. Con el primero, la colonia salió plana, como un abanico: todas las ramas en el plano del dibujo, ninguna hacia delante ni hacia atrás, y los pólipos casi solo en los bordes («Lote 7: la revisión»). Este dice de tres maneras que es un arbusto y pone pólipos en la cara que se ve.

### Lote 8: gusanos, un ciempiés, un hongo, plantas, un alga y una arquea

Son los que se usaron; el de la escolopendra, el del segundo intento, y el de la lombriz, el del tercero, que valieron el 21 de diciembre.

#### `lombriz` · Lombriz de tierra (*Lumbricus terrestris*)

```text
A single adult common earthworm lying stretched out, almost straight, in one gentle curve, diagonally across the frame with its head at the upper left, seen from the side: a long, slender, soft, cylindrical body, about twenty times as long as it is thick, so that its thickness is only about a twentieth of its length. The body is made of about one hundred and forty narrow ring-shaped segments in a tight row, each one much narrower than the body is thick, and all of them about equally narrow, from the head to the tail. The front end is slightly thicker, rounded and pointed; the rear end is slightly flattened. A quarter of the way along the body from the head there is a smooth, swollen band, lighter in colour: the stretch of body in front of the band is a quarter of the worm's whole length, and the stretch behind it, three quarters. In front of the band there are about thirty ordinary rings, just as narrow as the rings behind the band. The band itself is made of six rings, six in all, each as narrow as the rings in front of it and behind it, with faint grooves between them, so that the band is only about as long as the body is thick. It wraps over the back and down both sides, but it does not go round the underside. No legs, no eyes. Natural proportions, not a cartoon. Moist, slightly glossy skin in a reddish brown, darker and redder towards the front, paler pinkish underneath, with a faint iridescent sheen. No soil.
```

Comprobar: **los anillos** del cuerpo, muchos y apretados (de 120 a 170 en la especie), cada uno mucho más estrecho que el grueso del cuerpo y **todos igual de estrechos, también los de delante**; **la banda más gruesa, a un cuarto del largo desde la cabeza, con unos treinta anillos delante, sobre seis anillos tan estrechos como los demás, por el lomo y los costados y no por el vientre**; unas veinte veces más larga que gruesa; sin patas ni ojos. Al lado del nematodo tiene que verse que este tiene anillos y aquel no.

Es el tercer prompt. Con el primero, la banda salió sobre cuatro anillos, más anchos que los demás, y no sobre seis, y con unos veinticuatro delante y no treinta y uno («Lote 8: la revisión»). El segundo decía cuántos lleva delante y que los de la banda son tan estrechos como los demás: los de la banda salieron estrechos, pero siete, y la banda volvió a salir al 18 % del largo, con unos veintidós anillos delante, más anchos que los de detrás («Las seis que se repiten: la revisión»). Este dice dónde va la banda de dos maneras, a un cuarto del largo y con tres cuartos detrás, y que todos los anillos son igual de estrechos, también los de delante; y pone la lombriz casi recta. Con él, la banda sale sobre seis anillos y con treinta delante, aunque sigue hacia el 20 % del largo («Las tres que faltaban: la revisión»).

#### `nematodo` · Nematodo (*Caenorhabditis elegans*)

```text
A scientific model of a single adult Caenorhabditis elegans roundworm, as seen through a microscope but drawn as a clean illustration, lying in a gentle S-shaped curve: a slender, smooth, unsegmented, cylindrical body, about eighteen times as long as it is thick, so that its thickness is only about an eighteenth of its length; it tapers to a rounded point at the front and to a long, fine, sharp point at the tail. Through the transparent body wall we see a muscular throat with two round swellings near the front end, the gut running along the body and, in the middle of the body, a row of oval eggs. Halfway along the body, on its underside, there is a tiny opening, the vulva, and the eggs lie on both sides of it, some in front of it and some behind it. Natural proportions, not a cartoon. Translucent pale greyish-white body with the internal organs in soft pale amber and grey.
```

Comprobar: **sin anillos**, liso; unas dieciocho veces más largo que grueso (de 14 a 20 en la especie); la cola, en punta fina; el cuerpo, transparente, con la faringe de dos bulbos, el intestino y los huevos dentro, **a los dos lados de la vulva, en medio del vientre**. Es un modelo: mide un milímetro.

#### `escolopendra` · Escolopendra (*Scolopendra cingulata*)

```text
An adult Mediterranean banded centipede seen from directly above, lying diagonally across the frame with its head at the upper right and its body almost straight, not curved: a long, flattened body made of a head and twenty-one segments, each segment with exactly one pair of legs, one leg on each side: twenty-one pairs in all, counting the last pair, so twenty-one legs on the left and twenty-one on the right. The legs are in mirror-image pairs: every leg on one side has its partner directly opposite it on the other side, on the same segment, so both sides have the same number of legs, evenly spaced. The last pair of legs is longer and stretched out backwards. On the head, two long, thin antennae pointing forwards, a pair of curved venom claws folded under the front and, on each side of the head, close to the base of the antenna, a small cluster of four tiny dark simple eyes: four on the left and four on the right, eight in all. Natural proportions, not a cartoon. Each segment in yellowish olive-green with a broad dark greenish-brown band along its rear edge, so that the body looks banded; head and venom claws in reddish brown; legs and antennae in yellow-orange.
```

Comprobar: **veintiún pares de patas, uno por segmento, tantas de un lado como del otro y cada una frente a su pareja**; las dos antenas; **cuatro ojos pequeños a cada lado de la cabeza**; el último par, largo y hacia atrás; las bandas. Vista desde arriba a propósito: de perfil, las patas no se cuentan; y casi recta, porque en curva el lado de fuera salió con más patas que el de dentro.

Es el segundo prompt. Con el primero, las patas sumaban cuarenta y dos, pero no iban por parejas: veintidós del lado de fuera de la curva y veinte del de dentro («Lote 8: la revisión»). Este la pone casi recta y en diagonal, para que quepa, y dice de dos maneras que cada pata tiene su pareja enfrente.

#### `colmenilla` · Colmenilla (*Morchella esculenta*)

```text
A single fresh yellow morel standing upright, seen from the side: an egg-shaped cap, about one and a half times as tall as it is wide, covered all over with irregular, rounded, deep pits separated by a network of thin, wavy ridges; the cap joins the top of the stem directly, with no gap and no skirt; a thick, pale, slightly wrinkled stem, a little wider at the base. Natural proportions, not a cartoon. Cap in a warm yellow-ochre, with the ridges paler and the pits darker and browner; stem in pale cream. No soil, no grass.
```

Comprobar: **los alvéolos** del sombrero, irregulares y con las crestas más claras que el fondo; el sombrero, pegado al pie; una sola. Al lado del champiñón tiene que verse que es otra cosa.

#### `ginkgo` · Ginkgo (*Ginkgo biloba*)

```text
A short twig of a ginkgo tree, seen from the side and slightly from above: a woody twig with a few short, stubby side shoots, from each of which grows a cluster of three to five leaves, never more than five, on long, slender stalks; every leaf is fan-shaped, wider than it is long, with a wavy outer edge divided into two lobes by a notch in the middle, deeper in some leaves than in others, and many fine veins that run from the stalk to the outer edge, forking as they go, with no midrib. Natural proportions, not a cartoon. Leaves in a bright fresh green with yellow-green highlights; twig in grey-brown. No seeds, no ground.
```

Comprobar: **las hojas en abanico, con la muesca** del medio y los nervios que se abren sin nervio central; **de tres a cinco en cada grupo**; sin semillas. Es una rama y no el árbol entero, como el arroz es un grano: entero, no se distinguiría de otro árbol.

#### `licopodio` · Licopodio (*Lycopodium clavatum*)

```text
A small clump of stag's-horn clubmoss seen from the side: a short length of creeping stem from which several upright stems rise and fork into two again and again; every stem densely covered with tiny, narrow, pointed leaves arranged in tight spirals, each leaf ending in a fine pale hair; at the top of some upright stems, a long, thin, almost bare stalk carrying two slender, pale yellow, cylindrical cones side by side at its tip, each on its own very short stalk. Natural proportions, not a cartoon. Stems and leaves in a bright yellowish green; cones in pale straw yellow. No soil.
```

Comprobar: **los conos amarillos en pareja**, cada uno con un rabito corto, en lo alto de un tallo casi desnudo (la especie lleva de uno a cinco, a menudo dos o más: si salen tres, vale); las hojas diminutas que cubren los tallos. Que no parezca un pino pequeño ni un musgo.

#### `lechuga` · Lechuga de mar (*Ulva lactuca*)

```text
A single thallus of sea lettuce seen from the side, as if floating upright: a very thin, broad, irregular sheet with strongly ruffled, wavy edges, with no veins, no midrib and no stalk, attached at the bottom by a tiny disc-shaped holdfast; the sheet is translucent, so that its folds show as lighter and darker greens where it overlaps itself. Natural proportions, not a cartoon. Vivid, bright emerald green, paler and more translucent at the edges. No rock, no water surface.
```

Comprobar: **una lámina fina y translúcida**, ondulada en los bordes; verde vivo; sin tallos ni nervios, que no parezca una hoja de lechuga de verdad ni una planta.

#### `asgard` · Arquea de Asgard (*Hodarchaeales*)

```text
A scientific model of a single cell of an Asgard archaeon of the kind grown in the laboratory, drawn as a clean illustration: a tiny, smooth, round cell body from which several long, thin, flexible, branching protrusions extend in different directions, each several times as long as the cell is wide, some of them with small round swellings along their length. No nucleus, no flagellum. Natural proportions for this microbe, not a cartoon. Cell body in a soft pale lavender with a pearly sheen; protrusions slightly paler and translucent.
```

Comprobar: **una sola célula, redonda, con prolongaciones largas y ramificadas**; sin núcleo ni flagelo; que no parezca un virus ni una neurona. Es un modelo y, además, de otra rama: la fecha es la de las Hodarchaeales, y la imagen, la de una arquea de Asgard que se ha cultivado y fotografiado. La exposición lo dice.

## Derechos y originalidad

Vale lo que dice «Derechos y originalidad» en la guía de «Órdenes de magnitud», y `LICENSE-CONTENIDOS.md`: las imágenes se generan a partir de descripciones escritas para este laboratorio, que no nombran artistas ni obras, y la ayuda de la exposición dice que son ilustraciones generadas con una IA y no fotografías.

## Qué está contrastado y qué no

Las descripciones de los nueve prompts se escribieron de memoria. Al revisar el lote 1 se cotejó con una fuente lo que decidía si una imagen valía (leído el 17 de diciembre de 2026):

| Qué | Fuente | Qué dice |
|---|---|---|
| El pie del chimpancé | HHMI BioInteractive, comparación de esqueletos | El dedo gordo se separa del resto del pie y sirve para agarrar; en el humano, no |
| La nariz del chimpancé | Dos artículos que comparan la nariz de chimpancés y humanos: uno de *PLOS Computational Biology*, de 2016 (doi:10.1371/journal.pcbi.1004807), y una prepublicación de bioRxiv, de 2021 (doi:10.1101/2021.10.18.464897) | La del chimpancé es relativamente plana; la parte de fuera que sobresale de la cara es de los humanos, un rasgo del género *Homo* |
| Las patas del hipopótamo | Animal Diversity Web, Hippopotamidae | Cuatro dedos en cada pata, todos de apoyo; cola corta; ojos y orificios nasales en lo alto de la cabeza |
| Las patas del cocodrilo | Grupo de Especialistas en Cocodrilos de la UICN; ficha del cocodrilo del Nilo del zoo de San Diego | Cinco dedos delante, sin membrana; detrás, cuatro a la vista, tres con uña y unidos por membrana. El cuarto diente de abajo se ve con la boca cerrada. El adulto, verde oliva o bronce con bandas oscuras, más marcadas en los jóvenes |
| El tiburón blanco | Museo de Florida, ficha de la especie; ReefQuest, orden Lamniformes | Morro cónico, primera dorsal grande y triangular, segunda dorsal y anal mínimas, cola en media luna, límite brusco entre el gris y el blanco. Cinco pares de hendiduras en todo el orden |
| El lagarto ocelado | Wikipedia en inglés | Unos dos tercios de su largo son cola (el doble que cabeza y cuerpo, no vez y media); manchas azules en los costados de los adultos; la cabeza ancha es de los machos |
| Los dedos de la gallina | Extension Foundation, anatomía externa de las gallinas | Tres dedos hacia delante y uno hacia atrás; las plumas en hoz de la cola son de los gallos |

Sin cotejar, porque nada dependía de ello: la cola y el pico del delfín, las láminas y el anillo del champiñón y la forma del roble. No se pudo poner una foto al lado de cada imagen: desde aquí las fuentes se leen como texto.

Los prompts de los lotes 2 a 8 se cotejaron antes de generar las imágenes, el 18 de diciembre de 2026: los de los lotes 6 a 8, que se habían escrito de memoria, y los de los lotes 2 a 5, al escribirlos. Lo que decidía cada «Comprobar»:

| Lote | Qué | Fuente | Qué dice |
|---|---|---|---|
| 2 | El ratón doméstico | Animal Diversity Web; Museo Australiano (para el prompt corregido) | Cola de 60 a 105 mm, frente a 65 a 95 de cabeza y cuerpo, casi sin pelo y con anillos de escamas; pelaje de pardo claro a negro, vientre blanco o crema. El Museo Australiano: cola de 75 a 100 mm, frente a 60 a 100 de cuerpo, «más o menos tan larga como el cuerpo» |
| 2 | El murciélago común | Universidad de Bristol, ficha de los murciélagos británicos | Pelo del lomo de pardo oscuro a castaño, vientre más claro; orejas cortas y triangulares, de punta redonda; membranas de las alas opacas |
| 2 | La foca común | MarLIN; NOAA | Cabeza redonda, con los ojos a medio camino entre la nariz y la oreja; sin orejas por fuera; gris a pardo grisácea con manchas pequeñas más oscuras; aletas de delante pequeñas, con una uña en cada dedo |
| 2 | El manatí del Caribe | Servicio de Pesca y Vida Silvestre de Estados Unidos; SeaWorld | Pardo grisáceo, con pelos sueltos y cerdas en el hocico; cola redonda, en forma de pala; tres o cuatro uñas en cada aleta; sin patas traseras; labio de arriba grande y flexible; sin orejas por fuera |
| 2 | El canguro rojo | Museo Australiano | Los machos, rojizos; las hembras, a menudo gris azuladas; claros por debajo; manchas negras y blancas en las mejillas y una raya blanca ancha de la comisura a la oreja, que lo separan de los otros canguros |
| 2 | El ornitorrinco | Gobierno de Nueva Gales del Sur; Museo Australiano; y, para el prompt corregido, Gobierno de Victoria (ficha del ornitorrinco) y Wikipedia en inglés | Pico blando y flexible; pelaje de pardo oscuro a rojizo; cola ancha y plana; patas de delante palmeadas y las de atrás a medias; espolón en el tobillo de los machos; sin orejas a la vista. Cinco dedos con uña en cada pata; para nadar, la membrana de delante pasa de las uñas, y al andar por tierra la recoge |
| 2 | El avestruz | Zoo de San Diego; Animal Diversity Web | Dos dedos en cada pata: es la única ave con dos; los machos, negros y blancos; las hembras y los jóvenes, pardo grisáceos; pestañas largas |
| 3 | La tortuga verde | Servicio de Pesca y Vida Silvestre de Estados Unidos; y, para el prompt corregido, el catálogo de las tortugas marinas de la FAO (Márquez, 1990) y la guía de identificación de Pritchard y Mortimer en el manual de técnicas del Grupo de Especialistas en Tortugas Marinas de la UICN (1999); para el tercero, la FAO otra vez y la ficha de la tortuga verde del Servicio de Parques Nacionales de Estados Unidos (Cape Hatteras) | Caparazón en forma de corazón, liso y sin quilla, de pardo claro a oscuro con manchas; cuatro pares de placas a los lados; cabeza pequeña; una uña en cada aleta. La FAO: cinco placas en el centro, «normalmente 12 pares» en el borde y un solo par de prefrontales alargadas entre los ojos; la cabeza, pequeña y roma, de un 20 % del largo del caparazón. Pritchard y Mortimer: en el borde, la nucal junto al cuello, las marginales y las supracaudales, que a veces se cuentan con ellas; un par de prefrontales y cuatro pares de postorbitales. Para el tercero, la FAO: «Each flipper has a single, visible claw», en el borde de delante, y en la familia, las aletas de atrás llevan tantas uñas como las de delante; el Servicio de Parques Nacionales: «All flippers have 1 visible claw» |
| 3 | La rana común | Colecciones Científicas Zoológicas de la Universidad de Granada | Piel lisa o casi lisa; pupila horizontal u oval; verdosa o parda, con manchas |
| 3 | El celacanto | Animal Diversity Web; FishBase; Wikipedia en inglés | Siete de sus ocho aletas tienen un lóbulo de carne; la primera dorsal no, y tiene forma de vela; la cola, de tres lóbulos; azul metálico oscuro con manchas blancas irregulares |
| 3 | El atún rojo | Museo de Florida, ficha de la especie; y, para el prompt corregido, el catálogo de los escómbridos de la FAO (Collette y Nauen, 1983) | Aletas pectorales cortas, que no llegan al hueco entre las dorsales; de 7 a 10 pínnulas amarillas con el borde negro; tres quillas a cada lado de la cola; azul metálico arriba y blanco plateado abajo; primera dorsal amarilla o azul y segunda roja o parda. La FAO, del género: las dos dorsales, separadas solo por un hueco estrecho; en la primera, las espinas de delante, mucho más altas que las de detrás, le dan un perfil muy cóncavo. De la especie: la segunda dorsal, más alta que la primera; la anal y las pínnulas, amarillo oscuro con el borde negro |
| 3 | La estrella de mar común | MarLIN | Cinco brazos (rara vez de 4 a 8), anchos en la base y con la punta algo vuelta; naranja, parda o violeta; espinas en una o más filas a lo largo |
| 3 | El pulpo común | MarLIN | Brazos de largo y grosor parecidos, con dos filas de ventosas; piel con verrugas; color variable |
| 3 | El caracol de jardín | Wikipedia en inglés | Concha de cuatro o cinco vueltas, parda con bandas rotas y motas amarillas; labio blanco y vuelto en los adultos; dos pares de tentáculos, con los ojos en los de arriba; cuerpo gris pardo |
| 3 | La medusa luna | MarLIN | Campana lisa, en forma de platillo e incolora; cuatro gónadas en herradura, violetas o rosas; un fleco de tentáculos cortos en el borde; cuatro brazos de la boca algo más cortos que el radio de la campana |
| 4 | La abeja de la miel | Universidad Estatal de Míchigan, anatomía de la abeja; y, para la revisión, Snodgrass, *The anatomy of the honey bee*, 1910 | Dos pares de alas, enganchadas entre sí; tres pares de patas; la cesta del polen en la pata de atrás; dos ojos compuestos. Snodgrass: la antena del macho tiene 13 artejos, y la de la hembra, 12 |
| 4 | El cangrejo verde | MarLIN | Caparazón más ancho que largo, con cinco dientes a cada lado y tres lóbulos entre los ojos; de verde oscuro a naranja y rojo |
| 4 | La araña de jardín | Wikipedia en inglés; y, para el prompt corregido, Wikipedia en inglés (familia Araneidae), la Sociedad Aracnológica de Australasia y Minnesota Seasons (las dos, ficha de la familia) | De amarillo muy claro a gris muy oscuro; manchas blancas que forman una cruz en el abdomen. En la familia: ocho ojos parecidos, pequeños y en dos filas; los de los lados, juntos entre sí y muy separados de los del centro, así que desde arriba quedan en el borde de la cabeza; los cuatro del centro forman un trapecio |
| 4 | La esponja de baño | Esponjas del Atlántico nororiental (Naturalis) | Globosa y maciza; por fuera, de negro a blanco según la luz, y clara por dentro; superficie con granitos de 0,2 a 0,5 mm; pocos ósculos, arriba, de hasta 1 cm |
| 4 | La levadura | Universidad de Kent; y, para el prompt corregido, Chant y Pringle, *Journal of Cell Biology*, 1995 (resumen) | La yema crece hasta dos tercios de la célula madre antes de separarse, y deja una cicatriz. Chant y Pringle: en una célula diploide, las yemas salen de los dos polos, junto a la cicatriz de nacimiento o a la de una yema anterior; en una haploide, junto a la anterior |
| 4 | El helecho común | Woodland Trust | Hojas triangulares, divididas tres veces, que salen de un tallo bajo tierra; de hasta 2 m de alto |
| 5 | El musgo | Universidad de la Columbia Británica, introducción a la morfología de los musgos | Hojas en espiral; el pedúnculo levanta la cápsula por encima de las hojas; la cofia la cubre mientras madura |
| 5 | El alga roja | FAO, ficha del nori | Láminas de contorno circular a lineal, de pocos centímetros a más de un metro; rosas las que viven sumergidas |
| 5 | El kelp gigante | Wikipedia en inglés; y, para el prompt corregido, North, biología del recurso de *Macrocystis* en Norteamérica (FAO), y la ficha del kelp gigante de SIMoN, el programa de seguimiento del santuario marino de la bahía de Monterrey; para el tercero, la clave de algas de la Universidad de New Hampshire (*Macrocystis*) y la página de algas pardas del Museo Beaty de Biodiversidad | Una vejiga de gas en la base de cada lámina; las láminas salen a lo largo del estipe; pasa de 45 m; en la forma pequeña de la especie, un flotador ovalado o redondo. North: las vejigas, en forma de pera, que es lo que quiere decir *pyrifera*; las dos o tres láminas de más abajo no tienen. SIMoN: vejigas ovaladas y alargadas. Ninguna de las cinco le da a sus láminas un nervio en medio (la de New Hampshire las llama arrugadas); el Museo Beaty describe el de *Alaria*, «a thickened middle region called a "midrib"» |
| 5 | La ameba | arcella.nl; MicrobeWiki | De 220 a 760 µm; un seudópodo dominante y otros menores, con crestas, de punta redonda; detrás, el uroide, en racimo; núcleo en disco, de 22 a 62 µm; citoplasma granuloso; incolora o transparente |
| 5 | La espirulina | Wikipedia en inglés; un modelo de su forma publicado en PMC (PMC5945045) | Filamentos de células en una sola fila, en hélice abierta y levógira; de unas 10 µm de grueso |
| 5 | La arquea de las salinas | Wikipedia en inglés; LibreTexts; Instituto Max Planck de Bioquímica | Bastones de 2 a 5 µm de largo; roja por la bacteriorruberina; vesículas de gas; manojos de 5 a 10 flagelos en uno de los polos o en los dos |
| 6 | El gorila occidental | Zoo Nacional del Smithsonian, ficha del gorila occidental de llanura; cráneo del gorila en un curso de antropología de la Universidad de Nevada en Las Vegas; y, para el prompt corregido, HHMI BioInteractive (la del pie del chimpancé) | Cabeza en pico en los machos, por las crestas del cráneo; silla blanca en la espalda, que en esta subespecie puede llegar a la grupa y a los muslos; orejas pequeñas; brazos más largos que las piernas; anda sobre los nudillos; el dedo gordo del pie, más apartado de los otros cuatro. Las mandíbulas sobresalen y hacen un hocico alargado |
| 6 | La hiena manchada | Animal Diversity Web | Orejas redondas; cuatro dedos con uñas cortas en cada pata; cola de 30 a 36 cm con la punta negra y tupida; pelaje arena, amarillento o gris con manchas negras o pardas; el lomo baja hacia atrás |
| 6 | El damán roquero | Animal Diversity Web | Cuatro dedos delante y tres detrás, con uñas como pezuñas salvo el de dentro de atrás, que tiene una garra, que usa para asearse; cola de 11 a 24 mm; en el lomo, una mancha de pelo de otro color (negro, amarillo o naranja) |
| 6 | El armadillo de nueve bandas | Animal Diversity Web; y, para la revisión, *The Mammals of Texas* (edición en línea de la Universidad Técnica de Texas) y armadillo-online.org; para el tercer prompt, el *Handbook of the Mammals of the World* (vol. 8, en Zenodo) y Wikipedia en inglés | Cuatro dedos delante y cinco detrás; nueve bandas (de 8 a 11); cola con 12 a 15 anillos; no se cierra en una bola. La cola, de unos 0,3 m, en 0,75 de largo total. *The Mammals of Texas*: de media, 760 mm de largo total y 345 de cola. armadillo-online.org: de 240 a 573 mm de cabeza y cuerpo y de 125 a 483 de cola. El *Handbook*: de 360 a 570 mm de cabeza y cuerpo y de 260 a 450 de cola. Wikipedia: de 38 a 58 cm y de 26 a 53 |
| 6 | El gorrión común | Departamento de Conservación de Misuri | El macho: píleo gris, franja negra por el ojo, mejilla gris blanquecina, babero negro y una barra blanca en el ala |
| 6 | El halcón peregrino | USGS, guía de identificación de aves | Bigotera marcada; posado, la punta de las alas llega al final de la cola, y en los otros halcones no |
| 6 | El águila real | Animal Diversity Web | Patas emplumadas hasta los dedos; dorado en la nuca y los lados del cuello; cera y patas amarillas |
| 6 | La vaca, para la revisión | Manual Merck de veterinaria, anatomía de la parte baja de la pata; Extensión de la Universidad de Wisconsin, la ubre de la vaca | El pie tiene dos dedos, y por encima, detrás, los dos accesorios. La ubre: cuatro glándulas independientes, cada una con un pezón |
| 7 | La tuátara | Animal Diversity Web; Wikipedia en inglés | Cresta en la nuca y otra en el lomo, más altas en los machos, de pliegues blandos triangulares; placas espinosas en la cola; verde oliva a gris, con manchas blancas (*punctatus*, «moteado») |
| 7 | La culebra de escalera | Wikipedia en inglés | La adulta, con dos rayas oscuras a lo largo del lomo; la escalera es de las crías; hocico en punta; vientre pálido |
| 7 | La salamandra común | Animal Diversity Web; Departamento de Conservación de Misuri | Negra con manchas amarillas o naranjas; glándulas grandes detrás de los ojos; la cola, más corta que el cuerpo; las salamandras no tienen uñas |
| 7 | El pez pulmonado africano | FishBase; Wikipedia en inglés | Cuerpo de anguila; dos pares de aletas largas como hilos, las de delante hasta tres veces más largas que las de atrás; la dorsal sigue en la caudal, que acaba en punta; oliva o pardo con manchas oscuras en el cuerpo y las aletas, salvo en el vientre |
| 7 | La lamprea marina | Fishes of Texas | Dos aletas dorsales, la primera algo detrás de la mitad del tronco y la segunda unida a la cola; moteada de tonos más oscuros por encima |
| 7 | La ascidia | MarLIN; y, para el prompt corregido, MarLIN otra vez y las ascidias del mar del Norte de Naturalis | Translúcida, verdosa o amarillenta, con los órganos a la vista; un sifón en la punta y otro algo más abajo; los bordes, amarillos con puntos naranjas o rojos. Para identificarla, MarLIN da el sifón de la punta con ocho lóbulos y el del lado con seis. Naturalis: cinco bandas de músculo a lo largo de cada lado, que se ven claras; los bordes de los sifones, amarillo vivo, con puntos rojos entre los lóbulos |
| 7 | El anfioxo | Invertebrate Anatomy OnLine (Lander University); y, para el prompt corregido, el zooplancton del mar del Norte de Naturalis y Wikipedia en inglés | Agudo por los dos extremos; de 50 a 75 bloques de músculo en V; cirros alrededor de la boca; aleta a lo largo del lomo, alrededor de la cola y por debajo; translúcido en vida. Naturalis, de la especie: hasta 61 bloques, que tiene ya la larva; de 20 a 30 cirros; hasta 60 mm. Wikipedia: de 20 a 30 cirros; hasta 6 cm |
| 7 | El coral rojo | FAO, ficha de *Corallium rubrum* (y, para el prompt corregido, la misma) | Colonias rígidas que se ramifican en todas direcciones, de hasta 20 cm; pólipos blancos y transparentes, de ocho tentáculos con pínnulas; los cálices, por todos los lados de las ramas |
| 8 | La lombriz de tierra | Invertebrate Anatomy OnLine; y, al repasarla el 20 de diciembre, Wikipedia en inglés, Minnesota Seasons, Naturalis (oligoquetos de agua dulce, familia Lumbricidae) y el glosario de Species-ID | El clitelo, una banda cerca de la parte de delante; la parte de delante, más gruesa y redonda, y la de atrás, aplanada; sin órganos de los sentidos a la vista. De 120 a 170 anillos, a menudo de 135 a 150, y de 110 a 200 mm de largo por 7 a 10 de grueso (Wikipedia); el clitelo, sobre los anillos 32 a 37 (Minnesota Seasons) y, en su familia, en forma de silla (Naturalis), que quiere decir que no cierra por el vientre (Species-ID) |
| 8 | El nematodo | WormAtlas; y, al repasarlo, Nemaplex (Universidad de California en Davis) | Faringe de dos lóbulos; útero lleno de huevos, con la vulva en medio del cuerpo; cola en látigo; la cutícula tiene anillos finos, que a ese tamaño no se ven. Nemaplex: de 1 250 a 1 400 µm de largo por 70 a 90 de ancho, la vulva hacia el 51 % del largo y la cola larga y cónica |
| 8 | La escolopendra | Wikipedia en inglés (*Scolopendra cingulata* y escolopendromorfos); y, al repasarla, Wikipedia en inglés (escolopéndridos) y CSIRO (clave de los ciempiés de Australia) | Bandas alternas negras y amarillo dorado; 21 pares de patas en su familia, salvo un género. Casi todas las especies de su familia tienen cuatro ocelos a cada lado de la cabeza |
| 8 | La colmenilla | Wikipedia en inglés | Sombrero hueco, unido al pie por su borde de abajo; alvéolos redondeados e irregulares, con las crestas más claras; de 2 a 7 cm de ancho por 2 a 10 de alto |
| 8 | El ginkgo | Museo de Paleontología de la Universidad de California; y, al repasarlo, las fichas de la Universidad Estatal de Colorado y de la de Purdue | Hojas en abanico, con una muesca que las divide en dos lóbulos, más o menos honda según la hoja; nervios que se bifurcan desde la base y no se unen; en grupos, en la punta de brotes cortos; pecíolo fino. Colorado y Purdue: de tres a cinco hojas en cada brote |
| 8 | El licopodio | Herbario de la Universidad de Wisconsin-Green Bay; y, al repasarlo, Go Botany (Native Plant Trust) | Tallos rastreros de los que salen otros erguidos; hojas con la punta en un pelo largo; los conos, al final de un tallito estrecho, más de uno por tallo. Go Botany: de uno a cinco conos por tallo, a menudo dos o más, cada uno en un rabito corto |
| 8 | La lechuga de mar | Wikipedia en inglés | Lámina de dos células de grosor, translúcida, con el borde algo ondulado y a menudo roto; disco de fijación pequeño, sin pie |
| 8 | La arquea de Asgard | Imachi y otros, *Nature*, 2020 (doi:10.1038/s41586-019-1916-6); Rodrigues-Oliveira y otros, *Nature*, 2023 (doi:10.1038/s41586-022-05550-y); y, al revisar la imagen, Wikipedia en inglés (arqueas de Asgard) | Las dos arqueas de Asgard cultivadas que describen son células redondas de 0,3 a 1 µm con prolongaciones ramificadas y finas, de menos de 0,1 µm, algunas con ensanchamientos; sin orgánulos a la vista. Wikipedia: las dos que se han cultivado son «Lokiarchaeota», hoy la clase Promethearchaeia; los eucariotas, según Eme y otros (2023), son hermanos de las Hodarchaeales, dentro de las Heimdallarchaeia |

Sin cotejar, por ser de conocimiento común o porque nada dependía de ello: los cuatro y cinco dedos del ratón; el perro; los dos orificios de la nariz de la tortuga; la membrana de los dedos de la rana; las bandas y las antenas acodadas de la abeja; que la levadura sea ovalada; la cola de la vaca (sus pezuñas y su ubre se cotejaron al revisarla); el pico y las patas del gorrión; la pupila redonda de la culebra, y los cuatro y cinco dedos de la salamandra. Tres medidas de los modelos no tienen una fuente leída que las fije: el largo de la arquea de las salinas frente a su ancho y el número de vueltas de la espirulina, que el prompt no pide en cifras, y la yema de la levadura, que pide de la mitad de la célula: la fuente solo dice que crece hasta dos tercios.
