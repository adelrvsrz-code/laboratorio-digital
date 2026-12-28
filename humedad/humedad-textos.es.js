/* Textos en español de «Relativa a qué». Hay un archivo como este por idioma (humedad-textos.<idioma>.js) y todos tienen
   las mismas claves y dicen las mismas cifras: lo comprueba humedad-check.js.
     ui        textos fijos: los de la plantilla (marcadores t:clave) y los que pide humedad-app.js
     f         frases con datos dentro; son funciones porque el orden de las palabras cambia con el idioma.
               Las cifras llegan ya escritas en el formato del idioma (base-fmt.js), con su unidad
     casos     nombre de cada ejemplo de la sala 2
     lugares   de dónde sale y adónde llega el aire de cada ejemplo, para las cabeceras del dibujo
     cert      niveles de certeza de las notas: [nombre, qué significa]
     notas     «fuera de la pantalla»: n (título) y d (texto propio)
     pasos     paradas del recorrido guiado: n (título) y d (texto)
   Toda cifra de humedad es calculada, y lo dice donde se da: «humedad calculada», «según la cuenta».
   Se dice «con agua de sobra» y no que el aire «admite» o «puede contener» agua: el equilibrio es cosa del agua
   (humedad-NOTAS.md). El «³» no lo trae una de las dos tipografías: se escribe «metro cúbico».
   Ojo con los números escritos con letra: la comprobación los cuenta como cifras («dos», «cuatro», «cero»). */
const T = {
  lang: 'es',

  ui: {
    'titulo': 'Relativa a qué',
    'descripcion': 'Una caja cerrada con un plato de agua: al calentarla, la humedad relativa sigue en el 100 % mientras quede agua y baja cuando el plato se acaba, sin que salga una gota. Y por qué la calefacción reseca el aire.',
    'subtitulo': 'La humedad relativa compara el agua que hay en el aire con la que habría si sobrase agua. Por eso baja al calentar una caja cerrada, aunque no salga ni una gota.',
    'pista': 'Sube la temperatura hasta que se acabe el plato.',
    'escena.caja': 'El dibujo de la sala: una caja cerrada de un metro cúbico con un plato de agua. Cada grano es una décima de gramo de agua: los que flotan están en el aire, los del fondo siguen en el plato y los apagados son los que faltan para el 100 %. Con ella, una gráfica de los gramos que hay en el aire según la temperatura. Todo lo que muestra está también en la lectura de abajo y se maneja con los controles.',
    'escena.aire': 'El dibujo de la sala: dos cajas con el mismo aire; en una, como está aquí, y en la otra, llevado a otra temperatura. Cada grano es una décima de gramo de agua, y los que se quedan en las paredes son rocío. Con ellas, una gráfica con el camino de ese aire y su punto de rocío. Todo lo que muestra está también en la lectura de abajo y se maneja con los controles.',

    'herramientas': 'Herramientas',
    'cerrar': 'Cerrar',
    'recorrido': 'Recorrido guiado',
    'recorrido.corto': 'Recorrido',
    'recorrido.tip': 'Recorrido guiado (r)',
    'recorrido.cerrar': 'Cerrar el recorrido',
    'anterior': 'Anterior',
    'siguiente': 'Siguiente',
    'fin': 'Terminar',
    'fuera': 'Fuera de la pantalla',
    'fuera.corto': 'Notas',
    'fuera.boton': 'Notas: fuera de la pantalla',
    'fuera.tip': 'Fuera de la pantalla (i)',
    'fuera.titulo': 'Fuera de la pantalla',
    'fuera.texto': 'De dónde sale cada cifra, qué simplifica la página y con qué grado de certeza se da cada cosa.',
    'ayuda': 'Ayuda',
    'ayuda.corto': 'Ayuda',
    'ayuda.tip': 'Ayuda (?)',

    'salas': 'Salas',
    'sala.caja': 'La caja',
    'sala.aire': 'El mismo aire',

    /* los mandos. Los de la sala 2 se ven con una palabra y se llaman, para quien no los ve, con su nombre entero */
    'm.t': 'Temperatura',
    'm.agua': 'Agua en la caja',
    'm.sin': 'Sin aire',
    'm.sin.tip': 'Sacar el aire de la caja (a)',
    'm.t1': 'Aquí',
    'm.t1.voz': 'Temperatura aquí',
    'm.h1': 'Humedad',
    'm.h1.voz': 'Humedad relativa aquí',
    'm.t2': 'Allí',
    'm.t2.voz': 'Temperatura allí',
    'm.casos': 'Ejemplos',

    /* el dibujo. Cada rótulo se escribe solo si cabe; de los que tienen versión corta (.c), la más larga que quepa */
    'cv.caja': 'caja cerrada de un metro cúbico',
    'cv.caja.c': 'un metro cúbico',
    'cv.caja.sin': 'caja cerrada de un metro cúbico, sin aire',
    'cv.caja.sin.c': 'un metro cúbico, sin aire',
    'cv.hr': 'humedad relativa',
    'cv.enaire': 'en el aire',
    'cv.vapor': 'en vapor',
    'cv.enplato': 'en el plato',
    'cv.faltan': 'faltan para el 100 %',
    'cv.faltan.c': 'faltan',
    'cv.mientras': 'Mientras quede agua,',
    'cv.mientras2': 'sigue en el 100 %.',
    'cv.acaba': 'Aquí se acaba el plato:',
    'cv.acaba2': 'desde aquí, baja.',
    'cv.sobra': 'con agua de sobra',
    'cv.fin': 'se acaba el plato',
    'cv.eje': 'gramos por metro cúbico',
    'cv.aqui': 'aquí',
    'cv.alli': 'allí',
    'cv.calculada': 'calculada',

    /* la lectura: frases sin datos */
    'lec.mientras': 'Mientras quede agua en el plato, la caja acaba en el 100 %, dándole tiempo.',
    'lec.calentar': 'Al calentar, el plato baja y el porcentaje no se mueve.',
    'lec.desde': 'Desde aquí, calentar más baja el porcentaje sin que salga ni una gota.',
    'lec.nigota': 'No ha salido ni una gota de la caja: ha subido lo que habría con agua de sobra.',
    'lec.sinaire': 'Sin aire en la caja, la cuenta da casi lo mismo: menos de un 0,5 % de diferencia.',
    'lec.yaesta': 'Aquí ya está en el 100 %: en cuanto se enfríe, le sobrará agua.',
    'lec.yaestaba': 'Este aire ya estaba en el 100 %: todo lo que se enfríe hace que le sobre agua.',
    'lec.bajocero': 'Su punto de rocío queda bajo cero, fuera de lo que cuenta esta página.',
    'lec.empana': 'Un poco más frío y le sobraría agua: así se empaña un cristal.',
    'lec.mueve': 'Cambia la temperatura de allí: el agua será la misma y el porcentaje, otro.',

    'ayuda.titulo': 'Qué estás viendo',
    'ayuda.caja': 'Sala 1. Una caja cerrada de un metro cúbico con un plato de agua. Cada grano es una décima de gramo: los que flotan son vapor, los del plato son agua líquida y los apagados, los que faltan para el 100 %, que son los que habría además con agua de sobra. La gráfica dice cuántos gramos hay en el aire a cada temperatura: la línea de trazos, con agua de sobra; la de color, con el agua de esta caja.',
    'ayuda.aire': 'Sala 2. Dos cajas con el mismo aire: en una, como está aquí; en la otra, llevado allí, a otra temperatura y sin cambiar de presión. Si al enfriarse pasa de su punto de rocío, los granos que sobran se quedan en las paredes. En la gráfica, el punto de color ámbar señala el punto de rocío.',
    'ayuda.casilla': 'Los mandos de temperatura avanzan de medio en medio grado, con una excepción: el paso más cercano al momento en que se acaba el plato, o al punto de rocío en la sala 2, da esa temperatura justa. Por eso, con 20 g de agua, entre 22 °C y 23 °C el mando marca 22,4 °C.',
    'ayuda.arrastrar': 'Arrastrar el dibujo',
    'ayuda.arrastrar.que': 'Cambiar la temperatura',
    'ayuda.vistas': 'La caja, el mismo aire',
    'ayuda.control': 'Subir o bajar la temperatura, que en la sala 2 es la de allí; con mayúsculas, a saltos de 5 °C',
    'ayuda.lados': 'Menos o más agua en la caja; en la sala 2, el ejemplo anterior o el siguiente',
    'ayuda.a': 'Sacar el aire de la caja o devolvérselo',
    'ayuda.ri': 'Recorrido guiado; fuera de la pantalla',
    'ayuda.cerrar': 'Cerrar ventanas y el recorrido',
    'ayuda.rigor': 'Qué es exacto y qué no. Todas las cifras son calculadas: salen de la fórmula de referencia de la presión de vapor del agua, con el vapor tratado como un gas ideal, y se quedan a un 0,1 % de un programa independiente (sin aire, a un 0,3 %). La caja se enseña en equilibrio, dándole tiempo. Los ejemplos de la sala 2 son situaciones elegidas, no medidas. Por debajo de 0 °C el agua se hiela, y la página no entra ahí.',
  },

  f: {
    paso: (i, total) => `${i} de ${total}`,

    /* el dibujo */
    cvGrano: g => `cada grano, ${g} de agua`,
    cvCalc: t => `calculada, a ${t}`,
    cvEnCaja: g => `${g} en la caja`,
    cvRocio: t => `rocío: ${t}`,
    cvAqui: (lugar, t) => `${lugar}, a ${t}`,
    cvAlli: (lugar, t) => `calculada: ${lugar}, a ${t}`,
    cvAlliC: t => `calculada, a ${t}`,
    cvEnAire: g => `${g} en el aire`,
    cvMismos: g => `los mismos ${g}`,
    cvFaltan: g => `faltan ${g} para el 100 %`,
    cvFaltanC: g => `faltan ${g}`,
    cvRocioG: g => `${g} de rocío`,

    /* La lectura de la sala 1. Cada escena tiene su titular (cajaAgua, cajaJusto, cajaSeca), con el nivel de la cifra, y una
       versión breve (…B) para donde solo hay un renglón. sin: a la caja se le ha sacado el aire, y no se habla de él */
    cajaAgua: (h, a, p, sin) => `Humedad calculada: ${h}, con ${a} ${sin ? 'en vapor' : 'en el aire'} y ${p} en el plato.`,
    cajaAguaB: (h, a, p, sin) => `Calculada: ${h}; ${a} ${sin ? 'en vapor' : 'en el aire'}, ${p} en el plato.`,
    cajaJusto: (h, t) => `Humedad calculada: ${h}, y a ${t} se acaba el plato.`,
    cajaJustoB: (h, t) => `Calculada: ${h}; a ${t} se acaba el plato.`,
    cajaSeca: (h, a, tp, sin) => `Humedad calculada: ${h}, con ${a} ${sin ? 'en vapor' : 'en el aire'} de los ${tp} que habría con agua de sobra.`,
    cajaSecaB: (h, a, tp) => `Calculada: ${h}; ${a} de los ${tp} con agua de sobra.`,
    cajaToda: (g, sin) => `Los ${g} de agua de la caja ${sin ? 'son ya vapor' : 'están ya en el aire'}.`,
    cajaFaltan: (t, f) => `A ${t} faltan ${f} para el 100 %.`,

    /* La lectura de la sala 2: aireCambia, cuando no sobra agua; aireCasi, si el porcentaje redondeado no cambia; aireMoja y
       aireMojaYa, cuando sobra; aireJusto, en el punto de rocío; aireIgual, a la misma temperatura */
    aireCambia: (h1, h2, g) => `La humedad calculada pasa del ${h1} al ${h2}, con los mismos ${g} de agua.`,
    aireCambiaB: (h1, h2, g) => `Calculada: del ${h1} al ${h2}, con los mismos ${g}.`,
    aireCasi: (h, g) => `La humedad calculada apenas cambia: ${h}, con los mismos ${g} de agua.`,
    aireCasiB: (h, g) => `Calculada: ${h}, con los mismos ${g}.`,
    aireMoja: (h1, h2, r) => `La humedad calculada pasa del ${h1} al ${h2}, y sobran ${r}, que se quedan en gotas.`,
    aireMojaB: (h1, h2, r) => `Calculada: del ${h1} al ${h2}; sobran ${r}.`,
    aireMojaYa: (h, r) => `La humedad calculada sigue en el ${h}, y sobran ${r}, que se quedan en gotas.`,
    aireMojaYaB: (h, r) => `Calculada: sigue en el ${h}; sobran ${r}.`,
    aireJusto: (h1, h2, td) => `La humedad calculada pasa del ${h1} al ${h2} justo a ${td}, el punto de rocío de este aire.`,
    aireJustoB: (h2, td) => `Calculada: ${h2} justo a ${td}, su punto de rocío.`,
    aireIgual: h => `Humedad calculada: ${h} aquí y allí, a la misma temperatura.`,
    aireIgualB: h => `Calculada: ${h} aquí y allí.`,
    aireSube: (t2, tp) => `Calentar no quita agua: sube lo que habría con agua de sobra, que a ${t2} son ${tp} en ese volumen.`,
    aireBaja: (t2, tp) => `Enfriar no añade agua: baja lo que habría con agua de sobra, que a ${t2} son ${tp} en ese volumen.`,
    aireRocio: td => `Este aire llegaría al 100 % a ${td}: es su punto de rocío.`,
    aireLlega: td => `Este aire llega al 100 % a ${td}, su punto de rocío; más frío, el agua que sobra deja de ser vapor.`,
    aireQuedan: (t2, a, g) => `A ${t2} quedan ${a} en el aire de los ${g} que traía.`,
    aireLleva: g => `Lleva ${g} de agua, justo lo que habría a esa temperatura con agua de sobra.`,

    /* lo que solo dice el dibujo, para quien no lo ve: va detrás de la lectura, en un párrafo escondido */
    masGrano: g => `Cada grano del dibujo es ${g} de agua.`,
    masCurva: (g0, t0, g1, t1, g2, t2) => `La gráfica enseña lo que habría con agua de sobra en un metro cúbico: ${g0} a ${t0}, ${g1} a ${t1} y ${g2} a ${t2}.`,
    masFin: (g, t) => `Con ${g} de agua, el plato de esta caja se acaba a ${t}, según la cuenta.`,
    masCrece: p => `Allí, ese aire ocupa un ${p} más que aquí.`,
    masMengua: p => `Allí, ese aire ocupa un ${p} menos que aquí.`,
  },

  casos: {
    'calefaccion': 'Calefacción',
    'cristal': 'Cristal frío',
    'espejo': 'Espejo del baño',
    'sotano': 'Sótano',
  },

  lugares: {
    'calefaccion': ['la calle', 'en casa'],
    'cristal': ['la habitación', 'junto al cristal'],
    'espejo': ['tras la ducha', 'junto al espejo'],
    'sotano': ['la calle', 'en el sótano'],
  },

  cert: {
    calc: ['Cálculo', 'Sale de la fórmula de referencia; la comprobación de la exposición lo repite y lo coteja con otro programa.'],
    ref: ['Dato de referencia', 'Fórmula o hecho publicado por quien lo define o lo mantiene, leído en su fuente.'],
    conv: ['Definición', 'No se mide ni se calcula: es lo que se ha acordado llamar así.'],
    mod: ['Modelo', 'Una simplificación que hace esta página: se dice cuál es y qué deja fuera.'],
    eje: ['Ejemplo', 'Una situación elegida para enseñar algo, con cifras de partida redondas; no es una medida.'],
  },

  notas: {
    'cuenta': { n: 'De dónde sale la cuenta', d: 'La presión del vapor que queda en equilibrio con el agua líquida se calcula con la formulación IAPWS-IF97 (su ecuación 30), y lo poco que le añade el aire, con el ajuste de Greenspan de 1976. El vapor se trata como un gas ideal. Con agua de sobra, en un metro cúbico hay 4,9 g de vapor a 0 °C, 17,4 g a 20 °C y 51,3 g a 40 °C: en esos cuarenta grados se multiplica por 10,5.' },
    'precision': { n: 'Cuánto afina', d: 'Cotejada con un programa de referencia independiente, CoolProp, la cuenta con aire se queda entre 0 y 40 °C alrededor de un 0,1 % por debajo: la última cifra de los gramos puede cambiar en una décima. Sin aire se aparta más, hasta un 0,3 % a 40 °C, unos 0,15 g, porque trata el vapor como un gas ideal y no lo es del todo.' },
    'definicion': { n: 'Qué se compara', d: 'La humedad relativa compara el vapor que hay con el que habría, a esa misma temperatura, en equilibrio con agua líquida: es la definición que usa la Organización Meteorológica Mundial, con presiones de vapor. El 100 % no es un tope del aire sino ese equilibrio: por encima, el vapor que sobra vuelve a ser agua.' },
    'aire': { n: 'Con aire o sin él', d: 'El equilibrio es cosa del agua, no del aire: en una caja sin aire, el vapor se queda casi en la misma cantidad. El aire, a una atmósfera, añade menos de un 0,5 %: a 30 °C, 30,5 g por metro cúbico con aire y 30,4 g sin él. Decir que el aire caliente «admite» más agua es una manera de hablar: lo que cambia con la temperatura es cuánto se evapora el agua.' },
    'tiempo': { n: 'Dándole tiempo', d: 'La caja se enseña siempre en equilibrio, como si después de cada cambio se esperase lo que hiciera falta. En una caja de verdad, llegar al 100 % lleva su tiempo, que depende del tamaño del plato y de si el aire se mueve. Cuánto tarda no lo calcula esta página.' },
    'presion': { n: 'La segunda sala, a presión constante', d: 'En la sala 2 el aire cambia de temperatura sin cambiar de presión, que es lo que le pasa al que entra en una casa: al calentarse de 0 a 20 °C ocupa un 7 % más, y por eso la segunda caja se dibuja algo mayor. Su humedad queda en el 26 %; encerrado en una caja rígida habría quedado en el 28 %. Lo que falta para el 100 % se cuenta para el volumen que ocupa ese aire.' },
    'cero': { n: 'Dónde empieza y dónde acaba', d: 'Por debajo de 0 °C el agua se hiela y el equilibrio es con el hielo, que es otra cuenta: la página no baja de ahí. Si un punto de rocío cae bajo cero, lo dice y no da la cifra. Por arriba se queda en 40 °C, que basta para el aire de una casa y para un día de verano.' },
    'espejo': { n: 'El espejo que se empaña', d: 'Enfriar una superficie hasta que se empaña y leer su temperatura es como miden los higrómetros de espejo enfriado, que dan el punto de rocío directamente. Los describe la guía de instrumentos de la Organización Meteorológica Mundial, su publicación n.º 8.' },
    'casos': { n: 'Los ejemplos', d: 'Los cuatro ejemplos de la sala 2 (la calefacción, el cristal frío, el espejo del baño y el sótano) son situaciones elegidas para esta página, con temperaturas y humedades redondas: no son medidas de ninguna casa. Lo que sale de ellas sí es cálculo.' },
    'salon': { n: 'Cuánta agua hay en una habitación', d: 'Una habitación de 50 metros cúbicos a 20 °C y con un 50 % de humedad tiene en el aire unos 430 g de agua: menos de medio litro, todo en vapor, que no se ve.' },
  },

  pasos: {
    'caja': { n: 'Una caja cerrada', d: 'Un metro cúbico de aire, cerrado, con 20 g de agua en un plato. Cada grano es una décima de gramo. Según la cuenta, a 10 °C se evaporan 9,4 g y ahí se para: la humedad relativa es del 100 %. Los otros 10,6 g siguen en el plato.' },
    'calentar': { n: 'Calentar con agua de sobra', d: 'A 20 °C hay 17,4 g en el aire y solo 2,6 g en el plato, y el porcentaje no se ha movido: sigue en el 100 %. Mientras quede agua líquida, haga frío o calor, la caja acaba en el 100 %.' },
    'acaba': { n: 'El plato se acaba', d: 'A 22,4 °C se evapora el último grano: los 20 g están en el aire y la humedad sigue en el 100 %. Este es el momento interesante: desde aquí ya no hay de dónde sacar más agua.' },
    'baja': { n: 'Y ahora baja', d: 'A 30 °C la humedad relativa es del 66 %, y de la caja no ha salido ni una gota: siguen los mismos 20 g. Lo que ha cambiado es con qué se compara: con agua de sobra, a 30 °C habría 30,5 g. Los granos apagados son los 10,5 g que faltan.' },
    'relativa': { n: 'Relativa a qué', d: 'A 40 °C, un 39 %. «Relativa» quiere decir eso: lo que hay en el aire comparado con lo que habría a esa temperatura con agua de sobra, que a 40 °C son 51,3 g. Por eso el mismo porcentaje no dice la misma agua en invierno que en verano.' },
    'sinaire': { n: 'Sin aire', d: 'Ahora se saca el aire de la caja y se deja solo el agua. La cuenta da casi lo mismo: un 66 % a 30 °C, con menos de un 0,5 % de diferencia en lo que habría con agua de sobra. No es que el aire «admita» más o menos agua: es el agua, que se evapora más cuanto más caliente está.' },
    'calefaccion': { n: 'Por qué la calefacción reseca', d: 'Aire de la calle a 0 °C y con un 100 % de humedad: lleva 4,9 g de agua en un metro cúbico. Entra en casa y se calienta hasta 20 °C. Sigue llevando los mismos 4,9 g, pero a 20 °C eso es un 26 %. La calefacción no le ha quitado agua.' },
    'rocio': { n: 'El punto de rocío', d: 'Al revés: aire a 20 °C y con un 50 %, que se enfría. Con la misma agua, el porcentaje sube, y a 9,3 °C llega al 100 %. Esa temperatura es su punto de rocío. Hay higrómetros que lo miden así: enfrían un espejo hasta que se empaña y leen su temperatura.' },
    'cristal': { n: 'El cristal que se empaña', d: 'El mismo aire junto a un cristal a 5 °C, por debajo de su punto de rocío. Ya no puede seguir toda el agua como vapor: de los 8,7 g, 2,2 g se quedan en gotas y el aire sigue en el 100 %. Es lo que empaña una ventana en invierno.' },
    'sotano': { n: 'El sótano en verano', d: 'Aire de verano, a 30 °C y con un 70 %, que baja a un sótano a 18 °C. Su punto de rocío es de 23,9 °C: en el sótano le sobran 6,7 g por cada metro cúbico que entra. Por eso ventilar un sótano fresco un día de bochorno puede mojarlo en vez de secarlo.' },
    'desierto': { n: 'Seco no es sin agua', d: 'Aire de desierto: 35 °C y un 20 %. Parece seco, y lleva 8,0 g de agua por metro cúbico, más que el vapor de una niebla a 5 °C, que son 6,8 g. Si de noche se enfría hasta 5 °C, pasa por su punto de rocío, a 8,7 °C, y deja 1,8 g de rocío.' },
  },
};
