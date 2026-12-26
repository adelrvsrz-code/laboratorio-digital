/* Datos de «Hace cuánto». Sin texto: todo lo que se lee está en tiempo-textos.<idioma>.js. Las cuentas están en
   tiempo-mat.js (TMP); aquí va lo que la exposición elige enseñar, cada fecha como la publica su fuente. */

/* vistas: la sala 1 es «linea» (la línea de tiempo logarítmica) y la sala 2, «ano» (todo comprimido en un año, un día
   o una hora). Son también el enlace (#ano). ALIAS: los otros nombres con los que un enlace puede pedir una sala, que son los
   que se leen en su pestaña en cada idioma, en minúsculas, sin tildes y con guiones; sin prototipo, para que #constructor no
   lo sea. La página los entiende, pero escribe siempre los de VISTAS. */
const VISTAS = ['linea', 'ano'];
const ALIAS = Object.assign(Object.create(null), { 'la-linea': 'linea', 'the-line': 'linea', line: 'linea', comprimido: 'ano', squeezed: 'ano' });

/* El día en que se cerró el catálogo. «Hace» se cuenta desde el día en que se abre la página, si es posterior
   (tiempo-app.js); la comprobación usa este. */
const HOY = [2026, 12, 15];

/* Reinos: los tramos en los que cambia el nombre y el tinte del fondo. desde: años que hace de su comienzo; cada uno
   llega hasta el comienzo del siguiente, y el último, hasta hoy. */
const REINOS = [
  { id: 'cosmos', desde: 1.5e10, tinte: '#b794f6' },
  { id: 'tierra', desde: 4.6e9, tinte: '#ff9a6a' },
  { id: 'vida', desde: 5.5e8, tinte: '#7ee8a2' },
  { id: 'humanos', desde: 7.5e6, tinte: '#ffd166' },
  { id: 'historia', desde: 5.5e3, tinte: '#5ee0ff' },
];

/* Niveles de certeza. doc: fecha documentada; ref: valor de referencia o convenido; med: medida con su margen;
   est: estimación; deb: en debate; calc: cálculo propio a partir de los datos (solo en las notas). */
const CERTEZAS = ['doc', 'ref', 'med', 'est', 'deb', 'calc'];

/* Sucesos. Solo entran los que tienen una datación publicada con su margen, o una fecha documentada. Cada uno da su
   fecha en una de las formas que entiende TMP.aAnos (ma, ka, bp, b2k, ano, fecha), con su margen (e; mas y menos si no
   es simétrico) o como intervalo [más antiguo, más reciente].
     reino   en qué tramo cae          z      nivel de certeza          prio   de 1 (se rotula antes) a 5
     dec     decimales con los que la fuente publica la cifra, contada en ma (sin él, ninguno)
     paso    a cuánto se redondean los años al escribirlos
     min     la fecha es una edad mínima: el suceso es al menos así de antiguo
     red     la fuente da una cifra redonda sin margen: el que se dibuja es el de su redondeo
   Las fuentes, con lo que se ha contrastado de cada una, están en tiempo-NOTAS.md. */
const SUCESOS = [
  /* el cosmos */
  { id: 'bigbang', reino: 'cosmos', ma: 13787, e: 20, z: 'ref', prio: 1 },                 /* Planck 2018, VI: 13,787 ± 0,020 Ga (con BAO) */
  { id: 'galaxias', reino: 'cosmos', ma: 13490, e: 20, z: 'est', prio: 3 },                /* JADES-GS-z14-0: unos 300 Ma después (Carniani y otros, 2024) */
  /* la Tierra joven */
  { id: 'sol', reino: 'tierra', ma: 4567.3, e: 0.16, dec: 2, z: 'med', prio: 1 },          /* Connelly y otros, 2012 */
  { id: 'luna', reino: 'tierra', ma: [4510, 4350], z: 'deb', prio: 2 },                    /* Barboni y otros, 2017, frente a las edades tardías */
  { id: 'circon', reino: 'tierra', ma: 4404, e: 8, z: 'med', prio: 4 },                    /* Wilde y otros, 2001 */
  { id: 'roca', reino: 'tierra', ma: 4031, e: 3, z: 'ref', prio: 5 },                      /* base del Arcaico, tabla de la ICS 2026/06 */
  { id: 'vida', reino: 'tierra', ma: [4100, 3480], z: 'deb', prio: 1 },                    /* Bell y otros, 2015; formación Dresser */
  { id: 'oxigeno', reino: 'tierra', ma: [2460, 2426], z: 'med', prio: 2 },                 /* Gumsley y otros, 2017 */
  { id: 'alga', reino: 'tierra', ma: 1047, mas: 13, menos: 17, z: 'med', prio: 3 },        /* Bangiomorpha: Gibson y otros, 2018 */
  { id: 'ediacara', reino: 'tierra', ma: 574.17, e: 0.66, dec: 2, z: 'med', prio: 3 },     /* Matthews y otros, 2021 */
  /* la vida a la vista */
  { id: 'cambrico', reino: 'vida', ma: 538.8, e: 0.6, dec: 1, z: 'ref', prio: 1 },         /* ICS 2026/06, como los cuatro siguientes de la tabla */
  { id: 'ordovicico', reino: 'vida', ma: 443.1, e: 0.9, dec: 1, z: 'ref', prio: 4 },
  { id: 'devonico', reino: 'vida', ma: 372.15, e: 0.46, dec: 2, z: 'ref', prio: 5 },
  { id: 'permico', reino: 'vida', ma: 251.902, e: 0.024, dec: 3, z: 'ref', prio: 2 },
  { id: 'dinosaurios', reino: 'vida', ma: 233.23, e: 0.73, dec: 2, z: 'med', prio: 2 },    /* Langer y otros, 2018 */
  { id: 'triasico', reino: 'vida', ma: 201.4, e: 0.2, dec: 1, z: 'ref', prio: 5 },
  { id: 'kpg', reino: 'vida', ma: 66.052, e: 0.043, dec: 3, z: 'med', prio: 1 },           /* Sprain y otros, 2018: ± 0,008 sin los errores sistemáticos. La tabla de la ICS da 66,00, sin margen */
  /* los humanos */
  { id: 'sahel', reino: 'humanos', ma: [7.2, 6.8], dec: 1, z: 'med', prio: 3 },            /* Lebatard y otros, 2008 */
  { id: 'herramientas', reino: 'humanos', ma: 3.3, e: 0.05, dec: 1, red: true, z: 'med', prio: 3 },   /* Harmand y otros, 2015 */
  { id: 'homo', reino: 'humanos', ma: [2.8, 2.75], dec: 2, z: 'med', prio: 2 },            /* Villmoare y otros, 2015 */
  { id: 'fuego', reino: 'humanos', ma: 1, e: 0.05, dec: 1, red: true, z: 'est', prio: 3 },  /* Berna y otros, 2012: «aproximadamente 1,0 Ma» */
  { id: 'sapiens', reino: 'humanos', ka: 315, e: 34, paso: 1000, z: 'med', prio: 1 },      /* Richter y otros, 2017 */
  { id: 'pintura', reino: 'humanos', ka: [55.8, 51.2], paso: 100, min: true, z: 'med', prio: 2 },   /* Oktaviana y otros, 2024: 53,5 ± 2,3 ka como mínimo */
  { id: 'neandertal', reino: 'humanos', bp: [41030, 39260], paso: 10, z: 'med', prio: 2 }, /* Higham y otros, 2014 */
  { id: 'holoceno', reino: 'humanos', b2k: 11700, e: 99, paso: 10, z: 'med', prio: 3 },    /* Walker y otros, 2009 */
  { id: 'agricultura', reino: 'humanos', ka: [11.5, 10], paso: 100, z: 'est', prio: 2 },   /* del cultivo de cereales silvestres a los domésticos: Arranz-Otaegui y otros, 2016 */
  /* la historia escrita */
  { id: 'escritura', reino: 'historia', ano: [-3350, -3200], paso: 10, z: 'est', prio: 1 },   /* periodo Uruk IV: «ca. 3350-3200 BC» en la CDLI */
  { id: 'piramide', reino: 'historia', ano: [-2691, -2625], paso: 10, z: 'med', prio: 2 }, /* comienzo del reinado de Zoser: Bronk Ramsey y otros, 2010 */
  { id: 'mamut', reino: 'historia', ka: 4, e: 0.5, paso: 100, red: true, z: 'est', prio: 3 },      /* Dehasque y otros, 2021: «hace unos 4 000 años» */
  { id: 'eratostenes', reino: 'historia', ano: -240, e: 20, paso: 10, z: 'est', prio: 4 },   /* fecha convencional, «ca. 240 B.C.»; el margen es orientativo */
  { id: 'imprenta', reino: 'historia', ano: 1455, e: 1, z: 'est', prio: 2 },                /* «ca. 1454-55»; la carta de Piccolomini es de marzo de 1455 */
  { id: 'america', reino: 'historia', fecha: [1492, 10, 12], z: 'doc', prio: 3 },
  { id: 'copernico', reino: 'historia', fecha: [1543], z: 'doc', prio: 4 },
  { id: 'galileo', reino: 'historia', fecha: [1610], z: 'doc', prio: 4 },
  { id: 'principia', reino: 'historia', fecha: [1687, 7, 5], z: 'doc', prio: 3 },
  { id: 'vapor', reino: 'historia', fecha: [1769], z: 'doc', prio: 4 },
  { id: 'vacuna', reino: 'historia', fecha: [1796, 5, 14], z: 'doc', prio: 4 },
  { id: 'origen', reino: 'historia', fecha: [1859, 11, 24], z: 'doc', prio: 3 },
  { id: 'tabla', reino: 'historia', fecha: [1869], z: 'doc', prio: 5 },
  { id: 'vuelo', reino: 'historia', fecha: [1903, 12, 17], z: 'doc', prio: 3 },
  { id: 'relatividad', reino: 'historia', fecha: [1915, 11, 25], z: 'doc', prio: 4 },
  { id: 'penicilina', reino: 'historia', fecha: [1928], z: 'doc', prio: 4 },
  { id: 'trinity', reino: 'historia', fecha: [1945, 7, 16], z: 'doc', prio: 4 },
  { id: 'adn', reino: 'historia', fecha: [1953, 4, 25], z: 'doc', prio: 3 },
  { id: 'sputnik', reino: 'historia', fecha: [1957, 10, 4], z: 'doc', prio: 4 },
  { id: 'luna69', reino: 'historia', fecha: [1969, 7, 20], z: 'doc', prio: 2 },
  { id: 'web', reino: 'historia', fecha: [1989], z: 'doc', prio: 3 },
  { id: 'genoma', reino: 'historia', fecha: [2003], z: 'doc', prio: 5 },
  { id: 'ondasg', reino: 'historia', fecha: [2015, 9, 14], z: 'doc', prio: 4 },
  { id: 'agujero', reino: 'historia', fecha: [2019, 4, 10], z: 'doc', prio: 4 },
];

/* Otras fechas publicadas de un suceso, en su misma unidad, que no se dibujan: cuánto se apartan de la del catálogo lo
   dicen la ficha, la nota «Qué mide el ancho de cada barra» y el artículo asociado (tiempo-check.js lo recalcula). */
const OTRAS = {
  sol: [4568.36, 4568.7],                                                                  /* Desch y otros, 2023; Piralla y otros, 2023 */
};

/* Periodos: lo que duró algo, que en la sala 2 se dibuja como un tramo. de, a: el suceso en el que empieza y en el
   que acaba (sin a, sigue hoy); o ma: [comienzo, final], en millones de años (el Carbonífero, de la tabla de la ICS). */
const PERIODOS = [
  { id: 'carbonifero', ma: [358.86, 298.9] },
  { id: 'dinos', de: 'dinosaurios', a: 'kpg' },
  { id: 'especie', de: 'sapiens' },
  { id: 'escrita', de: 'escritura' },
];

/* La línea de la sala 1: de hace `min` años a hace `max`. zMin: lo más que se acerca, en décadas de lado a lado;
   aire: margen que queda a cada lado cuando se ve entera, en fracción del ancho; ir: décadas que se ven al ir a un
   suceso; ms: lo que dura el viaje de una vista a otra. VIDA: los años de una vida humana, que se marcan en la regla. */
const EJE = { min: 1, max: 1.5e10, zMin: 0.3, aire: 0.03, ir: 2.2, ms: 900 };
const VIDA = 80;

/* La sala 2. ORIGENES: los principios que se ofrecen como botón (cualquier suceso puede serlo desde su ficha).
   UNIDADES: en qué cabe todo. Por defecto, la primera de cada lista. */
const ORIGENES = ['bigbang', 'sol', 'cambrico', 'sapiens', 'escritura'];
const UNIDADES = ['ano', 'dia', 'hora'];

/* Notas «fuera de la pantalla». cifras: las que el texto de la nota debe decir, en cualquier idioma (tiempo-check.js
   lo exige y recalcula las que salen de los datos). */
const NOTAS = [
  { id: 'log', z: 'calc', cifras: [10, 13787e6, 5300, 2600000, 1000] },        /* cada marca; del Big Bang; la escritura; una de cada…; píxeles */
  { id: 'ancho', z: 'calc', cifras: [4567.3e6, 160000, 0.0035, 315000, 34000, 11, 1.1e6, 1.4e6, 6, 9, 0.03, 68, 95, 2] },   /* …; las otras dos fechas del sistema solar; los niveles de confianza */
  { id: 'modelo', z: 'ref', cifras: [13787e6, 20e6, 13797e6, 23e6] },
  { id: 'vida', z: 'deb', cifras: [3480e6, 4100e6, 620e6] },
  { id: 'luna', z: 'deb', cifras: [4510e6, 4350e6, 4420e6] },
  { id: 'minimo', z: 'med', cifras: [53500, 2300, 51200] },
  { id: 'presente', z: 'ref', cifras: [1950, 2000] },
  { id: 'redondo', z: 'med', cifras: [3.3e6, 50000, 66e6, 66.052e6, 43000] },   /* las herramientas y su redondeo; la tabla de la ICS frente a la datación directa */
  { id: 'idea', z: 'ref', cifras: [1977] },
  { id: 'faltan', z: 'ref', cifras: [] },
];

/* Recorrido guiado. Cada parada fija una vista. En «linea»: todo (la línea entera), o sel, el suceso al que va, y z,
   las décadas que se ven. En «ano»: o, el principio; u, la unidad; sel, el suceso elegido, si lo hay. */
const RECORRIDO = [
  { id: 'linea', vista: 'linea', todo: true },
  { id: 'diez', vista: 'linea', todo: true },
  { id: 'fino', vista: 'linea', sel: 'sol', z: 0.5 },
  { id: 'mancha', vista: 'linea', sel: 'vida', z: 0.6 },
  { id: 'kpg', vista: 'linea', sel: 'kpg', z: 1.6 },
  { id: 'sapiens', vista: 'linea', sel: 'sapiens', z: 2.2 },
  { id: 'exacto', vista: 'linea', sel: 'luna69', z: 2.2 },
  { id: 'ano', vista: 'ano', o: 'bigbang', u: 'ano' },
  { id: 'medianoche', vista: 'ano', o: 'bigbang', u: 'ano', sel: 'sapiens' },
  { id: 'principio', vista: 'ano', o: 'sapiens', u: 'ano', sel: 'escritura' },
  { id: 'dia', vista: 'ano', o: 'sol', u: 'dia', sel: 'kpg' },
];

/* Sucesos que tienen algo que mirar en «Todos somos primos»: su id → el estado de aquella exposición (la sala del
   encuentro y dos seres vivos cuyo antepasado común es de entonces o anterior). Sin texto; tiempo-check.js comprueba
   que aquella exposición entiende cada enlace y que ese antepasado no es posterior al suceso. */
const PRIMOS = {
  vida: 'encuentro&a=humano&b=ecoli',
  alga: 'encuentro&a=algaroja&b=roble',
  ediacara: 'encuentro&a=pulpo&b=hormiga',
  cambrico: 'encuentro&a=pulpo&b=caracol',
  dinosaurios: 'encuentro&a=gallina&b=cocodrilo',
  kpg: 'encuentro&a=humano&b=raton',
  sahel: 'encuentro&a=humano&b=chimpance',
};

/* Sucesos que tienen algo que mirar en «El árbol que no cabe»: su id → la generación de aquella exposición que cae en
   esa fecha, contada como allí se cuenta al entrar (cuándo nace quien hace de raíz del árbol y cuántos años dura una
   generación). La ficha dice cuántos puestos tiene un árbol genealógico a esa distancia y enlaza con ella. Sin texto;
   tiempo-check.js comprueba con los datos de aquella exposición que es la generación más cercana al suceso y que el
   enlace vale. */
const ABUELOS = { imprenta: 18, piramide: 155, escritura: 176 };

/* Sucesos que tienen algo que mirar en «Cuánto tarda en irse el CO₂»: su id → el momento del mando de aquella exposición
   que queda tan lejos hacia delante como el suceso hacia atrás, en años. La ficha enlaza con él. Sin texto; tiempo-check.js
   comprueba que es el más cercano de los que tiene el mando y que, en ese momento, aquella exposición enlaza de vuelta con
   este mismo suceso. */
const CO2 = { neandertal: 40000, agricultura: 11000, vapor: 260, penicilina: 100 };
