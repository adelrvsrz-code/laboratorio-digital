/* Textos en español de «Suma de ondas». Hay un archivo como este por idioma (ondas-textos.<idioma>.js) y todos
   tienen las mismas claves y dicen las mismas cifras: lo comprueba ondas-check.js.
     ui       textos fijos: los de la plantilla (marcadores t:clave) y los que pide ondas-app.js
     f        frases con datos dentro; son funciones porque el orden de las palabras cambia con el idioma.
              Las cifras llegan ya escritas en el formato del idioma (base-fmt.js)
     formas   nombre de cada forma de partida; «trazo» es la curva del visitante
     objetos  lo que gira en la sala 3: su nombre (n) y las palabras con que las frases hablan de sus palas
     cert     niveles de certeza de las notas: [nombre, qué significa]
     notas    «fuera de la pantalla»: n (título) y d (texto propio)
     pasos    paradas del recorrido guiado: n (título) y d (texto)
   Los miles de las cifras escritas a mano se teclean con un espacio normal; la base lo convierte al cargar. */
const T = {
  lang: 'es',

  ui: {
    'titulo': 'Suma de ondas',
    'descripcion': 'Dibuja una curva y mira cómo la reconstruyen unas ruedas que giran; mídela a saltos y descubre cuándo las muestras cuentan una onda que no estaba, y por qué en un vídeo una rueda gira al revés.',
    'subtitulo': 'Cualquier curva que se repite es una suma de ondas simples. Dibuja la tuya, quítale armónicos y mídela a saltos.',
    'pista': 'Dibuja aquí tu propia curva: arrastra de lado a lado.',
    'escena': 'La curva, la suma de los armónicos encendidos y las ruedas que la dibujan. Se dibuja arrastrando con el ratón o el dedo; con el teclado, elige una forma de partida y edita las barras de los armónicos.',
    'escena.tono': 'Un tono medido a intervalos iguales y la onda más lenta que pasa por sus muestras; al lado, el mismo tono como una rueda. Al arrastrar se mueve el cursor.',
    'escena.muestras': 'La curva, las muestras que se toman de ella y la curva más lenta que pasa por todas. Se dibuja arrastrando con el ratón o el dedo.',

    'herramientas': 'Herramientas',
    'cerrar': 'Cerrar',
    'recorrido': 'Recorrido guiado',
    'recorrido.tip': 'Recorrido guiado (r)',
    'recorrido.corto': 'Recorrido',
    'recorrido.cerrar': 'Cerrar el recorrido',
    'recorrido.guarda': 'Tu curva se guarda: está en «tu trazo».',
    'anterior': 'Anterior',
    'siguiente': 'Siguiente',
    'fin': 'Terminar',
    'notas': 'Fuera de la pantalla',
    'notas.tip': 'Fuera de la pantalla (i)',
    'notas.corto': 'Notas',
    'notas.boton': 'Notas: fuera de la pantalla',
    'notas.titulo': 'Fuera de la pantalla',
    'notas.texto': 'Dónde aparece todo esto y con qué grado de certeza se da cada cifra.',
    'ayuda': 'Ayuda',
    'ayuda.tip': 'Ayuda (?)',
    'ayuda.corto': 'Ayuda',

    'salas': 'Salas',
    'sala.curva': 'La curva',
    'sala.muestras': 'Las muestras',
    'sala.aspas': 'Las aspas',
    'objetos': 'Qué gira',
    'pasos2': 'Qué se mide',
    'paso.tono': 'Un tono',
    'paso.muestras': 'Tu trazo',
    'leyenda': 'Líneas del dibujo. Pulsa una para oírla.',
    'oir.largo': 'Óyelo con poco volumen',
    'oir.corto': 'Óyelo bajito',
    'oir.aviso': 'Empieza con poco volumen; mejor con auriculares.',
    'ley.trazo': 'tu trazo',
    'ley.tono': 'el tono',
    'ley.muestras': 'según las muestras',

    'barras': 'Armónicos, uno por barra. Con las flechas se cambia de barra y de altura; con la barra espaciadora se quita o se pone.',
    'armonicos': 'Cuántos se suman',
    'armonicos.que': 'Cuántos armónicos se suman',
    'muestras': 'Muestras por ciclo',
    'filtro': 'Filtrar antes de medir',
    'formas': 'Forma de partida',
    'tono': 'Frecuencia del tono, en veces el ritmo de muestreo',
    'play': 'Mover',
    'pausa': 'Pausar',
    'play.que': 'Mover la animación',
    'pausa.que': 'Pausar la animación',
    'play.tip': 'Pausar o mover la animación (espacio)',
    'cursor': 'Posición del cursor',
    'deshacer': 'Deshacer',
    'cero': 'Empezar de nuevo',
    'ruedas': 'las ruedas que la dibujan',
    'ruedas.tono': 'el tono, visto como una rueda',
    'ciclo': 'un ciclo',
    'ciclo.dibuja': 'un ciclo · arrastra encima para dibujar el tuyo',
    'limite': 'límite',
    'eje.mitad': 'mitad',
    'eje.ritmo': 'ritmo de muestreo',
    'eje.ritmo.c': 'ritmo',
    'eje.doble': 'el doble',

    'velocidad': 'Velocidad',
    'camara': 'Fotos por segundo',
    'palas': 'Cuántos radios o aspas tiene',
    'larga': 'Fotos largas',
    'lenta': 'Despacio',
    'foto': 'Pasar una foto',
    'foto.tip': 'Pasar una foto, con el vídeo parado (flecha derecha)',
    'asp.pasa': 'lo que pasa',
    'asp.graba': 'lo que graba la cámara',
    'asp.parada': 'parada',
    'asp.borron': 'un borrón',
    'asp.duda': ['no se sabe hacia dónde', 'no se sabe'],
    'asp.vps': 'vueltas por segundo',
    'asp.eje': ['la línea es lo que enseña el vídeo: en las franjas, al revés; en los puntos, parada', 'en las franjas, al revés; en los puntos, parada'],
    'asp.onda': ['la misma cuenta que en la sala 2: lo que pasa por un punto fijo de la rueda, con una muestra en cada foto', 'la misma cuenta que en la sala 2'],

    'lec.nada': ['Sin armónicos solo queda el valor medio: una línea recta.', ''],
    'lec.limite': ['Dos muestras por ciclo, justas: es el límite.', 'Un poco más rápido y las muestras empezarán a contar otra onda.'],

    'ayuda.titulo': 'Qué estás viendo',
    'ayuda.curva': 'La línea de trazos es un ciclo de tu curva; a los lados asoman sus repeticiones. La línea continua es la suma de los armónicos encendidos: ondas simples que caben una, dos, tres veces… en el ciclo. Cada armónico es una rueda: su radio es su amplitud y da tantas vueltas por ciclo como indica su número. Puestas una sobre otra, la altura de la punta de la última es la altura de la curva.',
    'ayuda.barras': 'Cada barra es la amplitud de un armónico. Púlsala para quitarlo o ponerlo; arrástrala para cambiar su altura, y el trazo cambia con ella. La curva y las barras son dos maneras de escribir lo mismo.',
    'ayuda.muestras': 'En la sala 2 la señal solo se mira a intervalos iguales. La línea continua es la curva más lenta que pasa por todas las muestras: lo que devolvería una reconstrucción ideal. En «Tu trazo», la barra hueca es el armónico del trazo y la llena, el que cuentan las muestras.',
    'ayuda.aspas': 'En la sala 3 hay dos copias de la misma rueda. La gris gira de verdad; la de color es lo que queda en el vídeo de una cámara que le hace fotos sueltas. Entre dos fotos no hay nada: quien mira junta cada radio con el que tiene más cerca en la foto anterior y, como todos son iguales, no sabe si es el mismo. Un hueco es lo que hay de un radio al siguiente. En el mando de la velocidad, la línea quebrada es lo que enseña el vídeo: en las franjas sombreadas gira al revés y, en cada punto, parece parada.',
    'ayuda.sonido': 'Cada línea se puede oír pulsando su nombre, arriba. El ciclo se repite 220 veces por segundo; el tono de la sala 2 se oye con un ritmo de 2 000 muestras por segundo. Empieza con poco volumen; mejor con auriculares.',
    'ayuda.arrastrar': 'Arrastrar sobre la curva',
    'ayuda.arrastrar.que': 'Dibujar el trazo',
    'ayuda.deshacer': 'Deshacer, igual que el botón',
    'ayuda.vistas': 'La curva, un tono, tu trazo a saltos, las aspas',
    'ayuda.control': 'Más o menos armónicos, frecuencia, muestras o velocidad',
    'ayuda.cursor': 'Mover el cursor por el ciclo; en la sala 3, pasar las fotos de una en una',
    'tecla.espacio': 'Espacio',
    'ayuda.espacio': 'Pausar o mover la animación',
    'ayuda.oir': 'Oír la línea continua, o callarla',
    'ayuda.ri': 'Recorrido guiado; fuera de la pantalla',
    'ayuda.cerrar': 'Cerrar ventanas y el recorrido',
    'ayuda.rigor': 'Qué es exacto y qué no. Con todos los armónicos, la suma pasa por los puntos del trazo sin error. «Cualquier curva» quiere decir cualquier curva periódica razonable: en un salto la suma converge, pero se pasa siempre un 9 % del salto. La energía es la media de los cuadrados de la curva, sin contar su valor medio. Al oírla, el altavoz solo recibe los 96 primeros armónicos. Y el trazo que viaja en el enlace es una copia de 128 puntos: reconocible, no idéntica. En la sala 3 la cuenta es exacta para radios idénticos y fotos instantáneas; los km/h salen de las medidas nominales de un neumático, y con otro cambian. Tu pantalla también va a saltos: si da menos imágenes por segundo que fotos hace la cámara, todo se ve más lento, y el dibujo lo dice.',
    'ayuda.encuesta': 'En la sala 2, de la curva solo se conocen unas cuantas muestras. Una encuesta hace eso mismo con un país, y lo que puede fallar está en',
    'ayuda.encuesta.ver': 'Cuánto margen tiene una encuesta',
    'ayuda.mareas': 'La marea de un puerto también es una suma de ondas: la Luna y el Sol ponen los ritmos, y la costa decide cuánto cuenta cada uno. Se ve en',
    'ayuda.mareas.ver': 'Dos mareas al día',
  },

  f: {
    leySuma: (n, cuantos) => cuantos === 0 ? 'solo el valor medio' : cuantos === 1 ? 'una sola onda' : `suma de ${n} armónicos`,
    oir: nombre => `Oír ${nombre}`,
    cuenta: (n, total) => `${n} de ${total}`,
    paso: (i, total) => `${i} de ${total}`,
    armonico: k => `Armónico ${k}`,
    barra: (amp, puesto) => `amplitud ${amp}${puesto ? '' : ', quitado'}`,
    barraMedida: (amp, medida) => `${amp} en la curva, ${medida} según las muestras`,
    barraFuera: amp => `${amp} en la curva; no cabe en las muestras`,
    gibbs: pct => `+${pct} del salto`,

    rotulo: nb => [`Altura de cada armónico · llena, en la suma · se ven los ${nb} primeros`, `Altura de cada armónico · se ven los ${nb} primeros`],
    rotuloMedido: nb => [`Altura de cada armónico · hueca, en el trazo; llena, en las muestras · se ven los ${nb} primeros`, 'Hueca, en el trazo; llena, en las muestras'],
    suma: (n, pct, uno) => uno ? `Con un solo armónico, la suma recoge el ${pct} de la energía de la curva.` : `Con ${n} armónicos, la suma recoge el ${pct} de la energía de la curva.`,
    exacta: (n, puntos) => [`Con los ${n} armónicos, la suma pasa por los ${puntos} puntos de la curva.`, 'No es una aproximación: es la misma curva escrita de otra manera.'],
    salto: pct => `Junto a cada salto se pasa un ${pct} del salto, y eso no mejora por muchos armónicos que añadas.`,

    tonoBien: (r, mpc) => [`Con ${mpc} muestras por ciclo basta: se ve el tono de verdad.`, `Va a ${r} veces el ritmo de muestreo, y ninguna onda más lenta pasa por los mismos puntos.`],
    tonoAlias: (r, mpc, ra, atras) => ['Se ve una onda más lenta, que no estaba.', `El tono va a ${r} veces el ritmo de muestreo: le tocan ${mpc} muestras por ciclo, menos de dos, y por esos puntos pasa también una onda de ${ra} veces el ritmo${atras ? '. En la rueda, cada destello la encuentra un poco antes: parece girar al revés.' : '.'}`],
    tonoQuieto: doble => ['Para las muestras, el tono no se mueve.', `Va justo ${doble ? 'al doble del' : 'al'} ritmo de muestreo: cada muestra lo encuentra en el mismo punto del ciclo.`],
    tonoOido: (ritmo, fr, fa) => `Para oírlo, el ritmo es de ${ritmo} muestras por segundo: el tono suena a ${fr} y lo que cuentan las muestras, a ${fa}.`,
    tonoOidoGrave: (ritmo, fr) => `Para oírlo, el ritmo es de ${ritmo} muestras por segundo: el tono suena a ${fr}; lo que cuentan las muestras es demasiado grave para oírse.`,

    muestras: (m, k) => `Con ${m} muestras por ciclo se distinguen los armónicos hasta el ${k}.`,
    cabe: s => ['Las muestras cuentan la curva prácticamente entera.', `${s} Por encima no queda casi nada.`],
    plegado: (k, a, s) => [`El armónico ${k} no cabe y se cuenta como el\u00a0${a}.`, `${s} El ${k} no desaparece: deja las mismas muestras que el ${a}.`],
    plegadoMedia: (k, s) => [`El armónico ${k} no cabe y se cuenta como valor medio.`, `${s} El ${k} no desaparece: todas las muestras lo encuentran en el mismo punto.`],
    filtrado: (k, s) => ['Con el filtro, nada de lo que sale es inventado.', `${s} Los armónicos desde el ${k} se quitan antes de medir: lo que queda es más suave que la curva, pero es cierto.`],

    /* Sala 3. Las cifras llegan escritas, con su unidad si la llevan. palas: «5 radios»; p: las palabras de lo que gira
       (objetos); sola: tiene una sola pala; lejos: entre dos fotos pasa un hueco entero o más; varios: la pala cae junto
       al sitio de otra que no es la de delante; marca: hay una pala marcada y a ella se la sigue bien; corta: 0, la frase
       entera; 1, con el detalle breve; 2, con el detalle en una línea; 3, solo la conclusión, en su versión breve. Un hueco es lo que hay de una pala a
       la siguiente */
    aspPalas: (n, p) => `${n} ${n === '1' ? p.una : p.varias}`,
    aspCamara: c => `${c} fotos por segundo`,
    aspMenos: (palas, p) => `Quitar ${p.un}: ahora hay ${palas}`,
    aspMas: (palas, p) => `Añadir ${p.un}: ahora hay ${palas}`,
    aspTope: (palas, mas) => mas ? `No caben más de ${palas}` : `No puede haber menos de ${palas}`,
    aspUnos: x => `unos ${x}`,
    aspVps: x => x === '1' ? '1 vuelta por segundo' : `${x} vueltas por segundo`,
    aspEscena: (palas, v, c, p, marca, larga, lenta) => `Dos ruedas iguales, de ${palas}. Una gira como gira de verdad, a ${v}; la otra es lo que graba una cámara que le hace ${c} fotos por segundo.${marca ? ` ${p.Un} va de otro color.` : ''}${larga ? ' Cada foto dura hasta que empieza la siguiente.' : ''}${lenta ? ' Se ve despacio, foto a foto.' : ''}`,
    aspRotReal: (v, f) => f ? [`${v} · unas ${f}`, v] : [v, v],
    aspRotVideo: (fa, atras) => atras ? [`${fa}, al revés`, 'al revés'] : [fa, 'hacia delante'],
    aspPantalla: (imagenes, pct) => [`Tu pantalla da unas ${imagenes} imágenes por segundo: aquí todo va al ${pct} de su velocidad`, `todo va al ${pct} de su velocidad`],

    aspQuieta: c => ['Está parada de verdad.', `Dale velocidad: la cámara le hace ${c} fotos por segundo.`],
    aspBien: (v, r, corta) => [`A ${v}, el vídeo no engaña.`, corta > 2 ? '' : corta > 1 ? `Entre dos fotos pasa ${r} de un hueco.` : `Entre dos fotos pasa ${r} de un hueco, menos de la mitad` + (corta ? '.' : ': el camino más corto es el de verdad, y se ve girar como gira.')],
    aspMedio: (v, r, lejos, p, sola, marca, corta) => [
      marca ? (corta > 2 ? `A ${v}, solo lo dice la marca.` : `A ${v}, solo la marca dice hacia dónde gira.`) : `A ${v}, no se sabe hacia dónde gira.`,
      corta > 2 ? '' : corta > 1 ? `Entre dos fotos ${lejos ? `pasan ${r} huecos` : `pasa ${r} de un hueco`}.` : `Entre dos fotos ${lejos ? `pasan ${r} huecos` : `pasa ${r} de un hueco`}: ${sola ? `${p.el} cae enfrente de donde estaba` : `${p.cada} cae entre dos de la foto anterior`}` + (corta ? '.' : `${sola ? '' : ', a medio camino'}, y tan corto es un camino como el otro.`)],
    aspParada: (v, c, palas, fk, k, p, sola, marca, corta) => [
      marca ? (corta > 2 ? `A ${v}, solo se mueve la marca.` : `A ${v}, en el vídeo solo se mueve la marca: salta de ${p.un} a ${p.otro}.`) : (corta > 2 ? `A ${v}, parada en el vídeo.` : `A ${v}, en el vídeo está parada.`),
      corta > 2 ? '' : corta > 1 ? `Entre dos fotos ${k === '1' ? 'pasa justo un hueco' : `pasan justo ${k} huecos`}.` : `${k === '1' ? '' : `${k} × `}${c} fotos por segundo ÷ ${palas} = ${fk}` + (corta ? '.' : `: entre dos fotos ${k === '1' ? 'pasa justo un hueco' : `pasan justo ${k} huecos`}, y ${sola ? `${p.el} cae donde estaba` : `${p.cada} cae donde estaba ${k === '1' ? p.delante : p.otro}`}.`)],
    aspAtras: (v, r, varios, d, p, sola, marca, corta) => [
      marca ? (corta > 2 ? `A ${v}, solo la marca va hacia delante.` : `A ${v}, en el vídeo ${p.los} van al revés y la marca, hacia delante.`) : (corta > 2 ? `A ${v}, al revés en el vídeo.` : `A ${v}, en el vídeo gira al revés.`),
      corta > 2 ? '' : corta > 1 ? `Entre dos fotos ${varios ? `pasan ${r} huecos` : `pasa ${r} de un hueco`}.` : `Entre dos fotos ${varios ? `pasan ${r} huecos` : `pasa ${r} de un hueco`}: ${sola ? p.el : p.cada} cae ${d} de hueco antes de donde estaba${sola ? '' : ` ${varios ? p.otro : p.delante}`}` + (corta ? '.' : ', y eso es lo que parece que ha retrocedido.')],
    aspDelante: (v, r, varios, d, p, sola, marca, corta) => [
      marca ? (corta > 2 ? `A ${v}, la marca adelanta a ${p.los}.` : `A ${v}, en el vídeo la marca adelanta a ${p.los}.`) : (corta > 2 ? `A ${v}, más despacio en el vídeo.` : `A ${v}, en el vídeo gira hacia delante, pero más despacio.`),
      corta > 2 ? '' : corta > 1 ? `Entre dos fotos pasan ${r} huecos.` : `Entre dos fotos pasan ${r} huecos: ${sola ? p.el : p.cada} cae ${d} de hueco después de donde estaba${sola ? '' : ` ${varios ? p.otro : p.delante}`}` + (corta ? '.' : ', y eso es lo único que parece que ha avanzado.')],
    aspBorron: (v, r, lejos, p, sola, corta) => [
      corta > 2 ? `A ${v}, un borrón.` : `A ${v}, con fotos largas sale un borrón.`,
      corta > 2 ? '' : corta ? `Mientras dura la foto, ${sola ? p.el : p.cada} barre ${lejos ? `${r} huecos` : `${r} de un hueco`}.`
        : `Cada foto dura hasta que empieza la siguiente, y en ese tiempo ${sola ? p.el : p.cada} barre ${lejos ? `${r} huecos` : `${r} de un hueco`}: lo que iba a engañar se borra antes de quedar en la foto. Es el filtro de la sala 2.`],
    /* f: las vueltas de verdad, con su unidad, si el mando va en km/h, y entonces fa llega sin unidad; si no, fa la lleva */
    aspSeVe: (f, fa, atras) => f ? `Da unas ${f}; en el vídeo, ${fa}${atras ? ' al revés' : ''}.` : `En el vídeo da ${fa}${atras ? ', al revés' : ''}.`,
    aspGira: f => `Da unas ${f}.`,
    aspMarca: (r1, vueltas, fiel, corta) => fiel
      ? (corta ? `La marca da ${r1} de vuelta entre dos fotos: a ella se la sigue bien.` : `La marca es otra rueda, de una sola pieza: entre dos fotos da ${r1} de vuelta, menos de media, y a ella se la sigue bien.`)
      : (corta ? 'A esta velocidad engaña hasta la marca.' : `A esta velocidad engaña hasta la marca: entre dos fotos da ${vueltas ? `${r1} vueltas` : `${r1} de vuelta`}, y eso ya es media o más.`),
    aspEstela: p => `Con fotos largas, ${p.los} salen con estela.`,
  },

  formas: {
    trazo: 'tu trazo',
    seno: 'seno',
    cuadrada: 'cuadrada',
    sierra: 'diente de sierra',
    triangulo: 'triángulo',
    rizada: 'seno con rizo',
  },

  objetos: {
    coche: { n: 'Coche', una: 'radio', varias: 'radios', un: 'un radio', Un: 'Un radio', el: 'el radio', cada: 'cada radio', los: 'los radios', delante: 'el de delante', otro: 'otro', marcar: 'Marcar uno', marca: 'Marca' },
    aspas: { n: 'Aspas', una: 'aspa', varias: 'aspas', un: 'un aspa', Un: 'Un aspa', el: 'el aspa', cada: 'cada aspa', los: 'las aspas', delante: 'la de delante', otro: 'otra', marcar: 'Marcar una', marca: 'Marca' },
  },

  cert: {
    mat: ['Resultado exacto', 'Se demuestra o se calcula; no depende de ninguna medida.'],
    ref: ['Dato de referencia', 'Hecho documentado en fuentes primarias u oficiales.'],
    conv: ['Convenio', 'Valor fijado por una norma; podría haber sido otro.'],
    est: ['Estimación', 'Valor aproximado, que cambia de un caso a otro.'],
    deb: ['En debate', 'Lo que se observa está medido; su explicación, no: los estudios no coinciden.'],
  },

  notas: {
    'mareas': { n: 'Una máquina de sumar ondas', d: 'En 1872 William Thomson, el futuro lord Kelvin, diseñó una máquina de poleas y manivelas que sumaba 10 ondas, una por cada ritmo del Sol y de la Luna que mueve el mar, y dibujaba la marea de un puerto: un año entero en unas 4 horas. Las ruedas de la sala 1 hacen lo mismo con tu trazo.' },
    'fourier': { n: 'Una suma que costó aceptar', d: 'Joseph Fourier la presentó en París en 1807, en una memoria sobre cómo se propaga el calor por un sólido: cualquier reparto de temperatura podía escribirse como una suma de senos. Lagrange y Laplace pusieron objeciones, y el libro que la desarrolla no se publicó hasta 1822.' },
    'gibbs': { n: 'El pico que no se va', d: 'Junto a un salto, la suma se pasa siempre de largo: un 9 % del salto, por muchos armónicos que se añadan. El pico se estrecha, pero no baja. Lo calculó Henry Wilbraham en 1848 y pasó casi inadvertido; Willard Gibbs lo explicó de nuevo en la revista Nature entre 1898 y 1899, y lleva su nombre.' },
    'teorema': { n: 'Más de dos muestras por ciclo', d: 'Si una señal no contiene nada más rápido que cierta frecuencia, basta medirla a más del doble de ese ritmo para reconstruirla entera. El primer enunciado claro que se conoce es de Ogura, en 1920, que para la demostración remitió a un libro; la escribieron, cada uno por su lado, Kotélnikov en 1933 y Shannon en 1949. La fórmula con que se rellena entre medida y medida es más antigua: Whittaker la estudió en 1915. Nyquist había rozado la idea en 1928, y es su nombre el que suele llevar el límite.' },
    'cd': { n: 'El disco compacto', d: 'Guarda 44 100 muestras de sonido por segundo, así que no puede contener nada más agudo que la mitad: 22 050 Hz. La cifra es un convenio: tenía que superar el doble de lo que oímos, y el valor exacto se heredó de los equipos de vídeo con los que se grababa el sonido digital.' },
    'oido': { n: 'El oído', d: 'Un oído joven y sano alcanza desde unos 20 Hz hasta unos 20 000 Hz. El límite agudo baja con los años: en un adulto suele quedarse algo antes.' },
    'telefono': { n: 'La voz del teléfono', d: 'La telefonía digital clásica toma 8 000 muestras por segundo, así que nada por encima de 4 000 Hz puede viajar por ella. De hecho solo deja pasar la voz entre 300 y 3 400 Hz, y por eso suena «a teléfono».' },
    'cine': { n: 'Las cámaras', d: 'El cine toma 24 fotos por segundo, y la norma internacional de la televisión de ultra alta definición admite 24, 25, 30, 50 y 60, además de 100 y 120. Son convenios, y cada foto es una muestra: si los radios de una rueda avanzan casi un hueco entero entre dos fotos, en la pantalla parecen retroceder un poco. Es la sala 3, y es lo que le pasa al tono de la sala 2.' },
    'rueda': { n: 'La rueda del coche', d: 'Es un neumático de medida 205/55 R16: 205 mm de ancho, un perfil del 55 % y una llanta de 16 pulgadas. Con sus medidas nominales salen unos 63 cm de diámetro y 1,99 m de contorno; con 5 radios y 24 fotos por segundo, las paradas caen a unos 34, 69 y 103 km/h. Al rodar, cargado, el neumático mide algo menos: por eso «unos», y por eso cada coche tiene las suyas.' },
    'luz': { n: 'Cuando parpadea la luz', d: 'Sin cámara también puede haber quien muestree: la luz. La de muchas lámparas sube y baja con la corriente de la red, 50 o 60 veces por segundo, o el doble. Si ese ritmo coincide con el de algo que gira, se ve parado: es el efecto estroboscópico, que la Comisión Internacional de la Iluminación definió en 2016, entre los efectos de una luz que fluctúa.' },
    'ojo': { n: 'A simple vista', d: 'Con luz continua y sin cámara, a veces también se ve girar al revés una rueda. Un estudio de 1996 lo tomó como señal de que la vista trabaja como el cine, con una serie de episodios; otro, de 2008, puso a prueba esa idea, la descartó y lo atribuye a los detectores de movimiento del cerebro, que compiten entre sí. No hay acuerdo, y esta sala no lo simula: aquí quien muestrea es la cámara.' },
  },

  pasos: {
    'una-onda': { n: 'Una rueda', d: 'Una rueda que gira a ritmo constante. La altura de su punta, a medida que pasa el tiempo, dibuja la onda más simple que hay. Todo lo demás se hace sumando ruedas como esta.' },
    'cuadrada-1': { n: 'Una forma que no se le parece', d: 'Una onda cuadrada no se parece en nada a la anterior. Con un solo armónico, la suma solo acierta con el ritmo: está arriba cuando la cuadrada está arriba y abajo cuando está abajo.' },
    'cuadrada-5': { n: 'Tres ruedas', d: 'Se añaden el armónico 3 y el 5, cada uno más pequeño y más rápido que el anterior. El 2 y el 4 no hacen falta: en esta forma valen cero. La suma ya tiene hombros.' },
    'gibbs': { n: 'El pico que no se va', d: 'Con 64 armónicos la suma se pega a la cuadrada, salvo junto a los saltos: ahí se pasa siempre un 9 % del salto. Más armónicos estrechan el pico, pero no lo rebajan.' },
    'trazo': { n: 'Una curva a mano', d: 'Lo mismo vale para una curva dibujada a mano. Con 6 armónicos ya se la reconoce. Dibuja la tuya encima, y prueba a quitar barras: cada una es una rueda.' },
    'exacta': { n: 'Todos a la vez', d: 'El trazo son 1 024 puntos y tiene 512 armónicos. Con todos encendidos, la suma pasa por todos los puntos: no es una aproximación, es la misma curva escrita de otra manera.' },
    'tono-bien': { n: 'Medir a saltos', d: 'Ahora la señal solo se mira de vez en cuando, a intervalos iguales. A este tono le tocan 5 muestras en cada ciclo, y con ellas basta: ninguna onda más lenta pasa por los mismos puntos.' },
    'tono-limite': { n: 'El límite', d: 'Con 2 muestras por ciclo, justas, todavía se le ve subir y bajar. Es el límite: hacen falta más de 2 muestras por ciclo para no confundir un tono con otro.' },
    'tono-alias': { n: 'La onda que no estaba', d: 'El tono es ahora casi tan rápido como las muestras, y por esos puntos pasa también una onda lenta. Es la que se ve. En la rueda, cada destello la encuentra un poco antes que el anterior: parece girar al revés.' },
    'tono-quieto': { n: 'Parada', d: 'Si el tono da justo una vuelta entre muestra y muestra, todas lo encuentran en el mismo sitio. Para las muestras, no se mueve.' },
    'plegado': { n: 'Un rizo que se disfraza', d: 'Una onda lenta con un rizo rápido encima: los armónicos 1 y 11. Con 12 muestras por ciclo, el 11 deja las mismas muestras que el 1 y se resta de él. Por los puntos pasa una onda lenta más pequeña que la de verdad, y del rizo no queda rastro.' },
    'filtro': { n: 'Quitar antes de medir', d: 'El remedio es quitar el rizo antes de medir, como se quitan armónicos en la sala 1. Ahora los puntos caen sobre la onda lenta de verdad. Se pierde el rizo, pero lo que queda es cierto.' },
    'aspas-video': { n: 'La rueda del vídeo', d: 'La misma cuenta, con una rueda. A un lado, la de un coche a 31 km/h, girando como gira; al otro, lo que graba una cámara que le hace 24 fotos por segundo. Los radios van casi tan deprisa como las fotos, igual que aquel tono: en el vídeo, la rueda gira despacio y al revés.' },
    'aspas-corto': { n: 'El camino corto', d: 'Despacio, foto a foto. En trazos queda la foto anterior. Cada radio ha avanzado casi un hueco entero, pero todos son iguales y la foto no dice cuál es cuál: quien mira junta cada uno con el más cercano, y ese camino corto va hacia atrás.' },
    'aspas-parada': { n: 'El punto exacto', d: 'A unos 34 km/h cada radio cae justo donde estaba el de delante, y en el vídeo la rueda no se mueve. Ese punto es la cuenta: 24 fotos por segundo entre 5 radios dan 4,8 vueltas por segundo. Al doble y al triple de velocidad vuelve a pararse: búscalos con el mando.' },
    'aspas-marca': { n: 'Un radio distinto', d: 'Con un radio de otro color, la rueda ya no es igual a sí misma a cada quinto de vuelta. Los radios siguen cayendo en los mismos sitios, pero la marca salta de uno a otro y delata el giro. El engaño necesita piezas idénticas.' },
    'aspas-largas': { n: 'Fotos largas', d: 'Si cada foto dura hasta que empieza la siguiente, los radios barren su hueco mientras tanto y no queda nada que confundir: un borrón. Es el filtro de la sala 2, hecho con el obturador: quitar lo rápido antes de medir. Con fotos cortas, el engaño vuelve.' },
  },
};
