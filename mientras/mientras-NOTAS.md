# Mientras tanto — notas de diseño

Decimoctava exposición del laboratorio. Prefijo `mientras-`, rutas `/mientras-tanto/` y `/en/meanwhile/`. Versión 1, del 23 de diciembre de 2026. Sale de un encargo del autor: «Hace cuánto» se le quedaba en poco, y una persona le había dicho que quería referencias fáciles de «qué estaba pasando en el mundo cuando…». Pidió intervalos que se solapan (los Reyes Católicos y, en una línea paralela, el Imperio azteca), con sucesos como puntos dentro de cada uno, y avisó de que llevaba bastante verificación. Se le entregaron un plan y un prototipo con tres sitios donde ponerla, y eligió «Página propia, enlazada». El nombre, el prefijo y las rutas iban en el plan y no los objetó. Lo que cambió al construirla está en «Cambios respecto al plan».

## La idea que organiza todo

La historia se aprende por capítulos, y cada capítulo es de un lugar. Lo que casi nadie tiene en la cabeza es qué capítulos son a la vez. Aquí se ponen trece lugares en paralelo, con sus estados como bandas, y se corta por un año.

El elemento memorable es **el corte**: una línea quieta que cruza los trece carriles. Se arrastra el tiempo por debajo y, en cada lugar, dice quién estaba. Puede durar tres cosas:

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
- `mientras-lecturas.js`: las 2 257 lecturas, tecleadas otra vez y ordenadas por página. Solo lo usa la comprobación.
- `mientras-styles.css`, `mientras-template.html`, `mientras-build.js`, `mientras-check.js`.

No hay imágenes ni sonido. Cada página pesa unos 243 KB (83 comprimida).

## Modelo de datos (`mientras-data.js`)

**Una fecha es una lista de lecturas**, cada una con quién la da: `met+lmex:1521` o `met:~1427 ucsd+lazt:1428`. Negativo, antes de Cristo; `~`, la fuente dice «hacia»; `a/b`, la fuente da un intervalo. La de un reinado lleva sus dos extremos: `vat+ne:1492..1503`.

- Un `~` en «ca. 1372–1391» vale para los dos años, salvo que la misma página dé el otro sin él en otro sitio. «Siglo VII» se escribe `600/700`.
- `met` es la cronología del museo Met de la región de ese lugar en el periodo de ese año (`MTT.pagina`); `met.egi`, la de otro lugar; `met.07cam`, una página concreta.
- `FUENTES` da, de cada clave, la institución que responde de ella y su página.

**Los hitos** (`HITOS`, 316, más los 24 de «Hace cuánto») son los sucesos con que empieza o acaba cada estado, y los que se señalan aunque no abran ni cierren ninguno. **Un estado** (`ESTADOS`, 214) no lleva fechas: dice con qué hito empieza y con cuál acaba. Así 1453 está escrito una vez, y Bizancio acaba y Constantinopla cae el mismo año porque son lo mismo. **Un reinado** (`REINADOS`, 335) sí lleva las suyas.

Opciones que conviene conocer:

- `c`, el imperio que da color; `m`, «es el mismo estado que ese de otro lugar» (los partos de Irak son los de Irán); `o`, el orden si dos coinciden; `v: 1`, el que se nombra si hay varios; `v: -1`, el que hoy se llama como su lugar y en una frase no dice nada («México, en México»).
- En un reinado, `t` es el tratamiento que lleva en una frase (papa, sogún, emperador); `durante` lo recorta al estado en el que reinó, y `g` marca lo que fue un gobierno y no un reinado (la Convención y el Directorio).
- En un lugar, `prestado` dice de quién son sus reyes durante un estado: en México, entre 1521 y 1821, los de España. `todos` dice entre qué años no falta ninguno.

| Lugar | Estados | Reinados (los de 1400 a 1800) | Años sin reinado entre 1400 y 1800 | La lista está completa |
|---|---|---|---|---|
| México | 8 | 11 (10) y los de España | ninguno | 1372–1521 |
| Andes | 11 | 4 (4) y los de España | 1400–1438 | 1438–1533 |
| África occidental | 9 | 16 (13) | 1400–1464, 1591–1712, 1755–1770, 1787–1790 | |
| España | 21 | 24 (15) | 1400–1406 | desde 1406 |
| Francia | 17 | 22 (18) | ninguno | desde 1380 |
| Italia | 19 | 64 (49) | 1415–1417 | 1417–1878 |
| Turquía | 10 | 38 (28) | 1403–1413 | desde 1413 |
| Egipto | 25 | 22 (8) y los sultanes | 1496–1501 | |
| Irak | 24 | 8 (1) y los de Irán o los sultanes | 1410–1469, 1490–1508 | |
| Irán | 19 | 34 (25) | 1490–1501, 1747–1750, 1794–1796 | 1501–1722 |
| India | 15 | 28 (24) | 1412–1414 | 1414–1553 |
| China | 21 | 33 (21) | ninguno | desde 1368 |
| Japón | 15 | 31 (26) | 1425–1429, 1443–1449, 1565–1568, 1598–1603 | 1368–1868 |

Los años sin reinado son de tres clases, y la ficha «Los reinados» lo dice: nadie mandaba en todo el lugar (los Andes antes de Pachacútec), había guerra por el trono (Turquía de 1403 a 1413) o no se ha encontrado una fuente que lo diga (África occidental antes de 1464). La comprobación lleva la lista: un hueco nuevo es un error.

## Las cuentas (`mientras-mat.js`)

**Un año es un tramo**, de 1492,0 a 1493,0. Lo que pasa en un año se coloca en su mitad, porque de muchos sucesos no se sabe el día, y un corte por un año pasa por ahí. No hubo año cero: `num` y `ano` pasan de los años de los libros a una cuenta seguida, y al revés.

**En un año de relevo manda quien llega.** En 1516 el corte dice Carlos I. Es una regla y no un dato, y hacía falta una: dos reyes en un mismo año, los dos con su nombre, llenarían la mitad de los carriles.

**China cuenta años enteros** (`eras: true`). Las listas dan eras, no reinados: la de un emperador empieza el año nuevo siguiente a la muerte del anterior y llega hasta el final de su último año. Kangxi, de 1662 a 1722, son 61.

**Cuando las fuentes no coinciden**, un estado se da por presente en lo más ancho que dicen, y el borde se desvanece a lo largo del desacuerdo. Si uno releva a otro, los dos se reparten esa duda por la mitad (`relevo`): ningún año queda sin nadie ni con los dos. Se comprueba año a año en los 426 relevos.

**El dibujo puede enseñar una duda; una frase, no.** Un suceso con dos fechas se enciende en todos los años de su duda, pero la lectura solo lo da por ocurrido si sus fuentes coinciden (`justo`), y solo nombra a quien todas dan por presente ese año (`firme`). Lo que se ha elegido se dice siempre y, si es dudoso, la frase empieza por «Hacia».

**A quién nombrar cuando no caben trece** (`elige`): un reinado antes que un estado, y los lugares por un orden fijo que reparte los continentes. Quien reina en varios sitios se nombra en su casa, y un imperio que ocupa cinco lugares, una vez.

**En la frase de un suceso, primero quien reinaba donde pasó** (`deCasa`): en 1492, los Reyes Católicos. Es a quien más se conoce, y los demás se sitúan por él; sin ese nombre, la primera frase que se lee al entrar daba seis que casi nadie ha oído. Si no consta quién reinaba, o si la frase ya lo dice («cuando Tamerlán saqueó Delhi»), el lugar del suceso no se nombra. Y si no caben más que uno o dos, el último sitio es para alguien de otro lugar. En las fichas no se hace: ahí «A la vez» quiere decir en otros sitios.

**Cuántos reinados hubo** en un tramo (`cuantos`) solo se cuenta donde la lista está completa, y cada rey, solo en su casa. En los demás sitios el número sería el de los que tenemos, y parecería el de los que hubo. Si no hay nada que contar, la lectura dice quién estuvo «a la vez» de principio a fin (`enteros`).

## Cómo funciona la aplicación (`mientras-app.js`)

- **Un `canvas`**, y tres disposiciones, las del laboratorio: ancha, con los nombres en una columna; estrecha y baja, con el nombre de cada lugar encima de su banda. Si al dibujo le falta alto, la interfaz se aprieta por pasos (`APRIETO`), midiendo.
- **El corte no se mueve: se mueve el tiempo.** Está a un tercio del ancho, así queda más sitio para lo que vino después. Al soltar, se asienta en mitad del año.
- **Los reinados asoman** debajo de los estados cuando la escala deja verlos (medio píxel por año) y se retiran al alejarse.
- **Un suceso es un punto**; si toca a dos lugares, una puntada los une (Lepanto, el paso de Mansa Musa por El Cairo). Los de fuera de los trece van en su propia fila o, donde no hay sitio, en la regla.
- **Tocar algo lo elige** y, si es un estado o un reinado, el corte pasa a durar lo que duró. Tocar lo ya elegido abre su ficha. Tocar fuera lo suelta.
- **La lectura** tiene un alto fijo. Se prepara de más larga a más corta y se pone, midiendo, la primera que cabe entera.
- **«Lugar por lugar»** es la misma lectura sin límite de sitio, y lo que oye quien no ve el dibujo.
- **Los enlaces**: `#1492&e=america`, `#1492&z=330&v=vida`, `#1427&s=mex.azteca`. `z`, los años que se ven; `v=vida`, el corte de una vida; `e`, un suceso; `s`, un estado o un reinado, con su lugar delante. Los ids no se traducen. Todo se valida contra los catálogos, sin prototipo.
- **El teclado**: las flechas de lado mueven un año y, con mayúsculas, diez; las de alto acercan y alejan; `,` y `.`, el suceso anterior y el siguiente; `v`, un año o una vida; `b`, buscar; `l`, lugar por lugar; `Intro`, la ficha de lo elegido; `t`, toda la historia; `r`, el recorrido; `i` y `?`, lo que queda fuera y la ayuda; `Escape` cierra o suelta.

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

### Cambios respecto al plan

- El plan hablaba de unos 100 sucesos y unas 600 fechas. Son 142 sucesos que se ofrecen y 985 fechas (316 hitos y 669 extremos de reinado), con 2 257 lecturas.
- Los reinados no van del todo seguidos entre 1400 y 1800: donde no se encontró quién lo dijera se dejó el hueco, y está en la tabla.
- El plan contaba reinados en cualquier tramo. Se cuentan solo donde la lista está completa.
- La muestra del prototipo tenía 41 fechas de memoria y los reyes de España sacados de Wikipedia. No queda ninguna: todas se han vuelto a leer.

## Zona de los controles

Todos los botones y enlaces de la cabecera y del pie, y cada nombre de «Lugar por lugar», tienen una zona de 44 × 44 px como mínimo sin pisar la de al lado, con el ratón y con el dedo. En el dibujo, el dedo tiene 14 px de margen y gana lo más cercano.

## Qué está contrastado y qué no

Todo el 23 de diciembre de 2026, leyendo cada año en la página que enlaza su ficha.

**Cómo se hizo.** Se abrió cada página y se apuntó en un cuaderno el año, si iba con un «hacia» y a qué se refería. De ahí se pasó a los datos. Después las 2 257 lecturas se teclearon otra vez en `mientras-lecturas.js`, desde el cuaderno y no desde los datos, y ordenadas por página en vez de por lugar. La comprobación exige que las dos listas digan lo mismo. Las dos las ha escrito la misma mano, así que cazan un error al copiar, pero no uno al entender la página. Contra eso van tres cosas más: 382 coincidencias escritas sin mirar los datos («en 1571, Felipe II, Selim II, Akbar…»), 52 reinados cruzados con el suceso que los abre o los cierra, y las duraciones de los más conocidos.

**Ningún historiador la ha revisado.**

**De dónde salen.** 53 instituciones y 171 páginas, además de la cronología del museo Met.

- *Los estados*: la cronología por regiones del museo Met (Nueva York) y la Enciclopedia Larousse.
- *Los reyes de España y Francia*: Columbia Encyclopedia, Museo del Prado y Larousse. *Los papas*: la Santa Sede y la Catholic Encyclopedia. *Los sultanes otomanos*: el Museo Ashmolean y el Met. *Los mexicas*: la Universidad de California en San Diego y The History Files. *Irán*: Encyclopædia Iranica. *Los mamelucos*: Cambridge University Press. *China*: el Museo Británico, la Biblioteca Nacional de Australia y el Met. *Los sogunes*: Kotobank, Waraku y Japan Reference. *India*: las universidades de Harvard y Columbia. *Egipto*: UCLA Encyclopedia of Egyptology y el Met.
- *Sin usar, a propósito*: Wikipedia y las que se rehacen de ella (New World Encyclopedia, Grokipedia), y los sitios que copian libros enteros.
- *No se pudieron abrir*: la Real Academia de la Historia, la CDLI, Oxford Reference, Cairn y *Science*. De esta última se ha leído el estudio del radiocarbono por otra vía (abajo).

**Con una sola fuente** quedan un hito (el principio de las ciudades del Ganges) y 55 de los 669 extremos de reinado, y la ficha lo dice en cada uno. Son, sobre todo, los askias de Songhai entre 1528 y 1549, los reyes de Segú, tres sultanes mamelucos, los de Qara Qoyunlu y Aq Qoyunlu, y Zoser, Keops, Sargón y Al-Mansur.

**Dos casas no son siempre dos fuentes.** Pueden beber del mismo manual. Se vio una vez: una lista de emperadores de la Universidad de Columbia lleva las mismas erratas que la del Met («Dienshun», «Chongzheng»), y no se cuenta. The History Files, Japan Reference, World History Encyclopedia y History son sitios de divulgación, y se han usado como segunda lectura, no como primera.

**A qué se refiere cada fecha.** Es donde más errores se han evitado:

- *El Imperio inca, 1438.* Sale de la crónica de Cabello Balboa (1586), leída por John H. Rowe. El radiocarbono de 1401 a 1437 (Murphy y otros, *Radiocarbon*, 2024) no fecha el principio del imperio, sino la llegada de los incas al alto Loa, en el norte de Chile. Ensancha el borde, y la ficha cuenta de qué es cada una.
- *Machu Picchu, 1420.* Es cuándo se usaba ya, por el radiocarbono, y no cuándo se construyó.
- *El Taj Mahal, 1632.* Es el principio de las obras; la ficha dice que la Unesco las da por acabadas en 1648.
- *Ghana y los almorávides, 1076.* La conquista está en debate desde que Conrad y Fisher repasaron las fuentes (*History in Africa*, 1982), y la ficha lo dice en vez de darla por hecha.
- *La tumba de Tutankamón, 1922*: cuando Carter da con la escalera. Larousse pone 1923, que es cuando se abrió la cámara.

**Erratas de las fuentes**, que no se han copiado: en Larousse, la victoria de Sundiata en «1335» (1235), Abás II en «1633» (1642), la República turca en «1922» (1923) y el último Ashikaga en «1574» (1573). La cronología egipcia de sus cuadros es la antigua, con el Imperio Nuevo desde 1580 a. C., y no se usa.

**Los desacuerdos más anchos** son de culturas sin escritura: el principio de Tiwanaku (del 200 a. C. al 600), el de los olmecas (del 2000 al 1500 a. C.), el de Paracas (del 1200 al 700 a. C.) y el de Chavín (del 1300 al 900 a. C.).

**La nota asociada** («Cuándo empieza un imperio») saca de aquí sus dos figuras y sus cifras, y las recalcula al ensamblar. Lo suyo está en `notas/notas-NOTAS.md`.

## Límites conocidos

- **Lo que falta.** Está dicho en la página, en «Los lugares que no están». Dentro de los trece también faltan cosas: Navarra, los Chola y los demás reinos del sur de la India, los reinos hausa y bornu, y casi todo lo que no fue un estado.
- **Una banda es «mandaba en buena parte de lo que hoy es ese lugar».** En el año 100 a. C. la Hispania romana no llegaba al Cantábrico, y su banda ya está.
- **Rótulos que abarcan varios siglos** («Kushán y otros reinos», «Dinastías iranias», «Babilonia y otros reinos amorreos») juntan a gente distinta. Cuando pasa, la ficha lo explica.
- **Años sin ningún estado**: México de 800 a 856, Turquía de 1166 a 800 a. C., Irak de 2150 a 2112 y de 1153 a 911 a. C., Irán de 1353 a 1360 e India de 300 a 318, de 550 a 606 y de 647 a 700. Había gente, y reinos; lo que no hay es una banda que las fuentes den para todo el lugar.
- **Reinados que faltan** y duraron semanas o meses: en Egipto, los de los sultanes mamelucos de 1421, 1422, 1438, 1453, 1461, 1467 y 1496 a 1501, y Tumán Bay; en la India, 1554, 1627, 1719, 1759 y 1788; en Irán, los afganos de 1722 a 1729 y los de 1747 a 1750. Por eso ahí no se cuentan.
- **Antes de Cristo, los años son aproximados** aunque dos fuentes coincidan: la cronología egipcia y la mesopotámica tienen varias versiones, y aquí se dibuja lo que va de una a otra solo si las fuentes leídas discrepan.
- **El año chino y el musulmán** no empiezan el 1 de enero. Dos fuentes pueden llevarse un año sin que ninguna se equivoque.
- En 320 × 480 con el recorrido abierto, el dibujo se queda en 278 px y los reinados no se ven.
- No tiene sonido. Sin probar en dispositivos reales, en Firefox, en Safari ni con un lector de pantalla.

## Cómo ampliar

- **Un suceso**: una línea en `HITOS` con sus lugares, sus lecturas y su preferencia (`p`, de 1 a 3), y en los dos idiomas su nombre (`n`) y la frase que completa «cuando…» (`c`), sin punto final. Si las fuentes no coinciden, `q` explica por qué; si hace falta contar algo más, `d`. Cada lectura va también en `mientras-lecturas.js`, bajo su página.
- **Un estado**: sus dos hitos, una línea en `ESTADOS` con el orden en que va, y su nombre. En los textos va de una a tres maneras, «etiqueta|en una frase|corta»; la de la frase, con artículo y sin comas.
- **Un reinado**: una línea en `REINADOS`, en su orden, con sus lecturas, y su nombre. Si cambia un hueco o un total, la comprobación lo dice y hay que corregir `HUECOS_R` o `COMPLETOS` a sabiendas.
- **Una fuente**: una línea en `FUENTES` con su institución, y el nombre de esta en `fuentes`, en los dos idiomas. Una página, una clave.
- **Una cifra en un texto** va en `DEBE`, en la comprobación: calculada de los datos o, si no se puede, tecleada con su fuente al lado.
- **Un lugar más** es otra decisión: en un móvil, trece ya dejan los reinados en lo justo. Habría que poder elegir cuáles se ven.
- **Un suceso nuevo de historia escrita en «Hace cuánto»** obliga a decir aquí, en `EN_TIEMPO`, en qué lugares va. El ensamblado se para si falta.

## Pruebas hechas

Todas el 23 de diciembre de 2026, en Chromium sin cabeza, con las tipografías reales servidas en local.

- `node mientras/mientras-check.js`, sin problemas: las cuentas contra casos hechos a mano y contra la fuerza bruta, cada lectura contra la tabla tecleada aparte, los huecos, los relevos, las parejas de reinado y suceso, las 382 coincidencias, el color, la plantilla, el manejo del toque, los enlaces y los textos, con cada cifra vuelta a calcular o a teclear y la misma en los dos idiomas (1 643 textos).
- **La comprobación, comprobada.** 541 errores metidos a propósito, uno a uno: 305 en fechas y fuentes, y los demás en las cuentas, la lógica, los textos, la plantilla, los estilos y el ensamblado. Al principio se le escapaban 19, y de ahí salieron las pruebas con lugares inventados. Ahora se le escapan dos, y ninguno cambia una fecha.
- **Los 549 estados y reinados, elegidos uno a uno**, en los dos idiomas, en escritorio y en móvil: la frase los nombra, la ficha es la suya y no hay errores. De ahí salió el fallo más grave de la construcción: elegir un reinado de menos de un año paraba la página.
- **Barrido.** 2 838 pantallas en los dos idiomas, de 320 × 480 a 2 560 × 1 300, con las ocho paradas del recorrido: ningún rótulo pisado, cortado ni fuera, ningún control encima de otro y ningún error de consola.
- **Manejo.** Teclado, ratón, dedo con radio, pellizco, recorrido, buscador, listas y enlaces de ida y vuelta; y pulsar, arrastrar y abrir al azar, con semilla, unas 2 600 cosas por tirada. Y un botón pulsado entre 30 y 600 ms después de un arrastre rápido, 160 veces: responden las 160.
- **Tipografías.** Con cada peso de letra llegando tarde, uno cada vez, ocho vistas acaban igual que si hubieran llegado todos a tiempo.
- **Las 24 fichas de «Hace cuánto»**, en los dos idiomas: la frase, el botón y la vuelta.
- **La frase de los 142 sucesos**, leída en pantalla en los dos idiomas, en 390 × 664 y en 1 366 × 768.
- **El sitio entero, ensamblado**, ya con «Dos mareas al día»: de la portada a la exposición, a su nota, a «Hace cuánto» y vuelta, en los dos idiomas, con ratón y con dedo. Las 104 cosas que se miran, bien.

Los guiones con que se hicieron no están en el repositorio.

## Ideas pendientes

- Una prueba en dispositivos reales, en Firefox y en Safari, y con un lector de pantalla.
- **Que la lea alguien que sepa historia**, lugar por lugar. Es lo que más falta hace.
- **Elegir qué trece lugares se ven**, con más carriles en los datos: los mayas, Etiopía, Inglaterra, Rusia, Corea y el sureste de Asia son los primeros que se echan en falta.
- **Gente que no reinaba**: Leonardo, Cervantes, Galileo o Newton como reinados de una fila propia, para ver con quién coincidieron.
- Un enlace desde «El árbol que no cabe»: qué pasaba en el mundo en el año de cada generación.
- Los nombres bajo los iconos de la cabecera, cuando el autor los lleve a esta.
