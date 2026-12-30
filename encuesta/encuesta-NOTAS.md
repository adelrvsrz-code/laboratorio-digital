# Cuánto margen tiene una encuesta — notas de diseño

Decimosexta exposición del laboratorio. Prefijo `encuesta-`, rutas `/cuanto-margen-tiene-una-encuesta/` y `/en/how-far-off-a-poll-can-be/`. Versión 1, del 23 de diciembre de 2026. Sale de una idea que el autor trajo a la bolsa, «La moneda no tiene memoria», y de la que se le propuso a partir de ella: poner delante dos encuestas honradas que no coinciden. El autor pidió el plan y, de los tres alcances que se le propusieron, eligió «Tres salas». El título, el prefijo, las rutas y el título de la nota asociada iban en el plan y no los objetó; quedaron fijados al fusionar él el PR 40, el 23 de diciembre de 2026. Lo que cambió al construirla está en «Cambios respecto al plan».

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
- `encuesta-pruebas.js`: su ficha para las pruebas en el navegador (README), con once propias.

No hay imágenes ni sonido. Cada página pesa unos 245 KB (90 comprimida); las tablas son 40 de ellos.

## Modelo de datos (`encuesta-data.js`)

- `MONEDA`: cuántas tiradas se piden, desde cuántas seguidas se marca una racha y cuántas series lleva cada muro.
- `PAISES`, `VERDAD`, `TANDA`, `MAX`: el pueblo (5 000), la ciudad (100 000) y el país (50 millones); entre qué valores se mueve la verdad; cuántas encuestas salen de golpe y cuántas se ven como mucho.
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

**Las cifras del CIS** no salen de un archivo: son cuatro filas tecleadas de sus informes, dos veces, en los datos y en la comprobación. El CIS deja reutilizar lo que publica, también con fines comerciales, si se le cita, no se desvirtúa lo que dice y no se da a entender que participa ([condiciones](https://www.cis.es/en/conditions-reusing-cis-data)). La ficha lo nombra, da los números de los estudios y dice que la comparación es cosa de esta página.

Las dos selecciones se repitieron aparte, en Python y sin mirar el código de la herramienta, y dan lo mismo: 6 789 encuestas, 1 006 elecciones, 6 453 881 personas y las mismas sumas de fallos; y 52 708 series con las mismas rachas y los mismos repartos.

## Cómo funciona la aplicación (`encuesta-app.js`)

- **Un `canvas` y tres disposiciones**, las del laboratorio: en filas, en columna y baja. Lo que se dibuja sigue a lo que dice el estado (`S`) desde donde esté (`V`): unas cosas duran lo que duran (las monedas que caen, las encuestas que van preguntando) y otras recorren en cada fotograma una parte del camino que les falta.
- **Los hilos** se calculan persona a persona según hacen falta, en ratos de 9 ms, y se dibujan en un lienzo aparte. La escena solo copia de él lo que queda por encima del corte: arrastrar la línea no vuelve a dibujar ningún hilo.
- **Las 6 789** van en dos lienzos, uno vivo y otro tenue, y la escena copia de cada uno lo que queda a un lado del corte.
- **El montón** lleva columnas de medio punto. Si la más alta no cabe, los puntos se montan unos sobre otros.
- **El corte** se mueve desde que se apoya el puntero en la línea o cerca. Lo demás (una encuesta del montón, un verano, una de las enormes) es un toque, y se atiende al levantar.
- **Las tipografías que llegan tarde.** Un peso de letra que solo usa el dibujo se pide al escribir con él, y puede llegar cuando ya está pintado: `document.fonts.ready` ya se ha cumplido y el rótulo se queda con la letra del sistema. Por eso se vuelve a medir y a pintar también en cada `loadingdone`. Lo descubrió una prueba que fallaba una vez de cada treinta.
- **La lectura** va frase a frase, de más a menos necesaria. Donde tiene tope de alto se le quitan frases enteras y, si no cabe ni la primera, se pone otra más corta (decisión 32). Quien usa un lector de pantalla la oye siempre completa (`decir`) y, al recorrer la página, encuentra detrás un párrafo escondido a la vista (`#lec-mas`) con las frases que se hayan quitado y con lo que solo dice el dibujo (`soloDibujo`).
- **Los enlaces.** `#moneda&t=010110010110` (0, cara; 1, cruz), `&ver=1`, `&s=`, `&u=`; `#encuesta&n=4000&p=60&pais=pueblo&s=5&k=100`; `#dos&a=2025&b=2026&s=9`; `#dos&modo=urnas&desde=2000&r=-2.2`. Lo que vale lo de siempre no se escribe. Todo se valida contra los catálogos, sin prototipo. Una cantidad que se sale de sus límites va al más cercano, y si lo que se pide no es lo que se ve, la dirección se corrige (`corregirHash`) sin cambiar lo guardado para otra visita.
- **El recorrido** apunta al empezar lo que había en las tres salas (`MIO`) y lo devuelve al cerrarse (`cerrarRecorrido`). Mientras dura no se guarda nada para otra visita.
- **El teclado.** Las flechas de lado escriben cara y cruz en la sala 1 y mueven la verdad o quién contesta más en las otras; las de alto mueven el corte, y con mayúsculas, a saltos de diez; la barra repite; `c`, otras cien; `t`, el tamaño del país o de la tortilla a las urnas. `Ctrl + Z` deshace en la sala 1.

## Decisiones y motivos

1. **Un solo dibujo para la sala 2 y las urnas.** El embudo se aprende con un país inventado, donde se sabe la verdad, y después las encuestas de verdad se ponen en el mismo sitio. No hay que explicar un segundo gráfico.
2. **La moneda va delante, y se hace antes de leer.** Es la única sala en la que el visitante pone algo suyo. Primero escribe y después se le dice qué suele pasar; si se contara antes, nadie escribiría lo mismo. La primera parada del recorrido espera a que escriba, y sigue sola con la que hace doce.
3. **Doce tiradas**, porque son las del experimento: así su serie se compara con la de 52 708 personas.
4. **Cien por muro.** «34 de estas 100» y «55 de estas 100» se cuentan mirando. Las de la gente son una muestra que reparte como el total, y la ficha lleva la tabla con todas.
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
18. **«Demasiado iguales también es mala señal», sin decir que alguien las retocó.** Es la vuelta a la primera sala. Va en una parada del recorrido, delante del montón de la sala 2, y en una nota con las cuentas de Nate Silver. Silver sospechaba de un retoque; la asociación de encuestadores lo buscó después y no lo encontró. La cuenta se queda y se dan las dos explicaciones, cada una con su autor (la asociación también es parte interesada). Desde el 24 de diciembre de 2026; antes, la parada decía que alguien las habría retocado.
19. **El recorrido acaba con la pequeña que casi acertó.** El riesgo de esta exposición es que alguien salga pensando que las encuestas no sirven, que es falso. La última parada pone juntas las dos de las vacunas de 2021, la de 250 000 respuestas por semana y la de unas 1 000 personas. La comprobación exige que siga siendo la última.
20. **Cian, dentro; naranja, fuera.** El amarillo es, en cada sala, lo que se señala: una racha, una encuesta, cuánto se ha ido el embudo. Ningún color va solo: hay forma (dentro o fuera del embudo) y una cifra. En la tortilla, cian y naranja son los dos veranos que se comparan, en el dibujo y en sus botones.
21. **La línea se arrastra y también es un mando.** Quien no descubra que se arrastra tiene el deslizador, y quien use el teclado, las flechas. Por eso, de los mandos, es el que se retira cuando falta sitio: la sala no se queda sin manejo.
22. **De cien en cien, o de una en una.** Una enseña cómo se forma; cien, cuánto bailan. Hasta doscientas a la vez.
23. **La lectura da los fallos sin dramatizar.** «Esta encuesta da 73,2 %: se pasa 1,2 puntos», y no «se equivoca». Las cinco que caen fuera tampoco han hecho nada mal, y el texto lo dice.
24. **Se empieza en 1 000 personas.** Es el tamaño de casi todas las que salen en las noticias.
25. **El azar con semilla pasó a la base.** Estaba copiado en cuatro exposiciones. Ninguna tirada cambió en ninguna.
26. **Enlaza con dos vecinas, y ellas con esta.** «El árbol que no cabe» es otro sorteo con semilla, y se abre por la herencia. «Suma de ondas» conoce una curva por unas cuantas muestras, y se abre por ahí. Las dos enlazan de vuelta desde su ayuda.
27. **Si falta sitio, la unidad es lo último que se quita.** Las versiones cortas de los rótulos conservan «puntos», «personas» y de qué son («95 de 100, dentro»). Y la cifra del margen lleva a cuántas encuestas abarca, salvo en los móviles más pequeños.
28. **Niveles de certeza propios.** `med` (lo publica quien lo midió), `cal` (cuenta exacta), `mod` (sorteo hecho en la página), `est` (con pocos casos detrás), `deb` (en debate) y `convenio` (una elección declarada).
29. **En inglés.** *Poll* para la encuesta, *funnel* para el embudo, *heap* para el montón, *series* para la serie de doce, *toss* para la tirada, *run* para la racha y *real polls* para las que se pudieron comprobar. La tortilla es *omelette*, y el CIS se presenta como «Spain’s CIS». La ficha técnica es *methodology note*, y la cuenta, *calculation* (hasta el 27 de diciembre de 2026, *sums*). Las flechas se nombran en el orden de las teclas, *heads and tails*, como en español: hasta el 24 de diciembre de 2026 la ayuda inglesa las daba al revés.
30. **Los nombres bajo los iconos.** Desde el 24 de diciembre de 2026 los iconos de la cabecera llevan su nombre debajo, como en Suma de ondas. Las zonas de 44 px ya las tenía; ahora salen, como los nombres, de `base/base-controles.css`, que la comprobación de la base exige (README, «Estilos»). La opción elegida de un conmutador sigue en blanco (`--elegido`), que aquí el acento es el de la sala que se ve. El dibujo mide lo mismo o hasta 4 px más.
31. **La lectura acaba diciendo lo que ha salido.** En la sala 2, al cambiar la verdad o el país se vuelve a preguntar, y mientras tanto la lectura dice «Otra encuesta al mismo país…». Hasta el 24 de diciembre de 2026 se quedaba ahí, y con ella la frase accesible: los hilos de antes del cambio contaban como terminados, así que nadie avisaba de que ya estaban los nuevos. `listas()` comprueba ahora que son los de esta encuesta y de este tamaño (`claveCapa`).
32. **Donde no cabe ni la primera frase, otra más corta.** A la lectura con tope de alto se le quitan frases enteras, y cuando no cabía ni la primera se quedaba en blanco. En un móvil pequeño pasaba nada más abrir la página, y en uno tumbado, en las tres salas. Desde el 24 de diciembre de 2026 hay otra escrita para ese hueco (`breve`, en `lectura()`): el margen, los aciertos sin el peor fallo, lo que se va el embudo, las encuestas que cayeron dentro y que quien inventa evita las rachas. En la sala 1, lo que era una frase para el programa y dos para quien lee se ha partido, y «Lo mismo hicieron 52 708 personas en 2022.» cabe sola. Donde cabe la larga no cambia una letra, y quien usa un lector de pantalla oye siempre la larga y, al recorrer la página, la encuentra (`#lec-mas`).
33. **Una sola pintada a la vez.** Las pestañas de las salas y los conmutadores cambiaban de color con un fundido de 0,2 s, y mientras duraba había dos pintadas. Desde el 26 de diciembre de 2026 el cambio es inmediato, como en El mapa que miente. La comprobación de la base lo exige (README, «Estilos»).
34. **El nombre de una sala también la abre.** `#dos` no se adivina: en la pestaña se lee «Dos encuestas». Desde el 26 de diciembre de 2026, `#dos-encuestas` y `#two-polls` llevan a `#dos`, y la dirección lo dice en el acto. Los enlaces de siempre no cambian. Lo hace la base con el nombre que lleve cada pestaña (README, «Estado y enlaces»). Desde el 27 de diciembre, también con el de lo que se compara en la sala 3 (`partes: 'modos'`, en el build): `#las-urnas` es `#dos&modo=urnas`.

### Revisión de diseño del 27 de diciembre de 2026

El autor pasó un informe de diseño con diez puntos y una lista de calcos del inglés. Se comprobó cada uno en la página publicada antes de tocarla, y casi todos se cumplían. Lo que se decidió:

- **El 95 va con la cifra del margen.** Al preguntar a diez personas, la columna de las cifras decía «± 31,0 puntos», «de margen, al preguntar a 10» y «azar.»: de «Es lo que abarca a 95 de cada 100 encuestas, si solo fallan por azar» solo quedaba la última palabra. No era un texto que faltara, sino un fallo del dibujo. El párrafo se partía en renglones midiendo con la letra del rótulo anterior, y el renglón que después, con la suya, no cabía, no se escribía. Por eso dependía de la escena: con 1 000 personas salía entero. Ahora lo parte `cifra()`, con la letra ya puesta, aquí y en las urnas.
- **Y también donde no hay columna**, que es en el móvil, en la tableta de pie y en las ventanas estrechas. Allí la cifra va junto al margen dibujado, y ahora lleva debajo «en 95 de cada 100». `pintarMargen` prueba detrás, delante y debajo, y escribe en el primer sitio en que no tapa los números de la escala, el asa, el montón ni sus cifras. Con poca gente el margen es más ancho que el dibujo, y entonces no salían ni la raya ni la cifra (a 390 px de ancho, con diez personas): ahora la raya va de lado a lado y acaba en puntas de flecha.
- **Una cuenta de lo que se ve dice que lo es.** En la moneda, el muro cuenta las cien series que hay delante, y la lectura da lo que sale de media, que es exacto. Al pulsar «Otras cien» podía leerse «54 de 100» en el muro y «55 de cada 100» en el pie, y parecían contradecirse. Ahora el muro dice «54 de estas 100» y la lectura, «de todas las series inventadas, 34 de cada 100 llevan cuatro iguales seguidas o más; de una moneda, 55 de media». En las urnas era al revés: la cifra es una proporción de 6 789 y se leía «75 de 100»; ahora, «75 de cada 100», en el móvil de pie desde su validación. Si la forma larga no cabe en uno de los dos muros, se acortan los dos.
- **Lo que se oye es lo que se ve.** La región oculta decía la lectura nada más abrir la página, guardaba siete décimas la de la sala anterior, se quedaba con la última y, con una encuesta nueva, hablaba dos veces, al empezar a preguntar y al acabar. Ahora se borra con el cambio, dice la lectura entera cuando la escena se asienta y se vacía a los cinco segundos (lo mismo que en Todos somos primos, La misma Luna, El espectro y Dos mareas al día). Mientras se pregunta, calla. Y responde lo que antes no decía nada: «Tirar otra vez», «Otras mil» y las cien de la moneda solo cambian el dibujo, así que dicen lo que ha cambiado en él, y «Deshacer», cuántas van.
- **La encuesta que se acaba de pedir se oye.** Con veinte o más, la lectura habla de todas, y lo que había dado la nueva solo estaba en el dibujo: ni la página publicada ni la primera versión de este cambio lo decían. Ahora va delante: «Esta encuesta da 70,9 %: se queda corta por 1,1 puntos». Lo descubrió una página estropeada a propósito que pasaba limpia.
- **Lo que solo dice el dibujo se encuentra sin verlo.** Para vaciar la región hubo que mirar antes qué decía que no estuviera en otro sitio: era la lectura entera, donde la pantalla la recorta. Y con ella salió otra cosa. La descripción del dibujo promete que todo lo que muestra está también en la lectura, y no era verdad: ni las tiradas, ni las cuentas de los dos muros, ni las cifras de los cuatro veranos, ni las mil parejas, ni las tres enormes. Ahora van detrás de la lectura, en un párrafo escondido a la vista (`#lec-mas`), con las palabras del dibujo. Nada se repite, y se encuentra lo mismo en cualquier pantalla y en las trece paradas del recorrido, que en un móvil deja la lectura fuera.
- **El recorrido devuelve lo que había.** La primera parada borraba lo escrito en la moneda, y al terminarlo o al salir no volvía. Ahora se apunta al empezar lo de las tres salas, y vuelve al cerrarlo, se cierre como se cierre. Una pestaña, una tecla de sala o un enlace lo cierran y van adonde se pide; antes se quedaba abierto, con la cartela de otra escena. Lo guardado para otra visita no cambia mientras dura. Una excepción: si no había nada escrito, la serie que se escribe en la primera parada, que es la que la pide, se queda.
- **La dirección dice lo que se ve.** `#encuesta&n=abc&p=999` abría la escena de partida sin decirlo, e `#inventado`, la primera sala. Ahora una cantidad que se sale va al extremo (`p=999` es `p=95`), y una que cae entre dos paradas de su mando, a la más cercana. Lo que no es una cantidad (una semilla, un verano, una serie) o vale o es lo de siempre, porque no tiene nada más cercano. La dirección se corrige en el acto, al llegar y en caliente, sin guardar nada. Una sala que no existe deja lo que se estaba viendo. Un enlace que sí vale cierra la ventana o el recorrido que hubiera, que hablarían de otra escena. Y lo que se compara en la sala 3 se abre también por su nombre: `#urnas`, `#las-urnas` y `#ballot-box` llevan a `#dos&modo=urnas`.
- **Sin bocadillos.** Había dos, uno por embudo, para decir que la línea se arrastra. Salían la primera vez que se veía cada embudo, también con un enlace puesto en la página abierta, y otra vez tras cambiar de idioma, aunque ya se hubiera arrastrado la línea; y al irse, su texto se quedaba en la página. Una pista solo hace falta en la escena de partida, y ninguno era de ella: la sala 1 ya dice qué hacer. Que la línea se arrastra lo dicen su asa, el mando que la mueve y la ayuda.
- **Los dos veranos elegidos se ven de un vistazo.** Llevaban un contorno y casi el mismo fondo que los otros (1,26:1). Ahora van rellenos, cada uno del color que tiene en el dibujo, cian (12,7:1) y naranja (9,4:1): se ve cuáles son, que son dos y cuál es cuál.
- **Lo que se puede pulsar no parece apagado, y lo apagado se lee.** Sobre el fondo del pie, la letra de lo que no está elegido pasa de 7,8:1 a 12,4:1, y su contorno, de 1,3:1 a 3,8:1. «Deshacer», cuando no hay nada que deshacer, de 1,9:1 a 3,5:1.
- **Cada mando dice de dónde a dónde va.** Su valor ya llevaba la unidad («1 000 personas»), pero el alcance que da el navegador es el de sus puestos, de 0 a 360. Ahora lo dice su descripción: «de 10 a 100 000 personas», «de 50 % a 95 %». Y la cifra de al lado, un `<output>`, que un navegador trata como una región viva, lleva `aria-hidden`: se anunciaba otra vez detrás de la del mando.
- **Oída con un lector de pantalla de verdad**, Orca 46.1, el de Linux, con Chromium y en español, la publicada y la nueva (cómo se hace, en la decisión 62 de `primos/primos-NOTAS.md`). La publicada hablaba sola al abrirse; con la pestaña de la sala 2 decía «1 000 personas» y «72 %» antes de la lectura; «Otra encuesta» se anunciaba dos veces, y al cerrar el recorrido no decía nada. La nueva calla al abrirse y con una dirección que no existe, y cada cambio lo dice una vez y entero. Al recorrerla con las flechas se encuentra la lectura, detrás el párrafo escondido, de una vez, y al final la región, vacía. La cartela del recorrido se sigue oyendo a trozos: está hecha como en las demás, y aquí no se ha tocado.
- **Lo que no estaba en el informe.** Al preguntar a los 5 000 del pueblo, la lectura decía que «95 de cada 100 encuestas fallan por menos de 0,0 puntos»; ahora, «Al preguntar a todos no hay sorteo, y el margen es cero». En el móvil casi se tocaban los ejes de los dos montones de la moneda. En el recorrido, una raya de la tortilla cruzaba «una de cada 3 300». Y dos mandos seguidos respondían en 40 px en los móviles más estrechos («Zona de los controles»).
- **El inglés**, releído entero y solo. Los rótulos que no se entendían solos: *You ask* (era *Ask*), *Polls of at least* (*At least*), *Who answers more* (*Answers more*), *Country size*, *What to compare*. Los botones dicen qué traen: *100 new series*, *100 new polls*, *1 000 new pairs*, *Make one up*. Y los calcos: *Another random draw you can replay*, *Another curve measured only at intervals*, *It covers 95 in every 100 polls, if chance is the only thing at work*, *by chance alone it would be 95*, *20 points low*, *margin of error, asking 1 000 people*, *both sides equally* y *calculation* donde ponía *sums*.
- **Lo que no se cambió.** «Recorrido guiado» y «Notas: fuera de la pantalla», los nombres accesibles de dos iconos, empiezan por el que se ve: quien maneja la página con la voz puede decir lo que lee. Con el recorrido abierto se pueden tocar los mandos de la sala de la parada sin que se cierre, como en las demás: es para probar lo que cuenta. Las pestañas y «Cara» ya respondían en 44 px, de 22,75 por encima del centro a 21,75 por debajo; el informe midió justo en ese borde. Y *Another thousand*, que pedía cambiar, no está en la página.

Cómo se probó todo esto, en «Pruebas hechas».

### Tras su validación, el 27 de diciembre de 2026

Con la revisión publicada, el autor pasó otro informe: todo pasa menos un detalle del dibujo. Se miró en la página publicada, en los dos idiomas, en el ordenador y en el móvil.

- **Al preguntar a todos, el margen es cero también en el dibujo.** Con los 5 000 del pueblo la lectura ya lo decía, y el dibujo escribía «± 0,0 puntos», que parece un redondeo. Pasaba también con los 100 000 de la ciudad y en el móvil tumbado; en el móvil de pie, que no tiene la columna de las cifras, no decía nada del margen. Ahora, «Cero puntos», «de margen, al preguntar a todos», y donde hay sitio, «No hay sorteo, así que el azar no cuenta». En el móvil de pie va en el corte, donde el embudo se cierra (`pintarMargen`). El cero va con letras porque el de la tipografía de los titulares es bajo y redondo: «0 puntos» se leía «o puntos».
- **La lectura decía algo de más.** Detrás de «el margen es cero» seguía «Aquí viven 5 000, así que eso es hablar con el 100 %: solo entonces el tamaño del país se nota algo». Es la frase de cuando se pregunta a una parte, y ahora solo sale entonces.
- **«75 de cada 100», también en el móvil de pie.** La revisión lo dio por cambiado en todas partes, y allí seguía «75 de 100»: la cifra tenía el mismo sitio que sus renglones, el 30 % del ancho, y la forma larga pide más. Pero a su altura el montón es más estrecho que abajo, y ahora puede llegar hasta 6 px de la última columna que sube tanto (`dibUrnas`). Dónde no llega, en los límites.
- **Lo que el informe no pudo mirar**, mirado en la página publicada. El 95 va junto al margen también en el móvil, de pie y tumbado, en los dos idiomas. Y el recorrido en inglés da sus trece paradas sin errores ni una palabra en español.

### La misma dirección, lo mismo que en una visita nueva (29 de diciembre de 2026)

Donde al dibujo le falta alto, la interfaz se aprieta por pasos, y nada la aflojaba después: una escena podía verse más apretada que la misma recién abierta. Se vio ese día en Por qué el cielo es azul y en El censo de tu cuerpo, y el autor dijo que sí a llevar el arreglo a las quince que tenían el mismo código. Lo lleva la base (`base/base-apriete.js`): se mide de cero con cada cambio y, con algo en la mano o en marcha, al soltarlo o al pararse. Cómo y por qué, en «Apretar y aflojar», en el README.

- **Qué se quedaba apretado.** De 2 016 cambios al azar, a catorce tamaños y en los dos idiomas, 18 dejaban la página más apretada que recién abierta, en una tableta tumbada, en ordenadores bajos y en móviles (390 × 664 y 412 × 732). A 1 024 × 698, tras elegir «Ciudad», la cabecera se quedaba sin su subtítulo. Ahora, ninguno.
- **Medir no da por caído lo que está cayendo.** `measure` ponía de golpe cada encuesta en su sitio del montón, y al medir con cada cambio se habrían perdido las caídas. Ahora solo las recoloca si se ha movido el hueco del dibujo (`L.sitio`). Y con las encuestas a medio hacer no se mide de cero hasta que acaban.
- **La lectura no se queda preguntando.** Mientras se pregunta dice «100 encuestas nuevas al mismo país…», y al acabar, lo que ha salido. Si la página se medía justo al empezar (el móvil gira, la ventana cambia de tamaño), las encuestas quedaban hechas antes de que nadie mirase, y la frase se quedaba así hasta el cambio siguiente. Estaba publicado, y salió al comparar las dos versiones fotograma a fotograma. Ahora la página apunta que le falta decirlo (`S.falta`). Una prueba propia más, «el resultado, aunque se mida nada más preguntar», que falla con la publicada.
- **La sala 3 no se queda sin lectura en los móviles de 320 px.** En español, y de pie, «Las urnas» no decía nada ahí: hasta 350 px de ancho «De dónde sale» iba al lado de la lectura, y en los 170 px que le dejaba no cabía ni la frase breve en sus dos líneas. A 320 × 568, en blanco en 268 de los 294 pasos de los mandos. Solo hacía falta en la sala 2, donde la primera línea va llena; en la 3 el botón cabe en ella, como en los demás móviles, y la lectura tiene todo el ancho. El dibujo no pierde nada en esos móviles; a 350 × 600, la lectura de «La tortilla» gana una frase y él pierde 18 px. Salió al buscar lecturas en blanco con el mando cogido. Otra prueba propia, «la lectura de la sala 3, en un móvil de 320 px», que falla con la publicada.

### Cambios respecto al plan

- **Una de cada 3 300, y no una de cada 3 000.** El plan contaba desde 3,7 puntos y con una sola cifra; ahora, desde 3,65, porque el CIS redondea, y con dos cifras. Si la muestra valiera por dos tercios sale una de cada 310, y no 300.
- **La ciudad tiene 100 000 habitantes**, y no 85 000. Es el número redondo a partir del que el margen con 1 000 personas ya no se distingue del de un país entero.
- **El país tiene 50 millones**, y no 49. Es un país inventado y conviene un número redondo; además, España ya ronda esa cifra.
- **El final.** El plan cerraba con las encuestas demasiado iguales, de vuelta en la moneda. Al construirla encajaba mejor delante del montón de la sala 2, y el recorrido acaba con las vacunas de 2021, que era lo que el plan prometía para no dejar una idea falsa.
- **Las tres enormes se ven siempre**, también Ipsos, que en el plan solo salía en el texto.
- **Tres cuentas del plan no se usan**: que habría que multiplicar el margen por 1,9 para que cupieran 95; que con 51 a 49 una de cada cuatro encuestas da ganador al otro (se ve en la sala 2 al poner la verdad cerca de la mitad); y que de las menores de 500 cayeran dentro 81 de cada 100.
- **Mi propio recuento de encuestas copiadas en la tabla de FiveThirtyEight no se usa.** No se puede separar de otras explicaciones.

## Zona de los controles

Todo lo que se pulsa responde en 44 × 44 px, con el ratón y con el dedo, sin dibujarse más grande: lo que falta lo pone un `::after` transparente (el de `base/base-controles.css`). Las filas se separan lo justo para que dos zonas no se pisen: en el móvil, 12 px entre un mando y un botón y 16 entre dos mandos, o 12 si uno de los dos ocupa lo que un botón. Las casillas de los mandos (`input[type=range]`) miden 44 px de alto y se lo descuentan con el margen. Donde el rótulo de un mando no cabe se esconde recortándolo y no con `display:none`: así sigue siendo su nombre para un lector de pantalla.

Medido por toda la anchura y todo el alto de cada control, de 320 × 568 a 1 366 × 768, con ratón y con dedo, con el aviso de idioma y sin él, en las tres salas, el recorrido, las notas, la ayuda y las fichas. Llegaban todos menos uno, que se vio y se corrigió el 27 de diciembre de 2026: en los móviles más estrechos (hasta 356 px de ancho, y en inglés, 360) «La verdad» se queda sola en su fila, y «Preguntas a», el mando de encima, respondía en 40 px. Ahora esa fila ocupa lo que la de un botón, menos en los pasos del aprieto en que «Preguntas a» se retira: el último y, con el recorrido, el penúltimo.

Los dos mandos de la sala 3 van en la misma fila desde la tableta, también en inglés, que tiene los rótulos más largos: para eso el deslizador se deja encoger hasta 110 px. Una prueba propia lo mira a 344, 360, 768 y 990 px de ancho, que son los sitios donde los mandos cambian de fila.

En la disposición baja los mandos van en una línea. Si no caben se retira algo por pasos (`ESTRECHA`, en `encuesta-app.js`): primero el mando del corte y después el valor de la verdad, que está en el eje. El valor de cada mando reserva el sitio del más largo, para que el mando no cambie de ancho mientras se arrastra.

## Qué está contrastado y qué no

El 23 de diciembre de 2026 se cotejó con su fuente cada cifra que dicen los textos, y también a qué se refiere. Los dos archivos de datos y el artículo de Boger y Yousif se bajaron enteros. Lo demás está en sitios a los que no llega el entorno en el que se construyó la exposición: se leyó con una herramienta que abre la página o el PDF y contesta con citas cortas, y a la que se le pidió cada cifra con su frase.

| Cifra o hecho | Fuente | Dónde se ha leído |
|---|---|---|
| Los cuatro veranos del CIS: la pregunta, los porcentajes, las entrevistas, las fechas, las cuotas de sexo y edad y el margen | CIS, estudios [3419](https://www.cis.es/en/surveys/turismo-y-gastronomia), [3471](https://cis.es/documents/d/cis/es3471marMT_a), [3521](https://www.cis.es/documents/d/cis/es3521mar) (y su [ficha técnica](https://www.cis.es/documents/d/cis/FT3521)) y [3573](https://www.cis.es/documents/d/guest/es3573marMT_a-pdf) | Los cuatro informes, las cuatro fichas técnicas y el cuestionario del primero |
| Las 6 789 encuestas y sus resultados | FiveThirtyEight, [`pollster-ratings`](https://github.com/fivethirtyeight/data/tree/master/pollster-ratings) | El archivo y su `README` |
| Las 52 708 series, qué se le pedía a la gente y que 0 es cara | The Pudding, [`random`](https://github.com/the-pudding/data/tree/master/random) y [`sixty`](https://github.com/the-pudding/sixty) | El archivo, su `README` y el código y los textos del experimento |
| Las 2 281 personas que otros dejan fuera | Boger y Yousif, _Open Mind_ 10, 2026, [10.1162/OPMI.a.404](https://doi.org/10.1162/OPMI.a.404) | El artículo |
| 350 757 lanzamientos; 50,8 de cada 100 caen del lado del que salieron, y caras y cruces por igual | Bartoš y otros, _JASA_, 2025, [10.1080/01621459.2025.2516210](https://doi.org/10.1080/01621459.2025.2516210) | El resumen, en [arXiv](https://arxiv.org/abs/2310.04153) |
| 1936: diez millones de papeletas, y 1 293 669 y 972 897 de las que volvieron | _The Literary Digest_, 31 de octubre de 1936 | La transcripción de [History Matters](https://historymatters.gmu.edu/d/5168) |
| 1936: 27 750 866 y 16 679 683 votos | [The American Presidency Project](https://www.presidency.ucsb.edu/statistics/elections/1936) | Su tabla |
| 1936: por qué falló, y siete de cada diez puntos | Lusinchi, [_Social Science History_ 36, 2012](https://www.cambridge.org/core/journals/social-science-history/article/president-landon-and-the-1936-literary-digest-poll/E360C38884D77AA8D71555E7AB6B822C) | El artículo, en una copia para clase |
| 2021: 250 000 respuestas por semana, 17 puntos y un sorteo de 10 personas; unas 1 000, 4,2 puntos y 10 de 11 veces | Bradley y otros, [_Nature_ 600, 2021](https://www.nature.com/articles/s41586-021-04198-4) | El artículo |
| 2021: que Facebook la enseñaba a sus usuarios | Salomon y otros, [_PNAS_ 118, 2021](https://www.stat.cmu.edu/~ryantibs/papers/covidcast-ctis-pnas.pdf) | El artículo |
| Más de 4 000 encuestas, 3,5 puntos y cerca del doble que el azar | Shirani-Mehr y otros, [2018](https://5harad.com/papers/polling-errors.pdf) | El artículo |
| El 60 de cada 100 que se cita aquí, en las notas | Kotak y Moore, [2022](https://escholarship.org/content/qt8p8546c6/qt8p8546c6.pdf) | El artículo |
| 249 encuestas, 193 con 2,5 puntos o menos y el 55 % que tocaría | Nate Silver, [1 de noviembre de 2024](https://www.natesilver.net/p/theres-more-herding-in-swing-state) | El artículo |
| 2024: que no hay pruebas de que las encuestas se retocaran, y que casi todas corrigen con los mismos datos | AAPOR, la asociación estadounidense de investigadores de la opinión pública, octubre de 2025: [resumen](https://aapor.org/wp-content/uploads/2025/10/Task-Force-on-2024-Pre-Election-Polling-Report-Executive-Summary.pdf) e [informe](https://aapor.org/wp-content/uploads/2025/10/AAPOR-Task-Force-on-2024-Pre-Election-Polling_Report.pdf) | El resumen y el apartado 2.8 del informe. Miró si cada encuesta se acercaba a la media de los siete días anteriores: solo lo hacía una empresa |
| 46 de cada 100 prohibirían y 62 no permitirían | Rugg, _Public Opinion Quarterly_ 5, 1941 | **No el original**, sino dos que dan sus cifras: [Bradburn](https://www.norc.org/content/dam/norc-org/pdfs/BradburnN_Ques_Design_2000.pdf) y [Herek](https://herek.net/blog/camp-act/) |
| 867 entrevistas y cinco resultados | Nate Cohn, _The New York Times_, 20 de septiembre de 2016 | **No el original**, sino [uno de los equipos](https://andrewgelman.com/2016/09/23/trump-1-in-florida-or-a-quick-comment-on-that-5-groups-analyze-the-same-poll-exercise/) y [quien lo contó ese día](https://politicalwire.com/2016/09/20/four-pollsters-with-same-data-had-different-results/) |

**Lo que el cotejo cambió.**

- *La pregunta de 1941.* Casi todo el mundo cita 54 y 75, y así estaba. Son los porcentajes sin contar a quienes no opinaban. Con todos, 46 de cada 100 querían prohibir esos discursos y 62, no permitirlos (39 y 21, lo contrario). Van estos, y la diferencia es de 16 puntos y no de 21. La comprobación lo dice al lado.
- *La revista de 1936.* El texto ponía al mismo nivel a quién escribió y quién contestó. Lusinchi, con una encuesta de Gallup de 1937, estima que entre los dueños de coche o de teléfono también ganaba Roosevelt (53,9 % de los votos de los dos) y que, de 19,6 puntos de fallo, 5,9 los puso la lista y 13,7, quién contestó. Es una estimación, y la ficha lo dice.
- *Ipsos.* Decía «la misma pregunta», y no lo era: preguntaba por la vacuna con otras palabras. Y decía que falló por más que su margen. Falló por más que el de un sorteo puro (3,1), pero el intervalo que ella daba, más ancho, contuvo el dato oficial en 10 de 11 oleadas. Es de lo mejor que se puede decir de una encuesta pequeña, y ahora está.
- *Shirani-Mehr y otros* escriben «unos 3,5» y «cerca del doble», y así se dice ahora.
- *Las encuestas demasiado iguales.* La causa que se daba era la sospecha de Nate Silver, dicha como un hecho. Segundo cotejo, del 24 de diciembre de 2026: la decisión 18 lo cuenta.
- *Los cinco equipos de Florida.* «De una manera razonable» era una opinión de la casa. El periódico los presentó como encuestadores muy respetados, y es lo que queda.

**Lo que no cuadra o no se sabe.**

- *Los votos de 1936* cambian unos miles de una recopilación a otra. El reparto entre los dos, no: 62,46 % en todas las que se miraron.
- *Cuánto pierde el CIS al ponderar* no está en sus fichas técnicas. La nota «Corregir cuesta margen» pone un caso, un tercio, y dice que es un supuesto.
- *Bartoš y otros* encuentran que la ventaja del lado de salida cambia mucho de una persona a otra. Aquí se da la media.

## Límites conocidos

- **No se ha probado en dispositivos reales, ni en Firefox ni en Safari.** Solo en Chromium sin cabeza, con ratón, teclado y dedos emulados. Con un lector de pantalla, solo con Orca, el de Linux: ni con NVDA, ni con JAWS, ni con VoiceOver, ni con TalkBack.
- **El inglés no lo ha leído nadie que lo tenga de lengua materna.**
- **Las encuestas de la sala 2 son un sorteo puro.** Las de verdad llevan cuotas y se ponderan. Lo dicen la ficha de la sala, la lectura de la tortilla y una nota.
- **El 75 de cada 100 es de Estados Unidos**, y de elecciones con dos candidatos fuertes. No se puede llevar sin más a otro país ni a una pregunta que no acaba en urnas.
- **«Lo demás lo ponen quién contesta, quién acaba votando y quién cambia de idea»** es la explicación general, no una medida de esta tabla. Cuánto pone cada cosa está en debate.
- **Quienes inventaron las tiradas** son lectores de una revista digital, sin vigilancia. Son muchísimos, pero no representan a todo el mundo.
- **De las encuestas grandes hay pocas** (77 de 5 000 personas o más), y con el mando del tamaño el porcentaje baila. Lo dice una nota.
- **En 320 × 480 con el recorrido abierto** al dibujo le quedan entre 124 y 147 px. El embudo se reconoce; los puntos, apenas.
- **En las pantallas más pequeñas la cifra del margen va a veces sin su 95**, porque no hay sitio que no tape algo: a 320 × 480, y a 320 × 568 y 640 × 300 solo en la séptima parada del recorrido. Allí la lectura tampoco tiene sitio para decirlo.
- **En tres tamaños los muros de la moneda dicen «34 de 100»** y no «34 de estas 100», que no cabe: 320 × 480, 568 × 320 y una ventana de 761 × 561.
- **En los móviles más estrechos la cifra de las urnas dice «75 de 100»** y no «75 de cada 100». Con todas las encuestas y en español, la larga sale desde 375 px de ancho; con 360, si el alto está entre 553 y 720, que es lo que suelen dejar las barras del navegador, y con 320, nunca. En inglés, que es más corta, desde 360. La lectura dice siempre la larga.

## Cómo ampliar

- **Otro verano del CIS.** Una entrada en `CIS` con lo que publica su ficha. El dibujo reparte el ancho solo. Hay que teclear la fila otra vez en `encuesta-check.js`, que dice qué textos han dejado de cuadrar («cuatro veranos» está en varios).
- **Otra encuesta enorme.** Una entrada en `GRANDES`, su ficha en `FICHAS` y sus textos en `grandes` y `fichas`. Si su fallo pasa de 22 puntos, no cabe en el embudo.
- **Una tabla más nueva de FiveThirtyEight.** El proyecto cerró en 2025 y la tabla no va a crecer. Con otra fuente, `encuesta-tablas-gen.js` tendría que leer sus columnas.
- **Otra parada.** `RECORRIDO` y sus textos en `pasos`; si dice una cifra, su cuenta en `DEBE`, en la comprobación. La última tiene que seguir siendo la de las vacunas.
- **Otro idioma.** Un `encuesta-textos.<idioma>.js` con las mismas claves; la comprobación exige las mismas cifras.

## Pruebas hechas

Las del 23 de diciembre de 2026, en Chromium sin cabeza, con las tipografías reales servidas en local:

- `node encuesta/encuesta-check.js`, sin problemas: las cuentas contra las mismas hechas de otra manera (la binomial, la normal y la racha más larga, contra las 4 096 series una a una), el margen contra miles de encuestas simuladas, las dos tablas contra sus totales, el CIS y las enormes contra sus fuentes, tecleadas otra vez, los datos, la plantilla, los enlaces, el manejo del toque y los textos, con cada cifra vuelta a calcular o a teclear y la misma en los dos idiomas (328 textos).
- **La comprobación, comprobada.** 192 errores metidos a propósito, uno a uno, en los datos, las cuentas, las tablas, la lógica, los textos, la plantilla, los estilos y el ensamblado. Se le escapan cuatro, y ninguno cambia nada de lo que se ve o se dice.
- **Barrido.** 3 440 pantallas, en los dos idiomas, de 320 × 480 a 2 560 × 1 300, con las trece paradas del recorrido: ningún rótulo pisado, cortado ni fuera de la pantalla, ningún control encima de otro ni fuera del margen, y ningún error de consola. Además, 516 con el aviso de idioma puesto. Lo único que avisa es el hueco del dibujo en 320 × 480 con el recorrido abierto, que está en los límites.
- **Manejo.** Teclado (160 comprobaciones), ratón (41, con las 28 fichas abiertas desde el dibujo y la lista), dedo con radio (54 en cada idioma), recorrido y movimiento reducido (76), y enlaces de ida y vuelta (67): lo que se ve al abrir un enlace es, punto por punto, lo que se veía al copiarlo.
- **Tipografías.** Con cada peso de letra llegando casi un segundo tarde, uno cada vez, las cuatro vistas acaban igual que si hubieran llegado todos a tiempo, en el ordenador y en el móvil.
- **Zona de toque.** 44 × 44 px medidos en once tamaños, con ratón y con dedo.
- **Fluidez**, sin tarjeta gráfica: a 1 366 × 768, a 390 × 664 y a 2 560 × 1 440, menos de 1,5 ms por fotograma de mediana en todo lo que se mueve. Quieta, no pinta.
- **El sitio entero**, ensamblado como en el despliegue y recorrido de la portada a la exposición, a la nota, a las dos vecinas y vuelta.

Las de la revisión de diseño, del 27 de diciembre de 2026, igual:

- **Antes y después, punto por punto.** Los mismos guiones en la página publicada y en la nueva: lo que escribe el dibujo en cada escena, con su letra; cada cambio de la voz, con su hora; los enlaces, buenos y malos, en una pestaña nueva y con la página abierta; el recorrido, cerrado de cada manera, y el contraste de lo que se pulsa.
- **Siete pruebas nuevas en el navegador** (`encuesta-pruebas.js`; con las dos que había, nueve): la voz, lo que se encuentra sin ver la pantalla, los enlaces, el recorrido, el 95 junto al margen, los mandos donde cambian de fila y los veranos elegidos. Son 608 comprobaciones en español y 517 en inglés. Se vieron fallar estropeando la página de 65 maneras, una cada vez, y las comprobaciones sin navegador, de 26. Una no se puede ver: que se acorte un muro de la moneda y el otro no, porque las dos cuentas tienen siempre dos cifras y ocupan casi lo mismo. Y un texto sin tildes escrito en la lógica se le escapa a la comprobación, pero lo ve la prueba de la voz.
- **Lo que enseñaron las que pasaban limpias.** Una llevó a un fallo ya publicado, la encuesta recién pedida que no se anunciaba; otra, a una escena que faltaba en la prueba del margen, y otra, a una prueba que comparaba una pantalla con otra y no con lo que tenía que decir.
- **Barrido.** 3 440 pantallas, en 43 tamaños y en los dos idiomas, con las trece paradas del recorrido: ningún rótulo pisado, cortado ni fuera, ningún control encima de otro y ningún error de consola. Lo único que avisa está en los límites. Se pasó también con el espacio de los miles más ancho (PR 99), que alarga casi todas las cifras.
- **Zona de toque**, en doce tamaños, con ratón y con dedo y en los dos idiomas: todo en 44 × 44 px. El dibujo mide lo mismo que antes, salvo en la sala 2 en los móviles más estrechos, que pierde 8 px (344 × 740 y, en inglés, 360 × 640).
- **Con Orca**, la publicada y la nueva, con las mismas órdenes.
- **Las pruebas del navegador que pasa GitHub**, en los dos idiomas, sin problemas; y la comprobación, con 353 textos. Las demás exposiciones no cambian: ensamblado el sitio entero con lo publicado y con esto, de los 175 archivos solo son distintas las dos páginas de esta.

Las de su validación, del mismo día:

- **Lo que escribe el dibujo al preguntar a todos**, en el pueblo y en la ciudad, en la publicada y en la nueva, en seis tamaños y en los dos idiomas. Y en la parada del montón del recorrido, con los mandos llevados hasta ahí.
- **La cifra de las urnas**, en 190 tamaños, de 320 × 480 a 760 × 1 024, con nueve cortes y en los dos idiomas: siempre a 6 px o más de la columna más cercana.
- **La prueba del 95** mira ahora también las dos cosas, y un tamaño más, 332 × 932, donde la cifra pisaría el montón si no se midiera. La publicada la falla, y la nueva, estropeada de diez maneras, una cada vez, en nueve. La que se le escapa, medir solo la raya del azar y no las columnas, acerca la cifra al montón unos 3 px.
- **Las pruebas del navegador que pasa GitHub**, en los dos idiomas, sin problemas; y la comprobación, con 357 textos. Del sitio entero solo cambian las dos páginas de la exposición.

Los guiones con que se hicieron no están en el repositorio.

## Ideas pendientes

- Una prueba en dispositivos reales, en Firefox y en Safari, y con otros lectores de pantalla.
- El verano de 2027, si el CIS repite la pregunta. Es una fila.
- **La letra pequeña de los grupos.** De una encuesta a 1 000 personas, un grupo de edad puede ser de 80, y su margen, de 11 puntos. Es lo que más se olvida al leer un cruce por edades o por comunidades, y se podría enseñar en la sala 2 partiendo los hilos.
- **Juntar encuestas.** La media de varias, en el mismo montón: con solo azar se estrecha; con un fallo que comparten, se estrecha en el sitio equivocado. Hoy lo cuenta la nota asociada.
- **Cuotas y pesos en el país inventado**, para ver cuánto ensanchan el embudo: hoy la sala 2 es un sorteo puro.
