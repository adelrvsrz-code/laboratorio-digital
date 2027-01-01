/* Contenido de «Cuánto hay que apretar»: los datos, cada uno con su fuente, y lo que la exposición elige enseñar. Sin texto:
   los nombres y todo lo que se lee están en gravedad-textos.<idioma>.js, con el mismo id. Las cuentas, en gravedad-fis.js.
   Lo que viene de otras exposiciones no está aquí: se lee de sus archivos al ensamblar (gravedad-partes.js, VECINAS). */

const VISTAS = ['aprieta', 'existe'];

/* ---------- constantes ---------- */
/* G: la constante de gravitación, en m³/(kg·s²) (CODATA 2018 y 2022: 6,67430 × 10⁻¹¹, con un margen de 15 en las dos últimas
   cifras); solo se usa para pasar de gm a kilos, en la densidad. gmSol, gmJup y rSol: los valores nominales de la Unión
   Astronómica Internacional (resolución B3 de 2015; Prša y otros 2016, arXiv:1605.09788, leído su resumen): son convenios
   exactos, y por eso las masas de las estrellas, que se miden en soles, no heredan aquí ningún margen del Sol. al: el año luz,
   en metros (un año juliano de luz: exacto). dia: en segundos. */
const K = { G: 6.6743e-11, gmSol: 1.3271244e20, gmJup: 1.2668653e17, rSol: 6.957e8, al: 9.4607304725808e15, dia: 86400 };

/* ---------- los objetos de verdad ---------- */
/* De menor a mayor masa. clase: qué es (el nombre, en los textos). gm: su constante de gravitación, en m³/s². R: su radio, en
   metros, o null si es un agujero negro, que no tiene suelo. z: el nivel de sus dos datos.
     La Luna, la Tierra, Júpiter y el Sol: su gm es de referencia (la de la Luna, de «Dos mareas al día»; la de la Tierra, de
       «El reloj que adelanta»; las otras dos, nominales) y su tamaño es el que ya enseña «Órdenes de magnitud», entre dos.
     ms: la masa en soles, como la da su fuente; dec, con cuántos decimales, y en, en qué unidad (1, 10⁶ o 10⁹ soles).
     dM y dR: el margen de la masa, en soles, y el del radio, en metros: [hacia abajo, hacia arriba].
     otro: lo que da otro análisis de los mismos datos.
   Sirio B: Bond y otros 2017 (arXiv:1703.10625): 1,018 ± 0,011 soles, por su órbita; 0,008098 ± 0,000046 radios solares.
   PSR J0030+0451: rayos X de su superficie, con NICER. Riley y otros 2019 (arXiv:1912.05702): 1,34 soles (+0,15 y −0,16)
     y 12,71 km (+1,14 y −1,19); Miller y otros 2019 (arXiv:1912.05705): 1,44 soles (+0,15 y −0,14) y 13,02 km (+1,24 y
     −1,06). La masa y el radio salen del mismo ajuste: sus márgenes (del 16 % al 84 % de lo que da) no son independientes.
   PSR J0437−4715: Choudhury y otros 2024 (arXiv:2407.06789): 1,418 ± 0,037 soles (por radio) y 11,36 km (+0,95 y −0,63).
   PSR J0740+6620: Riley y otros 2021 (arXiv:2105.06980): 2,072 soles (+0,067 y −0,066) y 12,39 km (+1,30 y −0,98); Miller
     y otros 2021 (arXiv:2105.06979): 13,7 km (+2,6 y −1,5), con 2,08 soles. La masa sale sobre todo del retraso de sus
     pulsos: 2,08 ± 0,07 soles (Fonseca y otros 2021, arXiv:2104.00880).
   Cygnus X-1: Miller-Jones y otros 2021 (arXiv:2102.09091): 21,2 ± 2,2 soles.
   Sagitario A*: GRAVITY 2022 (arXiv:2112.07478): 4,297 millones de soles, con un margen de 0,012 millones (el resumen dice
     4,30 millones con un 0,25 %). «Órdenes de magnitud» usa otra medida, 4,0 millones, y su ficha lo dice.
   M87*: Event Horizon Telescope 2019 (arXiv:1906.11238): 6 500 ± 700 millones de soles.
   De todos se ha leído el resumen de su artículo en arXiv, que trae estas cifras (1 de enero de 2027). */
const OBJETOS = [
  { id: 'luna', clase: 'cuerpo', gm: VECINAS.luna.gm, R: VECINAS.tam.luna / 2, z: 'ref' },
  { id: 'tierra', clase: 'cuerpo', gm: VECINAS.tierra.gm, R: VECINAS.tam.tierra / 2, z: 'ref' },
  { id: 'jupiter', clase: 'cuerpo', gm: K.gmJup, R: VECINAS.tam.jupiter / 2, z: 'ref' },
  { id: 'sol', clase: 'estrella', gm: K.gmSol, R: VECINAS.tam.sol / 2, z: 'ref' },
  { id: 'siriob', clase: 'enana', ms: 1.018, dec: 3, en: 1, dM: [0.011, 0.011], R: 0.008098 * K.rSol, dR: [0.000046 * K.rSol, 0.000046 * K.rSol], z: 'med' },
  { id: 'j0030', clase: 'neutrones', ms: 1.34, dec: 2, en: 1, dM: [0.16, 0.15], R: 12710, dR: [1190, 1140], otro: { ms: 1.44, R: 13020, dR: [1060, 1240] }, z: 'med' },
  { id: 'j0437', clase: 'neutrones', ms: 1.418, dec: 3, en: 1, dM: [0.037, 0.037], R: 11360, dR: [630, 950], z: 'med' },
  { id: 'j0740', clase: 'neutrones', ms: 2.072, dec: 3, en: 1, dM: [0.066, 0.067], R: 12390, dR: [980, 1300], otro: { ms: 2.08, R: 13700, dR: [1500, 2600] }, z: 'med' },
  { id: 'cygx1', clase: 'agujero', ms: 21.2, dec: 1, en: 1, dM: [2.2, 2.2], R: null, z: 'med' },
  { id: 'sgra', clase: 'agujero', ms: 4.297e6, dec: 3, en: 1e6, dM: [0.012e6, 0.012e6], R: null, z: 'med' },
  { id: 'm87', clase: 'agujero', ms: 6.5e9, dec: 1, en: 1e9, dM: [0.7e9, 0.7e9], R: null, z: 'med' },
];
for (const o of OBJETOS) { if (o.ms) o.gm = o.ms * K.gmSol; if (o.otro) o.otro.gm = o.otro.ms * K.gmSol; }

/* ---------- los dos mandos ---------- */
/* La masa: de lm0 a lm1 (el logaritmo de la masa en soles), de dm en dm; cada objeto de verdad tiene su casilla, con su
   valor justo, en el sitio de la más cercana. El tamaño: su primera casilla es «Dentro»; las demás dicen cuántas veces el
   horizonte mide la bola, q, repartidas por igual en el logaritmo de q − 1, de u0 a u1 y de du en du: así el mando llega al
   horizonte con cualquier masa y tiene el mismo detalle lejos que al lado de él; y con la masa más pequeña aún cabe en él
   el ancho de la escena de partida. tope: el ancho mayor que da, en metros,
   un año luz: con las masas mayores se queda sin las últimas casillas, que llegarían a cientos de millones de años luz,
   donde ya no hay bola que valga ni palabra para lo poco que estira allí la marea. */
const MANDOS = { lm0: -7.5, lm1: 10, dm: .05, u0: -3, u1: 11, du: .05, tope: K.al };
/* Las casillas del tamaño que dan un valor justo en el sitio de la más cercana: 1,5 veces el horizonte, donde la luz puede
   dar vueltas, y 9/8, por debajo del cual no se sostiene ninguna bola de fluido (Buchdahl, 1959). La tercera es el tamaño de
   verdad del objeto, si la masa es la de uno. */
const PARADAS = { foton: 1.5, limite: 1.125 };
/* Hasta dónde se puede apretar la materia, en veces su horizonte, según lo que se le pida:
     fluido     7/6: un fluido cuya presión no pasa de su densidad de energía (Heinzle 2007, arXiv:0708.3352; leído su resumen)
     dominante  49/48: cualquier materia en equilibrio con presiones no negativas que cumpla la condición de energía
                dominante (Andréasson 2008, arXiv:gr-qc/0702137; leído su resumen)
     causal     unas 1,5: las estrellas de neutrones, si el sonido no va en ellas más deprisa que la luz (Lattimer y Prakash
                2004, arXiv:astro-ph/0405262; leído) */
const LIMITES = { fluido: 7 / 6, dominante: 49 / 48, causal: 1.5 };

/* ---------- con qué se compara ---------- */
/* Densidades, en kg/m³, para decir a qué se parece la densidad media: el aire al nivel del mar (la atmósfera de referencia de
   1976, la de base-atm.js), el agua y un núcleo atómico: 0,16 nucleones por fm³ (Lattimer y Prakash 2004), que con la masa
   de un neutrón son unos 2,7 × 10¹⁷. Las de la Tierra y de Sirio B las calcula la página con sus datos. */
const DENSIDADES = { aire: 1.225, agua: 1000, nucleo: 2.7e17 };
/* «De lejos»: a qué distancia se dice lo que tira cada masa, según cuántos soles sea: hasta una centésima, a la distancia
   de la Luna; hasta mil, a la de la Tierra al Sol; hasta diez millones, a un día luz, y desde ahí, a un año luz */
const LEJOS = [[0.01, 'luna', VECINAS.luna.d], [1e3, 'ua', VECINAS.ua], [1e7, 'dia', 299792458 * K.dia], [Infinity, 'ano', K.al]];
/* La persona de la marea, tan alta como «Ser humano» en «Órdenes de magnitud», y la pelota, lanzada a 10 m/s (36 km/h) */
const PERSONA = { alto: VECINAS.tam.humano, pelota: 10 };
/* Lo que está medido en un objeto, además de calculado:
     sol     la desviación de la luz que pasa junto al Sol: el parámetro que vale 1 en relatividad general mide 0,9998 ±
             0,0003 (Fomalont y otros 2009, arXiv:0904.3992; leído su resumen)
     siriob  el enrojecimiento de su luz: 80,42 ± 4,83 km/s (Barstow y otros 2005, como lo cita Bond y otros 2017) */
const MEDIDAS = { sol: { gamma: 0.9998, margen: 0.0003 }, siriob: { rojo: 80.42, margen: 4.83 } };

/* ---------- lo que se enseña ---------- */
/* Las lecturas, por orden de preferencia: las primeras son las que se escriben junto al dibujo donde no caben todas. z: su
   nivel cuando es una cuenta. fuera y dentro: cuáles hay con suelo y cuáles sin él */
const LECTURAS = [
  { id: 'luz', z: 'calc', fuera: true, dentro: true },
  { id: 'peso', z: 'calc', fuera: true },
  { id: 'irse', z: 'calc', fuera: true },
  { id: 'centro', z: 'calc', dentro: true },
  { id: 'reloj', z: 'calc', fuera: true },
  { id: 'roza', z: 'calc', fuera: true },
  { id: 'marea', z: 'calc', fuera: true, dentro: true },
  { id: 'densidad', z: 'conv', fuera: true, dentro: true },
  { id: 'horizonte', z: 'calc', fuera: true, dentro: true },
  { id: 'lejos', z: 'calc', fuera: true, dentro: true },
];
/* El plano de la sala 2: de qué masa a qué masa (el logaritmo de la masa en soles) y de qué ancho a qué ancho (el del ancho
   en metros); las dos densidades que se dibujan, y la lupa de las estrellas de neutrones: de cuántos soles a cuántos y de
   cuántos kilómetros de radio a cuántos */
const MAPA = { x0: -10.6, x1: 10.6, y0: -4.6, y1: 16.4, densidades: ['agua', 'nucleo'] };
const LUPA = { m0: .9, m1: 2.7, r0: 2, r1: 17 };
/* El dibujo de la sala 1: n, los rayos de la linterna por cada lado; bola, lo que mide el radio de la bola respecto al lado
   menor del hueco; junto y tope, cuántas veces menor y cuántas veces mayor que la bola puede ser lo que se pone a su lado */
const DIBUJO = { n: 10, bola: .16, junto: 40, tope: 2 };

/* ---------- la escena de partida ---------- */
/* La bola, que vale en las dos salas: m, de qué es su masa, y t, su tamaño: «real», el de verdad. En la sala 2: o, el objeto
   elegido. */
const INICIAL = { m: 'tierra', t: 'real', o: 'tierra' };

/* Niveles de certeza (los nombres, en los textos):
     mat   exacto: por definición o sin aproximaciones     med   medida, leída en su artículo
     ref   dato de referencia                              calc  cálculo: sale de una fórmula y de los datos de al lado
     mod   modelo: un supuesto de esta página              conv  convenio */
const CERTEZAS = ['mat', 'med', 'ref', 'calc', 'mod', 'conv'];

/* «Fuera de la pantalla». cifras: las que dice el texto de cada nota, en cualquier idioma, por su orden y contando las que
   van con letra («las dos cuentas», «Dos mareas al día»); gravedad-check.js recalcula las que salen de la cuenta y exige
   que el texto diga estas y solo estas. */
const NOTAS = [
  { id: 'modelo', z: 'mod', cifras: [] },
  { id: 'ancho', z: 'conv', cifras: [] },
  { id: 'peso', z: 'calc', cifras: [9.82, 36] },
  { id: 'newton', z: 'calc', cifras: [1400e6, 2, 41, 2] },
  { id: 'linterna', z: 'calc', cifras: [10, 10, 100, 1.5, 1966] },
  { id: 'roza', z: 'med', cifras: [1.75, 1919, 1, 0.9998, 0.0003, 2009, 1959] },
  { id: 'reloj', z: 'calc', cifras: [60.1, 60.2] },
  { id: 'sirio', z: 'med', cifras: [80, 80.42, 4.83, 2005] },
  { id: 'marea', z: 'calc', cifras: [1.7, 2] },
  { id: 'densidad', z: 'conv', cifras: [] },
  { id: 'limite', z: 'mat', cifras: [9, 8, 1959, 7, 6, 49, 48, 1.02, 1.5] },
  { id: 'neutrones', z: 'med', cifras: [1, 2, 2, 1, 2, 2] },
  { id: 'agujeros', z: 'med', cifras: [2] },
  { id: 'dentro', z: 'calc', cifras: [] },
  { id: 'lejos', z: 'calc', cifras: [] },
  { id: 'vecinos', z: 'ref', cifras: [] },
];

/* Recorrido guiado. Cada parada fija una vista y todo lo suyo, para que dé lo mismo llegar hacia delante que hacia atrás:
   m, la masa; t o a, el tamaño (una casilla con nombre, o el ancho en metros), y o, el objeto de la sala 2. */
const RECORRIDO = [
  { id: 'tierra', vista: 'aprieta', m: 'tierra', t: 'real', o: 'tierra' },
  { id: 'marte', vista: 'aprieta', m: 'tierra', a: VECINAS.tam.marte, o: 'tierra' },
  { id: 'bennu', vista: 'aprieta', m: 'tierra', a: 500, o: 'tierra' },
  { id: 'moneda', vista: 'aprieta', m: 'tierra', a: 0.0355, o: 'tierra' },
  { id: 'foton', vista: 'aprieta', m: 'tierra', t: 'foton', o: 'tierra' },
  { id: 'limite', vista: 'aprieta', m: 'tierra', t: 'limite', o: 'tierra' },
  { id: 'dentro', vista: 'aprieta', m: 'tierra', t: 'dentro', o: 'tierra' },
  { id: 'm87', vista: 'aprieta', m: 'm87', t: 'real', o: 'tierra' },
  { id: 'existe', vista: 'existe', m: 'tierra', t: 'real', o: 'j0740' },
];
