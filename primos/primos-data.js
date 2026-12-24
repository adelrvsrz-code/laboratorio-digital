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

/* Los seres vivos del catálogo: 70, elegidos para que estén las ramas grandes y para que haya parejas que sorprendan.
   sci: el nombre científico (de la especie, o del grupo cuando la imagen no da para más o la fecha es la del grupo);
   g: su grupo; ico: el icono que lo dibuja mientras no tenga imagen (primos-iconos.js). El id es también el enlace: no
   se traduce ni se cambia. */
const SERES = [
  { id: 'humano', sci: 'Homo sapiens', g: 'mam', ico: 'pata' },
  { id: 'chimpance', sci: 'Pan troglodytes', g: 'mam', ico: 'pata' },
  { id: 'gorila', sci: 'Gorilla gorilla', g: 'mam', ico: 'pata' },
  { id: 'raton', sci: 'Mus musculus', g: 'mam', ico: 'pata' },
  { id: 'murcielago', sci: 'Pipistrellus pipistrellus', g: 'mam', ico: 'pata' },
  { id: 'gato', sci: 'Felis catus', g: 'mam', ico: 'pata' },
  { id: 'hiena', sci: 'Crocuta crocuta', g: 'mam', ico: 'pata' },
  { id: 'perro', sci: 'Canis familiaris', g: 'mam', ico: 'pata' },
  { id: 'foca', sci: 'Phoca vitulina', g: 'mam', ico: 'aleta' },
  { id: 'vaca', sci: 'Bos taurus', g: 'mam', ico: 'pata' },
  { id: 'hipopotamo', sci: 'Hippopotamus amphibius', g: 'mam', ico: 'pata' },
  { id: 'ballena', sci: 'Balaenoptera musculus', g: 'mam', ico: 'aleta' },
  { id: 'delfin', sci: 'Tursiops truncatus', g: 'mam', ico: 'aleta' },
  { id: 'elefante', sci: 'Loxodonta africana', g: 'mam', ico: 'pata' },
  { id: 'manati', sci: 'Trichechus manatus', g: 'mam', ico: 'aleta' },
  { id: 'daman', sci: 'Procavia capensis', g: 'mam', ico: 'pata' },
  { id: 'armadillo', sci: 'Dasypus novemcinctus', g: 'mam', ico: 'pata' },
  { id: 'canguro', sci: 'Osphranter rufus', g: 'mam', ico: 'pata' },
  { id: 'ornitorrinco', sci: 'Ornithorhynchus anatinus', g: 'mam', ico: 'pata' },
  { id: 'gallina', sci: 'Gallus gallus', g: 'rep', ico: 'huevo' },
  { id: 'gorrion', sci: 'Passer domesticus', g: 'rep', ico: 'huevo' },
  { id: 'halcon', sci: 'Falco peregrinus', g: 'rep', ico: 'huevo' },
  { id: 'aguila', sci: 'Aquila chrysaetos', g: 'rep', ico: 'huevo' },
  { id: 'avestruz', sci: 'Struthio camelus', g: 'rep', ico: 'huevo' },
  { id: 'cocodrilo', sci: 'Crocodylus niloticus', g: 'rep', ico: 'huevo' },
  { id: 'tortuga', sci: 'Chelonia mydas', g: 'rep', ico: 'huevo' },
  { id: 'lagarto', sci: 'Timon lepidus', g: 'rep', ico: 'huevo' },
  { id: 'serpiente', sci: 'Zamenis scalaris', g: 'rep', ico: 'huevo' },
  { id: 'tuatara', sci: 'Sphenodon punctatus', g: 'rep', ico: 'huevo' },
  { id: 'rana', sci: 'Pelophylax perezi', g: 'pez', ico: 'pez' },
  { id: 'salamandra', sci: 'Salamandra salamandra', g: 'pez', ico: 'pez' },
  { id: 'pezpulmonado', sci: 'Protopterus annectens', g: 'pez', ico: 'pez' },
  { id: 'celacanto', sci: 'Latimeria chalumnae', g: 'pez', ico: 'pez' },
  { id: 'atun', sci: 'Thunnus thynnus', g: 'pez', ico: 'pez' },
  { id: 'tiburon', sci: 'Carcharodon carcharias', g: 'pez', ico: 'pez' },
  { id: 'lamprea', sci: 'Petromyzon marinus', g: 'pez', ico: 'pez' },
  { id: 'ascidia', sci: 'Ciona intestinalis', g: 'inv', ico: 'poros' },
  { id: 'anfioxo', sci: 'Branchiostoma lanceolatum', g: 'inv', ico: 'pez' },
  { id: 'estrella', sci: 'Asterias rubens', g: 'inv', ico: 'estrella' },
  { id: 'pulpo', sci: 'Octopus vulgaris', g: 'inv', ico: 'medusa' },
  { id: 'caracol', sci: 'Cornu aspersum', g: 'inv', ico: 'espiral' },
  { id: 'lombriz', sci: 'Lumbricus terrestris', g: 'inv', ico: 'gusano' },
  { id: 'abeja', sci: 'Apis mellifera', g: 'inv', ico: 'bicho' },
  { id: 'hormiga', sci: 'Formicidae', g: 'inv', ico: 'bicho' },
  { id: 'cangrejo', sci: 'Carcinus maenas', g: 'inv', ico: 'bicho' },
  { id: 'escolopendra', sci: 'Scolopendra cingulata', g: 'inv', ico: 'bicho' },
  { id: 'arana', sci: 'Araneus diadematus', g: 'inv', ico: 'bicho' },
  { id: 'tardigrado', sci: 'Tardigrada', g: 'inv', ico: 'bicho' },
  { id: 'nematodo', sci: 'Caenorhabditis elegans', g: 'inv', ico: 'gusano' },
  { id: 'medusa', sci: 'Aurelia aurita', g: 'inv', ico: 'medusa' },
  { id: 'coral', sci: 'Corallium rubrum', g: 'inv', ico: 'coral' },
  { id: 'esponja', sci: 'Spongia officinalis', g: 'inv', ico: 'poros' },
  { id: 'champinon', sci: 'Agaricus bisporus', g: 'hon', ico: 'seta' },
  { id: 'colmenilla', sci: 'Morchella esculenta', g: 'hon', ico: 'seta' },
  { id: 'levadura', sci: 'Saccharomyces cerevisiae', g: 'hon', ico: 'gota' },
  { id: 'ameba', sci: 'Amoeba proteus', g: 'hon', ico: 'gota' },
  { id: 'roble', sci: 'Quercus robur', g: 'pla', ico: 'hoja' },
  { id: 'arroz', sci: 'Oryza sativa', g: 'pla', ico: 'hoja' },
  { id: 'secuoya', sci: 'Sequoiadendron giganteum', g: 'pla', ico: 'hoja' },
  { id: 'ginkgo', sci: 'Ginkgo biloba', g: 'pla', ico: 'hoja' },
  { id: 'helecho', sci: 'Pteridium aquilinum', g: 'pla', ico: 'hoja' },
  { id: 'licopodio', sci: 'Lycopodium clavatum', g: 'pla', ico: 'hoja' },
  { id: 'musgo', sci: 'Bryophyta', g: 'pla', ico: 'hoja' },
  { id: 'lechuga', sci: 'Ulva lactuca', g: 'pla', ico: 'alga' },
  { id: 'algaroja', sci: 'Pyropia', g: 'pla', ico: 'alga' },
  { id: 'kelp', sci: 'Macrocystis pyrifera', g: 'pla', ico: 'alga' },
  { id: 'arquea', sci: 'Halobacterium salinarum', g: 'mic', ico: 'bacilo' },
  { id: 'asgard', sci: 'Hodarchaeales', g: 'mic', ico: 'bacilo' },
  { id: 'ecoli', sci: 'Escherichia coli', g: 'mic', ico: 'bacilo' },
  { id: 'ciano', sci: 'Arthrospira platensis', g: 'mic', ico: 'bacilo' },
];

/* Los estudios de los que sale cada fecha. a: primer autor; rev: revista; ano: año.
   t: qué es el intervalo que publica. «ic»: el intervalo de credibilidad de su análisis; «comp»: el que abarca los
   análisis que sus autores dan por buenos. d: con cuántos decimales se escriben sus fechas, donde alguna acaba en cero
   y al guardarla como número se perdería («48,10», «514,0»); son los del estudio y, en alv22 y stiller24, los de las
   fechas que da el texto del artículo, con los que aquí se redondea su árbol. Lo leído de cada uno, y dónde, está en
   primos-NOTAS.md. */
const FUENTES = {
  alv22: { a: 'Álvarez-Carretero', rev: 'Nature', ano: 2022, t: 'ic', d: 2 },
  kud23: { a: 'Kuderna', rev: 'Science', ano: 2023, t: 'ic', d: 1 },
  mcg20: { a: 'McGowen', rev: 'Systematic Biology', ano: 2020, t: 'ic' },
  prum15: { a: 'Prum', rev: 'Nature', ano: 2015, t: 'ic' },
  stiller24: { a: 'Stiller', rev: 'Nature', ano: 2024, t: 'ic', d: 1 },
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
  foley23: { a: 'Foley', rev: 'Science', ano: 2023, t: 'ic', d: 1 },
  yoo25: { a: 'Yoo', rev: 'Nature', ano: 2025, t: 'comp', d: 1 },
};

/* Niveles de certeza de la fecha de un cruce. est: estimación, la de un estudio con su intervalo; cota: el estudio no
   fecha ese cruce y solo se sabe entre qué otros dos suyos cae; deb: en debate, porque otros estudios dan fechas que no
   encajan con esa o porque depende de por dónde se enraíce el árbol. */
const CERTEZAS = ['est', 'cota', 'deb'];

/* Los cruces: cada punto donde dos ramas del catálogo se juntan, es decir, un antepasado común. Son 69, uno menos que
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
  /* mamíferos: los dieciocho, del árbol fechado de Álvarez-Carretero y otros (media e intervalo del 95 % de cada nodo);
     primos-mamiferos.js los vuelve a sacar del árbol publicado */
  { id: 'homininos', h: ['humano', 'chimpance'], z: 'deb', e: { f: 'alv22', v: 9.07, r: [9.84, 8.18] }, o: [{ f: 'kud23', r: [9.0, 6.9] }, { f: 'yoo25', r: [6.3, 5.5] }] },
  { id: 'homininae', h: ['homininos', 'gorila'], z: 'est', e: { f: 'alv22', v: 11.58, r: [12.35, 10.59] } },
  { id: 'euarcontoglires', h: ['homininae', 'raton'], z: 'deb', e: { f: 'alv22', v: 69.81, r: [71.37, 68.33] }, o: [{ f: 'foley23', v: 80.7, r: [88.3, 75.0] }] },
  { id: 'feliformes', h: ['gato', 'hiena'], z: 'est', e: { f: 'alv22', v: 35.71, r: [38.90, 32.75] } },
  { id: 'caniformes', h: ['perro', 'foca'], z: 'est', e: { f: 'alv22', v: 46.18, r: [48.10, 44.26] } },
  { id: 'carnivoros', h: ['feliformes', 'caniformes'], z: 'est', e: { f: 'alv22', v: 51.73, r: [53.72, 49.72] } },
  { id: 'cetaceos', h: ['ballena', 'delfin'], z: 'deb', e: { f: 'alv22', v: 33.58, r: [35.76, 31.39] }, o: [{ f: 'mcg20', v: 36.72 }] },
  { id: 'whippomorfos', h: ['hipopotamo', 'cetaceos'], z: 'deb', e: { f: 'alv22', v: 48.13, r: [48.98, 47.66] }, o: [{ f: 'mcg20', v: 53.92 }] },
  { id: 'cetruminantes', h: ['whippomorfos', 'vaca'], z: 'est', e: { f: 'alv22', v: 50.89, r: [51.66, 50.22] } },
  { id: 'ferungulados', h: ['carnivoros', 'cetruminantes'], z: 'est', dt: true, e: { f: 'alv22', v: 66.66, r: [67.65, 65.18] } },
  { id: 'escrotiferos', h: ['murcielago', 'ferungulados'], z: 'est', e: { f: 'alv22', v: 70.06, r: [71.80, 68.24] } },
  { id: 'boreoeuterios', h: ['euarcontoglires', 'escrotiferos'], z: 'deb', e: { f: 'alv22', v: 75.14, r: [77.44, 73.18] }, o: [{ f: 'foley23', v: 96, r: [105.9, 86.5] }] },
  { id: 'tetiterios', h: ['elefante', 'manati'], z: 'est', dt: true, e: { f: 'alv22', v: 56.76, r: [62.59, 52.70] } },
  { id: 'paenungulados', h: ['tetiterios', 'daman'], z: 'est', e: { f: 'alv22', v: 60.33, r: [66.43, 56.33] } },
  { id: 'atlantogenatos', h: ['paenungulados', 'armadillo'], z: 'est', dt: true, e: { f: 'alv22', v: 78.78, r: [81.62, 76.27] }, o: [{ f: 'foley23', v: 94, r: [108.2, 80.5] }] },
  { id: 'placentarios', h: ['boreoeuterios', 'atlantogenatos'], z: 'deb', e: { f: 'alv22', v: 80.29, r: [83.33, 77.63] }, o: [{ f: 'foley23', v: 102, r: [114.5, 90.4] }] },
  { id: 'terios', h: ['placentarios', 'canguro'], z: 'est', e: { f: 'alv22', v: 141.84, r: [166.22, 123.28] } },
  { id: 'mamiferos', h: ['terios', 'ornitorrinco'], z: 'est', e: { f: 'alv22', v: 202.34, r: [250.79, 164.88] } },
  /* aves: las cuatro, del árbol fechado de Stiller y otros (media e intervalo del 95 % de cada nodo, redondeados a
     un decimal, como los da el artículo); y reptiles */
  { id: 'eufalconimorfos', h: ['halcon', 'gorrion'], z: 'est', e: { f: 'stiller24', v: 62.6, r: [63.8, 61.7] } },
  { id: 'telurraves', h: ['aguila', 'eufalconimorfos'], z: 'est', e: { f: 'stiller24', v: 63.8, r: [65.0, 63.0] } },
  { id: 'neognatas', h: ['gallina', 'telurraves'], z: 'est', e: { f: 'stiller24', v: 88.4, r: [93.2, 83.8] } },
  { id: 'aves', h: ['neognatas', 'avestruz'], z: 'deb', e: { f: 'stiller24', v: 93.0, r: [100.9, 85.8] }, o: [{ f: 'prum15', v: 72.72, r: [79.45, 66.96] }] },
  { id: 'arcosaurios', h: ['aves', 'cocodrilo'], z: 'est', e: { f: 'jones13', v: 248.3, r: [252.8, 247] }, fos: 247 },
  { id: 'arquelosaurios', h: ['arcosaurios', 'tortuga'], z: 'est', e: { f: 'wang13', v: 257.4, r: [267.9, 248.3] } },
  { id: 'escamosos', h: ['lagarto', 'serpiente'], z: 'cota', e: { f: 'jones13', r: [213.2, 148], t: 'cota' } },
  { id: 'lepidosaurios', h: ['escamosos', 'tuatara'], z: 'est', e: { f: 'jones13', v: 242.0, r: [249.5, 238.0] }, fos: 238 },
  { id: 'saurios', h: ['arquelosaurios', 'lepidosaurios'], z: 'est', e: { f: 'jones13', v: 271, r: [285.2, 259] }, fos: 255 },
  /* vertebrados con mandíbula: los siete, de Irisarri y otros */
  { id: 'amniotas', h: ['mamiferos', 'saurios'], z: 'est', e: { f: 'iri17', v: 317, r: [330, 299] } },
  { id: 'batracios', h: ['rana', 'salamandra'], z: 'est', e: { f: 'iri17', v: 315, r: [332, 293] } },
  { id: 'tetrapodos', h: ['amniotas', 'batracios'], z: 'est', e: { f: 'iri17', v: 346, r: [351, 333] } },
  { id: 'ripidistios', h: ['tetrapodos', 'pezpulmonado'], z: 'est', e: { f: 'iri17', v: 412, r: [419, 408] } },
  { id: 'sarcopterigios', h: ['ripidistios', 'celacanto'], z: 'est', e: { f: 'iri17', v: 427, r: [444, 413] } },
  { id: 'osteictios', h: ['sarcopterigios', 'atun'], z: 'est', e: { f: 'iri17', v: 449, r: [462, 431] } },
  { id: 'gnatostomados', h: ['osteictios', 'tiburon'], z: 'est', e: { f: 'iri17', v: 458, r: [465, 438] } },
  /* animales: la tabla 1 de dos Reis y otros da intervalos, sin valor central */
  { id: 'vertebrados', h: ['gnatostomados', 'lamprea'], z: 'est', e: { f: 'dosreis15', r: [533.8, 459.3] }, fos: 457.5 },
  { id: 'olfactores', h: ['vertebrados', 'ascidia'], z: 'est', e: { f: 'dosreis15', r: [600.0, 516.3] }, fos: 514 },
  { id: 'cordados', h: ['olfactores', 'anfioxo'], z: 'est', e: { f: 'dosreis15', r: [635.7, 555.4] }, fos: 514 },
  { id: 'deuterostomos', h: ['cordados', 'estrella'], z: 'est', dt: true, e: { f: 'dosreis15', r: [662.3, 587.2] }, fos: 515.5 },
  { id: 'conchiferos', h: ['pulpo', 'caracol'], z: 'est', e: { f: 'dosreis15', r: [550.3, 538.3] }, fos: 534 },
  { id: 'anelidosmoluscos', h: ['conchiferos', 'lombriz'], z: 'est', e: { f: 'dosreis15', r: [595.1, 552.2] }, fos: 534 },
  { id: 'abejashormigas', h: ['abeja', 'hormiga'], z: 'est', e: { f: 'peters17', v: 162, r: [192, 136] } },
  { id: 'pancrustaceos', h: ['abejashormigas', 'cangrejo'], z: 'est', e: { f: 'dosreis15', r: [522.8, 514.0] }, fos: 514 },
  { id: 'mandibulados', h: ['pancrustaceos', 'escolopendra'], z: 'est', e: { f: 'dosreis15', r: [536.1, 523.4] }, fos: 514 },
  { id: 'artropodos', h: ['mandibulados', 'arana'], z: 'est', e: { f: 'dosreis15', r: [560.7, 530.8] }, fos: 514 },
  { id: 'panartropodos', h: ['artropodos', 'tardigrado'], z: 'est', dt: true, e: { f: 'howard22', r: [616, 562] } },
  { id: 'criptovermes', h: ['panartropodos', 'nematodo'], z: 'est', e: { f: 'howard22', r: [620, 571] } },
  { id: 'protostomos', h: ['anelidosmoluscos', 'criptovermes'], z: 'est', e: { f: 'dosreis15', r: [653.1, 578.1] }, fos: 552.85 },
  { id: 'bilaterales', h: ['deuterostomos', 'protostomos'], z: 'est', e: { f: 'dosreis15', r: [688.3, 595.7] }, fos: 552.85 },
  { id: 'cnidarios', h: ['medusa', 'coral'], z: 'est', e: { f: 'dosreis15', r: [641.8, 531.5] }, fos: 529 },
  { id: 'eumetazoos', h: ['bilaterales', 'cnidarios'], z: 'est', e: { f: 'dosreis15', r: [746.2, 625.9] }, fos: 552.85 },
  { id: 'animales', h: ['eumetazoos', 'esponja'], z: 'est', e: { f: 'dosreis15', r: [833.5, 649.8] }, fos: 552.85 },
  /* hongos y amebas */
  { id: 'sacaromicetas', h: ['levadura', 'colmenilla'], z: 'est', e: { f: 'lutzoni18', v: 558 } },
  { id: 'dicarios', h: ['champinon', 'sacaromicetas'], z: 'est', e: { f: 'lutzoni18', v: 649 } },
  { id: 'opistocontos', h: ['animales', 'dicarios'], z: 'est', e: { f: 'betts18', r: [1707, 1125] } },
  { id: 'amorfeos', h: ['opistocontos', 'ameba'], z: 'cota', e: { f: 'betts18', r: [1842, 1125], t: 'cota' } },
  /* plantas y algas */
  { id: 'mesangiospermas', h: ['roble', 'arroz'], z: 'est', e: { f: 'zeng14', r: [191, 154] }, o: [{ f: 'morris18', r: [180.4, 139.5] }] },
  { id: 'acrogimnospermas', h: ['secuoya', 'ginkgo'], z: 'est', e: { f: 'morris18', r: [337.2, 308.4] } },
  { id: 'espermatofitas', h: ['mesangiospermas', 'acrogimnospermas'], z: 'est', e: { f: 'morris18', r: [365.0, 330.9] } },
  { id: 'eufilofitas', h: ['espermatofitas', 'helecho'], z: 'est', e: { f: 'morris18', r: [437.6, 402.2] } },
  { id: 'traqueofitas', h: ['eufilofitas', 'licopodio'], z: 'est', e: { f: 'morris18', r: [450.8, 431.2] } },
  { id: 'embriofitas', h: ['traqueofitas', 'musgo'], z: 'est', e: { f: 'morris18', r: [514.8, 473.5] } },
  { id: 'viridiplantas', h: ['embriofitas', 'lechuga'], z: 'est', e: { f: 'morris18', r: [972.4, 669.9] } },
  { id: 'arqueplastidos', h: ['viridiplantas', 'algaroja'], z: 'deb', dt: true, e: { f: 'strassert21', r: [2137, 1807] }, o: [{ f: 'betts18', r: [1667, 1118] }] },
  { id: 'diaforeticos', h: ['arqueplastidos', 'kelp'], z: 'cota', e: { f: 'strassert21', r: [2386, 1807], t: 'cota' } },
  /* el fondo del árbol */
  { id: 'eucariotas', h: ['amorfeos', 'diaforeticos'], z: 'deb', e: { f: 'strassert21', r: [2386, 1958] }, o: [{ f: 'parfrey11', r: [1954, 1601] }, { f: 'mah23', r: [1930, 1840] }, { f: 'betts18', r: [1842, 1210] }] },
  { id: 'asgardeucariotas', h: ['eucariotas', 'asgard'], z: 'est', e: { f: 'mah23', r: [2670, 2190] } },
  { id: 'arqueucariotas', h: ['asgardeucariotas', 'arquea'], z: 'cota', e: { f: 'mah23', r: [3950, 2190], t: 'cota' } },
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
  ['halcon', 'aguila', 'gorrion'],
  ['hiena', 'perro', 'gato'],
  ['hipopotamo', 'vaca', 'ballena'],
  ['tuatara', 'lagarto', 'serpiente'],
  ['lombriz', 'nematodo', 'arana'],
  ['gorila', 'chimpance', 'humano'],
  ['colmenilla', 'champinon', 'levadura'],
  ['humano', 'anfioxo', 'ascidia'],
  ['licopodio', 'musgo', 'helecho'],
  ['daman', 'raton', 'elefante'],
  ['lechuga', 'kelp', 'roble'],
  ['lamprea', 'tiburon', 'humano'],
  ['coral', 'esponja', 'medusa'],
  ['salamandra', 'lagarto', 'rana'],
  ['escolopendra', 'arana', 'abeja'],
  ['pezpulmonado', 'celacanto', 'rana'],
  ['ginkgo', 'roble', 'secuoya'],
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
