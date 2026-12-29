/* Textos en español de «Hace cuánto». Hay un archivo como este por idioma (tiempo-textos.<idioma>.js) y todos tienen
   las mismas claves y dicen las mismas cifras: lo comprueba tiempo-check.js.
     ui         textos fijos: los de la plantilla (marcadores t:clave) y los que pide tiempo-app.js
     f          frases con datos dentro; son funciones porque el orden de las palabras cambia con el idioma.
                Las cifras llegan ya escritas en el formato del idioma (base-fmt.js), con su unidad.
                Las que empiezan por «lec» son las lecturas del pie y dan una lista: la misma frase de más larga a
                más corta, para que tiempo-app.js ponga la más larga que cabe entera. Lo que avisa de cuánto se sabe
                (el nivel de certeza, el «o antes» de una edad mínima) va en todas. La primera letra la pone en
                mayúscula tiempo-app.js
     meses      los doce meses, para las fechas y para la regla del año comprimido (sus tres primeras letras)
     reinos     nombre de cada tramo de la línea
     niveles    título de cada tira de la sala 2: la primera (todo) y las que amplían el final de la anterior (ultimo)
     periodos   nombre de cada duración que se dibuja en la sala 2
     cert       niveles de certeza: [nombre, qué significa]
     sucesos    n (nombre, corto: es el rótulo de la línea), d (qué fue y cómo se sabe) y f (fuente; los de fecha
                documentada no la llevan)
     notas      «fuera de la pantalla»: n (título) y d (texto propio)
     pasos      paradas del recorrido guiado: n (título) y d (texto)
   Los miles de las cifras escritas a mano se teclean con un espacio normal; la base lo convierte al cargar.
   Ojo con los números escritos con letra: la comprobación los cuenta como cifras («dos», «diez», «doce»). */
const T = {
  lang: 'es',

  ui: {
    'titulo': 'Hace cuánto',
    'descripcion': 'Una línea de tiempo del Big Bang a hoy en la que cada suceso ocupa el ancho de su incertidumbre: un trazo fino para el nacimiento del sistema solar, una mancha para el origen de la vida. Y toda la historia comprimida en un año, un día o una hora, desde el principio que elijas.',
    'subtitulo': 'Del Big Bang a hoy en una sola línea, donde cada suceso ocupa el ancho de su duda. Y todo ello comprimido en un año, desde el principio que elijas.',
    'pista': 'Toca un suceso. Acércate con la rueda o con dos dedos, y arrastra la línea.',
    'escena.linea': 'Una línea de tiempo del Big Bang a hoy, con una barra por suceso, tan ancha como el margen de su fecha. Los sucesos se recorren con las flechas del teclado y con el buscador, y lo que se elige se lee abajo.',
    'escena.ano': 'Todo lo que va del principio elegido a hoy, comprimido en un año, un día o una hora. Cada tira amplía el último trozo de la anterior, y los sucesos van marcados donde caen. Se recorren con las flechas del teclado y con el buscador, y lo que se elige se lee abajo.',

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
    'fuera.texto': 'Qué mide cada cosa del dibujo, de dónde salen las fechas y qué se ha quedado sin entrar.',
    'ayuda': 'Ayuda',
    'ayuda.corto': 'Ayuda',
    'ayuda.tip': 'Ayuda (?)',
    'buscar': 'Buscar un suceso',
    'buscar.corto': 'Buscar',
    'buscar.tip': 'Buscar un suceso (b)',
    'buscar.campo': 'Nombre de un suceso',
    'buscar.nada': 'Ningún suceso con ese nombre.',

    'salas': 'Salas',
    'sala.linea': 'La línea',
    'sala.ano': 'Comprimido',

    'reinos': 'Ir a un tramo',
    'todo': 'Todo',
    'menos': 'Alejar',
    'mas': 'Acercar',
    'origen': 'Empieza en',
    'unidad': 'Cabe en',
    'unidad.ano': 'un año',
    'unidad.dia': 'un día',
    'unidad.hora': 'una hora',
    'lejos': 'Tiras anteriores',
    'cerca': 'Tiras siguientes',
    'ficha': 'Ficha',
    'aqui': 'Empezar aquí',
    'quitar': 'Soltar',

    'ficha.cuando': 'Cuándo',
    'ficha.vez': 'A la vez',
    'ficha.como': 'Qué fue y cómo se sabe',
    'ficha.fuente': 'Fuente',
    'ficha.comprimido': 'Comprimido',
    'ficha.ver': 'Ver en la línea',
    'ficha.primos': 'Ver en «Todos somos primos»',
    'ficha.abuelos': 'Ver en «El árbol que no cabe»',
    'ficha.co2': 'Ver en «Cuánto tarda en irse el CO₂»',
    'ficha.mientras': 'Ver en «Mientras tanto»',
    'ficha.mirada': 'Ver en «Qué verían hoy de nosotros»',
    'ficha.luz': 'Por dónde va hoy su luz',
    'ficha.anterior': 'Suceso anterior',
    'ficha.siguiente': 'Suceso siguiente',
    'ficha.red': 'La fuente da una cifra redonda, sin margen: el que se dibuja es el de su redondeo.',
    'lec.redonda': 'cifra redonda',
    'ficha.min': 'Es una edad mínima: puede ser más antiguo.',
    'ficha.sincentro': 'La fuente da un intervalo, no un valor central.',

    'cv.vida': 'una vida humana',

    'ayuda.titulo': 'Qué estás viendo',
    'ayuda.linea': 'Sala 1. Una línea de tiempo en la que cada marca de la regla queda diez veces más atrás que la siguiente: solo así caben a la vez el Big Bang y el siglo pasado. Cada suceso lleva una barra tan ancha como el margen de su fecha: un trazo si se conoce bien, una mancha si no. Una barra que se desvanece es una edad mínima.',
    'ayuda.ano': 'Sala 2. Lo mismo con una regla uniforme: todo lo que va del principio que elijas a hoy, metido en un año, un día o una hora. Como casi todo queda apretado al final, cada tira amplía el último trozo de la anterior. Los tramos de color sobre una tira son duraciones.',
    'ayuda.arrastrar': 'Arrastrar',
    'ayuda.arrastrar.que': 'Mover la línea',
    'ayuda.rueda': 'Rueda o dos dedos',
    'ayuda.rueda.que': 'Acercar y alejar',
    'ayuda.tocar': 'Tocar un suceso',
    'ayuda.tocar.que': 'Elegirlo; otra vez, abrir su ficha',
    'ayuda.vistas': 'La línea; comprimido',
    'ayuda.zoom': 'Acercar y alejar; en la sala 2, pasar a las tiras siguientes o anteriores',
    'ayuda.lados': 'Suceso anterior o siguiente',
    'tecla.intro': 'Intro',
    'ayuda.intro': 'Abrir la ficha del suceso elegido',
    'ayuda.o': 'Empezar en el suceso elegido',
    'ayuda.u': 'En la sala 2, cambiar entre año, día y hora',
    'ayuda.t': 'Ver la línea entera',
    'ayuda.b': 'Buscar un suceso',
    'ayuda.ri': 'Recorrido guiado; fuera de la pantalla',
    'ayuda.cerrar': 'Cerrar ventanas y el recorrido; soltar el suceso elegido',
    'ayuda.rigor': 'Qué es seguro y qué no. Cada fecha es la que publica su fuente, con su margen, y la ficha de cada suceso dice si es una medida, un valor de referencia, una estimación o algo en debate. «Hace» se cuenta desde hoy. La fecha comprimida es una regla de tres, sin más ciencia.',
  },

  f: {
    paso: (i, total) => `${i} de ${total}`,
    hace: (n, u) => `hace ${n} ${u}`,
    entre: (a, b, u) => `entre hace ${a} y ${b} ${u}`,
    minimo: s => `al menos ${s}`,
    unos: n => `unos ${n}`,                                 /* la cifra de un principio que su fuente da como intervalo: es el centro, y no es de nadie */
    /* un nombre entre comillas dentro de una frase. Si ya es todo él una cita («El origen de las especies») no se le ponen
       otras; y las que lleve dentro pasan a ser inglesas, que es como se anidan */
    cita: n => /^«[^«»]*»$/.test(n) ? n : `«${n.replace(/«/g, '“').replace(/»/g, '”')}»`,
    cvEntre: (a, b, u) => `${a}–${b} ${u}`,
    cvUno: (n, u) => `${n} ${u}`,
    margen: (m, pct) => `con un margen de ${m} (${pct})`,
    margenCorto: m => `margen de ${m}`,
    redondeo: m => `cifra redonda (${m} de redondeo a cada lado)`,
    conFecha: (hace, fecha) => `${hace} (${fecha})`,
    fechaLarga: (d, mes, a) => `${d} de ${mes} de ${a}`,
    abarca: s => `abarca ${s}`,

    /* Las lecturas del pie: la misma frase de más larga a más corta. Un salto de renglón separa el titular, con la cifra, del detalle */
    /* lo que se ve de la línea, y lo mismo en corto; nada: ahí no cae ningún suceso */
    seVe: (a, b, nada) => nada ? `Ningún suceso de esta línea cae entre hace ${a} y hace ${b}.` : `A la vista, lo que pasó entre hace ${a} y hace ${b}.`,
    seVeCorto: (a, b, nada) => `De hace ${a} a hace ${b}${nada ? ': ningún suceso' : ''}.`,
    lecVista: (a, b) => [
      `${T.f.seVe(a, b)}\nCada marca de la regla queda diez veces más atrás que la siguiente. Toca un suceso para saber cuánto se duda de su fecha.`,
      `${T.f.seVe(a, b)}\nToca un suceso para saber cuánto se duda de su fecha.`,
      T.f.seVe(a, b),
      T.f.seVeCorto(a, b),
    ],
    lecVacia: (a, b) => [
      `${T.f.seVe(a, b, true)}\nAleja la línea, o arrástrala, para ver los de antes y los de después.`,
      T.f.seVe(a, b, true),
      T.f.seVeCorto(a, b, true),
    ],
    /* con un suceso elegido que no está a la vista: lo que se ve y, en todas, que el elegido no; antes: es más antiguo que lo que se ve */
    lecFuera: (nombre, antes, a, b, nada) => [
      `${T.f.seVe(a, b, nada)}\n${T.f.cita(nombre)}, el suceso elegido, queda fuera: fue ${antes ? 'antes' : 'después'}.`,
      `${T.f.seVe(a, b, nada)}\n${T.f.cita(nombre)} queda fuera: fue ${antes ? 'antes' : 'después'}.`,
      `${T.f.seVeCorto(a, b, nada)}\n${T.f.cita(nombre)} queda fuera: fue ${antes ? 'antes' : 'después'}.`,
      `${T.f.seVeCorto(a, b, nada)}\nEl suceso elegido queda fuera.`,
    ],
    lecSuceso: (nombre, fecha, duda, cert, corto, breve) => [
      `${nombre}: ${fecha}.\n${duda ? duda + ' ' : ''}${cert}.`,
      `${fecha}.\n${duda ? duda + ' ' : ''}${cert}.`,
      `${corto}.\n${breve ? breve + ' ' : ''}${cert}.`,
    ],
    lecAno: (o, hace, dia, hora, seg) => [
      `Cada día del año son ${dia}.\nEl año empieza con ${T.f.cita(o)}, ${hace}, y acaba hoy. Cada hora son ${hora}; cada segundo, ${seg}.`,
      `Cada día del año son ${dia}.\nEl año empieza con ${T.f.cita(o)}, ${hace}, y acaba hoy.`,
      `Cada día del año son ${dia}.\nEl año empieza con ${T.f.cita(o)} y acaba hoy.`,
      `Cada día del año son ${dia}.`,
    ],
    lecDia: (o, hace, hora, min, seg) => [
      `Cada hora del día son ${hora}.\nEl día empieza con ${T.f.cita(o)}, ${hace}, y acaba ahora. Cada minuto son ${min}; cada segundo, ${seg}.`,
      `Cada hora del día son ${hora}.\nEl día empieza con ${T.f.cita(o)}, ${hace}, y acaba ahora.`,
      `Cada hora del día son ${hora}.\nEl día empieza con ${T.f.cita(o)} y acaba ahora.`,
      `Cada hora del día son ${hora}.`,
    ],
    lecHora: (o, hace, min, seg) => [
      `Cada minuto de la hora son ${min}.\nLa hora empieza con ${T.f.cita(o)}, ${hace}, y acaba ahora. Cada segundo son ${seg}.`,
      `Cada minuto de la hora son ${min}.\nLa hora empieza con ${T.f.cita(o)}, ${hace}, y acaba ahora.`,
      `Cada minuto de la hora son ${min}.\nLa hora empieza con ${T.f.cita(o)} y acaba ahora.`,
      `Cada minuto de la hora son ${min}.`,
    ],
    lecCaeMargen: (nombre, cuando, faltan, m) => [
      `${T.f.cita(nombre)} cae ${cuando}.\nFaltan ${faltan} para el final. Su margen, comprimido, son ${m} a cada lado.`,
      `Cae ${cuando}.\nFaltan ${faltan} para el final. Su margen, comprimido, son ${m} a cada lado.`,
      `Cae ${cuando}.\nFaltan ${faltan} para el final. Margen: ${m} a cada lado.`,
    ],
    lecCae: (nombre, cuando, faltan) => [
      `${T.f.cita(nombre)} cae ${cuando}.\nFaltan ${faltan} para el final.`,
      `Cae ${cuando}.\nFaltan ${faltan} para el final.`,
      `Cae ${cuando}.`,
    ],
    /* una edad mínima: el momento llega ya con su «o antes» (tope), que es lo que no se quita */
    tope: cuando => `${cuando} o antes`,
    lecCaeMin: (nombre, cuando, faltan) => [
      `${T.f.cita(nombre)} cae ${cuando}.\nEs una edad mínima, y faltan al menos ${faltan} para el final.`,
      `Cae ${cuando}.\nEs una edad mínima, y faltan al menos ${faltan} para el final.`,
      `Cae ${cuando}.\nEs una edad mínima.`,
      `Cae ${cuando}.`,
    ],
    lecCaeEntre: (nombre, a, b) => [
      `${T.f.cita(nombre)} cae entre dos momentos: ${a} y ${b}.`,
      `Cae entre dos momentos: ${a} y ${b}.`,
      `Dos momentos: ${a} y ${b}.`,
    ],
    lecAntes: nombre => [
      `${T.f.cita(nombre)} pasó antes del principio elegido.\nAquí no entra.`,
      `Pasó antes del principio elegido.\nAquí no entra.`,
      `Antes del principio elegido.`,
    ],
    lecPrincipio: nombre => [
      `${T.f.cita(nombre)} es el principio.\nTodo lo demás viene después.`,
      `Es el principio.\nTodo lo demás viene después.`,
      `Es el principio.`,
    ],
    /* la una lleva artículo en singular: «a la 1:15», «a las 13:15» */
    enAno: (dia, mes, hora) => `el ${dia} de ${mes} a ${/^1:/.test(hora) ? 'la' : 'las'} ${hora}`,
    enDia: hora => `a ${/^1:/.test(hora) ? 'la' : 'las'} ${hora}`,
    enHora: (min, s) => `en el minuto ${min}, segundo ${s}`,
    fichaComp: (o, unidad, cuando, faltan) => `Con ${T.f.cita(o)} como principio y todo en ${unidad}: ${cuando}, cuando faltan ${faltan} para el final.`,
    fichaCompMargen: (o, unidad, cuando, faltan, m) => `Con ${T.f.cita(o)} como principio y todo en ${unidad}: ${cuando}, cuando faltan ${faltan} para el final. Su margen, comprimido, son ${m} a cada lado.`,
    fichaCompMin: (o, unidad, cuando, faltan) => `Con ${T.f.cita(o)} como principio y todo en ${unidad}: ${cuando}, cuando faltan al menos ${faltan} para el final.`,
    fichaCompEntre: (o, unidad, a, b) => `Con ${T.f.cita(o)} como principio y todo en ${unidad}, entre dos momentos: ${a} y ${b}.`,
    fichaAntes: o => `Pasó antes de ${T.f.cita(o)}, el principio elegido.`,
    fichaArbol: (g, puestos) => `Tu árbol, ${g} generaciones atrás: ${puestos} puestos`,
    fichaCo2: n => `El CO₂ de hoy, dentro de otros ${n}`,
    fichaMundo: (ano, ca) => `Qué más pasaba ${ca ? 'hacia' : 'en'} ${ano}`,
  },

  meses: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],

  reinos: {
    'cosmos': 'El cosmos',
    'tierra': 'La Tierra joven',
    'vida': 'La vida a la vista',
    'humanos': 'Los humanos',
    'historia': 'La historia escrita',
  },

  niveles: {
    todo: { 'ano': 'El año entero', 'dia': 'El día entero', 'hora': 'La hora entera' },
    ultimo: { 'dia': 'Su último día', 'hora': 'Su última hora', 'min': 'Su último minuto', 's': 'Su último segundo' },
  },

  periodos: {
    'carbonifero': 'los bosques del Carbonífero',
    'dinos': 'los dinosaurios',
    'especie': 'nuestra especie',
    'escrita': 'la historia escrita',
  },

  cert: {
    doc: ['Fecha documentada', 'Consta en documentos de la época; no hay margen que dibujar.'],
    ref: ['Valor de referencia', 'La cifra que da un organismo o un modelo aceptado; puede revisarse.'],
    med: ['Medida', 'Una datación publicada, con su margen de error.'],
    est: ['Estimación', 'Una cifra aproximada; el margen es orientativo.'],
    deb: ['En debate', 'Hay dataciones que no concuerdan: se dibuja el intervalo entero.'],
    calc: ['Cálculo', 'Sale de los datos de la exposición; su comprobación lo repite.'],
  },

  sucesos: {
    'bigbang': { n: 'Big Bang', d: 'El universo empieza a expandirse. Su edad sale de ajustar el modelo cosmológico estándar al fondo de microondas que midió el satélite Planck: si el modelo cambia, la cifra cambia.', f: 'Planck Collaboration, «Planck 2018 results. VI», 2020' },
    'galaxias': { n: 'Galaxias ya formadas', d: 'El telescopio James Webb ve galaxias brillantes cuya luz salió unos 300 millones de años después del Big Bang. La distancia se mide en su espectro; la fecha depende del mismo modelo que la edad del universo.', f: 'Carniani y otros, Nature, 2024' },
    'sol': { n: 'Nace el sistema solar', d: 'Los primeros sólidos que se condensaron alrededor del Sol siguen dentro de algunos meteoritos. Se fechan con el plomo en que se ha ido convirtiendo su uranio. En proporción, es la medida con el margen más estrecho de toda la línea, pero se discute: en 2023, dos equipos la llevaron entre 1,1 y 1,4 millones de años más atrás.', f: 'Connelly y otros, Science, 2012; Desch y otros, Icarus, 2023; Piralla y otros, Icarus, 2023' },
    'luna': { n: 'Se forma la Luna', d: 'Un choque gigante contra la Tierra recién formada. Los circones que trajo el Apolo 14 dicen que la corteza lunar ya existía hace 4 510 millones de años; otras rocas lunares apuntan a una fecha más tardía.', f: 'Barboni y otros, Science Advances, 2017' },
    'circon': { n: 'El mineral más antiguo', d: 'Un grano de circón de Jack Hills, en Australia: lo más viejo que se conserva de la Tierra. Estaba dentro de una roca mucho más joven.', f: 'Wilde y otros, Nature, 2001' },
    'roca': { n: 'La roca más antigua', d: 'Las rocas más viejas con una fecha que nadie discute, en el norte de Canadá, marcan por convenio el comienzo del eón Arcaico. A otras, de Quebec, un estudio de 2025 les da al menos 4 160 millones de años, y se discute.', f: 'Tabla Cronoestratigráfica Internacional, 2026/06; Sole y otros, Science, 2025' },
    'vida': { n: 'Primeras huellas de vida', d: 'No hay una fecha, hay un intervalo. Las señales convincentes más antiguas son de hace 3 480 millones de años, en Australia; un grano de grafito dentro de un circón de 4 100 millones de años podría ser de origen biológico, o no.', f: 'Bell y otros, PNAS, 2015; Djokic y otros, Nature Communications, 2017' },
    'oxigeno': { n: 'El oxígeno llega al aire', d: 'Gracias a unos microbios que hacen la fotosíntesis, empieza a haber oxígeno en el aire. Va y viene durante unos 200 millones de años antes de quedarse. El comienzo queda acotado por rocas volcánicas de Sudáfrica fechadas con uranio y plomo.', f: 'Gumsley y otros, PNAS, 2017; Poulton y otros, Nature, 2021' },
    'alga': { n: 'La primera alga reconocible', d: 'Bangiomorpha, un alga roja fósil del Ártico canadiense: se la tiene por el fósil más antiguo que puede asignarse a un grupo de seres con núcleo que sigue vivo. Su edad sale de fechar con renio y osmio las capas que la contienen.', f: 'Gibson y otros, Geology, 2018' },
    'ediacara': { n: 'Los primeros seres grandes y complejos', d: 'En Terranova aparecen fósiles de organismos complejos visibles a simple vista. Las cenizas volcánicas que hay entre ellos se fechan con uranio y plomo. Los de Lantian, en China, también se ven a simple vista y son más antiguos: tienen al menos 602 millones de años, con un margen de 7 millones.', f: 'Matthews y otros, GSA Bulletin, 2021; Yang y otros, Geology, 2022' },
    'cambrico': { n: 'Empieza el Cámbrico', d: 'En unos 20 millones de años, a partir de aquí, aparecen casi todos los grandes grupos de animales. La fecha es la de la tabla internacional de los tiempos geológicos.', f: 'Tabla Cronoestratigráfica Internacional, 2026/06; Zhang y Shu, PalZ, 2021' },
    'ordovicico': { n: 'Primera gran extinción', d: 'El final del Ordovícico, con una glaciación. La fecha es la del límite con el Silúrico en la tabla internacional.', f: 'Tabla Cronoestratigráfica Internacional, 2026/06' },
    'devonico': { n: 'Segunda gran extinción', d: 'La crisis del Devónico tardío. La fecha es la del límite entre sus dos últimos pisos en la tabla internacional.', f: 'Tabla Cronoestratigráfica Internacional, 2026/06' },
    'permico': { n: 'La mayor extinción', d: 'Al final del Pérmico desaparece la mayoría de las especies. Es uno de los límites mejor fechados de la tabla internacional.', f: 'Tabla Cronoestratigráfica Internacional, 2026/06' },
    'dinosaurios': { n: 'Los primeros dinosaurios', d: 'Los del sur de Brasil están entre los más antiguos que se conocen. La fecha es la de la capa en la que aparecen, medida con uranio y plomo.', f: 'Langer y otros, Gondwana Research, 2018' },
    'triasico': { n: 'Cuarta gran extinción', d: 'El final del Triásico, que deja el campo libre a los dinosaurios. La fecha es la del límite con el Jurásico en la tabla internacional.', f: 'Tabla Cronoestratigráfica Internacional, 2026/06' },
    'kpg': { n: 'Fin de los dinosaurios', d: 'Un asteroide cae en lo que hoy es Yucatán y se extinguen los dinosaurios que no eran aves. La fecha es la de una ceniza volcánica que quedó un centímetro por encima de la capa del impacto, en Montana; las dataciones del impacto y de la extinción coinciden con un margen de 32 000 años. La tabla internacional de los tiempos geológicos da 66,00 millones de años, sin margen.', f: 'Sprain y otros, GSA Bulletin, 2018; Renne y otros, Science, 2013; Tabla Cronoestratigráfica Internacional, 2026/06' },
    'sahel': { n: 'Los primeros homininos', d: 'Sahelanthropus, hallado en Chad: quizá el primero de nuestra rama tras separarse de la de los chimpancés. Se fecha con el berilio de los sedimentos que lo envolvían.', f: 'Lebatard y otros, PNAS, 2008' },
    'herramientas': { n: 'Las primeras herramientas', d: 'Piedras talladas en Lomekwi, junto al lago Turkana, anteriores a nuestro género. Su edad sale de las cenizas volcánicas y del magnetismo de las capas.', f: 'Harmand y otros, Nature, 2015' },
    'homo': { n: 'El género Homo', d: 'Una mandíbula hallada en Ledi-Geraru, en Etiopía: el resto más antiguo atribuido a nuestro género.', f: 'Villmoare y otros, Science, 2015' },
    'fuego': { n: 'Fuego en una cueva', d: 'Hueso quemado y cenizas de plantas dentro de la cueva de Wonderwerk, en Sudáfrica: la prueba segura más antigua de fuego en un yacimiento.', f: 'Berna y otros, PNAS, 2012' },
    'sapiens': { n: 'Nuestra especie', d: 'Los fósiles de Jebel Irhoud, en Marruecos, son los más antiguos atribuidos a Homo sapiens. Se fechan por termoluminiscencia: cuánto hace que el fuego calentó los sílex que había junto a ellos.', f: 'Richter y otros, Nature, 2017' },
    'pintura': { n: 'La escena pintada más antigua', d: 'Figuras humanas junto a un cerdo en una cueva de Célebes, en Indonesia. Lo que se fecha es la costra de calcita que creció encima: la pintura es, como mínimo, así de antigua.', f: 'Oktaviana y otros, Nature, 2024' },
    'neandertal': { n: 'Los últimos neandertales', d: 'El radiocarbono de 40 yacimientos, de Rusia a España, dice cuándo acaban en Europa sus herramientas de piedra. Convivieron con nuestra especie varios miles de años.', f: 'Higham y otros, Nature, 2014' },
    'holoceno': { n: 'Acaba la última glaciación', d: 'El comienzo del Holoceno está definido en un testigo de hielo de Groenlandia, contando las capas anuales una a una: el margen es el error máximo de esa cuenta.', f: 'Walker y otros, Journal of Quaternary Science, 2009' },
    'agricultura': { n: 'Los primeros cultivos', d: 'En Oriente Próximo se empieza a sembrar cereales y legumbres. Fue un proceso de siglos, no un día: de ahí el intervalo.', f: 'Estimación a partir de Arranz-Otaegui y otros, PNAS, 2016' },
    'escritura': { n: 'La escritura', d: 'Las tablillas de arcilla más antiguas, de la ciudad de Uruk, en Mesopotamia. Con ellas empieza la historia en sentido estricto.', f: 'Cuneiform Digital Library Initiative (CDLI): periodo Uruk IV' },
    'piramide': { n: 'La primera pirámide', d: 'La pirámide escalonada de Zoser, en Saqqara. Lo que se ha fechado con radiocarbono es el comienzo de su reinado.', f: 'Bronk Ramsey y otros, Science, 2010' },
    'mamut': { n: 'Los últimos mamuts', d: 'Sobrevivieron en la isla de Wrangel, en el Ártico, hasta unos 6 000 años después de los últimos huesos del continente: aún vivían cuando se levantó la primera pirámide.', f: 'Dehasque y otros, Quaternary Science Reviews, 2021' },
    'eratostenes': { n: 'Eratóstenes mide la Tierra', d: 'En Alejandría, comparando la sombra del mediodía en dos ciudades. No se sabe el año exacto.', f: 'Fecha convencional; su tratado se perdió y lo cuentan autores posteriores, como Cleomedes' },
    'imprenta': { n: 'La imprenta de Gutenberg', d: 'La Biblia de 42 líneas, el primer gran libro impreso en Europa con tipos móviles, se termina en Maguncia hacia esta fecha.', f: 'Fecha aproximada; una carta de Eneas Silvio Piccolomini, del 12 de marzo de 1455, habla ya de sus pliegos' },
    'america': { n: 'Colón llega a América', d: 'Según su diario de a bordo. Otros habían cruzado antes el Atlántico, pero desde este viaje sus dos orillas ya no pierden el contacto.' },
    'copernico': { n: 'Copérnico mueve la Tierra', d: 'Se publica «Sobre las revoluciones de los orbes celestes», que pone el Sol en el centro.' },
    'galileo': { n: 'Galileo publica lo que ve', d: '«El mensajero sideral» cuenta lo que enseña un telescopio: montañas en la Luna y lunas en Júpiter.' },
    'principia': { n: 'Los «Principia» de Newton', d: 'Las leyes del movimiento y la gravitación universal, en un solo libro.' },
    'vapor': { n: 'La máquina de Watt', d: 'James Watt patenta el condensador separado, que hace rentable la máquina de vapor.' },
    'vacuna': { n: 'La primera vacuna', d: 'Edward Jenner inocula viruela de las vacas a un niño para protegerlo de la viruela humana. No fue el primero en hacerlo, sino el primero en probarlo y publicarlo.' },
    'origen': { n: '«El origen de las especies»', d: 'Darwin publica la selección natural. Buena parte de esta línea se entiende gracias a ese libro.' },
    'tabla': { n: 'La tabla periódica', d: 'Mendeléiev ordena los elementos y deja huecos para los que faltaban por descubrir.' },
    'vuelo': { n: 'El primer vuelo a motor', d: 'Los hermanos Wright, en Kitty Hawk: 12 segundos de vuelo controlado y sostenido.' },
    'relatividad': { n: 'La relatividad general', d: 'Einstein presenta en Berlín las ecuaciones de la gravedad. Con ellas se calcula hoy la edad del universo.' },
    'penicilina': { n: 'La penicilina', d: 'Alexander Fleming observa que un moho impide crecer a las bacterias de un cultivo.' },
    'trinity': { n: 'La primera explosión nuclear', d: 'La prueba Trinity, en el desierto de Nuevo México.' },
    'adn': { n: 'La doble hélice', d: 'Watson y Crick publican la estructura del ADN, apoyados en las imágenes de rayos X de Rosalind Franklin.' },
    'sputnik': { n: 'El primer satélite', d: 'El Sputnik soviético: una esfera con antenas que emitía pitidos.' },
    'luna69': { n: 'Llegada a la Luna', d: 'El Apolo 11 se posa en el Mar de la Tranquilidad.' },
    'web': { n: 'La web', d: 'Tim Berners-Lee propone en el CERN un sistema de documentos enlazados.' },
    'genoma': { n: 'El genoma humano', d: 'Se da por terminada la secuencia del genoma humano: el 92 %. El resto llega en 2022.' },
    'ondasg': { n: 'Ondas gravitacionales', d: 'Los detectores de LIGO registran por primera vez el temblor del espacio que dejan dos agujeros negros al fundirse.' },
    'agujero': { n: 'La imagen de un agujero negro', d: 'El Telescopio del Horizonte de Sucesos publica la sombra del agujero negro de la galaxia M87.' },
  },

  notas: {
    'log': { n: 'Por qué la regla no es uniforme', d: 'En la sala 1 cada marca de la regla queda 10 veces más atrás que la siguiente. Con una regla uniforme no se vería nada: del Big Bang, hace 13 787 millones de años, a la primera escritura, hace unos 5 300 años, hay una proporción de 2,6 millones a 1, y en una pantalla de 1 000 píxeles de ancho toda la historia escrita ocuparía mucho menos de un píxel. El precio es que las distancias engañan: el mismo trecho de pantalla vale miles de millones de años a un lado y un siglo al otro. La sala 2 deshace el truco.' },
    'ancho': { n: 'Qué mide el ancho de cada barra', d: 'El margen de la fecha en proporción a su edad: así funciona una regla de este tipo. El nacimiento del sistema solar, hace 4 567,30 millones de años, tiene un margen de 160 000 años: un 0,0035 %, un trazo que no llega a un píxel. Nuestra especie, de hace 315 000 años, tiene un margen de 34 000 años: un 11 %. Lo reciente no siempre es lo que mejor se conoce. El margen es el que publica cada fuente, y no siempre recoge toda la duda: en 2023, dos equipos dieron al sistema solar entre 1,1 y 1,4 millones de años más, de 6 a 9 veces ese margen. Aun con esa duda dentro sería un trazo, del 0,03 %. Y no todos los márgenes son iguales: unos son del 68 % de confianza, como el de la edad del universo, y otros del 95 %, como el de los últimos neandertales. A igual precisión, una barra del 95 % sale el doble de ancha.' },
    'modelo': { n: 'La edad del universo depende de un modelo', d: 'No hay un reloj que la marque: sale de ajustar el modelo cosmológico estándar a las medidas del fondo de microondas. Con las del satélite Planck y las de la distribución de las galaxias da 13 787 millones de años, con un margen de 20 millones; solo con las de Planck, 13 797 millones, con un margen de 23 millones. El margen dice cuánto se duda dentro del modelo, no cuánto se duda del modelo.' },
    'vida': { n: 'Por qué el origen de la vida es una mancha', d: 'Las señales convincentes más antiguas son las de la formación Dresser, en Australia, de hace 3 480 millones de años: capas construidas por microbios y otras huellas. Mucho antes, hace 4 100 millones de años, un circón encerró un grano de grafito cuyo carbono podría ser de origen biológico; sus autores lo llaman «potencialmente biogénico». Entre una fecha y otra hay 620 millones de años, más de lo que ha pasado desde que empezó el Cámbrico. La mancha dice eso: no se sabe.' },
    'luna': { n: 'Dos edades para la Luna', d: 'Los circones que trajo el Apolo 14 indican que la corteza de la Luna ya se había separado hace 4 510 millones de años. Otras dataciones, hechas en rocas lunares distintas, llevaban el choque que la formó a entre 4 350 y 4 420 millones de años. La línea dibuja el intervalo entero.' },
    'minimo': { n: 'Fechas que solo dicen «al menos»', d: 'Una pintura rupestre no se puede fechar directamente. En Célebes se fechó la costra de calcita que creció sobre ella: 53 500 años, con un margen de 2 300 años. La costra es posterior a la pintura, así que la pintura tiene al menos 51 200 años, y puede tener muchos más. En la línea es una barra que se desvanece hacia lo antiguo.' },
    'presente': { n: 'Antes de qué presente', d: 'Las edades de radiocarbono se cuentan «antes del presente», y ese presente es, por convenio, 1950. Las de los hielos de Groenlandia se cuentan desde el año 2000. Aquí todo se pasa a años contados desde hoy. En lo que tiene millones de años la diferencia no se nota; en los últimos neandertales, sí.' },
    'redondo': { n: 'Cifras redondas', d: 'A veces la fuente da una cifra redonda y ningún margen: las herramientas de piedra más antiguas, las de Lomekwi, tienen 3,3 millones de años, sin más. En esos casos el margen que se dibuja es el del redondeo, aquí 50 000 años a cada lado, y la ficha lo dice. No hay que tomarlo por un margen medido. La tabla internacional de los tiempos geológicos pone el final del Cretácico en 66,00 millones de años, sin margen, y la datación directa da 66,052 millones, con un margen de 43 000 años: no cabe en el redondeo de la tabla. Por eso aquí se dibuja la datación directa.' },
    'idea': { n: 'La idea de comprimir no es nueva', d: 'Carl Sagan la hizo famosa en 1977 con su calendario cósmico, y los libros de geología llevan mucho tiempo contando la historia de la Tierra como si fuera un día. Lo que añade la sala 2 es poder cambiar el principio: cualquier suceso puede ser el comienzo, y el margen de cada fecha se comprime con ella.' },
    'faltan': { n: 'Lo que no está', d: 'Solo entran sucesos con una datación publicada y su margen, o con una fecha documentada. Por eso faltan cosas importantes que no tienen fecha, o cuya fecha no se ha podido leer aún en su fuente: las primeras células con núcleo, las primeras plantas en tierra firme, el lenguaje. La historia política tampoco está aquí: los reinos y los reinados piden otro dibujo, y lo tienen en «Mientras tanto».' },
  },

  pasos: {
    'linea': { n: 'Todo, en una línea', d: 'A un lado, el Big Bang; al otro, la primera imagen de un agujero negro. De uno a otro, 50 sucesos, cada uno en su fecha. Los colores del fondo son tramos: el cosmos, la Tierra joven, la vida a la vista, los humanos y la historia escrita.' },
    'diez': { n: 'Una regla que se estira', d: 'Con una regla uniforme, todo lo humano cabría en el último píxel. Aquí cada marca queda 10 veces más atrás que la siguiente: 10 años, 100 años, 1 000 años… Así cabe todo, pero ojo: el mismo trecho de pantalla vale mucho más tiempo cuanto más atrás.' },
    'fino': { n: 'Un trazo fino', d: 'El sistema solar nació hace 4 567,30 millones de años, con un margen de 160 000 años. Es un 0,0035 %: aun con la línea ampliada, su barra sigue siendo un trazo. Se sabe tan bien porque algunos meteoritos guardan sus primeros sólidos y el uranio que llevan dentro es un reloj excelente.' },
    'mancha': { n: 'Una mancha', d: 'Al lado, la vida. Sus primeras huellas están en algún punto entre 4 100 y 3 480 millones de años atrás: la barra es una mancha de 620 millones de años de ancho. No es un fallo del dibujo; es lo que se sabe. En esta línea cada suceso ocupa el ancho de su duda.' },
    'kpg': { n: 'El día que cambió todo', d: 'Hace 66,052 millones de años cayó un asteroide y se acabaron los dinosaurios que no eran aves, que llevaban en la Tierra unos 167 millones de años. La fecha se conoce con un margen de 43 000 años, un 0,065 %: es la de una ceniza volcánica que quedó un centímetro por encima de la capa del impacto.' },
    'sapiens': { n: 'Nosotros', d: 'Los fósiles más antiguos de nuestra especie tienen 315 000 años, con un margen de 34 000 años: un 11 %. La fecha sale de medir cuánto hace que el fuego calentó unas piedras talladas. En proporción, se sabe peor que el nacimiento del sistema solar.' },
    'exacto': { n: 'Trazos sin ancho', d: 'La historia escrita tiene fechas, no dataciones: la llegada a la Luna fue el 20 de julio de 1969, y no hay margen que dibujar. Aun así, lo antiguo no siempre es lo dudoso: depende del reloj que haya dejado cada suceso.' },
    'ano': { n: 'Todo en un año', d: 'Ahora la regla es uniforme, y se nota. Si el Big Bang es el 1 de enero y hoy es la medianoche del 31 de diciembre, cada día son 37,8 millones de años y cada segundo, 437 años. Casi todo se aprieta al final, así que cada tira amplía el final de la anterior: el último día, su última hora, su último minuto.' },
    'medianoche': { n: 'Doce minutos antes de medianoche', d: 'En ese año, nuestra especie aparece el 31 de diciembre a las 23:47, cuando faltan 12 minutos para acabar. Y su margen de 34 000 años se queda en poco más de un minuto.' },
    'principio': { n: 'Otro principio', d: 'Nada obliga a empezar en el Big Bang. Si el 1 de enero es la aparición de nuestra especie, la escritura llega el 25 de diciembre y la llegada a la Luna, el 31 de diciembre, pasadas las diez de la noche. Cualquier suceso puede ser el principio: está en su ficha.' },
    'dia': { n: 'La Tierra en un día', d: 'Con el nacimiento del sistema solar a las 0:00 y hoy a las 24:00, los dinosaurios se extinguen a las 23:39, cuando faltan 21 minutos. Toda la historia escrita dura una décima de segundo.' },
  },
};
