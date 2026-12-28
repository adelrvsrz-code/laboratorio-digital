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
vm.runInContext(read('ondas-mat.js') + '\n' + read('ondas-data.js') + '\nthis.X = { MAT, N_PUNTOS, AMPLITUD, CICLO, VISTAS, FORMAS, TRAZO, PASOS_N, N_INICIAL, BARRAS, TONO, MUESTRAS, RUEDA, ASPAS, SONIDO, GIBBS, CERTEZAS, NOTAS, RECORRIDO };', ctx);
const { MAT, N_PUNTOS: N, AMPLITUD: AMP, VISTAS, FORMAS, TRAZO, PASOS_N, N_INICIAL, BARRAS, TONO, MUESTRAS, RUEDA, ASPAS, SONIDO, GIBBS, CERTEZAS, NOTAS, RECORRIDO } = ctx.X;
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
/* la rueda y la cámara (sala 3). Fuerza bruta, sin la fórmula: se gira la rueda lo que gira entre dos fotos y se busca,
   pala por pala y vuelta por vuelta, el camino más corto de una pala de la foto nueva a una de la anterior. Da las vueltas
   que parece haber girado; en el empate (medio hueco), los dos sentidos valen y se queda con el de MAT.corto */
const caminoCorto = (n, f, F) => {
  const giro = f / F; let mejor = Infinity;
  for (let j = 0; j < n; j++) for (let v = -Math.ceil(giro) - 1; v <= 1; v++) { const d = giro - j / n + v; if (Math.abs(d) < Math.abs(mejor) - 1e-12 || (Math.abs(Math.abs(d) - Math.abs(mejor)) <= 1e-12 && d < mejor)) mejor = d; }
  return mejor;
};
let ruedaCasos = 0, ruedaPeor = 0;
for (let n = ASPAS.palas.min; n <= ASPAS.palas.max; n++) for (const F of ASPAS.camaras) {
  for (let f = 0; f <= 31; f += .137) {
    const r = MAT.pasos(n, f, F), d = MAT.corto(r), bruto = caminoCorto(n, f, F), err = Math.abs(d / n - bruto); ruedaCasos++; ruedaPeor = Math.max(ruedaPeor, err);
    if (!(d >= -.5 && d < .5)) fail('corto() se sale de ±½ con', n, f, F);
    if (err > 1e-9) fail(`la rueda de ${n} palas a ${f.toFixed(3)} vueltas/s y ${F} fotos/s: corto()/n da ${d / n} y la fuerza bruta ${bruto}`);
    if (Math.abs(Math.abs(d) - MAT.aparente(r)) > 1e-12 || (d && Math.sign(d) !== MAT.sentido(r))) fail('corto() no es aparente() con el signo de sentido() en', r);
    if (Math.abs(MAT.giroVisto(n, f, F) - bruto * F) > 1e-9) fail('giroVisto() no es el camino corto por las fotos de un segundo:', n, f, F);
  }
  /* las paradas: justo en k · F / n, y en ningún sitio entre una y la siguiente */
  for (let k = 1; k <= 6; k++) {
    const p = MAT.parada(k, n, F);
    if (Math.abs(caminoCorto(n, p, F)) > 1e-12 || Math.abs(MAT.giroVisto(n, p, F)) > 1e-9) fail(`la parada ${k} de ${n} palas con ${F} fotos/s no deja la rueda quieta`);
    for (const t of [.03, .25, .5, .75, .97]) if (Math.abs(caminoCorto(n, MAT.parada(k - 1 + t, n, F), F)) < 1e-6) fail(`entre las paradas ${k - 1} y ${k} de ${n} palas hay otra`);
    if (MAT.aParada(p + .004, n, F, .005) !== p || MAT.aParada(p - .004, n, F, .005) !== p || MAT.aParada(p + .006, n, F, .005) !== p + .006) fail('aParada() no lleva a la parada lo que está dentro de su margen, o lleva lo que está fuera');
  }
  if (MAT.aParada(.001, n, F, .005) !== .001) fail('aParada() no debe parar una rueda que gira despacio');
}
/* una marca en una pala es una rueda de una pala: su camino corto, por fuerza bruta, con todas las palas menos ella quitadas */
for (const [f, F] of [[4.3377, 24], [11.9, 24], [12.1, 24], [30, 50]]) if (Math.abs(MAT.corto(MAT.pasos(1, f, F)) - caminoCorto(1, f, F)) > 1e-9) fail('la marca no sale como una rueda de una pala');
/* foto larga: el contraste del dibujo de las palas (su primer armónico) al promediarlo mientras barren x huecos */
for (const x of [0, .1, .5, .79, .9, 1, 1.43, 1.5, 2, 2.5, 7.3]) {
  let c = 0, q = 0; const M = 20000;
  for (let i = 0; i < M; i++) { const u = (i + .5) / M * x; c += Math.cos(TAU * u) / M; q += Math.sin(TAU * u) / M; }
  if (Math.abs(Math.hypot(c, q) - MAT.contraste(x)) > 1e-6) fail('contraste() no es el promedio numérico con', x, 'huecos');
}
/* con foto larga, de cierta velocidad en adelante todo es un borrón: el umbral no deja ventanas */
let borronDesde = 0;
for (let x = 0; x <= 40; x += .001) if (MAT.contraste(x) >= ASPAS.borron) borronDesde = x;
if (!(borronDesde > .5 && borronDesde < 1)) fail('ASPAS.borron: con foto larga debe quedar un tramo en el que se ve girar al revés y, más allá de un hueco, siempre un borrón; el último sitio nítido cae en', borronDesde.toFixed(3));
/* el coche. Las medidas, tecleadas otra vez, y su cuenta por otro camino: diámetro en milímetros */
{
  const tecleado = { ancho: 205, perfil: 55, llanta: 16, radios: 5, fps: 24 };
  for (const k of Object.keys(tecleado)) if (RUEDA[k] !== tecleado[k]) fail('RUEDA.' + k, 'no es lo tecleado en la comprobación');
  if (Object.keys(RUEDA).length !== Object.keys(tecleado).length) fail('RUEDA tiene un campo que la comprobación no conoce');
  const diam = tecleado.llanta * 25.4 + 2 * tecleado.ancho * tecleado.perfil / 100, cont = Math.PI * diam / 1000;       /* mm y m */
  if (Math.abs(diam - 631.9) > 1e-9 || Math.abs(MAT.contorno(RUEDA) - cont) > 1e-12) fail('contorno() no da el del neumático:', MAT.contorno(RUEDA), cont);
  const kmh = k => k * tecleado.fps / tecleado.radios * cont * 3.6, c = (NOTAS.find(o => o.id === 'rueda') || { cifras: [] }).cifras;
  const debe = [205, 55, 16, Math.round(diam / 10), Math.round(cont * 100) / 100, 5, 24, Math.round(kmh(1)), Math.round(kmh(2)), Math.round(kmh(3))];
  if (JSON.stringify(c) !== JSON.stringify(debe)) fail('nota rueda: sus cifras deben ser', JSON.stringify(debe), 'y son', JSON.stringify(c));
  if (JSON.stringify(debe.slice(3)) !== JSON.stringify([63, 1.99, 5, 24, 34, 69, 103])) fail('las cifras del coche ya no son las que dicen los textos:', JSON.stringify(debe));
  console.log(`rueda: ${ruedaCasos} casos contra la fuerza bruta (error máximo ${ruedaPeor.toExponential(1)}); coche, contorno ${cont.toFixed(4)} m y paradas a ${[1, 2, 3].map(k => kmh(k).toFixed(2)).join(', ')} km/h; con foto larga, borrón desde ${borronDesde.toFixed(2)} huecos por foto`);
}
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
if (!same(VISTAS, ['curva', 'tono', 'muestras', 'aspas'])) fail('VISTAS debe tener curva, tono, muestras y aspas');
/* sala 3: lo que gira, las cámaras y los umbrales */
const idOkObjeto = id => /^[a-z]+$/.test(id);
const UNIDADES = ['kmh', 'vps'], PALAS = ['radio', 'aspa'], enPaso = (x, paso) => Math.abs(x / paso - Math.round(x / paso)) < 1e-9;
/* vueltas por segundo de lo que marca el mando de un objeto, llevadas a la parada si es su casilla: como lo hace la lógica */
const porUnidad = o => o.unidad === 'kmh' ? 1 / 3.6 / MAT.contorno(RUEDA) : 1;
const vueltasDe = (o, v, n, F) => MAT.vueltasDe(v, o.paso, porUnidad(o), n, F);
/* Cada parada que cabe en un mando tiene una casilla y solo una, la más cercana, y esa casilla da la parada justa; las
   dos de al lado dan lo que marcan, de modo que con las flechas del teclado siempre se sale de ella. Con todas las
   palas, todas las cámaras y los dos objetos */
{
  let paradas = 0;
  for (const o of Object.values(ASPAS.objetos)) for (const F of ASPAS.camaras) for (let n = ASPAS.palas.min; n <= ASPAS.palas.max; n++) {
    const k = porUnidad(o);
    for (let j = 1; ; j++) {
      const p = MAT.parada(j, n, F), v = MAT.rejilla(p / k, o.paso); if (v > o.max) break; paradas++;
      if (Math.abs(v - p / k) > o.paso / 2 + 1e-9) fail('rejilla() no da la casilla más cercana a la parada', j, 'de', n, 'palas con', F, 'fotos/s');
      if (MAT.vueltasDe(v, o.paso, k, n, F) !== p) fail('la casilla de la parada', j, 'de', n, 'palas con', F, 'fotos/s no da la parada justa');
      for (const d of [-1, 1]) {
        const w = MAT.rejilla(v + d * o.paso, o.paso); if (w < 0 || w > o.max) continue;
        if (MAT.vueltasDe(w, o.paso, k, n, F) !== w * k) fail('la casilla de al lado de la parada', j, 'de', n, 'palas con', F, 'fotos/s no da lo que marca');
      }
    }
  }
  if (paradas < 300) fail('se han mirado pocas paradas:', paradas);
  for (const [v, paso] of [[34.3038, .1], [34.26, .1], [3.125, .01], [0, .1], [129.96, .1]]) if (!enPaso(MAT.rejilla(v, paso), paso) || Math.abs(MAT.rejilla(v, paso) - v) > paso / 2 + 1e-9) fail('rejilla() no lleva', v, 'a su casilla');
  console.log(`mando: ${paradas} paradas, cada una con su casilla y solo una`);
}
if (!same(Object.keys(ASPAS.objetos), ['coche', 'aspas'])) fail('ASPAS.objetos debe tener coche y aspas');
if (!(Number.isInteger(ASPAS.palas.min) && ASPAS.palas.min >= 1 && Number.isInteger(ASPAS.palas.max) && ASPAS.palas.max > ASPAS.palas.min && ASPAS.palas.max <= 16)) fail('ASPAS.palas mal definido');
if (!ASPAS.camaras.length || ASPAS.camaras.some((c, i) => !Number.isInteger(c) || (i && !(c > ASPAS.camaras[i - 1]))) || !ASPAS.camaras.includes(ASPAS.camara) || ASPAS.camara !== RUEDA.fps) fail('ASPAS.camaras debe ser creciente, de enteros, y la de partida, la de la rueda del coche');
/* de 1 a 12 palas, las del plan: es con las que se ha mirado el dibujo, y el número lleva sitio para dos cifras */
if (ASPAS.palas.min !== 1 || ASPAS.palas.max !== 12) fail('ASPAS.palas: van de 1 a 12');
if (!(ASPAS.lenta > 0 && ASPAS.lenta < 6) || !(ASPAS.borron > 0 && ASPAS.borron < 1) || !(ASPAS.medio > .4 && ASPAS.medio < .5) || !(Number.isInteger(ASPAS.ventana) && ASPAS.ventana >= 4)) fail('ASPAS: lenta, borron, medio o ventana, fuera de lo razonable');
for (const [id, o] of Object.entries(ASPAS.objetos)) {
  if (!idOkObjeto(id)) fail('id de objeto no válido:', id);
  if (!UNIDADES.includes(o.unidad) || !PALAS.includes(o.forma)) fail('objeto', id + ':', 'unidad o forma desconocidas');
  if (!(Number.isInteger(o.n) && o.n >= ASPAS.palas.min && o.n <= ASPAS.palas.max)) fail('objeto', id + ':', 'sus palas de partida no caben en ASPAS.palas');
  if (!(o.paso > 0 && o.inicial > 0 && o.inicial < o.max && enPaso(o.inicial, o.paso) && enPaso(o.max, o.paso))) fail('objeto', id + ':', 'la velocidad de partida y la máxima deben caer en un paso del mando');
  /* la escena de partida enseña la rueda girando al revés, y en el mando caben al menos dos paradas con cada cámara */
  const f0 = vueltasDe(o, o.inicial, o.n, ASPAS.camara), fMax = vueltasDe(o, o.max, o.n, ASPAS.camara);
  if (!(MAT.corto(MAT.pasos(o.n, f0, ASPAS.camara)) < -.02)) fail('objeto', id + ':', 'de partida la rueda del vídeo no gira al revés');
  for (const F of ASPAS.camaras) if (!(MAT.parada(1, o.n, F) < fMax)) fail('objeto', id + ':', 'con', F, 'fotos por segundo no cabe ni una parada en el mando');
  if (!(MAT.parada(2, o.n, ASPAS.camara) < fMax)) fail('objeto', id + ':', 'con la cámara de partida no caben dos paradas en el mando');
}
if (ASPAS.objetos.coche && (ASPAS.objetos.coche.n !== RUEDA.radios || ASPAS.objetos.coche.unidad !== 'kmh')) fail('el coche lleva los radios de RUEDA y va en km/h');
/* los ritmos de la cámara son de la norma UIT-R BT.2020-2 (tabla 2), tecleados aquí otra vez; la nota «cine» dice estos */
const BT2020 = [24, 25, 30, 50, 60, 100, 120];
for (const c of ASPAS.camaras) if (!BT2020.includes(c)) fail('la cámara de', c, 'fotos por segundo no está en la norma');
const idOk = id => /^[a-z0-9-]+$/.test(id);
const paso = id => RECORRIDO.find(p => p.id === id) || {};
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
if (JSON.stringify(cifrasDe('cine')) !== JSON.stringify(BT2020)) fail('nota cine: sus cifras son los ritmos de la norma');
if (!ASPAS.camaras.every(c => cifrasDe('cine').includes(c))) fail('nota cine: debe decir todas las cámaras de la sala 3');
for (const p of RECORRIDO) {
  if (!idOk(p.id) || pasoIds.has(p.id)) fail('parada repetida o con id no válido:', p.id); pasoIds.add(p.id);
  if (!VISTAS.includes(p.vista)) fail('vista desconocida en la parada', p.id);
  if (p.forma != null && p.forma !== 'trazo' && !FORMAS.includes(p.forma)) fail('forma desconocida en la parada', p.id);
  if (p.n != null && !PASOS_N.includes(p.n)) fail('la parada', p.id, 'pide un número de armónicos que no es un escalón');
  if (p.r != null && !(p.r >= TONO.min && p.r <= TONO.max)) fail('la parada', p.id, 'pide un tono fuera de rango');
  if (p.m != null && !(Number.isInteger(p.m) && p.m >= MUESTRAS.min && p.m <= MUESTRAS.max)) fail('la parada', p.id, 'pide unas muestras fuera de rango');
  /* las de la sala 3 parten de su escena de partida (el coche) y solo cambian la velocidad y los tres interruptores */
  const suyas = ['v', 'marca', 'larga', 'lenta'], otras = ['forma', 'n', 'r', 'm', 'filtro'];
  if (p.vista === 'aspas') {
    const o = ASPAS.objetos.coche;
    for (const k of otras) if (p[k] != null) fail('la parada', p.id, 'es de la sala 3 y pide', k);
    if (p.v != null && !(p.v > 0 && p.v <= o.max && enPaso(p.v, o.paso))) fail('la parada', p.id, 'pide una velocidad que no cae en un paso del mando');
    for (const k of suyas.slice(1)) if (p[k] != null && p[k] !== true) fail('la parada', p.id + ':', k, 'solo puede ser true');
  } else for (const k of suyas) if (p[k] != null) fail('la parada', p.id, 'no es de la sala 3 y pide', k);
}
/* lo que cuentan las paradas de la sala 3 */
{
  const o = ASPAS.objetos.coche, F = ASPAS.camara, de = id => { const p = paso(id); return { p, f: vueltasDe(o, p.v == null ? o.inicial : p.v, o.n, F) }; };
  const r0 = MAT.pasos(o.n, de('aspas-video').f, F);
  if (!(MAT.corto(r0) < 0 && r0 > .8 && r0 < 1)) fail('aspas-video: los radios deben ir casi tan deprisa como las fotos, y el vídeo, al revés');
  if (!paso('aspas-corto').lenta || paso('aspas-corto').v != null) fail('aspas-corto: es la escena de partida, despacio');
  for (const id of ['aspas-parada', 'aspas-marca']) if (de(id).f !== MAT.parada(1, o.n, F)) fail(id + ':', 'su velocidad debe caer en la primera parada');
  if (!(Math.abs(paso('aspas-parada').v - MAT.parada(1, o.n, F) * MAT.contorno(RUEDA) * 3.6) <= o.paso / 2)) fail('aspas-parada: su velocidad debe ser la de la primera parada, al paso del mando');
  if (!paso('aspas-marca').marca || !(de('aspas-marca').f / F < ASPAS.medio)) fail('aspas-marca: lleva la marca, y a esa velocidad se la sigue bien');
  if (!paso('aspas-largas').larga || !(MAT.contraste(MAT.pasos(o.n, de('aspas-largas').f, F)) < ASPAS.borron)) fail('aspas-largas: con fotos largas debe salir un borrón');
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
  'pasos.aspas-video.d': [ASPAS.objetos.coche.inicial, ASPAS.camara],
  'pasos.aspas-parada.d': [Math.round(paso('aspas-parada').v), ASPAS.camara, RUEDA.radios, MAT.parada(1, RUEDA.radios, ASPAS.camara)],
  'ui «ayuda.aspas»': [3], 'ui «ayuda.vistas»': [],
};
for (const o of NOTAS) DEBE['notas.' + o.id + '.d'] = o.cifras;
/* una lectura es una frase o un par [conclusión, detalle], con el detalle vacío si no lo hay; para cotejar cifras se leen seguidas */
const corrida = v => Array.isArray(v) ? v.filter(Boolean).join(' ') : v;
const parValido = v => !Array.isArray(v) || (v.length === 2 && v.every(s => typeof s === 'string') && !!v[0].trim());
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma */
const CAMPOS_OBJETO = ['n', 'una', 'varias', 'un', 'Un', 'el', 'cada', 'los', 'delante', 'otro', 'marcar', 'marca'];
const ARGS = (F, T) => { const P = T.objetos || {}, co = P.coche || {}, as = P.aspas || {}, kmh = (v, d = 0) => F.withUnit(F.fixed(v, d), 'km/h'), vps = (x, d = 1) => T.f.aspVps(F.fixed(x, d)), pal = (n, p) => T.f.aspPalas(String(n), p), todas = (hacer) => [0, 1, 2, 3].flatMap(c => hacer(c)); return {
  leySuma: [[F.num('24'), 24], ['1', 1], ['0', 0]], oir: [['x']], cuenta: [[F.num('6'), F.num('512')]], paso: [[3, 12]],
  armonico: [[3]], barra: [[F.fixed(.34, 2), true], [F.fixed(.34, 2), false]], barraMedida: [[F.fixed(.34, 2), F.fixed(.12, 2)]], barraFuera: [[F.fixed(.34, 2)]],
  gibbs: [[F.pct(GIBBS)]], suma: [[F.num('6'), F.pct(.992, 1), false], ['1', F.pct(.81), true]], exacta: [[F.num('512'), F.num('1024')]], salto: [[F.pct(GIBBS)]],
  tonoBien: [[F.auto(.2), F.auto(5)]], tonoAlias: [[F.auto(.9), F.auto(1 / .9), F.auto(.1), true], [F.auto(1.2), F.auto(1 / 1.2), F.auto(.2), false]], tonoQuieto: [[false], [true]],
  tonoOido: [[F.num('2000'), F.fmtFreq(1800), F.fmtFreq(200)]], tonoOidoGrave: [[F.num('2000'), F.fmtFreq(2000)]],
  muestras: [[F.num('12'), F.num('5')]], cabe: [[T.f.muestras(F.num('12'), F.num('5'))]], plegado: [[F.num('11'), F.num('1'), T.f.muestras(F.num('12'), F.num('5'))]],
  plegadoMedia: [[F.num('12'), T.f.muestras(F.num('12'), F.num('5'))]], filtrado: [[F.num('6'), T.f.muestras(F.num('12'), F.num('5'))]],
  rotulo: [[F.num(String(BARRAS.estrecha))]], rotuloMedido: [[F.num(String(BARRAS.ancha))]],
  /* sala 3: con los dos objetos, con una sola pala, con la marca y en sus tres largos */
  aspPalas: [['5', co], ['1', as], ['12', as]], aspCamara: [['24']], aspMenos: [[pal(5, co), co], [pal(4, as), as]], aspMas: [[pal(5, co), co], [pal(4, as), as]],
  aspTope: [[pal(12, co), true], [pal(1, as), false]], aspUnos: [[kmh(34)]], aspVps: [['1'], [F.fixed(4.8, 1)], [F.fixed(.46, 2)]],
  aspEscena: [[pal(5, co), kmh(31), '24', co, false, false, false], [pal(4, as), vps(5.5), '30', as, true, true, true], [pal(1, as), vps(5.5), '60', as, false, true, false]],
  aspRotReal: [[kmh(31), vps(4.3)], [vps(5.5), '']], aspRotVideo: [[vps(.46, 2), true], [vps(1.2), false]], aspPantalla: [['30', F.pct(.5)]],
  aspQuieta: [['24']], aspBien: todas(c => [[kmh(12), F.fixed(.35, 2), c]]),
  aspMedio: todas(c => [[kmh(17.2, 1), F.fixed(.5, 2), false, co, false, false, c], [vps(9), F.fixed(1.5, 2), true, as, false, true, c], [vps(12), F.fixed(.5, 2), false, as, true, false, c]]),
  aspParada: todas(c => [[T.f.aspUnos(kmh(34)), '24', pal(5, co), vps(4.8), '1', co, false, false, c], [vps(12), '24', pal(4, as), vps(12), '2', as, false, true, c], [vps(24), '24', pal(1, as), vps(24), '1', as, true, false, c]]),
  aspAtras: todas(c => [[kmh(31), F.fixed(.9, 2), false, F.fixed(.1, 2), co, false, false, c], [vps(11.5), F.fixed(1.92, 2), true, F.fixed(.08, 2), as, false, true, c], [vps(20), F.fixed(.83, 2), false, F.fixed(.17, 2), as, true, false, c]]),
  aspDelante: todas(c => [[kmh(38), F.fixed(1.1, 2), false, F.fixed(.1, 2), co, false, false, c], [vps(13), F.fixed(2.17, 2), true, F.fixed(.17, 2), as, false, true, c], [vps(30), F.fixed(1.25, 2), false, F.fixed(.25, 2), as, true, false, c]]),
  aspBorron: todas(c => [[kmh(31), F.fixed(.9, 2), false, co, false, c], [vps(9), F.fixed(1.5, 2), true, as, false, c], [vps(40), F.fixed(1.67, 2), true, as, true, c]]),
  aspSeVe: [[vps(4.3), F.fixed(.46, 2), true], [vps(5.4), F.fixed(.6, 2), false], ['', vps(.5, 2), true], ['', vps(.5, 2), false]], aspGira: [[vps(4.3)]],
  aspMarca: [[F.fixed(.18, 2), false, true, 0], [F.fixed(.18, 2), false, true, 1], [F.fixed(.52, 2), false, false, 0], [F.fixed(1.25, 2), true, false, 0], [F.fixed(.52, 2), false, false, 1]],
  aspEstela: [[co], [as]],
}; };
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
  if (!T.objetos || !same(Object.keys(T.objetos), Object.keys(ASPAS.objetos))) { err('objetos no coincide con lo que gira en la sala 3'); T.objetos = T.objetos || {}; }
  for (const [id, o] of Object.entries(T.objetos)) { if (!same(Object.keys(o), CAMPOS_OBJETO)) err('objetos.' + id, 'debe tener', CAMPOS_OBJETO.join(', ')); for (const k of CAMPOS_OBJETO) str(o[k], `objetos.${id}.${k}`); }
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
  for (const id of Object.keys(T.objetos)) for (const k of CAMPOS_OBJETO) todos.push([`objetos.${id}.${k}`, String(T.objetos[id][k])]);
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
