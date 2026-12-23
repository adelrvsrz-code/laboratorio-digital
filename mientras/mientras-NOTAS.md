# Mientras tanto — notas de diseño

Decimoctava exposición del laboratorio. Prefijo `mientras-`, rutas `/mientras-tanto/` y `/en/meanwhile/`. Versión 1, del 23 de diciembre de 2026; revisada ese mismo día, ya publicada, con un segundo cotejo de fechas y la crítica de otro lector (ver «Revisión del 23 de diciembre»). Sale de un encargo del autor: «Hace cuánto» se le quedaba en poco, y una persona le había dicho que quería referencias fáciles de «qué estaba pasando en el mundo cuando…». Pidió intervalos que se solapan (los Reyes Católicos y, en una línea paralela, el Imperio azteca), con sucesos como puntos dentro de cada uno, y avisó de que llevaba bastante verificación. Se le entregaron un plan y un prototipo con tres sitios donde ponerla, y eligió «Página propia, enlazada». El nombre, el prefijo y las rutas iban en el plan y no los objetó. Lo que cambió al construirla está en «Cambios respecto al plan».

## La idea que organiza todo

La historia se aprende por capítulos, y cada capítulo es de un lugar. Lo que casi nadie tiene en la cabeza es qué capítulos son a la vez. Aquí se ponen trece lugares en paralelo, con sus estados como bandas, y se corta por un año.

El elemento memorable es **el corte**: una línea quieta que cruza los trece carriles. Se arrastra el tiempo por debajo y, en cada lugar, dice quién estaba. Solo deja su sitio junto a los dos extremos de la historia, donde ya no queda tiempo que arrastrar. Puede durar tres cosas:

- **Un año.** «En 1492, cuando Colón llegó a América y cayó Granada, coincidían…».
- **Una vida**, de 80 años: qué alcanzó a ver quien nació en un año.
- **Lo que duró lo elegido**: un imperio o un reinado. Mientras existió el Imperio azteca pasaron por Roma 12 papas.

Se entra por la pregunta, «Qué pasaba en el mundo cuando…», y una lista de 142 sucesos que la completan.

Poner la historia en columnas paralelas es una idea muy antigua, y no se dice en ningún sitio que esta sea la primera página que lo hace.

## Archivos

- `mientras-data.js`: el eje, los trece lugares, las fuentes, los hitos, los estados, los reinados, los imperios con color, los sucesos que vienen de «Hace cuánto» y el recorrido. Cada fecha lleva al lado quién la da. Sin texto.
- `mientras-mat.js` (`MTT`): las cuentas. Funciones puras, sin DOM ni texto.
- `mientras-textos.es.js` y `mientras-textos.en.js`: todo lo que se lee.
- `mientras-app.js`: estado, medida, dibujo en un `canvas`, arrastre, lectura, fichas, buscador, recorrido, enlace y memoria.
- `mientras-partes.js`: carga las piezas para el ensamblado, la comprobación, las notas del sitio y «Hace cuánto». Lee de `tiempo-` los 24 sucesos de historia escrita, y le da a cambio la frase «A la vez».
- `mientras-lecturas.js`: las 2 263 lecturas, tecleadas otra vez y ordenadas por página. Solo lo usa la comprobación.
- `mientras-styles.css`, `mientras-template.html`, `mientras-build.js`, `mientras-check.js`.

No hay imágenes ni sonido. Cada página pesa unos 262 KB (90 comprimida).

## Modelo de datos (`mientras-data.js`)

**Una fecha es una lista de lecturas**, cada una con quién la da: `met+lmex:1521` o `met:~1427 ucsd+lazt:1428`. Negativo, antes de Cristo; `~`, la fuente dice «hacia»; `a/b`, la fuente da un intervalo. La de un reinado lleva sus dos extremos: `vat+ne:1492..1503`.

- Un `~` en «ca. 1372–1391» vale para los dos años, salvo que la misma página dé el otro sin él en otro sitio. «Siglo VII» se escribe `600/700`.
- `met` es la cronología del museo Met de la región de ese lugar en el periodo de ese año (`MTT.pagina`); `met.egi`, la de otro lugar; `met.07cam`, una página concreta.
- `FUENTES` da, de cada clave, la institución que responde de ella y su página.

**Los hitos** (`HITOS`, 316, más los 24 de «Hace cuánto») son los sucesos con que empieza o acaba cada estado, y los que se señalan aunque no abran ni cierren ninguno. **Un estado** (`ESTADOS`, 216) no lleva fechas: dice con qué hito empieza y con cuál acaba. Así 1453 está escrito una vez, y Bizancio acaba y Constantinopla cae el mismo año porque son lo mismo. **Un reinado** (`REINADOS`, 336) sí lleva las suyas.

Opciones que conviene conocer:

- `c`, el imperio que da color; `m`, «es el mismo estado que ese de otro lugar» (los partos de Irak son los de Irán); `o`, el orden si dos coinciden; `v: 1`, el que se nombra si hay varios; `v: -1`, el que hoy se llama como su lugar y en una frase no dice nada («México, en México»); `d: 1`, el que su fuente da por no confirmado (la dinastía Xia): se dibuja más tenue y ninguna frase lo nombra; `r: 1`, el estado del que son los reinados de la lista de su lugar mientras comparte la fila con otros (los reyes de Castilla no lo son de Aragón ni de Granada).
- En un reinado, `t` es el tratamiento que lleva en una frase (papa, sogún, emperador); `durante` lo recorta al estado en el que reinó, y `g` marca lo que fue un gobierno y no un reinado (la Convención y el Directorio). `de` dice de qué estado de su fila es, cuando no se deduce (dos listas a la vez, como los Qara Qoyunlu y los timúridas; o un reinado que dura más que su estado, como el de Pío IX), y `ajeno: 1`, que no es de ninguno de los que tiene dibujados (Alejandro, José I Bonaparte, Sher Shah).
- En un lugar, `prestado` dice de quién son sus reyes durante un estado: en México, entre 1521 y 1821, los de España. `todos` dice entre qué años no falta ninguno.

| Lugar | Estados | Reinados (los de 1400 a 1800) | Años sin reinado entre 1400 y 1800 | La lista está completa |
|---|---|---|---|---|
| México | 8 | 11 (10) y los de España | ninguno | 1372–1521 |
| Andes | 11 | 4 (4) y los de España | 1400–1438 | 1438–1533 |
| África occidental | 9 | 16 (13) | 1400–1464, 1591–1712, 1755–1770, 1787–1790 | |
| España | 22 | 25 (16) | 1400–1406 | desde 1406 |
| Francia | 17 | 22 (18) | ninguno | desde 1380 |
| Italia | 19 | 64 (49) | 1415–1417 | 1417–1878 |
| Turquía | 10 | 38 (28) | 1403–1413 | desde 1413 |
| Egipto | 25 | 22 (8) y los sultanes | 1496–1501 | |
| Irak | 24 | 8 (1) y los de Irán o los sultanes | 1410–1469, 1490–1508 | |
| Irán | 20 | 34 (25) | 1490–1501, 1747–1750, 1794–1796 | 1501–1722 |
| India | 15 | 28 (24) | 1412–1414 | 1414–1553 |
| China | 21 | 33 (21) | ninguno | desde 1368 |
| Japón | 15 | 31 (26) | 1425–1429, 1443–1449, 1565–1568, 1598–1603 | 1368–1868 |

Los años sin reinado son de tres clases, y la ficha «Los reinados» lo dice: nadie mandaba en todo el lugar (los Andes antes de Pachacútec), había guerra por el trono (Turquía de 1403 a 1413) o no se ha encontrado una fuente que lo diga (África occidental antes de 1464). La comprobación lleva la lista: un hueco nuevo es un error.

## Las cuentas (`mientras-mat.js`)

**Un año es un tramo**, de 1492,0 a 1493,0. Lo que pasa en un año se coloca en su mitad, porque de muchos sucesos no se sabe el día, y un corte por un año pasa por ahí. No hubo año cero: `num` y `ano` pasan de los años de los libros a una cuenta seguida, y al revés.

**En un año de relevo manda quien llega.** En 1516 el corte dice Carlos I. Es una regla y no un dato, y hacía falta una: dos reyes en un mismo año, los dos con su nombre, llenarían la mitad de los carriles.

**China cuenta años enteros** (`eras: true`). Las listas dan eras, no reinados: la de un emperador empieza el año nuevo siguiente a la muerte del anterior y llega hasta el final de su último año. Kangxi, de 1662 a 1722, son 61.

**Cuando las fuentes no coinciden**, un estado se da por presente en lo más ancho que dicen, y el borde se desvanece a lo largo del desacuerdo. Si uno releva a otro, los dos se reparten esa duda por la mitad (`relevo`): ningún año queda sin nadie ni con los dos. Se comprueba año a año en los 428 relevos.

**El dibujo puede enseñar una duda; una frase, no.** Un suceso con dos fechas se enciende en todos los años de su duda, pero la lectura solo lo da por ocurrido si sus fuentes coinciden (`justo`), y solo nombra a quien todas dan por presente ese año (`firme`). Lo que se ha elegido se dice siempre y, si es dudoso, la frase empieza por «Hacia».

**La frase de los imperios sigue la misma regla** (`imperios`): «Roma estaba en…» solo cuenta los lugares donde todas las fuentes dan ese año su banda. Hay una excepción, y no es una duda: cuando en un lugar el imperio pasa de una banda suya a otra (en Egipto, del Imperio romano a Bizancio, en 330 o en 395 según quién lo cuente), las fuentes discrepan en cuándo cambia de nombre, no en que esté. Ahí se sigue diciendo.

**De qué estado es cada gobernante** (`deQuien`). El rótulo del corte y «Lugar por lugar» ponen a cada gobernante con su estado, y un paréntesis afirma más que dos nombres seguidos, así que solo se pone si se sabe. Se sabe de tres maneras: lo dice el reinado (`de`, `durante`), y entonces vale mientras alguna fuente dé ese estado por presente; o en su fila hay un solo estado ese año; o hay varios y uno solo está marcado como el de la lista (`r`). En los dos últimos casos se exige además que el reinado y el estado sean firmes ese año y que coincidan más que un instante: en un año de relevo no se une a nadie, porque se uniría al rey que llega con el estado que se va, o al que se va con el que llega. Un reinado `ajeno` no se une nunca.

**A quién nombrar cuando no caben trece** (`elige`): un reinado antes que un estado, y los lugares por un orden fijo que reparte los continentes. Quien reina en varios sitios se nombra en su casa, y un imperio que ocupa cinco lugares, una vez.

**En la frase de un suceso, primero quien reinaba donde pasó** (`deCasa`): en 1492, los Reyes Católicos. Es a quien más se conoce, y los demás se sitúan por él; sin ese nombre, la primera frase que se lee al entrar daba seis que casi nadie ha oído. Si no consta quién reinaba, o si la frase ya lo dice («cuando Tamerlán saqueó Delhi»), el lugar del suceso no se nombra. Y si no caben más que uno o dos, el último sitio es para alguien de otro lugar. En las fichas no se hace: ahí «A la vez» quiere decir en otros sitios.

**Cuántos reinados hubo** en un tramo (`cuantos`) solo se cuenta donde la lista está completa, y cada rey, solo en su casa. En los demás sitios el número sería el de los que tenemos, y parecería el de los que hubo. Si no hay nada que contar, la lectura dice quién estuvo «a la vez» de principio a fin (`enteros`).

**Dónde cae la línea del corte** (`corteX`). La línea tiene un sitio, a un tercio del ancho, y en medio de la historia no sale de él: lo que se mueve es el tiempo. Junto a los extremos es al revés. El dibujo se queda quieto, sin enseñar nada de antes del 3400 a. C. ni de después de hoy, y la que se mueve es la línea, hacia el borde. Es la cuenta de una cámara que no se sale de lo que hay que ver, y de ella sale lo demás: la línea nunca corre más que el tiempo, así que el dibujo no retrocede; y cuando la historia entera cabe entre los dos topes de la línea, el dibujo ya no se mueve y todo el camino lo hace ella. `corteAno` es la misma cuenta al revés, para quien coge la línea y se la lleva, y `corteCasa` dice entre qué años está la línea en su sitio: solo ahí vale el impulso de un arrastre.

**Hasta dónde llega la línea** lo decide su rótulo (`linea`, `aIzquierda`), que va del lado en que tiene más sitio. La línea solo llega al borde si en el peor punto, a medio camino, al rótulo le quedan a cada lado 19 veces el cuerpo de su letra. Si no, se para donde le queda ese sitio a la derecha, y en un móvil de pie eso es no moverse, o casi. Hacia el primer año solo se mueve donde los nombres de los lugares tienen su columna: en las otras dos disposiciones van escritos a su izquierda. El margen que deja al llegar a hoy no pasa de lo que sobra con la historia entera en la escala más alejada, y por eso ahí cabe de un extremo al otro (`seVeTodo`).

## Cómo funciona la aplicación (`mientras-app.js`)

- **Un `canvas`**, y tres disposiciones, las del laboratorio: ancha, con los nombres en una columna; estrecha y baja, con el nombre de cada lugar encima de su banda. Si al dibujo le falta alto, la interfaz se aprieta por pasos (`APRIETO`), midiendo.
- **En medio de la historia el corte no se mueve: se mueve el tiempo.** Está a un tercio del ancho, así queda más sitio para lo que vino después. Junto al 3400 a. C. y junto a hoy el dibujo ya no tiene adónde ir, y la que se va hacia el borde es la línea (`MTT.corteX`): el presente llena la pantalla en vez de dejar dos tercios en blanco. Al soltar, se asienta en mitad del año.
- **Arrastrar mueve el tiempo, y la línea se deja coger.** El mismo gesto lleva al mismo año se mueva el dibujo o no. Donde el dibujo está quieto, la línea va al revés que el dedo; por eso allí, fuera de su sitio, también se puede coger (a 22 px o menos, que es un dedo) y llevarla: va con el puntero hasta el extremo o hasta su sitio y se queda donde se suelta, sin impulso. Con el ratón, el cursor lo avisa. El impulso de un arrastre rápido es del dibujo: se acaba donde el dibujo se para, y con la línea fuera de su sitio no lo hay (decisión 34).
- **Los reinados asoman** debajo de los estados cuando la escala deja verlos (medio píxel por año) y se retiran al alejarse.
- **El rótulo del corte** dice, en cada lugar, quién reinaba y en qué estado: «Juan II (León y Castilla) · Corona de Aragón, Reino de Granada». Cada gobernante lleva entre paréntesis su estado, y solo el suyo (`MTT.deQuien`); los demás estados de la fila van detrás, y quien no tiene estado que se sepa, después de los que lo tienen. Lo que no todas las fuentes dan por presente ese año se escribe más apagado, y un estado sin confirmar, siempre. Se prepara de más largo a más corto y se pone el más largo que cabe. Va a la derecha de la línea; cuando esta se ha ido hacia hoy y le deja más sitio al otro lado, a su izquierda y acabado en ella (`MTT.aIzquierda`).
- **El año grande cuelga de la línea.** Cuando esta se acerca al borde y a su derecha ya no cabe con su «hace 36 años», se queda a la distancia justa para caber, y nunca más a la izquierda que con la línea en su sitio. El nombre del suceso de ese año va detrás solo si cabe.
- **Un suceso es un punto**; si toca a dos lugares, una puntada los une (Lepanto, el paso de Mansa Musa por El Cairo). Los de fuera de los trece van en su propia fila o, donde no hay sitio, en la regla.
- **Tocar algo lo elige** y, si es un estado o un reinado, el corte pasa a durar lo que duró. Tocar lo ya elegido abre su ficha. Tocar fuera lo suelta.
- **La lectura** tiene un alto fijo. Se prepara de más larga a más corta y se pone, midiendo, la primera que cabe entera. El año en curso se dice en presente («En 2026 coinciden…»), y un año de menos de cuatro cifras lleva «el año» delante («En el año 1…»).
- **«Lugar por lugar»** es la misma lectura sin límite de sitio, y lo que oye quien no ve el dibujo. Además, un texto que no se ve (`#live`) repite la lectura cada vez que el corte se detiene en una que no se ha dicho, 700 ms después de parar y se haya llegado como se haya llegado. Mientras se arrastra no dice nada, y la de entrada tampoco: está escrita en la página.
- **«Todo»** enseña la historia entera, y nada más: se aleja hasta que cabe, con el corte en su año y sin soltar lo elegido, y se queda pulsado (`aria-pressed`) mientras se ve entera. Pulsado otra vez, devuelve la escala que había, en el año en que esté entonces la línea. Donde la línea no puede moverse (un móvil de pie, con la tecla `t`: ahí no hay botón), el corte tiene que irse al 1700 a. C. y soltar lo elegido; la segunda pulsación lo devuelve todo si nadie se ha movido.
- **El aviso «Arrastra el tiempo»** se coloca midiendo: en la fila más cercana al centro que tenga sitio libre detrás de su rótulo y, si ninguna lo tiene, donde menos letra tape. En las pantallas estrechas y en las bajas mide 26 px de alto.
- **La lista de sucesos** va por siglos, y dentro, por el año más temprano de cada uno: un suceso fechado entre 2475 y 1475 a. C. va con los de 2475.
- **Los enlaces**: `#1492&e=america`, `#1492&z=330&v=vida`, `#1427&s=mex.azteca`. `z`, los años que se ven; `v=vida`, el corte de una vida; `e`, un suceso; `s`, un estado o un reinado, con su lugar delante. Los ids no se traducen. Todo se valida contra los catálogos, sin prototipo.
- **El teclado**: las flechas de lado mueven un año y, con mayúsculas, diez; las de alto acercan y alejan; `,` y `.`, el suceso anterior y el siguiente; `v`, un año o una vida; `b`, buscar; `l`, lugar por lugar; `Intro`, la ficha de lo elegido; `t`, toda la historia y, otra vez, volver; `r`, el recorrido; `i` y `?`, lo que queda fuera y la ayuda; `Escape` cierra o suelta.

## Decisiones y motivos

1. **Página propia, y no una sala de «Hace cuánto».** La eligió el autor entre tres. El motivo de recomendarla era la regla: en la logarítmica de «Hace cuánto», con la línea entera en un móvil, los treinta años de los Reyes Católicos miden 0,82 px, y los treinta de 1990 a 2020 salen treinta veces más anchos. Para ver qué coincide hace falta una regla de años iguales.
2. **Un carril es un lugar del mapa de hoy, y no un país ni una civilización.** Es lo que permite que los trece no cambien nunca de sitio y que Roma se vea en cinco a la vez. Los nombres son los de hoy porque son los que sirven para situarse; la ficha «Qué dice una banda» avisa de que en 1492 no había Irak, ni Italia.
3. **Trece.** En 390 × 664 dan 30 px por lugar, que es donde el nombre, la banda y el reinado todavía se leen. Con más, o sin reinados o con dos toques para ver cada uno. No son los trece más importantes, y se dice: faltan los mayas, los jemeres, Etiopía, Inglaterra, Alemania, Rusia y Corea.
4. **El color dice «es el mismo imperio», y nada más.** Solo lo llevan los que tienen banda en tres lugares o más: siete. Si lo llevaran también los de uno, el color diría «importante». La comprobación cuenta los lugares.
5. **Ninguna medida.** Ni población, ni superficie, ni riqueza. Una banda más ancha dura más, y nada más.
6. **Los nombres van sin adjetivos.** Ni «el Grande», ni «glorioso», ni «bárbaros», ni «decadencia». La comprobación busca esas palabras en los dos idiomas. Hay dos excepciones, y son nombres propios: la Revolución Gloriosa y Alejandro Magno.
7. **Dos fuentes por fecha, y sin promediar.** Dos páginas de la misma casa cuentan como una. La ficha dice quién da cada año y si coinciden.
8. **El borde es tan ancho como el desacuerdo.** De los 316 hitos, en 118 las fuentes no coinciden, y la mitad de esos desacuerdos es de 25 años o más. Muchos son de definición y no de datación: el sogunato Kamakura empieza cuando su fundador gana la guerra, en 1185, o cuando el emperador le da el título, en 1192. Sobre eso va la nota asociada.
9. **Los reinados, seguidos de 1400 a 1800, y sueltos fuera de ahí.** Es el tramo en que casi todos los lugares tienen lista. Antes y después van unos cuantos muy conocidos (Keops, Augusto, Mansa Musa, Napoleón), que son los que sirven de referencia.
10. **Quien reinó unos días o unos meses también está**, donde la lista está completa: Pío III, Taichang, Cuitláhuac, Luis I. Al elegir a alguien que empezó y acabó el mismo año, el corte dura ese año entero, y su trazo mide siempre al menos 2 px.
11. **Alejandro es un reinado, y no un estado.** Egipto, Irak, Irán y Turquía pasan del Imperio persa a él y de él a sus generales. En cada lugar empieza cuando lo conquista. Una banda «Alejandro y los Ptolomeos» diría que el rey de Macedonia era el primero de una dinastía que no fundó.
12. **Los reyes de Castilla, antes de 1479.** El carril de España lleva una sola lista, y es la de Castilla. Aragón tiene su banda, sin reyes. En Italia la lista es la de los papas, porque es la única seguida que hay allí.
13. **Los sucesos de ciencia no se copian.** Son los 24 de historia escrita de «Hace cuánto», con su nombre, su fecha y su fuente leídos de allí al ensamblar. Si allí cambia uno, cambia aquí.
14. **Y «Hace cuánto» gana una frase.** Las fichas de esos 24 sucesos dicen quién había a la vez y llevan un botón al mismo año de esta exposición. La frase la escribe `mientras-partes.js` con los textos de aquí, así que nunca dice otra cosa.
15. **Se abre en 1492**, con la llegada de Colón. Es el año del encargo, y en el que casi todo el mundo tiene un sitio donde apoyarse.
16. **«Una vida» son 80 años**, y no la esperanza de vida de cada época. La idea es que se pruebe con la de uno mismo. Ochenta es lo que dice el texto en cada sitio.
17. **El toque se atiende al levantar el dedo**, y el visor anula lo que el navegador manda detrás, como en el resto del laboratorio (`tiempo-NOTAS.md`, decisión 16). El arrastre se anula también: aunque con `touch-action: none` la página no se desplaza, Chromium toma un arrastre rápido por un impulso y se calla el toque siguiente. Lo vio primero la exposición de las mareas; aquí, donde lo normal es lanzar los años y pulsar un botón, se perdían 83 de cada 160 toques. Nació con su propia cura en el visor y, horas después, pasó a la base, que la pone en todas las exposiciones (`base/base-toque.js`; README, «Arrastres rápidos»).
18. **Las tipografías que llegan tarde.** Se vuelve a medir y a pintar en cada `loadingdone`, y no solo en `fonts.ready`.
19. **En el corte, cada gobernante va con su estado y solo con el suyo.** Antes el rótulo ponía a los gobernantes y, detrás, todos los estados de la fila: «Juan II · León y Castilla, Corona de Aragón, Reino de Granada» se leía como si reinara en los tres. Ahora el suyo va entre paréntesis. Un paréntesis afirma más que dos nombres seguidos, así que las 336 uniones se repasaron una a una. Varias habrían sido falsas con la regla sola: Pío IX en el Reino de Italia después de 1870, Ciro entre los medos, José I Bonaparte en la España de los Borbones, Sher Shah e Islam Shah en el Imperio mogol, Alejandro con los Ptolomeos y los seléucidas y, en el año de un relevo, Cuauhtémoc en Nueva España y Alfonso XII en el Sexenio. De ahí salen `de`, `ajeno` y la regla de los años de relevo. Donde no se sabe, no se une.
20. **Lo dudoso se apaga, no se quita.** En el rótulo del corte, el estado o el gobernante que no todas las fuentes dan por presente ese año va en un gris más bajo (4,9 a 1 sobre el fondo). La ayuda lo dice. Quitarlo dejaría el lugar en blanco justo en los años en que el dibujo enseña una banda.
21. **Un estado sin confirmar se dibuja y no se afirma** (`d`). La barra del museo Met dice «Xia dynasty (unconfirmed)», y la primera versión copió el año y no el aviso. Su banda va más tenue, ninguna frase la nombra, en el corte sale apagada y su ficha dice por qué.
22. **La frase de los imperios solo cuenta lo firme.** Decía «Los mongoles estaban en Irán y China» en 1345, cuando dos de las tres fuentes acaban el Irán mongol en 1335. Con los datos de hoy, de los 7 449 años-lugar en que un imperio tiene banda en dos lugares o más, la frase calla 130. El tramo largo es Roma en España, de 119 a 20 a. C.: las fuentes dan la conquista como un intervalo, de 219 a 19 a. C., y la frase no la da por hecha hasta que acaba. El dibujo enseña la banda con su borde. Lo demás son tramos cortos: Roma en Francia (54–52 a. C. y 482–483), los mongoles en China (1271–1279) y en Irán (1336–1343), y los años de relevo 641 y 1822.
23. **Dos bandas del mismo imperio no son una duda sobre el imperio.** Egipto pasa del Imperio romano a Bizancio en 330 o en 395, según la fuente; que Roma estaba allí lo dicen todas. La frase lo mantiene, y la comprobación lo vuelve a calcular por su cuenta.
24. **Córdoba son dos bandas**, el emirato y el califato, partidas en 929, que ya era un suceso. Con una sola, el rótulo «Emirato y califato de Córdoba» nombraba en el año 800 un califato que aún no había y, en 972, un emirato que ya no. Los otros rótulos que juntan siglos («Reino de Asturias y León», «Kushán y otros reinos») son los de sus fuentes y se quedan como están: partirlos pediría una lectura nueva.
25. **«Todo» es de ida y vuelta, y cae en el año que dice.** Soltaba lo elegido y no había modo de volver; además caía en 1701 a. C., un año antes que la parada del recorrido. Con el corte clavado a un tercio del ancho, para ver de un extremo al otro tenía que irse al 1700 a. C.: desde que la línea se mueve, ya no (decisión 32).
26. **El texto para un lector de pantalla se renueva al parar**, y no solo tras el teclado. Quien arrastraba, pulsaba un botón o llegaba por un enlace se quedaba con la lectura anterior.
27. **El aviso de arrastre no tapa rótulos.** Estaba en un sitio fijo y, en un móvil, caía encima de los de Turquía y Egipto. Se mide la letra que quedaría debajo y se busca dónde es cero.
28. **El presente, en presente.** «En 2026 coincidían» hablaba de hoy en pasado. Y «En 1 coincidían» no se entendía: «En el año 1».
29. **Junto a los extremos se mueve la línea, y no el dibujo.** Clavada a un tercio del ancho, en 2026 dejaba dos tercios de la pantalla en blanco. Ahora, al acercarse a hoy o al 3400 a. C., el dibujo se para en cuanto enseña el último año y la línea sigue sola hasta el borde. Se hace solo ahí por dos motivos: en medio de la historia no cambia nada (el dibujo es el mismo que antes, píxel a píxel), y la línea nunca corre más que el tiempo, así que nada de lo que se ve retrocede. A la escala con que se abre, en un ordenador, la línea sale de su sitio en los últimos 198 años y en los primeros 112.
30. **El rótulo del corte va del lado en que tiene más sitio, y un móvil de pie se queda como estaba.** Con la línea junto al borde, a su derecha no cabe nada. La primera versión pasaba el rótulo a la izquierda cuando a la derecha quedaban menos de 260 px; pero el 4,5 % de los rótulos enteros mide más que eso, y se habrían acortado teniendo sitio al otro lado. Ahora va donde más sitio tiene, y la línea solo llega al borde si a medio camino le quedan 19 veces el cuerpo de la letra a cada lado: unos 256 px con letra de 13,5, cuando el 95 % de los rótulos enteros mide menos de 237. A 1 366 px de ancho o más caben siempre enteros. En pantallas más estrechas, con la línea a medio camino, alguno sale en una de sus formas más cortas: en lo peor que se ha medido (600 × 900, a la escala más alejada), el 2,2 % de los 51 038, frente al 1,2 % que ya salía así con la línea quieta. Ninguno se corta. En un móvil de pie no hay ese sitio a ningún lado, y la línea no se mueve: allí lo que queda a su derecha no está vacío, es donde se lee quién reinaba.
31. **El mismo gesto, el mismo año; y la línea se deja coger.** Donde el dibujo no puede moverse había que decidir qué hace un arrastre. Hace lo de siempre: arrastrar 100 px mueve el corte los mismos años que antes, y la línea va al revés que el dedo, como el tirador de una barra de desplazamiento. Si la línea siguiera al dedo desde cualquier punto de la pantalla, el mismo gesto cambiaría de sentido al llegar a un extremo. Pero una línea que se ve moverse invita a cogerla, así que fuera de su sitio también se puede: quien la toca se la lleva. Cogida no tiene impulso, porque se suelta donde se quiere dejar.
32. **«Todo» solo aleja.** Es lo que pedía la revisión y la primera tanda no pudo dar. Con 1431 y Juana de Arco elegidos, «Todo» enseña la historia entera con la línea en 1431 y el suceso elegido, y el enlace es `#1431&z=5800&e=juana-de-arco`. Pulsado otra vez devuelve la escala, y no el año: quien se aleja para ir a otro siglo y vuelve a pulsar quiere acercarse a donde ha ido. Donde no cabe (un móvil de pie) va al 1700 a. C., como antes, o al año más cercano que la enseñe entera en esa pantalla (`entera`); la última parada del recorrido hace lo mismo, y en un móvil tumbado con la cartela abierta cae en 1905 a. C.
33. **El año grande cuelga de la línea, pero no la sigue hasta salirse.** Junto al borde se queda a la distancia justa para caber con su «hace 36 años». El nombre del suceso no cuenta para eso: si contara, el año daría un salto al pasar de un año con suceso a otro sin él. Se escribe si después cabe, y junto a hoy no cabe; lo dicen el dibujo, la pregunta y la lectura.
34. **Junto a los extremos no hay impulso.** Al comprobar en vivo la segunda tanda, la rareza que se había avisado (decisión 31) resultó peor de lo previsto por un detalle: quien arrastraba el dibujo cerca de hoy veía que lo que tenía bajo el cursor no se movía y que la línea se iba hacia el otro lado, y al soltar seguía sola. Parecía que se escapaba. La cuenta era correcta, porque el año avanzaba lo mismo que en cualquier otro sitio; pero nadie arrastra mirando el año. Ahora el impulso es del dibujo: un arrastre rápido se para donde se para el dibujo, como al llegar al final de una lista, con la línea en su sitio y los últimos años a la vista; y quien suelta con la línea fuera de su sitio la deja donde está. Mientras se arrastra, la línea sigue yendo al revés que el dedo: quitar eso sería cambiar de sentido el gesto al llegar a un extremo. Lo que se quita es la parte que nadie gobierna. El precio es que un solo arrastre rápido ya no lleva hasta hoy ni hasta el 3400 a. C.: hay que arrastrar otra vez, o coger la línea.

### Cambios respecto al plan

- El plan hablaba de unos 100 sucesos y unas 600 fechas. Son 142 sucesos que se ofrecen y 987 fechas (316 hitos y 671 extremos de reinado), con 2 263 lecturas.
- Los reinados no van del todo seguidos entre 1400 y 1800: donde no se encontró quién lo dijera se dejó el hueco, y está en la tabla.
- El plan contaba reinados en cualquier tramo. Se cuentan solo donde la lista está completa.
- La muestra del prototipo tenía 41 fechas de memoria y los reyes de España sacados de Wikipedia. No queda ninguna: todas se han vuelto a leer.

### Revisión del 23 de diciembre

Ya publicada, el autor se la dio a leer a otra IA y pidió, con su crítica delante y con otro modelo (Fable 5.2), un segundo cotejo de fechas. Se releyeron en sus páginas 1 795 de las 2 257 lecturas. No apareció ningún año mal copiado. Lo que apareció fueron seis fechas bien copiadas y mal aplicadas, que ninguna comprobación podía ver, y varias atribuciones flojas. De las 21 observaciones de la crítica, 13 eran ciertas; la más útil, la del rótulo del corte (decisión 19). Lo que cambió:

- **Tamerlán estaba en Irán antes de entrar.** La banda de los timúridas arrancaba con su subida al trono en Samarcanda (1360 o 1370). Ahora arranca con un suceso nuevo, «Tamerlán entra en Irán», y entre los mongoles y él hay una banda nueva, «Muzafaríes y yalayeríes», que además cierra el hueco de 1353 a 1360.
- **La frase de los imperios** no miraba la firmeza (decisiones 22 y 23).
- **La dinastía Xia** había perdido su «sin confirmar» (decisión 21).
- **Akenatón** ocupa dos líneas en la lista del Met, y solo se había leído la segunda: perdía cuatro años.
- **Los partos** tenían todo Irán desde el 247 a. C., el año en que empieza la dinastía en el norte. Con una segunda lectura, el relevo con los seléucidas es una duda de un siglo.
- **La primera pirámide** caía antes que su rey: el suceso lleva la fecha de radiocarbono del principio del reinado de Zoser, y el reinado, solo la de la lista del Met. Ahora el reinado tiene las dos.
- **Juana I** tenía atribuido a la Columbia Encyclopedia un final, 1516, que esa tabla no da, y faltaba **Felipe I**, que sí está en ella y en el Prado.
- **Segú, 1712**: el suceso se llamaba «Empieza el reino de Segú» y lo que fechan sus fuentes es la subida de Biton Kulibali. Lleva ese nombre y una tercera lectura.
- **Harvard**: sus 23 lecturas van con «hacia», como en sus páginas («c.»), y cada una enlaza la subpágina donde está, y no la portada, que no tiene fechas.
- **Córdoba** se parte en dos bandas (decisión 24), y la banda «India védica» gana una ficha que dice a qué llama así su fuente.
- En la página: el rótulo del corte, «Todo», el texto para lectores de pantalla, el aviso de arrastre, el orden de la lista de sucesos y dos frases (decisiones 19, 20 y 25 a 28).

El detalle de cada lectura está en «A qué se refiere cada fecha». Lo que la revisión propuso y no se ha hecho aún está en «Ideas pendientes».

**Lo que cambia para quien ya la conocía.** La parada del recorrido de los mongoles pasa de 1279 a 1280, que es el primer año en que todas las fuentes dan ya la dinastía Yuan. La frase no pone a Roma en España hasta el 19 a. C. Y en «Hace cuánto» cambia una de las 24 líneas «A la vez», la de los últimos mamuts, que ya no nombra a la dinastía Xia.

### Segunda tanda: la línea se mueve

Publicada la primera tanda, quedaba un cambio mediano con una sola causa para tres quejas de la crítica: el corte estaba clavado a un tercio del ancho. Por eso 2026 dejaba dos tercios de la pantalla vacíos, por eso «Todo» tenía que irse al 1700 a. C. para enseñar el eje entero, y por eso soltaba el suceso elegido, que era de otro año. Ahora la línea se mueve junto a los extremos (decisiones 29 a 33). No cambia ningún dato ni ningún texto: las frases de 803 años y las de los 142 sucesos son las mismas, letra por letra, en los dos idiomas.

**Lo que cambia para quien ya la conocía.** En medio de la historia, nada. Junto a hoy, y junto al 3400 a. C. donde los lugares tienen su columna, la línea se va hacia el borde y su rótulo puede pasar a su izquierda. «Todo» ya no va al 1700 a. C. salvo en un móvil de pie, y un enlace con `z=5800` enseña la historia entera con su año bajo la línea. Un corte de una vida que pasa de hoy ya no enseña sus años futuros. La última parada del recorrido, en un móvil tumbado, cae en 1905 a. C. y no en 1700 a. C.: antes dejaba fuera de la pantalla los primeros 210 años. Y en un móvil de pie de más de unos 400 px de ancho la línea se mueve unos píxeles al llegar a hoy (36 en uno de 430).

**Después, sin impulso junto a los extremos.** Publicada la segunda tanda, la revisión en vivo dio por buenos sus seis puntos y señaló lo que más confundía al primer momento: la línea, que al arrastrar el dibujo junto a hoy va al revés que el cursor, seguía sola al soltar. Se le quitó el impulso ahí (decisión 34), y nada más: ni datos, ni textos, ni una sola vista quieta cambian. Para quien ya la conocía, un arrastre rápido hacia hoy ya no acaba en 2026 con la línea en el borde: se para donde se para el dibujo (en un portátil, a la escala con que se abre, hacia 1828), y de ahí en adelante el corte se lleva arrastrando otra vez o cogiendo la línea.

## Zona de los controles

Todos los botones y enlaces de la cabecera y del pie, y cada nombre de «Lugar por lugar», tienen una zona de 44 × 44 px como mínimo sin pisar la de al lado, con el ratón y con el dedo. En el dibujo, el dedo tiene 14 px de margen y gana lo más cercano.

## Qué está contrastado y qué no

Todo el 23 de diciembre de 2026, leyendo cada año en la página que enlaza su ficha; y ese mismo día, ya publicada, una segunda vez (abajo).

**Cómo se hizo.** Se abrió cada página y se apuntó en un cuaderno el año, si iba con un «hacia» y a qué se refería. De ahí se pasó a los datos. Después las lecturas, que hoy son 2 263, se teclearon otra vez en `mientras-lecturas.js`, desde el cuaderno y no desde los datos, y ordenadas por página en vez de por lugar. La comprobación exige que las dos listas digan lo mismo. Las dos las ha escrito la misma mano, así que cazan un error al copiar, pero no uno al entender la página. Contra eso van tres cosas más: 389 coincidencias escritas sin mirar los datos («en 1571, Felipe II, Selim II, Akbar…»), 52 reinados cruzados con el suceso que los abre o los cierra, y las duraciones de los más conocidos.

**La segunda lectura.** Se volvieron a abrir las páginas y se releyeron 1 795 de las 2 257 lecturas que había, el 79,5 %, esta vez preguntando de cada una a qué se refiere y leyendo la barra o la línea entera, con sus avisos. No se pudieron reabrir las del Museo Ashmolean, las del Museo Británico y una de Encyclopædia Iranica, la de los Aq Qoyunlu: 111 lecturas, que siguen como estaban. Lo que salió está en «Revisión del 23 de diciembre» y, fecha por fecha, más abajo. Ni la primera lectura ni las dos copias podían verlo: los años estaban bien copiados.

**Ningún historiador la ha revisado.**

**De dónde salen.** 54 instituciones y 175 páginas, además de la cronología del museo Met.

- *Los estados*: la cronología por regiones del museo Met (Nueva York) y la Enciclopedia Larousse.
- *Los reyes de España y Francia*: Columbia Encyclopedia, Museo del Prado y Larousse. *Los papas*: la Santa Sede y la Catholic Encyclopedia. *Los sultanes otomanos*: el Museo Ashmolean y el Met. *Los mexicas*: la Universidad de California en San Diego y The History Files. *Irán*: Encyclopædia Iranica. *Los mamelucos*: Cambridge University Press. *China*: el Museo Británico, la Biblioteca Nacional de Australia y el Met. *Los sogunes*: Kotobank, Waraku y Japan Reference. *India*: las universidades de Harvard y Columbia. *Egipto*: UCLA Encyclopedia of Egyptology y el Met; y, para el principio del reinado de Zoser, el estudio de radiocarbono de Bronk Ramsey y otros (*Science*, 2010).
- *Sin usar, a propósito*: Wikipedia y las que se rehacen de ella (New World Encyclopedia, Grokipedia), y los sitios que copian libros enteros.
- *No se pudieron abrir*: la Real Academia de la Historia, la CDLI, Oxford Reference, Cairn y *Science*. De esta última, el estudio del radiocarbono egipcio se ha leído en su resumen, en el archivo de la Universidad de Oxford; la ficha enlaza el artículo.

**Con una sola fuente** quedan un hito (el principio de las ciudades del Ganges) y 55 de los 671 extremos de reinado, y la ficha lo dice en cada uno. Son, sobre todo, los askias de Songhai entre 1528 y 1549, los reyes de Segú, tres sultanes mamelucos, los de Qara Qoyunlu y Aq Qoyunlu, y Keops, Sargón, Al-Mansur, el final de Zoser y el de Juana I.

**Dos casas no son siempre dos fuentes.** Pueden beber del mismo manual. Se vio una vez: una lista de emperadores de la Universidad de Columbia lleva las mismas erratas que la del Met («Dienshun», «Chongzheng»), y no se cuenta. The History Files, Japan Reference, World History Encyclopedia y History son sitios de divulgación, y se han usado como segunda lectura, no como primera.

**A qué se refiere cada fecha.** Es donde más errores se han evitado:

- *El Imperio inca, 1438.* Sale de la crónica de Cabello Balboa (1586), leída por John H. Rowe. El radiocarbono de 1401 a 1437 (Murphy y otros, *Radiocarbon*, 2024) no fecha el principio del imperio, sino la llegada de los incas al alto Loa, en el norte de Chile. Ensancha el borde, y la ficha cuenta de qué es cada una.
- *Machu Picchu, 1420.* Es cuándo se usaba ya, por el radiocarbono, y no cuándo se construyó.
- *El Taj Mahal, 1632.* Es el principio de las obras; la ficha dice que la Unesco las da por acabadas en 1648.
- *Ghana y los almorávides, 1076.* La conquista está en debate desde que Conrad y Fisher repasaron las fuentes (*History in Africa*, 1982), y la ficha lo dice en vez de darla por hecha.
- *La tumba de Tutankamón, 1922*: cuando Carter da con la escalera. Larousse pone 1923, que es cuando se abrió la cámara.

Y lo que sacó la segunda lectura:

- *Tamerlán en Irán, 1380, 1389 o 1393.* El Met dice que entra en Irán en 1380 y su barra cuenta el dominio timúrida desde 1389; la cronología de Iranica pone en 1393 su victoria sobre los muzafaríes. Las tres van en el suceso, y el borde mide lo que va de una a otra. El año 1370 (el Met) es el de su subida al trono en Asia Central, y 1360 (Larousse), el principio de sus campañas: los dos siguen en su reinado, recortado a lo que estuvo en Irán (`durante`).
- *Muzafaríes y yalayeríes.* El nombre de la banda sale de las barras del Met («Muzaffarid dynasty (in south)», «Jalayirid rule (in northwest)») y de Iranica, que añade a los sarbadaríes de Jorasán. No lleva fechas propias: va del final del Irán mongol a la entrada de Tamerlán.
- *Los partos, 247 o hacia 150 a. C.* El Met e Iranica dan 247 a. C. para el principio de la dinastía, que el Met sitúa en el norte de Irán. Larousse dice que Mitrídates I se hace con la mayor parte del país «au milieu du IIe siècle avant J.-C.», y eso se ha apuntado como «hacia 150 a. C.». Iranica fecha dos pasos de esa conquista, Media en 155 y Mesopotamia en 141, pero una página da una sola lectura por suceso, y la suya es 247.
- *Juana I, 1504–1516.* La Columbia Encyclopedia cuenta su reinado hasta 1506 y pone a Fernando de regente hasta 1516; el Prado la da por reina hasta su muerte, en 1555. De las dos se toma solo el principio. El final es el del Met, que pasa a Carlos I en 1516, y por eso tiene una sola fuente. Felipe I (1506) es de la Columbia y del Prado.
- *Segú, 1712.* Las tres fuentes fechan la subida de Biton Kulibali, no el principio del reino: el ensayo del Met dice que hubo antes otro, a mediados del siglo XVII, que duró poco, y Larousse lo pone a principios de ese siglo. El suceso se llama por lo que fecha, y la ficha de la banda cuenta lo anterior.
- *Akenatón, hacia 1353–1336 a. C.* En la lista del Met son dos líneas: Amenhotep IV, hacia 1353–1349, y Akenatón, hacia 1349–1336. Van juntas. Con la UEE, que da 1349–1332, el principio pasa a ser una duda de cuatro años, como ya lo era el final.
- *Zoser.* El principio lleva dos lecturas: hacia 2630 a. C. (la lista del Met) y entre 2691 y 2625 a. C. (el radiocarbono, que es la fecha que lleva la primera pirámide en «Hace cuánto»). El final, hacia 2611, solo lo da el Met.
- *Xia.* La barra del Met dice «(unconfirmed)». Los años son los suyos; el aviso, también (decisión 21).
- *India védica, desde hacia 1900 a. C.* El Met llama a ese tramo «Late Harappan and Vedic period […], ca. 1900–800 B.C.» en su página de 2000 a 1000 a. C. y «Vedic period […], ca. 1900–800 B.C.» en la siguiente, y pone el Harappa tardío entre 1900 y 1300 a. C. La banda conserva el nombre, y su ficha lo cuenta.
- *Roma en Hispania, 219–19 a. C.* Las dos fuentes dan la conquista como un intervalo. El borde de la banda lo ocupa entero, y la frase no cuenta España hasta que acaba (decisión 22).
- *Harvard.* Todas sus fechas llevan «c.», y así van ahora. Están en cuatro subpáginas, y cada lectura enlaza la suya.
- *Lecturas deducidas de la fecha de al lado*, que se quedan como están: los selyúcidas en 1055 (Larousse da ese año al final de los buyíes), Teodorico en 493 (al final de Odoacro), el Imperio inca en 1438 y 1532 (la Colección Menil los da como límites del horizonte tardío) y Panipat en 1526 (Harvard lo da como límite de periodo).

**Erratas de las fuentes**, que no se han copiado: en Larousse, la victoria de Sundiata en «1335» (1235), Abás II en «1633» (1642), la República turca en «1922» (1923) y el último Ashikaga en «1574» (1573). La cronología egipcia de sus cuadros es la antigua, con el Imperio Nuevo desde 1580 a. C., y no se usa.

**Los desacuerdos más anchos** son de culturas sin escritura: el principio de Tiwanaku (del 200 a. C. al 600), el de los olmecas (del 2000 al 1500 a. C.), el de Paracas (del 1200 al 700 a. C.) y el de Chavín (del 1300 al 900 a. C.).

**La nota asociada** («Cuándo empieza un imperio») saca de aquí sus dos figuras y sus cifras, y las recalcula al ensamblar. Lo suyo está en `notas/notas-NOTAS.md`.

## Límites conocidos

- **Lo que falta.** Está dicho en la página, en «Los lugares que no están». Dentro de los trece también faltan cosas: Navarra, los Chola y los demás reinos del sur de la India, los reinos hausa y bornu, y casi todo lo que no fue un estado.
- **Una banda es «mandaba en buena parte de lo que hoy es ese lugar».** En el año 100 a. C. la Hispania romana no llegaba al Cantábrico, y su banda ya está, con el borde desvanecido; la frase no la cuenta hasta el 19 a. C. Donde las fuentes no avisan con un intervalo, la regla depende de que alguien lea a qué se refiere cada fecha: así se colaron Tamerlán y los partos, y puede haber más.
- **Rótulos que abarcan varios siglos** («Kushán y otros reinos», «Dinastías iranias», «Babilonia y otros reinos amorreos», «Reino de Asturias y León») juntan a gente distinta. Cuando pasa, la ficha lo explica, y el corte no: en el año 800 se lee «Reino de Asturias y León», que es la barra de su fuente, de 718 a 1037.
- **Años sin ningún estado**: México de 800 a 856, Turquía de 1166 a 800 a. C., Irak de 2150 a 2112 y de 1153 a 911 a. C., e India de 300 a 318, de 550 a 606 y de 647 a 700. Había gente, y reinos; lo que no hay es una banda que las fuentes den para todo el lugar.
- **Reinados que faltan** y duraron semanas o meses: en Egipto, los de los sultanes mamelucos de 1421, 1422, 1438, 1453, 1461, 1467 y 1496 a 1501, y Tumán Bay; en la India, 1554, 1627, 1719, 1759 y 1788; en Irán, los afganos de 1722 a 1729 y los de 1747 a 1750. Por eso ahí no se cuentan.
- **Quien empezó y acabó el mismo año no sale bajo un corte de un año** (Felipe I, Pío III): en un año de relevo manda quien llega. Está en el dibujo, en «Lugar por lugar» cuando el corte dura una vida o lo que duró un estado, y en su ficha.
- **En el año de un relevo, el rótulo puede no unir a nadie.** En 1427 se lee «Itzcóatl · Tenochtitlan», y desde 1428, «Itzcóatl (Imperio azteca)». Es lo que pasa cuando las fuentes no coinciden en el año: no se afirma lo que no se sabe.
- **Un gobernante ajeno sigue al lado de un estado que no es suyo**: «José I Bonaparte · España de los Borbones». Va sin paréntesis, pero va: la banda de los Borbones no se corta entre 1808 y 1813, y no hay dibujado un estado que sea el suyo. Lo dice su ficha.
- **Antes de Cristo, los años son aproximados** aunque dos fuentes coincidan: la cronología egipcia y la mesopotámica tienen varias versiones, y aquí se dibuja lo que va de una a otra solo si las fuentes leídas discrepan.
- **El año chino y el musulmán** no empiezan el 1 de enero. Dos fuentes pueden llevarse un año sin que ninguna se equivoque.
- En 320 × 480 con el recorrido abierto, el dibujo se queda en 278 px y los reinados no se ven.
- **En un móvil de pie la línea no se mueve**, o apenas: su rótulo no tiene sitio a ningún lado (decisión 30). Allí el presente sigue con la línea a un tercio y, a su derecha, quién manda hoy; y para ver la historia entera el corte tiene que estar hacia el 1700 a. C. Tampoco hay botón «Todo»: se llega con la última parada del recorrido, o alejando con el pellizco y arrastrando.
- **Donde el dibujo está quieto, arrastrarlo lleva la línea al revés que el dedo.** Es el precio de que el mismo gesto dé siempre el mismo año (decisión 31). Quien coge la línea la lleva del derecho. En la revisión en vivo confundió al primer momento, sobre todo porque al soltar seguía sola; ya no sigue (decisión 34), pero mientras se arrastra va al revés igual. No se ha probado con más gente.
- **Con la rueda o con un panel táctil, el impulso lo pone el sistema**, que sigue mandando avisos de desplazamiento después de levantar los dedos. Al desplazarse de lado junto a un extremo, la línea sigue mientras lleguen. No se ha tocado: desde la página no se distinguen de los que hace la mano, y no se ha podido probar con un panel de verdad.
- **Junto a hoy, el nombre del suceso no cabe al lado del año grande** (decisión 33).
- **Un corte de una vida que pasa de hoy** se tiñe hasta el borde, sin la raya que lo cierra, porque sus años futuros ya no se enseñan. El año grande dice «2000–hoy».
- No tiene sonido. Sin probar en dispositivos reales, en Firefox, en Safari ni con un lector de pantalla: que el texto que se renueva se oiga bien está comprobado en el código y en la página, no con uno.

## Cómo ampliar

- **Un suceso**: una línea en `HITOS` con sus lugares, sus lecturas y su preferencia (`p`, de 1 a 3), y en los dos idiomas su nombre (`n`) y la frase que completa «cuando…» (`c`), sin punto final. Si las fuentes no coinciden, `q` explica por qué; si hace falta contar algo más, `d`. Cada lectura va también en `mientras-lecturas.js`, bajo su página.
- **Un estado**: sus dos hitos, una línea en `ESTADOS` con el orden en que va, y su nombre. En los textos va de una a tres maneras, «etiqueta|en una frase|corta»; la de la frase, con artículo y sin comas. Si su fuente lo da por no confirmado, `d: 1`, y una ficha que lo diga. Si comparte la fila con otros y los reinados de la lista son suyos, `r: 1`.
- **Un reinado**: una línea en `REINADOS`, en su orden, con sus lecturas, y su nombre. Si cambia un hueco o un total, la comprobación lo dice y hay que corregir `HUECOS_R` o `COMPLETOS` a sabiendas. Hay que mirar con qué estado sale en el corte: si no es el marcado con `r`, o dura más o menos que el suyo, lleva `de`; si no es de ninguno de los dibujados, `ajeno`. Los casos que se prestan a error están tecleados en la comprobación (`DE_QUIEN`), y conviene añadir el nuevo.
- **Una fuente**: una línea en `FUENTES` con su institución, y el nombre de esta en `fuentes`, en los dos idiomas. Una página, una clave.
- **Una cifra en un texto** va en `DEBE`, en la comprobación: calculada de los datos o, si no se puede, tecleada con su fuente al lado.
- **Un lugar más** es otra decisión: en un móvil, trece ya dejan los reinados en lo justo. Habría que poder elegir cuáles se ven.
- **Un suceso nuevo de historia escrita en «Hace cuánto»** obliga a decir aquí, en `EN_TIEMPO`, en qué lugares va. El ensamblado se para si falta.

## Pruebas hechas

Todas el 23 de diciembre de 2026, en Chromium sin cabeza, con las tipografías reales servidas en local. Las cifras de esta lista son las de la primera versión; lo que se repitió en la revisión y en su segunda tanda está debajo.

- `node mientras/mientras-check.js`, sin problemas: las cuentas contra casos hechos a mano y contra la fuerza bruta, cada lectura contra la tabla tecleada aparte, los huecos, los relevos, las parejas de reinado y suceso, las coincidencias (389), el color, la plantilla, el manejo del toque, los enlaces y los textos, con cada cifra vuelta a calcular o a teclear y la misma en los dos idiomas (1 670 textos).
- **La comprobación, comprobada.** 541 errores metidos a propósito, uno a uno: 305 en fechas y fuentes, y los demás en las cuentas, la lógica, los textos, la plantilla, los estilos y el ensamblado. Al principio se le escapaban 19, y de ahí salieron las pruebas con lugares inventados. Ahora se le escapan dos, y ninguno cambia una fecha.
- **Los 549 estados y reinados, elegidos uno a uno**, en los dos idiomas, en escritorio y en móvil: la frase los nombra, la ficha es la suya y no hay errores. De ahí salió el fallo más grave de la construcción: elegir un reinado de menos de un año paraba la página.
- **Barrido.** 2 838 pantallas en los dos idiomas, de 320 × 480 a 2 560 × 1 300, con las ocho paradas del recorrido: ningún rótulo pisado, cortado ni fuera, ningún control encima de otro y ningún error de consola.
- **Manejo.** Teclado, ratón, dedo con radio, pellizco, recorrido, buscador, listas y enlaces de ida y vuelta; y pulsar, arrastrar y abrir al azar, con semilla, unas 2 600 cosas por tirada. Y un botón pulsado entre 30 y 600 ms después de un arrastre rápido, 160 veces: responden las 160.
- **Tipografías.** Con cada peso de letra llegando tarde, uno cada vez, ocho vistas acaban igual que si hubieran llegado todos a tiempo.
- **Las 24 fichas de «Hace cuánto»**, en los dos idiomas: la frase, el botón y la vuelta.
- **La frase de los 142 sucesos**, leída en pantalla en los dos idiomas, en 390 × 664 y en 1 366 × 768.
- **El sitio entero, ensamblado**, ya con «Dos mareas al día»: de la portada a la exposición, a su nota, a «Hace cuánto» y vuelta, en los dos idiomas, con ratón y con dedo. Las 104 cosas que se miran, bien.

**En la revisión**, sobre lo cambiado:

- **La comprobación, con lo nuevo.** La frase de los imperios, año a año, contra una cuenta escrita aparte, con el relevo dentro de un mismo imperio; lo que una frase ya no dice (la dinastía Xia, los mongoles en China antes de 1280, Roma en España durante la conquista) y lo que sigue diciendo (Roma en Egipto entre 330 y 395); y de qué estado es cada gobernante, año a año y en 50 casos tecleados aparte.
- **Las 336 uniones de gobernante y estado**, sacadas de los datos en una lista y leídas una a una. Varias eran falsas (decisión 19).
- **Lo nuevo frente a lo publicado.** La frase de 803 años, del 3400 a. C. a hoy, y la de los 142 sucesos, en los dos idiomas, comparadas con las de la versión publicada: cambian 122 y 11, y todas por algo de «Revisión del 23 de diciembre». De las 24 líneas «A la vez» de «Hace cuánto» cambia una.
- **El barrido, repetido** con el rótulo nuevo: las 2 838 pantallas, sin nada pisado, cortado ni fuera y sin errores de consola. Da los mismos cuatro avisos que la versión publicada, los de 320 × 480 con el recorrido abierto.
- **El manejo, repetido**: las 217 pruebas de teclado, recorrido, dedo, ratón, enlaces, buscador y listas, bien; unas 6 500 cosas pulsadas, arrastradas y abiertas al azar, con tres semillas, sin un error; y el botón pulsado tras un arrastre rápido, 160 de 160.
- **Los 552 estados y reinados, elegidos uno a uno** en los dos idiomas, la mitad en escritorio y la mitad en móvil: la frase los nombra y la ficha es la suya. Y con cada uno elegido, el año grande no pisa las flechas en 320 × 568, 390 × 664 ni 1 366 × 768.
- **El aviso de arrastre**, en 25 tamaños, de 320 × 480 a 2 560 × 1 300, y en los dos idiomas: no tapa ninguna letra de ningún rótulo.
- **El texto para un lector de pantalla**: no dice nada al entrar ni mientras se arrastra, con el ratón o con el dedo, y se renueva al parar tras una flecha, un arrastre, un botón y un enlace.
- **«Todo»**, de ida y vuelta, con el botón y con la tecla, con un suceso elegido y sin él; al moverse deja de estar pulsado.
- Las fichas de lo nuevo y de lo cambiado, y capturas miradas en 1 920 × 959, 1 280 × 720, 390 × 664, 320 × 480 y 844 × 390, en los dos idiomas.
- **El despliegue**, sobre una copia limpia de la rama, ya con lo que se fusionó ese día en la base: sus 161 órdenes de comprobación, sin fallos, y el sitio entero ensamblado, 175 archivos. Y en él, el paseo entre la portada, la exposición, su nota y «Hace cuánto»: 26 de 26 en los dos idiomas, con ratón y con dedo.
- **Sin repetir**: los 541 errores metidos a propósito, las tipografías que llegan tarde y las zonas de 44 px.

**En la segunda tanda**, la de la línea que se mueve:

- **La comprobación, con lo nuevo.** La cuenta de la línea con cada ancho de 320 a 2 600 px, en las dos formas de disponer los nombres, con dos cuerpos de letra y a siete escalas: los topes van en orden, el rótulo conserva su sitio, la línea no sale de sus topes, no retrocede ni corre más que el tiempo, el dibujo no enseña nada de fuera de la historia, coger la línea deshace la cuenta y, donde los lugares tienen su columna, a la escala más alejada se ve la historia entera desde cualquier año. En un móvil de pie la línea está donde estaba y no se mueve.
- **La comprobación, comprobada.** 19 errores metidos a propósito en la cuenta de la línea, uno a uno: caza 18. El que se le pasa no cambia nada, porque quita una condición que los topes ya garantizan. Al escribirlos se le pasaban cuatro, y de ahí salieron tres pruebas más: una daba por entera una historia a la que le faltaba el final, y dos movían el sitio de la línea. Y de los errores de la primera versión se repitieron los de las cuentas y los de la lógica, 101: los caza todos.
- **Manejo nuevo**, con ratón, teclado y dedo: 238 pruebas en cada idioma, todas bien. «Todo» con algo elegido y sin ello, con animación y sin ella; el arrastre junto a los dos extremos; la línea cogida con el ratón y con un dedo con radio; la rueda y el pellizco junto a hoy; la última parada del recorrido en cinco tamaños; y doce enlaces de ida y vuelta. Entre ellas, el caso que falló al comprobar la primera tanda: con 1431 y Juana de Arco elegidos, «Todo» los conserva y enseña la historia entera.
- **El manejo de siempre, repetido**: las 217 pruebas en español y las 111 de dedo y ratón en inglés, bien; 7 768 cosas pulsadas, arrastradas y abiertas al azar, con tres semillas, sin un error; y el botón pulsado tras un arrastre rápido, 160 de 160.
- **El barrido, dos veces**: las 2 838 pantallas de siempre y otras 2 838 con vistas de los extremos, en los 43 tamaños y los dos idiomas. Nada pisado, cortado ni fuera, sin errores de consola y con los mismos avisos de 320 × 480 con el recorrido abierto.
- **El dibujo contra el publicado**, comparando el lienzo en 12 tamaños, los dos idiomas y 30 vistas, 18 de en medio de la historia y 12 de los extremos. De las 720, 528 son iguales píxel a píxel. Las 192 distintas son las que tenían que serlo: 180 de los extremos; 8 del presente en un móvil de pie de 430 px, donde la línea se mueve 36 px; y 4 de 1800 en un móvil tumbado, donde a la escala de entrada la línea ya ha salido de su sitio en ese año (en un ordenador sale en 1828). En un móvil de pie de 390 px o menos no cambia ninguna. Tampoco cambia la vista de la que sale la imagen de la portada.
- **Las frases**, las de 803 años y las de los 142 sucesos, en los dos idiomas: las mismas que en la primera tanda, letra por letra.
- **El rótulo del corte**, medido en los 5 426 años y los trece lugares, en nueve tamaños, tres escalas y los dos idiomas (decisión 30): ninguno se queda sin una forma que quepa entera.
- **El año grande**, con cada uno de los 552 estados y reinados elegido, en seis tamaños: no pisa nada ni se sale. En los tres en que se comparó con la versión publicada, ninguno queda con la letra más pequeña.
- **Los 552 estados y reinados, elegidos uno a uno** en los dos idiomas, en escritorio: la frase los nombra y la ficha es la suya.
- **El aviso de arrastre**, en 25 tamaños y los dos idiomas: no tapa nada. **Las tipografías que llegan tarde**: las ocho vistas acaban igual.
- **Capturas miradas**: 2026, 1990, 1969, 1900, 1850 y el 3400 a. C.; «Todo» con 1431 y con 2026; una vida y un estado que llegan a hoy; en 1 920 × 1 080, 1 920 × 959, 1 366 × 768, 1 280 × 720, 768 × 1 024, 600 × 800, 844 × 390, 667 × 375 y 390 × 664, y una en inglés.
- **El despliegue**, sobre una copia limpia de la rama: sus 161 órdenes de comprobación, sin fallos, y el sitio entero ensamblado, 175 archivos. Y en él, el paseo entre la portada, la exposición, su nota y «Hace cuánto»: 26 de 26 en los dos idiomas, con ratón y con dedo.
- **Sin repetir**: los errores metidos a propósito en las fechas, los textos, la plantilla y los estilos, y las zonas de 44 px, que este cambio no toca. **Sin probar**: con personas, que es como se sabría si la línea que va al revés que el dedo estorba; y lo de siempre, dispositivos reales, Safari, Firefox y lector de pantalla.

**Después, al quitar el impulso junto a los extremos** (decisión 34):

- **La comprobación, con lo nuevo.** Entre qué años está la línea en su sitio (`MTT.corteCasa`), con cada ancho de 320 a 2 600 px, en las dos formas de disponer los nombres, con dos cuerpos de letra y a siete escalas: la línea está en su sitio en esos años y en ninguno más, un año más allá ya ha salido, y donde la historia entera cabe en la pantalla no hay ninguno. Y lee en la aplicación que el impulso solo mueve el corte entre esos años y que la línea cogida no lo tiene.
- **La comprobación, comprobada.** Otros 11 errores metidos a propósito, uno a uno, 7 en la cuenta y 4 en la aplicación: los caza todos. Con los 19 de la segunda tanda son 30, y se le sigue pasando solo el que no cambia nada.
- **Una prueba nueva del impulso**, con ratón y con dedo, en 1 366 × 768, 768 × 1 024, 844 × 390 y 390 × 664: un arrastre rápido hacia hoy y otro hacia el 3400 a. C. desde en medio de la historia, que se paran donde se para el dibujo, con la línea en su sitio; soltar deprisa con la línea ya fuera de su sitio, que la deja donde está, también con la historia entera a la vista; el impulso que vuelve en cuanto el arrastre devuelve la línea a su sitio; el de siempre en medio de la historia y en un móvil de pie, donde la línea no se mueve y nada cambia; y ninguno para quien pide menos movimiento. 34 de 34 en cada idioma. La misma prueba, con la versión publicada, falla en 15: la línea seguía sola hasta 2026 o hasta el 3400 a. C.
- **El manejo, repetido**: las pruebas de la segunda tanda, 239 en cada idioma (una más que entonces, porque la del impulso se partió en dos); las 217 de siempre en español y las 111 de dedo y ratón en inglés; 7 186 cosas pulsadas, arrastradas y abiertas al azar, con tres semillas, sin un error; y el botón pulsado tras un arrastre rápido, 160 de 160.
- **El dibujo contra el publicado**, comparando el lienzo en las mismas 720 vistas de la segunda tanda: las 720, iguales píxel a píxel. Este cambio no toca nada de lo que se ve quieto, y por eso no se repitió el barrido de tamaños.
- **El despliegue**, sobre una copia limpia de la rama: sus 161 órdenes de comprobación, sin fallos, y el sitio entero ensamblado, 175 archivos. Y en él, el paseo entre la portada, la exposición, su nota y «Hace cuánto»: 26 de 26 en los dos idiomas, con ratón y con dedo.
- **Sin probar**: la rueda y un panel táctil de verdad, cuyo impulso pone el sistema y aquí no se ha tocado (ver «Límites conocidos»); con personas; y lo de siempre, dispositivos reales, Safari, Firefox y lector de pantalla.

Los guiones con que se hicieron no están en el repositorio.

## Ideas pendientes

- Una prueba en dispositivos reales, en Firefox y en Safari, y con un lector de pantalla.
- **De la revisión, por hacer**, en este orden: un aviso de entrada que diga que cada fila es un lugar de hoy, también para quien llega por un enlace a un año concreto; que la frase diga cuántos lugares calla («y 7 lugares más») y que el orden de preferencia no deje siempre para el final a África occidental y a Irak, que en la primera frase de los 142 sucesos, a 1 920 px de ancho, se nombran 7 y 3 veces, frente a las 97 de China; y las fechas en «Lugar por lugar». Con eso último, y más pequeño: un «sin estados fechados» tenue en las filas vacías, que ahora parecen un fallo; decir en la ayuda desde cuándo se sigue a los gobernantes uno a uno y que antes solo salen algunos; acortar las listas de «Una vida» y darle una frase al móvil; y una franja mínima de toque para las bandas apiladas: en la revisión, con un dedo emulado en un móvil, «Imperio inca» respondía en 2 px de alto, entre Chimú y el reinado de Pachacútec. Y, visto en la segunda tanda y sin tocar, porque ya estaba: en la fila «En otros lugares», el nombre de un suceso puede tapar el rombo de otro posterior.
- Un asa visible en la línea del corte cuando está fuera de su sitio, que invite a cogerla, si arrastrar el dibujo junto a los extremos sigue confundiendo (decisión 34).
- Una segunda fuente para Ngolo y Monzón, reyes de Segú, y una lectura para los años de Aga Mohamed antes de su coronación (1794–1796).
- Releer las 111 lecturas del Museo Ashmolean, el Museo Británico y la página de los Aq Qoyunlu de Iranica, que no se pudieron reabrir en la revisión.
- **Que la lea alguien que sepa historia**, lugar por lugar. Es lo que más falta hace.
- **Elegir qué trece lugares se ven**, con más carriles en los datos: los mayas, Etiopía, Inglaterra, Rusia, Corea y el sureste de Asia son los primeros que se echan en falta.
- **Gente que no reinaba**: Leonardo, Cervantes, Galileo o Newton como reinados de una fila propia, para ver con quién coincidieron.
- Un enlace desde «El árbol que no cabe»: qué pasaba en el mundo en el año de cada generación.
- Los nombres bajo los iconos de la cabecera, cuando el autor los lleve a esta.
