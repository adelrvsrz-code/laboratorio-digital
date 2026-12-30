/* Comprueba «Por qué doce notas» sin navegador: las matemáticas contra resultados exactos y contra una síntesis
   numérica del sonido, los datos, los textos de cada idioma, la plantilla y que cada texto traducido diga las mismas
   cifras que el original.
   Uso: node doce-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const igual = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

const ctx = {}; vm.createContext(ctx);
vm.runInContext(read('doce-mat.js') + '\n' + read('doce-son.js') + '\n' + read('doce-data.js')
  + '\nthis.X = { MAT, SON, VISTAS, ALIAS, LA, REF, TECLAS, NEGRAS, CADENA, INTERVALOS, CUERDA, PARCIALES, VOCES, QUINTAS, TECLADO, AFINACIONES, BATIDO, TIRA, SONIDO, CERTEZAS, NOTAS, RECORRIDO };', ctx);
const { MAT, SON, VISTAS, ALIAS, LA, REF, TECLAS, NEGRAS, CADENA, INTERVALOS, CUERDA, PARCIALES, VOCES, QUINTAS, TECLADO, AFINACIONES, BATIDO, TIRA, SONIDO, CERTEZAS, NOTAS, RECORRIDO } = ctx.X;
const { QUINTA, TERCERA, COMA_PIT, COMA_SIN, TAU } = MAT;

/* ---------- 1. matemáticas ---------- */
/* las comas, con enteros exactos: doce quintas son 3¹²/2¹² y siete octavas, 2⁷ */
const cocienteCents = (num, den) => 1200 * (Math.log2(Number(num)) - Math.log2(Number(den)));
if (3n ** 12n !== 531441n || 2n ** 19n !== 524288n) fail('3¹² o 2¹⁹ mal');
if (!igual(COMA_PIT, cocienteCents(3n ** 12n, 2n ** 19n))) fail('la coma pitagórica no es 3¹²/2¹⁹:', COMA_PIT);
if (!igual(MAT.hueco(12), COMA_PIT) || !igual(MAT.hueco(53), cocienteCents(3n ** 53n, 2n ** 84n), 1e-8)) fail('hueco(12) o hueco(53) no coinciden con las potencias exactas');
if (!igual(COMA_SIN, 4 * QUINTA - 2400 - TERCERA)) fail('la coma sintónica no es cuatro quintas menos dos octavas y una tercera');
if (!igual(MAT.cents(MAT.razon(701.955)), 701.955) || !igual(MAT.cents(2), 1200)) fail('cents y razon no son inversas');
for (const [c, p, q] of [[1300, 100, 100], [-90, 1110, -90], [600, 600, 600], [601, 601, -599], [0, 0, 0]]) if (!igual(MAT.plegar(c), p) || !igual(MAT.cerca(c), q)) fail('plegar o cerca fallan en', c);

/* la cadena de quintas: sus mejores cierres son los denominadores de las fracciones que aproximan log₂(3/2) */
const conv = MAT.convergentes(Math.log2(1.5), 7), recQ = MAT.records(QUINTAS.max, MAT.hueco);
if (JSON.stringify(conv) !== '[[0,1],[1,1],[1,2],[3,5],[7,12],[24,41],[31,53]]') fail('convergentes de log₂(3/2):', JSON.stringify(conv));
if (!same(recQ, [1, 2, 5, 12, 41, 53]) || !same(recQ, [...new Set(conv.map(c => c[1]))])) fail('los cierres de la cadena de quintas no son los de la fracción continua:', recQ.join(' '));
for (const [p, q] of conv.slice(1)) if (!igual(MAT.hueco(q), 1200 * (q * Math.log2(1.5) - p), 1e-8)) fail('hueco(' + q + ') no cuadra con su fracción');
/* los pasos de la escala de n notas: suman la octava y nunca tienen más de tres tamaños; con 5, 7, 12… solo dos */
const DOS_TAMANOS = [2, 3, 5, 7, 12, 17, 29, 41, 53];
const limma = MAT.cents(256 / 243), apotome = MAT.cents(2187 / 2048), tono = MAT.cents(9 / 8);
for (let n = QUINTAS.min; n <= QUINTAS.max; n++) {
  const ps = MAT.pasos(n), esc = MAT.escala(n);
  if (!igual(ps.reduce((s, o) => s + o.c * o.veces, 0), 1200, 1e-6) || ps.reduce((s, o) => s + o.veces, 0) !== n) fail('los pasos de', n, 'notas no suman la octava');
  if (ps.length > 3) fail('más de tres tamaños de paso con', n, 'notas');
  if (esc.length !== n || esc[0] !== 0 || esc.some((c, i) => i && !(c > esc[i - 1]))) fail('escala(' + n + ') no está ordenada');
  if (ps.length !== (n === 1 ? 1 : DOS_TAMANOS.includes(n) ? 2 : 3)) fail('número de tamaños de paso inesperado con', n, 'notas:', ps.length);
}
{
  const p7 = MAT.pasos(7), p12 = MAT.pasos(12), p5 = MAT.pasos(5);
  if (!(igual(p7[0].c, tono, 1e-6) && p7[0].veces === 5 && igual(p7[1].c, limma, 1e-6) && p7[1].veces === 2)) fail('la escala de 7 notas no es de cinco tonos y dos limmas');
  if (!(igual(p12[0].c, apotome, 1e-6) && p12[0].veces === 5 && igual(p12[1].c, limma, 1e-6) && p12[1].veces === 7)) fail('la escala de 12 notas no es de cinco apótomes y siete limmas');
  if (!(p5[0].veces === 2 && p5[1].veces === 3 && igual(p5[1].c, tono, 1e-6))) fail('la escala de 5 notas no es la pentatónica');
  if (!igual(apotome - limma, COMA_PIT, 1e-6)) fail('los dos pasos de la escala de 12 notas deben diferir en la coma pitagórica');
}
/* partes iguales: el paso elegido es el más cercano; 12 es la primera división con una quinta casi exacta */
const recP = MAT.records(QUINTAS.max, n => MAT.mejor(n, QUINTA).e);
if (!same(recP, [1, 2, 3, 5, 7, 12, 29, 41, 53])) fail('las mejores quintas en partes iguales:', recP.join(' '));
for (let n = QUINTAS.min; n <= QUINTAS.max; n++) for (const c of [QUINTA, TERCERA]) {
  const o = MAT.mejor(n, c);
  if (!Number.isInteger(o.m) || !igual(o.c, o.m * 1200 / n) || !igual(o.e, o.c - c) || Math.abs(o.e) > 600 / n + 1e-9) fail('mejor(' + n + ') no da el paso más cercano');
}
/* La cuenta de la sala 2. n quintas puras se separan de octavas(n) octavas en el hueco; repartido entre las n, cada una
   queda como la quinta de n partes iguales: por eso «quintas» y «partes» dicen la misma división. Y la división que se
   escribe sale a mano: lo escrito a la izquierda, entre n, da lo escrito a la derecha con sus decimales */
for (let n = QUINTAS.min; n <= QUINTAS.max; n++) {
  const g = MAT.hueco(n), o = MAT.octavas(n), k = MAT.cuenta(n), h = Number(k.h.toFixed(k.dh)), q = Number(k.q.toFixed(k.dq));
  if (!igual(n * QUINTA, 1200 * o + g, 1e-8) || Math.abs(g) > 600) fail('octavas(' + n + ') no son las que más se acercan a', n, 'quintas puras');
  if (MAT.mejor(n, QUINTA).m !== o || !igual(MAT.mejor(n, QUINTA).e, -g / n, 1e-8)) fail('la quinta de', n, 'partes no es la pura con su parte del hueco');
  if (!igual(k.h, Math.abs(g)) || !igual(k.q, k.h / n) || k.menos !== g > 0) fail('cuenta(' + n + ') mal hecha');
  if (Math.abs(h / n - q) > .5 / 10 ** k.dq + 1e-9) fail('la división que se escribe con', n, 'quintas no sale:', h, '÷', n, '=', q);
  if (k.dq !== MAT.decimales(k.q) || k.dh < MAT.decimales(k.h) || k.dh > MAT.decimales(k.h) + 1) fail('decimales inesperados en la cuenta de', n, 'quintas');
}
if (MAT.octavas(12) !== 7 || MAT.cuenta(12).h.toFixed(MAT.cuenta(12).dh) !== '23.46' || MAT.cuenta(12).q.toFixed(MAT.cuenta(12).dq) !== '1.96') fail('la cuenta de las doce quintas debe ser 23,46 ÷ 12 = 1,96, con siete octavas');
if (!igual(MAT.mejor(12, QUINTA).e, -COMA_PIT / 12) || MAT.mejor(12, QUINTA).m !== 7 || MAT.mejor(12, TERCERA).m !== 4) fail('la quinta de 12 partes no es la pura menos un doceavo de coma');
/* doce notas: once quintas iguales y la que cierra; pitagórica, igual y mesotónico de cuarto de coma */
if (JSON.stringify(MAT.CADENA.map(k => TECLAS[k])) !== JSON.stringify(['Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'G#'])) fail('MAT.CADENA no recorre las teclas de mi bemol a sol sostenido');
const DELTA = Object.fromEntries(AFINACIONES.map(o => [o.id, o.parte ? -(o.coma === 'pit' ? COMA_PIT : COMA_SIN) / o.parte : 0]));
const diesis = MAT.cents(128 / 125);
for (const d of [0, DELTA.igual, DELTA.mesotonico, -3, .7]) {
  const q = QUINTA + d, af = MAT.afinacion(q); let suma = 0, lobos = 0;
  if (af[0] !== 0 || [...af].some(c => !(c >= 0 && c < 1200))) fail('afinacion() debe dar cents sobre el do dentro de la octava');
  for (let k = 0; k < 12; k++) {
    const i7 = MAT.intervalo(af, k, 7), i4 = MAT.intervalo(af, k, 4); suma += i7;
    if (k === 8) { lobos++; if (!igual(i7, MAT.lobo(q), 1e-8)) fail('la quinta de sol sostenido a mi bemol no es lobo(q)'); } else if (!igual(i7, q, 1e-8)) fail('una quinta de la cadena no mide q en la tecla', k);
    const enCadena = MAT.CADENA.indexOf(k) + 4 <= 11;        /* la tercera sale de cuatro quintas de la cadena; si no, cruza el lobo */
    if (!igual(i4, enCadena ? 4 * q - 2400 : 4 * q - 2400 + (MAT.lobo(q) - q), 1e-8)) fail('una tercera mayor no sale de cuatro quintas en la tecla', k);
  }
  if (!igual(suma, 8400, 1e-7)) fail('las doce quintas no suman siete octavas');
}
{
  const p = MAT.afinacion(QUINTA), m = MAT.afinacion(QUINTA + DELTA.mesotonico), i = MAT.afinacion(QUINTA + DELTA.igual);
  if (!igual(MAT.lobo(QUINTA) - QUINTA, -COMA_PIT, 1e-8)) fail('en la pitagórica el lobo debe quedar una coma pitagórica corto');
  if (![...i].every((c, k) => igual(c, 100 * k, 1e-8)) || !igual(MAT.lobo(QUINTA + DELTA.igual), 700, 1e-8)) fail('el temperamento igual no da semitonos de 100 cents');
  const puras = [...Array(12).keys()].filter(k => igual(MAT.intervalo(m, k, 4), TERCERA, 1e-8));
  if (puras.length !== 8 || !puras.includes(0)) fail('el mesotónico debe dejar ocho terceras puras, la de do entre ellas:', puras.join(' '));
  for (let k = 0; k < 12; k++) if (!puras.includes(k) && !igual(MAT.intervalo(m, k, 4) - TERCERA, diesis, 1e-8)) fail('las otras terceras del mesotónico deben pasarse una diesis');
  if (!igual(MAT.intervalo(p, 0, 4) - TERCERA, COMA_SIN, 1e-8)) fail('la tercera pitagórica debe pasarse una coma sintónica');
}

/* armónicos y batidos. pares() frente a una búsqueda exhaustiva, y nivel() en sus extremos */
const amps8 = MAT.timbre(8);
if (amps8.length !== 8 || [...amps8].some((a, i) => !igual(a, 1 / (i + 1)))) fail('timbre(P) debe dar 1/k');
for (const frecs of [[220, 330], [220, 220 * MAT.razon(700)], [174.6, 177], [261.6, 329.6, 392], [220, 311]]) {
  const got = MAT.pares(frecs, amps8, BATIDO.aspero), want = [];
  for (let i = 0; i < frecs.length; i++) for (let j = i + 1; j < frecs.length; j++) for (let k = 1; k <= 8; k++) for (let m = 1; m <= 8; m++) if (Math.abs(m * frecs[j] - k * frecs[i]) < BATIDO.aspero) want.push([i, j, k, m].join());
  if (!same(got.map(p => [p.i, p.j, p.k, p.m].join()), want)) fail('pares() no encuentra las mismas parejas que la búsqueda exhaustiva en', frecs.join(' '));
  if (got.some((p, n) => n && p.a * p.b > got[n - 1].a * got[n - 1].b + 1e-12)) fail('pares() debe ordenar de la pareja más fuerte a la más débil');
  for (const p of got) if (!igual(p.df, p.m * frecs[p.j] - p.k * frecs[p.i]) || !igual(p.a, 1 / p.k) || !igual(p.b, 1 / p.m)) fail('pareja mal descrita');
}
{
  const p = { a: 1 / 3, b: 1 / 2 };
  if (!igual(MAT.nivel(p, 0), 1) || !igual(MAT.nivel(p, 3), 1) || !igual(MAT.nivel(p, .5), (p.b - p.a) / (p.a + p.b))) fail('nivel() no da la suma y la resta en los extremos');
}
/* la cuenta de fases frente a una integración paso a paso de una frecuencia que cambia a saltos */
{
  const F = MAT.fases(2), saltos = [[0, 220], [.4, 329.63], [1.1, 329.7], [2.5, 110]], dt = 1e-4; let fase = 0, peor = 0, hecho = 0;
  for (let i = 0; i <= 30000; i++) {                             /* la fase de referencia: suma de frecuencia por tiempo, paso a paso */
    const ahora = i * dt;
    while (hecho < saltos.length && saltos[hecho][0] <= ahora + 1e-12) { F.poner(0, saltos[hecho][1], saltos[hecho][0]); hecho++; }
    peor = Math.max(peor, Math.abs(F.fase(0, ahora) - fase));
    fase += saltos.filter(s => s[0] <= ahora + 1e-12).pop()[1] * dt;
  }
  if (peor > 1e-6 || F.fase(1, 5) !== 0) fail('fases() no lleva bien la cuenta:', peor);
  F.reiniciar(7); if (F.fase(0, 9) !== 0) fail('fases().reiniciar debe dejar las notas paradas');
}
/* Lo que se oye, sin navegador: se suman, muestra a muestra, los armónicos de las notas y se mira lo que hace la
   amplitud en torno a la pareja que predice pares(). Debe subir y bajar al ritmo predicho, empezando en lo alto, y
   parecerse a nivel(). Es la misma cuenta que dibuja la tira del batido. */
function batidoMedido(frecs, P, par, seg) {
  const sr = 12000, N = Math.round(seg * sr), amps = MAT.timbre(P), fc = (par.f1 + par.f2) / 2, win = Math.round(sr * .05), re = new Float64Array(N), im = new Float64Array(N);
  for (let n = 0; n < N; n++) {
    const t = n / sr; let x = 0;
    for (const f of frecs) for (let k = 1; k <= P; k++) x += amps[k - 1] * Math.sin(TAU * k * f * t);
    re[n] = x * Math.cos(TAU * fc * t); im[n] = -x * Math.sin(TAU * fc * t);
  }
  const env = [], ts = []; let sr_ = 0, si_ = 0;                  /* media móvil de 50 ms: deja pasar solo lo cercano a fc */
  for (let n = 0; n < N; n++) { sr_ += re[n]; si_ += im[n]; if (n >= win) { sr_ -= re[n - win]; si_ -= im[n - win]; } if (n >= win && n % 60 === 0) { env.push(2 * Math.hypot(sr_, si_) / win); ts.push((n - win / 2) / sr); } }
  const cuad = env.map(v => v * v), media = cuad.reduce((a, b) => a + b, 0) / cuad.length;
  let mejor = 0, fMejor = 0;                                      /* a qué ritmo oscila el cuadrado de la amplitud */
  for (let f = Math.abs(par.df) * .6; f <= Math.abs(par.df) * 1.4; f += Math.abs(par.df) * .002) {
    let c = 0, s = 0; for (let i = 0; i < cuad.length; i++) { c += (cuad[i] - media) * Math.cos(TAU * f * ts[i]); s += (cuad[i] - media) * Math.sin(TAU * f * ts[i]); }
    if (c * c + s * s > mejor) { mejor = c * c + s * s; fMejor = f; }
  }
  const modelo = ts.map(t => MAT.nivel(par, par.df * t) * (par.a + par.b)); let sxy = 0, sxx = 0, syy = 0, mx = 0, my = 0;
  for (let i = 0; i < env.length; i++) { mx += env[i]; my += modelo[i]; } mx /= env.length; my /= env.length;
  for (let i = 0; i < env.length; i++) { sxy += (env[i] - mx) * (modelo[i] - my); sxx += (env[i] - mx) ** 2; syy += (modelo[i] - my) ** 2; }
  return { ritmo: fMejor, parecido: sxy / Math.sqrt(sxx * syy) };
}
const medidas = [];
for (const [nombre, frecs, P, k, m, seg] of [
  ['quinta temperada sobre la cuerda', [REF.cuerda, REF.cuerda * MAT.razon(700)], 8, 3, 2, 10],
  ['tercera temperada sobre la cuerda', [REF.cuerda, REF.cuerda * MAT.razon(400)], 8, 5, 4, 3],
  ['el principio y el final de doce quintas', [REF.quintas, REF.quintas * MAT.razon(COMA_PIT)], 8, 1, 1, 6],
  ['la quinta de do mayor en temperamento igual', [REF.teclado, REF.teclado * MAT.razon(400), REF.teclado * MAT.razon(700)], 8, 3, 2, 10],
  ['la tercera de do mayor en temperamento igual', [REF.teclado, REF.teclado * MAT.razon(400), REF.teclado * MAT.razon(700)], 8, 5, 4, 3],
]) {
  const tri = frecs.length === 3, par = MAT.pares(frecs, MAT.timbre(P), BATIDO.corte).find(p => p.k === k && p.m === m && p.i === 0 && p.j === (tri && k === 3 ? 2 : 1));
  if (!par) { fail('pares() no da la pareja esperada en', nombre); continue; }
  const r = batidoMedido(frecs, P, par, seg), err = Math.abs(r.ritmo - Math.abs(par.df)) / Math.abs(par.df);
  medidas.push(`${Math.abs(par.df).toFixed(3)} (medido ${r.ritmo.toFixed(3)})`);
  if (err > .02) fail(`${nombre}: se predicen ${Math.abs(par.df).toFixed(4)} batidos por segundo y la síntesis da ${r.ritmo.toFixed(4)}`);
  if (!(r.parecido > .97)) fail(`${nombre}: la amplitud medida no se parece a nivel() (${r.parecido.toFixed(3)})`);
}

/* ---------- 2. datos ---------- */
if (!same(VISTAS, ['cuerda', 'quintas', 'partes', 'teclado'])) fail('VISTAS debe tener cuerda, quintas, partes y teclado');
/* los otros nombres con que un enlace puede llamar a una vista; #reparto va en vídeos ya publicados: no se quita */
if (Object.getPrototypeOf(ALIAS) !== null) fail('ALIAS debe ir sin prototipo: lo que trae un enlace se busca en él');
for (const [k, v] of Object.entries(ALIAS)) if (!/^[a-z]+$/.test(k) || VISTAS.includes(k) || !VISTAS.includes(v)) fail('ALIAS mal definido:', k, '→', v);
if (ALIAS.reparto !== 'teclado') fail('#reparto debe abrir la sala 3');
if (LA !== 440 || !igual(REF.cuerda, LA / 2) || !igual(REF.quintas, LA * 2 ** (-16 / 12)) || !igual(REF.teclado, LA * 2 ** (-9 / 12))) fail('REF debe salir del la de 440 Hz por semitonos iguales');
const clase = id => ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 })[id[0]] + (id[1] === '#' ? 1 : id[1] === 'b' ? -1 : 0);
if (TECLAS.length !== 12 || TECLAS.some((id, k) => !/^[A-G][#b]?$/.test(id) || (clase(id) + 12) % 12 !== k)) fail('TECLAS debe nombrar las doce teclas desde el do');
if (!same(NEGRAS, TECLAS.map((id, k) => id.length > 1 ? k : -1).filter(k => k >= 0))) fail('NEGRAS no coincide con las teclas alteradas');
if (CADENA.length !== 13 || CADENA.some((id, k) => !/^[A-G]#?$/.test(id) || clase(id) % 12 !== (clase(CADENA[0]) + 7 * k) % 12)) fail('CADENA debe subir de quinta en quinta');
if (CADENA.slice(0, 7).some(id => id.length > 1) || CADENA.slice(7, 12).some(id => id.length < 2)) fail('las siete primeras notas de CADENA deben ser las teclas blancas');
if (!igual(REF.quintas, LA * 2 ** ((clase(CADENA[0]) - 9 - 12) / 12))) fail('REF.quintas no es la primera nota de CADENA');
const ivIds = new Set();
for (const o of INTERVALOS) {
  if (!/^[a-z-]+$/.test(o.id) || ivIds.has(o.id)) fail('intervalo repetido o con id no válido:', o.id); ivIds.add(o.id);
  if (!(o.n > o.d && o.n <= 2 * o.d) || Math.abs(MAT.cents(o.n / o.d) - 100 * o.s) > 20) fail('el intervalo', o.id, 'no cuadra con sus semitonos');
  if (o.n > PARCIALES.inicial) fail('el intervalo', o.id, 'no tiene armónicos comunes con los', PARCIALES.inicial, 'de partida');
}
if (!ivIds.has(CUERDA.inicial) || CUERDA.min !== 0 || CUERDA.max !== 1200 || !(CUERDA.paso > 0)) fail('CUERDA mal definida');
if (!(PARCIALES.min === 1 && PARCIALES.min <= PARCIALES.inicial && PARCIALES.inicial <= PARCIALES.max)) fail('PARCIALES mal definido');
if (!same(VOCES, ['a', 'b', 'ab'])) fail('VOCES debe tener a, b y ab');
if (!(QUINTAS.min === 1 && QUINTAS.min <= QUINTAS.inicial && QUINTAS.inicial <= QUINTAS.max) || QUINTAS.rotulos.some(n => n < QUINTAS.min || n > QUINTAS.max)) fail('QUINTAS mal definido');
for (const n of recQ.concat(recP)) if (n > 3 && n !== 7 && n !== 29 && !QUINTAS.rotulos.includes(n)) fail('la barra', n, 'es un récord y no lleva rótulo');
if (!same(Object.keys(QUINTAS.tope), ['quintas', 'partes']) || !(QUINTAS.lupa > COMA_PIT)) fail('QUINTAS.tope o QUINTAS.lupa mal definidos');
const afIds = new Set(AFINACIONES.map(o => o.id));
if (afIds.size !== AFINACIONES.length || !same([...afIds], ['pitagorica', 'igual', 'mesotonico'])) fail('AFINACIONES debe tener pitagorica, igual y mesotonico');
for (const o of AFINACIONES) if (!['pit', 'sin'].includes(o.coma) || !(DELTA[o.id] >= TECLADO.min && DELTA[o.id] <= TECLADO.max)) fail('la afinación', o.id, 'cae fuera del mando');
if (!afIds.has(TECLADO.inicial) || !TECLADO.modos.includes(TECLADO.modo) || !same(TECLADO.modos, ['nota', 'quinta', 'tercera', 'acorde']) || !(TECLADO.tecla >= 0 && TECLADO.tecla < 12)) fail('TECLADO mal definido');
if (!(0 < BATIDO.quieto && BATIDO.quieto < 1 && 1 < BATIDO.lento && BATIDO.lento < BATIDO.corte && BATIDO.corte < BATIDO.aspero)) fail('BATIDO mal ordenado');
if (!(TIRA.min < TIRA.max && TIRA.ciclos >= 2)) fail('TIRA mal definida');
if (!(SONIDO.volumen > 0 && SONIDO.volumen * 1.9 * Math.sqrt(SON.VOCES) < 1)) fail('SONIDO.volumen: cuatro notas a la vez podrían saturar');
if (!(REF.teclado * 2 * 1.6 * PARCIALES.max < 20000)) fail('los armónicos más altos pasan de lo que cabe en un altavoz');
const idOk = id => /^[a-z0-9-]+$/.test(id), r2 = x => Math.round(x * 100) / 100, r1 = x => Math.round(x * 10) / 10;
const notaIds = new Set(), pasoIds = new Set();
for (const o of NOTAS) {
  if (!idOk(o.id) || notaIds.has(o.id)) fail('id de nota repetido o no válido:', o.id); notaIds.add(o.id);
  if (!CERTEZAS.includes(o.z)) fail('certeza desconocida en la nota', o.id);
  if (!Array.isArray(o.cifras) || !o.cifras.length || o.cifras.some(c => typeof c !== 'number')) fail('la nota', o.id, 'debe declarar sus cifras');
}
/* las cifras de las notas que salen de las matemáticas o de los datos */
const cifrasDe = id => (NOTAS.find(o => o.id === id) || { cifras: [] }).cifras;
const exige = (id, lista) => { for (const c of lista) if (!cifrasDe(id).some(x => igual(x, c, 1e-9 * Math.max(1, Math.abs(c))))) fail('la nota', id, 'debería declarar la cifra', c); };
exige('coma', [12, 7, r2(COMA_PIT), Number(3n ** 12n), Number(2n ** 19n)]);
exige('cent', [MAT.OCTAVA, MAT.OCTAVA / 12]);
exige('la', [LA, REF.cuerda]);
exige('mesotonico', [8, 11, r2(COMA_SIN / 4), 4]);   /* 4: las quintas que caben en una tercera */
exige('igual', [12, Math.round(2 ** (1 / 12) * 1e6) / 1e6]);
exige('cincuenta-y-tres', [53, Math.round(53 * Math.log2(1.5)), r2(MAT.hueco(53))]);
exige('umbral', [Math.round(COMA_PIT / 12)]);
for (const p of RECORRIDO) {
  if (!idOk(p.id) || pasoIds.has(p.id)) fail('parada repetida o con id no válido:', p.id); pasoIds.add(p.id);
  if (!VISTAS.includes(p.vista)) fail('vista desconocida en la parada', p.id);
  if (p.iv != null && !ivIds.has(p.iv)) fail('intervalo desconocido en la parada', p.id);
  if (p.tipo != null && !['pura', 'temperada'].includes(p.tipo)) fail('tipo desconocido en la parada', p.id);
  if (p.P != null && !(Number.isInteger(p.P) && p.P >= PARCIALES.min && p.P <= PARCIALES.max)) fail('la parada', p.id, 'pide unos armónicos fuera de rango');
  if (p.voz != null && !VOCES.includes(p.voz)) fail('voz desconocida en la parada', p.id);
  if (p.n != null && !(Number.isInteger(p.n) && p.n >= QUINTAS.min && p.n <= QUINTAS.max)) fail('la parada', p.id, 'pide un número de quintas fuera de rango');
  if (p.oye != null && !['q', 't'].includes(p.oye)) fail('intervalo que suena desconocido en la parada', p.id);
  if (p.af != null && !afIds.has(p.af)) fail('afinación desconocida en la parada', p.id);
  if (p.k != null && !(Number.isInteger(p.k) && p.k >= 0 && p.k < 12)) fail('tecla desconocida en la parada', p.id);
  if (p.modo != null && !TECLADO.modos.includes(p.modo)) fail('modo desconocido en la parada', p.id);
  if (p.vista === 'cuerda' && !(p.iv && p.tipo && p.P && p.voz)) fail('la parada', p.id, 'de la sala 1 debe fijar intervalo, tipo, armónicos y voz');
  if (p.vista === 'teclado' && !(p.af && p.k != null && p.modo)) fail('la parada', p.id, 'de la sala 3 debe fijar afinación, tecla y modo');
  if ((p.vista === 'quintas' || p.vista === 'partes') && p.n == null) fail('la parada', p.id, 'de la sala 2 debe fijar n');
}

/* ---------- 3. plantilla y lógica: qué textos piden ---------- */
const tpl = read('doce-template.html'), app = read('doce-app.js');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'MAT', 'SON', 'DATA', 'APP']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
if (tpl.indexOf('{{MAT}}') > tpl.indexOf('{{SON}}') || tpl.indexOf('{{SON}}') > tpl.indexOf('{{DATA}}') || tpl.indexOf('{{DATA}}') > tpl.indexOf('{{APP}}')) fail('la plantilla debe cargar MAT, SON, DATA y APP en ese orden');
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* los textos que doce-app.js pide con la clave escrita entera, T.ui['clave'], y los que elige entre varias claves,
   T.ui[condición ? 'una' : 'otra']; mayus, veces, cada y unas son frases que solo usan otras frases */
const eleccion = [...app.matchAll(/T\.ui\[([^\]]*\?[^\]]*)\]/g)].flatMap(m => [...m[1].matchAll(/'([a-z.0-9]+)'/g)].map(x => x[1])).filter(k => k.includes('.'));
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]).concat(eleccion))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))].concat(['mayus', 'veces', 'cada', 'unas']);
for (const [nombre, src] of [['doce-app.js', app], ['doce-mat.js', read('doce-mat.js')], ['doce-son.js', read('doce-son.js')], ['doce-data.js', read('doce-data.js')]]) {
  if (/[áéíóúñ¿¡]/i.test(src.replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en doce-textos.<idioma>.js)');
}
if (/[áéíóúñ]/i.test(tpl.replace(/\{\{t:[^{}]*\}\}/g, '').replace(/<!--[\s\S]*?-->/g, ''))) fail('la plantilla parece llevar texto en español fuera de los marcadores');

/* ---------- 4. interfaz: lo que se puede comprobar sin abrir la página ---------- */
{
  const css = read('doce-styles.css'), sinNotas = s => s.replace(/\/\*[\s\S]*?\*\//g, ''), app0 = sinNotas(app), css0 = sinNotas(css);
  /* un peso que solo usa el dibujo puede llegar cuando las demás tipografías ya están: hay que volver a medir entonces */
  if (!/document\.fonts\.addEventListener\('loadingdone', \(\) => \{ measure\(\); \}\)/.test(app0) || !/document\.fonts\.ready\.then\(\(\) => \{ measure\(\); \}\)/.test(app0)) fail('doce-app.js debe volver a medir en fonts.ready y en cada loadingdone');
  /* ninguna letra por debajo de 12 px, ni en el dibujo ni en la interfaz */
  const letras = [...app0.matchAll(/\bfuente\(([^,)]+)/g)].flatMap(m => m[1].replace(/^[^?]*\?/, '').split(':').map(Number)), tallas = [...css0.matchAll(/font-size:([\d.]+)px/g)].map(m => +m[1]);
  if (letras.length < 8 || letras.some(x => !(x >= 12))) fail('el dibujo tiene letra de menos de 12 px:', letras.join(' '));
  if (tallas.length < 20 || tallas.some(x => x < 12)) fail('la interfaz tiene letra de menos de 12 px:', tallas.filter(x => x < 12).join(' '));
  /* los pasos con que se aprieta la interfaz: los mismos en la lógica y en los estilos, y cada vez con menos dibujo */
  const pasos = [...(/const APRIETO = \[(.*?)\];/.exec(app0) || ['', ''])[1].matchAll(/\['(ap\d)', (\d+)\]/g)].map(m => [m[1], +m[2]]);
  if (!pasos.length || pasos.some((p, i) => i && p[1] > pasos[i - 1][1]) || !same(pasos.map(p => p[0]), [...new Set([...css0.matchAll(/\.(ap\d)\b/g)].map(m => m[1]))])) fail('APRIETO y doce-styles.css no tienen los mismos pasos, o no van de más a menos');
  /* «Empezar de nuevo» borra, sala por sala, todo lo que guarda el enlace: si se añade algo a uno, falta en el otro */
  const guarda = [...app0.matchAll(/\bpon\('([a-z]+)',/g)].map(m => m[1]), propio = [...(/const PROPIO = \{(.*?)\};/.exec(app0) || ['', ''])[1].matchAll(/(\w+): \[(.*?)\]/g)].map(m => [m[1], [...m[2].matchAll(/'([a-z]+)'/g)].map(x => x[1])]);
  if (!guarda.length || !same(propio.map(p => p[0]), VISTAS) || !same([...new Set(propio.flatMap(p => p[1]))], [...new Set(guarda)])) fail('PROPIO no reparte entre las vistas lo mismo que guarda estado()');
  /* lo que se pulsa responde en 44 px aunque se dibuje más pequeño: cada botón de la plantilla está en la regla de los
     estilos que pone esa zona, y los mandos, que no pueden llevarla, los miden */
  const zona = ((/\n([^\n{}]+)\{content:"";position:absolute;inset:min\(0px,calc\(\(100% - 44px\)\/2\)\)\}/.exec(css) || [])[1] || '').split(',').map(x => x.replace(/::after$/, '')), botones = [...tpl.matchAll(/<button\b([^>]*)>/g)];
  if (zona.length < 6 || botones.length < 20) fail('la comprobación ya no encuentra las zonas de 44 px de los estilos o los botones de la plantilla:', zona.length, botones.length);
  for (const [todo, at] of botones) {
    const cl = ((/class="([^"]*)"/.exec(at) || [])[1] || '').split(' ').filter(Boolean).map(x => '.' + x);
    if (!(/role="tab"/.test(at) ? zona.includes('.salas button') : /data-v=|id="p-/.test(at) ? zona.includes('.seg button') : cl.some(x => zona.includes(x)))) fail('un botón de la plantilla no responde en 44 px:', todo.slice(0, 80));
  }
  if (!/\ninput\[type=range\]\{[^}]*height:44px/.test(css)) fail('los mandos deben medir 44 px de alto');
  /* El enlace, ejecutado tal como está en la lógica: lo que se escribe se lee igual; cada vista se abre a secas como
     siempre; «Empezar de nuevo» la deja así y no toca las demás; y un nombre que no es una vista no abre nada */
  const trozo = (de, a) => { const i = app.indexOf(de), k = app.indexOf(a, i + 1); if (i < 0 || k < 0) { fail('la comprobación ya no encuentra en doce-app.js:', de.trim()); return ''; } return app.slice(i, k); };
  try {
    const c = { ...ctx.X, PURO: Object.fromEntries(INTERVALOS.map(o => [o.id, MAT.cents(o.n / o.d)])), DELTA, S: { ult2: 'quintas' }, sincronizar() {}, recalc() {} }; vm.createContext(c);
    vm.runInContext(trozo('\nconst PROPIO = ', '\nfunction guardarLuego()') + '\nthis.E = { PROPIO, estado, leer, aplicar, enCero, empezar };', c);
    const { estado, leer, aplicar, enCero, empezar } = c.E, S = c.S, abre = h => { const o = leer(h); if (!o) fail('el enlace #' + h + ' no abre nada'); else aplicar(o); return !!o; };
    const deEntrada = { cuerda: () => S.c === c.PURO[CUERDA.inicial] && S.tipo === 'pura' && S.P === 8 && S.voz === 'ab', quintas: () => S.n === 12, partes: () => S.n === 12 && S.oye === 'q', teclado: () => S.d === DELTA.igual && S.k === 0 && S.modo === 'acorde' };
    for (const h of [...VISTAS, ...Object.keys(ALIAS)]) { const v = ALIAS[h] || h; if (abre(h) && (S.vista !== v || !deEntrada[v]() || estado() !== v || !enCero())) fail('el enlace #' + h + ' no abre su sala como siempre'); }
    for (const h of ['cuerda&c=400&tp=t&p=12&v=a', 'quintas&n=53', 'partes&n=31&o=t', 'teclado&d=-5.377&k=8&m=quinta', 'cuerda&c=316.9&n=5&o=t&d=-1.5&k=3&m=nota', 'partes&c=1200&p=1&n=1&k=11']) {
      if (!abre(h)) continue; if (estado(true) !== h) fail('el enlace #' + h + ' se guarda como', estado(true));
      const suya = h.split('&').filter((kv, i) => !i || c.E.PROPIO[S.vista].includes(kv.split('=')[0])).join('&'); if (estado() !== suya) fail('el enlace #' + h + ' deja en la dirección #' + estado() + ' y no #' + suya + ', que es lo de su sala');
      const v = S.vista, otras = VISTAS.filter(x => x !== v && !(/quintas|partes/.test(x) && /quintas|partes/.test(v))), como = () => { const r = {}; for (const x of otras) { S.vista = x; r[x] = estado().split('&').slice(1).filter(kv => ({ cuerda: /^(c|tp|p|v)=/, quintas: /^n=/, partes: /^[no]=/, teclado: /^[dkm]=/ })[x].test(kv)).join('&'); } S.vista = v; return JSON.stringify(r); }, antes = como();
      empezar(); if (S.vista !== v || !deEntrada[v]() || !enCero()) fail('«Empezar de nuevo» no deja la vista', v, 'como se abre, viniendo de #' + h); if (como() !== antes) fail('«Empezar de nuevo» en', v, 'toca otra sala');
    }
    for (const h of ['', 'constructor', '__proto__', 'toString', 'temperamento', 'reparto2']) if (leer(h)) fail('#' + h + ' no debería abrir una vista');
  } catch (e) { fail('la comprobación no puede ejecutar el enlace de doce-app.js:', e.message); }
  /* lo que oye quien no ve la página: al cambiar algo, la frase de antes se borra en el acto; la nueva se dice cuando el
     cambio se asienta, una sola aunque haya varios seguidos, y luego se quita */
  try {
    const el = { textContent: '' }, espera = [], v = { el, espera }; vm.createContext(v);
    vm.runInContext('const S = { dicho: "", anuncio: 0, listo: true }, $ = () => el, txt = (e, s) => { e.textContent = s; }, clearTimeout = () => { espera.length = 0; }, setTimeout = (f, ms) => { espera.push([f, ms]); return 1; };' + trozo('\nfunction decir(frase) {', '\n}\n') + '\n}\nthis.decir = decir;', v);
    const pasa = () => { const [f] = espera.shift() || [() => fail('decir: no queda nada por decir')]; f(); }, es = (s, cuando) => { if (el.textContent !== s) fail('la frase para lector de pantalla,', cuando + ', dice', JSON.stringify(el.textContent), 'y no', JSON.stringify(s)); };
    v.decir('una'); es('', 'recién cambiado algo'); pasa(); es('una', 'cuando el cambio se asienta');
    v.decir('otra'); es('', 'al cambiar otra vez'); v.decir('la tercera'); es('', 'con dos cambios seguidos'); if (espera.length !== 1) fail('decir: dos cambios seguidos deben anunciar solo el último');
    pasa(); es('la tercera', 'tras dos cambios seguidos'); pasa(); es('', 'pasado un momento');
  } catch (e) { fail('la comprobación no puede ejecutar decir() de doce-app.js:', e.message); }
  /* el sonido, junto: su botón, su aviso y lo que decide qué suena van en el mismo grupo */
  const son = (/<div class="son"[\s\S]*?<p class="son-txt"[^>]*><\/p>\s*<\/div>/.exec(tpl) || [''])[0];
  for (const id of ['b-son', 's-voz', 's-oye', 's-modo', 'b-escala', 'son-txt']) if (!son.includes('id="' + id + '"')) fail('en la plantilla,', id, 'debe ir en el grupo del sonido');
}

/* ---------- 5. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^doce-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta doce-textos.es.js');
/* cifras que ciertos textos deben decir porque salen de los datos o de las matemáticas; se redondean como en la
   aplicación: los cents, con dos decimales por debajo de 30 y con uno por encima; los batidos, con dos cifras */
const ct = c => Math.abs(c) < 29.995 ? r2(Math.abs(c)) : r1(Math.abs(c)), sig2 = x => Number(x.toPrecision(2));
const paso = id => RECORRIDO.find(p => p.id === id) || {};
const bat = (frecs, k, m, i = 0, j = 1) => Math.abs((MAT.pares(frecs, amps8, BATIDO.aspero).find(p => p.k === k && p.m === m && p.i === i && p.j === j) || { df: NaN }).df);
const fa = REF.cuerda, fq = REF.quintas, fd = REF.teclado, afI = MAT.afinacion(QUINTA + DELTA.igual), afM = MAT.afinacion(QUINTA + DELTA.mesotonico);
const p7 = MAT.pasos(7), p12 = MAT.pasos(12), q12 = MAT.mejor(12, QUINTA), t12 = MAT.mejor(12, TERCERA), q31 = MAT.mejor(31, QUINTA), t31 = MAT.mejor(31, TERCERA);
const DEBE = {
  'ui «ayuda.quintas»': [12, 3, 2, 5, 4],
  'ui «ayuda.teclado»': [12, 11],
  'ui «ayuda.sonido»': [PARCIALES.inicial, PARCIALES.min, PARCIALES.max, LA],
  'ui «ayuda.rigor»': [BATIDO.corte],
  'pasos.quinta.d': [3 * fa, 6 * fa],
  'pasos.quinta-piano.d': [700, ct(700 - QUINTA), 3 * fa, r1(2 * fa * MAT.razon(700)), sig2(1 / bat([fa, fa * MAT.razon(700)], 3, 2))],
  'pasos.tercera-piano.d': [400, ct(400 - TERCERA), sig2(bat([fa, fa * MAT.razon(400)], 5, 4)), 12],
  'pasos.cinco.d': [paso('cinco').n, ct(MAT.hueco(5))],
  'pasos.siete.d': [paso('siete').n, p7[0].veces, ct(p7[0].c), p7[1].veces, ct(p7[1].c), ct(MAT.hueco(7))],
  'pasos.doce.d': [paso('doce').n, ct(p12[0].c), ct(p12[1].c), ct(MAT.hueco(12)), sig2(bat([fq, fq * MAT.razon(MAT.hueco(12))], 1, 1))],
  'pasos.cincuenta-y-tres.d': [41, 12, paso('cincuenta-y-tres').n, ct(MAT.hueco(53)), sig2(1 / bat([fq, fq * MAT.razon(MAT.hueco(53))], 1, 1))],
  'pasos.igualar.d': [paso('igualar').n, 1200 / 12, ct(q12.e), sig2(1 / bat([fq, fq * MAT.razon(q12.c)], 3, 2)), ct(t12.e)],
  'pasos.treinta-y-una.d': [paso('treinta-y-una').n, ct(t31.e), ct(q31.e), 53],
  'pasos.pitagorica.d': [11, ct(COMA_PIT)],
  'pasos.mesotonico.d': [ct(COMA_SIN / 4), 4, 7],
  'pasos.lobo.d': [ct(MAT.intervalo(afM, 8, 7) - QUINTA), ct(MAT.intervalo(afM, 8, 4) - TERCERA)],
  'pasos.igual.d': [12, ct(COMA_PIT / 12), ct(400 - TERCERA), sig2(bat([fd, fd * MAT.razon(afI[4]), fd * MAT.razon(afI[7])], 5, 4))],
};
for (const o of NOTAS) DEBE['notas.' + o.id + '.d'] = o.cifras;
/* la cuenta de las doce quintas, la que cita el vídeo: el primer caso de cada frase de ARGS */
{
  const k = MAT.cuenta(12), h = Number(k.h.toFixed(k.dh)), q = Number(k.q.toFixed(k.dq));
  Object.assign(DEBE, { 'f.caben (caso 1)': [12, MAT.octavas(12), h], 'f.repartidos (caso 1)': [h, 12, q], 'f.iguales (caso 1)': [12, MAT.octavas(12), h, 12, q], 'f.repartoCorto (caso 1)': [h, 12, q], 'f.afIgual (caso 1)': [12, q], 'f.afPura (caso 1)': [11, h] });
}
/* las frases que tienen otra más corta, de más larga a más corta. Caso a caso, la corta no dice cifras que la larga no
   diga, y es más corta */
const CORTAS = [['cuerdaPura', 'cuerdaPuraCorta'], ['cuerdaTemp', 'cuerdaTempCorta'], ['cuerdaCerca', 'cuerdaCercaCorta'], ['repartidos', 'repartoCorto'], ['iguales', 'repartoCorto'], ['afPura', 'afPuraCorta', 'afPuraMinima'], ['afIgual', 'afIgualCorta'],
  ['afGeneral', 'afGeneralCorta', 'afGeneralMinima'], ['seOye', 'seOyeCorto'], ['seOyeAcorde', 'seOyeAcordeCorto'], ['lateCorto', 'lateMinimo'], ['cvBate', 'cvBateCorto']];
/* y lo que afirman con palabras varias paradas */
if (MAT.records(40, MAT.hueco).pop() !== 12) fail('parada cincuenta-y-tres: hasta las 41 quintas el mejor cierre debe ser el de 12');
if (recP.filter(n => Math.abs(MAT.mejor(n, QUINTA).e) < 5)[0] !== 12) fail('parada treinta-y-una: 12 debe ser la primera división con una quinta casi exacta');
if (!(Math.abs(MAT.mejor(53, QUINTA).e) < 1 && Math.abs(MAT.mejor(53, TERCERA).e) < 2)) fail('parada treinta-y-una: con 53 partes deben acertar la quinta y la tercera');
if (paso('pitagorica').k !== 8 || paso('lobo').k !== 8 || TECLAS[8] !== 'G#' || TECLAS[3] !== 'Eb') fail('las paradas del lobo deben ir en la tecla de sol sostenido');
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma */
const ARGS = F => {
  const c = x => F.fmtCents(x, Math.abs(x) < 29.995 ? 2 : 1), hz = f => F.fmtHz(f, 1), e = n => F.num(String(n));
  return {
    paso: [[3, 15]], cvLarga: [[hz(220)]], cvCorta: [[hz(329.63)]], tecla: [['x']], barraQ: [[e(12), c(23.46)]], barraP: [[e(12), c(1.955), c(13.686)]],
    cuerdaPura: [['x', '3:2', '2/3']], cuerdaPuraCorta: [['x', '3:2', '2/3']], cuerdaTemp: [['x', c(700), c(1.955), false], ['x', c(400), c(13.686), true]], cuerdaTempCorta: [['x', c(1.955), false], ['x', c(13.686), true]],
    cuerdaCerca: [[c(705), c(3.045), true, 'x'], [c(380), c(6.31), false, 'x']], cuerdaCercaCorta: [[c(705), c(3.045), true, 'x'], [c(380), c(6.31), false, 'x']], cuerdaLibre: [[c(650)]], mayus: [['x']],
    veces: [[F.sig(2.38, 2)], [F.sig(1.02, 2)]], cada: [[F.sig(1.342, 2)], [F.sig(1.02, 2)]], unas: [[F.sig(2.38, 2)], [F.sig(1.02, 2)]], coincide: [[3, 2, hz(660)]], bate: [[5, 4, hz(1100), hz(1108.73), F.sig(8.73, 2)]], bateLento: [[3, 2, hz(660), hz(659.26), F.sig(1.342, 2)]], aspero: [[3, 2, F.fmtHz(26, 0)]],
    notasBaten: [[hz(174.61), hz(177), F.sig(2.38, 2)]], notasLento: [[hz(174.61), hz(174.98), F.sig(2.74, 2)]], notasAspero: [[hz(174.61), hz(196.4)]],
    caben: [[e(12), e(7), c(23.46), true, false, false], [e(5), e(3), c(90.22), false, false, false], [e(2), e(1), c(203.91), true, false, true], [e(1), e(1), c(498.04), false, true, true]],
    repartidos: [[F.fixed(23.46, 2), e(12), c(1.955), true], [F.fixed(90.2, 1), e(5), c(18.04), false]], repartoCorto: [[F.fixed(23.46, 2), e(12), c(1.955), true], [F.fixed(90.2, 1), e(5), c(18.04), false]],
    iguales: [[e(12), e(7), F.fixed(23.46, 2), c(1.955), true, false], [e(5), e(3), F.fixed(90.2, 1), c(18.04), false, false], [e(2), e(1), F.fixed(203.9, 1), c(101.96), true, true]],
    pasos2: [[e(12), e(5), c(113.69), e(7), c(90.22)]], pasos3: [[e(4), e(1), c(498.04), e(1), c(294.13), e(2), c(203.91)]],
    partes: [[e(12), c(100)]], parteQ: [[e(7), c(1.955), false, false], [e(3), c(18.04), true, false], [e(1), c(498.04), true, true]], parteT: [[e(4), c(13.686), true, false], [e(6), c(7.37), false, false], [e(1), c(213.69), true, true]],
    afPura: [['x', 'y', c(23.46)]], afPuraCorta: [['x', 'y', c(23.46)]], afPuraMinima: [[c(23.46)]], afIgual: [[c(1.955)]], afIgualCorta: [[c(1.955)]],
    afGeneral: [[c(5.377), false, 'x', 'y', c(35.68), true], [c(.7), true, 'x', 'y', c(31.16), false]], afGeneralCorta: [[c(5.377), false, 'x', 'y', c(35.68), true], [c(.7), true, 'x', 'y', c(31.16), false]], afGeneralMinima: [[c(5.377), false, c(35.68), true], [c(.7), true, c(31.16), false]],
    desv: [[null], [c(5.377), false], [c(13.686), true]], selNota: [['x', hz(261.63)]], selQuinta: [['x', 'y', 'z']], selTercera: [['x', 'y', 'z']], selAcorde: [['x', 'y', 'z']],
    ritmo: [['quieto'], ['lento', F.sig(1.13, 2)], ['bate', F.sig(10.4, 2)], ['aspero']], acordeBate: [['x', 'y']],
    ...Object.fromEntries(['seOye', 'seOyeCorto'].map(k => [k, [['quieto'], ['muylento', F.sig(1.342, 2)], ['lento', F.sig(2.38, 2)], ['rapido', F.sig(8.7, 2)], ['aspero'], ['una'], ['nada']]])), seOyeDebil: [[false, F.sig(8.7, 2)], [true, F.sig(2.5, 2)]],
    ...Object.fromEntries(['late', 'lateCorto'].map(k => [k, [['lento', F.sig(1.13, 2)], ['quieto'], ['bate', F.sig(10.4, 2)], ['aspero']]])), lateMinimo: [['lento', F.sig(1.13, 2)]], seOyeAcorde: [['x', 'y']], seOyeAcordeCorto: [['x', 'y']],
    ...Object.fromEntries(['cvBate', 'cvBateCorto'].map(k => [k, [[hz(174.61), hz(177), false, F.sig(2.38, 2)], [hz(660), hz(659.26), true, F.sig(1.342, 2)]]])),
  };
};
const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'doce-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('doce-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('doce-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) console.log('aviso:', file, 'tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) console.log('aviso:', file, 'tiene una frase que nadie usa:', k);
  if (!Array.isArray(T.solfa) || T.solfa.length !== 7 || new Set(T.solfa).size !== 7) err('solfa debe nombrar las siete notas'); else T.solfa.forEach((v, i) => str(v, 'solfa.' + i));
  for (const [grupo, ids] of [['intervalos', [...ivIds]], ['afinaciones', [...afIds]]]) {
    if (!same(Object.keys(T[grupo] || {}), ids)) err(grupo, 'no coincide con los datos'); else for (const id of ids) str(T[grupo][id], grupo + '.' + id);
  }
  if (!same(Object.keys(T.cert), CERTEZAS)) err('cert no coincide con los niveles de certeza');
  for (const [k, v] of Object.entries(T.cert)) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k); str(v[1], 'cert.' + k, 20); } }
  for (const [grupo, ids] of [['notas', [...notaIds]], ['pasos', [...pasoIds]]]) {
    if (!same(Object.keys(T[grupo]), ids)) err(grupo, 'no coincide con los datos:', ids.filter(i => !(i in T[grupo])).concat(Object.keys(T[grupo]).filter(i => !ids.includes(i))).join(', '));
    for (const id of ids) { const t = T[grupo][id]; if (!t) continue; str(t.n, `${grupo}.${id}.n`); str(t.d, `${grupo}.${id}.d`, 40); for (const k of Object.keys(t)) if (k !== 'n' && k !== 'd') err(`${grupo}.${id}`, 'tiene un campo desconocido:', k); }
  }
  /* todos los textos de este idioma, con su nombre */
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', T.ui[k]]);
  for (const g of ['intervalos', 'afinaciones']) for (const k of Object.keys(T[g] || {})) todos.push([g + '.' + k, T[g][k]]);
  for (const k of Object.keys(T.cert)) if (Array.isArray(T.cert[k])) todos.push(['cert.' + k, T.cert[k].join(' | ')]);
  for (const g of ['notas', 'pasos']) for (const id of Object.keys(T[g])) for (const k of ['n', 'd']) todos.push([`${g}.${id}.${k}`, T[g][id][k]]);
  const args = ARGS(F);
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('doce-check.js no tiene argumentos de prueba para la frase', k); continue; }
    args[k].forEach((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s); todos.push([`f.${k} (caso ${i + 1})`, s]); });
  }
  T.todos = Object.fromEntries(todos);
  /* los nombres que se ven bajo los iconos: cada botón lleva el suyo, y el nombre completo lo contiene */
  for (const m of tpl.matchAll(/<button class="ib"([^>]*)>[\s\S]*?<\/button>/g)) {
    const largo = (/aria-label="\{\{t:([^}]*)\}\}"/.exec(m[1]) || [])[1], corto = (/<span aria-hidden="true">\{\{t:([^}]*)\}\}<\/span>/.exec(m[0]) || [])[1];
    if (!largo || !corto || !(T.ui[largo] || '').toLowerCase().includes((T.ui[corto] || '-').toLowerCase())) err('un botón de la cabecera no lleva su nombre debajo, o el nombre completo no lo contiene:', largo, corto);
  }
  for (const serie of CORTAS) for (let j = 1; j < serie.length; j++) args[serie[j]].forEach((_, i) => {
    const [a, b] = [serie[j - 1], serie[j]].map(k => T.todos[`f.${k} (caso ${i + 1})`]), fa = figures(a, lang), falta = figures(b, lang).filter(x => !fa.includes(x));
    if (falta.length) err('f.' + serie[j], 'dice una cifra que f.' + serie[j - 1], 'no dice:', falta.join(', '));
    if (b.length >= a.length) err('f.' + serie[j], 'debería ser más corta que f.' + serie[j - 1] + ':', b);
  });
  /* la división no se parte entre dos renglones */
  for (const k of ['repartidos', 'repartoCorto', 'iguales']) if (!/\d\u00A0÷\u00A0\d+\u00A0=\u00A0\d/.test(T.todos[`f.${k} (caso 1)`])) err('f.' + k, 'debe escribir la división con espacios que no se partan');
  /* la versión más corta del acorde abrevia la unidad, pero no la quita */
  if (!/\d\u00A0s$/.test(T.todos['f.lateMinimo (caso 1)'])) err('f.lateMinimo', 'debe acabar en los segundos, con un espacio que no se parta');
  /* cada texto que cita un dato debe decir su cifra */
  for (const [what, nums] of Object.entries(DEBE)) {
    const s = T.todos[what]; if (typeof s !== 'string') { err('no existe el texto', what); continue; }
    const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => typeof x === 'number' && Math.abs(x - n) <= 1e-9 * Math.max(1, Math.abs(n)))) err(what, 'debería decir la cifra', n, 'y dice', JSON.stringify(figs));
  }
  /* ninguna cifra con más de cuatro dígitos seguidos sin el espacio de los miles (los años no llegan) */
  for (const [what, s] of todos) if (typeof s === 'string' && /\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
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

console.log(`matemáticas: coma pitagórica ${COMA_PIT.toFixed(4)} cents; cierres de la cadena en ${recQ.join(', ')}; mejores quintas en partes iguales con ${recP.join(', ')}`);
console.log('batidos por segundo, predichos y medidos sobre el sonido sintetizado:', medidas.join('; '));
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
