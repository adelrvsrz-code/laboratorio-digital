/* Textos en español de «Suma de ondas». Hay un archivo como este por idioma (ondas-textos.<idioma>.js) y todos
   tienen las mismas claves y dicen las mismas cifras: lo comprueba ondas-check.js.
     ui       textos fijos: los de la plantilla (marcadores t:clave) y los que pide ondas-app.js
     f        frases con datos dentro; son funciones porque el orden de las palabras cambia con el idioma.
              Las cifras llegan ya escritas en el formato del idioma (base-fmt.js)
     formas   nombre de cada forma de partida; «trazo» es la curva del visitante
     cert     niveles de certeza de las notas: [nombre, qué significa]
     notas    «fuera de la pantalla»: n (título) y d (texto propio)
     pasos    paradas del recorrido guiado: n (título) y d (texto)
   Los miles de las cifras escritas a mano se teclean con un espacio normal; la base lo convierte al cargar. */
const T = {
  lang: 'es',

  ui: {
    'titulo': 'Suma de ondas',
    'descripcion': 'Dibuja una curva y mira cómo la reconstruyen unas ruedas que giran; después, mídela a saltos y descubre cuándo las muestras cuentan una onda que no estaba.',
    'subtitulo': 'Cualquier curva que se repite es una suma de ondas simples. Dibuja la tuya, quítale armónicos y mídela a saltos.',
    'pista': 'Dibuja aquí tu propia curva: arrastra de lado a lado.',
    'escena': 'La curva, las ruedas que la dibujan y sus muestras. Se dibuja arrastrando con el ratón o el dedo; con el teclado, elige una forma de partida y edita las barras de los armónicos.',

    'herramientas': 'Herramientas',
    'cerrar': 'Cerrar',
    'recorrido': 'Recorrido guiado',
    'recorrido.tip': 'Recorrido guiado (r)',
    'recorrido.cerrar': 'Cerrar el recorrido',
    'anterior': 'Anterior',
    'siguiente': 'Siguiente',
    'fin': 'Terminar',
    'notas': 'Fuera de la pantalla',
    'notas.tip': 'Fuera de la pantalla (i)',
    'notas.titulo': 'Fuera de la pantalla',
    'notas.texto': 'Dónde aparece todo esto y con qué grado de certeza se da cada cifra.',
    'ayuda': 'Ayuda',
    'ayuda.tip': 'Ayuda (?)',

    'salas': 'Salas',
    'sala.curva': 'La curva',
    'sala.muestras': 'Las muestras',
    'pasos2': 'Qué se mide',
    'paso.tono': 'Un tono',
    'paso.muestras': 'Tu trazo',
    'leyenda': 'Líneas del dibujo. Pulsa una para oírla.',
    'ley.trazo': 'tu trazo',
    'ley.tono': 'el tono',
    'ley.muestras': 'según las muestras',

    'barras': 'Armónicos, uno por barra. Con las flechas se cambia de barra y de altura; con la barra espaciadora se quita o se pone.',
    'armonicos': 'Armónicos',
    'muestras': 'Muestras por ciclo',
    'filtro': 'Filtrar antes de medir',
    'formas': 'Forma de partida',
    'tono': 'Frecuencia del tono, en veces el ritmo de muestreo',
    'play': 'Mover el cursor',
    'play.tip': 'Mover o parar el cursor (espacio)',
    'cursor': 'Posición del cursor',
    'ciclo': 'un ciclo',
    'limite': 'límite',
    'eje.mitad': 'mitad',
    'eje.ritmo': 'ritmo de muestreo',
    'eje.ritmo.c': 'ritmo',
    'eje.doble': 'el doble',

    'lec.nada': 'Sin armónicos solo queda el valor medio: una línea recta.',
    'lec.limite': 'Dos muestras por ciclo, justas: es el límite. Un poco más rápido y las muestras empezarán a contar otra onda.',
    'lec.cabe': 'Por encima no queda casi nada: las muestras cuentan la curva prácticamente entera.',

    'ayuda.titulo': 'Qué estás viendo',
    'ayuda.curva': 'La línea de trazos es un ciclo de tu curva; a los lados asoman sus repeticiones. La línea continua es la suma de los armónicos encendidos: ondas simples que caben una, dos, tres veces… en el ciclo. Cada armónico es una rueda: su radio es su amplitud y da tantas vueltas por ciclo como indica su número. Puestas una sobre otra, la altura de la punta de la última es la altura de la curva.',
    'ayuda.barras': 'Cada barra es la amplitud de un armónico. Púlsala para quitarlo o ponerlo; arrástrala para cambiar su altura, y el trazo cambia con ella. La curva y las barras son dos maneras de escribir lo mismo.',
    'ayuda.muestras': 'En la sala 2 la señal solo se mira a intervalos iguales. La línea continua es la curva más lenta que pasa por todas las muestras: lo que devolvería una reconstrucción ideal. En «Tu trazo», la barra hueca es el armónico del trazo y la llena, el que cuentan las muestras.',
    'ayuda.sonido': 'Cada línea se puede oír pulsando su nombre, arriba. El ciclo se repite 220 veces por segundo; el tono de la sala 2 se oye con un ritmo de 2 000 muestras por segundo.',
    'ayuda.arrastrar': 'Arrastrar sobre la curva',
    'ayuda.arrastrar.que': 'Dibujar el trazo',
    'ayuda.vistas': 'La curva, un tono, tu trazo a saltos',
    'ayuda.control': 'Más o menos armónicos, frecuencia o muestras',
    'ayuda.cursor': 'Mover el cursor por el ciclo',
    'tecla.espacio': 'Espacio',
    'ayuda.espacio': 'Poner en marcha o parar el cursor',
    'ayuda.oir': 'Oír la línea continua, o callarla',
    'ayuda.ri': 'Recorrido guiado; fuera de la pantalla',
    'ayuda.cerrar': 'Cerrar ventanas y el recorrido',
    'ayuda.rigor': 'Qué es exacto y qué no. Con todos los armónicos, la suma pasa por los puntos del trazo sin error. «Cualquier curva» quiere decir cualquier curva periódica razonable: en un salto la suma converge, pero se pasa siempre un 9 % del salto. La energía es la media de los cuadrados de la curva, sin contar su valor medio. Al oírla, el altavoz solo recibe los 96 primeros armónicos. Y el trazo que viaja en el enlace es una copia de 128 puntos: reconocible, no idéntica.',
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

    suma: (n, pct, uno) => uno ? `Con un solo armónico, la suma recoge el ${pct} de la energía de la curva.` : `Con ${n} armónicos, la suma recoge el ${pct} de la energía de la curva.`,
    exacta: (n, puntos) => `Con los ${n} armónicos, la suma pasa por los ${puntos} puntos de la curva: no es una aproximación, es la misma curva escrita de otra manera.`,
    salto: pct => `Junto a cada salto se pasa un ${pct} del salto, y eso no mejora por muchos armónicos que añadas.`,

    tonoBien: (r, mpc) => `El tono va a ${r} veces el ritmo de muestreo: le tocan ${mpc} muestras por ciclo. Bastan: ninguna onda más lenta pasa por los mismos puntos.`,
    tonoAlias: (r, mpc, ra, atras) => `El tono va a ${r} veces el ritmo de muestreo: le tocan ${mpc} muestras por ciclo, menos de dos. Por esos puntos pasa también una onda más lenta, de ${ra} veces el ritmo, y es la que se ve${atras ? '. En la rueda, cada destello la encuentra un poco antes: parece girar al revés.' : '.'}`,
    tonoQuieto: r => `El tono va a ${r} veces el ritmo de muestreo: cada muestra lo encuentra en el mismo punto del ciclo. Para las muestras, no se mueve.`,
    tonoOido: (ritmo, fr, fa) => `Para oírlo, el ritmo es de ${ritmo} muestras por segundo: el tono suena a ${fr} y lo que cuentan las muestras, a ${fa}.`,
    tonoOidoGrave: (ritmo, fr) => `Para oírlo, el ritmo es de ${ritmo} muestras por segundo: el tono suena a ${fr}; lo que cuentan las muestras es demasiado grave para oírse.`,

    muestras: (m, k) => `Con ${m} muestras por ciclo se distinguen los armónicos hasta el ${k}.`,
    plegado: (k, a) => `El ${k} no cabe, pero no desaparece: deja las mismas muestras que el ${a} y se cuenta como si fuera él.`,
    plegadoMedia: k => `El ${k} no cabe, pero no desaparece: todas las muestras lo encuentran en el mismo punto y se cuenta como valor medio.`,
    filtrado: k => `Con el filtro, los armónicos desde el ${k} se quitan antes de medir. Lo que sale es más suave que la curva, pero nada de ello es inventado.`,
  },

  formas: {
    trazo: 'tu trazo',
    seno: 'seno',
    cuadrada: 'cuadrada',
    sierra: 'diente de sierra',
    triangulo: 'triángulo',
    rizada: 'seno con rizo',
  },

  cert: {
    mat: ['Resultado exacto', 'Se demuestra o se calcula; no depende de ninguna medida.'],
    ref: ['Dato de referencia', 'Hecho documentado en fuentes primarias u oficiales.'],
    conv: ['Convenio', 'Valor fijado por una norma; podría haber sido otro.'],
    est: ['Estimación', 'Valor aproximado, que cambia de una persona a otra.'],
  },

  notas: {
    'mareas': { n: 'Una máquina de sumar ondas', d: 'En 1872 William Thomson, el futuro lord Kelvin, diseñó una máquina de poleas y manivelas que sumaba 10 ondas, una por cada ritmo del Sol y de la Luna que mueve el mar, y dibujaba la marea de un puerto: un año entero en unas 4 horas. Las ruedas de la sala 1 hacen lo mismo con tu trazo.' },
    'fourier': { n: 'Una suma que costó aceptar', d: 'Joseph Fourier la presentó en París en 1807, en una memoria sobre cómo se propaga el calor por un sólido: cualquier reparto de temperatura podía escribirse como una suma de senos. Lagrange y Laplace pusieron objeciones, y el libro que la desarrolla no se publicó hasta 1822.' },
    'gibbs': { n: 'El pico que no se va', d: 'Junto a un salto, la suma se pasa siempre de largo: un 9 % del salto, por muchos armónicos que se añadan. El pico se estrecha, pero no baja. Lo calculó Henry Wilbraham en 1848 y pasó casi inadvertido; Willard Gibbs lo explicó de nuevo en la revista Nature entre 1898 y 1899, y lleva su nombre.' },
    'teorema': { n: 'Más de dos muestras por ciclo', d: 'Si una señal no contiene nada más rápido que cierta frecuencia, basta medirla a más del doble de ese ritmo para reconstruirla entera. Lo demostraron, cada uno por su lado, Whittaker en 1915, Kotélnikov en 1933 y Shannon en 1949; Nyquist había rozado la idea en 1928, y es su nombre el que suele llevar el límite.' },
    'cd': { n: 'El disco compacto', d: 'Guarda 44 100 muestras de sonido por segundo, así que no puede contener nada más agudo que la mitad: 22 050 Hz. La cifra es un convenio: tenía que superar el doble de lo que oímos, y el valor exacto se heredó de los equipos de vídeo con los que se grababa el sonido digital.' },
    'oido': { n: 'El oído', d: 'Un oído joven y sano alcanza desde unos 20 Hz hasta unos 20 000 Hz. El límite agudo baja con los años: en un adulto suele quedarse algo antes.' },
    'telefono': { n: 'La voz del teléfono', d: 'La telefonía digital clásica toma 8 000 muestras por segundo, así que nada por encima de 4 000 Hz puede viajar por ella. De hecho solo deja pasar la voz entre 300 y 3 400 Hz, y por eso suena «a teléfono».' },
    'cine': { n: 'La rueda que gira al revés', d: 'El cine toma 24 fotogramas por segundo, y cada fotograma es una muestra. Si los radios de una rueda avanzan casi un hueco entero entre dos fotogramas, en la pantalla parecen retroceder un poco. Es lo que le pasa al tono de la sala 2.' },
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
  },
};
