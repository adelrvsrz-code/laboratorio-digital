/* Textos en español de «El gemelo que vuelve más joven». Hay un archivo como este por idioma
   (gemelos-textos.<idioma>.js) y todos tienen las mismas claves y dicen las mismas cifras: lo comprueba
   gemelos-check.js.
     ui            textos fijos: los de la plantilla (marcadores t:clave) y los que pide gemelos-app.js
     f             frases con datos dentro; son funciones porque el orden de las palabras cambia con el idioma.
                   Las cifras llegan ya escritas en el formato del idioma (base-fmt.js), con su unidad
     velocidades   nombre de cada velocidad de la sala 1
     medido        lo que se ha medido a las velocidades que lo tienen en los datos: el experimento, con su margen
     desde         cómo se llama en el dibujo cada punto de vista de la sala 2
     cert          niveles de certeza de las notas: [nombre, qué significa]
     notas         «fuera de la pantalla»: n (título) y d (texto propio)
     pasos         paradas del recorrido guiado: n (título) y d (texto)
   Los miles de las cifras escritas a mano se teclean con un espacio normal; la base lo convierte al cargar.
   Ojo con los números escritos con letra: la comprobación los cuenta como cifras («dos», «tres», «cuatro»). Y con
   las palabras que dicen hacia dónde va algo en el dibujo de la sala 2: el tiempo corre hacia arriba en las pantallas
   altas y hacia la derecha en las anchas, así que los textos no dicen ni «arriba» ni «horizontal». */
const T = {
  lang: 'es',

  ui: {
    'titulo': 'El gemelo que vuelve más joven',
    'descripcion': 'Un reloj que se mueve marcha más despacio que uno quieto. A 0,8 veces la velocidad de la luz hasta una estrella a 4 años luz y vuelta, en casa pasan 10 años y a bordo, 6. Un diagrama que cambia de punto de vista enseña por qué no es una contradicción.',
    'subtitulo': 'Un reloj que se mueve marcha más despacio. Si se va y vuelve, la diferencia se queda: quien viaja regresa más joven que quien lo esperaba.',
    'pista': 'Arrastra la gráfica para cambiar la velocidad.',
    'escena': 'El dibujo de la sala: dos relojes de luz, uno quieto y otro que pasa, y la gráfica de la velocidad que hace falta para alargar cada segundo; o el diagrama de un viaje de ida y vuelta, con un punto por cada cumpleaños de quien se queda y de quien viaja. Todo lo que muestra está también en la lectura de abajo y se maneja con los controles.',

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
    'fuera.texto': 'De dónde sale cada cifra, qué se ha medido de verdad y con qué grado de certeza se da cada cosa.',
    'ayuda': 'Ayuda',
    'ayuda.corto': 'Ayuda',
    'ayuda.tip': 'Ayuda (?)',

    'salas': 'Salas',
    'sala.luz': 'El reloj de luz',
    'sala.viaje': 'Ida y vuelta',
    'pausa': 'Pausa',
    'seguir': 'Seguir',
    'pausa.tip': 'Parar los relojes (espacio)',
    'seguir.tip': 'Dejar que los relojes sigan (espacio)',

    'velocidad': 'Velocidad',
    'velocidades': 'Velocidades con nombre',
    'acero': 'Poner a cero',
    'v': 'Velocidad',
    'd': 'Estrella a',
    'desde': 'Punto de vista',
    'desde.casa': 'desde casa',
    'desde.ida': 'nave, a la ida',
    'desde.vuelta': 'nave, a la vuelta',
    'capa': 'Qué se dibuja sobre las líneas',
    'capa.marcas': 'solo cumpleaños',
    'capa.ahora': 'con el ahora',
    'capa.luz': 'con destellos',

    'cv.quieto': 'Reloj quieto',
    'cv.marcha': 'Reloj que pasa',
    'cv.nonota': 'a esta velocidad el dibujo no lo distingue',
    'cv.velocidad': 'velocidad',
    'cv.alarga': 'lo que se alarga cada segundo',
    'cv.c': 'velocidad de la luz',
    'cv.exacta': 'la de verdad',
    'cv.aprox': 'con la fórmula de los satélites',
    'cv.estrella': 'la estrella',
    'cv.luz': 'luz',
    'cv.tiempo': 'tiempo',
    'cv.espacio': 'distancia',
    'cv.marca1': 'un punto por año',

    'lec.calculado': 'Calculado.',
    'lec.medido': 'Calculado y medido.',
    'lec.gemelo': 'En la sala 2, lleva a un gemelo.',
    'lec.particulas': 'A esta velocidad solo hemos lanzado partículas.',

    'ayuda.titulo': 'Qué estás viendo',
    'ayuda.luz': 'Sala 1. Dos relojes iguales, cada uno hecho con un destello de luz que va y viene entre dos espejos: cada ida y vuelta es un tic. Uno está quieto y el otro pasa de largo a la velocidad del mando. Visto pasar, su destello recorre un zigzag más largo, y como la luz va igual de deprisa para todos, tarda más en cada tic. La gráfica dice qué velocidad hace falta para alargar cada segundo en una cantidad dada: la línea blanca es la de verdad, que nunca cruza la velocidad de la luz; la naranja, la fórmula sencilla que vale para los satélites.',
    'ayuda.viaje': 'Sala 2. Un diagrama de espacio-tiempo: una dirección es el tiempo y la otra, la distancia, y la luz va siempre en diagonal. La línea blanca es quien se queda en casa; la de color, la nave que va a la estrella y vuelve. Cada punto es un cumpleaños. El punto de vista cambia quién está quieto y deforma el dibujo, pero no el número de cumpleaños de cada línea.',
    'ayuda.arrastrar': 'Arrastrar la gráfica',
    'ayuda.arrastrar.que': 'Cambiar la velocidad',
    'ayuda.vistas': 'El reloj de luz; ida y vuelta',
    'ayuda.control': 'Cambiar la velocidad',
    'ayuda.lados': 'La velocidad con nombre anterior o siguiente; en la sala 2, acercar o alejar la estrella',
    'tecla.espacio': 'Espacio',
    'ayuda.espacio': 'Parar o reanudar los relojes; en la sala 2, cambiar de punto de vista',
    'ayuda.c': 'En la sala 2, cambiar lo que se dibuja sobre las líneas',
    'ayuda.cero': 'Poner los relojes a cero',
    'ayuda.ri': 'Recorrido guiado; fuera de la pantalla',
    'ayuda.cerrar': 'Cerrar ventanas y el recorrido',
    'ayuda.rigor': 'Qué es exacto y qué no. Todo lo que se dibuja sale de una sola constante, la velocidad de la luz, con fórmulas exactas. En el dibujo de los relojes la luz tarda más de un segundo en ir y volver: sería un reloj enorme; las proporciones sí son las de verdad, incluido lo que se estrecha el reloj que pasa. El viaje de la sala 2 es ideal: la nave alcanza su velocidad al instante y da la vuelta en seco. Nadie sabe construir una nave así. El experimento sí está hecho, con partículas. Junto a cada cifra, la lectura dice «Calculado» si sale de la fórmula, y «Calculado y medido» si además la ha confirmado, a esa velocidad, un experimento de los que cuentan las notas.',
    'ayuda.mirada': 'Lo que cada gemelo ve del otro es luz que salió antes. Qué Tierra llega hoy a cada distancia, y qué haría falta para verla, está en otra exposición:',
    'ayuda.mirada.ver': 'Qué verían hoy de nosotros',
  },

  f: {
    paso: (i, total) => `${i} de ${total}`,
    mayus: s => s.charAt(0).toUpperCase() + s.slice(1),
    tics: n => n === '1' ? '1 tic' : `${n} tics`,
    casiC: falta => `${falta} menos que la luz`,
    cvCasa: a => `en casa: ${a}`,
    cvNave: a => `a bordo: ${a}`,
    cvMarca: a => `un punto cada ${a}`,

    /* cada sala tiene un titular (lecLento, lecRapido; lecViaje), y lo demás es el detalle. Las que acaban en 0 son el
       mismo titular donde no cabe entero, con el símbolo de la unidad */
    lecLento: (dia, nombre) => nombre ? `${nombre}: su reloj atrasa ${dia} al día.` : `El reloj que pasa atrasa ${dia} al día.`,
    lecLento0: (dia, nombre) => nombre ? `${nombre}: atrasa ${dia} al día.` : `El que pasa atrasa ${dia} al día.`,
    lecTic: (vel, mas) => `A ${vel}, cada segundo de su reloj dura ${mas} más.`,
    lecPierde: cada => `Pierde un tic de cada ${cada}.`,
    lecRapido: (dura, nombre) => nombre ? `${nombre}: cada segundo de su reloj dura ${dura}.` : `Cada segundo del reloj que pasa dura ${dura}.`,
    lecRapido0: (dura, nombre) => nombre ? `${nombre}: cada segundo suyo dura ${dura}.` : `Cada segundo del que pasa dura ${dura}.`,
    lecDia: (vel, dia) => `A ${vel}, mientras el reloj quieto marca un día, el suyo marca ${dia}.`,

    lecViaje: (casa, nave) => `En casa pasan ${casa} y a bordo, ${nave}.`,
    lecTrayecto: (vel, dist) => `A ${vel} hasta una estrella a ${dist}, y vuelta.`,
    lecCasa: dNave => `Para la nave, la estrella está a ${dNave}.`,
    lecIda: (vel, reg) => `Para quien acompaña a la nave a la ida, es la Tierra la que se aleja a ${vel}, y la nave que vuelve la persigue a ${reg}.`,
    lecVuelta: (vel, reg) => `Para quien acompaña a la nave a la vuelta, la Tierra viene a su encuentro a ${vel}, y la nave que iba se alejaba a ${reg}.`,
    lecAhora: (antes, despues, salto) => `En la media vuelta, el «ahora» de la nave pasa del año ${antes} de casa al ${despues}: ${salto} que a bordo nadie cuenta.`,
    lecLuz: k => `Mientras se alejan, cada gemelo ve los cumpleaños del otro ${k} más espaciados; mientras se acercan, ${k} más seguidos.`,
    /* lo que solo dice el dibujo, para quien no lo ve */
    lecCorta: vel => `Con la fórmula de los satélites, para eso haría falta ir a ${vel}.`,
    lecPuntos: (marca, casa, nave) => `Hay ${marca}: ${casa} en la línea de casa y ${nave} en la de la nave.`,
  },

  velocidades: {
    'optico': 'reloj óptico',
    'avion': 'avión',
    'gps': 'satélite GPS',
    'iss': 'Estación Espacial',
    'parker': 'sonda Parker',
    'litio': 'iones de litio',
    'nave': 'la nave',
    'muon': 'muon de la atmósfera',
    'anillo': 'muon del CERN',
    'lhc': 'protón del LHC',
  },

  medido: {
    'optico': 'La medida es de 2010.',
    'litio': 'La medida, de 2014, tiene un margen de 2,3 partes en 1 000 millones.',
    'muon': 'Una medida de 1963 dio 8,8 segundos de media, con un margen de 0,8: al bajar pierde velocidad.',
    'anillo': 'La medida, de 1977, tiene un margen de 2 partes en 1 000.',
  },

  desde: {
    'casa': 'visto desde casa',
    'ida': 'visto desde la nave, a la ida',
    'vuelta': 'visto desde la nave, a la vuelta',
  },

  cert: {
    exacto: ['Resultado exacto', 'Sale de las fórmulas sin más dato que la velocidad de la luz; la comprobación de la exposición lo mide.'],
    calc: ['Cálculo', 'Sale de datos de referencia con una fórmula conocida; la comprobación de la exposición lo repite.'],
    ref: ['Dato de referencia', 'Valor de definición o hecho documentado en fuentes primarias.'],
    med: ['Medida', 'Resultado de un experimento, con su margen de error.'],
  },

  notas: {
    'factor': { n: 'De dónde sale el factor', d: 'El destello del reloj que pasa recorre la hipotenusa de un triángulo: un cateto es la distancia entre los espejos y el otro, lo que el reloj avanza mientras tanto. Si la luz va igual de deprisa por ese camino más largo, el teorema de Pitágoras da cuánto más tarda. A 0,6 veces la velocidad de la luz, 1,25 veces más; a 0,8, 1,667: el reloj que pasa da 3 tics por cada 5 del quieto.' },
    'luz': { n: 'La luz va igual de deprisa para todos', d: 'Es el punto de partida, y no es una suposición cómoda: es lo que se mide. Desde el experimento de Michelson y Morley, en 1887, nadie ha encontrado que la velocidad de la luz cambie con el movimiento de quien la mide. Tan firme es que desde 1983 el metro se define con ella: la luz recorre 299 792 458 m cada segundo, exactos.' },
    'satelite': { n: 'La cifra de «El reloj que adelanta»', d: 'Un satélite GPS va a 3,87 km/s. Su reloj pierde un tic de cada 12 000 millones: 7,2 microsegundos al día, que es la parte de la velocidad en aquella exposición. Allí se calcula con una fórmula corta, que solo vale lejos de la velocidad de la luz. En el satélite, la corta y la exacta coinciden hasta la décima cifra; se separan un 1 % a 0,115 veces la velocidad de la luz.' },
    'optico': { n: 'A la velocidad de una bicicleta', d: 'En 2010, en el NIST de Estados Unidos, se compararon 2 relojes ópticos, cada uno con un ion de aluminio. Al hacer oscilar uno de los iones a menos de 10 m/s, que son 36 km/h, su reloj atrasó respecto al otro lo que dice la fórmula. Es la dilatación del tiempo a la velocidad de un ciclista.' },
    'parker': { n: 'Lo más rápido que hemos construido', d: 'La sonda Parker Solar Probe pasó junto al Sol el 24 de diciembre de 2024 a 192 km/s, más rápido que nada hecho por el ser humano. A esa velocidad un reloj atrasa 17,8 milisegundos al día. Es solo la parte de la velocidad, y solo en ese tramo de su órbita.' },
    'litio': { n: 'Iones que hacen de reloj', d: 'En 2014 se publicó el resultado de hacer circular iones de litio a 0,338 veces la velocidad de la luz en un anillo de Darmstadt, en Alemania. Cada ion es un reloj: absorbe y emite luz de una frecuencia fija. Medida desde el laboratorio, esa frecuencia cambia con el movimiento justo lo que dice la fórmula, con un margen de 2,3 partes en 1 000 millones.' },
    'muones': { n: 'Los muones que no deberían llegar al suelo', d: 'Los rayos cósmicos crean muones en lo alto de la atmósfera. Viven 2,2 microsegundos de media: aun a casi la velocidad de la luz, casi todos deberían desintegrarse por el camino. En 1963 David Frisch y James Smith contaron los que pasaban a 0,995 veces la velocidad de la luz en lo alto del monte Washington, a 1 917 m, y al nivel del mar: 563 por hora arriba y 412 abajo. Si su reloj no atrasara habrían llegado unos 30. Al bajar pierden algo de velocidad: el factor medio que midieron fue 8,8, con un margen de 0,8.' },
    'anillo': { n: 'Muones que van y vuelven', d: 'En 1977, en el CERN, se guardaron muones en un anillo de 14 m de diámetro, dando vueltas a una velocidad en la que el factor es 29,33. En reposo viven 2,2 microsegundos de media; en el anillo vivieron 64,4. La fórmula y la medida coinciden con un margen de 2 partes en 1 000. Es el viaje de los gemelos hecho de verdad: relojes que salen, dan la vuelta y regresan habiendo marcado menos.' },
    'aceleracion': { n: 'No es la aceleración', d: 'Suele decirse que el gemelo viajero es más joven porque es el que acelera. La aceleración lo distingue del otro, pero no es lo que frena su reloj. Los muones del anillo del CERN soportan una aceleración de 10¹⁸ veces la de la gravedad y viven lo que dice su velocidad, ni más ni menos. Y el viaje se puede contar sin que nadie acelere, con 3 relojes: uno en casa, otro que pasa de largo hacia la estrella y un tercero que viene de vuelta y copia la hora del anterior al cruzarse con él. La cuenta es la misma.' },
    'esquina': { n: 'Una esquina imposible', d: 'En el dibujo la nave da la vuelta en seco. Una de verdad tendría que frenar y volver a acelerar. Con 1 g, la aceleración a la que estamos acostumbrados, pasar de ir a 0,8 veces la velocidad de la luz a volver a esa misma velocidad lleva 2,1 años de a bordo y 2,6 de casa. La esquina se redondea y las cuentas cambian, pero no quién vuelve más joven.' },
    'contraccion': { n: 'La estrella está más cerca', d: 'A bordo todo parece normal: el reloj marcha como siempre. ¿Cómo se llega entonces en 3 años a una estrella a 4 años luz, yendo a 0,8 veces la velocidad de la luz? Porque desde la nave la estrella está a 2,4 años luz. Las distancias se acortan en la dirección del movimiento en la misma proporción en que se alargan los tiempos. Por eso el reloj que pasa en la sala 1 se dibuja más estrecho que el quieto.' },
    'ver': { n: 'Ver no es lo mismo que calcular', d: 'Ningún gemelo ve el reloj del otro en directo: ve la luz que le llega, que salió hace tiempo. A 0,8 veces la velocidad de la luz, mientras se alejan cada uno ve el reloj del otro marchar 3 veces más despacio, y mientras se acercan, 3 veces más deprisa. Descontando lo que tarda la luz, ambos calculan lo mismo: que el reloj del otro atrasa. Lo que se ve y lo que se calcula son cosas distintas, y una cuadra con la otra.' },
    'lhc': { n: 'Protones en el LHC', d: 'Entre 2022 y 2026, cada protón del LHC llevó 6,8 TeV de energía, unas 7 250 veces la de su masa en reposo. Ese era su factor: un segundo suyo duraba 2 horas. Le faltaban 2,85 m/s para la velocidad de la luz, y darle más energía ya casi no lo acercaba: alargaba su tiempo. Con la fórmula de los satélites, para ese factor haría falta ir a 120 veces la velocidad de la luz.' },
  },

  pasos: {
    'reloj': { n: 'Un reloj hecho de luz', d: 'Un destello que rebota entre 2 espejos, uno frente a otro. Cada ida y vuelta es un tic. Es el reloj más simple que existe, y sirve para pensar porque de la luz se sabe algo que no se sabe de ningún engranaje: que va a la misma velocidad para todo el mundo, se mueva quien se mueva.' },
    'zigzag': { n: 'El mismo reloj, visto pasar', d: 'El otro reloj es idéntico, pero pasa de largo a 0,8 veces la velocidad de la luz. Para quien lo ve pasar, el destello no va y viene por el mismo sitio: hace un zigzag, que es un camino más largo. Y como la luz no puede ir más deprisa para compensar, tarda más. Este reloj da 3 tics mientras el quieto da 5. No es cosa de la luz: a bordo, todo lo que pasa, pasa a ese ritmo.' },
    'lento': { n: 'A las velocidades de aquí', d: 'Un satélite GPS va a 3,87 km/s, y a esa velocidad el zigzag no se distingue de una línea recta. El efecto sigue ahí: su reloj pierde un tic de cada 12 000 millones, que son 7,2 microsegundos al día. Es la misma cifra que sale en «El reloj que adelanta», calculada allí con una fórmula más corta que a estas velocidades da lo mismo.' },
    'medido': { n: 'Se ha medido', d: 'En un acelerador de Darmstadt se hicieron circular iones de litio a 0,338 veces la velocidad de la luz y se usaron como relojes. Marchaban más despacio justo lo que dice la fórmula, con un margen de 2,3 partes en 1 000 millones: se publicó en 2014 y es una de las comprobaciones más finas que se han hecho. En 2010 bastaron 10 m/s, la velocidad de un ciclista, para notarlo en un reloj óptico.' },
    'techo': { n: 'El techo', d: 'Un protón del LHC a pleno rendimiento lleva tanta energía que su reloj marcha 7 250 veces más despacio: cada segundo suyo dura 2 horas de las nuestras. Su velocidad no ha crecido en esa proporción: le faltan 2,85 m/s para alcanzar la luz, y ahí se queda. Con la fórmula de los satélites, la línea naranja, habría que ir a 120 veces la velocidad de la luz para atrasar tanto. La de verdad, la blanca, se pega al techo y no lo cruza.' },
    'viaje': { n: 'Ida y vuelta', d: 'Ahora el reloj que se mueve es una nave. Sale de casa a 0,8 veces la velocidad de la luz hacia una estrella a 4 años luz, da la vuelta y regresa. En este dibujo una dirección es el tiempo y la otra, la distancia: la línea blanca es quien se queda y la de color, la nave. Cada punto es un cumpleaños. Cuenta: 10 en casa y 6 a bordo. Al reencontrarse, quien viajó es 4 años más joven.' },
    'paradoja': { n: '¿Y visto desde la nave?', d: 'Desde la nave, quien se aleja a 0,8 veces la velocidad de la luz es la Tierra, y el reloj que atrasa es el de casa. ¿Por qué no es entonces quien se quedó el más joven? Este es el mismo viaje contado por alguien que acompaña a la nave a la ida. El dibujo se deforma entero, pero cuenta otra vez: siguen siendo 10 cumpleaños en una línea y 6 en la otra. Y se ve qué distingue a los gemelos: la línea de casa es recta desde cualquier punto de vista; la de la nave tiene una esquina desde todos.' },
    'ahora': { n: 'El ahora de cada uno', d: 'Cada línea fina une un cumpleaños de a bordo con el momento de casa que la nave llama «ahora». A la ida, cuando a bordo se cumplen 3 años, ese ahora va por el año 1,8 de casa: para la nave, el reloj que atrasa es el de casa. Pero al dar la vuelta la nave cambia de punto de vista, y su ahora salta al año 8,2. Los 6,4 años de en medio no pasan de golpe para nadie: es que «ahora, allí lejos» no significa lo mismo para quien va que para quien vuelve.' },
    'destellos': { n: 'Lo que ve cada uno', d: 'Nadie ve saltar nada. Lo que se ve es la luz que llega, y cada gemelo manda un destello en cada cumpleaños. Mientras se alejan, a cada uno le llega un destello del otro cada 3 años; mientras se acercan, 3 por año. La diferencia está en cuándo cambia el ritmo: la nave lo nota en cuanto da la vuelta, a mitad de su viaje; casa no lo nota hasta el año 9, cuando le llega la luz de la media vuelta. Por eso, contando el del reencuentro, casa recibe 6 y la nave, 10.' },
    'hecho': { n: 'El experimento está hecho', d: 'No con gemelos: con muones, partículas que se desintegran al cabo de 2,2 microsegundos de media. En 1977, en el CERN, se les hizo dar vueltas en un anillo de 14 m de diámetro a una velocidad en la que el factor es 29,33. Iban y volvían, como la nave. Vivieron 64,4 microsegundos, 29 veces más: lo que dice la fórmula, con un margen de 2 partes en 1 000. Los muones que dieron vueltas volvieron más jóvenes.' },
  },
};
