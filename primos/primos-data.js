/* Datos de «Todos somos primos». Sin texto: todo lo que se lee está en primos-textos.<idioma>.js. Las cuentas del árbol
   están en primos-mat.js (PRI); aquí va lo que la exposición elige enseñar, cada fecha como la publica su fuente. */

/* vistas: la sala 1 es «encuentro» (dos seres vivos, o más si se añaden, y el viaje hasta su antepasado común) y la
   sala 2, «trio» (tres, y la pregunta de cuáles dos son parientes más cercanos). Son también el enlace
   (#trio&a=delfin&b=tiburon&c=hipopotamo). */
const VISTAS = ['encuentro', 'trio'];

/* Cuántos seres vivos admite la sala 1: se entra con dos y se pueden añadir hasta TOPE. Cada uno es una fila del dibujo
   con su nombre, y el tope es el de un móvil: con más, las filas ya no se leen. El enlace lleva una letra por cada uno
   (a, b, c…), así que tampoco puede pasar de diez. */
const TOPE = 6;

/* La regla del tiempo, en millones de años (Ma) y logarítmica, como la de «Hace cuánto»: de 1 Ma a 4600 Ma.
   margen: lo que la ventana puede pasar del final de la regla, en décadas, para que el último antepasado no quede
   pegado al borde; zMin: lo menos que abarca la ventana; zEnc: lo menos que abarca al encuadrar un encuentro; aire:
   lo que se deja más allá del encuentro al encuadrarlo; ms: lo que dura un cambio de encuadre; viaje: lo que dura
   el viaje al antepasado. */
const EJE = { min: 1, max: 4600, margen: 0.1, zMin: 0.25, zEnc: 1.2, aire: 0.35, ms: 700, viaje: 3200 };

/* Grupos: solo ordenan el selector y dan el tinte de cada linaje. No son ramas del árbol (los «invertebrados» no lo son). */
const GRUPOS = [
  { id: 'mam', tinte: '#ffd166' },
  { id: 'rep', tinte: '#ff9a6a' },
  { id: 'pez', tinte: '#5ee0ff' },
  { id: 'inv', tinte: '#f58ef5' },
  { id: 'hon', tinte: '#e9e4d3' },
  { id: 'pla', tinte: '#7ee8a2' },
  { id: 'mic', tinte: '#b794f6' },
];

/* Los seres vivos del catálogo: 46, elegidos para que estén las ramas grandes y para que haya parejas que sorprendan.
   sci: el nombre científico (de la especie, o del grupo cuando la imagen no da para más); g: su grupo; ico: el icono
   que lo dibuja mientras no tenga imagen (primos-iconos.js). El id es también el enlace: no se traduce ni se cambia. */
const SERES = [
  { id: 'humano', sci: 'Homo sapiens', g: 'mam', ico: 'pata' },
  { id: 'chimpance', sci: 'Pan troglodytes', g: 'mam', ico: 'pata' },
  { id: 'raton', sci: 'Mus musculus', g: 'mam', ico: 'pata' },
  { id: 'murcielago', sci: 'Pipistrellus pipistrellus', g: 'mam', ico: 'pata' },
  { id: 'gato', sci: 'Felis catus', g: 'mam', ico: 'pata' },
  { id: 'perro', sci: 'Canis familiaris', g: 'mam', ico: 'pata' },
  { id: 'foca', sci: 'Phoca vitulina', g: 'mam', ico: 'aleta' },
  { id: 'hipopotamo', sci: 'Hippopotamus amphibius', g: 'mam', ico: 'pata' },
  { id: 'ballena', sci: 'Balaenoptera musculus', g: 'mam', ico: 'aleta' },
  { id: 'delfin', sci: 'Tursiops truncatus', g: 'mam', ico: 'aleta' },
  { id: 'elefante', sci: 'Loxodonta africana', g: 'mam', ico: 'pata' },
  { id: 'manati', sci: 'Trichechus manatus', g: 'mam', ico: 'aleta' },
  { id: 'canguro', sci: 'Osphranter rufus', g: 'mam', ico: 'pata' },
  { id: 'ornitorrinco', sci: 'Ornithorhynchus anatinus', g: 'mam', ico: 'pata' },
  { id: 'gallina', sci: 'Gallus gallus', g: 'rep', ico: 'huevo' },
  { id: 'avestruz', sci: 'Struthio camelus', g: 'rep', ico: 'huevo' },
  { id: 'cocodrilo', sci: 'Crocodylus niloticus', g: 'rep', ico: 'huevo' },
  { id: 'tortuga', sci: 'Chelonia mydas', g: 'rep', ico: 'huevo' },
  { id: 'lagarto', sci: 'Timon lepidus', g: 'rep', ico: 'huevo' },
  { id: 'rana', sci: 'Pelophylax perezi', g: 'pez', ico: 'pez' },
  { id: 'celacanto', sci: 'Latimeria chalumnae', g: 'pez', ico: 'pez' },
  { id: 'atun', sci: 'Thunnus thynnus', g: 'pez', ico: 'pez' },
  { id: 'tiburon', sci: 'Carcharodon carcharias', g: 'pez', ico: 'pez' },
  { id: 'estrella', sci: 'Asterias rubens', g: 'inv', ico: 'estrella' },
  { id: 'pulpo', sci: 'Octopus vulgaris', g: 'inv', ico: 'medusa' },
  { id: 'caracol', sci: 'Cornu aspersum', g: 'inv', ico: 'espiral' },
  { id: 'abeja', sci: 'Apis mellifera', g: 'inv', ico: 'bicho' },
  { id: 'hormiga', sci: 'Formicidae', g: 'inv', ico: 'bicho' },
  { id: 'cangrejo', sci: 'Carcinus maenas', g: 'inv', ico: 'bicho' },
  { id: 'arana', sci: 'Araneus diadematus', g: 'inv', ico: 'bicho' },
  { id: 'tardigrado', sci: 'Tardigrada', g: 'inv', ico: 'bicho' },
  { id: 'medusa', sci: 'Aurelia aurita', g: 'inv', ico: 'medusa' },
  { id: 'esponja', sci: 'Spongia officinalis', g: 'inv', ico: 'poros' },
  { id: 'champinon', sci: 'Agaricus bisporus', g: 'hon', ico: 'seta' },
  { id: 'levadura', sci: 'Saccharomyces cerevisiae', g: 'hon', ico: 'gota' },
  { id: 'ameba', sci: 'Amoeba proteus', g: 'hon', ico: 'gota' },
  { id: 'roble', sci: 'Quercus robur', g: 'pla', ico: 'hoja' },
  { id: 'arroz', sci: 'Oryza sativa', g: 'pla', ico: 'hoja' },
  { id: 'secuoya', sci: 'Sequoiadendron giganteum', g: 'pla', ico: 'hoja' },
  { id: 'helecho', sci: 'Pteridium aquilinum', g: 'pla', ico: 'hoja' },
  { id: 'musgo', sci: 'Bryophyta', g: 'pla', ico: 'hoja' },
  { id: 'algaroja', sci: 'Pyropia', g: 'pla', ico: 'alga' },
  { id: 'kelp', sci: 'Macrocystis pyrifera', g: 'pla', ico: 'alga' },
  { id: 'arquea', sci: 'Halobacterium salinarum', g: 'mic', ico: 'bacilo' },
  { id: 'ecoli', sci: 'Escherichia coli', g: 'mic', ico: 'bacilo' },
  { id: 'ciano', sci: 'Arthrospira platensis', g: 'mic', ico: 'bacilo' },
];

/* Los estudios de los que sale cada fecha. a: primer autor; rev: revista; ano: año.
   t: qué es el intervalo que publica. «ic»: el intervalo de credibilidad de su análisis; «comp»: el que abarca todos
   los análisis del estudio. d: con cuántos decimales se escriben sus fechas, donde alguna acaba en cero y al guardarla
   como número se perdería («48,10», «514,0»); son los del estudio y, en alv22, los dos con que aquí se redondea su
   árbol. Lo leído de cada uno, y dónde, está en primos-NOTAS.md. */
const FUENTES = {
  alv22: { a: 'Álvarez-Carretero', rev: 'Nature', ano: 2022, t: 'ic', d: 2 },
  kud23: { a: 'Kuderna', rev: 'Science', ano: 2023, t: 'ic', d: 1 },
  mcg20: { a: 'McGowen', rev: 'Systematic Biology', ano: 2020, t: 'ic' },
  prum15: { a: 'Prum', rev: 'Nature', ano: 2015, t: 'ic' },
  jones13: { a: 'Jones', rev: 'BMC Evolutionary Biology', ano: 2013, t: 'ic' },
  wang13: { a: 'Wang', rev: 'Nature Genetics', ano: 2013, t: 'ic' },
  iri17: { a: 'Irisarri', rev: 'Nature Ecology & Evolution', ano: 2017, t: 'comp' },
  dosreis15: { a: 'dos Reis', rev: 'Current Biology', ano: 2015, t: 'comp', d: 1 },
  howard22: { a: 'Howard', rev: 'Journal of the Geological Society', ano: 2022, t: 'comp' },
  peters17: { a: 'Peters', rev: 'Current Biology', ano: 2017, t: 'ic' },
  lutzoni18: { a: 'Lutzoni', rev: 'Nature Communications', ano: 2018, t: 'ic' },
  betts18: { a: 'Betts', rev: 'Nature Ecology & Evolution', ano: 2018, t: 'ic' },
  parfrey11: { a: 'Parfrey', rev: 'PNAS', ano: 2011, t: 'ic' },
  strassert21: { a: 'Strassert', rev: 'Nature Communications', ano: 2021, t: 'comp' },
  morris18: { a: 'Morris', rev: 'PNAS', ano: 2018, t: 'ic', d: 1 },
  zeng14: { a: 'Zeng', rev: 'Nature Communications', ano: 2014, t: 'comp' },
  mah23: { a: 'Mahendrarajah', rev: 'Nature Communications', ano: 2023, t: 'ic' },
  moody24: { a: 'Moody', rev: 'Nature Ecology & Evolution', ano: 2024, t: 'ic' },
};

/* Niveles de certeza de la fecha de un cruce. est: estimación, la de un estudio con su intervalo; cota: el estudio no
   fecha ese cruce y solo se sabe entre qué otros dos suyos cae; deb: en debate, porque otros estudios dan fechas que no
   encajan con esa o porque depende de por dónde se enraíce el árbol. */
const CERTEZAS = ['est', 'cota', 'deb'];

/* Los cruces: cada punto donde dos ramas del catálogo se juntan, es decir, un antepasado común. Son 45, uno menos que
   seres vivos, y forman un árbol: h son las dos ramas que se juntan (un ser vivo o, por su id, otro cruce).
     z    nivel de certeza de la fecha
     e    la estimación que se dibuja. f: el estudio; r: [lo más antiguo, lo más reciente], en Ma, como lo publica;
          v: su valor central, si lo da (si no, el cruce se coloca en el centro del intervalo y la cifra no se enseña);
          t: «cota» si el intervalo es el hueco entre dos cruces vecinos fechados por ese estudio; sin r, el estudio da
          solo una cifra, sin margen
     o    otras estimaciones leídas, con la misma forma: se dibujan como sombra y salen en la ficha
     fos  edad mínima, en Ma, que el estudio de e toma de los fósiles para ese cruce (su calibración)
     dt   true si está en debate que ese grupo sea una rama entera, con lo que hay tríos cuya respuesta cambia
   Regla del catálogo: a lo largo de cualquier linaje, el centro y los dos extremos de cada cruce no pueden ser más
   recientes que los del anterior (primos-check.js lo vigila). Por eso los mamíferos salen de un solo árbol fechado, y
   el origen de todo, del estudio que fecha también los cruces de debajo. */
const CRUCES = [
  /* mamíferos: los trece, del árbol fechado de Álvarez-Carretero y otros (media e intervalo del 95 % de cada nodo);
     primos-mamiferos.js los vuelve a sacar del árbol publicado */
  { id: 'homininos', h: ['humano', 'chimpance'], z: 'est', e: { f: 'alv22', v: 9.07, r: [9.84, 8.18] }, o: [{ f: 'kud23', r: [9.0, 6.9] }] },
  { id: 'euarcontoglires', h: ['homininos', 'raton'], z: 'est', e: { f: 'alv22', v: 69.81, r: [71.37, 68.33] } },
  { id: 'caniformes', h: ['perro', 'foca'], z: 'est', e: { f: 'alv22', v: 46.18, r: [48.10, 44.26] } },
  { id: 'carnivoros', h: ['gato', 'caniformes'], z: 'est', e: { f: 'alv22', v: 51.73, r: [53.72, 49.72] } },
  { id: 'cetaceos', h: ['ballena', 'delfin'], z: 'deb', e: { f: 'alv22', v: 33.58, r: [35.76, 31.39] }, o: [{ f: 'mcg20', v: 36.72 }] },
  { id: 'whippomorfos', h: ['hipopotamo', 'cetaceos'], z: 'deb', e: { f: 'alv22', v: 48.13, r: [48.98, 47.66] }, o: [{ f: 'mcg20', v: 53.92 }] },
  { id: 'ferungulados', h: ['carnivoros', 'whippomorfos'], z: 'est', dt: true, e: { f: 'alv22', v: 66.66, r: [67.65, 65.18] } },
  { id: 'escrotiferos', h: ['murcielago', 'ferungulados'], z: 'est', e: { f: 'alv22', v: 70.06, r: [71.80, 68.24] } },
  { id: 'boreoeuterios', h: ['euarcontoglires', 'escrotiferos'], z: 'est', e: { f: 'alv22', v: 75.14, r: [77.44, 73.18] } },
  { id: 'tetiterios', h: ['elefante', 'manati'], z: 'est', e: { f: 'alv22', v: 56.76, r: [62.59, 52.70] } },
  { id: 'placentarios', h: ['boreoeuterios', 'tetiterios'], z: 'est', e: { f: 'alv22', v: 80.29, r: [83.33, 77.63] } },
  { id: 'terios', h: ['placentarios', 'canguro'], z: 'est', e: { f: 'alv22', v: 141.84, r: [166.22, 123.28] } },
  { id: 'mamiferos', h: ['terios', 'ornitorrinco'], z: 'est', e: { f: 'alv22', v: 202.34, r: [250.79, 164.88] } },
  /* aves y reptiles */
  { id: 'aves', h: ['gallina', 'avestruz'], z: 'est', e: { f: 'prum15', v: 72.72, r: [79.45, 66.96] } },
  { id: 'arcosaurios', h: ['aves', 'cocodrilo'], z: 'est', e: { f: 'jones13', v: 248.3, r: [252.8, 247] }, fos: 247 },
  { id: 'arquelosaurios', h: ['arcosaurios', 'tortuga'], z: 'est', e: { f: 'wang13', v: 257.4, r: [267.9, 248.3] } },
  { id: 'saurios', h: ['arquelosaurios', 'lagarto'], z: 'est', e: { f: 'jones13', v: 271, r: [285.2, 259] }, fos: 255 },
  /* vertebrados con mandíbula: los cinco, de Irisarri y otros */
  { id: 'amniotas', h: ['mamiferos', 'saurios'], z: 'est', e: { f: 'iri17', v: 317, r: [330, 299] } },
  { id: 'tetrapodos', h: ['amniotas', 'rana'], z: 'est', e: { f: 'iri17', v: 346, r: [351, 333] } },
  { id: 'sarcopterigios', h: ['tetrapodos', 'celacanto'], z: 'est', e: { f: 'iri17', v: 427, r: [444, 413] } },
  { id: 'osteictios', h: ['sarcopterigios', 'atun'], z: 'est', e: { f: 'iri17', v: 449, r: [462, 431] } },
  { id: 'gnatostomados', h: ['osteictios', 'tiburon'], z: 'est', e: { f: 'iri17', v: 458, r: [465, 438] } },
  /* animales: la tabla 1 de dos Reis y otros da intervalos, sin valor central */
  { id: 'deuterostomos', h: ['gnatostomados', 'estrella'], z: 'est', dt: true, e: { f: 'dosreis15', r: [662.3, 587.2] }, fos: 515.5 },
  { id: 'conchiferos', h: ['pulpo', 'caracol'], z: 'est', e: { f: 'dosreis15', r: [550.3, 538.3] }, fos: 534 },
  { id: 'abejashormigas', h: ['abeja', 'hormiga'], z: 'est', e: { f: 'peters17', v: 162, r: [192, 136] } },
  { id: 'pancrustaceos', h: ['abejashormigas', 'cangrejo'], z: 'est', e: { f: 'dosreis15', r: [522.8, 514.0] }, fos: 514 },
  { id: 'artropodos', h: ['pancrustaceos', 'arana'], z: 'est', e: { f: 'dosreis15', r: [560.7, 530.8] }, fos: 514 },
  { id: 'panartropodos', h: ['artropodos', 'tardigrado'], z: 'est', e: { f: 'howard22', r: [616, 562] } },
  { id: 'protostomos', h: ['conchiferos', 'panartropodos'], z: 'est', e: { f: 'dosreis15', r: [653.1, 578.1] }, fos: 552.85 },
  { id: 'bilaterales', h: ['deuterostomos', 'protostomos'], z: 'est', e: { f: 'dosreis15', r: [688.3, 595.7] }, fos: 552.85 },
  { id: 'eumetazoos', h: ['bilaterales', 'medusa'], z: 'est', e: { f: 'dosreis15', r: [746.2, 625.9] }, fos: 552.85 },
  { id: 'animales', h: ['eumetazoos', 'esponja'], z: 'est', e: { f: 'dosreis15', r: [833.5, 649.8] }, fos: 552.85 },
  /* hongos y amebas */
  { id: 'dicarios', h: ['champinon', 'levadura'], z: 'est', e: { f: 'lutzoni18', v: 649 } },
  { id: 'opistocontos', h: ['animales', 'dicarios'], z: 'est', e: { f: 'betts18', r: [1707, 1125] } },
  { id: 'amorfeos', h: ['opistocontos', 'ameba'], z: 'cota', e: { f: 'betts18', r: [1842, 1125], t: 'cota' } },
  /* plantas y algas */
  { id: 'mesangiospermas', h: ['roble', 'arroz'], z: 'est', e: { f: 'zeng14', r: [191, 154] }, o: [{ f: 'morris18', r: [180.4, 139.5] }] },
  { id: 'espermatofitas', h: ['mesangiospermas', 'secuoya'], z: 'est', e: { f: 'morris18', r: [365.0, 330.9] } },
  { id: 'eufilofitas', h: ['espermatofitas', 'helecho'], z: 'est', e: { f: 'morris18', r: [437.6, 402.2] } },
  { id: 'embriofitas', h: ['eufilofitas', 'musgo'], z: 'est', e: { f: 'morris18', r: [514.8, 473.5] } },
  { id: 'arqueplastidos', h: ['embriofitas', 'algaroja'], z: 'deb', dt: true, e: { f: 'strassert21', r: [2137, 1807] }, o: [{ f: 'betts18', r: [1667, 1118] }] },
  { id: 'diaforeticos', h: ['arqueplastidos', 'kelp'], z: 'cota', e: { f: 'strassert21', r: [2386, 1807], t: 'cota' } },
  /* el fondo del árbol */
  { id: 'eucariotas', h: ['amorfeos', 'diaforeticos'], z: 'deb', e: { f: 'strassert21', r: [2386, 1958] }, o: [{ f: 'parfrey11', r: [1954, 1601] }, { f: 'mah23', r: [1930, 1840] }, { f: 'betts18', r: [1842, 1210] }] },
  { id: 'arqueucariotas', h: ['eucariotas', 'arquea'], z: 'cota', e: { f: 'mah23', r: [3950, 2190], t: 'cota' } },
  { id: 'bacterias', h: ['ecoli', 'ciano'], z: 'deb', e: { f: 'mah23', r: [4490, 4050] } },
  { id: 'luca', h: ['arqueucariotas', 'bacterias'], z: 'deb', e: { f: 'mah23', r: [4520, 4320] }, o: [{ f: 'betts18', r: [4519, 4477] }, { f: 'moody24', r: [4330, 4090] }] },
];

/* La red: lo que el árbol no dibuja. Una bacteria entró en un antepasado de los eucariotas y sus descendientes son las
   mitocondrias; a: quién la lleva; de: de qué lado del árbol vino; r: entre cuándo, en Ma. Es una cota hecha con dos
   fechas del mismo estudio: lo más antiguo, el extremo antiguo de cuando su linaje se separa del de las bacterias de
   las que salió (2580–2120 Ma en Mahendrarajah y otros); lo más reciente, el extremo reciente del antepasado común de
   los eucariotas, que ya la tenía (1930–1840 Ma). o: la misma cota según otro estudio. cloro: cuándo se separó de las
   cianobacterias que viven libres el linaje del que salió el cloroplasto; su entrada en una célula es posterior. */
const RED = { a: 'humano', de: 'ecoli', f: 'mah23', r: [2580, 1840], o: [{ f: 'betts18', r: [2053, 1210] }], cloro: { f: 'mah23', r: [2140, 1730] } };

/* Tríos que la sala 2 propone antes de sacarlos al azar. */
const TRIOS = [
  ['delfin', 'tiburon', 'hipopotamo'],
  ['gallina', 'cocodrilo', 'lagarto'],
  ['humano', 'champinon', 'roble'],
  ['murcielago', 'avestruz', 'raton'],
  ['foca', 'delfin', 'perro'],
  ['celacanto', 'atun', 'humano'],
  ['manati', 'foca', 'elefante'],
  ['arana', 'hormiga', 'cangrejo'],
  ['arquea', 'ecoli', 'humano'],
  ['tortuga', 'lagarto', 'gallina'],
];

/* Lo que se ve al entrar. */
const INICIO = { encuentro: ['humano', 'champinon'], trio: TRIOS[0] };

/* Recorrido guiado. vista, y los seres vivos que pone; ver: el trío se enseña ya resuelto; red: dibuja además el hilo
   de la mitocondria. */
const RECORRIDO = [
  { id: 'cerca', vista: 'encuentro', s: ['humano', 'chimpance'] },
  { id: 'aspecto', vista: 'trio', s: ['delfin', 'tiburon', 'hipopotamo'], ver: true },
  { id: 'reptiles', vista: 'trio', s: ['gallina', 'cocodrilo', 'lagarto'], ver: true },
  { id: 'hongo', vista: 'trio', s: ['humano', 'champinon', 'roble'], ver: true },
  { id: 'fondo', vista: 'encuentro', s: ['humano', 'ecoli'] },
  { id: 'red', vista: 'encuentro', s: ['humano', 'ecoli'], red: true },
];

/* Notas del cuaderno, en el orden en que se leen. */
const NOTAS = ['leer', 'mancha', 'reloj', 'niveles', 'arbol', 'red', 'catalogo', 'regla'];
