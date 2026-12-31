/* Contenido de «Sin moverte del sofá»: los datos, cada uno con su fuente, y lo que la exposición elige enseñar. Sin texto: los
   nombres y todo lo que se lee están en sofa-textos.<idioma>.js, con el mismo id. Las cuentas, en sofa-fis.js.
   Los lugares no están aquí: son los de «La misma Luna», leídos al ensamblar (sofa-partes.js, VECINAS.lugares), más los
   dos de LUGARES_MAS. */

const VISTAS = ['flechas', 'noto'];

/* ---------- la Tierra ---------- */
/* El elipsoide WGS 84, de la agencia que lo mantiene (NGA; leído en su hoja de parámetros el 30-12-2026): a, el radio en
   el ecuador, en metros; f, el achatamiento; w, la velocidad angular, en radianes por segundo. ge y gp, la gravedad normal
   en el ecuador y en los polos, en m/s², son constantes derivadas del mismo elipsoide que no se han leído en su documento:
   redondeadas dan los 9,780 y 9,832 de la hoja de datos de la Tierra de la NASA (leída, puesta al día el 15-11-2024), y la
   comprobación lo exige. */
const TIERRA = { a: 6378137, f: 1 / 298.257223563, w: 7292115e-11, ge: 9.7803253359, gp: 9.8321849378, nasa: { ge: 9.780, gp: 9.832, radio: 6378.137, vuelta: 23.9345 } };

/* ---------- la órbita ---------- */
/* Elementos medios del centro de masas de la Tierra y la Luna, referidos a la eclíptica y al equinoccio de 2000 (los de
   Standish para 1800-2050, tecleados y cotejados aquí con las efemérides de astropy: sofa-check.js lleva sus valores): a, en
   unidades astronómicas; e, L y peri, con lo que cambian por siglo. gm: la constante del Sol, en m³/s². ecl: la oblicuidad
   de la eclíptica en 2000, en grados. ano0: los días que van del mediodía del 1 de enero de 2000 al del 1 de enero del año
   de la cuenta, y ano, ese año: un día del mando es ese día de 2027, que no es bisiesto. En otro año, la Tierra pasa por
   el mismo sitio hasta tres cuartos de día antes o después: la cifra del fondo cambia en menos de 0,4 km/s.
   nasa: lo que da la hoja de datos de la Tierra de la NASA, en km/s: la media, la mayor y la menor. */
const ORBITA = { a: 1.00000261, e: [0.01671123, -0.00004392], L: [100.46457166, 35999.37244981], peri: [102.93768193, 0.32327364], gm: 1.32712440018e20, ecl: 23.4392911,
  ano: 2027, ano0: 9862, nasa: { media: 29.78, max: 30.29, min: 29.29 } };
/* la velocidad de la luz, en km/s (exacta, por definición), y el año juliano, en segundos */
const C = 299792.458, ANO = 31557600;
/* Del ecuador celeste a la galaxia: la matriz del sistema de coordenadas galácticas, que es un convenio (la de ICRS,
   como la da astropy 6; sofa-check.js la coteja con la suya, tecleada). Filas: hacia el centro, hacia donde gira la
   galaxia y hacia su polo norte */
const GALACTICA = [[-0.0548756577126, -0.8734370519556, -0.4838350736167], [0.4941094371927, -0.4448297212233, 0.7469821839867], [-0.8676661375597, -0.198076337273, 0.4559838136873]];

/* ---------- las flechas grandes ---------- */
/* fondo: la velocidad del Sol respecto al fondo de microondas, de su dipolo: km/s, longitud y latitud galácticas, en grados,
   cada una con su margen (Planck 2018 I, arXiv:1807.06205, tabla 3; leído). beta: esa velocidad entre la de la luz, que es
   lo que el cielo se ve más caliente hacia delante.
   sol: la del Sol respecto al centro de la galaxia, en km/s: [U, V, W], hacia el centro, hacia donde gira la galaxia y hacia
   su polo norte. V es el giro entero del Sol, 247 ± 4 (Reid y otros 2019, arXiv:1910.03357, ajuste A5, con 147 regiones de
   formación de estrellas; leído). U y W son los del Sol respecto a sus vecinas (Schönrich, Binney y Dehnen 2010,
   arXiv:0912.3693: 11,1 y 7,25; leído su resumen), que son también los que Reid pone de partida (11,1 ± 1,2 y 7,2 ± 1,1).
   margen: el de V, que es el que se enseña con la flecha.
   De las dos sale, restando, la de la galaxia respecto al fondo: 562 ± 4. La tabla de Planck da 565 ± 5, con otro giro del
   Sol (239 ± 5 más 17,9 ± 2,0: McMillan 2011 y Schönrich 2010); con sus datos, esta misma cuenta da 565,5. */
const GRANDES = { fondo: [369.82, 264.021, 48.253], fondoMargen: [0.11, 0.011, 0.005], beta: [1.23357e-3, 0.00036e-3], sol: [11.1, 247, 7.25], margen: 4,
  planck: { v: 565, margen: 5, l: 265.76, b: 28.38, sol: [[17.9, 48, 23], [239, 90, 0]] } };
/* Cómo se sabe la del Sol, además: el centro de la galaxia parece moverse 6,411 ± 0,008 milésimas de segundo de arco al año
   (Reid y Brunthaler 2020, arXiv:2001.04386; leído: 18 años de medidas), que a la distancia de Reid 2019, 8,15 ± 0,15 kpc,
   son 247,7 km/s. regiones: las del ajuste de Reid 2019; kms: lo que da un milisegundo de arco al año a un kiloparsec, en
   km/s (4,74047, la unidad astronómica entre el año juliano, en km/s) */
const CENTRO = { mov: 6.411, movMargen: 0.008, anos: 18, r0: 8.15, r0Margen: 0.15, regiones: 147, kms: 4.74047, da: 247.69 };
/* Lo que está en debate: si todo el dipolo es movimiento. Contando cuásares, sale un dipolo de más del doble de lo que
   daría esa velocidad (Secrest y otros 2021, arXiv:2009.14826; leído su resumen): 1,36 millones de cuásares, 4,9 sigmas */
const DEBATE = { cuasares: 1.36e6, sigmas: 4.9, ano: 2021, veces: 2 };
/* Y lo que queda más allá: el Grupo Local respecto al fondo, de la misma tabla de Planck (con el movimiento del Sol en él
   de Diaz y otros 2014, que no se ha leído) */
const GRUPO = { v: 620, margen: 15 };

/* ---------- lo que se nota ---------- */
/* La aceleración del Sistema Solar hacia el centro de la galaxia, medida por Gaia en el movimiento aparente de 1,2 millones
   de cuásares (Klioner y otros 2021, arXiv:2012.02036; leído): 7,33 ± 0,51 km/s cada millón de años, que son
   (2,32 ± 0,16) × 10⁻¹⁰ m/s². El margen es el del azar. */
const GAIA = { a: 7.33, margen: 0.51, cuasares: 1215942, ms2: 2.32e-10 };
/* Las vueltas del mando de la sala 2, en minutos: lo que tarda la Tierra en dar una. La primera es la de verdad (la calcula
   la página, de TIERRA.w: 23 h 56 min) y la última, la que deja sin peso en el ecuador (también la calcula: 1 h 24 min).
   Las demás son redondas. */
const VUELTAS = [null, 1200, 960, 720, 600, 480, 360, 300, 240, 180, 150, 120, 105, 90, null];

/* ---------- las referencias ---------- */
/* Respecto a qué se mide, de la más cercana a la más lejana. z: el nivel de certeza de la velocidad que da (los nombres,
   en los textos): la del suelo es cero por definición; las demás salen de una cuenta. tinte: el color de la flecha que
   añade. flecha: el nivel de la flecha que añade, sola */
const REFS = [
  { id: 'suelo', z: 'mat' },
  { id: 'eje', z: 'calc', flecha: 'giro', zf: 'calc', tinte: '#7ee8a2' },
  { id: 'sol', z: 'calc', flecha: 'orbita', zf: 'calc', tinte: '#5ee0ff' },
  { id: 'galaxia', z: 'calc', flecha: 'sol', zf: 'med', tinte: '#ffd166' },
  { id: 'fondo', z: 'calc', flecha: 'galaxia', zf: 'calc', tinte: '#ff9a6a' },
];
/* Los dos lugares que se añaden a los de «La misma Luna»: donde más se gira y donde nada */
const LUGARES_MAS = [{ id: 'ecuador', lat: 0 }, { id: 'polo', lat: 90 }];
/* Lo que se compara con el peso en la sala 2, de más a menos. z: su nivel */
const TIRONES = [
  { id: 'giro', z: 'calc', tinte: '#7ee8a2' },
  { id: 'orbita', z: 'calc', tinte: '#5ee0ff' },
  { id: 'marea', z: 'calc', tinte: '#b794f6' },
  { id: 'galaxia', z: 'med', tinte: '#ffd166' },
];
/* la regla de la sala 2: de una parte de cada 10^desde a todo el peso, con una marca cada mil veces */
const REGLA = { desde: 12, cada: 3 };
/* el dibujo de la sala 1: una flecha de menos de `chica` píxeles se enseña con la lupa, que la lleva a `lupa` píxeles; y
   una de menos de `nada` no se dibuja ni en ella */
const DIBUJO = { chica: 26, lupa: 58, nada: 3, tu: '#ffffff' };

/* ---------- la escena de partida ---------- */
/* Sala 1: r, respecto a qué; el día es el de hoy y no va aquí. Sala 2: v, la casilla de la vuelta (la de verdad). En las
   dos, lugar. */
const INICIAL = { r: 'fondo', lugar: 'madrid', v: 0 };

/* Niveles de certeza (los nombres, en los textos):
     mat   exacto: por definición o sin aproximaciones     med   medida, leída en su artículo
     ref   dato de referencia                              calc  cálculo: sale de una fórmula y de datos de referencia
     mod   modelo: un supuesto de esta página              conv  convenio
     deb   en debate */
const CERTEZAS = ['mat', 'med', 'ref', 'calc', 'mod', 'conv', 'deb'];

/* «Fuera de la pantalla». cifras: las que dice el texto de cada nota, en cualquier idioma; sofa-check.js recalcula las que
   salen de la cuenta y exige que el texto diga estas y solo estas. */
const NOTAS = [
  { id: 'reposo', z: 'conv', cifras: [] },
  { id: 'giro', z: 'calc', cifras: [6378, 23, 56, 4, 1674, 1277, 0] },
  { id: 'orbita', z: 'calc', cifras: [29.78, 30.29, 29.29, 2027, 0.4] },
  { id: 'hora', z: 'calc', cifras: [0.47] },
  { id: 'aberracion', z: 'med', cifras: [20.5, 6, 1729] },
  { id: 'sol', z: 'med', cifras: [147, 247, 4, 2019, 8.15, 0.15] },
  { id: 'centro', z: 'med', cifras: [6.411, 0.008, 18, 248] },
  { id: 'fondo', z: 'med', cifras: [0.12, 369.82, 0.11, 2018] },
  { id: 'galaxia', z: 'calc', cifras: [2, 562, 4, 565, 5, 150, 214, 125] },
  { id: 'ano', z: 'calc', cifras: [341, 400, 234, 263, 2] },
  { id: 'plano', z: 'conv', cifras: [3, 2, 2] },
  { id: 'debate', z: 'deb', cifras: [1.36e6, 2021, 4.9] },
  { id: 'lejos', z: 'ref', cifras: [620, 15] },
  { id: 'luz', z: 'calc', cifras: [0.13, 2] },
  { id: 'peso', z: 'calc', cifras: [0.35, 0.20, 0.53] },
  { id: 'caida', z: 'calc', cifras: [0.06, 1, 19e6] },
  { id: 'gaia', z: 'med', cifras: [1.2e6, 7.33, 0.51, 1, 42e9, 2021] },
  { id: 'corto', z: 'mod', cifras: [2, 1, 24] },
  { id: 'contador', z: 'calc', cifras: [] },
];

/* Recorrido guiado. Cada parada fija una vista y todo lo suyo, para que dé lo mismo llegar hacia delante que hacia atrás:
   en «flechas», r, dia y lugar; en «noto», v (los minutos de la vuelta, o 'real' y 'sinpeso') y lugar. */
const RECORRIDO = [
  { id: 'quieto', vista: 'flechas', r: 'suelo', dia: 348, lugar: 'madrid' },
  { id: 'giro', vista: 'flechas', r: 'eje', dia: 348, lugar: 'madrid' },
  { id: 'ecuador', vista: 'flechas', r: 'eje', dia: 348, lugar: 'ecuador' },
  { id: 'orbita', vista: 'flechas', r: 'sol', dia: 4, lugar: 'madrid' },
  { id: 'galaxia', vista: 'flechas', r: 'galaxia', dia: 153, lugar: 'madrid' },
  { id: 'fondo', vista: 'flechas', r: 'fondo', dia: 348, lugar: 'madrid' },
  { id: 'junio', vista: 'flechas', r: 'fondo', dia: 164, lugar: 'madrid' },
  { id: 'noto', vista: 'noto', v: 'real', lugar: 'madrid' },
  { id: 'deprisa', vista: 'noto', v: 120, lugar: 'madrid' },
  { id: 'sinpeso', vista: 'noto', v: 'sinpeso', lugar: 'ecuador' },
];

/* Las fechas señaladas de la sala 1 (hoy, y el día del año en que se va más deprisa y más despacio respecto a la referencia
   elegida) y los ejemplos de la sala 2: v, los minutos de la vuelta, o la de verdad y la que deja sin peso */
const DIAS = ['hoy', 'max', 'min'];
const EJEMPLOS = [{ id: 'real', v: 'real' }, { id: 'dos', v: 120 }, { id: 'sinpeso', v: 'sinpeso' }];
