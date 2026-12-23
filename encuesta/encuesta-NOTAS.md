# Cuánto margen tiene una encuesta — notas de diseño

Decimosexta exposición del laboratorio. Prefijo `encuesta-`, rutas `/cuanto-margen-tiene-una-encuesta/` y `/en/how-far-off-a-poll-can-be/`. Versión 1, del 23 de diciembre de 2026. Sale de una idea que el autor trajo a la bolsa, «La moneda no tiene memoria», y de la que se le propuso a partir de ella: poner delante dos encuestas honradas que no coinciden. El autor pidió el plan y, de los tres alcances que se le propusieron, eligió «Tres salas». El título, el prefijo, las rutas y el título de la nota asociada iban en el plan y no los objetó; siguen sin confirmar expresamente. Lo que cambió al construirla está en «Cambios respecto al plan».

## La idea que organiza todo

El azar tiene una medida. Una encuesta a 1 000 personas elegidas al azar puede irse casi tres puntos sin que nadie haya hecho nada mal, y dos encuestas así casi nunca dan lo mismo. Eso es lo que dice el margen, y es todo lo que dice.

El elemento memorable es **el embudo**. Cada encuesta es un hilo. De lado a lado se lee cuántos puntos se va de la verdad y, hacia abajo, a cuánta gente lleva preguntada. Con diez personas da bandazos; con diez mil apenas se mueve. Una línea que se arrastra dice cuándo se deja de preguntar, y al cruzarla cada encuesta cae en un montón. Con el mismo dibujo se responden tres preguntas:

- Si el montón es tan ancho como el embudo, es azar.
- Si es más estrecho, alguien lo ha ordenado.
- Si es más ancho, hay algo más que azar.

Tres salas:

1. **La moneda.** Se escriben doce tiradas que parezcan de verdad y se ven junto a las de cien personas que ya lo intentaron y a las de una moneda. A quien inventa le faltan rachas y le sobra equilibrio.
2. **La encuesta.** Un país inventado donde se sabe la verdad: 72 de cada 100 quieren la tortilla con cebolla. Se le hacen encuestas, de una en una o de cien en cien, y se cambian a cuánta gente se pregunta, la verdad y el tamaño del país.
3. **Dos encuestas.** «La tortilla» compara dos veranos del CIS y repite mil veces esa pareja en un país que no cambia de idea. «Las urnas» pone en el embudo 6 789 encuestas de Estados Unidos de las que luego se supo el resultado, y un mando hace que un bando conteste más que el otro.

La conclusión es doble, y las dos mitades importan: el margen que publica una encuesta es el suelo de su error, no el techo; y mil personas bien elegidas dicen más que 250 000 que quisieron contestar. El recorrido acaba en la segunda a propósito.

No se dice en ningún sitio que sea la primera página sobre esto: no lo es. Ya está, por ejemplo, [Rock ’n Poll](https://www.informationisbeautifulawards.com/showcase/1577-rock-n-poll).

## Archivos

- `encuesta-data.js`: lo que la exposición elige enseñar: los tamaños de país, las cuatro encuestas del CIS, las enormes, los topes de cada mando, con qué se empieza, las certezas, las fichas, las notas y el recorrido. Sin texto.
- `encuesta-mat.js` (`ENC`): las cuentas. Funciones puras, sin DOM ni texto. Necesita `base/base-azar.js`.
- `encuesta-tablas.js` (`TABLAS`): el resumen de dos archivos de otros. No se edita a mano.
- `encuesta-tablas-gen.js`: la herramienta que lo escribe. No entra en el HTML.
- `encuesta-textos.es.js` y `encuesta-textos.en.js`: todo lo que se lee.
- `encuesta-app.js`: estado, medida, dibujo en un `canvas`, arrastre, controles, lectura, fichas, recorrido, enlace y memoria.
- `encuesta-styles.css`, `encuesta-template.html`, `encuesta-build.js`, `encuesta-check.js`.

No hay imágenes ni sonido. Cada página pesa unos 215 KB (81 comprimida); las tablas son 40 de ellos.

## Modelo de datos (`encuesta-data.js`)

- `MONEDA`: cuántas tiradas se piden, desde cuántas seguidas se marca una racha y cuántas series lleva cada muro.
- `PAISES`, `VERDAD`, `TANDA`, `MAX`: el pueblo (5 000), la ciudad (100 000) y el país (49 millones); entre qué valores se mueve la verdad; cuántas encuestas salen de golpe y cuántas se ven como mucho.
- `EMBUDO`: cuántos puntos caben a cada lado y de cuánta gente a cuánta va, en logaritmos, el de la sala 2 y el de las urnas.
- `CIS`: los cuatro veranos, cada cifra como la publica su ficha. `PARES` y `REDONDEO`: cuántas parejas se repiten y la media décima que se pierde al redondear.
- `GRANDES`: las tres que se señalan en las urnas. `RESPONDE` y `DESDE`: hasta dónde llegan sus dos mandos.
- `INICIAL` y `SEMILLAS`: con qué se empieza y cuántas semillas hay.
- `CERTEZAS`, `FICHAS`, `NOTAS`, `RECORRIDO`: los niveles, las siete fichas, las doce notas y las trece paradas.

## Las cuentas (`encuesta-mat.js`)

**La encuesta de la sala 2 pregunta de verdad, de una en una.** Un país de *N* personas, *K* con cebolla: la probabilidad de que la siguiente diga que sí es los síes que quedan por preguntar entre toda la gente que queda. No se repite a nadie. Se apunta cómo va en unas 1 500 paradas (`REJILLA`): de una en una hasta las 300 personas y, desde ahí, 400 por cada vez que la muestra se multiplica por diez. Mover la línea no empieza otra encuesta: enseña la misma en otro momento.

**El margen** es el de la fórmula de siempre: 1,96 desviaciones típicas, 100 · 1,96 · √(*p*(1 − *p*)/*n*), por la corrección de no repetir a nadie, √((*N* − *n*)/(*N* − 1)). En la sala 2 *p* es la verdad, que ahí se sabe. En las urnas es la opinión a medias, que es el margen que se publica.

| Personas | Con 72 % | Con 50 % | Con 72 %, en un pueblo de 5 000 |
|---|---|---|---|
| 10 | ±27,8 | ±31,0 | ±27,8 |
| 100 | ±8,8 | ±9,8 | ±8,7 |
| 1 000 | ±2,8 | ±3,1 | ±2,5 |
| 4 000 | ±1,4 | ±1,5 | ±0,6 |
| 10 000 | ±0,9 | ±1,0 | |
| 100 000 | ±0,3 | ±0,3 | |

**Dos encuestas.** El país que no cambia de idea es el que reúne a las dos: su porcentaje es el de todas las respuestas juntas. `separa` da, con la binomial exacta, la probabilidad de que dos encuestas de esos tamaños se separen tanto o más. Como el CIS redondea a una décima, una separación de 3,7 puntos puede ser de 3,65, y es desde ahí desde donde se cuenta. `pares` hace el sorteo de las mil que se ven.

| De | A | Diferencia | Por azar, una de cada | Si la muestra valiera por dos tercios |
|---|---|---|---|---|
| 2023 | 2024 | +1,4 | 5,9 | 3,8 |
| 2024 | 2025 | +3,1 | 210 | 47 |
| 2025 | 2026 | −3,7 | 3 286 | 314 |
| 2023 | 2025 | +4,5 | 33 457 | 1 530 |
| 2023 | 2026 | +0,8 | 2,5 | 2,0 |
| 2024 | 2026 | −0,6 | 1,8 | 1,6 |

En pantalla van con dos cifras (3 300 y 310), que es lo que aguantan.

**La moneda.** `pLarga` da la probabilidad exacta de una racha de *k* o más en doce tiradas, y `pmf`, la de cada reparto.

| En doce tiradas | Una moneda | 52 708 personas |
|---|---|---|
| Racha de cuatro o más | 54,7 % | 34,5 % |
| Racha de cinco o más | 27,2 % | 11,9 % |
| Racha de seis o más | 12,5 % | 5,3 % |
| Entre cinco y siete caras | 61,2 % | 80,8 % |
| Seis y seis | 22,6 % | 37,4 % |
| Empiezan por cara | 50 % | 71,0 % |

**Si un bando contesta más.** De cada 100 personas, 100·*p* son del sí. Si contestan *r* veces más que las otras, en la encuesta pesan *r* veces más: `sesgo`. Con la opinión a medias y *r* = 2,2 son 18,8 puntos. Al revés, `veces` dice cuántas hacen falta para el fallo de 1936: 2,21. `vale` da el tamaño de un sorteo perfecto que falla lo mismo.

**El azar lleva semilla.** El generador es el de `base/base-azar.js`. Cada serie y cada encuesta gasta su propio tramo de 131 072 números, así que la encuesta 7 de una semilla es siempre la misma, haya diez o doscientas, y se pare donde se pare.

## Las tablas y sus condiciones

`encuesta-tablas-gen.js` lee dos archivos publicados por otros, que no se guardan en el repositorio, y escribe el resumen que entra. Con los mismos archivos da siempre el mismo resultado:

```
mkdir datos && cd datos
curl -O https://raw.githubusercontent.com/fivethirtyeight/data/master/pollster-ratings/raw_polls.csv
curl -O https://raw.githubusercontent.com/the-pudding/data/master/random/trials.csv
cd .. && node encuesta/encuesta-tablas-gen.js datos              # compara con lo que hay, sin escribir
node encuesta/encuesta-tablas-gen.js datos --escribe             # lo escribe
```

Los que se usaron, bajados el 23 de diciembre de 2026, tienen estas huellas SHA-256:

- `raw_polls.csv`: `9f0b185506e59117c150fb988e73b612346effe8e3a8f0d90fdafcad07f54756`
- `trials.csv`: `d3dd863226a8c3ad720afe0e2ded32c5f47b4b14c7b8ca20d42461503f698d7f`

**Las encuestas de Estados Unidos** son las que FiveThirtyEight reunió para puntuar a las encuestadoras, con licencia CC BY 4.0. Entran las generales de presidente, Senado y gobernador, hechas en los 21 días de antes de votar (cuenta la fecha del medio del trabajo de campo) y sin un partido detrás; una por encuesta y elección. Salen 6 789, de 1 006 elecciones, de 1998 a 2022. De cada una se guardan dos números: cuántas personas eligieron a uno de los dos que quedaron primeros (el tamaño por la suma de sus dos porcentajes) y cuántos puntos se fue ese reparto de lo que salió en las urnas. Ni quién la hizo, ni dónde, ni de quién era.

- *Por qué el reparto entre dos.* Quien aún no lo sabe y quien vota a un tercero no están en el resultado de la misma manera. Con los dos primeros se compara lo mismo con lo mismo, y es lo que hacen Shirani-Mehr y otros (2018).
- *Por qué 21 días.* Es la ventana de ese mismo estudio. El archivo llega hasta los 61.
- *Lo que la fuente no sabe.* Donde falta el tamaño, FiveThirtyEight pone la mediana de las elecciones de su clase. Se deja como viene.
- *Cuántas caen dentro.* 5 125, el 75,5 %. El fallo típico (la raíz de la media de los cuadrados) es de 3,38 puntos; con solo azar sería de 2,00. Ese 75 depende de lo que se cuente: Kotak y Moore (2022) dan 60 en la última semana, pero miran el porcentaje de cada candidato por separado e incluyen primarias.

**Las tiradas** son las del experimento de The Pudding, con licencia MIT, cuyo aviso va copiado en la cabecera de `encuesta-tablas.js`. Se guarda cuánta gente escribió cada una de las 4 096 series posibles, y no se sabe nada de nadie. Las cien del muro son cien de esas personas, sacadas con una semilla: se prueban semillas, una tras otra, hasta la primera que reparte como el total en lo que se enseña (rachas de cuatro, de cinco y de seis; seis y seis; casi a medias; empezar por cara). En el archivo, 0 es cara y 1 es cruz: lo dice el código del experimento, que guarda el puesto de cada botón (`src/components/Slide.Test.svelte`, en [the-pudding/sixty](https://github.com/the-pudding/sixty)).

- *Cuántas son.* El archivo trae 52 708 series, y todas tienen doce. El artículo de Boger y Yousif parte de esas mismas 52 708 personas y deja fuera a 2 281 «con menos de 8 respuestas». En el archivo no hay ninguna así. Son justo las que se quedan en menos de ocho cifras si una serie que empieza por ceros se lee como un número. No se ha preguntado a los autores, así que aquí solo se apunta: la exposición usa las 52 708 y sus propias cuentas.

Las dos selecciones se repitieron aparte, en Python y sin mirar el código de la herramienta, y dan lo mismo: 6 789 encuestas, 1 006 elecciones, 6 453 881 personas y las mismas sumas de fallos; y 52 708 series con las mismas rachas y los mismos repartos.

## Cómo funciona la aplicación (`encuesta-app.js`)

- **Un `canvas` y tres disposiciones**, las del laboratorio: en filas, en columna y baja. Lo que se dibuja sigue a lo que dice el estado (`S`) desde donde esté (`V`): unas cosas duran lo que duran (las monedas que caen, las encuestas que van preguntando) y otras recorren en cada fotograma una parte del camino que les falta.
- **Los hilos** se calculan persona a persona según hacen falta, en ratos de 9 ms, y se dibujan en un lienzo aparte. La escena solo copia de él lo que queda por encima del corte: arrastrar la línea no vuelve a dibujar ningún hilo.
- **Las 6 789** van en dos lienzos, uno vivo y otro tenue, y la escena copia de cada uno lo que queda a un lado del corte.
- **El montón** lleva columnas de medio punto. Si la más alta no cabe, los puntos se montan unos sobre otros.
- **El corte** se mueve desde que se apoya el puntero en la línea o cerca. Lo demás (una encuesta del montón, un verano, una de las enormes) es un toque, y se atiende al levantar.
- **La lectura** va frase a frase, de más a menos necesaria. Donde tiene tope de alto se le quitan frases enteras, y quien usa un lector de pantalla la oye siempre completa.
- **Los enlaces.** `#moneda&t=010110010110` (0, cara; 1, cruz), `&ver=1`, `&s=`, `&u=`; `#encuesta&n=4000&p=60&pais=pueblo&s=5&k=100`; `#dos&a=2025&b=2026&s=9`; `#dos&modo=urnas&desde=2000&r=-2.2`. Lo que vale lo de siempre no se escribe. Todo se valida contra los catálogos, sin prototipo.
- **El teclado.** Las flechas de lado escriben cara y cruz en la sala 1 y mueven la verdad o quién contesta más en las otras; las de alto mueven el corte, y con mayúsculas, a saltos de diez; la barra repite; `c`, otras cien; `t`, el tamaño del país o de la tortilla a las urnas. `Ctrl + Z` deshace en la sala 1.

## Decisiones y motivos

1. **Un solo dibujo para la sala 2 y las urnas.** El embudo se aprende con un país inventado, donde se sabe la verdad, y después las encuestas de verdad se ponen en el mismo sitio. No hay que explicar un segundo gráfico.
2. **La moneda va delante, y se hace antes de leer.** Es la única sala en la que el visitante pone algo suyo. Primero escribe y después se le dice qué suele pasar; si se contara antes, nadie escribiría lo mismo. La primera parada del recorrido espera a que escriba, y sigue sola con la que hace doce.
3. **Doce tiradas**, porque son las del experimento: así su serie se compara con la de 52 708 personas.
4. **Cien por muro.** «34 de 100» y «55 de 100» se cuentan mirando. Las de la gente son una muestra que reparte como el total, y la ficha lleva la tabla con todas.
5. **Una racha se marca desde cuatro.** De tres, la llevan casi nueve de cada diez series de una moneda, y no distingue nada; de cinco, 27 de cada 100, y quedarían pocas que mirar. De cuatro, más de la mitad de las de la moneda y un tercio de las inventadas.
6. **Se pregunta de uno en uno, y es la misma encuesta la que sigue.** Se podría sacar el resultado con un solo número al azar, pero entonces mover la línea daría otra encuesta. Así se ve de dónde sale el margen: de que cada respuesta la mueve menos que la anterior.
7. **La tortilla y no la política.** La pregunta la ha repetido el CIS cuatro veranos con las mismas palabras, tiene miles de entrevistas y a casi nadie le va la vida en ella. Con partidos, el visitante miraría quién gana.
8. **El CIS, solo y sin comparar.** Es terreno político en España. Salen su pregunta, sus cifras y su margen; no se le compara con otras encuestadoras ni se dice por qué se sale 2025. El texto dice qué puede haber (quién contestó, cómo se corrigió, que la gente cambiara de idea) y que con estos datos no se puede saber.
9. **No hay encuestas electorales españolas ni partidos.** Las que se comparan con su resultado son de Estados Unidos porque allí hay miles con los datos abiertos. Tampoco se dice qué empresa hizo cada una: la tabla no lo guarda.
10. **Lo primero que se ve es corriente.** Las semillas de la entrada se eligieron para que salga lo que toca de media: 95 dentro de las cien, 55 series con racha, 169 parejas de mil. Si no, el texto hablaría de otra cosa que el dibujo. Con «Otras cien» sale lo que salga.
11. **Margen de 95 con la verdad en la sala 2, y con la opinión a medias en las urnas.** En la sala 2 se sabe la verdad, y usarla da justo el 95 de cada 100. En las urnas se compara con el que se publica. Las fichas técnicas españolas usan 95,5; lo cuenta una nota.
12. **Las barras del CIS llevan el margen que publica su ficha técnica**, no el calculado aquí. Es el dato de su fuente.
13. **La cuenta de las parejas supone un sorteo puro, y se dice al lado.** El CIS usa cuotas y pondera, y eso ensancha el azar. La lectura lo advierte cada vez, y una nota da la cifra si perdiera un tercio de lo que saben sus entrevistas: de una de cada 3 300 a una de cada 310. Cuánto pierde de verdad no lo publica.
14. **Mil parejas dibujadas y la cuenta exacta al lado.** Las mil hacen creíble la cifra; la cuenta dice lo que mil no pueden: una de cada 3 300.
15. **El montón de las urnas lleva la línea de lo que daría el azar.** Sin ella parece un montón normal. Con ella se ve que es más bajo y más ancho.
16. **Las enormes no van en el montón.** No son encuestas electorales de la tabla, sino ejemplos. Van como tres aros, cada uno con su ficha.
17. **Un mando para quién contesta más**, y no un texto que lo explique. El embudo entero se va a un lado y sigue igual de estrecho: es la imagen de por qué preguntar a más gente no lo arregla. Parte de la opinión a medias, y lo dice.
18. **«Demasiado iguales también es mala señal».** Es la vuelta a la primera sala. Va en una parada del recorrido, delante del montón de la sala 2, y en una nota con las cuentas de Nate Silver.
19. **El recorrido acaba con la pequeña que casi acertó.** El riesgo de esta exposición es que alguien salga pensando que las encuestas no sirven, que es falso. La última parada pone juntas las dos de las vacunas de 2021, la de 250 000 respuestas por semana y la de unas 1 000 personas. La comprobación exige que siga siendo la última.
20. **Cian, dentro; naranja, fuera.** El amarillo es, en cada sala, lo que se señala: una racha, una encuesta, cuánto se ha ido el embudo. Ningún color va solo: hay forma (dentro o fuera del embudo) y una cifra.
21. **La línea se arrastra y también es un mando.** Quien no descubra que se arrastra tiene el deslizador, y quien use el teclado, las flechas. Por eso, de los mandos, es el que se retira cuando falta sitio: la sala no se queda sin manejo.
22. **De cien en cien, o de una en una.** Una enseña cómo se forma; cien, cuánto bailan. Hasta doscientas a la vez.
23. **La lectura da los fallos sin dramatizar.** «Esta encuesta da 73,2 %: se pasa 1,2 puntos», y no «se equivoca». Las cinco que caen fuera tampoco han hecho nada mal, y el texto lo dice.
24. **Se empieza en 1 000 personas.** Es el tamaño de casi todas las que salen en las noticias.
25. **El azar con semilla pasó a la base.** Estaba copiado en cuatro exposiciones. Ninguna tirada cambió en ninguna.
26. **Enlaza con dos vecinas, y ellas con esta.** «El árbol que no cabe» es otro sorteo con semilla, y se abre por la herencia. «Suma de ondas» conoce una curva por unas cuantas muestras, y se abre por ahí. Las dos enlazan de vuelta desde su ayuda.
27. **Si falta sitio, la unidad es lo último que se quita.** Las versiones cortas de los rótulos conservan «puntos», «personas» y de qué son («95 de 100, dentro»).
28. **Niveles de certeza propios.** `med` (lo publica quien lo midió), `cal` (cuenta exacta), `mod` (sorteo hecho en la página), `est` (con pocos casos detrás), `deb` (en debate) y `convenio` (una elección declarada).
29. **En inglés.** *Poll* para la encuesta, *funnel* para el embudo, *heap* para el montón, *series* para la serie de doce, *toss* para la tirada, *run* para la racha y *real polls* para las que se pudieron comprobar. La tortilla es *omelette*, y el CIS se presenta como «Spain’s CIS».

### Cambios respecto al plan

- **Una de cada 3 300, y no una de cada 3 000.** El plan contaba desde 3,7 puntos y con una sola cifra; ahora, desde 3,65, porque el CIS redondea, y con dos cifras. Si la muestra valiera por dos tercios sale una de cada 310, y no 300.
- **La ciudad tiene 100 000 habitantes**, y no 85 000. Es el número redondo a partir del que el margen con 1 000 personas ya no se distingue del de un país entero.
- **El final.** El plan cerraba con las encuestas demasiado iguales, de vuelta en la moneda. Al construirla encajaba mejor delante del montón de la sala 2, y el recorrido acaba con las vacunas de 2021, que era lo que el plan prometía para no dejar una idea falsa.
- **Las tres enormes se ven siempre**, también Ipsos, que en el plan solo salía en el texto.
- **Tres cuentas del plan no se usan**: que habría que multiplicar el margen por 1,9 para que cupieran 95; que con 51 a 49 una de cada cuatro encuestas da ganador al otro (se ve en la sala 2 al poner la verdad cerca de la mitad); y que de las menores de 500 cayeran dentro 81 de cada 100.
- **Mi propio recuento de encuestas copiadas en la tabla de FiveThirtyEight no se usa.** No se puede separar de otras explicaciones.

## Zona de los controles

Todo lo que se pulsa responde en 44 × 44 px, con el ratón y con el dedo, sin dibujarse más grande: lo que falta lo pone un `::after` transparente. Las filas se separan lo justo para que dos zonas no se pisen: en el móvil, 12 px entre un mando y un botón y 16 entre dos mandos. Las casillas de los mandos (`input[type=range]`) miden 44 px de alto y se lo descuentan con el margen.

Medido por toda la anchura y todo el alto de cada control, de 320 × 568 a 1 366 × 768, con ratón y con dedo, con el aviso de idioma y sin él, en las tres salas, el recorrido, las notas, la ayuda y las fichas. Todos llegan.

En la disposición baja los mandos van en una línea. Si no caben se retira algo por pasos (`ESTRECHA`, en `encuesta-app.js`): primero el mando del corte y después el valor de la verdad, que está en el eje. El valor de cada mando reserva el sitio del más largo, para que el mando no cambie de ancho mientras se arrastra.

## Qué está contrastado y qué no

| Cifra o hecho | Fuente | Dónde se ha leído |
|---|---|---|
| Las 6 789 encuestas y sus resultados | FiveThirtyEight, [`pollster-ratings`](https://github.com/fivethirtyeight/data/tree/master/pollster-ratings) | El archivo y su `README` |
| Las 52 708 series | The Pudding, [`random`](https://github.com/the-pudding/data/tree/master/random) | El archivo, su `README` y el código del experimento |

## Límites conocidos

- **No se ha probado en dispositivos reales, ni en Firefox ni en Safari, ni con un lector de pantalla.** Solo en Chromium sin cabeza, con ratón, teclado y dedos emulados.
- **Las encuestas de la sala 2 son un sorteo puro.** Las de verdad llevan cuotas y se ponderan. Lo dicen la ficha de la sala, la lectura de la tortilla y una nota.
- **El 75 de cada 100 es de Estados Unidos**, y de elecciones con dos candidatos fuertes. No se puede llevar sin más a otro país ni a una pregunta que no acaba en urnas.
- **«Lo demás lo ponen quién contesta, quién acaba votando y quién cambia de idea»** es la explicación general, no una medida de esta tabla. Cuánto pone cada cosa está en debate.
- **Quienes inventaron las tiradas** son lectores de una revista digital, sin vigilancia. Son muchísimos, pero no representan a todo el mundo.
- **De las encuestas grandes hay pocas** (77 de 5 000 personas o más), y con el mando del tamaño el porcentaje baila. Lo dice una nota.
- **En 320 × 480 con el recorrido abierto** al dibujo le quedan entre 123 y 150 px. El embudo se reconoce; los puntos, apenas.

## Cómo ampliar

- **Otro verano del CIS.** Una entrada en `CIS` con lo que publica su ficha. El dibujo reparte el ancho solo. Hay que teclear la fila otra vez en `encuesta-check.js`, que dice qué textos han dejado de cuadrar («cuatro veranos» está en varios).
- **Otra encuesta enorme.** Una entrada en `GRANDES`, su ficha en `FICHAS` y sus textos en `grandes` y `fichas`. Si su fallo pasa de 22 puntos, no cabe en el embudo.
- **Una tabla más nueva de FiveThirtyEight.** El proyecto cerró en 2025 y la tabla no va a crecer. Con otra fuente, `encuesta-tablas-gen.js` tendría que leer sus columnas.
- **Otra parada.** `RECORRIDO` y sus textos en `pasos`; si dice una cifra, su cuenta en `DEBE`, en la comprobación. La última tiene que seguir siendo la de las vacunas.
- **Otro idioma.** Un `encuesta-textos.<idioma>.js` con las mismas claves; la comprobación exige las mismas cifras.
