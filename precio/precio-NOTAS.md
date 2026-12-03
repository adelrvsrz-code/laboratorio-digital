# ¿A qué precio sueltas un principio? — notas de la prueba

Tres principios. A cada uno se le sube el precio hasta tres veces y en cada subida se decide entre mantenerlo y soltarlo; soltar cierra la escalera. Cada principio tiene una pesa que crece con cada subida aguantada, y al cerrar una escalera se abre una carta con un caso real colocado en esa misma escalera. El resultado es la fila de tres pesas. Un único HTML (~53 KB) generado a partir de los archivos `precio-*`: en local, `dist/a-que-precio.html`; publicado en <https://adelrvsrz-code.github.io/laboratorio-digital/pruebas/a-que-precio/>.

Es una **prueba de formato**, de diciembre de 2026, y no forma parte de la colección del laboratorio. Usa su arquitectura y su despliegue; no usa su sistema de diseño ni su temática. No tiene entrada en las portadas y lleva `noindex`: se publica solo para que alguien más pueda probarla con un enlace. Es la segunda sobre la misma idea de partida; la primera es `voto/`.

## Qué se quiere comprobar

Si un test de principios aguanta acortado y con algo a la vista que cambie con cada respuesta: escaleras que se cierran al soltar, en vez de una lista larga de preguntas, y una fila de pesas como resultado, en vez de un informe. Y si colocar un caso real en la misma escalera sirve para traer la historia sin pretender saber qué habría hecho nadie.

Elemento memorable: las pesas. Línea de puntos, el tamaño máximo; latón, la de quien responde; contorno, la del caso real.

## Archivos

| Archivo | Qué es |
|---|---|
| `precio-data.js` | `PRUEBA` (cifras de referencia, fuentes, escaleras y cartas) y `TEXTOS` (interfaz). Ninguna lógica. El que más se edita |
| `precio-app.js` | Formato de números, valores derivados, estado y navegación (funciones puras, exportadas para las comprobaciones) y pintado. Ningún texto |
| `precio-styles.css`, `precio-template.html` | Estilos con tokens propios y esqueleto con los marcadores `{{CSS}} {{DATA}} {{APP}}`. La plantilla lleva el texto del inicio y el pie |
| `precio-build.js`, `precio-check.js` | Ensamblado y comprobaciones sin navegador |

## Modelo de datos (`precio-data.js`)

```js
{ id: 'privacidad', nombre: 'Privacidad',
  situacion: '…el supuesto, sin país, año ni protagonistas…',
  principio: '…en primera persona…',
  precios: [ { texto: '…la subida…', mantener: '…', soltar: '…' } /* tres */ ],
  carta: {
    lugar: 'Estados Unidos, 2001', corto: '2001',
    nivel: 0,                      // precios que aguantó el caso real en esta escalera
    titular: '…', ellos: '…', analogia: '…',
    texto: { fuentes: ['historiaCamara'], texto: (f, p, d) => '…' },
    datos: [ { certeza: 'original', fuentes: ['camara', 'senado'], texto: (f, p, d) => '…' } ],
    lecturas: [ { titulo: '…', fuentes: [], texto: (f, p, d) => '…' } /* dos */ ],
    despues: { fuentes: ['pclob'], texto: (f, p, d) => '…' } } }
```

Los textos con cifras son funciones: `f` es el formateador, `p` es `PRUEBA` y `d` son los valores derivados (`derivados()` en `precio-app.js`). Cada cifra y cada fecha se escriben una sola vez, en `PRUEBA.cifras`, y lo que se deduce de ellas se calcula: años de aprendizaje (4 y 6), años de la ley a la libertad completa (5), semanas entre el atentado y el voto (6), mayoría de la comisión (3), años de Dreyfus condenado (3), meses de exilio (11) y de prisión de Picquart (11), días hasta el indulto (10), años entre la muerte de Zola y la rehabilitación (4). `certeza` es una de: `original`, `oficial`, `estimacion`, `secundaria`.

Para otra escalera: un objeto más en `PRUEBA.escaleras`, con `nombre` de 6 a 18 caracteres. La repisa y el código del resultado se adaptan solos; con más de tres hay que revisar la rejilla en pantallas estrechas. El número de precios es `PRUEBA.precios`, pero los textos de `TEXTOS.carta.tu` nombran «tres» y la comprobación lo exige.

## Decisiones y motivos

1. **Una pesa por principio, y la fila de pesas es el resultado.** No hay puntos, perfiles ni etiquetas. La pesa enseña solo lo que hizo quien responde: cuántas subidas aguantó.
2. **Tres capas en cada pesa.** Se probó un número grabado en la pesa y se quitó porque chocaba con el contorno cuando este era más pequeño; el número va en el rótulo de debajo.
3. **Las pesas de un juego son semejantes.** La pesa crece por escala uniforme (0,46 · 0,64 · 0,82 · 1), no por ancho y alto independientes, para que sea siempre la misma pieza.
4. **Supuestos ciegos.** Los supuestos son inventados y no nombran país, año ni protagonistas; el caso real aparece en la carta. Así no se responde sabiendo cómo acabó. `precio-check.js` rechaza un supuesto que contenga un año o un nombre del caso.
5. **Las opciones son frases, no solo «mantengo» y «suelto».** Las dos se redactan como posturas defendibles y de longitud parecida (la comprobación rechaza que una doble a la otra). El orden es fijo: primero mantener.
6. **Soltar no es perder.** Ningún texto trata el soltar como un fallo, y el aviso del resultado dice que una pesa grande no es mejor que una pequeña. Cada carta lleva dos lecturas enfrentadas.
7. **El caso real se coloca en la escalera por construcción.** En las dos primeras escaleras, el primer precio está escrito para parecerse al precio real (1833: pago y plazo a cambio de que la ley salga; 2001: más vigilancia con urgencia y fecha de caducidad). En la tercera, el parecido está en el último (acusar con nombres sabiendo que es delito). Por eso las pesas históricas son 0, 0 y 3. Cada carta dice que la comparación es una analogía y da un motivo propio para no tomarla al pie de la letra.
8. **La carta enseña primero la comparación y luego los datos.** Quien responde y el caso real, lado a lado; después el texto, los datos con su certeza y su fuente, las dos lecturas y lo que vino después.
9. **El resultado va en el hash** (`#resultado-203`: precios aguantados en cada escalera). Sirve para recargar y para pasar el enlace. Si el código no coincide con el estado de la pestaña, la página lo presenta como las pesas de otra persona y no ofrece las cartas. El estado vive en `sessionStorage` dentro de `try/catch`.
10. **De la escalera a su carta se reemplaza la entrada del historial.** «Atrás» recorre resultado, carta 3, carta 2, carta 1, inicio, sin pasos muertos.
11. **Diseño propio, no el del laboratorio, y un solo color.** Gris de báscula y tinta, Archivo estrecha para los rótulos y Newsreader para leer, en cursiva para el principio. El latón solo aparece en las pesas; el foco y los botones van en tinta.
12. **Solo se mueven las pesas.** Crecen con una transición de medio segundo y el contorno histórico aparece al cerrar. Con `prefers-reduced-motion` no hay transición. Son tres SVG pequeños; no hace falta `canvas`.
13. **Formato de números en el propio `precio-app.js`.** Solo necesita enteros, porcentajes, millones, números en letra y fechas en español, con las reglas de la base (espacio fino en los miles, espacio sin salto ante el %); no usa `base/base-fmt.js` para que la prueba se pueda retirar sin tocar la base.
14. **Solo en español.** Es una prueba; la regla de escribir cada texto en los dos idiomas se aplicaría si pasara a la colección. El inicio y el pie siguen en la plantilla.

## Qué mide y qué no

- Mide el precio declarado hoy, sin pagarlo. No predice conducta.
- Las subidas van seguidas y empujan a contestar por coherencia con la respuesta anterior. Para medir la coherencia espontánea habría que separar los peldaños de un mismo principio con otros de por medio.
- Tres principios no son un perfil.
- Principios, precios y opciones están escritos para la prueba. No vienen de una encuesta ni están calibrados.

## Estado de las cifras

Todas las fuentes se han leído mediante extractos automáticos de las páginas enlazadas, no en lectura completa. **Pendiente de cotejo a mano**, dato por dato, antes de difundir la prueba.

| Dato | Fuente | Tipo |
|---|---|---|
| Ley de 1833: la compensación en el título, fin del aprendizaje en 1838 y 1840, 45 horas semanales, vigor el 1 de agosto de 1834 | Texto de la ley (Irish Statute Book) | Documento original, leído en extractos |
| 20 millones de libras, cerca del 40 % del gasto anual, deuda amortizada en 2015 | HM Treasury, FOI2018/00186 | Oficial; «cerca del» es del propio Tesoro |
| Aprendices sin sueldo, mayores de seis años | The National Archives | Oficial; la carta dice «salvo los niños pequeños» y no da la edad |
| Unas 800 000 personas liberadas | UCL | Estimación. El Parlamento británico da 750 000 solo para las Antillas |
| Antigua y Bermudas sin aprendizaje; asambleas coloniales y 1 de agosto de 1838 | UK Parliament, Living Heritage | Oficial |
| «La mayor parte de su imperio» | Full Fact | Secundaria |
| Cámara 357 a 66 (9 sin votar); Senado 98 a 1 (1 sin votar) | Clerk of the House; Departamento de Justicia | Registro oficial |
| Presentada el 23 de octubre, votada el 24; ántrax el día 15 | Office of the Historian de la Cámara | Oficial |
| 16 poderes con caducidad a finales de 2005; 14 permanentes en 2006 | Senado, informe 112-13 | Oficial |
| Registros de llamadas desde 2006, conocido en 2013; ningún caso en que cambiara el resultado de una investigación; dos de cinco miembros en desacuerdo con esa forma de medirlo | PCLOB, informe de 23 de enero de 2014 | Informe oficial (páginas 1 a 20); el reparto de tres a dos y el sentido del desacuerdo, por prensa especializada |
| Sentencia de 7 de mayo de 2015 y prohibición en la ley de 2 de junio de 2015 | Segundo Circuito; Public Law 114-23, art. 103 | Documento original |
| «J’accuse…!», 13 de enero de 1898; 300 000 ejemplares; juicio del 7 al 23 de febrero; un año y 3000 francos; nueva condena en julio | BnF; Actu-Juridique | Secundaria |
| Once meses en Inglaterra | BnF; CNRS | Secundaria. Salida: 18 o 19 de julio de 1898 según la fuente; regreso: 4 o 5 de junio de 1899. Solo se usan los meses |
| Picquart: expulsado en febrero de 1898; preso del 13 de julio de 1898 al 9 de junio de 1899 | Ministère des Armées | Oficial |
| Revisión aceptada en 1899; Rennes, 9 de septiembre; indulto, 19 de septiembre | Larousse; Universalis | Secundaria |
| Rehabilitación el 12 de julio de 1906; muerte de Zola en 1902 | Assemblée nationale; BnF | Oficial y secundaria |

La página dice lo mismo, más corto, en su pie («Qué está contrastado»).

## Qué queda fuera

- Parejas espejo con confrontación, comodines y más de tres principios.
- Inglés, estadísticas de uso, cualquier registro de respuestas.
- Una calibración: saber dónde suelta la gente exigiría recoger respuestas, y la prueba no recoge nada.

## Probado

`precio-check.js`: unas 8200 comprobaciones (cifras derivadas, formato, textos, fuentes, plantilla y los 127 estados alcanzables con sus 64 resultados; cualquier hash lleva a una vista permitida y estable). Navegador sin cabeza (Chrome, con Archivo y Newsreader servidas en local): escritorio claro, móvil vertical oscuro con teclado, móvil apaisado con movimiento reducido, enlace ajeno en escritorio oscuro y teléfono de 360 × 640; crecimiento gradual de la pesa, foco tras cada acción, atrás del navegador, recarga, enlaces profundos, copia; sin desborde horizontal y sin errores de consola.

Lo que no cabe: el primer precio de cada escalera es la pantalla más larga, porque lleva también el supuesto. Cabe entero en 390 × 844 y en escritorio. Con menos alto hay que desplazar para llegar a las opciones: unos 155 px en 390 × 664, hasta 300 px en 375 × 548 y 360 × 640, y hasta 370 px en apaisado (844 × 390). Las cartas son más largas que una pantalla en cualquier móvil; la de 2001 ocupa unas dos. No se ha hecho un barrido de anchos y altos.

## Cómo retirarla

Borrar la carpeta `precio/`, sus líneas de `.github/workflows/pages.yml` (tres de comprobación y la de ensamblado) y su mención en el README (apartado «Pruebas» y bloque de la estructura). Nada más depende de ella.
