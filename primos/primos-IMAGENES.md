# Todos somos primos — guía de imágenes y prompts

Guía para generar con una IA de imagen las ilustraciones de los seres vivos de la exposición. Es la continuación de la de «Órdenes de magnitud» ([`../escalas/escalas-IMAGENES.md`](../escalas/escalas-IMAGENES.md)): el mismo estilo, los mismos bloques fijos en el prompt y la misma forma de trabajar, por lotes pequeños que se revisan uno a uno. Aquí solo está lo que cambia.

- **70 seres vivos, 17 con imagen.** Nueve son las que ya estaban hechas para «Órdenes de magnitud» (lote 0) y ocho, las del lote 1. Faltan 53: el chimpancé, que se repite, los 28 de los lotes 2 a 5 y los 24 de los lotes 6 a 8, que entraron en el catálogo el 17 de diciembre de 2026.
- **La exposición funciona sin ellas.** Un ser vivo sin imagen lleva un icono de su tipo (`primos-iconos.js`), y el que la tiene lo usa también mientras la imagen llega o si el navegador no abre AVIF.
- **Los prompts** están en inglés, completos y listos para pegar, en [`primos-imagenes-prompts.csv`](primos-imagenes-prompts.csv), con las columnas `id,nombre,prompt`. Hoy tiene los nueve del lote 1 y los 24 de los lotes 6 a 8; los de los lotes 2 a 5 se escriben cuando le toque a cada uno.
- **Estado:** lote 1, generado y revisado el 17 de diciembre de 2026. Valen ocho de las nueve y están en `primos-imagenes/`; el chimpancé se repite con el prompt corregido («Lote 1: la revisión»). Los lotes 6 a 8 tienen los prompts escritos y están sin generar.

## Cómo usa la exposición una imagen

- **Es un retrato, no una medida.** En «Órdenes de magnitud» el cuadro de la imagen es el tamaño del objeto. Aquí cada ser vivo se dibuja entero dentro de un cuadro al final de su línea, del mismo lado para todos: una ballena y una bacteria ocupan lo mismo. Las proporciones entre unos y otros no cuentan; las de cada uno, sí.
- **Se ve pequeña.** El cuadro mide 58 px como mucho (36 en un móvil), y 30 px en el selector y en los botones de los seres vivos elegidos. Lo que no se reconozca a 30 px sobra. Un animal alargado ocupa una tira de su cuadro: el cocodrilo, 58 × 9 px en el dibujo y 30 × 5 en el selector, lo mismo que la ballena.
- **El fondo es el del sitio**, azul casi negro. Valen las dos reglas de siempre: nada en el sujeto tan oscuro como el fondo, y un filo de luz en el lado de sombra.
- **Hoy queda a la derecha del dibujo** y lo antiguo a la izquierda: los animales miran a la derecha, como en «Órdenes de magnitud».

## Los lotes

| Lote | Qué | Seres vivos |
|---|---|---|
| 0 | Las que ya había (hecho) | `humano`, `gato`, `elefante`, `ballena`, `hormiga`, `tardigrado`, `ecoli`, `secuoya`, `arroz` (el grano), y la `mitocondria` de la última parada |
| 1 | Los del recorrido (hecho, salvo el `chimpance`, que se repite) | `chimpance`, `hipopotamo`, `delfin`, `tiburon`, `gallina`, `cocodrilo`, `lagarto`, `champinon`, `roble` |
| 2 | Mamíferos y un ave | `raton`, `murcielago`, `perro`, `foca`, `manati`, `canguro`, `ornitorrinco`, `avestruz` |
| 3 | Vertebrados de agua y animales de mar | `tortuga`, `rana`, `celacanto`, `atun`, `estrella`, `pulpo`, `caracol`, `medusa` |
| 4 | Artrópodos, una esponja, un hongo y una planta | `abeja`, `cangrejo`, `arana`, `esponja`, `levadura`, `helecho` |
| 5 | Algas y microbios | `musgo`, `algaroja`, `kelp`, `ameba`, `ciano`, `arquea` |
| 6 | Mamíferos y aves | `gorila`, `hiena`, `vaca`, `daman`, `armadillo`, `gorrion`, `halcon`, `aguila` |
| 7 | Reptiles, anfibios, peces y animales de mar | `tuatara`, `serpiente`, `salamandra`, `pezpulmonado`, `lamprea`, `ascidia`, `anfioxo`, `coral` |
| 8 | Gusanos, un ciempiés, un hongo, dos plantas, un alga y una arquea | `lombriz`, `nematodo`, `escolopendra`, `colmenilla`, `ginkgo`, `licopodio`, `lechuga`, `asgard` |

El orden es el de lo que más se ve: con el lote 1, las seis paradas del recorrido y lo que se ve al entrar quedan sin iconos (hoy falta el chimpancé de la primera parada). El lote 5 es el de lo que nadie ve a simple vista: sus imágenes serán modelos, y habrá que revisarlas contra lo que se ha medido de cada uno, como los virus y la bacteria de «Órdenes de magnitud».

Los lotes 6 a 8 son los 24 seres vivos que entraron en el catálogo el 17 de diciembre de 2026. Ninguno sale en el recorrido ni al entrar, y sus prompts ya están escritos, así que pueden generarse antes que los lotes 2 a 5. En el lote 8, el nematodo y la arquea de Asgard son modelos, como los del lote 5.

Cada imagen es de la especie que dice el catálogo (`sci` en `primos-data.js`), que es la que entra en las cuentas: el lagarto es un lagarto ocelado; el delfín, un mular; el tiburón, un tiburón blanco; el cocodrilo, del Nilo. La excepción es la arquea de Asgard: el catálogo pone el grupo cuya fecha se usa, las Hodarchaeales, y la imagen será la de una arquea de Asgard que se ha cultivado y fotografiado, de otra rama. Cuando entre, la exposición tiene que decirlo.

## Estilo y prompt

Los de «Órdenes de magnitud», sin cambios: la guía de estilo de aquella guía (ilustración con volumen, colores naturales, luz desde arriba a la izquierda, un solo sujeto entero y centrado, animales de perfil mirando a la derecha, sin texto) y sus bloques fijos de composición, estilo, fondo y exclusiones, copiados tal cual. De cada prompt solo cambia el principio, que describe al sujeto.

Lo que enseñaron aquellos lotes vale aquí: describir lo que se tiene que ver, sin adjetivos de grado; dar en cifras las proporciones que importan; decir las cuentas (dedos, aletas, hendiduras); y no nombrar nada que no se quiera ver dibujado.

## Formato

- **Lo que se genera:** como en «Órdenes de magnitud». PNG, cuadrado, de 1 024 px de lado o algo más, sobre el fondo liso que pide el prompt, sin retocar ni recortar. Nombre: `<id>.png`.
- **Lo que se incrusta:** la imagen recortada al sujeto, con transparencia, a **192 px** en su lado mayor y en AVIF de calidad 50, en `primos-imagenes/<id>.avif`. Con 192 px sobra: el lienzo se pinta a doble densidad como mucho (116 px para los 58 del dibujo) y el selector la enseña a 30 px (90 en una pantalla de triple densidad). Las ocho del lote 1 pesan entre 2,3 y 9,5 KB: 4,0 de media y 32,3 KB entre todas. A 192 px la compresión suaviza el detalle más fino (las escamas del cocodrilo); al tamaño al que se ven no se nota.
- **La herramienta** que recorta y reduce es [`primos-imagenes-gen.py`](primos-imagenes-gen.py). El recorte no es suyo: carga el de la herramienta de «Órdenes de magnitud» (`../escalas/escalas-imagenes-gen.py`), que quita el fondo liso y deja transparencia parcial solo en el filo. Lo que necesita saber de cada original está en [`primos-imagenes-tabla.json`](primos-imagenes-tabla.json): de qué lote es, lo que mide y si tiene huecos de verdad por los que se ve el fondo (los claros de la copa del roble). Los originales se guardan fuera del repositorio.

## Cómo se incorpora un lote

1. Revisar cada imagen (lista de abajo) antes de darla por buena. La que no vale no entra: se apunta por qué y se corrige su prompt.
2. Dejar los originales que valen en una carpeta, cada uno como `<id>.png`, y escribir su fila en `primos-imagenes-tabla.json`.
3. `python3 primos/primos-imagenes-gen.py <carpeta> [id …]`, que recorta, reduce y guarda cada una en `primos-imagenes/<id>.avif`. Con `--png <carpeta>` deja además el recorte a tamaño original, para mirarlo sobre un color chillón: ahí se ve si ha quedado fondo dentro o un cerco en el filo.
4. `node primos/primos-check.js`: exige que cada archivo de esa carpeta sea de un ser vivo del catálogo y tenga su fila en la tabla, que sea un AVIF con transparencia y 192 px de lado mayor, y que no pase del tope de peso (14 KB cada una, 7 de media); dice cuántos seres vivos tienen ya imagen.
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

**Cuándo no vale.** Cuando el fallo se distingue en la imagen que se incrusta (192 px) o cuando toca lo que la exposición cuenta de ese ser vivo. Un detalle equivocado que a 192 px no se distingue (una uña de más) se apunta en la revisión del lote y no obliga a repetirla.

## Lote 1: los prompts

El principio de cada uno, que es lo que cambia; el prompt entero, con los bloques fijos, está en el CSV. Son los que se usaron, salvo el del chimpancé, que es el corregido.

#### `chimpance` · Chimpancé (*Pan troglodytes*)

```text
An adult common chimpanzee walking on all fours in exact side view, facing right, in the knuckle-walking posture: long straight arms with the hands folded so that the knuckles rest on the ground, shorter bent legs, a sloping back that is higher at the shoulders than at the hips, and no tail. Each foot rests flat on the ground and is shaped like a hand: four long toes pointing forwards and a big toe that sticks out to the side like a thumb, with a wide gap between the big toe and the other four. The head is carried low and forward, directly in front of the shoulders, so that no neck shows, and looks ahead. The face is bare and dark tan: a heavy brow ridge; a flat nose that does not stand out from the face, just two nostrils on the front of the muzzle; a broad, rounded muzzle that juts forward, with a long upper lip and a wide mouth; and large rounded ears that stand out from the head. Natural chimpanzee proportions, not a cartoon. Coarse coat in a dark warm brown with clearly lighter brown highlights along the back, the shoulders and the arms; bare hands and feet in dark tan.
```

Comprobar: sin cola; **los pies, con el dedo gordo separado de los otros cuatro, como un pulgar**; la nariz, plana, sin puente ni punta; los brazos, más largos que las piernas; el pelaje, que se distinga del fondo. Un chimpancé es casi negro: el prompt lo aclara a propósito, como se hizo con los asteroides.

Es el segundo prompt. El primero no decía nada de los pies, de la nariz ni del cuello, y el generador los puso de persona («Lote 1: la revisión»).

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

## Lotes 6 a 8: los prompts

El principio de cada uno; el prompt entero, con los bloques fijos, está en el CSV. Se escribieron con lo que enseñó el lote 1: cada uno describe las manos, los pies y la cara, pide las cuentas que importan (dedos, patas, aletas, agujeros) y pone un color oscuro donde el animal es negro (la salamandra, la bigotera del halcón, el babero del gorrión), por la regla del fondo. Tres cambian el encuadre, y su «Comprobar» dice por qué: la culebra va enroscada, la escolopendra se ve desde arriba y del ginkgo se dibuja una rama.

### Lote 6: mamíferos y aves

#### `gorila` · Gorila occidental (*Gorilla gorilla*)

```text
An adult male western gorilla walking on all fours in exact side view, facing right, in the knuckle-walking posture: a massive chest and shoulders, long straight arms with the hands folded so that the knuckles rest on the ground, shorter bent legs, a back that slopes down from the high shoulders to the hips, and no tail. Each foot rests flat on the ground and is shaped like a hand: four toes pointing forwards and a big toe that sticks out to the side like a thumb, with a gap between the big toe and the other four. A large head carried low in front of the shoulders, so that no neck shows, with a tall rounded crest on top of the skull; a heavy, straight brow ridge; a flat, broad nose with large flared nostrils; small ears set close to the head; and a muzzle that juts forward only a little. Natural gorilla proportions, not a cartoon. Coat in a deep warm grey-brown with clearly lighter highlights on the shoulders and arms, a reddish-brown cap on the crown, and a broad silver-grey saddle across the lower back; bare face, hands and feet in dark slate grey.
```

Comprobar: la cresta de la cabeza y la silla plateada de la espalda (un macho adulto); los nudillos en el suelo; **el dedo gordo del pie, separado como un pulgar**; la nariz, ancha y plana, con las ventanas grandes; sin cuello a la vista; sin cola. Al lado del chimpancé tiene que verse que es otro: más macizo, con cresta y orejas pequeñas.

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
An adult rock hyrax standing on all fours in exact side view, facing right: a compact, rounded, stocky body with no visible tail; short legs; a short, rounded head with a blunt snout, a dark eye and small rounded ears that barely stand out from the fur; four toes with short nails on each front foot and three on each hind foot, on rubbery dark soles. Natural proportions, not a cartoon. Dense, coarse fur in a grizzled grey-brown, paler buff on the throat and belly, with a small patch of darker brown hair in the middle of the back.
```

Comprobar: **sin cola**; las orejas, pequeñas y redondas (que no parezca un conejo); cuatro dedos delante y tres detrás; el cuerpo, compacto. Tiene que parecer lo que es, un animal que pasa por roedor sin serlo.

#### `armadillo` · Armadillo de nueve bandas (*Dasypus novemcinctus*)

```text
An adult nine-banded armadillo walking in exact side view, facing right: a body covered by a bony shell made of a rounded shield over the shoulders, a rounded shield over the hips, and between them nine narrow, movable bands that run across the back from side to side; a small head with a long, narrow, pointed snout and an armoured plate on top; tall, upright, oval ears; short legs with strong claws, four toes on each front foot and five on each hind foot; and a long, tapering tail covered with rings of bony plates. Natural proportions, not a cartoon. Shell in a warm greyish tan with paler yellowish edges to the bands and plates, and sparse pale hairs on the pinkish-grey skin between them.
```

Comprobar: **nueve bandas** entre los dos escudos; la cola, larga y anillada; el hocico, largo y estrecho; las orejas, de pie. Que no se enrolle en una bola: eso lo hace otro armadillo, y este no puede.

#### `gorrion` · Gorrión común (*Passer domesticus*)

```text
An adult male house sparrow standing in exact side view, facing right: a small, plump body, a rounded head and a short, thick, cone-shaped beak; a grey crown, a broad chestnut-brown band that runs from behind the eye down the side of the neck, pale grey cheeks, and a very dark brown bib on the throat and upper breast; back and wings in warm brown streaked with darker brown and buff, with a single narrow white bar across each wing; plain pale grey underparts; a medium-length, square-ended brown tail; and two thin pinkish-brown legs, each with three toes pointing forwards and one backwards. Natural proportions, not a cartoon.
```

Comprobar: un macho (el babero oscuro y la banda castaña); el pico, corto y cónico; tres dedos hacia delante y uno hacia atrás; sin rama ni suelo.

#### `halcon` · Halcón peregrino (*Falco peregrinus*)

```text
An adult peregrine falcon standing upright in exact side view, facing right: a compact, powerful body; a rounded head with a short hooked beak that has a small tooth-like notch on the cutting edge of the upper bill, a yellow fleshy patch at the base of the beak and a yellow ring around the large dark eye; long, pointed wings folded along the body with their tips reaching almost to the end of the tail; a medium-length tail; and strong yellow feet, each with three long toes pointing forwards and one backwards, ending in dark curved claws. Natural proportions, not a cartoon. Dark slate-grey hood over the head and a broad dark slate-grey stripe that hangs down from the eye like a moustache, contrasting with white cheeks and throat; blue-grey back and wings; pale cream underparts finely barred with grey.
```

Comprobar: **la bigotera** oscura bajo el ojo; las alas, largas y en punta; patas y cera amarillas; la cabeza, pequeña. Al lado del águila tiene que verse que es otra ave: más pequeña de cabeza y de pico.

#### `aguila` · Águila real (*Aquila chrysaetos*)

```text
An adult golden eagle standing upright in exact side view, facing right: a large, heavy body; a strong head with a deep, hooked beak, grey with a darker tip and a yellow fleshy patch at its base, and a fierce brow over the eye; broad, long wings folded along the body; legs covered with feathers all the way down to the toes, like trousers; and big yellow feet, each with three toes pointing forwards and one backwards, ending in long, dark curved talons. Natural proportions, not a cartoon. Deep chocolate-brown plumage with lighter brown edges on the wing feathers, and golden-buff feathers on the back of the head and the nape.
```

Comprobar: **las patas, emplumadas hasta los dedos**, que es lo que distingue a un águila de este género; la nuca dorada; el pico, grande y ganchudo, con la base amarilla. Que no parezca un halcón ni un buitre.

### Lote 7: reptiles, anfibios, peces y animales de mar

#### `tuatara` · Tuátara (*Sphenodon punctatus*)

```text
An adult tuatara standing on its four legs in exact side view, facing right, with the body raised just off the ground: a robust, lizard-like body; a large, broad head with a blunt snout and a large dark eye; a crest of soft, pale, triangular spines running from the back of the head along the neck and the back and on down the tail; strong legs, each foot with five toes ending in claws; and a thick tail, as long as the head and body together, tapering to a point. Natural proportions, not a cartoon. Olive-green to grey-green skin covered with small granular scales and scattered small pale yellowish spots; the crest spines in pale cream.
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
An adult West African lungfish in exact side view, facing right, swimming level: a long, eel-like, rounded body; a blunt, rounded head with a small eye; two pairs of long, thin, thread-like fins, one pair just behind the head and one pair near the vent, each like a slender whip; and a single continuous fin that runs along the back, around the pointed tip of the tail and along the underside. Natural proportions, not a cartoon. Smooth skin with small scales, olive-brown on the back and the flanks with scattered darker brown spots, and a paler yellowish belly. No water surface.
```

Comprobar: **las dos parejas de aletas como hilos**, que una anguila no tiene; una sola aleta que rodea la cola; el cuerpo, de anguila.

#### `lamprea` · Lamprea marina (*Petromyzon marinus*)

```text
An adult sea lamprey in exact side view, facing right, swimming level: a long, eel-like, rounded body with no paired fins at all; a head with no jaws, ending in a round, funnel-shaped sucking mouth that faces forwards and down, rimmed with small teeth; a small eye; a row of seven small round gill openings behind the eye; and two low fins on the rear half of the back, the second one running into the small tail fin. Natural proportions, not a cartoon. Smooth, scaleless skin, mottled olive-brown and yellowish grey on the back and the flanks, with a pale belly. No water surface.
```

Comprobar: **siete agujeros** en fila detrás del ojo; la boca, un embudo redondo, sin mandíbulas; ninguna aleta par; dos aletas en el lomo, atrás. Que no parezca una anguila (que tiene mandíbulas y aletas pectorales).

#### `ascidia` · Ascidia (*Ciona intestinalis*)

```text
A single adult sea squirt of the species Ciona intestinalis standing upright, seen from the side: a soft, elongated, tube-shaped body like a slender vase, about four times as tall as it is wide, attached at its base by a small, irregular holdfast; at the top, two short tube-shaped openings: one at the very tip, pointing upwards, and the other a little lower on one side, pointing sideways and upwards; the body wall is thin and translucent, so that a faint pale shape of the internal organs shows through. Natural proportions, not a cartoon. Translucent pale yellowish-white body, with bright yellow-orange rims around both openings. No rock.
```

Comprobar: **las dos aberturas**, una en la punta y otra más abajo; el cuerpo, translúcido; derecha y sin roca. Es el adulto: la larva, que es la que nada como un renacuajo, no.

#### `anfioxo` · Anfioxo (*Branchiostoma lanceolatum*)

```text
An adult lancelet in exact side view, facing right: a small, slender, laterally flattened body shaped like a lance, pointed at both ends, with no distinct head, no eyes, no jaws and no paired fins; a low fin ridge along the whole back that continues around the tail and along the rear underside; at the front end, a fringe of short, thin tentacles hanging below the mouth; along the body, a regular series of V-shaped muscle blocks pointing forwards, clearly visible through the skin. Natural proportions, not a cartoon. Translucent, pale pinkish-white body with a slight pearly sheen. No sand, no water surface.
```

Comprobar: **los bloques de músculo en forma de V** a lo largo del cuerpo; las dos puntas; sin ojos, sin cabeza marcada y sin aletas pares. Que no parezca un pez.

#### `coral` · Coral rojo (*Corallium rubrum*)

```text
A single small colony of precious red coral standing upright, seen from the side: a short, branching, tree-like skeleton that rises from a small base and divides into several thick, slightly irregular branches and shorter side branches, all in one plane like a small fan; along the branches, many tiny white polyps open, each a small translucent white flower with exactly eight feathery tentacles. Natural proportions, not a cartoon. Branches in a deep, saturated coral red with a smooth surface, and the polyps in translucent white. No rock, no water surface.
```

Comprobar: **los pólipos blancos de ocho tentáculos plumosos**: es lo que dice que es un animal; las ramas, rojas; sin roca. Que no parezca una planta ni un coral de arrecife.

### Lote 8: gusanos, un ciempiés, un hongo, plantas, un alga y una arquea

#### `lombriz` · Lombriz de tierra (*Lumbricus terrestris*)

```text
A single adult common earthworm lying stretched out in a gentle S-shaped curve, seen from the side: a long, soft, cylindrical body made of many narrow ring-shaped segments; the front end slightly thicker, rounded and pointed; the rear end slightly flattened; about a quarter of the way back from the front, a smooth, thicker band, lighter in colour, that wraps around the body like a saddle. No legs, no eyes. Natural proportions, not a cartoon. Moist, slightly glossy skin in a reddish brown, darker and redder towards the front, paler pinkish underneath, with a faint iridescent sheen. No soil.
```

Comprobar: **los anillos** del cuerpo; la banda más gruesa, hacia un cuarto del largo desde la cabeza; sin patas ni ojos. Al lado del nematodo tiene que verse que este tiene anillos y aquel no.

#### `nematodo` · Nematodo (*Caenorhabditis elegans*)

```text
A scientific model of a single adult Caenorhabditis elegans roundworm, as seen through a microscope but drawn as a clean illustration, lying in a gentle S-shaped curve: a slender, smooth, unsegmented, cylindrical body that tapers to a rounded point at the front and to a long, fine, sharp point at the tail; transparent body wall, through which a muscular throat with two round swellings near the front end, the gut running along the body and a row of oval eggs in the middle of the body are visible. Natural proportions, not a cartoon. Translucent pale greyish-white body with the internal organs in soft pale amber and grey.
```

Comprobar: **sin anillos**, liso; la cola, en punta fina; el cuerpo, transparente, con la faringe y los huevos dentro. Es un modelo: mide un milímetro.

#### `escolopendra` · Escolopendra (*Scolopendra cingulata*)

```text
An adult Mediterranean banded centipede seen from directly above, with its head facing right and its body in a gentle curve: a long, flattened body made of a head and twenty-one segments, each segment with exactly one pair of legs spreading out to the sides, twenty-one pairs in all; the last pair of legs longer and stretched out backwards; on the head, two long, thin antennae pointing forwards and a pair of curved venom claws folded under the front. Natural proportions, not a cartoon. Each segment in yellowish olive-green with a broad dark greenish-brown band along its rear edge, so that the body looks banded; head and venom claws in reddish brown; legs and antennae in yellow-orange.
```

Comprobar: **veintiún pares de patas, uno por segmento**; las dos antenas; el último par, largo y hacia atrás; las bandas. Vista desde arriba a propósito: de perfil, las patas no se cuentan.

#### `colmenilla` · Colmenilla (*Morchella esculenta*)

```text
A single fresh yellow morel standing upright, seen from the side: a cap shaped like an elongated egg, about one and a half times as tall as it is wide, covered all over with a honeycomb of irregular deep pits separated by thin ridges; the cap joins the top of the stem directly, with no gap and no skirt; a thick, pale, slightly wrinkled stem, a little wider at the base. Natural proportions, not a cartoon. Cap in a warm yellow-ochre with the pits slightly darker and browner; stem in pale cream. No soil, no grass.
```

Comprobar: **los alvéolos** del sombrero, como un panal; el sombrero, pegado al pie; una sola. Al lado del champiñón tiene que verse que es otra cosa.

#### `ginkgo` · Ginkgo (*Ginkgo biloba*)

```text
A short twig of a ginkgo tree, seen from the side and slightly from above: a woody twig with a few short, stubby side shoots, from each of which grows a cluster of four to six leaves on long, slender stalks; every leaf is shaped like an open fan, wider than it is long, with a wavy outer edge divided into two lobes by a notch in the middle, and many fine veins that run from the stalk to the outer edge, forking as they go, with no midrib. Natural proportions, not a cartoon. Leaves in a bright fresh green with yellow-green highlights; twig in grey-brown. No seeds, no ground.
```

Comprobar: **las hojas en abanico, con la muesca** del medio y los nervios que se abren sin nervio central; sin semillas. Es una rama y no el árbol entero, como el arroz es un grano: entero, no se distinguiría de otro árbol.

#### `licopodio` · Licopodio (*Lycopodium clavatum*)

```text
A small clump of stag's-horn clubmoss seen from the side: a short length of creeping stem from which several upright stems rise and fork into two again and again; every stem densely covered with tiny, narrow, pointed leaves arranged in tight spirals, each leaf ending in a fine pale hair; at the top of some upright stems, a long, thin, bare stalk carrying two slender, pale yellow, cylindrical cones side by side, like a small fork. Natural proportions, not a cartoon. Stems and leaves in a bright yellowish green; cones in pale straw yellow. No soil.
```

Comprobar: **los conos amarillos en pareja**, en lo alto de un tallo desnudo; las hojas diminutas que cubren los tallos. Que no parezca un pino pequeño ni un musgo.

#### `lechuga` · Lechuga de mar (*Ulva lactuca*)

```text
A single thallus of sea lettuce seen from the side, as if floating upright: a thin, broad, irregular sheet only two cells thick, with strongly ruffled, wavy edges, like a crumpled lettuce leaf, attached at the bottom by a tiny disc-shaped holdfast; the sheet is translucent, so that its folds show as lighter and darker greens where it overlaps itself. Natural proportions, not a cartoon. Vivid, bright emerald green, paler and more translucent at the edges. No rock, no water surface.
```

Comprobar: **una lámina fina y translúcida**, ondulada en los bordes; verde vivo; sin tallos ni nervios, que no parezca una hoja de lechuga de verdad ni una planta.

#### `asgard` · Arquea de Asgard (*Hodarchaeales*)

```text
A scientific model of a single cell of an Asgard archaeon of the kind grown in the laboratory, drawn as a clean illustration: a tiny, smooth, round cell body from which several long, thin, flexible, branching protrusions extend in different directions, each several times as long as the cell is wide, some of them with small round swellings along their length. No nucleus, no flagellum. Natural proportions for this microbe, not a cartoon. Cell body in a soft pale lavender with a pearly sheen; protrusions slightly paler and translucent.
```

Comprobar: **una sola célula, redonda, con prolongaciones largas y ramificadas**; sin núcleo ni flagelo; que no parezca un virus ni una neurona. Es un modelo y, además, de otra rama: la fecha es la de las Hodarchaeales, y la imagen será la de una arquea de Asgard que se ha cultivado y fotografiado. Cuando entre, la exposición tiene que decirlo.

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

Las descripciones de los 24 prompts de los lotes 6 a 8 también se escribieron de memoria. Lo que decide si cada imagen vale, lo que dice su «Comprobar», se coteja con una fuente al revisar su lote, como se hizo con el lote 1.
