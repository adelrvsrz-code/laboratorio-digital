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
    'reloj': 'El reloj que adelanta',
  },

  cert: {
    mat: 'Resultado exacto',
    ref: 'Dato de referencia',
    conv: 'Convenio',
    est: 'Estimación',
    deb: 'En debate',
  },

  notas: {
    'gps': {
      titulo: 'Por qué los relojes del GPS adelantan 38 microsegundos al día',
      descripcion: c => `Un reloj en un satélite GPS adelanta ${c.neto} microsegundos al día: la altura lo adelanta ${c.gana} y la velocidad lo atrasa ${c.pierde}. Los satélites salen de fábrica ya corregidos.`,
      entrada: c => `Un reloj marcha más deprisa cuanto más arriba está y más despacio cuanto más rápido se mueve. En un satélite GPS gana la altura: adelanta ${c.neto} microsegundos al día respecto a uno en tierra.`,
      cuerpo: c => [
        ['h', 'Dos efectos, uno contra otro'],
        ['p', 'Un receptor GPS sabe dónde está porque mide cuánto tarda en llegarle la señal de varios satélites. Cada satélite lleva relojes atómicos y dice a qué hora emite, y la luz recorre unos 30 cm en un nanosegundo, la milmillonésima parte de un segundo. Todo el sistema depende de que esos relojes vayan a la par con los de tierra.'],
        ['p', `No van. Un satélite GPS está a ${c.altura} km de altura, se mueve a ${c.v} km por segundo y da dos vueltas por cada giro de la Tierra. Según la relatividad, eso cambia el ritmo de su reloj por dos motivos que tiran en sentidos contrarios. Por moverse, atrasa ${c.pierde} microsegundos al día; un microsegundo es la millonésima parte de un segundo. Por estar más arriba en la gravedad de la Tierra, adelanta ${c.gana}. La resta deja ${c.neto} microsegundos de adelanto cada día.`],
        ['fig', 'ritmo'],
        ['p', `Que gane la altura depende de la órbita. Cerca del suelo hay que ir mucho más deprisa para no caer, y manda la velocidad: un reloj en [la Estación Espacial](#iss), a unos ${c.hIss} km, atrasa ${c.iss} microsegundos al día. A [${c.cruce} km de altura](#cruce) los dos efectos se anulan y el reloj marcharía como uno en tierra. De ahí hacia arriba, adelanta.`],
        ['h', 'Un interruptor, por si acaso'],
        ['p', `En proporción es muy poco: ${c.partes} partes en un billón. Un reloj que adelantara así tardaría ${c.anos} años en ganar un segundo. Cuando en 1977 se lanzó NTS-2, el satélite que puso en órbita el primer reloj atómico de cesio, había quien dudaba de que hiciera falta corregir nada. La solución fue prudente: el reloj llevaba un corrector de frecuencia apagado, que se podía encender desde tierra si la relatividad tenía razón.`],
        ['p', `Durante unos 20 días el reloj funcionó sin él. Adelantaba 442,5 partes en un billón, y la predicción era ${c.partes}. El corrector se encendió. Hoy la corrección va de fábrica: los relojes de los satélites se ajustan en tierra a ${c.fabrica} MHz para que, ya en órbita, desde el suelo se vean a ${c.nominal} MHz justos.`],
        ['h', '¿Once kilómetros de error al día?'],
        ['p', `Suele decirse que sin esa corrección el GPS fallaría 11 km más cada día. La cuenta es multiplicar el adelanto por la velocidad de la luz: ${c.neto} microsegundos son ${c.km} km. Y es verdad que cada distancia medida saldría ${c.km} km más corta por cada día sin corregir. En ${c.segundos} segundos el fallo ya superaría los ${c.movil} m con que suele acertar un móvil a cielo abierto.`],
        ['p', `Pero una distancia no es una posición. Con [un reloj perfecto en el receptor](#perfecto), en el modelo plano de la exposición, la posición se iría unos ${c.perfecto} km en un día, casi todo hacia arriba. Un móvil no tiene ese reloj: calcula la hora a la vez que el sitio, y por eso necesita un satélite más. Como todos los satélites adelantarían lo mismo, [un receptor real](#real) cargaría el adelanto a su propio reloj. Acertaría el sitio, con unos ${c.real} cm de error, y daría mal la hora.`],
        ['p', `Eso no hace la corrección menos necesaria. Las estaciones de tierra que vigilan los satélites sí tienen relojes atómicos: para ellas el adelanto no tiene dónde esconderse, y la hora que el GPS reparte al mundo se iría con él. Además, ninguna órbita es un círculo perfecto. Con una excentricidad de 0,01, el reloj de un satélite adelanta y atrasa ${c.vaiven} nanosegundos en cada vuelta, que son ${c.vaivenM} m de distancia. Esa parte cambia de un satélite a otro, y la corrige el propio receptor con una fórmula de la especificación del sistema.`],
        ['p', 'En la exposición se puede subir y bajar la órbita, ver a qué altura cambia de signo la cuenta y dejar pasar el tiempo sin corregir, con un receptor de cada clase.'],
      ],
      figs: {
        'ritmo': {
          alt: c => `Gráfica de lo que adelanta o atrasa cada día un reloj en órbita según su altura, de 0 a 37 000 km. Lo que gana por la altura crece desde casi cero; lo que pierde por la velocidad va por debajo de cero y se le acerca. La suma empieza negativa, cruza el cero a ${c.cruce} km y vale +${c.neto} microsegundos en la órbita del GPS, donde los dos efectos son +${c.gana} y −${c.pierde}.`,
          pie: c => `Microsegundos que adelanta (por encima de cero) o atrasa (por debajo) cada día un reloj en órbita circular, según su altura. Las líneas finas son los dos efectos por separado y la gruesa, su suma, que cruza el cero a ${c.cruce} km.`,
          r: () => ({ gana: 'por la altura', pierde: 'por la velocidad', suma: 'suma', iss: 'Estación Espacial', cruce: 'equilibrio', sistema: 'GPS', km: 'km de altura', unidad: 'microsegundos al día' }),
        },
      },
      boton: 'Los dos relojes y la gráfica del ritmo, en la órbita del GPS.',
      cifras: c => [
        [`${c.neto} microsegundos al día`, `Adelanto de un reloj en la órbita nominal del GPS respecto a uno al nivel del mar: ${c.gana} por la altura menos ${c.pierde} por la velocidad. Cálculo con constantes de referencia; coincide con la proporción que da la especificación del sistema, ${c.partes} partes en un billón.`, 'ref'],
        [`${c.altura} km y ${c.v} km/s`, 'Altura sobre el ecuador y velocidad de una órbita circular que da dos vueltas por cada giro de la Tierra. Las órbitas reales se apartan algo de ella.', 'ref'],
        [`${c.iss} microsegundos al día`, `Atraso de un reloj en la Estación Espacial, a ${c.hIss} km. La altura de la estación cambia, y la cifra con ella.`, 'est'],
        [`${c.cruce} km`, 'Altura a la que los dos efectos se anulan en una órbita circular.', 'ref'],
        ['442,5 partes en un billón', `Adelanto medido en 1977 en el reloj de cesio de NTS-2, durante unos 20 días sin corrector. La predicción era ${c.partes}; la diferencia cabía en la precisión del reloj.`, 'ref'],
        [`${c.fabrica} MHz`, `Frecuencia a la que se ajustan en tierra los relojes de los satélites para que en órbita se vean a ${c.nominal} MHz. La fija la especificación de la señal.`, 'conv'],
        [`${c.km} km al día`, `Lo que se acortaría cada distancia medida: el adelanto de un día por la velocidad de la luz. No es un error de posición. Supera los ${c.movil} m de un móvil en ${c.segundos} segundos.`, 'ref'],
        [`${c.perfecto} km y ${c.real} cm`, 'Error de posición tras un día sin corregir, con un receptor de reloj perfecto y con uno real, en el modelo plano de la exposición, que tiene tres satélites. Vale el orden de magnitud, no la cifra.', 'est'],
        [`${c.vaiven} nanosegundos`, `Lo que adelanta y atrasa en cada vuelta el reloj de un satélite GPS con una excentricidad de 0,01. Equivale a ${c.vaivenM} m.`, 'ref'],
      ],
      fuentes: [
        'N. Ashby, «Relativity in the Global Positioning System», _Living Reviews in Relativity_ 6, 1 (2003): los dos efectos, la altura a la que se anulan, la prueba de NTS-2 y la corrección por excentricidad.',
        'N. Ashby, «Relativity and the Global Positioning System», _Physics Today_, mayo de 2002: los errores de más de 11 km en un día.',
        'IS-GPS-200N (2022), el documento que define la señal del GPS: la proporción del ajuste y la frecuencia de fábrica.',
        'GPS.gov, «GPS Accuracy»: la precisión de un móvil a cielo abierto.',
        'Las cifras son cálculo propio con las funciones de la exposición, y la comprobación del laboratorio las repite por otro camino. Los errores de posición salen de su modelo plano.',
      ],
    },
    'universo': {
      titulo: 'Por qué el universo mide 93 000 millones de años luz',
      descripcion: c => `El universo tiene ${c.edad}, pero lo observable mide ${c.expo} de lado a lado. La luz no corrió de más: el espacio creció a su paso.`,
      entrada: c => `La luz más antigua lleva ${c.edad} de viaje, pero lo que la emitió está hoy mucho más lejos: mientras viajaba, el espacio que dejaba atrás siguió creciendo.`,
      cuerpo: c => [
        ['h', 'Dos distancias que no son la misma'],
        ['p', `La cuenta fácil dice que, si el universo tiene ${c.edad}, lo más lejano que se puede ver está a esa misma cantidad de años luz. Sería verdad en un espacio quieto. El nuestro se expande, y entonces hay que distinguir dos cosas: lo que ha recorrido la luz y lo lejos que está hoy aquello que la emitió.`],
        ['p', `La luz más vieja que nos llega es el fondo cósmico de microondas. La materia que la emitió estaba entonces a solo ${c.emision} de aquí.`],
        ['p', `Esa luz ha tardado ${c.edad} en llegar porque el espacio que tenía por delante no dejaba de estirarse: avanzaba, y el camino que le faltaba crecía. La materia de la que salió, arrastrada por la misma expansión, está hoy a ${c.fondo}. En ese tiempo todas las distancias se han multiplicado por unas ${c.estira}.`],
        ['fig', 'distancias'],
        ['h', 'El borde'],
        ['p', `Un poco más allá de esa materia está el límite de lo que podría verse aunque el universo hubiera sido transparente desde el principio: ${c.radio} en cualquier dirección. De lado a lado, ${c.diametro}. Es la cuenta con las medidas del satélite Planck; la cifra redonda que suele darse, y la que usa la exposición, es ${c.expo}.`],
        ['p', `La diferencia no es un error. El tamaño no se mide: se calcula a partir de la velocidad a la que se expande el universo y de lo que contiene, y esos números se conocen con cierto margen. Aquí se ha usado una constante de Hubble de ${c.h0} km/s por megapársec y un ${c.materia} de materia. Hoy dos maneras de medir esa constante dan valores que no coinciden, y con el otro el tamaño sale algo distinto.`],
        ['h', '¿Más rápido que la luz?'],
        ['p', `Para que algo esté a ${c.radio} tras ${c.edad}, tiene que haberse alejado más deprisa que la luz. Y así es: hoy, todo lo que está a más de ${c.hubble} se aleja de nosotros más deprisa que la luz, y el borde de lo observable, a ${c.veces} veces esa velocidad.`],
        ['p', 'No contradice a la relatividad, que prohíbe adelantar a la luz al moverse por el espacio. Aquí nada corre por el espacio: es el espacio entre las galaxias lo que crece, y para eso no hay límite. La prueba es que galaxias que se alejan así se ven.'],
        ['p', 'Observable no quiere decir entero. Es la parte del universo de la que ha podido llegarnos luz; de lo que hay más allá, y de si se acaba, no se sabe nada. En la exposición es el último objeto del zoom: el más grande que se puede dibujar a escala.'],
      ],
      figs: {
        'distancias': {
          alt: c => `Tres barras a la misma escala. La distancia a la que estaba la materia que emitió el fondo cósmico, ${c.emision}, es un punto. Lo que ha viajado su luz, ${c.viaje}, ocupa menos de un tercio. La distancia a la que está hoy, ${c.fondo}, llega casi al final.`,
          pie: () => 'Las tres distancias, a la misma escala. La primera no llega a medir un píxel y se dibuja como un punto.',
          r: c => ({ emision: `Al salir la luz: ${c.emision}`, viaje: `Lo que ha viajado la luz: ${c.viaje}`, hoy: `Hoy: ${c.fondo}` }),
        },
      },
      boton: 'El universo observable, al final del zoom.',
      cifras: c => [
        [c.edad, `Edad del universo, calculada con los parámetros de Planck 2018: una constante de Hubble de ${c.h0} km/s por megapársec y un ${c.materia} de materia, en un universo plano.`, 'ref'],
        [c.diametro, `Diámetro del universo observable hoy con esos mismos parámetros; el radio son ${c.radio}. Depende del modelo y de sus parámetros.`, 'est'],
        [c.expo, 'La cifra redonda que suele darse y que usa la exposición. Sale de parámetros algo distintos.', 'est'],
        [`${c.emision} y ${c.fondo}`, `Distancia a la materia que emitió el fondo cósmico de microondas, entonces y hoy. El cociente, ${c.estira}, es lo que se ha estirado el espacio.`, 'est'],
        [c.hubble, `Distancia a partir de la cual, hoy, las cosas se alejan más deprisa que la luz. El borde de lo observable lo hace a ${c.veces} veces esa velocidad.`, 'est'],
        ['La constante de Hubble', 'Dos familias de medidas dan valores que no coinciden dentro de sus márgenes. Aquí se usa el de Planck.', 'deb'],
      ],
      fuentes: [
        'Planck Collaboration, «Planck 2018 results. VI. Cosmological parameters», _Astronomy & Astrophysics_ 641, A6 (2020): constante de Hubble, densidad de materia y desplazamiento al rojo del fondo cósmico (1 089,92 en su tabla 2, aquí redondeado a 1 090). La misma tabla da una edad de 13 797 millones de años.',
        'T. M. Davis y C. H. Lineweaver, «Expanding Confusion: Common Misconceptions of Cosmological Horizons and the Superluminal Expansion of the Universe» (2004), arXiv:astro-ph/0310808: horizontes y velocidades de recesión mayores que la de la luz.',
        'Edad y distancias: cálculo propio por integración numérica del modelo, que la comprobación del laboratorio repite con otro método.',
      ],
    },
    'luna-sur': {
      titulo: 'Por qué la Luna se ve del revés desde el hemisferio sur',
      descripcion: c => `La Luna es la misma y la fase también. Cambia hacia dónde miras y a qué llamas arriba: de Madrid a Ciudad del Cabo, el disco gira ${c.giro}°.`,
      entrada: () => 'La Luna no cambia: cambias tú. Quien la mira desde el sur lo hace de cara al norte y con otra vertical, y ve el mismo disco girado media vuelta.',
      cuerpo: c => [
        ['h', 'El mismo disco, otra vertical'],
        ['p', `El ${c.dia} de marzo de 2027 habrá cuarto creciente. En Madrid, la Luna pasará por lo más alto de su recorrido a las ${c.horaMadrid}, a ${c.altMadrid}° sobre el horizonte sur, con la mitad derecha iluminada y su polo norte casi arriba, a ${c.norteMadrid}° de la vertical.`],
        ['p', `Ese mismo día, en Ciudad del Cabo, pasará por lo más alto a las ${c.horaCabo}, a ${c.altCabo}° sobre el horizonte norte. La mitad iluminada será la izquierda y el polo norte de la Luna quedará abajo, a ${c.norteCabo}° de la vertical. De una ciudad a la otra, el disco gira ${c.giro}°.`],
        ['fig', 'discos'],
        ['p', `A la Luna no le ha pasado nada entre una mirada y otra. Cada persona llama «arriba» a la dirección que se aleja del centro de la Tierra, y entre Madrid y Ciudad del Cabo hay ${c.latitudes}° de latitud. Además, una mira hacia el sur para encontrar la Luna y la otra, hacia el norte. Es como si dos personas se tumbaran en el suelo, cabeza con cabeza, a mirar el mismo dibujo del techo: lo que para una está derecho, para la otra está del revés.`],
        ['h', 'La frontera no es el ecuador'],
        ['p', `Lo que separa las dos maneras de verla no es el ecuador, sino el punto de la Tierra que tiene la Luna justo encima. Quien está al norte de ese punto la busca hacia el sur; quien está al sur, hacia el norte. Ese día el punto estará a ${c.frontera}° de latitud norte, cerca de lo más que se aleja del ecuador, unos ${c.tope}°.`],
        ['p', 'Por eso en latitudes medias la regla no falla: Madrid siempre la ve de una manera y Ciudad del Cabo, de la otra. [Entre los trópicos depende del día](#frontera), y hay noches en que la Luna pasa por el cénit y no tiene un «arriba» claro.'],
        ['h', 'También gira a lo largo de la noche'],
        ['p', `Hay un tercer caso, y no hace falta cambiar de hemisferio. En [Quito](#quito), sobre el ecuador, esa Luna se pondrá a las ${c.horaQuito} con el polo norte a ${c.norteQuito}° de la vertical: tumbada, con la parte iluminada hacia el horizonte, como un cuenco.`],
        ['p', 'En cualquier lugar la Luna va girando mientras cruza el cielo, porque la Tierra rota y el observador cambia de posición respecto a ella. Lo que distingue a un hemisferio del otro es el sentido: vista desde el norte gira como las agujas del reloj; desde el sur, al contrario.'],
        ['p', 'La fase, en cambio, es la misma para todos en el mismo instante: depende de cómo estén colocados el Sol, la Tierra y la Luna, no del lugar. En la exposición se puede poner [Madrid](#madrid) junto a [Ciudad del Cabo](#cabo) y mover la hora.'],
      ],
      figs: {
        'discos': {
          alt: () => 'Tres discos de la Luna en cuarto creciente. Visto desde Madrid, iluminado a la derecha y con el norte lunar arriba. Desde Quito al ponerse, iluminado por abajo y con el norte a la derecha. Desde Ciudad del Cabo, iluminado a la izquierda y con el norte abajo.',
          pie: c => `El cuarto creciente del ${c.dia} de marzo de 2027, con la vertical de cada observador hacia arriba. La marca señala el polo norte de la Luna. Los mares son un esquema.`,
          r: c => ({ norte: 'N', madrid: ['Madrid', `en lo más alto, ${c.horaMadrid}`], quito: ['Quito', `al ponerse, ${c.horaQuito}`], cabo: ['Ciudad del Cabo', `en lo más alto, ${c.horaCabo}`] }),
        },
      },
      boton: 'Madrid y Ciudad del Cabo, lado a lado, esa misma tarde. En un mismo instante el giro no es justo media vuelta: cada ciudad tiene la Luna en un punto distinto de su camino por el cielo.',
      cifras: c => [
        [`${c.giro}°`, `Giro del disco entre Madrid y Ciudad del Cabo, cada una cuando la Luna pasa por su meridiano el ${c.dia} de marzo de 2027. Calculado con las series de la exposición; el error es menor que un grado.`, 'est'],
        [`${c.horaMadrid}, ${c.horaCabo} y ${c.horaQuito}`, 'Horas locales del paso por el meridiano en Madrid y en Ciudad del Cabo, y de la puesta en Quito, ya de madrugada. Calculadas; pueden bailar un par de minutos.', 'est'],
        [`${c.altMadrid}° y ${c.altCabo}°`, 'Altura de la Luna sobre el horizonte en esos dos pasos, sin contar la refracción.', 'est'],
        [`${c.frontera}°`, 'Latitud del punto que tendrá la Luna en el cénit en el momento del cuarto creciente. Calculada.', 'est'],
        [`${c.tope}°`, 'Lo más que ese punto se aleja del ecuador. Valor de referencia de la exposición.', 'ref'],
      ],
      fuentes: [
        'Posiciones del Sol y de la Luna, orientación del disco y horas: cálculo propio con las series de J. Meeus, _Astronomical Algorithms_ (2.ª edición), las mismas de la exposición, que se comprueban contra una tabla de referencia. La hora del cuarto creciente y las tres horas locales coinciden al minuto con las del U.S. Naval Observatory (Astronomical Applications).',
        'Posición de los mares del dibujo: nomenclatura de la UAI (Gazetteer of Planetary Nomenclature). El dibujo es un esquema.',
      ],
    },
    'rayos-x': {
      titulo: 'Por qué los telescopios de rayos X tienen que estar en el espacio',
      descripcion: c => `Los rayos X atraviesan una mano, pero no el aire: los del cielo se quedan a entre ${c.alt10} y ${c.alt1} km de altura. Ninguna montaña llega ahí.`,
      entrada: () => 'Los rayos X atraviesan una mano, pero no la atmósfera. Los que llegan del cielo se apagan a decenas de kilómetros de altura, muy por encima de cualquier montaña.',
      cuerpo: c => [
        ['h', 'Una radiografía imposible'],
        ['p', `Parece una contradicción. Los rayos X se usan justo porque atraviesan cosas, y sin embargo el aire, que apenas pesa, los para. La explicación está en la cantidad. Sobre cada centímetro cuadrado del suelo hay ${c.columna} kg de aire: lo mismo que pesa una columna de agua de ${c.agua} m. Mirar el cielo en rayos X desde el suelo es como querer hacer una radiografía a través de esa pared de agua.`],
        ['p', `Los rayos X que estudian los astrónomos son, además, más blandos que los del hospital. Un haz de fotones de 1 keV se reduce a poco más de un tercio en ${c.aire1} mm de aire como el que respiramos; uno de 10 keV aguanta ${c.aire10} m.`],
        ['h', 'Dónde se quedan'],
        ['p', `Como el aire se enrarece con la altura, eso se traduce en una altitud. Los rayos X de 1 keV que vienen del espacio se apagan a unos ${c.alt1} km del suelo, y los de 10 keV, a unos ${c.alt10} km. Toda la banda que observa un telescopio como Chandra se queda por el camino.`],
        ['fig', 'altitud'],
        ['p', `Subir a una montaña no arregla nada. Un gran observatorio como el de [La Palma](#gtc), a ${c.gtc} km de altura, sigue teniendo encima el ${c.sobreGtc} del aire. Un [globo estratosférico](#globo) llega a ${c.globo} km y deja por debajo casi todo: le queda encima el ${c.sobreGlobo}. Con eso alcanza a ver los rayos X más duros, desde unos 30 keV, que bajan hasta los ${c.altGlobo} km. Los demás siguen fuera de su alcance.`],
        ['h', 'Menos de seis minutos de cielo'],
        ['p', 'Por eso la astronomía de rayos X nació con cohetes. El 18 de junio de 1962, un cohete Aerobee con un detector del equipo de Riccardo Giacconi pasó 350 segundos por encima de la atmósfera y encontró la primera fuente de rayos X de fuera del sistema solar, Scorpius X-1. En 1970 se lanzó Uhuru, un satélite dedicado solo a ellos.'],
        ['p', 'Chandra, en órbita desde el 23 de julio de 1999, se aleja hasta más de 100 000 km de la Tierra. Y ni siquiera allí sirve un espejo corriente: los rayos X lo atravesarían, así que los suyos, casi cilíndricos, los desvían rozándolos.'],
        ['p', 'La atmósfera que impide verlos es la misma que nos protege de ellos. En la exposición se recorre toda la luz, de la radio a los rayos gamma, y se ve qué parte llega al suelo: casi ninguna.'],
      ],
      figs: {
        'altitud': {
          alt: c => `Gráfica de la altitud a la que se queda la luz que llega del espacio según su energía, de 0,1 a 100 keV. La curva baja al aumentar la energía: pasa por ${c.alt1} km a 1 keV y por ${c.alt10} km a 10 keV, muy por encima de un observatorio de montaña y de un globo.`,
          pie: () => 'Altitud a la que un haz que llega en vertical se ha reducido a poco más de un tercio. La franja sombreada es la banda de Chandra. Por debajo de 1 keV la curva es una estimación; por encima, un cálculo.',
          r: () => ({ banda: 'banda de Chandra', gtc: 'observatorio de La Palma', globo: 'globo estratosférico', borde: 'línea de Kármán', kev: 'energía del fotón, en keV', km: 'km' }),
        },
      },
      boton: 'Chandra, en su sitio del espectro, con la atmósfera debajo.',
      cifras: c => [
        [`${c.alt1} y ${c.alt10} km`, 'Altitud a la que se quedan los rayos X de 1 y de 10 keV. Calculado con los coeficientes de atenuación del aire del NIST y la atmósfera estándar de 1976, con un margen de 1 km.', 'ref'],
        [`${c.aire1} mm y ${c.aire10} m`, 'Aire a nivel del mar que reduce a poco más de un tercio un haz de 1 y de 10 keV. Mismo cálculo, con una densidad de 1,225 kg por metro cúbico.', 'ref'],
        [`${c.columna} kg`, `Aire sobre cada centímetro cuadrado a nivel del mar en la atmósfera estándar. Equivale a ${c.agua} m de agua.`, 'conv'],
        [`${c.sobreGtc} y ${c.sobreGlobo}`, `Parte del aire que queda por encima de ${c.gtc} y de ${c.globo} km en la atmósfera estándar.`, 'conv'],
        ['30 keV', `Energía desde la que un globo a ${c.globo} km empieza a ver; a esa energía la luz baja hasta los ${c.altGlobo} km. Depende de la altura que alcance el globo.`, 'est'],
        ['18 de junio de 1962', 'Vuelo del cohete Aerobee que descubrió Scorpius X-1. Estuvo 350 segundos por encima de la atmósfera.', 'ref'],
        ['1970 y 1999', 'Lanzamientos de Uhuru y de Chandra, este el 23 de julio. La órbita de Chandra llega a unos 140 000 km de altura.', 'ref'],
      ],
      fuentes: [
        'J. H. Hubbell y S. M. Seltzer, _X-Ray Mass Attenuation Coefficients_, NIST, tabla del aire seco; _U.S. Standard Atmosphere, 1976_. El cálculo es propio y la comprobación del laboratorio lo repite.',
        'NASA Goddard, Imagine the Universe!, página del 40.º aniversario de la astronomía de rayos X: el vuelo de 1962 y Uhuru.',
        'M. C. Weisskopf y otros, «Chandra X-ray Observatory (CXO): Overview» (2000), arXiv:astro-ph/0004127: lanzamiento y órbita.',
      ],
    },
    'ruedas': {
      titulo: 'Por qué las ruedas giran hacia atrás en los vídeos',
      descripcion: c => `Una cámara no ve girar la rueda: la mira ${c.fps} veces por segundo. Si entre dos miradas cada radio casi alcanza el sitio del siguiente, parece que retrocede.`,
      entrada: () => 'Una cámara no ve el movimiento: toma fotos sueltas. Si entre una foto y la siguiente cada radio llega casi hasta el sitio del radio de delante, parece que ha retrocedido un poco.',
      cuerpo: c => [
        ['h', 'Fotos sueltas'],
        ['p', `El cine toma ${c.fps} fotogramas por segundo, y un vídeo, unos cuantos más. Entre uno y otro no hay nada: quien mira une cada foto con la siguiente y da por hecho el camino más corto. Con casi todo lo que se mueve acierta. Con una rueda puede fallar, porque sus radios son iguales y no hay forma de saber cuál es cuál.`],
        ['p', `Una llanta de ${c.radios} radios tiene uno cada ${c.hueco}°. Si entre dos fotogramas la rueda gira ${c.real}°, cada radio queda a ${c.visto}° del sitio que ocupaba el de delante. En la pantalla no se ve un giro de ${c.real}° hacia delante, sino uno de ${c.visto}° hacia atrás: el camino corto.`],
        ['fig', 'muestras'],
        ['h', 'A qué velocidad pasa'],
        ['p', `Con una rueda corriente, de ${c.diam} cm de diámetro y ${c.perim} m de contorno, y una cámara a ${c.fps} fotogramas por segundo, eso ocurre a unos ${c.vAtras} km/h. La rueda da ${c.vueltas} vueltas por segundo y en la pantalla parece dar ${c.vistas}, al revés.`],
        ['p', `Un poco más deprisa, a ${c.vQuieta} km/h, cada radio cae justo en el sitio del anterior y la rueda [parece parada](#quieta) mientras el coche avanza. A ${c.vAdelante} km/h vuelve a girar hacia delante, despacio. Y el ciclo se repite: a ${c.vQuieta2} km/h se para otra vez.`],
        ['p', `Por debajo de ${c.vLimite} km/h no hay engaño. Hasta ahí los radios avanzan menos de medio hueco por fotograma y el camino corto es el verdadero. Es la regla general del muestreo: para seguir algo que se repite hacen falta más de 2 muestras por ciclo. [Con menos](#limite), las muestras cuentan otra historia.`],
        ['fig', 'plegado'],
        ['h', 'No es cosa de ruedas'],
        ['p', 'Lo mismo le pasa a cualquier señal medida a saltos. Un sonido grabado con pocas muestras por segundo no pierde sus agudos: los convierte en graves que no estaban. Por eso un CD toma 44 100 muestras por segundo, más del doble de los 20 000 Hz que alcanza un oído joven, y por eso antes de muestrear se filtra lo que no cabe.'],
        ['p', 'Las velocidades de esta nota valen para esa rueda, esa llanta y esa cámara. Con otro número de radios, otro tamaño u otro ritmo de fotogramas cambian todas, y si cada fotograma dura lo bastante los radios salen borrosos y no hay nada que confundir. Aquí se habla solo de cámaras: lo que a veces se cree ver a simple vista es otra discusión.'],
        ['p', 'En la exposición el mismo engaño se ve con una onda: [un tono casi tan rápido como las muestras](#expo) deja en ellas una onda lenta que va al revés.'],
      ],
      figs: {
        'muestras': {
          alt: () => 'Una onda rápida y, sobre ella, 11 puntos tomados a intervalos iguales. Por esos mismos puntos pasa otra onda mucho más lenta, que es la que se ve.',
          pie: () => 'La onda fina es la real: avanza nueve décimas de ciclo entre dos muestras. Los puntos son las muestras. La onda gruesa pasa por todos ellos y avanza una décima de ciclo en sentido contrario.',
          r: () => ({ real: 'lo que pasa', alias: 'lo que se ve' }),
        },
        'plegado': {
          alt: c => `Gráfica del giro aparente de la rueda frente a la velocidad del coche, de 0 a 80 km/h. Sube hasta ${c.vLimite} km/h, salta a negativo, cruza el cero a ${c.vQuieta} km/h y repite el dibujo hasta cruzarlo otra vez a ${c.vQuieta2} km/h.`,
          pie: c => `Vueltas por segundo que parece dar la rueda según la velocidad del coche, en km/h. En la franja sombreada gira hacia atrás. El círculo hueco es el ejemplo de ${c.vAtras} km/h.`,
          r: () => ({ adelante: 'hacia delante', atras: 'hacia atrás', unidad: 'km/h', quieta: 'parada' }),
        },
      },
      boton: 'Un tono muestreado casi a su propio ritmo: la onda que se ve no es la que hay.',
      cifras: c => [
        [`${c.fps} por segundo`, 'Fotogramas del cine. Es un convenio de la industria; el vídeo usa otros ritmos.', 'conv'],
        [`${c.diam} cm`, `Diámetro de un neumático 205/55 R16, calculado con sus medidas nominales; el contorno son ${c.perim} m. Al rodar, cargado, mide algo menos.`, 'est'],
        [`${c.vAtras}, ${c.vQuieta} y ${c.vAdelante} km/h`, `Velocidades a las que esa rueda, con ${c.radios} radios y a ${c.fps} fotogramas por segundo, parece ir hacia atrás, parada y hacia delante. A ${c.vAtras} km/h gira ${c.real}° por fotograma y parece girar ${c.visto}°, de ${c.hueco}° que separan dos radios; da ${c.vueltas} vueltas por segundo y aparenta ${c.vistas}. Se vuelve a ver parada a ${c.vQuieta2} km/h.`, 'est'],
        [`${c.vLimite} km/h`, 'Velocidad hasta la que esa rueda se ve girar como gira: los radios avanzan menos de medio hueco por fotograma.', 'est'],
        ['Más de 2 por ciclo', 'Las muestras que hacen falta para no confundir una onda con otra más lenta. Es el teorema del muestreo.', 'mat'],
        ['44 100 por segundo', 'Muestras de un CD de audio.', 'conv'],
        ['20 000 Hz', 'Lo más agudo que alcanza, aproximadamente, un oído joven.', 'est'],
      ],
      fuentes: [
        'Los giros y las velocidades son cálculo propio, con las mismas funciones de muestreo que usa la exposición.',
        'C. E. Shannon, «Communication in the presence of noise», _Proceedings of the IRE_ 37, n.º 1, 10–21 (1949): el teorema del muestreo.',
        'Los fotogramas del cine, las muestras del CD y el límite del oído son los de las notas de la propia exposición, con sus fuentes en el repositorio.',
      ],
    },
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
