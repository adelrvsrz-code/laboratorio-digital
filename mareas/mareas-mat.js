/* Cuentas de «Dos mareas al día». Funciones puras, sin DOM: valen en el navegador y en Node (mareas-check.js las mide contra las
   mismas cuentas hechas de otra manera). La Luna y el Sol salen de luna-astro.js (ASTRO), el archivo de «La misma Luna».
   Tres partes:
     caer      lo que cae en unas horas una gota suelta, y lo que se separa de la Tierra, que también cae
     dibujo    la marea de los libros («de equilibrio»): un mar que cubriera la Tierra entera y se pusiera en su sitio al momento
     ondas     la marea de verdad de un puerto, que es una suma de ondas. Cada una lleva el paso de un movimiento de la Luna o del
               Sol; cuánto sube y a qué hora llega lo da un mareógrafo o un satélite, no una cuenta
   Las ondas y sus correcciones por el nodo de la órbita de la Luna, según P. Schureman, «Manual of Harmonic Analysis and
   Prediction of Tides» (U.S. Coast and Geodetic Survey, 1958). Distancias en km; alturas en metros; instantes en ms de época, UTC. */
const MAREA = (() => {
'use strict';
const RAD = Math.PI / 180, HORA = 3600000, { sin, cos, tan, atan, atan2, sqrt } = Math;

/* La masa por la constante de la gravitación, en km³/s² (JPL, DE440); el radio medio de la Tierra, la distancia media de la Luna
   y la unidad astronómica, en km */
const GM = { tierra: 398600.435507, luna: 4902.800118, sol: 132712440041.279419 }, RT = 6371, DL = 384400, UA = 149597870.7;

/* ---------- caer ---------- */
/* Lo que cae en h horas algo suelto que está a x km del centro de la Tierra hacia la Luna y a y km de lado, con la Luna a d km:
   metros hacia la Luna y metros de lado. En unas horas el tirón casi no cambia, así que la cuenta es la de siempre, ½·g·t² */
function cae(x, y, d, h) { const a = d - x, k = 500 * GM.luna / Math.hypot(a, y) ** 3 * (3600 * h) ** 2; return [k * a, -k * y]; }
/* Cuánto subiría el mar del lado de la Luna, y bajaría del otro, si la Tierra estuviera clavada: el tirón entero de la Luna
   contra el peso */
const clavada = d => GM.luna / d ** 2 / (GM.tierra / RT ** 2) * RT * 1000;

/* ---------- dibujo ---------- */
/* Lo que sube el mar del dibujo justo debajo de la Luna o del Sol, y en el lado opuesto; a 90° de ellos baja la mitad */
const sube = (astro, d) => GM[astro] / GM.tierra * (RT / d) ** 3 * RT * 1000;
/* De la pleamar a la bajamar en el plano de la Luna y el Sol, con e grados entre los dos */
const recorrido = (dl, ds, e) => { const l = sube('luna', dl), s = sube('sol', ds); return 1.5 * sqrt(l * l + s * s + 2 * l * s * cos(2 * e * RAD)); };

/* Dónde están la Luna y el Sol, en un sistema fijo a la Tierra. ASTRO.frame suma doscientos términos y una curva pide miles de
   instantes: se guardan de hora en hora, sin el giro de la Tierra, y entre dos horas se va en línea recta */
const GIRO = 360.98564736629 * RAD / 24, horas = new Map();
function hora(k) {
  let o = horas.get(k); if (o) return o;
  const F = ASTRO.frame(k * HORA), c = cos(F.gast), s = sin(F.gast), quieto = v => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
  o = { g: F.gast, l: quieto(F.moon.vec), dl: F.moon.dist, s: quieto(F.sun.vec), ds: F.sun.dist };
  if (horas.size > 4000) horas.clear(); horas.set(k, o); return o;
}
function astros(ms) {
  const k = Math.floor(ms / HORA), f = ms / HORA - k, a = hora(k), b = hora(k + 1), g = a.g + GIRO * f, c = cos(g), s = sin(g);
  const pon = (u, v) => { const x = u[0] + (v[0] - u[0]) * f, y = u[1] + (v[1] - u[1]) * f, z = u[2] + (v[2] - u[2]) * f, n = 1 / Math.hypot(x, y, z); return [(x * c + y * s) * n, (y * c - x * s) * n, z * n]; };
  return { luna: pon(a.l, b.l), sol: pon(a.s, b.s), dl: a.dl + (b.dl - a.dl) * f, ds: a.ds + (b.ds - a.ds) * f };
}
/* La altura del mar del dibujo en un sitio (v, su dirección: ASTRO.vecOf) */
function dibujo(v, ms) {
  const A = astros(ms), l = v[0] * A.luna[0] + v[1] * A.luna[1] + v[2] * A.luna[2], s = v[0] * A.sol[0] + v[1] * A.sol[1] + v[2] * A.sol[2];
  return sube('luna', A.dl) * (3 * l * l - 1) / 2 + sube('sol', A.ds) * (3 * s * s - 1) / 2;
}
/* Los pasos de la Luna por el meridiano de un sitio entre dos instantes: [cuándo, 1 si pasa por encima o -1 si pasa por el lado
   opuesto]. Es la cuerda del reloj con la que se comparan las pleamares */
function pasos(lon, a, b) {
  const L = [], VEL = 14.4920521 / HORA, falta = t => { const v = astros(t).luna; return ((lon - atan2(v[1], v[0]) / RAD) % 180 + 180) % 180; };
  let t = a + (180 - falta(a)) % 180 / VEL;
  while (t < b + HORA) {
    for (let i = 0; i < 4; i++) { const q = falta(t); t -= (q > 90 ? q - 180 : q) / VEL; }
    if (t >= a && t <= b) { const v = astros(t).luna; L.push([t, v[0] * cos(lon * RAD) + v[1] * sin(lon * RAD) > 0 ? 1 : -1]); }
    t += 180 / VEL;
  }
  return L;
}

/* ---------- ondas ---------- */
/* Cada onda: cuántas vueltas da con la hora lunar (τ) y con las longitudes medias de la Luna (s), del Sol (h), del perigeo de la
   Luna (p) y del perigeo del Sol (q); de qué ángulo sale, y de qué onda toma la corrección del nodo */
const ONDA = {
  M2: [2, 0, 0, 0, 0, 0, 'M2'], S2: [2, 2, -2, 0, 0, 0], N2: [2, -1, 0, 1, 0, 0, 'M2'], K2: [2, 2, 0, 0, 0, 0, 'K2'],
  K1: [1, 1, 0, 0, 0, 90, 'K1'], O1: [1, -1, 0, 0, 0, -90, 'O1'], P1: [1, 1, -2, 0, 0, -90], Q1: [1, -2, 0, 1, 0, -90, 'O1'],
  '2N2': [2, -2, 0, 2, 0, 0, 'M2'], MU2: [2, -2, 2, 0, 0, 0, 'M2'], NU2: [2, -1, 2, -1, 0, 0, 'M2'], L2: [2, 1, 0, -1, 0, 180, 'L2'],
  LAMBDA2: [2, 1, -2, 1, 0, 180, 'M2'], T2: [2, 2, -3, 0, 1, 0], R2: [2, 2, -1, 0, -1, 180], EP2: [2, -3, 2, 1, 0, 0, 'M2'],
  J1: [1, 2, 0, -1, 0, 90, 'J1'], OO1: [1, 3, 0, 0, 0, 90, 'OO1'], '2Q1': [1, -3, 0, 2, 0, -90, 'O1'], RHO1: [1, -2, 2, -1, 0, -90, 'O1'], SIGMA1: [1, -3, 2, 0, 0, -90, 'O1'],
  M3: [3, 0, 0, 0, 0, 180, 'M3'],
};
/* Y las que nacen al frotarse la marea con un fondo poco hondo, que son sumas y restas de las anteriores */
const MEZCLA = {
  M4: { M2: 2 }, MN4: { M2: 1, N2: 1 }, MS4: { M2: 1, S2: 1 }, N4: { N2: 2 }, S4: { S2: 2 }, M6: { M2: 3 }, '2MS6': { M2: 2, S2: 1 }, M8: { M2: 4 },
  '2SM2': { S2: 2, M2: -1 }, MK3: { M2: 1, K1: 1 }, '2MK3': { M2: 2, K1: -1 }, '2MK5': { M2: 2, K1: 1 }, '2MO5': { M2: 2, O1: 1 },
};
const ONDAS = [...Object.keys(ONDA), ...Object.keys(MEZCLA)];

/* El nodo: la órbita de la Luna está inclinada y se balancea en 18,6 años, y con ella cambian lo que mide cada onda (f) y su
   hora (u, en grados) */
function nodo(N, p) {
  const n = N * RAD, I = Math.acos(.9137 - .03569 * cos(n)), nu = Math.asin(.08968 * sin(n) / sin(I)), m = Math.round(N / 360) * 360 * RAD, w = tan((n - m) / 2);
  const xi = n - m - atan(1.01883 * w) - atan(.64412 * w), s2 = sin(2 * I), q = sin(I) ** 2, c = cos(I / 2), t = tan(I / 2) ** 2, P = 2 * (p * RAD - xi);
  const f = c ** 4 / .91544, u = 2 * xi - 2 * nu, o = {
    M2: [f, u], M3: [f ** 1.5, 1.5 * u], O1: [sin(I) * c * c / .37988, 2 * xi - nu], J1: [s2 / .72137, -nu], OO1: [sin(I) * sin(I / 2) ** 2 / .016358, -2 * xi - nu],
    K1: [sqrt(.8965 * s2 * s2 + .6001 * s2 * cos(nu) + .1006), -atan2(s2 * sin(nu), s2 * cos(nu) + .3347)],
    K2: [sqrt(19.0444 * q * q + 2.7702 * q * cos(2 * nu) + .0981), -atan2(q * sin(2 * nu), q * cos(2 * nu) + .0727)],
    L2: [f * sqrt(1 - 12 * t * cos(P) + 36 * t * t), u - atan2(sin(P), 1 / (6 * t) - cos(P))],
  };
  for (const k in o) o[k][1] /= RAD; return o;
}
/* Por dónde va cada onda en un instante: su ángulo, en radianes, y cuánto mide respecto a su media. Las longitudes, de Meeus,
   «Astronomical Algorithms» */
function fases(ms) {
  const T = (ms / 86400000 - 10957.5) / 36525, s = 218.3164477 + 481267.88123421 * T, h = 280.46646 + 36000.76983 * T, p = 83.3532465 + 4069.0137287 * T, N = 125.0445479 - 1934.1362891 * T, q = 282.93735 + 1.71946 * T;
  const tau = 15 * (ms / HORA % 24) - s + h, C = nodo(N, p), o = {};
  for (const k in ONDA) { const w = ONDA[k], c = C[w[6]] || [1, 0]; o[k] = [(w[0] * tau + w[1] * s + w[2] * h + w[3] * p + w[4] * q + w[5] + c[1]) * RAD, c[0]]; }
  for (const k in MEZCLA) { let a = 0, f = 1; for (const j in MEZCLA[k]) { const m = MEZCLA[k][j]; a += m * o[j][0]; f *= o[j][1] ** Math.abs(m); } o[k] = [a, f]; }
  return o;
}
/* Lo que avanza cada onda en una hora, en radianes */
const VEL = (() => { const D = 36525 * 24, s = 481267.88123421 / D, h = 36000.76983 / D, p = 4069.0137287 / D, q = 1.71946 / D, tau = 15 - s + h, o = {}; for (const k in ONDA) { const w = ONDA[k]; o[k] = (w[0] * tau + w[1] * s + w[2] * h + w[3] * p + w[4] * q) * RAD; } for (const k in MEZCLA) o[k] = Object.keys(MEZCLA[k]).reduce((a, j) => a + MEZCLA[k][j] * o[j], 0); return o; })();

/* La marea de un puerto. ondas: { nombre: [altura en m, retraso en grados respecto a Greenwich] }. Devuelve la altura sobre el
   nivel medio en un instante. Las correcciones del nodo cambian tan despacio que se toman una vez cada diez días */
function puerto(ondas) {
  const L = Object.keys(ondas).map(k => ({ k, a: ondas[k][0], g: ondas[k][1] * RAD, v: VEL[k] / HORA })), TRAMO = 240 * HORA; let t0 = NaN, A = [], F = [];
  return ms => {
    const k = Math.floor(ms / TRAMO); if (k !== t0) { t0 = k; const f = fases((k + .5) * TRAMO); A = L.map(w => w.a * f[w.k][1]); F = L.map(w => f[w.k][0] - w.g); }
    const d = ms - (t0 + .5) * TRAMO; let z = 0; for (let i = 0; i < L.length; i++) z += A[i] * cos(F[i] + L[i].v * d); return z;
  };
}
/* Las pleamares y las bajamares de una curva entre dos instantes: [cuándo, altura, 1 o -1]. Se buscan cada diez minutos y se
   afinan con una parábola. Una subida que no llega a un dedo (2 cm, o el 2 % de lo que se mueve ese puerto) no cuenta: es una
   arruga, no una marea */
function extremos(f, a, b, paso = 10 * 60000) {
  const L = []; let z0 = f(a - 2 * paso), z1 = f(a - paso), alto = z1, bajo = z1;
  for (let t = a - paso; t <= b + paso; t += paso) {
    const z2 = f(t + paso); alto = Math.max(alto, z2); bajo = Math.min(bajo, z2);
    if ((z1 - z0) * (z2 - z1) <= 0 && z1 !== z0) { const d = (z0 - z2) / (2 * (z0 - 2 * z1 + z2)), m = t + d * paso; L.push([m, f(m), z1 > z0 ? 1 : -1]); }
    z0 = z1; z1 = z2;
  }
  const dedo = Math.max(.02, .02 * (alto - bajo));
  for (;;) {                                                             /* de dos seguidas que casi no se distinguen se quitan las dos */
    let i = -1, m = dedo; for (let k = 1; k < L.length; k++) { const d = Math.abs(L[k][1] - L[k - 1][1]); if (d < m) { m = d; i = k; } }
    if (i < 0) break; L.splice(i - 1, 2);
  }
  return L.filter(e => e[0] >= a && e[0] <= b);
}
/* La marea de un rato, un día por ejemplo: lo que va de una pleamar a la bajamar vecina, la mayor de las que lo tocan. E es lo que da
   «extremos», con algo de margen a los dos lados */
const mayor = (E, a, b) => { let m = 0; for (let i = 1; i < E.length; i++) if (E[i][0] > a && E[i - 1][0] < b) m = Math.max(m, Math.abs(E[i][1] - E[i - 1][1])); return m; };
/* Cuántas mareas al día: la proporción entre las ondas de una al día y las de dos (el «número de forma»). Por debajo de 0,25,
   dos parecidas; hasta 1,5, dos desiguales; hasta 3, casi siempre una; por encima, una */
const forma = o => { const de = k => o[k] ? o[k][0] : 0; return (de('K1') + de('O1')) / (de('M2') + de('S2')); };
/* Cuántas horas después de pasar la Luna llega la pleamar de su onda, de -6,2 a 6,2 */
const retraso = (o, lon) => { const g = ((o.M2[1] + 2 * lon) % 360 + 360) % 360; return (g > 180 ? g - 360 : g) * RAD / VEL.M2; };

return { GM, RT, DL, UA, HORA, cae, clavada, sube, recorrido, astros, dibujo, pasos, ONDA, MEZCLA, ONDAS, VEL, nodo, fases, puerto, extremos, mayor, forma, retraso };
})();
