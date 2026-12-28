/* Comprueba «Relativa a qué» sin navegador: la presión de vapor contra los valores de verificación de su norma, los gramos
   y los puntos de rocío contra los de un programa de referencia independiente, tecleados aquí; las cuentas de las dos
   salas contra el balance de masa; que cada valor que se busca con un mando tenga su casilla y solo una; los datos, la
   plantilla, los enlaces, los textos de cada idioma y que cada texto traducido diga las mismas cifras que el original.
   Uso: node humedad-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const igual = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;

const ctx = {}; vm.createContext(ctx);
vm.runInContext(read('humedad-fis.js') + '\n' + read('humedad-data.js')
  + '\nthis.X = { HUM, VISTAS, GRANO, TEMP, AGUA, HUMEDAD, INICIAL, CASOS, GRAFICA, MUESTRAS, CERTEZAS, NOTAS, RECORRIDO };', ctx);
const { HUM, VISTAS, GRANO, TEMP, AGUA, HUMEDAD, INICIAL, CASOS, GRAFICA, MUESTRAS, CERTEZAS, NOTAS, RECORRIDO } = ctx.X;
const { K0, ATM, R, M, RV } = HUM;
const rango = m => { const l = []; for (let i = 0; m.min + i * m.paso <= m.max + 1e-9; i++) l.push(m.min + i * m.paso); return l; };
const TS = rango(TEMP), AGUAS = rango(AGUA), HS = rango(HUMEDAD);

/* ---------- 1. física ---------- */
/* constantes: 0 °C y la atmósfera son exactas por definición, y R lo es desde 2019 (k·N_A); la masa molar del agua es la
   de IAPWS, 18,015 28 g/mol */
if (K0 !== 273.15 || ATM !== 101325 || R !== 8.314462618 || M !== 0.01801528 || !rel(RV, R / M)) fail('las constantes de humedad-fis.js no son las de referencia');

/* La presión de vapor. Valores de verificación de IAPWS-IF97 (versión revisada de 2007), tecleados de sus tablas: la 35
   da la presión, en MPa, a tres temperaturas (ecuación 30), y la 36, la temperatura, en K, a tres presiones (ecuación 31).
   La norma los da con nueve cifras, y con las nueve tienen que salir */
const IF97_P = [[300, 0.353658941e-2], [500, 0.263889776e1], [600, 0.123443146e2]];
const IF97_T = [[0.1, 0.372755919e3], [1, 0.453035632e3], [10, 0.584149488e3]];
for (const [T, p] of IF97_P) if (Number((HUM.pSatK(T) / 1e6).toPrecision(9)) !== p) fail('la ecuación 30 no da el valor de verificación de IF97 a', T, 'K:', HUM.pSatK(T) / 1e6, 'y debería ser', p);
for (const [p, T] of IF97_T) if (Number(HUM.tSatK(p * 1e6).toPrecision(9)) !== T) fail('la ecuación 31 no da el valor de verificación de IF97 a', p, 'MPa:', HUM.tSatK(p * 1e6), 'y debería ser', T);
/* una ecuación deshace la otra, y la presión de vapor crece siempre con la temperatura */
let peorInversa = 0;
for (let t = 0; t <= 100; t += .25) {
  peorInversa = Math.max(peorInversa, Math.abs(HUM.tSat(HUM.pSat(t)) - t));
  if (t && !(HUM.pSat(t) > HUM.pSat(t - .25))) fail('la presión de vapor no crece con la temperatura en', t);
}
if (peorInversa > 1e-9) fail('la ecuación 31 no deshace la 30: se aparta', peorInversa, '°C');

/* El aire. El factor de Greenspan, a una atmósfera: de 1,0039 a 1,0047 entre 0 y 40 °C, como dice humedad-fis.js, y
   siempre por debajo del 0,5 % que dicen los textos. A 20 °C da 1,00399; el programa de referencia (CoolProp 8.2.0, que
   lo saca de una formulación posterior) da 1,00413: coinciden hasta la cuarta cifra, y lo que se apartan entra en el
   0,1 % de la nota «precision». Y en la caja cerrada de la sala 1 la presión sube al calentarla: con el factor a una
   atmósfera se deja de contar menos de un 0,05 % */
if (r2(HUM.fAire(0) * 100) !== 100.39 || r2(HUM.fAire(40) * 100) !== 100.47) fail('el factor del aire no va de 1,0039 a 1,0047 entre 0 y 40 °C:', HUM.fAire(0), HUM.fAire(40));
if (!igual(HUM.fAire(20), 1.00413, 2e-4)) fail('el factor del aire a 20 °C se aparta del de referencia (1,00413) más de dos diezmilésimas:', HUM.fAire(20));
let masAire = 0, peorCaja = 0;
for (const t of TS) {
  const f = HUM.fAire(t); masAire = Math.max(masAire, f - 1);
  if (!(f > 1.0035 && f < 1.005)) fail('el factor del aire se sale de lo esperado a', t, '°C:', f);
  if (!rel(HUM.pTope(t, false), HUM.pSat(t) * f) || HUM.pTope(t, true) !== HUM.pSat(t)) fail('pTope() no es la presión de vapor por el factor del aire a', t);
  for (const t0 of [0, 10, 20]) if (t >= t0) peorCaja = Math.max(peorCaja, Math.abs(HUM.fAire(t, ATM * (t + K0) / (t0 + K0)) / f - 1));
}
if (!(masAire < .005)) fail('el aire añade más del 0,5 % que dicen los textos:', masAire);
if (!(peorCaja < 5e-4)) fail('en la caja cerrada, tomar el factor del aire a una atmósfera deja de contar más de un 0,05 %:', peorCaja);

/* De la presión a los gramos, contra un programa de referencia independiente: CoolProp 8.2.0, con los valores tecleados
   de su salida (28 de diciembre de 2026). Primero, el aire húmedo a 101 325 Pa (HAPropsSI): gramos de vapor por metro
   cúbico de aire saturado. La cuenta de aquí, que trata el vapor como un gas ideal, queda entre un 0,05 y un 0,11 % por
   debajo: es el «alrededor de un 0,1 %» de la nota «precision». La primera temperatura es 0,01 °C, el punto triple, que
   es donde empieza el programa */
const REF_AIRE = [[0.01, 4.8751], [5, 6.8287], [10, 9.4415], [15, 12.8850], [20, 17.3696], [22.5, 20.0784], [25, 23.1441], [30, 30.5007], [35, 39.7784], [40, 51.3677]];
let aireMin = 1, aireMax = 0;
for (const [t, g] of REF_AIRE) { const d = (g - HUM.tope(t, false)) / g; aireMin = Math.min(aireMin, d); aireMax = Math.max(aireMax, d); }
if (!(aireMin > 5e-4 && aireMax < 1.1e-3)) fail('con aire, la cuenta debería quedar entre un 0,05 y un 0,11 % por debajo de la referencia y queda entre', aireMin, 'y', aireMax);
/* Después, el agua sola (IAPWS-95, la formulación científica, que es la que usa el programa): presión de saturación, en
   Pa, y densidad del vapor saturado, en gramos por metro cúbico. La presión de la ecuación 30, que es la formulación
   industrial, se aparta de ella menos de un 0,01 %; la densidad de gas ideal queda por debajo, más cuanto más caliente:
   hasta un 0,3 % a 40 °C, unos 0,15 g */
const REF_SOLA = [[0.01, 611.6548, 4.854576], [5, 872.5751, 6.802197], [10, 1228.1989, 9.407052], [15, 1705.7929, 12.841015], [20, 2339.3182, 17.314008], [22.5, 2727.1079, 20.016251],
  [25, 3169.9293, 23.074804], [30, 4246.9708, 30.415212], [35, 5629.0161, 39.674251], [40, 7384.9381, 51.242256]];
let solaMin = 1, solaMax = 0, peorP = 0;
for (const [t, p, g] of REF_SOLA) { const d = (g - HUM.tope(t, true)) / g; solaMin = Math.min(solaMin, d); solaMax = Math.max(solaMax, d); peorP = Math.max(peorP, Math.abs(HUM.pSat(t) / p - 1)); }
if (!(peorP < 1e-4)) fail('la presión de vapor se aparta de la de referencia más de un 0,01 %:', peorP);
if (!(solaMin > 4e-4 && solaMax < 3e-3)) fail('sin aire, la cuenta debería quedar entre un 0,04 y un 0,3 % por debajo de la referencia y queda entre', solaMin, 'y', solaMax);
const sola40 = REF_SOLA[REF_SOLA.length - 1], falta40 = sola40[2] - HUM.tope(40, true);
if (sola40[0] !== TEMP.max || !igual(solaMax, falta40 / sola40[2], 1e-12)) fail('la mayor desviación sin aire debería ser la de', TEMP.max, '°C');
/* los gramos son los del gas ideal, y con agua de sobra crecen siempre con la temperatura */
for (const t of TS) {
  for (const sin of [false, true]) {
    if (!rel(HUM.tope(t, sin), 1000 * HUM.pTope(t, sin) * M / (R * (t + K0)))) fail('tope() no es el del gas ideal a', t);
    if (t > TEMP.min && !(HUM.tope(t, sin) > HUM.tope(t - TEMP.paso, sin))) fail('tope() no crece con la temperatura en', t);
    if (!igual(HUM.tDeTope(HUM.tope(t, sin), sin), t, 1e-9)) fail('tDeTope() no deshace tope() a', t);
  }
  if (!(HUM.tope(t, true) < HUM.tope(t, false))) fail('sin aire debería haber algo menos de vapor que con él, a', t);
}
if (!isNaN(HUM.tDeTope(HUM.tope(0, false) * .99, false)) || !isNaN(HUM.rocio(HUM.pTope(0, false) * .99))) fail('bajo cero no se cuenta: tDeTope() y rocio() deben dar NaN');
if (!(GRAFICA.gMax > HUM.tope(TEMP.max, false))) fail('la curva no cabe en la gráfica: a', TEMP.max, '°C hay', HUM.tope(TEMP.max, false), 'g');

/* El punto de rocío, contra el del programa de referencia (aire húmedo a 101 325 Pa), tecleado con los decimales que se
   apuntaron: [temperatura, humedad relativa, punto de rocío] */
const REF_ROCIO = [[20, 50, 9.274], [30, 70, 23.931], [26, 90, 24.232], [20, 40, 6.01], [25, 60, 16.70], [35, 20, 8.71], [24, 50, 12.95]];
let peorRocio = 0;
for (const [t, h, td] of REF_ROCIO) { const d = Math.abs(HUM.mismo(t, h, t).td - td); peorRocio = Math.max(peorRocio, d); if (d > .006) fail('el punto de rocío de', t, '°C y', h, '% no es el de referencia:', HUM.mismo(t, h, t).td, td); }
/* y es la temperatura a la que ese vapor sería el de agua de sobra; a 100 %, la de partida */
for (const t of [0, 7.5, 20, 33, 40]) for (const h of [20, 50, 77, 100]) {
  const e = h / 100 * HUM.pTope(t, false), td = HUM.rocio(e);
  if (isNaN(td)) { if (e >= HUM.pTope(0, false)) fail('rocio() no da el punto de rocío de', t, h); continue; }
  if (!rel(HUM.pTope(td, false), e, 1e-9)) fail('rocio() no da la temperatura a la que ese vapor es el tope:', t, h, td);
  if (h === 100 && !igual(td, t, 1e-9)) fail('el punto de rocío de un aire al 100 % debe ser su temperatura:', t, td);
}

/* Calentar y enfriar a presión constante, contra el programa de referencia: el aire de 0 °C y 100 %, calentado; y tres
   aires enfriados por debajo de su punto de rocío: gramos que lleva el metro cúbico de partida, los que le quedan, los
   que deja y el volumen que acaba ocupando */
for (const [t2, hr] of [[20, 26.1], [21, 24.6], [22, 23.1]]) if (!igual(HUM.mismo(0, 100, t2).hr, hr, .06)) fail('el aire de 0 °C y 100 %, a', t2, '°C, no queda en el', hr, '% de referencia:', HUM.mismo(0, 100, t2).hr);
for (const [t1, h1, t2, g, aire, rocio, V] of [[20, 50, 5, 8.68, 6.46, 2.23, .946], [26, 90, 20, 22.03, 16.90, 5.13, .973], [30, 70, 18, 21.35, 14.69, 6.66, .952]]) {
  const r = HUM.mismo(t1, h1, t2);
  if (!r.moja || !igual(r.g, g, .02) || !igual(r.aire, aire, .02) || !igual(r.rocio, rocio, .012) || !igual(r.V, V, 6e-4)) fail('enfriar de', t1, '°C y', h1, '% a', t2, '°C no da lo de referencia:', r.g, r.aire, r.rocio, r.V);
}

/* La sala 2, por dentro: lleva la misma agua, y no se pierde ni un gramo; sin condensar, el vapor conserva su presión y el
   aire crece o encoge con la temperatura; al condensar, el vapor queda en el tope y el aire seco, que es el mismo, ocupa lo
   que le toca; y en el punto de rocío las dos cuentas empalman */
for (const t1 of [0, 12.5, 20, 30, 40]) for (const h1 of [5, 35, 50, 90, 100]) for (const t2 of TS) {
  const r = HUM.mismo(t1, h1, t2), T1 = t1 + K0, T2 = t2 + K0;
  if (!igual(r.aire + r.rocio, r.g, 1e-9) || !rel(r.g, h1 / 100 * HUM.tope(t1, false)) || !rel(r.tope1, HUM.tope(t1, false))) fail('en la sala 2 no cuadra el agua:', t1, h1, t2);
  if (!r.moja) { if (r.rocio !== 0 || !rel(r.V, T2 / T1) || !rel(r.hr, Math.min(100, 100 * r.e / HUM.pTope(t2, false))) || !rel(r.hr, 100 * r.g / r.tope2, 1e-9)) fail('sin condensar, la sala 2 no conserva la presión del vapor:', t1, h1, t2); }
  else if (r.hr !== 100 || !(r.rocio > 0) || !rel((ATM - r.e) / T1, (ATM - HUM.pTope(t2, false)) * r.V / T2) || !rel(r.aire, HUM.tope(t2, false) * r.V) || r.tope2 !== r.aire) fail('al condensar, la sala 2 no conserva el aire seco:', t1, h1, t2);
  if (r.moja !== (isFinite(r.td) && t2 < r.td - 1e-9)) fail('la sala 2 no condensa justo por debajo del punto de rocío:', t1, h1, t2, r.td);
}
{ const r = HUM.mismo(20, 50, 20), a = HUM.mismo(20, 50, r.td + 1e-7), b = HUM.mismo(20, 50, r.td - 1e-7);
  if (a.moja || !b.moja || !igual(a.hr, 100, 1e-5) || !igual(b.aire, a.aire, 1e-5) || !igual(b.V, a.V, 1e-7)) fail('en el punto de rocío las dos cuentas de la sala 2 no empalman'); }

/* La sala 1, por dentro: el agua de la caja es la del aire más la del plato; con agua en el plato, 100 %; sin ella, lo que
   hay partido por lo que habría; y el plato se acaba cuando el tope alcanza toda el agua */
for (const sin of [false, true]) for (const agua of AGUAS) {
  const fin = HUM.finPlato(agua, sin);
  if (!rel(HUM.tope(fin, sin), agua, 1e-10)) fail('finPlato() no da la temperatura a la que el tope es toda el agua:', agua, sin);
  for (const t of TS) {
    const c = HUM.caja(t, agua, sin);
    if (!igual(c.aire + c.plato, agua, 1e-12) || !rel(c.tope, HUM.tope(t, sin)) || !igual(c.falta, c.tope - c.aire, 1e-12)) fail('en la caja no cuadra el agua:', t, agua, sin);
    if (t < fin ? !(c.plato > 0 && c.hr === 100 && c.falta === 0) : !(c.plato === 0 && c.aire === agua && rel(c.hr, 100 * agua / c.tope))) fail('la caja no pasa del 100 % a bajar donde se acaba el plato:', t, agua, sin);
  }
}

/* ---------- 2. la casilla justa y los granos ---------- */
/* Lo que se busca con el mando de temperatura no cae en uno de sus pasos: el momento en que se acaba el plato (sala 1) y
   el punto de rocío (sala 2). La casilla más cercana da el valor justo, y cada valor tiene su casilla y solo una. Además,
   lo que se enseña no se contradice: junto a la casilla justa, el plato o el rocío que queda no se redondea a «0,0 g», ni
   una caja ya seca a «100 %»; y de los granos no se pierde ninguno.
   Y los gramos que se dicen (`dice`) son los de esos granos, en todas las casillas de todos los mandos: así suman siempre
   (lo del aire y lo del plato, el agua de la caja; lo que hay y lo que falta, lo que habría; lo que sigue en el aire y el
   rocío, lo que traía). Lo que tiene nombre propio es su valor exacto redondeado al grano, y lo que es una resta se aparta
   del suyo menos de un grano. `sueltas` cuenta las escenas de la sala 2 en que no sumarían si cada cifra se redondeara por
   su cuenta, que es como se hacía: no es un fallo, es la medida de por qué se cuenta en granos */
const enGrano = x => igual(x / GRANO, Math.round(x / GRANO), 1e-9);
if (!AGUAS.every(enGrano)) fail('el agua de la caja debe ser siempre un número entero de granos');
let justasCaja = 0, justasAire = 0, sinCasilla = 0, menorPlato = Infinity, menorRocio = Infinity, bajoCero = 0, raros = 0;
let peorResta = 0, sueltas = 0, escenas2 = 0;
const granos = (d, pares) => !!d && pares.every(([k, n]) => igual(d[k], n * GRANO, 1e-9)), alGrano = (dicho, exacto) => Math.abs(dicho - exacto) <= GRANO / 2 + 1e-9, suelto = x => Math.round(x / GRANO);
for (const sin of [false, true]) for (const agua of AGUAS) {
  const fin = HUM.finPlato(agua, sin), es = TS.map(t => HUM.escenaCaja(t, agua, sin, TEMP.paso, GRANO)), justas = es.filter(e => e.justo);
  if (!(fin > TEMP.min && fin < TEMP.max)) { fail('con', agua, 'g el plato no se acaba dentro del mando de temperatura:', fin); continue; }
  if (justas.length !== 1) { fail('el momento en que se acaba el plato de', agua, 'g debe tener una casilla y solo una: tiene', justas.length); continue; }
  justasCaja++;
  es.forEach((e, i) => {
    const t = TS[i], donde = `caja de ${agua} g a ${t} °C${sin ? ', sin aire' : ''}`;
    if (e.n !== Math.round(agua / GRANO) || e.nAire > e.n || e.nSitios < e.nAire || e.fin !== fin) fail(donde + ': los granos no cuadran');
    const d = e.dice || {};
    if (!granos(e.dice, [['aire', e.nAire], ['plato', e.n - e.nAire], ['tope', e.nSitios], ['falta', e.nSitios - e.nAire]])) fail(donde + ': los gramos que se dicen no son los de los granos del dibujo');
    if (!igual(d.aire + d.plato, agua, 1e-9) || !igual(d.aire + d.falta, d.tope, 1e-9)) fail(donde + `: los gramos que se dicen no suman (${d.aire} en el aire, ${d.plato} en el plato, faltan ${d.falta} para ${d.tope})`);
    if (!alGrano(d.aire, e.aire) || !alGrano(d.tope, e.tope) || !alGrano(d.plato, e.plato) || !alGrano(d.falta, e.falta)) fail(donde + ': un gramo que se dice se aparta del exacto más de medio grano');
    if ((e.plato > 0 && !(d.plato >= GRANO - 1e-9)) || (e.seca && !(d.falta >= GRANO - 1e-9))) fail(donde + ': del plato queda algo, o a la caja seca le falta algo, y se diría «0,0 g»');
    if (e.justo) {
      if (Math.abs(t - fin) > TEMP.paso / 2 + 1e-9 || e.t !== fin || e.hr !== 100 || e.plato !== 0 || e.aire !== agua || e.falta !== 0 || e.seca || e.nAire !== e.n || e.nSitios !== e.n) fail(donde + ': la casilla justa no enseña el momento en que se acaba el plato');
    } else if (e.seca) {
      if (!(t > fin) || e.t !== t || e.nAire !== e.n || e.nSitios !== Math.max(e.n, Math.round(e.tope / GRANO))) fail(donde + ': la caja seca no enseña lo que marca su casilla');
      if (!(e.falta >= GRANO / 2) || !(e.hr < 99.5)) fail(donde + `: una caja seca se enseñaría como llena (${e.hr} %, faltan ${e.falta} g)`);
      if (HUM.porCiento(e.hr)[0] >= 100) fail(donde + ': una caja seca se enseñaría al 100 %');
    } else {
      menorPlato = Math.min(menorPlato, e.plato);
      if (!(t < fin) || e.t !== t || e.hr !== 100 || e.nSitios !== e.nAire || e.nAire !== Math.min(e.n, Math.round(e.aire / GRANO))) fail(donde + ': la caja con agua no enseña lo que marca su casilla');
      if (!(e.plato >= GRANO / 2)) fail(donde + `: al plato le queda agua (${e.plato} g) y se enseñaría vacío`);
    }
  });
}
for (const t1 of TS) for (const h1 of HS) {
  const td = HUM.mismo(t1, h1, t1).td, es = TS.map(t => HUM.escenaAire(t1, h1, t, TEMP.paso, GRANO)), justas = es.filter(e => e.justo), suya = HUM.casilla(td, TEMP.paso);
  if (isNaN(td)) { bajoCero++; if (justas.length || es.some(e => e.moja)) fail(`aire de ${t1} °C y ${h1} %: su punto de rocío queda bajo cero y aun así se enseña`); }
  else if (suya === t1) { sinCasilla++; if (justas.length) fail(`aire de ${t1} °C y ${h1} %: la casilla de partida no puede ser la del punto de rocío`); }
  else if (justas.length !== 1) fail(`el punto de rocío del aire de ${t1} °C y ${h1} % debe tener una casilla y solo una: tiene`, justas.length);
  else justasAire++;
  es.forEach((e, i) => {
    const t = TS[i], donde = `aire de ${t1} °C y ${h1} % llevado a ${t} °C`, [ve, dec] = HUM.porCiento(e.hr);
    /* se enseña «100 %» solo donde el aire está saturado, y nunca «0 %» */
    if ((ve === 100) !== (e.justo || e.moja || (e.igual && h1 === 100)) || !(ve > 0) || (dec ? !(ve < 1 || ve > 99) : ve !== Math.round(e.hr))) { fail(donde + `: se enseñaría ${ve} % y es ${e.hr}`); }
    if (dec) raros++;
    if (e.n !== Math.round(e.g / GRANO) || e.n < 1 || e.nAire2 + e.nRocio !== e.n || e.nSitios1 < e.n || e.nSitios2 < e.nAire2 || e.igual !== (t === t1)) fail(donde + ': los granos no cuadran');
    const d = e.dice || {}; escenas2++;
    if (!granos(e.dice, [['agua', e.n], ['falta1', e.nSitios1 - e.n], ['aire2', e.nAire2], ['rocio', e.nRocio], ['tope2', e.nSitios2], ['falta2', e.nSitios2 - e.nAire2]])) fail(donde + ': los gramos que se dicen no son los de los granos del dibujo');
    if (!igual(d.aire2 + d.rocio, d.agua, 1e-9) || !igual(d.aire2 + d.falta2, d.tope2, 1e-9) || (e.moja ? d.falta2 !== 0 : !igual(d.aire2, d.agua, 1e-9))) fail(donde + `: los gramos que se dicen no suman (${d.agua} que lleva; ${d.aire2} en el aire y ${d.rocio} de rocío; faltan ${d.falta2} para ${d.tope2})`);
    if (!alGrano(d.agua, e.g) || !alGrano(d.rocio, e.rocio) || (!e.moja && !alGrano(d.tope2, e.tope2))) fail(donde + ': el agua que lleva el aire, el rocío o lo que habría con agua de sobra no es su valor exacto redondeado al grano');
    peorResta = Math.max(peorResta, Math.abs(d.aire2 - e.aire), Math.abs(d.falta2 - (e.tope2 - e.aire)), Math.abs(d.falta1 - (e.tope1 - e.g)));
    if (e.moja && !(d.rocio >= GRANO - 1e-9)) fail(donde + `: sobra agua (${e.rocio} g) y se diría «0,0 g»`);
    if (e.moja ? suelto(e.aire) + suelto(e.rocio) !== suelto(e.g) : suelto(e.g) + suelto(e.tope2 - e.g) !== suelto(e.tope2)) sueltas++;
    if (e.justo) { if (t !== suya || e.t2 !== td || e.hr !== 100 || e.moja || e.rocio !== 0 || e.nRocio !== 0 || e.aire !== e.g || e.nSitios2 !== e.n) fail(donde + ': la casilla justa no enseña el punto de rocío'); }
    else if (e.t2 !== t) fail(donde + ': la casilla no enseña la temperatura que marca');
    else if (e.moja) { menorRocio = Math.min(menorRocio, e.rocio); if (!(e.rocio >= GRANO / 2) || e.hr !== 100 || e.nSitios2 !== e.nAire2) fail(donde + `: sobra agua (${e.rocio} g) y se enseñaría sin rocío`); }
    else if (e.igual ? e.hr !== h1 : !(e.hr < 100)) fail(donde + `: a la misma temperatura no da la misma humedad, o sin llegar al punto de rocío da el 100 % (${e.hr})`);
    else if (e.nRocio !== 0 || e.nSitios2 !== Math.max(e.n, Math.round(e.tope2 / GRANO))) fail(donde + ': los sitios de la segunda caja no son los de su volumen');
  });
}
if (justasCaja !== 2 * AGUAS.length) fail('no todas las cajas tienen su casilla justa:', justasCaja);
if (!(peorResta < GRANO)) fail('una resta de granos se aparta de su valor exacto un grano o más:', peorResta);
if (!(sueltas > escenas2 / 10)) fail('redondeadas una a una, las cifras de la sala 2 deberían dejar de sumar en muchas escenas, y son', sueltas, 'de', escenas2, '(¿ha cambiado el grano?)');
/* la escena con que se abre la sala 2 es una de ellas: 4,9 g que hay y 18,6 g que habría; faltan 13,7 g, y no los 13,8 g de
   la resta exacta (13,76) */
{ const e = HUM.escenaAire(INICIAL.t1, INICIAL.h1, INICIAL.t2, TEMP.paso, GRANO);
  if (!(r1(e.dice.agua) === 4.9 && r1(e.dice.tope2) === 18.6 && r1(e.dice.falta2) === 13.7 && r1(e.tope2 - e.g) === 13.8)) fail('la sala 2 no se abre con 4,9 g, 18,6 g y 13,7 g:', e.dice.agua, e.dice.tope2, e.dice.falta2); }
/* la excepción de la sala 2, medida: solo un aire casi saturado se queda sin casilla para su punto de rocío */
for (const t1 of TS) for (const h1 of HS) if (h1 < 96 && !isNaN(HUM.mismo(t1, h1, t1).td) && HUM.casilla(HUM.mismo(t1, h1, t1).td, TEMP.paso) === t1) fail(`el aire de ${t1} °C y ${h1} % se queda sin casilla para su punto de rocío, y no está casi saturado`);

/* el porcentaje, como se enseña: entero, salvo junto al 100 y junto al 0, donde no se redondea a lo que no es */
for (const [hr, da] of [[100, [100, 0]], [100.0000001, [100, 0]], [99.98, [99.9, 1]], [99.5, [99.5, 1]], [99.49, [99, 0]], [65.6, [66, 0]], [.5, [1, 0]], [.41, [.4, 1]], [.01, [.1, 1]]]) if (HUM.porCiento(hr).join() !== da.join()) fail('porCiento(' + hr + ') da', HUM.porCiento(hr).join(), 'y debería dar', da.join());

/* ---------- 3. datos ---------- */
const idOk = s => typeof s === 'string' && /^[a-z][a-z0-9]*$/.test(s), enMando = (x, m) => typeof x === 'number' && x >= m.min && x <= m.max && igual(HUM.casilla(x, m.paso), x, 1e-9);
if (!same(VISTAS, ['caja', 'aire'])) fail('VISTAS debe ser caja y aire');
if (!(GRANO > 0) || TEMP.min !== 0 || !(TEMP.max <= HUM.T_MAX) || !(TEMP.paso > 0) || !enMando(TEMP.max, TEMP) || !(TEMP.salto % TEMP.paso === 0)) fail('el mando de temperatura no empieza en 0 °C o no acaba en uno de sus pasos');
if (!enMando(AGUA.max, AGUA) || !enMando(HUMEDAD.max, HUMEDAD) || HUMEDAD.max !== 100 || !(HUMEDAD.min > 0)) fail('el mando del agua o el de la humedad no acaba en uno de sus pasos');
if (!enMando(INICIAL.t, TEMP) || !enMando(INICIAL.agua, AGUA) || typeof INICIAL.sin !== 'boolean' || !enMando(INICIAL.t1, TEMP) || !enMando(INICIAL.h1, HUMEDAD) || !enMando(INICIAL.t2, TEMP)) fail('la escena de partida no está en las casillas de los mandos');
if (!same(Object.keys(INICIAL), ['t', 'agua', 'sin', 't1', 'h1', 't2'])) fail('INICIAL debe llevar t, agua, sin, t1, h1 y t2');
/* la escena de partida tiene agua en el plato, que es de lo que habla la pista */
if (!(HUM.caja(INICIAL.t, INICIAL.agua, INICIAL.sin).plato > 1)) fail('la escena de partida debe tener agua en el plato');
const casoIds = new Set();
for (const k of CASOS) {
  if (!idOk(k.id) || casoIds.has(k.id)) fail('ejemplo repetido o con id no válido:', k.id); casoIds.add(k.id);
  if (!enMando(k.t1, TEMP) || !enMando(k.h1, HUMEDAD) || !enMando(k.t2, TEMP) || k.t1 === k.t2) fail('el ejemplo', k.id, 'no está en las casillas de los mandos');
  if (CASOS.some(q => q !== k && q.t1 === k.t1 && q.h1 === k.h1 && q.t2 === k.t2)) fail('dos ejemplos con los mismos mandos:', k.id);
}
if (!CASOS.some(k => k.t1 === INICIAL.t1 && k.h1 === INICIAL.h1 && k.t2 === INICIAL.t2)) fail('la escena de partida de la sala 2 debería ser uno de los ejemplos');
/* Los cuatro ejemplos, tecleados otra vez (de dónde sale el aire, con qué humedad y adónde va), y lo que cada uno está para
   enseñar: la calefacción seca sin quitar agua, y los otros tres acaban con gotas. Sus puntos de rocío, cuando caen entre
   las dos temperaturas, son los del programa de referencia (REF_ROCIO, más arriba) */
{ const DEBEN = { calefaccion: [0, 100, 20, false], cristal: [20, 50, 5, true], espejo: [26, 90, 20, true], sotano: [30, 70, 18, true] };
  if (!same(CASOS.map(k => k.id), Object.keys(DEBEN))) fail('los ejemplos de la sala 2 no son los cuatro que se teclearon:', CASOS.map(k => k.id).join(', '));
  for (const k of CASOS) { const d = DEBEN[k.id] || [], r = HUM.mismo(k.t1, k.h1, k.t2);
    if (!same([k.t1, k.h1, k.t2], d.slice(0, 3))) fail('el ejemplo', k.id, 'no es el que se tecleó:', k.t1, k.h1, k.t2);
    if (r.moja !== d[3]) fail('el ejemplo', k.id, d[3] ? 'debería acabar con gotas y no las deja' : 'no debería dejar gotas y las deja');
    if (d[3] && !REF_ROCIO.some(([t, h]) => t === k.t1 && h === k.h1)) fail('el punto de rocío del ejemplo', k.id, 'no está entre los del programa de referencia'); } }
if (GRAFICA.marcasT[0] !== TEMP.min || GRAFICA.marcasT[GRAFICA.marcasT.length - 1] !== TEMP.max || GRAFICA.marcasT.length % 2 !== 1 || GRAFICA.marcasG.some(g => g < 0 || g > GRAFICA.gMax) || !(GRAFICA.enCurva > TEMP.min && GRAFICA.enCurva < TEMP.max)) fail('las marcas de la gráfica no caben en sus ejes');
if (MUESTRAS.some(t => !enMando(t, TEMP)) || MUESTRAS.length !== 3) fail('MUESTRAS deben ser tres temperaturas del mando');
const notaIds = new Set(), pasoIds = new Set();
for (const o of NOTAS) {
  if (!idOk(o.id) || notaIds.has(o.id)) fail('nota repetida o con id no válido:', o.id); notaIds.add(o.id);
  if (!CERTEZAS.includes(o.z)) fail('certeza desconocida en la nota', o.id);
  if (!Array.isArray(o.cifras) || !o.cifras.length || o.cifras.some(c => typeof c !== 'number')) fail('la nota', o.id, 'debe declarar sus cifras');
}
for (const z of CERTEZAS) if (!NOTAS.some(o => o.z === z)) fail('ninguna nota usa el nivel de certeza', z);
const SUYO = { caja: ['t', 'agua', 'sin'], aire: ['t1', 'h1', 't2'] };
for (const p of RECORRIDO) {
  if (!idOk(p.id) || pasoIds.has(p.id)) fail('parada repetida o con id no válido:', p.id); pasoIds.add(p.id);
  if (!VISTAS.includes(p.vista)) { fail('vista desconocida en la parada', p.id); continue; }
  /* cada parada dice toda la escena de su sala, y nada de la otra: así da lo mismo llegar hacia delante que hacia atrás */
  if (!same(Object.keys(p), ['id', 'vista', ...SUYO[p.vista]])) fail('la parada', p.id, 'debe fijar todo lo de su sala y nada más');
  if (p.vista === 'caja' ? !(enMando(p.t, TEMP) && enMando(p.agua, AGUA) && typeof p.sin === 'boolean') : !(enMando(p.t1, TEMP) && enMando(p.h1, HUMEDAD) && enMando(p.t2, TEMP))) fail('la parada', p.id, 'no está en las casillas de los mandos');
}
if (RECORRIDO.findIndex(p => p.vista === 'aire') < RECORRIDO.findIndex(p => p.vista === 'caja') || RECORRIDO.some((p, i) => i && p.vista === 'caja' && RECORRIDO[i - 1].vista === 'aire')) fail('el recorrido debe pasar por la sala 1 y luego por la 2, sin volver');

/* las cifras de las notas que salen de la cuenta, redondeadas como las dice el texto */
const cifrasDe = id => (NOTAS.find(o => o.id === id) || { cifras: [] }).cifras;
const exige = (id, lista) => { for (const c of lista) if (!cifrasDe(id).some(x => igual(x, c, 1e-9 * Math.max(1, Math.abs(c))))) fail('la nota', id, 'debería declarar la cifra', c, 'y declara', cifrasDe(id).join(' ')); };
const tp = (t, sin) => r1(HUM.tope(t, !!sin)), calef = HUM.mismo(0, 100, 20);
exige('cuenta', [97, 30, 1976, ...MUESTRAS.flatMap(t => [tp(t), t]), TEMP.max - TEMP.min, r1(HUM.tope(TEMP.max) / HUM.tope(TEMP.min))]);
if (!same(MUESTRAS, [TEMP.min, 20, TEMP.max])) fail('la nota «cuenta» habla de 0, 20 y 40 °C: MUESTRAS debería ser eso');
exige('precision', [TEMP.min, TEMP.max, r1(aireMax * 100), r1(aireMin * 100), r1(solaMax * 100), r2(falta40)]);
exige('aire', [.5, 30, tp(30), tp(30, true)]);
if (tp(30) === tp(30, true)) fail('nota «aire»: a 30 °C, con aire y sin él debería cambiar la última cifra');
exige('presion', [2, 0, 20, Math.round((calef.V - 1) * 100), Math.round(calef.hr), Math.round(HUM.caja(20, HUM.tope(0, false), false).hr), 100]);
exige('cero', [TEMP.min, TEMP.max]);
exige('casos', [CASOS.length, 2]);
{ const sala = 50 * HUM.tope(20, false) * .5; exige('salon', [50, 20, 50, Math.round(sala / 10) * 10]); if (!(sala < 500)) fail('nota «salon»: debería ser menos de medio litro:', sala); }

/* ---------- 4. plantilla y lógica: qué textos piden ---------- */
const tpl = read('humedad-template.html'), app = read('humedad-app.js'), css = read('humedad-styles.css');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'FIS', 'DATA', 'APP', 'NOTAS', 'CABECERA', 'IDIOMA']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
if (tpl.indexOf('{{BASE}}') > tpl.indexOf('{{TEXTOS}}') || tpl.indexOf('{{TEXTOS}}') > tpl.indexOf('{{FIS}}') || tpl.indexOf('{{FIS}}') > tpl.indexOf('{{DATA}}') || tpl.indexOf('{{DATA}}') > tpl.indexOf('{{APP}}')) fail('la plantilla debe cargar BASE, TEXTOS, FIS, DATA y APP en ese orden');
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"') || !tpl.includes('id="f-' + v + '"')) fail('la plantilla debe tener la pestaña y la fila de controles de la sala', v);
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
if (/T\.(ui|f)\[[^'"\]]/.test(app)) fail('humedad-app.js pide un texto con una clave calculada: la comprobación no puede seguirla');
/* Los gramos de una escena se dicen contados en granos (`dice`, de humedad-fis.js): la lógica no redondea por su cuenta un
   valor exacto, que es como dejaban de sumar. Con un decimal solo escribe lo de `dice`, el grano y las muestras de la curva */
{ const usos = [...app.matchAll(/\bgr\(((?:[^()]|\([^()]*\))*)\)/g)].map(m => m[1].trim()), vale = /^(?:(?:[cr]\.dice|d)\.\w+|GRANO|HUM\.tope\(t, sin\))$/;
  if (usos.length < 12) fail('humedad-app.js debería escribir gramos con gr() en una docena de sitios, y son', usos.length);
  for (const u of usos) if (!vale.test(u)) fail('humedad-app.js escribe unos gramos que no salen de los granos de la escena: gr(' + u + ')');
  for (const k of ['aire', 'plato', 'tope', 'falta']) if (!new RegExp('gr\\(c\\.dice\\.' + k + '\\)').test(app)) fail('humedad-app.js no dice en la sala 1 lo de `dice.' + k + '`');
  for (const k of ['agua', 'falta1', 'aire2', 'rocio', 'tope2', 'falta2']) if (!new RegExp('gr\\((?:r\\.dice|d)\\.' + k + '\\)').test(app)) fail('humedad-app.js no dice en la sala 2 lo de `dice.' + k + '`');
  if (/falta[12]?\s*>=?\s*\.0?5/.test(app) || !/r\.nSitios1 > r\.n\b/.test(app) || !/r\.nSitios2 > r\.n\b/.test(app)) fail('humedad-app.js debe decir lo que falta en la sala 2 donde hay algún grano apagado, no desde medio grano exacto'); }
for (const [nombre, src] of [['humedad-app.js', app], ['humedad-fis.js', read('humedad-fis.js')], ['humedad-data.js', read('humedad-data.js')]]) {
  if (/[áéíóúñ¿¡]/i.test(src.replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en humedad-textos.<idioma>.js)');
}
if (/[áéíóúñ]/i.test(tpl.replace(/\{\{t:[^{}]*\}\}/g, '').replace(/<!--[\s\S]*?-->/g, ''))) fail('la plantilla parece llevar texto en español fuera de los marcadores');
/* Ningún texto a la vista en la plantilla: quitados los comentarios, las etiquetas y los marcadores, no quedan más letras que
   los nombres de las teclas (<kbd>), que son los mismos en todos los idiomas */
for (const m of tpl.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<kbd>[^<]*<\/kbd>/g, '').replace(/\{\{[^{}]*\}\}/g, '').matchAll(/>([^<]*)</g)) if (/\p{L}/u.test(m[1])) fail('la plantilla lleva texto fuera de los marcadores:', m[1].trim());
/* Lo que se pulsa y no lleva letras (un icono, un aspa) dice su nombre en aria-label: sin él, el navegador lo llama «×» o le
   pone el texto de ayuda, y eso las pruebas del navegador lo dan por nombre. Lo mismo un mando sin etiqueta y una ventana */
for (const m of tpl.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) if (!/\{\{t:[^{}]+\}\}/.test(m[2]) && !/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1])) fail('la plantilla tiene un botón sin letras y sin nombre (aria-label):', m[0].slice(0, 80));
for (const m of tpl.matchAll(/<input\b([^>]*)>/g)) { const id = (/\sid="([^"]+)"/.exec(m[1]) || [])[1]; if (!/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1]) && !(id && tpl.includes('<label for="' + id + '">'))) fail('la plantilla tiene un mando sin nombre:', m[0].slice(0, 80)); }
for (const m of tpl.matchAll(/<dialog\b([^>]*)>/g)) if (!/\saria-label="\{\{t:[^{}]+\}\}"/.test(m[1])) fail('la plantilla tiene una ventana sin nombre (aria-label):', m[0].slice(0, 80));
/* Ni en la lógica: ninguna cadena suya lleva dos palabras seguidas (lo que no es texto, sino una lista de tipografías, un
   selector o HTML con sus marcas, se reconoce por lo que es), ni un «%», un «°» o una coma decimal, que son cosa del
   formato de números (base-fmt.js) y de los textos */
{ const cadenas = [...app.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)].map(m => m[1] ?? m[2] ?? m[3]);
  if (cadenas.length < 200) fail('la comprobación ya no encuentra las cadenas de humedad-app.js:', cadenas.length);
  for (const c of cadenas) {
    const limpia = c.replace(/\$\{[^}]*\}/g, '').replace(/<[^>]*>/g, ''), tecnica = c === 'use strict' || /sans-serif/.test(c) || /^[#.][\w-]/.test(c);
    if (!tecnica && /\p{L}{2,} \p{L}{2,}/u.test(limpia)) fail('humedad-app.js lleva un texto a la vista, que va en humedad-textos.<idioma>.js:', c);
    if (/%|°|\d,\d/.test(c.replace(/rgba?\([^)]*\)/g, ''))) fail('humedad-app.js escribe una unidad o un decimal a mano, que es cosa de base-fmt.js:', c);
  } }
/* cualquier selector por id que escriba la lógica tiene que existir en la plantilla (los colores, que también empiezan por «#», no
   cuentan). La cifra que hay junto a un mando es un <output>, que se anuncia solo detrás de la del propio mando: va oculta a la voz.
   Y lo que se esconde a la vista (.sr) no se parte en renglones de una palabra */
{ const ids = [...new Set([...app.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))].filter(id => !/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(id)), salidas = [...tpl.matchAll(/<output [^>]*>/g)].map(m => m[0]), mandos = [...tpl.matchAll(/<input type="range"[^>]*>/g)].map(m => m[0]);
  if (ids.length < 30) fail('la comprobación ya no encuentra los ids que busca humedad-app.js:', ids.length);
  for (const id of ids) if (!/-$/.test(id) && !tpl.includes('id="' + id + '"')) fail('humedad-app.js busca #' + id + ' y la plantilla no lo tiene');
  if (salidas.length !== 5 || salidas.some(s => !/ aria-hidden="true"/.test(s))) fail('la cifra de cada mando debe llevar aria-hidden="true"');
  if (mandos.length !== 5) fail('la plantilla debe tener los cinco mandos deslizantes:', mandos.length);
  if (!/\n\.sr\{[^}]*white-space:nowrap/.test(css)) fail('lo que va oculto a la vista (.sr) debe llevar white-space:nowrap'); }
/* la memoria, siempre dentro de try/catch. Y un peso de letra que solo usa el dibujo llega cuando ya está pintado: hay que medir y pintar otra vez */
{ const usos = (app.match(/localStorage\./g) || []).length, guardados = (app.match(/try\s*\{[^{}]*localStorage\./g) || []).length;
  if (usos < 2 || usos !== guardados) fail('humedad-app.js debe usar localStorage dentro de try/catch, para leer y para guardar:', usos, guardados);
  if (!/document\.fonts\.ready\.then\(\(\) => \{ measure\(\); \}\)/.test(app) || !/document\.fonts\.addEventListener\('loadingdone', \(\) => \{ measure\(\); \}\)/.test(app)) fail('humedad-app.js debe volver a pintar cuando llega una tipografía'); }
/* Los signos que no trae una de las dos tipografías no se escriben en el lienzo ni en ningún texto: el navegador los pintaría con
   otra letra. Mirado en los archivos de las dos (28 de diciembre de 2026): a Instrument Sans le faltan «³», «²», «→», «≈», «±» y
   «½»; a Syne, «→» y «≈». El azar tampoco entra: cada grano tiene su sitio */
const SIN_LETRA = /[³²→←≈±½]/;
if (SIN_LETRA.test(app.replace(/\/\*[\s\S]*?\*\//g, ''))) fail('humedad-app.js escribe un signo que no trae una de las dos tipografías');
if (/Math\.random/.test(app)) fail('humedad-app.js no debe tirar dados: el sitio de cada grano sale de su número');
/* la lectura tiene el alto fijo en todas las disposiciones: si no, mover un mando cambiaría el tamaño del dibujo */
for (const regla of ['.lectura', '.ap1 .lectura', '.ap2 .lectura', '.ap3 .lectura', '.low .lectura']) {
  const cuerpo = css.split('\n').map(l => l.trim()).filter(l => l.startsWith(regla + '{')).map(l => l.slice(regla.length));
  if (!cuerpo.length || cuerpo.some(c => !/[{;]height:\d+(\.\d+)?(px|em)/.test(c))) fail('humedad-styles.css: la regla', regla, 'debe dar a la lectura un alto fijo');
}

/* ---------- 5. enlaces ---------- */
/* Lo que abre un enlace y la dirección que queda después, con las funciones de la lógica y sin navegador: un número va a la casilla más
   cercana de su mando; lo que se sale, al extremo; lo que no es un número y lo de la otra sala no cuentan, y una sala que no existe no
   abre nada. Cada casilla de cada mando vuelve a la suya. En la memoria van las dos salas */
{ const linea = de => (new RegExp('\\nconst ' + de + ' = [^\\n]*').exec(app) || [''])[0], enlace = (/\/\* <enlace> \*\/([\s\S]*?)\/\* <\/enlace> \*\//.exec(app) || ['', ''])[1], c = vm.createContext({});
  /* lo que trae un enlace se guarda en un mapa sin prototipo: «constructor» o «__proto__» no son nada suyo */
  if (!/const o = Object\.create\(null\)/.test(enlace) || /=\s*\{\s*\}/.test(enlace)) fail('el bloque del enlace debe leer la dirección en un mapa sin prototipo, Object.create(null)');
  let X = null;
  try {
    vm.runInContext(read('humedad-fis.js') + '\n' + read('humedad-data.js') + linea('clamp') + '\nconst S = Object.assign({ vista: VISTAS[0] }, INICIAL);' + enlace
      + '\nthis.X = { S, abre: (h, todo, dice = todo) => { const o = leer(h); if (!o) return null; aplicar(o, todo); return estado(dice); } };', c);
    X = c.X;
  } catch (e) { fail('humedad-app.js: no se puede ejecutar aquí lo que lee y escribe el enlace:', e.message); }
  if (X && !enlace.trim()) fail('humedad-app.js: no se encuentra el bloque que lee y escribe el enlace');
  if (X && enlace.trim()) {
    const { S, abre } = X;
    const IGUALES = ['caja', 'caja&t=30', 'caja&t=22.5', 'caja&t=0', 'caja&t=40', 'caja&agua=5', 'caja&agua=40', 'caja&sin=1', 'caja&t=0&agua=40&sin=1', 'aire', 'aire&t1=20&h1=50&t2=5', 'aire&t2=9.5', 'aire&t1=35&h1=20&t2=5', 'aire&h1=5', 'aire&t1=40&h1=99&t2=0'];
    const CAMBIAN = { 'caja&t=10': 'caja', 'caja&agua=20': 'caja', 'caja&t=22.44': 'caja&t=22.5', 'caja&t=22.2': 'caja&t=22', 'caja&t=99': 'caja&t=40', 'caja&t=-5': 'caja&t=0', 'caja&t=calor': 'caja', 'caja&t=': 'caja', 'caja&t': 'caja', 'caja&t=1e1': 'caja', 'caja&t=30&t=20': 'caja&t=20',
      'caja&agua=23': 'caja&agua=25', 'caja&agua=0': 'caja&agua=5', 'caja&agua=1000': 'caja&agua=40', 'caja&sin=0': 'caja', 'caja&sin=true': 'caja', 'caja&sin=1&t=30': 'caja&t=30&sin=1', 'caja&t1=20&h1=50&t2=5': 'caja', 'caja&t=30&t2=5': 'caja&t=30',
      'caja&__proto__=1&constructor=2': 'caja', 'caja&t=constructor': 'caja', 'aire&t=30&sin=1': 'aire', 'aire&t1=0&h1=100&t2=20': 'aire', 'aire&h1=50.4': 'aire&h1=50', 'aire&h1=0': 'aire&h1=5', 'aire&h1=250': 'aire', 'aire&t1=20.2': 'aire&t1=20', 'aire&t2=9.27': 'aire&t2=9.5',
      'aire&t2=-3': 'aire&t2=0', 'aire&t1=aqui&h1=mucha': 'aire', 'aire&h1=constructor': 'aire', 'aire&t2=5&t1=20': 'aire&t1=20&t2=5' };
    for (const [h, da] of IGUALES.map(h => [h, h]).concat(Object.entries(CAMBIAN))) if (abre(h) !== da) fail('el enlace #' + h, 'deja la dirección en', abre(h), 'y debería dejarla en', da);
    for (const h of ['', 'xyz-invalido', 'constructor', '__proto__', 'toString', '&t=30', 'Caja']) if (abre(h) !== null) fail('el enlace #' + h, 'abre algo y no es de ninguna sala');
    for (const h of ['caja&t=30&sin=1&t1=20&h1=50&t2=5', 'aire&t=22.5&agua=35&t1=20&h1=50', 'aire&sin=1']) if (abre(h, true) !== h) fail('en la memoria no caben las dos salas:', h, 'vuelve como', abre(h, true));
    /* cada una de las dos por su lado: lo que llega de la otra sala no se queda esperando en ella, y lo que hay en ella no sale en la dirección */
    for (const [h, da] of [['aire&t=30&sin=1', 'aire'], ['caja&t1=20&h1=50&t2=5', 'caja']]) if (abre(h, false, true) !== da) fail('el enlace #' + h, 'cambia la otra sala sin que se vea:', abre(h, false, true));
    for (const [h, da] of [['caja&t=30&sin=1&t1=20&h1=50&t2=5', 'caja&t=30&sin=1'], ['aire&t=30&t1=20&h1=50', 'aire&t1=20&h1=50']]) if (abre(h, true, false) !== da) fail('la dirección lleva lo de la otra sala:', abre(h, true, false));
    /* cada casilla de cada mando tiene su enlace, que vuelve a ella */
    for (const [sala, k, l] of [['caja', 't', TS], ['caja', 'agua', AGUAS], ['aire', 't1', TS], ['aire', 'h1', HS], ['aire', 't2', TS]]) for (const x of l) {
      abre(sala); S[k] = x; const h = abre(abre(sala + '&' + k + '=' + x));
      if (S[k] !== x || (x !== INICIAL[k]) !== h.includes(k + '=')) { fail(`el mando ${k} no puede quedarse en ${x}, o su enlace no vuelve a esa casilla: ${S[k]}, #${h}`); break; }
    }
    /* y las paradas del recorrido y los ejemplos son casillas que el enlace sabe decir */
    for (const p of [...RECORRIDO, ...CASOS.map(k => ({ ...k, vista: 'aire' }))]) {
      const h = p.vista + SUYO[p.vista].filter(k => p[k] !== INICIAL[k]).map(k => '&' + k + '=' + (p[k] === true ? 1 : p[k])).join('');
      if (abre(h) !== h) fail('la parada o el ejemplo', p.id, 'no tiene un enlace que vuelva a él:', h, abre(h));
    }
  }
}
/* y las notas del sitio aceptan los enlaces que escribe humedad-app.js y ninguno que no valga */
{ const NOTASLIB = require('../notas/notas-lib.js'), EX = NOTASLIB.datos().EXPOS.humedad;
  if (!EX) fail('falta la entrada de la exposición en notas/notas-data.js (EXPOS.humedad)');
  else {
    const d = NOTASLIB.expo('humedad');
    for (const h of ['caja', 'aire', 'caja&t=30', 'caja&t=22.5', 'caja&t=0&agua=40&sin=1', 'caja&sin=1', 'aire&t1=20&h1=50&t2=5', 'aire&t2=9.5', 'aire&h1=5', 'aire&t1=35&h1=20&t2=5']) if (!EX.vale(d, h)) fail('notas-data.js rechaza un enlace que vale:', h);
    for (const h of ['', 'humedad', 'caja&t=22.44', 'caja&t=41', 'caja&t=-1', 'caja&t=', 'caja&t', 'caja&t=1e1', 'caja&agua=23', 'caja&agua=45', 'caja&sin=0', 'caja&sin=true', 'caja&t1=20', 'caja&h1=50', 'aire&t=30', 'aire&sin=1', 'aire&agua=20', 'aire&h1=4', 'aire&h1=101', 'aire&h1=50.5', 'aire&t2=9.27', 'aire&t1=constructor', 'aire&__proto__=1', 'caja&t=30&t=20']) if (EX.vale(d, h)) fail('notas-data.js acepta un enlace que no vale:', h);
  }
}

/* ---------- 6. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^humedad-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta humedad-textos.es.js');
/* cifras que ciertos textos deben decir porque salen de los datos o de la cuenta; se dicen como en la aplicación: los
   gramos de una escena, contados en granos (`dice`); las temperaturas calculadas, con un decimal; los porcentajes, sin
   ninguno */
const paso = id => RECORRIDO.find(p => p.id === id) || {};
const cajaDe = id => { const p = paso(id); return HUM.escenaCaja(p.t, p.agua, p.sin, TEMP.paso, GRANO); }, aireDe = id => { const p = paso(id); return HUM.escenaAire(p.t1, p.h1, p.t2, TEMP.paso, GRANO); };
const pc = x => HUM.porCiento(x)[0];
/* el ejemplo de la ayuda: la casilla en que se acaba el plato de la caja como se abre, y las dos de al lado */
const finInicial = HUM.finPlato(INICIAL.agua, INICIAL.sin), finCasilla = HUM.casilla(finInicial, TEMP.paso);
if (!(Number.isInteger(finCasilla - TEMP.paso) && Number.isInteger(finCasilla + TEMP.paso) && r1(finInicial) !== finCasilla)) fail('el ejemplo de la ayuda («entre 22 °C y 23 °C el mando marca 22,4 °C») ya no vale: el plato de', INICIAL.agua, 'g se acaba a', finInicial);
const DEBE = {
  'ui «descripcion»': [100],
  'ui «lec.sinaire»': [.5],
  'ui «ayuda.control»': [2, TEMP.salto],
  'ui «ayuda.casilla»': [2, INICIAL.agua, finCasilla - TEMP.paso, finCasilla + TEMP.paso, r1(finInicial)],
  'ui «ayuda.rigor»': [r1(aireMax * 100), r1(solaMax * 100), 2, TEMP.min],
  'pasos.caja.d': [paso('caja').agua, paso('caja').t, r1(cajaDe('caja').dice.aire), pc(cajaDe('caja').hr), r1(cajaDe('caja').dice.plato)],
  'pasos.calentar.d': [paso('calentar').t, r1(cajaDe('calentar').dice.aire), r1(cajaDe('calentar').dice.plato), pc(cajaDe('calentar').hr)],
  'pasos.acaba.d': [r1(cajaDe('acaba').t), paso('acaba').agua, pc(cajaDe('acaba').hr)],
  'pasos.baja.d': [paso('baja').t, pc(cajaDe('baja').hr), paso('baja').agua, r1(cajaDe('baja').dice.tope), r1(cajaDe('baja').dice.falta)],
  'pasos.relativa.d': [paso('relativa').t, pc(cajaDe('relativa').hr), r1(cajaDe('relativa').dice.tope)],
  'pasos.sinaire.d': [pc(cajaDe('sinaire').hr), paso('sinaire').t, .5],
  'pasos.calefaccion.d': [paso('calefaccion').t1, paso('calefaccion').h1, r1(aireDe('calefaccion').dice.agua), paso('calefaccion').t2, pc(aireDe('calefaccion').hr)],
  'pasos.rocio.d': [paso('rocio').t1, paso('rocio').h1, r1(aireDe('rocio').td), 100],
  'pasos.cristal.d': [paso('cristal').t2, r1(aireDe('cristal').dice.agua), r1(aireDe('cristal').dice.rocio), 100],
  'pasos.sotano.d': [paso('sotano').t1, paso('sotano').h1, paso('sotano').t2, r1(aireDe('sotano').td), r1(aireDe('sotano').dice.rocio)],
  'pasos.desierto.d': [paso('desierto').t1, paso('desierto').h1, r1(aireDe('desierto').dice.agua), paso('desierto').t2, tp(paso('desierto').t2), r1(aireDe('desierto').td), r1(aireDe('desierto').dice.rocio)],
};
for (const o of NOTAS) DEBE['notas.' + o.id + '.d'] = o.cifras;
/* y lo que las paradas afirman con palabras */
{ const c = id => cajaDe(id), a = id => aireDe(id);
  if (!(c('caja').plato > 0 && c('calentar').plato > 0 && c('calentar').plato < c('caja').plato)) fail('paradas «caja» y «calentar»: debe quedar agua en el plato, y menos al calentar');
  if (!c('acaba').justo) fail('parada «acaba»: su casilla debe ser la del momento en que se acaba el plato');
  if (!(c('baja').seca && c('relativa').seca && c('relativa').hr < c('baja').hr)) fail('paradas «baja» y «relativa»: la caja debe estar seca y el porcentaje, bajar');
  if (!(paso('sinaire').sin === true && c('sinaire').seca && paso('sinaire').t === paso('baja').t && pc(c('sinaire').hr) === pc(c('baja').hr))) fail('parada «sinaire»: debe dar el mismo porcentaje redondeado que «baja», a la misma temperatura');
  if (a('calefaccion').moja || !(a('calefaccion').hr < 30)) fail('parada «calefaccion»: no debe condensar y debe quedar seco');
  if (!a('rocio').justo || !(paso('rocio').t1 === paso('cristal').t1 && paso('rocio').h1 === paso('cristal').h1)) fail('parada «rocio»: su casilla debe ser la del punto de rocío, con el mismo aire que «cristal»');
  if (!(a('cristal').moja && a('sotano').moja && a('desierto').moja)) fail('paradas «cristal», «sotano» y «desierto»: debe sobrar agua');
  if (!(a('desierto').g > HUM.tope(paso('desierto').t2, false))) fail('parada «desierto»: ese aire debería llevar más agua que una niebla a la temperatura de la noche');
  if (!(paso('sotano').t2 < a('sotano').td && paso('cristal').t2 < a('cristal').td)) fail('paradas «cristal» y «sotano»: deben quedar por debajo de su punto de rocío'); }
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma */
const ARGS = F => {
  const g = x => F.withUnit(F.fixed(x, 1), 'g'), g0 = x => F.withUnit(F.fixed(x, 0), 'g'), t = x => F.fmtTemp(x, Number.isInteger(x) ? 0 : 1), t1 = x => F.fmtTemp(x, 1), p = x => F.pct(x / 100);
  const agua = [p(100), g(9.4), g(10.6)], seca = [p(66), g0(20), g(30.5)];
  return {
    paso: [[3, 11]],
    cvGrano: [[g(GRANO)]], cvCalc: [[t(10)], [t1(22.44)]], cvEnCaja: [[g0(20)]], cvRocio: [[t1(9.27)]], cvAqui: [['x', t(20)]], cvAlli: [['x', t(5)]], cvAlliC: [[t(5)]],
    cvEnAire: [[g(8.7)]], cvMismos: [[g(8.7)]], cvFaltan: [[g(8.7)]], cvFaltanC: [[g(8.7)]], cvRocioG: [[g(2.2)]],
    cajaAgua: [[...agua, false], [...agua, true]], cajaAguaB: [[...agua, false], [...agua, true]], cajaJusto: [[p(100), t1(22.44)]], cajaJustoB: [[p(100), t1(22.44)]],
    cajaSeca: [[...seca, false], [...seca, true]], cajaSecaB: [seca], cajaToda: [[g0(20), false], [g0(20), true]], cajaFaltan: [[t(30), g(10.5)]],
    aireCambia: [[p(100), p(26), g(4.9)]], aireCambiaB: [[p(100), p(26), g(4.9)]], aireCasi: [[p(15), g(2.6)]], aireCasiB: [[p(15), g(2.6)]],
    aireMoja: [[p(50), p(100), g(2.2)]], aireMojaB: [[p(50), p(100), g(2.2)]], aireMojaYa: [[p(100), g(2.2)]], aireMojaYaB: [[p(100), g(2.2)]],
    aireJusto: [[p(50), p(100), t1(9.27)]], aireJustoB: [[p(100), t1(9.27)]], aireIgual: [[p(50)]], aireIgualB: [[p(50)]],
    aireSube: [[t(20), g(18.6)]], aireBaja: [[t(20), g(16.5)]], aireRocio: [[t1(9.27)]], aireLlega: [[t1(9.27)]], aireQuedan: [[t(5), g(6.5), g(8.7)]], aireLleva: [[g(8.7)]],
    masGrano: [[g(GRANO)]], masCurva: [[g(4.9), t(0), g(17.4), t(20), g(51.3), t(40)]], masFin: [[g0(20), t1(22.44)]], masCrece: [[F.pct(.07)]], masMengua: [[F.pct(.05)]],
  };
};
/* Toda cifra de humedad es calculada, y lo dice donde se da: el titular de cada escena, su versión breve y el rótulo que
   acompaña a la cifra grande del dibujo llevan esa palabra, que no es lo que se quita cuando falta sitio */
const NIVEL = { es: /calculad[ao]/i, en: /calculated/i };
const TITULARES = ['cajaAgua', 'cajaJusto', 'cajaSeca', 'aireCambia', 'aireCasi', 'aireMoja', 'aireMojaYa', 'aireJusto', 'aireIgual'], CON_NIVEL = [...TITULARES, ...TITULARES.map(k => k + 'B'), 'cvCalc', 'cvAlli', 'cvAlliC'];
const DIRECCION = /\b(izquierda|derecha|(to|on) the (left|right)|(left|right)-hand|al lado de (la gráfica|la caja|las cajas)|(encima|debajo) de (la gráfica|la caja|las cajas|los granos)|junto a (la gráfica|la caja|los granos)|(beside|next to|above|below|under) the (chart|box|boxes|grains)|(gráfica|cajas?|granos?) de (arriba|abajo)|(chart|box|boxes|grains?) (above|below)|(upper|lower|top|bottom|left|right) (chart|box|boxes|grains?))\b/i;
const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'humedad-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('humedad-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('humedad-app.js pide la frase', k);
  /* un texto que nadie pide es un fallo, no un aviso: o sobra, o es una frase que se ha caído de la página (la de la ayuda
     que explica el paso de 22,4 °C se podía quitar de la plantilla sin que nada lo notase) */
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) err('ui «' + k + '»', 'es un texto que no piden ni la plantilla ni humedad-app.js');
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) err('f.' + k, 'es una frase que humedad-app.js no pide');
  if (!same(Object.keys(T.casos || {}), [...casoIds])) err('casos no coincide con los datos'); else for (const id of casoIds) str(T.casos[id], 'casos.' + id);
  if (!same(Object.keys(T.lugares || {}), [...casoIds])) err('lugares no coincide con los datos');
  else for (const id of casoIds) { const l = T.lugares[id]; if (!Array.isArray(l) || l.length !== 2) err('lugares.' + id, 'debe ser [de dónde sale, adónde llega]'); else l.forEach((s, i) => str(s, `lugares.${id}[${i}]`)); }
  if (!same(Object.keys(T.cert), CERTEZAS)) err('cert no coincide con los niveles de certeza');
  for (const [k, v] of Object.entries(T.cert)) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k); str(v[1], 'cert.' + k, 20); } }
  for (const [grupo, ids] of [['notas', [...notaIds]], ['pasos', [...pasoIds]]]) {
    if (!same(Object.keys(T[grupo]), ids)) err(grupo, 'no coincide con los datos:', ids.filter(i => !(i in T[grupo])).concat(Object.keys(T[grupo]).filter(i => !ids.includes(i))).join(', '));
    for (const id of ids) { const t = T[grupo][id]; if (!t) continue; str(t.n, `${grupo}.${id}.n`); str(t.d, `${grupo}.${id}.d`, 40); for (const k of Object.keys(t)) if (k !== 'n' && k !== 'd') err(`${grupo}.${id}`, 'tiene un campo desconocido:', k); }
  }
  /* todos los textos de este idioma, con su nombre */
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', T.ui[k]]);
  for (const k of Object.keys(T.casos || {})) todos.push(['casos.' + k, T.casos[k]]);
  for (const k of Object.keys(T.lugares || {})) if (Array.isArray(T.lugares[k])) todos.push(['lugares.' + k, T.lugares[k].join(' | ')]);
  for (const k of Object.keys(T.cert)) if (Array.isArray(T.cert[k])) todos.push(['cert.' + k, T.cert[k].join(' | ')]);
  for (const g of ['notas', 'pasos']) for (const id of Object.keys(T[g])) for (const k of ['n', 'd']) todos.push([`${g}.${id}.${k}`, T[g][id][k]]);
  const args = ARGS(F), frases = {};
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('humedad-check.js no tiene argumentos de prueba para la frase', k); continue; }
    frases[k] = args[k].map((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s); else if (T.f[k].length !== a.length) err('f.' + k, 'recibe', T.f[k].length, 'datos y la comprobación le da', a.length); todos.push([`f.${k} (caso ${i + 1})`, s]); return String(s); });
  }
  T.todos = Object.fromEntries(todos);
  /* el nivel de la cifra, en el titular, en su versión breve y junto a la cifra grande del dibujo; y la breve no dice ninguna cifra
     que no diga el titular, ni pierde la unidad de las que dice */
  for (const k of CON_NIVEL) for (const s of frases[k] || [err('falta la frase', k)].slice(1)) if (!NIVEL[lang] || !NIVEL[lang].test(s)) err('f.' + k, 'da una cifra de humedad sin decir que es calculada:', s);
  if (NIVEL[lang] && !NIVEL[lang].test(T.ui['cv.calculada'] || '')) err('ui «cv.calculada» debe decir que la cifra es calculada');
  for (const k of TITULARES) (frases[k + 'B'] || []).forEach((b, i) => {
    const larga = (frases[k] || [])[i] || (frases[k] || [])[0] || '', fl = figures(larga, lang), fb = figures(b, lang);
    if (!fb.length || fb.some(x => !fl.includes(x))) err('f.' + k + 'B', 'dice cifras que no dice su titular:', b);
    if (!(b.length < larga.length)) err('f.' + k + 'B', 'no es más breve que su titular');
  });
  /* una frase termina en punto: la lectura las pone una detrás de otra */
  for (const [k, l] of Object.entries(frases)) if (/^(caja|aire|mas)/.test(k)) for (const s of l) if (!/[.]$/.test(s)) err('f.' + k, 'debe acabar en punto:', s);
  for (const k of Object.keys(T.ui)) if (/^lec\./.test(k) && !/[.]$/.test(T.ui[k])) err('ui «' + k + '»', 'debe acabar en punto');
  /* cada texto que cita un dato debe decir su cifra */
  for (const [what, nums] of Object.entries(DEBE)) {
    const s = T.todos[what]; if (typeof s !== 'string') { err('no existe el texto', what); continue; }
    const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => typeof x === 'number' && Math.abs(x - n) <= 1e-9 * Math.max(1, Math.abs(n)))) err(what, 'debería decir la cifra', n, 'y dice', JSON.stringify(figs));
  }
  /* una nota dice sus cifras y solo esas; su título, ninguna */
  for (const o of NOTAS) {
    const t = T.notas[o.id]; if (!t) continue;
    const figs = figures(t.d, lang).filter(x => typeof x === 'number').sort((a, b) => a - b), decl = [...o.cifras].sort((a, b) => a - b);
    if (figs.length !== decl.length || figs.some((x, i) => !igual(x, decl[i], 1e-9))) err('notas.' + o.id + '.d', 'dice', JSON.stringify(figs), 'y los datos declaran', JSON.stringify(decl));
    if (figures(t.n, lang).length) err('notas.' + o.id + '.n', 'lleva una cifra en el título');
  }
  /* ninguna cifra con más de cuatro dígitos seguidos sin el espacio de los miles; ningún signo que no traiga una de las dos tipografías; y
     ningún texto dice dónde está un dibujo respecto a otro, que cambia con la pantalla */
  for (const [what, s] of todos) {
    if (typeof s !== 'string') continue;
    if (/\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
    if (SIN_LETRA.test(s)) err(what, 'lleva un signo que no trae una de las dos tipografías:', s.match(SIN_LETRA)[0]);
    if (DIRECCION.test(s)) err(what, 'dice dónde está un dibujo respecto a otro, y eso cambia con la pantalla');
  }
  /* los nombres que se ven bajo los mandos de la sala 2 son parte de los que oye quien no los ve */
  for (const k of ['m.t1', 'm.h1', 'm.t2']) if (!(T.ui[k + '.voz'] || '').toLowerCase().includes((T.ui[k] || '\n').toLowerCase())) err(`ui «${k}.voz»`, 'debe contener el nombre que se ve, «' + T.ui[k] + '»');
  if (ref && T !== ref) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(ref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(ref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in ref[g]))).join(', '));
    for (const k of Object.keys(ref.f)) if (T.f[k] && T.f[k].length !== ref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    /* las cifras de cada texto deben ser las del original, con su formato */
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

const pct = (x, d = 2) => (x * 100).toFixed(d).replace('.', ',') + ' %';
console.log(`física: IF97, sus seis valores de verificación; la ecuación 31 deshace la 30 con ${peorInversa.toExponential(1)} °C; con aire, de ${pct(aireMin)} a ${pct(aireMax)} por debajo de CoolProp; sin aire, de ${pct(solaMin)} a ${pct(solaMax)} (${falta40.toFixed(3)} g a ${TEMP.max} °C); punto de rocío, a ${peorRocio.toFixed(4)} °C; el aire añade como mucho ${pct(masAire)}, y la caja cerrada, ${pct(peorCaja, 3)}`);
console.log('con agua de sobra (g/m³): ' + GRAFICA.marcasT.map(t => `${t} °C ${HUM.tope(t, false).toFixed(3)}`).join('; ') + '; el plato se acaba a ' + AGUAS.map(a => `${a} g ${HUM.finPlato(a, false).toFixed(2)}`).join(', ') + ' °C');
console.log(`casillas: ${justasCaja} cajas con la suya (el plato que menos deja al lado, ${menorPlato.toFixed(3)} g); ${justasAire} aires con la de su punto de rocío, ${sinCasilla} casi saturados sin ella y ${bajoCero} con el rocío bajo cero (el rocío más pequeño que se enseña, ${menorRocio.toFixed(3)} g); ${raros} escenas con un decimal en el porcentaje`);
console.log(`gramos: los que se dicen son los de los granos y suman en las ${2 * AGUAS.length * TS.length} escenas de la sala 1 y en las ${escenas2} de la 2; una resta se aparta de la exacta menos de un grano (${peorResta.toFixed(4)} g como mucho); redondeadas una a una no sumarían en ${sueltas} escenas de la sala 2 (${pct(sueltas / escenas2, 0)})`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
