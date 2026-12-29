# El censo de tu cuerpo — notas de diseño

Decimoquinta exposición del laboratorio. Prefijo `cuerpo-`, rutas `/el-censo-de-tu-cuerpo/` y `/en/a-census-of-your-body/`. Versión 1, del 23 de diciembre de 2026, revisada el 27. Junta dos ideas de la bolsa: el censo de células y bacterias, que trajo el autor, y «Qué queda de ti», que llevaba en espera desde el día 20. El autor pidió el plan y, de los tres alcances que se le propusieron, eligió «Dos salas». El título, el prefijo, las rutas y el título de la nota asociada iban en el plan y no los objetó; siguen sin confirmar expresamente. Lo que cambió al construirla está en «Cambios respecto al plan».

## La idea que organiza todo

¿De qué estás hecho? Depende de si te cuentas o te pesas. Contando, eres sangre: 84 de cada 100 células son glóbulos rojos. Pesando, eres músculo y grasa: son el 0,2 % de las células y el 71 % de su peso. El cuerpo es el mismo; lo que cambia es la pregunta.

Y la segunda, que es la que la gente se hace: ¿cuánto de ti ya estaba ahí hace siete años? También depende. Contando, 2 de cada 100 células. Pesando, 50 de cada 100 kilos. Dicho de otra manera: si te cuentas, la mitad de tus células no tiene ni dos meses; si te pesas, la mitad tiene más de siete años.

El elemento memorable es **un cuerpo hecho de unos tres mil granos** y, a su lado, otro hecho con sus bacterias. Un grano son 10 000 millones de células o, al pesar, 25 gramos. Un solo interruptor, contar o pesar, manda en toda la página: una raya recorre el dibujo de la cabeza a los pies y deja detrás otro cuerpo.

Dos salas:

1. **El censo.** Las diecisiete partes, cada una de su color, y las bacterias con los mismos granos: 38 billones frente a 30. Les da para un cuerpo una cabeza más alto. Al pesar, se quedan en ocho granos.
2. **Qué queda de ti.** El mismo cuerpo, con los granos de las células que ya estaban hace un tiempo encendidos y los demás apagados. El mando va de la infancia a hoy. En la infancia no llega ningún modelo: ahí van, uno a uno, los restos que alguien ha medido, y cómo se supo.

Ningún texto dice que esta sea la primera exposición de esto: no se ha buscado si hay otras.

## Archivos

- `cuerpo-data.js`: el hombre del censo, sus diecisiete partes con lo que dura cada una, las bacterias, las pruebas del carbono 14, los huesos, los otros cuerpos, los momentos del mando, las notas y el recorrido. Sin texto.
- `cuerpo-mat.js` (`CUE`): las cuentas. Funciones puras, sin DOM ni texto.
- `cuerpo-partes.js`: lo que el ensamblado genera: el sitio de cada grano y el contorno del cuerpo (`GRANOS`), y la curva del carbono 14 (`BOMBA`), leída de los archivos de «Cuánto tarda en irse el CO₂». Lo usan el build y la comprobación.
- `cuerpo-textos.es.js` y `cuerpo-textos.en.js`: todo lo que se lee.
- `cuerpo-app.js`: estado, medida, dibujo en un `canvas`, arrastre, controles, lista, lectura, fichas, recorrido, enlace y memoria.
- `cuerpo-styles.css`, `cuerpo-template.html`, `cuerpo-build.js`, `cuerpo-check.js`.

No hay imágenes ni sonido. Cada página pesa unos 250 KB (102 comprimida); los granos son 38 de ellos.

## Modelo de datos (`cuerpo-data.js`)

- `GRANO`: lo que vale un grano, en billones de células y en kilos. `HOMBRE` y `BACTERIAS`: los totales del censo, con el margen de la cuenta (`err`) y lo que cambian de una persona a otra (`var`). `OTRA`: lo que da otra cuenta, la de Hatton y otros (2023), que se enseña al lado de la del censo y no entra en ninguna cuenta.
- `PARTES`: las diecisiete. `n`, billones de células; `kg`, lo que pesan; `g`, el grupo que les da color; `nucleo: false`, si no tienen; `v`, lo que duran; `vkg`, si por peso no es lo mismo que por número; `nino`, qué parte se sabe que sigue ahí desde la infancia, y `ninokg`; `prueba`, si su ficha enseña una fecha sacada del carbono 14. La cabecera de la tabla dice de qué estudio sale cada `v`.
- `MATERIA`: lo que no son células y también tiene edad: el centro del cristalino, el esmalte, el tendón, los huesos y el cartílago.
- `PRUEBAS`: las muestras fechadas: cuánto carbono 14 llevaban, qué año les toca y, si la curva pasa dos veces por ahí, el otro.
- `HUESOS`, `CUERPOS`: las dos tablas que van en una ficha.
- `EDAD`, `TIEMPOS`, `FECHAS`, `EJE`, `RITMO`: hasta dónde llega la edad, los 81 momentos del mando, los nueve que llevan ficha, el eje y lo que tarda el tiempo en pasar solo.
- `CERTEZAS`, `CERTEZA`, `NOTAS`, `RECORRIDO`: los niveles, el de cada ficha, las quince notas y las doce paradas.

## Las cuentas (`cuerpo-mat.js`)

Lo que dura cada parte está medido; cuántas quedan, no: lo calcula la página. Supone un adulto que repone lo que pierde, siempre con el mismo número de células. Una duración se escribe de una de estas maneras:

- **`fija`**: viven un plazo y se van al llegar a viejas (glóbulos rojos, plaquetas, médula, epidermis, forro del intestino). Como cada día se va una tanda y entra otra, las hay de todas las edades por igual, y de hace *t* días queda 1 − *t*/*L*. Si unas duran algo más que otras, el final se redondea.
- **`azar`**: cada año se cambia la misma parte, le toque a la que le toque (vasos, linfocitos, hígado, grasa, corazón).
- **`edad`**: lo que se midió es su edad media en personas de cierta edad (músculo, pared del intestino). De ahí se saca el recambio, suponiendo que el tejido crece por igual hasta los 20 años.
- **`siempre`**: no se cambian (neuronas).
- **`mezcla`** y **`entre`**: varias clases en una parte (linfocitos T y B; forro y pared del intestino), o dos medidas que no coinciden (la glía).
- **`null`**: nadie lo ha medido en personas.

Cada una lleva tres valores: el más corto que da su estudio, el central y el más largo. El cuerpo entero se suma tres veces, una con todos los cortos, otra con los centrales y otra con todos los largos. Lo que nadie ha medido no entra en ninguna: se dice aparte.

Sale esto, a cualquier edad adulta. Las tres cifras son la corta, la central y la larga; las de la infancia no salen del modelo.

| Hace | De cada 100 células | De cada 100 kg de células |
|---|---|---|
| 80 días | 13 · 26 · 36 | 77 · 78 · 80 |
| 120 días | 5 · 6 · 13 | 75 · 77 · 78 |
| 1 año | 3,6 · 4,0 · 4,8 | 70 · 73 · 76 |
| 7 años | 1,4 · 1,6 · 3,8 | 41 · 50 · 63 |
| 10 años | 1,1 · 1,1 · 3,6 | 32 · 42 · 58 |
| 20 años | 0,6 · 0,7 · 3,4 | 16 · 25 · 44 |
| la infancia | 0,3 | 1,3 |

Lo que nadie ha medido, y no está en esas cifras: 2,5 de cada 100 células y 11,3 de cada 100 kilos. De la infancia, 5,5 y 84, porque ahí no vale el modelo y del músculo, la grasa, los vasos y la glía tampoco se sabe.

La mitad se ha cambiado a los 49 días, contando, y a los 7,05 años, pesando. Al día se hacen 362 000 millones de células, sin contar las plaquetas: 2,7 millones de glóbulos rojos por segundo.

## Los granos (`cuerpo-partes.js`)

El cuerpo es una silueta propia, de frente: cápsulas y elipses fundidas, en centímetros, de 170 de alto. Dentro se reparten 2 967 granos (contando), 2 800 (pesando) y 3 824 (las bacterias) con una red de triángulos a la que se da un temblor y se deja asentar. Cuántos hay de cada parte sale del censo, con el método del mayor resto; en qué sitio van es orientativo. Las que tienen sitio propio van en él (el cerebro, el corazón a la izquierda del cuerpo, el hígado a la derecha, los pulmones, los riñones, la médula junto a los huesos del tronco, la grasa bajo la piel); la sangre y el líquido, por todas partes.

Dentro de cada parte los granos van ordenados de los que más duran a los que menos, cada uno el más alejado posible de los ya puestos: así, queden los que queden, están repartidos por toda ella. Qué granos concretos se apagan antes es cosa del dibujo; cuántos, no.

Todo lleva semilla. El mismo enlace enseña siempre el mismo cuerpo, y la comprobación lo calcula dos veces y compara. Las distancias se calculan con `Math.sqrt` y no con `Math.hypot`, que no redondea igual en todas las versiones de Node. Cada sitio viaja en tres octetos.

## Cómo funciona la aplicación (`cuerpo-app.js`)

El estado es una cadena: la sala y lo que no vale lo de siempre. `#censo&nucleo=1`, `#queda&hace=10a&modo=pesar&edad=55`. Medio segundo después del último cambio va al hash, con lo de la sala que se ve, y a la entrada del historial y la memoria del navegador, con lo de las dos. Lo que trae un enlace se lleva a lo que se puede enseñar: una cantidad que se sale, al extremo o a la parada más cercana; lo que no existe, a lo de entrada. Y la dirección se corrige en el acto para que diga lo que se ve (`leer`, `aplicar`, `corregirHash`).

Lo que se dibuja va detrás del estado: en cada fotograma recorre una parte del camino que le falta, partiendo de donde está, así que varias pulsaciones seguidas suman. Con movimiento reducido llega de una vez. Cuando nada cambia, no se pinta.

Tres disposiciones: **ancha** (desde 980 px, con la lista de las partes a un lado), **en columna** (el móvil, con la lista en una tira) y **baja** (el móvil tumbado, con el cuerpo tumbado también). Cuál toca lo dicen el ancho y el alto; si al dibujo le falta sitio, la interfaz se aprieta en cuatro pasos (`APRIETO`), midiendo.

Un grano es un sello: se dibuja una vez por color y tamaño y después solo se copia. Así caben casi siete mil por fotograma.

## Decisiones y motivos

1. **Dos salas y un solo dibujo.** Las dos preguntas usan el mismo cuerpo, los mismos granos y el mismo interruptor. En la primera sala un color es una parte; en la segunda, un color encendido es algo que ya estaba.
2. **Granos y no una tarta.** Un 84 % no dice nada; un cuerpo en el que casi todo es rojo, sí. Y el músculo, que al contar no llena ni un grano, llena el cuerpo al pesar.
3. **Diez mil millones por grano.** Con esa cifra el cuerpo son unos tres mil granos: bastantes para que se vea una parte del 0,3 % (nueve granos) y pocos para que quepan dos cuerpos en un móvil. Lo que no llega a un grano se dice en su ficha.
4. **Las bacterias, con los mismos granos.** No hay que leer una cifra: su cuerpo es más alto. Los dos contornos de puntos son la misma figura con un 25 % más y un 25 % menos, el margen de la cuenta, y el de menos queda por debajo de tus células. Van así porque lo que hay que ver es que está muy igualado, no quién gana.
5. **«Casi todas en el colon» va siempre con la cifra.** Un cuerpo entero hecho de bacterias puede dar a entender que están repartidas por él. El rótulo, la lectura, la ficha y el recorrido lo dicen.
6. **Al pesar entra también lo que no son células.** De 70 kg, 24 están fuera: líquido, colágeno y mineral. Van en azul oscuro y en blanco. En la sala 2 no cuentan y se quedan en puntos.
7. **Por peso es el peso de las células que ya estaban, no el de su materia.** Una célula de siete años cambia sus piezas sin parar, y la mitad del agua se renueva en una semana. Es lo que más fácil sería entender mal, y por eso está en la lectura de la sala 2 al pesar, en una nota, en la nota asociada y en las fichas de la grasa, el músculo y lo que queda fuera de las células.
8. **Cada duración es la de un estudio concreto.** No se promedian estudios. La glía es la excepción a medias: el mismo estudio da un 2,5 % al año en la corteza y un 0,32 % en la sustancia blanca, el censo no separa una de otra, y el valor central es el punto medio de las dos.
9. **El margen no es un error estadístico.** Es el cuerpo entero con todas las duraciones más cortas, o con todas las más largas. Sale ancho a propósito, y una nota explica por qué.
10. **Un grano hueco es que nadie lo ha medido en personas.** Los pulmones, los riñones, la dermis y el cajón de «otras células» son 2 de cada 100 células y 11 de cada 100 kilos. En otros sitios se rellenan con datos de ratones; aquí, no. Y no entran en el margen: se dicen aparte.
11. **El modelo no vale para los años en que se crece.** Por eso el mando no va más atrás que los 20 años de quien mira y, de ahí, salta a la infancia, donde solo entra lo medido. En la gráfica, el hueco va rayado y dice «aún crecías».
12. **La infancia no lleva gráfica.** Van los cinco restos que se han medido (neuronas, centro del cristalino, esmalte, corazón y tendón de Aquiles), cada uno unido a su sitio en el cuerpo, y al lado cómo se supo: la curva del carbono 14 y dónde cae una muestra en ella.
13. **El músculo es el punto débil, y se dice.** Es el 43 % del peso de las células y su edad sale de dos personas, de 37 y 38 años, con el tejido entero, sin separar los núcleos de la fibra de los de alrededor. El estudio no da margen: los dos años arriba y abajo los pone esta exposición. Lo dicen una parada del recorrido, su ficha y una nota.
14. **El corazón, por lo que publica hoy su grupo.** Un 0,5 % al año en toda la vida adulta, y casi un 40 % en una vida entera (decisión 34). La cuenta de la página cambia algo menos, un 30 % de los 20 a los 90 años, porque deja fuera los años de crecer, en los que el corazón va más deprisa. Lo que se dice de la infancia es lo publicado: queda más de la mitad.
15. **La edad cambia poco, y se dice.** Al mover «Tu edad» solo cambia hasta dónde se puede mirar atrás: ninguno de los estudios que usa la página da hoy un ritmo por edades, y las cuentas no la piden. Hasta el 24 de diciembre cambiaba también el ritmo del corazón (decisión 34).
16. **Se empieza hace siete años.** Es la frase que casi todo el mundo ha oído. La página no dice que sea falsa: dice qué queda, contando y pesando.
17. **La frase no nació en 2005.** El plan y los primeros textos la atribuían al estudio de Frisén. La contaba ya en 1854 *Household Words*, la revista que dirigía Dickens. Lo que pasó en 2005 es que Frisén calculó una edad media de 7 a 10 años, y pareció darle la razón. No se ha buscado si la frase es más antigua: el texto dice «ya la contaba».
18. **La lista no cambia de orden mientras pasa el tiempo.** En la sala 2 va de la parte que más dura a la que menos, según la regla entera. Si se reordenara en cada momento, los renglones bailarían bajo el puntero.
19. **El eje del tiempo es logarítmico, de los 70 años al día.** La infancia y hoy, que no caben en un logaritmo, tienen su sitio en los extremos. El pasado queda a un lado y hoy al otro, y el tiempo pasa hacia hoy. De la infancia a hoy tarda unos 12 segundos.
20. **Las que no tienen núcleo se pueden dejar fuera.** De ahí viene en parte que el «diez a uno» suene a verdad: sin glóbulos rojos ni plaquetas salen 11 bacterias por célula, por casualidad. Desde el 27 de diciembre de 2026 se puede también al pesar, y enseña el otro lado: esas, que son 89 de cada 100 células, pesan 2,5 kg de los 46.
21. **Colores por grupos.** Diecisiete colores no se distinguen. Van ocho, por familias, y ninguno va solo: el nombre está en la lista, en el rótulo de la gráfica y junto al puntero.
22. **Otros cuerpos, en una ficha.** Una mujer, un bebé o alguien mayor tienen su recuento en la misma tabla, pero no su peso parte a parte: no se pueden dibujar pesados. Van en una tabla, con las cifras redondas que publica el estudio.
23. **Los óvulos se cuentan y no se dibujan.** No consta que nadie los haya fechado con el carbono 14, y todos juntos no llenan un grano.
24. **Las neuronas del hipocampo quedan en debate.** Dos estudios las encuentran (2013 y 2026), otro no (2018) y otro ve en algunos adultos las células que podrían fabricarlas (2025). Al ritmo del que más encontró, en una vida entera no llenarían la centésima parte de un grano: el dibujo no depende de quién tenga razón.
25. **En la pantalla baja, el cuerpo se tumba.** De pie, en un móvil apaisado no pasaría de doscientos píxeles de alto. Por eso ningún texto dice «arriba» ni «de los pies a la cabeza», y la comprobación lo vigila.
26. **La lectura no se corta a media frase.** Va de lo más necesario a lo menos, y donde tiene tope de alto se le quitan frases enteras y, si no cabe ni la primera, se pone otra más corta (decisión 36). Quien usa un lector de pantalla la oye siempre entera, y al recorrer la página encuentra detrás lo que no ha cabido (`#lec-mas`).
27. **El toque se atiende al levantar el dedo.** En el cuerpo abre la ficha de lo que haya debajo; en la gráfica, el dedo lleva el tiempo desde que se posa. El visor anula después lo que el navegador fabrica para ese toque, como en las demás exposiciones.
28. **Todo responde en 44 px.** Es la primera exposición que nace con la zona de pulsación que «Suma de ondas» estrenó el 22 de diciembre. Los detalles, en «Zona de los controles».
29. **Enlaza con dos vecinas, y ellas con esta.** «Dónde se forjó cada elemento» es el mismo cuerpo contado en átomos, y se abre por ahí. «Cuánto tarda en irse el CO₂» tiene la curva que fecha las células, y se abre con ella puesta. Las dos enlazan de vuelta desde su ayuda.
30. **Niveles de certeza propios.** `med` (medido en personas), `est` (la estimación que da su fuente, con su margen si lo trae), `mod` (sale de la cuenta de la página), `ref` (el valor que da su fuente), `deb` (en debate), `nada` (sin medir en personas) y `convenio` (una elección declarada).
31. **Nada de consejos ni de «edad biológica».** Que un tejido se renueve deprisa o despacio no dice si está sano. La nota «Lo que queda fuera» lo dice.
32. **En inglés.** *Count* y *weigh* para el interruptor, *grain* para el grano, *what is left of you* para la sala 2, *not measured* para lo que nadie ha medido. «Una media no es un plazo» es *an average is not an expiry date*: *deadline* es la fecha tope de una entrega.
33. **Si falta sitio, la unidad es lo último que se quita.** La versión publicada el 23 de diciembre de 2026 acortaba en los móviles lo que va bajo la cifra grande y, al pesar, dejaba «50 de cada 100 ya estaban hace 7 años». Eran kilos, y la página enseña justo que no es lo mismo que contar. Corregido ese mismo día: «kilos ya estaban…» y «células ya estaban…» caben en todos los tamaños del barrido, y la comprobación exige la palabra.

34. **El cotejo con las fuentes: el corazón va más despacio y al mismo ritmo toda la vida, y falta un estudio del hipocampo.** El 23 de diciembre se releyeron once de las 31 filas de la tabla de abajo, las del censo y las que más pesan en las cuentas. Ninguna cifra estaba mal copiada; dos se habían quedado atrás. El autor aprobó las correcciones el 24.
    - **El corazón.** La ficha decía «cada vez menos: un 1 % al año a los 25 y un 0,45 % a los 75», y a los 50 años el 55 % de nacer, de Bergmann y otros (2009). El mismo grupo resume hoy sus trabajos de 2009 y 2015 de otra manera (Derks y otros, *Circulation*, 2024): «≈0.5% per year throughout adulthood», con lo que se cambia «nearly 40%» de las células del músculo «during life». Es la frase con que presenta un estudio de corazones enfermos, no una medida nueva de corazones sanos; su cuenta para los sanos usa un 0,55 % fijo.
    - **Lo que arrastra.** El corazón se cambia al azar, como la grasa o el hígado. Con eso sobran la clase de duración que bajaba con la edad, que solo usaba él, y la edad como dato de las cuentas: se han quitado. El cuerpo entero casi no se entera, porque el corazón es el 0,4 % del peso de las células: no cambia ninguna cifra del recorrido, ni de los nueve momentos con botón, ni de las notas. En cinco de los demás la cifra sube un punto; pesando, hace 5 años quedaban 57 kilos de cada 100 y no 56. La nota «Lo que queda fuera» ya no dice que la edad cambie «el ritmo del corazón». En la gráfica de las fichas, el «50 %» va ahora debajo de su raya, como ya iba el «100 %»: encima caía el punto de lo que queda de la infancia del corazón, que ha pasado del 55 al 60 %.
    - **El hipocampo.** La nota acababa en 2025. En febrero de 2026 *Nature* publicó otro (Disouky y otros), que encuentra neuronas recién nacidas en adultos y más en los mayores de 80 con una memoria excepcional que en los demás grupos. «Se discute» sigue siendo verdad, y «Aquí no se cuentan», también. La nota dice ahora «A 700 al día» donde decía «A ese ritmo», para que no parezca el del último.
35. **Los nombres bajo los iconos.** Desde el 24 de diciembre de 2026 los iconos de la cabecera llevan su nombre debajo, como en Suma de ondas. Las zonas de 44 px ya las tenía; ahora salen, como los nombres, de `base/base-controles.css`, que la comprobación de la base exige (README, «Estilos»). La opción elegida de un conmutador sigue en blanco (`--elegido`), que aquí el acento es el de la sala que se ve. El dibujo mide lo mismo. La lectura se vuelve a medir también cuando es ella la que hace apretar la interfaz: si no, en una pantalla pequeña podía quedarse cortada a media frase.
36. **Donde no cabe ni la primera frase, otra más corta.** En un móvil pequeño caben unas 110 letras, y tumbado, unas 100. La lectura se quedaba en blanco con «solo las que tienen núcleo» y al pesar lo que queda de ti, y el dibujo daba un salto de 36 px al pulsar el botón, porque ocupaba su sitio. Desde el 24 de diciembre de 2026 esas frases tienen una versión breve (`lecNucleoC`, `lecQuedaKgC`, `lecNinoC` y `lecNinoKgC`; la de lo que queda al contar es la misma con el intervalo más corto; desde el 27, también `lecCensoC` y `lecNucleoKgC`, y dos aún más cortas, `lecCensoCC` y `lecNucleoCC`). Pierde la explicación: qué células no tienen núcleo o cuáles vienen de la infancia, que está en las fichas. No pierde el intervalo de los estudios ni que se habla de kilos, y la comprobación lo exige. Solo donde todos los estudios dan lo mismo, y no cabe decirlo, lo dice el dibujo.
37. **Una sola pintada a la vez.** Las pestañas de las salas y los conmutadores cambiaban de color con un fundido de 0,2 s, y mientras duraba había dos pintadas. Desde el 26 de diciembre de 2026 el cambio es inmediato, como en El mapa que miente. La comprobación de la base lo exige (README, «Estilos»).
38. **El nombre de una sala también la abre.** `#queda` no se adivina: en la pestaña se lee «Qué queda de ti». Desde el 26 de diciembre de 2026, `#que-queda-de-ti` y `#what-is-left-of-you` llevan a `#queda`, y la dirección lo dice en el acto. Los enlaces de siempre no cambian. Lo hace la base con el nombre que lleve cada pestaña (README, «Estado y enlaces»).

### Revisión de diseño del 27 de diciembre de 2026

El autor pasó un informe de diseño con diez puntos y una lista de calcos del inglés. Se comprobó cada uno en la página publicada antes de tocarla: nueve se cumplían y uno, el de la zona táctil, no. Lo que se decidió:

- **El recorrido devuelve lo que había.** Al cerrarlo, a la mitad o al final, se quedaba puesta la escena de su última parada. Ahora se apunta al empezar la sala, si se cuenta o se pesa, el núcleo, el momento y la edad (`S.mio`), y todo vuelve al cerrarlo, se cierre como se cierre. También la edad: con 22 años no se puede mirar siete atrás, y la parada de los siete años pone 40. Una pestaña, una tecla de sala o un enlace lo cierran y van adonde se pide; antes seguía abierto, con la cartela de otra escena. Lo guardado para otra visita no cambia mientras dura.
- **Lo que se oye es lo que se ve.** La región oculta decía la lectura nada más abrir la página, la dejaba escrita y guardaba siete décimas la de la escena anterior. Ahora se vacía con el cambio, dice la lectura entera cuando la escena se asienta y se vuelve a vaciar a los cinco segundos (lo mismo que en Todos somos primos, La misma Luna, El espectro, Dos mareas al día y Cuánto margen tiene una encuesta). Mientras el tiempo pasa solo o se arrastra, calla, y al pararse dice dónde se ha quedado. Las dos cifras que van junto a los mandos, que un navegador trata como regiones vivas, llevan `aria-hidden`: el mando ya las dice, y con ▶ se oían veinte momentos en cinco segundos.
- **Lo que solo dice el dibujo se encuentra sin verlo.** Para vaciar la región hubo que mirar antes qué decía que no estuviera en otro sitio: era la lectura entera, donde la pantalla la recorta. Y la descripción del dibujo promete que todo lo que muestra está también en la lectura y en la lista, y no era verdad: ni cuánto vale un grano, ni los dos contornos, ni las bacterias que tocan por célula, ni en la sala 2 la misma cuenta hecha de la otra manera, ni los cinco restos de la infancia, ni cómo se supo. Ahora va detrás de la lectura, en un párrafo escondido a la vista (`#lec-mas`, `soloDibujo`), sin repetir nada.
- **La dirección dice lo que se ve.** `#queda&modo=inventado&edad=999&hace=ayer` abría la sala 2 como siempre y se quedaba escrita, y `#ritmo`, que no existe, abría lo que se había dejado la última vez sin decirlo. Ahora una edad que se sale va al extremo (`edad=999` es `edad=90`), un momento que no está en el mando, al más cercano de los que se pueden mirar con esa edad, y lo que no existe no cuenta. La dirección se corrige en el acto, al llegar y en caliente, sin guardar nada. Con una sala que no existe se queda lo que se estaba viendo o, al abrir la página, lo de la última vez, y la dirección lo dice. Un enlace que sí vale cierra la ventana o el recorrido que hubiera, que hablarían de otra escena.
- **Cada dirección, lo de su sala; la memoria, lo de las dos.** El enlace de la sala 1 llevaba el momento y la edad de la 2, y al revés, el núcleo: quien lo abría se los encontraba puestos al cambiar de sala, sin haberlos elegido. Ahora lleva solo lo de la sala que se ve, y lo de la otra, si viene, no cuenta. Contar o pesar vale en las dos y va siempre. Lo de las dos se guarda en la memoria del navegador y con la entrada del historial, que no se comparte: al recargar, al volver atrás y al volver otro día todo sigue como se dejó. Al cambiar de idioma, que se hace con un enlace, sigue lo de la sala que se ve, y la otra se abre como de partida, igual que en El mapa que miente y en Hace cuánto. Los enlaces de las notas pasan por la misma regla (`notas/notas-data.js`).
- **«Solo las que tienen núcleo» vale también al pesar.** Pesando, el botón pasaba a contar sin decir por qué, y con `#censo&modo=pesar&nucleo=1` la dirección decía que estaba puesto y la pantalla, que no. Lo corto era apagarlo al pesar. Se ha hecho que sirva, porque la respuesta enseña algo que la página no decía: los glóbulos rojos y las plaquetas son 89 de cada 100 células y pesan 2,5 kg de los 46. El dibujo apaga sus granos, la lista los deja para el final y la lectura lo cuenta.
- **Cada cifra del censo lleva lo que se sabe de ella.** Los márgenes estaban en las notas, en la ficha de las bacterias, en una parada del recorrido y en la línea de los contornos, y no junto a las cifras grandes. Ahora «± 2 %» y «± 25 %» van con la suya, en el dibujo y en la lectura: son los que da el estudio. Lo que el estudio da sin margen (46 kg de células, 200 g de bacterias, 24 kg que no son células, lo que hay de cada parte) dice «unos», y al lado, donde cabe, va lo que da otra cuenta, la de Hatton y otros (2023): 36 billones, 7 con núcleo y 45 kg. No se ha puesto ningún margen que no esté en su fuente. Las fichas a las que les faltaba, ya lo llevan (plaquetas, linfocitos, grasa y forro del intestino; el hígado, sus dos ritmos); la del músculo dice que el suyo lo pone la exposición, y en la sala 2 cada una da el intervalo de las que siguen ahí. La otra cuenta no va en la lectura: costaba un renglón y, en algunos móviles, el dibujo se quedaba sin «1,3 por cada célula tuya».
- **Donde todos los estudios dan lo mismo, se dice.** Pesando, en nueve momentos de los últimos dieciséis días la cifra corta y la larga redondean igual, y la lectura y el dibujo decían «entre 83 y 83, según los estudios». Era así desde el principio y se vio al comprobar lo publicado, ese mismo día. Ahora dice «lo mismo para todos los estudios», y el intervalo sale en los dos sitios de la misma función (`margenes`). La frase se eligió por lo que ocupa, casi lo mismo que la otra: con una más corta, al arrastrar el tiempo el pie subía y bajaba un renglón en cuatro pantallas de tamaño corriente. En las dos más bajas («Límites conocidos») todavía lo hace, porque ahí antes no salía nada.
- **Las fechas: la elegida se ve, y las apagadas dicen por qué.** La elegida llevaba un contorno cian y casi el mismo fondo que las demás (1,26:1). Ahora va rellena (12,7:1), como los años en Cuánto margen tiene una encuesta. Las que no se pueden pulsar tenían la misma letra y el mismo contorno que las otras. Ahora van a trazos y con la letra más oscura, que se sigue leyendo (5,7:1), y junto a la edad se lee el motivo: «Se puede mirar hasta hace 20 años: antes aún crecías». Es también el rótulo de cada fecha apagada y la descripción de los dos mandos. Lo que sí se puede pulsar se ve mejor: la letra pasa de 7,8:1 a 12,4:1, y el contorno, de 1,3:1 a 3,8:1.
- **El botón ▶ dice qué hace, donde no le quita sitio al dibujo.** «hasta hoy» y, en marcha, «parar», de 761 a 1 049 px de ancho y desde 1 190. Entre medias, el rótulo partía la fila de las fechas y le costaba 43 px al dibujo; en el móvil se lo quitaría al mando. El nombre entero, «Dejar pasar el tiempo hasta hoy», lo ha tenido siempre.
- **La pista, solo en la escena de partida.** Volvía al recargar con «pesar» ya puesto, que es lo que pide, y con cualquier enlace, también el del otro idioma, se veía medio segundo. Ahora solo sale si lo que se ve es la escena de siempre, y al irse no deja su texto en la página. Desde el cierre del barrido, ese mismo día, se va con cualquier cambio: si lo que cambiaba la escena era un enlace, con la página abierta, seguía puesta.
- **Ningún móvil con la lectura en blanco.** Tumbado, a 568 × 320, la primera escena se quedaba sin ninguna frase, y en inglés pasaba con «hoy» en tres tamaños. La versión breve puede ser ahora más de una, de la más larga a la más corta, y en doce tamaños de móvil, de 320 × 480 a 740 × 360, no queda ninguna en blanco. En los dos más bajos, sí («Límites conocidos»).
- **La tipografía que llega tarde.** Un peso de letra que solo usa el dibujo se pide al escribir con él y llega cuando ya está pintado. Ahora, cuando llega (`loadingdone`), se vuelve a medir y a pintar. Aquí no se ha visto ninguna diferencia en los doce casos mirados; va por lo mismo que en las demás, donde sí se veía.
- **Oída con un lector de pantalla de verdad**, Orca 46.1, el de Linux, con Chromium y en español, la publicada y la nueva (cómo se hace, en la decisión 62 de `primos/primos-NOTAS.md`). La publicada hablaba sola al abrirse, decía dos veces la edad al moverla y al cerrar el recorrido no decía nada. La nueva calla al abrirse y con una dirección que no existe, y cada cambio lo dice una vez y entero. Al recorrerla con las flechas se encuentra la lectura, detrás el párrafo escondido, de una vez, y al final la región, vacía. La cartela del recorrido se sigue oyendo a trozos: está hecha como en las demás, y aquí no se ha tocado.
- **El inglés**, releído entero y solo: cambian 107 de sus 342 textos. Lo que se cuenta y lo que se pesa se dice *by number* y *by weight* (era *if counted* e *if weighed*), y *By weight, 50 in every 100 kilos of your cells were already there 7 years ago* donde ponía *Of every 100 kilos of your cells, 50 are cells that were already there*. *Including about 46 kg of cells*, *stomach and intestines*, *other people*, *only cells with a nucleus*, *not made of cells*, *no human data*, *how many of each are left*, *how far back* y *go to a point in time*. Y fuera de la lista del informe: *about* donde ponía *some*, *calculation* donde ponía *sum*, y *date from childhood*.
- **Lo que no se cambió.** Las pestañas y «pesar» ya respondían en 44 px, de 22,75 por encima del centro a 21,75 por debajo, con el ratón y con el dedo, en siete tamaños; el informe midió justo en ese borde. Y dos frases que cita no están en la página: la pista decía «es el mismo cuerpo y no se parece en nada», y la cifra de la sala 1 son 30 billones; los 36 son los de la otra cuenta, y solo salían en una nota y en una ficha.

Cómo se probó todo esto, en «Pruebas hechas».

### La misma dirección, lo mismo que en una visita nueva (29 de diciembre de 2026)

Ese día se compararon las diecinueve exposiciones que había con ellas mismas: cada escena, tras llegar a ella por varios caminos, contra la misma recién abierta. El autor dio el sí a arreglar lo que salió; cómo se arregla cada cosa lo eligió quien lo hizo. Aquí salió una.

- **La interfaz se afloja al soltar el mando.** Cuando al dibujo le falta sitio, la interfaz se aprieta por pasos, y mientras se mueve un mando no se afloja, para que no baile bajo el dedo. Pero tampoco se aflojaba después: en un móvil de 390 × 664, tras quitar y volver a poner «solo las que tienen núcleo» pesando (`#censo&modo=pesar&nucleo=1`), la lectura se quedaba en 54 px en vez de 72, y dos de sus frases pasaban al texto que solo encuentra quien no ve la pantalla. Girar el móvil lo arreglaba. Ahora se mide de cero al soltar el mando (el dedo, el ratón o una tecla que se repite), al parar el tiempo (o al acabar él) y con cada cambio que no es un arrastre: una opción, un interruptor, un paso con las flechas (`medirDeCero`). Con el mando cogido o el tiempo corriendo sigue sin aflojarse. El arreglo nació aquí y en la otra en la que se vio (Por qué el cielo es azul), y ese mismo día pasó a la base, para las diecisiete que se aprietan (`base/base-apriete.js`; ver «Apretar y aflojar», en el README). De paso cuentan también como algo en la mano el segundo dedo y la rueda.
- **Lo que cuesta.** Con las flechas, dos pasos vecinos de un mando pueden verse con distinto apriete, que es como se ve cada uno recién abierto; antes, el segundo heredaba el del primero.
- **Comprobado** en un móvil de 390 × 664, en la página publicada y en la nueva: tras quitar y poner el interruptor queda como en una visita nueva, y con el tiempo corriendo no se afloja ni una vez. Una prueba propia más, «la interfaz no se queda apretada» (son doce), que falla sin el arreglo: pone a mano el paso más fuerte del apriete y mira que se va con una opción y al soltar un mando, y no antes.

### Cambios respecto al plan

- **El músculo dura menos.** El plan le daba una vida de 18 000 días, que equivale a 20,9 años de edad media en las dos personas medidas. El estudio dice 15,1. Con eso, por peso quedan menos células: hace 7 años, de 41 a 63 y no de 49 a 77; hace 10, de 32 a 58 y no de 42 a 72; hace 20, de 16 a 44 y no de 29 a 59.
- **Los glóbulos rojos varían más de una persona a otra.** De 85 a 127 días. A los 80 días quedan de 13 a 36 de cada 100 células, y no de 29 a 34.
- **Lo que nadie ha medido sale del margen.** En el plan iba sumado a la cifra alta.
- **Cada duración, la de su estudio de origen.** El plan usaba la tabla de Sender y Milo (2021), que no tiene licencia abierta.
- **Los pesos salen de la hoja de Sender, Fuchs y Milo (2016)**, que sí la tiene, órgano a órgano.
- **Las bacterias llevan dos contornos** para su margen del 25 %. En el plan era una idea suelta.
- **Hoy, la cifra es la de las células nuevas del día.** «100 de cada 100» no decía nada.
- **La infancia enseña cómo se sabe.** El plan lo dejaba para una ficha.
- **El origen de la frase de los siete años**, decisión 17.

## Zona de los controles

Todo lo que se pulsa responde en 44 × 44 px, con el ratón y con el dedo, sin dibujarse más grande: lo que falta lo pone un `::after` transparente (el de `base/base-controles.css`; el de los pedazos de la barra, el suyo), y las filas se separan lo justo para que dos zonas no se pisen. Las casillas de los mandos (`input[type=range]`) miden 44 px de alto. La tira de las partes se desplaza, y un contenedor que se desplaza recorta lo que sale de él: por eso lleva por dentro el margen que sus zonas necesitan. Al dibujo le cuesta entre 0 y 13 px de alto en un móvil de 390 × 664. Donde el rótulo de un mando no cabe se esconde recortándolo y no con `display:none`: así sigue siendo su nombre para un lector de pantalla.

Medido por toda la anchura y todo el alto de cada control, en 24 tamaños de 320 × 480 a 1897 × 942, con ratón o con dedo, con el aviso de idioma y sin él, en las dos salas, la infancia, el recorrido, las notas, la ayuda y las fichas. Excepciones:

- **La lista de las partes en las ventanas anchas, con ratón: 28 px por renglón.** A 44, los diecisiete pedirían 750 px, y en un portátil no cabrían sin desplazarla. Con el dedo, los renglones sí miden 44. En la otra dirección ocupan toda la columna. Desde el 27 de diciembre de 2026 las pruebas miden los 44 px también en el ordenador, y esta excepción va declarada en su ficha (`conRaton`, en `cuerpo-pruebas.js`), con el mínimo que se admite.
- Donde un control asoma a medias al borde de algo que se desplaza (la tira, una ficha larga), responde solo en lo que se ve.

## Qué está contrastado y qué no

| Cifra o hecho | Fuente | Dónde se ha leído |
|---|---|---|
| El censo, los pesos, las bacterias, los otros cuerpos, de dónde salía el diez a uno | Sender, Fuchs y Milo, *PLOS Biology* 14, e1002533 (2016), [10.1371/journal.pbio.1002533](https://doi.org/10.1371/journal.pbio.1002533) | El artículo, con su hoja de cálculo S1 Data. Las filas están tecleadas otra vez en la comprobación |
| Otra cuenta: 36, 28 y 17 billones; las del hombre, 7 con núcleo y 45 kg | Hatton y otros, *PNAS* 120, e2303077120 (2023), [10.1073/pnas.2303077120](https://doi.org/10.1073/pnas.2303077120) | El artículo, que para esos totales no da margen |
| Glóbulos rojos: 106 ± 21 días (dos desviaciones), nueve personas | Khera y otros, *American Journal of Hematology* 90, 50 (2015) | El manuscrito |
| Dentro de una persona, de 70 a 140 días | Franco, *Transfusion Medicine and Hemotherapy* 39, 302 (2012), que cita a Cohen y otros, *Blood* (2008) | El de Franco; el de Cohen, no |
| Plaquetas: 224 ± 23 horas, 28 voluntarios, casi en línea recta | Wessels y otros, *European Journal of Nuclear Medicine* 10, 522 (1985) | El resumen |
| Médula: 6,60 ± 0,03 días | Dancey y otros, *Journal of Clinical Investigation* 58, 705 (1976) | El artículo: ocho voluntarios de más de 50 años |
| Vasos del corazón: se cambian en unos seis años | Bergmann y otros, *Cell* 161, 1566 (2015), [10.1016/j.cell.2015.05.026](https://doi.org/10.1016/j.cell.2015.05.026) | El resumen, que dice más de un 15 % al año, y la nota de prensa de su instituto, de donde salen los seis años |
| Linfocitos T: 484 días, de 311 a 1 245, cinco hombres | Vrisekoop y otros (2008), recalculado por De Boer y Perelson, *Journal of Theoretical Biology* 327, 45 (2013), [10.1016/j.jtbi.2012.12.025](https://doi.org/10.1016/j.jtbi.2012.12.025) | El segundo; el primero, no. Son los T CD4 |
| Linfocitos B: 1,9 ± 1,0 % al día | Macallan y otros, *Blood* 105, 3633 (2005) | La ficha de BioNumbers, que cita su página |
| Cinco de cada ocho linfocitos son T | Sender y otros, *PNAS* 120, e2308511120 (2023), [10.1073/pnas.2308511120](https://doi.org/10.1073/pnas.2308511120) | El artículo: un 60 % T y un tercio B; los demás no se cuentan |
| Hígado: menos de 3 años de media; 77 y 11 % al año según los juegos de cromosomas; 34 personas de 20 a 84 años | Heinke y otros, *Cell Systems* 13, 499 (2022), [10.1016/j.cels.2022.05.001](https://doi.org/10.1016/j.cels.2022.05.001) | El borrador previo y el resumen de lo publicado |
| Epidermis: 39 días, con la capa muerta | Weinstein y otros, *Journal of Investigative Dermatology* 82, 623 (1984) | El resumen |
| Neuronas de la corteza | Bhardwaj y otros, *PNAS* 103, 12564 (2006), [10.1073/pnas.0605177103](https://doi.org/10.1073/pnas.0605177103) | El manuscrito, con su tabla. En las dos personas nacidas después de las pruebas nucleares, −0,3 ± 0,2 años (cinco medidas); en las cinco nacidas antes, sin rastro de ellas |
| Neuronas del cerebelo, músculo (15,1 años) y pared del intestino (15,9) | Spalding y otros, *Cell* 122, 133 (2005), [10.1016/j.cell.2005.04.028](https://doi.org/10.1016/j.cell.2005.04.028) | El manuscrito. La pared supone que el forro, el 42 % de las células, es de ayer mismo |
| Glía: 2,5 % al año en la corteza y 0,32 % (una de cada 300) en la sustancia blanca | Yeung y otros, *Cell* 159, 766 (2014) | La tesis de su primera autora (Karolinska, 2017), que lo resume |
| Grasa: 8,35 ± 6,6 % al año, sin que cuente el peso | Spalding y otros, *Nature* 453, 783 (2008), [10.1038/nature06902](https://doi.org/10.1038/nature06902) | El manuscrito, con 35 personas. El margen es la desviación media entre ellas |
| La célula de grasa, 9,5 años; la grasa que guarda, 1,6 | Arner y otros, *Nature* 478, 110 (2011), [10.1038/nature10426](https://doi.org/10.1038/nature10426) | El artículo |
| Forro del intestino: 3,48 ± 1,55 días, 265 personas | Darwich y otros, *Drug Metabolism and Disposition* 42, 2016 (2014), [10.1124/dmd.114.058404](https://doi.org/10.1124/dmd.114.058404) | El resumen |
| Corazón: alrededor de un 0,5 % al año en toda la vida adulta y casi un 40 % en una vida entera | Derks y otros, *Circulation* (2024), [PMC11748904](https://pmc.ncbi.nlm.nih.gov/articles/PMC11748904), que resume a Bergmann y otros, *Science* 324, 98 (2009), [10.1126/science.1164680](https://doi.org/10.1126/science.1164680), y *Cell* 161, 1566 (2015) | El artículo: las dos cifras están en su introducción, y el 0,55 % para corazones sanos, en sus resultados. El de 2009 daba un 1 % a los 25 años, un 0,45 % a los 75 y, a los 50, el 55 % de nacer |
| Centro del cristalino, 13 personas | Lynnerup y otros, *PLOS ONE* 3, e1529 (2008), [10.1371/journal.pone.0001529](https://doi.org/10.1371/journal.pone.0001529) | El artículo. El año y medio es el margen medio, al 95 %, sin contar a la persona nacida en 1922; el centro se forma «casi por entero» en torno al nacimiento |
| Esmalte: 33 dientes de 24 personas, 1,6 ± 1,3 años | Spalding y otros, *Nature* 437, 333 (2005), [10.1038/437333a](https://doi.org/10.1038/437333a) | El manuscrito |
| Tendón y músculo de la misma mujer; 28 tendones | Heinemeier y otros, *FASEB Journal* 27, 2074 (2013), [10.1096/fj.12-225599](https://doi.org/10.1096/fj.12-225599) | El artículo, con su tabla |
| Huesos | Hall, Forbes y Szpak, *American Journal of Biological Anthropology* 189, e70199 (2026), [10.1002/ajpa.70199](https://doi.org/10.1002/ajpa.70199) | El artículo, con sus tablas |
| Cartílago, en debate | Heinemeier y otros, *Science Translational Medicine* 8, 346ra90 (2016); Nadeau y Grootes, *Radiocarbon* 67, 1021 (2025), [10.1017/RDC.2025.10117](https://doi.org/10.1017/RDC.2025.10117) | Del primero, el resumen y la noticia de la AAAS; el segundo, el artículo: un solo hombre, nacido en 1944, un 9 % al año en la zona sana |
| Agua: 9,9 ± 3,0 % al día de los 18 a los 40 años | Yamada y otros, *Science* 378, 909 (2022), [10.1126/science.abm8668](https://doi.org/10.1126/science.abm8668) | El manuscrito |
| Neuronas del hipocampo: 700 al día, ninguna, quizá, o sí | Spalding y otros, *Cell* 153, 1219 (2013); Sorrells y otros, *Nature* 555, 377 (2018); Dumitru y otros, *Science* (2025), [10.1126/science.adu9575](https://doi.org/10.1126/science.adu9575); Disouky y otros, *Nature* (2026), [10.1038/s41586-026-10169-4](https://doi.org/10.1038/s41586-026-10169-4) | De los dos primeros, el manuscrito; del tercero, el resumen; del cuarto, las notas de los NIH y de Northwestern, no el artículo |
| El carbono 14 del aire | Graven y otros, *Geoscientific Model Development* 10, 4405 (2017), [10.5194/gmd-10-4405-2017](https://doi.org/10.5194/gmd-10-4405-2017) | Está en `co2-tablas.js`; sus NOTAS dicen cómo |
| Un cuerpo nuevo cada 80 a 100 días | *Scientific American*, abril de 2021 | Las dos frases que se usan |
| 330 000 millones de células al día | Sender y Milo, *Nature Medicine* 27, 45 (2021), [10.1038/s41591-020-01182-9](https://doi.org/10.1038/s41591-020-01182-9) | El artículo. Solo se citan cifras sueltas: no tiene licencia abierta |
| «A perfectly new body once in every seven years, or even less» | *Household Words*, 23 de diciembre de 1854, pág. 456 | La página, en la edición digital de la Universidad de Buckingham |
| De 7 a 10 años de media | CORDIS, 12 de agosto de 2005, que cita a Frisén | La noticia. No está en el artículo de 2005 |

**Lo que no cuadra, y queda dicho:**

- *Músculo y grasa: 71 o 75 %.* El texto de Sender, Fuchs y Milo dice que son el 75 % del peso de las células. Con su propia hoja y los 46 kg que calculan sale el 71,5. La exposición dice lo que sale de la hoja, que es lo que dibuja.
- *Bacterias por célula con núcleo.* El artículo dice «unas diez»; con sus cifras salen 11,4. La exposición dice 11.
- *Las células nuevas del día.* La página calcula 362 000 millones, sin plaquetas; Sender y Milo dan 330 000 ± 20 000. Cada una usa sus duraciones. La primera es la que enseña la sala, y la segunda solo sale en la nota de los 80 días, que es suya.
- *El corazón en toda una vida.* Decisión 14.
- *El margen del censo.* Sus autores le ponen un 2 %, y avisan de que puede quedarse corto: lo dominan los glóbulos rojos, que están muy bien contados, y no recoge lo que falte por contar. La cuenta de Hatton y otros (2023) sale un 20 % más alta. La nota del censo dice las tres cosas, y el dibujo pone juntos el 2 % y la otra cuenta. En las que tienen núcleo es más del doble (7 billones frente a 3,3), y sus autores avisan de que los glóbulos blancos les salen varias veces por encima de otras cuentas. En peso casi coinciden, 45 y 46 kg.
- *Los linfocitos.* La página cuenta 460 000 millones, los del censo de 2016. El mismo grupo calculó después 760 000 millones, entre 400 000 y 1,2 billones (Sender y otros, 2023, el estudio del que aquí sale cuántos son T), y Hatton y otros (2023), unos 2 billones. Se queda la del censo para que las partes sumen su total. En el dibujo cambiaría poco: serían 30 granos más, o unos 150, de 2 967.
- *La vida de los glóbulos rojos.* Entre personas, la de Khera (106 días de media); lo que cambia dentro de una, de Franco, que habla de alguien con 115. Lo segundo se aplica a lo primero como un 15 %.
- *El hígado.* «Menos de tres años» es una edad media, y se toma por su límite: un tercio al año. La corta y la larga son las de las dos clases de células, como si todas fueran de una o de otra.

**Conocimiento general, sin una fuente propia:** qué hace cada parte del cuerpo, que los glóbulos rojos pierden el núcleo en la médula, que cada fibra del músculo tiene cientos de núcleos, que el cristalino crece por capas y que los óvulos se forman antes de nacer (el texto dice «los manuales dicen»).

## De dónde salen los datos y sus condiciones

- **El censo** es de Sender, Fuchs y Milo (2016), CC BY 4.0. De su hoja se han reunido varias filas en cada parte: los vasos son su endotelio y el de los pulmones; el hígado, solo los hepatocitos; los pulmones, sus demás células; el corazón, su músculo y su tejido conjuntivo; el estómago y el intestino, los enterocitos, con el peso de los dos órganos. «Otras células» es lo que falta hasta el total de la hoja (29,668 billones) y hasta los 46 kg del artículo. El peso de la dermis se calcula con el volumen de una de sus células (2 300 µm³) y 1,1 g/cm³.
- **Los huesos** son de Hall, Forbes y Szpak (2026), CC BY 4.0.
- **La curva del carbono 14** es la de Graven y otros (2017), CC BY 4.0, y no se copia: se lee de `co2/co2-tablas.js` al ensamblar.
- **Lo demás** son cifras sueltas, citadas en su ficha con su estudio. De Hatton y otros (2023) entran cinco; su base de datos no se puede reutilizar y no se ha usado.

## Límites conocidos

- **No se ha probado en dispositivos reales, ni en Firefox ni en Safari.** Solo en Chromium sin cabeza, con ratón, teclado y dedos emulados. Con un lector de pantalla, solo con Orca, en Linux y en español: faltan NVDA, JAWS, VoiceOver y TalkBack.
- **El censo es de un hombre de 70 kg.** De una mujer solo hay el recuento, sin los pesos por partes. Los textos lo dicen.
- **El cuerpo a peso cuelga del músculo**, que es el dato más flojo (decisión 13).
- **Los vasos solo se han medido en el corazón.** La cuenta central supone que en el resto del cuerpo van igual; la larga, que no se cambian nunca. Es lo que más separa las dos cifras al contar.
- **De la médula solo se ha medido el plazo de los neutrófilos**, y se aplica a todas sus células. Las células madre de la sangre, que duran mucho más, son una parte mínima y no se separan.
- **De la glía solo se ha fechado una clase**, los oligodendrocitos.
- **Los linfocitos son un promedio de clases muy distintas.** Hay células de memoria y plasmáticas que duran décadas.
- **Con el modelo, una persona de 70 años y una de 30 se renuevan igual.**
- **«Un par de años» para las proteínas del músculo** sale de cuatro muestras del estudio del tendón, y es lo que se ha renovado, no cuánto dura cada proteína.
- **En una pantalla de 320 × 480 con el recorrido abierto** al dibujo le quedan 153 px. Los cuerpos se reconocen; los granos, no.
- **En un móvil tumbado de 480 × 320 o de 533 × 320 la lectura se queda en blanco en muchas escenas**: no le cabe ni la versión breve. En el primero, en cuatro de cada diez en español y en nueve de cada diez en inglés. Lo que diría está en el dibujo y, escondido, en `#lec-mas`.
- **Lo que da otra cuenta no cabe en el dibujo en todas partes.** Falta, por ejemplo, a 320 × 568 al contar y en varias pantallas tumbadas. Está siempre en `#lec-mas`; a la vista, la de las células está además en la nota del censo.

## Cómo ampliar

- **Una duración mejor.** Se cambia `v` en su parte, con el estudio en la cabecera de la tabla, y se teclea otra vez en `M` y en su función, en `cuerpo-check.js`. La comprobación dice qué textos han dejado de cuadrar. La primera que hay que vigilar es la del músculo.
- **Una parte que hoy nadie ha medido.** Al ponerle `v`, sus granos dejan de ir huecos solos. Cambian el margen, lo que queda sin medir y los textos que lo dicen.
- **Otra parte del censo.** Una entrada en `PARTES`, con lo suyo restado de «otras», su sitio en `reparte` (`cuerpo-partes.js`), su nivel en `CERTEZA` y su ficha. La suma tiene que seguir dando 29,668 y 46.
- **Otra parada.** `RECORRIDO` y sus textos en `pasos`; si dice una cifra, su cuenta en `DEBE`, en la comprobación.
- **Otro idioma.** Un `cuerpo-textos.<idioma>.js` con las mismas claves; la comprobación exige las mismas cifras.

## Pruebas hechas

Las de la primera versión, el 22 y el 23 de diciembre de 2026, en Chromium sin cabeza, con las tipografías reales servidas en local. Las de la revisión del 27, al final.

- `node cuerpo/cuerpo-check.js`, sin problemas: las cuentas del modelo contra las mismas hechas de otra manera (integrales y simulaciones a trozos), el censo y las duraciones contra sus fuentes, tecleadas otra vez, los granos uno a uno, la prueba del carbono 14 contra la curva, los datos, la plantilla, los enlaces y los textos, con cada cifra vuelta a calcular o a teclear y la misma en los dos idiomas (369 textos).
- **La comprobación, comprobada.** 115 errores metidos a propósito, uno a uno, en los datos, las cuentas, los textos, la plantilla y el ensamblado. Los que se le escapan no cambian nada de lo que se ve o se dice.
- **Barrido.** 2 496 pantallas, en los dos idiomas, de 320 × 480 a 2 560 × 1 300, con todas las paradas del recorrido, y otras tantas con el aviso de idioma puesto: ningún rótulo pisado, cortado ni fuera de la pantalla, y ningún error de consola.
- **Manejo.** Teclado (140 comprobaciones), ratón (102, con las 83 fichas abiertas desde el dibujo y la lista), dedo con radio (40), recorrido, enlaces de ida y vuelta, el tiempo que pasa solo y movimiento reducido, en los dos idiomas.
- **Fluidez**, sin tarjeta gráfica: a 1366 × 768, 5 ms por fotograma de mediana mientras se mueve el tiempo y 8 mientras pasa la raya de contar a pesar; en un móvil con densidad 3, 5 y 14; a 2 560 × 1 440, 10. Quieta, no pinta.
- **El sitio entero**, ensamblado como en el despliegue y recorrido de la portada a la exposición, a la nota, a las dos vecinas y vuelta.

Las de la revisión de diseño, del 27 de diciembre de 2026, igual:

- **Los diez puntos del informe**, uno a uno, en la página publicada y en la nueva.
- **Once pruebas propias** (`cuerpo-pruebas.js`), que desde ahora pasa GitHub en cada PR: lo que se oye; lo que se encuentra sin ver la pantalla; la lectura, en las 166 escenas de tres móviles pequeños; la dirección, el historial y la memoria; el recorrido, cerrado de ocho maneras; «solo las que tienen núcleo»; el margen junto a cada cifra del censo y, en la sala 2, en los 79 momentos que lo llevan, contando y pesando, contra el que sale de las cuentas; las fechas; el botón ▶, y la pista. La página publicada no pasa ninguna.
- **Las pruebas, probadas.** La página, estropeada a propósito de 107 maneras, una cada vez, y las fuentes, de 33. Las que al principio pasaron limpias dijeron qué faltaba por mirar. La única que se les escapa a las pruebas, callar los contornos en el párrafo escondido, la ve la comprobación, porque deja una frase sin usar.
- **Barrido.** 2 574 pantallas, en 39 tamaños y en los dos idiomas, con las doce paradas del recorrido: ningún rótulo pisado, cortado, fuera ni encima de un cuerpo, ningún control fuera de su sitio y ningún error de consola.
- **La lectura**, en las 166 escenas de catorce tamaños de móvil y en los dos idiomas: en doce no se queda ninguna en blanco.
- **Con Orca**, la publicada y la nueva, con las mismas órdenes, y las dos recorridas con las flechas.
- **Las pruebas del navegador que pasa GitHub**, en los dos idiomas, sin problemas; y la comprobación, con 453 textos. Las demás exposiciones no cambian: ensamblado el sitio entero con lo publicado y con esto, de los 175 archivos solo son distintas las dos páginas de esta.

Los guiones con que se hicieron no están en el repositorio.

## Ideas pendientes

- Una prueba en dispositivos reales, en Firefox y en Safari, y con otros lectores de pantalla.
- El cuerpo de una mujer, si aparece un censo a peso con sus partes.
- La materia, y no las células: cuánto dura el agua, el colágeno o el calcio, como tercera manera de preguntar lo mismo.
