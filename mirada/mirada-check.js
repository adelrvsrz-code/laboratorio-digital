/* Comprueba «Qué verían hoy de nosotros» sin navegador: las cuentas (el criterio de Rayleigh, los fotones, las fechas) por
   otro camino y contra valores tecleados; cada cifra de las fuentes, vuelta a teclear; la distancia de cada lugar, contra
   la que da otro programa; el universo con otra expansión, contra astropy; que cada lugar y cada espejo con nombre tenga
   su casilla y solo una; lo que el recorrido y las notas afirman; los enlaces, que van y vuelven; la plantilla, la lógica
   y los textos de cada idioma, y que cada texto traducido diga las mismas cifras que el original.
   Las cifras que la página dice se calculan en mirada-app.js, entre «<cuentas>» y «</cuentas>»: ese trozo no toca el
   documento y aquí se ejecuta tal cual, en cada idioma y con un «hoy» fijo.
   Uso: node mirada-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const { partes, hitos, tamanos, sucesos, luzHoy, desde } = require('./mirada-partes.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
let sumas = '';
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));
const llano = s => String(s).replace(/[\u202f\u00a0]/g, ' ');      /* sin el espacio fino de los miles ni el que no se parte */

const app = read('mirada-app.js'), tpl = read('mirada-template.html'), css = read('mirada-styles.css');
const sinComentarios = s => s.replace(/\/\*[\s\S]*?\*\//g, '');
const bloque = n => (new RegExp('/\\* <' + n + '> \\*/([\\s\\S]*?)/\\* </' + n + '> \\*/').exec(app) || ['', ''])[1];
const linea = de => (new RegExp('\\nconst ' + de + ' = [^\\n]*').exec(app) || [''])[0];
if (!bloque('cuentas').trim() || !bloque('enlace').trim()) fail('mirada-app.js: no se encuentran los bloques <cuentas> y <enlace> que esta comprobación ejecuta');
if (/document|getComputedStyle|\$\(|localStorage|innerWidth/.test(bloque('cuentas') + bloque('enlace'))) fail('mirada-app.js: los bloques <cuentas> y <enlace> no deben tocar el documento');

/* La página, sin documento: lo que carga antes de su lógica y, de ella, las cuentas. ahora: el instante en que «se abre». */
const FUENTES = ['../base/base-fmt.js', '../base/base-cosmos.js', '../tiempo/tiempo-mat.js'].map(read).join('\n;');
const DA = 'T, F, prose, HOY, K, LUG, EN, CAS, DE, TOPE, SUC, SUCD, SOL, DINOS, SEN, RADIO_D, TAM, REFS, TEL, TEL_EN, NFOT, MARCAS, CIF, texto, fecha, cuando, cuandoN, porLlegar, dist, anos, rato, ratos, tam, tams, tamPm, conD, SIN, conMargen, anoTxt, fechaLarga, '
  + 'MIRADA, COSMOS, TMP, HITOS, TAMANOS, VISTAS, REGLA, ESPEJOS, LUZ, COSAS, TELESCOPIOS, REFERENCIAS, TIERRA_LUZ, LUGARES, SUCESOS_CLAVE, SENALES, RADIO, HWO, LENTE_SOL, TRANSITO, INICIAL, CERTEZAS, NOTAS, RECORRIDO';
function pagina(lang, ahora, mas = '', da = ', S, estado, leer, aplicar') {
  const c = vm.createContext({});
  vm.runInContext(FUENTES + '\n;' + partes(lang) + '\n;' + read('mirada-mat.js') + '\n;' + read('mirada-data.js') + '\n;' + read('mirada-textos.' + lang + '.js')
    + `\n;const AHORA = ${ahora};` + linea('TAU') + linea('clamp') + bloque('cuentas') + mas + '\n;this.X = { ' + DA + (mas ? da : '') + ' };', c, { filename: 'mirada (' + lang + ')' });
  return c.X;
}
/* una función de la lógica, entera, por su nombre: las de la sala 1 que dicen dónde se está y qué se escribe de ello no
   tocan el documento, y la comprobación de las sumas (apartado 7) las ejecuta tal cual */
function funcion(n) {
  const i = app.indexOf('\nfunction ' + n + '('); if (i < 0) return (fail('mirada-app.js: no se encuentra la función ' + n + '(), que esta comprobación ejecuta'), '');
  for (let j = app.indexOf('{', app.indexOf(')', i)), h = 0; j < app.length; j++) { if (app[j] === '{') h++; else if (app[j] === '}' && !--h) return app.slice(i, j + 1); }
  return '';
}
/* El «hoy» de la comprobación: el 28 de diciembre de 2026 a mediodía, que es cuando se cotejaron las cifras. */
const AHORA = Date.UTC(2026, 11, 28, 12);
const ENLACE = '\n;const S = { vista: VISTAS[0], i: CAS[INICIAL.lugar], suc: null, cosa: INICIAL.cosa, justo: INICIAL.justo, d: MIRADA.casilla(INICIAL.d, ESPEJOS) };' + bloque('enlace');
let P;
try { P = pagina('es', AHORA, ENLACE); } catch (e) { fail('las cuentas de mirada-app.js no se pueden ejecutar aquí:', e.message); console.log('PROBLEMAS:', bad); process.exit(1); }
const { MIRADA, COSMOS: K, HOY, LUG, EN, CAS, DE, TOPE, SUC, SUCD, SOL, SIN, DINOS, SEN, RADIO_D, TAM, REFS, TEL, NFOT, CIF, conD, tams, tamPm,
  VISTAS, REGLA, ESPEJOS, LUZ, COSAS, TELESCOPIOS, REFERENCIAS, TIERRA_LUZ, LUGARES, SUCESOS_CLAVE, SENALES, RADIO, HWO, LENTE_SOL, TRANSITO, INICIAL, CERTEZAS, NOTAS, RECORRIDO } = P;
const L10 = Math.log10, lugar = id => DE[id];
/* todos los sucesos de «Hace cuánto», para saber cuáles no entran aquí: los anteriores al sistema solar */
const TODOS = (() => { const c = vm.createContext({}); vm.runInContext(read('../tiempo/tiempo-mat.js') + '\n;' + read('../tiempo/tiempo-data.js') + '\n;this.X = SUCESOS.map(s => s.id);', c); return c.X; })();
/* una cifra y su margen no se separan al saltar de renglón: `prose` pone el espacio que no se parte a los lados del «±» (en
   un móvil, la lectura de la sala 2 dejaba «4,4 ±» colgado al final de un renglón), y tras él cuando abre un inciso */
if (P.prose('un espejo de 4,4 ± 0,3 años luz') !== 'un espejo de 4,4\u00a0±\u00a00,3 años luz' || P.prose('hace 26 673 años, ± 83 años') !== 'hace 26\u202f673 años, ±\u00a083 años') fail('prose() ya no pega el «±» a su cifra y a su margen:', JSON.stringify(P.prose('un espejo de 4,4 ± 0,3 años luz')), JSON.stringify(P.prose('hace 26 673 años, ± 83 años')));

/* ---------- 1. cuentas ---------- */
/* Las constantes. La velocidad de la luz, el año juliano y la unidad astronómica son exactas por definición; el pársec
   sale de ella (648 000/π); el año luz, de las dos primeras. */
if (MIRADA.C !== 299792458 || MIRADA.ANO !== 31557600 || MIRADA.DIA !== 86400 || MIRADA.UA !== 149597870700 || MIRADA.AL !== 9460730472580800) fail('las constantes de mirada-mat.js no son las de referencia');
if (!rel(MIRADA.PC, MIRADA.UA * 648000 / Math.PI, 1e-15) || !rel(MIRADA.PC / MIRADA.AL, 3.2615637772, 1e-10)) fail('el pársec no es 648 000/π unidades astronómicas, o no son 3,2615637772 años luz:', MIRADA.PC / MIRADA.AL);
if (MIRADA.KB !== 1.380649e-23) fail('la constante de Boltzmann no es la de 2019');
/* El 1,22 de Rayleigh es el primer cero de la función de Bessel J₁ entre π. Aquí J₁ se suma con su serie: en ese punto tiene
   que dar cero, y cambiar de signo a un lado y a otro */
{ const J1 = x => { let s = 0, t = x / 2; for (let k = 0; k < 60; k++) { s += t; t *= -(x * x / 4) / ((k + 1) * (k + 2)); } return s; };
  if (Math.abs(J1(Math.PI * MIRADA.KR)) > 1e-12 || !(J1(Math.PI * MIRADA.KR - 1e-3) > 0 && J1(Math.PI * MIRADA.KR + 1e-3) < 0) || !rel(MIRADA.KR, 1.2196698913, 1e-10)) fail('KR no es el primer cero de J₁ entre π (1,2196698913):', MIRADA.KR); }
/* el fotón medio de un cuerpo negro, en veces kT: el cociente de dos integrales de Planck, sumadas aquí a trozos */
{ const simpson = (f, a, b, n) => { let s = f(a) + f(b); const h = (b - a) / n; for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
  const e = simpson(x => x ** 3 / Math.expm1(x), 1e-9, 80, 40000) / simpson(x => x * x / Math.expm1(x), 1e-9, 80, 40000);
  if (!rel(MIRADA.FOTON, e, 1e-7) || !rel(MIRADA.FOTON, 2.70117803, 1e-8)) fail('el fotón medio de un cuerpo negro debería ser 2,70117803 kT:', MIRADA.FOTON, e); }
/* el espejo y lo que separa son la misma cuenta, vista desde los dos lados, y crecen a la par que la distancia */
for (const [tam, d] of [[10, 6.17e23], [12742e3, 4.0167e16], [.5, 1e9], [1, 3.844e8]]) {
  const D = MIRADA.espejo(tam, d, LUZ.onda);
  if (!rel(MIRADA.separa(D, d, LUZ.onda), tam, 1e-12) || !rel(MIRADA.espejo(tam, 2 * d, LUZ.onda), 2 * D, 1e-12) || !rel(D, 1.2196698913 * 550e-9 * d / tam, 1e-9)) fail('espejo() y separa() no son el criterio de Rayleigh con', tam, d);
}
/* los fotones que recoge un espejo: los que pasan por su círculo, de todos los que cruzan la esfera de ese radio */
for (const [D, d] of [[2.4, 4.0167e16], [39, 1e17], [4.14e16, 6.17e23]]) if (!rel(MIRADA.llegan(1e30, D, d), 1e30 * (Math.PI * D * D / 4) / (4 * Math.PI * d * d), 1e-12)) fail('llegan() no reparte los fotones por la esfera');
/* si el universo se ha estirado 1 + z veces por el camino: lo que se mira se ve 1 + z veces mayor (el espejo y lo que separa,
   1 + z veces menores) y los fotones llegan 1 + z veces más espaciados. Sin z, nada cambia */
for (const z of [0, 1e-9, .0045, .158, .375, 3]) for (const [tam, d] of [[10, 6.17e23], [12742e3, 2.0856e25]]) {
  const D = MIRADA.espejo(tam, d, LUZ.onda, z), D0 = MIRADA.espejo(tam, d, LUZ.onda);
  if (!rel(D * (1 + z), D0, 1e-12) || !rel(MIRADA.separa(D, d, LUZ.onda, z), tam, 1e-12) || !rel(MIRADA.separa(D0, d, LUZ.onda, z) * (1 + z), tam, 1e-12) || !rel(MIRADA.llegan(1e30, D0, d, z) * (1 + z), MIRADA.llegan(1e30, D0, d), 1e-12)) fail('espejo(), separa() o llegan() no descuentan el estirón del universo como deben, con z =', z);
  if (z === 0 && (D !== D0 || MIRADA.llegan(1e30, D0, d, 0) !== MIRADA.llegan(1e30, D0, d))) fail('con z = 0, espejo() y llegan() deben dar lo mismo que sin z');
}
/* las fechas de los datos, como año con decimales, a mano: el 16 de noviembre es el día 320 de un año de 365; diciembre de
   1963 empieza a los 334 días; 2016 es bisiesto. Y un instante cualquiera cae entre el principio y el final de su año */
if (!rel(MIRADA.aAnoDecimal([1974, 11, 16]), 1974 + 319 / 365, 1e-12) || !rel(MIRADA.aAnoDecimal([1963, 12]), 1963 + 334 / 365, 1e-12) || MIRADA.aAnoDecimal([1895]) !== 1895 || !rel(MIRADA.aAnoDecimal([2016, 3, 1]), 2016 + 60 / 366, 1e-12)) fail('aAnoDecimal() no cuenta bien los días del año');
{ const m = new Date(2026, 6, 2, 12).getTime(); if (!rel(MIRADA.anoDecimal(m), 2026.5, 1e-9) || !(HOY > 2026.98 && HOY < 2027)) fail('anoDecimal() no da el año con decimales:', MIRADA.anoDecimal(m), HOY); }
/* si un momento con su margen cae en un periodo */
if (MIRADA.hay(5, 6, 10, 1) !== 'si' || MIRADA.hay(9, 11, 10, 1) !== 'quiza' || MIRADA.hay(11, 12, 10, 1) !== 'no' || MIRADA.hay(.2, .5, 10, 1) !== 'no' || MIRADA.hay(.5, 1.5, 10, 1) !== 'quiza') fail('hay() no dice bien si un momento cae en un periodo');
/* y las casillas de los dos mandos: van y vuelven, y lo que se sale se queda en el extremo */
for (const m of [REGLA, ESPEJOS]) {
  const n = Math.round((m.max - m.min) / m.paso);
  if (!Number.isInteger(Number(((m.max - m.min) / m.paso).toFixed(6)))) fail('un mando no acaba en una casilla:', JSON.stringify(m));
  for (let i = 0; i <= n; i++) if (MIRADA.casilla(MIRADA.enCasilla(i, m), m) !== i || !/^-?\d+\.\d\d$/.test(MIRADA.enCasilla(i, m).toFixed(2)) || Math.abs(MIRADA.enCasilla(i, m) - Number(MIRADA.enCasilla(i, m).toFixed(2))) > 1e-9) { fail('la casilla', i, 'no vuelve a sí misma, o no se dice con dos decimales'); break; }
  if (MIRADA.casilla(m.min - 5, m) !== 0 || MIRADA.casilla(m.max + 5, m) !== n) fail('una casilla que se sale no se queda en el extremo');
}

/* ---------- 2. los lugares: cada cifra, vuelta a teclear de su fuente ---------- */
/* Segunda copia, tecleada aparte de mirada-data.js, de lo que da cada fuente (leídas el 28 de diciembre de 2026):
   hojas de datos de la NASA (NSSDCA): Luna, de 357 000 a 407 000 km, semieje 384 400; Sol, 147,095 a 152,100 millones de km,
   semieje 149,598; Marte, 54,6 a 401,4; Júpiter, 588,5 a 968,5; Neptuno, 4 319,0 a 4 711,0. Voyager 1: un día luz el
   18-11-2026 (JPL). Próxima: 768,0665 ± 0,0499 mas (Gaia EDR3, época 2016,0) y −22,204 ± 0,032 km/s (Kervella y otros, 2017).
   Sirio: 0,3789 ± 0,0014″ (Bond y otros, 2017). TRAPPIST-1: 80,45 ± 0,12 mas (Gaia DR2). Pléyades: 136,2 ± 1,2 pc (Melis y
   otros, 2014). Betelgeuse: 168 +27 −15 pc (Joyce y otros, 2020) y 222 +48 −34 pc (Harper y otros, 2017). Orión: 388 ± 5 pc
   (Kounkel y otros, 2017). Centro de la Galaxia: 8 178 ± 13 ± 22 pc (GRAVITY, 2019). Gran Nube: 49,59 ± 0,09 ± 0,54 kpc
   (Pietrzyński y otros, 2019). Andrómeda: 761 ± 11 kpc (Li y otros, 2021). Virgo: 16,5 ± 0,1 ± 1,1 Mpc (Mei y otros, 2007).
   Fornax: 20,0 ± 0,3 ± 1,4 Mpc (Blakeslee y otros, 2009). Coma: 98,5 ± 2,2 Mpc y, con Planck, 111,8 ± 1,8 (Scolnic y otros,
   2024). 3C 273: z = 0,158 (Schmidt, 1963). Abell 370: z = 0,375 (Strait y otros, 2018). JADES-GS-z14-0: z = 14,32 +0,08 −0,20
   (Carniani y otros, 2024). */
const FUENTE = {
  luna: { km: [357000, 384400, 407000] }, sol: { km: [147095000, 149598000, 152100000] }, marte: { km: [54600000, null, 401400000] }, jupiter: { km: [588500000, null, 968500000] }, neptuno: { km: [4319000000, null, 4711000000] },
  voyager: { dias: 1, fecha: [2026, 11, 18] }, proxima: { plx: 768.0665, e: .0499, epoca: 2016, vr: -22.204, evr: .032 }, sirio: { plx: 378.9, e: 1.4 }, trappist: { plx: 80.45, e: .12 },
  pleyades: { pc: 136.2, e: 1.2 }, betelgeuse: { pc: 168, mas: 27, menos: 15, otra: { pc: 222, mas: 48, menos: 34 } }, orion: { pc: 388, e: 5 }, centro: { pc: 8178, e: [13, 22] }, nube: { pc: 49590, e: [90, 540] },
  andromeda: { pc: 761000, e: 11000 }, virgo: { pc: 16500000, e: [100000, 1100000] }, fornax: { pc: 20000000, e: [300000, 1400000] }, coma: { pc: 98500000, e: 2200000, otra: { pc: 111800000, e: 1800000 } },
  c273: { z: .158 }, a370: { z: .375 }, jades: { z: 14.32, zmas: .08, zmenos: .2 }, borde: { borde: true },
};
const igualQue = (a, b) => JSON.stringify(a) === JSON.stringify(b);
if (!same(LUGARES.map(g => g.id), Object.keys(FUENTE))) fail('los lugares de mirada-data.js no son los de esta comprobación:', LUGARES.map(g => g.id).filter(id => !FUENTE[id]).concat(Object.keys(FUENTE).filter(id => !LUGARES.some(g => g.id === id))).join(', '));
for (const g of LUGARES) {
  const f = FUENTE[g.id]; if (!f) continue;
  const copia = o => { const r = {}; for (const k of ['km', 'dias', 'fecha', 'plx', 'e', 'epoca', 'vr', 'evr', 'pc', 'mas', 'menos', 'z', 'zmas', 'zmenos', 'borde']) if (o[k] != null) r[k] = o[k]; if (o.otra) r.otra = copia(o.otra); return r; };
  if (!igualQue(copia(g), copia(f))) fail('el lugar', g.id, 'no lleva las cifras de su fuente:', JSON.stringify(copia(g)), 'y la fuente da', JSON.stringify(f));
  if (!CERTEZAS.includes(g.c)) fail('el lugar', g.id, 'tiene un nivel de certeza desconocido:', g.c);
  /* el nivel es el de cómo se sabe la distancia, y cómo se escribe cada cifra es cosa de su fuente */
  const debe = g.borde || g.z != null ? 'mod' : g.otra ? 'deb' : g.km || g.dias != null ? 'var' : 'med';
  if (g.c !== debe) fail('el lugar', g.id, 'debería llevar el nivel', debe, 'y lleva', g.c);
  if ((g.km || g.pc != null) && !(Array.isArray(g.en) && [1, 1e3, 1e6].includes(g.en[0]) && Number.isInteger(g.en[1]))) fail('el lugar', g.id, 'no dice cómo escribe su fuente la cifra (en)');
  if ((g.plx != null || g.z != null) && !Number.isInteger(g.dec)) fail('el lugar', g.id, 'no dice con cuántos decimales da su fuente la cifra (dec)');
  /* con los decimales de la fuente, la cifra se escribe entera: no pierde ninguno */
  for (const o of [g, g.otra].filter(Boolean)) {
    const cifras = o.km ? o.km.filter(v => v != null) : o.pc != null ? [o.pc, ...[].concat(o.e != null ? o.e : [o.mas, o.menos])] : o.plx != null ? [o.plx, o.e] : o.z != null ? [o.z, o.zmas, o.zmenos].filter(v => v != null) : [];
    const k = o.en ? o.en[0] : 1, dec = o.en ? o.en[1] : g.dec;
    for (const v of cifras) if (!rel(Number((v / k).toFixed(dec)) * k, v, 1e-12)) fail('el lugar', g.id, 'pierde cifras al escribir', v, 'con', dec, 'decimales');
  }
}
/* La distancia de hoy de cada lugar, en años luz: [la central, la más corta, la más larga], calculadas aparte (otro programa,
   con sus constantes: el año luz, 299 792,458 km/s por 365,25 días; el pársec, 3,2615637772 años luz) y tecleadas con siete
   cifras. La de Próxima, traída del 2016,0 al 28-12-2026 con su velocidad: 0,000814 años luz menos. En los dos lugares con
   dos cifras, la barra abarca los márgenes de las dos. */
const DISTANCIA = {
  luna: [4.063111e-08, 3.773493e-08, 4.301993e-08], sol: [1.581252e-05, 1.554795e-05, 1.607698e-05], marte: [2.409962e-05, 5.771225e-06, 4.242801e-05], jupiter: [8.228751e-05, 6.22045e-05, 0.0001023705],
  neptuno: [0.0004772359, 0.0004565187, 0.0004979531], voyager: [0.002737851, 0.002737851, 0.002737851], proxima: [4.245646, 4.24537, 4.245922], sirio: [8.60798, 8.576175, 8.639786], trappist: [40.5415, 40.48103, 40.60197],
  pleyades: [444.225, 440.3111, 448.1389], betelgeuse: [547.9427, 499.0193, 880.6222], orion: [1265.487, 1249.179, 1281.795], centro: [26673.07, 26589.72, 26756.41], nube: [161740.9, 159955.4, 163526.5],
  andromeda: [2482050, 2446173, 2517927], virgo: [53815800, 50213290, 57418320], fornax: [65231280, 60561430, 69901120], coma: [321264000, 314088600, 370513600],
};
const OTRA = { betelgeuse: [724.0672, 613.174, 880.6222], coma: [364642800, 358772000, 370513600] };
for (const p of LUG) {
  const d = DISTANCIA[p.id];
  if (d) {
    if (!rel(p.d, d[0], 2e-6) || !rel(p.dlo, d[1], 2e-6) || !rel(p.dhi, d[2], 2e-6)) fail('el lugar', p.id, 'debería estar a', d.join(' / '), 'años luz y sale a', [p.d, p.dlo, p.dhi].join(' / '));
    if (p.t !== p.d || p.tlo !== p.dlo || p.thi !== p.dhi || p.modelo) fail('en un lugar con la distancia medida, los años de viaje deben ser sus años luz:', p.id);
  } else if (!p.modelo) fail('falta en esta comprobación la distancia del lugar', p.id);
  const o = OTRA[p.id];
  if (!!o !== !!p.otra || (o && !(rel(p.otra.d, o[0], 2e-6) && rel(p.otra.dlo, o[1], 2e-6) && rel(p.otra.dhi, o[2], 2e-6)))) fail('la segunda cifra del lugar', p.id, 'no es la esperada');
  if (!(p.dlo <= p.d && p.d <= p.dhi && p.tlo <= p.t && p.t <= p.thi)) fail('el lugar', p.id, 'tiene el margen al revés');
}
/* los que salen del modelo: con astropy 8.0.3 (FlatLambdaCDM con los valores de Planck; base/base-check.js coteja el modelo
   entero), en miles de millones: [años de viaje, años luz de hoy]. Y JADES, con los dos extremos de su z */
for (const [id, t, d] of [['c273', 2.048755241, 2.204487837], ['a370', 4.2175718, 4.939713011], ['jades', 13.505103503, 33.779940097], ['borde', 13.790686825, 46.132820351]]) {
  const p = lugar(id); if (!p.modelo || !rel(p.t / 1e9, t, 2e-6) || !rel(p.d / 1e9, d, 2e-6)) fail('el lugar', id, 'debería salir del modelo con', t, 'y', d, 'y sale con', p.t / 1e9, 'y', p.d / 1e9);
}
{ const j = lugar('jades'); if (!rel(j.tlo / 1e9, 13.499397201, 2e-6) || !rel(j.dlo / 1e9, 33.693093316, 2e-6) || !rel(j.thi / 1e9, 13.507334222, 2e-6) || !rel(j.dhi / 1e9, 33.814203758, 2e-6)) fail('el margen de JADES-GS-z14-0 no es el de su z:', j.tlo, j.thi, j.dlo, j.dhi); }
/* de cerca a lejos, sin dos en el mismo sitio */
for (let i = 1; i < LUG.length; i++) if (!(LUG[i].d > LUG[i - 1].d)) fail('los lugares no van de cerca a lejos:', LUG[i - 1].id, LUG[i].id);

/* Los años de viaje se toman iguales a los años luz donde la distancia está medida. Lo que el universo se estira por el
   camino los separa poco: con astropy, un 1,26 % en lo más lejano de la barra de Coma (113,6 Mpc), un 0,22 % en Fornax y un
   0,009 % en Andrómeda; y en cada lugar es menos que el margen de su distancia, que es lo que dice la nota «viaje» */
{ let peor = 0;
  for (const p of LUG.filter(q => q.medida)) for (const [d, m] of [[p.d, Math.min(p.d - MIRADA.medida(p.g, HOY)[0], MIRADA.medida(p.g, HOY)[2] - p.d)]].concat(p.otra ? [[p.otra.d, Math.min(p.otra.d - p.otra.dlo, p.otra.dhi - p.otra.d)]] : [])) {
    const e = 1 - K.tDeD(d) / d; peor = Math.max(peor, 1 - K.tDeD(p.dhi) / p.dhi);
    if (!(e >= 0 && e * d < m)) fail('en', p.id, 'lo que el universo se estira (', e * d, 'años luz) no es menos que el margen de su distancia (', m, ')');
  }
  if (!rel(peor, .012606664, 2e-4)) fail('lo más que se estira el camino a un lugar medido debería ser un 1,26 % (astropy), y sale', peor);
  /* y el espejo de la sala 2, que en esos lugares no descuenta el estirón, saldría menor como mucho en un 2,505 %: lo más
     lejos de un lugar medido son los 113,6 Mpc de Coma, que se ven con z = 0,0256966 (astropy), y 1 − 1/(1 + z) = 0,0250528 */
  { const lejos = Math.max(...LUG.filter(q => q.medida).map(q => q.dhi)), z = K.zDeD(lejos);
    if (!rel(lejos, 370513645.1, 1e-8) || !rel(z, .0256966, 3e-6) || !rel(1 - 1 / (1 + z), .0250528, 3e-6)) fail('lo más que cambiaría el espejo en un lugar medido debería ser un 2,505 %:', lejos, z, 1 - 1 / (1 + z)); }
  if (!rel(1 - K.tDeD(lugar('fornax').d) / lugar('fornax').d, .002243093, 1e-3)) fail('hasta Fornax el camino debería estirarse un 0,22 %'); }

/* ---------- 3. casillas ---------- */
/* Cada lugar tiene su casilla en la regla y solo él; el borde de lo que vemos es la última, y más allá el mando no pasa. Lo
   mismo dentro de diez años: lo único que se mueve es Próxima, y no cambia de casilla. La escena de partida es un lugar. */
const NREGLA = Math.round((REGLA.max - REGLA.min) / REGLA.paso), NESPEJOS = Math.round((ESPEJOS.max - ESPEJOS.min) / ESPEJOS.paso);
{ const cas = LUG.map(p => p.i);
  if (new Set(cas).size !== cas.length) fail('dos lugares caen en la misma casilla de la regla:', LUG.map(p => p.id + ':' + p.i).join(' '));
  for (const p of LUG) if (p.i !== MIRADA.casilla(L10(p.d), REGLA) || EN[p.i] !== p.id || CAS[p.id] !== p.i || !(p.i > 0 && p.i <= NREGLA)) fail('el lugar', p.id, 'no es dueño de su casilla');
  if (TOPE !== lugar('borde').i || TOPE !== Math.max(...cas) || !(TOPE < NREGLA)) fail('la regla debe acabar en la casilla del borde de lo que vemos:', TOPE);
  if (!(lugar('luna').i >= 10)) fail('la regla debe empezar antes de la Luna, con sitio para arrastrarla');
  if (!CAS[INICIAL.lugar] || INICIAL.lugar !== 'fornax') fail('la escena de partida debe ser un lugar: el cúmulo de Fornax');
  const X10 = pagina('es', Date.UTC(2036, 11, 28, 12));
  if (!igualQue(X10.LUG.map(p => p.i), cas)) fail('dentro de diez años algún lugar habrá cambiado de casilla');
  /* los vecinos más juntos distan más que lo que atrae el imán (dos casillas a cada lado): se puede parar entre los dos */
  for (let i = 1; i < LUG.length; i++) if (LUG[i].i - LUG[i - 1].i < 4) fail('dos lugares quedan a menos de cuatro casillas:', LUG[i - 1].id, LUG[i].id);
  /* los sucesos caen dentro de la regla, y el del Sol, antes del borde */
  for (const e of SUC) if (!(e.i >= 0 && e.i <= TOPE)) fail('la luz del suceso', e.id, 'cae fuera de la regla');
}
/* y los espejos con nombre, en la suya: un enlace con su casilla abre ese espejo */
{ const cas = TEL.map(t => t.i);
  if (new Set(cas).size !== cas.length || cas.some(i => !(i > 0 && i < NESPEJOS))) fail('dos espejos con nombre caen en la misma casilla, o fuera de la regla');
  if (!same(TELESCOPIOS.map(t => [t.id, t.d].join()), ['hubble,2.4', 'elt,39']) || TELESCOPIOS[0].separa !== .05) fail('los espejos con nombre no son los de sus fuentes: el Hubble, 2,4 m y 0,05″ (NASA); el ELT, 39 m (ESO)');
  if (MIRADA.casilla(INICIAL.d, ESPEJOS) !== TEL.find(t => t.id === 'elt').i) fail('el espejo con el que se abre la sala 2 al apagar «El justo» debería ser el del ELT');
}

/* ---------- 4. el espejo y la luz ---------- */
const DP = lugar('proxima').d * MIRADA.AL, DF = lugar('fornax').d * MIRADA.AL, TIERRA = TAM.tierra, hubble = TEL.find(t => t.id === 'hubble');
/* lo que se mira y la luz de la cuenta */
if (TIERRA !== 12742e3 || TAM.cosa !== 12 || !same(COSAS.map(c => c.id), ['tierra', 'cosa'])) fail('lo que se mira en la sala 2 debería ser la Tierra (12 742 km, de «Órdenes de magnitud») y algo de 12 m:', TIERRA, TAM.cosa);
if (LUZ.onda !== 550e-9 || LUZ.detalle !== 10 || LUZ.forma !== .5 || LUZ.continentes !== 1e6) fail('la luz de la cuenta ya no es la de las notas: 550 nm, 10 m de detalle, 0,5 m para la forma');
/* Valores calculados aparte, con otro programa, y tecleados: el Hubble separa 0,05765″ (la NASA dice 0,05); el espejo para
   separar 10 m desde Fornax mide 4,3758 años luz, y para verle la forma (0,5 m), 87,5; desde Próxima, ver redonda la Tierra
   pide 2 114,6 m, y el Hubble separa allí 1,12270 × 10¹⁰ m, 881 veces la Tierra. Separar 10 m pide la distancia entre
   14,907 millones */
const seg = 180 * 3600 / Math.PI;
if (!rel(MIRADA.KR * LUZ.onda / hubble.d * seg, .05765260, 1e-6)) fail('el Hubble debería separar 0,05765 segundos de arco con luz de 550 nm');
if (!rel(MIRADA.espejo(LUZ.detalle, DF, LUZ.onda) / MIRADA.AL, 4.375834, 2e-6) || !rel(MIRADA.espejo(LUZ.forma, DF, LUZ.onda) / MIRADA.AL, 87.51669, 2e-6)) fail('el espejo para separar 10 m desde Fornax debería medir 4,3758 años luz:', MIRADA.espejo(LUZ.detalle, DF, LUZ.onda) / MIRADA.AL);
if (!rel(MIRADA.espejo(TIERRA, DP, LUZ.onda), 2114.637, 2e-6) || !rel(MIRADA.separa(hubble.d, DP, LUZ.onda), 11226961030, 2e-6) || !rel(MIRADA.separa(hubble.d, DP, LUZ.onda) / TIERRA, 881.0988, 2e-6)) fail('desde Próxima, el espejo justo para la Tierra debería medir 2 114,6 m y el Hubble separar 1,1227 × 10¹⁰ m');
if (!rel(LUZ.detalle / (MIRADA.KR * LUZ.onda), 14907163.25, 1e-8)) fail('el espejo para separar 10 m debería ser la distancia entre 14,907 millones');
/* lo que el recorrido dice con palabras: el espejo de Fornax es tan ancho como de aquí a la estrella más cercana (la
   distancia a Próxima cae dentro de su margen, que es el de la distancia a Fornax: de 4,0626 a 4,6891 años luz, a mano
   y con el 1,22 de scipy; no se puede decir «más ancho»), y con él algo de 12 m es poco más que un punto (entre 0,8 y 1,6 veces lo que separa) */
{ const f = lugar('fornax'), j = d => MIRADA.espejo(LUZ.detalle, d * MIRADA.AL, LUZ.onda);
  if (!(j(f.dlo) < DP && DP < j(f.dhi))) fail('parada «dinosaurio»: la distancia a Próxima ya no cae dentro del margen del espejo de Fornax');
  if (!rel(j(f.dlo) / MIRADA.AL, 4.062572, 2e-6) || !rel(j(f.dhi) / MIRADA.AL, 4.689096, 2e-6)) fail('el espejo de Fornax debería ir de 4,0626 a 4,6891 años luz con el margen de su distancia:', j(f.dlo) / MIRADA.AL, j(f.dhi) / MIRADA.AL); }
/* El espejo, donde el universo se estira. Contra astropy 8.0.3 (angular_diameter_distance, con el mismo universo que
   base-check.js), el 29-12-2026, valores tecleados: lo que se ve con z = 0,158 (el cuásar 3C 273) está hoy a 2 204 487 837
   años luz y su distancia de diámetro angular es de 1 903 702 795; con z = 0,375 (Abell 370), 4 939 713 011 y 3 592 518 554.
   Separar 10 m pide allí 127,7039 y 240,9928 años luz, y no 147,88 y 331,37; ver redonda la Tierra, 9,481809 × 10¹¹ y
   1,789333 × 10¹² m, y con ese espejo se recogen 2,644216 × 10⁷ y 1,579481 × 10⁷ fotones por segundo (sin estirón, 4,106 × 10⁷
   en cualquier sitio). */
for (const [id, z, dC, dA, j10, jT, fot] of [['c273', .158, 2204487837, 1903702795, 127.7039, 9.481809e11, 2.644216e7], ['a370', .375, 4939713011, 3592518554, 240.9928, 1.789333e12, 1.579481e7]]) {
  const p = lugar(id), g = LUGARES.find(q => q.id === id), d = p.d * MIRADA.AL;
  if (g.z !== z || !rel(p.d, dC, 2e-6) || !rel(p.d / (1 + z), dA, 2e-6)) fail(id + ': la distancia de hoy o la de diámetro angular no son las de astropy:', p.d, p.d / (1 + z));
  if (!rel(MIRADA.espejo(LUZ.detalle, d, LUZ.onda, z) / MIRADA.AL, j10, 3e-6) || !rel(MIRADA.espejo(TIERRA, d, LUZ.onda, z), jT, 3e-6)) fail(id + ': el espejo, con el estirón del universo, no es el esperado:', MIRADA.espejo(LUZ.detalle, d, LUZ.onda, z) / MIRADA.AL, MIRADA.espejo(TIERRA, d, LUZ.onda, z));
  if (!rel(MIRADA.llegan(NFOT, MIRADA.espejo(TIERRA, d, LUZ.onda, z), d, z), fot, 1e-5)) fail(id + ': los fotones que recoge el espejo justo de la Tierra no son los esperados:', MIRADA.llegan(NFOT, MIRADA.espejo(TIERRA, d, LUZ.onda, z), d, z));
}
/* y en la regla, entre un lugar y otro, el estirón lo da el modelo para la distancia de la casilla: a 3 162 277 660 años luz
   (la casilla de 9,50), z = 0,2309813 y separar 10 m pide 172,3271 años luz (astropy: z_at_value y angular_diameter_distance) */
{ const d = 10 ** 9.5, z = K.zDeD(d);
  if (!rel(z, .2309813, 3e-6) || !rel(MIRADA.espejo(LUZ.detalle, d * MIRADA.AL, LUZ.onda, z) / MIRADA.AL, 172.3271, 3e-6)) fail('en la casilla de 3 160 millones de años luz, el estirón o el espejo no son los esperados:', z, MIRADA.espejo(LUZ.detalle, d * MIRADA.AL, LUZ.onda, z) / MIRADA.AL); }
/* donde aún no hay Tierra que mirar, el justo se queda en el del último sitio donde la hay: por donde va la luz del
   nacimiento del sistema solar, a 5 427,8 millones de años luz, que se ve con z = 0,4167806 (astropy) */
if (SIN.d !== SOL.d || !rel(SIN.z, K.zDeD(SOL.d), 1e-12) || !rel(SIN.z, .4167806, 3e-6)) fail('el último sitio con Tierra que mirar debería verse con z = 0,4167806:', SIN.z);
/* Lo que una cifra de la sala 2 hereda de la distancia (conD), con los valores de arriba: el margen, si llega a la última
   cifra; los dos extremos, si cambia con el día, y las dos cifras, si está en debate */
{ const j = (id, tam = LUZ.detalle) => MIRADA.espejo(tam, DE[id].d * MIRADA.AL, LUZ.onda), r = (id, D) => MIRADA.separa(D, DE[id].d * MIRADA.AL, LUZ.onda), en = (id, x) => conD(x, { p: DE[id] });
  for (const [que, da, l, b, c, rango] of [
    ['el justo de Fornax', en('fornax', j('fornax')), '4,4 ± 0,3 años luz', 0, '± 0,3 años luz: es el margen de su distancia', false],
    ['el justo de Virgo', en('virgo', j('virgo')), '3,6 ± 0,2 años luz', 0, '± 0,2 años luz: es el margen de su distancia', false],
    ['lo que separa el Hubble desde Fornax', en('fornax', r('fornax', 2.4)), '18 ± 1 años luz', 0, '± 1 año luz: es el margen de su distancia', false],
    ['el justo de la Tierra desde Fornax', en('fornax', j('fornax', TIERRA)), '32 ± 2 millones de km', 0, '± 2 millones de km: es el margen de su distancia', false],
    ['lo que separa desde Fornax un espejo de 1 000 años luz', en('fornax', r('fornax', 1e3 * MIRADA.AL)), '4,4 ± 0,3 cm', 0, '± 0,3 cm: es el margen de su distancia', false],
    ['el justo de Marte', en('marte', j('marte')), 'entre 3,7 y 27 km, según el día', 'de 3,7 a 27 km, según el día', 'según el día: entre 3,7 y 27 km', true],
    ['el justo de la Luna', en('luna', j('luna')), 'entre 24 y 27 m, según el día', 'de 24 a 27 m, según el día', 'según el día: entre 24 y 27 m', true],
    ['el justo de la Tierra desde Marte', en('marte', j('marte', TIERRA)), 'entre 0,29 y 2,1 cm, según el día', 'de 0,29 a 2,1 cm, según el día', 'según el día: entre 0,29 y 2,1 cm', true],
    ['lo que separa el Hubble desde Marte', en('marte', r('marte', 2.4)), 'entre 15 y 110 km, según el día', 'de 15 a 110 km, según el día', 'según el día: entre 15 y 110 km', true],
    ['el justo de Betelgeuse', en('betelgeuse', j('betelgeuse')), '2,3 o 3,1 UA, porque su distancia está en debate', '2,3 o 3,1 UA, en debate', 'o 3,1 UA: dos cifras que no coinciden', true],
    ['el justo de Coma', en('coma', j('coma')), '22 o 24 años luz, porque su distancia está en debate', '22 o 24 años luz, en debate', 'o 24 años luz: dos cifras que no coinciden', true],
    ['el justo de Próxima', en('proxima', j('proxima')), '2,7 millones de km', 0, null, false],
    ['el justo de Andrómeda', en('andromeda', j('andromeda')), '11 000 UA', 0, null, false],
    ['el justo de la Voyager 1', en('voyager', j('voyager')), '1 700 km', 0, null, false],
    ['el justo de 3C 273', en('c273', MIRADA.espejo(LUZ.detalle, DE.c273.d * MIRADA.AL, LUZ.onda, .158)), '130 años luz', 0, null, false],
    ['un espejo en una casilla sin lugar', conD(4.14e16, { p: null }), '4,4 años luz', 0, null, false],
    ['un espejo donde no hay Tierra', conD(4.14e16, { p: DE.fornax, sin: true }), '4,4 años luz', 0, null, false],
    /* un lugar medido con un margen distinto hacia cada lado (hoy no hay ninguno): sus dos extremos */
    ['un margen distinto hacia cada lado', conD(4.14e16, { p: { d: 100, dlo: 80, dhi: 110, medida: true, g: {} } }), 'entre 3,5 y 4,8 años luz, por el margen de su distancia', 'de 3,5 a 4,8 años luz, por su margen', 'entre 3,5 y 4,8 años luz: es el margen de su distancia', true],
  ]) if (llano(da.l) !== l || llano(da.b) !== (b || l) || (da.c ? llano(da.c[0]) : null) !== c || da.rango !== rango || (da.c && !(da.c.length === 2 && da.c[1] && da.c[1].length < da.c[0].length))) fail('conD():', que, 'debería decirse «' + l + '», en breve «' + (b || l) + '» y en el dibujo «' + c + '», y sale «' + llano(da.l) + '», «' + llano(da.b) + '» y «' + (da.c ? llano(da.c[0]) : null) + '»', da.rango);
  /* ningún lugar medido tiene hoy un margen distinto hacia cada lado; si lo tuviera, se darían sus dos extremos, y sus
     titulares no han pasado por el barrido de tamaños: se avisa */
  for (const p of LUG.filter(q => q.medida && !q.otra)) if (!rel(p.d - p.dlo, p.dhi - p.d, 1e-9)) console.log('aviso:', p.id, 'tiene un margen distinto hacia cada lado: sus cifras de la sala 2 se dan con los dos extremos; hay que mirar que sus titulares quepan');
  /* y el margen que se escribe es el que es: de cada lugar medido, el del espejo justo, a mano */
  for (const p of LUG.filter(q => q.medida && !q.otra)) { const x = j(p.id), m = tamPm(x, x * (p.d - p.dlo) / p.d), da = conD(x, { p });
    if (m ? llano(da.l) !== llano(m[0] + ' ± ' + m[1] + ' ' + m[2]) : da.c !== null && !da.rango) fail('conD() no escribe el margen de', p.id, 'como tamPm():', da.l); }
  /* dos tamaños juntos: si el mayor va en kilómetros, el menor también */
  for (const [a, b, da] of [[3662.7, 26927, '3,7 | 27 km'], [.0029, .021, '0,29 | 2,1 cm'], [.00029, .021, '290 µm | 2,1 cm'], [.0031, .0052, '3,1 | 5,2 mm'], [24.3, 27.7, '24 | 28 m'], [9870, 10200, '9,9 | 10 km'], [2.897e8, 3.16e8, '290 000 | 320 000 km'], [9e8, 1.2e9, '0,9 | 1,2 millones de km'], [1.5e10, 1.1 * MIRADA.UA, '0,1 | 1,1 UA'], [1e9, 1.1 * MIRADA.UA, '1 millón de km | 1,1 UA'],
    [22 * MIRADA.AL, 24.4 * MIRADA.AL, '22 | 24 años luz'], [2.3 * MIRADA.UA, 3.1 * MIRADA.UA, '2,3 | 3,1 UA'], [24.4 * MIRADA.AL, 22 * MIRADA.AL, '24 | 22 años luz']]) if (llano(tams(a, b).join(' | ')) !== da) fail('tams(' + a + ', ' + b + ') debería dar «' + da + '» y da «' + llano(tams(a, b).join(' | ')) + '»');
  /* y un tamaño con su margen, en cualquier unidad: [cifra, margen, unidad, el margen solo] */
  for (const [x, m, da] of [[4.3758 * MIRADA.AL, .3133 * MIRADA.AL, '4,4 | 0,3 | años luz | 0,3 años luz'], [18.2 * MIRADA.AL, 1.3 * MIRADA.AL, '18 | 1 | años luz | 1 año luz'], [3.2e10, 2.3e9, '32 | 2 | millones de km | 2 millones de km'], [.0436, .0031, '4,4 | 0,3 | cm | 0,3 cm'], [170, 12, '170 | 10 | m | 10 m'], [2.7e9, 1e5, null], [4.3758 * MIRADA.AL, .04 * MIRADA.AL, null]]) {
    const r = tamPm(x, m); if ((r ? llano(r.join(' | ')) : null) !== da) fail('tamPm(' + x + ', ' + m + ') debería dar «' + da + '» y da «' + (r ? llano(r.join(' | ')) : null) + '»'); }
}
if (!(TAM.cosa / LUZ.detalle >= .8 && TAM.cosa / LUZ.detalle < 1.6)) fail('parada «dinosaurio»: con el espejo justo, algo de 12 m ya no es «poco más que un punto»');
/* La luz. La Tierra devuelve 1 361,0 W/m² × π × (6 371,0 km)² × 0,294 = 5,10235 × 10¹⁶ W (hoja de datos de la NASA: irradiancia,
   radio medio y albedo de Bond; el geométrico, 0,434). Con el fotón medio de un cuerpo negro a 5 772 K (2,15260 × 10⁻¹⁹ J)
   son 2,37032 × 10³⁵ fotones por segundo. A la distancia de Próxima, 11,691 por metro cuadrado y segundo; a la de Fornax, uno
   por metro cuadrado cada 639 822 años. El Hubble recogería 52,89 por segundo desde Próxima, y el espejo justo de Fornax,
   6,666 × 10¹⁹. Vista de lado, la Tierra brilla 3,99113 × 10⁹ veces menos que el Sol, y desde Próxima los separan 0,76821″ */
if (!igualQue(TIERRA_LUZ, { irradiancia: 1361, radio: 6371000, bond: .294, geometrico: .434, tSol: 5772 })) fail('los datos de la Tierra como punto de luz no son los de la hoja de la NASA');
if (!rel(MIRADA.potencia(TIERRA_LUZ), 5.102353435e16, 1e-9) || !rel(NFOT, 2.37032406e35, 1e-7)) fail('la Tierra debería devolver 5,10235 × 10¹⁶ W, 2,37032 × 10³⁵ fotones por segundo:', MIRADA.potencia(TIERRA_LUZ), NFOT);
if (!rel(NFOT / (4 * Math.PI * DP * DP), 11.69125, 5e-6) || !rel(4 * Math.PI * DF * DF / NFOT / MIRADA.ANO, 639822.1, 5e-6)) fail('los fotones por metro cuadrado a la distancia de Próxima y de Fornax no son los esperados');
if (!rel(MIRADA.llegan(NFOT, hubble.d, DP), 52.88997, 5e-6) || !rel(MIRADA.llegan(NFOT, MIRADA.espejo(LUZ.detalle, DF, LUZ.onda), DF), 6.666498e19, 5e-6)) fail('los fotones que recoge el Hubble desde Próxima, o el espejo justo desde Fornax, no son los esperados');
if (!rel(MIRADA.contraste(TIERRA_LUZ), 3991128926, 1e-8) || !rel(MIRADA.UA / DP * seg, .7682138, 5e-6)) fail('el contraste con el Sol o su separación desde Próxima no son los esperados');
/* con el espejo justo, los fotones no dependen de la distancia: el espejo crece a la par que ella. Y el justo de la Tierra
   recoge los mismos desde cualquier sitio */
{ const n = d => MIRADA.llegan(NFOT, MIRADA.espejo(LUZ.detalle, d, LUZ.onda), d); if (!rel(n(DP), n(DF), 1e-12)) fail('con el espejo justo, los fotones no deberían cambiar con la distancia'); }
/* las referencias de la regla de espejos son tamaños de «Órdenes de magnitud», y caben en ella */
for (const r of REFS) if (!(r.s > 0 && L10(r.s) > ESPEJOS.min && L10(r.s) < ESPEJOS.max)) fail('la referencia', r.id, 'no cabe en la regla de espejos');
if (REFS.length !== REFERENCIAS.length || REFS.some((r, i) => i && r.s <= REFS[i - 1].s)) fail('las referencias de la regla de espejos no están todas, o no van de menor a mayor');

/* ---------- 5. las señales ---------- */
/* Segunda copia de lo leído: Sheikh y otros (2025), con el radiotelescopio SKA o un telescopio de 6 m en 300 horas: radar
   planetario, 12 000 años luz; antenas de espacio profundo (70 m y 400 kW), 65; NO₂, 5,71; telefonía LTE, 4,0; luces de las
   ciudades, 0,036 años luz, que son 2 275 ua. El mensaje de Arecibo, el 16-11-1974; Arecibo se derrumbó el 1-12-2020. La
   red de espacio profundo, de diciembre de 1963. La primera red LTE, de diciembre de 2009. Marconi, 1895. Lista de la NASA
   para el telescopio proyectado (Mamajek y Stapelfeldt, 2023): 164 estrellas, las de tipo Sol hasta 20 pc, la más lejana a
   23,26 pc. El oxígeno, visible de lejos en los últimos 500 millones de años o así (Reinhard y otros, 2017). */
const SENAL = {
  radar: { alcance: 12000, desde: [1974, 11, 16], fin: [2020, 12, 1], haz: true, clase: 'radio' }, dsn: { alcance: 65, desde: [1963, 12], haz: true, antena: 70, kw: 400, clase: 'radio' },
  oxigeno: { pc: 20, suceso: 'oxigeno', visible: 500000000, clase: 'luz' }, no2: { alcance: 5.71, clase: 'luz' }, lte: { alcance: 4, desde: [2009, 12], clase: 'radio' }, luces: { alcance: .036, ua: 2275, clase: 'luz' },
};
if (!same(SENALES.map(s => s.id), Object.keys(SENAL))) fail('las señales de mirada-data.js no son las de esta comprobación');
for (const s of SENALES) { const { id, cita, ...resto } = s; if (SENAL[id] && !igualQue(resto, SENAL[id])) fail('la señal', id, 'no lleva las cifras de su fuente:', JSON.stringify(resto)); }
if (!igualQue(RADIO, { desde: [1895] }) || !igualQue(HWO, { estrellas: 164, sol: 20, lejos: 23.26, espejo: 6, horas: 300 }) || !igualQue(LENTE_SOL, { ua: 547.8 }) || !igualQue(TRANSITO, { estrellas: 1715, pc: 100, radio: 75, trappist: 1642 })) fail('las cifras sueltas de la sala 3 y de las notas no son las de sus fuentes');
if (SENALES.find(s => s.id === 'oxigeno').pc !== HWO.sol) fail('el alcance del oxígeno debe ser el de las estrellas de tipo Sol de la lista del telescopio proyectado');
/* la fuente da las luces de las ciudades de dos maneras, y dicen lo mismo: 2 275 ua son 0,0360 años luz */
if (Number((2275 * MIRADA.UA / MIRADA.AL).toFixed(3)) !== .036) fail('2 275 ua ya no son 0,036 años luz');
/* en la página van en el orden de los datos, y cada una con su alcance */
if (!igualQue(SEN.map(s => s.id), SENALES.map(s => s.id)) || SEN.some(s => !(s.alcance > 0))) fail('las señales de la página no son las de los datos, en su orden y con su alcance');
/* Por dónde va cada una el 28-12-2026, calculado aparte: el mensaje de Arecibo, por 52,116 años luz; lo primero de la red
   de espacio profundo, por 63,075; lo primero de LTE, por 17,075; la primera onda de radio, por 131,990. El alcance del
   oxígeno: 20 pc, 65,2313 años luz. Sin fecha, no se sabe por dónde va: el frente es infinito */
{ const s = id => SEN.find(q => q.id === id);
  for (const [id, f] of [['radar', 52.11644], ['dsn', 63.07534], ['lte', 17.07534]]) if (!(Math.abs(s(id).frente - f) < .003)) fail('la señal', id, 'debería ir por', f, 'años luz y va por', s(id).frente);
  if (!(Math.abs(RADIO_D - 131.99041) < .003)) fail('la primera onda de radio debería ir por 131,99 años luz:', RADIO_D);
  if (!rel(s('oxigeno').alcance, 65.23128, 2e-6) || !rel(HWO.lejos * MIRADA.PC / MIRADA.AL, 75.86397, 2e-6)) fail('el alcance del oxígeno debería ser de 65,2313 años luz, y la estrella más lejana de la lista, a 75,864');
  if (s('no2').frente !== Infinity || s('luces').frente !== Infinity) fail('una señal sin fecha no debe tener frente');
  if (!rel(s('oxigeno').frente, K.dDeT(SUCD[SUCESOS_CLAVE.oxigeno].t), 1e-12) || !(s('oxigeno').visible > s('oxigeno').alcance && s('oxigeno').visible < s('oxigeno').frente) || s('oxigeno').anos !== 500e6) fail('el oxígeno no sale del suceso de «Hace cuánto», o lo que se notaría de lejos no queda entre su alcance y su frente');
  for (const q of SEN) if (q.clase === 'radio' && !(q.frente < RADIO_D)) fail('la señal de radio', q.id, 'va más lejos que la primera onda de radio');
  /* Qué pasa con cada una en seis sitios, a mano: en la Luna se notarían todas; en Próxima, la telefonía ya ha llegado pero
     queda fuera de su alcance (4,0 frente a 4,25), y las luces no llegan; en TRAPPIST-1, a 40,5, quedan el radar, las antenas
     (65 años luz, y lo primero va por 63) y el oxígeno; a las Pléyades no ha llegado ninguna onda de radio */
  const VEREDICTOS = { luna: 'si si si si si si', proxima: 'si si si si debil lejos', sirio: 'si si si lejos debil lejos', trappist: 'si si si lejos aun lejos', pleyades: 'aun aun debil lejos aun lejos', fornax: 'aun aun debil lejos aun lejos', borde: 'aun aun aun lejos aun lejos' };
  for (const [id, v] of Object.entries(VEREDICTOS)) { const da = SEN.map(q => MIRADA.veredicto(lugar(id).d, q)).join(' '); if (da !== v) fail('en', id, 'las señales deberían dar', v, 'y dan', da); }
  /* y sus bordes, con señales de mentira, porque ningún lugar cae justo en ellos (un sabotaje que daba por llegada una señal
     hasta vez y media más allá de su frente pasó limpio): se nota hasta su alcance, este incluido; llega hasta su frente, este
     incluido; y sin fecha no hay «aún no ha llegado» */
  for (const [q, casos] of [[{ frente: 10, alcance: 4 }, [[3, 'si'], [4, 'si'], [4.0001, 'debil'], [10, 'debil'], [10.0001, 'aun'], [1e12, 'aun']]],
    [{ frente: 3, alcance: 10 }, [[3, 'si'], [3.0001, 'aun'], [10, 'aun']]], [{ frente: Infinity, alcance: 4 }, [[4, 'si'], [4.0001, 'lejos'], [1e12, 'lejos']]]])
    for (const [d, v] of casos) if (MIRADA.veredicto(d, q) !== v) fail('veredicto(): a', d, 'años luz, una señal que va por', q.frente, 'y se nota hasta', q.alcance, 'debería dar', v, 'y da', MIRADA.veredicto(d, q));
  /* lo que las notas dicen con palabras: la telefonía, menos que de aquí a la estrella más cercana; las luces, unas 13 veces
     más lejos que la Voyager 1 y menos de una centésima del camino a esa estrella */
  if (!(s('lte').alcance < lugar('proxima').d)) fail('nota de la telefonía: su alcance ya no es menor que la distancia a Próxima');
  if (!rel(s('luces').alcance / lugar('voyager').d, 13.149, 1e-4) || !(s('luces').alcance < lugar('proxima').d / 100)) fail('nota de las luces: ya no son 13 veces la distancia de la Voyager 1, o pasan de una centésima del camino a Próxima');
  /* lo que el recorrido dice: en TRAPPIST-1 se notaría el oxígeno y algún haz de radio; en Fornax, nada, con el oxígeno
     viajando en esa luz y ninguna onda de radio llegada */
  const en = id => SEN.map(q => [q, MIRADA.veredicto(lugar(id).d, q)]);
  if (!en('trappist').some(([q, v]) => q.suceso && v === 'si') || !en('trappist').some(([q, v]) => q.haz && q.clase === 'radio' && v === 'si')) fail('parada «trappist»: allí debería notarse el oxígeno y algún haz de radio');
  if (en('fornax').some(([q, v]) => v === 'si') || !en('fornax').some(([q, v]) => q.suceso && v === 'debil') || !(RADIO_D < lugar('fornax').d)) fail('parada «nada»: en Fornax no debería notarse nada, con el oxígeno en esa luz y la radio sin llegar');
}

/* ---------- 6. los sucesos y el final de la regla ---------- */
/* Los sucesos no se copian: se leen de «Hace cuánto» al ensamblar (mirada-partes.js). Aquí, que estén los que la exposición
   nombra, que todos tengan nombre en cada idioma y que su luz vaya por donde dice el modelo */
{ const H = hitos('es'), ids = H.lista.map(s => s.id);
  for (const id of [SUCESOS_CLAVE.sol, SUCESOS_CLAVE.oxigeno, ...SUCESOS_CLAVE.dinosaurios]) if (!ids.includes(id) || !SUCD[id]) fail('«Hace cuánto» ya no tiene el suceso', id);
  if (SUC.length < 40 || SUC.some(e => !(e.d > 0 && e.dj <= e.d && e.d <= e.dv))) fail('los sucesos no tienen por dónde va su luz, o son menos de cuarenta:', SUC.length);
  if (SUC[SUC.length - 1].id !== SUCESOS_CLAVE.sol) fail('el suceso más lejano de la regla debería ser el nacimiento del sistema solar');
  for (const lang of ['es', 'en']) { const h = hitos(lang), t = tamanos(lang); if (h.lista.some(s => typeof s.n !== 'string' || !s.n.trim()) || Object.values(t).some(o => typeof o.n !== 'string' || !o.n.trim() || !(o.s > 0))) fail('falta el nombre de un suceso o de un tamaño en', lang); }
  /* el nacimiento del sistema solar, hace 4 567,3 millones de años, y el final de los dinosaurios, hace 66,052 ± 0,043: son las
     fechas de «Hace cuánto», que su propia comprobación coteja; aquí, que no hayan cambiado sin que esta página se entere */
  if (!rel(SOL.t, 4567.3e6, 1e-6) || !rel(DINOS[1].t, 66.052e6, 1e-6) || !rel(DINOS[1].viejo, 66.095e6, 1e-6) || !rel(DINOS[1].joven, 66.009e6, 1e-6) || !(DINOS[0].t > 2.3e8 && DINOS[0].t < 2.4e8)) fail('las fechas del Sol o de los dinosaurios en «Hace cuánto» ya no son las que esta exposición cuenta');
  /* Con astropy: la luz de hace 4 567,3 millones de años va hoy por 5 427,83 millones de años luz; la de hoy no pasará de
     16 679,35, y el borde está a 46 132,82. Y con la expansión que haría coincidir las dos cifras de Coma (67,4 × 111,8/98,5
     = 76,5007 km/s/Mpc, lo demás igual): 5 573,19 y 14 694,97 */
  if (!rel(SOL.d / 1e9, 5.427828405, 2e-6) || !rel(K.sucesos / 1e9, 16.679351385, 2e-6) || !rel(K.borde / 1e9, 46.132820351, 2e-6) || !rel(K.edad / 1e9, 13.790686825, 2e-6)) fail('el final de la regla no está donde dice astropy:', SOL.d, K.sucesos, K.borde);
  const coma = LUGARES.find(g => g.id === 'coma'), h0b = K.H0 * coma.otra.pc / coma.pc, K2 = K.con({ H0: h0b });
  if (!rel(h0b, 76.50071066, 1e-9) || !rel(K2.dDeT(SOL.t) / 1e9, 5.573185142, 2e-6) || !rel(K2.sucesos / 1e9, 14.694965606, 2e-6) || !rel(K2.edad / 1e9, 12.1511933, 2e-6)) fail('con la expansión de la nota «tension» el final de la regla no está donde dice astropy:', h0b, K2.dDeT(SOL.t), K2.sucesos);
  if (!(SOL.d < K.sucesos && K.sucesos < K.borde && lugar('jades').d > K.sucesos && lugar('a370').d < SOL.d)) fail('el final de la regla ya no va en el orden que cuentan los textos: Sol, luz de hoy, borde');
  /* El hallazgo de la exposición: el final de los dinosaurios cae dentro del margen de la distancia a Fornax, y por eso no se
     sabe si desde allí aún se ven: 60,56 a 69,90 millones de años luz, y la luz salió hace 66,052 */
  const f = lugar('fornax'), k = DINOS[1];
  if (!(f.dlo < k.dj && k.dv < f.dhi) || MIRADA.hay(f.tlo, f.thi, DINOS[0].t, DINOS[1].t) !== 'quiza') fail('el final de los dinosaurios ya no cae dentro del margen de la distancia a Fornax');
  if (MIRADA.hay(lugar('virgo').tlo, lugar('virgo').thi, DINOS[0].t, DINOS[1].t) !== 'no' || MIRADA.hay(lugar('coma').tlo, lugar('coma').thi, DINOS[0].t, DINOS[1].t) !== 'no') fail('en Virgo y en Coma no debería caber duda sobre los dinosaurios');
  /* parada «a370»: está más lejos, en años luz, de lo que su luz ha viajado en años */
  if (!(lugar('a370').d > lugar('a370').t * 1.1)) fail('parada «a370»: el cúmulo ya no está más lejos de lo que ha viajado su luz');
}

/* ---------- 7. las cifras que la página dice ---------- */
/* Las que salen de una cuenta se calculan en la página (CIF) y los textos las piden por su nombre. Aquí van tecleadas, como
   deben salir en español el 28-12-2026, a partir de los valores de arriba: una que cambie sin que cambie su fuente es un
   error. */
const CIFRAS = {
  luna: '1,28 segundos', proxima: '4,25 años', pleyades: 'de hacia 1582', betA: '548 años luz', betB: '724 años luz', fornax: '65,2 ± 4,7 millones de años luz', kpg: 'hace 66,052 millones de años',
  a370t: '4 220 millones de años', a370d: '4 940 millones de años luz', solT: '4 570 millones de años', solD: '5 430 millones de años luz', sucesos: '16 700 millones de años luz', borde: '46 100 millones de años luz',
  hubble: '2,4 m', hubbleSep: '11 millones de km', hubbleVeces: '880 veces', redonda: '2 100 m', detalle: '10 m', cosa: '12 m', justoFornax: '4,4 ± 0,3 años luz', trappist: '40,5 años luz', radio: '132 años luz', oxigeno: '65,2 años luz',
  estira: '1,3 %', estiraEspejo: '2,5 %', c273Mayor: '16 %', h0: '67,4', edad: '13 800 millones de años', comaA: '98,5', comaB: '111,8', h0b: '76,5', solDb: '5 570 millones de años luz', sucesosB: '14 700 millones de años luz',
  kr: '1,22', onda: '550 nm', hubbleArc: '0,058', hubbleNasa: '0,05', por: '14,9 millones', lente: '547,8', albedo: '29,4 %', fotProxima: '12', fotFornax: '640 000 años', contraste: '4 000 millones de veces', separa: '0,77',
  hwo: '6 m', horas: '300', radar: '16 de noviembre de 1974', dsn: 'diciembre de 1963', lte: 'diciembre de 2009', radioAno: '1895', transito: '1 715', transitoPc: '100', transitoRadio: '75', transitoTrappist: '1 642', continentes: '1 millón de años',
};
if (!same(Object.keys(CIF), Object.keys(CIFRAS))) fail('las cifras calculadas de la página no son las de esta comprobación:', Object.keys(CIF).filter(k => !(k in CIFRAS)).concat(Object.keys(CIFRAS).filter(k => !(k in CIF))).join(', '));
for (const [k, v] of Object.entries(CIFRAS)) if (llano(CIF[k]) !== v) fail('la cifra «' + k + '» debería decir «' + v + '» y dice «' + llano(CIF[k]) + '»');

/* Cómo se dice cuándo salió la luz que llega a un sitio (fecha): hasta dos años, lo que hace; con el margen de horas, el
   día; de días, el mes; de meses, el año; si no, «hacia» el año, redondeado a lo que da su margen; y de doce mil años para
   arriba, otra vez lo que hace, con su margen. Con el reloj de esta comprobación: */
{ const f = (t, m, libre, junto) => { const r = P.fecha(t, m, libre, junto); return llano(r.f) + (r.m ? ' | ' + llano(r.m) : '') + (r.r ? ' | ' + r.r.map(llano).join(' y ') : ''); };
  /* Y cuando el margen se escribe al lado del año (junto), con los dos años entre los que cae: el año va al escalón de las
     dos cifras del margen, sin bajar del año; el margen, en ese escalón, y los dos extremos son el año escrito menos y más
     el margen escrito. El año 0 no existe: 16 años después del 6 a. C. es el 11 */
  for (const [t, m, debe] of [[444.225, 3.914, 'de hacia 1582 | 4 años | 1578 y 1586'], [1265.487, 16.3, 'de hacia el año 761 | 16 años | 745 y 777'], [1265.487, 163, 'de hacia el año 760 | 160 años | 600 y 920'], [5000, 250, 'de hacia el 2980 a. C. | 250 años | 3230 a. C. y 2730 a. C.'],
    [300, .8, 'de hacia 1726 | 1 año | 1725 y 1727'], [2031, 16, 'de hacia el 6 a. C. | 16 años | 22 a. C. y 11'], [11990, 4400, 'de hacia el 10 000 a. C. | 4 400 años | 14 400 a. C. y 5600 a. C.']]) {
    const da = f(t, m, false, true); if (da !== debe) fail('la luz de hace', t, '±', m, 'años, con su margen al lado, debería decirse «' + debe + '» y se dice «' + da + '»'); }
  const CASOS = [[1.5, 0, true, 'de hace 1,5 años'], [4.2456, .0003, false, /^del (29|30) de septiembre de 2022 \| 2,6 horas$/], [8.608, .032, false, 'de mayo de 2018 | 12 días'], [40.54, .06, false, 'de junio de 1986 | 22 días'], [40.54, .5, false, 'de 1986 | 180 días'],
    [444.2, 3.9, false, 'de hacia 1582 | 3,9 años'], [548, 68, false, 'de hacia 1480 | 68 años'], [1995, 0, true, 'de hacia el año 30'], [2503, 0, true, 'de hacia el 480 a. C.'], [26673, 83, false, 'de hace 26 673 ± 83 años | 83 años'],
    [65231275, 4669845, false, 'de hace 65,2 ± 4,7 millones de años | 4,7 millones de años'], [3e9, 0, true, 'de hace 3 000 millones de años']];
  for (const [t, m, libre, debe] of CASOS) { const da = f(t, m, libre); if (debe instanceof RegExp ? !debe.test(da) : da !== debe) fail('la luz de hace', t, '±', m, 'años debería decirse «' + debe + '» y se dice «' + da + '»'); }
}
/* una cifra con su margen lleva los decimales que piden dos cifras del margen, y las dos, en el mismo escalón */
{ const c = (v, m, u) => { const r = P.conMargen(v, m, m, u); return llano(r.v + ' ± ' + r.ab + ' ' + r.u); };
  for (const [v, m, debe] of [[4.245646, .000276, '4,24565 ± 0,00028 años luz'], [8.60798, .0318, '8,608 ± 0,032 años luz'], [444.225, 3.914, '444,2 ± 3,9 años luz'], [26673.07, 83.35, '26 673 ± 83 años luz'], [161740.9, 1785.5, '161 700 ± 1 800 años luz'], [2482050, 35877, '2,482 ± 0,036 millones de años luz'], [65231280, 4669850, '65,2 ± 4,7 millones de años luz']])
    if (c(v, m, 'ly') !== debe) fail('la cifra', v, '±', m, 'debería escribirse «' + debe + '» y se escribe «' + c(v, m, 'ly') + '»');
}

/* Las cifras que se leen juntas suman tal como están escritas (las partes de un total no se redondean cada una por su
   cuenta). En la sala 1 hay dos cuentas así: (a) el año al que se remonta la luz que llega a un lugar, su margen y los dos
   años entre los que cae; (b) lo que hace de la luz que llega, lo que hace del suceso cuya luz viene detrás y lo que a
   esa le falta por llegar. Aquí se leen como las lee el visitante: de lo ya escrito y no de las cuentas de la página. Con
   las plantillas de los textos de cada idioma se sabe dónde va cada cifra, y con el formato de la casa, cuánto vale. Se
   mira en todas las casillas de la regla, en cada idioma y en varios días, porque el año cambia de un día para otro: el de
   esta comprobación, las dos orillas de un fin de año, un día de mitad de año y otro de dentro de cinco. Las funciones de
   la sala 1 que dicen dónde se está y qué se escribe (aqui, llegadas, rotulos), y la que arma las frases de su lectura
   (lecLuz), no tocan el documento y se ejecutan tal cual. */
{
  const SALA1 = linea('C_LUGAR') + linea('TINTA') + '\nlet breve = [];\nconst pares = [];\nconst D = {};' + linea('mayus') + linea('donde') + '\n' + ['aqui', 'distancias', 'llegadas', 'rotulos', 'lecLuz'].map(funcion).join('\n') + '\nconst breves = () => breve;';
  const DIAS = [AHORA, Date.UTC(2026, 11, 31, 22), Date.UTC(2027, 0, 1, 2), Date.UTC(2027, 5, 30, 12), Date.UTC(2031, 8, 9, 12)];
  const N = '\u0001', U = '\u0002', G = '\u0003', esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const molde = s => new RegExp('^' + esc(s).split(N).join('([\\d ,.]+?)').split(U).join('(\\D.*?)').split(G).join('(.+?)') + '$');
  const cuentaDe = () => ({ margen: 0, sintesis: 0, lectura: 0, ancha: 0, espera: 0, resta: 0, empate: 0, dias: 0, exacta: 0, calla: 0, minimo: 0, peor: 0, peorRel: 0, donde: '' });
  const total = cuentaDe(), malas = [];
  for (const lang of fs.readdirSync(here).map(f => (f.match(/^mirada-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean)) for (const dia of DIAS) {
    let X; try { X = pagina(lang, dia, ENLACE + SALA1, ', S, D, aqui, llegadas, rotulos, lecLuz, breves'); } catch (e) { fail('sumas: la sala 1 no se puede ejecutar aquí (' + lang + '):', e.message); break; }
    const { T: TX, F: FX } = X, hoy = new Date(dia).getFullYear(), c = cuentaDe(), aqui = `${lang}, ${new Date(dia).toISOString().slice(0, 10)}`;
    const mal = (...a) => { if (malas.length < 12) malas.push([aqui, ...a].join(' ')); bad++; };
    /* cuánto vale una cifra escrita, un año y una cantidad de años */
    const coma = FX.num('1.5').replace(/\d/g, ''), numero = s => { const t = llano(s).replace(/ /g, ''); return /^\d+([.,]\d+)?$/.test(t) ? Number(t.replace(coma, '.')) : NaN; };
    const UN = {}; for (const v of [1, 2, 1e3, 2e3, 1e6, 2e6, 1e9, 2e9, 1e12]) { const m = /^([\d ,.]+?) (\D.*)$/.exec(llano(FX.withWord(v, 'y'))); if (m) UN[m[2]] = v / numero(m[1]); }
    const cantidad = s => { const m = /^([\d ,.]+?) (\D.*)$/.exec(llano(s)); if (!m || !UN[m[2]] || isNaN(numero(m[1]))) return null;
      const dec = (m[1].split(coma)[1] || '').length, ceros = dec ? 0 : (/0*$/.exec(m[1].replace(/ /g, ''))[0] || '').length; return { v: numero(m[1]) * UN[m[2]], paso: UN[m[2]] * 10 ** (ceros - dec) }; };
    const AC = molde(TX.f.ac(G)), ano = s => { const t = llano(s).trim(), m = AC.exec(t), n = numero(m ? m[1] : t); return isNaN(n) || n % 1 ? null : m ? 1 - n : n; };
    /* la fecha de la luz que llega, de lo que va tras «la Tierra»: lo que hace, con margen o sin él, o un año */
    const LEJOS = molde(llano(TX.f.fLejos(N, N, U)[1])), HACE = molde(llano(TX.f.fHace(G)[1]));
    const ANOS = [TX.f.fHacia('999')[1].replace('999', G), TX.f.fHacia(G)[1], TX.f.fHaciaAc(G)[1], TX.f.fAno('999')[1].replace('999', G), TX.f.fAno(G)[1], TX.f.fAc(G)[1]].map(s => molde(llano(s)));
    const epoca = s => { const t = llano(s); let m = LEJOS.exec(t), q;
      if (m && (q = cantidad(m[1] + ' ' + m[3]))) return { hace: q.v, paso: q.paso };
      if ((m = HACE.exec(t))) return (q = cantidad(m[1])) ? { hace: q.v, paso: q.paso } : null;
      for (const r of ANOS) if ((m = r.exec(t)) && ano(m[1]) != null) return { ano: ano(m[1]) };
      return null; };
    /* la del suceso, como la escribe `cuando`: un año, dos, lo que hace o sus dos extremos; null si es un mínimo */
    const MA = molde(llano(TX.f.cuandoMa(N, U))), ENTRE_MA = molde(llano(TX.f.cuandoEntre(N, N, U))), ENTRE = molde(llano(TX.f.entre(G, G))), MIN = molde(llano(TX.f.cuandoMin(G)));
    const suceso = s => { const t = llano(s); let m, a, b;
      if (MIN.test(t)) return null;
      if ((m = ENTRE_MA.exec(t)) && (a = cantidad(m[1] + ' ' + m[3])) && (b = cantidad(m[2] + ' ' + m[3]))) return { hace: (a.v + b.v) / 2, paso: Math.max(a.paso, b.paso) };
      if ((m = MA.exec(t)) && (a = cantidad(m[1] + ' ' + m[2]))) return { hace: a.v, paso: a.paso };
      if ((m = ENTRE.exec(t)) && ano(m[1]) != null && ano(m[2]) != null) return { ano: (ano(m[1]) + ano(m[2])) / 2 };
      return ano(t) != null ? { ano: ano(t) } : undefined; };
    /* v, escrita con n cifras: lo que vale la más cercana, o las dos si cae justo en medio */
    const redondas = (v, n) => { const p = 10 ** (Math.floor(L10(v) + 1e-9) - n + 1), k = v / p, ab = Math.floor(k + 1e-9); return Math.abs(k - ab - .5) < 1e-6 ? [ab * p, (ab + 1) * p] : [Math.round(k) * p]; };
    const es = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

    /* (a) el año, su margen y sus dos extremos: en los lugares que los dan y en muchos casos puestos a mano */
    const sumaMargen = (f, que) => {
      const y = (epoca(f.f) || {}).ano, m = cantidad(f.m), lo = ano(f.r[0]), hi = ano(f.r[1]);
      if (y == null || !m || lo == null || hi == null) return mal('no sé leer el año, el margen o los extremos de', que + ':', llano(f.f), '|', llano(f.m), '|', f.r.map(llano).join(' y '));
      if (m.v % 1 || m.v < 1 || lo !== y - m.v || hi !== y + m.v) mal(que + ':', llano(f.f) + ', ±', llano(f.m), 'no da', f.r.map(llano).join(' y '), `(${y} − ${m.v} = ${y - m.v}; ${y} + ${m.v} = ${y + m.v})`);
      if (f.q.ano !== y) mal(que + ': la página resta de', f.q.ano, 'y lo que se lee es', y);
    };
    for (let t = 61; t < 11990; t *= 1.083) for (const k of [.0008, .0031, .0127, .041, .0935, .31]) { const m = t * k; if (m < .75) continue; c.sintesis++; sumaMargen(X.fecha(t, m, false, true), `una luz de hace ${t.toFixed(1)} ± ${m.toFixed(2)} años`); }

    /* (b) en cada casilla: la fecha de la luz que llega, la del suceso que viene detrás y lo que le falta */
    for (let i = 0; i <= TOPE; i++) {
      X.S.i = i; const A = X.aqui(); if (A.sin) continue; const R = X.rotulos(A), Q = X.llegadas(A), f = R.F, sitio = A.p ? A.p.id : 'la casilla ' + i;
      if (f.r) { c.margen++; sumaMargen(f, sitio); if (R.c[1] !== TX.f.masMenos(f.m) || R.grande !== f.g) mal(sitio + ': el dibujo no escribe el mismo año y el mismo margen que la lectura'); }
      /* y el recorrido, que también dice a qué año se remonta la luz de las Pléyades, dice el mismo que la sala */
      if (A.p && A.p.id === 'pleyades' && X.CIF.pleyades !== f.f) mal('el recorrido dice que a las Pléyades llega la Tierra', llano(X.CIF.pleyades), 'y la sala,', llano(f.f));
      /* la lectura de la sala, con sus frases enteras como las arma la página: el titular dice esa fecha y ese margen, la
         segunda, esos dos años, y la última, el suceso que viene con lo que le falta según las cifras que se leen */
      X.D.A = A; X.D.R = R; X.D.Q = Q; const lec = X.lecLuz(); c.lectura++;
      /* una frase que acaba en una fecha de antes de Cristo no lleva dos puntos seguidos: el de «a. C.» es el suyo */
      if ([...lec, ...X.breves()].some(x => /\.\./.test(llano(x)))) mal(sitio + ': una frase lleva dos puntos seguidos:', [...lec, ...X.breves()].filter(x => /\.\./.test(llano(x))).map(llano).join(' '));
      if (!lec[0].includes(f.f) || (f.r && !(lec[0].includes(f.m) && lec[1] === TX.f.luzMargen(f.r[0], f.r[1])))) mal(sitio + ': la lectura no dice la fecha, el margen o los dos años de los rótulos:', lec.slice(0, 2).map(llano).join(' '));
      if (!Q.aun) continue;
      const falta = X.porLlegar(A, f.q, Q.aun), s = suceso(X.cuando(Q.aun)), x = (A.dlo - Q.aun.dv + A.dhi - Q.aun.dj) / 2;
      { const debe = falta ? TX.f.luzAun(Q.aun.n, X.cuando(Q.aun), falta) : TX.f.luzAunNo(Q.aun.n, X.cuando(Q.aun));
        if (lec[lec.length - 1] !== debe) mal(sitio + ': la lectura debería acabar «' + llano(debe) + '» y acaba «' + llano(lec[lec.length - 1]) + '»'); }
      if (s === undefined) { mal('no sé leer la fecha del suceso', Q.aun.id + ':', llano(X.cuando(Q.aun))); continue; }
      if (s === null) { c.minimo++; if (falta) mal(sitio + ': de', Q.aun.id + ', del que solo se sabe una fecha mínima, no se puede decir que llega dentro de', llano(falta)); continue; }
      /* del suceso, igual: la página resta de la fecha que `cuando` escribe */
      { const n = X.cuandoN(Q.aun), v = n && (n.hace || n.ano), medio = v && (v[0] + v[v.length - 1]) / 2;
        if (!n || (n.hace ? !es(medio, s.hace) : medio !== s.ano)) mal(sitio + ': de', Q.aun.id, 'se lee', llano(X.cuando(Q.aun)), 'y la página resta de', JSON.stringify(n)); }
      /* ¿se conoce la espera con un 10 %, con el margen del sitio y el del suceso? Si no, no se dice */
      const lo = A.dlo - Q.aun.dv, hi = A.dhi - Q.aun.dj, e = epoca(f.f);
      if (!(A.d < 1e7 && lo > 0 && hi <= lo * 1.1)) { c.ancha++; if (falta) mal(sitio + ': se dice una espera,', llano(falta) + ', que el margen del sitio o el del suceso no dejan conocer con un 10 %'); continue; }
      if (falta) c.espera++;
      /* donde lo que se lee es un mes, un día o un rato no hay resta que hacer: la cuenta exacta, con dos cifras */
      if (!f.q) { c.exacta++; if (falta !== X.anos(x, 2)) mal(sitio + ': donde se lee', llano(f.f) + ', la espera debería ser la exacta,', llano(X.anos(x, 2)) + ', y es', llano(falta) || 'ninguna'); continue; }
      if (!e) { mal(sitio + ': no sé leer la fecha de la luz que llega:', llano(f.f)); continue; }
      /* la página resta de lo que se lee, no de la cuenta que hay detrás */
      if (!(f.q.hace != null ? es(f.q.hace, e.hace) : f.q.ano === e.ano)) mal(sitio + ': se lee', llano(f.f), 'y la página resta de', JSON.stringify(f.q));
      const d = (e.hace != null ? e.hace : hoy - e.ano) - (s.hace != null ? s.hace : hoy - s.ano), anos2 = e.ano != null && s.ano != null;
      /* menos de un año entre dos años del calendario, que entonces son el mismo o dos seguidos: en días, la cuenta exacta */
      if (anos2 && x < .9 && f.q.paso <= 1) { c.dias++; if (falta !== X.anos(x, 2) || cantidad(falta) || !(d === 0 || d === 1)) mal(sitio + ':', llano(f.f), 'y', llano(X.cuando(Q.aun)) + ', a', x.toPrecision(3), 'años: la espera debería ir en días,', llano(X.anos(x, 2)) + ', y es', llano(falta) || 'ninguna'); continue; }
      /* la resta de lo que se lee, con dos cifras; con una, si alguna de las dos fechas no da para más */
      const basta = d > 0 ? redondas(d, 2).concat(Math.max(e.paso || 1, s.paso || 1) >= 10 ** Math.floor(L10(d) + 1e-9) ? redondas(d, 1) : []) : [];
      /* si no se dice, es que esa resta se aparta de la cuenta exacta más de un 10 % */
      if (!falta) { c.calla++; if (basta.length && basta.every(v => Math.abs(v - x) <= .1 * x * (1 - 1e-9))) mal(sitio + ':', llano(f.f), 'y', llano(X.cuando(Q.aun)), 'dan', d + ', que no se aparta de la cuenta exacta,', x.toPrecision(5) + ', más de un 10 %, y la página no lo dice'); continue; }
      c.resta++; const w = cantidad(falta);
      if (!w || !basta.some(v => es(v, w.v))) { mal(sitio + ':', llano(f.f), 'y', llano(X.cuando(Q.aun)), 'dan', d, 'y la página dice', llano(falta)); continue; }
      /* si la resta cae justo entre dos, se escribe la que queda más cerca de la cuenta exacta */
      if (basta.some(v => !es(v, w.v) && Math.abs(v - d) <= Math.abs(w.v - d) * (1 + 1e-9) && Math.abs(v - x) < Math.abs(w.v - x) * (1 - 1e-9))) { c.empate++; mal(sitio + ':', d, 'cae entre dos, y de las dos la página escribe la más lejana a la cuenta exacta,', x.toPrecision(6) + ':', llano(falta)); }
      else if (redondas(d, 2).length > 1) c.empate++;
      /* y sin apartarse de la cuenta exacta más de ese 10 %, ni más de lo que pesa su última cifra */
      if (Math.abs(w.v - x) > .1 * x * (1 + 1e-9)) mal(sitio + ':', llano(falta), 'se aparta más de un 10 % de la cuenta exacta,', x.toPrecision(5));
      const paso = Math.max(e.paso || 1, s.paso || 1, 10 ** (Math.floor(L10(d) + 1e-9) - 1)), lejos = Math.abs(w.v - x) / paso;
      if (lejos > c.peor) { c.peor = lejos; c.donde = `${sitio}: ${llano(falta)} por ${x.toPrecision(5)}`; } c.peorRel = Math.max(c.peorRel, Math.abs(w.v - x) / x);
    }
    if (process.env.MIRADA_CUENTA) console.log(aqui, JSON.stringify(c));
    if (c.margen < 2 || c.sintesis < 300 || c.lectura < 500 || c.ancha < 100 || c.espera < 150 || c.resta < 150 || c.dias < 1 || c.exacta < 1 || c.calla < 1 || c.minimo < 20) mal('esta comprobación ha mirado demasiado poco:', JSON.stringify(c));
    if (c.peor > 1.5) mal('una espera se aparta de la cuenta exacta más de una cifra y media de su última:', c.donde, c.peor.toFixed(2));
    for (const k of Object.keys(total)) if (k === 'peor' || k === 'peorRel') { if (c[k] > total[k]) { total[k] = c[k]; if (k === 'peor') total.donde = c.donde; } } else if (k !== 'donde') total[k] += c[k];
  }
  for (const m of malas) console.log('ERROR: sumas:', m);
  sumas = `sumas: ${total.margen} lugares con su margen y sus dos años y ${total.sintesis} casos a mano; ${total.lectura} lecturas, frase a frase; ${total.espera} esperas (${total.resta} restas de lo que se lee, ${total.empate} de ellas justo entre dos, ${total.dias} en días y ${total.exacta} donde se lee un mes o un día); no se dicen ${total.calla} en que la resta se aparta más de un 10 % y ${total.minimo} de un suceso con fecha mínima; la que más se aparta de la exacta, ${total.peor.toFixed(2)} de su última cifra (${total.donde}) y un ${(100 * total.peorRel).toFixed(1)} %`;
}

/* ---------- 8. datos: notas, recorrido y lo demás ---------- */
if (!same(VISTAS, ['luz', 'espejo', 'punto'])) fail('las salas deben ser luz, espejo y punto');
if (!igualQue(INICIAL, { lugar: 'fornax', cosa: 'cosa', justo: true, d: Math.log10(39) })) fail('la escena de partida ya no es la que cuentan las NOTAS');
for (const o of NOTAS) if (!CERTEZAS.includes(o.z)) fail('la nota', o.id, 'tiene un nivel de certeza desconocido');
if (new Set(NOTAS.map(o => o.id)).size !== NOTAS.length || new Set(RECORRIDO.map(p => p.id)).size !== RECORRIDO.length) fail('hay una nota o una parada repetida');
for (const p of RECORRIDO) {
  if (!VISTAS.includes(p.vista) || !(p.lugar in CAS)) fail('la parada', p.id, 'no tiene sala o lugar');
  if (p.vista === 'espejo' ? !(p.cosa in TAM && typeof p.justo === 'boolean' && (p.justo || p.d != null)) : (p.cosa != null || p.justo != null || p.d != null)) fail('la parada', p.id, 'lleva lo de la sala 2 sin ser de ella, o le falta');
  if (p.d != null && Math.abs(MIRADA.enCasilla(MIRADA.casilla(p.d, ESPEJOS), ESPEJOS) - p.d) > ESPEJOS.paso / 2 + 1e-9) fail('el espejo de la parada', p.id, 'no cabe en la regla');
}
{ const orden = RECORRIDO.map(p => VISTAS.indexOf(p.vista)); if (orden.some((v, i) => i && v < orden[i - 1]) || new Set(orden).size !== VISTAS.length || RECORRIDO[0].vista !== VISTAS[0]) fail('el recorrido debe pasar por las tres salas, en su orden');
  const h = RECORRIDO.find(p => p.id === 'hubble'); if (!h || MIRADA.casilla(h.d, ESPEJOS) !== hubble.i) fail('la parada «hubble» debe caer en la casilla del espejo del Hubble'); }

/* ---------- 9. plantilla y lógica ---------- */
for (const m of ['CSS', 'BASE', 'TEXTOS', 'COSMOS', 'TIEMPO', 'GEO', 'PARTES', 'MAT', 'DATA', 'APP', 'NOTAS', 'CABECERA', 'IDIOMA']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
{ const orden = ['BASE', 'TEXTOS', 'COSMOS', 'TIEMPO', 'GEO', 'PARTES', 'MAT', 'DATA', 'APP'].map(m => tpl.indexOf('{{' + m + '}}')); if (orden.some((v, i) => i && v < orden[i - 1])) fail('la plantilla debe cargar BASE, TEXTOS, COSMOS, TIEMPO, GEO, PARTES, MAT, DATA y APP en ese orden'); }
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"')) fail('la plantilla debe tener la pestaña de la sala', v);
for (const id of ['tiempo', 'escalas', 'gemelos']) if (!tpl.includes('{{EXPO:' + id + '}}') || !new RegExp("vecinas: \\[[^\\]]*'" + id + "'").test(read('mirada-build.js'))) fail('la plantilla y mirada-build.js deben enlazar con la exposición', id);
const ES = loadTexts(path.join(here, 'mirada-textos.es.js'));
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* Las claves que pide la lógica. Casi todas van escritas enteras; tres familias se componen: el veredicto de una señal
   («cv.si», «cv.si.c»), la escena de cada sala y el nombre de un botón que no tiene adónde ir. Toda cadena de la lógica con
   forma de clave tiene que existir */
const limpia = sinComentarios(app), literales = [...new Set([...limpia.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map(m => m[1]))];
const VEREDICTOS = ['si', 'debil', 'aun', 'lejos'], ESPACIOS = ['cv', 'lec', 'niv', 'mas', 'que', 'para', 'm', 'u', 'cosa', 'fuera', 'escena', 'ayuda', 'recorrido', 'sala'];
const uiApp = new Set(literales.filter(s => Object.prototype.hasOwnProperty.call(ES.ui, s)));
if (!/T\.ui\['cv\.' \+ v\]/.test(app) || !/T\.ui\['cv\.' \+ v \+ '\.c'\]/.test(app) || !/T\.ui\['escena\.' \+ v\]/.test(app)) fail('mirada-app.js ya no compone las claves de los veredictos y de las escenas como esta comprobación espera');
for (const v of VEREDICTOS) { uiApp.add('cv.' + v); uiApp.add('cv.' + v + '.c'); }
for (const v of VISTAS) uiApp.add('escena.' + v);
for (const s of literales) if (new RegExp('^(' + ESPACIOS.join('|') + ')(\\.[a-z0-9]+)+$').test(s) && !Object.prototype.hasOwnProperty.call(ES.ui, s)) fail('mirada-app.js pide el texto «' + s + '», que no existe');
for (const m of limpia.matchAll(/T\.ui\[([^'\]][^\]]*)\]/g)) if (!/^(hay \? si : no|A\.sin \?|d === 'si' \?|A\.modelo \? 'niv\.calc\.mod(\.b)?' : 'niv\.calc(\.b)?'$)/.test(m[1])) fail('mirada-app.js pide un texto con una clave calculada que esta comprobación no sigue:', m[0]);
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
for (const [nombre, src] of [['mirada-app.js', app], ['mirada-mat.js', read('mirada-mat.js')], ['mirada-data.js', read('mirada-data.js')], ['mirada-partes.js', read('mirada-partes.js').replace(/throw new Error\([^\n]*/g, '')]]) {
  if (/[áéíóúñ¿¡]/i.test(sinComentarios(src))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en mirada-textos.<idioma>.js)');
}
/* Ningún texto a la vista en la plantilla: quitados los comentarios, las etiquetas y los marcadores, no quedan más letras que
   los nombres de las teclas (<kbd>) y los números de las pestañas, que son los mismos en todos los idiomas */
for (const m of tpl.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<kbd>[^<]*<\/kbd>/g, '').replace(/\{\{[^{}]*\}\}/g, '').matchAll(/>([^<]*)</g)) if (/\p{L}/u.test(m[1])) fail('la plantilla lleva texto fuera de los marcadores:', m[1].trim());
for (const m of tpl.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) if (!/\{\{t:[^{}]+\}\}/.test(m[2]) && !/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1])) fail('la plantilla tiene un botón sin letras y sin nombre (aria-label):', m[0].slice(0, 80));
for (const m of tpl.matchAll(/<input\b([^>]*)>/g)) if (!/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1])) fail('la plantilla tiene un mando sin nombre:', m[0].slice(0, 80));
for (const m of tpl.matchAll(/<dialog\b([^>]*)>/g)) if (!/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1])) fail('la plantilla tiene una ventana sin nombre (aria-label):', m[0].slice(0, 80));
/* Ni en la lógica: ninguna cadena suya lleva dos palabras seguidas (lo que no es texto, sino una lista de tipografías, un
   selector o HTML con sus marcas, se reconoce por lo que es), ni un «%», un «°» o una coma decimal, que son cosa del formato
   de números (base-fmt.js) y de los textos */
{ const cadenas = [...limpia.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)].map(m => m[1] ?? m[2] ?? m[3]);
  if (cadenas.length < 200) fail('la comprobación ya no encuentra las cadenas de mirada-app.js:', cadenas.length);
  for (const c of cadenas) {
    const sola = c.replace(/\$\{[^}]*\}/g, '').replace(/<[^>]*>/g, ''), tecnica = c === 'use strict' || /sans-serif/.test(c) || /^[#.][\w-]/.test(c) || /^dialog/.test(c);
    if (!tecnica && /\p{L}{2,} \p{L}{2,}/u.test(sola)) fail('mirada-app.js lleva un texto a la vista, que va en mirada-textos.<idioma>.js:', c);
    if (/%|°|\d,\d/.test(c.replace(/rgba?\([^)]*\)/g, ''))) fail('mirada-app.js escribe una unidad o un decimal a mano, que es cosa de base-fmt.js:', c);
  } }
/* cualquier selector por id que escriba la lógica tiene que existir en la plantilla. La cifra que hay junto a un mando es un
   <output>, que se anuncia sola detrás de la del propio mando: va oculta a la voz */
{ const ids = [...new Set([...app.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))].filter(id => !/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(id)), salidas = [...tpl.matchAll(/<output [^>]*>/g)].map(m => m[0]), mandos = [...tpl.matchAll(/<input type="range"[^>]*>/g)].map(m => m[0]);
  if (ids.length < 25) fail('la comprobación ya no encuentra los ids que busca mirada-app.js:', ids.length);
  for (const id of ids) if (!/-$/.test(id) && !tpl.includes('id="' + id + '"')) fail('mirada-app.js busca #' + id + ' y la plantilla no lo tiene');
  if (salidas.length !== 2 || salidas.some(s => !/ aria-hidden="true"/.test(s))) fail('la cifra de cada mando debe llevar aria-hidden="true"');
  if (mandos.length !== 2) fail('la plantilla debe tener los dos mandos deslizantes:', mandos.length);
  if (!/\.sr\{[^}]*white-space:nowrap/.test(css + read('../base/base-controles.css'))) fail('lo que va oculto a la vista (.sr) debe llevar white-space:nowrap'); }
/* la memoria, siempre dentro de try/catch; y un peso de letra que solo usa el dibujo llega cuando ya está pintado: hay que
   medir y pintar otra vez */
{ const usos = (app.match(/localStorage\./g) || []).length, guardados = (app.match(/try\s*\{[^{}]*localStorage\./g) || []).length;
  if (usos < 2 || usos !== guardados) fail('mirada-app.js debe usar localStorage dentro de try/catch, para leer y para guardar:', usos, guardados);
  if (!/document\.fonts\.ready\.then\(\(\) => \{ measure\(\); \}\)/.test(app) || !/document\.fonts\.addEventListener\('loadingdone', \(\) => \{ measure\(\); \}\)/.test(app)) fail('mirada-app.js debe volver a pintar cuando llega una tipografía'); }
/* Los signos que no trae ninguna de las dos tipografías no se escriben, ni en el lienzo ni en un texto. Mirado en sus archivos
   el 28 de diciembre de 2026: a las dos les faltan «→», «≈», «″» y los subíndices. «±» y «µ» los trae Syne y no Instrument
   Sans: esta exposición los usa (el margen de cada distancia, y el micrómetro que escribe base-fmt.js) y ahí el navegador los
   pinta con la letra del sistema, como en las otras cinco exposiciones que escriben «±». El azar no entra en esta página */
const SIN_LETRA = /[→←≈″′₀-₉½]/;
/* el inglés de la casa es el británico: las palabras de estos textos que se escriben distinto en el americano (un sabotaje con «color» pasó limpio) */
const AMERICANO = /\b(colors?|colored|centers?|centered|(kilo|centi|milli|nano)?meters?|gray|favor(s|ite|ed)?|neighbors?|neighboring|travel(ed|ing|er)s?|model(ed|ing)|label(ed|ing)|analyze[ds]?|fibers?|defense|sulfur|aluminum|skeptic(al|s)?|catalog(s|ed)?)\b/i;
if (SIN_LETRA.test(limpia)) fail('mirada-app.js escribe un signo que no trae ninguna de las dos tipografías');
if (/Math\.random/.test(app)) fail('mirada-app.js no debe tirar dados');
/* el lienzo se borra una vez por fotograma, al empezar a dibujarlo, y solo ahí */
if ((limpia.match(/ctx\.clearRect\(/g) || []).length !== 1 || !/function draw\(\) \{\s*ctx\.clearRect\(0, 0, S\.W, S\.H\)/.test(app)) fail('el lienzo debe borrarse una sola vez por fotograma, al principio de draw()');
/* un imán solo al arrastrar: las flechas y el mando deslizante avanzan siempre un paso */
{ const conIman = app.split('\n').filter(l => /poner[XD]\([^;\n]*, true\)/.test(l));
  if (conIman.length < 4 || conIman.some(l => /Arrow|addEventListener\('(input|click|keydown)'/.test(l)) || !/rX\.addEventListener\('input', \(\) => ponerX\(\+rX\.value\)\)/.test(app) || !/rD\.addEventListener\('input', \(\) => ponerD\(\+rD\.value\)\)/.test(app)) fail('el imán de los lugares es para el arrastre, no para el mando ni para las flechas'); }
/* la lectura tiene el alto fijo en todas las disposiciones: si no, mover un mando cambiaría el tamaño del dibujo */
for (const regla of ['.lectura', '.ap1 .lectura', '.ap2 .lectura', '.ap3 .lectura', '.low .lectura']) {
  const cuerpo = css.split('\n').map(l => l.trim()).filter(l => l.startsWith(regla + '{')).map(l => l.slice(regla.length));
  if (!cuerpo.length || cuerpo.some(c => !/[{;]height:\d+(\.\d+)?(px|em)/.test(c))) fail('mirada-styles.css: la regla', regla, 'debe dar a la lectura un alto fijo');
}
/* la cuenta del espejo no se da cuando el espejo es más ancho que la distancia, y una cifra de fotones no se escribe «1 fotones» */
/* El estirón del universo entra en todas las cuentas del espejo, y solo donde manda el modelo: en un lugar, su z (o ninguno,
   si la distancia está medida); en la regla, el que da el modelo para esa distancia; y donde aún no hay Tierra, el del último
   sitio donde la hay. */
{ const f = (/\nfunction espejo\(A\) \{[\s\S]*?\n\}/.exec(app) || [''])[0];
  if (!/A\.z = p \? p\.g\.z \|\| 0 : K\.zDeD\(A\.d\);/.test(app)) fail('mirada-app.js ya no toma el estirón del universo de donde esta comprobación espera (A.z)');
  if (!/const q = A\.sin \? SIN : A, dm = q\.d \* AL, z = q\.z,/.test(f)) fail('mirada-app.js: espejo(A) ya no hace la cuenta con la distancia y el estirón del sitio (o, sin Tierra, del último donde la hay)');
  const sinZ = [...f.matchAll(/MIRADA\.(espejo|separa|llegan)\(([^()]*)\)/g)].filter(m => !/, z$/.test(m[2]));
  if (!f || sinZ.length || (f.match(/MIRADA\.(espejo|separa|llegan)\(/g) || []).length !== 5) fail('mirada-app.js: en espejo(A), alguna cuenta no descuenta el estirón del universo:', sinZ.map(m => m[0]).join(' '));
  /* una cifra de fotones va con su nivel o no va, y lo que hereda de la distancia la cifra del espejo se escribe con ella */
  if (/escribe\(T\.ui\['cv\.estimado'\]/.test(app) || (app.match(/\[T\.ui\['cv\.estimado'\]\]\)/g) || []).length !== 2) fail('mirada-app.js: el rótulo «orden de magnitud» debe escribirse con la cifra de fotones (par), no aparte');
  if (!/J = conD\(E\.es \? E\.Dm : E\.r, A\)/.test(app) || (app.match(/J = conD\(E\.es \? E\.Dm : E\.r, A\)/g) || []).length !== 2) fail('mirada-app.js: el dibujo y la lectura de la sala 2 deben pedir a conD() lo que la cifra hereda de la distancia');
}
if (!/vale: Dm <= dm/.test(app) || !/E\.fot >= 1\.5/.test(app)) fail('mirada-app.js debe callar la cuenta del espejo cuando es más ancho que la distancia, y contar fotones solo de 1,5 por segundo para arriba');

/* Lo que abarca la ventana de la sala 2 es una cuenta de la escena, y no algo que deje el dibujo al pasar: lo dicen el
   rótulo del dibujo («ventana de 50 m») y el texto de quien no lo ve («La ventana abarca 50 m.»), que se escribe antes de
   pintar. Tomado del dibujo, ese texto decía la ventana de la escena anterior, y «1 m» al abrir la página (revisión de
   Muse del 29-12-2026). Aquí se ejecutan, sin dibujo, las funciones que lo calculan y lo escriben, y se compara con la
   cuenta hecha a mano: lo que se mira con algo de aire alrededor (1,5 veces la Tierra; 2,2 veces lo demás) o, si el espejo
   lo emborrona más, cinco veces lo que separa. Desde Próxima, que no cambia con el día: con «El justo», el espejo separa
   10 m, o el diámetro de la Tierra, y la ventana son 50 m, o cinco Tierras; con un espejo de mil millones de kilómetros,
   que separa unos centímetros, manda lo que se mira. Y se pasa de una escena a otra y se vuelve: cada una dice la suya. */
let vistoVentana = 0, vistoLeyenda = '';
{
  const SALA2 = '\nconst D = {};\n' + ['aqui', 'espejo', 'soloDibujo'].map(funcion).join('\n');
  for (const lang of fs.readdirSync(here).map(f => (f.match(/^mirada-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean)) {
    let X; try { X = pagina(lang, AHORA, ENLACE + SALA2, ', S, D, aqui, espejo, soloDibujo'); } catch (e) { fail('la ventana de la sala 2 no se puede calcular sin dibujo (' + lang + '):', e.message); continue; }
    const grande = MIRADA.casilla(12, ESPEJOS), rGrande = MIRADA.separa(10 ** MIRADA.enCasilla(grande, ESPEJOS), DP, LUZ.onda);
    const [antes, despues] = llano(X.T.f.masVentana('§')).split('§'), mira = (cosa, justo, d) => { Object.assign(X.S, { vista: 'espejo', i: CAS.proxima, cosa, justo }); if (d != null) X.S.d = d; X.D.A = X.aqui(); X.D.E = X.espejo(X.D.A); return { E: X.D.E, dice: X.soloDibujo().map(llano) }; };
    const CASOS = [['cosa', true, null, 5 * LUZ.detalle, 50], ['tierra', true, null, 5 * TIERRA, 63710e3], ['cosa', false, grande, 2.2 * TAM.cosa, 26.4], ['tierra', false, grande, 1.5 * TIERRA, 19113e3], ['cosa', true, null, 50, 50]];
    if (!(5 * rGrande < TAM.cosa)) fail('la comprobación de la ventana necesita un espejo que separe mucho menos que lo que se mira, y el de la casilla', grande, 'separa', rGrande, 'm');
    for (const [cosa, justo, d, cuenta, tecleado] of CASOS) {
      const r = mira(cosa, justo, d), debe = llano(X.prose(X.T.f.masVentana(X.tam(tecleado)))), aqui = `desde Próxima, mirando ${cosa === 'tierra' ? 'la Tierra' : 'algo de 12 m'} con ${justo ? '«El justo»' : 'un espejo de mil millones de km'} (${lang})`;
      if (!rel(cuenta, tecleado, 1e-3) || !rel(r.E.campo, tecleado, 1e-3)) fail('la ventana de la sala 2,', aqui + ', debería abarcar', tecleado, 'm y abarca', r.E.campo);
      if (!r.E.vale || !r.dice.includes(debe) || r.dice.filter(q => q.startsWith(antes) && q.endsWith(despues)).length !== 1) fail('el texto de quien no ve el dibujo,', aqui + ', debería decir «' + debe + '» y dice:', r.dice.join(' '));
      vistoVentana++;
    }
    if (lang === 'es' && !mira('cosa', true).dice.includes('La ventana abarca 50 m.')) fail('desde Próxima, con «El justo» y algo de 12 m, el texto de quien no ve el dibujo debería decir «La ventana abarca 50 m.»');
  }
  /* y el dibujo escribe esa misma cuenta: ni la rehace ni se la guarda para después */
  if (!/const campo = E\.campo,/.test(funcion('ventana')) || !/escribe\(T\.f\.cvVentana\(tam\(E\.campo\)\)/.test(funcion('dibEspejo')) || !/pxObj = E\.obj \/ E\.campo \* dv/.test(funcion('dibEspejo')) || !/T\.f\.masVentana\(tam\(D\.E\.campo\)\)/.test(funcion('soloDibujo')))
    fail('mirada-app.js: la ventana de la sala 2 (su dibujo, su rótulo y el texto de quien no la ve) debe leer lo que abarca de la cuenta de la escena (E.campo)');
}

/* La leyenda de la sala 3 (qué dice cada trazo de una barra) pide un renglón más al pie, y solo lo tiene si a las filas no
   les cuesta nada que se vea: siguen con el nombre donde estaba (al lado o encima) y, donde lo llevaban, con su veredicto
   escrito (al lado, desde 28 px de fila). Se ejecuta disponer() sin documento, con una leyenda de 300 px de ancho, en todos
   los altos del hueco de 60 a 1 200 px y en anchos a los dos lados de los 620 px en que el nombre pasa al lado, y se
   compara con la disposición sin leyenda, tecleada aquí: con leyenda, las filas están puestas igual y todo cabe en el
   hueco; sin ella, la disposición es la de siempre, y no falta donde no costaría nada. */
{
  let X; try { X = pagina('es', AHORA, '\nconst G = {}, L = {};' + linea('TRAZOS') + '\nconst leyenda = w => w >= 300 ? { ts: [], ws: [], total: 300 } : null;\n' + funcion('disponer'), ', G, L, disponer'); } catch (e) { fail('la disposición de la sala 3 no se puede ejecutar sin documento:', e.message); }
  const n = SEN.length, corta = (v, a, b) => Math.min(b, Math.max(a, v)), filas = (w, h, pie) => { const alto = corta((h - 50 - pie) / n, 13, 46), lado = w >= 620 || alto < 27; return { alto, lado, dos: !lado || alto >= 28 }; };
  let con = 0, sin = 0;
  if (X) for (const w of [280, 296, 366, 607, 619, 620, 700, 1256]) for (let h = 60; h <= 1200; h++) {
    Object.assign(X.G, { xL: 12, xR: 12 + w, top: 100, bot: 100 + h }); X.disponer();
    const o = X.L.punto, pie0 = h >= 200 ? 30 : 16, f0 = filas(w, h, pie0), f1 = filas(w, h, pie0 + 16), aqui = `con un hueco de ${w} × ${h} px`;
    if (o.ley) {
      con++;
      if (pie0 < 30 || o.pie !== pie0 + 16 || !rel(o.alto, f1.alto, 1e-12) || o.lado !== f0.lado || (!o.lado || o.alto >= 28) !== f0.dos) fail('sala 3,', aqui + ': la leyenda cambia cómo están puestas las filas (el nombre, de sitio, o se quedan sin veredicto)');
      if (o.y0 + o.alto * n + o.pie > 100 + h + 1e-9 || o.y0 < 150 - 1e-9) fail('sala 3,', aqui + ': con la leyenda, las filas y el pie no caben en el hueco');
    } else {
      sin++;
      if (o.pie !== pie0 || !rel(o.alto, f0.alto, 1e-12) || o.lado !== f0.lado) fail('sala 3,', aqui + ': sin leyenda, la disposición no es la de siempre');
      if (pie0 >= 30 && w - 4 >= 300 && f1.lado === f0.lado && f1.dos === f0.dos) fail('sala 3,', aqui + ': falta la leyenda, y no les costaría nada a las filas');
    }
  }
  if (X && (!con || !sin)) fail('sala 3: la comprobación de la leyenda no ha visto disposiciones con ella y sin ella:', con, sin);
  vistoLeyenda = `${con + sin} disposiciones de la sala 3, ${con} con la leyenda y ${sin} sin ella`;
  /* la leyenda lleva las palabras de los veredictos, en su orden, y cada muestra se pinta como su trazo: lleno, tenue y de trazos */
  if (!/const TRAZOS = \['si', 'debil', 'aun'\]/.test(app) || !/TRAZOS\.map\(v => T\.ui\['cv\.' \+ v \+ c\]\)/.test(funcion('leyenda')) || !/ctx\.globalAlpha = v === 'si' \? \.9 : \.3;/.test(funcion('muestra')) || !/if \(v === 'aun'\) \{[^}]*setLineDash\(\[3, 2\.5\]\)/.test(funcion('muestra')))
    fail('mirada-app.js: la leyenda de la sala 3 ya no lleva los tres veredictos en su orden, o sus muestras no se pintan como los trazos de las barras');
  { const d = funcion('dibPunto');
    if (!/lleno = xF === null \? xA : Math\.min\(xA, xF\)/.test(d) || !/ctx\.globalAlpha = \.9; ctx\.beginPath\(\); ctx\.roundRect\(x0, yc - bh \/ 2, Math\.max\(2, lleno - x0\)/.test(d) || !/ctx\.globalAlpha = \.3; ctx\.fillRect\(xA,/.test(d) || !/if \(xF !== null && xA > xF\) \{[^}]*setLineDash\(\[3, 2\.5\]\); ctx\.strokeRect\(xF \+ \.5,/.test(d))
      fail('mirada-app.js: las barras de la sala 3 ya no se pintan llenas hasta donde la señal ha llegado y se notaría, tenues desde su alcance y de trazos de donde va a donde se notaría: la leyenda dice eso'); }
}

/* ---------- 10. enlaces ---------- */
/* Lo que abre un enlace y la dirección que queda después, con las funciones de la lógica y sin navegador. El lugar, por su
   nombre; fuera de un lugar, la casilla de la regla; lo que se sale, al extremo; lo que no es un número, un lugar que no
   existe y lo de otra sala no cuentan, y una sala que no existe no abre nada. La dirección dice lo que se ve: la casilla de
   un lugar se escribe con su nombre, y la escena de partida, con nada. En la memoria van las tres salas. En la sala 1, en
   vez de la distancia puede ir un suceso de «Hace cuánto», el de la luz que se sigue (así enlaza aquella su ficha): la regla
   va a la casilla por donde anda hoy esa luz, manda sobre un lugar o una casilla que vengan con él, no vale el de un suceso
   que esta exposición no enseña ni en otra sala, y fuera de la sala 1 la dirección dice la casilla */
{ const enlace = bloque('enlace'), { S, estado, leer, aplicar } = P;
  if (!/const o = Object\.create\(null\)/.test(enlace) || /=\s*\{\s*\}/.test(enlace) || !/in CAS/.test(enlace) || !/in TAM/.test(enlace) || !/in SUCD/.test(enlace)) fail('el bloque del enlace debe leer la dirección en un mapa sin prototipo y validar contra mapas sin prototipo');
  if (!/const EN = Object\.create\(null\), CAS = Object\.create\(null\), DE = Object\.create\(null\)/.test(app) || !/const TAM = Object\.create\(null\)/.test(app) || !/const SUCD = Object\.create\(null\)/.test(app)) fail('los catálogos contra los que se valida un enlace (CAS, EN, TAM, SUCD) deben ser mapas sin prototipo');
  const abre = (h, todo, dice = todo) => { const o = leer(h); if (!o) return null; aplicar(o, todo); return estado(dice); };
  const cas = id => MIRADA.enCasilla(CAS[id], REGLA).toFixed(2);
  const IGUALES = ['luz', 'espejo', 'punto', 'luz&lugar=luna', 'luz&lugar=borde', 'luz&lugar=proxima', 'luz&x=0.50', 'luz&x=-7.70', 'luz&x=3.30', 'espejo&lugar=proxima&cosa=tierra', 'espejo&lugar=proxima&cosa=tierra&d=0.38', 'espejo&d=19.00', 'espejo&d=-2.00',
    'espejo&x=1.00&d=3.00', 'espejo&cosa=tierra', 'punto&lugar=trappist', 'punto&x=2.00', 'luz&suceso=luna69', 'luz&suceso=circon', 'luz&suceso=' + SUCESOS_CLAVE.sol, 'luz&suceso=' + SUCESOS_CLAVE.dinosaurios[1]];
  const xDe = id => (EN[SUCD[id].i] ? 'lugar=' + EN[SUCD[id].i] : 'x=' + MIRADA.enCasilla(SUCD[id].i, REGLA).toFixed(2)), ANTES = TODOS.filter(id => !SUCD[id]);
  if (EN[SUCD.luna69.i] || !ANTES.length) fail('la comprobación del enlace de un suceso contaba con que la luz de la llegada a la Luna no cae en la casilla de un lugar, y con que «Hace cuánto» tiene sucesos anteriores al sistema solar');
  const CAMBIAN = { 'luz&lugar=fornax': 'luz', 'luz&lugar=nada': 'luz', 'luz&lugar=constructor': 'luz', 'luz&lugar=__proto__': 'luz', 'luz&lugar=': 'luz', 'luz&lugar': 'luz', 'luz&x=0.5': 'luz&x=0.50', 'luz&x=0.507': 'luz&x=0.50', 'luz&x=0.511': 'luz&x=0.52',
    'luz&x=99': 'luz&lugar=borde', 'luz&x=999999999': 'luz&lugar=borde', 'luz&x=-99': 'luz&x=-7.70', 'luz&x=lejos': 'luz', 'luz&x=': 'luz', 'luz&x': 'luz', 'luz&x=1e3': 'luz', 'luz&x=NaN': 'luz', 'luz&x=-1e999': 'luz', 'luz&x=constructor': 'luz',
    ['luz&x=' + cas('fornax')]: 'luz', ['luz&x=' + cas('proxima')]: 'luz&lugar=proxima', ['punto&x=' + cas('trappist')]: 'punto&lugar=trappist', 'luz&cosa=tierra': 'luz', 'luz&d=3.00': 'luz', 'punto&cosa=tierra&d=3.00': 'punto', 'luz&lugar=luna&d=3.00': 'luz&lugar=luna',
    'espejo&cosa=cosa': 'espejo', 'espejo&cosa=nada': 'espejo', 'espejo&cosa=constructor': 'espejo', 'espejo&d=0.381': 'espejo&d=0.38', 'espejo&d=99': 'espejo&d=19.00', 'espejo&d=-9': 'espejo&d=-2.00', 'espejo&d=grande': 'espejo', 'espejo&d=': 'espejo',
    'luz&lugar=proxima&x=3.30': 'luz&lugar=proxima', 'luz&x=3.30&lugar=nada': 'luz&x=3.30', 'luz&lugar=luna&lugar=sol': 'luz&lugar=sol', 'espejo&d=0.38&cosa=tierra&lugar=proxima': 'espejo&lugar=proxima&cosa=tierra&d=0.38', 'luz&__proto__=1&constructor=2': 'luz',
    'luz&suceso=nada': 'luz', 'luz&suceso=constructor': 'luz', 'luz&suceso=__proto__': 'luz', 'luz&suceso=toString': 'luz', 'luz&suceso=': 'luz', 'luz&suceso': 'luz', 'luz&suceso=Luna69': 'luz', ['luz&suceso=' + ANTES[0]]: 'luz',
    'luz&suceso=luna69&lugar=sirio': 'luz&suceso=luna69', 'luz&lugar=sirio&suceso=luna69': 'luz&suceso=luna69', 'luz&suceso=luna69&x=3.30': 'luz&suceso=luna69', 'luz&suceso=nada&lugar=sirio': 'luz&lugar=sirio', 'luz&suceso=nada&x=3.30': 'luz&x=3.30',
    'luz&suceso=luna69&suceso=circon': 'luz&suceso=circon', 'luz&suceso=luna69&cosa=tierra&d=3.00': 'luz&suceso=luna69',
    'espejo&suceso=luna69': 'espejo', 'punto&suceso=luna69': 'punto', 'espejo&suceso=luna69&lugar=sirio': 'espejo&lugar=sirio', 'punto&suceso=luna69&x=3.30': 'punto&x=3.30' };
  for (const [h, da] of IGUALES.map(h => [h, h]).concat(Object.entries(CAMBIAN))) if (abre(h) !== da) fail('el enlace #' + h, 'deja la dirección en', abre(h), 'y debería dejarla en', da);
  for (const h of ['', 'xyz-invalido', 'constructor', '__proto__', 'toString', '&lugar=luna', 'Luz', 'mirada']) if (abre(h) !== null) fail('el enlace #' + h, 'abre algo y no es de ninguna sala');
  for (const h of ['luz&lugar=luna&cosa=tierra&d=0.38', 'punto&cosa=tierra', 'espejo&x=1.00&cosa=tierra&d=3.00', 'luz&d=1.60', 'luz&suceso=luna69&cosa=tierra&d=0.38', 'espejo&suceso=luna69&cosa=tierra', 'punto&suceso=circon']) if (abre(h, true) !== h) fail('en la memoria no caben las tres salas:', h, 'vuelve como', abre(h, true));
  /* el suceso que se sigue es de la sala 1: en las otras dos la dirección dice la casilla por donde va su luz, y al volver a la 1 se sigue siguiendo */
  for (const [h, da] of [['espejo&suceso=luna69&cosa=tierra', 'espejo&' + xDe('luna69') + '&cosa=tierra'], ['punto&suceso=circon', 'punto&' + xDe('circon')], ['luz&suceso=luna69&cosa=tierra&d=0.38', 'luz&suceso=luna69']]) if (abre(h, true, false) !== da) fail('la dirección de', h, 'debería ser', da, 'y es', abre(h, true, false));
  /* cada suceso que la exposición enseña tiene su enlace, que deja la regla en la casilla de su luz y vuelve a sí mismo; con la regla en otra casilla ya no se sigue */
  for (const e of SUC) {
    const h = 'luz&suceso=' + e.id, v = abre(h);
    if (v !== h || S.suc !== e.id || S.i !== e.i || e.i !== Math.min(TOPE, MIRADA.casilla(e.lx, REGLA))) { fail('el enlace #' + h, 'no deja la regla en la casilla de la luz de ese suceso, o no vuelve a sí mismo:', v, S.i, e.i); break; }
    S.vista = 'punto'; if (estado() !== 'punto' + (EN[e.i] === INICIAL.lugar ? '' : '&' + xDe(e.id)) || estado(true) !== 'punto&suceso=' + e.id) { fail('con el suceso', e.id, 'seguido, la dirección de otra sala debería decir la casilla, y la memoria, el suceso:', estado(), estado(true)); break; }
  }
  abre('luz&suceso=luna69'); abre('luz&x=3.30'); if (S.suc !== null || estado(true).includes('suceso')) fail('un enlace sin suceso debe dejar de seguir el que se seguía');
  abre('luz&suceso=luna69'); abre('espejo'); if (S.suc !== null) fail('un enlace a otra sala debe dejar de seguir el suceso que se seguía');
  /* lo de la sala 2 no se queda esperando si llega por otra, ni sale en la dirección de otra */
  for (const [h, da] of [['luz&cosa=tierra&d=3.00', 'luz'], ['punto&lugar=sirio&cosa=tierra', 'punto&lugar=sirio']]) if (abre(h, false, true) !== da) fail('el enlace #' + h, 'cambia la sala 2 sin que se vea:', abre(h, false, true));
  for (const [h, da] of [['luz&lugar=luna&cosa=tierra&d=0.38', 'luz&lugar=luna'], ['punto&cosa=tierra', 'punto']]) if (abre(h, true, false) !== da) fail('la dirección lleva lo de otra sala:', abre(h, true, false));
  /* cada casilla de cada mando tiene su enlace, que vuelve a ella; la de un lugar, con su nombre */
  for (let i = 0; i <= TOPE; i++) { abre('luz'); S.i = i; const h = estado(), v = abre(h); if (S.i !== i || v !== h || (EN[i] ? !(EN[i] === INICIAL.lugar ? h === 'luz' : h === 'luz&lugar=' + EN[i]) : !/^luz&x=-?\d+\.\d\d$/.test(h))) { fail('la casilla', i, 'de la regla no vuelve a sí misma por su enlace:', h, v); break; } }
  for (let i = 0; i <= NESPEJOS; i++) { abre('espejo'); S.justo = false; S.d = i; const h = estado(), v = abre(h); if (S.d !== i || S.justo || v !== h || !/^espejo&d=-?\d+\.\d\d$/.test(h)) { fail('la casilla', i, 'de la regla de espejos no vuelve a sí misma por su enlace:', h, v); break; } }
  /* y las paradas del recorrido son escenas que el enlace sabe decir */
  for (const p of RECORRIDO) {
    const h = p.vista + (p.lugar !== INICIAL.lugar ? '&lugar=' + p.lugar : '') + (p.vista === 'espejo' && p.cosa !== INICIAL.cosa ? '&cosa=' + p.cosa : '') + (p.vista === 'espejo' && !p.justo ? '&d=' + MIRADA.enCasilla(MIRADA.casilla(p.d, ESPEJOS), ESPEJOS).toFixed(2) : '');
    if (abre(h) !== h) fail('la parada', p.id, 'no tiene un enlace que vuelva a ella:', h, abre(h));
  }
}
/* y las notas del sitio aceptan los enlaces que escribe mirada-app.js y ninguno que no valga */
{ const NOTASLIB = require('../notas/notas-lib.js'), EX = NOTASLIB.datos().EXPOS.mirada;
  if (!EX) fail('falta la entrada de la exposición en notas/notas-data.js (EXPOS.mirada)');
  else {
    const d = NOTASLIB.expo('mirada'), cas = id => MIRADA.enCasilla(CAS[id], REGLA).toFixed(2);
    for (const h of ['luz', 'espejo', 'punto', 'luz&lugar=luna', 'luz&lugar=borde', 'luz&x=0.50', 'luz&x=-7.70', 'espejo&lugar=proxima&cosa=tierra&d=0.38', 'espejo&d=19.00', 'espejo&x=1.00&d=3.00', 'punto&lugar=trappist', 'punto&x=2.00', ...SUC.map(e => 'luz&suceso=' + e.id)]) if (!EX.vale(d, h)) fail('notas-data.js rechaza un enlace que vale:', h);
    for (const h of ['luz&suceso=nada', 'luz&suceso=constructor', 'luz&suceso=__proto__', 'luz&suceso=', 'luz&suceso', 'luz&suceso=Luna69', 'luz&suceso=' + TODOS.find(id => !SUCD[id]), 'luz&suceso=luna69&lugar=sirio', 'luz&lugar=sirio&suceso=luna69', 'luz&suceso=luna69&x=0.50', 'luz&suceso=luna69&suceso=circon',
      'luz&suceso=luna69&cosa=tierra', 'espejo&suceso=luna69', 'punto&suceso=luna69', 'espejo&suceso=luna69&cosa=tierra']) if (EX.vale(d, h)) fail('notas-data.js acepta un enlace que no vale:', h);
    /* y quien enlaza un suceso lee de aquí cuáles valen: los que la página tiene, ni uno más ni uno menos, y en el orden de «Hace cuánto» */
    if (sucesos().join() !== hitos('es').lista.map(x => x.id).join() || [...sucesos()].sort().join() !== SUC.map(e => e.id).sort().join() || luzHoy('en') !== 'const LUZ_HOY = ' + JSON.stringify(sucesos()) + ';') fail('mirada-partes.js no da a «Hace cuánto» los mismos sucesos que la página sabe seguir');
    for (const h of ['', 'mirada', 'Luz', 'luz&lugar=fornax', 'luz&lugar=nada', 'luz&lugar=constructor', 'luz&lugar=', 'luz&x=0.5', 'luz&x=0.507', 'luz&x=99.00', 'luz&x=10.70', 'luz&x=' + cas('fornax'), 'luz&x=' + cas('proxima'), 'luz&x=1e3', 'luz&x=', 'luz&x', 'luz&lugar=luna&x=0.50', 'luz&cosa=tierra', 'luz&d=3.00', 'espejo&d=0.38&cosa=tierra', 'espejo&cosa=tierra&lugar=proxima',
      'punto&d=3.00', 'espejo&cosa=cosa', 'espejo&cosa=nada', 'espejo&d=0.381', 'espejo&d=19.02', 'espejo&d=-2.02', 'espejo&d=constructor', 'luz&lugar=luna&lugar=sol', 'luz&__proto__=1']) if (EX.vale(d, h)) fail('notas-data.js acepta un enlace que no vale:', h);
  }
}

/* ---------- 10 bis. seguir la luz de un suceso ---------- */
/* Con #luz&suceso=<id> la sala 1 sigue la luz de ese suceso hasta que se mueve la regla. Aquí, la lectura que arma la
   página (aqui, llegadas, rotulos y lecLuz, tal cual), suceso a suceso y en los dos idiomas:
   (a) nombra el suceso seguido justo detrás del titular y de sus dos años, una vez y solo una, aunque en su casilla haya
       otro de más preferencia, que sin seguirlo sería el nombrado; el titular no cambia, y lo demás que dice ya lo decía
       la escena sin seguirlo;
   (b) el nacimiento del sistema solar es el borde: su casilla cae del lado donde aún no ha llegado nada de la Tierra, y la
       frase que dice por dónde va esa luz es la de siempre;
   (c) la casilla de la luz de un suceso puede ser la de un lugar con el margen más estrecho que ella. Entonces esa luz puede
       no haber llegado aún al lugar o haber pasado ya entera, y la lectura lo dice con su frase, y con la misma espera que
       dice la escena sin seguirlo (la que el apartado 7 lee cifra a cifra). El día de esta comprobación no le pasa a ningún
       suceso: se buscan los días en que pasará, calculados de los datos (cerca, un año luz más lejos es un año después), y
       en cada uno se miran el antes (recién entrada la luz en la casilla y a medio camino), el durante y el después. */
{
  const SALA1 = linea('C_LUGAR') + linea('TINTA') + '\nlet breve = [];\nconst pares = [];\nconst D = {};' + linea('mayus') + linea('donde') + '\n' + ['aqui', 'distancias', 'llegadas', 'rotulos', 'lecLuz'].map(funcion).join('\n');
  const LANGS = fs.readdirSync(here).map(f => (f.match(/^mirada-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean), ANO = 365.25 * 864e5;
  const c = { seguidos: 0, dentro: 0, adelantado: 0, sin: 0, aun: 0, ya: 0, espera: 0, dias: 0, cortas: 0 }, malas = [];
  const mal = (...a) => { if (malas.length < 12) malas.push(a.join(' ')); bad++; };
  const abre = (lang, dia) => { try { return pagina(lang, dia, ENLACE + SALA1, ', S, D, pares, aqui, llegadas, rotulos, lecLuz'); } catch (e) { fail('seguir un suceso: la sala 1 no se puede ejecutar aquí (' + lang + '):', e.message); return null; } };
  const lee = (X, id, i) => { X.S.suc = id; X.S.i = i; const A = X.aqui(), R = X.rotulos(A), Q = X.llegadas(A); X.D.A = A; X.D.R = R; X.D.Q = Q; X.pares.length = 0; const lec = X.lecLuz(); return { A, R, Q, lec, pares: X.pares.map(q => q.slice()) }; };
  /* la escena con el suceso e seguido, contra la misma sin seguirlo; lado: lo que se espera, si se sabe */
  const mira = (X, e, que, lado) => {
    const TX = X.T, con = lee(X, e.id, e.i), sin = lee(X, null, e.i), { A, Q, R } = con, f = R.F, lec = con.lec;
    c.seguidos++;
    if (Q.k !== e || sin.Q.k !== null) return mal(que + ': la escena no sabe qué suceso se sigue');
    if (lado != null && Q.lado !== lado) return mal(que + ': su luz debería ' + (lado < 0 ? 'no haber llegado aún al lugar' : lado > 0 ? 'haber pasado ya entera por el lugar' : 'caer en el margen del lugar') + ' y la página dice', Q.lado);
    if (lec[0] !== sin.lec[0]) mal(que + ': seguir un suceso cambia el titular');
    if (sin.pares.length) mal(que + ': sin seguir ningún suceso, una frase trae versión corta');
    if (A.sin) {
      c.sin++; if (e.id !== SUCESOS_CLAVE.sol) mal(que + ': su casilla cae donde aún no ha llegado nada de la Tierra, y no es el nacimiento del sistema solar');
      if (!lec.includes(TX.f.luzSol(X.dist(X.SOL.d))) || lec.join('|') !== sin.lec.join('|')) mal(que + ': la lectura no dice por dónde va esa luz, o no es la de siempre');
      if (con.pares.length) mal(que + ': donde no ha llegado nada de la Tierra no hay frase suya que acortar');
      return;
    }
    const suya = lec[f.clase === 'med' && f.r ? 2 : 1], margen = !!A.p && A.p.dhi > A.p.dlo * 1.0001, cu = X.cuando(e); let debe, corta;
    if (!Q.lado) {
      c.dentro++; if (Q.dentro[0] !== e) mal(que + ': no va el primero de los que pasan por allí');
      debe = margen ? TX.f.luzDentro(e.n) : TX.f.luzPasa(e.n); corta = margen ? TX.f.luzDentroB(e.n) : TX.f.luzPasaB(e.n);
      if (sin.Q.dentro[0] !== e) { c.adelantado++; if (sin.lec.includes(debe)) mal(que + ': sin seguirlo ya se nombraba, y no era el primero'); }
      else if ([...lec].sort().join('|') !== [...sin.lec].sort().join('|')) mal(que + ': ya era el primero y seguirlo cambia lo que se dice');
    } else {
      if (!margen) mal(que + ': su luz cae fuera de una casilla que no es la de un lugar con margen');
      if (Q.lado > 0) { c.ya++; debe = TX.f.sucYa(e.n, cu); corta = TX.f.sucYaB(e.n, cu); if (!(e.dj > A.dhi)) mal(que + ': se dice que su luz ha pasado, y no ha pasado entera'); if (lec.includes(TX.f.luzYa(e.n, cu))) mal(que + ': se dice dos veces que su luz ha pasado'); }
      else {
        c.aun++; const falta = X.porLlegar(A, f.q, e); debe = falta ? TX.f.sucAun(e.n, cu, falta) : TX.f.sucAunNo(e.n, cu); corta = falta ? TX.f.sucAunB(e.n, cu, falta) : TX.f.sucAunNoB(e.n, cu);
        if (!(e.dv < A.dlo)) mal(que + ': se dice que su luz no ha llegado, y ha llegado');
        if (lec.includes(TX.f.luzAun(e.n, cu, falta)) || lec.includes(TX.f.luzAunNo(e.n, cu))) mal(que + ': se dice dos veces que su luz está por llegar');
        /* la espera es la que dice la escena sin seguirlo, si allí es el siguiente en llegar */
        if (sin.Q.aun === e) { if (sin.lec[sin.lec.length - 1] !== (falta ? TX.f.luzAun(e.n, cu, falta) : TX.f.luzAunNo(e.n, cu))) mal(que + ': la espera no es la que dice la escena sin seguirlo'); else if (falta) c.espera++; }
      }
    }
    if (suya !== debe) mal(que + ': tras el titular debería decir «' + llano(debe) + '» y dice «' + llano(suya || '') + '»');
    /* y trae su versión corta, para donde la larga no cabe: nombra el suceso, dice las mismas cifras, ninguna más, y es más corta */
    const lang = TX.lang, par = con.pares;
    if (par.length !== 1 || par[0][0] !== debe || par[0][1] !== corta) mal(que + ': lo del suceso seguido debería traer su versión corta, «' + llano(corta) + '», y trae', JSON.stringify(par).slice(0, 200));
    else {
      c.cortas++; const fl = figures(debe, lang).slice().sort().join(' '), fc = figures(corta, lang).slice().sort().join(' ');
      if (!corta.includes(e.n) || fl !== fc || !(corta.length < debe.length) || !/[^.]\.$/.test(corta)) mal(que + ': la versión corta no nombra el suceso, no dice las mismas cifras, no es más corta o no acaba en un punto: «' + llano(corta) + '» frente a «' + llano(debe) + '»');
    }
    if (lec.filter(x => x.includes(e.n)).length !== 1) mal(que + ': la lectura debe nombrar el suceso seguido una vez y solo una:', lec.map(llano).join(' '));
    if (!lec.every(x => x === debe || sin.lec.includes(x))) mal(que + ': al seguirlo la lectura dice algo más que no decía:', lec.filter(x => x !== debe && !sin.lec.includes(x)).map(llano).join(' '));
  };
  /* (a) y (b): todos, el día de la comprobación y otro, cinco años después */
  for (const lang of LANGS) for (const dia of [AHORA, Date.UTC(2031, 8, 9, 12)]) { const X = abre(lang, dia); if (!X) break; for (const e of X.SUC) mira(X, e, lang + ', ' + new Date(dia).toISOString().slice(0, 10) + ', ' + e.id); }
  if (c.sin !== 2 * LANGS.length || !c.adelantado) fail('seguir un suceso: se esperaba el nacimiento del sistema solar del lado sin Tierra, y algún suceso que no fuera el primero de su casilla:', JSON.stringify(c));
  /* (c) los días: un lugar cercano con la distancia medida, un suceso con fecha exacta cuya luz aún no ha entrado en su casilla */
  const h = REGLA.paso / 2, casos = [];
  for (const p of LUG) for (const e of SUC) {
    const cen = MIRADA.enCasilla(p.i, REGLA), lo = 10 ** (cen - h), hi = 10 ** (cen + h);
    if (!p.medida || p.otra || !(p.d < 2000) || e.dv - e.dj > .01 || !(e.d < lo) || lo - e.d > 60) continue;
    /* recién entrada en la casilla, que es cuando la espera aún se conoce con un 10 %, y a medio camino del margen */
    if (lo < p.dlo) casos.push({ p, e, lado: -1, d: lo + (p.dlo - lo) * .04 }, { p, e, lado: -1, d: (lo + p.dlo) / 2 });
    casos.push({ p, e, lado: 0, d: (Math.max(lo, p.dlo) + Math.min(hi, p.dhi)) / 2 });
    if (p.dhi < hi) casos.push({ p, e, lado: 1, d: (p.dhi + hi) / 2 });
  }
  for (const q of casos) for (const lang of LANGS) {
    const dia = Math.round(AHORA + (q.d - q.e.d) * ANO), X = abre(lang, dia); if (!X) break; const e = X.SUCD[q.e.id], que = lang + ', ' + new Date(dia).toISOString().slice(0, 10) + ', ' + e.id + ' en ' + q.p.id;
    c.dias++; if (e.i !== X.CAS[q.p.id]) { mal(que + ': ese día su luz debería andar por la casilla del lugar, y anda por la', e.i); continue; }
    mira(X, e, que, q.lado);
  }
  if (c.cortas !== c.seguidos - c.sin) fail('seguir un suceso: de', c.seguidos - c.sin, 'escenas con frase suya, solo', c.cortas, 'traen su versión corta');
  if (!(c.aun >= 2 * LANGS.length && c.ya >= 2 * LANGS.length && c.espera >= LANGS.length)) fail('seguir un suceso: ya no hay días en que la luz de un suceso ande por la casilla de un lugar sin caer en su margen, antes y después (con su espera): buscar otros casos', JSON.stringify(c));
  for (const m of malas) fail('seguir un suceso:', m);
  console.log(`seguir un suceso: ${c.seguidos} escenas con un suceso seguido, en ${LANGS.length} idiomas; ${c.dentro} con su luz pasando por allí (${c.adelantado} en que sin seguirlo se nombraba otro) y ${c.sin} en el borde; ${c.dias} días calculados con la luz en la casilla de un lugar: ${c.aun} sin haber llegado (${c.espera} con su espera) y ${c.ya} ya pasada; ${c.cortas} con su versión corta`);
}

/* ---------- 11. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(read('../base/base-fmt.js') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^mirada-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta mirada-textos.es.js');
/* Las cifras que cada parada y cada nota tienen que decir, tecleadas (en el idioma que sea, «5 430 millones» y «5.43 billion»
   son la misma) */
const M = 1e6, DEBE = {
  'pasos.luna.d': [1.28], 'pasos.proxima.d': [4.25], 'pasos.pleyades.d': [1582], 'pasos.betelgeuse.d': [548, 724], 'pasos.fornax.d': [65.2, 4.7 * M, 66.052 * M], 'pasos.a370.d': [4220 * M, 4940 * M], 'pasos.borde.d': [5430 * M, 16700 * M, 46100 * M],
  'pasos.hubble.d': [2.4, 11 * M, 880], 'pasos.redonda.d': [2100], 'pasos.dinosaurio.d': [10, 4.4, 12], 'pasos.trappist.d': [40.5], 'pasos.nada.d': [132, 65.2],
  'notas.viaje.d': [1.3], 'notas.modelo.d': [67.4, 13800 * M, 4570 * M, 5430 * M], 'notas.final.d': [5430 * M, 16700 * M, 46100 * M], 'notas.tension.d': [98.5, 111.8, 76.5, 67.4, 5570 * M, 14700 * M],
  'notas.rayleigh.d': [1.22, 550, 2.4, .058, .05, 10, 14.9 * M, 12], 'notas.entero.d': [547.8, 2018], 'notas.fotones.d': [29.4, 12, 640000], 'notas.brillo.d': [4000 * M, .77], 'notas.instrumentos.d': [2025, 6, 300],
  'notas.fechas.d': [16, 1974, 1963, 2009, 1895], 'notas.transito.d': [2021, 1715, 100, 75, 1642], 'notas.fuera.d': [1 * M, 12],
  'ui «ayuda.espejo»': [10, 12], 'ui «escena.espejo»': [10],
};
/* Lo que cada frase tiene que decir además de sus cifras: su nivel. La distancia medida lleva su «±» o dice de dónde sale
   la duda; lo que sale del modelo, del cálculo o de un cálculo publicado, lo dice, también en su versión breve */
const NIVEL = {
  modelo: [{ es: /modelo/, en: /model/ }, ['luzMod', 'luzModB', 'sinTierra', 'sinTierraB', 'sinMirar', 'sinMirarB', 'masFinal', 'nZ', 'nZM', 'nBorde']],
  debate: [{ es: /no coinciden|en debate/, en: /disagree|under debate/ }, ['luzDeb', 'luzDebB', 'dosD', 'dosDB']],
  dia: [{ es: /según el día|o algo más|sigue alejándose/, en: /depending on the day|or a little more|keeps moving away/ }, ['luzVar', 'luzVarB', 'luzVarC', 'luzFecha', 'luzFechaB', 'diaD', 'diaDB']],
  suMargen: [{ es: /por (el|su) margen/, en: /uncertainty/ }, ['margenD', 'margenDB']],
  margen: [{ es: /±/, en: /±/ }, ['luzMed', 'luzMedB', 'pm', 'masMenos', 'nPlx', 'nPlxHoy', 'nPc', 'nPc2']],
  calculo: [{ es: /cálculo/, en: /calculat/ }, ['justoTierra', 'justoTierraB', 'justoCosa', 'justoCosaB', 'espejoDa', 'espejoDaB', 'justoB', 'separaB', 'masMarcas']],
  publicado: [{ es: /cálculos publicados/, en: /published calculations/ }, ['puntoTodas', 'puntoTodasB', 'puntoSi', 'puntoSiB', 'puntoSiN', 'puntoNo', 'puntoNoB']],
  orden: [{ es: /[oó]rden(es)? de magnitud/, en: /orders? of magnitude/ }, ['fotones', 'foton']],
};
const TITULARES = ['luzMed', 'luzLejos', 'luzVar', 'luzFecha', 'luzDeb', 'luzMod', 'luzLibre', 'sinTierra', 'justoTierra', 'justoCosa', 'espejoDa', 'sinMirar', 'noVale', 'puntoTodas', 'puntoSi', 'puntoNo'];
const FRASE = /^(luz|sinTierra|justo|espejoDa|sinMirar|noVale|es[A-Z]|seVe|como|forma$|elJusto|fotones$|foton$|punto|mas(Vecinos|Primero|Ultimo|Final|Marcas|Ventana|Senal)|n[A-Z])/;
/* y los trozos que no son una frase entera: el rótulo de una marca de la regla, el nombre de una casilla y el principio de la segunda cifra de un lugar */
const TROZO = ['luzDe', 'nDist', 'nOtra', 'nOtraSuya'];
/* Ningún texto dice dónde está una cosa del dibujo respecto a otra: en las salas 2 y 3 cambia con la pantalla */
const DIRECCION = { es: /\b(izquierda|derecha)\b|\b(encima|debajo|arriba|abajo) (de|del) (la |el |los |las )?(regla|ventana|línea|barras?|cifras?|nombres?|dibujo|escala)\b|(^|[.:;] )(arriba|abajo|encima|debajo),/i,
  en: /\b(to|on) the (left|right)\b|\b(left|right)-hand\b|\b(above|below|beneath|under|next to) the (ruler|window|line|bars?|figures?|names?|drawing|scale)\b|(^|[.:;] )(above|below),/i };
/* Argumentos de prueba para una frase: a cada dato, un número distinto según su sitio, para que el original y la traducción
   tengan que usar los mismos; a «pl» (si lo que se nombra es plural), las dos respuestas */
const parametros = f => { const s = String(f), m = /^\(?([^)=]*?)\)?\s*=>/.exec(s); return m ? m[1].split(',').map(x => x.trim()).filter(Boolean) : []; };
const pruebas = f => { const ps = parametros(f), base = ps.map((p, i) => String(21 + i)); return ps.includes('pl') ? [true, false].map(v => base.map((x, i) => ps[i] === 'pl' ? v : x)) : [base]; };
/* la que no recibe un dato sino una palabra: la que une el rótulo de encima de la fecha con ella («de», «del»), que el inglés no usa */
const PALABRA = { cvAqui: ['de'] };
/* y las que reciben, la última, el nivel de su cifra ya escrito (niv.calc…): se prueban con los dos que hay. true: en breve */
const CON_NIV = { justoTierra: false, justoTierraB: true, justoCosa: false, justoCosaB: true, espejoDa: false, espejoDaB: true, justoB: true, separaB: true }, NIVS = ['niv.calc', 'niv.calc.mod'];
/* y para las que reciben sus cifras por nombre (c.alcance): a cada nombre, un número distinto */
/* el número de un artículo de arXiv no es una cifra: lleva un punto que cada idioma leería a su manera */
const sinArxiv = s => s.replace(/arXiv:\s?\d{4}\.\d{4,5}/g, 'arXiv');
const porNombre = () => new Proxy({}, { get: (_, k) => typeof k === 'string' ? String(101 + [...k].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) % 8887, 7)) : undefined });

const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'mirada-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  let X; try { X = pagina(lang, AHORA); } catch (e) { err('las cuentas de la página no se pueden ejecutar con estos textos:', e.message); continue; }
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); else if (/undefined|NaN|\[object/.test(v)) err(what, 'no es un texto válido:', v); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('mirada-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('mirada-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.has(k)) err('ui «' + k + '»', 'es un texto que no piden ni la plantilla ni mirada-app.js');
  /* una frase la pide la lógica o, si es una pieza de otras (el punto final de las que acaban en una fecha), otra frase del archivo */
  const fSuyas = new Set([...read(file).matchAll(/\bT\.f\.(\w+)\(/g)].map(m => m[1]));
  for (const k of Object.keys(T.f)) if (!fApp.includes(k) && !fSuyas.has(k)) err('f.' + k, 'es una frase que no piden ni mirada-app.js ni otra frase');
  /* los grupos que cuelgan de los datos */
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', T.ui[k]]);
  const grupo = (nombre, ids, campos, opcionales = []) => {
    if (!same(Object.keys(T[nombre] || {}), ids)) { err(nombre, 'no coincide con los datos:', ids.filter(i => !(i in (T[nombre] || {}))).concat(Object.keys(T[nombre] || {}).filter(i => !ids.includes(i))).join(', ')); return; }
    for (const id of ids) { const t = T[nombre][id];
      if (typeof t === 'string') { str(t, nombre + '.' + id); todos.push([nombre + '.' + id, t]); continue; }
      for (const k of Object.keys(t)) if (!campos.includes(k) && !opcionales.includes(k)) err(nombre + '.' + id, 'tiene un campo desconocido:', k);
      for (const k of campos) { const v = t[k]; if (typeof v === 'boolean') continue; if (typeof v === 'function') continue; if (k === 'q' && v === '' && nombre === 'lugares') continue; str(v, `${nombre}.${id}.${k}`); todos.push([`${nombre}.${id}.${k}`, v]); } }
  };
  grupo('lugares', LUGARES.map(g => g.id), ['n', 'b', 'a', 'de', 'q'], ['dos']);
  grupo('senales', SENALES.map(s => s.id), ['n', 'c', 'b', 'el', 'El', 'pl', 'q']);
  grupo('citas', [...new Set([...LUGARES.flatMap(g => [g.cita, g.otra && g.otra.cita]), ...SENALES.map(s => s.cita)].filter(Boolean))], []);
  grupo('refs', REFERENCIAS.map(r => r.de), []);
  grupo('telescopios', TELESCOPIOS.map(t => t.id), []);
  if (!same(Object.keys(T.cert || {}), CERTEZAS)) err('cert no coincide con los niveles de certeza');
  for (const [k, v] of Object.entries(T.cert || {})) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k); str(v[1], 'cert.' + k, 20); todos.push(['cert.' + k, v.join(' | ')]); } }
  if (!Array.isArray(T.meses) || T.meses.length !== 12 || T.meses.some(m => typeof m !== 'string' || !m.trim())) err('meses debe tener los doce');
  if (!same(Object.keys(T.unidades || {}), ['pc', 'kpc', 'Mpc'])) err('unidades debe tener pc, kpc y Mpc');
  for (const g of LUGARES) { const t = (T.lugares || {})[g.id] || {}; if (!!g.otra !== (typeof t.dos === 'function')) err('lugares.' + g.id, 'debe llevar «dos» si y solo si su distancia tiene dos cifras'); if (g.borde ? t.q !== '' : !t.q) err('lugares.' + g.id + '.q', g.borde ? 'sobra: lo dice nBorde' : 'falta'); }
  /* si el nombre de una señal es plural lo dice cada idioma, porque el verbo de sus frases va con él: «la telefonía móvil» y “the mobile phone networks” */
  for (const s of SENALES) { const t = (T.senales || {})[s.id] || {}; if (typeof t.pl !== 'boolean' || typeof t.q !== 'function') err('senales.' + s.id, 'debe decir si es plural (pl) y llevar su nota (q)'); }
  /* notas y paradas: su título y su texto, con las cifras que la página calcula en este idioma */
  for (const [g, ids] of [['notas', NOTAS.map(o => o.id)], ['pasos', RECORRIDO.map(p => p.id)]]) {
    if (!same(Object.keys(T[g] || {}), ids)) { err(g, 'no coincide con los datos:', ids.filter(i => !(i in (T[g] || {}))).concat(Object.keys(T[g] || {}).filter(i => !ids.includes(i))).join(', ')); continue; }
    for (const id of ids) { const t = T[g][id]; str(t.n, `${g}.${id}.n`); for (const k of Object.keys(t)) if (k !== 'n' && k !== 'd') err(`${g}.${id}`, 'tiene un campo desconocido:', k);
      let d = ''; try { d = X.texto(t.d); } catch (e) { err(`${g}.${id}.d`, 'no se puede escribir:', e.message); }
      str(d, `${g}.${id}.d`, 40); todos.push([`${g}.${id}.n`, t.n], [`${g}.${id}.d`, d]);
      if (figures(t.n, lang).length && !/TRAPPIST|JADES|3C/.test(t.n)) err(`${g}.${id}.n`, 'lleva una cifra en el título'); }
  }
  /* una nota o una parada que pida una cifra que la página no calcula escribiría «undefined»: cada c.algo existe */
  for (const m of read(file).matchAll(/\$\{c\.(\w+)\}/g)) if (!(m[1] in CIF) && !['alcance', 'frente', 'desde', 'fin', 'cuando', 'visible', 'espejo', 'horas', 'estrellas', 'pc', 'lejos', 'ua', 'veces', 'radio', 'antena', 'kw', 'a', 'b', 'alo', 'ahi', 'blo', 'bhi'].includes(m[1])) err('un texto pide la cifra c.' + m[1] + ', que la página no calcula');
  /* las notas de los lugares con dos cifras y las de las señales, con un número distinto en cada dato */
  for (const g of LUGARES) if (g.otra && T.lugares[g.id] && typeof T.lugares[g.id].dos === 'function') { const s = T.lugares[g.id].dos(porNombre()); str(s, 'lugares.' + g.id + '.dos', 30); todos.push(['lugares.' + g.id + '.dos', s]); if (!/[.]$/.test(s)) err('lugares.' + g.id + '.dos', 'debe acabar en punto'); }
  for (const s of SENALES) if (T.senales[s.id] && typeof T.senales[s.id].q === 'function') { const t = T.senales[s.id].q(porNombre()); str(t, 'senales.' + s.id + '.q', 40); todos.push(['senales.' + s.id + '.q', t]); if (!/[.]$/.test(t)) err('senales.' + s.id + '.q', 'debe acabar en punto'); }
  /* cada frase, con sus argumentos de prueba */
  const frases = {};
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (k in CON_NIV && parametros(T.f[k]).pop() !== 'niv') err('f.' + k, 'debe recibir el nivel de su cifra como último dato (niv)');
    frases[k] = (PALABRA[k] ? [PALABRA[k]] : k in CON_NIV ? NIVS.map(n => pruebas(T.f[k])[0].slice(0, -1).concat(T.ui[n + (CON_NIV[k] ? '.b' : '')])) : pruebas(T.f[k])).map((a, i) => { const s = T.f[k](...a), l = Array.isArray(s) ? s : [s];
      for (const x of l) if (typeof x !== 'string' || !x.trim() || /undefined|NaN|\[object/.test(x)) err('f.' + k, 'no da un texto válido:', x);
      todos.push([`f.${k} (caso ${i + 1})`, l.join(' | ')]); return l.join(' | '); });
  }
  T.todos = Object.fromEntries(todos);
  /* el nivel de cada cifra, donde se da */
  for (const [nombre, [re, ks]] of Object.entries(NIVEL)) for (const k of ks) for (const s of frases[k] || [err('falta la frase', k)].slice(1)) if (!re[lang] || !re[lang].test(s)) err('f.' + k, 'da una cifra sin su nivel (' + nombre + '):', s);
  for (const k of ['cv.med', 'cv.deb', 'cv.deb.c', 'cv.mod', 'cv.mod.c', 'cv.var', 'cv.calc', 'cv.estimado', 'cv.publicado', 'cv.publicado.c', 'niv.calc', 'niv.calc.b', 'niv.calc.mod', 'niv.calc.mod.b']) if (!T.ui[k]) err('falta el rótulo de nivel «' + k + '»');
  for (const [k, re] of [['cv.mod', NIVEL.modelo[0]], ['cv.mod.c', NIVEL.modelo[0]], ['cv.deb', NIVEL.debate[0]], ['cv.deb.c', NIVEL.debate[0]], ['cv.var', NIVEL.dia[0]], ['cv.calc', NIVEL.calculo[0]], ['cv.estimado', NIVEL.orden[0]], ['cv.publicado.c', NIVEL.orden[0]], ['cv.publicado', NIVEL.publicado[0]],
    ['niv.calc', NIVEL.calculo[0]], ['niv.calc.b', NIVEL.calculo[0]], ['niv.calc.mod', NIVEL.calculo[0]], ['niv.calc.mod.b', NIVEL.calculo[0]], ['niv.calc.mod', NIVEL.modelo[0]], ['niv.calc.mod.b', NIVEL.modelo[0]]]) if (re[lang] && !re[lang].test(T.ui[k] || '')) err('ui «' + k + '»', 'no dice el nivel que le toca');
  /* la versión breve de un titular no dice ninguna cifra que él no diga, lleva las suyas con la misma unidad y es más corta */
  for (const k of TITULARES) (frases[k + 'B'] || [err('falta la versión breve de', k)].slice(1)).forEach((b, i) => {
    const larga = (frases[k] || [])[i] || (frases[k] || [])[0] || '', fl = figures(larga, lang), fb = figures(b, lang);
    if (fb.some(x => !fl.includes(x))) err('f.' + k + 'B', 'dice cifras que no dice su titular:', b);
    if (!(b.length < larga.length)) err('f.' + k + 'B', 'no es más breve que su titular');
  });
  /* una frase termina en punto: la lectura las pone una detrás de otra */
  for (const [k, l] of Object.entries(frases)) if (FRASE.test(k) && !TROZO.includes(k)) for (const s of l) if (!/[.]$/.test(s)) err('f.' + k, 'debe acabar en punto:', s);
  for (const k of Object.keys(T.ui)) if (/^lec\./.test(k) && !/[.]$/.test(T.ui[k])) err('ui «' + k + '»', 'debe acabar en punto');
  for (const [what, s] of todos) if (/^(notas|pasos)\.\w+\.d$/.test(what) && !/[.]$/.test(s)) err(what, 'debe acabar en punto');
  /* cada texto que cita un dato debe decir su cifra */
  for (const [what, nums] of Object.entries(DEBE)) {
    const s = T.todos[what]; if (typeof s !== 'string') { err('no existe el texto', what); continue; }
    const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => typeof x === 'number' && Math.abs(x - n) <= 1e-9 * Math.max(1, Math.abs(n)))) err(what, 'debería decir la cifra', n, 'y dice', JSON.stringify(figs));
  }
  /* ninguna cifra con más de cuatro dígitos seguidos sin el espacio de los miles (los años y los nombres propios no lo llevan);
     ningún signo que no traigan las tipografías, y ningún texto dice dónde está una cosa del dibujo */
  for (const [what, s] of todos) {
    if (typeof s !== 'string') continue;
    if (/\d{5,}/.test(s.replace(/\d[.,]\d+/g, '').replace(/arXiv:\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
    if (SIN_LETRA.test(s)) err(what, 'lleva un signo que no trae ninguna de las dos tipografías:', s.match(SIN_LETRA)[0]);
    if (DIRECCION[lang] && DIRECCION[lang].test(s)) err(what, 'dice dónde está una cosa del dibujo respecto a otra, y eso cambia con la pantalla:', s.match(DIRECCION[lang])[0]);
    if (lang === 'en' && AMERICANO.test(s)) err(what, 'no lleva la ortografía británica:', s.match(AMERICANO)[0]);
  }
  /* los nombres que se ven junto a los mandos son parte de los que oye quien no los ve */
  for (const k of ['m.x', 'm.d']) if (!(T.ui[k + '.voz'] || '').toLowerCase().includes((T.ui[k] || '\n').toLowerCase())) err(`ui «${k}.voz»`, 'debe contener el nombre que se ve, «' + T.ui[k] + '»');
  /* el nombre corto de un lugar no es más largo que el largo, y los dos empiezan por mayúscula o cifra */
  for (const g of LUGARES) { const t = (T.lugares || {})[g.id]; if (t && typeof t.n === 'string' && typeof t.b === 'string' && (t.b.length > t.n.length || !/^[\p{Lu}\d]/u.test(t.n) || !/^[\p{Lu}\d]/u.test(t.b))) err('lugares.' + g.id, 'el nombre corto es más largo que el largo, o no empiezan por mayúscula'); }
  if (ref && T !== ref) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(ref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(ref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in ref[g]))).join(', '));
    for (const k of Object.keys(ref.f)) if (T.f[k] && T.f[k].length !== ref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    /* las cifras de cada texto deben ser las del original, con su formato */
    let figs = 0;
    for (const [what, a] of Object.entries(ref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figs++; const d = sameFigures(sinArxiv(a), 'es', sinArxiv(b), lang);
      if (d) err(what, 'no dice las mismas cifras que en español:', JSON.stringify(d[0]), 'frente a', JSON.stringify(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.lugares).length} lugares, ${Object.keys(T.senales).length} señales, ${Object.keys(T.notas).length} notas, ${Object.keys(T.pasos).length} paradas)`);
}

const al = (x, n = 4) => Number(x.toPrecision(n)).toLocaleString('es-ES', { maximumFractionDigits: 6 });
console.log(`cuentas: KR = ${MIRADA.KR.toFixed(7)}; el Hubble, ${(MIRADA.KR * LUZ.onda / hubble.d * seg).toFixed(4)}″; separar ${LUZ.detalle} m desde Fornax, ${(MIRADA.espejo(LUZ.detalle, DF, LUZ.onda) / MIRADA.AL).toFixed(3)} años luz; ver redonda la Tierra desde Próxima, ${MIRADA.espejo(TIERRA, DP, LUZ.onda).toFixed(1)} m; ${NFOT.toExponential(4)} fotones por segundo`);
console.log(`lugares: ${LUG.length}, cada uno en su casilla (de la ${LUG[0].i} a la ${TOPE} de ${NREGLA}); ${LUG.filter(p => !p.medida && !p.modelo).length} que cambian con el día, ${LUG.filter(p => p.medida).length} con la distancia medida (${LUG.filter(p => p.otra).length} de ellos, con dos cifras) y ${LUG.filter(p => p.modelo).length} del modelo; Fornax, de ${al(lugar('fornax').dlo / 1e6)} a ${al(lugar('fornax').dhi / 1e6)} millones de años luz, y los dinosaurios acabaron hace ${al(DINOS[1].t / 1e6, 5)}`);
console.log(`final de la regla: Sol ${al(SOL.d / 1e9)}, luz de hoy ${al(K.sucesos / 1e9)}, borde ${al(K.borde / 1e9)} miles de millones de años luz; señales: ${SEN.map(s => s.id + ' ' + al(s.alcance, 3) + (isFinite(s.frente) && !s.suceso ? ' (va por ' + al(s.frente, 3) + ')' : '')).join(', ')}; radio, ${al(RADIO_D, 4)}`);
console.log(`sucesos de «Hace cuánto»: ${SUC.length}; cifras calculadas que dicen los textos: ${Object.keys(CIFRAS).length}`);
if (sumas) console.log(sumas);
console.log(`ventana y leyenda: ${vistoVentana} escenas de la sala 2 con lo que abarca la ventana tecleado (la cuenta y el texto de quien no ve el dibujo); ${vistoLeyenda}`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
