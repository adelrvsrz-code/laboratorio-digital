/* Comprueba «Cuánto tarda en irse el CO₂» sin navegador: las curvas de los modelos, contra las cifras y los ajustes que
   publican sus artículos, tecleados aquí otra vez; los estudios largos, contra sus tablas y con la cuenta que las pasa a
   parte de lo emitido hecha de otra manera; el reparto en cien granos, en todos los momentos del mando; la química del
   mar, contra las constantes de la guía de referencia, contra los resultados de PyCO2SYS y contra el balance de masa; el
   carbono 14 y el tiempo de una molécula, contra sus fuentes; los datos, la plantilla, los textos de cada idioma y que cada
   texto traducido diga las mismas cifras que el original. Cada cifra que dicen los textos se vuelve a calcular.
   Uso: node co2-check.js [carpeta]
   Con la carpeta donde estén los archivos de los modelos y del carbono 14 (ver co2-tablas-gen.js) comprueba además que
   co2-tablas.js es, letra por letra, lo que escribe la herramienta. Sin ella lo vigila una huella. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const { lista } = require('./co2-partes.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x)), j = JSON.stringify;
const igual = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol, rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, ex = x => x.toExponential(1);

const ctx = { console }; vm.createContext(ctx);
vm.runInContext(['../base/base-azar.js', 'co2-fis.js', 'co2-tablas.js', 'co2-data.js'].map(read).join('\n')
  + '\nthis.X = { CO2, TABLAS, VISTAS, TIEMPOS, FECHAS, EJE, RITMO, LITROS, CANTIDADES, AIRES, ESTUDIOS, RESPUESTAS, MOLECULA, INTERCAMBIO, MAR, MODOS, INICIAL, CERTEZAS, NOTAS, RECORRIDO };', ctx);
const { CO2, TABLAS, VISTAS, TIEMPOS, FECHAS, EJE, RITMO, LITROS, CANTIDADES, AIRES, ESTUDIOS, RESPUESTAS, MOLECULA, INTERCAMBIO, MAR, MODOS, INICIAL, CERTEZAS, NOTAS, RECORRIDO } = ctx.X;

/* ---------- 1. el pulso: las tablas y lo que publica su artículo ---------- */
/* Joos y otros (2013). Del texto (apartados 4.1 y 4.4): lo que sigue en el aire, lo que ha ido al mar y lo que ha ido a la
   tierra a los 20, a los 100 y a los 1 000 años de soltar 100 GtC, con dos desviaciones típicas. Y de la tabla 5, el ajuste
   de la media de los modelos (a₀, [aᵢ, τᵢ]…), en tanto por ciento de lo que se soltó. */
const JOOS = { aire: { 20: [60, 14], 100: [41, 13], 1000: [25, 9] }, mar: { 20: [20, 7], 100: [33, 12], 1000: [59, 12] }, tierra: { 20: [19, 16], 100: [23, 20], 1000: [16, 14] } };
/* A los 100 años, el artículo dice que en la tierra hay 23 ± 20, y los archivos que lo acompañan dan 24,4 ± 22,6. No es un
   redondeo ni se explica en ninguno de los dos sitios. La exposición enseña lo que dan los archivos, que es de donde sale
   todo lo demás, y co2-NOTAS.md lo cuenta */
const NO_CUADRA = { tierra: { 100: [24, 23] } };
const AJUSTE = { aire: [21.73, [22.40, 394.4], [28.24, 36.54], [27.63, 4.304]], mar: [60.29, [-26.48, 390.5], [-17.45, 100.5], [-16.35, 4.551]], tierra: [17.07, [332.1, 74.76], [-334.1, 70.31], [-15.09, 6.139]] };
const NT = TABLAS.aire.length, FECHA = i => 10 ** ((TABLAS.desde + i) / TABLAS.porDecada);
if (TABLAS.desde !== 0 || TABLAS.porDecada !== 10 || NT !== 31 || !igual(FECHA(NT - 1), EJE.cambio, 1e-9)) fail('las tablas van de 1 a 1 000 años, con diez fechas por década, y los estudios largos empiezan donde ellas acaban');
for (const k of ['aire', 'aireD', 'mar', 'marD', 'tierra', 'tierraD', 'antes', 'antesD', 'modelos']) if (!Array.isArray(TABLAS[k]) || TABLAS[k].length !== NT || TABLAS[k].some(v => !Number.isFinite(v) || (k !== 'tierra' && v < 0))) fail('la tabla', k, 'no tiene un valor por fecha');
for (const k of Object.keys(JOOS)) for (const t of Object.keys(JOOS[k])) {
  const p = CO2.pulso(TABLAS, +t), da = [Math.round(p[k]), Math.round(p[k + 'D'])], quiere = (NO_CUADRA[k] || {})[t] || JOOS[k][t];
  if (j(da) !== j(quiere)) fail(k, 'a los', t, 'años no es lo que dice el artículo:', da.join(' ± '), 'en vez de', quiere.join(' ± '));
}
/* el ajuste no pasa por todos los puntos de la media (el artículo le da un error relativo medio de menos del 1,5 %), pero
   nunca se aparta de ella más de dos puntos y medio de los cien */
const PEOR = {}; for (const k of Object.keys(AJUSTE)) { PEOR[k] = Math.max(...TABLAS[k].map((v, i) => Math.abs(v - CO2.curva(AJUSTE[k])(FECHA(i))))); if (!(PEOR[k] < 2.5)) fail('la tabla', k, 'se aparta de la curva que publica el artículo:', PEOR[k]); }
/* lo que queda en el aire solo baja (salvo, si acaso, una décima donde algún modelo se acaba y la media pasa a ser de menos);
   lo del mar solo sube; y las tres medias suman 100 con lo que da de sí que sean de conjuntos de modelos algo distintos */
for (let i = 1; i < NT; i++) { const da = TABLAS.modelos[i] < TABLAS.modelos[i - 1] ? .1 : 0; if (!(TABLAS.aire[i] < TABLAS.aire[i - 1] + da && TABLAS.antes[i] < TABLAS.antes[i - 1])) fail('lo que queda en el aire sube en la fecha', i); if (!(TABLAS.mar[i] > TABLAS.mar[i - 1])) fail('lo que ha recogido el mar baja en la fecha', i); }
const SUMA = TABLAS.aire.map((v, i) => v + TABLAS.mar[i] + TABLAS.tierra[i]); if (!SUMA.every(s => s > 97 && s < 102)) fail('las tres medias se apartan demasiado de sumar 100:', Math.min(...SUMA), Math.max(...SUMA));
const MODELOS = [Math.max(...TABLAS.modelos), TABLAS.modelos[NT - 1]];
if (j(MODELOS) !== '[15,9]' || TABLAS.modelos.some((v, i) => i && v > TABLAS.modelos[i - 1]) || TABLAS.modelos[20] !== 15) fail('son quince modelos, hasta los 100 años por lo menos, y nueve llegan a los 1 000:', TABLAS.modelos.join(' '));
/* leer la tabla: en sus fechas, su valor; entre dos, la recta en el logaritmo; antes del primer año, la recta desde el día
   en que se suelta */
{ const p = CO2.pulso(TABLAS, 0); if (p.aire !== 100 || p.mar !== 0 || p.tierra !== 0 || p.aireD !== 0) fail('el día que se suelta, todo está en el aire');
  for (let i = 0; i < NT; i++) if (!igual(CO2.pulso(TABLAS, FECHA(i)).mar, TABLAS.mar[i], 1e-9)) fail('pulso no da el valor de la tabla en la fecha', i);
  if (!igual(CO2.pulso(TABLAS, .5).aire, (100 + TABLAS.aire[0]) / 2, 1e-12) || !igual(CO2.pulso(TABLAS, Math.sqrt(1000 * FECHA(NT - 2))).aire, (TABLAS.aire[NT - 1] + TABLAS.aire[NT - 2]) / 2, 1e-9)) fail('pulso no une las fechas con rectas'); }
/* co2-tablas.js es lo que escribe su herramienta: la huella de sus datos, tecleada aquí al cotejarlos; y, si se da la
   carpeta con los archivos, letra por letra */
const HUELLA = '0fe93afb2952d193';
{ const txt = read('co2-tablas.js'), i = txt.indexOf('const TABLAS = {'), h = i < 0 ? '' : require('crypto').createHash('sha256').update(txt.slice(i)).digest('hex').slice(0, 16);
  if (i < 0 || txt.slice(0, i).replace(/\/\*[\s\S]*?\*\//, '').trim()) fail('co2-tablas.js debe ser una cabecera y los datos');
  else if (h !== HUELLA) fail('los datos de co2-tablas.js han cambiado desde que se cotejaron con sus fuentes: hay que cotejarlos otra vez y poner aquí su huella:', h);
  const gen = require('./co2-tablas-gen.js'), dir = process.argv[2];
  if (dir) { if (gen.texto(gen.calcular(dir)) !== txt) fail('co2-tablas.js no es lo que sale de los archivos de', dir); else console.log('tablas: letra por letra, lo que sale de los archivos de', dir); } }

/* ---------- 2. los estudios que siguen después de los 1 000 años ---------- */
/* Tecleadas otra vez. Berna: Jeltsch-Thömmes y Joos (2020), tabla 2, columna CO₂ (WEA500). Potsdam: Kaufhold y otros (2025),
   tabla E2, PULSE: [E, CO₂ máximo, A₁…A₃, τ₁…τ₃]. Archer (2005), tabla 1, con todos los procesos. */
const BERNA = { a: [.008, .044, .112, .224, .310, .297], tau: [68521, 5312, 362, 47, 6] };
const POTSDAM = { potsdam500: [500, 516, [.14, .02, .04], [290, 18213, 151392]], potsdam1000: [1000, 752, [.22, .02, .07], [322, 5440, 107949]] };
const ARCHER = { archer300: [300, { 1000: 16.8, 10000: 9.8, 100000: 6.7 }], archer1000: [1000, { 1000: 19.2, 10000: 9.9, 100000: 6.5 }] };
const EST = Object.create(null); for (const e of ESTUDIOS) EST[e.id] = e;
if (!same(ESTUDIOS.map(e => e.id), ['berna', ...Object.keys(POTSDAM), ...Object.keys(ARCHER)])) fail('los estudios largos no son los que esta comprobación tiene tecleados');
let peorCola = 0; const cotejaCola = (id, t, v) => { const e = Math.abs(CO2.cola(EST[id], t) - v); peorCola = Math.max(peorCola, e); if (e > 1e-9) fail('la curva de', id, 'no da lo que su tabla a los', t, 'años:', CO2.cola(EST[id], t), v); };
for (const t of [1000, 2500, 10000, 40000, 100000]) {
  cotejaCola('berna', t, 100 * BERNA.a.reduce((s, a, i) => s + (i ? a * Math.exp(-t / BERNA.tau[i - 1]) : a), 0));
  /* de Potsdam, los coeficientes dicen qué parte de la concentración máxima sigue: en ppm, por lo que pesa una ppm y entre
     lo que se soltó, es la parte de lo emitido */
  for (const id of Object.keys(POTSDAM)) { const [E, pico, A, tau] = POTSDAM[id], ppm = pico * A.reduce((s, a, i) => s + a * Math.exp(-t / tau[i]), 0); cotejaCola(id, t, 100 * ppm * CO2.PPM / E); }
}
/* que los coeficientes de Potsdam son partes de la concentración máxima, y no de la subida ni de lo emitido, lo dice su misma
   tabla. Donde se emite poco a poco (REF y noLAND, de 500 a 5 000 GtC) la curva arranca en el máximo, y ahí, sobre los 280 ppm
   de partida, la suma de los coeficientes por el máximo da lo que ha subido el aire, a menos del 5 %. Si fueran partes de la
   subida, sumarían 1. [CO₂ máximo, suma de los coeficientes] */
for (const [pico, suma] of [[363, .22], [465, .39], [722, .62], [1047, .76], [1415, .84], [1819, .88], [426, .34], [594, .53], [974, .72], [1381, .81], [1804, .87], [2234, .88]])
  if (!rel(pico * suma, pico - 280, .05) || rel(suma, 1, .1)) fail('los coeficientes de Kaufhold y otros ya no se leen como partes de la concentración máxima:', pico, suma);
for (const id of Object.keys(ARCHER)) for (const t of Object.keys(ARCHER[id][1])) cotejaCola(id, +t, ARCHER[id][1][t]);
{ const e = EST.archer300, m = CO2.cola(e, Math.sqrt(1e3 * 1e4)); if (!igual(m, (16.8 + 9.8) / 2, 1e-9)) fail('las fechas de Archer deben ir unidas por rectas en el logaritmo del tiempo:', m); }
if (EST.berna.gtc !== 500 || Object.keys(POTSDAM).some(k => EST[k].gtc !== POTSDAM[k][0]) || Object.keys(ARCHER).some(k => EST[k].gtc !== ARCHER[k][0])) fail('lo que suelta un estudio largo no es lo que dice su tabla');
if (new Set(ESTUDIOS.map(e => e.de)).size !== 3) fail('los textos dicen que son tres estudios');
const larga = t => { const b = CO2.banda(ESTUDIOS, t); return [Math.round(b.min), Math.round(b.max)]; };
for (let t = 1000; t < 1e5; t *= 1.1) { const a = CO2.banda(ESTUDIOS, t), b = CO2.banda(ESTUDIOS, Math.min(1e5, t * 1.1)); if (!(b.min < a.min && b.max < a.max && a.min < a.max)) fail('la banda de los estudios largos no baja a los', Math.round(t), 'años'); }
/* cuándo: contra casos exactos, y cada cruce, comprobado en la curva */
if (!rel(CO2.cuando(CO2.curva([0, [1, 100]]), Math.exp(-3), 1, 1e4), 300, 1e-9) || !igual(CO2.curva([.2, [.5, 10], [.3, 40]])(20), .2 + .5 * Math.exp(-2) + .3 * Math.exp(-.5), 1e-15)) fail('curva o cuando no dan el resultado exacto');
const queda = t => CO2.pulso(TABLAS, t).aire, conMargen = s => t => { const p = CO2.pulso(TABLAS, t); return p.aire + s * p.aireD; };
const MITAD = [0, -1, 1].map(s => CO2.cuando(s ? conMargen(s) : queda, 50, 1, EJE.cambio)), DECIMO = ESTUDIOS.map(e => CO2.cuando(t => CO2.cola(e, t), 10, EJE.cambio, EJE.max));
if (!igual(queda(MITAD[0]), 50, 1e-6) || !DECIMO.every((t, i) => igual(CO2.cola(ESTUDIOS[i], t), 10, 1e-6))) fail('los momentos en que queda la mitad o la décima parte no lo son');

/* ---------- 3. los cien granos ---------- */
let previo = 101;
for (const t of TIEMPOS) {
  const g = CO2.granos(TABLAS, ESTUDIOS, t), n = s => g[s][0] + g[s][1], todo = n('aire') + n('mar') + n('tierra') + g.fuera;
  if (todo !== 100 || [g.fuera, ...g.aire, ...g.mar, ...g.tierra].some(x => !Number.isInteger(x) || x < 0)) fail('a los', t, 'años los granos no son cien:', j(g));
  if (n('aire') > previo) fail('a los', t, 'años hay en el aire más granos que antes'); previo = n('aire');
  if (t > EJE.cambio) { const [a, b] = larga(t); if (g.aire[0] !== a || n('aire') !== b || n('mar') || n('tierra')) fail('a los', t, 'años los granos no son los de la banda'); continue; }
  const p = CO2.pulso(TABLAS, t); if (g.fuera || n('aire') !== Math.round(p.aire)) fail('a los', t, 'años el aire no lleva los granos que dice su media');
  /* los seguros son los que quedan aun quitando el margen; y el mar y la tierra se reparten lo que falta sin apartarse de su
     media más de lo que las tres se apartan de sumar 100 */
  for (const [s, v, d] of [['aire', p.aire, p.aireD], ['mar', p.mar, p.marD], ['tierra', p.tierra, p.tierraD]]) if (g[s][0] !== Math.min(n(s), Math.max(0, Math.round(v - d))) || Math.abs(n(s) - v) > .5 + Math.abs(100 - p.aire - p.mar - p.tierra) + 1e-9) fail('a los', t, 'años los granos de', s, 'no salen de su media y de su margen:', j(g[s]), v, d);
}

/* ---------- 4. la química del mar ---------- */
/* las constantes, contra los valores de comprobación que da la guía de Dickson, Sabine y Christian (2007), capítulo 5, a 25 °C
   y con salinidad 35 */
const GUIA = { K0: [x => Math.log(x), -3.5617, 1e-4], K1: [x => Math.log10(x), -5.8472, 1e-4], K2: [x => Math.log10(x), -8.9660, 1e-4], KB: [x => Math.log(x), -19.7964, 1e-4], KW: [x => Math.log(x), -30.434, 1e-3] };
{ const k = CO2.constantes(25, 35); for (const c of Object.keys(GUIA)) if (!igual(GUIA[c][0](k[c]), GUIA[c][1], GUIA[c][2])) fail('la constante', c, 'no es la de la guía a 25 °C y salinidad 35:', GUIA[c][0](k[c]), GUIA[c][1]);
  if (!igual(k.B, 416, .5)) fail('el boro total con salinidad 35 debe ser 416 µmol/kg:', k.B); }
/* y lo que sale de ellas, contra PyCO2SYS 1.8.3, tecleado de su salida: temperatura, salinidad, alcalinidad y fugacidad del
   CO₂ → dic, carbonato, bicarbonato, gas disuelto y pH. (La cuenta de aquí toma como fugacidad las ppm.) */
const PYCO2SYS = [
  [[3.5, 34.7, 2365, 280], [2164.582, 143.751, 2005.387, 15.443, 8.18456]], [[3.5, 34.7, 2365, 426], [2231.952, 104.046, 2104.411, 23.495, 8.02325]], [[3.5, 34.7, 2365, 1000], [2344.466, 50.180, 2239.132, 55.153, 7.67960]],
  [[18, 35, 2300, 280], [1987.675, 218.511, 1759.563, 9.601, 8.17337]], [[18, 35, 2300, 426], [2070.612, 165.750, 1890.255, 14.607, 8.02223]], [[18, 35, 2300, 1000], [2207.680, 86.097, 2087.295, 34.288, 7.69471]],
];
let peorPy = 0;
for (const [[T, S, TA, p], quiere] of PYCO2SYS) {
  const e = CO2.mar({ T, S, TA, kg: 1.38e21, ppm: 280 }).estado(p), da = [e.dic, e.co3, e.hco3, e.co2, e.pH];
  da.forEach((v, i) => { const d = Math.abs(v / quiere[i] - 1); peorPy = Math.max(peorPy, d); if (d > 2e-4) fail('la química no coincide con PyCO2SYS con', T, S, TA, p, ':', v, quiere[i]); });
}
/* el mar de la exposición. Lo que se suelta y lo que se encuentra después en el aire y en el agua pesan lo mismo; y con la
   caliza, contando la que se ha disuelto: el doble en alcalinidad que en carbono, y el carbonato, otra vez en su sitio */
const OCEANO = CO2.mar(MAR), AGUA = 12.011e-21 * MAR.kg, base = OCEANO.estado(MAR.ppm); let peorMasa = 0;
for (const p of [280, 300, 389, 426, 560, 700, 1000]) for (const E of [10, MAR.gtc, 1000]) {
  const r = OCEANO.reacciona(p, E), a = OCEANO.estado(p), b = OCEANO.estado(r.ppm), masa = CO2.PPM * (r.ppm - p) + AGUA * (b.dic - a.dic); peorMasa = Math.max(peorMasa, Math.abs(masa - E));
  if (!igual(r.queda, 100 * CO2.PPM * (r.ppm - p) / E, 1e-9)) fail('lo que se queda en el aire no es lo que ha subido el aire con', p, 'ppm');
  const z = OCEANO.caliza(p, E), x = z.disuelta / AGUA, d = OCEANO.estado(z.ppm, MAR.TA + 2 * x), ya = CO2.PPM * (p - MAR.ppm) + AGUA * (a.dic - base.dic); peorMasa = Math.max(peorMasa, Math.abs(CO2.PPM * (z.ppm - MAR.ppm) + AGUA * (d.dic - x - base.dic) - ya - E));
  if (!rel(d.co3, base.co3, 1e-6) || !(z.disuelta > 0)) fail('con la caliza, el carbonato no vuelve a su valor con', p, 'ppm:', d.co3, base.co3);
  if (!(z.queda < r.queda && r.queda < OCEANO.disuelve())) fail('disolver, reaccionar y reponer con caliza deben dejar cada vez menos en el aire con', p, 'ppm');
}
if (peorMasa > 1e-6) fail('la cuenta del mar pierde o gana carbono:', peorMasa, 'GtC');
if (!igual(OCEANO.disuelve(), 100 * CO2.PPM / (CO2.PPM + AGUA * CO2.constantes(MAR.T, MAR.S).K0), 1e-9)) fail('solo disolver: el gas debe repartirse entre el aire y el agua según su solubilidad');
for (let p = MAR.min; p < MAR.max; p += 20) if (!(OCEANO.reacciona(p + 20, MAR.gtc).queda > OCEANO.reacciona(p, MAR.gtc).queda && OCEANO.estado(p + 20).co3 < OCEANO.estado(p).co3)) fail('cuanto más hay en el aire, más debe quedarse y menos carbonato debe haber:', p);
/* las medias del océano, tecleadas otra vez: Sarmiento y Gruber (2006), tabla 8.2.4; el volumen, de Charette y Smith (2010),
   1,3324·10⁹ km³, a 1 036 kg/m³ */
if (MAR.T !== 3.6 || MAR.S !== 34.73 || MAR.TA !== 2364 || !rel(MAR.kg, 1.3324e18 * 1036, 1e-3) || MAR.ppm !== 280 || MAR.gtc !== 100) fail('el mar de la cuenta no es el de sus fuentes');
const mar3 = (modo, p) => Math.round(modo === 'disolver' ? OCEANO.disuelve() : OCEANO[modo === 'caliza' ? 'caliza' : 'reacciona'](p, MAR.gtc).queda), co3 = p => Math.round(100 * OCEANO.estado(p).co3 / base.co3);

/* ---------- 5. la molécula ---------- */
/* Global Carbon Project (2026), figura 2: en GtC, lo que sale del aire cada año hacia la tierra y hacia el mar, que es el
   intercambio natural y no la media de la década, y lo que hay en el aire. Berna (2020), tabla 2, columna Δ¹⁴C only. Graven y otros (2017), tabla S1, hemisferio norte: algunos años */
if (j(INTERCAMBIO) !== j({ tierra: 130, mar: 80, aire: 904 })) fail('el ir y venir del carbono no es el de su fuente');
if (j(MOLECULA.tuyos) !== j([.001, [.017, 7510], [.082, 209], [.274, 15], [.629, 4]])) fail('la curva de las moléculas soltadas no es la de su tabla');
const C14 = { 1950: -24.8, 1964: 835.7, 1974: 400.8, 1984: 209.3, 2014: 19.6, 2015: 13.8 }, BOMBA = TABLAS.bomba, c14 = a => BOMBA.v[a - BOMBA.desde];
for (const a of Object.keys(C14)) if (c14(+a) !== C14[a]) fail('el carbono 14 de', a, 'no es el de su fuente:', c14(+a), C14[a]);
if (BOMBA.desde !== 1950 || BOMBA.v.length !== 66 || Math.max(...BOMBA.v) !== c14(MOLECULA.bomba.maximo) || MOLECULA.bomba.antes !== 1950) fail('la serie del carbono 14 va de 1950 a 2015 y su máximo es el año que dicen los datos');
const VIDA = INTERCAMBIO.aire / (INTERCAMBIO.tierra + INTERCAMBIO.mar), CUOTA = 1 / VIDA, BAJAN = (INTERCAMBIO.tierra + INTERCAMBIO.mar) / CO2.PPM;
const sobra = y => (c14(MOLECULA.bomba.maximo + y) - c14(MOLECULA.bomba.antes)) / (c14(MOLECULA.bomba.maximo) - c14(MOLECULA.bomba.antes)), VECES14 = (1000 + c14(MOLECULA.bomba.maximo)) / (1000 + c14(MOLECULA.bomba.antes));
const demas = y => Math.round(MOLECULA.pulso * queda(y) / 100), mios = y => Math.round(MOLECULA.pulso * Math.min(1, CO2.curva(MOLECULA.tuyos)(y)));
if (MOLECULA.pulso !== Math.round(100 / CO2.PPM) || mios(0) !== MOLECULA.pulso || demas(0) !== MOLECULA.pulso) fail('el pulso de los estudios, 100 GtC, son 47 ppm, y el día que se suelta todas son de las tuyas');
for (let y = 1; y <= MOLECULA.max; y++) if (!(mios(y) <= mios(y - 1) && demas(y) <= demas(y - 1) && mios(y) < demas(y) && mios(y) > 1)) fail('a los', y, 'años los granos tuyos y los de más no bajan, o los tuyos no son menos:', mios(y), demas(y));
/* el azar: con la misma semilla, lo mismo; y una baraja es una baraja */
{ const a = CO2.baraja(400, 7), b = CO2.baraja(400, 7), c = CO2.baraja(400, 8), r = CO2.azar(1); if (a.join() !== b.join() || a.join() === c.join() || new Set(a).size !== 400 || Math.max(...a) !== 399) fail('baraja no es un orden al azar con semilla');
  let m = 0; for (let i = 0; i < 20000; i++) m += r(); if (Math.abs(m / 20000 - .5) > .01) fail('azar no reparte por igual entre 0 y 1'); }

/* ---------- 6. datos ---------- */
const idOk = id => /^[a-z][a-z0-9]*$/.test(id), sala = v => VISTAS.indexOf(v) + 1;
if (j(VISTAS) !== j(['pulso', 'molecula', 'mar'])) fail('las salas son pulso, molecula y mar');
if (TIEMPOS[0] !== 0 || TIEMPOS[TIEMPOS.length - 1] !== EJE.max || TIEMPOS.some((t, i) => i && t <= TIEMPOS[i - 1]) || TIEMPOS.some(t => !/^\d+(\.\d+)?$/.test(String(t)))) fail('los momentos del mando van de menor a mayor, desde el día en que se suelta hasta el final, y se escriben en un enlace');
if (FECHAS[0] !== 0 || FECHAS[FECHAS.length - 1] !== EJE.max || !FECHAS.includes(EJE.cambio) || FECHAS.some((t, i) => !TIEMPOS.includes(t) || (i && t <= FECHAS[i - 1]))) fail('las fechas con ficha son momentos del mando, de la primera a la última');
if (EJE.max !== 1e5 || EJE.cambio !== 1e3 || !(EJE.cero > 0 && EJE.cero < .2)) fail('el eje del tiempo llega a los 100 000 años y cambia de estudios a los 1 000');
if (!(RITMO.decada > 0 && RITMO.primero > 0 && RITMO.ano > 0 && RITMO.parada >= 1000 && MOLECULA.max % RITMO.saltos === 0)) fail('RITMO tiene un valor imposible');
/* la agencia de medio ambiente de Estados Unidos: 8,887 kg de CO₂ por galón de gasolina; el galón, 3,785411784 litros. Lo
   que emitió el mundo: 42,8 miles de millones de toneladas de CO₂, que son los 11,7 de carbono del Global Carbon Project */
const kgDe = id => (CANTIDADES.find(c => c.id === id) || {}).kg, LITRO = 8.887 / 3.785411784;
if (!same(CANTIDADES.map(c => c.id), ['deposito', 'mundo', 'pulso']) || LITROS !== 50 || !rel(kgDe('deposito'), LITROS * LITRO, 1e-12) || kgDe('mundo') !== 42.8e12 || !rel(kgDe('mundo'), 11.7e12 * CO2.MASA, .005) || !rel(kgDe('pulso'), 1e14 * 44.009 / 12.011, 1e-12)) fail('lo que se suelta no es lo que dicen sus fuentes');
if (CO2.PPM !== 2.124 || !same(AIRES.map(a => a.id + a.ppm), ['antes280', 'pulso389', 'hoy426', 'doble560']) || AIRES.some((a, i) => i && a.ppm <= AIRES[i - 1].ppm) || AIRES[1].ppm !== MOLECULA.aire || AIRES[3].ppm !== 2 * AIRES[0].ppm) fail('los aires de partida no son los que dicen los textos');
if (AIRES.some((a, i) => a.ppm < MAR.min || a.ppm > MAR.max || AIRES.some((b, k) => k !== i && Math.abs(a.ppm - b.ppm) <= 2 * MAR.iman)) || !(MAR.iman < MAR.tecla && MAR.tecla < MAR.mucho)) fail('el imán de un aire con nombre no puede llegar a otro ni ser mayor que un paso de las flechas, que no se podría salir de él');
if (j(MODOS) !== j(['disolver', 'reaccionar', 'caliza'])) fail('la sala 3 tiene tres modos: disolver, reaccionar y caliza');
if (!same(RESPUESTAS.map(r => r.id), ['molecula', 'mitad', 'cuarto', 'decimo', 'todo']) || !same(RESPUESTAS.map(r => r.prio), [1, 2, 3, 4, 5])) fail('las respuestas son cinco, como dicen los textos, cada una con su orden');
if (!TIEMPOS.includes(INICIAL.t) || !(kgDe(INICIAL.q) > 0) || !(INICIAL.y >= 0 && INICIAL.y <= MOLECULA.max) || !AIRES.some(a => a.ppm === INICIAL.ppm) || !MODOS.includes(INICIAL.modo) || INICIAL.tuyos !== true || INICIAL.bomba !== false) fail('INICIAL no vale');
const notaIds = NOTAS.map(o => o.id), pasoIds = RECORRIDO.map(p => p.id);
if (new Set(notaIds).size !== notaIds.length || new Set(pasoIds).size !== pasoIds.length || !notaIds.concat(pasoIds, MODOS, AIRES.map(a => a.id)).every(idOk)) fail('ids repetidos o no válidos');
for (const o of NOTAS) if (!CERTEZAS.includes(o.z) || !Array.isArray(o.cifras) || o.cifras.some(c => typeof c !== 'number')) fail('la nota', o.id, 'debe declarar su certeza y sus cifras');
for (const z of CERTEZAS) if (!NOTAS.some(o => o.z === z)) fail('ninguna nota usa el nivel de certeza', z);
/* las cifras de cada nota, otra vez desde los datos: las que declara, todas y ninguna más */
const exige = (id, l) => { const c = (NOTAS.find(o => o.id === id) || { cifras: [] }).cifras; if (c.length !== l.length || !l.every(x => c.some(y => rel(x, y)))) fail('la nota', id, 'debería declarar las cifras', l.join(' '), 'y declara', c.join(' ')); };
const m1000 = CO2.pulso(TABLAS, 1000), a1000 = CO2.antes(TABLAS, 1000), tres = x => Number(x.toPrecision(3)), gtc = ESTUDIOS.map(e => e.gtc);
exige('pulso', [2013, MODELOS[0], MODELOS[1], EJE.cambio, MAR.gtc * 1e9, 2010, MOLECULA.aire, 2]);
exige('cola', [EJE.cambio, 3, EJE.max, 2005, 2020, 2025, Math.min(...gtc) * 1e9, Math.max(...gtc) * 1e9]);
exige('salto', [EJE.cambio, 2013, Math.round(a1000.aire), Math.round(a1000.aireD), Math.round(m1000.aire), Math.round(m1000.aireD), sala('mar')]);
exige('granos', [100]);
exige('cuanto', [r2(LITRO), LITROS, Math.round(kgDe('deposito')), 2025, kgDe('mundo') / 1e3, 1e11, tres(kgDe('pulso') / 1e3), CANTIDADES.length]);
exige('cien', [1990, 50, 200, 2001, 100, 2]);                                      /* IPCC, 1990, tabla 1.1 del capítulo 1; y 2001, tabla 1 del resumen */
exige('molecula', [Math.round(VIDA), INTERCAMBIO.tierra * 1e9, INTERCAMBIO.mar * 1e9, INTERCAMBIO.aire * 1e9, r1(VIDA), 2021, 2013]);
exige('tuyos', [2020, 14]);
exige('bombas', [14, 2017, BOMBA.desde + BOMBA.v.length - 1, MOLECULA.bomba.antes, MOLECULA.bomba.maximo, 100]);
exige('quimica', [mar3('reaccionar', 280), EJE.cambio, Math.round(a1000.aire), Math.round(a1000.aireD), 2010, mar3('reaccionar', 389), Math.round(m1000.aireD)]);
exige('carbonato', [560, co3(560)]);
exige('caliza', [Math.round(EST.berna.c[2][1] / 1e3) * 1e3, Math.round(EST.berna.c[1][1] / 1e3) * 1e3, 2]);
exige('fuera', []);
/* lo que las notas dicen con palabras */
if (mar3('reaccionar', 389) !== Math.round(m1000.aire)) fail('nota de la química: sobre el aire de 2010, la cuenta y los modelos dan lo mismo, redondeado:', mar3('reaccionar', 389), m1000.aire);
if (Math.abs(OCEANO.reacciona(280, 100).queda - a1000.aire) > a1000.aireD) fail('nota de la química: sobre el aire de antes, la cuenta debe caer en el margen de los modelos');
{ const b = CO2.banda(ESTUDIOS, 1000); if (!(a1000.aire > b.min && a1000.aire < b.max)) fail('nota del escalón: lo que dan los modelos de 2013 sobre el aire de antes debe caer en la banda de los tres estudios:', a1000.aire, b.min, b.max); }

/* el recorrido: cada parada pone una sala, lo que pone vale y es lo que cuenta su texto */
const CAMPOS = { pulso: ['t'], molecula: ['y', 'bomba'], mar: ['ppm', 'modo'] }, parada = id => RECORRIDO.find(p => p.id === id) || {};
for (const p of RECORRIDO) {
  const sobra = Object.keys(p).filter(k => !['id', 'vista'].concat(CAMPOS[p.vista] || []).includes(k)); if (!VISTAS.includes(p.vista) || sobra.length) { fail('la parada', p.id, 'pide algo que su sala no tiene:', sobra.join(' ')); continue; }
  if (p.vista === 'pulso' && !TIEMPOS.includes(p.t) || p.vista === 'molecula' && !(Number.isInteger(p.y) && p.y >= 0 && p.y <= MOLECULA.max) || p.vista === 'mar' && !(AIRES.some(a => a.ppm === p.ppm) && MODOS.includes(p.modo))) fail('la parada', p.id, 'pide un momento, un aire o un modo que no existe');
}
if (j(['cien', 'mitad', 'siglo', 'mil', 'diezmil', 'cienmil', 'entonces'].map(id => parada(id).t)) !== j([0, Math.round(MITAD[0]), 100, 1000, 1e4, 1e5, 100]) || parada('cuatro').y !== 0 || parada('tuyos').y !== 20 || parada('bombas').y !== 20 || !parada('bombas').bomba
  || j(['disolver', 'reaccionar', 'gasta', 'caliza'].map(id => parada(id).ppm + parada(id).modo)) !== j(['280disolver', '280reaccionar', '426reaccionar', '426caliza'])) fail('alguna parada no enseña el momento que cuenta su texto');
if (!(parada('salto').t > EJE.cambio && j(larga(parada('salto').t)) === j(larga(EJE.cambio + 1)))) fail('la parada del salto debe enseñar ya los estudios largos, con lo que dan nada más empezar:', larga(parada('salto').t));
/* lo que las paradas dicen con palabras: la mitad del exceso, más de la mitad en el mar, casi una cuarta parte cada año, casi
   el doble de carbono 14, la mitad a los diez años, algo más de una cuarta parte a los veinte; y, en la última, que a los mil
   años se han ido tres cuartas partes; nueve de cada diez, en miles de años, y a los cien mil todavía queda algo */
if (!(m1000.mar > 50) || !(CUOTA > .2 && CUOTA < .25) || !(VECES14 > 1.8 && VECES14 < 2) || !igual(sobra(10), .5, .01) || !(sobra(20) > .25 && sobra(20) < .3) || !igual(m1000.aire, 25, .5) || !(Math.min(...DECIMO) > 2000 && Math.max(...DECIMO) < 2e4) || !(larga(EJE.max)[0] >= 1)) fail('lo que las paradas dicen con palabras ya no es verdad');

/* ---------- 7. lo que se lee de «Hace cuánto» ---------- */
const HIT = { es: lista('es'), en: lista('en') }, hit = id => HIT.es.lista.find(h => h.id === id);
if (HIT.es.lista.length < 20 || j(HIT.es.lista.map(h => [h.id, h.t, h.v, h.j])) !== j(HIT.en.lista.map(h => [h.id, h.t, h.v, h.j])) || HIT.es.hoy !== HIT.en.hoy) fail('los sucesos de «Hace cuánto» no son los mismos en los dos idiomas');
for (const h of HIT.es.lista) if (!(h.t >= 5 && h.t <= EJE.max && h.j <= h.t && h.t <= h.v) || !h.n) fail('suceso fuera del eje o sin nombre:', h.id);
/* parada «diezmil»: hace unos diez mil años, los primeros cultivos */
if (!hit('agricultura') || !(1e4 >= hit('agricultura').j && 1e4 <= hit('agricultura').v)) fail('la parada de los diez mil años dice que eso es lo que nos separa de los primeros cultivos, y «Hace cuánto» ya no lo dice');

/* ---------- 8. plantilla y lógica ---------- */
const tpl = read('co2-template.html'), app = read('co2-app.js'), css = read('co2-styles.css'), build = read('co2-build.js'), codigo = app.replace(/\/\*[\s\S]*?\*\//g, '');
const MARCAS = ['BASE', 'TEXTOS', 'FIS', 'DATA', 'HITOS', 'APP'];
for (const m of MARCAS.concat('CSS', 'NOTAS', 'CABECERA', 'IDIOMA', 'EXPO:tiempo', 'EXPO:cuerpo')) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">') || tpl.split('{{ERRORES}}').length !== 3) fail('la plantilla debe declarar el idioma y llevar el aviso de errores en sus dos ventanas');
if (MARCAS.some((m, i) => i && tpl.indexOf('{{' + m + '}}') < tpl.indexOf('{{' + MARCAS[i - 1] + '}}'))) fail('la plantilla debe cargar en este orden:', MARCAS.join(', '));
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"')) fail('la plantilla debe tener la pestaña de la sala', v);
if (!/DATA: \['co2-tablas\.js', 'co2-data\.js'\]/.test(build) || !/HITOS: hitos,/.test(build) || !/vecinas: \['tiempo', 'cuerpo'\]/.test(build)) fail('co2-build.js debe ensamblar las tablas antes que los datos, leer los sucesos de «Hace cuánto» y declararla vecina, como a «El censo de tu cuerpo»');
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* los textos que pide co2-app.js: con la clave escrita entera, T.ui['clave']; el de un botón que cambia (rotularPlay) y el de
   quién es cada tramo de la mancha (dueno), que se componen con las claves que van aquí */
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))].concat('correr', 'correr.tip', 'parar', 'parar.tip', 'cv.modelos', 'cv.modelos.c', 'cv.estudios', 'cv.estudios.c');
if (!/const s = S\.corre \? 'parar' : 'correr';/.test(app) || !/T\.ui\[t \? k : k \+ '\.c'\]/.test(app) || !/dueno\('cv\.modelos', /.test(app) || !/dueno\('cv\.estudios', /.test(app) || (codigo.match(/T\.ui\[[^'"\]]/g) || []).length !== 3) fail('co2-app.js pide un texto con una clave calculada que esta comprobación no sigue');
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
for (const nombre of ['co2-app.js', 'co2-fis.js', 'co2-data.js', 'co2-tablas.js']) if (/[áéíóúñ¿¡]/i.test(read(nombre).replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en co2-textos.<idioma>.js)');
/* fuera de los marcadores, de los scripts y de los estilos, la plantilla no lleva más letras que los nombres de las teclas
   (<kbd>) y los números de las salas; y los rótulos que no se ven (aria-label, title…) son marcadores */
{ const limpio = tpl.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<kbd>[^<]*<\/kbd>/g, '');
  for (const m of limpio.replace(/\{\{[^{}]*\}\}/g, '').matchAll(/>([^<]*)</g)) if (/\p{L}/u.test(m[1])) fail('la plantilla lleva texto fuera de los marcadores:', m[1].trim());
  for (const m of limpio.matchAll(/\s(aria-label|title|alt|placeholder)="([^"]*)"/g)) if (/\p{L}/u.test(m[2].replace(/\{\{[^{}]*\}\}/g, ''))) fail('la plantilla lleva un rótulo sin marcador:', m[0].trim()); }
/* cualquier selector por id que escriba la lógica tiene que existir en la plantilla (los colores, que también empiezan por
   «#», no cuentan; «t-» se completa con la sala) */
{ const color = /^([0-9a-f]{3}|[0-9a-f]{6})$/, ids = [...new Set([...app.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))].filter(id => !color.test(id));
  if (ids.length < 25) fail('la comprobación ya no encuentra los ids que busca co2-app.js:', ids.length);
  for (const id of ids) if (!/-$/.test(id) && !tpl.includes('id="' + id + '"')) fail('co2-app.js busca #' + id + ' y la plantilla no lo tiene'); }
/* La cifra que hay junto a un mando es un <output>, que se anuncia solo detrás de la del propio mando: va oculta a la voz. Y lo que se
   esconde a la vista (.sr) no se parte en renglones de una palabra */
{ const salidas = [...tpl.matchAll(/<output [^>]*>/g)].map(m => m[0]), mandos = [...tpl.matchAll(/<input type="range"[^>]*>/g)].map(m => m[0]);
  if (mandos.length !== 2 || salidas.length !== mandos.length || salidas.some(s => !/ aria-hidden="true"/.test(s))) fail('la cifra de cada mando debe llevar aria-hidden="true"');
  if (!/\n\.sr\{[^}]*white-space:nowrap/.test(css)) fail('lo que va oculto a la vista (.sr) debe llevar white-space:nowrap'); }
/* un peso de letra que solo usa el dibujo llega cuando ya está pintado: sin esto, algún rótulo se queda con la letra del sistema */
if (!/document\.fonts\.ready\.then\(\(\) => \{ measure\(\); \}\)/.test(app) || !/document\.fonts\.addEventListener\('loadingdone', \(\) => \{ measure\(\); \}\)/.test(app)) fail('co2-app.js debe volver a pintar cuando llega una tipografía');
/* la memoria, siempre dentro de try/catch; y lo que trae un enlace se busca en catálogos sin prototipo («q=constructor» no es
   una cantidad) */
{ const usos = (codigo.match(/localStorage\./g) || []).length, guardados = (codigo.match(/try\s*\{[^{}]*localStorage\./g) || []).length;
  if (usos < 2 || usos !== guardados) fail('co2-app.js debe usar localStorage dentro de try/catch, para leer y para guardar:', usos, guardados);
  if (!/const porId = l => \{ const o = Object\.create\(null\);/.test(app) || !/const CANT = porId\(CANTIDADES\), AIRE = porId\(AIRES\), MODO = porId\(MODOS\.map\(id => \(\{ id \}\)\)\);/.test(app)) fail('co2-app.js debe buscar lo que trae un enlace en catálogos sin prototipo');
}
/* lo que abre un enlace y la dirección que queda después, con las funciones de la lógica y sin navegador: lo que se sale va al extremo,
   lo que no existe y lo de otra sala no cuentan, y una sala que no existe no abre nada. En la memoria van las tres salas */
const linea = de => (new RegExp('\\n' + de + '[^\\n]*').exec(app) || [''])[0], DATOS = ['../base/base-azar.js', 'co2-fis.js', 'co2-tablas.js', 'co2-data.js'].map(read).join('\n') + linea('const clamp = ');
{ const enlace = (/\nfunction estado\(todo\) \{[\s\S]*?(?=\nfunction guardarLuego)/.exec(app) || [''])[0], c = vm.createContext({}); let abre = null;
  try {
    vm.runInContext(DATOS + ['const porId = ', 'const CANT = ', 'const DECADAS = ', 'const aEje = ', 'const PASOS = ', 'const cercano = '].map(linea).join('') + '\nconst S = {};' + enlace
      + "\nthis.abre = (h, todo, dice = todo) => { const o = leer(h); if (!o) return null; aplicar(o, todo); return estado(dice); };", c); abre = c.abre;
  } catch (e) { fail('co2-app.js: no se puede ejecutar aquí lo que lee y escribe el enlace:', e.message); }
  const IGUALES = ['pulso', 'molecula', 'mar', 'pulso&t=0', 'pulso&t=1.5', 'pulso&t=1000&q=mundo', 'pulso&t=100000&q=pulso', 'molecula&y=0', 'molecula&y=100&tu=0&c=1', 'mar&ppm=280&modo=disolver', 'mar&ppm=1000&modo=caliza'];
  const CAMBIAN = { 'pulso&t=abc&q=inventado': 'pulso', 'pulso&t=999999': 'pulso&t=100000', 'pulso&t=-5': 'pulso&t=0', 'pulso&t=1050': 'pulso&t=1100', 'pulso&q=mundo&t=1000': 'pulso&t=1000&q=mundo', 'pulso&t=100&q=deposito': 'pulso', 'pulso&q=constructor&t=toString': 'pulso', 'pulso&__proto__=1&t': 'pulso', 'pulso&y=3&ppm=300&c=1': 'pulso',
    'molecula&y=250': 'molecula&y=100', 'molecula&y=-1': 'molecula&y=0', 'molecula&y=35.7': 'molecula&y=36', 'molecula&tu=si&c=2': 'molecula', 'molecula&t=1000&ppm=700': 'molecula', 'mar&ppm=5000': 'mar&ppm=1000', 'mar&ppm=1': 'mar&ppm=280', 'mar&modo=hervir&ppm=x': 'mar', 'mar&modo=constructor': 'mar', 'mar&t=45&y=3&ppm=300': 'mar&ppm=300', 'mar&c=1': 'mar' };
  for (const [h, da] of IGUALES.map(h => [h, h]).concat(Object.entries(CAMBIAN))) if (abre && abre(h) !== da) fail('el enlace #' + h, 'deja la dirección en', j(abre(h)), 'y debería dejarla en', j(da));
  for (const h of ['', 'gases', 'constructor', '__proto__', '&t=1000']) if (abre && abre(h) !== null) fail('el enlace #' + h, 'abre algo y no es de ninguna sala');
  if (abre) for (const t of TIEMPOS) if (abre('pulso&t=' + t) !== (t === INICIAL.t ? 'pulso' : 'pulso&t=' + t)) fail('el momento', t, 'no vuelve igual de un enlace');
  for (const h of ['pulso&t=1000&q=mundo&y=35&c=1&ppm=700&modo=caliza', 'mar&t=0&tu=0&ppm=280']) if (abre && abre(h, true) !== h) fail('en la memoria no caben las tres salas:', h, 'vuelve como', j(abre(h, true)));
  /* cada una por su lado: lo que llega de otra sala no se queda esperando en ella, y lo que hay en ella no sale en la dirección */
  for (const [h, da] of [['molecula&t=1000&ppm=700', 'molecula'], ['pulso&c=1', 'pulso'], ['mar&q=mundo', 'mar']]) if (abre && abre(h, false, true) !== da) fail('el enlace #' + h, 'cambia otra sala sin que se vea:', j(abre(h, false, true)));
  for (const [h, da] of [['pulso&t=1000&q=mundo&y=35&ppm=700', 'pulso&t=1000&q=mundo'], ['molecula&t=1000&y=35&modo=caliza', 'molecula&y=35'], ['mar&t=1000&c=1&ppm=700', 'mar&ppm=700']]) if (abre && abre(h, true, false) !== da) fail('la dirección lleva lo de otra sala:', j(abre(h, true, false))); }
/* los granos de más de la sala 2, con las cuentas de la lógica: en cada año, tantos como dice la cifra, y huecos, tantos como su margen */
const dudaDe = y => Math.round(MOLECULA.pulso * CO2.pulso(TABLAS, y).aireD / 100);
{ const c = vm.createContext({}); let g = null;
  try { vm.runInContext(DATOS + ['const quedanTuyos = ', 'const deMas = ', 'const duda = '].map(linea).join('') + '\nthis.g = y => [deMas(y), duda(y), seguros(y), mios(y)];', c); g = c.g; } catch (e) { fail('co2-app.js: no se pueden ejecutar aquí las cuentas de la sala 2:', e.message); }
  for (let y = 0; g && y <= MOLECULA.max; y++) { const [n, d, s, m] = g(y); if (n !== demas(y) || d !== dudaDe(y) || m !== mios(y) || s !== n - d || s < 1 || (y ? d < 1 : d !== 0)) fail('a los', y, 'años la sala 2 no dibuja lo que dan los modelos:', n, '±', d, 'con', s, 'seguros y', m, 'tuyos'); } }
/* El toque en el visor. En una pantalla táctil el navegador manda detrás un «mousedown» y un «click» al mismo punto, y ahí
   puede haber ya otra cosa, porque el pie crece cuando la lectura se alarga: el visor los anula en el «touchend» y, por si
   llegan, el click que no cae en él se descarta. Y el visor, que ocupa toda la ventana, no escucha el «click»: con ese
   listener el navegador deja de corregir el toque que cae junto a un botón. */
{ const fin = (/\nfunction finArr\(e\) \{\n([\s\S]*?)\n\}\n/.exec(app) || [])[1] || '', quita = (/\naddEventListener\('click', e => \{([^]*?)\}, true\);/.exec(app) || [])[1] || '';
  if (!/if \(e\.pointerType !== 'touch'\) return;[\s\S]*atendido = performance\.now\(\);\s*$/.test(fin) || !/\nstage\.addEventListener\('pointerup', finArr\); stage\.addEventListener\('pointercancel', finArr\);/.test(app)) fail('co2-app.js: el visor debe acabar el arrastre en «pointerup» y en «pointercancel» y, si es un dedo, apuntar la hora en «atendido»');
  if (/(cv|stage|\$\('#stage'\)|\$\('#scene'\))\.addEventListener\('click'/.test(app)) fail('co2-app.js: el visor no debe escuchar «click»');
  if (!/\nstage\.addEventListener\('touchend', e => \{\s*if \(atendido && e\.cancelable\) e\.preventDefault\(\);\s*\}, \{ passive: false \}\);/.test(app) || !/\naddEventListener\('pointerdown', \(\) => \{\s*atendido = 0;\s*\}, true\)/.test(app)) fail('co2-app.js: falta anular lo que el navegador manda detrás de un toque ya atendido, o ponerlo a cero con cada toque nuevo');
  if (!/atendido = 0;/.test(quita) || !/e\.target !== stage/.test(quita) || !/e\.stopPropagation\(\)/.test(quita) || !/e\.preventDefault\(\)/.test(quita)) fail('co2-app.js: falta el «click» en captura que descarta el que llega tras un toque atendido y no cae en el visor'); }
/* los pasos de aprieto y sus mínimos: cada clase existe en los estilos, y los mínimos bajan */
{ const m = /const APRIETO = \[([^\]]*)\], MINIMO = \{([^}]*)\}/.exec(app), clases = m ? [...m[1].matchAll(/'(\w+)'/g)].map(x => x[1]) : [];
  if (clases.length < 3 || clases.some(c => !css.includes('.' + c + ' ') && !css.includes('.' + c + '.'))) fail('co2-app.js y co2-styles.css no hablan de los mismos pasos de aprieto');
  for (const v of VISTAS) { const l = m && new RegExp(v + ': \\[([\\d, ]+)\\]').exec(m[2]), n = l ? l[1].split(',').map(Number) : []; if (n.length !== clases.length || n.some((x, i) => i && x >= n[i - 1])) fail('los mínimos de la sala', v, 'deben ser uno por paso y de más a menos'); } }
/* las notas del sitio conocen esta exposición con las rutas del ensamblado, y aceptan los enlaces que escribe co2-app.js
   (estado()) y ninguno que no valga; y los sucesos enlazan con un estado que «Hace cuánto» entiende */
{
  const NOTASLIB = require('../notas/notas-lib.js'), EX = NOTASLIB.datos().EXPOS.co2, TI = NOTASLIB.datos().EXPOS.tiempo, rutas = (/routes: (\{[^}]*\})/.exec(build) || [])[1];
  if (!EX) fail('notas-data.js no conoce esta exposición');
  else {
    if (!rutas || j(EX.rutas) !== j(new Function('return ' + rutas)()) || !/notas: 'co2'/.test(build)) fail('las rutas de la exposición en notas-data.js no son las de co2-build.js');
    const d = NOTASLIB.expo('co2');
    const si = ['pulso', 'molecula', 'mar', 'pulso&t=0', 'pulso&t=1.5', 'pulso&t=1000&q=mundo', 'pulso&t=100000&q=pulso', 'molecula&y=0', 'molecula&y=100&tu=0&c=1', 'mar&ppm=280&modo=disolver', 'mar&ppm=1000&modo=caliza'];
    const no = ['', 'nada', 'co2', 'pulso&t=1.2', 'pulso&t=-1', 'pulso&t=100001', 'pulso&t=', 'pulso&q=constructor', 'pulso&q=toString', 'pulso&q=', 'molecula&y=101', 'molecula&y=2.5', 'molecula&tu=2', 'molecula&c=si', 'mar&ppm=279', 'mar&ppm=1001', 'mar&ppm=x', 'mar&modo=constructor', 'mar&modo=hervir', 'pulso&__proto__=1', 'pulso&luna=1', 'pulso&t', 'mar&t=45&y=3&ppm=300'];
    /* ni nada de una sala en el enlace de otra */
    const suyos = { pulso: ['t=1000', 'q=mundo'], molecula: ['y=35', 'tu=0', 'c=1'], mar: ['ppm=300', 'modo=caliza'] };
    for (const v in suyos) for (const w in suyos) for (const kv of suyos[w]) (v === w ? si : no).push(v + '&' + kv);
    for (const h of si) if (!EX.vale(d, h)) fail('notas-data.js rechaza un enlace que vale:', h);
    for (const h of no) if (EX.vale(d, h)) fail('notas-data.js acepta un enlace que no vale:', h);
    if (!TIEMPOS.every(t => EX.vale(d, 'pulso&t=' + t))) fail('notas-data.js no acepta todos los momentos del mando');
  }
  if (!/TIEMPO_BASE \+ '#linea&s=' \+ m\.id \+ '&z=1\.2'/.test(app)) fail('co2-app.js ya no compone el enlace con «Hace cuánto» como esta comprobación espera');
  const dt = NOTASLIB.expo('tiempo'); for (const h of HIT.es.lista) if (!TI.vale(dt, 'linea&s=' + h.id + '&z=1.2')) fail('«Hace cuánto» no entiende el enlace del suceso', h.id);
}

/* ---------- 9. textos: un archivo por idioma; el español es la referencia ---------- */
const bctx = {}; vm.createContext(bctx);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', bctx);
const langs = fs.readdirSync(here).map(f => (f.match(/^co2-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta co2-textos.es.js');
/* Las cifras que dice cada texto, vueltas a calcular. Son todas: un texto que diga una cifra que no esté aquí es un error. Las
   cantidades vagas («miles») van como las escribe base-cifras.js */
const p100 = CO2.pulso(TABLAS, 100), MILES = '~1e3', [q1, q2] = [larga(1e4), larga(1e5)], salto = larga(EJE.cambio + 1), dep = kgDe('deposito');
const DEBE = {
  'ui «descripcion»': [Math.round(VIDA), EJE.max, MILES],
  'ui «subtitulo»': [Math.round(VIDA), 100, EJE.cambio],
  'ui «escena»': [100],
  'ui «bomba»': [14],
  'ui «ayuda.cuerpo»': [14],
  'ui «cv.decien»': [100],
  'ui «cv.modelos»': [MODELOS[0]],
  'ui «cv.modelos.c»': [MODELOS[0]],
  'ui «cv.modelos.2»': [2010],
  'ui «cv.estudios»': [3],
  'ui «cv.estudios.c»': [3],
  'ui «cv.bomba»': [14],
  'ui «cv.bomba.c»': [14],
  'ui «cv.modelos1000»': [EJE.cambio],
  'ui «lec.dia0»': [100], 'ui «lec.bomba.fin»': [14, BOMBA.desde + BOMBA.v.length - 1],
  'ui «ayuda.pulso»': [100, MAR.gtc * 1e9],
  'ui «ayuda.mar»': [100, MODOS.length],
  'ui «ayuda.arrastrar.que»': [sala('mar')],
  'ui «ayuda.altos»': [sala('pulso'), sala('molecula'), sala('mar'), MOLECULA.mucho],
  'ui «ayuda.m»': [sala('pulso'), sala('molecula'), sala('mar')],
  'ui «ayuda.c»': [sala('molecula'), 14],
  'ui «ayuda.rigor»': [14, sala('molecula'), sala('mar')],
  'ui «mas.tramos»': [EJE.cambio, MODELOS[0], 2010, 3],
  'ui «mas.grano»': [1],
  'ui «mas.carbonato»': [100],
  'cantidades.deposito.q': [LITROS],
  'cantidades.mundo.q': [2025],
  'aires.pulso': [2010],
  'aires.hoy': [2025],
  'pasos.cien.n': [100],
  'pasos.cien.d': [LITROS, Math.round(dep), 100],
  'pasos.mitad.d': MITAD.map(Math.round),
  'pasos.siglo.n': [100],
  'pasos.siglo.d': [100, Math.round(p100.aire), Math.round(p100.aireD)],
  'pasos.mil.n': [1000],
  'pasos.mil.d': [Math.round(m1000.aire), Math.round(m1000.aireD)],
  'pasos.salto.d': [EJE.cambio, 3, Math.round(m1000.aire), ...salto, sala('mar')],
  'pasos.diezmil.n': [1e4],
  'pasos.diezmil.d': q1,
  'pasos.cienmil.n': [1e5],
  'pasos.cienmil.d': [...q2, 1e5, Math.round(dep), Math.round(dep * CO2.banda(ESTUDIOS, 1e5).min / 100), Math.round(dep * CO2.banda(ESTUDIOS, 1e5).max / 100)],
  'pasos.cuatro.n': [Math.round(VIDA)],
  'pasos.cuatro.d': [Math.round(VIDA), MOLECULA.aire, 2010, MOLECULA.pulso],
  'pasos.tuyos.d': [20, MOLECULA.pulso, mios(20), demas(20), dudaDe(20), Math.round(VIDA), MILES],
  'pasos.bombas.d': [MOLECULA.bomba.maximo, 14, 10, 20],
  'pasos.disolver.d': [100, mar3('disolver')],
  'pasos.reaccionar.d': [100, mar3('reaccionar', 280)],
  'pasos.gasta.d': [2025, co3(426), mar3('reaccionar', 280), mar3('reaccionar', 426)],
  'pasos.caliza.d': [mar3('caliza', 426), 100, MILES],
  'pasos.entonces.d': [Math.round(VIDA), Math.round(MITAD[0]), 3, 1000, 9, 10, MILES, EJE.max, RESPUESTAS.length],
};
/* de cada nota, el título y el texto juntos: son los que deben decir sus cifras, y ninguna más */
for (const o of NOTAS) DEBE['notas.' + o.id] = o.cifras;
/* Dos juegos de argumentos por frase, ya escritos como los escribiría la base en cada idioma: con uno solo, una cifra tecleada
   en una traducción que coincidiera con la de prueba pasaría por buena */
const ARGS = (F, T) => {
  const y = t => F.withWord(t, 'y'), ppm = p => F.withUnit(F.fixed(p, 0), 'ppm'), pc = x => F.pct(x / 100), kg = x => F.withUnit(F.fixed(x, 0), 'kg'), t = x => F.withWord(x, 't');
  return {
    paso: [[3, 15], [12, 15]], mas: [['13'], ['9']], entre: [['14', '19'], ['2', kg(8)]], alos: [[y(1)], [y(1000)]], unos: [[kg(48)], [t(1.8e10)]], despues: [[y(1)], [y(35)]], deA: [['6', '11'], ['2', '7']], hace: [[y(100)], [y(1e4)]],
    lecDia0: [[kg(117) + ' ' + T.cantidades.deposito.q], [t(42.8e9) + ' ' + T.cantidades.mundo.q]], lecAire: [[y(100), '41', '13'], [y(20), '60', '14']], lecAireBreve: [[y(100), '41', '13'], [y(20), '60', '14']], lecCuanto: [[kg(117), '48', '15'], [t(42.8e9), F.fmtCount(1.8e10), F.fmtCount(5.6e9)]],
    lecResto: [['33', '12', '24', '23'], ['59', '12', '16', '14']], lecLargo: [[y(1e4), '6', '11'], [y(2000), '13', '16']], lecLargoBreve: [[y(1e4), '6', '11'], [y(2000), '13', '16']], lecLargoMinima: [['6', '11'], ['13', '16']], lecAireMinima: [['60', '14'], ['41', '13']], lecCuantoEntre: [[kg(117), '7', '13'], [t(366e9), F.fmtCount(6.6e9), F.fmtCount(2.5e10)]],
    cvDemas: [['47'], ['28 ± 7']], cvTodos: [[T.ui['cv.dia0'], '47'], [T.ui['cv.dia0'], '52']], cvTuyos: [[T.f.despues(y(20)), '8'], [T.f.despues(y(1)), '40']], cvMios: [['8'], ['40']], cvIdos: [['39'], ['44']], cvIdosC: [['39'], ['44']], cvGrano: [['99'], ['87']], cvGranoC: [[]],
    lecMol0: [['389', '47'], ['426', '52']], lecMol0Breve: [['389', '47'], ['426', '52']], lecMol: [[y(20), '28', '7', '8'], [y(1), '45', '4', '40']], lecMolBreve: [[y(20), '28', '7', '8'], [y(1), '45', '4', '40']], lecMolSin: [[y(20), '28', '7'], [y(1), '45', '4']], lecBomba: [[y(20), '1964', pc(27)], [y(1), '1965', pc(91)]], lecBomba0: [['1964'], ['1965']],
    lecDisolver: [['70'], ['68']], lecDisolverBreve: [['70'], ['68']], lecReaccionar: [[ppm(426), '27'], [ppm(1000), '51']], lecReaccionarBreve: [[ppm(426), '27'], [ppm(1000), '51']], lecCarbonato: [[pc(72)], [pc(58)]],
    lecCaliza: [[ppm(426), '7'], [ppm(280), '6']], lecCalizaBreve: [['7'], ['6']], lecCalizaMinima: [['7'], ['6']], lecModelos: [['25', '9'], ['15', '5']], lecModelosDos: [['15', '5', ppm(280), '25', '9', ppm(389)], ['16', '4', ppm(300), '26', '8', ppm(400)]], lecEstudios: [[y(1e4), '6', '11'], [y(2000), '13', '16']],
    masFecha: [[T.ui['dia0.c'], '100'], [T.f.alos(y(20)), '60 ± 14']], masFechas: [[T.ui['dia0.c'] + ', 90; ' + T.f.alos(y(20)) + ', 60 ± 14'], [T.ui['dia0.c'] + ', 80']], masRespuestas: [[T.respuestas.molecula(y(4)).join(' ')], [T.respuestas.mitad(y(45)).join(' ')]],
    masDia0: [['47'], ['52']], masDia0Sin: [['47'], ['52']], masBajan: [['99'], ['87']], masIdos: [['39'], ['44']], masExceso: [['60', '14'], ['41', '13']], masTuyos: [['17'], ['7']],
    masModo: [[T.modos.disolver.c[0], '70'], [T.modos.caliza.c[0], '7']], masModos: [[T.f.masModo(T.modos.disolver.c[0], '70') + '; ' + T.f.masModo(T.modos.caliza.c[0], '7')], [T.f.masModo(T.modos.reaccionar.c[0], '27')]], masCurva: [[T.modos.reaccionar.c[0], '17', ppm(280), '51', ppm(1000)], [T.modos.caliza.c[0], '6', ppm(300), '8', ppm(900)]],
  };
};
/* las cifras que una frase pone por su cuenta, además de las que recibe */
const CIEN = ['lecDia0', 'lecAire', 'lecAireBreve', 'lecAireMinima', 'lecLargo', 'lecLargoBreve', 'lecLargoMinima', 'lecDisolver', 'lecDisolverBreve', 'lecReaccionar', 'lecReaccionarBreve', 'lecCaliza', 'lecCalizaBreve', 'lecCalizaMinima', 'masFechas', 'masExceso', 'masTuyos'];
const PONE = { cvGrano: [1], cvGranoC: [1], lecMol0: [1], lecBomba: [14], lecBomba0: [14], lecCaliza: [MILES], lecCalizaBreve: [MILES], lecCalizaMinima: [MILES], lecModelos: [EJE.cambio], lecModelosDos: [EJE.cambio], masRespuestas: [RESPUESTAS.length], masModos: [MODOS.length - 1] };
for (const k of CIEN) PONE[k] = [100].concat(PONE[k] || []);
/* lo mismo dicho de más largo a más corto: el dibujo y, si no le cabe ni la primera frase, la lectura ponen lo primero que cabe */
const CORTAS = [['ui', 'cv.sinrepartir', 'cv.sinrepartir.c'], ['ui', 'cv.modelos', 'cv.modelos.c'], ['ui', 'cv.estudios', 'cv.estudios.c'], ['ui', 'cv.eje3', 'cv.eje3.c', 'cv.eje'], ['ui', 'cv.bomba', 'cv.bomba.c'], ['ui', 'cv.carbonato', 'cv.carbonato.c'], ['ui', 'cv.modelos1000', 'cv.modelos1000.c'], ['f', 'cvIdos', 'cvIdosC'], ['f', 'cvGrano', 'cvGranoC'],
  ['f', 'lecAire', 'lecAireBreve', 'lecAireMinima'], ['f', 'lecLargo', 'lecLargoBreve', 'lecLargoMinima'], ['f', 'lecMol0', 'lecMol0Breve'], ['f', 'lecMol', 'lecMolBreve'], ['f', 'lecDisolver', 'lecDisolverBreve'], ['f', 'lecReaccionar', 'lecReaccionarBreve']];
/* lo que no se pierde al acortar: el margen de una cifra o, si sale de una sola cuenta, que es aproximada */
const CON_MARGEN = ['lecAire', 'lecAireBreve', 'lecAireMinima', 'lecCuanto', 'lecResto', 'lecMol', 'lecMolBreve', 'lecMolSin', 'lecModelos', 'lecModelosDos', 'masExceso'], MARGEN = { es: /±|con un margen de/, en: /±|plus or minus/ };
const REDONDAS = ['unos', 'hace', 'cvTuyos', 'cvMios', 'cvIdos', 'cvIdosC', 'cvGrano', 'lecMol', 'lecMolBreve', 'lecDisolver', 'lecDisolverBreve', 'lecReaccionar', 'lecReaccionarBreve', 'lecCaliza', 'lecCalizaBreve', 'lecCalizaMinima', 'lecCarbonato', 'masBajan', 'masIdos', 'masTuyos', 'masModo', 'masCurva'], CASI = { es: /\b(unos|un \d)/i, en: /\babout\b/i };
/* y de dónde sale: lo que hace el mar en la sala 3 lo calcula la página, y lo dice la primera frase entera y el título de la gráfica */
const DE_AQUI = { es: /lo calcula esta página|esta página calcula|cálculo de esta página|^cálculo:/, en: /this page(’s calculation| calculates)|calculated by this page|^calculated:/ };
/* los textos que se escriben en el dibujo: ninguno puede llevar «₂», que las tipografías no traen */
const DEL_LIENZO = /^(ui «(cv\.|dia0\.c)|respuestas\.|modos\.|f\.(cv|(mas|entre|alos|unos|despues) ))/;
const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'co2-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), tref = texts.es, err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!bctx.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = bctx.BASEFMT(lang), todos = [];
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); todos.push([what, v]); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('co2-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (typeof T.f[k] !== 'function') err('co2-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) err('tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) err('tiene una frase que nadie usa:', k);
  const grupo = (g, ids, campos, min) => { if (!same(Object.keys(T[g] || {}), ids)) { err(g, 'no coincide con los datos:', j(Object.keys(T[g] || {}))); return; }
    for (const id of ids) { const v = T[g][id]; if (!campos) { str(v, g + '.' + id); continue; } if (!same(Object.keys(v), campos)) err(g + '.' + id, 'debe tener', campos.join(' y ')); for (const c of campos) if (Array.isArray(v[c])) v[c].forEach((s, i) => str(s, `${g}.${id}.${c}${i}`)); else str(v[c], `${g}.${id}.${c}`, c === 'd' ? min : 1); } };
  grupo('cantidades', CANTIDADES.map(c => c.id), ['b', 'q']); grupo('aires', AIRES.map(a => a.id)); grupo('modos', MODOS, ['b', 'c']); grupo('notas', notaIds, ['n', 'd'], 60); grupo('pasos', pasoIds, ['n', 'd'], 60);
  /* las maneras de decir lo que hace el mar van de más larga a más corta */
  for (const m of MODOS) if (!(T.modos[m].c.length === 2 && T.modos[m].c[0].length > T.modos[m].c[1].length)) err('modos.' + m + '.c', 'debe ir de más largo a más corto');
  if (!same(Object.keys(T.cert), CERTEZAS)) err('cert no coincide con los niveles de certeza');
  for (const [k, v] of Object.entries(T.cert)) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k + '0'); str(v[1], 'cert.' + k + '1', 20); } }
  if (!same(Object.keys(T.respuestas), RESPUESTAS.map(r => r.id))) err('respuestas no coincide con los datos');
  for (const r of RESPUESTAS) { const v = T.respuestas[r.id](F.withWord(45, 'y')); if (!Array.isArray(v) || v.length !== 2) err('respuestas.' + r.id, 'debe dar qué y cuándo'); else v.forEach((s, i) => str(s, `respuestas.${r.id}${i}`)); }
  const args = ARGS(F, T);
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') { err('f.' + k, 'debe ser una función'); continue; }
    if (!args[k]) { err('co2-check.js no tiene argumentos de prueba para la frase', k); continue; }
    if (T.f[k].length !== args[k][0].length) err('f.' + k, 'no recibe', args[k][0].length, 'datos');
    args[k].forEach((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s); todos.push([`f.${k} (caso ${i + 1})`, s]);
      /* y usa todos sus argumentos: si se le cambia uno, la frase cambia */
      a.forEach((v, n) => { const b = a.slice(); b[n] = '§'; if (T.f[k](...b) === s) err('f.' + k, 'no usa su argumento número', n + 1); });
      /* y no dice más cifras que las que recibe y las que le tocan («al año» no dice su uno) */
      const dice = [...new Set(figures(s, lang))], quiere = [...new Set(a.flatMap(v => figures(String(v), lang)).concat(PONE[k] || []))], esta = (x, l) => l.some(y => typeof x === typeof y && (typeof x === 'string' ? x === y : rel(x, y)));
      if (!dice.every(x => esta(x, quiere)) || !quiere.every(x => esta(x, dice)) && !(k === 'alos' && a[0] === F.withWord(1, 'y'))) err('f.' + k, 'dice', j(dice), 'y debería decir', j(quiere)); });
  }
  for (const [g, ...ks] of CORTAS) { const l = ks.map(k => g === 'ui' ? T.ui[k] : T.f[k](...args[k][0])); if (l.some((s, i) => i && s.length >= l[i - 1].length)) err(ks.join(', '), 'deben ir de más largo a más corto'); }
  for (const k of CON_MARGEN) if (!MARGEN[lang].test(T.f[k](...args[k][0]))) err('f.' + k, 'da la cifra sin su margen');
  for (const k of REDONDAS) if (!CASI[lang].test(T.f[k](...args[k][0]))) err('f.' + k, 'da por exacta una cifra que no lo es');
  for (const k of ['tuyos', 'disolver', 'reaccionar', 'gasta', 'caliza']) if (!CASI[lang].test(T.pasos[k].d)) err('pasos.' + k, 'da por exacta una cifra que no lo es');
  if (!T.pasos.tuyos.d.includes('±')) err('pasos.tuyos da los que hay de más sin su margen');
  for (const [what, s] of [['cv.eje3', T.ui['cv.eje3']], ['cv.eje3.c', T.ui['cv.eje3.c']], ['pasos.disolver', T.pasos.disolver.d]].concat(['lecDisolver', 'lecReaccionar', 'lecCaliza'].map(k => ['f.' + k, T.f[k](...args[k][0])]))) if (!DE_AQUI[lang].test(s)) err(what, 'no dice que esa cuenta la hace la página');
  if (T.f.alos(F.withWord(1, 'y')) === T.f.alos(F.withWord(1000, 'y'))) err('f.alos', 'no distingue un año de mil');
  T.todos = Object.fromEntries(todos);
  /* cada texto dice las cifras que salen de los datos, y ninguna más */
  const cabe = (x, n) => typeof x === typeof n && (typeof x === 'string' ? x === n : rel(x, n)), mira = (what, s, nums) => { const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => cabe(x, n))) err(what, 'debería decir la cifra', n, 'y dice', j(figs));
    for (const x of figs) if (!nums.some(n => cabe(x, n))) err(what, 'dice una cifra que esta comprobación no calcula:', x); };
  for (const what of Object.keys(DEBE)) if (!/^notas\.\w+$/.test(what) && !(what in T.todos)) err('no existe el texto', what);
  for (const [what, s] of todos) if (typeof s === 'string' && !/^(f|notas|respuestas)\./.test(what)) mira(what, s, DEBE[what] || []);
  for (const o of NOTAS) mira('notas.' + o.id, T.notas[o.id].n + ' | ' + T.notas[o.id].d, DEBE['notas.' + o.id]);
  for (const [what, s] of todos) {
    if (typeof s !== 'string') continue;
    if (DEL_LIENZO.test(what) && s.includes('₂')) err(what, 'se escribe en el dibujo y lleva «₂», que las tipografías no traen');
    if (/CO2/.test(s)) err(what, 'escribe CO2 sin el subíndice: va «CO₂»');
    /* la gráfica va junto a los granos o debajo de ellos según la pantalla: ningún texto puede decir dónde está un dibujo
       respecto a otro. La lectura sí está siempre debajo */
    if (/\b(izquierda|derecha|(to|on) the (left|right)|(left|right)-hand|al lado de la gráfica|(encima|debajo) de (la gráfica|los granos)|junto a (la gráfica|los granos)|beside the (chart|grains)|next to the (chart|grains)|(above|below|under) the (chart|grains)|(gráfica|granos|bloques?) de (arriba|abajo)|(chart|grains|blocks?) (above|below))\b/i.test(s)) err(what, 'dice dónde está un dibujo respecto a otro, y eso cambia con la pantalla');
    if (/\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
    if (lang === 'es' && /(?<!\p{L})(de|a) el(?!\p{L})/iu.test(s)) err(what, 'dice «de el» o «a el» en vez de «del» o «al»');
    if (/["']/.test(s)) err(what, 'lleva comillas o apóstrofos rectos');
  }
  if (tref && T !== tref) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(tref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(tref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in tref[g]))).join(', '));
    /* las cifras de cada texto deben ser las del original, con su formato y su escala */
    let figs = 0;
    for (const [what, a] of Object.entries(tref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figs++; const d = sameFigures(a, 'es', b, lang); if (d) err(what, 'no dice las mismas cifras que en español:', j(d[0]), 'frente a', j(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${NOTAS.length} notas, ${RECORRIDO.length} paradas)`);
}

const mm = (v, d) => v.toFixed(2) + ' ± ' + d.toFixed(2);
console.log(`pulso: a los 20, 100 y 1 000 años, ${[20, 100, 1000].map(t => { const p = CO2.pulso(TABLAS, t); return mm(p.aire, p.aireD); }).join(', ')} en el aire; frente al ajuste del artículo, ${Object.keys(PEOR).map(k => k + ' ' + PEOR[k].toFixed(2)).join(', ')} puntos como mucho; las tres medias suman de ${Math.min(...SUMA).toFixed(1)} a ${Math.max(...SUMA).toFixed(1)}`);
console.log(`después: a los 1 000, 10 000 y 100 000 años, ${[1e3, 1e4, 1e5].map(t => { const b = CO2.banda(ESTUDIOS, t); return b.min.toFixed(1) + '–' + b.max.toFixed(1); }).join(', ')}; la mitad se ha ido a los ${MITAD[0].toFixed(1)} años (${MITAD[1].toFixed(1)}–${MITAD[2].toFixed(1)}) y queda la décima parte entre los ${Math.round(Math.min(...DECIMO))} y los ${Math.round(Math.max(...DECIMO))}; frente a las tablas, ${ex(peorCola)}`);
console.log(`mar: frente a PyCO2SYS, ${ex(peorPy)}; el balance de masa, ${ex(peorMasa)} GtC; de cada 100, disolver ${OCEANO.disuelve().toFixed(2)}, reaccionar ${AIRES.map(a => a.ppm + ' → ' + OCEANO.reacciona(a.ppm, 100).queda.toFixed(2)).join(', ')}, caliza ${AIRES.map(a => OCEANO.caliza(a.ppm, 100).queda.toFixed(2)).join(', ')}; carbonato, ${AIRES.map(a => (100 * OCEANO.estado(a.ppm).co3 / base.co3).toFixed(1)).join(', ')} %`);
console.log(`molécula: ${VIDA.toFixed(2)} años, ${BAJAN.toFixed(1)} ppm al año; a los 20 años, ${demas(20)} de más y ${mios(20)} tuyos; carbono 14, × ${VECES14.toFixed(2)} en ${MOLECULA.bomba.maximo}, y a los 10 y 20 años el ${(100 * sobra(10)).toFixed(1)} y el ${(100 * sobra(20)).toFixed(1)} % de lo que sobraba`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
