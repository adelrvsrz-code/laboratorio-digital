# ¿Qué habrías votado? — notas de la prueba (Chile, 1988)

Cinco discusiones del plebiscito chileno del 5 de octubre de 1988, cada una con dos voces de entonces, y un resultado que dice a cuál de los dos bandos se parecen las respuestas y separa lo que se sabía de lo que se supo después. Un único HTML (~60 KB) generado a partir de los archivos `voto-*`: en local, `dist/chile-1988.html`; publicado en <https://adelrvsrz-code.github.io/laboratorio-digital/pruebas/chile-1988/>.

Es una **prueba de formato**, de diciembre de 2026, y no forma parte de la colección del laboratorio. Usa su arquitectura y su despliegue; no usa su sistema de diseño ni su temática. No tiene entrada en las portadas y lleva `noindex`: se publica solo para que alguien más pueda probarla con un enlace.

## Qué se quiere comprobar

Si el formato aguanta al invertir la idea de partida: en vez de extrapolar un perfil ideológico de hoy a un momento histórico, plantear los dilemas de ese momento con las voces de entonces y revelar después a qué bando se parecen las respuestas.

Elemento memorable: la papeleta. El resultado se dibuja como una raya de lápiz sobre la línea del Sí o del No: firme, tímida o ausente si las respuestas no sacan de la duda.

## Archivos

| Archivo | Qué es |
|---|---|
| `voto-data.js` | El escenario (`ESCENARIO`: cifras, dilemas, fichas, fuentes) y los textos de interfaz (`TEXTOS`). Ninguna lógica. El que más se edita |
| `voto-app.js` | Formato de números, puntuación (funciones puras, exportadas para las comprobaciones) y pintado. Ningún texto |
| `voto-styles.css`, `voto-template.html` | Estilos con tokens propios y esqueleto con los marcadores `{{CSS}} {{DATA}} {{APP}}`. La plantilla lleva la pantalla de inicio, la papeleta y el pie |
| `voto-build.js`, `voto-check.js` | Ensamblado y comprobaciones sin navegador |

Un escenario nuevo sería otro archivo de datos con la misma forma; el motor no cambia mientras el escenario sea una disyuntiva entre dos opciones. La papeleta de la plantilla sí es específica de este.

## Modelo de datos (`voto-data.js`)

```js
{ id: 'orden', tema: 'El orden',
  contexto: (f, e) => '…lo que el votante tiene delante en septiembre de 1988…',
  voces: [ { lado: 'no', texto: '…' }, { lado: 'si', texto: '…' } ],   // en el orden en que se muestran
  ficha: {
    si: { fuentes: ['cep'], texto: (f, e) => '…qué pesaba entre quienes iban a votar Sí…' },
    no: { fuentes: ['cep'], texto: (f, e) => '…' },
    entonces: [ { certeza: 'encuesta', fuentes: ['cep'], texto: (f, e) => '…' } ],
    despues: { fuentes: ['aylwin'], texto: (f, e) => '…' } } }
```

Los textos con cifras son funciones: `f` es el formateador y `e` el propio escenario, de modo que cada cifra se escribe una sola vez (en `oficial`, `encuesta`, `economia`…) y el texto la toma de ahí. `certeza` es una de: `referencia`, `encuesta`, `gobierno`, `discurso`, `campana`, `denuncia`.

## Decisiones y motivos

1. **Los dilemas no los elige el autor.** Salen de las razones que dieron los propios votantes en la encuesta del CEP de septiembre de 1988 (pregunta abierta, respuesta múltiple). Cada dilema enfrenta una razón frecuente del Sí con una del No: economía, orden frente a cambio, violencia y derechos humanos, el pasado, y el hombre y las reglas.
2. **Las voces son reconstrucciones, no citas.** Están redactadas en primera persona a partir de esas razones y la página lo dice. No se atribuyen a nadie.
3. **Sin etiquetar los bandos al preguntar.** El lado de cada voz solo aparece en el resultado. El orden de las voces cambia entre preguntas sin alternancia regular (`voto-check.js` lo exige).
4. **Cinco posiciones por pregunta**, con la duda en medio: en septiembre de 1988 no declaraba su voto el 28 % de los encuestados, así que «indeciso» es un resultado legítimo y tiene su propia papeleta sin marcar.
5. **El peso lo pone quien responde.** Todos los dilemas valen lo mismo salvo el que la persona marca como más importante, que cuenta doble. Fijar pesos propios habría sido meter una lectura de la historia en el cálculo.
6. **Tres grados de resultado**: duda (diferencia de hasta una décima del máximo), más cerca de un lado, o en un lado (más de la mitad del máximo). De las 18 750 combinaciones posibles, el 28,8 % cae en la duda, el 30,6 % en cada «más cerca» y el 5,0 % en cada lado claro.
7. **«Entonces» y «después» van separados** en cada ficha, y cada dato lleva su nivel de certeza.
8. **Ningún color distingue al Sí del No.** Se diferencian por posición y rótulo, para no cargar de valor a ninguno. El único acento es el violeta de la tinta indeleble.
9. **Diseño propio, no el del laboratorio.** Papel electoral y grafito, Archivo estrecha para lo impreso y Newsreader para leer. El fondo oscuro y los tintes del sistema compartido están pensados para otra cosa; si la prueba entrara algún día en la colección habría que decidir si se adapta.
10. **Porcentajes calculados, no escritos.** Los del escrutinio se derivan de los votos del acta; `voto-check.js` comprueba que la suma cuadra y que coinciden con los del Tribunal (54,71 % y 43,01 % sobre emitidos; 55,99 % y 44,01 % sobre votos con opción).
11. **Formato de números en el propio `voto-app.js`.** Solo necesita enteros, decimales y porcentajes en español; no usa `base/base-fmt.js` para que la prueba se pueda retirar sin tocar la base.
12. **Vistas en el hash con nombres simples** (`#inicio`, `#pregunta-1`…, `#peso`, `#resultado`). Las respuestas viven en `sessionStorage` dentro de `try/catch`; no hay enlace que lleve las respuestas, y «Copiar mi resultado» copia un texto.
13. **Solo en español.** Es una prueba; la regla de escribir cada texto en los dos idiomas se aplicaría si pasara a la colección.

## Estado de las cifras

Contrastado con el documento original:

- Escrutinio: Tribunal Calificador de Elecciones, actas de 7 y 8 de noviembre de 1988. El acta da 3 967 579 votos al No y 7 251 943 en total; algunas tablas en línea dan diez menos en ambas cifras y no cuadran con la suma.
- Reglas del plebiscito: disposiciones transitorias 8.ª y 27.ª a 29.ª y artículo 8.º del texto original de la Constitución de 1980; decreto 1.224 de 30 de agosto de 1988.

Leído de la fuente a través de un extracto automático de un PDF escaneado, **pendiente de cotejo a mano**:

- Encuesta del CEP (Documento de Trabajo 111). Se usan las cifras del resumen (p. 62). El cuadro del cuestionario (pp. 20-21) difiere en un punto en varias razones: orden 49 frente a 47, obra de Pinochet 20 frente a 19, anticomunismo 16 frente a 15, pobreza 38 frente a 37, empleo 27 frente a 28, derechos humanos 29 frente a 28. La asignación de porcentajes a categorías en el cuadro no es segura por el OCR.
- Mensaje presidencial del 11 de septiembre de 1988: crecimiento medio cercano al 5 % y desempleo en torno al 9 %.
- Informe del relator de la ONU (A/43/624): 21 muertes, 8 atribuidas a agentes, 42 denuncias de tortura y 1780 detenciones en el primer semestre de 1988.
- PIB e inflación: cuadro 4.1 de Labán y Larraín (1995), con datos del Banco Central. Las columnas de desempleo y salarios de ese cuadro no se pudieron leer y no se usan.

De fuentes secundarias:

- Pobreza de 1987 (45,1 %, 5 501 153 personas): Meller (1999) con datos de MIDEPLAN. Otro documento de MIDEPLAN de 1993 da 44,6 %.
- Víctimas: Observatorio de Justicia Transicional (2298 en 1991; 3216 muertos y desaparecidos y 38 254 supervivientes en 2011). Otras fuentes dan 2279 para 1991 y totales distintos según qué se sume; por eso el texto dice «unas 2300».
- Fechas de campaña y transición: Memoria Chilena, Biblioteca del Congreso Nacional y prensa.

Sin contrastar:

- La composición exacta de la papeleta original y la forma de marcarla. La página la presenta como recreación.
- El número de inscritos (se usa «más de siete millones, el 92 %», de Memoria Chilena) y, por tanto, la participación, que no se da.

La página dice lo mismo, más corto, en su pie («Qué está contrastado»).

## Qué queda fuera

- Abstenerse o no inscribirse, que en 1988 fue un dilema real dentro de la oposición.
- Todo lo que no es argumento: familia, barrio, miedo, experiencia personal desde 1973.
- Inglés, más escenarios, enlace para compartir, estadísticas de uso.

## Probado

`voto-check.js`: unas 38 000 comprobaciones (escrutinio, formato, textos, fuentes, plantilla y las 18 750 combinaciones de respuestas). Navegador sin cabeza (Chrome, con Archivo y Newsreader servidas en local): escritorio claro y oscuro, móvil vertical oscuro, móvil apaisado con movimiento reducido; recorrido con ratón y con teclado, atrás y adelante del navegador, recarga, enlace profundo sin respuestas, copia; sin desborde horizontal y sin errores de consola.

## Cómo retirarla

Borrar la carpeta `voto/`, sus líneas de `.github/workflows/pages.yml` (tres de comprobación y, con su comentario, la de ensamblado) y su mención en el README (apartado «Pruebas» y bloque de la estructura). Nada más depende de ella.
