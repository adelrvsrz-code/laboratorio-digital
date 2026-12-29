# Qué verían hoy de nosotros — notas de la exposición

La luz que salió de la Tierra sigue viajando: a cada sitio le llega hoy una Tierra distinta, tanto más antigua cuanto más lejos está. Y verla es otra cosa: distinguir algo en esa luz pide un espejo que crece con la distancia, hasta medir años luz. Tres salas: por dónde va hoy la luz de cada momento, qué espejo haría falta para distinguir algo en ella y qué delataría de nosotros un punto sin forma. Un HTML autocontenido por idioma (unos 270 KB cada uno) generado a partir de los archivos `mirada-*`, de la base compartida (`base/`) y de lo que el ensamblado lee de otras tres exposiciones. Versión 1, del 29 de diciembre de 2026. Es la vigésima exposición, y la idea es del autor, hablada con Muse: una escala de distancias con el Sol, los planetas, las estrellas y las galaxias, y en cada sitio, qué pasado nuestro está llegando hoy y qué vería quien mirase desde allí.

| Idioma | En local | Ruta pública (cuando se despliegue) |
|---|---|---|
| Español (original) | `dist/que-verian-hoy-de-nosotros.html` | <https://escalario.com/que-verian-hoy-de-nosotros/> |
| Inglés | `dist/what-they-would-see-of-us-today.html` | <https://escalario.com/en/what-they-would-see-of-us-today/> |

Tiene una nota asociada en la sección de notas, «¿Se podrían ver hoy los dinosaurios desde otra galaxia?» (`dinosaurios` en `notas/notas-data.js`): calcula sus cifras con `mirada-mat.js`, `mirada-data.js` y `base/base-cosmos.js`, enlaza a cuatro estados de la exposición y esta la enlaza desde el diálogo «Fuera de la pantalla». Su tabla de rigor está en `notas/notas-NOTAS.md`.

## La idea que organiza todo

Hay dos preguntas que suelen contarse como una sola, y la exposición las separa.

- **Qué luz pasa hoy por allí** (sala 1, «La luz»). Es geometría: a un sitio que está a tantos años luz le llega la luz que salió de aquí hace tantos años. La sala es una regla logarítmica de distancias que se arrastra bajo una línea quieta. En una cara van 22 lugares de verdad, de la Luna al borde de lo que vemos, cada uno tan ancho como el margen de su distancia. En la otra, 48 sucesos de «Hace cuánto», cada uno donde va hoy su luz. En grande, qué Tierra llega hoy al sitio de la línea.
- **Qué se distinguiría en ella** (sala 2, «El espejo»). Es óptica: un espejo separa dos puntos solo si es lo bastante ancho, y cuanto más lejos, más ancho. Una ventana enseña la Tierra, o algo de 12 m, como lo daría el espejo elegido, y un interruptor, «El justo», hace crecer el espejo con la distancia para seguir viendo la Tierra redonda o separando dos puntos a 10 m. Es el elemento memorable: desde el cúmulo de Fornax, a 65,2 millones de años luz, ese espejo mide 4,4 años luz, lo que hay de aquí a la estrella más cercana.
- **Qué delata un punto** (sala 3, «Lo que delata un punto»). Sin distinguir nada, un punto de luz o de radio todavía puede decir algo: seis señales de la Tierra, cada una con la distancia hasta la que se notaría con instrumentos como los nuestros y con el sitio por donde va hoy lo primero que salió.

La distancia es la misma en las tres salas: se elige un sitio y se mira desde él de tres maneras.

El final de la regla recoge la candidata «Hasta dónde se ve», que estaba en espera: más allá de 5 430 millones de años luz no hay Tierra que mirar (esa luz salió antes de que hubiera sistema solar), la luz que sale hoy no pasará nunca de 16 700 millones y el borde de lo que vemos está a 46 100 millones. Las tres cifras salen del modelo del universo y la página lo dice.

## Archivos

| Archivo | Qué es |
|---|---|
| `mirada-data.js` | las salas, las dos reglas, los 22 lugares con la distancia como la da su fuente, la luz de la cuenta, los telescopios, la Tierra como punto de luz, las seis señales, la escena de partida, las notas y las paradas del recorrido. Sin texto |
| `mirada-mat.js` | las cuentas: de lo que da una fuente a una distancia con su margen, el espejo (criterio de Rayleigh), los fotones, las señales y las casillas de los mandos |
| `mirada-partes.js` | módulo de Node: lo que el ensamblado lee de otras exposiciones (los sucesos de «Hace cuánto» y los tamaños de «Órdenes de magnitud»), como JavaScript para la plantilla |
| `mirada-textos.es.js`, `mirada-textos.en.js` | todo lo que se lee, con las mismas claves y las mismas cifras |
| `mirada-app.js` | la lógica: estado, medida, disposición, el dibujo de las tres salas en un lienzo, arrastre, lectura, recorrido, enlace |
| `mirada-styles.css`, `mirada-template.html` | estilos y esqueleto |
| `mirada-build.js` | ensambla un HTML por idioma |
| `mirada-check.js` | comprobaciones sin navegador |
| `mirada-pruebas.js` | su ficha para las pruebas en el navegador |

De fuera lee, al ensamblar y sin copiar nada: `base/base-cosmos.js` (el universo de referencia, que es de la base porque lo usa también la nota del universo observable), `tiempo/tiempo-mat.js` y lo que `mirada-partes.js` escoge de `tiempo-data.js` (los sucesos, con su fecha y su margen), los tamaños de `escalas-data.js` (la Tierra, el tiranosaurio y las once referencias de la regla de espejos) y, de «La misma Luna», las costas y el rasterizado del globo (`luna-mapa.js`, `luna-render.js`).

## Modelo de datos (`mirada-data.js`)

- **`REGLA`** y **`ESPEJOS`**: las dos reglas, en logaritmos decimales. La de distancias va de −7,7 a 10,7 (años luz) en pasos de 0,02: 921 casillas. La de espejos, de −2 a 19 (metros), 1 051 casillas: de un centímetro a mil años luz.
- **`LUGARES`**: cada uno con la distancia en la forma en que la da su fuente y su nivel de certeza (`c`). `km`, tres cifras de una hoja de datos (la más corta, la del semieje y la más larga): cambia con el día. `dias`, los días luz de una nave en una fecha. `plx`, una paralaje con su margen y, si hace falta, la época y la velocidad con la que la estrella se acerca. `pc`, pársecs con su margen; si la fuente da dos márgenes, van los dos y la página los suma en cuadratura. `z`, un desplazamiento al rojo: la distancia sale del modelo. `otra`, la de otro estudio que no coincide. `en` dice cómo escribe la fuente su cifra, para enseñarla igual.
- **`LUZ`**: la longitud de onda de la cuenta (550 nm), el detalle de «El justo» (10 m), el detalle con el que se le ve la forma a algo de 12 m (0,5 m) y hasta cuándo se dibujan los continentes de hoy (un millón de años).
- **`TIERRA_LUZ`**: irradiancia solar, radio y los dos albedos de la hoja de datos de la NASA, y la temperatura nominal del Sol.
- **`SENALES`**: las seis de la sala 3, con su alcance (en años luz o en pársecs), desde cuándo salen (`desde`), si van en un haz estrecho y de qué clase son (radio o luz). La del oxígeno cuelga de un suceso de «Hace cuánto».
- **`NOTAS`** y **`RECORRIDO`**: las 14 notas de «Fuera de la pantalla», con su nivel, y las 12 paradas del recorrido.

## Las cuentas (`mirada-mat.js` y `base/base-cosmos.js`)

- **El universo** (`COSMOS`, en la base): un universo plano con materia, radiación y energía oscura, con los valores de Planck 2018 (H0 = 67,4 km/s/Mpc, Ωm = 0,315). Da la edad, el borde, hasta dónde llegará la luz que sale hoy, la distancia de hoy a lo que emitió luz hace un tiempo dado (`dDeT`), su inversa (`tDeD`) y el desplazamiento al rojo de una distancia (`zDeD`). La distancia es siempre la de hoy. La comprobación de la base lo coteja con astropy, con 50 valores tecleados.
- **Un lugar** (`MIRADA.lugar`): de lo que da la fuente a años luz, con el extremo corto y el largo. Con la distancia medida, los años de viaje se toman iguales a los años luz (decisión 6). Con un desplazamiento al rojo, las dos cifras salen del modelo y ya no son iguales.
- **El espejo** (`MIRADA.espejo`, `separa`): el criterio de Rayleigh. Un espejo redondo de diámetro D separa dos puntos que forman un ángulo de 1,22 λ/D; la constante es el primer cero de la función de Bessel J₁ entre π, 1,2196698913. Para separar un tamaño s a una distancia d hace falta D = 1,22 λ d / s. Donde manda el modelo, la distancia es la de diámetro angular: d/(1 + z) (decisión 13).
- **Los fotones** (`potencia`, `fotones`, `llegan`): la luz del Sol que la Tierra devuelve (irradiancia × sección × albedo de Bond), contada en fotones de la energía media de un cuerpo negro a 5 772 K y repartida por igual en todas direcciones. A un espejo de diámetro D a una distancia d le llegan N·D²/(16 d²), entre 1 + z donde manda el modelo.
- **Una señal** (`senal`, `veredicto`): su alcance y su frente, que es por dónde va lo primero que salió. A una distancia dada: se notaría, llega pero demasiado débil, aún no ha llegado o, si no tiene fecha, queda más lejos de donde se notaría.

## Cómo funciona la aplicación (`mirada-app.js`)

- **Estado.** Casillas: la de la distancia, común a las tres salas, y en la sala 2, lo que se mira, si el espejo es «El justo» y, si no lo es, su casilla. Cada lugar tiene su casilla, que da su distancia exacta y no la del centro de la casilla; lo mismo los dos telescopios en la regla de espejos.
- **Enlace.** `#luz`, `#espejo`, `#punto` y, tras `&`, `lugar=<id>` o `x=<casilla>` (con dos decimales), y en la sala 2, `cosa=tierra` y `d=<casilla>`. Dice siempre lo que se ve y solo lo de la sala abierta; lo que coincide con la escena de partida no se escribe. Un valor que no vale se corrige también en la dirección. Lo que trae se valida contra el catálogo con mapas sin prototipo.
- **«Hoy»** es el día en que se abre la página (o el del cierre del catálogo de «Hace cuánto», si el reloj del equipo va atrasado) y no cambia mientras está abierta.
- **Dibujo.** Un único lienzo, que se borra una vez por fotograma. Cada rótulo se escribe solo si cabe y no pisa a otro, por orden de preferencia, y lo que no cabe lo dice la lectura. La Tierra de la ventana se rasteriza una vez con las costas de «La misma Luna» y se emborrona según lo que separa el espejo. Lo que abarca esa ventana lo calcula la escena (`campo`, en `espejo()`) y el dibujo solo lo pinta, porque lo dice también el texto de quien no lo ve, que se escribe antes de pintar (decisión 28). En la sala 3, bajo la escala, una leyenda dice qué es cada trazo de una barra, si cabe sin quitarles nada a las filas (decisión 30).
- **Lectura.** Tiene un alto fijo en cada disposición. Sus frases se preparan de más larga a más corta y se pone, midiendo, la más larga que cabe entera; en el móvil tumbado es un solo renglón, y el titular tiene hasta tres versiones breves. La última no lleva el nombre del lugar, que ya está en el dibujo.
- **Cifras que se leen juntas.** Con lo que escribe de la luz que llega a un sitio, `fecha` devuelve el número con que lo ha escrito y su escalón (`q`), y `cuandoN` hace lo mismo con la fecha de un suceso. Lo que se resta o se suma de ellas (los dos años de un margen; lo que falta para que llegue la luz del suceso siguiente, en `porLlegar`) sale de esos números y no de la cuenta que hay detrás: quien haga la resta con lo que lee obtiene lo que lee (decisión 27).
- **Imán.** Al arrastrar, un lugar atrae desde dos casillas, y en la regla de espejos, los dos telescopios y «El justo». Con las flechas del teclado no hay imán: avanza siempre una casilla.
- **Recorrido.** Doce paradas por las tres salas. Al cerrarlo, a mitad o al final, vuelve lo que el visitante tenía.
- **Texto accesible.** Se borra con cada cambio, se escribe una vez cuando la escena se asienta y se vacía a los cinco segundos.

## Decisiones y motivos

1. **Tres salas.** Lo eligió el autor en la tarjeta del plan, que recomendaba dos. La tercera cambia la pregunta: de «qué se vería» a «qué se sabría».
2. **Los nombres** son míos, sin confirmar: «Qué verían hoy de nosotros» (sin signos de interrogación, como las demás) y “What they would see of us today”; «La luz», «El espejo» y «Lo que delata un punto» (“The light”, “The mirror”, “What a dot gives away”).
3. **Se abre en el cúmulo de Fornax.** A 65,2 ± 4,7 millones de años luz, el fin de los dinosaurios (hace 66,052 millones de años) cae dentro del margen de su distancia: no se puede saber si desde allí «aún nos ven con dinosaurios». Es el ejemplo de lo que la exposición quiere enseñar: la fecha se conoce cien veces mejor que la distancia.
4. **Una sola distancia para las tres salas.** Cambiar de sala no cambia de sitio. El recorrido y la nota del sitio se apoyan en eso.
5. **«Hoy» es un convenio**, y la página lo dice (nota «Qué quiere decir hoy», y la ayuda enlaza con «El gemelo que vuelve más joven»): el de un reloj que no se mueve respecto a nosotros.
6. **Años de viaje iguales a años luz donde la distancia está medida.** Hasta el cúmulo de Coma, lo que el universo se estira por el camino cambia la cuenta un 1,3 % como mucho, menos que el margen de cualquiera de esas distancias. Más lejos, y en la regla entre un lugar y otro, las dos cifras salen del modelo.
7. **Dos márgenes de una misma fuente se suman en cuadratura** (Fornax y Virgo: el de la medida y el del método). La página lo dice en la ficha del lugar.
8. **Donde dos estudios no coinciden se enseñan los dos** y no se elige: Betelgeuse (Joyce y otros, 2020, y Harper y otros, 2017) y el cúmulo de Coma (con supernovas y con el universo de Planck, en Scolnic y otros, 2024). La de Coma es la tensión de Hubble vista en un sitio, y tiene su nota.
9. **Lo que cambia con el día se da con sus dos extremos**, los de la hoja de datos de la NASA, y no con una efeméride: la Luna, el Sol, Marte, Júpiter y Neptuno. La Voyager 1 lleva la distancia de una fecha (un día luz el 18 de noviembre de 2026), sin modelo de su marcha.
10. **Próxima Centauri se trae a hoy.** Su paralaje es de 2016,0 y se acerca a 22,2 km/s: unas siete horas luz menos.
11. **La cuenta del espejo es la de Rayleigh, con luz verde de 550 nm**, que es la luz que el espejo recoge allí: donde el universo se ha estirado, salió de aquí más azul. Un espejo entero, sin huecos y sin atmósfera delante.
12. **El detalle de «El justo» son 10 m**, que es lo mínimo para notar que algo de 12 m no es un punto. La silueta de 12 m es la de un tiranosaurio porque mide eso en «Órdenes de magnitud»; se usa de vara de medir en cualquier época, y la página lo dice. El porqué de los 10 m lo dicen la ayuda de la sala y la nota de la cuenta; la lectura, no (decisión 29).
13. **Donde manda el modelo, el espejo descuenta lo que el universo se ha estirado.** Desde un sitio lejano la Tierra de entonces se ve (1 + z) veces mayor de lo que tocaría a la distancia de hoy: el espejo es menor en esa proporción (sin descontarlo saldría un 16 % mayor desde 3C 273) y los fotones llegan (1 + z) veces más espaciados. Se aplica en los lugares cuya distancia sale del modelo y en las casillas libres. En los de distancia medida no: hasta Coma, el espejo saldría un 2,5 % menor como mucho, y la página lo declara en una nota.
14. **La cifra del espejo hereda lo que no se sabe de la distancia.** Con la distancia medida lleva su margen si llega a la última cifra que se escribe («4,4 ± 0,3 años luz»); si cambia con el día, sus dos extremos («entre 3,7 y 27 km, según el día»), y si está en debate, las dos cifras. Cuando la cifra principal son dos, la lectura no da lo que depende de ella, porque cada frase tendría que repetir el intervalo.
15. **Donde aún no hay Tierra que mirar no hay cifras de espejo.** La ventana lo dice, con su nivel («según el modelo del universo»), y «El justo» se queda en el del último sitio con Tierra.
16. **Con un espejo más ancho que la distancia no hay cuenta**: la fórmula es para un espejo mucho menor que ella.
17. **Los fotones son un orden de magnitud y se dice cada vez.** Se dan como cuenta por segundo desde 1,5 por segundo y, por debajo, como «uno cada tanto tiempo».
18. **La mancha de la ventana es una gaussiana** con el ancho de lo que el espejo separa, sin los anillos de la mancha de Airy; la página lo dice en «Lo que no está».
19. **Para la luz de hace más de un millón de años, el disco va sin continentes** en vez de inventarlos: estaban en otro sitio.
20. **Las señales de la sala 3 son las de un solo estudio** (Sheikh y otros, 2025), con sus alcances como órdenes de magnitud y con el instrumento con el que se calcularon; el oxígeno, hasta donde llega la lista de estrellas del telescopio que proyecta la NASA. Una señal sin fecha no tiene frente: no se sabe por dónde va, solo que ha pasado de su alcance.
21. **Cada señal de radio lleva la fecha del primer emisor de su clase que se ha podido leer en una fuente**, como «muy pronto»: el mensaje de Arecibo, la creación de la red de espacio profundo y la primera red LTE.
22. **Las cifras de las notas y del recorrido se calculan en la página** (`CIF`) y la comprobación las coteja con valores tecleados.
23. **«±» y «µ» los pinta la tipografía de respaldo.** Instrument Sans no los trae y Syne sí; se han mirado y se leen bien. Los demás signos que no traen las dos (flechas, «≈», primas, subíndices, «½») están prohibidos en los textos y la comprobación lo vigila.
24. **La imagen de la portada** es la Tierra desde Neptuno con un espejo de 2,4 m, como el del Hubble: se reconoce y está emborronada.
25. **Los enlaces de vuelta** desde «Hace cuánto», «Órdenes de magnitud» y «El gemelo que vuelve más joven» no están hechos: la ayuda enlaza con las tres, y ellas todavía no con esta.
26. **Una cifra y su margen no se separan al saltar de renglón.** `prose`, que aquí envuelve al de la base, pone el espacio que no se parte a los lados del «±»: en un móvil, la lectura de la sala 2 dejaba «4,4 ±» al final de un renglón y «0,3 años luz» en el siguiente. Es de esta exposición; llevarlo a la base cambiaría los renglones de las demás y habría que medirlas.
27. **Las cifras que se leen juntas suman tal como están escritas.** Es la regla que salió de «Relativa a qué» (PR 118). Al llevarla a las instrucciones se miró si esta exposición la cumplía, casilla a casilla, y había tres sitios donde no:
    - **El año de un lugar, su margen y los dos años entre los que cae.** La nebulosa de Orión decía «hacia el año 760, ± 16 años» y «entre 745 y 777»: el año iba redondeado a decenas y los dos extremos salían de la cuenta exacta. Ahora el año se escribe con el escalón que piden las dos cifras del margen, sin bajar de un año («hacia el año 761»); el margen se cuenta en ese escalón, en años enteros (en las Pléyades, «± 4 años» donde ponía «± 3,9 años»), y los dos extremos son el año escrito menos y más el margen escrito. El dibujo escribe el mismo año y el mismo margen.
    - **Lo que falta para que llegue la luz del suceso siguiente** es la resta de las dos fechas que se leen, la de la luz que llega y la del suceso, con dos cifras y sin bajar del escalón de la menos fina; si cae justo entre dos, se escribe la más cercana a la cuenta exacta. De un suceso que se da entre dos fechas («entre 3350 a. C. y 3200 a. C.») se resta la de en medio: quien reste de una de las dos obtiene otra cifra, y las dos esperas no se separan más de un 10 %, o no se diría ninguna. Antes era la cuenta exacta con dos cifras, y no casaba: «hace 14 500 años» y «hace 11 730 años» con «dentro de 2 700 años» (ahora, 2 800), «hacia 2005» y «2015» con «dentro de 11 años» (ahora, 10), «hacia 2016» y «2019» con «dentro de 2,3 años». Solo se dice si esa resta no se aparta de la cuenta exacta más de un 10 %, que es la vara con la que ya se pedía conocer la espera para decirla: entre dos años cercanos se aparta más («hacia 2016» y «2019» dan 3 años en tres casillas seguidas, y la cuenta da 2,3, 2,8 y 3,2: en la primera no se dice). Dos casos no son una resta y llevan la cuenta exacta: donde lo que se lee es un mes o un día (Sirio, TRAPPIST-1), y entre dos años iguales o seguidos cuando falta menos de un año, que se dice en días. De un suceso del que solo se sabe una fecha mínima («al menos hace 51 200 años») no se dice cuánto falta: no hay de qué restar, y antes se restaba de un valor central que no se enseña.
    - **En la nota del sitio**, «entre 60,5 y 69,9 millones de años» es 65,2 − 4,7 y 65,2 + 4,7, las dos cifras que tiene al lado; decía 60,6, que es el redondeo de la cuenta (60,56).

    El precio es el de la regla: lo que sale de sumar o restar cifras ya redondeadas se aparta de la cuenta exacta. Los dos años de un margen, un año como mucho; lo que falta, un 10 % como mucho (lo más que se ha medido, un 9,9 %, y 0,96 de su última cifra: «34 años» donde la cuenta da 34,955). Y se dice en menos casillas. El primer día de la comprobación (el 28-12-2026 a las 12:00 UTC), de las 442 con algo por llegar, 183 dicen cuánto falta (178 restas, 3 en días y 2 con un mes a la vista), 8 lo callan porque la resta se aparta más de un 10 %, 40 esperan un suceso con fecha mínima y en 211 el margen del sitio o el del suceso no deja conocer la espera con un 10 %, como antes. De las 218 que lo decían, 131 dicen lo mismo, 52 dicen ahora la resta y 35 callan (27 por la fecha mínima y 8 por el 10 %). El reparto cambia con el día en que se mira, porque la fecha de la luz que llega se mueve con él: un día después eran 132 y 51, y en los otros cuatro días de la comprobación dicen la espera entre 173 y 183 casillas. Entre dos años cercanos se podría dar la cuenta exacta con un decimal, como antes: es más fina, y no suma con los años que se leen. Es decisión mía.

Las cuatro que siguen salen de la revisión de Muse del 29-12-2026, con la exposición ya publicada: cuatro puntos, comprobados uno a uno en la página.

28. **Lo que abarca la ventana es una cuenta de la escena, no algo que el dibujo deje apuntado al pasar.** El dibujo escribe «ventana de 50 m» y el texto de quien no lo ve, «La ventana abarca 50 m.». Ese texto se escribe antes de pintar, y tomaba la cifra de una variable que rellenaba la función que pinta la ventana: al abrir la página decía «1 m», y después, la ventana de la escena anterior (desde Próxima, «50 m» en el dibujo y «1 m» en el texto; al elegir la Tierra, «64 000 km» y «50 m»). Muse lo vio en una escena; pasaba en todas las de la sala. Ahora `espejo()` devuelve lo que abarca la ventana (`campo`: lo que se mira con algo de aire alrededor o, si el espejo lo emborrona más, cinco veces lo que separa), y de ahí lo leen la ventana, su rótulo y el texto. La regla que deja: lo que dicen el dibujo, la lectura y el texto accesible sale de las cuentas de la escena (`derivar`), nunca de lo que una función de dibujo deja guardado. Ninguna prueba lo veía porque ninguna comparaba lo que escribe el dibujo con lo que oye quien no lo ve.
29. **Por qué 10 m: en la ayuda y en la nota de la cuenta, no en la lectura.** El botón dice «Algo de 12 m» y el titular, «separar dos puntos a 10 m». La lectura las pone juntas («…separar dos puntos a 10 m pide un espejo de 4,4 ± 0,3 años luz: es cálculo. Algo de 12 m es poco más que un punto.») y la parada del recorrido también, pero nada decía por qué el detalle son 10 m y no 12 (decisión 12). Ahora lo dicen la ayuda de la sala («lo mínimo para notar que algo de 12 m no es un punto») y la nota «La cuenta del espejo», con las cifras de los datos. Se probó a decirlo también en la lectura, alargando con el porqué la frase «Algo de 12 m es poco más que un punto», y se midió en trece tamaños y en los dos idiomas: en un móvil de 390 × 664 la frase dejaba de caber y la lectura se quedaba sin ella (desde Fornax, solo con el titular), y en un ordenador echaba de la primera escena «Puede que en esa Tierra aún haya dinosaurios: el margen de la distancia no deja saberlo.», que vale más. Se quedó como estaba. La lectura tiene el alto fijo: lo que se le añade a una frase se lo quita a otra.
30. **La leyenda de la sala 3.** Las barras tienen tres trazos y nada decía qué eran: lleno, hasta donde la señal ha llegado y se notaría; tenue, por donde llega demasiado débil (desde su alcance hasta donde va); un contorno de trazos, donde se notaría y aún no ha llegado (desde donde va hasta su alcance). La ayuda y la descripción del dibujo decían además que la barra «llega hasta donde se notaría», y lo tenue y los trazos, que siguen más allá, lo desmentían. Ahora hay una leyenda bajo la escala, con una muestra de cada trazo y las palabras de los veredictos, que son las que lleva cada fila: «se notaría», «llega, demasiado débil» y «aún no ha llegado» (en breve, «demasiado débil» y «aún no llega»). Las muestras van en un color neutro, porque valen para las barras de radio y para las de luz. Va entera o no va: en un renglón, la versión más larga que quepa, probada sin pintar. Pide 16 px más al pie, y solo los tiene si a las filas no les cuesta nada que se vea: siguen con el nombre donde estaba (al lado o encima) y, donde lo llevaban, con su veredicto escrito. Medido antes y después en 410 tamaños (quince anchos, de 320 a 1 920 px, por quince altos, de 320 a 1 080, sin los veinte de menos de 480 px en las dos medidas, que no son de ninguna pantalla, y en los dos idiomas): sale en 352, en ninguno deja de escribirse un rótulo que antes se escribía, y las filas bajan como mucho 2,7 px (16 px entre seis filas). Los 58 en que no sale tienen 390 px de alto o menos, salvo uno (320 × 548 en inglés). Son de tres clases: donde no cabe ni la escala (un hueco de menos de 200 px); en una pantalla ancha, donde les quitaría el veredicto a las filas (un hueco de 248 a 264 px), y en una estrecha, donde dejaría el nombre al lado de la barra (un hueco de 242 a 258 px: una franja de 16 px de alto de ventana, en la que también cae algún móvil de pie). Ahí lo que dice cada trazo lo cuentan la ayuda y, de cada sitio, la lectura. La ayuda y la descripción del dibujo cuentan ahora los tres trazos, y la ayuda dice qué es el tramo más apagado de la barra del oxígeno (luz de cuando había tan poco que de lejos habría sido difícil notarlo), que la leyenda no lleva.
31. **El borde de lo que vemos no lleva «±».** La revisión pedía un margen junto a «46 100 millones de años luz». No se pone: la cifra sale del modelo del universo con los valores centrales de Planck, no hay un margen leído en una fuente para ella, y la regla de la casa es no inventarlo, sino decir de dónde sale la cifra. Y se dice en la pantalla, no solo en las notas: en el dibujo, «según el modelo del universo: la luz que sale hoy de aquí no llegará nunca» (en un móvil, «según el modelo del universo»), y en la lectura, «…no ha llegado nada de la Tierra, según el modelo del universo». Cuánto se mueve el final de la regla con otro ritmo de expansión lo cuenta la nota «Si el universo se expande más deprisa».

### Cambios respecto al plan

- El plan daba dos salas y el autor eligió tres.
- La cifra del plan «con H0 = 73, 5 410 y 15 300» salía de otro valor de la materia (0,3). La nota de la tensión usa ahora el H0 que haría casar las dos distancias de Coma, 76,5, que es una cuenta de esta página, y lo dice.
- El espejo del plan se calculaba en todas partes con la distancia de hoy. Al construir se vio que desde 3C 273 salía un 16 % mayor de la cuenta, y desde Abell 370, un 37,5 % (decisión 13).
- El recorrido decía que el espejo de Fornax es «más ancho que de aquí a la estrella más cercana». Con el margen de la distancia (4,4 ± 0,3 años luz) no se puede decir: Próxima está a 4,25. Ahora dice «tan ancho como».
- Vega se queda fuera: no se pudo leer su paralaje en la fuente.
- Las islas de calor de las ciudades se quedan fuera: en su estudio, la tabla y el texto no dan la misma cifra.

## Zona de los controles

Debajo del dibujo, de arriba abajo: la lectura, el mando de la distancia con sus dos botones de paso y, en la sala 2, el mando del espejo, el grupo de lo que se mira (uno de dos) y los tres del espejo: «El justo», que es un interruptor, y los dos telescopios, que ponen el espejo en su casilla. En el móvil tumbado la lectura es un renglón y los mandos van en dos filas. Todo lo que se pulsa responde en 44 × 44 px.

## Qué está contrastado y qué no

Leído en su fuente el 28 de diciembre de 2026:

- Las distancias del sistema solar y la luz que devuelve la Tierra: hojas de datos de la NASA (NSSDCA).
- Voyager 1: nota del JPL del 19 de noviembre de 2026.
- Próxima Centauri (Gaia EDR3 y Kervella y otros, 2017), Sirio (Bond y otros, 2017), TRAPPIST-1 (Gaia DR2, en Gonzales y otros, 2019), las Pléyades (Melis y otros, 2014), Betelgeuse (Joyce y otros, 2020, y Harper y otros, 2017), la nebulosa de Orión (Kounkel y otros, 2017), el centro de la Galaxia (GRAVITY, 2019), la Gran Nube de Magallanes (Pietrzyński y otros, 2019), Andrómeda (Li y otros, 2021), Virgo (Mei y otros, 2007), Fornax (Blakeslee y otros, 2009), Coma (Scolnic y otros, 2024), 3C 273 (Schmidt, 1963), Abell 370 (Strait y otros, 2018) y JADES-GS-z14-0 (Carniani y otros, 2024).
- Las señales: Sheikh y otros (2025); el mensaje de Arecibo (Icarus 26, 462); el derrumbe de Arecibo (UCF); la red de espacio profundo (NASA); la primera red LTE (Ericsson); el oxígeno (Reinhard y otros, 2017) y la lista de estrellas (Mamajek y Stapelfeldt, 2023); el tránsito (Kaltenegger y Faherty, 2021).
- El Hubble (NASA: 2,4 m y 0,05 segundos de arco), el ELT (ESO: 39 m) y la lente del Sol (Turyshev y otros, 2018).

Cotejado con un programa independiente, con los valores tecleados en la comprobación: el universo de la base, con astropy (50 casos), y en esta exposición, las distancias y los espejos de 3C 273 y de Abell 370, una casilla libre, el desplazamiento al rojo del último sitio con Tierra y lo más que se estira un lugar medido; la constante de Rayleigh, con scipy.

Sin leer, y dicho así donde toca:

- El volumen y las páginas de varios artículos, que se citan sin ellos.
- De qué clase es cada una de las dos distancias de Coma (de luminosidad o de hoy): a esa distancia se apartan un 2,5 %, menos que lo que separa a los dos estudios, un 13 %.
- La temperatura nominal del Sol, 5 772 K: es la de la resolución B3 de la UAI (2015), que no se ha vuelto a leer.
- Cuánto tiempo hubo tiranosaurios, la potencia del mensaje de Arecibo y desde cuándo existen las antenas de 70 m: por eso la página no da ninguna de esas cifras.

## Límites conocidos

- **Sin probar en dispositivos reales**, ni en Safari ni en Firefox, ni con un lector de pantalla. Las pruebas son con Chromium y con dedos emulados.
- **El inglés no lo ha leído nadie que lo tenga por lengua materna.**
- **No hay nubes, fases ni estaciones**, ni polvo por el camino, ni el brillo del Sol al lado de la Tierra, que es lo que de verdad impide ver un planeta: la página solo mira el detalle, y lo dice.
- **La Voyager 1 se aleja** y su cifra es la de una fecha: habrá que actualizarla.
- **La regla salta de casilla en casilla**: entre dos lugares, la distancia es la del centro de cada casilla.
- **Lo que se resta de cifras ya redondeadas se aparta de la cuenta**: los dos años de un margen, un año como mucho, y lo que falta para que llegue un suceso, un 10 % como mucho (decisión 27). Y hay casillas en que no se dice cuánto falta aunque la cuenta lo sepa: las que caen entre dos años cercanos (8 el primer día de la comprobación y de 7 a 12 en los otros cuatro) y las que esperan un suceso con fecha mínima.
- **Los alcances de la sala 3 dependen del instrumento** y son de un solo estudio.
- **La leyenda de la sala 3 no sale en todas las pantallas**: falta en casi todos los móviles tumbados y en una franja de alturas de los de pie, donde les costaría a las filas el veredicto o el sitio del nombre. Lo que dice cada trazo está en la ayuda (decisión 30).

## Cómo ampliar

- **Un lugar**: una entrada en `LUGARES`, en su sitio por distancia, con la cifra como la da su fuente y su cita (`T.citas`), y su nombre en `T.lugares` de los dos idiomas. La comprobación exige que su casilla no sea la de otro y vuelve a teclear su cifra (`SABIDO`, en `mirada-check.js`).
- **Una señal**: una entrada en `SENALES` con su alcance y, si se sabe, desde cuándo sale; su nombre en `T.senales`.
- **Un telescopio**: una entrada en `TELESCOPIOS` y su nombre; tiene que caer en una casilla que no sea la de otro.
- **Una parada del recorrido**: en `RECORRIDO`, con su texto en `T.pasos`.
- **Otro idioma**: `mirada-textos.<idioma>.js` con las mismas claves; el ensamblado lo recoge solo.

## Pruebas hechas

- `node mirada/mirada-check.js`: 55 cifras calculadas, 135 frases, 14 notas y 519 textos comparados entre los dos idiomas. Rehace las cuentas por otro camino y contra valores tecleados, vuelve a teclear cada cifra de las fuentes, coteja la distancia de cada lugar con la que da otro programa, mira que cada lugar y cada telescopio tengan su casilla y solo una, que cada frase con una cifra principal lleve su nivel de certeza en los dos idiomas, y recalcula lo que afirman las notas y el recorrido. Además lee las cifras como están escritas, con las frases de los textos como moldes, en todas las casillas de la regla, en los dos idiomas y en cinco días (el de la comprobación, los dos lados de un fin de año, mediados de 2027 y un día de 2031): el año de un lugar con su margen y sus dos extremos, en los lugares que los dan y en 3 490 casos puestos a mano; lo que falta para la luz del suceso siguiente, que es la resta de las dos fechas que se leen o no se dice (1 796 esperas: 1 754 restas, 26 en días y 16 con un mes o un día a la vista; 86 que se callan por el 10 % y 400 por la fecha mínima), y las frases enteras de la lectura de la sala 1, como las arma la página (8 720 lecturas). Y, desde la revisión de Muse (decisiones 28 y 30): lo que abarca la ventana de la sala 2, en diez escenas con la cifra tecleada (cinco por idioma; la cuenta y el texto de quien no ve el dibujo, ejecutados sin dibujo, pasando de una escena a otra y volviendo), y la disposición de la sala 3 en 9 128 huecos (ocho anchos, a los dos lados de los 620 px, por todos los altos de 60 a 1 200 px), comparada con la de sin leyenda, tecleada: 5 910 con la leyenda y 3 218 sin ella.
- `node base/base-pruebas.js mirada`: entrada, enlaces, recorrido, pista, voz, nombres, táctil, cabida y las propias de su ficha, en los dos idiomas. Las propias son diez: la casilla justa de un lugar y de un telescopio, con las flechas del mando y con las de la página; el imán, solo al arrastrar; los dos finales de la regla, cada uno entre sus dos casillas y en las tres salas; la certeza junto a la cifra del dibujo en seis tamaños, con los fotones siempre junto a su «orden de magnitud»; la lectura, que dice la cifra con su nivel en 50 escenas de las tres salas, también en el móvil tumbado y estrecho; el dibujo, que no cambia de tamaño al mover los mandos; las cifras que se leen juntas, que suman (el año, el margen y los dos años de Orión y de las Pléyades, en la lectura y en el dibujo, abriendo la página tres días distintos, y lo que falta en diez casillas: siete restas, una en días y dos que se callan, con una a cada lado del umbral del 10 %); la ventana del espejo, que abarca lo mismo en el dibujo y en el texto de quien no lo ve, al abrir por dos enlaces y tras ocho cambios cada vez (lo que se mira, el espejo, «El justo», el lugar y un enlace), con los 50 m de Próxima tecleados; la leyenda de la sala 3 en ocho tamaños, entera o nada, con sus tres muestras miradas píxel a píxel, sin quitarles a las filas ni el nombre ni el veredicto, y en un móvil con el hueco un píxel por encima y uno por debajo del umbral (los dos altos de ventana los calcula la prueba con el hueco medido), y la fecha de Próxima, que cambia con el día de la visita.
- La leyenda, antes y después: la sala 3 de la página publicada y la de la nueva en 410 tamaños (quince anchos por quince altos, sin los veinte de menos de 480 px en las dos medidas, en los dos idiomas), apuntando cada rótulo que escribe el dibujo; repetido con el código final. Sale en 352, 176 en cada idioma (en 320, con las palabras largas, y en 32, con las breves), y ningún rótulo deja de escribirse. Y la lectura de la sala 2, frase a frase, en trece tamaños y en los dos idiomas, con la frase alargada de la decisión 29 y sin ella.
- Un barrido de todos los pasos de los mandos en ocho tamaños (1280 × 800, 390 × 664, 375 × 548, 320 × 568, 740 × 360, 640 × 331, 568 × 320 y 480 × 320) y en los dos idiomas: ningún titular en blanco. El primero encontró 14 en inglés, desde Neptuno y en el móvil tumbado más estrecho; se arregló haciendo que dos tamaños juntos compartan la unidad.
- Capturas con las tipografías de verdad servidas en local: escritorio, móvil de pie y tumbado, en los dos idiomas.
- Las pruebas se han probado estropeando a propósito el código, los datos y los textos, de una manera cada vez: la lista, abajo.

### Las pruebas, probadas

Cincuenta y una maneras de estropear la exposición, una cada vez, con el archivo guardado antes y devuelto después. 47 las vio a la primera alguna comprobación. Las cuatro que pasaron limpias eran huecos de verdad, no cosas sin estropear, y cada una tiene ya la suya; repetidas, se ven. «Exposición» es `mirada-check.js`; «notas», `notas-check.js`; «base», `base-check.js`; «portada», `portada-check.js`; y entre paréntesis, la prueba del navegador que también lo ve.

| Qué se estropea | Quién lo ve |
|---|---|
| **Datos.** Fornax a 21,0 Mpc; la luz, de 500 nm; el Hubble, de 2,5 m; la paralaje de Próxima con menos cifras; el albedo, 0,3; el detalle, 12 m | exposición (vuelve a teclear cada cifra) y notas (recalcula las de la nota) |
| El radar, hasta 1 200 años luz; la telefonía, hasta 40; el oxígeno, visible desde hace 800 millones de años; la estrella más lejana de la lista, a 25 pc; la primera radio, en 1901; Coma, medida en vez de en debate | exposición |
| **Cuentas.** La constante de Rayleigh, 1,22; los fotones, repartidos en media esfera; dos márgenes sumados sin cuadratura | exposición y notas |
| El espejo, sin el estirón del universo; el frente de una señal, un año luz más allá; lo dudoso de un periodo, dado por seguro; el contraste con el Sol, sin π | exposición |
| El universo, con Ωm = 0,30 o con H0 = 70 | base, exposición y notas |
| Una señal se nota hasta vez y media más allá de su frente | **pasó limpia**: ningún lugar cae ahí. Ahora, exposición, con señales de mentira en cada borde |
| **Lógica.** La cifra del espejo, sin el margen de la distancia; los fotones, sin «orden de magnitud» | exposición (propias) |
| El estirón, apagado en la página; la dirección calla lo que se mira; los mandos redondean hacia abajo | exposición (enlaces y entrada) |
| El texto accesible no se vacía, o se escribe sin borrarse antes | (voz) |
| El recorrido no devuelve lo que había | (recorrido) |
| El «±», suelto de su cifra y de su margen | exposición |
| El imán, también con las flechas | exposición, leyendo el código; (propias) desde que la prueba pulsa también las flechas que atiende la página |
| Hay Tierra hasta el doble de lejos de donde va la luz del nacimiento del Sol; la luz de hoy llega a todas partes | **pasaron limpias**: ninguna escena de las pruebas caía entre un final y la casilla que lo delata. Ahora, (propias) |
| **Estilos y plantilla.** La lectura, sin alto fijo | exposición (propias y cabida) |
| Los botones de paso, sin su zona de 44 px | (táctil) |
| La región viva, sin `aria-live` | base, que mira todas las plantillas |
| El enlace a «Hace cuánto», escrito a mano | exposición, y el ensamblado se niega |
| **Textos.** El titular del espejo, sin su nivel; el breve del día, sin su aviso | exposición (propias) |
| Una cifra distinta en inglés; una clave menos; una flecha que las tipografías no traen; una dirección en la pista | exposición |
| Una palabra con ortografía americana | **pasó limpia**. Ahora, exposición |
| **Nota y portada.** El enlace a la sala 3, donde no se nota nada; los fotones del espejo justo, con el del Hubble; una cifra de referencia cambiada; una cifra distinta en inglés | notas |
| Una cifra en la frase de la portada; el recorte de su imagen, fuera de proporción | portada |

Con la regla de las cifras que suman (decisión 27) se estropeó de otras veintidós maneras lo que la hace cumplirse. Veintiuna las ve alguna comprobación. La otra pasó limpia porque no estropeaba nada: el recorrido da el año de las Pléyades sin su margen al lado, y sale el mismo año; redondeado a decenas, que sí lo cambia, se ve. Tres las veía solo una de las dos pruebas, y cada una dejó algo en la otra. Los dos años de un margen sacados de la cuenta exacta coinciden con los buenos los dos días en que la prueba del navegador abría la página: ahora la abre también un día en que no coinciden. La lectura que no le pasa a la espera la fecha que se lee solo la veía el navegador: ahora la comprobación arma la lectura entera de la sala 1 en todas las casillas. Y una holgura del 20 % en vez del 10 % solo la veía la comprobación: ahora la prueba del navegador mira una casilla a cada lado del umbral.

| Qué se estropea | Quién lo ve |
|---|---|
| El año de un lugar, redondeado otra vez a decenas, con su margen y sus dos años a juego | exposición, con casos tecleados. El navegador no: así también suma |
| Los dos años del margen, de la cuenta exacta; el margen, con decimales junto a años enteros; el lugar, sin su margen ni sus dos años; el dibujo, con otro margen que la lectura; la lectura, sin los dos años o sin el margen en el titular | exposición (propias) |
| La espera, de la cuenta exacta; de un suceso con fecha mínima; dicha aunque la resta se aparte más de un 10 %, o con un 20 % de holgura; entre dos años cercanos, con un decimal; de menos de un año, sin decirla en días; restada de lo que hace en la casilla sin redondear; la lectura, que no le pasa la fecha que se lee | exposición (propias) |
| Un empate, siempre hacia arriba; restar de la cifra de un lugar o de la fecha de un suceso sin redondear; los años de antes de nuestra era, contados sin el año 0; el año de las Pléyades en el recorrido, redondeado por su cuenta | exposición |
| En la nota del sitio, los dos extremos de Fornax redondeados cada uno por su cuenta | notas |

Con la revisión de Muse (decisiones 28 a 30) se estropeó de otras veintiuna maneras lo que cambia. Diecinueve las ve alguna comprobación. Dos pasaron limpias porque no estropeaban nada, y se dice abajo por qué. Otras dos las veía solo la comprobación sin navegador, y cada una dejó algo en la prueba del navegador: la cifra de la ventana, tecleada, y el umbral de la leyenda en un móvil. La pasada se hizo dos veces desde la segunda manera: en la primera, dos pasadas a la vez se pisaron (cada una guardaba como bueno el archivo que la otra tenía estropeado) y sus resultados no valían. El guion lleva ahora un cerrojo, devuelve cada archivo desde una copia buena y no desde una hecha sobre la marcha, y al acabar comprueba que todo ha quedado igual.

| Qué se estropea | Quién lo ve |
|---|---|
| **La ventana.** El texto de quien no ve el dibujo dice la ventana de la escena anterior, y «1 m» al abrir (el fallo de la revisión); el rótulo del dibujo, con otra cuenta que el texto; el texto, sin la frase de la ventana | exposición (propias) |
| La ventana abarca cuatro veces lo que el espejo separa, y no cinco | exposición, con la cifra tecleada; (propias) desde que la prueba lleva tecleados los 50 m de Próxima: antes solo comparaba el dibujo con el texto, y los dos decían «40 m» |
| La ventana se pinta a otra escala que la que dice su rótulo | exposición, leyendo el código. El navegador no: no mide el borrón |
| **La leyenda.** Sale aunque las filas se queden sin su veredicto; no sale nunca; sin reservar su renglón; la muestra llena y la tenue, cambiadas; la de «aún no ha llegado», rellena; el orden, cambiado; las palabras largas, mezcladas con las breves | exposición (propias) |
| Sale aunque el nombre de las filas pase de encima de la barra al lado | exposición, que recorre todos los altos; (propias) desde que la prueba mira el umbral de un móvil un píxel antes y uno después: ningún tamaño de los que abría caía ahí |
| Escrita a la altura de la escala | (propias): no sale, porque pisaría la escala. La comprobación sin navegador no mira a qué altura se escribe |
| En las barras, lo tenue igual de lleno que lo que se notaría | exposición, leyendo el código |
| **Textos.** La ayuda del espejo dice 14 m en inglés; la ayuda del espejo o la nota de la cuenta, sin los 12 m en un idioma; la ayuda de la sala 3 nombra una dirección | exposición |
| La leyenda, escrita sin probar antes si cabe entera | **pasó limpia, y no estaba estropeada**: su renglón está reservado y su ancho, medido al disponer, así que las tres caben siempre. La prueba sin pintar es la red por si un día se le cruza algo, y que vaya entera lo mira (propias) en cada tamaño |
| La regla de la leyenda, sin exigir que el nombre siga en su sitio | **pasó limpia, y no estaba estropeada**: hoy lo exige ya la condición del veredicto (un nombre que pasa al lado de la barra se queda siempre sin su segundo renglón). Se deja escrita, por si cambia el alto desde el que se escribe el veredicto |

Lo que ninguna ve: si el `canvas` pinta bien (el borrón de la Tierra, los colores), que se mira en las capturas, y lo de «Límites conocidos». Los guiones de estas pruebas que no están en la ficha (los dos de estropear, el barrido de los mandos, el cotejo con astropy, los de las capturas y el que abre las páginas de prueba dentro de un marco como el del visor) están fuera del repositorio, en la carpeta compartida del proyecto (`mirada-construccion/`, con su LEEME).

## Ideas pendientes

- Los enlaces de vuelta desde las tres exposiciones vecinas.
- La Tierra de cada época, con los continentes donde estaban.
- El brillo del Sol al lado: qué haría falta para taparlo.
- La lente gravitatoria del Sol como espejo.
- Más lugares entre las estrellas cercanas, y Vega cuando se lea su paralaje.
