/* Comprueba «Suma de ondas» sin navegador: las matemáticas contra resultados exactos, los datos, los textos de cada
   idioma, la plantilla y que cada texto traducido diga las mismas cifras que el original.
   Uso: node ondas-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));

const ctx = {}; vm.createContext(ctx);
vm.runInContext(read('ondas-mat.js') + '\n' + read('ondas-data.js') + '\nthis.X = { MAT, N_PUNTOS, AMPLITUD, CICLO, VISTAS, FORMAS, TRAZO, PASOS_N, N_INICIAL, BARRAS, TONO, MUESTRAS, SONIDO, GIBBS, CERTEZAS, NOTAS, RECORRIDO };', ctx);
const { MAT, N_PUNTOS: N, AMPLITUD: AMP, VISTAS, FORMAS, TRAZO, PASOS_N, N_INICIAL, BARRAS, TONO, MUESTRAS, SONIDO, GIBBS, CERTEZAS, NOTAS, RECORRIDO } = ctx.X;
const K = N / 2, TAU = Math.PI * 2;
const dif = (u, v) => { let m = 0; for (let i = 0; i < u.length; i++) m = Math.max(m, Math.abs(u[i] - v[i])); return m; };
const hasta = n => { const on = new Uint8Array(K + 1); for (let k = 1; k <= Math.min(n, K); k++) on[k] = 1; return on; };

/* ---------- 1. matemáticas ---------- */
if (N < 16 || (N & (N - 1))) fail('N_PUNTOS debe ser una potencia de dos');
/* trazo inicial bien formado */
TRAZO.forEach((p, i) => {
  if (p.length !== 2 || Math.abs(p[1]) > 1) fail('punto no válido en TRAZO:', JSON.stringify(p));
  if (i && !(p[0] > TRAZO[i - 1][0])) fail('TRAZO debe avanzar de izquierda a derecha:', p[0]);
});
if (TRAZO[0][0] !== 0 || TRAZO[TRAZO.length - 1][0] !== 1 || TRAZO[0][1] !== TRAZO[TRAZO.length - 1][1]) fail('TRAZO debe ir de 0 a 1 y acabar a la altura a la que empieza');
const trazo = MAT.desdePuntos(TRAZO, N), eT = MAT.analizar(trazo);

/* análisis y síntesis son inversos; el valor armónico a armónico coincide con la síntesis */
for (const [nombre, y] of [['trazo', trazo]].concat(FORMAS.map(f => [f, MAT.forma(f, N, AMP)]))) {
  const e = MAT.analizar(y), d = dif(y, MAT.sintetizar(e, null));
  if (!(d < 1e-9)) fail('análisis y síntesis no son inversos en', nombre, d);
  let m = 0; for (const i of [0, 1, 17, K - 1, K, N - 1]) m = Math.max(m, Math.abs(MAT.valor(e, null, i / N) - y[i]));
  if (!(m < 1e-9)) fail('valor() no coincide con la síntesis en', nombre, m);
}
/* series exactas de las formas: amplitud y signo del seno de cada armónico */
const serie = {
  cuadrada: k => k % 2 ? 4 / (Math.PI * k) : 0,
  sierra: k => -2 / (Math.PI * k),
  triangulo: k => k % 2 ? 8 / (Math.PI * Math.PI * k * k) * (k % 4 === 1 ? 1 : -1) : 0,
  seno: k => k === 1 ? 1 : 0,
  rizada: k => k === 1 ? .75 : k === MAT.RIZO ? .3 : 0,
};
let peor = 0;
for (const f of FORMAS) {
  if (!serie[f]) { fail('ondas-check.js no conoce la serie de la forma', f); continue; }
  if (!MAT.FORMA[f]) { fail('ondas-mat.js no define la forma', f); continue; }
  const e = MAT.analizar(MAT.forma(f, N, AMP));
  if (Math.abs(e.media) > 1e-9) fail('la forma', f, 'no tiene media cero');
  for (let k = 1; k <= 15; k++) {
    const b = e.A[k] * Math.cos(e.F[k]), a = e.A[k] * Math.sin(e.F[k]), want = AMP * serie[f](k);     /* b: parte seno; a: parte coseno */
    const err = Math.abs(b - want) / AMP; peor = Math.max(peor, err);
    if (err > 2e-3 || Math.abs(a) > 1e-9) fail(`armónico ${k} de ${f}: sale ${b.toFixed(6)} (coseno ${a.toExponential(1)}) y la serie da ${want.toFixed(6)}`);
  }
}
for (const f of Object.keys(MAT.FORMA)) if (!FORMAS.includes(f)) console.log('aviso: forma definida y sin usar:', f);
/* energía: la fracción que da el espectro es la que se mide sobre los puntos (Parseval) */
for (const n of [1, 6, 40]) {
  const on = hasta(n), s = MAT.sintetizar(eT, on); let ms = 0, mt = 0;
  for (let i = 0; i < N; i++) { ms += (s[i] - eT.media) ** 2; mt += (trazo[i] - eT.media) ** 2; }
  if (Math.abs(MAT.energia(eT, on) - ms / mt) > 1e-9) fail('energia() no cumple Parseval con', n, 'armónicos');
}
if (MAT.energia(eT, null) !== 1 || MAT.energia(eT, hasta(K)) !== 1) fail('con todos los armónicos la energía debe ser 1');
/* constante de Gibbs: Si(π)/π − 1/2, por integración numérica; y el pico de la suma parcial de una cuadrada */
{
  let si = 0; const M = 200000, h = Math.PI / M;
  for (let i = 0; i < M; i++) { const x = (i + .5) * h; si += Math.sin(x) / x * h; }
  const g = si / Math.PI - .5;
  if (Math.abs(g - GIBBS) > 5e-7) fail('GIBBS no coincide con Si(π)/π − 1/2:', g);
  const eC = MAT.analizar(MAT.forma('cuadrada', N, AMP)), s = MAT.sintetizar(eC, hasta(64)), pico = Math.max(...s);
  const sobre = (pico - AMP) / (2 * AMP);
  console.log(`gibbs: Si(π)/π − 1/2 = ${g.toFixed(7)}; pico de la cuadrada con 64 armónicos, ${(sobre * 100).toFixed(2)} % del salto`);
  if (Math.abs(sobre - GIBBS) > .004) fail('el pico de la suma parcial no se parece al de Gibbs:', sobre);
}
/* frecuencia aparente y plegado */
for (const [r, a, s] of [[.2, .2, 1], [.5, .5, -1], [.9, .1, -1], [1, 0, 0], [1.1, .1, 1], [1.6, .4, -1], [2, 0, 0]]) {
  if (Math.abs(MAT.aparente(r) - a) > 1e-12 || MAT.sentido(r) !== s) fail('aparente o sentido fallan en', r);
  for (let n = 0; n < 9; n++) if (Math.abs(Math.cos(TAU * r * n) - Math.cos(TAU * MAT.aparente(r) * n)) > 1e-9) fail('el tono', r, 'y su aparente no dejan las mismas muestras');
}
for (const [k, m, a] of [[1, 12, 1], [6, 12, 6], [7, 12, 5], [11, 12, 1], [12, 12, 0], [13, 12, 1], [19, 12, 5], [9, 11, 2]]) if (MAT.plegar(k, m) !== a) fail(`plegar(${k}, ${m}) debería dar ${a}`);
for (const [m, t] of [[4, 1], [5, 2], [11, 5], [12, 5], [64, 31]]) if (MAT.tope(m) !== t) fail(`tope(${m}) debería dar ${t}`);
/* muestreo: la curva que sale pasa por las muestras; con filtro es la suma truncada; sin él, cada armónico
   reconstruido es la suma de todos los que se pliegan en él */
for (const f of ['trazo', 'sierra', 'rizada']) {
  const e = f === 'trazo' ? eT : MAT.analizar(MAT.forma(f, N, AMP));
  for (let m = MUESTRAS.min; m <= MUESTRAS.max; m++) {
    const q = MAT.muestrear(e, m, false), g = MAT.muestrear(e, m, true); let d = 0, d2 = 0, d3 = 0;
    for (let j = 0; j < m; j++) d = Math.max(d, Math.abs(MAT.valor(q.rec, null, j / m) - q.y[j]));
    for (let i = 0; i < 97; i++) d2 = Math.max(d2, Math.abs(MAT.valor(g.rec, null, i / 97) - MAT.valor(e, null, i / 97, g.lim)));
    for (let a = 1; a < m / 2; a++) {
      let ca = 0, cb = 0;                                    /* coseno y seno que deja en las muestras todo lo que se pliega en a */
      for (let k = 1; k <= K; k++) if (MAT.plegar(k, m) === a) { const s = k % m === a ? 1 : -1; ca += e.A[k] * Math.sin(e.F[k]); cb += s * e.A[k] * Math.cos(e.F[k]); }
      d3 = Math.max(d3, Math.abs(ca - q.rec.A[a] * Math.sin(q.rec.F[a])), Math.abs(cb - q.rec.A[a] * Math.cos(q.rec.F[a])));
    }
    if (d > 1e-9) fail(`${f}, ${m} muestras: la reconstrucción no pasa por las muestras`, d);
    if (d2 > 1e-9) fail(`${f}, ${m} muestras: con filtro no sale la suma truncada`, d2);
    if (d3 > 1e-9) fail(`${f}, ${m} muestras: el plegado no cuadra armónico a armónico`, d3);
    if (g.lim !== MAT.tope(m)) fail('el filtro debe cortar en tope(m)');
  }
}
/* lo que cuenta el recorrido de la forma rizada: con RIZO + 1 muestras, el rizo se resta del armónico 1 */
{
  const e = MAT.analizar(MAT.forma('rizada', N, AMP)), m = MAT.RIZO + 1;
  const a = MAT.muestrear(e, m, false).rec.A[1], b = MAT.muestrear(e, m, true).rec.A[1];
  if (Math.abs(a - AMP * (.75 - .3)) > 1e-9 || Math.abs(b - AMP * .75) > 1e-9) fail('la forma rizada no se pliega como cuenta el recorrido:', a, b);
}
/* el trazo viaja en el enlace: copia reconocible y cadenas mal formadas rechazadas */
{
  const c = MAT.codificar(trazo), y = MAT.decodificar(c, N);
  if (c.length !== MAT.LARGO || !/^[A-Za-z0-9_-]+$/.test(c)) fail('el trazo codificado no tiene la forma esperada');
  if (!y || dif(y, trazo) > .05) fail('el trazo no sobrevive a la codificación:', y && dif(y, trazo));
  for (const malo of ['', 'x', c.slice(1), c + 'A', c.replace(/./, '*'), null]) if (MAT.decodificar(malo, N) !== null) fail('decodificar acepta una cadena mal formada');
  for (const f of FORMAS) if (dif(MAT.decodificar(MAT.codificar(MAT.forma(f, N, AMP)), N), MAT.forma(f, N, AMP)) > 1) fail('codificación fuera de rango en', f);
}

/* ---------- 2. datos ---------- */
if (PASOS_N[0] !== 1 || PASOS_N[PASOS_N.length - 1] !== K) fail('PASOS_N debe ir de 1 a la mitad de N_PUNTOS');
PASOS_N.forEach((n, i) => { if (!Number.isInteger(n) || (i && !(n > PASOS_N[i - 1]))) fail('PASOS_N debe ser creciente y de enteros:', n); });
if (!PASOS_N.includes(N_INICIAL)) fail('N_INICIAL no es un escalón de PASOS_N');
if (!(BARRAS.estrecha <= BARRAS.ancha && BARRAS.ancha <= K) || !(BARRAS.tope >= 4 * AMP / Math.PI)) fail('BARRAS: la mayor amplitud posible (el primer armónico de la cuadrada) debe caber');
if (!(TONO.min > 0 && TONO.min < TONO.inicial && TONO.inicial < TONO.max) || !Number.isInteger(TONO.ventana)) fail('TONO mal definido');
if (!(MUESTRAS.min >= 3 && MUESTRAS.min <= MUESTRAS.inicial && MUESTRAS.inicial <= MUESTRAS.max && MUESTRAS.max <= N)) fail('MUESTRAS mal definido');
if (!(SONIDO.parciales <= K && SONIDO.nota * SONIDO.parciales <= 24000)) fail('SONIDO: los parciales pasan de lo que cabe en un altavoz a 48 kHz');
if (!same(VISTAS, ['curva', 'tono', 'muestras'])) fail('VISTAS debe tener curva, tono y muestras');
const idOk = id => /^[a-z0-9-]+$/.test(id);
const notaIds = new Set(), pasoIds = new Set();
for (const o of NOTAS) {
  if (!idOk(o.id) || notaIds.has(o.id)) fail('id de nota repetido o no válido:', o.id); notaIds.add(o.id);
  if (!CERTEZAS.includes(o.z)) fail('certeza desconocida en la nota', o.id);
  if (!Array.isArray(o.cifras) || !o.cifras.length || o.cifras.some(c => typeof c !== 'number')) fail('la nota', o.id, 'debe declarar sus cifras');
}
const cifrasDe = id => (NOTAS.find(o => o.id === id) || { cifras: [] }).cifras;
if (cifrasDe('cd')[1] !== cifrasDe('cd')[0] / 2) fail('nota cd: la segunda cifra debe ser la mitad de la primera');
if (cifrasDe('telefono')[1] !== cifrasDe('telefono')[0] / 2) fail('nota telefono: la segunda cifra debe ser la mitad de la primera');
if (cifrasDe('gibbs')[0] !== Math.round(GIBBS * 100)) fail('nota gibbs: el porcentaje no es el de GIBBS');
for (const p of RECORRIDO) {
  if (!idOk(p.id) || pasoIds.has(p.id)) fail('parada repetida o con id no válido:', p.id); pasoIds.add(p.id);
  if (!VISTAS.includes(p.vista)) fail('vista desconocida en la parada', p.id);
  if (p.forma != null && p.forma !== 'trazo' && !FORMAS.includes(p.forma)) fail('forma desconocida en la parada', p.id);
  if (p.n != null && !PASOS_N.includes(p.n)) fail('la parada', p.id, 'pide un número de armónicos que no es un escalón');
  if (p.r != null && !(p.r >= TONO.min && p.r <= TONO.max)) fail('la parada', p.id, 'pide un tono fuera de rango');
  if (p.m != null && !(Number.isInteger(p.m) && p.m >= MUESTRAS.min && p.m <= MUESTRAS.max)) fail('la parada', p.id, 'pide unas muestras fuera de rango');
}

/* ---------- 3. plantilla y lógica: qué textos piden ---------- */
const tpl = read('ondas-template.html'), app = read('ondas-app.js');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'MAT', 'DATA', 'APP', 'EXPO:encuesta', 'EXPO:mareas']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
for (const id of ['encuesta', 'mareas']) if (!new RegExp('<p class="lee">[^\\n]*\\{\\{EXPO:' + id + '\\}\\}').test(tpl)) fail('el enlace de la ayuda con otra exposición va en un párrafo .lee:', id);
if (!app.includes("$$('#d-help p:not(.errores):not(.lee):not(.tuto), #d-help dd')) el.textContent")) fail('la lógica no debe reescribir los párrafos .lee de la ayuda: los dejaría sin enlace');
/* el tutorial en vídeo va dos veces porque el de la cabecera no se ve en todas partes: con el móvil tumbado, o por debajo de 344 px, solo queda el de la ayuda */
if (tpl.split('{{TUTORIAL}}').length !== 3 || !/\{\{IDIOMA\}\}\s*\{\{TUTORIAL\}\}/.test(tpl) || !/<dialog id="d-help"[^>]*>[^\0]*?<\/h2>\s*\{\{TUTORIAL\}\}\s*<p>/.test(tpl)) fail('el marcador TUTORIAL va detrás de los enlaces de la cabecera y al principio de la ayuda');
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
if (/[áéíóúñ¿¡]/i.test(app.replace(/\/\*[\s\S]*?\*\//g, ''))) fail('ondas-app.js parece llevar texto en español fuera de los comentarios (va en ondas-textos.<idioma>.js)');
/* los rótulos del dibujo usan un peso de letra que nada más pide: cuando llega, hay que volver a pintar */
if (!/document\.fonts\.addEventListener\('loadingdone', \(\) => \{ measure\(\); \}\)/.test(app)) fail('la lógica debe volver a medir y a pintar cada vez que acaba de cargar una tipografía');

/* ---------- 4. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^ondas-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta ondas-textos.es.js');
/* cifras que ciertos textos deben decir porque salen de los datos */
const paso = id => RECORRIDO.find(p => p.id === id) || {};
const DEBE = {
  'ui «ayuda.sonido»': [SONIDO.nota, SONIDO.ritmo],
  'ui «ayuda.rigor»': [Math.round(GIBBS * 100), SONIDO.parciales, MAT.PTS], 'ui «ayuda.mareas.ver»': [2],
  'pasos.cuadrada-5.d': [3, 5],
  'pasos.gibbs.d': [paso('gibbs').n, Math.round(GIBBS * 100)],
  'pasos.trazo.d': [paso('trazo').n],
  'pasos.exacta.d': [N, K],
  'pasos.tono-bien.d': [1 / paso('tono-bien').r],
  'pasos.tono-limite.d': [1 / paso('tono-limite').r],
  'pasos.plegado.d': [1, MAT.RIZO, paso('plegado').m],
};
for (const o of NOTAS) DEBE['notas.' + o.id + '.d'] = o.cifras;
/* una lectura es una frase o un par [conclusión, detalle], con el detalle vacío si no lo hay; para cotejar cifras se leen seguidas */
const corrida = v => Array.isArray(v) ? v.filter(Boolean).join(' ') : v;
const parValido = v => !Array.isArray(v) || (v.length === 2 && v.every(s => typeof s === 'string') && !!v[0].trim());
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma */
const ARGS = (F, T) => ({
  leySuma: [[F.num('24'), 24], ['1', 1], ['0', 0]], oir: [['x']], cuenta: [[F.num('6'), F.num('512')]], paso: [[3, 12]],
  armonico: [[3]], barra: [[F.fixed(.34, 2), true], [F.fixed(.34, 2), false]], barraMedida: [[F.fixed(.34, 2), F.fixed(.12, 2)]], barraFuera: [[F.fixed(.34, 2)]],
  gibbs: [[F.pct(GIBBS)]], suma: [[F.num('6'), F.pct(.992, 1), false], ['1', F.pct(.81), true]], exacta: [[F.num('512'), F.num('1024')]], salto: [[F.pct(GIBBS)]],
  tonoBien: [[F.auto(.2), F.auto(5)]], tonoAlias: [[F.auto(.9), F.auto(1 / .9), F.auto(.1), true], [F.auto(1.2), F.auto(1 / 1.2), F.auto(.2), false]], tonoQuieto: [[false], [true]],
  tonoOido: [[F.num('2000'), F.fmtFreq(1800), F.fmtFreq(200)]], tonoOidoGrave: [[F.num('2000'), F.fmtFreq(2000)]],
  muestras: [[F.num('12'), F.num('5')]], cabe: [[T.f.muestras(F.num('12'), F.num('5'))]], plegado: [[F.num('11'), F.num('1'), T.f.muestras(F.num('12'), F.num('5'))]],
  plegadoMedia: [[F.num('12'), T.f.muestras(F.num('12'), F.num('5'))]], filtrado: [[F.num('6'), T.f.muestras(F.num('12'), F.num('5'))]],
  rotulo: [[F.num(String(BARRAS.estrecha))]], rotuloMedido: [[F.num(String(BARRAS.ancha))]],
});
const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'ondas-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui)) { if (!parValido(v)) err('ui «' + k + '»', 'debe ser un texto o [conclusión, detalle]'); str(corrida(v), 'ui «' + k + '»'); }
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('ondas-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('ondas-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) console.log('aviso:', file, 'tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) console.log('aviso:', file, 'tiene una frase que nadie usa:', k);
  if (!same(Object.keys(T.formas), ['trazo'].concat(FORMAS))) err('formas no coincide con las formas de partida');
  for (const [k, v] of Object.entries(T.formas)) str(v, 'formas.' + k);
  if (!same(Object.keys(T.cert), CERTEZAS)) err('cert no coincide con los niveles de certeza');
  for (const [k, v] of Object.entries(T.cert)) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k); str(v[1], 'cert.' + k, 20); } }
  for (const [grupo, ids] of [['notas', [...notaIds]], ['pasos', [...pasoIds]]]) {
    if (!same(Object.keys(T[grupo]), ids)) err(grupo, 'no coincide con los datos:', ids.filter(i => !(i in T[grupo])).concat(Object.keys(T[grupo]).filter(i => !ids.includes(i))).join(', '));
    for (const id of ids) { const t = T[grupo][id]; if (!t) continue; str(t.n, `${grupo}.${id}.n`); str(t.d, `${grupo}.${id}.d`, 40); for (const k of Object.keys(t)) if (k !== 'n' && k !== 'd') err(`${grupo}.${id}`, 'tiene un campo desconocido:', k); }
  }
  /* todos los textos de este idioma, con su nombre */
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', corrida(T.ui[k])]).concat(Object.keys(T.formas).map(k => ['formas.' + k, T.formas[k]]));
  for (const k of Object.keys(T.cert)) if (Array.isArray(T.cert[k])) todos.push(['cert.' + k, T.cert[k].join(' | ')]);
  for (const g of ['notas', 'pasos']) for (const id of Object.keys(T[g])) for (const k of ['n', 'd']) todos.push([`${g}.${id}.${k}`, T[g][id][k]]);
  const args = ARGS(F, T);
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('ondas-check.js no tiene argumentos de prueba para la frase', k); continue; }
    args[k].forEach((a, i) => { const v = T.f[k](...a), s = corrida(v); if (!parValido(v)) err('f.' + k, 'debe dar un texto o [conclusión, detalle]'); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s); todos.push([`f.${k} (caso ${i + 1})`, s]); });
  }
  T.todos = Object.fromEntries(todos);
  /* cada texto que cita un dato debe decir su cifra */
  for (const [what, nums] of Object.entries(DEBE)) {
    const s = T.todos[what]; if (typeof s !== 'string') { err('no existe el texto', what); continue; }
    const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => typeof x === 'number' && Math.abs(x - n) <= 1e-9 * Math.abs(n))) err(what, 'debería decir la cifra', n, 'y dice', JSON.stringify(figs));
  }
  if (ref && T !== ref) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(ref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(ref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in ref[g]))).join(', '));
    for (const k of Object.keys(ref.f)) if (T.f[k] && T.f[k].length !== ref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    /* las cifras de cada texto deben ser las del original, con su formato y su escala */
    let figs = 0;
    for (const [what, a] of Object.entries(ref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figs++; const d = sameFigures(a, 'es', b, lang);
      if (d) err(what, 'no dice las mismas cifras que en español:', JSON.stringify(d[0]), 'frente a', JSON.stringify(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.notas).length} notas, ${Object.keys(T.pasos).length} paradas)`);
}

console.log(`matemáticas: ${N} puntos, ${K} armónicos; series de ${FORMAS.length} formas con un error máximo de ${(peor * 100).toFixed(3)} % de la amplitud`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
