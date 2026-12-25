/* Contenido de «El espectro»: bandas, atmósfera, catálogo y recorrido. Sin texto: los nombres y las descripciones
   están en espectro-textos.<idioma>.js, por id. Los ids de las fichas son los del enlace profundo y no se traducen.
   Las frecuencias se escriben en la unidad natural de cada zona con los conversores de FIS. */
const { m: _m, cm: _cm, mm: _mm, um: _um, nm: _nm, eV: _eV, keV: _keV, MeV: _MeV, GeV: _GeV, TeV: _TeV, PeV: _PeV, wien: _wien } = FIS;

/* Bandas, de menor a mayor frecuencia. `hasta` es la frontera superior en hercios.
   Las fronteras son un convenio: cambian según el campo y la fuente. */
const BANDS = [
  { id: 'radio', col: '#5fb3ff', hasta: _m(1) },
  { id: 'micro', col: '#5ee0ff', hasta: _mm(1) },
  { id: 'ir', col: '#ff9a6a', hasta: _nm(750) },
  { id: 'vis', col: '#ffd166', hasta: _nm(380) },
  { id: 'uv', col: '#b794f6', hasta: _nm(10) },
  { id: 'x', col: '#f58ef5', hasta: _nm(0.01) },
  { id: 'gamma', col: '#7ee8a2', hasta: Infinity },
];

/* Atmósfera. `perfil`: pares [longitud de onda en metros, altitud en km] a la que se
   queda la radiación que llega del espacio en vertical: donde lo que queda por encima
   suma una profundidad óptica de 1 (el haz se ha reducido a 1/e). 0 = alcanza el suelo.
   Se interpola en el logaritmo de la longitud de onda. No todo el perfil vale lo mismo:
   - CALCULADO (rayos X y gamma, hasta 1,24 nm): sale de espectro-atm-gen.js, con los
     coeficientes de atenuación del aire del NIST y la U.S. Standard Atmosphere 1976.
     espectro-check.js lo vuelve a calcular y compara.
   - ESTIMADO (de 1,24 nm a 310 nm): compuesto a partir de secciones eficaces típicas
     del nitrógeno, el oxígeno y el ozono y de sus columnas en una atmósfera media.
     Reproduce la curva clásica de «altitud de profundidad óptica unidad», con ±10 km.
   - ESQUEMA (infrarrojo, milimétricas y radio): sitúa las ventanas y las bandas opacas,
     pero la altitud es orientativa. Depende de la humedad y, sobre todo, de con cuánta
     resolución se mire: entre línea y línea de una banda el aire es mucho más claro.
   - La radio larga se lleva al techo: la ionosfera la refleja, más arriba cuanto menor
     es la frecuencia, y el corte real oscila entre unos 3 y 15 MHz. */
const ATMOS = {
  techo: 500,
  perfil: [
    /* calculado */
    [1e-22, 21], [1.24e-15, 21], [1.24e-14, 20], [6.2e-14, 20], [1.24e-13, 21], [2.48e-13, 23], [6.2e-13, 26], [1.24e-12, 28],
    [2.48e-12, 30], [6.2e-12, 33], [1.24e-11, 34], [2.48e-11, 36], [4.13e-11, 40], [6.2e-11, 46], [1e-10, 57], [1.55e-10, 66],
    [2.48e-10, 75], [4.13e-10, 83], [6.2e-10, 90], [1.24e-9, 101],
    /* estimado: rayos X blandos y ultravioleta extremo (ionización de N₂, O₂ y O) */
    [2.5e-9, 106], [5e-9, 110], [1e-8, 118], [2e-8, 145], [3e-8, 160], [6e-8, 180], [9e-8, 135], [1e-7, 112], [1.1e-7, 105],
    /* estimado: oxígeno molecular, con la rendija de Lyman-alfa */
    [1.2e-7, 92], [1.216e-7, 76], [1.23e-7, 92], [1.3e-7, 100], [1.35e-7, 113], [1.45e-7, 115], [1.6e-7, 109], [1.7e-7, 101],
    [1.75e-7, 90], [1.8e-7, 80], [1.9e-7, 50], [2e-7, 30],
    /* estimado: ozono */
    [2.1e-7, 32], [2.2e-7, 36], [2.3e-7, 41], [2.55e-7, 45], [2.8e-7, 40], [2.9e-7, 35], [3e-7, 26], [3.05e-7, 21], [3.1e-7, 0],
    /* esquema: infrarrojo cercano y medio */
    [1.3e-6, 0], [1.38e-6, 7], [1.46e-6, 0], [1.78e-6, 0], [1.87e-6, 7], [1.98e-6, 0], [2.45e-6, 0], [2.7e-6, 10], [3e-6, 2], [3.4e-6, 0],
    [4.15e-6, 0], [4.3e-6, 30], [4.5e-6, 0], [5e-6, 0], [5.6e-6, 5], [6.3e-6, 10], [7.4e-6, 4], [8e-6, 0],
    [1.33e-5, 0], [1.4e-5, 10], [1.5e-5, 30], [1.6e-5, 12], [1.75e-5, 7], [2e-5, 5], [3e-5, 9],
    /* esquema: infrarrojo lejano y submilimétricas */
    [5e-5, 10], [2e-4, 10], [3e-4, 8], [3.5e-4, 5], [4e-4, 7], [4.5e-4, 5], [6e-4, 6], [8.5e-4, 2], [1.1e-3, 1], [1.3e-3, 0],
    /* esquema: líneas del agua (183 GHz) y del oxígeno (119 y 60 GHz) */
    [1.5e-3, 0], [1.64e-3, 6], [1.8e-3, 0], [2.45e-3, 0], [2.52e-3, 4], [2.6e-3, 0], [4.3e-3, 0], [4.7e-3, 8], [5e-3, 15], [5.3e-3, 8], [5.8e-3, 0],
    /* esquema: ionosfera */
    [12, 0], [20, 150], [30, 300], [100, 450], [1e3, 500], [1e9, 500],
  ],
  /* Qué la detiene, por tramos de longitud de onda (m). `fin`: 'abs' absorbida, 'suelo' pasa, 'rebote' reflejada.
     `id`: su nombre y su explicación, en T.causas. */
  causas: [
    { hasta: 6e-14, fin: 'abs', id: 'pares' },
    { hasta: 2.5e-11, fin: 'abs', id: 'compton' },
    { hasta: 1.24e-9, fin: 'abs', id: 'fotoelectrico' },
    { hasta: 1.03e-7, fin: 'abs', id: 'termosfera' },
    { hasta: 2.05e-7, fin: 'abs', id: 'oxigeno' },
    { hasta: 3.1e-7, fin: 'abs', id: 'ozono' },
    { hasta: 1.3e-6, fin: 'suelo', id: 'optica' },
    { hasta: 8e-6, fin: 'abs', id: 'agua-co2' },
    { hasta: 1.33e-5, fin: 'suelo', id: 'ventana-ir' },
    { hasta: 1.9e-5, fin: 'abs', id: 'co2' },
    { hasta: 1.2e-3, fin: 'abs', id: 'agua' },
    { hasta: 7e-3, fin: 'abs', id: 'o2-agua' },
    { hasta: 12, fin: 'suelo', id: 'radio' },
    { hasta: Infinity, fin: 'rebote', id: 'ionosfera' },
  ],
  /* Altitudes de referencia que se rotulan en el eje vertical: [km, id del nombre en T.marcas o '']. */
  marcas: [[5, ''], [15, ''], [50, ''], [100, 'karman'], [200, ''], [400, 'iss']],
};

const CATS = {
  com: { col: '#5fb3ff' },
  cot: { col: '#ffd166' },
  nat: { col: '#ff9a6a' },
  med: { col: '#f58ef5' },
  obs: { col: '#5ee0ff' },
};

/* Niveles de certeza de una cifra; su nombre y lo que significan, en T.cert. */
const CERT = ['ref', 'conv', 'est', 'rec'];

/* Catálogo. f: frecuencia en Hz o intervalo [mín, máx]. c: categoría. z: certeza.
   p: prioridad del rótulo (1 se ve antes). sig: cifras significativas al mostrar.
   pm: el margen que su fuente da con la cifra, en la misma magnitud que f («3,73 ± 0,41 PeV»); la ficha lo
   escribe junto a la energía, que es lo que se midió.
   Observatorios: alt = altitud en km o 'esp' (en el espacio); g = dibujo. */
const ITEMS = [
  /* radio */
  { id: 'schumann', f: 7.83, c: 'nat', z: 'est', p: 1 },
  { id: 'red-electrica', f: 50, c: 'cot', z: 'ref', p: 2 },
  { id: 'submarinos', f: 76, c: 'com', z: 'ref', p: 2 },
  { id: 'hora-dcf77', f: 77.5e3, c: 'com', z: 'ref', p: 2 },
  { id: 'onda-media', f: [526.5e3, 1606.5e3], sig: 5, c: 'com', z: 'conv', p: 1 },
  { id: 'onda-corta', f: [3e6, 30e6], c: 'com', z: 'conv', p: 2 },
  { id: 'corte-ionosfera', f: 1e7, c: 'nat', z: 'est', p: 1 },
  { id: 'radio-fm', f: [87.5e6, 108e6], c: 'com', z: 'conv', p: 1 },
  /* microondas */
  { id: 'tdt', f: [470e6, 694e6], c: 'com', z: 'conv', p: 2 },
  { id: 'movil', f: [694e6, 3.8e9], c: 'com', z: 'conv', p: 1 },
  { id: 'hidrogeno-21', f: 1420.405751768e6, sig: 7, c: 'nat', z: 'ref', p: 1 },
  { id: 'gps', f: 1575.42e6, sig: 6, c: 'com', z: 'ref', p: 1 },
  { id: 'wifi', f: [2.4e9, 2.4835e9], sig: 5, c: 'cot', z: 'conv', p: 2 },
  { id: 'horno', f: 2.45e9, c: 'cot', z: 'ref', p: 1 },
  { id: 'radar-lluvia', f: 5.6e9, c: 'cot', z: 'ref', p: 3 },
  { id: 'voyager', f: 8.4e9, c: 'com', z: 'est', p: 2 },
  { id: 'tv-satelite', f: [10.7e9, 12.75e9], sig: 4, c: 'com', z: 'conv', p: 2 },
  { id: 'escaner', f: [24e9, 30e9], c: 'cot', z: 'est', p: 3 },
  { id: 'oxigeno-60', f: 60e9, c: 'nat', z: 'est', p: 2 },
  { id: 'radar-coche', f: [76e9, 81e9], c: 'cot', z: 'conv', p: 3 },
  { id: 'fondo-cosmico', f: 160.2e9, sig: 4, c: 'nat', z: 'ref', p: 1 },
  /* infrarrojo */
  { id: 'terahercios', f: [0.3e12, 3e12], c: 'cot', z: 'conv', p: 2 },
  { id: 'co2', f: _um(15), c: 'nat', z: 'ref', p: 1 },
  { id: 'cuerpo', f: _m(_wien(310)), c: 'nat', z: 'est', p: 1 },
  { id: 'fibra', f: _nm(1550), c: 'com', z: 'ref', p: 1 },
  { id: 'mando', f: _nm(940), c: 'cot', z: 'est', p: 2 },
  /* visible */
  { id: 'h-alfa', f: _nm(656.28), sig: 4, c: 'nat', z: 'ref', p: 2 },
  { id: 'sodio', f: _nm(589.3), sig: 4, c: 'cot', z: 'ref', p: 2 },
  { id: 'ojo', f: 540e12, c: 'nat', z: 'ref', p: 1 },
  { id: 'sol', f: _m(_wien(5772)), c: 'nat', z: 'est', p: 1 },
  { id: 'led-azul', f: _nm(450), c: 'cot', z: 'est', p: 2 },
  /* ultravioleta */
  { id: 'uvb', f: [_nm(315), _nm(280)], c: 'nat', z: 'conv', p: 1 },
  { id: 'germicida', f: _nm(253.7), sig: 4, c: 'med', z: 'ref', p: 2 },
  { id: 'lyman-alfa', f: _nm(121.567), sig: 5, c: 'nat', z: 'ref', p: 2 },
  { id: 'ionizante', f: _eV(13.6), c: 'nat', z: 'ref', p: 1 },
  { id: 'litografia', f: _nm(13.5), c: 'cot', z: 'ref', p: 1 },
  /* rayos X y gamma */
  { id: 'cristalografia', f: _keV(8.05), c: 'med', z: 'ref', p: 2 },
  { id: 'radiografia', f: [_keV(20), _keV(150)], c: 'med', z: 'est', p: 1 },
  { id: 'tecnecio', f: _keV(140.5), sig: 4, c: 'med', z: 'ref', p: 2 },
  { id: 'aniquilacion', f: _keV(511), c: 'med', z: 'ref', p: 1 },
  { id: 'cobalto', f: [_MeV(1.1732), _MeV(1.3325)], sig: 4, c: 'med', z: 'ref', p: 2 },
  /* observatorios */
  { id: 'yebes', f: [2e9, 90e9], c: 'obs', z: 'ref', p: 2, alt: 0.98, g: 'dish' },
  { id: 'planck', f: [30e9, 857e9], c: 'obs', z: 'ref', p: 2, alt: 'esp', g: 'sat' },
  { id: 'alma', f: [35e9, 950e9], c: 'obs', z: 'ref', p: 1, alt: 5, g: 'dish' },
  { id: 'sofia', f: [_um(612), _um(4.5)], c: 'obs', z: 'ref', p: 1, alt: 13, g: 'plane' },
  { id: 'webb', f: [_um(28.3), _um(0.6)], c: 'obs', z: 'ref', p: 1, alt: 'esp', g: 'sat' },
  { id: 'gtc', f: [_um(2.5), _nm(360)], c: 'obs', z: 'ref', p: 1, alt: 2.267, g: 'dome' },
  { id: 'hubble', f: [_um(1.7), _nm(115)], c: 'obs', z: 'ref', p: 1, alt: 'esp', g: 'sat' },
  { id: 'chandra', f: [_keV(0.1), _keV(10)], c: 'obs', z: 'ref', p: 1, alt: 'esp', g: 'sat' },
  { id: 'globo', f: [_keV(30), _MeV(10)], c: 'obs', z: 'est', p: 2, alt: 40, g: 'balloon' },
  { id: 'fermi', f: [_MeV(20), _GeV(300)], c: 'obs', z: 'ref', p: 1, alt: 'esp', g: 'sat' },
  { id: 'magic', f: [_GeV(30), _TeV(100)], c: 'obs', z: 'ref', p: 1, alt: 2.2, g: 'dish' },
  { id: 'lhaaso', f: _PeV(3.73), pm: _PeV(0.41), c: 'obs', z: 'rec', p: 1, alt: 4.41, g: 'array' },
];

/* Con qué comparar la longitud de onda: [metros, id del nombre en T.tallas], de mayor a menor. Valores
   redondeados; la aplicación escribe «≈ X», «X × n» o «X ÷ n». */
const SIZES = [
  [3.844e8, 'luna-dist'], [4.0075e7, 'tierra-vuelta'], [1.2742e7, 'tierra'], [3.474e6, 'luna'],
  [1e6, 'peninsula'], [3e5, 'madrid-valencia'], [1e5, 'mallorca'], [4.2195e4, 'maraton'], [1.1e4, 'vuelo'],
  [3.5e3, 'pista'], [828, 'burj'], [330, 'eiffel'], [105, 'campo'], [25, 'ballena'],
  [12, 'autobus'], [4.5, 'coche'], [1.7, 'persona'], [1, 'guitarra'], [0.297, 'a4'], [0.07, 'dedo'], [0.02325, 'euro'],
  [0.01, 'una'], [4e-3, 'hormiga'], [1.5e-3, 'alfiler'], [3e-4, 'sal'], [8e-5, 'cabello'],
  [3e-5, 'polen'], [7.5e-6, 'globulo'], [2e-6, 'bacteria'], [7.4e-7, 'dvd'], [1e-7, 'coronavirus'],
  [3e-8, 'polio'], [7e-9, 'membrana'], [2e-9, 'adn'], [2.8e-10, 'agua'],
  [1.06e-10, 'hidrogeno'], [1.5e-14, 'uranio'], [1.7e-15, 'proton'],
];

/* Recorrido guiado: fichas que se visitan en orden. */
const TOUR = ['schumann', 'corte-ionosfera', 'radio-fm', 'horno', 'fondo-cosmico', 'sofia', 'cuerpo', 'fibra', 'sol', 'uvb', 'litografia', 'radiografia', 'aniquilacion', 'magic', 'lhaaso'];
