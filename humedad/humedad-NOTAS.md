# Relativa a qué — notas de la exposición

La humedad relativa no dice cuánta agua hay en el aire: dice qué parte es de la que habría, a esa temperatura, con agua de sobra. En una caja cerrada con un plato de agua es del 100 % haga frío o calor, hasta que el plato se acaba; desde ahí, calentar baja el porcentaje sin que salga ni una gota. La segunda sala hace lo mismo con el aire de la calle que entra en una casa con calefacción, y al revés, hasta que empaña. Un HTML autocontenido por idioma (unos 150 KB cada uno) generado a partir de los archivos `humedad-*` y de la base compartida (`base/`). Versión 1, del 28 de diciembre de 2026. Es la decimonovena exposición, y la idea es del autor: un solo espacio cerrado, un mando de temperatura, los gramos de agua en el aire y en el recipiente, el líquido que se agota y, de propina, el punto de rocío.

| Idioma | En local | Ruta pública (cuando se despliegue) |
|---|---|---|
| Español (original) | `dist/relativa-a-que.html` | <https://escalario.com/relativa-a-que/> |
| Inglés | `dist/relative-to-what.html` | <https://escalario.com/en/relative-to-what/> |

Tiene una nota asociada en la sección de notas, «Por qué la calefacción reseca el aire» (`calefaccion` en `notas/notas-data.js`): calcula sus cifras con `humedad-fis.js` y `humedad-data.js`, enlaza a seis estados de la exposición y esta la enlaza desde el diálogo «Fuera de la pantalla». Su tabla de rigor está en `notas/notas-NOTAS.md`.

## La idea que organiza todo

- **Un porcentaje con dos números.** La humedad relativa es una división: lo que hay en el aire entre lo que habría con agua de sobra. El visitante mueve la temperatura y ve cuál de los dos cambia. Mientras queda agua en el plato cambian los dos a la vez y el porcentaje no se mueve; cuando se acaba, solo cambia el de abajo.
- **El momento interesante es cuando el líquido se agota.** Con 20 g de agua en un metro cúbico, pasa a 22,4 °C. Ese punto no cae en un paso del mando, y por eso tiene su casilla, que da la temperatura justa.
- **«Con agua de sobra», no «lo que el aire admite».** El equilibrio es entre el agua líquida y su vapor, y el aire añade menos de un 0,5 %. La página lo dice con un interruptor, «Sin aire», que deja la cuenta casi como estaba.
- **El mismo aire, a otra temperatura.** La sala 2 lleva un metro cúbico de aire de «aquí» a «allí» sin cambiarle la presión. Si se calienta, el porcentaje baja con la misma agua (la calefacción); si se enfría, sube hasta el 100 % en su punto de rocío y, más allá, deja gotas (el cristal, el espejo, el sótano).

Elemento memorable: los granos. Cada uno es una décima de gramo de agua. Encendidos, los que están en el aire; de otro azul, los del plato o los del rocío; apagados, los sitios que quedarían por llenar con agua de sobra. Al calentar una caja sin plato, los granos encendidos no cambian y los sitios apagados se multiplican. Todo es propio: dibujo, textos y código. Las fórmulas son de sus fuentes, citadas abajo, y las cifras, cálculo.

## Archivos

| Archivo | Qué es |
|---|---|
| `humedad-data.js` | Salas, el grano, límites de los mandos, escena de partida, los cuatro ejemplos, la gráfica, niveles de certeza, notas (con las cifras que dicen) y recorrido. Sin texto |
| `humedad-fis.js` | Física: presión de vapor (IAPWS-IF97), el factor del aire (Greenspan), de la presión a los gramos, la caja, el mismo aire a otra temperatura, la casilla justa y lo que se ve en cada escena. Funciones puras, sin DOM |
| `humedad-textos.es.js`, `humedad-textos.en.js` | Todo lo que se lee, un archivo por idioma con las mismas claves |
| `humedad-app.js` | Estado, medidas, disposición, granos, dibujo de las dos salas, controles, lectura, recorrido, enlace, entrada y arranque. Sin texto visible |
| `humedad-styles.css`, `humedad-template.html` | Estilos (derivados de `reloj-styles.css`) y esqueleto con los marcadores `{{CSS}} {{BASE}} {{TEXTOS}} {{FIS}} {{DATA}} {{APP}}`, `{{LANG}} {{SITIO}} {{CABECERA}} {{IDIOMA}} {{ERRORES}} {{NOTAS}}` y `{{t:clave}}` |
| `humedad-build.js`, `humedad-check.js` | Ensamblado (un HTML por idioma, con `base/base-build.js`) y comprobaciones sin navegador |
| `humedad-pruebas.js` | Lo que las pruebas en el navegador (`base/base-pruebas.js`) tienen que saber de esta exposición, y seis pruebas propias |

Uso, desde la raíz del repositorio:

```
node humedad/humedad-check.js            comprobaciones
node humedad/humedad-build.js            dist/relativa-a-que.html y dist/relative-to-what.html
node humedad/humedad-build.js --suelto   lo mismo, sin enlaces al resto del sitio (para un artefacto de prueba)
node base/base-pruebas.js humedad        pruebas en el navegador
```

## Modelo de datos (`humedad-data.js`)

- `VISTAS`: `caja` y `aire`. Son también el principio del enlace.
- `GRANO`: 0,1 g por grano. Con él, 20 g son 200 granos y el aire saturado a 40 °C, 513.
- `TEMP` (de 0 a 40 °C, de medio en medio grado), `AGUA` (de 5 a 40 g, de cinco en cinco) y `HUMEDAD` (del 5 al 100 %, de uno en uno): los límites y el paso de cada mando. `salto` es lo que avanzan con Re Pág y Av Pág.
- `INICIAL`: la escena de partida de las dos salas. La caja, a 10 °C y con 20 g, con aire; el aire, de 0 °C y 100 % a 20 °C, que es el ejemplo de la calefacción.
- `CASOS`: los cuatro ejemplos de la sala 2 (`calefaccion`, `cristal`, `espejo`, `sotano`), cada uno con de dónde sale el aire, con qué humedad y adónde va. Son situaciones elegidas para la página, con cifras redondas. El que está pulsado no se guarda: es el que coincide con los tres mandos.
- `GRAFICA`: hasta dónde llega el eje de los gramos, las marcas de los dos ejes y a qué temperatura lleva la curva su nombre. `MUESTRAS`: las temperaturas con las que se le cuenta la curva a quien no la ve.
- `CERTEZAS`: los niveles de las notas. `calc`, sale de la fórmula; `ref`, dato o fórmula publicados; `conv`, definición; `mod`, simplificación de la página; `eje`, ejemplo elegido.
- `NOTAS`: las diez notas del diálogo, cada una con su nivel y con la lista de las cifras que dice su texto. La comprobación recalcula esas cifras y exige que el texto diga esas y ninguna más, en los dos idiomas.
- `RECORRIDO`: once paradas. Cada una dice la escena entera de su sala (seis en la caja, cinco en el aire), para que abrir una parada por su cuenta dé siempre lo mismo.

## Las cuentas (`humedad-fis.js`)

- **La presión de vapor.** Sobre agua líquida, el vapor llega a una presión que solo depende de la temperatura. Es la de la formulación industrial de IAPWS (IAPWS-IF97, región 4): la ecuación 30 da la presión a partir de la temperatura y la 31, la temperatura a partir de la presión, que es como se saca el punto de rocío sin tantear. Valen desde 0 °C.
- **El aire.** Con aire encima, a una atmósfera, esa presión se multiplica por un factor que entre 0 y 40 °C va de 1,0039 a 1,0047: el ajuste de Greenspan (1976) a los cálculos de Hyland. Sin aire, el factor es 1.
- **De la presión a los gramos.** El vapor se trata como un gas ideal, con aire y sin él. Así la humedad relativa, que se define con presiones, es también lo que hay en gramos partido por lo que habría.
- **La caja** (`caja`, `finPlato`). Un metro cúbico rígido y cerrado, siempre en equilibrio: en el aire está lo que da el tope o, si no llega, toda el agua. Con agua en el plato la humedad es 100 exacto, no el resultado de una división. `finPlato` da la temperatura a la que el tope iguala el agua de la caja.
- **El mismo aire** (`mismo`). Un metro cúbico a `t1` y con `h1` se lleva a `t2` a presión constante. Sin condensar, la presión del vapor no cambia y el volumen crece o encoge con la temperatura. Si al enfriar pasa del tope, lo que sobra queda en gotas, el vapor baja al tope y el aire seco ocupa lo que le toca. Da los gramos, el punto de rocío, la humedad final, el volumen, lo que sigue en el aire y lo que se ha quedado en gotas.
- **La casilla justa** (`casilla`, `escenaCaja`, `escenaAire`). El final del plato y el punto de rocío no caen en un paso del mando. La casilla más cercana da el valor justo y las de al lado, lo que marcan.
- **Los gramos que se dicen** (`dice`, en `escenaCaja` y `escenaAire`). Cada cifra en gramos de una escena sale de contar los granos de su dibujo, no de redondear por su cuenta el valor exacto. Se redondea al grano lo que tiene nombre propio (el agua que lleva el aire, la que habría con agua de sobra, el rocío), y lo que es una resta (lo que queda en el plato, lo que falta, lo que sigue en el aire cuando sobra) es la resta de los granos. La lógica no escribe ningún gramo que no venga de ahí (decisión 19).
- **El porcentaje que se enseña** (`porCiento`). Se redondea a la unidad, salvo junto a los extremos: lo que redondeado daría «100 %» sin estar saturado se enseña con un decimal y no pasa de 99,9, y lo que daría «0 %», con un decimal y no baja de 0,1.

## Cómo funciona la aplicación (`humedad-app.js`)

- **Un lienzo por sala.** En la sala 1, la caja con su plato, una columna con la cifra y lo que hay en cada sitio, y la gráfica de los gramos frente a la temperatura, con la curva de lo que habría con agua de sobra, la línea de lo que hay y el punto donde se acaba el plato. En la sala 2, dos cajas (la segunda, mayor o menor en lo que el aire se dilata o se encoge), una flecha dibujada y la gráfica con el camino de ese aire y su punto de rocío.
- **Tres disposiciones**, que se deciden midiendo el hueco: ancha (la gráfica al lado, desde 860 px de ancho y 250 de alto), baja (menos de 250 px de alto: todo en una fila) y en columna (la gráfica debajo). En columna, la gráfica solo se pone si deja a la caja 100 px en la sala 1 y 84 en la sala 2. Si al dibujo le falta sitio, la interfaz se aprieta por pasos (`APRIETO`): quita renglones a la lectura, luego los mandos secundarios.
- **Los granos.** Sus sitios salen de una sucesión que reparte por igual cualquier principio de la lista: con más o menos granos, ninguno cambia de sitio, y los que faltan para el 100 % son los sitios siguientes. Los del plato se apilan en filas y los del rocío, por las paredes. Se mecen con fases fijas, sin azar; con movimiento reducido se quedan quietos y el lienzo solo se pinta cuando algo cambia.
- **Los rótulos** se escriben solo si caben enteros en su zona y no pisan a otro, por orden de preferencia y de más largo a más corto. Los de los ejes se eligen antes de escribir ninguno: todos, uno sí y otro no, o los extremos. Los de la gráfica, que pueden caer sobre una línea, llevan debajo una placa del color del fondo de la página, que se lee de `--void` y cambia con el tema del sistema: así solo se nota lo que tapa.
- **La lectura** tiene el alto fijo en cada disposición, para que el dibujo no cambie de tamaño al mover un mando. Cada titular tiene una versión breve para cuando solo cabe un renglón. Lo que no cabe entero no se pone.
- **El dibujo es un mando.** Arrastrar de lado sube o baja la temperatura (en la sala 2, la de «allí»). Sobre la gráfica va al paso de su eje, para que el punto siga al dedo. Tocar sin arrastrar no cambia nada.
- **El enlace** lleva la casilla de cada mando, no la temperatura justa: `#caja&t=22.5` abre la casilla en que se acaba el plato y enseña 22,4 °C. Solo lleva lo que se aparta de la escena de partida y solo lo de la sala abierta.

## Decisiones y motivos

Las que tomé por mi cuenta y el autor no ha confirmado llevan «(sin confirmar)».

1. **Dos salas.** El autor lo eligió en la tarjeta del plan («Dos salas, como la maqueta») frente a dejar solo la caja. Su idea era un solo espacio, y la primera sala es eso; la segunda es la consecuencia de todos los días.
2. **«Con agua de sobra»** y no «lo que el aire puede contener» (sin confirmar). La segunda frase es la de casi todos los libros y lleva a pensar en una esponja. La página dice lo que se compara de verdad, y el interruptor «Sin aire» lo enseña.
3. **La caja, siempre en equilibrio** (sin confirmar). Se dice «dándole tiempo». Cuánto tarda el agua en evaporarse depende del plato y de si el aire se mueve, y no se calcula.
4. **De 0 a 40 °C** (sin confirmar). Por debajo, el equilibrio es con el hielo, que es otra cuenta; por arriba, basta para una casa y para un día de verano. Si un punto de rocío cae bajo cero, la página lo dice y no da la cifra.
5. **El vapor, como gas ideal** (sin confirmar). Deja la cuenta con aire alrededor de un 0,1 % por debajo de un programa de referencia, y sin aire, hasta un 0,3 % a 40 °C. La página lo dice en su nota «Cuánto afina».
6. **El factor del aire, siempre a una atmósfera.** En la caja, que está cerrada, la presión sube al calentarla y el factor con ella. Lo que se deja de contar no llega al 0,05 %, y la comprobación lo acota.
7. **La sala 2, a presión constante** (sin confirmar). Es lo que le pasa al aire que entra en una casa. Da un 26 % donde una caja rígida daría un 28 %. Por eso la segunda caja se dibuja algo mayor, y lo que falta para el 100 % se cuenta para el volumen que ocupa ese aire.
8. **La casilla justa.** Es la regla de la casa para lo que no cae en un paso de un mando. Tiene una excepción: la casilla de la temperatura de «aquí» es siempre «la misma temperatura», así que un aire casi saturado (desde el 96 %) no tiene casilla para su punto de rocío. La comprobación mira que todos los demás la tengan, y solo una.
9. **El porcentaje con un decimal junto al 100 y junto al 0.** Lo encontró la comprobación: un aire con el punto de rocío un poco bajo cero, llevado a 0 °C, quedaba en el 99,9 % y se habría leído «100 %» sin estar saturado.
10. **Sin signos que las tipografías no traen.** Instrument Sans no trae «³», «²», «→», «≈», «±» ni «½», y Syne tampoco trae «→» ni «≈». Se escribe «metro cúbico», las flechas se dibujan y la comprobación impide que entren.
11. **La certeza, junto a la cifra.** El porcentaje es un cálculo y lo dice en el titular de la lectura («Humedad calculada»), en su versión breve, en el dibujo («calculada, a 30 °C») y en el texto accesible. Las notas llevan su nivel.
12. **La lectura, de alto fijo** (sin confirmar el coste). En columna, los umbrales del apriete suben para que la gráfica conserve su sitio, a costa de renglones de la lectura.
13. **La pista de la primera visita, al pie del dibujo.** No tapa la caja: la página le dice a la base dónde está (`data-evita`, nuevo en `base-pista.js`). Donde no hay hueco, no sale; en un móvil no sale nunca (sin confirmar).
14. **Sin sonido y sin enlaces a otras exposiciones** (sin confirmar). Nada de lo que enseña suena, y ninguna de las otras dieciocho trata del aire húmedo.
15. **Los cuatro ejemplos son míos** (sin confirmar): la calefacción, el cristal frío, el espejo del baño y el sótano en verano. La página dice que son situaciones elegidas y no medidas.
16. **La unidad «°C» va a la base** (`fmtTemp`, en `base-fmt.js`): es la primera exposición que escribe temperaturas con decimales en los dos idiomas.
17. **En la portada, la imagen es la sala 2**, con sus dos cajas, y la frase habla de calentar una caja cerrada (sin confirmar). La caja sola, sin rótulos, se queda en un cuadrado de puntos. La imagen grande lleva margen: las cajas llegan casi al borde de la ventana y el hueco de la portada, que recorta su imagen por los lados, dejaba a la primera sin un borde (decisión 15 de `portada-NOTAS.md`).
18. **La nota del sitio lleva una cifra más**, el vaso de agua: lo que separa el 26 % del 50 % en un salón de 50 metros cúbicos (sin confirmar). El tamaño del salón es un ejemplo y la nota lo dice.

19. **Los gramos que se dicen son los granos que se dibujan.** Lo señaló la revisión de Muse del 28 de diciembre: al abrir la sala 2 se leía «los mismos 4,9 g», «faltan 13,8 g» y «18,6 g en ese volumen», y 4,9 más 13,8 son 18,7. Cada cifra era el redondeo correcto de su valor exacto (4,867, 13,763 y 18,630), pero redondeadas una a una no suman. Medido en todas las casillas de los mandos: en la sala 2 no sumaban en una de cada cuatro escenas (157 256 de 629 856), entre ellas la de entrada, el ejemplo del sótano y la parada del desierto del recorrido; en la sala 1 sumaban siempre, porque el agua de la caja es un número entero de granos. Ahora lo que tiene nombre propio se redondea al grano y lo que es una resta es la resta de los granos, que son además los que se dibujan: 49 encendidos y 137 apagados, 13,7 g. El coste: una resta puede apartarse de su valor exacto hasta un grano (0,0999 g en el peor caso, medido), que es lo que el dibujo distingue. Lo que falta se dice donde hay algún grano apagado, no desde medio grano exacto: en ocho escenas la segunda caja, y en cinco aires la primera, decían «faltan 0,1 g» sin un solo grano apagado. El porcentaje sigue saliendo de la cuenta exacta, no de los granos. En la nota del sitio había la misma resta: «4,1 g por metro cúbico» entre un aire con 4,5 g y otro con 8,7 g, y 207 g en 50 metros cúbicos. Ahora dice «algo más de 4 g», que vale para la cuenta exacta (4,14), para la resta de las cifras dichas y para el reparto del salón; `notas-check.js` mira las tres.
20. **La ayuda explica el paso que no es de medio grado.** La misma revisión: «el deslizador vale 22,5 y la página muestra 22,4 sin explicarlo». El 22,5 es la casilla del mando, que no se ve: lo que se lee a su lado y lo que oye quien no lo ve (`aria-valuetext`) es 22,4 °C, y la lectura dice que ahí se acaba el plato. Faltaba decir por qué entre 22 °C y 23 °C hay un paso de cuatro décimas: lo dice la ayuda, con ese ejemplo, que la comprobación recalcula.
21. **Lo que esa revisión pedía y se queda como estaba.** La dirección guarda solo la sala abierta: es la regla de la casa («el hash dice lo que se ve, y solo lo de la sala abierta»); lo que el visitante dejó en la otra lo guarda su navegador, no el enlace. Y no hay tercera sala: la revisión daba por hecha una sala «Tu casa», con rocío, cristal, moho y ropa tendida, que no se podía abrir. No existe ni ha existido: ni en la página publicada (texto visible, texto escondido, nombres accesibles y lo que se anuncia), ni en el resto del sitio, ni en las fuentes, ni en el plan. `#casa` abre la sala 1 porque es una dirección que no vale, y se corrige. Lo único que se llama «casa» es el rótulo de la segunda caja en el ejemplo de la calefacción («en casa, a 20 °C»), y lo práctico que hay son los cuatro ejemplos de la sala 2; de moho y de ropa tendida la página no dice nada.

### La misma dirección, lo mismo que en una visita nueva (29 de diciembre de 2026)

Donde al dibujo le falta alto, la interfaz se aprieta por pasos, y nada la aflojaba después: una escena podía verse más apretada que la misma recién abierta. Se vio ese día en Por qué el cielo es azul y en El censo de tu cuerpo, y el autor dijo que sí a llevar el arreglo a las quince que tenían el mismo código. Lo lleva la base (`base/base-apriete.js`): se mide de cero con cada cambio y, con algo en la mano o en marcha, al soltarlo o al pararse. Cómo y por qué, en «Apretar y aflojar», en el README.

- **Aquí no se vio fallar**, en 1 344 cambios al azar de la página publicada, a catorce tamaños y en los dos idiomas; en la nueva, tampoco. Se pone igual, para que una frase nueva o un tamaño que nadie ha mirado no lo traigan sin que se note.
- La lectura tiene aquí el alto fijo en cada paso del apriete (decisión 12), y por eso era difícil que pasara.

### Cambios respecto al plan

- El porcentaje con un decimal junto a los extremos (decisión 9) y la excepción de la casilla justa (decisión 8) no estaban en el plan: salieron de la comprobación.
- La pista de la primera visita no sale en el móvil, donde no le queda hueco sin tapar la caja.
- El vaso de agua de la nota del sitio.
- Los gramos contados en granos (decisión 19) y la frase de la ayuda sobre el paso de 22,4 °C (decisión 20): salieron de la revisión de Muse, ya publicada la página.

## Zona de los controles

Primero la lectura y debajo los mandos, como en las demás. En la sala 1: temperatura, agua en la caja e «Sin aire», que es un interruptor (`aria-pressed`). En la sala 2: la temperatura y la humedad de «aquí», la temperatura de «allí» y los cuatro ejemplos, que son un grupo en el que el pulsado va relleno y se despulsa solo al mover un mando. Junto a cada mando, su cifra; la del mando de la temperatura dice la justa en la casilla justa. Todo responde en 44 × 44 px.

## Qué está contrastado y qué no

| Qué | Con qué | Estado |
|---|---|---|
| Ecuaciones 30 y 31 de IAPWS-IF97 y sus coeficientes | La versión revisada de 2007, leída en iapws.org: tabla 34 y los valores de verificación de las tablas 35 y 36, tecleados en la comprobación | Contrastado. La página da los seis valores con las nueve cifras de la norma |
| El factor del aire | Greenspan (1976), ecuaciones 1 a 3 y tabla 1, leído en PMC5291312 | Coeficientes tecleados del artículo. Su tabla de valores no se ha tecleado: se compara con el factor del programa de referencia a 20 °C (1,00413 frente a 1,00399) |
| Los gramos con agua de sobra, de 0 a 40 °C | CoolProp 8.2.0, aire húmedo a 101 325 Pa, diez temperaturas tecleadas | La página queda entre un 0,06 y un 0,10 % por debajo |
| Lo mismo sin aire | CoolProp 8.2.0, agua sola (IAPWS-95) | Entre un 0,06 y un 0,29 % por debajo (0,15 g a 40 °C). La presión, a menos de un 0,01 % |
| El punto de rocío | CoolProp 8.2.0, siete aires tecleados | A menos de 0,006 °C |
| Las cifras de la nota del sitio | CoolProp 8.2.0, tecleadas en `notas/notas-check.js` | Dentro de la holgura que allí se declara |
| Qué es la humedad relativa y qué el punto de rocío; el higrómetro de espejo enfriado | Guía de instrumentos de la OMM (n.º 8), capítulo 4, edición preliminar de 2018 | Leído. Sus anexos 4.A y 4.B, no |
| Que el aire no «contiene» el agua | NPL y A. B. Fraser, «Bad Clouds» | Leídos. Es la explicación, no una cifra |

Sin leer, y por eso no entra nada de ellas: los anexos 4.A y 4.B de la guía de la OMM; Bohren y Albrecht, _Atmospheric Thermodynamics_; la tabla de humedad del RITE; la incertidumbre que IAPWS da a su presión de vapor (SR1-86 y Harvey y Lemmon, 2004). La página no da margen a sus cifras porque no lo ha leído en su fuente: dice que son calculadas y cuánto se apartan del programa de referencia.

## Límites conocidos

- Todo es equilibrio. Ni la caja ni el aire tardan nada en llegar a él.
- A una atmósfera. No hay altitud, ni presión que cambie.
- De 0 a 40 °C y sobre agua líquida. Nada de hielo, escarcha ni agua subenfriada.
- El vapor es un gas ideal: la última cifra de los gramos puede cambiar en una décima.
- Los gramos se dicen contados en granos de 0,1 g. Una cifra que es una resta (lo que falta, lo que sigue en el aire cuando sobra) puede apartarse de su valor exacto hasta un grano: «faltan 13,7 g» donde la cuenta exacta da 13,76. A cambio, las cifras que se leen juntas suman.
- Los ejemplos son situaciones elegidas. Una casa de verdad mezcla el aire, lo renueva y le añade agua.
- En columna, la gráfica es baja: unos 60 px en un móvil y en una ventana de 720 × 800.
- La pista de la primera visita no sale en los móviles.
- En un móvil pequeño, la lectura se queda en su versión breve y lo demás está en «Más».
- La comprobación no vería un cambio en un coeficiente de la ecuación 30 por debajo de su novena cifra, que es hasta donde llegan los valores de verificación de la norma.
- Probada en Chrome sin cabeza, con dedo y con ratón emulados. En móviles de verdad, Safari, Firefox y con lector de pantalla no se ha visto.

## Cómo ampliar

- **Otro ejemplo en la sala 2.** Una entrada en `CASOS` con casillas de los mandos, su nombre en `casos` de los dos archivos de textos y su fila en la comprobación (`DEBEN`, con si acaba con gotas). Si las deja, su punto de rocío se calcula con el programa de referencia y se teclea en `REF_ROCIO`.
- **Otra nota.** Una entrada en `NOTAS` con su nivel y las cifras que dice, y su texto en los dos idiomas. La comprobación pide que cada cifra se recalcule (`exige`).
- **Otra parada.** Una entrada en `RECORRIDO` con la escena entera de su sala y su texto. Las cifras que diga se añaden a lo que la comprobación recalcula de cada parada (`DEBE`).
- **Otros límites.** Cambiar `TEMP` obliga a mirar si la gráfica cabe (`GRAFICA.gMax`) y si la fórmula vale: por debajo de 0 °C, no.
- **Otro idioma.** Un `humedad-textos.<idioma>.js` con las mismas claves, su entrada en `humedad-build.js` y el nivel de certeza de ese idioma en la comprobación (`NIVEL`).

## Pruebas hechas

- **`node humedad/humedad-check.js`**, sin problemas. Mide la presión de vapor contra los seis valores de verificación de IAPWS-IF97; los gramos, el punto de rocío y el calentar y enfriar, contra lo que da CoolProp 8.2.0, tecleado; la caja y el aire, contra el balance de masa; cada final de plato y cada punto de rocío, con su casilla (16 cajas y 5 150 aires con la suya; 161 aires casi saturados sin ella, que es la excepción de la decisión 8, y 2 465 con el rocío bajo cero); 41 escenas con un decimal en el porcentaje; los gramos que se dicen, que son los de los granos y suman en las 1 296 escenas de la sala 1 y en las 629 856 de la 2, con lo que tiene nombre propio redondeado al grano y cada resta a menos de un grano de la exacta; que la lógica no escriba un gramo que no venga de ahí; y cada cifra de los textos, recalculada, en los dos idiomas (81 textos de interfaz, 44 frases, 10 notas y 11 paradas en cada uno). Un texto que nadie pide es un fallo, no un aviso.
- **Las otras comprobaciones**, sin problemas: `node base/base-check.js` (con los casos nuevos de `fmtTemp`), `node notas/notas-check.js` (19 notas en los dos idiomas) y `node portada/portada-check.js` (19 exposiciones y 20 imágenes). Y lo que comprueba el despliegue, con el sitio entero ensamblado: 173 órdenes, ninguna falla.
- **Pruebas en el navegador** (`node base/base-pruebas.js humedad`), en los dos idiomas: 21 580 comprobaciones, sin problemas. Son las de la casa (entrada, enlaces, recorrido, pista, texto accesible, nombres, zonas de 44 px y que todo quepa, con 120 movimientos al azar por sala) y siete propias: que los gramos que se dicen sumen, leídos en el dibujo y en la lectura de doce escenas, en un ordenador, una tableta y un móvil (cada cifra se busca con la propia frase de la página, así que vale en los dos idiomas); la casilla justa con las flechas, en las dos salas; la certeza junto a la cifra del dibujo, en seis tamaños y seis escenas; que el dibujo no cambie de tamaño al mover los mandos, en ocho tamaños; que la pista no tape la caja, mirando en los píxeles del lienzo que la zona que la página declara es la caja; que con movimiento reducido los granos se queden quietos, y sin él no; y que en un móvil tumbado y estrecho (568 × 320 y 480 × 320) la lectura diga la cifra con su nivel en veinte escenas.
- **Las pruebas, probadas sin navegador.** Con la física, los datos, los textos, los estilos y la plantilla estropeados de 41 maneras, una cada vez, la comprobación vio 33 a la primera y, reforzada, ve 40. La que no ve está en los límites: la decimocuarta cifra de un coeficiente.
- **Las pruebas, probadas con el navegador.** De 20 maneras, una cada vez, vieron 15 a la primera. De las cinco que pasaron limpias, dos no estropeaban nada: un botón dibujado más bajo sigue respondiendo en 44 px, porque la zona se la pone la base, y una regla de la lectura que nunca llega a mandar sola. Se cambiaron por otras dos que sí estropean (el botón sin su zona y la lectura que crece en el móvil), y las ven. Las otras tres eran huecos: la pista puesta sobre la caja con una zona declarada que no era la caja (de ahí que la prueba mire los píxeles), una versión breve de la lectura demasiado larga (los tamaños de las pruebas de la casa no llegan a necesitarla: de ahí la sexta prueba) y el aspa del recorrido sin nombre, a la que el navegador llama «×» y las pruebas dan por nombrada (lo exige ahora la comprobación sin navegador).
- **Tras la revisión de Muse** (decisiones 19 a 21). La prueba nueva de los gramos, pasada contra la página que estaba publicada, falla 22 veces en español, en las seis escenas elegidas porque no sumaban; contra la corregida, ninguna. Y estropeado de 20 maneras, una cada vez (la física, la lógica, los textos, la plantilla, los datos y la nota del sitio), las ven todas: 16 la comprobación sin navegador y 4, que la comprobación no puede ver, la prueba del navegador. Una pasó limpia a la primera: quitar de la plantilla la frase nueva de la ayuda solo daba un aviso, y ahora es un fallo.
- **Lo que encontraron mientras se hacían.** Un borrado a medio fotograma: al elegir cuántas marcas de la temperatura caben, el dibujo borraba una franja y se llevaba rótulos ya escritos; ahora prueba sin pintar y escribe las que caben. Y el porcentaje que se habría leído «100 %» sin estar saturado (decisión 9).
- **A ojo**, en capturas con las tipografías de verdad: las dos salas en un ordenador (1280 × 800), en una tableta de pie (768 × 1024), en un móvil de pie (390 × 664) y tumbado (640 × 331), en los dos idiomas, en la primera visita, con el recorrido abierto y sin aire; la portada con la imagen nueva, y la nota en los dos idiomas. Así salieron dos cosas de la imagen de la portada que ninguna prueba mira: el borde que le faltaba a la primera caja (decisión 17) y las placas de los rótulos, que sin su texto se quedaban como dos manchas, porque iban del color del fondo oscuro y no del de la página.
- **Sin hacer**: móviles de verdad, Safari, Firefox y un lector de pantalla.
- Los guiones de estas pruebas que no están en la ficha (el cotejo con CoolProp, los dos de estropear y las capturas) están fuera del repositorio, en la carpeta compartida del proyecto (`humedad-plan/pruebas/`).

## Ideas pendientes

- Bajo cero: la escarcha y el punto de helada, con el equilibrio sobre hielo.
- La altitud: con menos presión, el aire seco cambia y el vapor casi no.
- Cuánto tarda la caja en llegar al equilibrio.
- El vaho, las nubes y la niebla: el mismo aire que se enfría al subir.
- El bochorno: por qué con el mismo porcentaje hace más calor a 35 °C que a 20 °C.
- El vaso frío que suda, como quinto ejemplo.
