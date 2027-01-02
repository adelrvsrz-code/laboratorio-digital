/* Comprobaciones de «Cuánto hay que apretar». Uso: node gravedad/gravedad-check.js
   1. La física (gravedad-fis.js) contra cifras tecleadas aquí, que salen de un programa independiente (mpmath y astropy:
      /mnt/project-files/gravedad-plan/cuentas/cuentas.py, con su salida al lado) y de las fuentes.
   2. Los datos: los objetos, tecleados otra vez como los dan sus artículos; los dos mandos, con una casilla y solo una
      para cada valor justo, y lo que afirman las notas y las paradas.
   3. La plantilla, la lógica y los estilos: qué textos piden y las reglas de la casa.
   4. Los enlaces: lo que abre cada uno y la dirección que queda, con las funciones de la lógica y sin navegador.
   5. Los textos: las mismas claves y las mismas cifras en los dos idiomas, y las que salen de la cuenta.
   6. Las escenas: todos los tamaños con la masa de cada objeto y con una de cada ocho de las demás, y todas las masas
      con cinco tamaños, con las funciones de la página (los bloques «<cuentas>» de gravedad-app.js), en cada idioma. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const PARTES = require('./gravedad-partes.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8'), leerBase = f => fs.readFileSync(path.join(here, '..', 'base', f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));
const pre = (x, n) => Number(x.toPrecision(n));
/* una cifra tecleada con n cifras: vale si la cuenta cae a media unidad de la última (y un pelo, por el redondeo de quien la tecleó) */
const tec = (a, b, n) => Math.abs(a - b) <= 0.51 * 10 ** (Math.floor(Math.log10(Math.abs(b))) - n + 1);

const X = PARTES.todo('es');
const { GRAV, VECINAS, VISTAS, K, OBJETOS, MANDOS, PARADAS, LIMITES, DENSIDADES, LEJOS, PERSONA, MEDIDAS, LECTURAS, MAPA, LUPA, DIBUJO, INICIAL, CERTEZAS, NOTAS, RECORRIDO } = X;
const C = 299792458, GE = 9.80665, MS = K.gmSol, RAD = Math.PI / 180, ARCSEG = RAD / 3600;
const obj = id => OBJETOS.find(o => o.id === id) || {};
const T0 = obj('tierra'), SOL = obj('sol');

/* ---------- 1. física ---------- */
const mide = (que, a, b, n) => { if (!(typeof a === 'number' && isFinite(a)) || !tec(a, b, n)) fail('física:', que, 'da', a, 'y el programa independiente,', b); };
if (GRAV.C !== C) fail('la velocidad de la luz es exacta: 299 792 458 m/s');
/* el radio del horizonte */
for (const [que, gm, rs, n] of [['la Luna', obj('luna').gm, 0.000109102, 6], ['la Tierra', T0.gm, 0.008870056, 7], ['Júpiter', obj('jupiter').gm, 2.819155, 7], ['el Sol', MS, 2953.25, 6], ['10 soles', 10 * MS, 29533, 5], ['Sagitario A*', 4.297e6 * MS, 1.269e10, 4], ['M87*', 6.5e9 * MS, 1.9196e13, 5]]) mide('el horizonte de ' + que, GRAV.rs(gm), rs, n);
/* la Tierra, a su tamaño */
{ const L = GRAV.lecturas(T0.gm, T0.R);
  mide('lo apretada que está la Tierra', L.x, 1.3923e-9, 5); mide('el peso en la Tierra', L.peso, 9.82025, 6); mide('la velocidad para irse de la Tierra', L.vesc, 11186.1, 6);
  mide('lo que atrasa al día un reloj en la Tierra', L.atraso * K.dia, 60.145e-6, 5); mide('la marea en la Tierra', L.marea * 1.7, 5.241e-6, 4);
  mide('la densidad media de la Tierra', GRAV.densidad(T0.gm, T0.R, K.G), 5513.4, 5); mide('el rayo que roza la Tierra', L.desvio / ARCSEG * 1e3, 0.5743, 4);
  mide('el rayo que roza el Sol', GRAV.lecturas(MS, SOL.R).desvio / ARCSEG, 1.7512, 5);
  if (L.q !== T0.R / GRAV.rs(T0.gm) || !rel(L.lento, 1 / Math.sqrt(1 - L.x), 1e-15) || L.beta !== Math.sqrt(L.x) || L.cono !== Math.PI / 2 || L.escapa !== 1) fail('física: las lecturas de la Tierra no son coherentes entre sí'); }
/* Lo que se tuerce el rayo que roza, con la fórmula cerrada de Darwin: contra la integral hecha con mpmath. [R/rs, radianes] */
for (const [q, d] of [[7.18e8, 2.785515324e-9], [1e6, 2.000001945e-6], [1e4, 0.0002000194546], [1000, 0.002001947384], [100, 0.02019668777], [30, 0.06891046111], [10, 0.2218761043], [5, 0.5002356566], [3, 1.014875432], [2.5, 1.376740582], [2, 2.184100188], [1.8, 2.91939634], [1.6, 4.788489553], [1.55, 6.086318685], [1.51, 9.233445067], [1.501, 13.82252519]])
  if (!rel(GRAV.desvio(1 / q), d, q > 1.52 ? 2e-9 : 2e-7)) fail('física: el rayo que roza a', q, 'veces el horizonte se tuerce', GRAV.desvio(1 / q), 'y mpmath da', d);
if (GRAV.desvio(2 / 3) !== Infinity || GRAV.desvio(.7) !== Infinity || GRAV.lecturas(1, 1, 1.5).desvio !== null || GRAV.lecturas(1, 1, 1.2).desvio !== null) fail('física: a 1,5 veces el horizonte o menos, el rayo que roza no pasa');
/* y el mismo rayo, seguido paso a paso: sale con un giro total de medio círculo más lo que se tuerce, a partes iguales a cada lado de la bola */
for (const x of [.1, .3, .5, .6]) {
  const lejos = 4000, r = GRAV.rayo(x, Math.PI / 2 - 1e-7, lejos, 6), fin = r.pts[r.pts.length - 1][1] + 1 / Math.sqrt(1 - x) / lejos;
  if (r.fin !== 'sale' || Math.abs(fin - (Math.PI + GRAV.desvio(x)) / 2) > 2e-3) fail('física: el rayo que roza, paso a paso, gira', fin, 'y la fórmula cerrada da', (Math.PI + GRAV.desvio(x)) / 2, 'con x =', x);
}
/* El cono por el que escapa la luz y la parte que sale: contra la fórmula de Synge y contra el rayo seguido paso a paso, con mpmath. [R/rs, grados, de cada 100] */
for (const [q, g, p, n] of [[3, 90, 100, 6], [1.5, 90, 100, 6], [1.4, 82.7251, 87.34, 4], [1.3, 73.7517, 72.02, 4], [1.2, 62.1144, 53.23, 4], [1.125, 50.336, 36.17, 4], [1.1, 45.409, 29.8, 3], [1.05, 32.6802, 15.83, 4], [1.02, 20.8958, 6.577, 4], [1.01, 14.8304, 3.331, 4], [1.001, 4.70556, 0.3371, 4]]) {
  mide('el cono a ' + q + ' veces el horizonte', GRAV.cono(1 / q) / RAD, g, 6); mide('la luz que escapa a ' + q + ' veces el horizonte', GRAV.escapa(1 / q) * 100, p, n);
}
for (const x of [.68, .75, 8 / 9, .95, .99, .999]) {
  const c = GRAV.cono(x);
  if (GRAV.rayo(x, c - .004).fin !== 'sale' || GRAV.rayo(x, c + .004).fin !== 'cae') fail('física: el rayo seguido paso a paso no escapa justo hasta el cono de la fórmula, con x =', x);
}
for (const x of [.01, .3, .6, .66]) for (const psi of [.2, 1, 1.5, Math.PI / 2 - 1e-3]) if (GRAV.rayo(x, psi).fin !== 'sale') fail('física: por encima de 1,5 veces el horizonte escapa toda la luz que sale hacia arriba; no con x =', x, 'y', psi);
{ const r = GRAV.reparto(10), s = r.reduce((a, p, i) => a + Math.abs(1 - Math.cos(p) - (i + .5) / 10), 0);
  if (r.length !== 10 || s > 1e-12 || r.some((p, i) => i && p <= r[i - 1])) fail('física: los rayos de la linterna no llevan cada uno la misma parte de la luz'); }
/* apretando la Tierra: lo que se pesa (en veces lo de siempre) y la velocidad para irse (en veces la de la luz) */
{ const g0 = GRAV.lecturas(T0.gm, T0.R).peso, rs = GRAV.rs(T0.gm);
  for (const [R, peso, beta] of [[2 * rs, 1.824e17, .707], [1.5 * rs, 3.971e17, .816], [1.125 * rs, 1.223e18, .943], [1.01 * rs, 5.083e18, .995], [1, 4.077e13, .0942], [1000, 4.059e7, .00298], [1737400, 13.45, 7.15e-5]]) {
    const L = GRAV.lecturas(T0.gm, R); mide('el peso con la Tierra en ' + R + ' m', L.peso / g0, peso, 4); mide('la velocidad para irse con la Tierra en ' + R + ' m', L.beta, beta, 3);
  }
  mide('la pelota en la Tierra', GRAV.pelota(T0.gm, T0.R, g0, 10), 5.092, 4);
  { const R = T0.R / 10; mide('la pelota en una Tierra diez veces menor', GRAV.pelota(T0.gm, R, GRAV.lecturas(T0.gm, R).peso, 10), 0.05092, 4); }
  if (GRAV.pelota(T0.gm, T0.R, g0, 11200) !== null || !(GRAV.pelota(T0.gm, T0.R, g0, 11100) > 1e8)) fail('física: una pelota lanzada a más de la velocidad de escape no vuelve'); }
/* en el horizonte, según la masa: lo que se tarda como mucho en llegar al centro, la densidad media y la marea en 1,70 m */
for (const [que, ms, t, ro, marea] of [['la Tierra', T0.gm / MS, 4.6476e-11, 2.043e30, 1.98e20], ['el Sol', 1, 1.5474e-5, 1.843e19, 1.786e9], ['Cygnus X-1', 21.2, 0.00032805, 4.101e16, 3.975e6], ['Sagitario A*', 4.297e6, 66.491, 9.981e5, 9.675e-5], ['M87*', 6.5e9, 1.0058e5, 0.4362, 4.228e-11]]) {
  const gm = ms * MS, rs = GRAV.rs(gm);
  mide('el tiempo hasta el centro con la masa de ' + que, GRAV.caida(gm), t, 5); mide('la densidad media del horizonte de ' + que, GRAV.densidad(gm, rs, K.G), ro, 4);
  mide('la marea en el horizonte de ' + que, 2 * gm / rs ** 3 * 1.7 / GE, marea, que === 'la Tierra' ? 3 : 4);
  if (!rel(GRAV.anchoDe(gm, GRAV.densidad(gm, rs, K.G), K.G), 2 * rs, 1e-12)) fail('física: el ancho que da una densidad no es el inverso de la densidad que da un ancho');
  if (!(GRAV.caidaLibre(gm) < GRAV.caida(gm) / 2)) fail('física: quien cae sin hacer nada tarda menos de la mitad del tiempo máximo');
}
/* la masa cuyo horizonte tiene la densidad media del aire, del agua y de un núcleo, en soles */
for (const [ro, ms] of [[1.225, 3.8787e9], [1000, 1.3576e8], [2.7e17, 8.2618]]) mide('la densidad del horizonte de ' + ms + ' soles', GRAV.densidad(ms * MS, GRAV.rs(ms * MS), K.G), ro, 4);
/* de lejos: lo que tira cada masa a su distancia, en m/s² */
for (const [que, gm, d, a] of [['la Tierra a la distancia de la Luna', T0.gm, 384400e3, 0.00269756], ['el Sol a la de la Tierra', MS, 149597870700, 0.00593008], ['Cygnus X-1 a la de la Tierra al Sol', 21.2 * MS, 149597870700, 0.125718],
  ['Sagitario A* a un día luz', 4.297e6 * MS, C * 86400, 0.850187], ['M87* a un año luz', 6.5e9 * MS, C * 86400 * 365.25, 0.00964754]]) mide('el tirón de ' + que, GRAV.tiron(gm, d), a, 6);
/* los objetos de verdad: el peso (en g de referencia), la velocidad para irse (en veces la de la luz), lo que atrasa el reloj y la densidad media */
for (const [que, gm, R, q, peso, beta, atraso, ro] of [['la Luna', obj('luna').gm, 1737400, 1.5925e10, 0.1656, 7.924e-6, 3.14e-11, 3.34e3], ['la Tierra', T0.gm, 6371000, 7.1826e8, 1.001, 3.731e-5, 6.961e-10, 5.51e3],
  ['Júpiter', obj('jupiter').gm, 69911000, 2.4799e7, 2.643, 0.0002008, 2.016e-8, 1.33e3], ['el Sol', MS, 6.957e8, 2.3557e5, 27.96, 0.00206, 2.123e-6, 1.41e3], ['Sirio B', 1.018 * MS, 0.008098 * 6.957e8, 1873.9, 4.342e5, 0.0231, 0.0002669, 2.7e9],
  ['PSR J0030 (Riley)', 1.34 * MS, 12710, 3.2117, 1.353e11, 0.558, 0.1702, 3.1e17], ['PSR J0030 (Miller)', 1.44 * MS, 13020, 3.0616, 1.401e11, 0.5715, 0.1794, 3.1e17], ['PSR J0437', 1.418 * MS, 11360, 2.7127, 1.871e11, 0.6072, 0.2054, 4.59e17],
  ['PSR J0740 (Miller)', 2.08 * MS, 13700, 2.2303, 2.019e11, 0.6696, 0.2573, 3.84e17]]) {
  const L = GRAV.lecturas(gm, R);
  mide('lo apretado que está ' + que, L.q, q, 5); mide('el peso en ' + que, L.peso / GE, peso, 4); mide('la velocidad para irse de ' + que, L.beta, beta, que === 'el Sol' || que === 'Sirio B' || que === 'PSR J0030 (Riley)' ? 3 : 4);
  mide('el reloj de ' + que, L.atraso, atraso, que === 'la Luna' ? 3 : 4); mide('la densidad media de ' + que, GRAV.densidad(gm, R, K.G), ro, que === 'Sirio B' || /J0030/.test(que) ? 2 : 3);
}
/* Lo que atrasa un reloj no se calcula restando de 1 la raíz de un número casi igual a 1: contra su desarrollo en serie. Y
   el enrojecimiento y lo lento que va salen de lo mismo */
for (const x of [1e-12, 1.39e-9, 1e-6, 1e-3]) {
  const L = GRAV.lecturas(1, 1, 1 / x), serie = x / 2 + x * x / 8 + x ** 3 / 16 + 5 * x ** 4 / 128;
  if (!rel(L.atraso, serie, 1e-12)) fail('física: lo que atrasa un reloj pierde cifras con x =', x, ':', L.atraso, serie);
  if (!rel(L.rojo, L.atraso * L.lento, 1e-14) || !rel(L.rojo, x / 2 + 3 * x * x / 8 + 5 * x ** 3 / 16, 1e-8)) fail('física: el enrojecimiento no sale de lo que atrasa el reloj con x =', x);
}
/* El desvío con poca gravedad enlaza con la fórmula cerrada donde se cambia de una a otra: ahí se diferencian en el término
   que le falta al desarrollo, (122/3 − 15·pi/2)/8 por x al cubo, y a la fórmula cerrada, que resta pi, le sobran cifras:
   ahí se aparta menos de una parte en mil millones */
{ const x = 1e-4, serie = 2 * x + (15 * Math.PI / 16 - 1) * x * x, cerrada = GRAV.desvio(x), falta = (122 / 3 - 15 * Math.PI / 2) / 8 * x ** 3;
  if (GRAV.desvio(x * (1 - 1e-12)) !== 2 * x * (1 - 1e-12) + (15 * Math.PI / 16 - 1) * (x * (1 - 1e-12)) ** 2 || !rel(cerrada - serie, falta, .1) || !rel(cerrada, serie, 3e-8)) fail('física: el desvío no empalma donde cambia de fórmula:', cerrada - serie, falta); }

/* ---------- 2. datos ---------- */
const objIds = OBJETOS.map(o => o.id), notaIds = NOTAS.map(n => n.id), pasoIds = RECORRIDO.map(p => p.id), lectIds = LECTURAS.map(l => l.id);
for (const [que, l] of [['objetos', objIds], ['notas', notaIds], ['paradas', pasoIds], ['lecturas', lectIds], ['niveles', CERTEZAS], ['salas', VISTAS]]) if (new Set(l).size !== l.length || l.some(x => !/^[a-z][a-z0-9]*$/.test(x))) fail('ids repetidos o mal escritos en', que);
if (VISTAS.join() !== 'aprieta,existe') fail('las salas son dos: aprieta y existe');
/* Los objetos, tecleados otra vez como los dan sus artículos: la masa en soles y el radio en metros, con su margen [hacia
   abajo, hacia arriba]. Quien cambie uno en los datos tiene que cambiarlo aquí. Y los cuatro de referencia, con lo que dan
   las otras exposiciones */
const RSOL = 6.957e8;
const TECLEADO = {
  siriob: { ms: 1.018, dM: [0.011, 0.011], R: 0.008098 * RSOL, dR: [0.000046 * RSOL, 0.000046 * RSOL] },
  j0030: { ms: 1.34, dM: [0.16, 0.15], R: 12710, dR: [1190, 1140], otro: { ms: 1.44, R: 13020, dR: [1060, 1240] } },
  j0437: { ms: 1.418, dM: [0.037, 0.037], R: 11360, dR: [630, 950] },
  j0740: { ms: 2.072, dM: [0.066, 0.067], R: 12390, dR: [980, 1300], otro: { ms: 2.08, R: 13700, dR: [1500, 2600] } },
  cygx1: { ms: 21.2, dM: [2.2, 2.2], R: null },
  sgra: { ms: 4.297e6, dM: [0.012e6, 0.012e6], R: null },
  m87: { ms: 6.5e9, dM: [0.7e9, 0.7e9], R: null },
};
const REFERENCIA = { luna: [4.902800118e12, 1737000], tierra: [3.986004418e14, 6371000], jupiter: [1.2668653e17, 69910000], sol: [1.3271244e20, 6.957e8] };
if (!same(objIds, Object.keys(TECLEADO).concat(Object.keys(REFERENCIA)))) fail('los objetos no son los once que conoce la comprobación:', objIds.join());
for (const o of OBJETOS) {
  if (!CERTEZAS.includes(o.z) || !(o.gm > 0) || !(o.R === null || o.R > 0)) fail('objeto', o.id, 'sin nivel, sin masa o con un radio que no vale');
  const r = REFERENCIA[o.id], t = TECLEADO[o.id];
  if (r && (o.z !== 'ref' || !rel(o.gm, r[0], 1e-12) || !rel(o.R, r[1], 1e-12) || o.ms || o.dM || o.dR)) fail('objeto', o.id, ': su masa o su tamaño no son los de referencia que dan las otras exposiciones:', o.gm, o.R);
  if (t) {
    const mal = (a, b) => (a === null) !== (b === null) || (a !== null && !rel(a, b, 1e-12)), par = (a, b) => !a || !b || a.length !== 2 || mal(a[0], b[0]) || mal(a[1], b[1]);
    if (o.z !== 'med' || mal(o.ms, t.ms) || !rel(o.gm, t.ms * MS, 1e-12) || par(o.dM, t.dM) || mal(o.R, t.R) || (t.dR ? par(o.dR, t.dR) : o.dR !== undefined)) fail('objeto', o.id, ': su masa, su radio o sus márgenes no son los de su artículo');
    if (!!o.otro !== !!t.otro || (t.otro && (mal(o.otro.ms, t.otro.ms) || mal(o.otro.R, t.otro.R) || par(o.otro.dR, t.otro.dR) || !rel(o.otro.gm, t.otro.ms * MS, 1e-12)))) fail('objeto', o.id, ': el otro estudio no es el de su artículo');
    if (!(o.dM[0] > 0 && o.dM[1] > 0 && o.dM[0] < o.ms / 3) || (o.dR && !(o.dR[0] > 0 && o.dR[1] > 0 && o.dR[0] < o.R / 3))) fail('objeto', o.id, ': un margen que no es un margen');
    if (![1, 1e6, 1e9].includes(o.en) || !(o.dec >= 0 && o.dec <= 3) || !rel(Number((o.ms / o.en).toFixed(o.dec)) * o.en, o.ms, 1e-12)) fail('objeto', o.id, ': sus decimales no dan su masa como la da su fuente');
  }
}
for (let i = 1; i < OBJETOS.length; i++) if (!(OBJETOS[i].gm > OBJETOS[i - 1].gm)) fail('los objetos van de menor a mayor masa:', OBJETOS[i].id);
/* un objeto con suelo mide más que su horizonte, y más que 9/8 de él si es una estrella; las de neutrones, entre 2 y 4 veces */
for (const o of OBJETOS) if (o.R) {
  const q = o.R / GRAV.rs(o.gm); if (!(q > PARADAS.limite)) fail('objeto', o.id, ': cabe en su horizonte o por debajo del límite de una estrella');
  if ((o.clase === 'neutrones') !== (q > 1.5 && q < 4.5)) fail('objeto', o.id, ': no está tan apretado como una estrella de neutrones, o lo está sin serlo:', q);
}
if (!same([...new Set(OBJETOS.map(o => o.clase))], ['cuerpo', 'estrella', 'enana', 'neutrones', 'agujero']) || OBJETOS.some(o => (o.clase === 'agujero') !== (o.R === null))) fail('las clases de los objetos no son las cinco que conoce la página, o un agujero negro tiene suelo');
/* lo que viene de otras exposiciones, como lo usan los datos */
if (VECINAS.tam.tierra !== 12742000 || VECINAS.tam.luna !== 3474000 || VECINAS.tam.marte !== 6779000 || VECINAS.tam.jupiter !== 139820000 || VECINAS.tam.sol !== 1.3914e9 || VECINAS.tam.humano !== 1.7) fail('«Órdenes de magnitud» ha cambiado un tamaño que esta exposición cita:', JSON.stringify(VECINAS.tam));
if (VECINAS.luna.d !== 384400e3 || VECINAS.ua !== 149597870700 || PERSONA.alto !== VECINAS.tam.humano || PERSONA.pelota !== 10) fail('la distancia de la Luna, la unidad astronómica, la persona o la pelota no son las que se dicen');
if (K.G !== 6.6743e-11 || K.gmSol !== 1.3271244e20 || K.gmJup !== 1.2668653e17 || K.rSol !== RSOL || K.al !== C * 86400 * 365.25 || K.dia !== 86400) fail('una constante no es la de su fuente');
if (PARADAS.foton !== 1.5 || PARADAS.limite !== 9 / 8 || LIMITES.fluido !== 7 / 6 || LIMITES.dominante !== 49 / 48 || LIMITES.causal !== 1.5 || !same(Object.keys(PARADAS), ['foton', 'limite'])) fail('los tamaños con nombre no son 1,5 y 9/8, o los límites, 7/6, 49/48 y 1,5');
if (DENSIDADES.aire !== 1.225 || DENSIDADES.agua !== 1000 || DENSIDADES.nucleo !== 2.7e17 || MEDIDAS.sol.gamma !== 0.9998 || MEDIDAS.sol.margen !== 0.0003 || MEDIDAS.siriob.rojo !== 80.42 || MEDIDAS.siriob.margen !== 4.83) fail('una densidad o una medida no es la de su fuente');
if (LEJOS.length !== 4 || LEJOS.map(l => l[1]).join() !== 'luna,ua,dia,ano' || LEJOS.map(l => String(l[0])).join() !== '0.01,1000,10000000,Infinity' || LEJOS.some((l, i) => i && !(l[0] > LEJOS[i - 1][0] && l[2] > LEJOS[i - 1][2])) || LEJOS[3][0] !== Infinity || LEJOS[0][2] !== VECINAS.luna.d || LEJOS[1][2] !== VECINAS.ua || LEJOS[2][2] !== C * 86400 || LEJOS[3][2] !== K.al) fail('las distancias de «De lejos» no son las cuatro que se dicen, de menor a mayor, o no cambian en una centésima de Sol, en mil soles y en diez millones');
if (LECTURAS.some(l => !CERTEZAS.includes(l.z) || !(l.fuera || l.dentro)) || lectIds.join() !== 'luz,peso,irse,centro,reloj,roza,marea,densidad,horizonte,lejos' || LECTURAS.filter(l => l.z !== 'calc').map(l => l.id).join() !== 'densidad') fail('las lecturas no son las diez que conoce la página, con la densidad como único convenio');
if (LECTURAS.filter(l => l.dentro).map(l => l.id).join() !== 'luz,centro,marea,densidad,horizonte,lejos' || LECTURAS.filter(l => l.fuera).map(l => l.id).join() !== 'luz,peso,irse,reloj,roza,marea,densidad,horizonte,lejos') fail('las lecturas con suelo y sin él no son las que tocan');
if (DIBUJO.n !== 10 || !(DIBUJO.tope >= 1 && DIBUJO.junto >= 10)) fail('el dibujo lleva diez rayos por cada lado, y al lado cabe algo mayor que la bola');
if (INICIAL.m !== 'tierra' || INICIAL.t !== 'real' || INICIAL.o !== 'tierra') fail('la escena de partida es la Tierra, a su tamaño');
/* el plano de la sala 2 contiene todos los objetos, y la lupa, las tres estrellas de neutrones con sus márgenes */
for (const o of OBJETOS) { const lm = Math.log10(o.gm / MS), la = Math.log10(2 * (o.R || GRAV.rs(o.gm))); if (!(lm > MAPA.x0 && lm < MAPA.x1 && la > MAPA.y0 && la < MAPA.y1)) fail('el objeto', o.id, 'no cabe en el plano de la sala 2'); }
for (const o of OBJETOS.filter(x => x.clase === 'neutrones')) for (const e of [o, o.otro]) if (e && !(e.gm / MS - (e.dM ? e.dM[0] : 0) > LUPA.m0 && e.gm / MS + (e.dM ? e.dM[1] : 0) < LUPA.m1 && (e.R - e.dR[0]) / 1e3 > LUPA.r0 && (e.R + e.dR[1]) / 1e3 < LUPA.r1)) fail('la estrella', o.id, 'no cabe en la lupa con su margen');
if (!same(MAPA.densidades, ['agua', 'nucleo'])) fail('el plano dibuja dos densidades: la del agua y la de un núcleo');
/* notas y paradas */
for (const o of NOTAS) if (!CERTEZAS.includes(o.z) || !Array.isArray(o.cifras)) fail('nota', o.id, ': falta el nivel o las cifras');
for (const z of CERTEZAS) if (!NOTAS.some(n => n.z === z) && !LECTURAS.some(l => l.z === z) && !OBJETOS.some(o => o.z === z)) fail('el nivel de certeza', z, 'no lo usa nada');
for (const p of RECORRIDO) {
  if (!VISTAS.includes(p.vista) || !objIds.includes(p.m) || !objIds.includes(p.o) || ('t' in p) === ('a' in p)) fail('parada', p.id, ': le falta la sala, la masa, el tamaño o el objeto, o tiene dos tamaños');
  if ('t' in p && !['real', 'dentro', 'foton', 'limite'].includes(p.t)) fail('parada', p.id, ': un tamaño con nombre que no existe');
  if ('a' in p && !(p.a > 2 * GRAV.rs(obj(p.m).gm))) fail('parada', p.id, ': su ancho cabe en el horizonte');
  if (p.t === 'real' && obj(p.m).R === undefined) fail('parada', p.id, ': una masa sin tamaño de verdad');
}
if (RECORRIDO[0].vista !== 'aprieta' || RECORRIDO[0].m !== INICIAL.m || RECORRIDO[0].t !== INICIAL.t || RECORRIDO[RECORRIDO.length - 1].vista !== 'existe') fail('el recorrido empieza en la escena de partida y acaba en la sala 2');
/* lo que las paradas afirman con palabras */
{ const paso = id => RECORRIDO.find(p => p.id === id) || {}, q = p => p.a / 2 / GRAV.rs(obj(p.m).gm);
  if (paso('marte').a !== VECINAS.tam.marte || paso('marte').m !== 'tierra') fail('parada «marte»: la masa de la Tierra en el ancho de Marte');
  if (!rel(q(paso('moneda')), 2, 1e-3) || paso('foton').t !== 'foton' || paso('limite').t !== 'limite' || paso('dentro').t !== 'dentro' || paso('dentro').m !== 'tierra') fail('paradas «moneda», «foton», «limite» y «dentro»: a 2 veces el horizonte, en las dos casillas con nombre y dentro');
  /* «varias veces la órbita de Neptuno» (unas 60 UA de lado a lado) y «no tiene por qué ser denso»: menos que el aire, también en el extremo de su margen */
  const m = obj('m87'), ancho = ms => 2 * GRAV.rs(ms * MS) / VECINAS.ua, dens = ms => GRAV.densidad(ms * MS, GRAV.rs(ms * MS), K.G);
  if (paso('m87').m !== 'm87' || paso('m87').t !== 'real' || !(ancho(m.ms - m.dM[0]) > 3 * 60.2) || !(dens(m.ms - m.dM[0]) < DENSIDADES.aire)) fail('parada «m87»: su horizonte ya no mide varias veces la órbita de Neptuno, o ya no es menos denso que el aire');
  /* «a solo 2 o 3 veces su horizonte», y la elegida es la más apretada de las que tienen suelo */
  const ns = OBJETOS.filter(o => o.clase === 'neutrones').map(o => o.R / GRAV.rs(o.gm)), min = Math.min(...OBJETOS.filter(o => o.R).map(o => o.R / GRAV.rs(o.gm)));
  if (paso('existe').o !== 'j0740' || ns.some(x => ![2, 3].includes(Math.round(x))) || obj('j0740').R / GRAV.rs(obj('j0740').gm) !== min) fail('parada «existe»: las estrellas de neutrones ya no están a 2 o 3 veces su horizonte, o la elegida no es la más apretada'); }

/* ---------- 3. plantilla y lógica: qué textos piden ---------- */
const tpl = read('gravedad-template.html'), app = read('gravedad-app.js'), css = read('gravedad-styles.css');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'FIS', 'PARTES', 'DATA', 'APP', 'NOTAS', 'CABECERA', 'IDIOMA']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
{ const orden = ['BASE', 'TEXTOS', 'FIS', 'PARTES', 'DATA', 'APP'].map(m => tpl.indexOf('{{' + m + '}}')); if (orden.some((x, i) => i && x < orden[i - 1])) fail('la plantilla debe cargar BASE, TEXTOS, FIS, PARTES, DATA y APP en ese orden'); }
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"') || !tpl.includes('id="f-' + v + '"')) fail('la plantilla debe tener la pestaña y la fila de controles de la sala', v);
const VECINAS_EXPO = ['escalas', 'reloj', 'mareas'];
for (const e of VECINAS_EXPO) if (tpl.split('{{EXPO:' + e + '}}').length !== 2) fail('la ayuda debe enlazar una vez con la exposición vecina:', e);
if (!new RegExp("vecinas: \\[" + VECINAS_EXPO.map(e => "'" + e + "'").join(', ') + "\\]").test(read('gravedad-build.js'))) fail('gravedad-build.js debe declarar las exposiciones que enlaza la plantilla');
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
/* las claves que gravedad-app.js compone: las de un valor que no es una cifra y las de por qué está apagado un botón */
const UI_COMPUESTAS = { "T.ui[gira ? 'v.gira' : 'v.cae']": ['v.gira', 'v.cae'], "T.ui[gira ? 'd.roza.gira' : 'd.roza.cae']": ['d.roza.gira', 'd.roza.cae'], "T.ui[soles ? 'u.sol1' : 'u.tierra1']": ['u.sol1', 'u.tierra1'], "T.ui[soles ? 'u.soles' : 'u.tierras']": ['u.soles', 'u.tierras'],
  "T.ui['m.real.' + por]": ['m.real.no', 'm.real.ya'], "T.ui[E.dentro ? 'lect.dentro' : 'lect.texto']": ['lect.dentro', 'lect.texto'], "T.ui[g >= 360 ? 'roza.vuelta' : g >= 180 ? 'roza.media' : ": ['roza.vuelta', 'roza.media'], "T.ui[k]": ['cv.sale', 'cv.cae', 'cv.roza'],
  "T.ui[E.dentro ? 'cv.tubola.dentro' : 'cv.tubola']": ['cv.tubola.dentro', 'cv.tubola'], "T.ui[lm === -3 ? 'eje.m3' : 'eje.m6']": ['eje.m3', 'eje.m6'],
  "T.ui['escena.' + v]": VISTAS.map(v => 'escena.' + v), "T.ui['sala.' + v]": VISTAS.map(v => 'sala.' + v) };
{ const sinConocidas = Object.keys(UI_COMPUESTAS).reduce((s, k) => s.split(k).join(''), app);
  for (const k of Object.keys(UI_COMPUESTAS)) if (!app.includes(k)) delete UI_COMPUESTAS[k];
  for (const m of sinConocidas.matchAll(/T\.(?:ui|f)\[(?:[^'"\]][^\]]*|['"][^'"\]]*['"]\s*\+[^\]]*)\]/g)) fail('gravedad-app.js pide un texto con una clave calculada que la comprobación no conoce:', m[0]);
  for (const l of Object.values(UI_COMPUESTAS)) for (const k of l) if (!uiApp.includes(k)) uiApp.push(k); }
for (const [nombre, src] of [['gravedad-app.js', app], ['gravedad-fis.js', read('gravedad-fis.js')], ['gravedad-data.js', read('gravedad-data.js')], ['gravedad-partes.js', read('gravedad-partes.js')]]) {
  if (/[áéíóúñ¿¡]/i.test(src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/throw new Error\((?:'[^']*'|[^)])*\)/g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en gravedad-textos.<idioma>.js)');
}
if (/[áéíóúñ]/i.test(tpl.replace(/\{\{t:[^{}]*\}\}/g, '').replace(/<!--[\s\S]*?-->/g, ''))) fail('la plantilla parece llevar texto en español fuera de los marcadores');
for (const m of tpl.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<kbd>[^<]*<\/kbd>|<b>\d<\/b>/g, '').replace(/\{\{[^{}]*\}\}/g, '').matchAll(/>([^<]*)</g)) if (/\p{L}/u.test(m[1])) fail('la plantilla lleva texto fuera de los marcadores:', m[1].trim());
for (const m of tpl.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) if (!/\{\{t:[^{}]+\}\}/.test(m[2]) && !/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1])) fail('la plantilla tiene un botón sin letras y sin nombre (aria-label):', m[0].slice(0, 80));
for (const m of tpl.matchAll(/<(?:input|select)\b([^>]*)>/g)) { const id = (/\sid="([^"]+)"/.exec(m[1]) || [])[1]; if (!/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1]) && !(id && tpl.includes('<label for="' + id + '">'))) fail('la plantilla tiene un mando sin nombre:', m[0].slice(0, 80)); }
for (const m of tpl.matchAll(/<dialog\b([^>]*)>/g)) if (!/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1])) fail('la plantilla tiene una ventana sin nombre (aria-label):', m[0].slice(0, 80));
if (!/<div class="[^"]*" id="atajos" role="group" aria-label="\{\{t:[^{}]+\}\}">/.test(tpl)) fail('la plantilla debe dar nombre al grupo de los atajos');
for (const k of ['no', 'ya']) if (!new RegExp('<p class="sr" id="n-real-' + k + '" hidden>\\{\\{t:m\\.real\\.' + k + '\\}\\}</p>').test(tpl)) fail('lo apagado debe decir por qué lo está: falta el texto', 'm.real.' + k);
if (!/setAttribute\('aria-describedby', 'n-real-' \+ por\)/.test(app)) fail('lo apagado debe decir por qué lo está: el botón del tamaño de verdad no enlaza su texto');
/* Los números se escriben con las funciones de base-fmt.js. En la lógica, toFixed y toPrecision solo redondean (dentro de
   Number(…)) o hacen la clave de una caché: ninguno sale a la vista */
{ const resto = app.replace(/Number\([^()]*\.to(?:Fixed|Precision)\([^()]*\)\)/g, '').replace(/const clave = [^;\n]*;/g, ''), m = /[^\n]*(?:\.to(?:Fixed|Precision|Exponential|LocaleString)\(|\bIntl\.)[^\n]*/.exec(resto);
  if (m) fail('gravedad-app.js escribe un número a mano, sin las funciones de base-fmt.js:', m[0].trim().slice(0, 120)); }
{ const cadenas = [...app.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)].map(m => m[1] ?? m[2] ?? m[3]);
  if (cadenas.length < 200) fail('la comprobación ya no encuentra las cadenas de gravedad-app.js:', cadenas.length);
  for (const c of cadenas) {
    const limpia = c.replace(/\$\{[^}]*\}/g, '').replace(/<[^>]*>/g, ''), tecnica = c === 'use strict' || /sans-serif/.test(c) || /^[#.][\w-]/.test(c) || /^\(prefers-/.test(c) || /^position:/.test(c) || /^<svg /.test(c) || /^data:image/.test(c) || /^dialog\[/.test(c);
    if (!tecnica && /\p{L}{2,} \p{L}{2,}/u.test(limpia)) fail('gravedad-app.js lleva un texto a la vista, que va en gravedad-textos.<idioma>.js:', c);
    if (/%|\d,\d/.test(c.replace(/rgba?\([^)]*\)/g, ''))) fail('gravedad-app.js escribe una unidad o un decimal a mano, que es cosa de base-fmt.js:', c);
  } }
{ const ids = [...new Set([...app.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))].filter(id => !/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(id)), salidas = [...tpl.matchAll(/<output [^>]*>/g)].map(m => m[0]), mandos = [...tpl.matchAll(/<input type="range"[^>]*>/g)].map(m => m[0]);
  if (ids.length < 25) fail('la comprobación ya no encuentra los ids que busca gravedad-app.js:', ids.length);
  for (const id of ids) if (!/-$/.test(id) && !tpl.includes('id="' + id + '"')) fail('gravedad-app.js busca #' + id + ' y la plantilla no lo tiene');
  if (salidas.length !== 2 || salidas.some(s => !/ aria-hidden="true"/.test(s))) fail('la cifra de cada mando debe llevar aria-hidden="true"');
  if (mandos.length !== 2) fail('la plantilla debe tener los dos mandos deslizantes:', mandos.length);
  if ((tpl.match(/<select\b/g) || []).length !== 2) fail('la plantilla debe tener dos listas: la de la masa y la del objeto');
  if (!/\n\.sr\{[^}]*white-space:nowrap/.test(css)) fail('lo que va oculto a la vista (.sr) debe llevar white-space:nowrap'); }
/* las dos listas no encogen por debajo de su nombre más largo: su rótulo se mide en la página con todos los nombres, y no se corta */
if (!/mide\(nObj, nombres\.concat\(T\.ui\['m\.obj\.otra'\]\)\); mide\(nSel, nombres\);/.test(app) || !/\n\.lugar \.n\{[^}]*white-space:nowrap/.test(css) || /\.lugar \.n\{[^}]*(overflow|text-overflow)/.test(css)) fail('las dos listas deben medir su rótulo con todos los nombres, y no partirlo ni cortarlo');
{ const usos = (app.match(/localStorage\./g) || []).length, guardados = (app.match(/try\s*\{[^{}]*localStorage\./g) || []).length;
  if (usos < 2 || usos !== guardados) fail('gravedad-app.js debe usar localStorage dentro de try/catch, para leer y para guardar:', usos, guardados);
  if (!/document\.fonts\.ready\.then\(\(\) => \{ measure\(\); \}\)/.test(app) || !/document\.fonts\.addEventListener\('loadingdone', \(\) => \{ measure\(\); \}\)/.test(app)) fail('gravedad-app.js debe volver a pintar cuando llega una tipografía'); }
/* Los signos que no trae una de las dos tipografías no se escriben en el lienzo ni en ningún texto: ni el «±», ni un
   exponente, ni «µ», ni el signo de los segundos de arco. Aquí no hay azar. Y el lienzo se borra una vez por fotograma */
const SIN_LETRA = /[³²→←≈±½µμ″′÷⁰¹⁴-⁹⁻⁺₀-₉]/;
if (SIN_LETRA.test(app.replace(/\/\*[\s\S]*?\*\//g, ''))) fail('gravedad-app.js escribe un signo que no trae una de las dos tipografías');
if (/Math\.random/.test(app)) fail('gravedad-app.js no tira dados');
if ((app.match(/ctx\.clearRect\(/g) || []).length !== 1) fail('gravedad-app.js debe borrar el lienzo una sola vez por fotograma');
for (const regla of ['.lectura', '.ap1 .lectura', '.ap2 .lectura', '.ap3 .lectura', '.low .lectura']) {
  const cuerpo = css.split('\n').map(l => l.trim()).filter(l => l.startsWith(regla + '{')).map(l => l.slice(regla.length));
  if (!cuerpo.length || cuerpo.some(c => !/[{;]height:\d+(\.\d+)?(px|em)/.test(c))) fail('gravedad-styles.css: la regla', regla, 'debe dar a la lectura un alto fijo');
}
{ const cl = [...((/const APRIETO = (\[\[.*\]\]);/.exec(app) || [])[1] || '').matchAll(/'(ap\d)'/g)].map(m => m[1]); if (cl.length < 3 || cl.some(c => !css.includes('.' + c + ' '))) fail('las clases del apriete de gravedad-app.js no están en gravedad-styles.css:', cl.join()); }
/* un toque en el lienzo que elige un objeto se atiende al levantar el dedo, y lo que se arrastra está en la lista de la base */
if (!/addEventListener\('pointerup'/.test(app) || /addEventListener\('click', [^)]*\bcv\b/.test(app)) fail('el toque en el lienzo se atiende al levantar el dedo, no en un click');
/* el icono de al lado va a la escala de la bola: su cuadro se agranda lo que le falta a su disco */
if (!/caja = lado \* 100 \/ par\.u/.test(app) || VECINAS.esc.some(o => !(o.u >= 80 && o.u <= 100))) fail('el icono de al lado debe dibujarse a la escala de la bola, con lo que mide su disco');

/* ---------- 4. enlaces ---------- */
const linea = de => (new RegExp('\\nconst ' + de + ' = [^\\n]*').exec(app) || [''])[0];
const bloques = [...app.matchAll(/\/\* <cuentas> \*\/([\s\S]*?)\/\* <\/cuentas> \*\//g)].map(m => m[1]);
const enlace = (/\/\* <enlace> \*\/([\s\S]*?)\/\* <\/enlace> \*\//.exec(app) || ['', ''])[1];
if (bloques.length !== 5 || bloques.join('').length < 12000) fail('gravedad-app.js: no se encuentran los cinco bloques de las cuentas');
if (/document|window|\$\(|ctx\.|localStorage|performance|history/.test((bloques.join('\n') + enlace).replace(/\/\*[\s\S]*?\*\//g, ''))) fail('los bloques de las cuentas o el del enlace de gravedad-app.js tocan el documento');
if (!/const o = Object\.create\(null\)/.test(enlace) || /=\s*\{\s*\}/.test(enlace)) fail('el bloque del enlace debe leer la dirección en un mapa sin prototipo, Object.create(null)');
const fuentes = lang => [read('gravedad-fis.js'), PARTES.partes(lang), read('gravedad-data.js')].join('\n;');
const ESTADO = 'const S = { vista: VISTAS[0], im: IM0, t: INICIAL.t, a: A0, o: INICIAL.o };';
const SALE = 'this.P = { S, D, F, Q, VAL, MASAS, IM, IM0, MMAX, NU, A0, AMIN, AMAX, topeDe, OBJ, G0, MS, paradas, posDe, claveM, casillaM, ancho6, escena, tres, cifra, razon, derivar, lectura, soloDibujo, lecturasDe, escapan, sujeto, anchoTxt, textoPaso, parecido, parecida, masa, masaObj, largo, uLargo, uTiempo, uAngulo, angulo, kms, pct, cien, qTxt, vecesHor, veces, cnt, alTam, aMasa, aObjeto, normalizar, estado, leer, aplicar, breve: () => breve };';
const ejecuta = (lang, T) => { const c = vm.createContext({ T }); vm.runInContext([leerBase('base-fmt.js'), fuentes(lang), linea('TAU').trim(), bloques[0], bloques[1], ESTADO, ...bloques.slice(2), enlace, SALE].join('\n;'), c, { filename: 'gravedad-app.js <cuentas>' }); return c.P; };
let Y = null;
try { Y = ejecuta('es', loadTexts(path.join(here, 'gravedad-textos.es.js'))); } catch (e) { fail('gravedad-app.js: no se puede ejecutar aquí lo que calcula y lo que lee y escribe el enlace:', e.message); }
const canonicas = new Set();
if (Y) {
  const { S } = Y, abre = (h, todo, dice = todo) => { const o = Y.leer(h); if (!o) return null; Y.aplicar(o, todo); return Y.estado(dice); };
  const clave = ms => Y.claveM(Y.casillaM(ms)), A0 = String(Y.A0);
  if (Y.A0 !== 12742000) fail('el ancho de partida es el de la Tierra, con seis cifras:', Y.A0);
  const topeT = String(Y.topeDe(Y.IM0)), topeM87 = String(Y.topeDe(Y.IM.m87));
  const IGUALES = ['aprieta', 'existe', 'aprieta&m=sol', 'aprieta&t=dentro', 'aprieta&t=1.5', 'aprieta&t=1.125', 'aprieta&a=0.0355', 'aprieta&a=500', 'aprieta&a=0.000001', 'aprieta&a=' + topeT, 'aprieta&m=m87&a=' + topeM87, 'aprieta&m=j0030&t=1.5', 'aprieta&m=m87', 'aprieta&m=m87&t=1.5', 'aprieta&m=m87&a=1000',
    'aprieta&m=sol&a=3000', 'aprieta&m=' + clave(0.5), 'aprieta&m=' + clave(0.5) + '&a=30000', 'aprieta&m=' + clave(0.5) + '&t=dentro', 'aprieta&m=' + clave(1e-7) + '&t=1.125', 'existe&o=j0740', 'existe&o=m87&t=dentro', 'existe&a=0.0355', 'existe&o=sol&m=sol&t=1.5',
    'existe&m=' + clave(0.5), 'existe&o=luna&m=cygx1&a=1000000', 'existe&m=m87&a=100000000000000'];
  const CAMBIAN = { 'aprieta&m=tierra': 'aprieta', 'aprieta&t=real': 'aprieta', 'aprieta&m=sol&t=real': 'aprieta&m=sol', 'aprieta&m=m87&t=dentro': 'aprieta&m=m87', 'aprieta&m=0.5': 'aprieta&m=' + clave(0.5), 'aprieta&m=1': 'aprieta&m=sol', 'aprieta&m=1e99': 'aprieta&m=' + Y.claveM(Y.MMAX),
    'aprieta&m=1e-99': 'aprieta&m=' + Y.claveM(0), 'aprieta&m=0': 'aprieta', 'aprieta&m=-1': 'aprieta', 'aprieta&m=': 'aprieta', 'aprieta&m': 'aprieta', 'aprieta&m=pluton': 'aprieta', 'aprieta&m=constructor': 'aprieta', 'aprieta&m=__proto__': 'aprieta', 'aprieta&m=toString': 'aprieta',
    'aprieta&t=2': 'aprieta', 'aprieta&t=foton': 'aprieta', 'aprieta&t=constructor': 'aprieta', 'aprieta&t=': 'aprieta', 'aprieta&a=0': 'aprieta', 'aprieta&a=-5': 'aprieta', 'aprieta&a=cinco': 'aprieta', 'aprieta&a=': 'aprieta', 'aprieta&a=1e-99': 'aprieta&a=0.000001', 'aprieta&a=1e-6': 'aprieta&a=0.000001', 'aprieta&a=1E3': 'aprieta&a=1000', 'aprieta&a=1e3': 'aprieta&a=1000', 'aprieta&a=1e99': 'aprieta&a=' + topeT, 'aprieta&a=1e+12': 'aprieta&a=' + topeT, 'aprieta&m=m87&a=1e99': 'aprieta&m=m87&a=' + topeM87,
    'aprieta&a=0.03551234': 'aprieta&a=0.0355123', 'aprieta&a=12742000': 'aprieta&a=12742000', 'aprieta&t=1.5&a=3': 'aprieta&t=1.5', 'aprieta&a=3&t=1.5': 'aprieta&t=1.5', 'aprieta&t=dentro&m=sol': 'aprieta&m=sol&t=dentro', 'aprieta&o=j0740': 'aprieta', 'aprieta&o=j0740&m=sol': 'aprieta&m=sol',
    'aprieta&m=sol&m=luna': 'aprieta&m=luna', 'aprieta&__proto__=1&constructor=2': 'aprieta', ['aprieta&m=' + clave(0.5) + '&a=' + A0]: 'aprieta&m=' + clave(0.5), ['aprieta&m=' + clave(0.5) + '&t=real']: 'aprieta&m=' + clave(0.5), 'aprieta&m=1.0000001': 'aprieta&m=sol',
    'existe&o=tierra': 'existe', 'existe&o=pluton': 'existe', 'existe&o=constructor': 'existe', 'existe&o=__proto__': 'existe', 'existe&o=': 'existe', 'existe&m=sol': 'existe', 'existe&o=sol&m=sol': 'existe&o=sol', 'existe&m=m87': 'existe', 'existe&m=m87&t=dentro': 'existe', 'existe&m=m87&a=1000': 'existe',
    'existe&t=1.5&o=sol': 'existe&o=sol&t=1.5', 'existe&m=sol&o=luna&t=1.5': 'existe&o=luna&m=sol&t=1.5' };
  /* «a=12742000» con la masa de la Tierra es un ancho puesto a mano: se queda, que no es lo mismo que estar a su tamaño (la casilla es la misma) */
  for (const [h, da] of IGUALES.map(h => [h, h]).concat(Object.entries(CAMBIAN))) if (abre(h) !== da) fail('el enlace #' + h, 'deja la dirección en', abre(h), 'y debería dejarla en', da);
  for (const h of ['', 'xyz-invalido', 'constructor', '__proto__', 'toString', '&m=sol', 'Aprieta', 'gravedad', 'aprieta=1']) if (abre(h) !== null) fail('el enlace #' + h, 'abre algo y no es de ninguna sala');
  /* en la memoria caben las dos salas; en la dirección, solo lo que se ve en la abierta */
  for (const h of ['aprieta&o=j0740&m=sol', 'existe&o=j0740&m=sol', 'existe&m=m87', 'aprieta&o=sgra&m=j0030&t=1.5', 'existe&o=sgra&m=m87&a=1000']) if (abre(h, true) !== h) fail('en la memoria no caben las dos salas:', h, 'vuelve como', abre(h, true));
  for (const [h, da] of [['aprieta&o=j0740&m=sol', 'aprieta&m=sol'], ['existe&o=j0740&m=sol', 'existe&o=j0740'], ['existe&m=m87', 'existe']]) if (abre(h, true, false) !== da) fail('la dirección lleva lo que no se ve en su sala:', h, abre(h, true, false));
  for (const [h, da] of [['existe&m=sol', 'existe'], ['existe&o=luna&m=m87', 'existe&o=luna']]) { abre(h); if (Y.estado(true) !== da) fail('el enlace #' + h, 'cambia la bola de la sala 1 sin que se vea:', Y.estado(true)); }
  for (const h of ['aprieta&o=j0740']) { abre(h); if (S.o !== INICIAL.o) fail('el enlace #' + h, 'cambia el objeto de la sala 2 sin que se vea'); }
  /* Cada casilla de los dos mandos tiene su enlace, que vuelve a ella: con la masa de cada objeto y con una de cada siete de las demás, todos los tamaños */
  const ida = donde => {
    const como = () => [S.im, S.t, S.t === null ? S.a : '', S.o].join(), h = Y.estado(), antes = como(); canonicas.add(h);
    if (h.length > 60) { fail(donde, 'deja una dirección demasiado larga:', h); return false; }
    const o = Y.leer(h); if (!o) { fail(donde, 'deja una dirección que no se puede leer:', h); return false; }
    S.im = Y.IM0; S.t = INICIAL.t; S.a = Y.A0; S.o = INICIAL.o; Y.aplicar(o);
    if (Y.estado() !== h || como() !== antes) { fail(donde, 'no tiene un enlace que vuelva a ella:', h, '→', Y.estado(), como(), antes); return false; }
    return true;
  };
  S.vista = 'aprieta'; S.o = INICIAL.o;
  const claves = Y.MASAS.map((_, i) => Y.claveM(i));
  if (new Set(claves).size !== claves.length) fail('dos casillas de la masa se escriben igual en la dirección');
  for (let i = 1; i <= Y.MMAX; i++) if (!(Y.MASAS[i].gm > Y.MASAS[i - 1].gm * 1.01)) fail('dos casillas de la masa están a menos de un 1 %:', claves[i - 1], claves[i]);
  if (Y.MASAS.filter(s => s.id).map(s => s.id).join() !== objIds.join() || Y.MASAS.some(s => s.id && s.gm !== obj(s.id).gm)) fail('cada objeto tiene su casilla en el mando de la masa, con su masa justa, y solo una');
  if (!rel(Y.MASAS[0].gm / T0.gm, 0.01, .06) || !rel(Y.MASAS[Y.MMAX].gm / MS, 1e10, 1e-9) || Y.MMAX < 340 || Y.MMAX > 360) fail('el mando de la masa va de 0,01 Tierras a 10 000 millones de soles, en unas 350 casillas:', Y.MMAX + 1);
  if (Y.NU + 2 !== 282 || Y.paradas(Y.IM0).length + 1 !== 282 || Y.paradas(0).length + 1 !== 282 || !(Y.topeDe(0) >= Y.A0)) fail('el mando del tamaño tiene 282 casillas, y con la masa más pequeña llega al ancho de partida:', Y.NU + 2, Y.topeDe(0));
  /* ninguna bola pasa de un año luz de ancho ni de las veces su horizonte que da la última casilla: con las masas mayores el mando se queda sin las últimas */
  if (MANDOS.tope !== K.al || !(Math.log10(MANDOS.tope) < MAPA.y1)) fail('el mando del tamaño acaba en un año luz, que cabe en el plano de la sala 2');
  for (let im = 0; im <= Y.MMAX; im++) { const ps = Y.paradas(im), rs = GRAV.rs(Y.MASAS[im].gm), u = ps[ps.length - 1];
    if (ps.length < 60 || !(Y.topeDe(im) <= MANDOS.tope) || !(2 * u.q * rs <= MANDOS.tope) || (ps.length < Y.NU + 1 && !(2 * (1 + 10 ** (u.u + MANDOS.du)) * rs > MANDOS.tope))) { fail('la masa', Y.claveM(im), ': el mando del tamaño no acaba donde debe:', ps.length, Y.topeDe(im)); break; } }
  bucle: for (let im = 0; im <= Y.MMAX; im++) {
    if (!Y.MASAS[im].id && im % 7) continue;
    const ps = Y.paradas(im), o = Y.MASAS[im].id ? obj(Y.MASAS[im].id) : null, donde = 'la masa ' + claves[im];
    /* las casillas del tamaño: de menor a mayor, y cada valor justo en una y solo una */
    for (let k = 1; k < ps.length; k++) if (!(ps[k].q > ps[k - 1].q)) { fail(donde, ': las casillas del tamaño no van de menor a mayor en', k); break bucle; }
    for (const [que, q] of [['foton', PARADAS.foton], ['limite', PARADAS.limite], ['real', o && o.R ? o.R / GRAV.rs(o.gm) : null]]) {
      const con = ps.filter(p => p.que === que);
      if (q === null ? con.length : con.length !== 1 || con[0].q !== q) { fail(donde, ': el tamaño «' + que + '» no tiene su casilla, y solo una'); break bucle; }
    }
    for (let k = 0; k <= ps.length; k++) {
      S.im = im; S.t = 'dentro'; S.a = Y.A0; Y.normalizar(); Y.derivar(); Y.alTam(k); Y.derivar();
      if (Y.D.pos !== k) { fail(donde, ': la casilla', k, 'del tamaño deja el mando en la', Y.D.pos); break bucle; }
      if (k && !Y.D.E.dentro && !rel(Y.D.E.q, ps[k - 1].q, 6e-6)) { fail(donde, ': la casilla', k, 'del tamaño no da las veces que dice:', Y.D.E.q, ps[k - 1].q); break bucle; }
      if ((k === 0) !== Y.D.E.dentro) { fail(donde, ': solo la primera casilla del tamaño está dentro; no la', k); break bucle; }
      if (!ida(donde + ', casilla ' + k + ' del tamaño')) break bucle;
    }
  }
  /* y todas las masas, con el tamaño que deja la anterior: el ancho se conserva al cambiar de masa, hasta donde llega el mando con la nueva, y lo de dentro sigue dentro */
  for (const [t, a] of [['real', null], [null, 0.0355], [null, 25000], ['foton', null], ['dentro', null], [null, 9e15]]) {
    S.im = Y.IM0; S.t = t || null; S.a = a || Y.A0; Y.normalizar(); Y.derivar();
    let ancho = Y.D.E.ancho, dentro = Y.D.E.dentro;
    for (const im of [...Array(Y.MMAX + 1).keys()].concat([...Array(Y.MMAX + 1).keys()].reverse())) {
      if (im === S.im) continue;
      const eraNombre = S.t !== null;
      Y.aMasa(im); Y.derivar(); const E = Y.D.E;
      if (dentro && eraNombre ? !E.dentro : S.t !== null && !(E.dentro && S.t === 'real') ? true : !rel(S.a, Math.min(ancho, Y.topeDe(im)), 1e-5)) { fail('al cambiar la masa a', claves[im], 'la bola no conserva su ancho, o sale de dentro:', S.t, S.a, ancho); break; }
      if (!E.dentro && !(E.q <= 1 + 10 ** MANDOS.u1 * (1 + 1e-5) && E.ancho <= MANDOS.tope)) { fail('con la masa', claves[im], 'la bola mide más de lo que da su mando:', E.q, E.ancho); break; }
      if (!ida('la masa ' + claves[im] + ' con el tamaño heredado')) break;
      if (S.t === null) ancho = S.a; dentro = E.dentro;
    }
  }
  /* y la última casilla del tamaño, con todas las masas */
  for (let im = 0; im <= Y.MMAX; im++) { S.im = im; S.t = 'dentro'; S.a = Y.A0; Y.normalizar(); Y.derivar(); Y.alTam(Y.D.ps.length); Y.derivar(); if (Y.D.pos !== Y.D.ps.length || S.a !== Y.topeDe(im)) { fail('la masa', claves[im], ': la última casilla del tamaño no es su tope'); break; } if (!ida('la masa ' + claves[im] + ', última casilla del tamaño')) break; }
  /* los objetos, de uno en uno, y el elegido de la sala 2 */
  for (const id of objIds) { S.vista = 'aprieta'; Y.aObjeto(id); Y.derivar(); if (!Y.D.E.nat || Y.D.E.nat.id !== id || Y.estado() !== 'aprieta' + (id === INICIAL.m ? '' : '&m=' + id)) fail('el objeto', id, 'no se abre a su tamaño de verdad:', Y.estado()); ida('el objeto ' + id); }
  for (const id of objIds) { S.vista = 'existe'; S.im = Y.IM0; S.t = 'real'; S.o = id; Y.normalizar(); if (Y.estado() !== 'existe' + (id === INICIAL.o ? '' : '&o=' + id)) fail('el objeto', id, 'elegido en la sala 2 no deja su enlace:', Y.estado()); ida('el objeto ' + id + ' en la sala 2'); }
  S.vista = 'aprieta'; S.o = INICIAL.o;
  /* y las paradas del recorrido son escenas que el enlace sabe decir */
  for (const p of RECORRIDO) {
    S.vista = p.vista; S.im = Y.IM[p.m]; S.t = p.t || null; S.a = p.a ? Y.ancho6(p.a) : Y.A0; S.o = p.o; const antes = [S.t, S.a].join(); Y.normalizar();
    if ([S.t, S.a].join() !== antes) fail('la parada', p.id, 'no está escrita como la deja la página:', antes, '→', [S.t, S.a].join());
    ida('la parada ' + p.id);
  }
}
/* y las notas del sitio aceptan los enlaces que escribe gravedad-app.js y ninguno que no valga */
{ const NOTASLIB = require('../notas/notas-lib.js'), EX = NOTASLIB.datos().EXPOS.gravedad;
  if (!EX) fail('falta la entrada de la exposición en notas/notas-data.js (EXPOS.gravedad)');
  else {
    const d = NOTASLIB.expo('gravedad'); let mal = 0;
    for (const h of canonicas) if (!EX.vale(d, h) && mal++ < 5) fail('notas-data.js rechaza un enlace que escribe la página:', h);
    for (const h of ['aprieta', 'existe', 'aprieta&m=sol', 'aprieta&t=dentro', 'aprieta&t=1.5', 'aprieta&t=1.125', 'aprieta&a=0.0355', 'aprieta&m=m87', 'aprieta&m=m87&a=1000', 'existe&o=j0740', 'existe&o=m87&t=dentro', 'existe&o=sol&m=sol&t=1.5', 'existe&m=m87&a=100000000000000']) if (!EX.vale(d, h)) fail('notas-data.js rechaza un enlace que vale:', h);
    for (const h of ['', 'gravedad', 'aprieta&m=tierra', 'aprieta&t=real', 'aprieta&m=m87&t=dentro', 'aprieta&m=0.5', 'aprieta&m=1', 'aprieta&m=pluton', 'aprieta&m=constructor', 'aprieta&t=2', 'aprieta&t=foton', 'aprieta&t=', 'aprieta&t', 'aprieta&a=0', 'aprieta&a=-5', 'aprieta&a=cinco', 'aprieta&a=',
      'aprieta&a=0.03551234', 'aprieta&a=0.0355000', 'aprieta&a=1e-7', 'aprieta&a=1e28', 'aprieta&a=1e+27', 'aprieta&a=1000000000000', 'aprieta&m=m87&a=9460740000000000', 'aprieta&a=1e3', 'aprieta&a=1E3', 'aprieta&a=12742000.0', 'aprieta&t=1.5&a=3', 'aprieta&a=3&t=1.5', 'aprieta&t=dentro&m=sol', 'aprieta&o=j0740', 'aprieta&m=sol&m=luna', 'aprieta&__proto__=1', 'existe&o=tierra', 'existe&o=pluton', 'existe&o=constructor',
      'existe&m=sol', 'existe&o=sol&m=sol', 'existe&m=m87', 'existe&m=m87&a=1000', 'existe&t=1.5&o=sol', 'existe&m=sol&o=luna&t=1.5']) if (EX.vale(d, h)) fail('notas-data.js acepta un enlace que no vale:', h);
  }
}

/* ---------- 5. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(leerBase('base-fmt.js') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^gravedad-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta gravedad-textos.es.js');
/* Lo que afirman las notas, contra la cuenta: las cifras que cada una debe decir, recalculadas aquí. Las demás de su lista
   (un año, una fracción) son de su fuente, y la nota dice esas y solo esas */
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
const LT = GRAV.lecturas(T0.gm, T0.R), SB = obj('siriob');
const NOTA_DEBE = {
  ancho: [],
  peso: [r2(LT.peso), PERSONA.pelota * 3.6],
  newton: [pre(2 / LT.x, 2), 2, Math.round((GRAV.lecturas(T0.gm, 2 * LT.rs).peso / (T0.gm / (2 * LT.rs) ** 2) - 1) * 100)],
  linterna: [DIBUJO.n, 100 / DIBUJO.n, 100, PARADAS.foton],
  roza: [r2(GRAV.lecturas(MS, SOL.R).desvio / ARCSEG), MEDIDAS.sol.gamma, MEDIDAS.sol.margen],
  reloj: [r1(LT.atraso * K.dia * 1e6), r1(VECINAS.tierra.lg * K.dia * 1e6)],
  sirio: [Math.round(GRAV.lecturas(SB.gm, SB.R).rojo * C / 1e3), MEDIDAS.siriob.rojo, MEDIDAS.siriob.margen],
  marea: [PERSONA.alto],
  limite: [9, 8, 7, 6, 49, 48, r2(LIMITES.dominante), LIMITES.causal],
  neutrones: [1],
};
if (r2(LT.peso) !== 9.82 || NOTA_DEBE.newton.join() !== '1400000000,2,41' || NOTA_DEBE.reloj.join() !== '60.1,60.2' || NOTA_DEBE.roza[0] !== 1.75 || NOTA_DEBE.sirio[0] !== 80) fail('las cifras que citan las notas ya no son las que dicen:', JSON.stringify(NOTA_DEBE));
for (const [id, l] of Object.entries(NOTA_DEBE)) { const n = NOTAS.find(x => x.id === id); if (!n) fail('la comprobación cita una nota que no existe:', id); else for (const c of l) if (!n.cifras.some(x => rel(x, c, 1e-9))) fail('nota', id, ': la cuenta da', c, 'y los datos no lo declaran entre sus cifras:', n.cifras.join()); }
/* «margen de alrededor de 1 km hacia cada lado», «menos densos que el aire», «cientos de vueltas por segundo» no se puede comprobar aquí */
for (const o of OBJETOS.filter(x => x.clase === 'neutrones')) if (o.dR.some(d => !(d > 500 && d < 1500))) fail('nota «neutrones»: el margen del radio de', o.id, 'ya no es de alrededor de 1 km');
/* las fichas de los objetos dicen sus cifras, las de su artículo */
const km = m => m / 1e3, FICHA_DEBE = {
  siriob: [1.018, 0.011, 0.008098, 0.000046, 2017], j0030: [2019, 1.34, 0.15, 0.16, 12.71, 1.14, 1.19, 1.44, 0.15, 0.14, 13.02, 1.24, 1.06], j0437: [1.418, 0.037, 11.36, 0.95, 0.63, 2024],
  j0740: [2021, 2.072, 0.067, 0.066, 12.39, 1.30, 0.98, 2.08, 13.7, 2.6, 1.5], cygx1: [21.2, 2.2, 2021], sgra: [4.297e6, 0.012e6, 2022, 4e6], m87: [6.5e9, 0.7e9, 2019], sol: [2015] };
for (const [id, l] of Object.entries(FICHA_DEBE)) { const o = obj(id), t = TECLEADO[id]; if (!t) continue;
  const en = id === 'siriob' ? m => m / RSOL : km, suyas = [o.ms, ...o.dM, ...(o.R ? [en(o.R), ...o.dR.map(en)] : []), ...(o.otro ? [o.otro.ms, km(o.otro.R), ...o.otro.dR.map(km)] : [])];
  for (const x of suyas) if (!l.some(y => rel(x, y, 1e-6))) fail('la ficha de', id, 'debe decir', x, 'y la comprobación no lo espera'); }
const DEBE = {};
for (const o of NOTAS) DEBE['notas.' + o.id + '.d'] = o.cifras;
for (const [id, l] of Object.entries(FICHA_DEBE)) DEBE['obj.' + id + '.ficha'] = l;
Object.assign(DEBE, { 'notas.linterna.n': [2 * DIBUJO.n], 'ui «mas.ninguno»': [2 * DIBUJO.n], 'ui «lec.foton»': [PARADAS.foton], 'ui «lec.limite»': [9, 8], 'ui «mas.todos»': [2 * DIBUJO.n], 'ui «escena.aprieta»': [2 * DIBUJO.n], 'ui «escena.existe»': [OBJETOS.length], 'ui «mas.lupa»': [OBJETOS.filter(o => o.clase === 'neutrones').length, 9, 8, PARADAS.foton],
  'ui «pelota.nada»': [1], 'pasos.foton.d': [PARADAS.foton], 'pasos.existe.d': [2, 3], 'ui «cv.mas»': [], 'ui «ayuda.aprieta»': [1, 2], 'ui «ayuda.existe»': [2, 1] });
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma */
const ARGS = (F, T) => {
  const N = T.nivel, kms = F.withUnit(F.sig(212, 3), 'km/s'), t = F.fmtTime(4.65e-11), a = F.fmtLen(0.0355), veces = F.fmtTimes(718e6), cien = T.f.deCada(F.fixed(36, 0)), ang = T.f.ang(F.sig(1.75, 3), T.ang.seg), peso = T.f.pesas('mas', F.fmtTimes(16e18));
  const suj = T.f.sujMasa(T.obj.tierra.masa, a), m = T.ui['u.tierra1'], dos = T.f.entre(F.sig(23, 3), F.withUnit(F.sig(27.7, 3), 'km'));
  return {
    paso: [[3, 9]], entre: [[F.sig(23, 3), F.withUnit(F.sig(27.7, 3), 'km')]], veces: [[F.sig(2.53, 3)], ['1']], deCada: [[F.fixed(36, 0)]], ang: [[F.sig(1.75, 3), T.ang.seg], ['1', T.ang.min]], ancho: [[a]], cvHor: [[veces]], cvNivel: [[N.calc]], cvVecino: [[T.obj.tierra.n, a]],
    vozTam: [[a, veces]], vozMas: [[m, T.obj.tierra.masa], [m, '']], vPeso: [['mas', veces], ['menos', veces], ['igual']], vMarea: [['mas', veces], ['menos', veces], ['igual']], vDens: [['mas', veces], ['menos', veces], ['igual']], vDensNucleo: [['mas', veces], ['menos', veces], ['igual']], vLento: [[veces]], vAtraso: [[t]], nLejos: [[T.lejos.luna]],
    dPeso: [[F.withUnit(F.fixed(36, 0), 'km/h'), T.f.pelotaSube(F.fmtLen(5.09))], [F.withUnit(F.fixed(36, 0), 'km/h'), T.ui['pelota.no']]], pelotaSube: [[F.fmtLen(5.09)]], dIrse: [[F.pct(.707, 1)]], dDens: [[T.f.densComo(T.dens.agua)]],
    densComo: [[T.dens.agua]], densMenos: [[T.dens.aire]], densMas: [[T.dens.nucleo]], densEntre: [[T.dens.agua, T.dens.tierra]], sujMasa: [[T.f.unaMasa(m), a]], sujDentroDe: [[T.obj.tierra.masa]], unaMasa: [[m]],
    titIrse: [[suj, kms, N.calc], [suj, dos, N.calc]], titIrseB: [[kms, N.calc], [dos, N.calc]], titLuz: [[suj, cien, N.calc]], titLuzB: [[cien, N.calc]], titDentro: [[T.f.sujDentroDe(T.obj.tierra.masa), t, N.calc]], titAgujero: [[T.obj.m87.nat, T.f.entre(F.sig(1.04, 3), F.sig(1.29, 3)), N.calc]],
    titDentroB: [[t, N.calc]], titNat: [[T.obj.tierra.nat, kms, N.calc], [T.obj.j0030.nat, dos, N.calc]],
    lecDentro: [[a]], lecAgujero: [[a]], lecCohete: [[peso, T.f.vLento(veces)]], lecRoza: [[T.f.rozaTuerce(ang)], [T.ui['roza.vuelta']]], rozaTuerce: [[ang]], lecTuerce: [[ang, peso]], lecNota: [[ang, peso]], lecNewton: [[peso, ang, F.fmtCount(1.44e9)]], lecHor: [[a, veces]],
    lecPesarias: [[peso]], pesas: [['mas', veces], ['menos', veces], ['igual']], lecNubes: [[peso]], lecSol: [[ang]], lecMedida: [[m, a, veces]], lecSirio: [[kms, F.withUnit(F.fixed(80.42, 2), 'km/s'), F.fixed(4.83, 2)]],
    titFicha: [[T.obj.tierra.n, T.obj.tierra.que, m, a, N.ref], [T.obj.j0030.n, T.obj.j0030.que, dos, dos, N.med]], titFichaB: [[T.obj.tierra.n, m, a, N.ref], [T.obj.j0030.n, dos, dos, N.med]], titFichaC: [[T.obj.tierra.n, a, N.ref], [T.obj.j0030.n, dos, N.med]], titFichaAgujero: [[T.obj.m87.n, T.obj.m87.que, m, a, N.med]], fichaQ: [[veces, a]], fichaDens: [[T.f.densMenos(T.dens.aire)]],
    masBola: [[a, veces]], masRayos: [[20, 8, 12]], masDisco: [[a]], masVecino: [[T.obj.tierra.n, a]], masLectura: [[T.lect.peso.n, veces, T.lect.marea.d, N.calc]], masLecturas: [[['a', 'b']]], masTuBola: [[T.obj.tierra.masa, a]], masTuBolaDentro: [[T.obj.tierra.masa]],
  };
};
/* Cada cifra principal lleva su nivel al lado: en el titular de cada escena y en su versión breve */
const TITULARES = ['titIrse', 'titLuz', 'titDentro', 'titFicha'], TIT_SUELTOS = ['titAgujero', 'titNat', 'titFichaAgujero'];
const DONDE = /\b(a la (izquierda|derecha)|(to|on) the (left|right)|(left|right)-hand|encima de la lista|debajo de la lista|above the list|below the list)\b/i;
const AMERICANO = /\b(colors?|colored|centers?|centered|(kilo|centi|milli|nano|pico)?meters?|gray|favor(s|ite|ed)?|neighbors?|neighboring|travel(ed|ing|er)s?|model(ed|ing)|label(ed|ing)|analyze[ds]?|fibers?|defense|sulfur|aluminum|skeptic(al|s)?|catalog(s|ed)?|flashlights?)\b/i;
const ENTRE = { es: /\bentre\b/, en: /\bbetween\b/ }, MARGEN = /\b(margen|give or take|with a margin)\b/;
const POTENCIA = /[⁰¹⁴-⁹⁻]/;
const texts = {}, summary = [], figSummary = [], escenas = {}, pasosDichos = {};
for (const lang of langs) {
  const file = 'gravedad-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('gravedad-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('gravedad-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) err('ui «' + k + '»', 'es un texto que no piden ni la plantilla ni gravedad-app.js');
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) err('f.' + k, 'es una frase que gravedad-app.js no pide');
  /* los catálogos: cada uno con las claves de sus datos y los campos que usa la página */
  const grupo = (nombre, ids, campos, mas = []) => {
    if (!same(Object.keys(T[nombre] || {}), ids)) return err(nombre, 'no coincide con los datos:', ids.filter(i => !(i in (T[nombre] || {}))).concat(Object.keys(T[nombre] || {}).filter(i => !ids.includes(i))).join(', '));
    for (const id of ids) { const t = T[nombre][id]; if (!campos) { str(t, nombre + '.' + id); continue; } for (const c of campos) str(t[c], `${nombre}.${id}.${c}`); for (const k of Object.keys(t)) if (!campos.includes(k) && !mas.includes(k)) err(`${nombre}.${id}`, 'tiene un campo desconocido:', k); else if (!campos.includes(k)) str(t[k], `${nombre}.${id}.${k}`); }
  };
  grupo('obj', objIds, ['n', 'masa', 'nat', 'que', 'ficha'], ['mas']); grupo('lect', lectIds, ['n'], ['d', 'dd', 'nd']); grupo('dens', ['aire', 'agua', 'tierra', 'enana', 'nucleo']); grupo('lejos', LEJOS.map(l => l[1]));
  for (const o of OBJETOS) { const t = (T.obj || {})[o.id] || {}; if (!!t.mas !== (o.z === 'med' && !!o.R)) err('obj.' + o.id, 'lleva o no lleva lo que se añade de un objeto medido con suelo'); }
  for (const l of LECTURAS) { const t = (T.lect || {})[l.id] || {}; if (!!t.dd !== (l.id === 'luz') || !!t.nd !== (l.id === 'marea')) err('lect.' + l.id, 'lleva o no lleva lo que se dice dentro del horizonte'); }
  if (!same(Object.keys(T.ang || {}), ['micro', 'mili', 'seg', 'min', 'vuelta']) || Object.values(T.ang || {}).some(u => !Array.isArray(u) || u.length !== 2 || u.some(s => typeof s !== 'string' || !s))) err('ang', 'deben ser las cinco unidades de un ángulo, cada una con su singular y su plural');
  if (new Set(Object.values(T.nivel || {})).size !== CERTEZAS.length) err('nivel', 'dos niveles de certeza llevan el mismo nombre');
  if (!same(Object.keys(T.nivel || {}), CERTEZAS)) err('nivel no coincide con los niveles de certeza'); else for (const z of CERTEZAS) { str(T.nivel[z], 'nivel.' + z); if (T.nivel[z] !== T.nivel[z].toLowerCase()) err('nivel.' + z, 'va en minúscula: va junto a una cifra'); }
  if (!same(Object.keys(T.cert), CERTEZAS)) err('cert no coincide con los niveles de certeza');
  for (const [k, v] of Object.entries(T.cert)) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k); str(v[1], 'cert.' + k, 20); } }
  for (const [g, ids] of [['notas', notaIds], ['pasos', pasoIds]]) {
    if (!same(Object.keys(T[g]), ids)) err(g, 'no coincide con los datos:', ids.filter(i => !(i in T[g])).concat(Object.keys(T[g]).filter(i => !ids.includes(i))).join(', '));
    for (const id of ids) { const t = T[g][id]; if (!t) continue; str(t.n, `${g}.${id}.n`); if (typeof t.d !== 'function') str(t.d, `${g}.${id}.d`, 40); else if (g !== 'pasos') err(`${g}.${id}.d`, 'debe ser un texto'); for (const k of Object.keys(t)) if (k !== 'n' && k !== 'd') err(`${g}.${id}`, 'tiene un campo desconocido:', k); }
  }
  for (const k of Object.keys(T)) if (!['lang', 'ui', 'f', 'obj', 'lect', 'dens', 'lejos', 'ang', 'nivel', 'cert', 'notas', 'pasos'].includes(k)) err('tiene un grupo que la página no usa:', k);
  /* todos los textos de este idioma, con su nombre */
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', T.ui[k]]);
  for (const g of ['dens', 'lejos', 'nivel']) for (const k of Object.keys(T[g] || {})) todos.push([`${g}.${k}`, T[g][k]]);
  for (const g of ['obj', 'lect']) for (const k of Object.keys(T[g] || {})) for (const q of Object.keys(T[g][k])) todos.push([`${g}.${k}.${q}`, T[g][k][q]]);
  for (const k of Object.keys(T.ang || {})) todos.push(['ang.' + k, T.ang[k].join(' | ')]);
  for (const k of Object.keys(T.cert)) if (Array.isArray(T.cert[k])) todos.push(['cert.' + k, T.cert[k].join(' | ')]);
  for (const g of ['notas', 'pasos']) for (const id of Object.keys(T[g])) for (const k of ['n', 'd']) if (typeof T[g][id][k] === 'string') todos.push([`${g}.${id}.${k}`, T[g][id][k]]);
  const args = ARGS(F, T), frases = {};
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('gravedad-check.js no tiene argumentos de prueba para la frase', k); continue; }
    frases[k] = args[k].map((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s); else if (T.f[k].length !== Math.max(...args[k].map(x => x.length))) err('f.' + k, 'recibe', T.f[k].length, 'datos y la comprobación le da', a.length); todos.push([`f.${k} (caso ${i + 1})`, s]); return String(s); });
  }
  T.todos = Object.fromEntries(todos);
  /* el nivel de la cifra, en el titular y en su versión breve; y la breve no dice ninguna cifra que no diga el titular */
  for (const q of TITULARES.flatMap(k => [k, k + 'B']).concat(TIT_SUELTOS)) for (const s of frases[q] || [err('falta la frase', q)].slice(1)) if (!/\((\p{L}| )+\)\.$/u.test(s)) err('f.' + q, 'no acaba con el nivel de certeza de su cifra:', s);
  for (const k of TITULARES) (frases[k + 'B'] || []).forEach((b, i) => {
    const larga = (frases[k] || [])[i] || (frases[k] || [])[0] || '', fl = figures(larga, lang), fb = figures(b, lang);
    if (fb.some(x => !fl.includes(x))) err('f.' + k + 'B', 'dice cifras que no dice su titular:', b);
    if (!(b.length < larga.length)) err('f.' + k + 'B', 'no es más breve que su titular');
  });
  /* la ficha lleva otra breve, más corta aún, solo con el ancho */
  (frases.titFichaC || [err('falta la frase', 'titFichaC')].slice(1)).forEach((c, i) => {
    const b = frases.titFichaB[i] || '';
    if (!/\((\p{L}| )+\)\.$/u.test(c)) err('f.titFichaC', 'no acaba con el nivel de certeza de su cifra:', c);
    if (figures(c, lang).some(x => !figures(b, lang).includes(x)) || !(c.length < b.length)) err('f.titFichaC', 'no es más breve que la breve de la ficha, o dice cifras que ella no dice:', c);
  });
  /* dos extremos se dicen con «entre» y la unidad una sola vez; el margen de una medida, con palabras */
  if (!ENTRE[lang] || !ENTRE[lang].test(frases.entre[0]) || (frases.entre[0].match(/km/g) || []).length !== 1) err('f.entre', 'dice los dos extremos con la unidad una sola vez:', frases.entre[0]);
  if (!MARGEN.test(frases.lecSirio[0])) err('f.lecSirio', 'da una medida con margen sin decirlo:', frases.lecSirio[0]);
  for (const id of Object.keys(TECLEADO)) if (!MARGEN.test(T.obj[id].ficha)) err('obj.' + id + '.ficha', 'da una medida sin su margen');
  /* una frase termina en punto: la lectura las pone una detrás de otra, y las parte por sus puntos */
  for (const [k, l] of Object.entries(frases)) if (/^(tit|lec[A-Z]|ficha|mas(Bola|Rayos|Disco|Vecino|Lecturas|Elegido|TuBola))/.test(k)) for (const s of l) if (!/[.]$/.test(s)) err('f.' + k, 'debe acabar en punto:', s);
  for (const k of Object.keys(T.ui)) if (/^(lec|mas)\./.test(k) && !/[.]$/.test(T.ui[k])) err('ui «' + k + '»', 'debe acabar en punto');
  for (const id of objIds) for (const k of ['ficha', 'mas']) if (T.obj[id][k] && !/[.]$/.test(T.obj[id][k])) err(`obj.${id}.${k}`, 'debe acabar en punto');
  for (const [what, s] of todos) if (typeof s === 'string' && /(^|\s)(et al|etc|approx|aprox|p\. ej|e\.g|i\.e|vs|Dr|Sr)\.(\s|$)/.test(s)) err(what, 'lleva una abreviatura con punto, y la lectura parte las frases por sus puntos');
  /* lo que acompaña a una lectura no acaba en punto: lo pone la ventana */
  for (const [what, s] of todos) if (/^(lect\.\w+\.(d|dd)|ui «d\.)/.test(what) && /[.]$/.test(s)) err(what, 'no debe acabar en punto');
  for (const k of ['dPeso', 'dIrse', 'dDens']) for (const s of frases[k] || []) if (/[.]$/.test(s)) err('f.' + k, 'no debe acabar en punto');
  /* cada texto que cita un dato debe decir su cifra */
  for (const [what, nums] of Object.entries(DEBE)) {
    const s = T.todos[what]; if (typeof s !== 'string') { err('no existe el texto', what); continue; }
    const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => typeof x === 'number' && Math.abs(x - n) <= 1e-9 * Math.max(1, Math.abs(n)))) err(what, 'debería decir la cifra', n, 'y dice', JSON.stringify(figs));
  }
  /* una nota dice sus cifras y solo esas; su título, ninguna que no sea de su nombre */
  for (const o of NOTAS) {
    const t = T.notas[o.id]; if (!t) continue;
    const figs = figures(t.d, lang).filter(x => typeof x === 'number').sort((a, b) => a - b), decl = [...o.cifras].sort((a, b) => a - b);
    if (figs.length !== decl.length || figs.some((x, i) => !rel(x, decl[i], 1e-9) && !(x === 0 && decl[i] === 0))) err('notas.' + o.id + '.d', 'dice', JSON.stringify(figs), 'y los datos declaran', JSON.stringify(decl));
  }
  for (const [what, s] of todos) {
    if (typeof s !== 'string') continue;
    if (/\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
    if (SIN_LETRA.test(s)) err(what, 'lleva un signo que no trae una de las dos tipografías:', s.match(SIN_LETRA)[0]);
    if (DONDE.test(s)) err(what, 'dice a qué lado está una cosa, y eso cambia con la pantalla:', s.match(DONDE)[0]);
    if (lang === 'en' && AMERICANO.test(s)) err(what, 'no lleva la ortografía británica:', s.match(AMERICANO)[0]);
    if (lang === 'es' ? /\d\.\d/.test(s) || /\d%/.test(s) : /\d,\d/.test(s) || /\d %/.test(s)) err(what, 'escribe un decimal o un porcentaje como en otro idioma');
    if (/m\/s2|km\/s2/.test(s)) err(what, 'escribe una aceleración con un exponente que no se puede poner');
    if (/ningún material|no material/i.test(s)) err(what, 'dice «ningún material» a secas: el límite de 9/8 es el de un fluido');
  }

  /* ---- 6. lo que la página dice de cada escena de los mandos, con sus propias funciones ---- */
  let P = null;
  try { P = ejecuta(lang, T); } catch (e) { err('no se pueden ejecutar aquí las cuentas de gravedad-app.js:', e.message); }
  if (P) {
    const { S, D } = P, vistos = new Set(), cuenta = { aprieta: 0, existe: 0, conMargen: 0 }, N = T.nivel, zc = '(' + N.calc + ')';
    const mira = (donde, s) => {
      if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object|Infinity|null/.test(s)) return err(donde, 'no da un texto válido:', s);
      if (POTENCIA.test(s) || /\de[+-]?\d/.test(s)) err(donde, 'escribe una cifra con una potencia de diez, sin palabras:', s);
      if (/\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(donde, 'tiene una cifra larga sin separar los miles:', s);
      if (SIN_LETRA.test(s)) err(donde, 'lleva un signo que no trae una de las dos tipografías:', s);
      if (/ {2}/.test(s)) err(donde, 'lleva dos espacios seguidos:', s);
      if (/\.\./.test(s)) err(donde, 'lleva dos puntos seguidos:', s);
    };
    const figs = s => figures(s, lang).filter(x => typeof x === 'number');
    /* las unidades que elige la página son las que escribe la base: un tiempo, una longitud y un ángulo, de lo más pequeño a lo más grande */
    for (let e = -17.5; e <= 17.5; e += .25) {
      const t = 10 ** e, [kt] = P.uTiempo(t), ft = figs(F.fmtTime(t));
      if (ft.length !== 1 || !rel(ft[0], t / kt, 6e-3)) err('la unidad de un tiempo de', t, 's no es la de base-fmt.js:', F.fmtTime(t), t / kt);
    }
    for (let e = -4.9; e <= 26.9; e += .2) {
      const m = 10 ** e, [kl] = P.uLargo(m), fl = figs(P.largo(m));
      if (fl.length !== 1 || !rel(fl[0], m / kl, 6e-3)) err('la unidad de una longitud de', m, 'm no es la de base-fmt.js:', P.largo(m), m / kl);
      mira('una longitud de ' + m + ' m', P.largo(m));
    }
    for (let e = -10; e <= 1.2; e += .2) { const a = 10 ** e, [ka] = P.uAngulo(a), fa = figs(P.angulo(a)); if (fa.length !== 1 || !rel(fa[0], a / ka, 6e-3)) err('un ángulo de', a, 'radianes no se lee bien:', P.angulo(a)); mira('un ángulo', P.angulo(a)); }
    /* un tanto por ciento y un «de cada 100» no llegan a 100 ni se quedan en 0 sin serlo; una velocidad no llega a la de la luz */
    for (const f of [1e-9, 3.4e-5, .0012, .0096, .0361, .0995, .36, .99, .994, .9951, .99994, .9999996]) {
      const p = figs(P.pct(f))[0], c = figs(P.cien(f))[0];
      if (!(p > 0 && p < 100) || !(c > 0 && c < 100) || !rel(p, f * 100, f < .01 ? .06 : .051 / (f * 100) + 1e-9) || !rel(c, f * 100, f < .01 ? .06 : .51 / (f * 100) + 1e-9)) err('un tanto por ciento de', f, 'no se lee bien:', P.pct(f), P.cien(f));
    }
    for (const b of [1e-7, .001, .5, .9949, .9951, .99994, .9999996, 1 - 1e-12]) { const v = figs(P.kms(b * C)), u = /km\/s/.test(P.kms(b * C)) ? 1e3 : 1; if (v.length !== 1 || !(v[0] * u < C) || !rel(v[0] * u, b * C, 6e-3)) err('una velocidad de', b, 'veces la de la luz no se lee bien:', P.kms(b * C)); }
    for (const q of [1.0001, 1.001, 1.0011, 1.01, 1.125, 1.5, 2, 3.21, 718e6]) { const v = figs(P.vecesHor(q)); if (v.length !== 1 || !(v[0] > 1) || !rel(v[0], q, q < 1.01 ? 6e-5 : 6e-3)) err(q, 'veces el horizonte no se lee bien:', P.vecesHor(q)); }
    /* lo que vale cada lectura en las esquinas del margen de un objeto medido: de ahí salen sus dos extremos */
    const esquinas = o => { const l = []; for (const ms of o.dM ? [o.ms - o.dM[0], o.ms + o.dM[1]] : [o.ms]) for (const R of o.R && o.dR ? [o.R - o.dR[0], o.R + o.dR[1]] : [o.R]) l.push({ gm: ms * MS, R, rs: GRAV.rs(ms * MS), L: R ? GRAV.lecturas(ms * MS, R) : null }); return l; };
    /* lo que vale cada cosa en una bola, calculado aquí, y cómo escribe la página una sola cifra de esa clase */
    const dLejos = gm => LEJOS.find(x => gm / MS < x[0])[2], unaRazon = x => P.veces(x >= 1 ? x : 1 / x);
    const CUANTO = { peso: b => b.L.peso / LT.peso, irse: b => b.L.vesc, centro: b => GRAV.caida(b.gm), reloj: (b, c) => c.L.lento < 2 ? b.L.atraso * K.dia : b.L.lento, roza: b => b.L.desvio,
      marea: b => 2 * b.gm / (b.R || b.rs) ** 3 * PERSONA.alto / LT.peso, densidad: (b, c) => GRAV.densidad(b.gm, b.R || b.rs, K.G) / (GRAV.densidad(c.gm, c.R || c.rs, K.G) > 1.5 * DENSIDADES.nucleo ? DENSIDADES.nucleo : DENSIDADES.agua),
      horizonte: b => 2 * b.rs, lejos: (b, c) => GRAV.tiron(b.gm, dLejos(c.gm)) / LT.peso, ancho: b => 2 * (b.R || b.rs), q: b => b.R / b.rs };
    /* la marea en 1,70 m, del programa independiente: en el suelo de la Tierra, 5,241 × 10⁻⁶ m/s²; en el horizonte de una masa
       como la del Sol, 1,786 × 10⁹ veces 9,80665 m/s², y en el de M87*, 4,228 × 10⁻¹¹. Y el peso con que la página compara
       todos los demás, el de su Tierra redonda y sin giro: 9,82025 m/s² */
    for (const [de, b, m] of [['el suelo de la Tierra', { gm: T0.gm, R: T0.R }, 5.241e-6], ['el horizonte de un Sol', { gm: MS, rs: GRAV.rs(MS) }, 1.786e9 * 9.80665], ['el horizonte de M87*', { gm: obj('m87').gm, rs: GRAV.rs(obj('m87').gm) }, 4.228e-11 * 9.80665]]) if (!tec(CUANTO.marea(b) * LT.peso, m, 4)) err('la marea en', de, 'no es la del programa independiente:', CUANTO.marea(b) * LT.peso, m);
    if (P.G0 !== LT.peso || !tec(P.G0, 9.82025, 6)) err('el peso con que la página compara los demás no es el de su Tierra redonda y sin giro, 9,82025 m/s²:', P.G0);
    const UNA = { peso: () => unaRazon, irse: () => P.kms, centro: () => P.F.fmtTime, reloj: c => c.L.lento < 2 ? P.F.fmtTime : P.veces, roza: () => P.angulo, marea: () => unaRazon, densidad: () => unaRazon, horizonte: () => P.largo, lejos: () => unaRazon, ancho: () => P.largo, q: () => P.vecesHor };
    /* el margen que hereda una cosa en un objeto medido: r, la razón entre sus dos extremos, e igual, si los dos se escriben lo mismo con tres cifras: entonces se da una sola */
    const margenDe = (o, que) => { const c = { gm: o.gm, R: o.R, rs: GRAV.rs(o.gm), L: o.R ? GRAV.lecturas(o.gm, o.R) : null }, l = esquinas(o).map(b => CUANTO[que](b, c)), lo = Math.min(...l), hi = Math.max(...l), una = UNA[que](c); return { r: hi / lo, igual: una(lo) === una(hi) }; };
    const razonDe = (o, que) => margenDe(o, que).r;
    const dosExtremos = (donde, s, m) => {
      const f = figs(s);
      if (m.igual ? f.length !== 1 || ENTRE[lang].test(s) : f.length !== 2 || !ENTRE[lang].test(s) || !rel(Math.max(...f) / Math.min(...f), m.r, .012)) err(donde, m.igual ? 'da dos extremos que se escriben igual:' : 'hereda un margen y no lo dice con sus dos extremos:', s, 'razón esperada', m.r.toFixed(4));
    };
    /* Sala 1 */
    S.vista = 'aprieta'; S.o = INICIAL.o;
    const unaEscena = (donde) => {
      P.derivar(); cuenta.aprieta++;
      const E = D.E, l = P.lectura(), b = P.breve(), sd = P.soloDibujo(), x = E.dentro ? 1 : E.b.L.x, o = E.nat;
      [...l, ...b, ...sd].forEach(s => mira(donde, s)); l.concat(b).forEach(s => { if (!/[.]$/.test(s)) err(donde, 'una frase de la lectura no acaba en punto:', s); vistos.add(s); });
      for (const r of D.lect) { mira(donde + ', ' + r.id, r.n + ' ' + P.F.prose(r.v) + ' ' + r.d); if (!CERTEZAS.includes(r.z) || !r.d || /[.]$/.test(r.d)) err(donde, 'la lectura', r.id, 'no lleva su nivel o lo que la acompaña'); }
      if (D.lect.map(r => r.id).join() !== LECTURAS.filter(c => E.dentro ? c.dentro : c.fuera).map(c => c.id).join()) err(donde, 'las lecturas no son las de su escena');
      if (b.length !== 1 || !(b[0].length < l[0].length) || figs(b[0]).some(v => !figs(l[0]).includes(v))) err(donde, 'la breve no es la de su titular:', b[0], '|', l[0]);
      for (const s of [l[0], b[0]]) if (!s.endsWith(zc + '.')) err(donde, 'el titular o su breve no llevan el nivel de certeza:', s);
      /* la cifra del titular, contra la cuenta hecha aquí */
      const fb = figs(b[0]), ext = o && o.z === 'med';
      if (E.dentro) {
        const t = GRAV.caida(E.gm), [k] = P.uTiempo(ext ? t * (o.ms + o.dM[1]) / o.ms : t);
        if (ext) dosExtremos(donde + ' (titular)', b[0], margenDe(o, 'centro')); else if (fb.length !== 1 || !rel(fb[0], t / k, 6e-3)) err(donde, 'el titular no dice el tiempo hasta el centro:', b[0], t / k);
      } else if (x > 2 / 3) {
        const p = GRAV.escapa(x) * 100, c = fb[0];
        if (!(c > 0 && c < 100) || Math.abs(c - p) > (p >= 9.95 ? .5 : p >= .995 ? .05 : p * .06) + 1e-9) err(donde, 'el titular no dice la luz que escapa:', b[0], p);
        if (/toda|all of it/.test(l[0])) err(donde, 'por debajo de 1,5 veces el horizonte no escapa toda la luz:', l[0]);
      } else {
        const v = C * Math.sqrt(x), u = /km\/s/.test(b[0]) ? 1e3 : 1;
        if (ext) dosExtremos(donde + ' (titular)', b[0], margenDe(o, 'irse')); else if (fb.length !== 1 || !rel(fb[0] * u, v, 6e-3) || !(fb[0] * u < C)) err(donde, 'el titular no dice la velocidad para irse:', b[0], v);
      }
      /* la lista: la luz, toda solo si sale toda; el resto, contra la cuenta; y lo que hereda un margen, con sus dos extremos */
      for (const r of D.lect) {
        const s = P.F.prose(r.v), f = figs(s);
        if (r.id === 'luz') { const toda = s === T.ui['v.toda'], nada = s === T.ui['v.ninguna']; if (toda !== (!E.dentro && x <= 2 / 3) || nada !== E.dentro || (!toda && !nada && !(f[0] > 0 && f[0] < 100))) err(donde, 'la luz que sale no se lee como es:', s); continue; }
        if (ext && CUANTO[r.id]) { if (!(r.id === 'roza' && x >= 2 / 3)) dosExtremos(donde + ', ' + r.id, s, margenDe(o, r.id)); continue; }
        if (ENTRE[lang].test(s)) err(donde, 'la lectura', r.id, 'se da entre dos extremos sin que la escena tenga margen:', s);
        if (r.id === 'irse') { const u = /km\/s/.test(s) ? 1e3 : 1; if (!rel(f[0] * u, C * Math.sqrt(x), 6e-3)) err(donde, 'la velocidad para irse de la lista no es la de la cuenta:', s); const p = figs(r.d)[0]; if (!(p > 0 && p < 100)) err(donde, 'la parte de la velocidad de la luz no se lee bien:', r.d); }
        if (['peso', 'marea', 'densidad', 'lejos'].includes(r.id)) { const v = CUANTO[r.id](E.b, E.b), y = Math.max(v, 1 / v); if (f.length !== (pre(y, 3) === 1 ? 0 : 1) || (f.length && !rel(f[0], y, 6e-3))) err(donde, `la lectura «${r.id}» de la lista no es la de la cuenta:`, s, v); }
        if (r.id === 'horizonte') { const [k] = P.uLargo(2 * E.rs); if (!rel(f[0], 2 * E.rs / k, 6e-3)) err(donde, 'el horizonte de la lista no es el de la cuenta:', s); }
        if (r.id === 'roza' && ((x >= 2 / 3) !== (f.length === 0))) err(donde, 'el rayo que roza pasa o no pasa sin tocarle:', s);
        if (r.id === 'reloj' && !/\d/.test(s)) err(donde, 'el reloj no da su cifra:', s);
      }
      /* el dibujo: el ancho y las veces el horizonte, con su margen si lo heredan; los rayos que escapan, los de la cuenta; el texto de quien no lo ve lo dice todo */
      const an = P.F.prose(P.anchoTxt(E)), cuantos = E.dentro ? 0 : P.escapan(x);
      if (ext && o.dR) { dosExtremos(donde + ' (ancho del dibujo)', an, margenDe(o, 'ancho')); dosExtremos(donde + ' (veces el horizonte, en el dibujo)', P.F.prose(P.cifra(P.Q.hor, P.tres(E, P.VAL.q))), margenDe(o, 'q')); cuenta.conMargen++; }
      else if (ext) dosExtremos(donde + ' (ancho del dibujo)', an, margenDe(o, 'horizonte'));
      else { const [k] = P.uLargo(E.ancho); if (figs(an).length !== 1 || !rel(figs(an)[0], E.ancho / k, 6e-3)) err(donde, 'el ancho del dibujo no es el de la bola:', an); }
      if (!sd[0].includes(an)) err(donde, 'el texto del dibujo no dice el ancho:', sd[0]);
      if (o && !sd[0].includes('(' + N[o.z] + ')')) err(donde, 'el texto del dibujo no lleva el nivel del ancho de un objeto:', sd[0]);
      if (!E.dentro) {
        const rayos = GRAV.reparto(DIBUJO.n).map(p => GRAV.rayo(x, p, 8)), salen = 2 * rayos.filter(r => r.fin === 'sale').length;
        if (salen !== cuantos) err(donde, 'los rayos que escapan en el dibujo no son los de la cuenta:', salen, cuantos);
        if ((cuantos === 2 * DIBUJO.n) !== (x <= 2 / 3 || GRAV.escapa(x) > 1 - .5 / DIBUJO.n)) err(donde, 'los rayos que escapan no son todos, o lo son sin tocarles:', cuantos);
        if (cuantos < 2 * DIBUJO.n && (cuantos ? figs(sd[1]).join() !== [2 * DIBUJO.n, cuantos, 2 * DIBUJO.n - cuantos].sort((a, b) => a - b).join() : sd[1] !== P.F.prose(T.ui['mas.ninguno']))) err(donde, 'el texto del dibujo no cuenta los rayos:', sd[1]);
        if ((sd[1] === P.F.prose(T.ui['mas.todos'])) !== (cuantos === 2 * DIBUJO.n)) err(donde, 'el texto del dibujo dice que escapan todos los rayos sin que sea así, o lo calla:', sd[1]);
        if (Math.abs(cuantos / (2 * DIBUJO.n) - (x <= 2 / 3 ? 1 : GRAV.escapa(x))) > .5 / DIBUJO.n + 1e-9) err(donde, 'los rayos dibujados no dicen la parte de la luz que escapa, de diez en diez:', cuantos);
      }
      const ultima = sd[sd.length - 1]; for (const r of D.lect) if (!ultima.includes(P.F.prose(r.v)) || !ultima.includes('(' + N[r.z] + ')') || !ultima.includes(r.n)) err(donde, 'el texto del dibujo no dice la lectura', r.id, 'con su nivel');
      const par = P.parecido(E.ancho); if (par && !(par.s <= E.ancho * DIBUJO.tope && par.s >= E.ancho / DIBUJO.junto && sd.some(s => s.includes(par.n)))) err(donde, 'el objeto de al lado no cabe a la misma escala, o el texto del dibujo no lo nombra');
      return E;
    };
    for (let im = 0; im <= P.MMAX; im++) {
      if (!P.MASAS[im].id && im % 8) continue;
      for (let k = 0; k <= P.paradas(im).length; k++) { S.im = im; S.t = 'dentro'; S.a = P.A0; P.normalizar(); P.derivar(); P.alTam(k); unaEscena(`${lang}, masa ${P.claveM(im)}, casilla ${k} del tamaño`); }
    }
    for (const [t, a] of [['dentro', null], ['foton', null], ['limite', null], [null, 0.0355], [null, 4e7], [null, 9e15]]) for (let im = 0; im <= P.MMAX; im++) { S.im = im; S.t = t; S.a = a || P.A0; P.normalizar(); unaEscena(`${lang}, masa ${P.claveM(im)}, tamaño ${t || a}`); }
    for (let im = 0; im <= P.MMAX; im++) for (const k of [1, 2]) { S.im = im; S.t = 'dentro'; S.a = P.A0; P.normalizar(); P.derivar(); P.alTam(k); unaEscena(`${lang}, masa ${P.claveM(im)}, casilla ${k} del tamaño`); }
    /* cada objeto, a su tamaño: el sujeto lo nombra, y lo medido hereda su margen en el titular, en su breve y en el dibujo (arriba) */
    for (const o of OBJETOS) {
      P.aObjeto(o.id); const E = unaEscena(`${lang}, ${o.id} a su tamaño`), l = P.lectura();
      if (!E.nat || E.nat.id !== o.id || !l[0].startsWith(P.F.prose(T.obj[o.id].nat)) || !!E.ext !== (o.z === 'med')) err(o.id, 'a su tamaño no es la escena de su objeto:', l[0]);
      if (o.z === 'med' && !l.includes(P.F.prose(T.ui['lec.medida']))) err(o.id, 'a su tamaño no dice de dónde salen sus dos extremos');
      if (o.z === 'med' && o.R && !l.some(s => ENTRE[lang].test(s) && s.includes(P.F.prose(P.masaObj(o, true))))) err(o.id, 'a su tamaño no dice su masa con su margen');
      if (o.ms) { const f = figs(P.masaObj(o, true)), g = figs(P.masaObj(o)); if (f.length !== 2 || !rel(f[0], o.ms - o.dM[0], 1e-9) || !rel(f[1], o.ms + o.dM[1], 1e-9) || g.length !== 1 || !rel(g[0], o.ms, 1e-9)) err('la masa de', o.id, 'no se lee con los decimales de su fuente:', P.masaObj(o), P.masaObj(o, true)); }
    }
    /* lo que se dice de la Tierra, del Sol y de Sirio B, contra la cuenta */
    { P.aObjeto('sol'); P.derivar(); const l = P.lectura().join(' '); if (!figs(l).some(v => rel(v, 1.75, 1e-9))) err('el Sol a su tamaño no dice lo que se tuerce la luz que roza su borde:', l);
      P.aObjeto('siriob'); P.derivar(); const s = P.lectura().find(x => figs(x).some(v => rel(v, MEDIDAS.siriob.rojo, 1e-9))) || ''; const f = figs(s);
      const dos = f.filter(x => x !== MEDIDAS.siriob.rojo && x !== MEDIDAS.siriob.margen), central = GRAV.lecturas(SB.gm, SB.R).rojo * C / 1e3;
      if (f.length !== 4 || dos.length !== 2 || !(dos[0] < central && dos[1] > central) || !rel(dos[1] / dos[0], razonDe(SB, 'irse') ** 2, .02) || !MARGEN.test(s)) err('Sirio B a su tamaño no dice la cuenta con sus dos extremos y la medida con su margen:', s);
      P.aObjeto('tierra'); P.derivar(); const r = D.lect.find(x => x.id === 'reloj'); if (!figs(r.v).some(v => rel(v, 60.1, 1e-9))) err('el reloj de la Tierra no atrasa 60,1 microsegundos al día:', r.v); }
    /* un umbral se mira en el paso de antes y en el de después: a 1,5 veces el horizonte sale toda la luz y en la casilla de debajo ya no; y en la primera casilla con suelo aún sale algo */
    { S.im = P.IM0; const ps = P.paradas(P.IM0), kf = ps.findIndex(p => p.que === 'foton') + 1;
      const en = k => { S.im = P.IM0; S.t = 'dentro'; P.normalizar(); P.derivar(); P.alTam(k); P.derivar(); return P.F.prose(D.lect[0].v); };
      if (en(kf) !== T.ui['v.toda'] || en(kf + 1) !== T.ui['v.toda'] || en(kf - 1) === T.ui['v.toda'] || !(figs(en(kf - 1))[0] < 100) || !(figs(en(1))[0] > 0) || en(0) !== T.ui['v.ninguna']) err('la luz no deja de salir toda justo por debajo de 1,5 veces el horizonte:', en(kf + 1), en(kf), en(kf - 1), en(1), en(0)); }
    /* Sala 2: la ficha de cada objeto, con la bola de la sala 1 en tres sitios */
    S.vista = 'existe';
    for (const o of OBJETOS) for (const [m, t, a] of [[INICIAL.m, 'real', null], ['sol', 'foton', null], ['m87', null, 1000], ['tierra', 'dentro', null]]) {
      S.o = o.id; S.im = P.IM[m]; S.t = t; S.a = a || P.A0; P.normalizar(); P.derivar(); cuenta.existe++;
      const l = P.lectura(), b = P.breve(), sd = P.soloDibujo(), donde = `${lang}, ficha de ${o.id}`, z = '(' + N[o.z] + ')', t0 = T.obj[o.id];
      [...l, ...b, ...sd].forEach(s => mira(donde, s)); l.concat(b).forEach(s => { if (!/[.]$/.test(s)) err(donde, 'una frase de la ficha no acaba en punto:', s); vistos.add(s); });
      /* dos breves, de más larga a más corta: la primera, con la masa y el ancho; la segunda, solo con el ancho */
      if (b.length !== 2 || !(b[0].length < l[0].length) || !(b[1].length < b[0].length) || b.some(s => figs(s).some(v => !figs(l[0]).includes(v)))) err(donde, 'las breves no son las de su titular:', b.join(' | '));
      for (const s of [l[0], ...b]) { if (!s.endsWith(z + '.')) err(donde, 'el titular de la ficha o su breve no llevan el nivel de certeza:', s); if (!s.startsWith(t0.n)) err(donde, 'la ficha no empieza por su nombre'); }
      if (o.z === 'med') { for (const [s, n] of [[l[0], 2], [b[0], 2], [b[1], 1]]) if ((s.match(new RegExp(ENTRE[lang].source, 'g')) || []).length !== n) err(donde, 'la ficha de un objeto medido da su masa y su ancho entre dos extremos:', s); }
      else if (ENTRE[lang].test(l[0])) err(donde, 'la ficha de un objeto de referencia no lleva extremos:', l[0]);
      { const f = figs(l[0]), ancho = 2 * (o.R || GRAV.rs(o.gm)), mas = o.z !== 'med' ? 1 : o.R ? (o.R + o.dR[1]) / o.R : (o.ms + o.dM[1]) / o.ms, menos = o.z !== 'med' ? 1 : o.R ? (o.R - o.dR[0]) / o.R : (o.ms - o.dM[0]) / o.ms, [k] = P.uLargo(ancho * mas);
        for (const e of [mas, menos]) if (!f.some(v => rel(v, ancho * e / k, 6e-3))) err(donde, 'la ficha no dice el ancho del objeto, con sus dos extremos si es una medida:', l[0], ancho * e / k); }
      if (!l.join(' ').includes(P.F.prose(t0.ficha))) err(donde, 'la ficha no dice de dónde salen sus datos');
      /* la bola de la sala 1 se dice si lleva su marca, y solo entonces */
      const marca = sd.length === 3; if (marca !== !D.E.nat) err(donde, 'el texto del dibujo dice o calla la bola de la sala 1 sin tocarle');
    }
    S.vista = 'aprieta'; S.o = INICIAL.o;
    /* las paradas del recorrido, como se leen */
    pasosDichos[lang] = RECORRIDO.map(p => { const s = P.F.prose(P.textoPaso(p)); mira(`${lang}, parada ${p.id}`, s); if (!/[.]$/.test(s)) err('la parada', p.id, 'no acaba en punto'); return s; });
    { const paso = id => pasosDichos[lang][pasoIds.indexOf(id)], tiene = (id, n, tol = 6e-3) => figs(paso(id)).some(v => rel(v, n, tol)), g0 = LT.peso, rsT = LT.rs;
      if (!tiene('tierra', 11.2) || !tiene('tierra', 1.77)) err('parada «tierra»: 11,2 km/s y un horizonte de 1,77 cm:', paso('tierra'));
      if (!tiene('marte', (T0.R / (VECINAS.tam.marte / 2)) ** 2)) err('parada «marte»: lo que se pesa en el ancho de Marte:', paso('marte'));
      { const L = GRAV.lecturas(T0.gm, 250); if (!tiene('bennu', L.peso / g0 / 1e6) && !tiene('bennu', L.peso / g0) || !tiene('bennu', L.atraso * K.dia)) err('parada «bennu»: el peso y lo que atrasa el reloj en medio kilómetro:', paso('bennu'), L.peso / g0, L.atraso * K.dia); }
      if (!tiene('moneda', 3.55) || !tiene('moneda', 2) || !tiene('moneda', 70.7)) err('parada «moneda»: 3,55 cm, 2 veces su horizonte y el 70,7 % de la velocidad de la luz:', paso('moneda'));
      if (!tiene('limite', 36) || !tiene('limite', 100) || !tiene('limite', 4) || !tiene('limite', 10)) err('parada «limite»: 36 de cada 100, y 4 de los 10 rayos de cada lado:', paso('limite'));
      if (!tiene('dentro', 46.5)) err('parada «dentro»: 46,5 picosegundos:', paso('dentro'));
      { const m = obj('m87'), f = figs(paso('m87')); if (!ENTRE[lang].test(paso('m87')) || !f.some(v => rel(v, (m.ms - m.dM[0]), 1e-9)) || !f.some(v => rel(v, (m.ms + m.dM[1]), 1e-9)) || (paso('m87').match(new RegExp(ENTRE[lang].source, 'g')) || []).length !== 3) err('parada «m87»: la masa, el horizonte y la densidad, cada uno entre sus dos extremos:', paso('m87')); }
      /* y lo que nombran: el asteroide y la moneda, que son los objetos de al lado */
      for (const [id, vecino] of [['bennu', 'bennu'], ['moneda', 'moneda']]) { const p = RECORRIDO.find(q => q.id === id), par = P.parecido(p.a); if (!par || par.id !== vecino) err('parada «' + id + '»: el objeto de al lado ya no es el que nombra:', par && par.id); }
    }
    escenas[lang] = { ...cuenta, frases: vistos.size };
  }
  if (ref && T !== ref) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(ref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(ref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in ref[g]))).join(', '));
    for (const k of Object.keys(ref.f)) if (T.f[k] && T.f[k].length !== ref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    for (const g of ['notas', 'pasos']) for (const id of Object.keys(ref[g])) if (T[g][id] && typeof T[g][id].d !== typeof ref[g][id].d || (typeof ref[g][id].d === 'function' && T[g][id] && T[g][id].d.length !== ref[g][id].d.length)) err(`${g}.${id}.d`, 'no es como en español: un texto, o una frase con los mismos datos');
    let figsN = 0;
    for (const [what, a] of Object.entries(ref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figsN++; const d = sameFigures(a, 'es', b, lang);
      if (d) err(what, 'no dice las mismas cifras que en español:', JSON.stringify(d[0]), 'frente a', JSON.stringify(d[1]));
    }
    (pasosDichos.es || []).forEach((a, i) => { const b = (pasosDichos[lang] || [])[i]; if (typeof b !== 'string') return; figsN++; const d = sameFigures(a, 'es', b, lang); if (d) err('la parada', pasoIds[i], 'no dice las mismas cifras que en español:', JSON.stringify(d[0]), 'frente a', JSON.stringify(d[1])); });
    figSummary.push(`${lang} frente a es en ${figsN} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.obj).length} objetos, ${Object.keys(T.notas).length} notas, ${Object.keys(T.pasos).length} paradas)`);
}

{ const L = GRAV.lecturas(T0.gm, T0.R);
  console.log(`la Tierra: su horizonte mediría ${(2 * L.rs * 1e3).toFixed(2)} mm de ancho; para irse, ${(L.vesc / 1e3).toFixed(3)} km/s; su reloj atrasa ${(L.atraso * K.dia * 1e6).toFixed(3)} microsegundos al día`); }
console.log(`la luz que escapa: ${(GRAV.escapa(1 / 1.125) * 100).toFixed(2)} de cada 100 a 9/8 del horizonte; el rayo que roza se tuerce ${(GRAV.desvio(.5) / RAD).toFixed(2)}° a 2 veces`);
if (Y) console.log(`mandos: ${Y.MMAX + 1} casillas de masa y ${Y.NU + 2} de tamaño; ${canonicas.size} direcciones distintas, que van y vuelven`);
console.log('escenas:', Object.entries(escenas).map(([l, e]) => `${l}: ${e.aprieta} de la sala 1 (${e.conMargen} con margen heredado) y ${e.existe} de la sala 2, ${e.frases} frases distintas`).join('; '));
console.log('textos:', summary.join(', '));
console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
