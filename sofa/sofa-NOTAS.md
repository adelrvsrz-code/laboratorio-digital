# Sin moverte del sofá — notas de la exposición

Vigésima segunda exposición del laboratorio (prefijo `sofa-`). Sale de una idea del autor, del 30 de diciembre de 2026: estás tranquilo en el sofá, con la sensación de estar en reposo, pero rotas con la Tierra, te trasladas con ella, con la galaxia… El plan breve se le entregó ese día y lo aprobó en su tarjeta («Construir con este plan»: dos salas y el sofá con sus flechas; el camino recorrido, solo como contador).

- Español: `/sin-moverte-del-sofa/` · inglés: `/en/without-leaving-the-sofa/`
- Dos salas: **Respecto a qué** (`#flechas`) y **Por qué no lo notas** (`#noto`).
- Estado: v1, construida el 30 y el 31 de diciembre de 2026. Sin probar en dispositivos de verdad.

## La idea que organiza todo

Una velocidad lo es siempre respecto a algo. La exposición no da «la» velocidad a la que te mueves: da cinco, según con qué se compare, y enseña que no se suman como números.

- **Sala 1, Respecto a qué** (el elemento memorable). El sofá y sus flechas, puestas una a continuación de otra. Cinco referencias, de la más cercana a la más lejana: el suelo (0 km/h), el eje de la Tierra (1 277 km/h en Madrid), el Sol (unos 30 km/s), el centro de la galaxia (de 234 a 263 km/s, según la fecha) y el fondo de microondas (de 341 a 400). Lo que sorprende: la galaxia va a 562 km/s respecto al fondo y el Sol gira en ella a 247, pero las dos flechas forman 150 grados, y la suma no es 809 sino 370. Y con la órbita de la Tierra, tu cifra cambia con la fecha: respecto al fondo vas más deprisa en diciembre y respecto a la galaxia, en junio.
- **Sala 2, Por qué no lo notas**. Lo que se nota no es la velocidad sino que cambie. Una regla compara con tu peso lo que tira de ti cada movimiento: el giro (0,20 % en Madrid), el tirón del Sol (0,06 %, pero la Tierra cae contigo y solo queda la marea, 19 millones de veces menos que tu peso) y el de la galaxia, que Gaia ha medido (unos 42 000 millones de veces menos). Un mando acorta el día: con una vuelta cada 1 h 24 min, en el ecuador no pesarías nada.

## Archivos

| Archivo | Qué es |
|---|---|
| `sofa-data.js` | Lo que la exposición elige enseñar, cada dato con su fuente: la Tierra, la órbita, la matriz galáctica, las flechas grandes, lo que mide Gaia, las vueltas del mando, las referencias, los niveles de certeza, las notas y el recorrido. Sin texto |
| `sofa-fis.js` | Las cuentas (`SOFA`): el giro y lo que quita al peso, la órbita día a día, el paso a coordenadas galácticas, las flechas y su suma, los extremos del año, el plano del dibujo, el tirón y la marea del Sol. Sin DOM |
| `sofa-partes.js` | Módulo de Node: lo que se lee de otras exposiciones al ensamblar (`VECINAS`: los 29 lugares de «La misma Luna») |
| `sofa-textos.es.js`, `sofa-textos.en.js` | Todo lo que se lee, con las mismas claves y las mismas cifras |
| `sofa-app.js` | La lógica: estado, medida, disposición, dibujo de las dos salas, arrastre, lectura, recorrido y enlace. Lo que va entre `/* <cuentas> */` y `/* <enlace> */` lo ejecuta la comprobación sin documento |
| `sofa-styles.css`, `sofa-template.html`, `sofa-build.js` | Estilos, esqueleto y ensamblado (un HTML por idioma) |
| `sofa-check.js` | Comprobaciones sin navegador |
| `sofa-pruebas.js` | La ficha de las pruebas en el navegador, con diez propias |

## Las cuentas

- **El giro.** La distancia al eje, con el elipsoide WGS 84, por la velocidad angular: 465,10 m/s en el ecuador (1 674 km/h) y 354,59 en Madrid (1 277). La vuelta es la sidérea, 86 164,10 s (23 h 56 min 4 s). En un polo, cero justo (la función lo devuelve sin pasar por el coseno de 90 grados, que no lo da).
- **La órbita.** La velocidad de la Tierra cada día de 2027, de los elementos medios del centro de masas de la Tierra y la Luna (los de Standish para 1800-2050), resolviendo la ecuación de Kepler: de 29,29 km/s (5 de julio) a 30,29 (4 de enero). Se lleva al ecuador celeste con la oblicuidad y de ahí a la galaxia con la matriz de las coordenadas galácticas.
- **Las flechas grandes.** La del Sol respecto al fondo es el dipolo de Planck (369,82 km/s hacia l = 264,021°, b = 48,253°). La del Sol en la galaxia es (U, V, W) = (11,1; 247; 7,25). La de la galaxia respecto al fondo es la resta: 561,70 km/s hacia l = 265,73°, b = 28,58°. Entre las dos hay 149,70°: del giro del Sol, 213,57 km/s van en contra y 124,79 de través.
- **Tu velocidad** respecto a una referencia es el módulo de la suma de sus flechas ese día. Respecto al fondo, de 341,10 (13 de junio) a 399,54 (14 de diciembre); respecto a la galaxia, de 234,01 (4 de diciembre) a 263,01 (2 de junio).
- **Lo que quita el giro.** La aceleración hacia el eje por el coseno de la latitud, entre el peso que habría sin giro (la gravedad normal de Somigliana más lo que el giro de hoy le quita): 0,3456 % en el ecuador y 0,2004 % en Madrid. Con otra vuelta, la misma cuenta con la Tierra de hoy: es un modelo. No se pesa en el ecuador con una vuelta de 2π·√(a / (gₑ + ω²a)) = 5 065,2 s.
- **El Sol y la galaxia.** El tirón del Sol, GM/a² = 5,930 mm/s² (0,06 % del peso). Su marea, 2·GM·R/a³ = 5,06 × 10⁻⁷ m/s²: 1 parte de cada 19 millones. La galaxia, lo que mide Gaia: 7,33 km/s cada millón de años, 2,32 × 10⁻¹⁰ m/s², 1 parte de cada 42 000 millones (de 39 000 a 45 000 con su margen).

## Decisiones y motivos

Del plan que aprobó el autor: el nombre, el prefijo, las dos salas, las cinco referencias, el sofá con sus flechas como protagonista, el camino recorrido como contador, y que el giro del Sol sea el de Reid (2019). Las demás las tomé yo al construir; no están confirmadas y van dichas también en el PR.

1. **El mando es la fecha, no la hora.** La cifra respecto al Sol, la galaxia y el fondo es la de la Tierra entera ese día. Tu giro le pondría o le quitaría hasta 0,47 km/s según la hora, y hacia dónde apunta esa flecha depende de la hora y del lugar: la página lo dice (nota «La página no sabe qué hora es») y dibuja la flecha del giro en una dirección fija, con su tamaño verdadero. Meter la hora pedía otro mando para un efecto que no se ve en las cifras.
2. **Un día del mando es ese día de 2027**, que no es bisiesto: 365 casillas. En otro año la Tierra pasa por el mismo sitio hasta tres cuartos de día antes o después, y la flecha de la órbita cambia en menos de 0,4 km/s (la comprobación lo acota: 0,76 días de órbita a 30,29 km/s). La nota de la órbita lo dice.
3. **Sin fecha en la dirección, hoy.** `#flechas` abre el día en que se mira; al mover la fecha, la dirección la lleva (`&dia=153`). Los enlaces del sitio y del recorrido la llevan siempre. Un enlace sin fecha no enseña lo mismo otro día: es lo que se quiere de «hoy», y la ficha de las pruebas lo declara (`hoy: true`).
4. **Respecto al fondo, «unos».** El Sol va a 369,82 ± 0,11, medido; tu cifra le suma la órbita de un año modelo y no cuenta el giro ni la hora. Se da en km/s enteros y con «unos», con nivel de cálculo. No se le inventa un margen.
5. **Respecto a la galaxia, «con un margen de 4»**: el del giro del Sol, que es casi todo. La flecha de la galaxia respecto al fondo hereda el mismo: al mover V entre 243 y 251, sale de 558,2 a 565,2. Es una cota por arriba (3,5), redondeada al entero.
6. **U y W, los de Schönrich y otros (2010)**: 11,1 y 7,25 km/s. Reid da el giro entero (V); las otras dos componentes del Sol son las de su movimiento respecto a sus vecinas, y Reid parte de esas mismas. Pesan poco: sin ellas el giro del Sol sería 247,00 y no 247,36.
7. **562 y no 565.** La tabla de Planck da 565 ± 5 para la galaxia, con otro giro del Sol (McMillan 2011). Con sus datos, esta misma cuenta da 565,5: el método es el mismo y cambia el dato de partida. Se enseña la de Reid y la nota «La flecha de la galaxia» da las dos.
8. **«Unos 214 en contra y unos 125 de través».** Las dos componentes del giro del Sol respecto a la flecha de la galaxia, redondeadas cada una: con Pitágoras dan 248 y no 247, y por eso llevan «unos».
9. **El dibujo es un plano.** Las flechas apuntan en tres dimensiones. Con el fondo o la galaxia se dibuja el plano que contiene las dos mayores, donde están a escala; la de la órbita se proyecta en él, y la suma se hace con las tres dimensiones. Con el Sol, el plano de la órbita. La nota «Cómo se dibujan las flechas» lo dice.
10. **La lupa.** Una flecha de menos de 26 px se enseña en una lupa, con su aumento escrito. Una lupa que no llegaría a doblar el tamaño no se pone. La escala no depende de la fecha (usa la órbita mayor del año): al mover el mando, el dibujo no cambia de tamaño.
11. **En un hueco pequeño, las cifras de las flechas van en una lista**, al lado o debajo, donde el dibujo quede mayor. Cada renglón lleva su nivel. En el ordenador van junto a cada flecha.
12. **Los lugares, los 29 de «La misma Luna»**, leídos de sus archivos al ensamblar, más el ecuador y un polo, que son los dos extremos del giro. Se eligen en una lista del sistema.
13. **Con el suelo o el eje, la fecha se apaga** y dice por qué (título y descripción): no cambia nada. Arrastrar el dibujo y las flechas del teclado tampoco la mueven.
14. **En el móvil de pie, los días señalados y el lugar se turnan** en el tercer renglón de la primera sala: los días donde la fecha cuenta (Sol, galaxia, fondo) y el lugar donde no (suelo, eje). No caben los dos. Con el Sol, la galaxia o el fondo, el lugar solo cambia la flecha del giro, y se elige en la segunda sala o al pasar por el eje. Los dos renglones miden lo mismo: 1 px de diferencia bastaba para que la interfaz apretara un paso y los mandos saltaran 16 px.
15. **El contador** da lo recorrido respecto a la referencia elegida desde que se abrió la página, con la cifra que se lee. A quien pide menos movimiento, lo de un minuto.
16. **La regla de la segunda sala es logarítmica**, de todo el peso a una parte de cada billón, con una marca cada mil veces. La galaxia lleva su margen dibujado. En el móvil más estrecho su rótulo va en dos renglones, sin separar un número de lo suyo.
17. **El mando de la vuelta tiene 15 casillas**: la de verdad (23 h 56 min), trece redondas de 20 h a 1 h 30 min y la que deja sin peso en el ecuador, que da su valor justo (1 h 24 min). No hay casillas más allá: uno saldría despedido, y ese modelo ya no dice nada.
18. **Los porcentajes del giro** llevan dos cifras y nunca dicen lo que no es: «100 %» solo en la casilla justa y en el ecuador, y «0 %» solo en un polo, donde es cero exacto.
19. **Sin signos que las tipografías no traen.** Instrument Sans no trae «±», «″», «≈», «²» ni «µ»: los márgenes se escriben («con un margen de 4», *give or take 4*) y los ángulos, en «segundos de arco».
20. **La nota del sitio** es «¿A qué velocidad te mueves sentado en el sofá?», con una figura de las dos flechas como números y como flechas. **En la portada**, la frase no lleva cifras y la imagen es el triángulo del 14 de diciembre.
21. **Un cambio en la base**: la comprobación de los nombres de las salas (`base-check.js`) partía «don’t» en dos palabras, y la página lo lee como «dont». Ahora la comprobación lo escribe como la página.

## Qué está contrastado y qué no

**Leído en su fuente** (30 de diciembre de 2026):
- WGS 84 (hoja de parámetros de la NGA): a, 1/f y ω. Hoja de datos de la Tierra de la NASA: 9,780 y 9,832 m/s², 29,78, 30,29 y 29,29 km/s, 23,9345 h.
- Planck 2018 I (A&A 641, A1, 2020; arXiv:1807.06205), tabla 3: el dipolo y las velocidades que saca de él.
- Reid y otros 2019 (ApJ 885, 131; arXiv:1910.03357): 247 ± 4 km/s, 8,15 ± 0,15 kpc, 147 regiones.
- Reid y Brunthaler 2020 (arXiv:2001.04386): 6,411 ± 0,008 milésimas de segundo de arco al año.
- Klioner y otros 2021, Gaia EDR3 (A&A 649, A9; arXiv:2012.02036): 7,33 ± 0,51 km/s por millón de años.
- Los elementos de Standish y la matriz galáctica van tecleados y se cotejan con astropy: la velocidad de la Tierra en seis días de 2027 (se apartan 0,012 km/s como mucho), los extremos del año y la matriz. El programa, fuera del repositorio (`velocidades-plan/cuentas.py`); sus valores, en la comprobación.

**Leído solo el resumen**: Schönrich, Binney y Dehnen 2010 (U y W); Secrest y otros 2021 (el recuento de cuásares, 4,9 sigmas).

**Sin leer**: McMillan 2011 y Diaz y otros 2014 (los cita la tabla de Planck; de ella salen 565 ± 5 y 620 ± 15); el documento del WGS 84 con la gravedad normal (los 9,7803253359 y 9,8321849378 van de memoria: redondeados dan los de la NASA, y la comprobación lo exige); la constante de aberración de la UAI (los 20,5 segundos de arco salen de la cuenta, v/c con la velocidad media).

**De una fuente secundaria**: que James Bradley anunció la aberración en 1729 (biografía de MacTutor: la carta a Halley se leyó en la Royal Society en enero de 1729). Las revistas y los años de las fuentes de la nota del sitio van de memoria de los listados de arXiv.

## Límites conocidos

- La página no sabe la hora (decisión 1) ni el año (decisión 2).
- Los 0,35 km/s del giro son de Madrid al nivel del mar; la altura no cuenta.
- El movimiento de la Tierra alrededor del centro de masas que forma con la Luna (unos 12 m/s) y el del Sol alrededor del del Sistema Solar (otro tanto) no están: caben en el «unos».
- Si el dipolo del fondo es todo movimiento está en debate (nota «Si todo eso es movimiento»).
- La segunda sala es un modelo en cuanto se toca el mando: una Tierra rígida. La de verdad se achataría, y la gravedad cambiaría con ella.
- En el móvil de pie, con el Sol, la galaxia o el fondo, el lugar no se puede cambiar desde la primera sala (decisión 14).
- En inglés, en los móviles, la lectura se queda a veces en el titular: es lo que cabe entero.
- La imagen de la portada no lleva rótulos (la portada los quita de todas): queda el triángulo solo.

## Cómo ampliar

- **Otra referencia** (el Grupo Local, a 620 ± 15 km/s): una entrada en `REFS`, su flecha en `SOFA.cadena`, sus textos y su color. La dirección de esa flecha no está leída: haría falta la tabla entera de Planck.
- **La hora**: un segundo mando en la primera sala; la flecha del giro pasaría a tener dirección (`SOFA` ya lleva la matriz al ecuador celeste; falta el tiempo sidéreo del lugar).
- **Otro lugar**: se añade en «La misma Luna» y llega aquí solo.
- **Otra vuelta del mando**: una cifra en `VUELTAS`, en minutos; la comprobación exige que el enlace de cada casilla vuelva a ella.

## Pruebas hechas

- **`node sofa/sofa-check.js`**, sin problemas. La física, contra valores de astropy tecleados (seis días del año, los extremos con su día, la matriz galáctica, las tres flechas grandes y la validación con los datos de Planck); los datos, con sus niveles tecleados; los enlaces de cada día y de cada casilla, de ida y vuelta; los textos (mismas claves y mismas cifras en los dos idiomas, signos que las tipografías no traen, direcciones, ortografía británica); y, con las funciones de la propia página, las 34 720 escenas de los mandos en cada idioma (5 referencias por 31 lugares por 365 días donde la fecha cuenta, y 15 vueltas por 31 lugares), con el nivel, el margen y el «unos» de cada una y la regla de los porcentajes.
- **Las otras comprobaciones**, sin problemas: las 199 órdenes del despliegue, con la de las notas (22 en los dos idiomas), la de la portada (22 exposiciones y 23 imágenes), la de la base y la del sitio ensamblado (92 páginas).
- **Pruebas en el navegador** (`node base/base-pruebas.js sofa`), en los dos idiomas: 44 308 comprobaciones, sin problemas. Las de la casa y diez propias: que ninguna escena da error y el dibujo da la cifra del titular; la certeza junto a la cifra del dibujo, en seis tamaños; el umbral de no pesar, en la casilla de antes y en la justa; la fecha (los extremos del año, los días señalados, hoy y otro día); que el dibujo y los mandos no cambian de tamaño; que el lugar se lee entero y en el móvil se turna con los días señalados; arrastrar; las teclas; y el contador.
- **Lo que encontraron.** Respecto al eje y en un polo no queda ninguna flecha, y el dibujo daba un error. En el móvil más estrecho, la fila de la galaxia de la segunda sala se quedaba sin su cifra. Y en el móvil de pie los mandos saltaban al cambiar de referencia (decisión 14). La comprobación, antes: en un polo, el giro quitaba «0,00 %» de un número que no era cero.
- **Las pruebas, probadas.** Con los datos, las cuentas, la lógica, los estilos, la plantilla, los textos, la nota, la portada y la ficha estropeados de 58 maneras, una cada vez: 53 las veía alguna comprobación a la primera. Tres pedían una que faltaba y ya está: una cifra cambiada en la séptima posición de un elemento de la órbita (no llega a una milésima de km/s: los elementos van ahora tecleados otra vez en la comprobación), una vuelta del mando cambiada (también tecleadas) y una lupa de menos del doble (una prueba lee su aumento en seis tamaños). Las otras dos no estaban estropeadas: unas fichas más estrechas que siguen respondiendo en 44 px porque las separan 6, y un nombre de lugar con un ancho máximo que no manda, porque la página le pone el mínimo del más largo; estropeadas de verdad, las pruebas avisan.
- **A ojo**, en capturas: las dos salas en un ordenador, en una tableta de pie, en un móvil de pie (390 × 664, 375 × 548 y 320 × 568) y tumbado (640 × 331 y 844 × 390), en los dos idiomas; la figura de la nota y las imágenes de la portada y de compartir.
- **Sin hacer**: móviles de verdad, Safari, Firefox y un lector de pantalla. El inglés, sin lector nativo.
- Los guiones que no están en la ficha (el de estropear y el programa independiente de las cuentas) están fuera del repositorio, en la carpeta compartida del proyecto (`sofa-construccion/` y `velocidades-plan/`).

## Ideas pendientes

- La hora, con la flecha del giro apuntando adonde toca.
- El Grupo Local como sexta referencia.
- Una vista del cielo: hacia qué constelación apunta cada flecha.
- El camino recorrido dibujado, que el plan dejó en contador.
