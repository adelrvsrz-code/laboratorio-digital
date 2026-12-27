/* Comprueba «Cuánto margen tiene una encuesta» sin navegador: las cuentas, contra las mismas cuentas hechas de otra manera (una
   a una, con factoriales o sumando a trozos); los sorteos, contra lo que tienen que dar de media; las dos tablas de otros, contra
   los totales de sus archivos, contados aparte y tecleados aquí; las encuestas del CIS y las enormes, contra las cifras de sus
   fuentes, tecleadas otra vez; las semillas, contra lo que los textos dicen que se ve con ellas; los datos, la plantilla, los
   textos de cada idioma y que cada texto traducido diga las mismas cifras que el original. Cada cifra que dicen los textos se
   vuelve a calcular o a teclear, y lo que afirman con palabras («casi mitad y mitad», «el azar no basta») se comprueba también.
   De dónde sale cada cifra, y cómo se cotejó, está en encuesta-NOTAS.md.
   Uso: node encuesta-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const j = JSON.stringify, same = (a, b) => a.length === b.length && a.every(x => b.includes(x)), suma = l => l.reduce((a, b) => a + b, 0);
const igual = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol, rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));
const redondo = (x, d = 0) => Math.round(x * 10 ** d + 1e-9) / 10 ** d, cifras = (x, n) => Number(x.toPrecision(n));

/* las cuentas van sin contexto aparte: en uno, los sorteos tardan diez veces más */
const X = vm.runInThisContext('(() => {' + ['../base/base-azar.js', 'encuesta-mat.js', 'encuesta-tablas.js', 'encuesta-data.js'].map(read).join('\n')
  + '\nreturn { ENC, TABLAS, VISTAS, MONEDA, PAISES, VERDAD, TANDA, MAX, EMBUDO, CIS, PARES, REDONDEO, GRANDES, RESPONDE, DESDE, INICIAL, SEMILLAS, CERTEZAS, FICHAS, NOTAS, RECORRIDO }; })()');
const { ENC, TABLAS, VISTAS, MONEDA, PAISES, VERDAD, TANDA, MAX, EMBUDO, CIS, PARES, REDONDEO, GRANDES, RESPONDE, DESDE, INICIAL, SEMILLAS, CERTEZAS, FICHAS, NOTAS, RECORRIDO } = X;

/* ---------- 1. las cuentas, hechas de otra manera ---------- */
/* La moneda: todas las series que hay, una a una, con sus rachas buscadas en el texto */
const todas = n => Array.from({ length: 2 ** n }, (_, i) => i.toString(2).padStart(n, '0'));
const tramos = s => [...s.matchAll(/0+|1+/g)].map(m => [m.index, m.index + m[0].length - 1]), masLarga = s => Math.max(...s.match(/0+|1+/g).map(t => t.length)), cruces = s => s.replace(/0/g, '').length;
for (let n = 1; n <= 12; n++) { const l = todas(n).map(masLarga); for (let k = 1; k <= n + 1; k++) if (!igual(ENC.pLarga(n, k), l.filter(x => x >= k).length / l.length, 1e-12)) fail('la probabilidad de una racha de', k, 'en', n, 'tiradas no es la suya'); }
const SERIES = todas(12);
for (const s of SERIES) if (ENC.larga(s) !== masLarga(s) || ENC.cruces(s) !== cruces(s) || j(ENC.rachas(s, 4)) !== j(tramos(s).filter(([a, b]) => b - a >= 3)) || j(ENC.rachas(s)) !== j(tramos(s))) { fail('las rachas de', s, 'no son las suyas'); break; }
/* La binomial: con números enteros las pequeñas, y con logaritmos de factoriales las grandes */
const elige = (n, k) => { let a = 1n; for (let i = 1n; i <= BigInt(k); i++) a = a * (BigInt(n) - i + 1n) / i; return a; };
const LF = [0], lnF = n => { while (LF.length <= n) LF.push(LF[LF.length - 1] + Math.log(LF.length)); return LF[n]; }, binom = (n, k, p) => k < 0 || k > n ? 0 : Math.exp(lnF(n) - lnF(k) - lnF(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
for (let k = 0; k <= 12; k++) if (!igual(ENC.pmf(12, k, .5), Number(elige(12, k)) / 4096, 1e-14)) fail('de doce tiradas,', k, 'cruces no salen las veces que deben');
let peorBinomial = 0;
for (const [n, p] of [[40, .3], [100, .72], [1000, .5], [2896, .749], [6029, .712]]) for (let q = -4; q <= 4; q += .5) { const k = Math.round(n * p + q * Math.sqrt(n * p * (1 - p))); peorBinomial = Math.max(peorBinomial, Math.abs(ENC.pmf(n, k, p) / binom(n, k, p) - 1)); }
if (peorBinomial > 1e-7) fail('la binomial no es la suya:', peorBinomial);
{ const t = ENC.tabla(100, .72); for (const u of [0, .001, .3, .5, .77, .999, 1 - 1e-12]) { const k = ENC.saca(t, u); if (!(ENC.hasta(t, k) > u && ENC.hasta(t, k - 1) <= u)) fail('de la tabla de una encuesta no sale lo que toca con', u); } }
/* La normal: el área bajo la campana, por Simpson */
const campana = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI), area = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
let peorNormal = 0; for (let z = -6; z <= 6; z += .25) peorNormal = Math.max(peorNormal, Math.abs(ENC.normal(z) - area(campana, -14, z)));
if (peorNormal > 1e-11 || !rel(ENC.normal(-6), area(campana, -14, -6), 1e-6)) fail('la normal no es la suya:', peorNormal);
/* El margen: en un país pequeño, el de todas las encuestas que se le pueden hacer, contadas una a una; en uno enorme, el de la
   binomial. Y abarca a 95 de cada 100 */
for (const [N, K, n] of [[40, 28, 10], [40, 28, 39], [25, 5, 12], [60, 43, 30]]) {
  const P = Array.from({ length: n + 1 }, (_, k) => k > K || n - k > N - K ? 0 : Number(elige(K, k) * elige(N - K, n - k)) / Number(elige(N, n))), m = suma(P.map((p, k) => p * k / n)), v = suma(P.map((p, k) => p * (k / n - m) ** 2));
  if (!igual(m, K / N, 1e-12) || !rel(ENC.margen(K / N, n, N), 196 * Math.sqrt(v), 1e-9)) fail('el margen en un país pequeño no es el suyo:', N, K, n);
}
if (ENC.margen(.72, 5000, 5000) !== 0) fail('preguntar a todos no debería tener margen');
if (!rel(ENC.margen(.5, 1000), 100 * 1.96 * Math.sqrt(.25 / 1000), 1e-12) || !(Math.abs(ENC.margen(.72, 1000, 50e6) - ENC.margen(.72, 1000)) < 1e-3)) fail('el margen en un país enorme no es el de la fórmula');
const abarca = (n, p) => { const m = ENC.margen(p, n) / 100 + 1e-12; let s = 0; for (let k = 0; k <= n; k++) if (Math.abs(k / n - p) <= m) s += binom(n, k, p); return s; };
for (const [n, p] of [[100, .72], [1000, .72], [4000, .72], [1000, .5]]) if (Math.abs(abarca(n, p) - .95) > .01) fail('el margen no abarca a 95 de cada 100 encuestas:', n, p, abarca(n, p));
/* Cada encuesta: a la misma semilla, lo mismo; seguir preguntando no cambia lo ya preguntado; nadie contesta más de una vez, así
   que preguntar a todos da la verdad justa; y no se sale de su tramo de la serie de la semilla */
{ const N = 5000, K = 3600, a = ENC.encuesta(814, 3, K, N), b = ENC.encuesta(814, 3, K, N), fin = ENC.PUESTO.get(N); for (const n of [100, 1000, 4000, 1e5]) a.sigue(n); b.sigue(1e5);
  if (j([...a.v]) !== j([...b.v]) || a.v[fin] !== K || a.hechos !== fin + 1) fail('una encuesta a todo el pueblo no da la verdad, o depende de cómo se pregunte'); let ya = 0; for (let i = 0; i <= fin; i++) { if (a.v[i] < ya || a.v[i] > ENC.REJILLA[i]) fail('en una encuesta hay síes de más'); ya = a.v[i]; } }
{ /* muchas a la vez: la media y lo que se separan son las que tocan, y las de dos puestos seguidos no se parecen */
  const N = 400, K = 288, n = 100, V = 6000, fila = ENC.PUESTO.get(n), l = Array.from({ length: V }, (_, i) => { const h = ENC.encuesta(7, i, K, N); h.sigue(n); return 100 * h.v[fila] / n - 72; }), s = ENC.margen(.72, n, N) / 1.96, m = suma(l) / V, v = suma(l.map(x => x * x)) / V, c = suma(l.slice(1).map((x, i) => x * l[i])) / (V - 1) / v;
  if (Math.abs(m) > 4 * s / Math.sqrt(V) || Math.abs(v / s ** 2 - 1) > 4 * Math.sqrt(2 / V) || Math.abs(c) > 4 / Math.sqrt(V)) fail('las encuestas no reparten lo que toca:', m, v / s ** 2, c); }
if (!(ENC.TRAMO > ENC.CORTES[ENC.CORTES.length - 1])) fail('una encuesta entera no cabe en su tramo de la serie');
{ const V = 6000, l = Array.from({ length: V }, (_, i) => ENC.serie(5, i, 12)), h = suma(l.map(cruces)) / 12 / V, r = l.filter(s => masLarga(s) >= 4).length / V; if (Math.abs(h - .5) > 2 / Math.sqrt(12 * V) || Math.abs(r - ENC.pLarga(12, 4)) > 2 / Math.sqrt(V)) fail('la moneda está trucada:', h, r); }
/* los cortes y la rejilla */
if (ENC.CORTES.length !== 361 || ENC.CORTES[0] !== 10 || ENC.CORTES[360] !== 100000 || ENC.CORTES.some((n, i) => i && n <= ENC.CORTES[i - 1] || n < 1e5 && cifras(n, 2) !== n)) fail('los cortes no son los números de dos cifras de 10 a 100 000');
if (ENC.CORTES.some(n => !ENC.PUESTO.has(n)) || ENC.REJILLA.some((n, i) => ENC.PUESTO.get(n) !== i || i && n <= ENC.REJILLA[i - 1])) fail('en la rejilla faltan cortes o no va en orden');
/* Dos encuestas: la probabilidad de que se separen, sumando todas las parejas que pueden salir */
for (const [a, b, d] of [[{ n: 40, p: .7 }, { n: 55, p: .75 }, 8], [{ n: 100, p: .5 }, { n: 60, p: .62 }, 12], [{ n: 30, p: .4 }, { n: 30, p: .4 }, 10]]) {
  const q = (a.n * a.p + b.n * b.p) / (a.n + b.n); let s = 0; for (let i = 0; i <= a.n; i++) for (let k = 0; k <= b.n; k++) if (Math.abs(100 * (i / a.n - k / b.n)) >= d - 1e-9) s += binom(a.n, i, q) * binom(b.n, k, q);
  if (!igual(ENC.junta(a, b), q, 1e-15) || !igual(ENC.separa(a, b, d), s, 1e-9)) fail('la probabilidad de que dos encuestas se separen no es la suya:', ENC.separa(a, b, d), s);
}
const par = (a, b) => [a, b].map(id => { const c = CIS.find(x => x.id === id); return { n: c.n, p: c.con / 100 }; });
{ const [a, b] = par('2023', '2024'), V = 200000, q = ENC.separa(a, b, 1.35), l = ENC.pares(3, a, b, V), c = l.filter(x => Math.abs(x) >= 1.35).length / V, m = suma(l) / V; if (Math.abs(c - q) > 4 * Math.sqrt(q / V) || Math.abs(m) > .02) fail('las parejas de encuestas no se separan lo que toca:', c, q, m); }
/* lo que se va una encuesta si un lado contesta más: contando a la gente que contesta. Y la vuelta */
for (const [p, r] of [[.5, 2.2], [.37, 1.5], [.72, 1.1]]) { const si = p * r, no = 1 - p, q = si / (si + no); if (!igual(ENC.sesgo(p, r), 100 * (q - p), 1e-12) || !rel(ENC.veces(p, q), r, 1e-12)) fail('lo que se va una encuesta si un lado contesta más no es lo suyo:', p, r); }
if (!rel(100 * Math.sqrt(.25 / ENC.vale(.5, 4)), 4, 1e-12)) fail('el sorteo que falla lo mismo no es el suyo');
{ const l = [0, 1, 63, 64, 4095, 587]; if (j(ENC.cuentas(ENC.escribe(l))) !== j(l)) fail('las cuentas escritas no se leen igual'); }

/* ---------- 2. las tablas de otros, contra los totales de sus archivos ---------- */
/* Contados aparte, en Python y desde los originales, sin nada de esta exposición (encuesta-NOTAS.md, «Las tablas y sus
   condiciones»). De FiveThirtyEight: encuestas, elecciones, años, la más pequeña y la mayor, y las sumas de su gente y de sus
   fallos, en centésimas de punto; cuántas quedan desde cada tamaño y cuántas de esas caen dentro del margen que se publica */
const U = ENC.urnas(TABLAS.urnas), urna = Array.from({ length: U.n }, (_, i) => ({ m: U.m[i], e: Math.round(100 * U.e[i]) })), DE538 = { n: 6789, elecciones: 1006, desde: 1998, hasta: 2022, min: 76, max: 124620, gente: 6453881, fallos: 231234, sin: 1748802 };
if (U.n !== DE538.n || TABLAS.elecciones !== DE538.elecciones || TABLAS.desde !== DE538.desde || TABLAS.hasta !== DE538.hasta || urna[0].m !== DE538.min || urna[U.n - 1].m !== DE538.max || suma(urna.map(x => x.m)) !== DE538.gente || suma(urna.map(x => x.e)) !== DE538.fallos || suma(urna.map(x => Math.abs(x.e))) !== DE538.sin) fail('las encuestas de Estados Unidos no son las de su archivo');
if (urna.some((x, i) => i && x.m < urna[i - 1].m)) fail('las encuestas de Estados Unidos no van de menos a más gente');
const cae = x => (x.e / 100) ** 2 <= 1.96 ** 2 * 2500 / x.m, desde = n => { const l = urna.filter(x => x.m >= n); return [l.length, l.filter(cae).length]; };
for (const [n, l, c] of [[0, 6789, 5125], [500, 5179, 3809], [1000, 1283, 773], [2000, 323, 143], [3000, 144, 52], [5000, 77, 23], [10000, 35, 7], [20000, 16, 1]]) if (j(desde(n)) !== j([l, c])) fail('desde', n, 'personas no aciertan las que deben:', j(desde(n)));
const TIPICO = Math.sqrt(suma(urna.map(x => (x.e / 100) ** 2)) / U.n), DE_AZAR = Math.sqrt(suma(urna.map(x => 2500 / x.m)) / U.n);
if (!igual(TIPICO, 3.3768, 1e-4) || !igual(DE_AZAR, 1.9985, 1e-4)) fail('el fallo típico, o el que daría el azar, no son los contados:', TIPICO, DE_AZAR);
/* De The Pudding: cuánta gente, las tres series más escritas, cuántas no escribió nadie y la suma de sus números; y, de cada cien
   personas, cuántas llevan una racha de 4, 5, 6 y 7 o más, cuántas reparten entre cinco y siete, cuántas seis y seis y cuántas
   empiezan por cara */
const ESCRITAS = ENC.cuentas(TABLAS.tiradas), GENTE = suma(ESCRITAS), deGente = f => 100 * suma(ESCRITAS.map((n, i) => f(SERIES[i]) ? n : 0)) / GENTE, medias = s => Math.abs(cruces(s) - 6) <= 1;
if (ESCRITAS.length !== 4096 || GENTE !== 52708 || ESCRITAS.filter(n => !n).length !== 138 || suma(ESCRITAS.map((n, i) => n * i)) !== 81756281 || ESCRITAS[parseInt('001011101001', 2)] !== 587 || ESCRITAS[0] !== 393 || ESCRITAS[parseInt('010101010101', 2)] !== 349) fail('las tiradas inventadas no son las de su archivo');
const COMO = [[s => masLarga(s) >= 4, 34.49], [s => masLarga(s) >= 5, 11.89], [s => masLarga(s) >= 6, 5.28], [medias, 80.85], [s => cruces(s) === 6, 37.4], [s => s[0] === '0', 70.96], [s => masLarga(s) >= 7, 3.01]];
for (const [f, x] of COMO) if (!igual(deGente(f), x, .006)) fail('las tiradas inventadas no reparten como en su archivo:', deGente(f), 'en vez de', x);
const CAMBIA = suma(ESCRITAS.map((n, i) => n * (tramos(SERIES[i]).length - 1))) / GENTE / 11; if (!igual(CAMBIA, .5473, 1e-4)) fail('la gente no cambia de lado las veces contadas:', CAMBIA);
/* las cien del muro reparten como todas en lo que se enseña de ellas: las seis primeras cuentas de esa lista */
const MURO = ENC.cuentas(TABLAS.gente).map(i => SERIES[i]); if (MURO.length !== MONEDA.muro || MURO.some(s => !ESCRITAS[parseInt(s, 2)])) fail('en el muro hay series que nadie escribió');
COMO.slice(0, 6).forEach(([f], i) => { const c = MURO.filter(f).length; if (c !== Math.round(deGente(f))) fail('el muro de la gente no reparte como el total en la cuenta', i + 1 + ':', c, deGente(f)); });

/* ---------- 3. las cifras publicadas, tecleadas otra vez ---------- */
/* CIS: estudio, pregunta, de qué día a qué día, entrevistas hechas, con cebolla, sin cebolla, las dos por igual, y el margen de su
   ficha técnica, que es el de dos desviaciones típicas con la opinión a medias */
const TECLEADAS = { 2023: [3419, 13, '31-7', '11-8', 4538, 70.4, 20.9, 8, 1.5], 2024: [3471, 20, '18-7', '26-7', 4024, 71.8, 21.3, 6.5, 1.6], 2025: [3521, 9, '28-7', '31-7', 2896, 74.9, 18.9, 5.8, 1.9], 2026: [3573, 12, '13-7', '21-7', 6029, 71.2, 22, 6.1, 1.3] };
if (!same(CIS.map(c => c.id), Object.keys(TECLEADAS))) fail('los veranos del CIS no son los que esta comprobación tiene tecleados');
for (const c of CIS) {
  const mio = [c.est, c.pre, c.de[1] + '-' + c.de[0], c.a[1] + '-' + c.a[0], c.n, c.con, c.sin, c.igual, c.margen]; if (j(mio) !== j(TECLEADAS[c.id])) fail('la encuesta del CIS de', c.id, 'no es la de su fuente:', j(mio));
  if (redondo(200 * Math.sqrt(.25 / c.n), 1) !== c.margen) fail('el margen del CIS de', c.id, 'no sale de su tamaño'); const suman = c.con + c.sin + c.igual; if (!(suman > 98.5 && suman <= 100)) fail('la encuesta del CIS de', c.id, 'no suma bien:', suman);
}
/* Literary Digest (1936), con los votos que da The American Presidency Project; Bradley y otros (2021), los otros dos */
if (j(GRANDES) !== j([{ id: 'digest', ano: 1936, n: 2266566, conto: [1293669, 972897], votos: [16679683, 27750866] }, { id: 'facebook', ano: 2021, n: 250000, e: 17 }, { id: 'ipsos', ano: 2021, n: 1000, e: 4.2 }])) fail('las encuestas enormes no son las de sus fuentes');
const [DIGEST] = GRANDES, deRoosevelt = ([a, b]) => b / (a + b); if (suma(DIGEST.conto) !== DIGEST.n) fail('las papeletas de la revista no suman las que son');
const DIJO = 100 * deRoosevelt(DIGEST.conto), SALIO = 100 * deRoosevelt(DIGEST.votos), VECES = ENC.veces(SALIO / 100, DIJO / 100) ** -1;
/* Lusinchi (2012): en las urnas, Roosevelt sacó 62,5 de cada 100 votos de los dos; entre la gente a la que se escribió habría tenido
   56,6, y en las papeletas que volvieron, 42,9. Lo que va de 56,6 a 42,9 lo pone quién contestó */
const LUSINCHI = { urnas: 62.5, lista: 56.6, papeletas: 42.9 }, DE_DIEZ = Math.round(10 * (LUSINCHI.lista - LUSINCHI.papeletas) / (LUSINCHI.urnas - LUSINCHI.papeletas));
if (redondo(SALIO, 1) !== LUSINCHI.urnas || redondo(DIJO, 1) !== LUSINCHI.papeletas) fail('las cuentas de 1936 no son las de Lusinchi:', SALIO, DIJO);
if (j(PAISES) !== j([{ id: 'pueblo', N: 5000 }, { id: 'ciudad', N: 100000 }, { id: 'pais', N: 50000000 }])) fail('los tamaños de país han cambiado: revisar los textos');

/* ---------- 4. lo que se ve con las semillas elegidas, y lo que dicen los textos ---------- */
const MONEDAS = Array.from({ length: MONEDA.muro }, (_, i) => ENC.serie(INICIAL.moneda, i, MONEDA.n)), cuantas = (l, f) => l.filter(f).length, conRacha = s => masLarga(s) >= MONEDA.racha;
const RACHA = 100 * ENC.pLarga(12, 4), MEDIAS = 100 * (792 + 924 + 792) / 4096, VE = { gente: [cuantas(MURO, conRacha), cuantas(MURO, medias)], moneda: [cuantas(MONEDAS, conRacha), cuantas(MONEDAS, medias)] };
if (VE.moneda[0] !== Math.round(RACHA) || VE.moneda[1] !== Math.round(MEDIAS) || MONEDA.n !== 12 || MONEDA.racha !== 4) fail('las cien series de la moneda con las que se abre no dan lo que toca de media:', j(VE.moneda), RACHA, MEDIAS);
/* las encuestas de la sala 2, tal como salen con la semilla de entrada: cuánto se va cada una, y cuántas caen dentro */
const PAIS = Object.fromEntries(PAISES.map(p => [p.id, p.N])), P = INICIAL.p / 100, HILOS = {};
for (const [id, n] of [['pais', 4000], ['pueblo', 1000], ['ciudad', 1000]]) HILOS[id] = Array.from({ length: TANDA }, (_, i) => { const h = ENC.encuesta(INICIAL.encuesta, i, Math.round(P * PAIS[id]), PAIS[id]); h.sigue(n); return h; });
const vaa = (id, n) => HILOS[id].map(h => 100 * h.v[ENC.PUESTO.get(n)] / n - INICIAL.p), mg = (id, n) => ENC.margen(P, n, PAIS[id]), dentro = (id, n) => vaa(id, n).filter(e => Math.abs(e) <= mg(id, n) + 1e-9).length;
for (const [id, n] of [['pais', 100], ['pais', 1000], ['pais', 4000], ['pueblo', 1000], ['ciudad', 1000]]) if (dentro(id, n) !== 95) fail('con la semilla de entrada no caen dentro 95 de las cien:', id, n, dentro(id, n));
const PRIMERA = vaa('pais', 1000)[0], M1 = redondo(mg('pais', 1000), 1), M4 = redondo(mg('pais', 4000), 1), MP = redondo(mg('pueblo', 1000), 1), MC = redondo(mg('ciudad', 1000), 1);
if (!(PRIMERA > 0)) fail('la primera encuesta ya no se pasa');
if (!rel(mg('pais', 4000), mg('pais', 1000) / 2, 1e-3) || !rel(mg('pais', 16000), mg('pais', 4000) / 2, 1e-3)) fail('cuatro veces más gente ya no es la mitad de margen');
if (MC !== M1 || !(MP < M1)) fail('el margen en una ciudad ya no es el del país, o en el pueblo no baja');
/* las parejas del CIS: una de cada cuántas se separa tanto si nadie cambia de idea, con dos cifras. Las cifras van redondeadas a una
   décima, así que se cuenta desde media décima menos. La comparan con la normal, que con tanta gente tiene que dar casi lo mismo */
const separa = (a, b, d = 1) => { const [x, y] = par(a, b), dif = 100 * Math.abs(y.p - x.p) - REDONDEO; return ENC.separa({ n: Math.round(x.n / d), p: x.p }, { n: Math.round(y.n / d), p: y.p }, dif); }, unaDe = q => cifras(1 / q, 2);
for (const [a, b, una] of [['2023', '2024', 5.9], ['2024', '2025', 210], ['2025', '2026', 3300], ['2023', '2025', 33000], ['2023', '2026', 2.5], ['2024', '2026', 1.8]]) {
  const [x, y] = par(a, b), q = ENC.junta(x, y), s = 100 * Math.sqrt(q * (1 - q) * (1 / x.n + 1 / y.n)), n = 2 * ENC.normal(-(100 * Math.abs(y.p - x.p) - REDONDEO) / s);
  if (unaDe(separa(a, b)) !== una || !rel(separa(a, b), n, .12)) fail('de', a, 'a', b, 'el azar no separa una de cada', una + ':', 1 / separa(a, b), 1 / n);
}
const sube = redondo(CIS[1].con - CIS[0].con, 1), baja = redondo(CIS[2].con - CIS[3].con, 1), SEIS = Math.round(1 / separa('2023', '2024')), TRES_MIL = unaDe(separa('2025', '2026')), PONDERADA = unaDe(separa('2025', '2026', 1.5));
if (!(separa('2023', '2024') > .05) || !(separa('2025', '2026') < .001) || !(1 / separa('2025', '2026', 1.5) > 100)) fail('lo que se dice de los dos cambios del CIS ya no es verdad');
/* las mil parejas que se ven al abrir dan lo que la cuenta: ni una más ni una menos de lo corriente */
{ const veo = (a, b) => { const [x, y] = par(a, b), d = 100 * Math.abs(y.p - x.p) - REDONDEO; return ENC.pares(INICIAL.dos, x, y, PARES).filter(q => Math.abs(q) >= d).length; }; if (Math.abs(veo('2023', '2024') - PARES * separa('2023', '2024')) > 4 || veo('2025', '2026') !== 0) fail('con la semilla de entrada, las mil parejas no dan lo que toca:', veo('2023', '2024'), veo('2025', '2026')); }
/* las de verdad y las enormes */
const [N538, SI538] = desde(0), DE_CIEN = Math.round(100 * SI538 / N538), [CINCO] = desde(5000), [VEINTE] = desde(20000), FALLO = redondo(SALIO - DIJO, 1), VECES1 = redondo(VECES, 1);
if (DE_CIEN !== 75) fail('ya no caen dentro 75 de cada 100');
if (!(DIGEST.n > 2e6 && ENC.margen(SALIO / 100, DIGEST.n) < .1 && DIJO < 45 && SALIO > 60)) fail('lo que se dice de la revista ya no es verdad');
if (-RECORRIDO.find(p => p.id === 'grandes').r !== VECES1 || !(Math.abs(ENC.sesgo(.5, VECES1) - FALLO) < 1)) fail('la parada de las enormes no pone las veces que dice, o el embudo no llega a la revista:', VECES1, ENC.sesgo(.5, VECES1), FALLO);
if (!(GRANDES[2].e > ENC.margen(.5, GRANDES[2].n) && GRANDES[2].e < GRANDES[1].e / 3)) fail('lo que se dice de Ipsos ya no es verdad');
/* «casi ninguna llega a las decenas de miles» y «las grandes son pocas»: las de 10 000 o más no llegan a una de cada cien, y las de
   5 000 o más, a dos */
if (!(desde(10000)[0] / N538 < .01 && CINCO / N538 < .02)) fail('las encuestas grandes ya no son pocas');
/* «más de la mitad de las rachas de cinco o más»; y que preguntar a la gente es cambiar de lado algo más que una moneda */
if (!(deGente(s => masLarga(s) >= 5) < 50 * ENC.pLarga(12, 5) && CAMBIA > .5)) fail('lo que se dice de quien inventa ya no es verdad');
/* Silver (2024): 249 encuestas de unas 800 personas; con un empate y sin arreglos, a 2,5 puntos o menos caería el 55 % */
const SILVER = { todas: 249, juntas: 193, toca: .55, puntos: 2.5 }; if (!(SILVER.juntas > 1.3 * SILVER.toca * SILVER.todas)) fail('las encuestas de Silver ya no son demasiado iguales');

/* ---------- 5. los datos: lo que se elige y lo que enseña el recorrido ---------- */
const sinRepetir = l => new Set(l).size === l.length, valeN = n => ENC.CORTES.includes(n), enAno = id => CIS.some(c => c.id === id), enPaso = r => igual((Math.abs(r) - 1) / RESPONDE.paso, Math.round((Math.abs(r) - 1) / RESPONDE.paso), 1e-9) && Math.abs(r) >= 1 && Math.abs(r) <= RESPONDE.max;
if (j(VISTAS) !== j(['moneda', 'encuesta', 'dos'])) fail('las salas han cambiado: revisar esta comprobación');
for (const [que, l, z] of [['fichas', FICHAS, true], ['notas', NOTAS, true], ['paradas', RECORRIDO], ['países', PAISES], ['veranos', CIS]]) { if (!sinRepetir(l.map(x => x.id))) fail('hay', que, 'repetidas'); if (z) for (const x of l) if (!CERTEZAS.includes(x.z)) fail('la certeza de', x.id, 'no existe:', x.z); }
if (GRANDES.some(g => !FICHAS.some(f => f.id === g.id))) fail('una encuesta enorme no tiene ficha');
if (!valeN(INICIAL.n) || !valeN(INICIAL.desde) || !valeN(DESDE.min) || !valeN(DESDE.max) || INICIAL.desde !== DESDE.min || desde(DESDE.min)[0] !== N538 || desde(DESDE.max)[0] < 10 || !(INICIAL.p >= VERDAD.min && INICIAL.p <= VERDAD.max) || !(INICIAL.k <= MAX && TANDA <= MAX) || !PAIS[INICIAL.pais] || !enAno(INICIAL.a) || !enAno(INICIAL.b) || !(INICIAL.a < INICIAL.b) || INICIAL.r !== 1 || INICIAL.modo !== 'tortilla') fail('lo de entrada no vale');
if (['moneda', 'tira', 'encuesta', 'dos'].some(k => !Number.isInteger(INICIAL[k]) || INICIAL[k] < 1 || INICIAL[k] > SEMILLAS)) fail('una semilla de entrada no vale');
/* en el embudo caben todas las de verdad, a lo alto; y las enormes, también a lo ancho */
if (!(EMBUDO.urnas[0] < DE538.min && EMBUDO.urnas[1] > DIGEST.n) || Math.max(FALLO, GRANDES[1].e) > EMBUDO.puntos || EMBUDO.sala[0] !== ENC.CORTES[0] || EMBUDO.sala[1] !== ENC.CORTES[360]) fail('el embudo no llega a todo lo que enseña');
const CAMPOS = { moneda: ['ver', 'foco'], encuesta: ['k', 'n', 'pais', 'foco'], dos: ['modo', 'a', 'b', 'r', 'foco'] };
for (const p of RECORRIDO) {
  if (!VISTAS.includes(p.vista) || Object.keys(p).some(k => !['id', 'vista', ...CAMPOS[p.vista]].includes(k))) { fail('la parada', p.id, 'pide algo que su sala no tiene'); continue; }
  if ('n' in p && !valeN(p.n) || 'k' in p && !(p.k >= 1 && p.k <= MAX) || 'pais' in p && !PAIS[p.pais] || 'r' in p && !enPaso(p.r) || 'a' in p && !(enAno(p.a) && enAno(p.b) && p.a < p.b) || p.vista === 'dos' && !['tortilla', 'urnas'].includes(p.modo) || p.vista === 'encuesta' && !p.k) fail('la parada', p.id, 'pone algo que no vale');
}
if (RECORRIDO.map(p => VISTAS.indexOf(p.vista)).some((v, i, l) => i && v < l[i - 1]) || RECORRIDO[0].id !== 'inventa' || RECORRIDO[0].ver || !RECORRIDO[1].ver) fail('el recorrido no va de sala en sala, o no empieza por inventar');
/* y no acaba en que las encuestas no sirven: la última parada es la pequeña que casi acertó, con el embudo en su sitio */
{ const u = RECORRIDO[RECORRIDO.length - 1]; if (u.id !== 'mil' || u.modo !== 'urnas' || 'r' in u || u.foco !== 'grandes') fail('el recorrido no acaba en la encuesta pequeña que casi acertó'); }

/* ---------- 6. plantilla y lógica ---------- */
const tpl = read('encuesta-template.html'), app = read('encuesta-app.js'), css = read('encuesta-styles.css'), build = read('encuesta-build.js'), codigo = app.replace(/\/\*[\s\S]*?\*\//g, '');
const MARCAS = ['BASE', 'TEXTOS', 'MAT', 'DATA', 'APP'];
for (const m of MARCAS.concat('CSS', 'NOTAS', 'CABECERA', 'IDIOMA', 'EXPO:abuelos', 'EXPO:ondas')) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">') || tpl.split('{{ERRORES}}').length !== 3) fail('la plantilla debe declarar el idioma y llevar el aviso de errores en sus dos ventanas');
if (MARCAS.some((m, i) => i && tpl.indexOf('{{' + m + '}}') < tpl.indexOf('{{' + MARCAS[i - 1] + '}}'))) fail('la plantilla debe cargar en este orden:', MARCAS.join(', '));
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"')) fail('la plantilla debe tener la pestaña de la sala', v);
if (!/MAT: \['\.\.\/base\/base-azar\.js', 'encuesta-mat\.js'\],/.test(build) || !/DATA: \['encuesta-tablas\.js', 'encuesta-data\.js'\],/.test(build) || !/vecinas: \['abuelos', 'ondas'\]/.test(build)) fail('encuesta-build.js debe poner el azar de la base, las tablas y los datos, y declarar a sus dos vecinas');
if (!/ partes: 'modos',/.test(build)) fail('encuesta-build.js debe dar el nombre de lo que se compara en la sala 3, para que también la abra');
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* los textos que pide la lógica: los que nombra y los que salen de una clave calculada, que van aquí uno a uno */
const CALCULADAS = {
  "T.ui[p.q > .05 ? 'lec.puede' : 'lec.no']": ['lec.puede', 'lec.no'], "T.ui[S.t.length === MONEDA.n ? 'inventar' : 'inventar.mia']": ['inventar', 'inventar.mia'], "T.ui[m.s + corto]": ['cv.gente', 'cv.gente.c', 'cv.cien', 'cv.cien.c'],
  "T.ui['escena.' + (S.vista === 'dos' && S.modo === 'urnas' ? 'urnas' : S.vista)]": VISTAS.concat('urnas').map(v => 'escena.' + v), "T.ui[c === '0' ? 'cara' : 'cruz']": ['cara', 'cruz'],
  "T.ui['ta.' + k]": ['ano', 'entrevistas', 'con', 'sin', 'igual', 'margen'].map(k => 'ta.' + k), "T.ui['fi.' + k]": ['gente', 'suyo', 'fallo', 'dijo', 'salio', 'vale', 'veces', 'encuestas', 'elecciones', 'anos', 'dentro', 'tipico', 'azar', 'semilla'].map(k => 'fi.' + k),
  'T.ui[k]': ['cv.tu', 'cv.moneda', 'cv.gente', 'cv.cien'], 'T.ui[m.s]': ['cv.gente', 'cv.cien'],
};
const pide = [...codigo.matchAll(/T\.ui\[(?:'([^']+)'|(?:[^\[\]]|\[[^\]]*\])+?)\]/g)].map(m => [m[0], /^T\.ui\['[^']+'\]$/.test(m[0]) ? m[1] : null]);
for (const x of new Set(pide.filter(q => q[1] === null).map(q => q[0]))) if (!(x in CALCULADAS)) fail('encuesta-app.js pide un texto con una clave calculada que esta comprobación no sigue:', x);
for (const x of Object.keys(CALCULADAS)) if (!pide.some(q => q[0] === x)) fail('encuesta-app.js ya no pide textos con', x);
/* de las claves calculadas, las listas que las rellenan están en la lógica */
for (const [que, l] of [['ta.', CALCULADAS["T.ui['ta.' + k]"]], ['fi.', CALCULADAS["T.ui['fi.' + k]"]]]) for (const k of l) if (!codigo.includes("'" + k.slice(que.length) + "'")) fail('encuesta-app.js no enseña', k);
const uiApp = [...new Set(pide.map(q => q[1]).filter(Boolean).concat(...Object.values(CALCULADAS)))];
const fApp = [...new Set([...codigo.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))]; if (/T\.f\[/.test(codigo)) fail('encuesta-app.js elige frases de una manera que esta comprobación no sigue');
for (const nombre of ['encuesta-app.js', 'encuesta-mat.js', 'encuesta-data.js', 'encuesta-tablas.js']) if (/[áéíóúñ¿¡]/i.test(read(nombre).replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en encuesta-textos.<idioma>.js)');
/* fuera de los marcadores, de los scripts y de los estilos, la plantilla no lleva más letras que los nombres de las teclas
   (<kbd>) y los números de las salas; y los rótulos que no se ven (aria-label, title…) son marcadores */
{ const limpio = tpl.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<kbd>[^<]*<\/kbd>/g, '');
  for (const m of limpio.replace(/\{\{[^{}]*\}\}/g, '').matchAll(/>([^<]*)</g)) if (/\p{L}/u.test(m[1])) fail('la plantilla lleva texto fuera de los marcadores:', m[1].trim());
  for (const m of limpio.matchAll(/\s(aria-label|title|alt|placeholder)="([^"]*)"/g)) if (/\p{L}/u.test(m[2].replace(/\{\{[^{}]*\}\}/g, ''))) fail('la plantilla lleva un rótulo sin marcador:', m[0].trim()); }
/* La cifra que hay junto a un mando es un <output>, que se anuncia solo detrás de la del propio mando: va oculta a la voz. Y cada mando dice de dónde a
   dónde va, que en su sitio lo que expone el navegador son sus puestos. Lo que se esconde a la vista (.sr) no se parte en renglones de una palabra */
{ const salidas = [...tpl.matchAll(/<output [^>]*>/g)].map(m => m[0]), mandos = [...tpl.matchAll(/<input type="range"[^>]*>/g)].map(m => m[0]);
  if (mandos.length !== 4 || salidas.length !== mandos.length || salidas.some(s => !/ aria-hidden="true"/.test(s))) fail('la cifra de cada mando debe llevar aria-hidden="true"');
  for (const m of mandos) { const id = (/ aria-describedby="([^"]+)"/.exec(m) || [])[1]; if (!id || !tpl.includes('<span id="' + id + '" hidden></span>') || !codigo.includes("txt($('#" + id + "'), ")) fail('un mando no dice de dónde a dónde va:', m); }
  if (!/\n\.sr\{[^}]*white-space:nowrap/.test(css)) fail('lo que va oculto a la vista (.sr) debe llevar white-space:nowrap'); }
/* los dos veranos llevan en su ficha el color que tienen en el dibujo */
{ const col = k => (new RegExp(k + ": '(#[0-9a-f]{6})'").exec(app) || [])[1], en = k => (new RegExp('--' + k + ':(#[0-9a-f]{6})').exec(css) || [])[1];
  if (!/DE_A = COL\.cian, DE_B = COL\.naranja;/.test(app) || !col('cian') || en('de-a') !== col('cian') || en('de-b') !== col('naranja')) fail('los veranos elegidos no llevan los colores del dibujo:', en('de-a'), en('de-b')); }
/* un texto se parte en renglones con la letra con que se va a escribir, así que solo lo parte quien la pone */
{ const parte = codigo.split('\n').filter(l => /\brenglones\(/.test(l)); if (parte.length !== 2 || !/for \(const \[t, c\] of lineas\)/.test(parte[0]) || !/cv\.haz\.d/.test(parte[1])) fail('encuesta-app.js parte un texto en renglones fuera de cifra() y de dibEscribe(): con otra letra puesta, un renglón puede no caber y no se escribe'); }
/* cualquier selector por id que escriba la lógica tiene que existir en la plantilla (los colores, que también empiezan por
   «#», no cuentan; «t-» se completa con la sala) */
{ const color = /^([0-9a-f]{3}|[0-9a-f]{6})$/, ids = [...new Set([...app.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))].filter(id => !color.test(id));
  if (ids.length < 40) fail('la comprobación ya no encuentra los ids que busca encuesta-app.js:', ids.length);
  for (const id of ids) if (!/-$/.test(id) && !tpl.includes('id="' + id + '"')) fail('encuesta-app.js busca #' + id + ' y la plantilla no lo tiene'); }
/* la memoria, siempre dentro de try/catch; y lo que trae un enlace se busca en catálogos sin prototipo («pais=constructor» no
   es un país) y sus números, entre sus límites */
{ const usos = (codigo.match(/localStorage\./g) || []).length, guardados = (codigo.match(/try\s*\{[^{}]*localStorage\./g) || []).length;
  if (usos < 2 || usos !== guardados) fail('encuesta-app.js debe usar localStorage dentro de try/catch, para leer y para guardar:', usos, guardados);
  if (!/const porId = l => \{ const o = Object\.create\(null\);/.test(app) || !/const PAIS = porId\(PAISES\), ANO = porId\(CIS\), FICHA = porId\(FICHAS\), MODO = porId\(\['tortilla', 'urnas'\]/.test(app)) fail('encuesta-app.js debe buscar lo que trae un enlace en catálogos sin prototipo');
  if (!/\nfunction leer\(str\) \{[\s\S]*?if \(!VISTAS\.includes\(v\)\) return null;[\s\S]*?const o = Object\.create\(null\);[\s\S]*?\n\}\n/.test(app)) fail('encuesta-app.js debe leer el enlace en un objeto sin prototipo');
  for (const trozo of ["v = pide in MODO ? 'dos' : pide", 'o.pais in PAIS ? o.pais : INICIAL.pais', 'o.modo in MODO ? o.modo : INICIAL.modo', 'o.a in ANO ? o.a : INICIAL.a', 'o.b in ANO ? o.b : INICIAL.b', 'S.n = Math.min(corteDe(o.n, CORTES, INICIAL.n), habitantes());', 'corteDe(o.desde, DESDES, INICIAL.desde)', 'entre(o.p, VERDAD.min, VERDAD.max, INICIAL.p)', 'entre(o.k, 1, MAX, INICIAL.k)', 'Number.isInteger(x) && x >= 1 && x <= SEMILLAS ? x : no', '/^[01]{1,12}$/.test(o.t ||', 'clamp(Math.abs(r), 1, RESPONDE.max)']) if (!codigo.includes(trozo)) fail('encuesta-app.js ya no valida lo que trae el enlace, o lo hace de otra manera: revisar esta comprobación:', trozo); }
/* El toque en el visor. En una pantalla táctil el navegador manda detrás un «mousedown» y un «click» al mismo punto, y ahí
   está ya la ficha que se acaba de abrir: el visor los anula en el «touchend» y, por si llegan, el click que no cae en él se
   descarta. Y el visor, que ocupa toda la ventana, no escucha el «click»: con ese listener el navegador deja de corregir el
   toque que cae junto a un botón. */
{ const fin = (/\nfunction finArr\(e\) \{\n([\s\S]*?)\n\}\n/.exec(app) || [])[1] || '', quita = (/\naddEventListener\('click', e => \{([^]*?)\}, true\);/.exec(app) || [])[1] || '';
  if (!/if \(e\.pointerType !== 'touch'\) return;[\s\S]*atendido = performance\.now\(\);\s*$/.test(fin) || !/\nstage\.addEventListener\('pointerup', finArr\); stage\.addEventListener\('pointercancel', finArr\);/.test(app)) fail('encuesta-app.js: el visor debe acabar el toque en «pointerup» y en «pointercancel» y, si es un dedo, apuntar la hora en «atendido»');
  if (/(cv|stage|\$\('#stage'\)|\$\('#scene'\))\.addEventListener\('click'/.test(app)) fail('encuesta-app.js: el visor no debe escuchar «click»');
  /* un peso de letra que solo usa el dibujo llega cuando ya está pintado: sin esto, algún rótulo se queda con la letra del sistema */
  if (!/document\.fonts\.ready\.then\(\(\) => \{ measure\(\); \}\)/.test(app) || !/document\.fonts\.addEventListener\('loadingdone', \(\) => \{ measure\(\); \}\)/.test(app)) fail('encuesta-app.js debe volver a pintar cuando llega una tipografía');
  if (!/\nstage\.addEventListener\('touchend', e => \{\s*if \(atendido && e\.cancelable\) e\.preventDefault\(\);\s*\}, \{ passive: false \}\);/.test(app) || !/\naddEventListener\('pointerdown', \(\) => \{\s*atendido = 0;\s*\}, true\)/.test(app)) fail('encuesta-app.js: falta anular lo que el navegador manda detrás de un toque ya atendido, o ponerlo a cero con cada toque nuevo');
  if (!/atendido = 0;/.test(quita) || !/e\.target !== stage/.test(quita) || !/e\.stopPropagation\(\)/.test(quita) || !/e\.preventDefault\(\)/.test(quita)) fail('encuesta-app.js: falta el «click» en captura que descarta el que llega tras un toque atendido y no cae en el visor'); }
/* los pasos de aprieto y sus mínimos: cada clase existe en los estilos, y los mínimos bajan */
{ const m = /const APRIETO = \[([^\]]*)\], MINIMO = \{([^}]*)\}, BAJO = \[([\d, ]+)\]/.exec(app), clases = m ? [...m[1].matchAll(/'(\w+)'/g)].map(x => x[1]) : [], bajan = s => { const n = (s || '').split(',').map(Number); return n.length === clases.length && n.every((x, i) => x > 0 && (!i || x < n[i - 1])); };
  if (clases.length < 3 || clases.some(c => !css.includes('.' + c + ' ') && !css.includes('.' + c + '.'))) fail('encuesta-app.js y encuesta-styles.css no hablan de los mismos pasos de aprieto');
  for (const v of VISTAS) if (!m || !bajan((new RegExp(v + ': \\[([\\d, ]+)\\]').exec(m[2]) || [])[1])) fail('los mínimos de la sala', v, 'deben ser uno por paso y de más a menos'); if (!m || !bajan(m[3])) fail('los mínimos de la disposición baja deben ser uno por paso y de más a menos');
  const e = [...((/ESTRECHA = \[([^\]]*)\]/.exec(app) || [])[1] || '').matchAll(/'(\w+)'/g)].map(x => x[1]); if (!e.length || e.some(c => !css.includes('.low.' + c + ' '))) fail('encuesta-app.js y encuesta-styles.css no hablan de los mismos pasos para que los mandos quepan en una línea'); }
/* lo que marca el dibujo es lo que dice la cuenta: el eje de los veranos los contiene con su margen, y el montón de parejas llega
   más allá de la mayor diferencia entre dos */
{ const m = /const EJE_CIS = \[(\d+), (\d+)\], CAJA_PAR = (\.\d+), TOPE_PAR = ([\d.]+)/.exec(app); if (!m || CIS.some(c => c.con - c.margen < +m[1] || c.con + c.margen > +m[2]) || !(+m[4] > Math.max(...CIS.map(c => c.con)) - Math.min(...CIS.map(c => c.con)))) fail('el eje de los veranos, o el de las parejas, se queda corto'); }
/* las notas del sitio conocen esta exposición con las rutas del ensamblado, y aceptan los enlaces que escribe encuesta-app.js
   (estado()) y ninguno que no valga */
{
  const NOTASLIB = require('../notas/notas-lib.js'), EX = NOTASLIB.datos().EXPOS.encuesta, rutas = (/routes: (\{[^}]*\})/.exec(build) || [])[1];
  if (!EX) fail('notas-data.js no conoce esta exposición');
  else {
    if (!rutas || j(EX.rutas) !== j(new Function('return ' + rutas)()) || !/notas: 'encuesta'/.test(build)) fail('las rutas de la exposición en notas-data.js no son las de encuesta-build.js');
    const d = NOTASLIB.expo('encuesta');
    const si = ['moneda', 'moneda&t=0101', 'moneda&t=001011101001', 'moneda&ver=1', 'moneda&ver=1&s=7&u=99999', 'encuesta', 'encuesta&n=4000&k=100', 'encuesta&p=50&pais=pueblo&s=3&k=200', 'encuesta&n=5000&pais=pueblo', 'encuesta&n=100000&pais=ciudad', 'dos', 'dos&b=2026', 'dos&a=2025&b=2026&s=9', 'dos&modo=urnas', 'dos&modo=urnas&desde=20000&r=-2.2', 'dos&modo=urnas&r=1.05', 'dos&modo=urnas&r=2.5'];
    const no = ['', 'nada', 'encuestas', 'moneda&t=', 'moneda&t=012', 'moneda&t=0010111010010', 'moneda&ver=0', 'moneda&ver=si', 'moneda&s=0', 'moneda&s=100000', 'moneda&n=100', 'moneda&__proto__=1', 'encuesta&n=1234', 'encuesta&n=0100', 'encuesta&n=9', 'encuesta&n=6000&pais=pueblo', 'encuesta&p=49', 'encuesta&p=96', 'encuesta&p=72.5', 'encuesta&pais=constructor', 'encuesta&k=0', 'encuesta&k=201', 'encuesta&k', 'dos&a=2022', 'dos&a=2025', 'dos&a=2026&b=2025', 'dos&b=toString', 'dos&modo=tortillas', 'dos&modo=urnas&a=2023', 'dos&modo=urnas&desde=60', 'dos&modo=urnas&desde=21000', 'dos&modo=urnas&r=2.55', 'dos&modo=urnas&r=1.02', 'dos&modo=urnas&r=0.5', 'dos&modo=urnas&r=si', 'dos&r=2'];
    for (const h of si) if (!EX.vale(d, h)) fail('notas-data.js rechaza un enlace que vale:', h);
    for (const h of no) if (EX.vale(d, h)) fail('notas-data.js acepta un enlace que no vale:', h);
  }
  /* y cada vecina se abre por lo que dice el enlace: otro sorteo con semilla, y otra curva que solo se conoce a saltos */
  for (const [id, h] of [['abuelos', 'herencia'], ['ondas', 'muestras']]) {
    if (!tpl.includes('href="{{EXPO:' + id + '}}#' + h + '"')) fail('el enlace con', id, 'debe abrirla en', h);
    if (!NOTASLIB.datos().EXPOS[id].vale(NOTASLIB.expo(id), h)) fail(id, 'no entiende el enlace', h);
    /* y enlaza de vuelta, desde su ayuda, con una vista que existe aquí */
    const vuelta = (/<p class="lee">[^\n]*href="\{\{EXPO:encuesta\}\}#([^"]*)"/.exec(read('../' + id + '/' + id + '-template.html')) || [])[1];
    if (!vuelta || !EX || !EX.vale(NOTASLIB.expo('encuesta'), vuelta)) fail(id, 'no enlaza de vuelta con una vista de esta exposición:', vuelta);
  }
}

/* ---------- 7. textos: un archivo por idioma; el español es la referencia ---------- */
const bctx = {}; vm.createContext(bctx);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', bctx);
const langs = fs.readdirSync(here).map(f => (f.match(/^encuesta-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta encuesta-textos.es.js');
/* Las cifras que dice cada texto, vueltas a calcular o tecleadas otra vez de su fuente. Son todas: un texto que diga una cifra
   que no esté aquí es un error. Las cantidades vagas («decenas de miles») van como las escribe base-cifras.js */
const N12 = MONEDA.n, CIEN = 100, R4 = MONEDA.racha, SALA2 = VISTAS.indexOf('encuesta') + 1, DOS = 2, MIL = PARES, PAIS_INV = [INICIAL.p, CIEN], ANCHO = { ventaja: 2 * redondo(ENC.margen(.52, 1000), 1), uno: redondo(ENC.margen(.52, 1000), 1), sigmas: redondo(200 * Math.sqrt(.25 / 1000), 1) };
if (MURO.length !== CIEN || MONEDA.muro !== CIEN || TANDA !== CIEN || redondo(ENC.margen(.52, 1000) * 2, 1) !== 6.2 || !(4 < ANCHO.ventaja)) fail('el muro, la tanda o el margen de una ventaja ya no son los que dicen los textos');
const DEBE = {
  'ui «descripcion»': [N12, CIEN, DE_CIEN, 95], 'ui «subtitulo»': [DOS], 'ui «escena.moneda»': [DOS, CIEN], 'ui «escena.dos»': [CIS.length, MIL, DOS],
  'ui «sala.dos»': [DOS], 'ui «series»': [CIEN], 'ui «cien»': [TANDA], 'ui «mil»': [MIL], 'ui «anos»': [DOS],
  'ui «cv.haz»': [N12], 'ui «cv.haz.c»': [N12], 'ui «cv.gente»': [CIEN], 'ui «cv.cien»': [CIEN], 'ui «cv.conracha»': [R4], 'ui «cv.conracha.c»': [R4], 'ui «cv.conracha.cc»': [R4],
  'ui «cv.noventa»': [95, 100], 'ui «cv.noventa.c»': [95, 100], 'ui «cv.noventa.cc»': [95, 100], 'ui «cv.cero»': [ENC.margen(.72, PAIS.ciudad, PAIS.ciudad)], 'ui «lec.todos»': [ENC.margen(.5, PAIS.pueblo, PAIS.pueblo)], 'ui «cv.pares»': [MIL], 'ui «cv.pares.c»': [MIL], 'ui «cv.serian»': [95], 'ui «cv.serian.c»': [95], 'ui «lec.solo»': [95, 100],
  'ui «ayuda.moneda»': [N12, CIEN, R4], 'ui «ayuda.dos»': [DOS, MIL], 'ui «ayuda.altos»': [10], 'ui «ayuda.espacio»': [MIL], 'ui «ayuda.c»': [CIEN], 'ui «ayuda.rigor»': [SALA2, MIL],
  'fichas.gente.n': [N12], 'fichas.gente.d': [2022, N12, GENTE, CIEN], 'fichas.gente.f': [2026],
  'fichas.sorteo.d': [4000, 1000, 3000], 'fichas.sorteo.f': [95, 100], 'fichas.cis.d': [CIS.length, DOS], 'fichas.cis.f': CIS.map(c => c.est), 'fichas.urnas.d': [21, DOS],
  'fichas.digest.n': [1936], 'fichas.digest.d': [10e6, 2, DE_DIEZ, 10], 'fichas.digest.f': [2012],     /* papeletas enviadas y devueltas, en millones: Lusinchi (2012) */
  'fichas.facebook.n': [2021], 'fichas.facebook.d': [250000, 2021, 17, 10], 'fichas.facebook.f': [2021], 'fichas.ipsos.n': [2021], 'fichas.ipsos.d': [1000, 4.2, redondo(ENC.margen(.5, 1000), 1), 10, 11], 'fichas.ipsos.f': [2021],
  'grandes.digest': [1936], 'grandes.facebook': [2021], 'grandes.ipsos': [2021],
  'notas.suelo': [2018, 4000, 3.5],                                                                    /* Shirani-Mehr y otros (2018): 4 221 encuestas, 3,5 puntos, el doble que el azar */
  'notas.ventaja': [1000, 52, 48, ANCHO.uno, ANCHO.ventaja, 4], 'notas.sigmas': [95.5, 2, 95, 1000, ANCHO.sigmas, redondo(ENC.margen(.5, 1000), 1)], 'notas.peso': [2025, 2026, PONDERADA, TRES_MIL],
  'notas.pregunta': [46, 100, 62, 62 - 46, 1941],                                                      /* Rugg (1941); sin quienes no opinaban son 54 y 75, que es como más se cita */
  'notas.corregir': [5, 2016, 4, 867, 1],                                                              /* The New York Times, 20 de septiembre de 2016: +4, +3, +1, +1 y -1 */
  'notas.iguales': [2024, SILVER.todas, SILVER.juntas, SILVER.puntos, Math.round(SILVER.toca * SILVER.todas), 2025],   /* 2025: el informe de la AAPOR */
  'notas.moneda': [350757, 50.8, 100, 2025],                                                           /* Bartoš y otros (2025) */
  'notas.inventar': [2, Math.round(100 * CAMBIA), 100, 50, 5], 'notas.pocas': [N538, CINCO, 5000, VEINTE, 20000], 'notas.tortilla': [SALA2, ...PAIS_INV], 'notas.fuera': [CIS.length],
  'pasos.inventa.d': [N12, CIEN], 'pasos.rachas.d': [CIEN, VE.gente[0], R4, VE.moneda[0], 2, 3], 'pasos.reparto.d': [CIEN, VE.gente[1], 5, 7, VE.moneda[1]],
  'pasos.una.d': [...PAIS_INV, INICIAL.n, redondo(PRIMERA, 1)], 'pasos.cien.n': [CIEN], 'pasos.cien.d': [M1, dentro('pais', 1000), CIEN, CIEN - dentro('pais', 1000)], 'pasos.iguales.d': [CIEN, INICIAL.n],
  'pasos.cuadruple.n': [4], 'pasos.cuadruple.d': [4000, INICIAL.n, M1, M4, 16000, '~1e4'], 'pasos.pais.d': [PAIS.pueblo, 1000, PAIS.pueblo / 1000, M1, MP, PAIS.ciudad, PAIS.pais],
  'pasos.sube.d': [2023, 2024, sube, SEIS], 'pasos.baja.d': [2025, 2026, baja, TRES_MIL], 'pasos.urnas.d': [95, 100, DE_CIEN], 'pasos.grandes.d': [1936, 2e6, FALLO, VECES1],
  'pasos.mil.n': [1000], 'pasos.mil.d': [2021, GRANDES[1].n, GRANDES[1].e, GRANDES[2].n, GRANDES[2].e],
};
/* Dos juegos de argumentos por frase, ya escritos como los escribiría la base en cada idioma: con uno solo, una cifra tecleada
   en una traducción que coincidiera con la de prueba pasaría por buena. Lo que decide cómo se dice (el signo, si es uno solo) va
   sin escribir, y hay un caso para cada manera */
const ARGS = (F, T) => {
  const n = F.fmtCount, d1 = x => F.fixed(x, 1), pt = x => T.f.puntos(d1(x), x === 1), pc = (x, d) => F.pct(x / 100, d), e = x => F.fixed(x, 0);
  return {
    paso: [[3, 12], [11, 12]], puntos: [[d1(2.8), false], [d1(1), true]], personas: [[n(4000)], [n(120)]], veces: [[F.num(2.2), 1], [F.num(1.35), -1], [F.num(1), 0]], vecesMas: [[d1(2.2)], [d1(3.4)]],
    vaz: [['0', 3, 12], ['1', 11, 12], ['', 0, 12]], dias: [[[7, 31], [8, 11]], [[7, 18], [7, 26]]], mas: [[d1(1.5)], [pt(2.8)]], alcance: [[n(10), T.f.personas(n(100000))], [pc(50), pc(95)]], alcanceR: [[F.num(2.5)], [F.num(1.8)]],
    cvRacha: [['5'], ['7']], cvReparto: [['6', '6'], ['9', '3']], cvDe: [['34', '100'], ['0', e(1000)]], cvEstas: [['34', '100'], ['55', '99']], cvCada: [['75', '100'], ['44', '99']], cvMedias: [['81', '100'], ['61', '99']], cvMediasC: [['81', '100'], ['61', '99']], cvMediasCC: [['81'], ['61']],
    cvEsta: [[pt(1.2), 12], [pt(3.6), -36], [pt(0), 0]], cvFuera: [['5'], ['7']], cvAl: [[n(1000)], [n(120)]], cvAlC: [[n(1000)], [n(120)]], cvSeparan: [[d1(1.4)], [d1(3.7)]], cvSeparanC: [[d1(1.4)], [d1(3.7)]], cvUna: [['6'], [e(3300)]], cvUnaC: [['6'], [e(3300)]],
    cvDesde: [[n(5000)], [n(700)]], cvMenos: [['20'], ['15']], cvMas: [['20'], ['15']], cvEncuestas: [[e(6789)], ['77']], cvUrnas: [[1998, 2022], [2000, 2020]].map(l => l.map(String)), cvTuerce: [[F.num(2.2), true], [F.num(1.35), false]],
    taRacha: [['4'], ['6']], taReparto: [['6', '6'], ['5', '7']],
    lecEscribe: [[e(52708)], [e(41330)]], lecTuya: [['3'], ['5']], lecMoneda: [[true, '45', false], [false, '27', false], [false, '180', true], [true, e(2000), true]], lecIguales: [[587, '587', e(52708), '13'], [1, '', e(52708), '13'], [0, '', e(41330), '12']], lecRachas: [['34', '55'], ['31', '52']],
    lecPreguntando: [[n(1000), '100'], [n(120), '']], lecCien: [['95', '100', pt(4.3)], ['40', '41', ''], ['93', '101', pt(3.6)]], lecUna: [[pc(73.2, 1), pt(1.2), 12], [pc(70, 1), pt(2), -20], [pc(72, 1), '', 0]], lecMargen: [[n(1000), pt(2.8)], [n(120), pt(8)]], lecMargenC: [[n(1000), pt(2.8)], [n(120), pt(8)]], lecOtro: [[1, ''], [7, '7']],
    lecPueblo: [[n(5000), pc(20)], [n(100000), pc(6)]], lecTortilla: [['2023', '2024', pt(1.4), 14], ['2025', '2026', pt(3.7), -37]], lecAzar: [['6'], [e(3300)]], lecResponde: [[F.num(2.2), true, pt(18.8)], [F.num(1.35), false, pt(7.4)]], lecRespondeC: [[true, pt(18.8)], [false, pt(7.4)]],
    lecUrnas: [[e(6789), '', '75', '100'], ['323', n(2000), '44', '100'], ['16', n(20000), '1', '16']], lecUrnasC: [[e(6789), '', '75', '100'], ['323', n(2000), '44', '100'], ['16', n(20000), '1', '16']],
  };
};
/* las cifras que una frase pone por su cuenta, además de las que recibe escritas */
const PONE = { vaz: (c, n, de) => [n, de], paso: (i, n) => [i, n], dias: ([, a], [, b]) => [a, b], lecEscribe: () => [2022], lecMoneda: (c, q, una) => una ? [] : [100], lecRachas: () => [4, 100], lecMargen: () => [95, 100], lecAzar: () => [2] };
/* y las que recibe y no dice: el lado que ha caído, lo que sobra cuando todos contestan por igual o la encuesta clava la verdad, y cuántas encuestas son, que la breve calla */
const CALLA = { vaz: a => a.slice(1), veces: a => a[1] === 0 ? [] : a, cvEsta: a => a[1] === 0 ? [] : a, lecUrnasC: a => a.slice(1) };
/* lo mismo dicho de más largo a más corto: el dibujo, y la lectura si no le cabe ni la primera frase, ponen lo primero que cabe */
const CORTAS = [['ui', 'cv.haz', 'cv.haz.c'], ['ui', 'cv.haz.d', 'cv.haz.dc'], ['ui', 'cv.gente', 'cv.gente.c'], ['ui', 'cv.cien', 'cv.cien.c'], ['ui', 'cv.conracha', 'cv.conracha.c', 'cv.conracha.cc'], ['ui', 'cv.dentro', 'cv.dentro.c'], ['ui', 'cv.cis', 'cv.cis.c'], ['ui', 'cv.pares', 'cv.pares.c', 'cv.pares.cc'], ['ui', 'cv.serian', 'cv.serian.c'], ['ui', 'cv.noventa', 'cv.noventa.c', 'cv.noventa.cc'], ['ui', 'cv.todos', 'cv.todos.c'],
  ['f', 'cvEstas', 'cvDe'], ['f', 'cvCada', 'cvDe'], ['f', 'cvMedias', 'cvMediasC', 'cvMediasCC'], ['f', 'cvSeparan', 'cvSeparanC'], ['f', 'cvUna', 'cvUnaC'], ['f', 'cvAl', 'cvAlC'], ['f', 'lecMargen', 'lecMargenC'], ['f', 'lecResponde', 'lecRespondeC'], ['f', 'lecUrnas', 'lecUrnasC']];
/* los textos que se escriben en el dibujo: ninguno puede llevar «₂», que las tipografías no traen */
const texts = {}, summary = [], figSummary = [], junto = d => [].concat(d).join(' | ');
for (const lang of langs) {
  const file = 'encuesta-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), tref = texts.es, err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!bctx.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = bctx.BASEFMT(lang), todos = [];
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); todos.push([what, v]); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('encuesta-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (typeof T.f[k] !== 'function') err('encuesta-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) err('tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) err('tiene una frase que nadie usa:', k);
  const grupo = (g, ids, campos, min = 1) => { if (!same(Object.keys(T[g] || {}), ids)) { err(g, 'no coincide con los datos:', j(Object.keys(T[g] || {}))); return; }
    for (const id of ids) { const v = T[g][id]; if (!campos) { str(v, g + '.' + id); continue; } if (!same(Object.keys(v), campos)) err(g + '.' + id, 'debe tener', campos.join(', ')); for (const k of campos) { if (Array.isArray(v[k]) && (g !== 'fichas' || k !== 'd' || !v[k].length)) err(`${g}.${id}.${k}`, 'no puede ser una lista'); [].concat(v[k]).forEach(s => { if (typeof s !== 'string' || s !== s.trim()) err(`${g}.${id}.${k}`, 'tiene un párrafo vacío o con espacios de más'); }); str(junto(v[k]), `${g}.${id}.${k}`, k === 'd' ? min : 1); } } };
  grupo('paises', PAISES.map(p => p.id)); grupo('modos', ['tortilla', 'urnas']); grupo('grandes', GRANDES.map(g => g.id)); grupo('fichas', FICHAS.map(f => f.id), ['n', 'd', 'f'], 60); grupo('notas', NOTAS.map(o => o.id), ['n', 'd'], 60); grupo('pasos', RECORRIDO.map(p => p.id), ['n', 'd'], 60);
  if (!Array.isArray(T.meses) || T.meses.length !== 12 || new Set(T.meses).size !== 12) err('meses debe tener los doce'); else T.meses.forEach((m, i) => str(m, 'meses.' + i));
  if (!same(Object.keys(T.cert), CERTEZAS)) err('cert no coincide con los niveles de certeza');
  for (const [k, v] of Object.entries(T.cert)) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k + '0'); str(v[1], 'cert.' + k + '1', 20); } }
  const args = ARGS(F, T), iguales = (a, b) => a.length === b.length && a.every((x, i) => typeof x === 'string' ? x === b[i] : typeof b[i] === 'number' && rel(x, b[i])), enOrden = l => l.filter(x => typeof x === 'number').sort((a, b) => a - b).concat(l.filter(x => typeof x === 'string').sort());
  const otro = v => typeof v === 'string' ? (v === '0' ? '1' : v === '1' ? '0' : '§') : typeof v === 'boolean' ? !v : Array.isArray(v) ? v.map(x => x + 1) : v === 0 ? 1 : -v;
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') { err('f.' + k, 'debe ser una función'); continue; }
    if (!args[k]) { err('encuesta-check.js no tiene argumentos de prueba para la frase', k); continue; }
    if (T.f[k].length !== args[k][0].length) err('f.' + k, 'no recibe', args[k][0].length, 'datos'); const usados = new Set();
    args[k].forEach((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object|null/.test(s)) err('f.' + k, 'no da un texto válido:', s); todos.push([`f.${k} (caso ${i + 1})`, s]);
      a.forEach((v, n) => { const b = a.slice(); b[n] = otro(v); if (T.f[k](...b) !== s) usados.add(n); });
      /* no dice más cifras que las que recibe y las que le tocan */
      const recibe = CALLA[k] ? CALLA[k](a) : a, dice = figures(s, lang), quiere = enOrden(recibe.flatMap(v => typeof v === 'string' ? figures(v, lang) : []).concat(PONE[k] ? PONE[k](...a) : [])); if (!iguales([...new Set(dice)], [...new Set(quiere)])) err('f.' + k, 'dice', j(dice), 'y debería decir', j(quiere)); });
    /* usa todos sus argumentos: en algún caso, si se le cambia uno, la frase cambia */
    args[k][0].forEach((_, n) => { if (!usados.has(n)) err('f.' + k, 'no usa su argumento número', n + 1); });
  }
  for (const [g, ...ks] of CORTAS) { const l = ks.map(k => g === 'ui' ? T.ui[k] : T.f[k](...args[k][0])); if (l.some((s, i) => i && s.length >= l[i - 1].length)) err(ks.join(', '), 'deben ir de más largo a más corto'); }
  /* al acortar, lo último que se quita es lo que dice qué se cuenta */
  const uds = lang === 'es' ? { racha: /seguidas/, puntos: /\bpuntos\b/, una: /una de cada/ } : { racha: /in a row/, puntos: /\bpoints\b/, una: /one in/ };
  for (const k of ['cv.conracha', 'cv.conracha.c', 'cv.conracha.cc']) if (!uds.racha.test(T.ui[k])) err(k, 'no dice que son seguidas'); for (const k of ['cvSeparan', 'cvSeparanC']) if (!uds.puntos.test(T.f[k]('9'))) err('f.' + k, 'no dice que son puntos'); for (const k of ['cvUna', 'cvUnaC']) if (!uds.una.test(T.f[k]('9'))) err('f.' + k, 'no dice una de cada cuántas');
  /* al revés, «100 de 34» también lleva las dos cifras: en estas, la parte va delante del total */
  for (const k of ['cvDe', 'cvEstas', 'cvCada', 'cvMedias', 'cvMediasC']) { const s = T.f[k]('7', '9'); if (!/7.*9/.test(s)) err('f.' + k, 'da el total delante de la parte:', s); }
  T.todos = Object.fromEntries(todos);
  /* cada texto dice las cifras que salen de los datos, y ninguna más. De cada nota, el título y el texto juntos */
  const cabe = (x, n) => typeof x === typeof n && (typeof x === 'string' ? x === n : rel(x, n)), mira = (what, s, nums) => { const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => cabe(x, n))) err(what, 'debería decir la cifra', n, 'y dice', j(figs));
    for (const x of figs) if (!nums.some(n => cabe(x, n))) err(what, 'dice una cifra que esta comprobación no calcula:', x); };
  for (const what of Object.keys(DEBE)) if (!/^notas\.\w+$/.test(what) && !(what in T.todos)) err('no existe el texto', what);
  for (const [what, s] of todos) if (typeof s === 'string' && !/^(f|notas)\./.test(what)) mira(what, s, DEBE[what] || []);
  for (const o of NOTAS) mira('notas.' + o.id, T.notas[o.id].n + ' | ' + T.notas[o.id].d, DEBE['notas.' + o.id] || [NaN]);
  for (const [what, s] of todos) {
    if (typeof s !== 'string') continue;
    /* los paneles y las cifras cambian de sitio con la pantalla: ningún texto puede decir dónde están. El embudo no: siempre
       pregunta a más gente hacia abajo */
    if (/\b(izquierda|derecha|a un lado|al otro lado|(on|to) the (left|right)|(left|right)-hand|above|below|beside|next to)\b/i.test(s) || /(dibujo|muros?|mont[oó]n|montones|embudo|cifras?|lectura|botón|botones|mandos?) (de |más )?(arriba|abajo|encima|debajo|al lado)/i.test(s)) err(what, 'dice dónde está algo, y eso cambia con la pantalla');
    if (/\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
    if (lang === 'es' && /(?<!\p{L})(de|a) el(?!\p{L})/iu.test(s)) err(what, 'dice «de el» o «a el» en vez de «del» o «al»');
    if (/["']/.test(s)) err(what, 'lleva comillas o apóstrofos rectos');
    /* las encuestas no se dan por inútiles, ni se dice por qué cambió la tortilla */
    if (/no sirven?|inútil(es)?|useless|worthless/i.test(s)) err(what, 'dice que las encuestas no sirven, y no es lo que enseña la exposición');
  }
  if (tref && T !== tref) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(tref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(tref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in tref[g]))).join(', '));
    for (const f of FICHAS) if ([].concat(T.fichas[f.id].d).length !== [].concat(tref.fichas[f.id].d).length) err('fichas.' + f.id, 'no tiene los mismos párrafos que en español');
    /* las cifras de cada texto deben ser las del original, con su formato y su escala */
    let figs = 0;
    for (const [what, a] of Object.entries(tref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figs++; const d = sameFigures(a, 'es', b, lang); if (d) err(what, 'no dice las mismas cifras que en español:', j(d[0]), 'frente a', j(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${FICHAS.length} fichas, ${NOTAS.length} notas, ${RECORRIDO.length} paradas)`);
}

const ex = x => x.toExponential(1);
console.log(`cuentas: frente a hacerlas de otra manera, ${ex(peorBinomial)} en la binomial y ${ex(peorNormal)} en la normal; el margen abarca a ${(100 * abarca(1000, .72)).toFixed(1)} de cada 100 encuestas de 1 000 personas`);
console.log(`moneda: racha de cuatro o más, ${RACHA.toFixed(1)} de cada 100 con una moneda y ${deGente(COMO[0][0]).toFixed(1)} de cada 100 inventadas; entre cinco y siete, ${MEDIAS.toFixed(1)} y ${deGente(medias).toFixed(1)}; en los muros, ${j(VE.moneda)} y ${j(VE.gente)}`);
console.log(`encuesta: margen de ${M1} puntos con 1 000 personas, ${M4} con 4 000 y ${MP} en el pueblo; la primera se va ${PRIMERA.toFixed(1)}`);
console.log(`dos: una de cada ${[['2023', '2024'], ['2024', '2025'], ['2025', '2026']].map(([a, b]) => (1 / separa(a, b)).toFixed(1)).join(', ')}; con un tercio menos de lo que saben, la última, una de cada ${(1 / separa('2025', '2026', 1.5)).toFixed(0)}`);
console.log(`urnas: ${N538} encuestas, ${DE_CIEN} de cada 100 dentro de su margen; fallo típico de ${TIPICO.toFixed(2)} puntos, y de ${DE_AZAR.toFixed(2)} con solo azar; la revista falló por ${(SALIO - DIJO).toFixed(2)}, y bastaba con ${VECES.toFixed(3)} veces`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
