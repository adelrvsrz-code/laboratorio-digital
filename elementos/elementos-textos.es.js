/* Textos en español de «Dónde se forjó cada elemento». Hay un archivo como este por idioma
   (elementos-textos.<idioma>.js) y todos tienen las mismas claves y dicen las mismas cifras: lo comprueba
   elementos-check.js.
     ui         textos fijos: los de la plantilla (marcadores t:clave) y los que pide elementos-app.js
     f          frases con datos dentro; son funciones porque el orden de las palabras cambia con el idioma.
                Las cifras llegan ya escritas en el formato del idioma (base-fmt.js)
     fraguas    cada fragua: n (nombre), corto (para los botones y el dibujo), de (como procedencia: «del Big Bang»), deCorto (lo
                mismo, donde el entero no cabe) y d (qué es)
     niveles    cuánto se sabe del origen de un elemento: [nombre, qué significa]
     sin        por qué un elemento no tiene origen que contar: n (en corto) y d (texto)
     cosas      lo que se pesa en la sala 2: n (nombre), de (como complemento: «de tu cuerpo») y d (qué se ha tomado)
     elementos  nombre de cada elemento, por su símbolo, en minúscula
     fuentes    de quién es la otra cifra de un reparto (FUENTES, en los datos), como se cita en la ficha
     apuntes    lo que la ficha de algunos elementos cuenta de más
     cert       niveles de certeza de las notas: [nombre, qué significa]
     notas      «fuera de la pantalla»: n (título) y d (texto propio)
     pasos      paradas del recorrido guiado: n (título) y d (texto)
   Los miles de las cifras escritas a mano se teclean con un espacio normal; la base lo convierte al cargar.
   Ojo con los números escritos con letra: la comprobación los cuenta como cifras («dos», «tres», «seis»). */
const T = {
  lang: 'es',

  ui: {
    'titulo': 'Dónde se forjó cada elemento',
    'descripcion': 'La tabla periódica, coloreada por el lugar donde se hizo cada elemento: el Big Bang, estrellas que se apagan o estallan, rayos cósmicos y capturas de neutrones. Y la cuenta de lo que eso supone en tu cuerpo: 62 de cada 100 átomos son del Big Bang.',
    'subtitulo': 'La tabla periódica como mapa de procedencias: qué parte de cada elemento salió del Big Bang o de estrellas que se apagan o estallan, y cuánto de seguro es lo que se sabe.',
    'escena': 'El dibujo de la sala: la tabla periódica con cada casilla coloreada según las fraguas que hicieron ese elemento, o un mosaico en el que cada elemento ocupa lo que pone en la cosa elegida, con la cuenta por fraguas debajo. Todo lo que muestra está también en la lectura de abajo y en la ficha de cada elemento, y se maneja con los controles y el teclado.',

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
    'fuera.texto': 'De dónde sale el reparto, qué se ha visto de verdad y con qué grado de certeza se da cada cosa.',
    'ayuda': 'Ayuda',
    'ayuda.corto': 'Ayuda',
    'ayuda.tip': 'Ayuda (?)',

    'salas': 'Salas',
    'sala.tabla': 'La tabla',
    'sala.balanza': 'La balanza',

    'fraguas': 'Fraguas',
    'capa': 'Qué enseña la tabla',
    'capa.origen': 'origen',
    'capa.certeza': 'certeza',
    'cosas': 'Qué se pesa',
    'modo': 'Cómo se mide',
    'modo.masa': 'por masa',
    'modo.atomos': 'por átomos',
    'ficha': 'Ficha',
    'ficha.tip': 'Abrir la ficha (Intro)',
    'ficha.rap': 'Dónde ocurren las capturas rápidas sigue en debate: se han visto en un choque de estrellas de neutrones y, según un estudio de 2025, en la fulguración de un magnetar, que es una estrella de neutrones muy magnetizada; y puede que hagan falta también supernovas raras.',
    'ficha.propio': 'En esta cosa lleva un origen propio: lo cuenta «Fuera de la pantalla».',
    'ficha.solo': 'No se ha encontrado otro estudio que dé una cifra.',

    'lec.casilla': 'Toca una casilla: se reparte entre las fraguas que hicieron ese elemento.',
    'lec.toca': 'Toca una casilla.',
    'lec.cuenta': 'Es una estimación, como el reparto de cada elemento.',
    'lec.rap': 'Dónde ocurren sigue en debate.',
    'cv.sin': 'sin isótopos estables',

    'ayuda.titulo': 'Qué estás viendo',
    'ayuda.tabla': 'Sala 1. La tabla periódica, con cada casilla repartida entre las fraguas que hicieron ese elemento: el ancho de cada color es su parte, redondeada al 5 %. Las casillas sin color son elementos sin isótopos estables. Al elegir una fragua se apaga lo que no es suyo. Con «certeza», la tabla enseña cuánto se sabe: en claro, lo establecido; en gris, las estimaciones; rayado, lo que sigue en debate.',
    'ayuda.balanza': 'Sala 2. Los mismos elementos, cada uno con el tamaño de lo que pone en una cosa, por masa o por número de átomos. Debajo, la cuenta: qué parte de esa cosa salió de cada fragua.',
    'ayuda.tocar': 'Tocar una casilla',
    'ayuda.tocar.que': 'Elegir el elemento; otra vez, abrir su ficha',
    'ayuda.vistas': 'La tabla, la balanza',
    'ayuda.flechas': 'En la tabla, elegir la casilla de al lado; en la balanza, izquierda y derecha cambian de elemento, y arriba y abajo, de cosa',
    'ayuda.f': 'Fragua siguiente; con mayúsculas, la anterior',
    'tecla.espacio': 'Espacio',
    'ayuda.espacio': 'Origen o certeza; en la balanza, masa o átomos',
    'tecla.intro': 'Intro',
    'ayuda.intro': 'Abrir la ficha del elemento o de la fragua',
    'ayuda.cero': 'Quitar la selección',
    'ayuda.ri': 'Recorrido guiado; fuera de la pantalla',
    'ayuda.cerrar': 'Cerrar ventanas y el recorrido',
    'ayuda.rigor': 'Qué es exacto y qué no. El reparto no sale de una medida, sino de modelos de la historia de la galaxia y de descomponer las abundancias del sistema solar: va redondeado al 5 %, y al lado se dice lo que da otro estudio, que puede apartarse en decenas de puntos. Lo firme es qué fraguas existen y, en la mayoría de los elementos, cuál pone más; lo que sigue en debate está marcado. Las composiciones de la sala 2 son valores de referencia; la cuenta por fraguas hereda la incertidumbre del reparto, y por eso se dice también la que sale con los otros estudios.',
    'ayuda.cuerpo': 'Aquí tu cuerpo se cuenta por átomos. Célula a célula, en',
    'ayuda.cuerpo.ver': 'El censo de tu cuerpo',
  },

  f: {
    paso: (i, total) => `${i} de ${total}`,
    mayus: s => s.charAt(0).toUpperCase() + s.slice(1),
    lista: a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1],
    parteDe: (pct, de) => `${pct} ${de}`,
    cvParte: (pct, corto) => `${pct} ${corto}`,
    cvCosa: (cosa, modo) => `${cosa}, ${modo}`,
    cvCuantos: (nombre, n) => `${nombre} · ${n}`,
    quien: (nombre, sim, z) => `${nombre} (${sim}, ${z})`,
    fichaSub: (sim, z) => `${sim} · número atómico ${z}`,
    fichaFragua: (algo, mayor) => `Una parte de ${algo} elementos, y más de la mitad de ${mayor}.`,
    fichaMayor: lista => `Pone más de la mitad de: ${lista}.`,
    fichaAlgo: lista => `Y una parte menor de: ${lista}.`,
    fichaOtro: (pct, de, fuente) => `Otro estudio: ${pct} ${de} (${fuente}).`,
    fichaIgual: (pct, de, fuente) => `Otro estudio da lo mismo: ${pct} ${de} (${fuente}).`,
    fichaEntre: (menos, mas, de, fuente) => `Según el modelo, del ${menos} al ${mas} ${de} (${fuente}).`,

    /* cuánto se sabe de un reparto: su nivel y lo que da otro estudio para la fragua que más pone; y lo mismo de la cuenta de la sala 2.
       Sin punto final: van también en el dibujo */
    cerOtro: (nivel, pct) => `${nivel}: otro estudio da el ${pct}`,
    cerIgual: nivel => `${nivel}: otro estudio da lo mismo`,
    cerEntre: (nivel, menos, mas) => `${nivel}: según el modelo, del ${menos} al ${mas}`,
    cerSolo: nivel => `${nivel} de un solo estudio`,
    cerCuenta: (nivel, pct) => `${nivel}: con los otros estudios, el ${pct}`,
    cerCuentaIgual: nivel => `${nivel}: con los otros estudios sale lo mismo`,
    cerCuentaEntre: (nivel, menos, mas) => `${nivel}: con los otros estudios, del ${menos} al ${mas}`,
    parteCer: (parte, cer) => `${parte} (${cer.charAt(0).toLowerCase() + cer.slice(1)})`,

    /* el titular de cada escena; el detalle son lecDuran, lecResto, lecOtros, lecMedia y lecOrigen, y las explicaciones de cada cosa y de cada nivel */
    lecTabla: (total, con) => `De los ${total} elementos, ${con} ya existían al formarse el sistema solar.`,
    lecDuran: sin => `Los otros ${sin} no duran lo bastante.`,
    lecFragua: (nombre, algo, mayor) => `${nombre}: una parte de ${algo} elementos, y más de la mitad de ${mayor}.`,
    lecFraguaBreve: (nombre, algo, mayor) => `${nombre}: en ${algo} elementos, y más de la mitad de ${mayor}.`,
    lecElemento: (quien, mayor) => `${quien}: ${mayor}.`,
    lecResto: lista => `El resto: ${lista}.`,
    lecSin: quien => `${quien}: sin isótopos estables.`,
    lecCerteza: (ref, est, deb) => `El origen está establecido en ${ref} elementos, es una estimación en ${est} y sigue en debate en ${deb}.`,
    lecCertezaBreve: (ref, est, deb) => `Origen establecido en ${ref} elementos, estimado en ${est} y en debate en ${deb}.`,
    lecOtros: sin => `Los otros ${sin} no tienen isótopos estables.`,
    lecMedia: puntos => `En las estimaciones, otros estudios se apartan ${puntos} puntos de media.`,
    lecCuenta: (cosa, modo, mayor) => `${cosa}, ${modo}: ${mayor}.`,
    deMasa: de => `de la masa ${de}`,
    deAtomos: de => `de los átomos ${de}`,
    lecParte: (quien, pct, deQue) => `${quien}: el ${pct} ${deQue}.`,
    lecRazonMasa: (quien, n, de) => `${quien}: 1 parte de cada ${n} de la masa ${de}.`,
    lecRazonAtomos: (quien, n, de) => `${quien}: 1 de cada ${n} átomos ${de}.`,
    lecNada: (quien, deQue) => `${quien}: nada ${deQue}.`,
    lecOrigen: lista => `Origen: ${lista}.`,
    lecAusente: (quien, de) => `${quien}: no entra en la composición ${de} que se usa aquí.`,
    lecAusenteBreve: quien => `${quien}: no entra en la composición.`,

    /* lo que solo dice el dibujo, para quien no lo ve */
    masNiveles: (ref, deb) => `Establecido: ${ref}. En debate: ${deb}.`,
    masParte: (pct, nombre) => `${pct} de ${nombre}`,
    masDibujo: lista => `En el dibujo: ${lista}.`,
  },

  fraguas: {
    'bb': { n: 'El Big Bang', corto: 'Big Bang', de: 'del Big Bang', deCorto: 'del Big Bang', d: 'En los primeros minutos del universo, mientras estuvo lo bastante caliente, se formaron el hidrógeno, casi todo el helio y un poco de litio. Nada más: se enfrió demasiado pronto.' },
    'rc': { n: 'Rayos cósmicos', corto: 'rayos cósmicos', de: 'de rayos cósmicos', deCorto: 'de rayos cósmicos', d: 'Núcleos lanzados a casi la velocidad de la luz chocan con otros en el espacio entre las estrellas y los parten. De los trozos salen el berilio, la mayor parte del boro y parte del litio.' },
    'peq': { n: 'Estrellas pequeñas al apagarse', corto: 'estrellas pequeñas', de: 'de estrellas pequeñas al apagarse', deCorto: 'de estrellas pequeñas', d: 'Las estrellas como el Sol, y hasta unas ocho veces su masa, acaban hinchadas y sueltan sus capas de fuera. Con ellas va lo que han hecho: carbono, nitrógeno y elementos pesados cocidos a fuego lento, capturando neutrones de uno en uno.' },
    'gra': { n: 'Estrellas grandes al estallar', corto: 'estrellas grandes', de: 'de estrellas grandes al estallar', deCorto: 'de estrellas grandes', d: 'Las estrellas de más de unas ocho veces la masa del Sol funden núcleos cada vez más pesados y acaban en una supernova, que reparte lo que hicieron en vida y lo que se hace en la propia explosión: la mayor parte de lo que va del oxígeno al zinc.' },
    'ena': { n: 'Enanas blancas que estallan', corto: 'enanas blancas', de: 'de enanas blancas que estallaron', deCorto: 'de enanas blancas', d: 'Una enana blanca es lo que queda de una estrella pequeña. Si le roba materia a una compañera, o choca con otra, puede estallar entera. En esas explosiones se hace más de la mitad del hierro, y con él manganeso, cromo y níquel.' },
    'rap': { n: 'Capturas rápidas de neutrones', corto: 'capturas rápidas', de: 'de capturas rápidas de neutrones', deCorto: 'de capturas rápidas', d: 'Donde sobran neutrones, un núcleo se carga de ellos en menos de un segundo y sube de golpe hasta el oro, el platino o el uranio. Se vio en un choque de estrellas de neutrones y, según un estudio de 2025, en la fulguración de un magnetar; si eso basta sigue en debate.' },
  },

  niveles: {
    ref: ['Establecido', 'Se sabe de dónde viene, y no hay otra fuente que cuente.'],
    est: ['Estimación', 'El reparto sale de modelos, y de uno a otro puede cambiar en decenas de puntos.'],
    deb: ['En debate', 'Hay más de una explicación en pie, o los modelos no dan con lo que se mide.'],
  },

  sin: {
    cadena: { n: 'solo de paso', d: 'Existe de paso, en cantidades mínimas, mientras el uranio y el torio se desintegran camino del plomo.' },
    lab: { n: 'fabricado', d: 'El que hicieran las estrellas se desintegró hace mucho. Lo que hay de él se ha fabricado en reactores o aceleradores; de algunos quedan trazas en los minerales de uranio.' },
  },

  cosas: {
    'solar': { n: 'el sistema solar', de: 'del sistema solar', d: 'Es la nube de la que se formaron el Sol y los planetas; casi toda acabó en el Sol.' },
    'tierra': { n: 'la Tierra', de: 'de la Tierra', d: 'Es el planeta entero, con su núcleo de hierro.' },
    'mar': { n: 'el mar', de: 'del mar', d: 'Es agua de mar de salinidad media.' },
    'aire': { n: 'el aire', de: 'del aire', d: 'Es aire seco, sin el vapor de agua.' },
    'cuerpo': { n: 'tu cuerpo', de: 'de tu cuerpo', d: 'Es un hombre de referencia de 70 kg.' },
    'anillo': { n: 'un anillo de oro', de: 'de un anillo de oro', d: 'Es oro de 18 quilates, con plata y cobre.' },
  },

  elementos: {
    H: 'hidrógeno', He: 'helio', Li: 'litio', Be: 'berilio', B: 'boro', C: 'carbono', N: 'nitrógeno', O: 'oxígeno', F: 'flúor', Ne: 'neón',
    Na: 'sodio', Mg: 'magnesio', Al: 'aluminio', Si: 'silicio', P: 'fósforo', S: 'azufre', Cl: 'cloro', Ar: 'argón', K: 'potasio', Ca: 'calcio',
    Sc: 'escandio', Ti: 'titanio', V: 'vanadio', Cr: 'cromo', Mn: 'manganeso', Fe: 'hierro', Co: 'cobalto', Ni: 'níquel', Cu: 'cobre', Zn: 'zinc',
    Ga: 'galio', Ge: 'germanio', As: 'arsénico', Se: 'selenio', Br: 'bromo', Kr: 'kriptón', Rb: 'rubidio', Sr: 'estroncio', Y: 'itrio', Zr: 'circonio',
    Nb: 'niobio', Mo: 'molibdeno', Tc: 'tecnecio', Ru: 'rutenio', Rh: 'rodio', Pd: 'paladio', Ag: 'plata', Cd: 'cadmio', In: 'indio', Sn: 'estaño',
    Sb: 'antimonio', Te: 'telurio', I: 'yodo', Xe: 'xenón', Cs: 'cesio', Ba: 'bario', La: 'lantano', Ce: 'cerio', Pr: 'praseodimio', Nd: 'neodimio',
    Pm: 'prometio', Sm: 'samario', Eu: 'europio', Gd: 'gadolinio', Tb: 'terbio', Dy: 'disprosio', Ho: 'holmio', Er: 'erbio', Tm: 'tulio', Yb: 'iterbio',
    Lu: 'lutecio', Hf: 'hafnio', Ta: 'tantalio', W: 'wolframio', Re: 'renio', Os: 'osmio', Ir: 'iridio', Pt: 'platino', Au: 'oro', Hg: 'mercurio',
    Tl: 'talio', Pb: 'plomo', Bi: 'bismuto', Po: 'polonio', At: 'astato', Rn: 'radón', Fr: 'francio', Ra: 'radio', Ac: 'actinio', Th: 'torio',
    Pa: 'protactinio', U: 'uranio', Np: 'neptunio', Pu: 'plutonio', Am: 'americio', Cm: 'curio', Bk: 'berkelio', Cf: 'californio', Es: 'einstenio', Fm: 'fermio',
    Md: 'mendelevio', No: 'nobelio', Lr: 'lawrencio', Rf: 'rutherfordio', Db: 'dubnio', Sg: 'seaborgio', Bh: 'bohrio', Hs: 'hasio', Mt: 'meitnerio', Ds: 'darmstatio',
    Rg: 'roentgenio', Cn: 'copernicio', Nh: 'nihonio', Fl: 'flerovio', Mc: 'moscovio', Lv: 'livermorio', Ts: 'teneso', Og: 'oganesón',
  },

  apuntes: {
    'h': 'Todo el hidrógeno es del Big Bang. Las estrellas no lo fabrican: lo gastan. Los núcleos de los átomos de hidrógeno de tu cuerpo tienen la edad del universo.',
    'he': 'Nueve de cada diez partes ya estaban ahí a los pocos minutos del Big Bang. El resto lo han añadido las estrellas, y repartirlo a medias entre grandes y pequeñas es una aproximación.',
    'li': 'El más discutido de los ligeros. El Big Bang hizo una parte, aunque las cuentas predicen unas tres veces más de la que se ve en las estrellas viejas. Los rayos cósmicos ponen otra. La mayor parte viene de estrellas pequeñas, y no está claro de cuáles: gigantes rojas, novas o ambas.',
    'be': 'Ninguna estrella lo fabrica: lo destruye antes. Todo el berilio sale de núcleos más pesados, de carbono, nitrógeno u oxígeno, partidos por rayos cósmicos en el espacio entre las estrellas.',
    'b': 'Tres cuartas partes, de rayos cósmicos, como el berilio. El resto es boro-11 que los neutrinos arrancan del carbono cuando una estrella grande estalla.',
    'c': 'A medias. La mitad lo sueltan las estrellas pequeñas al apagarse y la otra mitad lo hacen las grandes. Otros modelos inclinan el reparto hacia un lado o hacia el otro.',
    'n': 'Lo hacen sobre todo estrellas pequeñas y medianas, a partir del carbono y el oxígeno que ya tenían, y lo sueltan con sus capas de fuera.',
    'o': 'El tercer elemento más abundante del universo y el de origen más claro: lo hacen las estrellas grandes en vida y lo reparten al estallar.',
    'f': 'Su origen sigue sin aclararse. Hay tres candidatos: estrellas pequeñas al apagarse, vientos de estrellas muy grandes y neutrinos en las explosiones. El reparto a medias es el de un modelo.',
    'p': 'El elemento en el que más se separan los estudios. Aquí va entero a las estrellas grandes; el otro, que compara la luz de muchas estrellas, les deja menos de la mitad, y sus autores avisan de que esa medida tiene mucho error.',
    'ar': 'En el Sol es el que hicieron las estrellas. En el aire es otra cosa: casi todo es argón-40, que nace en las rocas cuando se desintegra el potasio-40.',
    'fe': 'Se hace en explosiones. El 60 %, en las de enanas blancas, según el modelo que se sigue aquí; otros dan desde un tercio hasta el 70 %. El resto, en las de estrellas grandes.',
    'zona': 'Del galio al circonio las cuentas no cierran. Aquí las capturas lentas se han puesto en estrellas grandes hasta el rubidio y en pequeñas desde el estroncio, y eso es una regla, no un resultado. Hay modelos que atribuyen un tercio del estroncio a las supernovas de las estrellas grandes más ligeras.',
    'tc': 'No tiene isótopos estables: el más duradero vive unos 4 millones de años. Las estrellas lo hacen, y en 1952 se vio en su luz: fue la prueba de que fabrican elementos. Pero no dura, y el que hay en la Tierra se ha fabricado aquí.',
    'eu': 'Casi todo de capturas rápidas. Por eso sirve para seguirles la pista: si una estrella vieja tiene europio, hubo capturas rápidas antes de que naciera.',
    'au': 'De capturas rápidas de neutrones. Se vieron en 2017, en un choque de estrellas de neutrones; lo que se discute es si esos choques bastan para todo el oro que hay o hacen falta también supernovas raras. El otro sitio donde se han visto, un magnetar, por los cálculos deja poco.',
    'pb': 'El final del camino lento. En estrellas pequeñas con pocos metales sobran neutrones, y los núcleos suben hasta acumularse en el plomo.',
    'th': 'Solo las capturas rápidas llegan tan arriba. Se desintegra muy despacio: desde que se formó el sistema solar se ha gastado una quinta parte.',
    'u': 'Solo las capturas rápidas llegan tan arriba. Y se va gastando: del uranio-238 que había al formarse el sistema solar queda la mitad.',
    'og': 'El último de la tabla. Se han hecho unos pocos átomos, de uno en uno, y cada uno dura alrededor de una milésima de segundo.',
  },

  fuentes: {
    pitrou: 'Pitrou y otros, 2018',
    prantzos12: 'Prantzos, 2012',
    antes: 'la cifra que se venía dando, según Prantzos, 2012',
    prantzos18: 'Prantzos y otros, 2018',
    galah: 'Griffith y otros, 2022',
    apogee19: 'Weinberg y otros, 2019',
    apogee22: 'Weinberg y otros, 2022',
    hierro: 'Timmes y otros, 1995, y Matteucci y Greggio, 1986',
    simmerer: 'Simmerer y otros, 2004',
  },

  cert: {
    calc: ['Cálculo', 'Sale de datos de referencia con una cuenta sencilla; la comprobación de la exposición la repite.'],
    ref: ['Dato de referencia', 'Valor publicado por quien lo mide o lo define, o hecho documentado.'],
    med: ['Observación', 'Algo que se ha visto o medido, con su margen de error.'],
    est: ['Estimación', 'Sale de modelos: vale el orden, no la última cifra.'],
    deb: ['En debate', 'Hay más de una explicación en pie.'],
  },

  notas: {
    'reparto': { n: 'De dónde sale el reparto', d: 'No hay una tabla oficial. Hasta el germanio, las cifras son las del modelo de la historia química de la galaxia de Kobayashi, Karakas y Lugaro, de 2020, y para el litio, el berilio y el boro, las de Prantzos. Para el cromo, el manganeso y el níquel ese modelo no da cifra: se les pone la del hierro. Del arsénico en adelante salen de cuánto de cada elemento hicieron las capturas lentas de neutrones y cuánto las rápidas, según Prantzos y sus colegas, también de 2020. Todo va redondeado al 5 %: los modelos no dan para más, y de uno a otro un reparto puede cambiar en decenas de puntos.' },
    'otros': { n: 'Lo que da otro estudio', d: 'Las fuentes no ponen margen de error a estos repartos. A cambio, al lado de cada uno va lo que da otro estudio para la fragua que más pone. De los 76 elementos cuyo origen no está establecido, lo hay para 74: no se ha encontrado para el cloro ni para el argón. Del galio en adelante es el de Simmerer y sus colegas, de 2004; hasta el zinc son varios. De media se apartan 11 puntos, pero depende: 21 hasta el zinc y 5 del niobio en adelante. Y en 8 elementos, entre ellos el carbono y el nitrógeno, el otro estudio le da a esa fragua menos de la mitad. La balanza rehace la cuenta con esas cifras: en la masa de tu cuerpo, las estrellas grandes pasan del 76 al 79 %; en la del aire, las pequeñas bajan del 57 al 34 %.' },
    'helio': { n: 'El 90 % del helio', d: 'Al acabar el Big Bang, el 24,5 % de la materia ordinaria, en masa, era helio: se mide en las galaxias que menos han cambiado desde entonces. La nube de la que salió el Sol tenía el 27,25 %. El cociente da lo que venía de origen, el 90 %. El resto lo añadieron las estrellas, grandes y pequeñas, y repartirlo a medias entre ellas es una aproximación.' },
    'litio': { n: 'El litio que falta', d: 'Las cuentas del Big Bang aciertan con el hidrógeno y el helio, pero predicen unas tres veces más litio del que se ve en las estrellas más viejas de la galaxia. Nadie sabe aún si fallan las estrellas, que lo habrían destruido, o si falta algo en la física, aunque lo primero va por delante. Del litio que hay hoy, la mayor parte se hizo después, y tampoco está claro dónde: gigantes rojas, novas o ambas.' },
    'tecnecio': { n: 'La prueba estaba en el tecnecio', d: 'El isótopo más duradero del tecnecio vive unos 4 millones de años; el que hacen las estrellas, mucho menos. En 1952 Paul Merrill encontró sus líneas en la luz de varias estrellas gigantes. Como esas estrellas son mucho más viejas que cualquier átomo de tecnecio, tenían que estar fabricándolo. Era la primera vez que se veía a una estrella hacer un elemento.' },
    'kilonova': { n: 'El choque de 2017', d: 'El 17 de agosto de 2017 los detectores de ondas gravitacionales registraron el choque de dos estrellas de neutrones a 130 millones de años luz, y muchos telescopios vieron la explosión. Su luz se apagó y enrojeció como se espera de un material cargado de elementos pesados recién hechos, y en 2019 se identificó en ella el estroncio. En 2025 se publicó una segunda huella, en la fulguración que tuvo en 2004 un magnetar, una estrella de neutrones muy magnetizada: esas estrellas pondrían entre el 1 y el 10 %, como mínimo, de lo que hacen las capturas rápidas, aunque poco del oro. Lo que sigue abierto es la cuenta: si hay suficientes choques, y lo bastante pronto en la historia de la galaxia, para todo lo que se ve.' },
    'cuerpo': { n: 'Tu parte del Big Bang', d: 'El hombre de referencia que la protección radiológica fijó en 1975 pesa 70 kg, y 7 de ellos son hidrógeno: el 10 % de su masa. Pero el átomo de hidrógeno es el más ligero, así que en número son 62 de cada 100. El hidrógeno no se hace en ninguna estrella: sus núcleos se formaron en el Big Bang, y lo único que han hecho desde entonces es cambiar de sitio.' },
    'argon': { n: 'El argón del aire no vino de las estrellas', d: 'Casi el 1 % del aire es argón, y casi todo es argón-40. No es el que hicieron las estrellas: nace dentro de las rocas, cuando se desintegra el potasio-40, y se escapa al aire. Aquí se le da el origen de ese potasio, que se forjó en estrellas grandes. En el Sol, en cambio, el argón es el de las estrellas y apenas hay argón-40.' },
    'anillo': { n: 'Cuánto oro hay en un anillo de oro', d: 'Los quilates cuentan partes de 24: 18 quilates son 18 partes de oro de cada 24, el 75 % del peso. El resto es otro metal, que aquí se ha supuesto plata y cobre a partes iguales; cada joyero tiene su mezcla. Como un átomo de oro pesa tres veces lo que uno de cobre, en número de átomos el oro se queda en el 55 %.' },
    'nombres': { n: '118 casillas', d: 'La tabla tiene 118 elementos con nombre; los cuatro últimos lo recibieron en 2016. De ellos, 83 existían cuando se formó el sistema solar y siguen aquí, contando el torio y el uranio, que se van gastando: del uranio-238 queda la mitad. Los otros 35 no tienen ningún isótopo que dure lo bastante.' },
  },

  pasos: {
    'mapa': { n: 'Un mapa de procedencias', d: 'La tabla periódica ordena los elementos por cómo se comportan. Aquí está pintada por otra cosa: dónde se hizo cada uno. Hay seis fraguas, y la mayoría de los elementos sale de más de una: cada casilla se reparte entre las que lo hicieron. De los 118 elementos, 83 ya estaban hechos cuando se formó el sistema solar.' },
    'bigbang': { n: 'Los primeros minutos', d: 'El universo empezó sin elementos. En sus primeros minutos, mientras estuvo lo bastante caliente, se formaron núcleos de hidrógeno y de helio, y una pizca de litio. Después se enfrió y la fragua se apagó. Todo el hidrógeno que existe viene de ahí, y nueve de cada diez partes del helio.' },
    'grandes': { n: 'Estrellas que estallan', d: 'Una estrella grande, de más de unas ocho veces la masa del Sol, funde núcleos cada vez más pesados: helio, carbono, oxígeno, silicio. Cuando se queda sin combustible se hunde y estalla, y reparte lo que hizo. De ahí sale la mayor parte de lo que va del oxígeno al zinc: el oxígeno que respiras, el magnesio, el sodio de la sal.' },
    'pequenas': { n: 'Estrellas que se apagan', d: 'Las estrellas como el Sol no estallan. Al final de su vida se hinchan y sueltan sus capas de fuera, y con ellas lo que han hecho: la mitad del carbono, tres cuartas partes del nitrógeno y elementos pesados como el estroncio, el bario o el plomo, que cocieron a fuego lento, capturando neutrones de uno en uno.' },
    'enanas': { n: 'Enanas blancas que estallan', d: 'Lo que queda de una estrella pequeña es una enana blanca, del tamaño de la Tierra. Si le roba materia a una compañera, o choca con otra, puede estallar entera. En esas explosiones se hace el 60 % del hierro, según el modelo que se sigue aquí, y con él el níquel, el cromo y el manganeso.' },
    'rapidas': { n: 'El oro, a toda prisa', d: 'El oro y el uranio piden un sitio con tantos neutrones que un núcleo se cargue de ellos en menos de un segundo. En 2017 se vio uno: dos estrellas de neutrones chocaron a 130 millones de años luz, y su luz era la de elementos pesados recién hechos. En 2025 se publicó otra huella, en la fulguración de un magnetar, con poco oro. Si bastan los choques o hacen falta supernovas raras sigue en debate.' },
    'rayos': { n: 'Tres elementos de rebote', d: 'El litio, el berilio y el boro son frágiles: una estrella los destruye antes que hacerlos. El berilio, la mayor parte del boro y parte del litio se forman lejos de ellas, cuando un rayo cósmico, un núcleo lanzado a casi la velocidad de la luz, choca con otro de carbono o de oxígeno y lo parte. Por eso son tan escasos.' },
    'sin': { n: 'Los que no duran', d: 'Hay 35 casillas sin color. Ninguno de esos elementos tiene un isótopo que dure lo bastante: el que hicieran las estrellas se desintegró hace mucho. Unos pocos existen de paso, mientras el uranio y el torio se deshacen; el resto se fabrica. El tecnecio es el caso más curioso: en 1952 se vio en la luz de estrellas gigantes, y fue la prueba de que los elementos se hacen en las estrellas.' },
    'certeza': { n: 'Cuánto se sabe', d: 'No todo el mapa es igual de firme. En 7 elementos el origen está establecido. En la mayoría, el reparto es una estimación, y otros estudios se apartan 10 puntos de media. Y 12 siguen en debate: el litio, el flúor y la franja que va del galio al circonio.' },
    'solar': { n: 'El sistema solar, a peso', d: 'Ahora cada elemento ocupa lo que pesa. El sistema solar es casi todo hidrógeno y helio: el 98,5 % de su masa. Todo lo demás, del carbono al uranio, cabe en una esquina. Por eso el 96 % del sistema solar es del Big Bang. Las capturas rápidas de neutrones, que hicieron casi todo el oro, pusieron 1 parte de cada 4 millones.' },
    'cuerpo': { n: 'Tu cuerpo, a peso', d: 'Un cuerpo humano es sobre todo oxígeno, carbono e hidrógeno. A peso, el 76 % salió de estrellas grandes que estallaron, el 13 % de estrellas pequeñas al apagarse y el 10 % es hidrógeno del Big Bang. El hierro de la sangre, que viene en su mayor parte de enanas blancas, no llega a 5 gramos.' },
    'atomos': { n: 'Y contando átomos', d: 'El hidrógeno pesa poco, pero hay mucho. Si en vez de pesar se cuenta, 62 de cada 100 átomos de tu cuerpo son de hidrógeno, y sus núcleos tienen la edad del universo: unos 13 800 millones de años. Las estrellas grandes ponen 31 de cada 100 y las pequeñas, 7.' },
    'anillo': { n: 'Un anillo de oro', d: 'Un anillo de 18 quilates es oro en tres cuartas partes; el resto, aquí, plata y cobre a medias. A peso, el 81 % salió de capturas rápidas de neutrones. Contando átomos el oro baja al 55 %, porque cada uno pesa tres veces lo que uno de cobre. Quien lleva uno lleva la huella de un suceso raro y violento. Cuál, todavía se discute.' },
  },
};
