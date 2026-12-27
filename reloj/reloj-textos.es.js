/* Textos en español de «El reloj que adelanta». Hay un archivo como este por idioma (reloj-textos.<idioma>.js) y todos
   tienen las mismas claves y dicen las mismas cifras: lo comprueba reloj-check.js.
     ui        textos fijos: los de la plantilla (marcadores t:clave) y los que pide reloj-app.js
     f         frases con datos dentro; son funciones porque el orden de las palabras cambia con el idioma.
               Las cifras llegan ya escritas en el formato del idioma (base-fmt.js), con su unidad
     orbitas   nombre de cada órbita de la sala 1
     tiempos   nombre de cada tiempo de la sala 2
     cert      niveles de certeza de las notas: [nombre, qué significa]
     notas     «fuera de la pantalla»: n (título) y d (texto propio)
     pasos     paradas del recorrido guiado: n (título) y d (texto)
   Los miles de las cifras escritas a mano se teclean con un espacio normal; la base lo convierte al cargar.
   Ojo con los números escritos con letra: la comprobación los cuenta como cifras («dos», «tres», «cuatro»). */
const T = {
  lang: 'es',

  ui: {
    'titulo': 'El reloj que adelanta',
    'descripcion': 'Un reloj en órbita no marcha al ritmo de uno en tierra: la velocidad lo atrasa y la altura lo adelanta. En un satélite GPS son 38,6 microsegundos al día y, sin descontarlos, cada distancia se mediría con 11,6 km de error.',
    'subtitulo': 'La velocidad atrasa un reloj y la altura lo adelanta. En un satélite GPS gana la altura, y la navegación por satélite tiene que contar con ello.',
    'pista': 'Arrastra el satélite para cambiar su altura.',
    'escena': 'El dibujo de la sala: la Tierra con la órbita del satélite a escala y la gráfica de lo que adelanta o atrasa su reloj según la altura, o los arcos de distancia de tres satélites vistos con lupa alrededor del receptor. Todo lo que muestra está también en la lectura de abajo y se maneja con los controles.',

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
    'sala.relojes': 'Los relojes',
    'sala.posicion': 'La posición',
    'pausa': 'Pausa',
    'pausa.tip': 'Parar los relojes (espacio)',
    'seguir': 'Seguir',
    'seguir.tip': 'Reanudar los relojes (espacio)',

    'altura': 'Altura',
    'orbitas': 'Órbitas con nombre',
    'enhora': 'Poner en hora',
    'tiempo': 'Sin corregir',
    'tiempos': 'Tiempos con nombre',
    'receptor': 'Qué reloj lleva el receptor',
    'rx.perfecto': 'reloj perfecto',
    'rx.real': 'receptor real',

    'cv.tierra': 'Reloj en tierra',
    'cv.orbita': 'Reloj en órbita',
    'cv.pausa': 'en pausa',
    'cv.acumulado': 'acumulado',
    'cv.acumulados': 'acumulados',
    'cv.escala': 'a escala',
    'cv.aldia': 'µs al día',
    'cv.altura': 'por la altura',
    'cv.velocidad': 'por la velocidad',
    'cv.total': 'total',
    'cv.lejos': 'un reloj muy lejos de la Tierra',
    'cv.km': 'altura',
    'cv.aqui': 'estás aquí',
    'cv.bien': 'te sitúa donde estás',
    'cv.movil': 'precisión de un móvil',
    'cv.hora.bien': 'hora del receptor: exacta',
    'cv.corte': 'el corte, a escala',

    'ayuda.titulo': 'Qué estás viendo',
    'ayuda.relojes': 'Sala 1. La Tierra vista desde encima del polo y la órbita del satélite, a escala. El punto blanco es un reloj en tierra, que gira con ella; el de color, uno idéntico en el satélite. Junto a ellos, lo que han marcado desde que se pusieron en hora: el dibujo hace pasar un día en 40 segundos. La gráfica dice lo que adelanta o atrasa cada día el reloj en órbita según su altura: en azul, lo que gana por estar más arriba; en naranja, lo que pierde por ir deprisa; en blanco, la suma.',
    'ayuda.posicion': 'Sala 2. Un corte de la Tierra con tres satélites GPS y, ampliado, el punto donde estás. Cada arco es la distancia medida a un satélite: con los relojes en hora, los tres se cruzan sobre ti. El mando dice cuánto tiempo llevan adelantando los relojes de los satélites sin que nadie lo descuente. El círculo de puntos, de 4,9 m de radio, es la precisión habitual de un móvil; el aro naranja, dónde te situaría el receptor.',
    'ayuda.arrastrar': 'Arrastrar el satélite o la gráfica',
    'ayuda.arrastrar.que': 'Cambiar la altura',
    'ayuda.vistas': 'Los relojes, la posición',
    'ayuda.control': 'Mover el control principal de la sala',
    'ayuda.lados': 'Órbita o tiempo con nombre: el anterior, el siguiente',
    'tecla.espacio': 'Espacio',
    'ayuda.espacio': 'Parar o reanudar los relojes; en la sala 2, cambiar de receptor',
    'ayuda.cero': 'Poner los relojes en hora',
    'ayuda.ri': 'Recorrido guiado; fuera de la pantalla',
    'ayuda.cerrar': 'Cerrar ventanas y el recorrido',
    'ayuda.rigor': 'Qué es exacto y qué no. Los ritmos salen de tres constantes de referencia y valen para órbitas circulares; las alturas se cuentan sobre el ecuador. Las órbitas reales son algo ovaladas y están inclinadas: el dibujo las aplana. La sala 2 es un modelo, un corte plano con tres satélites donde en el espacio harían falta cuatro: de él valen el sentido y el orden de magnitud, no la última cifra. Y «sin corregir» es una suposición: el sistema real descuenta el adelanto desde antes del lanzamiento.',
  },

  f: {
    paso: (i, total) => `${i} de ${total}`,
    mayus: s => s.charAt(0).toUpperCase() + s.slice(1),
    transcurrido: (d, h) => d === '0' ? `${h} h` : `${d} d ${h} h`,
    cvPaso: t => `un día cada ${t}`,
    cvPasoC: t => `1 d = ${t}`,
    cvAlDia: neto => `${neto} al día`,
    cvFix: err => `te sitúa a ${err}`,
    cvHora: dt => `hora del receptor: ${dt} adelantada`,
    altura: h => `${h} sobre el ecuador`,

    /* cada sala tiene un titular (lecGana, lecPierde, lecIgual; lecCorta, lecReal, lecRealBien), y lo demás es el detalle */
    lecGana: (neto, nombre) => `${nombre ? nombre + ': el' : 'El'} reloj adelanta ${neto} al día.`,
    lecPierde: (neto, nombre) => `${nombre ? nombre + ': el' : 'El'} reloj atrasa ${neto} al día.`,
    lecIgual: nombre => `${nombre ? nombre + ': el' : 'El'} reloj marcha al ritmo de uno en tierra.`,
    lecPartes: (vel, grav) => `Por la velocidad atrasa ${vel} al día y por la altura adelanta ${grav}.`,
    lecPartesIgual: vel => `Por la velocidad atrasa ${vel} al día y por la altura adelanta lo mismo.`,
    lecOrbita: (h, T, v) => `A ${h} de altura, una vuelta cada ${T} a ${v}.`,

    lecCorta: (t, d) => `Tras ${t} sin corregir, cada distancia sale ${d} corta.`,
    lecAdelanto: dt => `Los relojes de los satélites van ${dt} adelantados.`,
    lecPerfecto: err => `Un receptor con un reloj perfecto se situaría a unos ${err} de donde estás, casi todo hacia arriba.`,
    lecReal: err => `Un receptor real acierta la posición, con un error de unos ${err}.`,
    lecRealBien: () => 'Un receptor real acierta la posición, con menos de un centímetro de error.',
    lecAchaca: dt => `Lo achaca todo a su propio reloj y da la hora con ${dt} de adelanto.`,

    /* lo que solo dice el dibujo, para quien no lo ve: va detrás de la lectura, en un párrafo escondido */
    masPaso: t => `En el dibujo, un día pasa en ${t}; junto al reloj en órbita va lo que lleva acumulado desde que se pusieron en hora.`,
    masQuieto: () => 'El dibujo enseña lo que marcan los dos relojes al cabo de un día.',
    masCurva: (h, max) => `Por debajo de ${h} de altura, un reloj en órbita atrasa; por encima, adelanta, y cada kilómetro de más añade menos: ni uno quieto muy lejos de la Tierra pasaría de ${max} al día.`,
    masMovil: r => `Un móvil a cielo abierto suele acertar dentro de un círculo de ${r} de radio.`,
    masHora: () => 'La hora que da ese receptor es exacta.',
  },

  orbitas: {
    'iss': 'Estación Espacial',
    'cruce': 'equilibrio',
    'glonass': 'GLONASS',
    'gps': 'GPS',
    'beidou': 'BeiDou',
    'galileo': 'Galileo',
    'geo': 'geoestacionaria',
  },

  tiempos: {
    'segundo': '1 s',
    'minuto': '1 min',
    'hora': '1 h',
    'dia': '1 día',
    'semana': '1 semana',
    'ano': '1 año',
  },

  cert: {
    calc: ['Cálculo', 'Sale de constantes de referencia con una fórmula conocida; la comprobación de la exposición lo repite.'],
    ref: ['Dato de referencia', 'Valor publicado por quien define o mantiene el sistema, o hecho documentado en fuentes primarias.'],
    med: ['Medida', 'Resultado de un experimento, con su margen de error.'],
    est: ['Estimación', 'Valor aproximado, que cambia con el tiempo o con las condiciones.'],
    mod: ['Modelo', 'Sale de un modelo simplificado: valen el sentido y el orden de magnitud, no la última cifra.'],
  },

  notas: {
    'ritmo': { n: 'De dónde salen los 38,6 microsegundos', d: 'Un satélite GPS vuela a 20 184 km de altura, da 2 vueltas por día sidéreo y va a 3,87 km/s. La velocidad atrasa su reloj 7,2 microsegundos al día; estar más arriba en la gravedad de la Tierra lo adelanta 45,8. La resta, 38,6, sale de tres constantes: la velocidad de la luz, la masa de la Tierra por la constante de la gravitación y el potencial de la gravedad al nivel del mar. Es la cifra con la que trabaja el sistema: 4,4647 partes en 10 000 millones.' },
    'once': { n: 'Los 11 km de los libros', d: 'Que sin relatividad el GPS fallaría 11 km al día es verdad con un matiz. La cifra es de Neil Ashby, que en 2002 escribió que en un solo día los errores de navegación pasarían de 11 km. Es lo que crece en un día el error de la distancia medida a cada satélite: 11,6 km. Pero un receptor corriente pone su propio reloj en hora con un satélite de más, y un adelanto igual en todos acabaría en la hora que da, no en el mapa: en el modelo de la sala 2 quedan unos centímetros, porque el receptor busca cada satélite donde estará un instante después. Quien no lo aguantaría es el sistema: sus estaciones de tierra, que sí llevan relojes atómicos, verían descolocarse sus propios satélites, y la hora que el GPS reparte al mundo dejaría de valer.' },
    'prueba': { n: 'La prueba de 1977', d: 'El NTS-2, lanzado en 1977, fue el primer satélite con un reloj atómico de cesio, y había quien dudaba de que hiciera falta corregir nada. Por si acaso llevaba un corrector que se podía encender desde tierra. El reloj funcionó unos 20 días sin él y adelantó 442,5 partes en un billón respecto a los de tierra; la relatividad predecía 446,5. Después se encendió.' },
    'fabrica': { n: 'La corrección sale de fábrica', d: 'La frecuencia de referencia del GPS es 10,23 MHz, pero los relojes de los satélites se ajustan antes del lanzamiento a 10,22999999543 MHz: 4,57 milésimas de hercio menos. Ya en órbita, vistos desde tierra, dan los 10,23 justos. Lo fija el documento que define la señal, IS-GPS-200.' },
    'cruce': { n: 'Donde no pasa nada', d: 'A 3 167 km de altura, lo que atrasa la velocidad y lo que adelanta la altura valen lo mismo: 20,1 microsegundos al día. Un reloj en esa órbita marcharía al ritmo de los de tierra. Por debajo gana la velocidad; por encima, la altura.' },
    'estacion': { n: 'En la Estación Espacial el tiempo va más despacio', d: 'La Estación Espacial Internacional vuela a unos 400 km, tan cerca que la gravedad apenas ha cambiado, y a 7,67 km/s. Ahí gana la velocidad: sus relojes atrasan 24,6 microsegundos al día. Tras 6 meses a bordo, un astronauta ha envejecido unas 4,5 milésimas de segundo menos que quien se quedó en tierra. La altura de la estación cambia con el tiempo, y la cifra con ella.' },
    'excentricidad': { n: 'Órbitas que no son redondas', d: 'Ninguna órbita es un círculo perfecto. Con una excentricidad de 0,01, un satélite GPS sube y frena, baja y acelera, y su reloj adelanta y atrasa 22,9 nanosegundos en cada vuelta: 6,9 m de distancia. Esa parte no puede ir de fábrica, porque depende de cada órbita: la calcula el propio receptor con una fórmula que da la especificación del sistema.' },
    'sagnac': { n: 'La Tierra gira mientras llega la señal', d: 'La señal de un satélite GPS tarda al menos 67 milésimas de segundo en bajar, y en ese rato un receptor en el ecuador se ha movido 31 m con el giro de la Tierra. Hay que contarlo. Es el efecto Sagnac, que también desajusta los relojes: sincronizarlos con señales alrededor de todo el ecuador los dejaría 207,4 nanosegundos fuera de hora.' },
    'nivel': { n: 'Al nivel del mar, todos los relojes van igual', d: 'En los polos se está más cerca del centro de la Tierra, y eso atrasa un reloj; en el ecuador se está más lejos, pero el suelo corre a 465 m/s con el giro, y eso también lo atrasa. Las dos cosas se compensan justo, porque el mar se reparte hasta que se igualan: todos los relojes al nivel del mar marchan al mismo ritmo. Por eso «un reloj en tierra» quiere decir lo mismo en cualquier parte.' },
    'movil': { n: 'Cinco metros', d: 'Un móvil a cielo abierto suele acertar su posición dentro de un círculo de 4,9 m de radio, según la página oficial del GPS. Es el círculo de puntos de la sala 2: sin corrección, el error de cada distancia lo supera en 37 segundos.' },
    'aviones': { n: 'Relojes en aviones de línea', d: 'En 1971 Joseph Hafele y Richard Keating dieron 2 vueltas al mundo en aviones comerciales, una hacia el este y otra hacia el oeste, con 4 relojes atómicos de cesio. Comparados con los que se quedaron en Washington, los del viaje al este atrasaron 59 nanosegundos y los del oeste adelantaron 273. La teoría daba 40 y 275, dentro de los márgenes de error.' },
    'optico': { n: 'Un palmo, un milímetro', d: 'Los mejores relojes de hoy notan la diferencia sin salir del laboratorio. En 2010, en el NIST de Estados Unidos, uno marchó más deprisa al subirlo 33 cm. En 2022, en el instituto JILA, se midió el cambio de ritmo entre la parte de arriba y la de abajo de una nube de átomos de un milímetro de alto.' },
  },

  pasos: {
    'dos': { n: 'Dos relojes iguales', d: 'Uno se queda en tierra. El otro viaja en un satélite GPS, a 20 184 km de altura, y da una vuelta cada 11 h 58 min. Al cabo de un día ya no marcan lo mismo: el de arriba va 38,6 microsegundos adelantado. No está estropeado. Allí arriba el tiempo pasa a otro ritmo.' },
    'velocidad': { n: 'La velocidad atrasa', d: 'El satélite va a 3,87 km/s, casi 14 000 km/h. Un reloj que se mueve marcha más despacio que uno quieto: es la relatividad especial. A esa velocidad es poco, 7,2 microsegundos al día, pero nunca vale cero. Es la línea naranja de la gráfica.' },
    'altura': { n: 'La altura adelanta', d: 'Un reloj marcha más deprisa cuanto más arriba está, más lejos de la masa que lo atrae: es la relatividad general. A 20 184 km, donde la Tierra tira 17 veces menos que en el suelo, el reloj adelanta 45,8 microsegundos al día: la línea azul. Sumados los dos efectos, gana la altura: 38,6.' },
    'estacion': { n: 'Más abajo gana la velocidad', d: 'La Estación Espacial vuela a unos 400 km, donde la gravedad casi no ha cambiado, y para no caer tiene que ir mucho más deprisa: 7,67 km/s. La altura adelanta su reloj 3,7 microsegundos al día y la velocidad lo atrasa 28,3. Cada día se queda 24,6 por detrás.' },
    'cruce': { n: 'El punto de equilibrio', d: 'Entre una órbita y otra hay una altura en la que los dos efectos se anulan: 3 167 km. Un reloj allí marcharía al ritmo de uno en tierra. Por debajo, los relojes en órbita atrasan; por encima, adelantan.' },
    'lejos': { n: 'Cada vez menos', d: 'A 35 786 km, donde un satélite tarda un día en dar la vuelta y parece quieto en el cielo, el reloj adelanta 46,6 microsegundos al día. Subir más ya da poco: ni un reloj quieto muy lejos de la Tierra pasaría de 60,2. Eso es lo que atrasa el nuestro por estar en el fondo del pozo de gravedad de la Tierra y girar con ella.' },
    'cronometro': { n: 'Medir con un cronómetro', d: 'Un receptor no mide distancias: cronometra lo que tarda en llegar la señal de cada satélite y multiplica por la velocidad de la luz. Un nanosegundo son 30 cm. Con tres distancias salen tres arcos que se cruzan en un punto, y ahí estás. Tras un segundo sin corregir, cada distancia ya sale 13,4 cm corta.' },
    'minuto': { n: 'Un minuto', d: 'El error crece 13,4 cm cada segundo. En un minuto son 8 m, más que el círculo de 4,9 m en el que suele acertar un móvil a cielo abierto. En una hora, 482 m.' },
    'dia': { n: 'Un día', d: 'En un día los relojes de los satélites se adelantan 38,6 microsegundos y cada distancia sale 11,6 km corta. Los arcos ya no se cruzan donde estás. Un receptor que se fiara de un reloj propio perfecto se situaría a unos 16 km, casi todo hacia arriba, porque todos los satélites le quedan encima.' },
    'real': { n: 'Lo que hace un receptor de verdad', d: 'Ningún móvil lleva un reloj atómico. El receptor usa un satélite más y trata la hora como otra incógnita: alarga o acorta todas las distancias a la vez hasta que los arcos se cruzan. Un adelanto igual en todos los satélites desaparece así del mapa, salvo unos 6 cm, y reaparece en el reloj: la hora que da va 38,6 microsegundos adelantada.' },
    'fabrica': { n: 'Cómo se corrige', d: 'El sistema no espera a que el error aparezca. Los relojes de los satélites se ajustan antes del lanzamiento para que marchen 4,4647 partes en 10 000 millones más despacio; ya en órbita, vistos desde tierra, van en hora. En 1977 el primer reloj de cesio en órbita funcionó 20 días sin esa corrección y adelantó lo que decía la teoría, con menos de un 1 % de diferencia.' },
  },
};
