/* Textos de las notas en español, el original. La adaptación al inglés es notas-textos.en.js: mismas claves y mismas
   cifras, no las mismas palabras.
   ui      interfaz de la sección: índice, cabecera y pie de cada nota, enlaces desde la portada y las exposiciones
   expos   nombre de cada exposición, como en su propio archivo de textos
   cert    niveles de certeza de una cifra
   notas   una entrada por nota (la clave es su id en notas-data.js):
     titulo        el de la página; va también en buscadores y redes
     descripcion   una frase para buscadores y redes, y para el índice
     entrada       el párrafo que abre la nota; es lo que lleva la imagen para compartir, así que es corto
     cuerpo        bloques, en orden: ['h', título de apartado], ['p', párrafo], ['fig', figura]
     figs          por figura: alt (lo que se ve, para quien no la ve), pie y sus rótulos
     boton         a dónde lleva el botón final
     cifras        las que da la nota, con lo que son y su nivel de certeza: [cifra, qué es, nivel]
     fuentes       de dónde salen
   Lo que lleva cifras es una función de c, las cifras de la nota ya escritas en español (notas-data.js las calcula):
   ninguna cifra calculada se teclea aquí.
   Dentro de un texto: _énfasis_, [enlace a la exposición](#clave de «enlaces» en notas-data.js) y
   [enlace externo](https://…). Los miles se escriben con espacio normal; el ensamblado lo hace fino. */
const T = {
  lang: 'es',

  ui: {
    'seccion': 'Notas',
    'indice.titulo': 'Notas',
    'indice.descripcion': 'Textos cortos que salen de las exposiciones: una pregunta, su respuesta con las cifras a la vista y un enlace para comprobarla.',
    'indice.entrada': 'Cada nota responde a una pregunta y acaba dentro de una exposición, donde se puede comprobar.',
    'inicio': 'Portada',
    'nota.de': n => `Sale de la exposición [«${n}»](#)`,
    'cta.titulo': 'Compruébalo',
    'cta.abrir': n => `Abrir «${n}»`,
    'cta.soloEs': '',
    'cifras.titulo': 'Las cifras de esta nota',
    'fuentes.titulo': 'Fuentes',
    'todas': 'Todas las notas',
    'pie': 'Código con licencia MIT y contenidos con licencia CC BY-SA 4.0. Las fuentes están en el [repositorio](https://github.com/adelrvsrz-code/laboratorio-digital).',
    'fecha': (d, m, a) => `${d} de ${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][m - 1]} de ${a}`,
    'portada.titulo': 'Notas',
    'portada.todas': 'Todas las notas',
    'expo.leer': 'Para leer con calma:',
    'feed.titulo': n => `${n}: notas`,
    'feed.enlace': 'Seguir las notas (Atom)',
  },

  expos: {
    'escalas': 'Órdenes de magnitud',
    'luna': 'La misma Luna',
    'espectro': 'El espectro',
    'ondas': 'Suma de ondas',
    'doce': 'Por qué doce notas',
  },

  cert: {
    mat: 'Resultado exacto',
    ref: 'Dato de referencia',
    conv: 'Convenio',
    est: 'Estimación',
    deb: 'En debate',
  },

  notas: {
    'piano': {
      titulo: 'Por qué un piano nunca está del todo afinado',
      descripcion: c => `Doce quintas puras no caben en siete octavas: sobran ${c.coma}. Un piano recién afinado reparte ese sobrante entre todas sus quintas, y se oye.`,
      entrada: () => 'Un piano recién afinado tiene todas las quintas algo cortas y todas las terceras mayores bastante largas. No es un descuido: es lo que cuesta tener doce teclas por octava.',
      cuerpo: c => [
        ['h', 'La cuenta que no cierra'],
        ['p', 'Los intervalos que sirven de referencia son proporciones sencillas entre frecuencias. El doble es la octava, 2:1, y una vez y media, la quinta, 3:2. Afinados así se llaman puros, y se reconocen al oído porque el sonido se queda quieto: no bate.'],
        ['p', `El problema aparece al encadenarlos. Si se sube de quinta pura en quinta pura, a las 12 quintas se llega casi a la nota de partida, 7 octavas más arriba. Casi. Medido en cents, la unidad de los afinadores, con 1 200 por octava y 100 por cada semitono del piano, 12 quintas puras suman ${c.quintas} y 7 octavas, ${c.octavas}. Sobran ${c.coma}, cerca de un cuarto de semitono. Ese sobrante tiene nombre: coma pitagórica.`],
        ['p', `No es un error de redondeo que desaparezca afinando con más cuidado. Una quinta multiplica la frecuencia por 3/2 y una octava, por 2. Para que una pila de quintas coincidiera con una pila de octavas, una potencia de 3 tendría que ser igual a una potencia de 2, y eso no pasa nunca: la primera es impar y la segunda, par. Aquí las que casi coinciden son ${c.tres} y ${c.dos}.`],
        ['fig', 'circulo'],
        ['h', 'Dónde se esconde el sobrante'],
        ['p', 'Un teclado tiene 12 teclas por octava y con ellas el círculo tiene que cerrarse, así que la coma hay que quitarla de algún sitio. Cada manera de hacerlo es una afinación.'],
        ['p', `La más antigua de las tres que siguen deja 11 quintas puras y carga toda la coma en la que cierra el círculo. Esa queda ${c.coma} corta y suena tan áspera que se la llama [quinta del lobo](#lobo).`],
        ['p', `Los teclados de los siglos XVI y XVII prefirieron cuidar las terceras. En el temperamento mesotónico cada quinta se estrecha ${c.meso}, y con eso 8 terceras mayores quedan puras. A cambio el lobo empeora, ${c.loboMeso} largo, y hay [acordes que es mejor no tocar](#mesotonico).`],
        ['p', `El piano de hoy usa la tercera salida, el temperamento igual: repartir la coma a partes iguales entre las 12 quintas. Cada una queda ${c.igual} corta y cada semitono multiplica la frecuencia por lo mismo, la raíz duodécima de 2, que vale ${c.raiz}. No hay lobo y todas las tonalidades suenan igual.`],
        ['fig', 'reparto'],
        ['h', 'Lo que se paga'],
        ['p', `Igual de bien y también igual de mal. La quinta apenas lo acusa: en el do central, la de do a sol bate una vez cada ${c.batQuinta} segundos, despacio. La tercera mayor, sí. La pura mide ${c.pura} cents y la del piano, 400: sale ${c.tercera} larga, y de do a mi bate unas ${c.batTercera} veces por segundo. Es un temblor rápido al que estamos tan hechos que pasa por ser el sonido normal de un acorde.`],
        ['p', 'Los batidos de esta nota son los de unas cuerdas ideales, con armónicos exactos. Las de un piano de verdad son rígidas, sus armónicos salen algo altos y el afinador lo compensa abriendo un poco las octavas. Eso cambia los batidos de cada instrumento, no la cuenta: la coma hay que repartirla igual.'],
        ['p', 'Leerlo no basta. En la exposición se puede [apilar las quintas](#quintas) hasta ver el hueco, afinar el teclado de las tres maneras y oír cómo bate el mismo acorde en cada una.'],
      ],
      figs: {
        'circulo': {
          alt: c => `Un círculo que representa la octava, con 12 quintas puras marcadas una tras otra. La línea que las une no vuelve al punto de partida: acaba ${c.coma} más allá.`,
          pie: () => 'Doce quintas puras, llevadas a una sola octava, que es la vuelta entera. Los números dicen en qué orden se llega a cada nota.',
          r: c => ({ inicio: 'principio', fin: 'tras 12 quintas', hueco: `${c.coma} de más` }),
        },
        'reparto': {
          alt: c => `Tres filas de 12 barras, una por afinación. En la pitagórica, 11 quintas puras y una ${c.coma} corta. En la mesotónica, 11 quintas ${c.meso} cortas y una ${c.loboMeso} larga. En la igual, 12 quintas ${c.igual} cortas.`,
          pie: () => 'Lo que se aparta de la pura cada una de las 12 quintas del círculo, en cents y con la misma escala en las tres filas. Hacia abajo, corta; hacia arriba, larga. La última barra es la quinta que cierra el círculo.',
          r: () => ({ pitagorica: 'Pitagórica', mesotonico: 'Mesotónica', igual: 'Igual', pura: 'pura' }),
        },
      },
      boton: 'El teclado, en temperamento igual y con el sonido a un toque.',
      cifras: c => [
        [c.coma, `La coma pitagórica: lo que 12 quintas puras se pasan de 7 octavas. Su razón exacta es ${c.tres}/${c.dos}.`, 'mat'],
        [c.igual, `Lo que se estrecha cada quinta en el temperamento igual, la coma entre 12. De ahí sale la raíz duodécima de 2, ${c.raiz}.`, 'mat'],
        [c.tercera, `Lo que se pasa la tercera mayor del piano, de 400 cents, sobre la pura, de ${c.pura}.`, 'mat'],
        [`${c.meso} y ${c.loboMeso}`, 'Mesotónico de cuarto de coma, en su forma de libro: lo que se estrecha cada una de sus 11 quintas y lo que se pasa la que queda. Deja 8 terceras mayores puras.', 'mat'],
        [`${c.batQuinta} s y ${c.batTercera} por segundo`, `Batidos de la quinta y de la tercera mayor sobre el do central, a ${c.doHz} Hz. Exactos para cuerdas ideales; en un piano real cambian de un instrumento a otro.`, 'est'],
        ['440 Hz', 'El la del que sale ese do. Lo fija la norma ISO 16, de 1975: podría haber sido otro.', 'conv'],
        ['XVI y XVII', 'Los siglos del temperamento mesotónico en los teclados. Pietro Aaron publicó en 1523 una afinación de ese tipo y Francisco de Salinas describió con precisión la de cuarto de coma en 1577.', 'ref'],
      ],
      fuentes: [
        'Los intervalos, las comas y los batidos son cálculo propio, hecho con las mismas funciones que usa la exposición. La comprobación del laboratorio repite la coma con enteros exactos.',
        'Pietro Aaron, _Thoscanello de la musica_ (Venecia, 1523), libro II, capítulo 41; Francisco de Salinas, _De musica libri septem_ (Salamanca, 1577). Consultados a través de fuentes secundarias: M. Lindley, «An historical survey of meantone temperaments to 1620»; Encyclopaedia Britannica, «Tuning and temperament»; Wikipedia, «Quarter-comma meantone».',
        'ISO 16:1975, _Acoustics — Standard tuning frequency (Standard musical pitch)_.',
        'Sobre las octavas abiertas de un piano real: Jaatinen y Pätynen, _Journal of the Acoustical Society of America_ (2022).',
      ],
    },
  },
};
