/* Comprueba «El gemelo que vuelve más joven» sin navegador: la física contra casos con solución exacta, contra la
   de «El reloj que adelanta» donde las dos deben coincidir y contra lo medido que citan las notas; el viaje de la
   sala 2, en todos los valores de sus mandos y desde los tres puntos de vista; los datos, los textos de cada idioma,
   la plantilla y que cada texto traducido diga las mismas cifras que el original.
   Uso: node gemelos-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const igual = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));

const ctx = {}; vm.createContext(ctx);
vm.runInContext(read('../reloj/reloj-fis.js') + '\n' + read('gemelos-fis.js') + '\n' + read('gemelos-data.js')
  + '\nthis.X = { FIS, REL, VISTAS, VELOCIDADES, VEL, LENTO, GRAFICA, RELOJ, V, D, DESDE, CAPAS, MARCAS, CAMBIO, MUON, ANILLO, MONTE, CERTEZAS, NOTAS, RECORRIDO };', ctx);
const { FIS, REL, VISTAS, VELOCIDADES, VEL, LENTO, GRAFICA, RELOJ, V, D, DESDE, CAPAS, MARCAS, CAMBIO, MUON, ANILLO, MONTE, CERTEZAS, NOTAS, RECORRIDO } = ctx.X;
const { C, G0, ANO, MPH } = REL;
const DIA = 86400;
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000, sig = (x, n) => Number(x.toPrecision(n));

/* ---------- 1. física: el factor ---------- */
if (C !== 299792458 || FIS.C !== C) fail('la velocidad de la luz no es la de la definición del metro, o no es la misma en los dos archivos de física');
if (G0 !== 9.80665 || ANO !== 365.25 * DIA || MPH !== 0.44704) fail('G0, ANO o MPH no son los de su definición');
/* ternas pitagóricas: con v/c = a/h, el factor es h/b, exacto */
for (const [a, b, h] of [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [20, 21, 29], [21, 20, 29], [9, 40, 41], [40, 9, 41]]) {
  const st = REL.deBeta(a / h);
  if (!rel(st.gamma, h / b, 1e-14) || !rel(st.g1, (h - b) / b, 1e-13) || !rel(st.beta, a / h, 1e-14)) fail('la terna', a, b, h, 'no da el factor exacto:', st.gamma, h / b);
  if (!rel(st.falta, (h - a) / h, 1e-13) || !rel(st.pierde, (h - b) / h, 1e-13)) fail('la terna', a, b, h, 'no da lo que falta para c o lo que atrasa:', st.falta, st.pierde);
  const z = REL.zigzag(a / h);
  /* el reloj de luz: la luz recorre el zigzag a la misma velocidad, luego tarda lo que mide el camino; y eso es γ */
  if (!rel(z.camino, z.t, 1e-14) || !rel(z.t, h / b, 1e-14) || !rel(z.dx, a / b, 1e-14)) fail('zigzag() no cumple el teorema de Pitágoras con la terna', a, b, h);
}
/* ida y vuelta entre γ − 1 y v/c en todo el mando, sin perder cifras en ningún extremo */
let peorVuelta = 0;
for (let w = VEL.min; w <= 2 + 1e-9; w += .25) { const g1 = 10 ** w, st = REL.estado(g1); peorVuelta = Math.max(peorVuelta, Math.abs(REL.g1DeBeta(st.beta) - g1) / g1); if (!rel(st.gamma * st.gamma * (1 - st.beta * st.beta), 1, 1e-12) && w > -6) fail('estado() no cumple γ²(1 − β²) = 1 en', w); }
if (peorVuelta > 1e-9) fail('g1DeBeta() no es la inversa de estado(): se aparta', peorVuelta);
/* despacio, contra el desarrollo en serie: γ − 1 = β²/2 + 3β⁴/8 + 5β⁶/16…; deprisa, 1 − β = 1/(2γ²) + 1/(8γ⁴) + 1/(16γ⁶)… */
for (const v of [1, 10, 250, 7700, 3e5]) { const b = v / C, st = REL.deV(v); if (!rel(st.g1, b * b / 2 + 3 * b ** 4 / 8 + 5 * b ** 6 / 16, 1e-13)) fail('a', v, 'm/s γ − 1 no es el del desarrollo en serie:', st.g1); }
for (const g of [30, 1e3, 7247, 1e4]) { const st = REL.deGamma(g); if (!rel(st.falta, 1 / (2 * g * g) + 1 / (8 * g ** 4) + 1 / (16 * g ** 6), 1e-9)) fail('con γ =', g, 'lo que falta para c no es el del desarrollo en serie:', st.falta); }
if (REL.deEnergia(10, 4).gamma !== 2.5 || !rel(REL.deV(C * .6).gamma, 1.25, 1e-14)) fail('deEnergia() o deV() mal');
/* la fórmula corta: es el primer término, y su inversa pasa de c en γ − 1 = 1/2 */
if (!rel(REL.lento(.2), .02, 1e-15) || REL.betaLenta(.5) !== 1 || !rel(REL.betaLenta(REL.lento(.3)), .3, 1e-14)) fail('lento() o betaLenta() mal');

/* las velocidades con nombre: su estado, como lo deduce gemelos-app.js */
const estadoDe = o => o.v != null ? REL.deV(o.v) : o.mph != null ? REL.deV(o.mph * MPH)
  : o.vueltas != null ? REL.deV(FIS.velocidad(FIS.radioDe(FIS.DIA_SID * o.dias / o.vueltas))) : o.h != null ? REL.deV(FIS.velocidad(FIS.RE + o.h * 1e3))
  : o.beta != null ? REL.deBeta(o.beta) : o.gamma != null ? REL.deGamma(o.gamma) : REL.deEnergia(o.E, o.m);
const ST = Object.fromEntries(VELOCIDADES.map(o => [o.id, estadoDe(o)]));
const W = id => Math.log10(ST[id].g1), ms = id => ST[id].beta * C;
for (const id of ['optico', 'avion', 'gps', 'iss', 'parker', 'litio', 'nave', 'muon', 'anillo', 'lhc']) if (!ST[id]) fail('falta la velocidad con nombre', id, 'que la comprobación usa');
if (bad) process.exit(1);
/* contra «El reloj que adelanta»: en las dos órbitas, la parte de la velocidad de reloj-fis.js es la fórmula corta, y
   la exacta coincide con ella hasta la décima cifra, como dice la nota; se separan un 1 % a 0,115 c */
for (const [id, a] of [['gps', FIS.radioDe(FIS.DIA_SID / 2)], ['iss', FIS.RE + 400e3]]) {
  const corta = -FIS.ritmo(a).vel, st = ST[id];
  if (!rel(corta, REL.lento(st.beta), 1e-13)) fail('la parte de la velocidad de reloj-fis.js no es v²/(2c²) en', id);
  const dif = Math.abs(st.pierde - corta) / corta;
  if (!(dif < 1e-9)) fail('la fórmula exacta y la corta deberían coincidir en', id, 'y difieren en', dif);
}
{ const dif = Math.abs(ST.gps.pierde + FIS.ritmo(FIS.radioDe(FIS.DIA_SID / 2)).vel) / ST.gps.pierde;
  if (!(dif < 1e-10 && dif > 1e-11)) fail('nota satelite: en el satélite GPS las dos fórmulas deberían coincidir hasta la décima cifra y no más:', dif);
  const e = b => (REL.g1DeBeta(b) - REL.lento(b)) / REL.g1DeBeta(b);
  if (Math.round(e(.115) * 1000) !== 10 || !(e(.11) < .0095)) fail('nota satelite: las dos fórmulas deberían separarse un 1 % a 0,115 c:', e(.115)); }

/* ---------- 2. física: cambiar de punto de vista ---------- */
const US = [-.99, -.8, -.5, -.1, 0, .3, .6, .8, .95, .999], SUCESOS = [[0, 0], [1, 0], [0, 1], [3, 2], [-2, 5], [10, -4], [7.5, 7.5]];
for (const u of US) for (const e of SUCESOS) {
  const p = REL.boost(u, e), q = REL.boost(-u, p);
  if (!igual(q[0], e[0], 1e-9) || !igual(q[1], e[1], 1e-9)) fail('boost(−u) no deshace boost(u) con u =', u);
  if (!igual(REL.intervalo([0, 0], p), REL.intervalo([0, 0], e), 1e-7 * (1 + e[0] * e[0] + e[1] * e[1]) / (1 - u * u))) fail('boost() no conserva el intervalo con u =', u, 'en', e);
  /* dos cambios seguidos son uno, a la velocidad que da la suma relativista; y la rapidez se suma sin más */
  for (const w of [-.7, .2, .9]) {
    const a = REL.boost(w, REL.boost(u, e)), b = REL.boost(REL.suma(u, w), e), esc = (1 + Math.abs(e[0]) + Math.abs(e[1])) / Math.sqrt((1 - u * u) * (1 - w * w));
    if (!igual(a[0], b[0], 1e-9 * esc) || !igual(a[1], b[1], 1e-9 * esc)) fail('dos cambios de punto de vista seguidos no son el de la suma de velocidades:', u, w);
    if (!igual(REL.rapidez(REL.suma(u, w)), REL.rapidez(u) + REL.rapidez(w), 1e-9)) fail('la rapidez no se suma:', u, w);
  }
}
/* la luz va a la misma velocidad desde cualquier punto de vista, y nada la alcanza sumando velocidades */
for (const u of US) { const p = REL.boost(u, [7.5, 7.5]), q = REL.boost(u, [2, -2]); if (!rel(p[0], p[1], 1e-12) || !rel(q[0], -q[1], 1e-12)) fail('la luz no va a c vista desde u =', u); if (REL.suma(u, 1) !== 1 || !(Math.abs(REL.suma(u, .999)) < 1)) fail('suma() deja pasar de c con u =', u); }
if (!igual(REL.deRapidez(REL.rapidez(.8)), .8, 1e-15) || REL.propio([[0, 0], [5, 4], [10, 0]]) !== 6) fail('rapidez() o propio() mal');

/* ---------- 3. el viaje de la sala 2 ---------- */
/* el de partida, el del recorrido y las notas: 0,8 c hasta 4 años luz */
const vj = REL.viaje(V.inicial, D.inicial);
if (V.inicial !== .8 || D.inicial !== 4) fail('el viaje de partida debe ser 0,8 c hasta 4 años luz: es del que hablan los textos');
if (!igual(vj.T, 10) || !igual(vj.tau, 6) || !igual(vj.dNave, 2.4) || !igual(vj.k, 3) || !igual(vj.antes, 1.8) || !igual(vj.despues, 8.2) || !igual(vj.salto, 6.4) || !igual(vj.regreso, 40 / 41)) fail('viaje(0,8; 4) no da 10 y 6 años, 2,4 años luz, Doppler 3, ahora 1,8 y 8,2 o regreso a 40/41 c:', JSON.stringify(vj));
/* en todos los valores de los dos mandos y desde los tres puntos de vista (más uno cualquiera) */
let viajes = 0, peorMarca = 0, peorLuz = 0;
const cuenta = (x, p) => Math.floor(x / p + 1e-9);
for (let iv = 0; iv <= Math.round((V.max - V.min) / V.paso); iv++) for (let id = 0; id <= Math.round((D.max - D.min) / D.paso); id += (iv % 3 ? 4 : 1)) {
  const b = Math.round((V.min + iv * V.paso) * 1e6) / 1e6, d = D.min + id * D.paso, v = REL.viaje(b, d); viajes++;
  const paso = REL.pasoMarcas(v.T, MARCAS.max, MARCAS.pasos), mk = REL.marcas(v, paso), fl = REL.destellos(v, paso);
  if (!MARCAS.pasos.includes(paso) || v.T / paso > MARCAS.max + 1e-9) fail('demasiados cumpleaños en la línea de casa con', b, d);
  if (!rel(v.T, 2 * d / b) || !rel(v.tau, REL.propio([v.A, v.B, v.C]), 1e-12) || !rel(v.tau * v.gamma, v.T, 1e-12) || !(v.tau < v.T)) fail('viaje(): los años de casa o de a bordo no cuadran con', b, d);
  if (mk.casa.length !== cuenta(v.T, paso) || mk.nave.length !== cuenta(v.tau, paso)) fail('marcas(): no hay un cumpleaños por cada', paso, 'años con', b, d);
  for (const u of [0, b, -b, .37]) {
    const B = e => REL.boost(u, e), a = B(v.A), m = B(v.B), c = B(v.C);
    /* lo que marca cada reloj no depende de quién mire: la línea de casa, la de la nave y cada cumpleaños de a bordo */
    if (!rel(REL.propio([a, c]), v.T, 1e-9) || !rel(REL.propio([a, m, c]), v.tau, 1e-9)) fail('los años de cada gemelo cambian con el punto de vista', u, 'en', b, d);
    mk.nave.forEach((q, j) => { const t = REL.propio(q.tramo ? [a, m, B(q.e)] : [a, B(q.e)]); peorMarca = Math.max(peorMarca, Math.abs(t - Math.min((j + 1) * paso, v.tau))); });
    mk.casa.forEach((e, k) => { peorMarca = Math.max(peorMarca, Math.abs(REL.propio([a, B(e)]) - (k + 1) * paso)); });
    /* los destellos son luz desde cualquier punto de vista */
    for (const q of fl.deCasa.concat(fl.deNave)) peorLuz = Math.max(peorLuz, Math.abs(REL.intervalo(B(q.sale), B(q.llega))) / (v.T * v.T) * (1 - u * u));
  }
  /* el «ahora» de la nave: visto desde ella, el suceso de a bordo y el de casa ocurren a la vez */
  for (const q of mk.nave) { const u = q.tramo ? -b : b, x = REL.boost(u, q.e), y = REL.boost(u, REL.ahora(v, q.e, q.tramo)); if (!igual(x[0], y[0], 1e-9 * v.T * v.gamma)) fail('ahora() no da un suceso simultáneo para la nave con', b, d); }
  { const x = REL.ahora(v, v.B, 0), y = REL.ahora(v, v.B, 1); if (!igual(x[0], v.antes, 1e-9 * v.T) || !igual(y[0], v.despues, 1e-9 * v.T) || !rel(v.despues - v.antes, v.salto, 1e-9) || !rel(v.antes, v.T / 2 / (v.gamma * v.gamma), 1e-9)) fail('el ahora de la media vuelta no cuadra con', b, d); }
  /* desde la nave, a la ida: la estrella queda a d/γ, y la nave que vuelve se aleja a 2β/(1 + β²) */
  { const s0 = REL.boost(b, [0, d]), s1 = REL.boost(b, [v.T, d]), x0 = s0[1] - s0[0] * (s1[1] - s0[1]) / (s1[0] - s0[0]), m = REL.boost(b, v.B), c = REL.boost(b, v.C);
    if (!rel(x0, v.dNave, 1e-9)) fail('la distancia a la estrella medida desde la nave no es d/γ con', b, d);
    if (!rel((m[1] - c[1]) / (c[0] - m[0]), v.regreso, 1e-9) || !(v.regreso < 1 && v.regreso > b)) fail('la velocidad de la nave que vuelve, vista desde la que va, no es 2β/(1 + β²) con', b, d); }
  /* los destellos llegan a la línea del otro gemelo, espaciados por el factor Doppler: k veces el paso mientras se
     alejan, el paso entre k mientras se acercan; y cada gemelo recibe, contando el del reencuentro si cae en un
     cumpleaños, tantos como cumpleaños tiene el otro */
  for (const q of fl.deCasa) { const x = q.tramo ? d - b * (q.llega[0] - v.T / 2) : b * q.llega[0]; if (!igual(q.llega[1], x, 1e-9 * v.T) || !rel(q.tau, REL.propio(q.tramo ? [v.A, v.B, q.llega] : [v.A, q.llega]), 1e-7)) fail('un destello de casa no alcanza a la nave donde debe con', b, d); }
  for (const [lista, t] of [[fl.deCasa, q => q.tau], [fl.deNave, q => q.llega[0]]]) for (let i = 1; i < lista.length; i++) {
    const a0 = lista[i - 1], a1 = lista[i], dt = t(a1) - t(a0);
    if (a0.tramo === a1.tramo && !rel(dt, a1.tramo ? paso / v.k : paso * v.k, 1e-7)) fail('los destellos no llegan espaciados por el factor Doppler con', b, d, ':', dt, paso, v.k);
  }
  if (fl.deCasa.length !== cuenta(v.T - 1e-6, paso) || fl.deNave.length !== cuenta(v.tau - 1e-6, paso)) fail('destellos(): no hay uno por cumpleaños antes del reencuentro con', b, d);
}
if (peorMarca > 1e-7) fail('algún cumpleaños no cae en su año visto desde otro punto de vista: se aparta', peorMarca);
if (peorLuz > 1e-9) fail('algún destello no es luz visto desde otro punto de vista:', peorLuz);
/* lo que cuenta la parada de los destellos del viaje de partida */
const MK = REL.marcas(vj, 1), FL = REL.destellos(vj, 1);
const llegaCasa = FL.deNave.map(q => q.llega[0]), ida = FL.deCasa.filter(q => q.tramo === 0), vuelta = FL.deCasa.filter(q => q.tramo === 1);
if (MK.casa.length !== 10 || MK.nave.length !== 6) fail('el viaje de partida debe tener 10 cumpleaños en casa y 6 a bordo');
if (llegaCasa.length + 1 !== 6 || FL.deCasa.length + 1 !== 10 || ida.length !== 1 || !igual(ida[0].tau, 3) || vuelta.length !== 8) fail('parada destellos: casa debería recibir 6 destellos y la nave 10 (1 a la ida, en la media vuelta), contando el del reencuentro');
if (!igual(llegaCasa[0], 3) || !igual(llegaCasa[1], 6) || !igual(llegaCasa[2], 9) || !igual(llegaCasa[3], 9 + 1 / 3) || !igual(vj.T / 2 + vj.d, 9)) fail('parada destellos: a casa deberían llegarle en los años 3, 6 y 9, y luego 3 por año');
/* una media vuelta de verdad, a 1 g: contra una integración numérica de la aceleración constante */
const giro = REL.giro(V.inicial, G0);
{ const f0 = REL.rapidez(V.inicial), N = 20000, dtau = giro.tau / N; let t = 0, x = 0;
  for (let i = 0; i < N; i++) { const f = f0 - (i + .5) / N * 2 * f0; t += Math.cosh(f) * dtau; x += Math.sinh(f) * dtau; }
  if (!rel(t, giro.t, 1e-8) || Math.abs(x) > 1e-6 * giro.t || !rel(giro.tau, 2 * C / G0 * f0, 1e-14)) fail('giro() no coincide con la integración de una aceleración constante:', t, giro.t); }
/* y lo medido: los muones del anillo del CERN y los del monte Washington */
const anillo = ST.anillo, muon = ST.muon;
const enAnillo = anillo.gamma * MUON.vida * 1e6, gAnillo = REL.centripeta(anillo.beta, ANILLO.radio) / G0;
const baja = MONTE.alto / (muon.beta * C), sinDilatar = MONTE.arriba * Math.exp(-baja / MUON.vida), conDilatar = MONTE.arriba * Math.exp(-baja / (MUON.vida * muon.gamma));
if (![ANILLO.mas, ANILLO.menos].every(x => Math.abs(x - enAnillo) / enAnillo < 2e-3)) fail('nota anillo: lo medido y γ por la vida media en reposo deberían coincidir en 2 partes en 1 000:', enAnillo);
if (!(gAnillo > 1e18 && gAnillo < 1.5e18)) fail('nota aceleracion: la aceleración de los muones del anillo debería ser del orden de 10¹⁸ g:', gAnillo);
if (!(conDilatar > MONTE.abajo && conDilatar < MONTE.abajo * 1.05)) fail('nota muones: con la dilatación deberían llegar poco más de los que se contaron (el aire los frena algo):', conDilatar);
/* el factor medio que midieron, con su margen, es menor que el de arriba y da los que se contaron abajo */
{ const llegan = s => MONTE.arriba * Math.exp(-baja / (MUON.vida * (MONTE.factor + s * MONTE.mas)));
  if (!(MONTE.factor + MONTE.mas < muon.gamma) || !(llegan(-1) < MONTE.abajo && llegan(1) > MONTE.abajo)) fail('nota muones: el factor medio medido no cuadra con los muones contados:', llegan(-1), llegan(1)); }

/* ---------- 4. datos ---------- */
if (!same(VISTAS, ['luz', 'viaje']) || VISTAS[0] !== 'luz') fail('VISTAS debe ser luz y viaje, en ese orden');
const idOk = id => /^[a-z0-9-]+$/.test(id);
const velIds = VELOCIDADES.map(o => o.id);
if (new Set(velIds).size !== velIds.length || velIds.some(id => !idOk(id))) fail('VELOCIDADES tiene ids repetidos o no válidos');
for (const o of VELOCIDADES) {
  const modos = (o.v != null) + (o.mph != null) + (o.vueltas != null || o.dias != null) + (o.h != null) + (o.beta != null) + (o.gamma != null) + (o.E != null || o.m != null);
  if (modos !== 1) fail('la velocidad', o.id, 'debe definirse de una sola manera');
  if (!(W(o.id) >= VEL.min && W(o.id) <= VEL.max)) fail('la velocidad', o.id, 'queda fuera del mando:', W(o.id));
}
const aMando = w => Math.round(VEL.pasos * (w - VEL.min) / (VEL.max - VEL.min));
if (VELOCIDADES.some((o, i) => i && !(aMando(W(o.id)) > aMando(W(VELOCIDADES[i - 1].id))))) fail('VELOCIDADES debe ir de la más lenta a la más rápida, sin dos en la misma posición del mando');
if (!velIds.includes(VEL.inicial) || VEL.inicial !== 'nave' || !(VEL.min < VEL.max && VEL.pasos >= 100 && VEL.tecla >= 1)) fail('VEL mal definido (la velocidad de partida es la de la nave de la sala 2)');
if (ST.nave.beta !== V.inicial) fail('la velocidad «nave» de la sala 1 debe ser la de partida de la sala 2');
if (!(LENTO > ST.litio.g1 * .1 && LENTO < ST.nave.g1)) fail('LENTO debe separar las velocidades de aquí de las cercanas a la de la luz');
/* la gráfica: la curva entera cabe por abajo, la fórmula corta se sale por arriba dentro del mando, y todas las
   velocidades con nombre tienen su turno para el rótulo */
{ const lento = REL.estado(10 ** VEL.min).beta * C;
  if (!(GRAFICA.vMin > 0 && GRAFICA.vMin < lento) || !(GRAFICA.sobra > .2 && Math.log10(REL.betaLenta(10 ** VEL.max)) > GRAFICA.sobra)) fail('la gráfica no abarca la curva por abajo o no deja salir la fórmula corta por arriba');
  if (GRAFICA.marcasX.some(e => !Number.isInteger(e) || e < VEL.min || e > VEL.max) || GRAFICA.marcasY.some(v => v < GRAFICA.vMin || v >= C)) fail('las marcas de la gráfica no caben en ella');
  if (!same(GRAFICA.rotulos, velIds)) fail('GRAFICA.rotulos debe nombrar todas las velocidades, por orden de preferencia'); }
if (!(RELOJ.tic > .3 && RELOJ.quieto >= 10)) fail('RELOJ mal definido');
const enPaso = (x, m) => igual((x - m.min) / m.paso, Math.round((x - m.min) / m.paso), 1e-6) && x >= m.min && x <= m.max;
if (!(V.min > 0 && V.max < 1 && V.paso > 0 && enPaso(V.inicial, V)) || !(D.min > 0 && D.paso > 0 && enPaso(D.inicial, D) && enPaso(D.max, D))) fail('V o D mal definidos');
if (!same(DESDE, ['casa', 'ida', 'vuelta']) || DESDE[0] !== 'casa' || !same(CAPAS, ['marcas', 'ahora', 'luz']) || CAPAS[0] !== 'marcas') fail('DESDE o CAPAS mal definidos');
if (!(MARCAS.max >= 10 && MARCAS.pasos[0] === 1 && MARCAS.pasos.every((p, i) => !i || p > MARCAS.pasos[i - 1])) || 2 * D.max / V.min / MARCAS.pasos[MARCAS.pasos.length - 1] > MARCAS.max) fail('MARCAS no alcanza para el viaje más largo de los mandos');
if (!(CAMBIO.ms >= 200 && CAMBIO.ms <= 3000)) fail('CAMBIO mal definido');
/* la lectura dice «calculado y medido» donde un experimento de las notas da, a esa velocidad, lo que da la fórmula. En los
   muones de la atmósfera, que se frenan al bajar, lo medido es otra cosa: el factor de su velocidad cae fuera del margen */
const MEDIDAS = { optico: 'optico', litio: 'litio', muon: 'muones', anillo: 'anillo' }, medidas = VELOCIDADES.filter(o => o.medido != null);
if (!same(medidas.map(o => o.id), Object.keys(MEDIDAS)) || medidas.some(o => (NOTAS.find(n => n.id === MEDIDAS[o.id]) || {}).z !== 'med')) fail('las velocidades con algo medido no son las que tienen una nota con la medida:', medidas.map(o => o.id).join(', '));
if (medidas.some(o => o.medido !== (o.id !== 'muon')) || Math.abs(ST.muon.gamma - MONTE.factor) <= MONTE.mas) fail('la lectura no puede decir de esa velocidad que está medida, o debería decirlo:', medidas.map(o => o.id + ' ' + o.medido).join(', '));
/* lo medido, como lo dan sus fuentes (contrastado el 13 de diciembre de 2026; ver gemelos-NOTAS.md) */
if (MUON.vida !== 2.1969811e-6 || ANILLO.mas !== 64.419 || ANILLO.menos !== 64.368 || ANILLO.radio !== 7 || MONTE.alto !== 1917 || MONTE.arriba !== 563 || MONTE.abajo !== 412 || MONTE.factor !== 8.8 || MONTE.mas !== .8) fail('MUON, ANILLO o MONTE no son los de sus fuentes');
{ const o = id => VELOCIDADES.find(x => x.id === id) || {};
  if (o('optico').v !== 10 || o('parker').mph !== 430000 || o('litio').beta !== .338 || o('muon').beta !== .995 || o('anillo').gamma !== 29.33 || o('lhc').E !== 6800 || o('lhc').m !== .93827208816 || o('gps').vueltas !== 2 || o('gps').dias !== 1 || o('iss').h !== 400) fail('alguna velocidad con nombre no es la que publica su fuente'); }

const notaIds = new Set(), pasoIds = new Set();
for (const o of NOTAS) {
  if (!idOk(o.id) || notaIds.has(o.id)) fail('id de nota repetido o no válido:', o.id); notaIds.add(o.id);
  if (!CERTEZAS.includes(o.z)) fail('certeza desconocida en la nota', o.id);
  if (!Array.isArray(o.cifras) || !o.cifras.length || o.cifras.some(c => typeof c !== 'number')) fail('la nota', o.id, 'debe declarar sus cifras');
}
for (const z of CERTEZAS) if (!NOTAS.some(o => o.z === z)) fail('ninguna nota usa el nivel de certeza', z);
/* las cifras de las notas que salen de la física o de los datos, redondeadas como las dice el texto */
const cifrasDe = id => (NOTAS.find(o => o.id === id) || { cifras: [] }).cifras;
const exige = (id, lista) => { for (const c of lista) if (!cifrasDe(id).some(x => igual(x, c, 1e-9 * Math.max(1, Math.abs(c))))) fail('la nota', id, 'debería declarar la cifra', c, 'y declara', cifrasDe(id).join(' ')); };
const gps = ST.gps, lhc = ST.lhc, parker = ST.parker;
const horas = lhc.gamma / 3600;
exige('factor', [.6, REL.deBeta(.6).gamma, V.inicial, r3(ST.nave.gamma), 3, 5]);
exige('luz', [C]);
exige('satelite', [r2(ms('gps') / 1e3), r1(gps.pierde * DIA * 1e6), sig(1 / gps.pierde, 2), .115, 1]);
exige('optico', [ms('optico'), ms('optico') * 3.6]);
exige('parker', [Math.round(ms('parker') / 1e3), r1(parker.pierde * DIA * 1e3)]);
exige('litio', [ST.litio.beta, 2.3, 1e9]);
exige('muones', [muon.beta, MONTE.alto, MONTE.arriba, MONTE.abajo, Math.round(sinDilatar), r1(MUON.vida * 1e6), MONTE.factor, MONTE.mas]);
exige('anillo', [2 * ANILLO.radio, anillo.gamma, r1(MUON.vida * 1e6), r1(enAnillo), 2, 1000]);
exige('aceleracion', [10 ** Math.round(Math.log10(gAnillo)), 3]);
exige('esquina', [V.inicial, 1, r1(giro.tau / ANO), r1(giro.t / ANO)]);
exige('contraccion', [V.inicial, D.inicial, r1(vj.dNave), vj.tau / 2]);
exige('ver', [V.inicial, vj.k]);
exige('lhc', [2022, 2026, 6.8, Math.round(lhc.gamma / 10) * 10, r2(lhc.falta * C), Math.round(horas), Math.round(REL.betaLenta(lhc.g1))]);
if (!igual(1 / ST.nave.gamma, 3 / 5, 1e-15)) fail('nota factor: a 0,8 c el reloj que pasa debería dar 3 tics por cada 5');
if (Math.round(horas * 100) / 100 !== 2.01) fail('nota lhc: un segundo del protón debería durar 2 horas:', horas);
if (!(ms('parker') > ms('iss') * 20 && ms('optico') * 3.6 === 36)) fail('las notas de la sonda o del reloj óptico no cuadran');

for (const p of RECORRIDO) {
  if (!idOk(p.id) || pasoIds.has(p.id)) fail('parada repetida o con id no válido:', p.id); pasoIds.add(p.id);
  if (!VISTAS.includes(p.vista)) fail('vista desconocida en la parada', p.id);
  if (p.vista === 'luz' && !(velIds.includes(p.vel) && p.v == null && p.d == null && p.desde == null && p.capa == null && (p.foco == null || p.foco === 'relojes'))) fail('la parada', p.id, 'de la sala 1 debe fijar una velocidad con nombre y, si acaso, el foco en los relojes');
  if (p.vista === 'viaje' && !(p.vel == null && p.foco == null && enPaso(p.v, V) && enPaso(p.d, D) && DESDE.includes(p.desde) && CAPAS.includes(p.capa))) fail('la parada', p.id, 'de la sala 2 debe fijar velocidad, distancia, punto de vista y capa');
}

/* ---------- 5. plantilla y lógica: qué textos piden ---------- */
const tpl = read('gemelos-template.html'), app = read('gemelos-app.js');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'FIS', 'DATA', 'APP', 'NOTAS', 'CABECERA', 'IDIOMA']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
/* la ayuda enlaza con «Qué verían hoy de nosotros», que enlaza con esta desde la suya: la dirección la pone el ensamblado
   ({{EXPO:mirada}} y vecinas) y el enlace, sin escena, es el último párrafo de la ayuda */
if (tpl.split('{{EXPO:mirada}}').length !== 2 || !/vecinas: \[[^\]]*'mirada'/.test(read('gemelos-build.js'))) fail('la plantilla y gemelos-build.js deben enlazar con la exposición mirada');
if (!/<p style="margin-top:14px">\{\{t:ayuda\.rigor\}\}<\/p>\s*<p class="lee">\{\{t:ayuda\.mirada\}\} <a href="\{\{EXPO:mirada\}\}">\{\{t:ayuda\.mirada\.ver\}\}<\/a>\.<\/p>\s*\{\{ERRORES\}\}/.test(tpl)) fail('el enlace con «Qué verían hoy de nosotros» debe ir en la ayuda, tras lo que es exacto y lo que no');
/* la página pasa por `prose` el texto de cada párrafo de la ayuda, y eso se llevaría el enlace: el párrafo que lo lleva queda fuera */
if (!app.includes("$$('#d-help p:not(.errores):not(.lee), #d-help dd')")) fail('gemelos-app.js reescribe el texto del párrafo de la ayuda que enlaza con «Qué verían hoy de nosotros», y el enlace se pierde');
if (tpl.indexOf('{{BASE}}') > tpl.indexOf('{{TEXTOS}}') || tpl.indexOf('{{TEXTOS}}') > tpl.indexOf('{{FIS}}') || tpl.indexOf('{{FIS}}') > tpl.indexOf('{{DATA}}') || tpl.indexOf('{{DATA}}') > tpl.indexOf('{{APP}}')) fail('la plantilla debe cargar BASE, TEXTOS, FIS, DATA y APP en ese orden');
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"') || !tpl.includes('id="f-' + v + '"')) fail('la plantilla debe tener la pestaña y la fila de controles de la sala', v);
for (const x of DESDE.concat(CAPAS)) if (!tpl.includes('data-v="' + x + '"')) fail('la plantilla debe tener el botón', x);
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* los textos que gemelos-app.js pide con la clave escrita entera, T.ui['clave'] */
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
/* la aplicación compone tres claves: el rótulo de cada reloj (cv.marcha, cv.quieto) y la frase del punto de vista */
if (/T\.(ui|f)\[[^'"\]]/.test(app.replace("T.ui[pasa ? 'cv.marcha' : 'cv.quieto']", '').replace("(S.desde === 'ida' ? T.f.lecIda : T.f.lecVuelta)", ''))) fail('gemelos-app.js pide un texto con una clave calculada: la comprobación no puede seguirla');
for (const k of ['cv.marcha', 'cv.quieto']) if (app.includes("'" + k + "'")) uiApp.push(k);
for (const [nombre, src] of [['gemelos-app.js', app], ['gemelos-fis.js', read('gemelos-fis.js')], ['gemelos-data.js', read('gemelos-data.js')]]) {
  if (/[áéíóúñ¿¡]/i.test(src.replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en gemelos-textos.<idioma>.js)');
}
/* fuera de los marcadores y de los scripts, la plantilla no lleva más letras que los nombres de las teclas (<kbd>); y los rótulos
   que no se ven (aria-label, title…) son marcadores */
{ const limpio = tpl.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<kbd>[^<]*<\/kbd>/g, '');
  for (const m of limpio.replace(/\{\{[^{}]*\}\}/g, '').matchAll(/>([^<]*)</g)) if (/\p{L}/u.test(m[1])) fail('la plantilla lleva texto fuera de los marcadores:', m[1].trim());
  for (const m of limpio.matchAll(/\s(aria-label|title|alt|placeholder)="([^"]*)"/g)) if (/\p{L}/u.test(m[2].replace(/\{\{[^{}]*\}\}/g, ''))) fail('la plantilla lleva un rótulo sin marcador:', m[0].trim()); }

const css = read('gemelos-styles.css'), codigo = app.replace(/\/\*[\s\S]*?\*\//g, '');
/* La cifra que hay junto a un mando es un <output>, que se anuncia solo detrás de la del propio mando: va oculta a la voz. Y lo que se esconde a la
   vista (.sr) no se parte en renglones de una palabra */
{ const salidas = [...tpl.matchAll(/<output [^>]*>/g)].map(m => m[0]), mandos = [...tpl.matchAll(/<input type="range"[^>]*>/g)];
  if (mandos.length !== 3 || salidas.length !== mandos.length || salidas.some(s => !/ aria-hidden="true"/.test(s))) fail('la cifra de cada mando debe llevar aria-hidden="true"');
  if (!/\n\.sr\{[^}]*white-space:nowrap/.test(css)) fail('lo que va oculto a la vista (.sr) debe llevar white-space:nowrap'); }
/* cualquier selector por id que escriba la lógica tiene que existir en la plantilla («t-» se completa con la sala; los colores, que también empiezan por
   «#», no cuentan) */
{ const color = /^([0-9a-f]{3}|[0-9a-f]{6})$/, ids = [...new Set([...codigo.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))].filter(id => !color.test(id));
  if (ids.length < 30) fail('la comprobación ya no encuentra los ids que busca gemelos-app.js:', ids.length);
  for (const id of ids) if (!/-$/.test(id) && !tpl.includes('id="' + id + '"')) fail('gemelos-app.js busca #' + id + ' y la plantilla no lo tiene'); }
/* la memoria, siempre dentro de try/catch */
{ const usos = (codigo.match(/localStorage\./g) || []).length, guardados = (codigo.match(/try\s*\{[^{}]*localStorage\./g) || []).length;
  if (usos < 2 || usos !== guardados) fail('gemelos-app.js debe usar localStorage dentro de try/catch, para leer y para guardar:', usos, guardados); }
/* un peso de letra que solo usa el dibujo llega cuando ya está pintado: sin esto, algún rótulo se queda con la letra del sistema */
if (!/document\.fonts\.ready\.then\(\(\) => \{ measure\(\); \}\)/.test(app) || !/document\.fonts\.addEventListener\('loadingdone', \(\) => \{ measure\(\); \}\)/.test(app)) fail('gemelos-app.js debe volver a pintar cuando llega una tipografía');
/* los pasos de aprieto y sus mínimos: cada clase existe en los estilos, y los mínimos bajan */
{ const m = /const APRIETO = \[([^\]]*)\], MINIMO = \{([^}]*)\}/.exec(app), clases = m ? [...m[1].matchAll(/'(\w+)'/g)].map(x => x[1]) : [];
  if (clases.length < 3 || clases.some(c => !css.includes('.' + c + ' ') && !css.includes('.' + c + '.'))) fail('gemelos-app.js y gemelos-styles.css no hablan de los mismos pasos de aprieto');
  for (const v of VISTAS) { const l = m && new RegExp(v + ': \\[([\\d, ]+)\\]').exec(m[2]), n = l ? l[1].split(',').map(Number) : []; if (n.length !== clases.length || n.some((x, i) => i && x >= n[i - 1])) fail('los mínimos de la sala', v, 'deben ser uno por paso y de más a menos'); } }

/* ---------- 6. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^gemelos-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta gemelos-textos.es.js');
/* cifras que ciertos textos deben decir porque salen de los datos o de la física, redondeadas como en la aplicación */
const paso = id => RECORRIDO.find(p => p.id === id) || {};
const DEBE = {
  'ui «descripcion»': [V.inicial, D.inicial, vj.T, vj.tau],
  'pasos.zigzag.d': [ST.nave.beta, 3, 5],
  'pasos.lento.d': [r2(ms('gps') / 1e3), sig(1 / gps.pierde, 2), r1(gps.pierde * DIA * 1e6)],
  'pasos.medido.d': [ST.litio.beta, 2.3, 1e9, 2014, 2010, ms('optico')],
  'pasos.techo.d': [Math.round(lhc.gamma / 10) * 10, Math.round(horas), r2(lhc.falta * C), Math.round(REL.betaLenta(lhc.g1))],
  'pasos.viaje.d': [V.inicial, D.inicial, vj.T, vj.tau, vj.T - vj.tau],
  'pasos.paradoja.d': [V.inicial, vj.T, vj.tau],
  'pasos.ahora.d': [vj.tau / 2, r1(vj.antes), r1(vj.despues), r1(vj.salto)],
  'pasos.destellos.d': [vj.k, vj.T / 2 + vj.d, llegaCasa.length + 1, FL.deCasa.length + 1],
  'pasos.hecho.d': [r1(MUON.vida * 1e6), 1977, 2 * ANILLO.radio, anillo.gamma, r1(enAnillo), Math.round(anillo.gamma), 2, 1000],
  'medido.optico': [2010], 'medido.litio': [2014, 2.3, 1e9], 'medido.muon': [1963, MONTE.factor, MONTE.mas], 'medido.anillo': [1977, 2, 1000],
};
for (const o of NOTAS) DEBE['notas.' + o.id + '.d'] = o.cifras;
/* las paradas están donde dice su texto */
if (paso('zigzag').foco !== 'relojes' || paso('reloj').foco !== 'relojes' || paso('zigzag').vel !== 'nave' || paso('reloj').vel !== 'nave' || paso('lento').vel !== 'gps' || paso('medido').vel !== 'litio' || paso('techo').vel !== 'lhc' || paso('hecho').vel !== 'anillo') fail('las paradas de la sala 1 no están en la velocidad de la que hablan');
if (['viaje', 'paradoja', 'ahora', 'destellos'].some(id => paso(id).v !== V.inicial || paso(id).d !== D.inicial) || paso('viaje').desde !== 'casa' || paso('paradoja').desde !== 'ida' || paso('ahora').capa !== 'ahora' || paso('destellos').capa !== 'luz' || paso('viaje').capa !== 'marcas' || paso('paradoja').capa !== 'marcas') fail('las paradas de la sala 2 no enseñan lo que cuenta su texto');
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma */
const ARGS = (F, T) => {
  const anos = x => F.withWord(x, 'y'), al = x => F.withWord(x, 'ly');
  return {
    paso: [[3, 10]], mayus: [['x']], tics: [['1'], ['12']], casiC: [[F.fmtVel(2.85)]],
    cvCasa: [[anos(10)]], cvNave: [[anos(6)]], cvMarca: [[anos(5)]],
    lecLento: [[F.fmtTime(7.21e-6), 'x'], [F.fmtTime(2.24e-6), '']], lecTic: [[F.fmtVel(3873.8), F.fmtTime(8.35e-11)]], lecPierde: [[F.fmtCount(1.198e10)]],
    lecRapido: [[F.fmtTime(5 / 3), 'x'], [F.fmtTime(1.25), '']], lecDia: [[F.fmtC(.8), F.fmtTime(51840)]],
    lecLento0: [[F.fmtTimeSym(7.21e-6), 'x'], [F.fmtTimeSym(2.24e-6), '']], lecRapido0: [[F.fmtTimeSym(5 / 3), 'x'], [F.fmtTimeSym(1.25), '']], lecCorta: [[F.fmtC(REL.betaLenta(2 / 3), 3)]],
    lecViaje: [[anos(10), anos(6)]], lecTrayecto: [[F.fmtC(.8, 2), al(4)]], lecCasa: [[al(2.4)]],
    lecIda: [[F.fmtC(.8, 2), F.fmtC(40 / 41, 3)]], lecVuelta: [[F.fmtC(.8, 2), F.fmtC(40 / 41, 3)]],
    lecAhora: [[F.auto(1.8), F.auto(8.2), anos(6.4)]], lecLuz: [[F.fmtTimes(3)]],
    lecPuntos: [[T.ui['cv.marca1'], '10', '6'], [T.f.cvMarca(anos(5)), '12', '8']],
  };
};
const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'gemelos-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('gemelos-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('gemelos-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) err('tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) err('tiene una frase que nadie usa:', k);
  for (const [grupo, ids] of [['velocidades', velIds], ['medido', medidas.map(o => o.id)], ['desde', DESDE]]) {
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
  for (const g of ['velocidades', 'medido', 'desde']) for (const k of Object.keys(T[g] || {})) todos.push([g + '.' + k, T[g][k]]);
  for (const k of Object.keys(T.cert)) if (Array.isArray(T.cert[k])) todos.push(['cert.' + k, T.cert[k].join(' | ')]);
  for (const g of ['notas', 'pasos']) for (const id of Object.keys(T[g])) for (const k of ['n', 'd']) todos.push([`${g}.${id}.${k}`, T[g][id][k]]);
  const args = ARGS(F, T);
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('gemelos-check.js no tiene argumentos de prueba para la frase', k); continue; }
    args[k].forEach((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s); todos.push([`f.${k} (caso ${i + 1})`, s]); });
  }
  T.todos = Object.fromEntries(todos);
  /* cada texto que cita un dato debe decir su cifra */
  for (const [what, nums] of Object.entries(DEBE)) {
    const s = T.todos[what]; if (typeof s !== 'string') { err('no existe el texto', what); continue; }
    const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => typeof x === 'number' && Math.abs(x - n) <= 1e-9 * Math.max(1, Math.abs(n)))) err(what, 'debería decir la cifra', n, 'y dice', JSON.stringify(figs));
  }
  /* el dibujo de la sala 2 gira según la pantalla: lo que se lee junto a él (sus paradas, su lectura, los rótulos y
     la ayuda de la sala) no puede decir hacia dónde corre el tiempo */
  for (const [what, s] of todos) if (typeof s === 'string' && (/^(f\.(cv|lec[VCIALTP])|desde\.|ui «(cv\.|lec\.|desde|capa|ayuda\.viaje))/.test(what) || RECORRIDO.some(p => p.vista === 'viaje' && what.startsWith('pasos.' + p.id + '.'))) && /\b(arriba|abajo|izquierda|derecha|horizontal|vertical|up|upwards?|down|downwards?|left|right|leftwards?|rightwards?)\b/i.test(s)) err(what, 'dice hacia dónde va algo en un dibujo que cambia de orientación con la pantalla');
  /* la ayuda explica las dos cosas que la lectura puede decir de una cifra, con las mismas palabras */
  /* el enlace de la ayuda lleva el nombre que la otra exposición tiene en este idioma, que es una de sus páginas, y la frase que lo
     presenta acaba en dos puntos */
  { const otra = loadTexts(path.join(here, '..', 'mirada', 'mirada-textos.' + lang + '.js')).ui.titulo, rutas = (require('../notas/notas-lib.js').datos().EXPOS.mirada || {}).rutas || {};
    if (typeof rutas[lang] !== 'string' || !rutas[lang]) err('«Qué verían hoy de nosotros» no tiene página en este idioma');
    if (T.ui['ayuda.mirada.ver'] !== otra) err('ui «ayuda.mirada.ver»', 'no es el nombre de la exposición enlazada:', otra);
    if (!/[^\s:]:$/.test(T.ui['ayuda.mirada'] || '')) err('ui «ayuda.mirada»', 'debe acabar en dos puntos: detrás va el enlace'); }
  for (const k of ['lec.calculado', 'lec.medido']) if (!new RegExp('[«“]' + String(T.ui[k]).replace(/\.$/, '') + '[»”]').test(T.ui['ayuda.rigor'])) err('ui «ayuda.rigor»', 'no explica qué quiere decir', T.ui[k]);
  /* ninguna cifra con más de cuatro dígitos seguidos sin el espacio de los miles (los años no llegan) */
  for (const [what, s] of todos) if (typeof s === 'string' && /\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
  if (ref && T !== ref) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(ref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(ref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in ref[g]))).join(', '));
    for (const k of Object.keys(ref.f)) if (T.f[k] && T.f[k].length !== ref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    /* las cifras de cada texto deben ser las del original, con su formato y su escala. La de «poner a cero» no lo es: en inglés es «reset» */
    let figs = 0;
    for (const [what, a] of Object.entries(ref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figs++; const d = sameFigures(a.replace(/\ba cero\b/gi, ''), 'es', b, lang);
      if (d) err(what, 'no dice las mismas cifras que en español:', JSON.stringify(d[0]), 'frente a', JSON.stringify(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.notas).length} notas, ${Object.keys(T.pasos).length} paradas)`);
}

const e3 = x => x.toExponential(3).replace('.', ',').replace('e', ' × 10^');
console.log('velocidades (m/s; γ − 1): ' + VELOCIDADES.map(o => `${o.id} ${sig(ms(o.id), 6)} ${e3(ST[o.id].g1)}`).join('; '));
console.log(`física: satélite GPS, ${(gps.pierde * DIA * 1e6).toFixed(4)} µs/día, un tic de cada ${e3(1 / gps.pierde)}; protón del LHC, γ = ${lhc.gamma.toFixed(1)}, le faltan ${(lhc.falta * C).toFixed(3)} m/s; anillo del CERN, ${enAnillo.toFixed(2)} µs y ${e3(gAnillo)} g; monte Washington, ${sinDilatar.toFixed(1)} muones por hora sin dilatación y ${conDilatar.toFixed(0)} con ella; media vuelta a 1 g, ${(giro.tau / ANO).toFixed(2)} y ${(giro.t / ANO).toFixed(2)} años`);
console.log(`sala 2: ${viajes} viajes desde 4 puntos de vista; el peor cumpleaños se aparta ${peorMarca.toExponential(1)} años; el peor destello, ${peorLuz.toExponential(1)}; ida y vuelta entre γ − 1 y v/c, ${peorVuelta.toExponential(1)}`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
