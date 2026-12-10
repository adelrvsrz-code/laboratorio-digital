/* Textos en español de «Por qué doce notas». Hay un archivo como este por idioma (doce-textos.<idioma>.js) y todos
   tienen las mismas claves y dicen las mismas cifras: lo comprueba doce-check.js.
     ui          textos fijos: los de la plantilla (marcadores t:clave) y los que pide doce-app.js
     f           frases con datos dentro; son funciones porque el orden de las palabras cambia con el idioma.
                 Las cifras llegan ya escritas en el formato del idioma (base-fmt.js), con su unidad
     solfa       nombre de las siete notas, de do a si; los sostenidos y bemoles los añade doce-app.js
     intervalos  nombre de cada intervalo de la sala 1
     afinaciones nombre de cada afinación de la sala 3
     cert        niveles de certeza de las notas: [nombre, qué significa]
     notas       «fuera de la pantalla»: n (título) y d (texto propio)
     pasos       paradas del recorrido guiado: n (título) y d (texto)
   Los miles de las cifras escritas a mano se teclean con un espacio normal; la base lo convierte al cargar.
   Ojo con los números escritos con letra: la comprobación los cuenta como cifras («dos», «doce», «once»). */
const T = {
  lang: 'es',

  ui: {
    'titulo': 'Por qué doce notas',
    'descripcion': 'Una cuerda, sus armónicos y una cuenta que no cierra: por qué la octava se parte en doce notas y qué se paga por ello. Con sonido: se oye la diferencia entre una quinta pura y una temperada.',
    'subtitulo': 'Los intervalos salen de los armónicos de una cuerda, las quintas puras nunca vuelven al principio y cada afinación esconde el hueco a su manera.',
    'pista': 'Arrastra el puente y enciende el sonido.',
    'escena': 'El dibujo de la sala: las cuerdas y sus armónicos, el círculo de la octava con las quintas apiladas o el círculo de las doce notas. Todo lo que muestra está también en la lectura de abajo y se maneja con los controles.',

    'herramientas': 'Herramientas',
    'cerrar': 'Cerrar',
    'recorrido': 'Recorrido guiado',
    'recorrido.tip': 'Recorrido guiado (r)',
    'recorrido.cerrar': 'Cerrar el recorrido',
    'anterior': 'Anterior',
    'siguiente': 'Siguiente',
    'fin': 'Terminar',
    'fuera': 'Fuera de la pantalla',
    'fuera.tip': 'Fuera de la pantalla (i)',
    'fuera.titulo': 'Fuera de la pantalla',
    'fuera.texto': 'De dónde sale todo esto y con qué grado de certeza se da cada cifra.',
    'ayuda': 'Ayuda',
    'ayuda.tip': 'Ayuda (?)',

    'salas': 'Salas',
    'sala.cuerda': 'La cuerda',
    'sala.quintas': 'Las quintas',
    'sala.teclado': 'El reparto',
    'pasos2': 'Cómo se parte la octava',
    'paso.quintas': 'Quintas puras',
    'paso.partes': 'Partes iguales',
    'sonido': 'Sonido',
    'sonido.tip': 'Encender o apagar el sonido (s)',

    'barras': 'Una barra por cada número de quintas o de partes. Con las flechas se cambia de barra.',
    'teclas': 'Teclado de una octava. Con las flechas se cambia de tecla.',
    'puente': 'Puente',
    'intervalos': 'Llevar el puente a un intervalo',
    'tipo': 'Qué versión del intervalo',
    'pura': 'pura',
    'temperada': 'temperada',
    'parciales': 'Armónicos',
    'voz': 'Qué cuerda suena',
    'voz.a': 'entera',
    'voz.b': 'corta',
    'voz.ab': 'ambas',
    'n.quintas': 'Quintas',
    'n.partes': 'Partes',
    'escala': 'Oír la escala',
    'oye': 'Qué intervalo suena',
    'oye.q': 'quinta',
    'oye.t': 'tercera',
    'cadaquinta': 'Cada quinta',
    'afinaciones': 'Afinaciones con nombre',
    'modo': 'Qué suena al elegir una tecla',
    'modo.nota': 'nota',
    'modo.quinta': 'quinta',
    'modo.tercera': 'tercera',
    'modo.acorde': 'acorde',

    'cv.lupa': 'junto al principio, ampliado',
    'cv.lupa.q': 'junto a la quinta pura, ampliado',
    'cv.lupa.t': 'junto a la tercera pura, ampliado',
    'cv.sinbatido': 'sin batido',
    'cv.aspero': 'demasiado rápido para contarlo',
    'cv.fuera': 'fuera, las quintas',
    'cv.dentro': 'dentro, las terceras mayores',

    'lec.unisono': 'Sin acortar la cuerda, ambas dan la misma nota.',
    'lec.nada': 'Ningún armónico de una nota cae cerca de uno de la otra.',
    'lec.seno': 'Con un solo armónico por nota no queda nada que pueda chocar: el batido casi desaparece.',
    'lec.record': 'Ninguna cadena más corta se acerca tanto.',
    'lec.recordp': 'Ninguna división menor acierta tanto con la quinta.',
    'lec.lobo': 'Es la quinta del lobo.',

    'ayuda.titulo': 'Qué estás viendo',
    'ayuda.cuerda': 'Sala 1. Hay una cuerda entera y otra igual a la que un puente acorta y hace sonar más aguda. Debajo, los armónicos de cada una sobre la misma regla de frecuencias: las púas de arriba son los de la entera y las de abajo, los de la corta. Donde una púa cae justo sobre otra, las notas comparten ese armónico. Donde casi cae, la suma sube y baja: es el batido, y la tira de abajo lo dibuja pasando.',
    'ayuda.quintas': 'Sala 2. El círculo es una octava: una vuelta entera devuelve a la misma nota. Cada trazo es una quinta pura, y al pasar de 12 los puntos siguen en un anillo más pequeño. La lupa amplía los alrededores del principio. En «Partes iguales» la octava se corta en trozos idénticos y se mide cuánto se desvían de las puras la quinta (3:2) y la tercera mayor (5:4).',
    'ayuda.teclado': 'Sala 3. Las 12 notas, puestas por quintas en un círculo. El anillo de fuera son sus quintas y el de dentro, la tercera mayor de cada nota. En ambos, blanco es pura, azul es corta y naranja es larga, y el trazo es más grueso cuanto más se desvía. El mando estrecha o ensancha 11 quintas a la vez; la que falta, de sol♯ a mi♭, se queda con lo que sobre.',
    'ayuda.sonido': 'El sonido está apagado hasta que lo pides. Las notas se sostienen para que dé tiempo a oír los batidos lentos. Cada nota lleva sus 8 primeros armónicos, cada cual más débil que el anterior; en la sala 1 puedes dejarle de 1 a 12. La altura de referencia es el la de 440 Hz.',
    'ayuda.arrastrar': 'Arrastrar el puente',
    'ayuda.arrastrar.que': 'Acortar o alargar la cuerda',
    'ayuda.vistas': 'La cuerda, quintas puras, partes iguales, el reparto',
    'ayuda.control': 'Mover el control principal de la sala',
    'ayuda.lados': 'Armónicos, quintas, partes o tecla: uno menos, uno más',
    'tecla.espacio': 'Espacio',
    'ayuda.espacio': 'Encender o apagar el sonido',
    'ayuda.e': 'Oír la escala, en la sala 2',
    'ayuda.ri': 'Recorrido guiado; fuera de la pantalla',
    'ayuda.cerrar': 'Cerrar ventanas y el recorrido',
    'ayuda.rigor': 'Qué es exacto y qué no. Las razones, los cents, las comas y los batidos se calculan sin aproximar, para notas cuyos armónicos son múltiplos exactos: una cuerda ideal. Las de un piano son rígidas, sus armónicos salen algo altos y por eso se afina con las octavas un poco abiertas. Que unas notas suenen bien juntas cuando sus armónicos coinciden es un modelo que explica mucho, no una ley. Un batido se puede contar hasta unas 15 veces por segundo; más rápido se oye como aspereza, y ese límite cambia con la altura y con quien escucha. El sonido es sintetizado, no grabado, y lo que sale por el altavoz depende del aparato.',
  },

  f: {
    paso: (i, total) => `${i} de ${total}`,
    cvLarga: f => `cuerda entera, ${f}`,
    cvCorta: f => `con puente, ${f}`,
    tecla: nota => `Tecla ${nota}`,
    barraQ: (n, dist) => `${n} quintas: a ${dist} del principio`,
    barraP: (n, q, t) => `${n} partes: la quinta, a ${q} de la pura; la tercera, a ${t}`,

    cuerdaPura: (nombre, razon, parte) => `${T.f.mayus(nombre)} pura, ${razon}: la cuerda corta mide ${parte} de la entera.`,
    cuerdaTemp: (nombre, cents, dif, mas) => `${T.f.mayus(nombre)} temperada: ${cents}, ${dif} ${mas ? 'más' : 'menos'} que la pura.`,
    cuerdaCerca: (cents, dif, mas, nombre) => `La cuerda corta suena ${cents} por encima de la entera: ${dif} ${mas ? 'más' : 'menos'} que la ${nombre} pura.`,
    cuerdaLibre: cents => `La cuerda corta suena ${cents} por encima de la entera.`,
    mayus: s => s.charAt(0).toUpperCase() + s.slice(1),

    coincide: (k, m, f) => `El armónico ${k} de la nota grave y el ${m} de la aguda coinciden en ${f}: sin batido.`,
    bate: (k, m, f1, f2, veces) => `El armónico ${k} de la grave (${f1}) y el ${m} de la aguda (${f2}) baten ${veces} veces por segundo.`,
    bateLento: (k, m, f1, f2, seg) => `El armónico ${k} de la grave (${f1}) y el ${m} de la aguda (${f2}) dan un batido cada ${seg} segundos.`,
    aspero: (k, m, dif) => `El armónico ${k} de la grave y el ${m} de la aguda quedan a ${dif}: demasiado para contar batidos, se oye aspereza.`,
    notasBaten: (f1, f2, veces) => `Las notas, de ${f1} y ${f2}, baten ${veces} veces por segundo.`,
    notasLento: (f1, f2, seg) => `Las notas, de ${f1} y ${f2}, dan un batido cada ${seg} segundos.`,
    notasAspero: (f1, f2) => `Las notas, de ${f1} y ${f2}, están demasiado cerca para sonar limpias y demasiado lejos para contar batidos.`,

    cadena: (n, dist, encima, una) => `Tras ${una ? 'una quinta pura' : n + ' quintas puras'} caes ${dist} por ${encima ? 'encima' : 'debajo'} de donde empezaste.`,
    pasos2: (n, v1, c1, v2, c2) => `Las ${n} notas dejan pasos de dos tamaños: ${v1} de ${c1} y ${v2} de ${c2}.`,
    pasos3: (n, v1, c1, v2, c2, v3, c3) => `Las ${n} notas dejan pasos de tres tamaños: ${v1} de ${c1}, ${v2} de ${c2} y ${v3} de ${c3}.`,

    partes: (n, paso) => `La octava en ${n} partes iguales de ${paso}.`,
    parteQ: (m, dif, larga) => `La quinta más parecida, ${m} pasos, queda ${dif} ${larga ? 'larga' : 'corta'}.`,
    parteT: (m, dif, larga) => `La tercera mayor, ${m} pasos, ${dif} ${larga ? 'larga' : 'corta'}.`,

    afPura: (a, b, dif) => `Once quintas puras; la que cierra el círculo, de ${a} a ${b}, queda ${dif} corta.`,
    afIgual: dif => `Las doce quintas, iguales: ${dif} cortas cada una. No hay lobo.`,
    afGeneral: (dif, largas, a, b, lobo, loboLargo) => `Once quintas ${dif} ${largas ? 'largas' : 'cortas'}; la que cierra el círculo, de ${a} a ${b}, sale ${lobo} ${loboLargo ? 'larga' : 'corta'}.`,
    desv: (dif, larga) => dif == null ? 'pura' : `${dif} ${larga ? 'larga' : 'corta'}`,
    selNota: (nota, f) => `Suena el ${nota}, a ${f}.`,
    selQuinta: (a, b, desv) => `De ${a} a ${b}, quinta ${desv}.`,
    selTercera: (a, b, desv) => `De ${a} a ${b}, tercera mayor ${desv}.`,
    selAcorde: (nota, q, t) => `${T.f.mayus(nota)} mayor: quinta ${q}; tercera ${t}.`,
    ritmo: (tipo, x) => tipo === 'quieto' ? 'no bate' : tipo === 'lento' ? `un batido cada ${x} segundos` : tipo === 'bate' ? `${x} batidos por segundo` : 'áspera',
    acordeBate: (q, t) => `La quinta: ${q}. La tercera: ${t}.`,
  },

  solfa: ['do', 're', 'mi', 'fa', 'sol', 'la', 'si'],

  intervalos: {
    'octava': 'octava',
    'quinta': 'quinta',
    'cuarta': 'cuarta',
    'tercera': 'tercera mayor',
    'tercera-menor': 'tercera menor',
  },

  afinaciones: {
    'pitagorica': 'pitagórica',
    'igual': 'igual',
    'mesotonico': 'mesotónico',
  },

  cert: {
    mat: ['Resultado exacto', 'Se demuestra o se calcula; no depende de ninguna medida.'],
    ref: ['Dato de referencia', 'Hecho documentado en fuentes primarias o en estudios que las citan.'],
    conv: ['Convenio', 'Valor fijado por una norma o por una teoría; podría haber sido otro.'],
    est: ['Estimación', 'Valor aproximado, que cambia de una persona a otra.'],
    deb: ['En debate', 'Los especialistas no se han puesto de acuerdo.'],
  },

  notas: {
    'coma': { n: 'La coma pitagórica', d: 'Doce quintas puras suben casi lo mismo que siete octavas, pero no lo mismo: se pasan 23,46 cents, cerca de un cuarto de semitono. La razón exacta es 531 441/524 288, una potencia de tres entre una potencia de dos, y por eso no puede valer uno: ninguna cadena de quintas puras cierra jamás.' },
    'cent': { n: 'El cent', d: 'La unidad con la que aquí se mide todo. Una octava son 1 200 cents y un semitono del piano, 100. Lo usó Alexander Ellis en 1885 para comparar las escalas de pueblos de todo el mundo, y desde entonces es la regla común de quien estudia afinaciones.' },
    'la': { n: 'El la de 440', d: 'Que el la suene a 440 Hz es un convenio: lo fija la norma ISO 16, de 1975. Aquí la cuerda entera de la sala 1 es ese la una octava más abajo, a 220 Hz, y de él se derivan el fa de la sala 2 y el do de la sala 3.' },
    'pitagoras': { n: 'Lo que se atribuye a Pitágoras', d: 'La afinación por quintas puras lleva su nombre, pero Pitágoras no dejó nada escrito y lo que se cuenta de él es muy posterior. El texto pitagórico más antiguo en el que aparecen las razones de la octava, la quinta y la cuarta, 2:1, 3:2 y 4:3, es de Filolao, nacido cien años después.' },
    'mesotonico': { n: 'El temperamento mesotónico', d: 'En 1523 Pietro Aaron publicó en Venecia una manera de afinar el teclado que parte de una tercera mayor justa y estrecha las quintas; Francisco de Salinas la describió con precisión en Salamanca en 1577. En su forma más conocida, la de cuarto de coma, cada quinta se estrecha 5,38 cents, la cuarta parte de lo que cuatro quintas puras se pasan de una tercera mayor pura: quedan 8 terceras puras, 11 quintas iguales y un lobo.' },
    'igual': { n: 'La raíz duodécima de dos', d: 'Para que las 12 quintas sean iguales, cada semitono tiene que multiplicar la frecuencia por la raíz duodécima de 2: 1,059463. La calculó Zhu Zaiyu, príncipe de la dinastía Ming, en un tratado de 1584. Simon Stevin llegó a lo mismo entre 1585 y 1608, en un manuscrito que no se imprimió hasta 1884.' },
    'bach': { n: '«Bien temperado» no es «igual»', d: 'En 1722 Bach tituló «El clave bien temperado» una colección de preludios y fugas en las 24 tonalidades. Tocar en todas pedía un teclado afinado para ello. Pero «bien temperado» no quiere decir necesariamente «igual», y qué afinación tenía en mente sigue en discusión.' },
    'cincuenta-y-tres': { n: 'Cincuenta y tres', d: 'Con 53 quintas puras se llega casi exactamente a 31 octavas: sobran 3,62 cents. Lo observó Jing Fang en China en el siglo I antes de nuestra era, y Nicholas Mercator en el XVII. Robert Bosanquet hizo construir en 1872–1873 un armonio con la octava en 53 partes iguales y 84 teclas por octava; pertenece a la colección del Museo de Ciencias de Londres.' },
    'consonancia': { n: 'Por qué suena bien', d: 'No está cerrado. Helmholtz lo explicó en 1863 por los batidos entre armónicos, y Plomp y Levelt lo precisaron en 1965. Un estudio de 2010 apunta más bien a que el conjunto se parezca a los armónicos de una sola nota, y otro de 2016 encontró un pueblo de la Amazonia boliviana al que consonancias y disonancias le agradan por igual.' },
    'umbral': { n: 'Dos cents no se oyen: se cuentan', d: 'Tocadas una tras otra, dos notas tienen que diferir entre unos 3 y unos 10 cents, según la altura, el volumen y quien escucha, para notar que no son la misma. Tocadas a la vez basta mucho menos: el batido delata los 2 cents que le faltan a la quinta temperada.' },
    'otras': { n: 'Doce no es la única respuesta', d: 'La teoría de la música india cuenta 22 śrutis desiguales por octava; la árabe moderna, 24 cuartos de tono; la turca mide los intervalos en comas, 53 por octava. Son teorías: en la práctica, cada tradición afina con más matices de los que caben en un número.' },
  },

  pasos: {
    'octava': { n: 'La mitad de la cuerda', d: 'Dos cuerdas iguales; a una se le pone un puente justo en la mitad. Lo que queda vibra el doble de rápido y suena una octava más arriba. Todos sus armónicos caen sobre armónicos de la cuerda entera: por eso las notas se funden en una sola.' },
    'quinta': { n: 'Dos tercios: la quinta', d: 'Con el puente a 2/3, la cuerda corta vibra 3 veces por cada 2 de la entera: es la quinta pura. El armónico 3 de la entera y el 2 de la corta coinciden en 660 Hz, y el 6 con el 4, en 1 320 Hz. Nada choca.' },
    'quinta-piano': { n: 'La quinta de un piano', d: 'En un piano la quinta mide 700 cents: 1,96 menos que la pura. Los armónicos que antes coincidían quedan ahora en 660 Hz y 659,3 Hz, y su suma sube y baja despacio: un batido cada 1,3 segundos. Enciende el sonido y espera a oírlo.' },
    'tercera-piano': { n: 'La tercera de un piano', d: 'La tercera mayor pura es 5:4. La del piano mide 400 cents, 13,69 más, y aquí no hay que esperar: el armónico 5 de la entera y el 4 de la corta baten 8,7 veces por segundo. Es lo que se paga por tener 12 notas iguales.' },
    'seno': { n: 'Sin armónicos no hay choque', d: 'La misma quinta temperada, pero con un solo armónico por cuerda. Ya no queda ninguna pareja de armónicos que pueda chocar, y el batido casi desaparece. El batido no está en las notas: está en sus armónicos.' },
    'cinco': { n: 'Apilar quintas', d: 'Ahora las notas se fabrican con quintas puras, bajando una octava cada vez que hace falta. Tras 5 quintas se ha pasado por las notas de la escala pentatónica y se cae a 90,2 cents del principio: lejos de cerrar.' },
    'siete': { n: 'Las teclas blancas', d: 'Tras 7 quintas se ha pasado por las notas de las teclas blancas, separadas por 5 pasos de 203,9 cents y 2 de 90,2. Tampoco se vuelve a casa: se cae 113,7 cents por encima del principio, en lo que será una tecla negra.' },
    'doce': { n: 'Doce: casi', d: 'Tras 12 quintas la octava queda cortada en pasos casi iguales, de 113,7 y 90,2 cents, y se cae a solo 23,46 cents del principio. Casi cierra, pero no: ese hueco es la coma pitagórica. Si suenan a la vez el principio y el final, baten 2,4 veces por segundo.' },
    'cincuenta-y-tres': { n: 'Seguir apilando', d: 'Añadir quintas no arregla nada durante mucho tiempo: hasta las 41, ninguna cadena se acerca más que la de 12. Con 53 el hueco baja a 3,62 cents, un batido cada 2,7 segundos, pero harían falta 53 teclas por octava.' },
    'igualar': { n: 'Repartir el hueco', d: 'La salida: cerrar el círculo a la fuerza. La octava se parte en 12 pasos idénticos de 100 cents y cada quinta carga con su parte de la coma: queda 1,96 cents corta, un batido cada 1,7 segundos. A cambio, la tercera mayor sale 13,69 cents larga.' },
    'treinta-y-una': { n: 'Otras particiones', d: 'Doce no es la única división que funciona. Con 31 partes la tercera mayor queda a 0,78 cents de la pura, pero la quinta empeora: 5,18 cents corta. Con 53 aciertan ambas. Doce es la más pequeña que da una quinta casi perfecta.' },
    'pitagorica': { n: 'Dejar el hueco en un sitio', d: 'Otra salida, más antigua: afinar 11 quintas puras y dejar que la que cierra el círculo cargue con toda la coma. De sol♯ a mi♭ queda 23,46 cents corta y suena áspera: es la quinta del lobo.' },
    'mesotonico': { n: 'Salvar las terceras', d: 'Los teclados de los siglos XVI y XVII prefirieron cuidar las terceras. Si cada quinta se estrecha 5,38 cents, cuatro quintas seguidas, de do a mi, dan una tercera mayor pura, y con ella quedan puras las de otros siete acordes mayores. Es el temperamento mesotónico.' },
    'lobo': { n: 'Lo que cuesta', d: 'Lo que ganan esos acordes lo pagan los demás. En sol♯ mayor la quinta es la del lobo, 35,7 cents larga, y la tercera se pasa 41,1. Con esta afinación hay acordes que es mejor no tocar.' },
    'igual': { n: 'Todas iguales', d: 'El temperamento igual reparte la coma entre las 12 quintas: 1,96 cents cada una. No hay lobo y todas las tonalidades suenan igual: igual de bien, y con la misma tercera 13,69 cents larga, que en este do bate 10 veces por segundo. Es el compromiso sobre el que hoy se afinan pianos y guitarras.' },
  },
};
